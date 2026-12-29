/**
 * SHEEP ("Woolly") - rigged 3D character (Three.js + GSAP), vanilla JS.
 *
 * Design spec
 *   Shapes: a fluffy cloud of cream wool puffs for a body, a soft mocha oval face that sits
 *           in front of the fleece with a wool fringe on top, droopy side ears with pink
 *           insides, a lighter snout with two nostrils, a little gold bell under the chin,
 *           thin mocha legs with dark hooves and a pom-pom tail.
 *   Palette (3 hues): wool #FBF7EF / #E6DDCD, face #6E5A54 / #4F403C (snout #8C7670),
 *           bell #FFC23D (+ blush, ink eyes; the fence prop is FX)
 *   Light: the shared 3D stage; clay material with clearcoat gloss; radial contact shadow.
 *   Personality: dreamy, easily startled, a bit of a follower. Ears droop when it worries;
 *           the wool bounces a beat after every move and the bell jingles.
 *
 * Signature: the fence hop. Turns side-on, backs up, and springs over a little fence like
 * counting sheep, wool stretching in the air and bouncing on landing, then trots back.
 */
import { createCharacter3D } from "../../../src/rig3d/character3d.js";
import { createBuilder, clay, geo, eyes, mouth, cheeks3, fx3, scaffold3, standardStates3D, reactions3D, pokeIntro3, landIntro3, BASE_EASING3, MOUTH_SHAPES, shadowFollows3, sq3, FX3 } from "../../../src/rig3d/kit3d.js";

export const SHEEP_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = { wool: "#FBF7EF", woolD: "#E6DDCD", face: "#6E5A54", faceD: "#4F403C", snout: "#8C7670", bell: "#FFC23D", pink: "#F6A9B8", wood: "#B97A45", woodD: "#94592E" };
const BODY = [0, 0.86, -0.04];
const WOOL = ["wool-1", "wool-2", "wool-3"];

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

function build(B) {
  const wool = clay(C.wool, { rough: 0.6, coat: 0.35 });
  const woolD = clay(C.woolD, { rough: 0.65, coat: 0.25 });
  const face = clay(C.face, { rough: 0.45 });
  const faceD = clay(C.faceD, { rough: 0.4, coat: 0.8 });
  const snout = clay(C.snout, { rough: 0.45 });
  const pink = clay(C.pink, { rough: 0.6, coat: 0.2 });
  const bell = clay(C.bell, { rough: 0.2, coat: 1 });
  const dark = clay(FX3.ink, { rough: 0.3, coat: 0.8, name: "ink" });
  const sc = scaffold3(B, { shadow: [1.0, 0.55] });

  for (const [side, x] of [["left", -0.24], ["right", 0.24]]) {
    B.joint(`${side}-leg`, "spin", [x, 0.42, 0.06]);
    B.mesh(`${side}-leg`, geo.capsule(0.085, 0.26), face, { p: [x, 0.26, 0.08] });
    B.mesh(`${side}-leg`, geo.sphere(0.115), faceD, { p: [x, 0.08, 0.12], s: [1, 0.62, 1.2] });
  }
  B.joint("body", "spin", [0, 0.2, 0]);
  B.mesh("body", geo.sphere(0.6), woolD, { p: BODY, s: [1.05, 0.9, 0.95], name: "body-shape" });
  // the fleece: puffs on three joints so the wool can bounce out of phase
  WOOL.forEach((j) => B.joint(j, "body", BODY));
  lattice(30).forEach((n, i) => {
    if (n[1] < -0.62 || (n[2] > 0.55 && n[1] > 0.25)) return; // leave room for the head
    const r = i % 3 === 0 ? 0.29 : i % 3 === 1 ? 0.25 : 0.22;
    B.mesh(WOOL[i % 3], geo.sphere(r), i % 4 === 3 ? woolD : wool, { p: [BODY[0] + n[0] * 0.62, BODY[1] + n[1] * 0.52, BODY[2] + n[2] * 0.56] });
  });
  B.joint("tail", "body", [0, 0.86, -0.62]);
  B.mesh("tail", geo.sphere(0.15), wool, { p: [0, 0.9, -0.7] });

  B.joint("head", "spin", [0, 1.4, 0.43]);
  B.mesh("head", geo.sphere(0.38), face, { p: [0, 1.68, 0.55], s: [1, 1.08, 0.92], name: "head-shape" });
  for (const [side, x] of [["left", -1], ["right", 1]]) {
    B.joint(`${side}-ear`, "head", [x * 0.32, 1.82, 0.51]);
    B.mesh(`${side}-ear`, geo.sphere(0.17), face, { p: [x * 0.5, 1.78, 0.53], s: [1.35, 0.55, 0.7], r: [0, 0, x * -18] });
    B.mesh(`${side}-ear`, geo.sphere(0.1), pink, { p: [x * 0.52, 1.77, 0.61], s: [1.35, 0.5, 0.35], r: [0, 0, x * -18], noHit: true });
  }
  // wool fringe on top of the head
  B.joint("fringe", "head", [0, 2.0, 0.55]);
  for (const [x, y, z, r] of [[-0.2, 2.02, 0.49, 0.17], [0.2, 2.02, 0.49, 0.17], [0, 2.1, 0.49, 0.2], [-0.09, 2.0, 0.69, 0.14], [0.1, 1.99, 0.69, 0.13], [0, 2.06, 0.31, 0.18]]) B.mesh("fringe", geo.sphere(r), wool, { p: [x, y, z] });
  B.joint("face", "head", [0, 1.66, 0.91]);
  B.joint("snout", "face", [0, 1.52, 0.83]);
  B.mesh("snout", geo.sphere(0.21), snout, { p: [0, 1.51, 0.75], s: [1.1, 0.78, 0.8] });
  for (const x of [-0.07, 0.07]) B.mesh("snout", geo.sphere(0.03, 16, 12), dark, { p: [x, 1.56, 0.905], s: [1, 0.7, 0.5], noHit: true });
  const e = eyes(B, { parent: "face", cx: [-0.165, 0.165], y: 1.78, z: 0.83, rx: 0.125, ry: 0.155, lid: face, yaw: 18 });
  const m = mouth(B, { parent: "snout", p: [0, 1.45, 0.9], s: 0.48 });
  const ch = cheeks3(B, "face", [[-0.29, 1.58, 0.79], [0.29, 1.58, 0.79]], 0.075);
  // the bell hangs under the chin and swings
  B.joint("bell", "head", [0, 1.32, 0.69]);
  B.mesh("bell", geo.lathe([[0, -0.11], [0.1, -0.11], [0.09, -0.08], [0.075, -0.02], [0.05, 0.02], [0.02, 0.035], [0, 0.04]], 32), bell, { p: [0, 1.25, 0.73], name: "bell-cup" });
  B.mesh("bell", geo.sphere(0.03, 16, 12), dark, { p: [0, 1.14, 0.73], noHit: true });
  B.mesh("bell", geo.torus(0.03, 0.012), bell, { p: [0, 1.31, 0.73] });
  for (const [side, x] of [["left", -1], ["right", 1]]) {
    B.joint(`${side}-arm`, "spin", [x * 0.6, 1.0, 0.42]);
    B.mesh(`${side}-arm`, geo.capsule(0.085, 0.24), face, { p: [x * 0.7, 0.8, 0.48] });
    B.mesh(`${side}-arm`, geo.sphere(0.105), faceD, { p: [x * 0.71, 0.63, 0.5], s: [1, 0.85, 1] });
  }
  // fence prop for the signature, hidden by scale
  const wood = clay(C.wood, { rough: 0.55, coat: 0.3, name: "fx-wood" });
  const woodD = clay(C.woodD, { rough: 0.6, coat: 0.2, name: "fx-wood-d" });
  B.joint("fence", "root", [0.08, 0, 0]);
  for (const z of [-0.42, 0.42]) {
    const [px, pz] = [Math.sin(-0.7) * z, Math.cos(-0.7) * z];
    B.mesh("fence", geo.box(0.12, 0.62, 0.12, 0.04), woodD, { p: [0.08 + px, 0.31, pz], r: [0, -40, 0], noHit: true });
  }
  for (const y of [0.24, 0.46]) B.mesh("fence", geo.box(0.06, 0.09, 1.0, 0.03), wood, { p: [0.08, y, 0], r: [0, -40, 0], noHit: true });
  const f = fx3(B, {
    sparkles: [[-1.15, 2.2, 0.3, 0.13], [1.15, 2.35, 0.3, 0.1]],
    tear: [-0.22, 1.68, 0.99],
    sweat: [0.5, 2.15, 0.5],
    dots: [[0.72, 2.35, 0.3, 0.05], [0.9, 2.55, 0.3, 0.07], [1.1, 2.8, 0.3, 0.1]],
    z: [0.7, 2.3, 0.3],
    confetti: [0, 2.1, 0.4],
  });
  return { rest: { ...sc.rest, ...e.rest, ...m.rest, ...ch.rest, ...f.rest, fence: { s: 0.001 } }, lookScale: e.look };
}
const probe = build(createBuilder("sheep-probe"));

const woolRest = { s: 1, sx: 1, sy: 1, sz: 1 };
const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...probe.rest,
    shadow: { s: 1, x: 0 },
    body: { sx: 1, sy: 1, sz: 1 },
    "wool-1": { ...woolRest },
    "wool-2": { ...woolRest },
    "wool-3": { ...woolRest },
    tail: { rz: 0, s: 1 },
    head: { rx: 0, ry: 0, rz: 0, y: 0, z: 0 },
    fringe: { s: 1, sy: 1, rz: 0 },
    face: { x: 0, y: 0 },
    snout: { sx: 1, sy: 1 },
    bell: { rz: 0, rx: 0 },
    "left-ear": { rz: 0, rx: 0 },
    "right-ear": { rz: 0, rx: 0 },
    "left-arm": { rz: -6, rx: 0, x: 0, y: 0, z: 0 },
    "right-arm": { rz: 6, rx: 0, x: 0, y: 0, z: 0 },
    "left-leg": { rx: 0, y: 0 },
    "right-leg": { rx: 0, y: 0 },
  },
};
/** Wool bounce: the three puff layers overshoot one after another. */
const woolBounce = (tl, P, t0, amp = 0.08, k = 1) =>
  WOOL.forEach((j, i) => tl.to(P[j], { keyframes: [{ sy: 1 - amp, sx: 1 + amp * 0.6, sz: 1 + amp * 0.6, duration: 0.08 * k, ease: "power2.out" }, { sy: 1, sx: 1, sz: 1, duration: 0.42 * k, ease: "elastic.out(1.2, 0.4)" }] }, t0 + i * 0.04 * k));
const fringeBounce = (tl, P, t0, amp = 0.1, k = 1) => tl.to(P.fringe, { keyframes: [{ sy: 1 - amp, duration: 0.08 * k, ease: "power2.out" }, { sy: 1, duration: 0.4 * k, ease: "elastic.out(1.2, 0.4)" }] }, t0 + 0.05 * k);

const states = {
  ...standardStates3D({
    armsRest: [-6, 6],
    armsUp: [-140, 140],
    chin: { part: "right-arm", rx: -80, rz: -36, y: 0.04 },
    wave: { part: "right-arm", rz: 150, swing: -30 },
    flops: [{ part: "left-ear", amp: 7 }, { part: "right-ear", amp: -7 }, { part: "bell", amp: 10 }],
    hop: 0.32,
    jump: 0.55,
    pose: {
      sad: { "left-ear": { rz: 22 }, "right-ear": { rz: -22 }, fringe: { sy: 0.9 } },
      sleep: { "left-ear": { rz: 16 }, "right-ear": { rz: -16 } },
      thinking: { "left-ear": { rz: -6 } },
    },
    extra: {
      idle: (tl, { P }) => {
        tl.to(WOOL.map((j) => P[j]), { s: 1.025, duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0); // fleece breathes
        tl.to(P["left-ear"], { keyframes: [{ rz: -16, duration: 0.07 }, { rz: 0, duration: 0.45, ease: "elastic.out(1.2, 0.4)" }] }, 1.25);
        tl.to(P["right-ear"], { keyframes: [{ rz: 16, duration: 0.07 }, { rz: 0, duration: 0.45, ease: "elastic.out(1.2, 0.4)" }] }, 2.05);
        tl.to(P.tail, { rz: 14, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 2.6);
      },
      happy: (tl, { P }) => {
        woolBounce(tl, P, 0.66, 0.1, 0.55); // short loop: scaled to end by 1s
        fringeBounce(tl, P, 0.66, 0.1, 0.55);
      },
      celebrate: (tl, { P }) => {
        woolBounce(tl, P, 0.92, 0.12);
        fringeBounce(tl, P, 0.92, 0.14);
      },
      walk: (tl, { P }) => {
        tl.to(WOOL.map((j) => P[j]), { sy: 0.97, duration: 0.225, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
        tl.to(P.tail, { rz: 16, duration: 0.225, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      },
      sleep: (tl, { P }) => WOOL.forEach((j) => tl.to(P[j], { s: 1.03, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0)),
    },
  }),

  signature: {
    duration: 2.4,
    blink: false,
    track: false,
    pose: { look: [0, 0], parts: {} },
    loop(tl, { P, mouthTo }) {
      const arms = [P["left-arm"], P["right-arm"]];
      const legs = [P["left-leg"], P["right-leg"]];
      const move = (x, t, d, ease) => tl.to([P.rig, P.shadow], { x, duration: d, ease }, t);
      // turn side-on and back up a step; the fence pops up
      tl.to(P.spin, { ry: 62, duration: 0.25, ease: "back.out(1.6)" }, 0);
      move(-0.45, 0.05, 0.3, "power2.inOut");
      tl.to(P.rig, { y: 0.1, duration: 0.15, yoyo: true, repeat: 1, ease: "sine.out" }, 0.05);
      tl.to(P.fence, { s: 1, duration: 0.3, ease: "back.out(2.2)" }, 0.1);
      tl.to(P.head, { rx: 8, duration: 0.2, ease: "power2.out" }, 0.1);
      // anticipation: deep crouch, wool squashes
      tl.to(P.rig, { ...sq3(0.2), duration: 0.18, ease: "power2.in" }, 0.4);
      tl.to(legs, { rx: 20, duration: 0.18, ease: "power2.in" }, 0.4);
      mouthTo(tl, "o", 0.4, 0.12);
      // the leap: stretch, nose up then down, limbs tucked, wool trails
      tl.to(P.rig, { ...sq3(-0.14), duration: 0.14, ease: "power2.out" }, 0.58).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.3, ease: "sine.inOut" }, 0.72);
      move(0.6, 0.58, 0.62, "sine.inOut");
      tl.to(P.rig, { y: 0.85, duration: 0.31, ease: "power2.out" }, 0.58).to(P.rig, { y: 0, duration: 0.31, ease: "power2.in" }, 0.89);
      tl.to(P.rig, { rz: 14, duration: 0.25, ease: "power2.out" }, 0.58).to(P.rig, { rz: -12, duration: 0.3, ease: "sine.inOut" }, 0.83).to(P.rig, { rz: 0, duration: 0.2, ease: "back.out(2)" }, 1.2);
      tl.to(arms, { rx: -70, duration: 0.18, ease: "power2.out" }, 0.58).to(arms, { rx: 0, duration: 0.3, ease: "back.out(2)" }, 1.0);
      tl.to(legs, { rx: 55, duration: 0.18, ease: "power2.out" }, 0.58).to(legs, { rx: 0, duration: 0.25, ease: "power2.inOut" }, 0.95);
      WOOL.forEach((j, i) => tl.to(P[j], { sy: 1.08 + i * 0.03, sx: 0.96, duration: 0.2, ease: "power2.out" }, 0.6 + i * 0.03).to(P[j], { sy: 1, sx: 1, duration: 0.25, ease: "sine.inOut" }, 0.9));
      tl.to([P["left-ear"], P["right-ear"]], { rx: -40, duration: 0.2, ease: "power2.out" }, 0.6).to([P["left-ear"], P["right-ear"]], { rx: 0, duration: 0.5, ease: "elastic.out(1.2, 0.4)" }, 1.2);
      tl.to(P.bell, { rx: -45, duration: 0.25, ease: "power2.out" }, 0.62).to(P.bell, { rx: 0, duration: 0.6, ease: "elastic.out(1.2, 0.35)" }, 1.2);
      tl.to(eyeSetS(P, "open"), { s: 0.001, duration: 0.1, ease: "power2.in" }, 0.6);
      tl.to(eyeSetS(P, "happy"), { s: 1, duration: 0.16, ease: "back.out(2)" }, 0.62);
      mouthTo(tl, "grin", 0.6, 0.15);
      // landing: squash, wool and fringe bounce a beat later, fence sinks away
      tl.to(P.rig, { ...sq3(0.2), duration: 0.07, ease: "power2.out" }, 1.2).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.45, ease: "elastic.out(1.1, 0.4)" }, 1.27);
      woolBounce(tl, P, 1.22, 0.14);
      fringeBounce(tl, P, 1.22, 0.16);
      tl.to(P.tail, { rz: 20, duration: 0.1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 1.25);
      tl.to(P.fence, { s: 0.001, duration: 0.25, ease: "back.in(2)" }, 1.5);
      tl.to([P["sparkle-1"], P["sparkle-2"]], { s: 1, duration: 0.18, ease: "back.out(2)" }, 1.25).to([P["sparkle-1"], P["sparkle-2"]], { s: 0.001, duration: 0.15, ease: "power2.in" }, 1.75);
      // trot back to centre and face front
      tl.to(P.spin, { ry: -62, duration: 0.2, ease: "power2.inOut" }, 1.55);
      move(0, 1.7, 0.4, "power1.inOut");
      [1.7, 1.9].forEach((t) => tl.to(P.rig, { y: 0.08, duration: 0.1, yoyo: true, repeat: 1, ease: "sine.out" }, t));
      tl.to(legs, { keyframes: [{ rx: -20, duration: 0.1 }, { rx: 20, duration: 0.1 }, { rx: -20, duration: 0.1 }, { rx: 0, duration: 0.1 }] }, 1.7);
      tl.to(P.spin, { ry: 0, duration: 0.25, ease: "back.out(1.6)" }, 2.1);
      tl.to(P.head, { rx: 0, duration: 0.3, ease: "power2.inOut" }, 1.9);
      tl.to(eyeSetS(P, "happy"), { s: 0.001, duration: 0.12, ease: "power2.in" }, 2.1);
      tl.to(eyeSetS(P, "open"), { s: 1, duration: 0.16, ease: "back.out(2)" }, 2.14);
      mouthTo(tl, "smile", 2.05, 0.2);
    },
  },

  ...reactions3D({ armsUp: [-150, 150], armsOut: [-60, 60], extra: { scared: { "left-ear": { rz: -20 }, "right-ear": { rz: 20 }, "wool-1": { s: 1.1 }, "wool-2": { s: 1.12 }, "wool-3": { s: 1.08 } } } }),
};
function eyeSetS(P, k) {
  return [P[`left-eye-${k}`], P[`right-eye-${k}`]];
}

export const sheepDefinition = {
  name: "sheep",
  label: "Sheep character (3D)",
  build,
  rest,
  states,
  mouthShapes: MOUTH_SHAPES,
  transitionDuration: 0.45,
  lookAnchor: [0, 1.78, 0.99],
  lookTargets: [
    { part: "left-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "right-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "head", ry: 16, rx: 8 },
  ],
  easing: {
    ...BASE_EASING3,
    "wool-1": ["elastic.out(1.2, 0.4)", 1.2],
    "wool-2": ["elastic.out(1.2, 0.4)", 1.3],
    "wool-3": ["elastic.out(1.2, 0.4)", 1.4],
    fringe: ["elastic.out(1.2, 0.4)", 1.3],
    bell: ["elastic.out(1.2, 0.35)", 1.4],
    "left-ear": ["elastic.out(1.1, 0.45)", 1.3],
    "right-ear": ["elastic.out(1.1, 0.45)", 1.3],
  },
  landIntro: landIntro3,
  pokeIntro: pokeIntro3,
  onRender: shadowFollows3("rig"),
};

export function createSheep(container, options = {}) {
  return createCharacter3D(container, sheepDefinition, options);
}

export default {
  name: "sheep",
  title: "Sheep",
  nickname: "Woolly",
  category: "3d",
  tagline: "Dreamy, easily startled, always counting",
  create: createSheep,
  states: [...SHEEP_STATES, "signature"],
};
