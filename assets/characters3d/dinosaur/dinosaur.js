/**
 * DINOSAUR ("Stomp") - rigged 3D character (Three.js + GSAP), vanilla JS.
 *
 * Design spec
 *   Shapes: a friendly baby T-rex. Big round head with a broad rounded snout and nostrils,
 *           a pear-shaped body with a cream belly, a thick tapered tail that curls out to
 *           the side, a row of orange back plates from crown to tail tip, tiny T-rex arms,
 *           and big sturdy legs with chunky feet and cream toenails. No wings, no fire.
 *   Palette (3 hues): skin #7CCF5B / #5AAE3E, belly #FFE7A3, plates #FF9F43 / #F07F22
 *           (+ blush, ink eyes and nostrils)
 *   Light: the shared 3D stage; clay material with clearcoat gloss; radial contact shadow.
 *   Personality: big-hearted and a bit clumsy, a tiny tyrant who wants to look scary but
 *           mostly looks proud. The tail wags late; the tiny arms flap when excited.
 *
 * Signature: the stomp. A big wind-up, a stomp with each foot that shakes the ground and
 * kicks up dust, then a tiny proud roar.
 */
import { createCharacter3D } from "../../../src/rig3d/character3d.js";
import { createBuilder, clay, geo, eyes, mouth, cheeks3, fx3, scaffold3, standardStates3D, reactions3D, pokeIntro3, landIntro3, BASE_EASING3, MOUTH_SHAPES, shadowFollows3, sq3 } from "../../../src/rig3d/kit3d.js";

export const DINOSAUR_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = { skin: "#7CCF5B", skinD: "#5AAE3E", belly: "#FFE7A3", plate: "#FF9F43", plateD: "#F07F22", nostril: "#3E7A2C", dust: "#EDE3CF" };
const R2D = 180 / Math.PI;
/** XYZ Euler (degrees) that turns +Y onto unit vector d. */
const aimY = ([dx, dy, dz]) => [Math.atan2(dz, dy) * R2D, 0, -Math.asin(Math.max(-1, Math.min(1, dx))) * R2D];
/** A plate on the back midline of an ellipsoid, theta degrees from straight up toward the back. */
const midline = (c, r, theta, out = 0.08) => {
  const t = theta / R2D, d = [0, Math.cos(t), -Math.sin(t)];
  return { p: [0, c[1] + r[1] * d[1] + d[1] * out, c[2] + r[2] * d[2] + d[2] * out], r: aimY(d) };
};

function build(B) {
  const skin = clay(C.skin, { rough: 0.45, coat: 0.6 });
  const skinD = clay(C.skinD, { rough: 0.5, coat: 0.5 });
  const belly = clay(C.belly, { rough: 0.5, coat: 0.4 });
  const plate = clay(C.plate, { rough: 0.4, coat: 0.6 });
  const plateD = clay(C.plateD, { rough: 0.45, coat: 0.5 });
  const nostril = clay(C.nostril, { rough: 0.4, coat: 0.5 });
  const dust = clay(C.dust, { rough: 0.7, coat: 0.1, name: "fx-dust" });
  const sc = scaffold3(B, { shadow: [1.15, 0.62] });
  // legs: sturdy thighs and chunky feet with toenails
  for (const [side, x] of [["left", -0.3], ["right", 0.3]]) {
    B.joint(`${side}-leg`, "spin", [x, 0.46, 0.02]);
    B.mesh(`${side}-leg`, geo.sphere(0.25), skinD, { p: [x * 1.1, 0.36, 0.02], s: [1, 1.1, 1.05] });
    B.mesh(`${side}-leg`, geo.sphere(0.19), skinD, { p: [x * 1.12, 0.09, 0.17], s: [1.12, 0.52, 1.45] });
    for (const dx of [-0.08, 0, 0.08]) B.mesh(`${side}-leg`, geo.sphere(0.045, 16, 12), belly, { p: [x * 1.12 + dx, 0.07, 0.42 - Math.abs(dx) * 0.4], s: [1, 0.8, 0.9], noHit: true });
  }
  B.joint("body", "spin", [0, 0.3, 0]);
  const bc = [0, 0.85, -0.02], br = [0.62, 0.67, 0.59];
  B.mesh("body", geo.sphere(1), skin, { p: bc, s: br, name: "body-shape" });
  B.mesh("body", geo.sphere(0.5), belly, { p: [0, 0.78, 0.3], s: [0.78, 0.92, 0.5] });
  [35, 68, 100].forEach((th, i) => B.mesh("body", geo.cone(0.14 - i * 0.012, 0.3 - i * 0.03, 24), i % 2 ? plateD : plate, { ...midline(bc, br, th, 0.06), s: [0.42, 1, 1] }));
  // tail: thick, tapered, curls out to the right so it reads from the front
  B.joint("tail", "body", [0.08, 0.55, -0.42]);
  B.mesh("tail", geo.taper([[0.04, 0.6, -0.36], [0.3, 0.45, -0.75], [0.7, 0.32, -0.85], [1.04, 0.32, -0.6], [1.18, 0.44, -0.32]], 0.27, 0.06), skin, { p: [0, 0, 0], name: "tail-shape" });
  // tail plates are thin across the tail so they read as a spiky ridge from the front
  [[[0.3, 0.68, -0.76], 1, 10], [[0.52, 0.58, -0.83], 0.9, 0], [[0.74, 0.5, -0.85], 0.78, -8], [[1.02, 0.45, -0.62], 0.62, -50]].forEach(([p, k, yaw], i) =>
    B.mesh("tail", geo.cone(0.13 * k, 0.3 * k, 24), i % 2 ? plateD : plate, { p, s: [1, 1, 0.42], r: [0, yaw, 0] }));

  B.joint("head", "spin", [0, 1.25, 0.05]);
  const hc = [0, 1.62, 0.08], hr = [0.525, 0.475, 0.5];
  B.mesh("head", geo.sphere(1), skin, { p: hc, s: hr, name: "head-shape" });
  [-8, 24, 56, 88].forEach((th, i) => B.mesh("head", geo.cone(0.14 - i * 0.012, 0.32 - i * 0.03, 24), i % 2 ? plateD : plate, { ...midline(hc, hr, th, 0.06), s: [0.42, 1, 1] }));
  B.joint("face", "head", [0, 1.6, 0.5]);
  B.joint("snout", "face", [0, 1.42, 0.4]);
  B.mesh("snout", geo.sphere(0.4), skin, { p: [0, 1.42, 0.36], s: [1.0, 0.68, 0.85], name: "snout-shape" });
  for (const x of [-0.1, 0.1]) B.mesh("snout", geo.sphere(0.032, 16, 12), nostril, { p: [x, 1.55, 0.63], s: [1.2, 0.8, 0.7], noHit: true });
  // two little overbite teeth on the snout's lower edge
  for (const x of [-0.15, 0.15]) B.mesh("snout", geo.cone(0.036, 0.09, 16), clay("#FFFFFF", { rough: 0.3, coat: 0.8 }), { p: [x, 1.25, 0.6], r: [180, 0, 0], noHit: true });
  const e = eyes(B, { parent: "face", cx: [-0.2, 0.2], y: 1.86, z: 0.44, rx: 0.13, ry: 0.16, lid: skinD, yaw: 22 });
  const m = mouth(B, { parent: "face", p: [0, 1.36, 0.68], s: 0.75 });
  const ch = cheeks3(B, "face", [[-0.38, 1.6, 0.44], [0.38, 1.6, 0.44]], 0.075);
  // tiny T-rex arms
  for (const [side, x] of [["left", -0.36], ["right", 0.36]]) {
    B.joint(`${side}-arm`, "spin", [x, 1.08, 0.36]);
    B.mesh(`${side}-arm`, geo.capsule(0.065, 0.1), skin, { p: [x * 1.16, 0.98, 0.46], r: [-30, 0, x < 0 ? -18 : 18] });
    B.mesh(`${side}-arm`, geo.sphere(0.024, 12, 8), belly, { p: [x * 1.2, 0.9, 0.53], noHit: true });
  }
  // dust puffs for the stomp, hidden by scale
  for (const [side, x] of [["left", -0.58], ["right", 0.58]]) {
    B.joint(`dust-${side}`, "root", [x, 0.08, 0.3]);
    const sx = Math.sign(x);
    B.mesh(`dust-${side}`, geo.sphere(0.17, 20, 14), dust, { p: [x, 0.12, 0.3], noHit: true });
    B.mesh(`dust-${side}`, geo.sphere(0.13, 20, 14), dust, { p: [x + sx * 0.2, 0.08, 0.38], noHit: true });
    B.mesh(`dust-${side}`, geo.sphere(0.1, 20, 14), dust, { p: [x + sx * 0.08, 0.27, 0.22], noHit: true });
    B.mesh(`dust-${side}`, geo.sphere(0.09, 20, 14), dust, { p: [x - sx * 0.12, 0.06, 0.42], noHit: true });
  }
  const f = fx3(B, {
    sparkles: [[-1.1, 2.3, 0.3, 0.13], [1.1, 2.45, 0.3, 0.1]],
    tear: [-0.2, 1.78, 0.6],
    sweat: [0.55, 2.0, 0.4],
    dots: [[0.66, 2.15, 0.3, 0.05], [0.84, 2.35, 0.3, 0.07], [1.04, 2.6, 0.3, 0.1]],
    z: [0.66, 2.15, 0.3],
    confetti: [0, 2.1, 0.4],
  });
  const dustRest = { s: 0.001, x: 0, y: 0 };
  return { rest: { ...sc.rest, ...e.rest, ...m.rest, ...ch.rest, ...f.rest, "dust-left": { ...dustRest }, "dust-right": { ...dustRest } }, lookScale: e.look };
}
const probe = build(createBuilder("dinosaur-probe"));

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...probe.rest,
    body: { sx: 1, sy: 1, sz: 1, rz: 0 },
    tail: { ry: 0, rx: 0, rz: 0 },
    head: { rx: 0, ry: 0, rz: 0, y: 0, z: 0 },
    face: { x: 0, y: 0 },
    snout: { s: 1, rx: 0 },
    "left-arm": { rz: 0, rx: 0, ry: 0, x: 0, y: 0, z: 0 },
    "right-arm": { rz: 0, rx: 0, ry: 0, x: 0, y: 0, z: 0 },
    "left-leg": { rx: 0, y: 0 },
    "right-leg": { rx: 0, y: 0 },
  },
};

const lids = (P) => [P["left-eyelid"], P["right-eyelid"]];
/** One foot stomp: lift with a weight shift, slam, squash, shake and a dust puff. */
function stomp(tl, P, side, t0) {
  const leg = P[`${side}-leg`], lean = side === "left" ? -6 : 6;
  tl.to(leg, { rx: -55, y: 0.1, duration: 0.18, ease: "power2.out" }, t0).to(leg, { rx: 0, y: 0, duration: 0.08, ease: "power3.in" }, t0 + 0.2);
  tl.to(P.rig, { rz: lean, ...sq3(-0.06), duration: 0.18, ease: "power2.out" }, t0).to(P.rig, { rz: 0, sx: 1, sy: 1, sz: 1, duration: 0.08, ease: "power3.in" }, t0 + 0.2);
  const hit = t0 + 0.28;
  tl.to(P.rig, { ...sq3(0.14), duration: 0.05, ease: "power2.out" }, hit).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.22, ease: "elastic.out(1.1, 0.45)" }, hit + 0.05);
  tl.to(P.rig, { keyframes: [{ x: 0.035, duration: 0.035 }, { x: -0.035, duration: 0.035 }, { x: 0.02, duration: 0.035 }, { x: -0.015, duration: 0.035 }, { x: 0, duration: 0.035 }] }, hit);
  tl.to(P.tail, { keyframes: [{ ry: lean * 2.5, duration: 0.1, ease: "power2.out" }, { ry: 0, duration: 0.25, ease: "elastic.out(1, 0.4)" }] }, hit);
  const d = P[`dust-${side}`], dir = side === "left" ? -1 : 1;
  tl.to(d, { s: 1, duration: 0.14, ease: "back.out(2.5)" }, hit).to(d, { s: 0.001, duration: 0.2, ease: "power2.in" }, hit + 0.22);
  tl.to(d, { x: dir * 0.22, y: 0.1, duration: 0.42, ease: "power2.out" }, hit).set(d, { x: 0, y: 0 }, hit + 0.44);
  return hit;
}

const states = {
  ...standardStates3D({
    armsRest: [0, 0],
    armsUp: [-110, 110],
    chin: { part: "right-arm", rx: -40, rz: -20, y: 0.05 },
    wave: { part: "right-arm", rz: 115, swing: -30 },
    flops: [{ part: "tail", amp: 8, ch: "ry" }],
    hop: 0.3,
    jump: 0.45,
    pose: {
      sad: { tail: { rx: 6 } },
      sleep: { tail: { ry: -10 } },
    },
    extra: {
      // tiny arms flap when excited
      happy: (tl, { P }) => tl.to([P["left-arm"], P["right-arm"]], { rx: -30, duration: 0.125, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0),
      // little snout snuffle
      idle: (tl, { P }) => tl.to(P.snout, { keyframes: [{ s: 1.05, duration: 0.1 }, { s: 1, duration: 0.1 }, { s: 1.05, duration: 0.1 }, { s: 1, duration: 0.12 }] }, 2.2),
    },
  }),

  signature: {
    duration: 2.4,
    blink: false,
    track: false,
    pose: { look: [0, 0], parts: {} },
    loop(tl, { P, mouthTo }) {
      const arms = [P["left-arm"], P["right-arm"]];
      // big wind-up: crouch low, head down, a determined glare, tail up
      tl.to(P.rig, { ...sq3(0.14), duration: 0.28, ease: "power2.in" }, 0);
      tl.to(P.head, { rx: 12, duration: 0.28, ease: "power2.inOut" }, 0);
      tl.to(lids(P), { s: 1, sy: 0.45, duration: 0.18, ease: "power2.out" }, 0.04);
      tl.to(P["left-eyelid"], { rz: 12, duration: 0.18, ease: "power2.out" }, 0.04);
      tl.to(P["right-eyelid"], { rz: -12, duration: 0.18, ease: "power2.out" }, 0.04);
      tl.to(arms, { rx: 35, duration: 0.25, ease: "power2.out" }, 0);
      tl.to(P.tail, { rx: -14, duration: 0.3, ease: "power2.out" }, 0);
      mouthTo(tl, "hmm", 0, 0.14);
      // stomp, stomp
      stomp(tl, P, "left", 0.3);
      stomp(tl, P, "right", 0.72);
      // a tiny proud roar: dip, head back, mouth wide, eyes squeezed, arms up and shaking
      tl.to(P.head, { rx: 18, duration: 0.14, ease: "power2.in" }, 1.08).to(P.head, { rx: -22, z: -0.04, duration: 0.2, ease: "back.out(2)" }, 1.22);
      tl.to(lids(P), { s: 0.001, sy: 1, rz: 0, duration: 0.1, ease: "power2.in" }, 1.18);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { s: 0.001, duration: 0.1, ease: "power2.in" }, 1.2);
      tl.to([P["left-eye-closed"], P["right-eye-closed"]], { s: 1, duration: 0.14, ease: "back.out(2)" }, 1.22);
      mouthTo(tl, "open", 1.22, 0.12);
      tl.to(P.mouth, { s: 1.25, duration: 0.15, ease: "back.out(2)" }, 1.22).to(P.mouth, { s: 1, duration: 0.2, ease: "power2.inOut" }, 1.78);
      tl.to(P.rig, { ...sq3(-0.07), duration: 0.2, ease: "back.out(2)" }, 1.22).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.3, ease: "power2.inOut" }, 1.75);
      tl.to(arms, { rx: -20, duration: 0.18, ease: "back.out(2)" }, 1.22);
      tl.to(P["left-arm"], { rz: -60, duration: 0.18, ease: "back.out(2)" }, 1.22).to(P["left-arm"], { rz: -45, duration: 0.07, yoyo: true, repeat: 5, ease: "sine.inOut" }, 1.4);
      tl.to(P["right-arm"], { rz: 60, duration: 0.18, ease: "back.out(2)" }, 1.22).to(P["right-arm"], { rz: 45, duration: 0.07, yoyo: true, repeat: 5, ease: "sine.inOut" }, 1.4);
      tl.to(P.head, { keyframes: [{ rz: 4, duration: 0.06 }, { rz: -4, duration: 0.06 }, { rz: 3, duration: 0.06 }, { rz: -3, duration: 0.06 }, { rz: 0, duration: 0.06 }] }, 1.42);
      tl.to(P.tail, { rx: 0, duration: 0.4, ease: "elastic.out(1, 0.4)" }, 1.3);
      // settle: proud grin, happy eyes, sparkles
      tl.to(P.head, { rx: 0, z: 0, duration: 0.35, ease: "back.out(1.6)" }, 1.8);
      tl.to(arms, { rx: 0, duration: 0.3, ease: "back.out(1.6)" }, 1.82);
      tl.to(P["left-arm"], { rz: 0, duration: 0.3, ease: "back.out(1.6)" }, 1.82);
      tl.to(P["right-arm"], { rz: 0, duration: 0.3, ease: "back.out(1.6)" }, 1.82);
      mouthTo(tl, "grin", 1.82, 0.16);
      tl.to([P["left-eye-closed"], P["right-eye-closed"]], { s: 0.001, duration: 0.1, ease: "power2.in" }, 1.82);
      tl.to([P["left-eye-happy"], P["right-eye-happy"]], { s: 1, duration: 0.16, ease: "back.out(2)" }, 1.86).to([P["left-eye-happy"], P["right-eye-happy"]], { s: 0.001, duration: 0.1, ease: "power2.in" }, 2.16);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { s: 1, duration: 0.14, ease: "back.out(2)" }, 2.2);
      mouthTo(tl, "smile", 2.14, 0.2);
      tl.to([P["sparkle-1"], P["sparkle-2"]], { s: 1, duration: 0.18, ease: "back.out(2)" }, 1.86).to([P["sparkle-1"], P["sparkle-2"]], { s: 0.001, duration: 0.15, ease: "power2.in" }, 2.2);
    },
  },

  ...reactions3D({ armsUp: [-130, 130], armsOut: [-60, 60], extra: { scared: { tail: { rx: -12 } } } }),
};

export const dinosaurDefinition = {
  name: "dinosaur",
  label: "Dinosaur character (3D)",
  build,
  rest,
  states,
  mouthShapes: MOUTH_SHAPES,
  transitionDuration: 0.45,
  lookAnchor: [0, 1.86, 0.56],
  lookTargets: [
    { part: "left-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "right-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "head", ry: 18, rx: 8 },
  ],
  easing: { ...BASE_EASING3, tail: ["elastic.out(1, 0.45)", 1.5] },
  landIntro: landIntro3,
  pokeIntro: pokeIntro3,
  onRender: shadowFollows3("rig"),
};

export function createDinosaur(container, options = {}) {
  return createCharacter3D(container, dinosaurDefinition, options);
}

export default {
  name: "dinosaur",
  title: "Dinosaur",
  nickname: "Stomp",
  category: "3d",
  tagline: "A tiny tyrant with a big, soft heart",
  create: createDinosaur,
  states: [...DINOSAUR_STATES, "signature"],
};
