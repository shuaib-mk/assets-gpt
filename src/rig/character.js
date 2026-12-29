/**
 * Shared character rig engine.
 *
 * A character definition (see assets/characters/slime/slime.js) supplies:
 *   - markup(uid): inline SVG string; every movable part carries data-part="name"
 *   - origins: { part: [x, y] } joint pivots in SVG user units
 *   - rest: neutral pose ({ parts, look, morph })
 *   - states: { name: { duration, pose, loop(tl, ctx), blink, track } }
 *   - morphs: path channels (mouth shapes) tweened as numbers, written as `d`
 *   - lookTargets: parts that follow the look vector (pupils, face shift)
 *
 * The engine owns: state transitions (pose tween -> looping timeline), random
 * blinking, look-at + pointer tracking, click/tap poke, drag lean + scared face,
 * play/pause/scrub, and the deterministic hooks the exporters use to bake
 * Lottie JSON and sprite sheets from the exact same timelines.
 */
import { gsap } from "gsap";
import { Draggable } from "gsap/Draggable";

gsap.registerPlugin(Draggable);

let uidCounter = 0;

/** Small deterministic PRNG so baked exports are reproducible. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const reducedMotionQuery = () =>
  typeof window !== "undefined" && window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;

export function createCharacter(container, def, options = {}) {
  if (!container) throw new Error(`${def.name}: container element is required`);
  const opts = {
    state: "idle",
    trackPointer: true, // pupils follow the cursor
    draggable: true, // drag to lean / scare, springs home on release
    interactive: true, // click / tap / Enter key pokes the character
    autoplay: true,
    bake: false, // exporter mode: no random timers, blinks baked into loops
    seed: 7,
    label: def.label || def.name,
    ...options,
  };

  const uid = `${def.name}-${++uidCounter}`;
  let rand = mulberry32(opts.seed);
  const listeners = new Map();
  const emit = (type, detail) => (listeners.get(type) || []).forEach((fn) => fn(detail));

  // ---------- mount ----------
  const tpl = document.createElement("template");
  tpl.innerHTML = def.markup(uid).trim();
  const svg = tpl.content.firstElementChild;
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", opts.label);
  svg.style.cssText += ";display:block;width:100%;height:100%;overflow:visible;touch-action:none;";
  if (opts.interactive) {
    svg.setAttribute("tabindex", "0");
    svg.style.cursor = opts.draggable ? "grab" : "pointer";
    svg.style.outline = "none";
  }
  container.appendChild(svg);

  const P = {};
  svg.querySelectorAll("[data-part]").forEach((el) => (P[el.dataset.part] = el));
  for (const [name, [x, y]] of Object.entries(def.origins)) {
    if (P[name]) gsap.set(P[name], { svgOrigin: `${x} ${y}` });
  }

  // ---------- rig channels ----------
  const look = { x: 0, y: 0 }; // state-driven gaze, -1..1
  const ptr = { x: 0, y: 0, w: 0 }; // pointer gaze + blend weight
  const lean = { rotation: 0, skewX: 0 };
  const morph = {};
  for (const [ch, cfg] of Object.entries(def.morphs || {})) {
    morph[ch] = shapeToObj(cfg.shapes[def.rest.morph[ch]]);
  }

  // Parts and keys that any pose may drive; everything resets to rest on transition.
  const poseKeys = {};
  const addKeys = (parts) => {
    for (const [name, props] of Object.entries(parts || {})) {
      poseKeys[name] = poseKeys[name] || new Set();
      Object.keys(props).forEach((k) => poseKeys[name].add(k));
    }
  };
  addKeys(def.rest.parts);
  const ctxBase = () => ({ dir: 1 });
  for (const st of Object.values(def.states)) {
    const pose = typeof st.pose === "function" ? st.pose(ctxBase()) : st.pose;
    addKeys(pose.parts);
    const left = typeof st.pose === "function" ? st.pose({ dir: -1 }) : null;
    if (left) addKeys(left.parts);
  }
  const DEFAULTS = { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, opacity: 1 };

  function resolvePose(stateName, ctx) {
    const st = def.states[stateName];
    const pose = typeof st.pose === "function" ? st.pose(ctx) : st.pose;
    const parts = {};
    for (const [name, keys] of Object.entries(poseKeys)) {
      const restP = def.rest.parts[name] || {};
      const stP = (pose.parts || {})[name] || {};
      parts[name] = {};
      keys.forEach((k) => {
        parts[name][k] = k in stP ? stP[k] : k in restP ? restP[k] : DEFAULTS[k];
      });
    }
    return {
      parts,
      look: pose.look || def.rest.look || [0, 0],
      morph: { ...def.rest.morph, ...(pose.morph || {}) },
    };
  }

  function easeFor(name) {
    const e = (def.easing && def.easing[name]) || def.easing?.default || ["power2.inOut", 1];
    return Array.isArray(e) ? e : [e, 1];
  }

  function toPose(target, dur, exclude = []) {
    const tl = gsap.timeline();
    for (const [name, props] of Object.entries(target.parts)) {
      if (exclude.includes(name) || !P[name]) continue;
      const [ease, mult] = easeFor(name);
      const { opacity, ...transform } = props;
      if (Object.keys(transform).length) {
        // long swings (e.g. an arm going from chin to overhead) get more time so
        // they travel on a readable arc instead of whipping across in a few frames
        const swing = "rotation" in transform ? Math.abs(transform.rotation - gsap.getProperty(P[name], "rotation")) : 0;
        const stretch = Math.min(1.8, Math.max(1, swing / 110));
        tl.to(P[name], { ...transform, duration: dur * mult * stretch, ease, overwrite: "auto" }, 0);
      }
      if (opacity !== undefined) {
        tl.to(P[name], { opacity, duration: dur * 0.6, ease: "power2.out", overwrite: "auto" }, 0);
      }
    }
    tl.to(look, { x: target.look[0], y: target.look[1], duration: dur * 0.8, ease: "power2.inOut" }, 0);
    for (const [ch, shapeName] of Object.entries(target.morph)) {
      const shape = def.morphs[ch].shapes[shapeName];
      tl.to(morph[ch], { ...shapeToObj(shape), duration: dur * 0.8, ease: "back.out(1.6)" }, 0);
    }
    return tl;
  }

  function applyPose(target) {
    for (const [name, props] of Object.entries(target.parts)) if (P[name]) gsap.set(P[name], props);
    look.x = target.look[0];
    look.y = target.look[1];
    for (const [ch, shapeName] of Object.entries(target.morph)) {
      Object.assign(morph[ch], shapeToObj(def.morphs[ch].shapes[shapeName]));
    }
  }

  // ---------- state machine ----------
  let current = null; // master timeline: transition + infinite loop
  let currentLoop = null;
  let transitionTime = 0;
  let stateName = null;
  let baseState = opts.state; // what the app asked for (transient reactions return here)
  let stateCtx = { dir: 1 };
  let returnCall = null;
  let paused = !opts.autoplay;

  function makeCtx(extra) {
    return {
      P,
      look,
      morph,
      rand,
      bake: opts.bake,
      shapes: Object.fromEntries(Object.entries(def.morphs || {}).map(([k, v]) => [k, v.shapes])),
      shapeToObj,
      // Baked blinks live inside the loop (exports); live mode uses the random timer instead.
      blinkAt: (tl, t, speed = 1) => {
        if (!opts.bake) return;
        const l = lids();
        tl.fromTo(l, { scaleY: 0 }, { scaleY: 1, duration: 0.07 * speed, ease: "power2.in", immediateRender: false }, t);
        tl.to(l, { scaleY: 0, duration: 0.13 * speed, ease: "power2.out" }, t + 0.07 * speed);
      },
      ...extra,
    };
  }

  function setState(name, o = {}) {
    if (!def.states[name]) throw new Error(`${def.name}: unknown state "${name}"`);
    if (opts.bake) rand = mulberry32(opts.seed); // every baked pass of a state is identical
    const ctx = makeCtx({ dir: o.direction === "left" ? -1 : 1 });
    const previous = stateName;
    if (returnCall) returnCall.kill();
    returnCall = null;
    if (!o.transient) baseState = name;
    if (current) current.kill();

    const st = def.states[name];
    const target = resolvePose(name, ctx);
    const dur = o.immediate ? 0 : o.duration ?? def.transitionDuration ?? 0.45;
    const master = gsap.timeline({ paused });
    if (o.immediate) {
      applyPose(target);
      transitionTime = 0;
    } else {
      if (o.intro) master.add(o.intro(ctx), 0);
      const tr = toPose(target, dur, o.intro ? o.introExclude || [] : []);
      master.add(tr, 0);
      transitionTime = Math.max(tr.duration(), o.intro ? master.duration() : 0);
    }

    const loop = gsap.timeline({ repeat: -1, repeatRefresh: !!st.refresh });
    st.loop?.(loop, ctx);
    if (st.duration) {
      if (loop.duration() > st.duration + 1e-6) {
        console.warn(`${def.name}.${name}: loop runs ${loop.duration().toFixed(3)}s, longer than its declared ${st.duration}s`);
      }
      loop.set({}, {}, st.duration); // pad to the declared loop length
    }
    master.add(loop, transitionTime);
    if (o.immediate) master.time(0, false);

    current = master;
    currentLoop = loop;
    stateName = name;
    stateCtx = ctx;
    blinkMode = st.blink ?? true;
    trackMode = st.track ?? true;

    const hold = o.once ? transitionTime + (st.duration || 1) : o.hold;
    if (hold && o.then) {
      returnCall = gsap.delayedCall(hold, () => setState(o.then, { direction: o.thenDirection }));
    }
    if (previous !== name || o.direction) emit("statechange", { state: name, previous, direction: o.direction || "right" });
    return api;
  }

  // ---------- blinking ----------
  let blinkMode = true;
  let blinkCall = null;
  const lids = () => [P["left-blink"], P["right-blink"]].filter(Boolean);
  function blinkTimeline(speed = 1) {
    const l = lids();
    return gsap
      .timeline()
      .to(l, { scaleY: 1, duration: 0.07 * speed, ease: "power2.in" })
      .to(l, { scaleY: 0, duration: 0.13 * speed, ease: "power2.out" });
  }
  function blink() {
    if (!blinkMode || paused) return;
    const speed = blinkMode === "slow" ? 2.6 : 1;
    const tl = blinkTimeline(speed);
    if (blinkMode !== "slow" && rand() < 0.22) tl.add(blinkTimeline(1), "+=0.08");
  }
  function scheduleBlink() {
    blinkCall = gsap.delayedCall(1.6 + rand() * 3.2, () => {
      blink();
      scheduleBlink();
    });
  }

  // ---------- look / pointer tracking ----------
  let trackMode = true;
  let explicitLook = null;
  let pointerPos = null;
  let hovering = false;
  let decayCall = null;
  const ptrX = gsap.quickTo(ptr, "x", { duration: 0.35, ease: "power3.out" });
  const ptrY = gsap.quickTo(ptr, "y", { duration: 0.35, ease: "power3.out" });

  function gazeFromClient(cx, cy) {
    const anchor = P[def.lookAnchor || "face"] || svg;
    const r = anchor.getBoundingClientRect();
    const dx = cx - (r.left + r.width / 2);
    const dy = cy - (r.top + r.height / 2);
    const dist = Math.hypot(dx, dy) || 1;
    const reach = Math.max(svg.getBoundingClientRect().width * 0.9, 60);
    const m = clamp(dist / reach, 0, 1);
    return [(dx / dist) * m, (dy / dist) * m];
  }
  function engageGaze(cx, cy) {
    const [gx, gy] = gazeFromClient(cx, cy);
    ptrX(gx);
    ptrY(gy);
    gsap.to(ptr, { w: 1, duration: 0.25, ease: "power2.out", overwrite: "auto" });
    if (decayCall) decayCall.kill();
    if (!explicitLook) {
      decayCall = gsap.delayedCall(hovering ? 4 : 1.6, () =>
        gsap.to(ptr, { w: 0, duration: 0.8, ease: "power2.inOut", overwrite: "auto" }),
      );
    }
  }
  const onPointerMove = (e) => {
    if (explicitLook || !trackMode) return;
    pointerPos = [e.clientX, e.clientY];
    engageGaze(e.clientX, e.clientY);
  };
  const onEnter = () => (hovering = true);
  const onLeave = () => (hovering = false);

  function lookAt(x, y) {
    if (x === null || x === undefined) {
      explicitLook = null;
      gsap.to(ptr, { w: 0, duration: 0.6, ease: "power2.inOut", overwrite: "auto" });
      return api;
    }
    explicitLook = [x, y];
    if (decayCall) decayCall.kill();
    const [gx, gy] = gazeFromClient(x, y);
    ptrX(gx);
    ptrY(gy);
    gsap.to(ptr, { w: 1, duration: 0.25, ease: "power2.out", overwrite: "auto" });
    return api;
  }

  // ---------- per-frame composition ----------
  const leanEl = P.lean;
  function render() {
    const w = trackMode || explicitLook ? ptr.w : 0;
    const lx = look.x + (ptr.x - look.x) * w;
    const ly = look.y + (ptr.y - look.y) * w;
    for (const t of def.lookTargets || []) {
      if (P[t.part]) gsap.set(P[t.part], { x: lx * t.x, y: ly * t.y });
    }
    for (const [ch, cfg] of Object.entries(def.morphs || {})) {
      const d = cfg.build(objToShape(morph[ch]));
      cfg.targets.forEach((sel) => svg.querySelectorAll(sel.replaceAll("{uid}", uid)).forEach((el) => el.setAttribute("d", d)));
    }
    if (leanEl) gsap.set(leanEl, { rotation: lean.rotation, skewX: lean.skewX });
    def.onRender?.({ P, gsap });
  }
  gsap.ticker.add(render);

  // ---------- poke (click / tap / Enter) ----------
  // With a `signature` state the poke plays it once and returns to the previous
  // state; without one it falls back to a squash bounce into `happy`.
  function poke() {
    if (dragging) return api;
    const sig = def.states.signature ? "signature" : null;
    const back = baseState === "happy" || baseState === sig ? "idle" : baseState;
    const backDir = stateCtx.dir === -1 && baseState === "walk" ? "left" : undefined;
    if (sig) {
      setState(sig, { transient: true, once: true, then: back, thenDirection: backDir, duration: def.signatureLead ?? 0.25 });
    } else {
      setState("happy", {
        transient: true,
        hold: 1.8,
        then: back,
        thenDirection: backDir,
        intro: (ctx) => def.pokeIntro(ctx),
        introExclude: def.pokeExclude || [],
      });
    }
    emit("poke", { signature: !!sig });
    return api;
  }

  // ---------- drag: lean toward motion, scared when fast ----------
  let dragging = false;
  let draggable = null;
  if (opts.draggable && opts.interactive && !opts.bake) {
    let lastX = 0, lastY = 0, lastT = 0, vx = 0, vy = 0, calmSince = 0, preDrag = null, preDir = 1;
    const leanRot = gsap.quickTo(lean, "rotation", { duration: 0.25, ease: "power2.out" });
    const leanSkew = gsap.quickTo(lean, "skewX", { duration: 0.3, ease: "power2.out" });
    [draggable] = Draggable.create(svg, {
      type: "x,y",
      minimumMovement: 6,
      zIndexBoost: false,
      onPress() {
        lastX = this.x; lastY = this.y; lastT = performance.now(); vx = vy = 0;
      },
      onDragStart() {
        dragging = true;
        preDrag = baseState;
        preDir = stateCtx.dir;
        svg.style.cursor = "grabbing";
        setState(def.states.dragged ? "dragged" : baseState, { transient: true, duration: 0.25 });
        emit("dragstart", {});
      },
      onDrag() {
        const now = performance.now();
        const dt = Math.max(1, now - lastT) / 1000;
        vx = vx * 0.6 + ((this.x - lastX) / dt) * 0.4;
        vy = vy * 0.6 + ((this.y - lastY) / dt) * 0.4;
        lastX = this.x; lastY = this.y; lastT = now;
        leanRot(clamp(vx * 0.012, -20, 20));
        leanSkew(clamp(-vx * 0.008, -14, 14));
        const speed = Math.hypot(vx, vy);
        if (speed > (def.scaredSpeed || 1100) && stateName !== "scared" && def.states.scared) {
          setState("scared", { transient: true, duration: 0.18 });
          calmSince = 0;
        } else if (stateName === "scared" && speed < 450) {
          calmSince = calmSince || now;
          if (now - calmSince > 380) setState("dragged", { transient: true, duration: 0.35 });
        } else calmSince = 0;
      },
      onRelease() {
        if (!dragging) return;
        dragging = false;
        svg.style.cursor = "grab";
        gsap.to(svg, { x: 0, y: 0, duration: 1.0, ease: "elastic.out(1, 0.5)" });
        gsap.to(lean, { rotation: 0, skewX: 0, duration: 1.1, ease: "elastic.out(1.1, 0.35)", overwrite: true });
        setState(preDrag || "idle", { direction: preDir === -1 ? "left" : undefined, intro: (ctx) => def.landIntro?.(ctx) || gsap.timeline(), introExclude: def.pokeExclude || [] });
        emit("dragend", {});
      },
      onClick() {
        if (opts.interactive) poke();
      },
    });
  } else if (opts.interactive && !opts.bake) {
    svg.addEventListener("click", poke);
  }
  const onKey = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      poke();
    }
  };
  if (opts.interactive && !opts.bake) svg.addEventListener("keydown", onKey);

  if (opts.trackPointer && !opts.bake) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    svg.addEventListener("pointerenter", onEnter);
    svg.addEventListener("pointerleave", onLeave);
  }

  // ---------- public API ----------
  function play() {
    paused = false;
    current?.play();
    return api;
  }
  function pause() {
    paused = true;
    current?.pause();
    return api;
  }
  /** Drive the current state's loop from an input value (0..1): sliders, scroll. */
  function scrub(progress) {
    if (!current || !currentLoop) return api;
    paused = true;
    current.pause();
    current.time(transitionTime + clamp(progress, 0, 0.9999) * currentLoop.duration());
    return api;
  }
  function on(type, fn) {
    listeners.set(type, [...(listeners.get(type) || []), fn]);
    return () => off(type, fn);
  }
  function off(type, fn) {
    listeners.set(type, (listeners.get(type) || []).filter((f) => f !== fn));
  }
  function destroy() {
    gsap.ticker.remove(render);
    current?.kill();
    blinkCall?.kill();
    decayCall?.kill();
    returnCall?.kill();
    draggable?.kill();
    gsap.killTweensOf([svg, lean, ptr, look, ...Object.values(P), ...Object.values(morph)]);
    window.removeEventListener("pointermove", onPointerMove);
    svg.remove();
    listeners.clear();
  }

  const api = {
    setState,
    lookAt,
    play,
    pause,
    scrub,
    poke,
    on,
    off,
    destroy,
    get state() {
      return stateName;
    },
    get direction() {
      return stateCtx.dir === -1 ? "left" : "right";
    },
    get paused() {
      return paused;
    },
    states: Object.keys(def.states).filter((s) => !def.states[s].internal),
    /** Normalized snapshot for automated checks (same shape in the 2D and 3D engines). */
    probe() {
      const n = (el, k) => (el ? parseFloat(gsap.getProperty(el, k)) || 0 : 0);
      const lt = (def.lookTargets || []).find((t) => t.part === "left-pupil") || { x: 1, y: 1 };
      const op = (el) => (el ? Number(getComputedStyle(el).opacity) : 0);
      return {
        state: stateName,
        gaze: [n(P["left-pupil"], "x") / lt.x, n(P["left-pupil"], "y") / lt.y],
        rigUp: -n(P.rig, "y"),
        lean: lean.rotation,
        home: n(svg, "x"),
        rot: [n(P["left-arm"], "rotation"), n(P["right-arm"], "rotation"), n(P.head, "rotation")],
        sc: [n(P.rig, "scaleX"), n(P.rig, "scaleY"), n(P["left-eyelid"], "scaleY")],
        op: [op(P["left-eye-open"]), op(P["left-eye-happy"])],
        all: Object.values(P).map((el) => [n(el, "x"), n(el, "y"), n(el, "rotation") / 4, n(el, "scaleX") * 40, n(el, "scaleY") * 40]),
      };
    },
    el: svg,
    parts: P,
    // Exporter hooks (tools/bake.mjs). Not part of the stable API.
    _internal: {
      def,
      uid,
      render,
      origins: def.origins,
      loopDuration: (name) => def.states[name].duration,
      get master() {
        return current;
      },
      get transitionTime() {
        return transitionTime;
      },
    },
  };

  if (opts.reducedMotion ?? reducedMotionQuery()) {
    // Respect OS setting: hold the pose, no looping motion or pointer chase.
    trackMode = false;
  }
  gsap.set(lids(), { scaleY: 0 }); // blink lids start open
  setState(opts.state, { immediate: true });
  if (!opts.bake) scheduleBlink();
  if (opts.reducedMotion ?? reducedMotionQuery()) pause();
  return api;
}

// Mouth (and other morph) shapes are flat number arrays; GSAP tweens them as keys.
function shapeToObj(arr) {
  const o = {};
  arr.forEach((v, i) => (o["v" + i] = v));
  return o;
}
function objToShape(o) {
  const out = [];
  for (let i = 0; `v${i}` in o; i++) out.push(o[`v${i}`]);
  return out;
}
