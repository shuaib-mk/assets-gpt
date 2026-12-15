/**
 * Character kit: the parts every character shares, so a character file only
 * carries its own body, props, palette and motion.
 *
 *   eyes()      sclera, pupil + glints, pose lids, blink lids, happy arcs, closed arcs
 *   mouth()     morphing mouth (10 shapes) with a tongue clipped to the mouth
 *   fx()        sparkles, tear, sweat, thought dots, Zzz, confetti
 *   shadow()    soft radial ground shadow that shrinks as the character lifts
 *   loops       ready-made FX timelines (confetti burst, Zzz, thought dots, tear)
 *   reactions() the internal `dragged` / `scared` states used by drag
 *
 * Geometry is written in SVG user units on the shared stage: ground line y=214,
 * centre x=120, viewBox -20 -40 280 280.
 */
import { gsap } from "gsap";

export const VIEWBOX = "-20 -40 280 280";
export const GROUND = 214;

export const FX = {
  gold: "#FFC800",
  sky: "#1CB0F6",
  blush: "#FF9DB8",
  orange: "#FF9600",
  green: "#9DEB4F",
  white: "#FFFFFF",
  ink: "#23303B",
  cloud: "#C9D3DB",
};

export const T = { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 };
/** Volume-keeping squash: a > 0 squashes, a < 0 stretches. */
export const sq = (a) => ({ scaleY: 1 - a, scaleX: 1 + a * 0.85 });
export const pair = (base, o) => ({ [`left-${base}`]: o, [`right-${base}`]: o });
export const cheeks = (o) => pair("cheek", o);
const r2 = (n) => Math.round(n * 100) / 100;

export const radial = (id, cx, cy, r, stops) =>
  `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${r2(cx)}" cy="${r2(cy)}" r="${r2(r)}">${stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`)
    .join("")}</radialGradient>`;

/** Clay shading: light top-left -> base -> deep bottom-right, for a mass centred at (cx, cy) of radius r. */
export const clay = (id, cx, cy, r, [light, base, deep]) =>
  radial(id, cx - r * 0.35, cy - r * 0.4, r * 1.45, [[0, light], [0.45, base], [1, deep]]);

/** 4-point sparkle centred on (x, y). */
export const star = (x, y, r) => {
  const k = r * 0.16;
  return `M${x} ${y - r}C${x + k} ${y - k} ${x + k} ${y - k} ${x + r} ${y}C${x + k} ${y + k} ${x + k} ${y + k} ${x} ${y + r}C${x - k} ${y + k} ${x - k} ${y + k} ${x - r} ${y}C${x - k} ${y - k} ${x - k} ${y - k} ${x} ${y - r}Z`;
};
/** 5-point star (props: hats, wands, badges). */
export const star5 = (x, y, R, r = R * 0.48) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r : R;
    return `${r2(x + Math.cos(a) * rr)} ${r2(y + Math.sin(a) * rr)}`;
  });
  return `M${pts.join("L")}Z`;
};
/** Water drop with its tip up, centred at (x, y + 4). */
export const drop = (x, y, s = 1) =>
  `M${x} ${y - 13 * s}C${x + 3 * s} ${y - 7 * s} ${x + 6 * s} ${y - 4 * s} ${x + 6 * s} ${y}C${x + 6 * s} ${y + 4 * s} ${x + 3 * s} ${y + 6 * s} ${x} ${y + 6 * s}C${x - 3 * s} ${y + 6 * s} ${x - 6 * s} ${y + 4 * s} ${x - 6 * s} ${y}C${x - 6 * s} ${y - 4 * s} ${x - 3 * s} ${y - 7 * s} ${x} ${y - 13 * s}Z`;

// ------------------------------------------------------------------ eyes
/**
 * @param {string} u uid
 * @param {{cx:[number,number], cy:number, rx?:number, ry?:number, lidFill:string,
 *          ink?:string, arc?:string, lidLine?:string, sclera?:string, scleraEdge?:string, rim?:string}} o
 */
export function eyes(u, o) {
  const rx = o.rx ?? 17, ry = o.ry ?? 21;
  const kx = rx / 17, ky = ry / 21;
  const ink = o.ink ?? FX.ink, arc = o.arc ?? FX.ink, lidLine = o.lidLine ?? FX.ink;
  const cy = o.cy;
  const defs = [];
  const parts = {};
  const origins = {};
  const rest = {};
  ["left", "right"].forEach((side, i) => {
    const cx = o.cx[i];
    const X = (dx) => r2(cx + dx * kx), Y = (dy) => r2(cy + dy * ky);
    defs.push(radial(`${u}-eye${side}`, cx - 6 * kx, cy - 8 * ky, 26 * kx, [[0, o.sclera ?? FX.white], [0.55, o.sclera ?? FX.white], [1, o.scleraEdge ?? "#E3ECF2"]]));
    defs.push(`<clipPath id="${u}-clip${side}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath>`);
    const lid = (name) => `<g data-part="${side}-${name}">
                <path d="M${X(-23)} ${Y(-30)}H${X(23)}V${Y(16)}C${X(15)} ${Y(24)} ${X(-15)} ${Y(24)} ${X(-23)} ${Y(16)}Z" fill="${o.lidFill}"/>
                <path d="M${X(-19)} ${Y(17)}C${X(-12)} ${Y(24.5)} ${X(12)} ${Y(24.5)} ${X(19)} ${Y(17)}" fill="none" stroke="${lidLine}" stroke-width="${r2(3 * kx)}" stroke-linecap="round"/>
              </g>`;
    parts[side] = `<g data-part="${side}-eye">
          <g data-part="${side}-eye-open">
            ${o.rim ? `<ellipse cx="${cx}" cy="${cy}" rx="${r2(rx + 1.4)}" ry="${r2(ry + 1.4)}" fill="${o.rim}"/>` : ""}
            <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${u}-eye${side})"/>
            <g data-part="${side}-pupil">
              <circle cx="${cx}" cy="${Y(2)}" r="${r2(10 * kx)}" fill="${ink}"/>
              <circle cx="${X(-4)}" cy="${Y(-3)}" r="${r2(3.8 * kx)}" fill="${FX.white}"/>
              <circle cx="${X(4)}" cy="${Y(6.5)}" r="${r2(1.7 * kx)}" fill="${FX.white}"/>
            </g>
            <g clip-path="url(#${u}-clip${side})">${lid("eyelid")}${lid("blink")}</g>
          </g>
          <g data-part="${side}-eye-happy"><path d="M${X(-13)} ${Y(4)}C${X(-8)} ${Y(-9)} ${X(8)} ${Y(-9)} ${X(13)} ${Y(4)}" fill="none" stroke="${arc}" stroke-width="${r2(5.5 * kx)}" stroke-linecap="round"/></g>
          <g data-part="${side}-eye-closed"><path d="M${X(-12)} ${Y(1)}C${X(-7)} ${Y(11)} ${X(7)} ${Y(11)} ${X(12)} ${Y(1)}" fill="none" stroke="${arc}" stroke-width="${r2(5 * kx)}" stroke-linecap="round"/></g>
        </g>`;
    Object.assign(origins, {
      [`${side}-eye`]: [cx, cy],
      [`${side}-eye-open`]: [cx, cy],
      [`${side}-eye-happy`]: [cx, Y(-2)],
      [`${side}-eye-closed`]: [cx, Y(6)],
      [`${side}-pupil`]: [cx, Y(2)],
      [`${side}-eyelid`]: [cx, Y(-30)],
      [`${side}-blink`]: [cx, Y(-30)],
    });
  });
  Object.assign(rest, {
    ...pair("eye", { x: 0, scaleX: 1, scaleY: 1 }),
    ...pair("eye-open", { scaleX: 1, scaleY: 1, opacity: 1 }),
    ...pair("eye-happy", { scaleX: 0.6, scaleY: 0.6, opacity: 0 }),
    ...pair("eye-closed", { scaleX: 0.7, scaleY: 0.7, opacity: 0 }),
    ...pair("pupil", { scaleX: 1, scaleY: 1 }),
    ...pair("eyelid", { scaleY: 0, rotation: 0 }),
  });
  return { defs: defs.join("\n"), left: parts.left, right: parts.right, origins, rest, lookScale: { x: 6 * kx, y: 7 * ky } };
}

export const EYES = {
  happy: { ...pair("eye-open", { scaleY: 0.1, opacity: 0 }), ...pair("eye-happy", { scaleX: 1, scaleY: 1, opacity: 1 }) },
  closed: { ...pair("eye-open", { scaleY: 0.1, opacity: 0 }), ...pair("eye-closed", { scaleX: 1, scaleY: 1, opacity: 1 }) },
  wide: { ...pair("eye-open", { scaleX: 1.18, scaleY: 1.18 }), ...pair("pupil", { scaleX: 0.62, scaleY: 0.62 }) },
  sad: { "left-eyelid": { scaleY: 0.42, rotation: -14 }, "right-eyelid": { scaleY: 0.42, rotation: 14 } },
  squint: { "right-eyelid": { scaleY: 0.32, rotation: -6 } },
};

// ------------------------------------------------------------------ mouth
// Closed 2-cubic shapes authored around (120, 155); mouth() moves and scales them.
const MOUTH_BASE = {
  smile: [107, 149, 113, 152, 127, 152, 133, 149, 131, 160, 109, 160],
  grin: [99, 146, 111, 150, 129, 150, 141, 146, 139, 173, 101, 173],
  open: [103, 145, 112, 141, 128, 141, 137, 145, 141, 176, 99, 176],
  frown: [107, 161, 111, 150, 129, 150, 133, 161, 128, 157, 112, 157],
  hmm: [109, 155, 116, 152, 126, 150, 133, 152, 128, 157, 114, 158],
  hmm2: [107, 152, 112, 150, 124, 152, 131, 155, 126, 158, 112, 157],
  o: [114, 155, 115, 149, 125, 149, 126, 155, 125, 161, 115, 161],
  "o-big": [113, 155, 114, 147.5, 126, 147.5, 127, 155, 126, 162.5, 114, 162.5],
  scared: [107, 152, 109, 140, 131, 140, 133, 152, 131, 168, 109, 168],
  wave: [102, 147, 112, 151, 128, 151, 138, 147, 135, 167, 105, 167],
};
export const mouthPath = (s) => {
  const v = s.map(r2);
  return `M${v[0]} ${v[1]}C${v[2]} ${v[3]} ${v[4]} ${v[5]} ${v[6]} ${v[7]}C${v[8]} ${v[9]} ${v[10]} ${v[11]} ${v[0]} ${v[1]}Z`;
};

/** @param {{cx:number, cy:number, s?:number, fill?:string, tongue?:string|null}} o */
export function mouth(u, o) {
  const s = o.s ?? 1;
  const shapes = Object.fromEntries(
    Object.entries(MOUTH_BASE).map(([k, v]) => [k, v.map((n, i) => (i % 2 ? o.cy + (n - 155) * s : o.cx + (n - 120) * s))]),
  );
  const tongue = o.tongue === null ? "" : `<g clip-path="url(#${u}-mouthclip)"><ellipse cx="${o.cx}" cy="${r2(o.cy + 14 * s)}" rx="${r2(13 * s)}" ry="${r2(8 * s)}" fill="${o.tongue ?? FX.blush}"/></g>`;
  return {
    defs: `<clipPath id="${u}-mouthclip"><path data-morph="mouth" d="${mouthPath(shapes.smile)}"/></clipPath>`,
    markup: `<g data-part="mouth"><path data-part="mouth-shape" data-morph="mouth" d="${mouthPath(shapes.smile)}" fill="${o.fill ?? FX.ink}"/>${tongue}</g>`,
    morph: { shapes, build: mouthPath, targets: ['[data-morph="mouth"]'] },
    origins: { mouth: [o.cx, o.cy - 1 * s] },
    rest: { mouth: { x: 0, y: 0, scaleX: 1, scaleY: 1 } },
  };
}

// ------------------------------------------------------------------ fx
export const CONFETTI = Array.from({ length: 14 }, (_, i) => i);
const confettiColor = (i) => [FX.gold, FX.sky, FX.blush, FX.green, FX.orange][i % 5];

/**
 * @param {{sparkles:[[x,y,r],[x,y,r]], tear:[x,y], sweat:[x,y], dots:[[x,y,r],[x,y,r],[x,y,r]],
 *          z:[x,y], confetti:[x,y], zColor?:string}} o
 */
export function fx(o) {
  const [tx, ty] = o.tear, [wx, wy] = o.sweat, [zx, zy] = o.z, [cx, cy] = o.confetti;
  const markup = `<g data-part="fx">
    ${o.sparkles.map(([x, y, r], i) => `<g data-part="sparkle-${i + 1}"><path d="${star(x, y, r)}" fill="${FX.gold}"/></g>`).join("")}
    <g data-part="tear"><path d="${drop(tx, ty)}" fill="${FX.sky}"/><ellipse cx="${tx - 2}" cy="${ty + 1}" rx="1.6" ry="2.4" fill="${FX.white}" opacity="0.8"/></g>
    <g data-part="sweat"><path d="${drop(wx, wy)}" fill="${FX.sky}"/><ellipse cx="${wx - 2}" cy="${wy + 1}" rx="1.6" ry="2.4" fill="${FX.white}" opacity="0.8"/></g>
    ${o.dots.map(([x, y, r], i) => `<g data-part="dot-${i + 1}"><circle cx="${x}" cy="${y}" r="${r}" fill="${FX.white}" stroke="${FX.cloud}" stroke-width="2"/></g>`).join("")}
    ${[1, 2, 3].map((i) => `<g data-part="z-${i}"><path d="M${zx - 7} ${zy - 7}H${zx + 7}L${zx - 7} ${zy + 7}H${zx + 7}" fill="none" stroke="${o.zColor ?? FX.ink}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>`).join("")}
    ${CONFETTI.map((i) =>
      i % 3 === 0
        ? `<g data-part="confetti-${i}"><circle cx="${cx}" cy="${cy}" r="3.6" fill="${confettiColor(i)}"/></g>`
        : `<g data-part="confetti-${i}"><rect x="${cx - 3}" y="${cy - 5}" width="6" height="10" rx="2" fill="${confettiColor(i)}"/></g>`,
    ).join("")}
  </g>`;
  const origins = {
    ...Object.fromEntries(o.sparkles.map(([x, y], i) => [`sparkle-${i + 1}`, [x, y]])),
    tear: [tx, ty + 1],
    sweat: [wx, wy + 1],
    ...Object.fromEntries(o.dots.map(([x, y], i) => [`dot-${i + 1}`, [x, y]])),
    "z-1": [zx, zy], "z-2": [zx, zy], "z-3": [zx, zy],
    ...Object.fromEntries(CONFETTI.map((i) => [`confetti-${i}`, [cx, cy]])),
  };
  const rest = {
    "sparkle-1": { scaleX: 0.4, scaleY: 0.4, rotation: 0, opacity: 0 },
    "sparkle-2": { scaleX: 0.4, scaleY: 0.4, rotation: 0, opacity: 0 },
    tear: { y: 0, opacity: 0 },
    sweat: { y: 0, opacity: 0 },
    ...Object.fromEntries([1, 2, 3].map((i) => [`dot-${i}`, { y: 0, scaleX: 0.3, scaleY: 0.3, opacity: 0 }])),
    ...Object.fromEntries([1, 2, 3].map((i) => [`z-${i}`, { ...T, opacity: 0 }])),
    ...Object.fromEntries(CONFETTI.map((i) => [`confetti-${i}`, { ...T, opacity: 0 }])),
  };
  return { markup, origins, rest };
}

export const SPARKLES_ON = { "sparkle-1": { scaleX: 1, scaleY: 1, opacity: 1 }, "sparkle-2": { scaleX: 1, scaleY: 1, opacity: 1 } };

// ------------------------------------------------------------------ fx loops
export const loops = {
  /** Sparkles pulse and turn a quarter (a 4-point star at 90 deg equals 0 deg). Seamless over `dur`. */
  sparkles(tl, P, dur = 1) {
    const s = [P["sparkle-1"], P["sparkle-2"]];
    tl.to(s, { keyframes: [{ scaleX: 0.6, scaleY: 0.6, duration: dur / 2, ease: "sine.inOut" }, { scaleX: 1, scaleY: 1, duration: dur / 2, ease: "sine.inOut" }], rotation: 90, duration: dur, ease: "none" }, 0);
    tl.set(s, { rotation: 0 }, dur);
  },
  /** A tear slides down a cheek within `dur` (>= 3s). */
  tear(tl, P, t0 = 0.4, fall = 24) {
    tl.to(P.tear, { opacity: 1, duration: 0.3, ease: "power2.out" }, t0)
      .to(P.tear, { y: fall, duration: 1.6, ease: "power1.in" }, t0)
      .to(P.tear, { opacity: 0, duration: 0.3, ease: "power2.in" }, t0 + 1.3)
      .set(P.tear, { y: 0 }, t0 + 2.5);
  },
  /** Thought bubbles pop in, bob, pop out. Fits a 3s loop. */
  thought(tl, P) {
    ["dot-1", "dot-2", "dot-3"].forEach((d, i) => {
      tl.to(P[d], { opacity: 1, scaleX: 1, scaleY: 1, duration: 0.35, ease: "back.out(3)" }, 0.2 + i * 0.3);
      tl.to(P[d], { y: -3, duration: 0.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.9 + i * 0.12);
      tl.to(P[d], { opacity: 0, scaleX: 0.6, scaleY: 0.6, duration: 0.3, ease: "power2.in" }, 2.3 + i * 0.06);
      tl.set(P[d], { scaleX: 0.3, scaleY: 0.3 }, 2.8);
    });
  },
  /** Three Zs rise on one shared phase so the loop is seamless; all hidden at phase 0. */
  zzz(tl, P, dur = 3.6) {
    const zs = [P["z-1"], P["z-2"], P["z-3"]];
    const rise = gsap.parseEase("power1.out"), grow = gsap.parseEase("power2.out");
    const life = dur * (2 / 3), gap = dur / 6;
    const phase = { p: 0 };
    tl.to(phase, {
      p: 1,
      duration: dur,
      ease: "none", // phase driver only; each Z's own motion below is eased
      onUpdate: () => {
        zs.forEach((z, i) => {
          const lp = ((((phase.p * dur - i * gap) % dur) + dur) % dur) / life;
          if (lp >= 1) return gsap.set(z, { opacity: 0 });
          const op = lp < 0.2 ? lp / 0.2 : lp > 0.7 ? (1 - lp) / 0.3 : 1;
          const s = (0.55 + 0.55 * grow(lp)) * (1 + i * 0.12);
          gsap.set(z, { x: 22 * lp + 4 * Math.sin(lp * Math.PI * 2), y: -48 * rise(lp), rotation: -10 + 20 * lp, scaleX: s, scaleY: s, opacity: op * op * (3 - 2 * op) });
        });
      },
    }, 0);
  },
  /** Confetti burst on ballistic arcs starting at t0; new spread every cycle when the state has refresh. */
  confetti(tl, P, rand, t0 = 0.4, power = 1) {
    const spread = CONFETTI.map(() => ({}));
    tl.call(() => spread.forEach((s) => {
      const a = -Math.PI / 2 + (rand() - 0.5) * 2.4;
      const d = (70 + rand() * 35) * power;
      Object.assign(s, { dx: Math.cos(a) * d * 1.1, dy: Math.sin(a) * d, rot: (rand() - 0.5) * 900, sc: 0.7 + rand() * 0.5 });
    }), null, 0);
    CONFETTI.forEach((i) => {
      const el = P[`confetti-${i}`], s = spread[i];
      tl.set(el, { x: 0, y: 0, rotation: 0, opacity: 1, scaleX: () => s.sc, scaleY: () => s.sc }, t0);
      tl.to(el, { x: () => s.dx, duration: 1.3, ease: "power2.out" }, t0);
      tl.to(el, { y: () => s.dy, duration: 0.45, ease: "power2.out" }, t0);
      tl.to(el, { y: () => s.dy + 110, duration: 0.95, ease: "power2.in" }, t0 + 0.45);
      tl.to(el, { rotation: () => s.rot, duration: 1.4, ease: "power1.out" }, t0);
      tl.to(el, { opacity: 0, duration: 0.3, ease: "power2.in" }, t0 + 1.05 + (i % 4) * 0.08);
    });
  },
  /** Hop: anticipation squash, launch stretch, hang, fall, land squash, elastic settle. Returns end time. */
  hop(tl, el, t0 = 0, height = 36, { squash = 0.14, land = 0.15 } = {}) {
    tl.to(el, { ...sq(squash), duration: 0.12, ease: "power2.out" }, t0)
      .to(el, { ...sq(-0.1), duration: 0.18, ease: "power2.out" }, t0 + 0.12)
      .to(el, { scaleX: 1, scaleY: 1, duration: 0.2, ease: "power1.inOut" }, t0 + 0.3)
      .to(el, { ...sq(-0.06), duration: 0.16, ease: "power2.in" }, t0 + 0.5)
      .to(el, { ...sq(land), duration: 0.1, ease: "power2.out" }, t0 + 0.66)
      .to(el, { scaleX: 1, scaleY: 1, duration: 0.24, ease: "elastic.out(1.2, 0.5)" }, t0 + 0.76);
    tl.to(el, { y: -height, duration: 0.3, ease: "power2.out" }, t0 + 0.12).to(el, { y: 0, duration: 0.24, ease: "power2.in" }, t0 + 0.42);
    return t0 + 1;
  },
  /** Secondary sway with follow-through for floppy parts (plumes, ears, hat tips). Seamless over dur. */
  sway(tl, el, amp, dur, t0 = 0, base = 0) {
    tl.to(el, { keyframes: [{ rotation: base + amp, duration: dur / 4, ease: "sine.inOut" }, { rotation: base - amp, duration: dur / 2, ease: "sine.inOut" }, { rotation: base, duration: dur / 4, ease: "sine.inOut" }] }, t0);
  },
  /** Breathing: subtle stretch on the squash root, seamless over 2*period*n. */
  breathe(tl, el, period = 1, times = 4, amt = 0.03) {
    tl.to(el, { scaleY: 1 + amt, scaleX: 1 - amt / 2, duration: period, yoyo: true, repeat: times - 1, ease: "sine.inOut" }, 0);
  },
};

// ------------------------------------------------------------------ ground shadow
export function shadow(u, rx = 76) {
  return {
    defs: radial(`${u}-shadow`, 120, GROUND, rx, [[0, FX.ink, 0.28], [0.55, FX.ink, 0.14], [1, FX.ink, 0]]),
    markup: `<g data-part="shadow"><g data-part="shadow-shape"><circle cx="120" cy="${GROUND}" r="${rx}" fill="url(#${u}-shadow)"/></g></g>`,
    origins: { shadow: [120, GROUND], "shadow-shape": [120, GROUND] },
    /** call after createCharacter: flattens the circle into an ellipse (falloff stays soft) */
    flatten: (api, ry = 12) => gsap.set(api.parts["shadow-shape"], { scaleY: ry / rx }),
  };
}
/** onRender hook: the shadow shrinks and fades as `lift` part rises. `base` is a float offset already in y. */
export const shadowFollows = (part = "rig", extra = () => 0) => ({ P, gsap: g }) => {
  const lift = Math.max(0, -g.getProperty(P[part], "y") + extra(P, g));
  const k = Math.min(lift, 80) / 80;
  g.set(P.shadow, { scaleX: 1 - k * 0.45, scaleY: 1 - k * 0.45, opacity: 1 - k * 0.55 });
};

// ------------------------------------------------------------------ drag reactions
/**
 * Internal `dragged` and `scared` states. Pass the arm/leg poses for this body.
 * @param {{armsUp:[number,number], armsOut:[number,number], legs?:boolean, extra?:{dragged?:object, scared?:object}}} o
 */
export function reactions(o) {
  const legs = o.legs !== false;
  return {
    dragged: {
      internal: true,
      duration: 0.8,
      pose: {
        look: [0, -0.2],
        morph: { mouth: "o" },
        parts: {
          ...pair("eye-open", { scaleX: 1.06, scaleY: 1.06 }),
          "left-arm": { rotation: o.armsOut[0] },
          "right-arm": { rotation: o.armsOut[1] },
          ...(legs ? { "left-leg": { rotation: 10, y: 2 }, "right-leg": { rotation: -10, y: 2 } } : {}),
          rig: { ...sq(-0.05) },
          ...(o.extra?.dragged || {}),
        },
      },
      loop(tl, { P }) {
        if (legs) {
          tl.to(P["left-leg"], { rotation: -8, duration: 0.2, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
          tl.to(P["right-leg"], { rotation: 8, duration: 0.2, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.1);
        } else {
          tl.to(P["left-arm"], { rotation: `+=10`, duration: 0.2, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
          tl.to(P["right-arm"], { rotation: `-=10`, duration: 0.2, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.1);
        }
      },
    },
    scared: {
      internal: true,
      duration: 0.4,
      blink: false,
      pose: {
        look: [0, 0],
        morph: { mouth: "scared" },
        parts: {
          rig: { ...sq(-0.06) },
          ...cheeks({ opacity: 0, scaleX: 0.6, scaleY: 0.6 }),
          ...EYES.wide,
          "left-arm": { rotation: o.armsUp[0] },
          "right-arm": { rotation: o.armsUp[1] },
          sweat: { opacity: 1 },
          ...(o.extra?.scared || {}),
        },
      },
      loop(tl, { P }) {
        const d = Math.sign(o.armsUp[0]) || 1;
        tl.to(P["left-arm"], { rotation: o.armsUp[0] - 25 * d, duration: 0.1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
        tl.to(P["right-arm"], { rotation: o.armsUp[1] + 25 * d, duration: 0.1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
        tl.to(P.spin, { rotation: 2.5, duration: 0.05, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0);
        tl.to(P.sweat, { y: 8, duration: 0.4, ease: "power1.in" }, 0);
      },
    },
  };
}

/** Standard poke / land intros (squash bounce from the feet). */
export const pokeIntro = ({ P }) =>
  gsap.timeline()
    .to(P.rig, { ...sq(0.26), y: 0, duration: 0.09, ease: "power2.out" })
    .to(P.rig, { ...sq(-0.14), y: -18, duration: 0.18, ease: "power2.out" })
    .to(P.rig, { ...sq(0.1), y: 0, duration: 0.16, ease: "power2.in" })
    .to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.45, ease: "elastic.out(1, 0.45)" });
export const landIntro = ({ P }) =>
  gsap.timeline()
    .to(P.rig, { ...sq(0.18), y: 0, duration: 0.1, ease: "power2.out" })
    .to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.6, ease: "elastic.out(1, 0.45)" });

export const BASE_EASING = {
  default: ["power2.inOut", 1],
  rig: ["elastic.out(1, 0.55)", 1.5],
  body: ["elastic.out(1, 0.55)", 1.5],
  head: ["back.out(1.6)", 1],
  "left-arm": ["back.out(1.7)", 1.1],
  "right-arm": ["back.out(1.7)", 1.1],
  "left-eye-happy": ["back.out(2.5)", 0.9],
  "right-eye-happy": ["back.out(2.5)", 0.9],
  "left-eye-closed": ["back.out(2)", 1.2],
  "right-eye-closed": ["back.out(2)", 1.2],
};

/** Root rest values every character shares. */
export const ROOT_REST = {
  rig: { ...T },
  spin: { rotation: 0 },
  head: { x: 0, y: 0, rotation: 0 },
};

/** Descriptor helper so tools and the gallery can find any character module the same way. */
export function describe(name, create, states, meta = {}) {
  return { name, create, states, category: "characters", ...meta };
}
