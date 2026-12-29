/**
 * DUCK ("Puddles") - rigged 3D character (Three.js + GSAP), vanilla JS.
 *
 * Design spec
 *   Shapes: round yellow body with a round head on top, a two-part orange bill (the
 *           lower half hinges open), a curl of head feathers, wing flippers, a perky
 *           tail tuft, short legs on wide webbed feet.
 *   Palette (3 hues): yellow #FFD84D / #F2B705, orange #FF9F1C / #E07A00, blush #FF9DB8
 *           (+ ink eyes, white feather FX)
 *   Light: the shared 3D stage; clay material with clearcoat gloss; radial contact shadow.
 *   Personality: chatty, bouncy, a show-off. The bill does the talking: it opens with
 *           every emotion, and the tail tuft wags after every move.
 *
 * Signature: quack flap. Puffs up, flaps both wings in a blur, hops with a big open-bill
 * QUACK, and a loose feather drifts down.
 */
import { createCharacter3D } from "../../../src/rig3d/character3d.js";
import { createBuilder, clay, geo, eyes, mouth, cheeks3, fx3, scaffold3, standardStates3D, reactions3D, pokeIntro3, landIntro3, BASE_EASING3, MOUTH_SHAPES, shadowFollows3, sq3, loops3 } from "../../../src/rig3d/kit3d.js";

export const DUCK_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = { yellow: "#FFD84D", yellowD: "#F2B705", orange: "#FF9F1C", orangeD: "#E07A00" };

function build(B) {
  const yel = clay(C.yellow);
  const yelD = clay(C.yellowD);
  const org = clay(C.orange, { rough: 0.35, coat: 0.8 });
  const orgD = clay(C.orangeD, { rough: 0.4, coat: 0.6 });
  const sc = scaffold3(B, { shadow: [0.95, 0.55] });
  for (const [side, x] of [["left", -0.26], ["right", 0.26]]) {
    B.joint(`${side}-leg`, "spin", [x, 0.3, 0]);
    B.mesh(`${side}-leg`, geo.cyl(0.05, 0.05, 0.26), org, { p: [x, 0.17, 0.02] });
    B.mesh(`${side}-leg`, geo.sphere(0.2), org, { p: [x, 0.04, 0.16], s: [1, 0.22, 1.35] });
  }
  B.joint("body", "spin", [0, 0.1, 0]);
  B.mesh("body", geo.sphere(0.66), yel, { p: [0, 0.74, 0], s: [1, 0.9, 1.02], name: "body-shape" });
  B.mesh("body", geo.sphere(0.4), clay("#FFE98A", { rough: 0.5 }), { p: [0, 0.66, 0.36], s: [1, 0.95, 0.5] });
  B.joint("tail", "body", [0, 0.82, -0.6]);
  B.mesh("tail", geo.cone(0.16, 0.34), yelD, { p: [0, 0.95, -0.7], r: [-60, 0, 0] });

  B.joint("head", "spin", [0, 1.2, 0.02]);
  B.mesh("head", geo.sphere(0.57), yel, { p: [0, 1.64, 0.04], name: "head-shape" });
  B.joint("tuft", "head", [0, 2.16, 0.05]);
  B.mesh("tuft", geo.tube([[0, 2.12, 0.08], [-0.05, 2.3, 0.08], [0.07, 2.42, 0.05], [0.15, 2.32, 0.04]], 0.06), yelD, { p: [0, 0, 0] });
  B.mesh("tuft", geo.tube([[0.04, 2.12, 0.06], [0.14, 2.26, 0.05], [0.24, 2.25, 0.02]], 0.05), yelD, { p: [0, 0, 0] });
  B.joint("face", "head", [0, 1.6, 0.5]);
  const e = eyes(B, { parent: "face", cx: [-0.21, 0.21], y: 1.76, z: 0.55, rx: 0.165, ry: 0.2, lid: yel, yaw: 20 });
  const ch = cheeks3(B, "face", [[-0.4, 1.55, 0.4], [0.4, 1.55, 0.4]], 0.1);
  // bill: upper half fixed to the face, lower half hinges at the corners
  B.joint("bill", "face", [0, 1.5, 0.54]);
  B.mesh("bill", geo.sphere(0.2), org, { p: [0, 1.5, 0.6], s: [1.35, 0.36, 1.05], name: "bill-upper" });
  B.mesh("bill", geo.sphere(0.022, 12, 8), orgD, { p: [-0.07, 1.54, 0.79] });
  B.mesh("bill", geo.sphere(0.022, 12, 8), orgD, { p: [0.07, 1.54, 0.79] });
  B.joint("bill-low", "bill", [0, 1.46, 0.46]);
  B.mesh("bill-low", geo.sphere(0.17), orgD, { p: [0, 1.43, 0.58], s: [1.3, 0.3, 1.0], name: "bill-lower" });
  // kit mouth sits inside the bill (the bill does the talking); kept for the shared mood API
  const m = mouth(B, { parent: "bill", p: [0, 1.46, 0.5], s: 0.4 });
  for (const [side, x] of [["left", -0.58], ["right", 0.58]]) {
    B.joint(`${side}-arm`, "spin", [x * 0.95, 0.98, 0]);
    B.mesh(`${side}-arm`, geo.sphere(0.32), yelD, { p: [x * 1.05, 0.72, 0.02], s: [0.42, 1, 0.78], r: [0, 0, x < 0 ? -12 : 12] });
  }
  B.joint("feather", "root", [0.3, 2.3, 0.4]);
  B.mesh("feather", geo.sphere(0.07), clay("#FFFFFF", { rough: 0.5 }), { s: [0.45, 1.3, 0.2], r: [0, 0, 30] });
  const f = fx3(B, {
    sparkles: [[-1.1, 2.15, 0.3, 0.13], [1.1, 2.3, 0.3, 0.1]],
    tear: [-0.27, 1.55, 0.62],
    sweat: [0.55, 2.05, 0.4],
    dots: [[0.66, 2.25, 0.3, 0.05], [0.84, 2.45, 0.3, 0.07], [1.04, 2.7, 0.3, 0.1]],
    z: [0.66, 2.2, 0.3],
    confetti: [0, 2.0, 0.4],
  });
  return { rest: { ...sc.rest, ...e.rest, ...m.rest, mouth: { s: 0.001 }, ...ch.rest, ...f.rest, feather: { s: 0.001, x: 0, y: 0, rz: 0 } }, lookScale: e.look };
}
const probe = build(createBuilder("duck-probe"));

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...probe.rest,
    body: { sx: 1, sy: 1, sz: 1 },
    tail: { rx: 0, ry: 0 },
    tuft: { rz: 0 },
    head: { rx: 0, ry: 0, rz: 0, y: 0 },
    face: { x: 0, y: 0 },
    bill: { sx: 1, sy: 1 },
    "bill-low": { rx: 0 },
    "left-arm": { rz: -6, rx: 0, x: 0, y: 0, z: 0 },
    "right-arm": { rz: 6, rx: 0, x: 0, y: 0, z: 0 },
    "left-leg": { rx: 0, y: 0 },
    "right-leg": { rx: 0, y: 0 },
  },
};
const billOpen = (deg) => ({ "bill-low": { rx: deg } });
/** Wing flaps: n beats over dur from t0, amplitude amp (deg out from rest). */
function flap(tl, P, t0, n, dur, amp = 60) {
  const b = dur / n;
  for (let i = 0; i < n; i++) {
    tl.to(P["left-arm"], { rz: -amp, duration: b / 2, ease: "power2.out" }, t0 + i * b).to(P["left-arm"], { rz: -6, duration: b / 2, ease: "power2.in" }, t0 + i * b + b / 2);
    tl.to(P["right-arm"], { rz: amp, duration: b / 2, ease: "power2.out" }, t0 + i * b).to(P["right-arm"], { rz: 6, duration: b / 2, ease: "power2.in" }, t0 + i * b + b / 2);
  }
}
const wag = (tl, P, t0, n, dur, amp = 22) => {
  const b = dur / n;
  for (let i = 0; i < n; i++) tl.to(P.tail, { ry: amp, duration: b / 4, ease: "sine.out" }, t0 + i * b).to(P.tail, { ry: -amp, duration: b / 2, ease: "sine.inOut" }, t0 + i * b + b / 4).to(P.tail, { ry: 0, duration: b / 4, ease: "sine.in" }, t0 + i * b + (3 * b) / 4);
};

const states = {
  ...standardStates3D({
    armsRest: [-6, 6],
    armsUp: [-110, 110],
    chin: { part: "right-arm", rx: -70, rz: -50, y: 0.06 },
    wave: { part: "right-arm", rz: 120, swing: -30 },
    flops: [{ part: "tuft", amp: 8 }],
    hop: 0.34,
    jump: 0.58,
    pose: {
      happy: billOpen(26),
      celebrate: billOpen(34),
      wave: billOpen(14),
      sad: { ...billOpen(0), tuft: { rz: 30 } },
      sleep: { tuft: { rz: -24 } },
      thinking: billOpen(6),
    },
    extra: {
      idle: (tl, { P }) => {
        wag(tl, P, 0.4, 1, 0.5);
        wag(tl, P, 2.6, 1, 0.5);
        tl.to(P["bill-low"], { rx: 12, duration: 0.08, yoyo: true, repeat: 3, ease: "sine.inOut" }, 3.2); // mutters
      },
      happy: (tl, { P }) => {
        flap(tl, P, 0.12, 2, 0.5, 70);
        wag(tl, P, 0, 2, 1);
      },
      celebrate: (tl, { P }) => {
        flap(tl, P, 0.22, 5, 1.2, 80);
        wag(tl, P, 0.9, 3, 1.2);
      },
      sad: (tl, { P }) => tl.to(P.tail, { rx: 20, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0),
      walk: (tl, { P }) => {
        wag(tl, P, 0, 2, 0.9, 18);
        tl.to(P["bill-low"], { rx: 10, duration: 0.225, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.45);
      },
      sleep: (tl, { P }) => tl.to(P["bill-low"], { rx: 6, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0),
    },
  }),

  signature: {
    duration: 2.0,
    blink: false,
    pose: { look: [0, -0.3], parts: { body: { sx: 1, sy: 1, sz: 1 } } },
    loop(tl, { P }) {
      // puff up
      tl.to(P.body, { sx: 1.12, sy: 1.06, sz: 1.12, duration: 0.25, ease: "power2.out" }, 0);
      tl.to(P.head, { rx: -10, duration: 0.25, ease: "power2.out" }, 0);
      // flap blur + hop + QUACK
      flap(tl, P, 0.25, 6, 0.75, 95);
      tl.to(P.rig, { ...sq3(0.16), duration: 0.12, ease: "power2.out" }, 0.25);
      tl.to(P.rig, { y: 0.42, ...sq3(-0.12), duration: 0.3, ease: "power3.out" }, 0.37).to(P.rig, { y: 0, sx: 1, sy: 1, sz: 1, duration: 0.26, ease: "power2.in" }, 0.67);
      tl.to(P.rig, { ...sq3(0.16), duration: 0.07, ease: "power2.out" }, 0.93).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.4, ease: "elastic.out(1.1, 0.45)" }, 1.0);
      tl.to(P["bill-low"], { rx: 42, duration: 0.08, ease: "power3.out" }, 0.45).to(P["bill-low"], { rx: 8, duration: 0.12, ease: "power2.in" }, 0.72).to(P["bill-low"], { rx: 36, duration: 0.08, ease: "power3.out" }, 0.86).to(P["bill-low"], { rx: 0, duration: 0.3, ease: "back.out(2)" }, 1.1);
      tl.to(P.bill, { sx: 1.12, sy: 1.15, duration: 0.08, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.45);
      tl.to(P.head, { rx: -18, duration: 0.15, ease: "back.out(2)" }, 0.45).to(P.head, { rx: 0, duration: 0.5, ease: "power2.inOut" }, 1.1);
      tl.to(P.body, { sx: 1, sy: 1, sz: 1, duration: 0.5, ease: "elastic.out(1, 0.45)" }, 1.0);
      wag(tl, P, 1.0, 3, 0.9, 26);
      // a feather comes loose and drifts down, rocking side to side
      tl.set(P.feather, { s: 1, x: 0, y: 0, rz: 0 }, 0.5);
      tl.to(P.feather, { y: -1.55, duration: 1.4, ease: "power1.in" }, 0.5);
      tl.to(P.feather, { keyframes: [{ x: 0.22, rz: 40, duration: 0.35, ease: "sine.inOut" }, { x: -0.05, rz: -30, duration: 0.35, ease: "sine.inOut" }, { x: 0.18, rz: 30, duration: 0.35, ease: "sine.inOut" }, { x: 0.02, rz: -10, duration: 0.35, ease: "sine.inOut" }] }, 0.5);
      tl.to(P.feather, { s: 0.001, duration: 0.15, ease: "power2.in" }, 1.8);
    },
  },

  ...reactions3D({ armsUp: [-140, 140], armsOut: [-60, 60], extra: { scared: { ...billOpen(30), tuft: { rz: 0 } }, dragged: billOpen(14) } }),
};

export const duckDefinition = {
  name: "duck",
  label: "Duck character (3D)",
  build,
  rest,
  states,
  mouthShapes: MOUTH_SHAPES,
  transitionDuration: 0.4,
  lookAnchor: [0, 1.7, 0.6],
  lookTargets: [
    { part: "left-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "right-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "head", ry: 16, rx: 9 },
  ],
  easing: { ...BASE_EASING3, tuft: ["elastic.out(1.2, 0.4)", 1.4], "bill-low": ["back.out(2.4)", 0.8], tail: ["elastic.out(1, 0.45)", 1.2] },
  landIntro: landIntro3,
  pokeIntro: pokeIntro3,
  onRender: shadowFollows3("rig"),
};

export function createDuck(container, options = {}) {
  return createCharacter3D(container, duckDefinition, options);
}

export default {
  name: "duck",
  title: "Duck",
  nickname: "Puddles",
  category: "3d",
  tagline: "Chatty, bouncy, a show-off",
  create: createDuck,
  states: [...DUCK_STATES, "signature"],
};
