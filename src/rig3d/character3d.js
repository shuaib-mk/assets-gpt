/**
 * 3D character rig engine (Three.js + GSAP). Same public API as the 2D engine
 * (src/rig/character.js): setState, lookAt, play, pause, scrub, poke, on, destroy,
 * states, el, parts, so the gallery, React wrapper and preview pages work unchanged.
 *
 * A definition supplies:
 *   build(B)       builds the model with the joint/mesh builder (src/rig3d/kit3d.js)
 *   rest, states   poses and looping timelines, like the 2D engine, on per-joint
 *                  channels { x, y, z, rx, ry, rz (degrees), sx, sy, sz, s }
 *   lookTargets    [{ part, x, y, rx, ry }] gaze contributions (units / degrees at full look)
 *
 * Rendering: one shared WebGLRenderer draws every 3D character on the page into its own
 * 2D canvas, so a gallery of many 3D characters never runs out of WebGL contexts.
 * Interaction: hover gaze, click/tap = signature move (poke), drag = turntable spin
 * with lean, a fast fling scares it, release springs back to face front.
 * Show/hide is always done with scale (never opacity) so every animation exports to glTF.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { gsap } from "gsap";
import { mulberry32 } from "../rig/character.js";
import { createBuilder, STAGE } from "./kit3d.js";

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const D2R = Math.PI / 180;
let uidCounter = 0;

// ---------- shared renderer ----------
let SHARED = null;
export function sharedRenderer() {
  if (SHARED) return SHARED;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.setClearColor(0x000000, 0);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  SHARED = { renderer, env };
  return SHARED;
}

/** Lights + camera shared by every 3D character so the cast is lit and framed identically. */
export function makeStage(scene, aspect = 1) {
  const { env } = sharedRenderer();
  scene.environment = env;
  scene.environmentIntensity = STAGE.envIntensity;
  const hemi = new THREE.HemisphereLight(0xffffff, 0xc9d3db, STAGE.hemi);
  const key = new THREE.DirectionalLight(0xffffff, STAGE.key);
  key.position.set(...STAGE.keyPos); // top-left-front, like the 2D cast
  const rim = new THREE.DirectionalLight(0xffffff, STAGE.rim);
  rim.position.set(...STAGE.rimPos);
  scene.add(hemi, key, rim);
  const cam = new THREE.PerspectiveCamera(STAGE.fov, aspect, 0.1, 50);
  cam.position.set(...STAGE.camPos);
  cam.lookAt(...STAGE.camTarget);
  return cam;
}

const CHANNELS = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, sx: 1, sy: 1, sz: 1, s: 1 };

export function createCharacter3D(container, def, options = {}) {
  if (!container) throw new Error(`${def.name}: container element is required`);
  const opts = { state: "idle", trackPointer: true, draggable: true, interactive: true, autoplay: true, bake: false, seed: 7, label: def.label || def.name, pixelRatio: Math.min(2, window.devicePixelRatio || 1), ...options };
  const uid = `${def.name}3d-${++uidCounter}`;
  let rand = mulberry32(opts.seed);
  const listeners = new Map();
  const emit = (t, d) => (listeners.get(t) || []).forEach((fn) => fn(d));

  // ---------- mount ----------
  const canvas = document.createElement("canvas");
  canvas.className = `kiro-character kiro-character-3d kiro-${def.name}`;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", opts.label);
  canvas.style.cssText = "display:block;width:100%;height:100%;touch-action:none;outline:none;";
  if (opts.interactive) {
    canvas.tabIndex = 0;
    canvas.style.cursor = opts.draggable ? "grab" : "pointer";
  }
  container.appendChild(canvas);
  const ctx2d = canvas.getContext("2d");

  const scene = new THREE.Scene();
  const camera = makeStage(scene);
  const B = createBuilder(def.name);
  def.build(B);
  scene.add(B.root);
  const P = {}; // proxies (animated channels)
  const J = B.joints; // Object3D per joint
  for (const name of Object.keys(J)) P[name] = { ...CHANNELS };

  // ---------- pose plumbing (same model as the 2D engine) ----------
  const look = { x: 0, y: 0 };
  const ptr = { x: 0, y: 0, w: 0 };
  const turn = { ry: 0, rz: 0 }; // drag turntable + lean (interactive only, not exported)
  const poseKeys = {};
  const addKeys = (parts) => {
    for (const [n, props] of Object.entries(parts || {})) {
      if (!P[n]) throw new Error(`${def.name}: pose names unknown joint "${n}"`);
      poseKeys[n] = poseKeys[n] || new Set();
      Object.keys(props).forEach((k) => poseKeys[n].add(k));
    }
  };
  const expandMouth = (morph) => {
    const out = {};
    const shapes = def.mouthShapes || [];
    if (morph?.mouth && shapes.length) shapes.forEach((s) => (out[`mouth-${s}`] = { s: s === morph.mouth ? 1 : 0.001 }));
    return out;
  };
  const poseOf = (st, ctx) => {
    const pose = typeof st.pose === "function" ? st.pose(ctx) : st.pose;
    return { ...pose, parts: { ...expandMouth({ mouth: pose.morph?.mouth ?? def.rest.morph?.mouth }), ...(pose.parts || {}) } };
  };
  addKeys(def.rest.parts);
  addKeys(expandMouth(def.rest.morph));
  for (const st of Object.values(def.states)) {
    addKeys(poseOf(st, { dir: 1 }).parts);
    if (typeof st.pose === "function") addKeys(poseOf(st, { dir: -1 }).parts);
  }
  function resolvePose(name, ctx) {
    const pose = poseOf(def.states[name], ctx);
    const restParts = { ...expandMouth(def.rest.morph), ...def.rest.parts };
    const parts = {};
    for (const [n, keys] of Object.entries(poseKeys)) {
      parts[n] = {};
      keys.forEach((k) => (parts[n][k] = k in (pose.parts[n] || {}) ? pose.parts[n][k] : k in (restParts[n] || {}) ? restParts[n][k] : CHANNELS[k]));
    }
    return { parts, look: pose.look || def.rest.look || [0, 0] };
  }
  const easeFor = (n) => {
    const e = def.easing?.[n] || def.easing?.default || ["power2.inOut", 1];
    return Array.isArray(e) ? e : [e, 1];
  };
  function toPose(target, dur, exclude = []) {
    const tl = gsap.timeline();
    for (const [n, props] of Object.entries(target.parts)) {
      if (exclude.includes(n)) continue;
      const [ease, mult] = easeFor(n);
      const swing = Math.max(...["rx", "ry", "rz"].map((k) => (k in props ? Math.abs(props[k] - P[n][k]) : 0)));
      tl.to(P[n], { ...props, duration: dur * mult * Math.min(1.8, Math.max(1, swing / 110)), ease, overwrite: "auto" }, 0);
    }
    tl.to(look, { x: target.look[0], y: target.look[1], duration: dur * 0.8, ease: "power2.inOut" }, 0);
    return tl;
  }
  function applyPose(target) {
    for (const [n, props] of Object.entries(target.parts)) Object.assign(P[n], props);
    look.x = target.look[0];
    look.y = target.look[1];
  }

  // ---------- state machine ----------
  let current = null, currentLoop = null, transitionTime = 0, stateName = null, baseState = opts.state, stateCtx = { dir: 1 }, returnCall = null, paused = !opts.autoplay;
  let blinkMode = true, trackMode = true;
  const blinkParts = () => ["left-blink", "right-blink"].filter((n) => P[n]).map((n) => P[n]);
  const makeCtx = (extra) => ({
    P, look, rand, bake: opts.bake,
    blinkAt: (tl, t, speed = 1) => {
      if (!opts.bake) return;
      tl.to(blinkParts(), { sy: 0.08, duration: 0.07 * speed, ease: "power2.in" }, t).to(blinkParts(), { sy: 1, duration: 0.13 * speed, ease: "power2.out" }, t + 0.07 * speed);
    },
    mouthTo: (tl, name, t, dur = 0.3) => (def.mouthShapes || []).forEach((s) => tl.to(P[`mouth-${s}`], { s: s === name ? 1 : 0.001, duration: dur, ease: s === name ? "back.out(2)" : "power2.in" }, t)),
    ...extra,
  });
  function setState(name, o = {}) {
    if (!def.states[name]) throw new Error(`${def.name}: unknown state "${name}"`);
    if (opts.bake) rand = mulberry32(opts.seed);
    const ctx = makeCtx({ dir: o.direction === "left" ? -1 : 1 });
    const previous = stateName;
    returnCall?.kill();
    returnCall = null;
    if (!o.transient) baseState = name;
    current?.kill();
    const st = def.states[name];
    const target = resolvePose(name, ctx);
    const dur = o.duration ?? def.transitionDuration ?? 0.45;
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
      if (loop.duration() > st.duration + 1e-6) console.warn(`${def.name}.${name}: loop runs ${loop.duration().toFixed(3)}s, longer than its declared ${st.duration}s`);
      loop.set({}, {}, st.duration);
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
    if (hold && o.then) returnCall = gsap.delayedCall(hold, () => setState(o.then, { direction: o.thenDirection }));
    if (previous !== name || o.direction) emit("statechange", { state: name, previous, direction: o.direction || "right" });
    return api;
  }

  // ---------- blink ----------
  let blinkCall = null;
  function scheduleBlink() {
    blinkCall = gsap.delayedCall(1.6 + rand() * 3.2, () => {
      if (blinkMode && !paused) {
        const sp = blinkMode === "slow" ? 2.6 : 1;
        gsap.timeline().to(blinkParts(), { sy: 0.08, duration: 0.07 * sp, ease: "power2.in" }).to(blinkParts(), { sy: 1, duration: 0.13 * sp, ease: "power2.out" });
      }
      scheduleBlink();
    });
  }

  // ---------- gaze ----------
  let explicitLook = null, hovering = false, decayCall = null;
  const ptrX = gsap.quickTo(ptr, "x", { duration: 0.35, ease: "power3.out" });
  const ptrY = gsap.quickTo(ptr, "y", { duration: 0.35, ease: "power3.out" });
  const faceScreen = () => {
    const r = canvas.getBoundingClientRect();
    const v = new THREE.Vector3(...(def.lookAnchor || [0, 1.3, 0.8])).project(camera);
    return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height, w: r.width };
  };
  function gazeFromClient(cx, cy) {
    const f = faceScreen();
    const dx = cx - f.x, dy = cy - f.y;
    const dist = Math.hypot(dx, dy) || 1;
    const m = clamp(dist / Math.max(f.w * 0.9, 60), 0, 1);
    return [(dx / dist) * m, (dy / dist) * m];
  }
  function engage(cx, cy) {
    const [gx, gy] = gazeFromClient(cx, cy);
    ptrX(gx);
    ptrY(gy);
    gsap.to(ptr, { w: 1, duration: 0.25, ease: "power2.out", overwrite: "auto" });
    decayCall?.kill();
    if (!explicitLook) decayCall = gsap.delayedCall(hovering ? 4 : 1.6, () => gsap.to(ptr, { w: 0, duration: 0.8, ease: "power2.inOut", overwrite: "auto" }));
  }
  const onPointerMove = (e) => {
    if (!explicitLook && trackMode && !dragging) engage(e.clientX, e.clientY);
  };
  function lookAt(x, y) {
    if (x === null || x === undefined) {
      explicitLook = null;
      gsap.to(ptr, { w: 0, duration: 0.6, ease: "power2.inOut", overwrite: "auto" });
      return api;
    }
    explicitLook = [x, y];
    decayCall?.kill();
    const [gx, gy] = gazeFromClient(x, y);
    ptrX(gx);
    ptrY(gy);
    gsap.to(ptr, { w: 1, duration: 0.25, ease: "power2.out", overwrite: "auto" });
    return api;
  }

  // ---------- per-frame: proxies -> Object3D, then draw ----------
  const extra = {}; // look contributions per joint
  function apply() {
    const w = trackMode || explicitLook ? ptr.w : 0;
    const lx = look.x + (ptr.x - look.x) * w;
    const ly = look.y + (ptr.y - look.y) * w;
    for (const k of Object.keys(extra)) delete extra[k];
    for (const t of def.lookTargets || []) extra[t.part] = { x: lx * (t.x || 0), y: -ly * (t.y || 0), ry: lx * (t.ry || 0), rx: ly * (t.rx || 0) };
    for (const [n, g] of Object.entries(J)) {
      const p = P[n], e = extra[n], b = g.userData.base;
      g.position.set(b.x + p.x + (e?.x || 0), b.y + p.y + (e?.y || 0), b.z + p.z);
      g.rotation.set((p.rx + (e?.rx || 0)) * D2R, (p.ry + (e?.ry || 0)) * D2R, p.rz * D2R);
      const s = p.s;
      g.scale.set(Math.max(1e-3, p.sx * s), Math.max(1e-3, p.sy * s), Math.max(1e-3, p.sz * s));
    }
    // drag turntable/lean live on the root only (not part of exported animation)
    B.root.rotation.y = turn.ry * D2R;
    B.root.rotation.z = turn.rz * D2R;
    def.onRender?.({ P, J });
  }
  let size = [0, 0];
  function draw() {
    const r = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round((r.width || container.clientWidth || 240) * opts.pixelRatio));
    const h = Math.max(1, Math.round((r.height || container.clientHeight || 240) * opts.pixelRatio));
    if (w !== size[0] || h !== size[1]) {
      canvas.width = w;
      canvas.height = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      size = [w, h];
    }
    const { renderer } = sharedRenderer();
    renderer.setPixelRatio(1);
    renderer.setSize(w, h, false);
    renderer.render(scene, camera);
    ctx2d.clearRect(0, 0, w, h);
    ctx2d.drawImage(renderer.domElement, 0, 0, w, h);
  }
  let visible = true;
  let renderOn = true;
  const io = typeof IntersectionObserver !== "undefined" && !opts.bake ? new IntersectionObserver((es) => (visible = es[0].isIntersecting)) : null;
  io?.observe(canvas);
  const tick = () => {
    apply();
    if (visible && renderOn) draw();
  };
  if (!opts.bake) gsap.ticker.add(tick); // bake mode renders only on demand

  // ---------- pointer: click = signature, drag = turntable ----------
  const ray = new THREE.Raycaster();
  // hit area: the character's rest-pose bounding box (gaps between tentacles, legs or ears
  // still count as touching the character), excluding the shadow and hidden FX
  const hitBox = new THREE.Box3();
  apply();
  B.root.updateMatrixWorld(true);
  B.root.traverse((o) => {
    if (!o.isMesh || o.userData.noHit) return;
    const s = new THREE.Vector3();
    o.getWorldScale(s);
    if (Math.min(s.x, s.y, s.z) > 0.005) hitBox.expandByObject(o);
  });
  const hit = (e) => {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
    return ray.ray.intersectsBox(hitBox) || ray.intersectObject(B.root, true).some((i) => !i.object.userData.noHit);
  };
  let dragging = false, down = null, vx = 0, lastX = 0, lastT = 0, preDrag = null, preDir = 1, calmSince = 0;
  const onDown = (e) => {
    if (!opts.interactive || !hit(e)) return;
    down = { x: e.clientX, y: e.clientY, ry: turn.ry };
    lastX = e.clientX;
    lastT = e.timeStamp; // input time, not handler time: velocity stays right on slow frames
    vx = 0;
    canvas.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e) => {
    if (!down) return;
    if (!dragging && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6 && opts.draggable) {
      dragging = true;
      preDrag = baseState;
      preDir = stateCtx.dir;
      canvas.style.cursor = "grabbing";
      gsap.killTweensOf(turn);
      setState(def.states.dragged ? "dragged" : baseState, { transient: true, duration: 0.25 });
      emit("dragstart", {});
    }
    if (!dragging) return;
    const now = e.timeStamp;
    const dt = Math.max(4, now - lastT) / 1000;
    const raw = (e.clientX - lastX) / dt;
    vx = vx * 0.6 + raw * 0.4;
    lastX = e.clientX;
    lastT = now;
    turn.ry = down.ry + (e.clientX - down.x) * 0.9; // turntable: drag spins the model
    gsap.to(turn, { rz: clamp(-vx * 0.01, -16, 16), duration: 0.25, ease: "power2.out", overwrite: "auto" });
    // browsers coalesce pointer moves to one per frame, so take the larger of the raw and
    // smoothed speeds: a fling registers even on a slow frame
    const speed = Math.max(Math.abs(vx), Math.abs(raw) * 0.8);
    if (speed > (def.scaredSpeed || 1100) && stateName !== "scared" && def.states.scared) {
      setState("scared", { transient: true, duration: 0.18 });
      calmSince = 0;
    } else if (stateName === "scared" && speed < 450) {
      calmSince = calmSince || now;
      if (now - calmSince > 380) setState("dragged", { transient: true, duration: 0.35 });
    } else calmSince = 0;
  };
  const onUp = () => {
    if (!down) return;
    down = null;
    if (!dragging) return poke();
    dragging = false;
    canvas.style.cursor = "grab";
    // spring back to face front by the shortest way round
    const home = Math.round(turn.ry / 360) * 360;
    gsap.to(turn, { ry: home, rz: 0, duration: 1.1, ease: "elastic.out(1, 0.5)", onComplete: () => (turn.ry = 0) });
    setState(preDrag || "idle", { direction: preDir === -1 ? "left" : undefined, intro: def.landIntro, introExclude: ["rig"] });
    emit("dragend", {});
  };
  const onKey = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      poke();
    }
  };
  if (!opts.bake && opts.interactive) {
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("keydown", onKey);
    canvas.addEventListener("pointerenter", () => (hovering = true));
    canvas.addEventListener("pointerleave", () => (hovering = false));
  }
  if (!opts.bake && opts.trackPointer) window.addEventListener("pointermove", onPointerMove, { passive: true });

  function poke() {
    if (dragging) return api;
    const sig = def.states.signature ? "signature" : null;
    const back = baseState === "happy" || baseState === sig ? "idle" : baseState;
    const backDir = stateCtx.dir === -1 && baseState === "walk" ? "left" : undefined;
    if (sig) setState(sig, { transient: true, once: true, then: back, thenDirection: backDir, duration: 0.25 });
    else setState("happy", { transient: true, hold: 1.8, then: back, thenDirection: backDir });
    emit("poke", { signature: !!sig });
    return api;
  }

  // ---------- public API ----------
  const api = {
    setState,
    lookAt,
    play() {
      paused = false;
      current?.play();
      return api;
    },
    pause() {
      paused = true;
      current?.pause();
      return api;
    },
    scrub(progress) {
      if (!current || !currentLoop) return api;
      paused = true;
      current.pause();
      current.time(transitionTime + clamp(progress, 0, 0.9999) * currentLoop.duration());
      return api;
    },
    poke,
    on(t, fn) {
      listeners.set(t, [...(listeners.get(t) || []), fn]);
      return () => listeners.set(t, (listeners.get(t) || []).filter((f) => f !== fn));
    },
    destroy() {
      gsap.ticker.remove(tick);
      current?.kill();
      blinkCall?.kill();
      decayCall?.kill();
      returnCall?.kill();
      io?.disconnect();
      gsap.killTweensOf([look, ptr, turn, ...Object.values(P)]);
      window.removeEventListener("pointermove", onPointerMove);
      scene.traverse((o) => {
        o.geometry?.dispose();
        if (o.material) [].concat(o.material).forEach((m) => { m.map?.dispose(); m.dispose(); });
      });
      canvas.remove();
      listeners.clear();
    },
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
      const lt = (def.lookTargets || []).find((t) => t.part === "left-pupil") || { x: 1, y: 1 };
      const pj = J["left-pupil"], pb = pj.userData.base, pp = P["left-pupil"];
      const U = 75; // 3D units -> roughly 2D SVG units at the same on-screen size
      return {
        state: stateName,
        gaze: [(pj.position.x - pb.x - pp.x) / lt.x, -(pj.position.y - pb.y - pp.y) / lt.y],
        rigUp: P.rig.y * U,
        lean: -turn.rz,
        turn: turn.ry,
        home: turn.ry,
        rot: [P["left-arm"].rz, P["left-arm"].rx, P["right-arm"].rz, P["right-arm"].rx, P.head.rx, P.head.ry, P.head.rz],
        sc: [P.rig.sx, P.rig.sy, P["left-blink"]?.sy ?? 1, (P["left-eyelid"]?.s ?? 0) * (P["left-eyelid"]?.sy ?? 0)],
        op: [P["left-eye-open"]?.s ?? 1, P["left-eye-happy"]?.s ?? 0],
        all: Object.values(P).map((p) => [p.x * U, p.y * U, p.z * U, p.rx / 4, p.ry / 4, p.rz / 4, p.sx * 40, p.sy * 40, p.sz * 40, p.s * 40]),
      };
    },
    el: canvas,
    parts: P,
    is3d: true,
    _internal: {
      def, uid, scene, camera, root: B.root, joints: J, apply,
      render: () => {
        apply();
        draw();
      },
      loopDuration: (n) => def.states[n].duration,
      get master() {
        return current;
      },
      get transitionTime() {
        return transitionTime;
      },
      gaze: () => ({ ...ptr, look: { ...look } }),
      /** Checks only: stop drawing so input timing is not limited by a software GPU. */
      setRender: (on) => (renderOn = on),
    },
  };

  setState(opts.state, { immediate: true });
  apply();
  if (!opts.bake) scheduleBlink();
  if (opts.reducedMotion ?? (typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches)) {
    trackMode = false;
    api.pause();
  }
  return api;
}
