/**
 * LION ("Leo") - rigged 3D character (Three.js + GSAP), vanilla JS.
 *
 * Design spec
 *   Shapes: a big round head framed by a scalloped two-tone mane (a front ring and a back
 *           ring of puffs), small round ears poking out of the mane, a cream double-puff
 *           muzzle with whisker dots and a heart-shaped nose, a pear body with a cream
 *           belly, capsule arms with round paws, stubby legs, and a long tail that curls
 *           up beside the body with a mane-coloured tuft.
 *   Palette (3 hues): fur #F4B63F / #DE9726, mane #D7652A / #B04A1C, cream #FFE7BE
 *           (+ blush, ink eyes, nose is the deep mane shade)
 *   Light: the shared 3D stage; clay material with clearcoat gloss; radial contact shadow.
 *   Personality: a big-hearted show-off who wants to be king but is a softie inside.
 *           The mane puffs when it is proud and droops when it is sad; the tail tuft
 *           flicks after every move.
 *
 * Signature: the big roar. Takes a deep breath, then roars with its mane puffed out and a
 * shockwave ring, and finishes with a sheepish grin, scratching its mane.
 */
import { createCharacter3D } from "../../../src/rig3d/character3d.js";
import { createBuilder, clay, geo, eyes, mouth, cheeks3, fx3, scaffold3, standardStates3D, reactions3D, pokeIntro3, landIntro3, BASE_EASING3, MOUTH_SHAPES, shadowFollows3, sq3, FX3 } from "../../../src/rig3d/kit3d.js";

export const LION_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = { fur: "#F4B63F", furD: "#DE9726", mane: "#D7652A", maneD: "#B04A1C", cream: "#FFE7BE" };
const HEAD = [0, 1.68, 0];

function build(B) {
  const fur = clay(C.fur);
  const furD = clay(C.furD);
  const mane = clay(C.mane, { rough: 0.5, coat: 0.45 });
  const maneD = clay(C.maneD, { rough: 0.55, coat: 0.35 });
  const cream = clay(C.cream, { rough: 0.5 });
  const nose = clay(C.maneD, { rough: 0.18, coat: 1, name: "lion-nose" });
  const sc = scaffold3(B, { shadow: [1.0, 0.55] });

  for (const [side, x] of [["left", -0.3], ["right", 0.3]]) {
    B.joint(`${side}-leg`, "spin", [x, 0.42, 0]);
    B.mesh(`${side}-leg`, geo.capsule(0.17, 0.16), fur, { p: [x, 0.25, 0.02] });
    B.mesh(`${side}-leg`, geo.sphere(0.19), furD, { p: [x, 0.1, 0.08], s: [1, 0.55, 1.2] });
    B.mesh(`${side}-leg`, geo.sphere(0.09), cream, { p: [x, 0.1, 0.29], s: [1, 0.8, 0.35] });
  }
  B.joint("body", "spin", [0, 0.2, 0]);
  B.mesh("body", geo.sphere(0.6), fur, { p: [0, 0.76, 0], s: [1, 0.98, 0.9], name: "body-shape" });
  B.mesh("body", geo.sphere(0.4), cream, { p: [0, 0.68, 0.3], s: [1, 1.05, 0.58] });
  // tail: out the back, curling up beside the body so the tuft reads from the front
  B.joint("tail", "body", [0.22, 0.48, -0.42]);
  B.mesh("tail", geo.taper([[0.22, 0.48, -0.42], [0.6, 0.38, -0.4], [0.9, 0.55, -0.3], [0.98, 0.88, -0.2]], 0.065, 0.045), fur, { p: [0, 0, 0] });
  B.joint("tail-tuft", "tail", [0.98, 0.92, -0.2]);
  B.mesh("tail-tuft", geo.sphere(0.14), mane, { p: [0.98, 1.0, -0.2], s: [1, 1.25, 1] });

  B.joint("head", "spin", [0, 1.18, 0]);
  // the mane: a deep back disc, a back ring and a front ring of puffs around the face
  B.joint("mane", "head", [HEAD[0], HEAD[1], -0.12]);
  B.mesh("mane", geo.sphere(0.7), maneD, { p: [0, HEAD[1], -0.3], s: [1, 1, 0.5] });
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * Math.PI * 2;
    B.mesh("mane", geo.sphere(0.25), maneD, { p: [Math.sin(a) * 0.52, HEAD[1] + Math.cos(a) * 0.5, -0.36] });
  }
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    B.mesh("mane", geo.sphere(i % 2 ? 0.23 : 0.26), i % 2 ? maneD : mane, { p: [Math.sin(a) * 0.68, HEAD[1] + Math.cos(a) * 0.65, -0.06] });
  }
  B.mesh("head", geo.sphere(0.54), fur, { p: [0, 1.66, 0.04], s: [1.06, 0.95, 0.95], name: "head-shape" });
  for (const [side, x] of [["left", -0.37], ["right", 0.37]]) {
    B.joint(`${side}-ear`, "head", [x, 2.04, 0.12]);
    B.mesh(`${side}-ear`, geo.sphere(0.13), fur, { p: [x, 2.13, 0.14], s: [1, 1, 0.6] });
    B.mesh(`${side}-ear`, geo.sphere(0.075), cream, { p: [x, 2.12, 0.2], s: [1, 1, 0.4], noHit: true });
  }
  B.joint("face", "head", [0, 1.6, 0.56]);
  B.joint("muzzle", "face", [0, 1.44, 0.54]);
  for (const x of [-0.11, 0.11]) {
    B.mesh("muzzle", geo.sphere(0.17), cream, { p: [x, 1.44, 0.5], s: [1, 0.85, 0.8] });
    for (const [dx, dy] of [[0.04, 0.03], [0.09, -0.01], [0.05, -0.05]]) B.mesh("muzzle", geo.sphere(0.017, 12, 8), clay(FX3.ink, { rough: 0.3, coat: 0.8, name: "ink" }), { p: [x + Math.sign(x) * dx, 1.44 + dy, 0.625 - dx * 0.5], noHit: true });
  }
  B.mesh("muzzle", geo.sphere(0.12), cream, { p: [0, 1.31, 0.46], s: [1, 0.8, 0.8] });
  // heart-ish nose: two lobes over a point
  for (const x of [-0.035, 0.035]) B.mesh("muzzle", geo.sphere(0.05), nose, { p: [x, 1.545, 0.66], s: [1, 0.8, 0.8], name: `nose-${x < 0 ? "l" : "r"}` });
  B.mesh("muzzle", geo.cone(0.07, 0.08, 24), nose, { p: [0, 1.51, 0.655], r: [180, 0, 0], s: [1, 1, 0.55], name: "nose-tip" });
  B.mesh("muzzle", geo.sphere(0.018, 12, 8), clay("#FFFFFF", { rough: 0.1 }), { p: [-0.04, 1.565, 0.7], noHit: true });
  const e = eyes(B, { parent: "face", cx: [-0.21, 0.21], y: 1.75, z: 0.5, rx: 0.13, ry: 0.16, lid: fur, yaw: 20 });
  const m = mouth(B, { parent: "muzzle", p: [0, 1.35, 0.6], s: 0.6 });
  const ch = cheeks3(B, "face", [[-0.38, 1.5, 0.4], [0.38, 1.5, 0.4]], 0.09);
  for (const [side, x] of [["left", -0.55], ["right", 0.55]]) {
    B.joint(`${side}-arm`, "spin", [x, 1.02, 0.08]);
    B.mesh(`${side}-arm`, geo.capsule(0.14, 0.28), fur, { p: [x * 1.05, 0.78, 0.12] });
    B.mesh(`${side}-arm`, geo.sphere(0.155), furD, { p: [x * 1.06, 0.58, 0.16] });
    B.mesh(`${side}-arm`, geo.sphere(0.075), cream, { p: [x * 1.06, 0.56, 0.29], s: [1, 1, 0.4], noHit: true });
  }
  // roar shockwave: two gold rings shown and hidden with scale
  const ring = clay(FX3.gold, { rough: 0.3, coat: 0.8, emissive: FX3.gold, emissiveIntensity: 0.35, name: "fx-gold" });
  for (const n of ["roar-1", "roar-2"]) {
    B.joint(n, "root", [0, 1.42, 0.85]);
    B.mesh(n, geo.torus(0.32, 0.026), ring, { noHit: true });
  }
  const f = fx3(B, {
    sparkles: [[-1.2, 2.25, 0.3, 0.13], [1.2, 2.4, 0.3, 0.1]],
    tear: [-0.27, 1.62, 0.66],
    sweat: [0.58, 2.2, 0.45],
    dots: [[0.8, 2.4, 0.3, 0.05], [0.97, 2.6, 0.3, 0.07], [1.17, 2.85, 0.3, 0.1]],
    z: [0.78, 2.35, 0.3],
    confetti: [0, 2.1, 0.4],
  });
  const ringRest = { s: 0.001, z: 0 };
  return { rest: { ...sc.rest, ...e.rest, ...m.rest, ...ch.rest, ...f.rest, "roar-1": ringRest, "roar-2": { ...ringRest } }, lookScale: e.look };
}
const probe = build(createBuilder("lion-probe"));

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...probe.rest,
    body: { sx: 1, sy: 1, sz: 1 },
    tail: { rz: 0, ry: 0 },
    "tail-tuft": { rz: 0, s: 1 },
    head: { rx: 0, ry: 0, rz: 0, y: 0, z: 0 },
    mane: { s: 1, sx: 1, sy: 1, rz: 0 },
    face: { x: 0, y: 0 },
    muzzle: { sx: 1, sy: 1 },
    "left-ear": { rz: 0, rx: 0 },
    "right-ear": { rz: 0, rx: 0 },
    "left-arm": { rz: -8, rx: 0, x: 0, y: 0, z: 0 },
    "right-arm": { rz: 8, rx: 0, x: 0, y: 0, z: 0 },
    "left-leg": { rx: 0, y: 0 },
    "right-leg": { rx: 0, y: 0 },
  },
};
const eyeSet = (P, k) => [P[`left-eye-${k}`], P[`right-eye-${k}`]];
const flick = (tl, P, t0, amp = 1) => tl.to(P["tail-tuft"], { keyframes: [{ rz: 22 * amp, duration: 0.08, ease: "power2.out" }, { rz: 0, duration: 0.45, ease: "elastic.out(1.2, 0.4)" }] }, t0);

const states = {
  ...standardStates3D({
    armsRest: [-8, 8],
    armsUp: [-140, 140],
    chin: { part: "right-arm", rx: -78, rz: -38, y: 0.02 },
    wave: { part: "right-arm", rz: 150, swing: -30 },
    flops: [{ part: "left-ear", amp: 6 }, { part: "right-ear", amp: -6 }, { part: "tail", amp: 6 }],
    hop: 0.34,
    jump: 0.58,
    pose: {
      sad: { mane: { sy: 0.92, sx: 1.04 }, "left-ear": { rz: 20 }, "right-ear": { rz: -20 } },
      sleep: { mane: { s: 0.97 }, "left-ear": { rz: 12 }, "right-ear": { rz: -8 } },
      happy: { mane: { s: 1.06 } },
      celebrate: { mane: { s: 1.08 } },
    },
    extra: {
      idle: (tl, { P }) => {
        tl.to(P.mane, { rz: 3, duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
        tl.to(P.mane, { s: 1.04, duration: 0.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 1.1); // proud little fluff
        flick(tl, P, 0.4);
        flick(tl, P, 2.6, -1);
      },
      happy: (tl, { P }) => {
        tl.to(P.mane, { s: 1.14, duration: 0.12, yoyo: true, repeat: 1, ease: "power2.out" }, 0.66);
        flick(tl, P, 0.1, 1.2);
      },
      celebrate: (tl, { P }) => {
        tl.to(P.mane, { s: 1.18, duration: 0.12, yoyo: true, repeat: 1, ease: "power2.out" }, 0.92);
        flick(tl, P, 0.3, 1.3);
      },
      walk: (tl, { P }) => tl.to(P.mane, { rz: 4, duration: 0.225, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0),
      thinking: (tl, { P }) => flick(tl, P, 1.2),
    },
  }),

  signature: {
    duration: 2.4,
    blink: false,
    track: false,
    pose: { look: [0, 0], parts: {} },
    loop(tl, { P, mouthTo }) {
      const lids = [P["left-eyelid"], P["right-eyelid"]];
      // deep breath: lean back, chest swells, mane pulls in, eyes shut
      tl.to(P.rig, { ...sq3(0.1), duration: 0.3, ease: "power2.inOut" }, 0);
      tl.to(P.body, { sx: 1.08, sz: 1.1, sy: 1.04, duration: 0.36, ease: "power2.out" }, 0);
      tl.to(P.head, { rx: -16, z: -0.06, duration: 0.36, ease: "power2.inOut" }, 0);
      tl.to(P.mane, { s: 0.92, duration: 0.36, ease: "power2.inOut" }, 0);
      tl.to(P["left-arm"], { rz: -20, rx: 25, duration: 0.36, ease: "power2.inOut" }, 0);
      tl.to(P["right-arm"], { rz: 20, rx: 25, duration: 0.36, ease: "power2.inOut" }, 0);
      tl.to(eyeSet(P, "open"), { s: 0.001, duration: 0.12, ease: "power2.in" }, 0.08);
      tl.to(eyeSet(P, "closed"), { s: 1, duration: 0.12, ease: "power2.out" }, 0.1);
      mouthTo(tl, "o", 0.06, 0.16);
      // ROAR: head lunges, mane bursts out, big mouth, claws out, fierce brows
      tl.to(P.rig, { ...sq3(-0.08), duration: 0.12, ease: "power3.out" }, 0.4).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.5, ease: "elastic.out(1, 0.45)" }, 1.1);
      tl.to(P.body, { sx: 1, sy: 1, sz: 1, duration: 0.2, ease: "power2.out" }, 0.4);
      tl.to(P.head, { rx: 10, z: 0.1, duration: 0.14, ease: "back.out(2.5)" }, 0.4);
      tl.to(P.mane, { s: 1.3, duration: 0.16, ease: "back.out(3)" }, 0.4);
      tl.to(P.spin, { rz: 1.6, duration: 0.05, yoyo: true, repeat: 11, ease: "sine.inOut" }, 0.5);
      tl.to(P["left-arm"], { rz: -75, rx: -30, duration: 0.16, ease: "back.out(2)" }, 0.4);
      tl.to(P["right-arm"], { rz: 75, rx: -30, duration: 0.16, ease: "back.out(2)" }, 0.4);
      tl.to(P["left-ear"], { rz: 24, duration: 0.14, ease: "power2.out" }, 0.4);
      tl.to(P["right-ear"], { rz: -24, duration: 0.14, ease: "power2.out" }, 0.4);
      tl.to(P.tail, { rz: 24, duration: 0.14, ease: "power2.out" }, 0.4);
      tl.to(eyeSet(P, "closed"), { s: 0.001, duration: 0.08, ease: "power2.in" }, 0.4);
      tl.to(eyeSet(P, "open"), { s: 1, duration: 0.12, ease: "back.out(2)" }, 0.42);
      tl.set(lids, { sy: 0.5 }, 0.4);
      tl.to(P["left-eyelid"], { s: 1, rz: 16, duration: 0.12, ease: "power2.out" }, 0.42);
      tl.to(P["right-eyelid"], { s: 1, rz: -16, duration: 0.12, ease: "power2.out" }, 0.42);
      mouthTo(tl, "scared", 0.4, 0.12);
      tl.to(P.mouth, { s: 1.7, sy: 1.15, duration: 0.14, ease: "back.out(2)" }, 0.4);
      tl.to(P.muzzle, { sy: 1.1, sx: 1.06, duration: 0.14, ease: "power2.out" }, 0.4);
      // shockwave rings fly out from the mouth
      [["roar-1", 0.46], ["roar-2", 0.64]].forEach(([n, t]) => {
        tl.set(P[n], { s: 0.4, z: 0 }, t);
        tl.to(P[n], { s: 2.8, z: 0.7, duration: 0.5, ease: "power2.out" }, t);
        tl.set(P[n], { s: 0.001, z: 0 }, t + 0.5);
      });
      // sheepish: everything relaxes, a grin, blushing, scratching the mane
      tl.to(P.head, { rx: 4, rz: 10, z: 0, duration: 0.35, ease: "back.out(2)" }, 1.15).to(P.head, { rx: 0, rz: 0, duration: 0.3, ease: "power2.inOut" }, 2.05);
      tl.to(P.mane, { s: 1, duration: 0.6, ease: "elastic.out(1.2, 0.4)" }, 1.15);
      tl.to(P["left-arm"], { rz: -8, rx: 0, duration: 0.35, ease: "power2.inOut" }, 1.15);
      tl.to(P["right-arm"], { rz: 186, rx: -12, duration: 0.3, ease: "back.out(1.8)" }, 1.15)
        .to(P["right-arm"], { rz: 172, duration: 0.09, yoyo: true, repeat: 3, ease: "sine.inOut" }, 1.5)
        .to(P["right-arm"], { rz: 8, rx: 0, duration: 0.35, ease: "power2.inOut" }, 2.0);
      tl.to([P["left-ear"], P["right-ear"]], { rz: 0, duration: 0.5, ease: "elastic.out(1.2, 0.4)" }, 1.15);
      tl.to(P.tail, { rz: 0, duration: 0.6, ease: "elastic.out(1.1, 0.45)" }, 1.15);
      flick(tl, P, 1.6);
      tl.to(lids, { s: 0.001, rz: 0, duration: 0.12, ease: "power2.in" }, 1.15).set(lids, { sy: 1 }, 1.28);
      tl.to(eyeSet(P, "open"), { s: 0.001, duration: 0.1, ease: "power2.in" }, 1.18);
      tl.to(eyeSet(P, "happy"), { s: 1, duration: 0.18, ease: "back.out(2)" }, 1.22).to(eyeSet(P, "happy"), { s: 0.001, duration: 0.12, ease: "power2.in" }, 2.1);
      tl.to(eyeSet(P, "open"), { s: 1, duration: 0.16, ease: "back.out(2)" }, 2.16);
      mouthTo(tl, "grin", 1.15, 0.18);
      tl.to(P.mouth, { s: 1, sy: 1, duration: 0.25, ease: "power2.out" }, 1.15);
      tl.to(P.muzzle, { sx: 1, sy: 1, duration: 0.3, ease: "power2.out" }, 1.15);
      mouthTo(tl, "smile", 2.05, 0.2);
      tl.to([P["left-cheek"], P["right-cheek"]], { s: 1.4, duration: 0.2, ease: "back.out(2)" }, 1.2).to([P["left-cheek"], P["right-cheek"]], { s: 0.9, duration: 0.25, ease: "power2.inOut" }, 2.05);
      tl.to(P.sweat, { s: 1, duration: 0.18, ease: "back.out(2)" }, 1.3).to(P.sweat, { y: -0.12, duration: 0.6, ease: "power1.in" }, 1.4).to(P.sweat, { s: 0.001, duration: 0.15, ease: "power2.in" }, 1.9).set(P.sweat, { y: 0 }, 2.1);
    },
  },

  ...reactions3D({ armsUp: [-160, 160], armsOut: [-62, 62], extra: { scared: { mane: { s: 1.2 }, "left-ear": { rz: -20 }, "right-ear": { rz: 20 } } } }),
};

export const lionDefinition = {
  name: "lion",
  label: "Lion character (3D)",
  build,
  rest,
  states,
  mouthShapes: MOUTH_SHAPES,
  transitionDuration: 0.45,
  lookAnchor: [0, 1.75, 0.66],
  lookTargets: [
    { part: "left-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "right-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "head", ry: 14, rx: 8 },
  ],
  easing: { ...BASE_EASING3, mane: ["elastic.out(1.2, 0.4)", 1.2], tail: ["elastic.out(1.1, 0.45)", 1.3], "left-ear": ["elastic.out(1.1, 0.45)", 1.3], "right-ear": ["elastic.out(1.1, 0.45)", 1.3] },
  landIntro: landIntro3,
  pokeIntro: pokeIntro3,
  onRender: shadowFollows3("rig"),
};

export function createLion(container, options = {}) {
  return createCharacter3D(container, lionDefinition, options);
}

export default {
  name: "lion",
  title: "Lion",
  nickname: "Leo",
  category: "3d",
  tagline: "A big-hearted show-off with a softie roar",
  create: createLion,
  states: [...LION_STATES, "signature"],
};
