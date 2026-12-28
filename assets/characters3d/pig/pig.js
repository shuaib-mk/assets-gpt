/**
 * PIG ("Truffle") - rigged 3D character (Three.js + GSAP), vanilla JS.
 *
 * Design spec
 *   Shapes: round pink body, round head with a big button snout (two nostrils), floppy
 *           folded ears, a corkscrew tail, short legs with darker hooves, stubby arms.
 *   Palette (3 hues): pink #FFB3C7 / #F48FB1, deep pink #E5739A, hoof #B85C7A
 *           (+ ink eyes, white FX)
 *   Light: the shared 3D stage; clay material with clearcoat gloss; radial contact shadow.
 *   Personality: jolly, greedy, proud of being round. The snout wiggles when it is pleased
 *           and the ears flop a beat behind every move; the corkscrew tail springs.
 *
 * Signature: roly-poly. Tucks into a ball, does a full forward somersault, pops up with a
 * snort and a snout wiggle.
 */
import { createCharacter3D } from "../../../src/rig3d/character3d.js";
import { createBuilder, clay, geo, eyes, mouth, cheeks3, fx3, scaffold3, standardStates3D, reactions3D, pokeIntro3, landIntro3, BASE_EASING3, MOUTH_SHAPES, shadowFollows3, sq3 } from "../../../src/rig3d/kit3d.js";

export const PIG_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = { pink: "#FFB3C7", pinkD: "#F48FB1", deep: "#E5739A", hoof: "#B85C7A" };

function build(B) {
  const pink = clay(C.pink);
  const pinkD = clay(C.pinkD);
  const deep = clay(C.deep, { rough: 0.45 });
  const hoof = clay(C.hoof, { rough: 0.35, coat: 0.8 });
  const sc = scaffold3(B, { shadow: [1.0, 0.58] });
  for (const [side, x] of [["left", -0.3], ["right", 0.3]]) {
    B.joint(`${side}-leg`, "spin", [x, 0.36, 0]);
    B.mesh(`${side}-leg`, geo.capsule(0.15, 0.14), pinkD, { p: [x, 0.24, 0.04] });
    B.mesh(`${side}-leg`, geo.cyl(0.15, 0.16, 0.1), hoof, { p: [x, 0.06, 0.05] });
  }
  B.joint("body", "spin", [0, 0.15, 0]);
  B.mesh("body", geo.sphere(0.68), pink, { p: [0, 0.76, 0], s: [1.04, 0.93, 0.95], name: "body-shape" });
  B.joint("tail", "body", [0, 0.72, -0.62]);
  const curl = [];
  for (let k = 0; k <= 30; k++) {
    const t = k / 30, a = t * Math.PI * 2 * 1.6;
    curl.push([Math.cos(a) * 0.09 * (1 - t * 0.4), 0.78 + Math.sin(a) * 0.09 * (1 - t * 0.4), -0.66 - t * 0.2]);
  }
  B.mesh("tail", geo.tube(curl, 0.032), pinkD, { p: [0, 0, 0] });

  B.joint("head", "spin", [0, 1.2, 0.04]);
  B.mesh("head", geo.sphere(0.6), pink, { p: [0, 1.64, 0.05], s: [1.05, 0.95, 0.95], name: "head-shape" });
  for (const [side, x] of [["left", -0.42], ["right", 0.42]]) {
    B.joint(`${side}-ear`, "head", [x, 2.05, 0.05]);
    B.mesh(`${side}-ear`, geo.cone(0.18, 0.34, 24), pinkD, { p: [x * 1.12, 2.16, 0.12], r: [32, 0, x < 0 ? 34 : -34], s: [1, 1, 0.45] });
  }
  B.joint("face", "head", [0, 1.62, 0.55]);
  B.joint("snout", "face", [0, 1.5, 0.6]);
  B.mesh("snout", geo.cyl(0.2, 0.22, 0.16, 40), pinkD, { p: [0, 1.5, 0.62], r: [90, 0, 0], s: [1.15, 1, 0.85] });
  B.mesh("snout", geo.sphere(0.04, 16, 12), deep, { p: [-0.075, 1.5, 0.7], s: [0.9, 1.5, 0.6] });
  B.mesh("snout", geo.sphere(0.04, 16, 12), deep, { p: [0.075, 1.5, 0.7], s: [0.9, 1.5, 0.6] });
  const e = eyes(B, { parent: "face", cx: [-0.24, 0.24], y: 1.8, z: 0.53, rx: 0.15, ry: 0.18, lid: pink, yaw: 20 });
  const m = mouth(B, { parent: "face", p: [0, 1.31, 0.58], s: 0.8 });
  const ch = cheeks3(B, "face", [[-0.42, 1.52, 0.4], [0.42, 1.52, 0.4]], 0.11);
  for (const [side, x] of [["left", -0.62], ["right", 0.62]]) {
    B.joint(`${side}-arm`, "spin", [x, 1.02, 0.08]);
    B.mesh(`${side}-arm`, geo.capsule(0.13, 0.22), pink, { p: [x * 1.05, 0.84, 0.12] });
    B.mesh(`${side}-arm`, geo.cyl(0.13, 0.14, 0.08), hoof, { p: [x * 1.05, 0.66, 0.12] });
  }
  B.joint("snort", "root", [0, 1.42, 0.8]);
  B.mesh("snort", geo.sphere(0.07), clay("#FFFFFF", { rough: 0.6, coat: 0 }), { p: [-0.12, 1.42, 0.82] });
  B.mesh("snort", geo.sphere(0.07), clay("#FFFFFF", { rough: 0.6, coat: 0 }), { p: [0.12, 1.42, 0.82] });
  const f = fx3(B, {
    sparkles: [[-1.15, 2.2, 0.3, 0.13], [1.15, 2.35, 0.3, 0.1]],
    tear: [-0.3, 1.66, 0.65],
    sweat: [0.6, 2.15, 0.45],
    dots: [[0.72, 2.35, 0.3, 0.05], [0.9, 2.55, 0.3, 0.07], [1.1, 2.8, 0.3, 0.1]],
    z: [0.7, 2.3, 0.3],
    confetti: [0, 2.1, 0.4],
  });
  return { rest: { ...sc.rest, ...e.rest, ...m.rest, ...ch.rest, ...f.rest, snort: { s: 0.001, x: 0, y: 0, z: 0 } }, lookScale: e.look };
}
const probe = build(createBuilder("pig-probe"));

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...probe.rest,
    body: { sx: 1, sy: 1, sz: 1 },
    tail: { rz: 0, sy: 1, sz: 1 },
    head: { rx: 0, ry: 0, rz: 0, y: 0 },
    face: { x: 0, y: 0 },
    snout: { sx: 1, sy: 1, rz: 0, y: 0 },
    "left-ear": { rz: 0, rx: 0 },
    "right-ear": { rz: 0, rx: 0 },
    "left-arm": { rz: -8, rx: 0, x: 0, y: 0, z: 0 },
    "right-arm": { rz: 8, rx: 0, x: 0, y: 0, z: 0 },
    "left-leg": { rx: 0, y: 0 },
    "right-leg": { rx: 0, y: 0 },
  },
};
const wiggle = (tl, P, t, n = 3) => tl.to(P.snout, { keyframes: Array.from({ length: n }, (_, i) => ({ rz: i % 2 ? -9 : 9, sy: 1.06, duration: 0.07, ease: "sine.inOut" })).concat([{ rz: 0, sy: 1, duration: 0.18, ease: "back.out(2)" }]) }, t);
const spring = (tl, P, t, k = 1) => tl.to(P.tail, { keyframes: [{ sz: 1.6, duration: 0.12 * k, ease: "power2.out" }, { sz: 0.8, duration: 0.14 * k, ease: "sine.inOut" }, { sz: 1, duration: 0.3 * k, ease: "elastic.out(1.2, 0.4)" }] }, t);

const states = {
  ...standardStates3D({
    armsRest: [-8, 8],
    armsUp: [-140, 140],
    chin: { part: "right-arm", rx: -76, rz: -40, y: 0.04 },
    wave: { part: "right-arm", rz: 150, swing: -30 },
    flops: [{ part: "left-ear", amp: 7, ch: "rx" }, { part: "right-ear", amp: 7, ch: "rx" }],
    hop: 0.32,
    jump: 0.56,
    pose: {
      sad: { "left-ear": { rx: 30 }, "right-ear": { rx: 30 } },
      sleep: { "left-ear": { rx: 22 }, "right-ear": { rx: 16 } },
    },
    extra: {
      idle: (tl, { P }) => {
        wiggle(tl, P, 0.5);
        wiggle(tl, P, 2.5, 2);
      },
      happy: (tl, { P }) => {
        spring(tl, P, 0.42);
        wiggle(tl, P, 0.1, 4);
      },
      celebrate: (tl, { P }) => {
        spring(tl, P, 0.92);
        wiggle(tl, P, 1.2, 5);
      },
      walk: (tl, { P }) => [0.1, 0.55].forEach((t) => spring(tl, P, t, 0.6)),
    },
  }),

  signature: {
    duration: 2.0,
    blink: false,
    pose: { look: [0, 0.2], morph: { mouth: "grin" }, parts: {} },
    loop(tl, { P }) {
      // tuck into a ball
      tl.to(P.rig, { ...sq3(0.2), duration: 0.22, ease: "power2.inOut" }, 0);
      tl.to(P.head, { rx: 28, y: -0.12, duration: 0.25, ease: "power2.inOut" }, 0);
      tl.to(P["left-arm"], { rz: 30, rx: -60, duration: 0.25, ease: "power2.inOut" }, 0);
      tl.to(P["right-arm"], { rz: -30, rx: -60, duration: 0.25, ease: "power2.inOut" }, 0);
      tl.to([P["left-leg"], P["right-leg"]], { rx: -40, y: 0.12, duration: 0.25, ease: "power2.inOut" }, 0);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { s: 0.001, duration: 0.15, ease: "power2.in" }, 0.08);
      tl.to([P["left-eye-closed"], P["right-eye-closed"]], { s: 1, duration: 0.15, ease: "back.out(2)" }, 0.12);
      // a full forward somersault, lifted so it clears the floor
      tl.to(P.rig, { y: 0.45, duration: 0.3, ease: "power2.out" }, 0.22).to(P.rig, { y: 0, duration: 0.3, ease: "power2.in" }, 0.62);
      tl.to(P.spin, { rx: 360, duration: 0.7, ease: "power2.inOut" }, 0.22).set(P.spin, { rx: 0 }, 0.92);
      tl.to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.1, ease: "power2.out" }, 0.85);
      // pop up: land squash, unfold, snort
      tl.to(P.rig, { ...sq3(0.18), duration: 0.07, ease: "power2.out" }, 0.92).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.45, ease: "elastic.out(1.1, 0.45)" }, 0.99);
      tl.to(P.head, { rx: -10, y: 0, duration: 0.25, ease: "back.out(2)" }, 0.95).to(P.head, { rx: 0, duration: 0.4, ease: "power2.inOut" }, 1.4);
      tl.to(P["left-arm"], { rz: -150, rx: 0, duration: 0.28, ease: "back.out(2)" }, 0.95).to(P["left-arm"], { rz: -8, duration: 0.45, ease: "power2.inOut" }, 1.5);
      tl.to(P["right-arm"], { rz: 150, rx: 0, duration: 0.28, ease: "back.out(2)" }, 0.95).to(P["right-arm"], { rz: 8, duration: 0.45, ease: "power2.inOut" }, 1.5);
      tl.to([P["left-leg"], P["right-leg"]], { rx: 0, y: 0, duration: 0.25, ease: "back.out(2)" }, 0.92);
      tl.to([P["left-eye-closed"], P["right-eye-closed"]], { s: 0.001, duration: 0.12, ease: "power2.in" }, 0.95);
      tl.to([P["left-eye-happy"], P["right-eye-happy"]], { s: 1, duration: 0.2, ease: "back.out(2)" }, 1.0).to([P["left-eye-happy"], P["right-eye-happy"]], { s: 0.001, duration: 0.15, ease: "power2.in" }, 1.75);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { s: 1, duration: 0.2, ease: "back.out(2)" }, 1.78);
      wiggle(tl, P, 1.1, 5);
      tl.set(P.snort, { s: 0.4, y: 0, z: 0 }, 1.15);
      tl.to(P.snort, { s: 1.4, z: 0.35, y: -0.1, duration: 0.35, ease: "power2.out" }, 1.15).to(P.snort, { s: 0.001, duration: 0.2, ease: "power2.in" }, 1.45);
      spring(tl, P, 1.0);
      tl.to([P["left-ear"], P["right-ear"]], { keyframes: [{ rx: -22, duration: 0.15, ease: "power2.out" }, { rx: 14, duration: 0.2, ease: "sine.inOut" }, { rx: 0, duration: 0.3, ease: "elastic.out(1, 0.45)" }] }, 0.92);
    },
  },

  ...reactions3D({ armsUp: [-160, 160], armsOut: [-62, 62], extra: { scared: { "left-ear": { rx: -24 }, "right-ear": { rx: -24 } } } }),
};

export const pigDefinition = {
  name: "pig",
  label: "Pig character (3D)",
  build,
  rest,
  states,
  mouthShapes: MOUTH_SHAPES,
  transitionDuration: 0.45,
  lookAnchor: [0, 1.7, 0.6],
  lookTargets: [
    { part: "left-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "right-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "head", ry: 14, rx: 8 },
  ],
  easing: { ...BASE_EASING3, "left-ear": ["elastic.out(1.1, 0.45)", 1.4], "right-ear": ["elastic.out(1.1, 0.45)", 1.5], snout: ["back.out(2)", 0.9], tail: ["elastic.out(1.2, 0.4)", 1.2] },
  landIntro: landIntro3,
  pokeIntro: pokeIntro3,
  onRender: shadowFollows3("rig"),
};

export function createPig(container, options = {}) {
  return createCharacter3D(container, pigDefinition, options);
}

export default {
  name: "pig",
  title: "Pig",
  nickname: "Truffle",
  category: "3d",
  tagline: "Jolly, greedy, proud of being round",
  create: createPig,
  states: [...PIG_STATES, "signature"],
};
