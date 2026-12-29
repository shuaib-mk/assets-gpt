/**
 * HEDGEHOG ("Bristle") - rigged 3D character (Three.js + GSAP), vanilla JS.
 *
 * Design spec
 *   Shapes: a round chestnut ball of swept-back spines, a soft tan face that pokes out the
 *           front with a pointed snout and a shiny button nose, round ears, a cream belly,
 *           stubby arms and little oval feet.
 *   Palette (3 hues): spines #8A5A44 / #6E4433, face #F3D3A8 / #E2B988, belly #FFF0DC
 *           (+ blush, ink eyes and nose)
 *   Light: the shared 3D stage; clay material with clearcoat gloss; radial contact shadow.
 *   Personality: shy but brave, a nose-first explorer. Sniffs everything; the spines
 *           bristle when it is startled and lie flat when it is sad.
 *
 * Signature: curl and roll. Tucks into a spiky ball, rolls away and back,
 * then pops open with its spines bristling.
 */
import { createCharacter3D } from "../../../src/rig3d/character3d.js";
import { createBuilder, clay, geo, eyes, mouth, cheeks3, fx3, scaffold3, standardStates3D, reactions3D, pokeIntro3, landIntro3, BASE_EASING3, MOUTH_SHAPES, shadowFollows3, sq3 } from "../../../src/rig3d/kit3d.js";

export const HEDGEHOG_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = { spine: "#8A5A44", spineD: "#6E4433", face: "#F3D3A8", faceD: "#E2B988", belly: "#FFF0DC", nose: "#2F3540" };
const R2D = 180 / Math.PI;

/** Even points on a unit sphere (Fibonacci lattice). */
function lattice(n) {
  const out = [];
  const g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(1 - y * y);
    out.push([Math.cos(g * i) * r, y, Math.sin(g * i) * r]);
  }
  return out;
}
/** XYZ Euler (degrees) that turns +Y onto unit vector d. */
const aimY = ([dx, dy, dz]) => [Math.atan2(dz, dy) * R2D, 0, -Math.asin(Math.max(-1, Math.min(1, dx))) * R2D];
const norm = (v) => {
  const l = Math.hypot(...v);
  return v.map((c) => c / l);
};

function build(B) {
  const spine = clay(C.spine, { rough: 0.55, coat: 0.3 });
  const spineD = clay(C.spineD, { rough: 0.6, coat: 0.2 });
  const face = clay(C.face, { rough: 0.5, coat: 0.3 });
  const faceD = clay(C.faceD, { rough: 0.55, coat: 0.2 });
  const belly = clay(C.belly, { rough: 0.5, coat: 0.3 });
  const nose = clay(C.nose, { rough: 0.2, coat: 1 });
  const sc = scaffold3(B, { shadow: [0.95, 0.55] });
  // everything rides "ball" so the curl rolls around the body centre
  B.joint("ball", "spin", [0, 0.72, 0]);
  for (const [side, x] of [["left", -0.26], ["right", 0.26]]) {
    B.joint(`${side}-leg`, "ball", [x, 0.2, 0.18]);
    B.mesh(`${side}-leg`, geo.sphere(0.13), faceD, { p: [x, 0.08, 0.28], s: [1, 0.6, 1.35] });
  }
  B.joint("body", "ball", [0, 0.1, 0]);
  B.mesh("body", geo.sphere(0.64), spineD, { p: [0, 0.72, -0.08], s: [1, 0.96, 1], name: "body-shape" });
  B.mesh("body", geo.sphere(0.5), belly, { p: [0, 0.56, 0.28], s: [0.82, 0.84, 0.6] });
  // spines: swept back, two tones, on their own joint so they can bristle and flatten
  const c = [0, 0.74, -0.08];
  B.joint("spines", "body", c);
  const cone = geo.cone(0.075, 0.3, 12);
  lattice(110).forEach((n, i) => {
    // keep the back and crown; leave the face and belly bare
    if (n[2] > 0.3 || n[1] < -0.45 || (n[2] > 0.05 && n[1] < 0.35)) return;
    const d = norm([n[0], n[1] + 0.12, n[2] - 0.5]);
    const p = [c[0] + n[0] * 0.6 + d[0] * 0.1, c[1] + n[1] * 0.58 + d[1] * 0.1, c[2] + n[2] * 0.6 + d[2] * 0.1];
    B.mesh("spines", cone, i % 3 ? spine : spineD, { p, r: aimY(d) });
  });
  B.joint("head", "ball", [0, 0.8, 0.2]);
  B.mesh("head", geo.sphere(0.42), face, { p: [0, 0.96, 0.3], s: [1.05, 0.92, 0.95], name: "head-shape" });
  for (const [side, x] of [["left", -0.3], ["right", 0.3]]) {
    B.joint(`${side}-ear`, "head", [x, 1.22, 0.22]);
    B.mesh(`${side}-ear`, geo.sphere(0.11), faceD, { p: [x * 1.05, 1.3, 0.24], s: [1, 1, 0.55] });
    B.mesh(`${side}-ear`, geo.sphere(0.065), belly, { p: [x * 1.05, 1.3, 0.29], s: [1, 1, 0.4], noHit: true });
  }
  B.joint("face", "head", [0, 0.92, 0.6]);
  B.joint("snout", "face", [0, 0.86, 0.62]);
  B.mesh("snout", geo.cone(0.15, 0.26, 28), face, { p: [0, 0.86, 0.78], r: [90, 0, 0] });
  B.mesh("snout", geo.sphere(0.075), nose, { p: [0, 0.86, 0.92], name: "nose" });
  const e = eyes(B, { parent: "face", cx: [-0.17, 0.17], y: 1.04, z: 0.62, rx: 0.12, ry: 0.14, lid: face, yaw: 14 });
  const m = mouth(B, { parent: "face", p: [0, 0.71, 0.66], s: 0.42 });
  const ch = cheeks3(B, "face", [[-0.32, 0.84, 0.56], [0.32, 0.84, 0.56]], 0.075);
  for (const [side, x] of [["left", -0.44], ["right", 0.44]]) {
    B.joint(`${side}-arm`, "ball", [x, 0.66, 0.28]);
    B.mesh(`${side}-arm`, geo.capsule(0.075, 0.16), faceD, { p: [x * 1.12, 0.52, 0.32], r: [0, 0, x < 0 ? -14 : 14] });
  }
  const f = fx3(B, {
    sparkles: [[-1.05, 1.7, 0.3, 0.12], [1.05, 1.85, 0.3, 0.1]],
    tear: [-0.2, 0.95, 0.74],
    sweat: [0.52, 1.5, 0.45],
    dots: [[0.6, 1.6, 0.3, 0.05], [0.78, 1.8, 0.3, 0.07], [0.98, 2.05, 0.3, 0.1]],
    z: [0.6, 1.6, 0.3],
    confetti: [0, 1.6, 0.4],
  });
  return { rest: { ...sc.rest, ...e.rest, ...m.rest, ...ch.rest, ...f.rest }, lookScale: e.look };
}
const probe = build(createBuilder("hedgehog-probe"));

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...probe.rest,
    ball: { rx: 0, rz: 0, x: 0, y: 0 },
    body: { sx: 1, sy: 1, sz: 1 },
    spines: { s: 1, rx: 0 },
    head: { rx: 0, ry: 0, rz: 0, y: 0, z: 0 },
    face: { x: 0, y: 0 },
    snout: { rx: 0, ry: 0, s: 1 },
    "left-ear": { rz: 0, s: 1 },
    "right-ear": { rz: 0, s: 1 },
    "left-arm": { rz: 0, rx: 0, s: 1 },
    "right-arm": { rz: 0, rx: 0, s: 1 },
    "left-leg": { rx: 0, y: 0, s: 1 },
    "right-leg": { rx: 0, y: 0, s: 1 },
  },
};
const sniff = (tl, P, t0) =>
  tl.to(P.snout, { keyframes: [{ rx: -8, ry: 4, duration: 0.08 }, { rx: 0, ry: -4, duration: 0.08 }, { rx: -8, ry: 3, duration: 0.08 }, { rx: 0, ry: 0, duration: 0.1 }] }, t0);
const limbs = ["left-arm", "right-arm", "left-leg", "right-leg", "left-ear", "right-ear"];

const states = {
  ...standardStates3D({
    armsRest: [0, 0],
    armsUp: [-120, 120],
    chin: { part: "right-arm", rx: -60, rz: -40, y: 0.06 },
    wave: { part: "right-arm", rz: 125, swing: -30 },
    flops: [{ part: "left-ear", amp: 5 }, { part: "right-ear", amp: -5 }],
    hop: 0.3,
    jump: 0.45,
    pose: {
      sad: { spines: { s: 0.9, rx: 8 }, head: { rx: 8 } },
      sleep: { head: { rx: 16 }, spines: { s: 0.95 } },
      happy: { spines: { s: 1.08 } },
      celebrate: { spines: { s: 1.1 } },
    },
    extra: {
      idle: (tl, { P }) => {
        sniff(tl, P, 0.2);
        sniff(tl, P, 2.4);
      },
      thinking: (tl, { P }) => sniff(tl, P, 0.6),
      happy: (tl, { P }) => tl.to(P.spines, { s: 1.14, duration: 0.15, yoyo: true, repeat: 1, ease: "power2.out" }, 0.62),
    },
  }),

  signature: {
    duration: 2.4,
    blink: false,
    track: false,
    pose: { look: [0, 0], parts: {} },
    loop(tl, { P, mouthTo }) {
      // wind up: crouch, eyes squeeze, a little gasp
      tl.to(P.rig, { ...sq3(0.12), duration: 0.18, ease: "power2.in" }, 0);
      mouthTo(tl, "o", 0, 0.12);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { s: 0.001, duration: 0.12, ease: "power2.in" }, 0.12);
      tl.to([P["left-eye-closed"], P["right-eye-closed"]], { s: 1, duration: 0.12, ease: "power2.out" }, 0.14);
      // curl: head tucks, limbs pull in, spines stand up
      tl.to(P.head, { rx: 38, z: -0.12, y: -0.08, duration: 0.22, ease: "power2.inOut" }, 0.18);
      tl.to(limbs.map((k) => P[k]), { s: 0.001, duration: 0.18, ease: "power2.in" }, 0.18);
      tl.to(P.spines, { s: 1.18, duration: 0.2, ease: "back.out(2)" }, 0.22);
      tl.to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.18, ease: "power2.out" }, 0.22);
      // roll right one full turn, then back
      tl.to(P.ball, { rz: -360, duration: 0.55, ease: "power1.inOut" }, 0.42).set(P.ball, { rz: 0 }, 0.97);
      tl.to(P.ball, { x: 0.75, duration: 0.55, ease: "power1.inOut" }, 0.42);
      tl.to(P.ball, { rz: 360, duration: 0.55, ease: "power1.inOut" }, 0.99).set(P.ball, { rz: 0 }, 1.54);
      tl.to(P.ball, { x: 0, duration: 0.55, ease: "power1.inOut" }, 0.99);
      tl.to(P.ball, { y: 0.1, duration: 0.14, yoyo: true, repeat: 1, ease: "power2.out" }, 0.69);
      tl.to(P.ball, { y: 0.1, duration: 0.14, yoyo: true, repeat: 1, ease: "power2.out" }, 1.26);
      // pop open: spring up, limbs out, spines bristle and settle, grin
      tl.to(P.rig, { ...sq3(0.14), duration: 0.08, ease: "power2.out" }, 1.56).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.45, ease: "elastic.out(1.1, 0.45)" }, 1.64);
      tl.to(P.rig, { y: 0.18, duration: 0.18, ease: "power2.out" }, 1.64).to(P.rig, { y: 0, duration: 0.16, ease: "power2.in" }, 1.82);
      tl.to(P.head, { rx: 0, z: 0, y: 0, duration: 0.3, ease: "back.out(2)" }, 1.62);
      tl.to(limbs.map((k) => P[k]), { s: 1, duration: 0.3, ease: "back.out(2.2)" }, 1.64);
      tl.to(P.spines, { s: 1.28, duration: 0.12, ease: "power2.out" }, 1.64).to(P.spines, { s: 1, duration: 0.55, ease: "elastic.out(1.2, 0.4)" }, 1.76);
      tl.to([P["left-eye-closed"], P["right-eye-closed"]], { s: 0.001, duration: 0.1, ease: "power2.in" }, 1.62);
      tl.to([P["left-eye-happy"], P["right-eye-happy"]], { s: 1, duration: 0.18, ease: "back.out(2)" }, 1.66).to([P["left-eye-happy"], P["right-eye-happy"]], { s: 0.001, duration: 0.12, ease: "power2.in" }, 2.16);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { s: 1, duration: 0.16, ease: "back.out(2)" }, 2.2);
      mouthTo(tl, "grin", 1.66, 0.16);
      mouthTo(tl, "smile", 2.14, 0.2);
      tl.to([P["sparkle-1"], P["sparkle-2"]], { s: 1, duration: 0.18, ease: "back.out(2)" }, 1.7).to([P["sparkle-1"], P["sparkle-2"]], { s: 0.001, duration: 0.15, ease: "power2.in" }, 2.15);
    },
  },

  ...reactions3D({ armsUp: [-140, 140], armsOut: [-60, 60], extra: { scared: { spines: { s: 1.25 } } } }),
};

export const hedgehogDefinition = {
  name: "hedgehog",
  label: "Hedgehog character (3D)",
  build,
  rest,
  states,
  mouthShapes: MOUTH_SHAPES,
  transitionDuration: 0.45,
  lookAnchor: [0, 1.04, 0.66],
  lookTargets: [
    { part: "left-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "right-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "head", ry: 18, rx: 8 },
  ],
  easing: { ...BASE_EASING3, spines: ["elastic.out(1.2, 0.4)", 1.2], "left-ear": ["elastic.out(1.2, 0.4)", 1.3], "right-ear": ["elastic.out(1.2, 0.4)", 1.4] },
  landIntro: landIntro3,
  pokeIntro: pokeIntro3,
  onRender: shadowFollows3("rig"),
};

export function createHedgehog(container, options = {}) {
  return createCharacter3D(container, hedgehogDefinition, options);
}

export default {
  name: "hedgehog",
  title: "Hedgehog",
  nickname: "Bristle",
  category: "3d",
  tagline: "Shy but brave, a nose-first explorer",
  create: createHedgehog,
  states: [...HEDGEHOG_STATES, "signature"],
};
