/**
 * OWL ("Hoot") - rigged 3D character (Three.js + GSAP), vanilla JS.
 *
 * Design spec
 *   Shapes: an egg-round body with a scalloped cream chest, a big round head with a heart-
 *           shaped cream face disc, huge eyes, a small hooked orange beak, two ear tufts,
 *           wings for arms, orange talon feet.
 *   Palette (3 hues): feathers #B98A66 / #8E6446, cream #FFEBD2 / #F2D2AE, beak #FFAE3D
 *           (+ blush, ink eyes)
 *   Light: the shared 3D stage; clay material with clearcoat gloss; radial contact shadow.
 *   Personality: wise, sleepy by day, a know-it-all. Big slow blinks; the ear tufts lift
 *           when it is curious and flatten when it is sad.
 *
 * Signature: head swivel. Keeps its body still and turns its head all the way round,
 * then puffs up and hoots with its wings out.
 */
import { createCharacter3D } from "../../../src/rig3d/character3d.js";
import { createBuilder, clay, geo, eyes, mouth, cheeks3, fx3, scaffold3, standardStates3D, reactions3D, pokeIntro3, landIntro3, BASE_EASING3, MOUTH_SHAPES, shadowFollows3, sq3 } from "../../../src/rig3d/kit3d.js";

export const OWL_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = { feather: "#B98A66", featherD: "#8E6446", cream: "#FFEBD2", creamD: "#F2D2AE", beak: "#FFAE3D" };

function build(B) {
  const fe = clay(C.feather);
  const feD = clay(C.featherD);
  const cream = clay(C.cream, { rough: 0.5 });
  const creamD = clay(C.creamD, { rough: 0.55 });
  const beak = clay(C.beak, { rough: 0.3, coat: 0.9 });
  const sc = scaffold3(B, { shadow: [0.95, 0.55] });
  for (const [side, x] of [["left", -0.24], ["right", 0.24]]) {
    B.joint(`${side}-leg`, "spin", [x, 0.2, 0.1]);
    for (const dx of [-0.08, 0, 0.08]) B.mesh(`${side}-leg`, geo.capsule(0.045, 0.1), beak, { p: [x + dx, 0.05, 0.3], r: [80, 0, dx * 200] });
  }
  B.joint("body", "spin", [0, 0.1, 0]);
  B.mesh("body", geo.sphere(0.62), fe, { p: [0, 0.72, 0], s: [1, 1.02, 0.95], name: "body-shape" });
  B.mesh("body", geo.sphere(0.45), cream, { p: [0, 0.66, 0.32], s: [1, 1.05, 0.55] });
  for (const [x, y] of [[-0.14, 0.82], [0.14, 0.82], [0, 0.66], [-0.22, 0.62], [0.22, 0.62], [-0.1, 0.48], [0.1, 0.48]]) B.mesh("body", geo.torus(0.06, 0.016, Math.PI), creamD, { p: [x, y, 0.58], r: [0, 0, 180] });
  B.joint("head", "spin", [0, 1.15, 0]);
  B.mesh("head", geo.sphere(0.6), fe, { p: [0, 1.62, 0.02], s: [1.06, 0.95, 0.95], name: "head-shape" });
  for (const [side, x] of [["left", -0.4], ["right", 0.4]]) {
    B.joint(`${side}-tuft`, "head", [x, 2.06, 0]);
    B.mesh(`${side}-tuft`, geo.cone(0.12, 0.34, 20), feD, { p: [x * 1.12, 2.2, 0], r: [0, 0, x < 0 ? 22 : -22], s: [1, 1, 0.5] });
  }
  B.joint("face", "head", [0, 1.6, 0.55]);
  // heart-shaped face disc: two overlapping flattened discs
  for (const x of [-0.2, 0.2]) B.mesh("face", geo.sphere(0.3), cream, { p: [x, 1.66, 0.4], s: [1, 1.05, 0.4] });
  const e = eyes(B, { parent: "face", cx: [-0.2, 0.2], y: 1.68, z: 0.53, rx: 0.17, ry: 0.19, lid: fe, yaw: 14 });
  B.joint("beak", "face", [0, 1.5, 0.6]);
  B.mesh("beak", geo.cone(0.07, 0.18, 20), beak, { p: [0, 1.48, 0.62], r: [200, 0, 0] });
  const m = mouth(B, { parent: "face", p: [0, 1.36, 0.58], s: 0.55 });
  const ch = cheeks3(B, "face", [[-0.42, 1.5, 0.38], [0.42, 1.5, 0.38]], 0.09);
  for (const [side, x] of [["left", -0.6], ["right", 0.6]]) {
    B.joint(`${side}-arm`, "spin", [x * 0.92, 1.0, 0]);
    B.mesh(`${side}-arm`, geo.sphere(0.34), feD, { p: [x * 1.05, 0.7, 0.02], s: [0.36, 1, 0.75], r: [0, 0, x < 0 ? -10 : 10] });
  }
  const f = fx3(B, {
    sparkles: [[-1.15, 2.2, 0.3, 0.13], [1.15, 2.35, 0.3, 0.1]],
    tear: [-0.27, 1.55, 0.72],
    sweat: [0.62, 2.15, 0.4],
    dots: [[0.72, 2.35, 0.3, 0.05], [0.9, 2.55, 0.3, 0.07], [1.1, 2.8, 0.3, 0.1]],
    z: [0.7, 2.3, 0.3],
    confetti: [0, 2.1, 0.4],
  });
  return { rest: { ...sc.rest, ...e.rest, ...m.rest, ...ch.rest, ...f.rest }, lookScale: e.look };
}
const probe = build(createBuilder("owl-probe"));

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...probe.rest,
    body: { sx: 1, sy: 1, sz: 1 },
    head: { rx: 0, ry: 0, rz: 0, y: 0 },
    face: { x: 0, y: 0 },
    beak: { rx: 0 },
    "left-tuft": { rz: 0, rx: 0 },
    "right-tuft": { rz: 0, rx: 0 },
    "left-arm": { rz: -6, rx: 0, x: 0, y: 0, z: 0 },
    "right-arm": { rz: 6, rx: 0, x: 0, y: 0, z: 0 },
    "left-leg": { rx: 0, y: 0 },
    "right-leg": { rx: 0, y: 0 },
  },
};
const tufts = (rz, rx = 0) => ({ "left-tuft": { rz, rx }, "right-tuft": { rz: -rz, rx } });

const states = {
  ...standardStates3D({
    armsRest: [-6, 6],
    armsUp: [-115, 115],
    chin: { part: "right-arm", rx: -70, rz: -50, y: 0.08 },
    wave: { part: "right-arm", rz: 125, swing: -30 },
    flops: [{ part: "left-tuft", amp: 6 }, { part: "right-tuft", amp: -6 }],
    hop: 0.3,
    jump: 0.5,
    pose: {
      sad: tufts(36),
      sleep: tufts(26),
      thinking: tufts(-12),
      happy: tufts(-8),
    },
    extra: {
      idle: (tl, { P }) => tl.to(P.head, { ry: 40, duration: 0.5, yoyo: true, repeat: 1, ease: "power2.inOut" }, 3.0), // owls look over their shoulder
      happy: (tl, { P }) => {
        tl.to(P["left-arm"], { rz: -150, duration: 0.25, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.1);
        tl.to(P["right-arm"], { rz: 150, duration: 0.25, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.1);
      },
    },
  }),

  signature: {
    duration: 2.4,
    blink: false,
    track: false,
    pose: { look: [0, 0], parts: {} },
    loop(tl, { P, mouthTo }) {
      // the swivel: head turns a full circle on a still body, ear tufts trailing
      tl.to(P.head, { ry: 360, duration: 1.2, ease: "power2.inOut" }, 0.1).set(P.head, { ry: 0 }, 1.3);
      tl.to(P["left-tuft"], { rz: 14, duration: 0.6, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.1);
      tl.to(P["right-tuft"], { rz: -14, duration: 0.6, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.1);
      tl.to(P.spin, { rz: 2, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.1);
      // HOO: puff up, wings out, beak opens
      tl.to(P.body, { sx: 1.12, sy: 1.06, sz: 1.12, duration: 0.2, ease: "back.out(2)" }, 1.35).to(P.body, { sx: 1, sy: 1, sz: 1, duration: 0.5, ease: "elastic.out(1, 0.45)" }, 1.85);
      tl.to(P["left-arm"], { rz: -120, duration: 0.22, ease: "back.out(2)" }, 1.35).to(P["left-arm"], { rz: -6, duration: 0.45, ease: "power2.inOut" }, 1.85);
      tl.to(P["right-arm"], { rz: 120, duration: 0.22, ease: "back.out(2)" }, 1.35).to(P["right-arm"], { rz: 6, duration: 0.45, ease: "power2.inOut" }, 1.85);
      tl.to(P.head, { rx: -14, duration: 0.2, ease: "back.out(2)" }, 1.35).to(P.head, { rx: 0, duration: 0.4, ease: "power2.inOut" }, 1.85);
      tl.to([P["left-tuft"], P["right-tuft"]], { rx: -30, duration: 0.2, ease: "back.out(2)" }, 1.35).to([P["left-tuft"], P["right-tuft"]], { rx: 0, duration: 0.4, ease: "elastic.out(1, 0.45)" }, 1.85);
      mouthTo(tl, "o", 1.35, 0.15);
      mouthTo(tl, "smile", 1.95, 0.2);
      tl.to(P.rig, { y: 0.12, duration: 0.2, ease: "power2.out" }, 1.35).to(P.rig, { y: 0, duration: 0.2, ease: "power2.in" }, 1.55);
      tl.to(P.rig, { ...sq3(0.12), duration: 0.07, ease: "power2.out" }, 1.75).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.4, ease: "elastic.out(1, 0.45)" }, 1.82);
    },
  },

  ...reactions3D({ armsUp: [-150, 150], armsOut: [-60, 60], extra: { scared: tufts(-20, -20) } }),
};

export const owlDefinition = {
  name: "owl",
  label: "Owl character (3D)",
  build,
  rest,
  states,
  mouthShapes: MOUTH_SHAPES,
  transitionDuration: 0.45,
  lookAnchor: [0, 1.68, 0.62],
  lookTargets: [
    { part: "left-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "right-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "head", ry: 22, rx: 9 }, // owls turn the whole head to look
  ],
  easing: { ...BASE_EASING3, "left-tuft": ["elastic.out(1.2, 0.4)", 1.3], "right-tuft": ["elastic.out(1.2, 0.4)", 1.4] },
  landIntro: landIntro3,
  pokeIntro: pokeIntro3,
  onRender: shadowFollows3("rig"),
};

export function createOwl(container, options = {}) {
  return createCharacter3D(container, owlDefinition, options);
}

export default {
  name: "owl",
  title: "Owl",
  nickname: "Hoot",
  category: "3d",
  tagline: "Wise, sleepy by day, a know-it-all",
  create: createOwl,
  states: [...OWL_STATES, "signature"],
};
