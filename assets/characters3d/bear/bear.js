/**
 * BEAR ("Honey") - rigged 3D character (Three.js + GSAP), vanilla JS.
 *
 * Design spec
 *   Shapes: round head with round ears (pink inner), cream muzzle with a glossy button
 *           nose, pear body with a cream belly patch, capsule arms with round paws,
 *           stubby legs with pink paw pads, a pom-pom tail.
 *   Palette (4 hues): fur #C98A5A / #A0673E, cream #FFE9C9, pink #FF9DB8,
 *           nose ink #23303B (+ white eyes)
 *   Light: the shared 3D stage (key light top-left-front, soft fill, rim), clay
 *          material with a clearcoat gloss, radial contact shadow.
 *   Personality: cuddly, hungry, easily delighted. Ears twitch after the head moves;
 *          the belly jiggles on every landing.
 *
 * Signature: tummy drum. Pats its belly with both paws in a rhythm (the belly squashes
 * on each beat), then throws its arms up with a happy roar.
 */
import { createCharacter3D } from "../../../src/rig3d/character3d.js";
import { clay, geo, eyes, mouth, cheeks3, fx3, scaffold3, standardStates3D, reactions3D, pokeIntro3, landIntro3, BASE_EASING3, MOUTH_SHAPES, shadowFollows3, EYES3, sq3, loops3 } from "../../../src/rig3d/kit3d.js";

export const BEAR_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];

const C = { fur: "#B97A4C", furDeep: "#9A6038", cream: "#FFE6C2", pink: "#FF9DB8", ink: "#23303B" };

function build(B) {
  const fur = clay(C.fur);
  const furD = clay(C.furDeep);
  const cream = clay(C.cream, { rough: 0.5 });
  const pink = clay(C.pink, { rough: 0.6, coat: 0.2 });
  const nose = clay(C.ink, { rough: 0.15, coat: 1 });
  const sc = scaffold3(B, { shadow: [1.0, 0.55] });

  // legs (hips) and feet with pads
  for (const [side, x] of [["left", -0.34], ["right", 0.34]]) {
    B.joint(`${side}-leg`, "spin", [x, 0.42, 0]);
    B.mesh(`${side}-leg`, geo.capsule(0.2, 0.18), fur, { p: [x, 0.25, 0.02] });
    B.mesh(`${side}-leg`, geo.sphere(0.21), furD, { p: [x, 0.1, 0.08], s: [1, 0.55, 1.2] });
    B.mesh(`${side}-leg`, geo.sphere(0.11), pink, { p: [x, 0.1, 0.31], s: [1, 0.8, 0.35] });
  }
  // body
  B.joint("body", "spin", [0, 0.2, 0]);
  B.mesh("body", geo.sphere(0.7), fur, { p: [0, 0.78, 0], s: [1, 0.95, 0.88], name: "body-shape" });
  B.joint("belly", "body", [0, 0.72, 0.45]);
  B.mesh("belly", geo.sphere(0.45), cream, { p: [0, 0.72, 0.36], s: [1, 1.05, 0.55] });
  B.joint("tail", "body", [0, 0.55, -0.58]);
  B.mesh("tail", geo.sphere(0.14), cream, { p: [0, 0.55, -0.62] });

  // head on the neck
  B.joint("head", "spin", [0, 1.18, 0]);
  B.mesh("head", geo.sphere(0.66), fur, { p: [0, 1.66, 0], s: [1.04, 0.96, 0.96], name: "head-shape" });
  for (const [side, x] of [["left", -0.5], ["right", 0.5]]) {
    B.joint(`${side}-ear`, "head", [x * 0.92, 2.08, -0.05]);
    B.mesh(`${side}-ear`, geo.sphere(0.21), fur, { p: [x, 2.18, -0.05], s: [1, 1, 0.6] });
    B.mesh(`${side}-ear`, geo.sphere(0.12), pink, { p: [x, 2.17, 0.05], s: [1, 1, 0.35] });
  }
  B.joint("face", "head", [0, 1.66, 0.6]);
  B.joint("muzzle", "face", [0, 1.47, 0.56]);
  B.mesh("muzzle", geo.sphere(0.27), cream, { p: [0, 1.47, 0.5], s: [1.2, 0.85, 0.75] });
  B.mesh("muzzle", geo.sphere(0.09), nose, { p: [0, 1.56, 0.7], s: [1.3, 0.85, 0.8], name: "nose" });
  B.mesh("muzzle", geo.sphere(0.025, 12, 8), clay("#FFFFFF", { rough: 0.1 }), { p: [-0.035, 1.59, 0.77] });
  const e = eyes(B, { parent: "face", cx: [-0.25, 0.25], y: 1.78, z: 0.56, rx: 0.15, ry: 0.185, lid: fur, yaw: 22 });
  const m = mouth(B, { parent: "muzzle", p: [0, 1.39, 0.69], s: 0.75 });
  const ch = cheeks3(B, "face", [[-0.43, 1.52, 0.42], [0.43, 1.52, 0.42]], 0.11);

  // arms from the shoulders, paws with pads
  for (const [side, x] of [["left", -0.6], ["right", 0.6]]) {
    B.joint(`${side}-arm`, "spin", [x, 1.08, 0.08]);
    B.mesh(`${side}-arm`, geo.capsule(0.15, 0.32), fur, { p: [x * 1.05, 0.83, 0.12] });
    B.mesh(`${side}-arm`, geo.sphere(0.165), furD, { p: [x * 1.06, 0.62, 0.16] });
    B.mesh(`${side}-arm`, geo.sphere(0.08), pink, { p: [x * 1.06, 0.6, 0.3], s: [1, 1, 0.4] });
  }
  const f = fx3(B, {
    sparkles: [[-1.15, 2.2, 0.3, 0.13], [1.15, 2.35, 0.3, 0.1]],
    tear: [-0.3, 1.58, 0.72],
    sweat: [0.62, 2.15, 0.45],
    dots: [[0.75, 2.35, 0.3, 0.05], [0.92, 2.55, 0.3, 0.07], [1.12, 2.8, 0.3, 0.1]],
    z: [0.72, 2.3, 0.3],
    confetti: [0, 2.1, 0.4],
  });
  return { rest: { ...sc.rest, ...e.rest, ...m.rest, ...ch.rest, ...f.rest }, lookScale: e.look };
}

// probe once for rest values (no WebGL needed)
import { createBuilder } from "../../../src/rig3d/kit3d.js";
const probe = (() => {
  const B = createBuilder("bear-probe");
  return build(B);
})();

const flops = [{ part: "left-ear", amp: 6 }, { part: "right-ear", amp: -6 }];
const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...probe.rest,
    body: { sx: 1, sy: 1, sz: 1 },
    belly: { sx: 1, sy: 1, sz: 1 },
    tail: { rx: 0, rz: 0 },
    head: { rx: 0, ry: 0, rz: 0, y: 0 },
    face: { x: 0, y: 0 },
    muzzle: { sx: 1, sy: 1 },
    "left-ear": { rz: 0, rx: 0 },
    "right-ear": { rz: 0, rx: 0 },
    "left-arm": { rz: -8, rx: 0, ry: 0, x: 0, y: 0, z: 0 },
    "right-arm": { rz: 8, rx: 0, ry: 0, x: 0, y: 0, z: 0 },
    "left-leg": { rx: 0, y: 0 },
    "right-leg": { rx: 0, y: 0 },
  },
};

/** One belly pat: both paws come in, the belly squashes, paws bounce off. */
function pat(tl, P, t, power = 1) {
  tl.to(P["left-arm"], { rz: 32, rx: -42, duration: 0.09, ease: "power3.in" }, t).to(P["left-arm"], { rz: 14, rx: -30, duration: 0.14, ease: "power2.out" }, t + 0.09);
  tl.to(P["right-arm"], { rz: -32, rx: -42, duration: 0.09, ease: "power3.in" }, t).to(P["right-arm"], { rz: -14, rx: -30, duration: 0.14, ease: "power2.out" }, t + 0.09);
  tl.to(P.belly, { sz: 1 - 0.32 * power, sx: 1 + 0.12 * power, sy: 1 + 0.06 * power, duration: 0.06, ease: "power2.out" }, t + 0.08).to(P.belly, { sx: 1, sy: 1, sz: 1, duration: 0.3, ease: "elastic.out(1.2, 0.4)" }, t + 0.14);
  tl.to(P.rig, { ...sq3(0.05 * power), duration: 0.06, ease: "power2.out" }, t + 0.08).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.25, ease: "back.out(2)" }, t + 0.14);
}

const states = {
  ...standardStates3D({
    armsRest: [-8, 8],
    armsUp: [-140, 140],
    chin: { part: "right-arm", rx: -78, rz: -38, y: 0.02 },
    wave: { part: "right-arm", rz: 150, swing: -30 },
    flops,
    hop: 0.34,
    jump: 0.6,
    pose: {
      sad: { "left-ear": { rz: 22 }, "right-ear": { rz: -22 } },
      sleep: { "left-ear": { rz: 12 }, "right-ear": { rz: -8 } },
    },
    extra: {
      happy: (tl, { P }) => tl.to(P.belly, { sy: 0.9, sx: 1.08, duration: 0.1, yoyo: true, repeat: 1, ease: "power2.out" }, 0.66),
      celebrate: (tl, { P }) => tl.to(P.belly, { sy: 0.88, sx: 1.1, duration: 0.1, yoyo: true, repeat: 1, ease: "power2.out" }, 0.92),
      idle: (tl, { P }) => {
        tl.to(P["left-ear"], { keyframes: [{ rz: -16, duration: 0.07 }, { rz: 0, duration: 0.4, ease: "elastic.out(1.2, 0.4)" }] }, 1.25);
        tl.to(P["right-ear"], { keyframes: [{ rz: 16, duration: 0.07 }, { rz: 0, duration: 0.4, ease: "elastic.out(1.2, 0.4)" }] }, 2.05);
        tl.to(P.tail, { rz: 14, duration: 0.5, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      },
      walk: (tl, { P }) => tl.to(P.tail, { rz: 18, duration: 0.225, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0),
    },
  }),

  signature: {
    duration: 2.0,
    blink: false,
    pose: { look: [0, 0.2], morph: { mouth: "grin" }, parts: { "left-arm": { rz: 14, rx: -30 }, "right-arm": { rz: -14, rx: -30 }, head: { rx: 6 } } },
    loop(tl, ctx) {
      const { P, mouthTo } = ctx;
      // drum: four pats, a quick double, then a flourish
      [0.0, 0.3, 0.6, 0.75].forEach((t, i) => pat(tl, P, t, i === 3 ? 1.3 : 1));
      tl.to(P.head, { rz: 6, duration: 0.15, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P["left-ear"], { rz: -10, duration: 0.15, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.05);
      tl.to(P["right-ear"], { rz: 10, duration: 0.15, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.05);
      // happy roar: crouch, arms fling up, big open mouth, little hop
      tl.to(P.rig, { ...sq3(0.18), duration: 0.16, ease: "power2.out" }, 1.0);
      tl.to(P["left-arm"], { rz: -150, rx: 0, duration: 0.28, ease: "back.out(2)" }, 1.16).to(P["left-arm"], { rz: 14, rx: -30, duration: 0.45, ease: "power2.inOut" }, 1.55);
      tl.to(P["right-arm"], { rz: 150, rx: 0, duration: 0.28, ease: "back.out(2)" }, 1.16).to(P["right-arm"], { rz: -14, rx: -30, duration: 0.45, ease: "power2.inOut" }, 1.55);
      tl.to(P.rig, { y: 0.26, ...sq3(-0.12), duration: 0.22, ease: "power3.out" }, 1.16).to(P.rig, { y: 0, sx: 1, sy: 1, sz: 1, duration: 0.2, ease: "power2.in" }, 1.38);
      tl.to(P.rig, { ...sq3(0.14), duration: 0.07, ease: "power2.out" }, 1.58).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.35, ease: "elastic.out(1.1, 0.45)" }, 1.65);
      tl.to(P.head, { rx: -16, duration: 0.25, ease: "back.out(2)" }, 1.16).to(P.head, { rx: 6, duration: 0.4, ease: "power2.inOut" }, 1.55);
      mouthTo(tl, "open", 1.16, 0.2);
      mouthTo(tl, "grin", 1.6, 0.25);
      tl.to(P.muzzle, { sy: 1.12, sx: 1.06, duration: 0.2, yoyo: true, repeat: 1, ease: "power2.out" }, 1.16);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { s: 0.001, duration: 0.12, ease: "power2.in" }, 1.16).to([P["left-eye-open"], P["right-eye-open"]], { s: 1, duration: 0.2, ease: "back.out(2)" }, 1.7);
      tl.to([P["left-eye-happy"], P["right-eye-happy"]], { s: 1, duration: 0.18, ease: "back.out(2)" }, 1.2).to([P["left-eye-happy"], P["right-eye-happy"]], { s: 0.001, duration: 0.12, ease: "power2.in" }, 1.7);
      loops3.sparkles(tl, { "sparkle-1": P["sparkle-1"], "sparkle-2": P["sparkle-2"] }, 2.0);
      tl.to([P["sparkle-1"], P["sparkle-2"]], { s: 1, duration: 0.2, ease: "back.out(2)" }, 1.16).to([P["sparkle-1"], P["sparkle-2"]], { s: 0.001, duration: 0.2, ease: "power2.in" }, 1.75);
    },
  },

  ...reactions3D({ armsUp: [-160, 160], armsOut: [-62, 62], extra: { scared: { "left-ear": { rz: -20 }, "right-ear": { rz: 20 } } } }),
};

export const bearDefinition = {
  name: "bear",
  label: "Bear character (3D)",
  build: (B) => build(B),
  rest,
  states,
  mouthShapes: MOUTH_SHAPES,
  transitionDuration: 0.45,
  lookAnchor: [0, 1.7, 0.7],
  lookTargets: [
    { part: "left-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "right-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "head", ry: 14, rx: 8 },
  ],
  easing: { ...BASE_EASING3, "left-ear": ["elastic.out(1.1, 0.45)", 1.3], "right-ear": ["elastic.out(1.1, 0.45)", 1.3], belly: ["elastic.out(1.2, 0.4)", 1.2] },
  landIntro: landIntro3,
  pokeIntro: pokeIntro3,
  onRender: shadowFollows3("rig"),
};

export function createBear(container, options = {}) {
  return createCharacter3D(container, bearDefinition, options);
}

export default {
  name: "bear",
  title: "Bear",
  nickname: "Honey",
  category: "3d",
  tagline: "Cuddly, hungry, easily delighted",
  create: createBear,
  states: [...BEAR_STATES, "signature"],
};
