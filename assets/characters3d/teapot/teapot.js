/**
 * TEAPOT ("Chamomile") - rigged 3D character (Three.js + GSAP), vanilla JS.
 *
 * Design spec
 *   Shapes: a round coral pot on a little foot ring with a cream band, a domed lid with a
 *           gold rim and gold knob, a curved spout (right arm) and a loop handle (left arm),
 *           the face on the front of the belly.
 *   Palette (3 hues): pot #FF9B85 / #E8735F, cream #FFF1DC, gold #FFC94D / #E8A93A
 *           (+ blush, ink eyes; tea #C27A3A and steam FX)
 *   Light: the shared 3D stage; clay material with clearcoat gloss; radial contact shadow.
 *   Personality: cosy and hospitable, a little hot-headed when it boils. The lid clinks
 *           and steam puffs from the spout when it gets excited.
 *
 * Signature: the little teapot. Boils with a rattling lid and puffs of steam, tips over
 * to pour a stream of tea from its spout, then rocks back upright with a clink.
 */
import { createCharacter3D } from "../../../src/rig3d/character3d.js";
import { createBuilder, clay, geo, eyes, mouth, cheeks3, fx3, scaffold3, standardStates3D, reactions3D, pokeIntro3, landIntro3, BASE_EASING3, MOUTH_SHAPES, shadowFollows3, sq3, FX3 } from "../../../src/rig3d/kit3d.js";

export const TEAPOT_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = { pot: "#FF9B85", potD: "#E8735F", cream: "#FFF1DC", gold: "#FFC94D", goldD: "#E8A93A", tea: "#C27A3A" };
const D2R = Math.PI / 180;

// spout (right arm): pivot and tip in character space
const SPOUT_PIVOT = [0.64, 0.66, 0];
const SPOUT_TIP = [1.06, 1.22, 0];
// pour pose: the rig tips onto the right edge of its foot ring, the spout dips
const FOOT = 0.36;
const POUR = { rz: -28, spout: -32, shift: -0.3 };
POUR.y = FOOT * Math.sin(-POUR.rz * D2R);
POUR.x = FOOT - FOOT * Math.cos(POUR.rz * D2R) + POUR.shift;
const rot = ([x, y], [cx, cy], deg) => {
  const c = Math.cos(deg * D2R), s = Math.sin(deg * D2R), dx = x - cx, dy = y - cy;
  return [cx + dx * c - dy * s, cy + dx * s + dy * c];
};
const pourTip = (() => {
  const a = rot(SPOUT_TIP, SPOUT_PIVOT, POUR.spout);
  const b = rot(a, [0, 0], POUR.rz);
  return [b[0] + POUR.x + 0.04, b[1] + POUR.y, 0];
})();
const DROPS = [1, 2, 3, 4, 5, 6, 7];

function build(B) {
  const pot = clay(C.pot, { rough: 0.4, coat: 0.7 });
  const potD = clay(C.potD, { rough: 0.45, coat: 0.5 });
  const cream = clay(C.cream, { rough: 0.45, coat: 0.5 });
  const gold = clay(C.gold, { rough: 0.3, coat: 0.9 });
  const goldD = clay(C.goldD, { rough: 0.35, coat: 0.8 });
  const tea = clay(C.tea, { rough: 0.2, coat: 1, name: "fx-tea" });
  const steam = clay(FX3.white, { rough: 0.5, coat: 0.3, name: "fx-steam" });
  const sc = scaffold3(B, { shadow: [1.0, 0.58] });
  B.joint("body", "spin", [0, 0.1, 0]);
  B.mesh("body", geo.cyl(FOOT + 0.04, FOOT, 0.16), potD, { p: [0, 0.08, 0] });
  B.mesh("body", geo.sphere(0.72), pot, { p: [0, 0.76, 0], s: [1, 0.86, 1], name: "body-shape" });
  B.mesh("body", geo.torus(0.6, 0.045), cream, { p: [0, 0.42, 0], r: [90, 0, 0] });
  B.mesh("body", geo.torus(0.35, 0.05), goldD, { p: [0, 1.3, 0], r: [90, 0, 0] });
  // lid: dome, gold rim, knob
  B.joint("lid", "body", [0, 1.31, 0]);
  B.mesh("lid", geo.sphere(0.38, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), pot, { p: [0, 1.31, 0], s: [1, 0.55, 1] });
  B.mesh("lid", geo.torus(0.37, 0.045), gold, { p: [0, 1.32, 0], r: [90, 0, 0] });
  B.mesh("lid", geo.cyl(0.05, 0.07, 0.08), goldD, { p: [0, 1.53, 0] });
  B.joint("knob", "lid", [0, 1.56, 0]);
  B.mesh("knob", geo.sphere(0.1), gold, { p: [0, 1.62, 0], s: [1, 0.9, 1] });
  // the face rides a joint at the pot centre, so turning it slides it over the belly
  B.joint("head", "body", [0, 0.76, 0]);
  B.joint("face", "head", [0, 0.85, 0.68]);
  const e = eyes(B, { parent: "face", cx: [-0.2, 0.2], y: 0.94, z: 0.63, rx: 0.13, ry: 0.155, lid: pot, yaw: 16 });
  const m = mouth(B, { parent: "face", p: [0, 0.68, 0.7], s: 0.45 });
  const ch = cheeks3(B, "face", [[-0.36, 0.76, 0.6], [0.36, 0.76, 0.6]], 0.075);
  // handle = left arm, spout = right arm
  B.joint("left-arm", "body", [-0.62, 1.06, 0]);
  B.mesh("left-arm", geo.tube([[-0.6, 1.08, 0], [-0.9, 1.1, 0], [-1.04, 0.84, 0], [-0.92, 0.54, 0], [-0.62, 0.46, 0]], 0.07), potD, { p: [0, 0, 0] });
  B.joint("right-arm", "body", SPOUT_PIVOT);
  B.mesh("right-arm", geo.taper([[0.58, 0.6, 0], [0.88, 0.7, 0], [1.0, 0.98, 0], SPOUT_TIP], 0.16, 0.065), pot, { p: [0, 0, 0] });
  B.mesh("right-arm", geo.sphere(0.07), goldD, { p: SPOUT_TIP, s: [1, 0.5, 1] });
  // steam puffs: two from the spout tip, one from under the lid
  const puff = (n, parent, p) => {
    B.joint(n, parent, p);
    B.mesh(n, geo.sphere(0.09, 24, 16), steam, { p });
    B.mesh(n, geo.sphere(0.07, 24, 16), steam, { p: [p[0] - 0.08, p[1] - 0.04, p[2]] });
    B.mesh(n, geo.sphere(0.06, 24, 16), steam, { p: [p[0] + 0.07, p[1] + 0.05, p[2]] });
  };
  puff("steam-1", "right-arm", [SPOUT_TIP[0] + 0.02, SPOUT_TIP[1] + 0.14, 0]);
  puff("steam-2", "right-arm", [SPOUT_TIP[0] + 0.02, SPOUT_TIP[1] + 0.14, 0]);
  puff("steam-3", "lid", [-0.3, 1.45, 0.1]);
  // tea stream (signature): drops in world space at the tipped spout, and a puddle
  DROPS.forEach((i) => {
    B.joint(`drop-${i}`, "root", pourTip);
    B.mesh(`drop-${i}`, geo.sphere(0.07, 24, 16), tea, { p: [pourTip[0], pourTip[1] - 0.03, 0] });
    B.mesh(`drop-${i}`, geo.cone(0.062, 0.11, 24), tea, { p: [pourTip[0], pourTip[1] + 0.04, 0] });
  });
  B.joint("puddle", "root", [pourTip[0] + 0.12, 0.01, 0]);
  B.mesh("puddle", geo.sphere(0.26, 32, 12), tea, { p: [pourTip[0] + 0.12, 0.01, 0], s: [1, 0.08, 0.6] });
  const f = fx3(B, {
    sparkles: [[-1.15, 1.75, 0.3, 0.12], [1.2, 1.95, 0.3, 0.1]],
    tear: [-0.2, 0.8, 0.72],
    sweat: [0.42, 1.3, 0.6],
    dots: [[0.55, 1.62, 0.3, 0.05], [0.72, 1.82, 0.3, 0.07], [0.92, 2.06, 0.3, 0.1]],
    z: [0.5, 1.7, 0.3],
    confetti: [0, 1.6, 0.4],
    dropParent: "face",
  });
  return { rest: { ...sc.rest, ...e.rest, ...m.rest, ...ch.rest, ...f.rest }, lookScale: e.look };
}
const probe = build(createBuilder("teapot-probe"));

const hidden = { s: 0.001, x: 0, y: 0 };
const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...probe.rest,
    body: { sx: 1, sy: 1, sz: 1, rz: 0 },
    head: { rx: 0, ry: 0, rz: 0, y: 0 },
    face: { x: 0, y: 0 },
    lid: { x: 0, y: 0, rz: 0 },
    knob: { rz: 0 },
    "left-arm": { rz: 0, rx: 0, y: 0 },
    "right-arm": { rz: 0, rx: 0 },
    "steam-1": { ...hidden },
    "steam-2": { ...hidden },
    "steam-3": { ...hidden },
    ...Object.fromEntries(DROPS.map((i) => [`drop-${i}`, { ...hidden }])),
    puddle: { s: 0.001 },
  },
};
/** One puff: pops in, rises and drifts, fades out (ends at t0 + life). */
const puffAt = (tl, el, t0, life = 1, rise = 0.45, drift = -0.08) => {
  tl.set(el, { x: 0, y: 0 }, t0);
  tl.to(el, { s: 1, duration: life * 0.25, ease: "back.out(2)" }, t0);
  tl.to(el, { y: rise, x: drift, duration: life, ease: "power1.out" }, t0);
  tl.to(el, { s: 0.001, duration: life * 0.35, ease: "power2.in" }, t0 + life * 0.65);
  tl.set(el, { x: 0, y: 0 }, t0 + life);
};
const clink = (tl, P, t0, h = 0.05) => tl.to(P.lid, { keyframes: [{ y: h, rz: 6, duration: 0.07, ease: "power2.out" }, { y: 0, rz: -4, duration: 0.07, ease: "power2.in" }, { y: h * 0.5, rz: 3, duration: 0.06, ease: "power2.out" }, { y: 0, rz: 0, duration: 0.06, ease: "power2.in" }] }, t0);

const states = {
  ...standardStates3D({
    armsRest: [0, 0],
    armsUp: [-35, 28],
    chin: { part: "left-arm", rz: -22, y: 0.04 },
    wave: { part: "right-arm", rz: 22, swing: -26 },
    flops: [{ part: "knob", amp: 6 }],
    legs: false,
    hop: 0.28,
    jump: 0.45,
    pose: {
      sad: { lid: { rz: 6, x: -0.02 }, "right-arm": { rz: -14 } },
      sleep: { lid: { rz: -5 }, "right-arm": { rz: -8 } },
      walk: () => ({ body: { rz: 0 } }),
    },
    extra: {
      idle: (tl, { P }) => {
        puffAt(tl, P["steam-1"], 0.8, 1.2);
        puffAt(tl, P["steam-2"], 1.4, 1.2, 0.5, -0.02);
        clink(tl, P, 3.0, 0.04);
      },
      happy: (tl, { P }) => {
        tl.to(P.lid, { y: 0.1, duration: 0.18, ease: "power2.out" }, 0.12).to(P.lid, { y: 0, duration: 0.16, ease: "power2.in" }, 0.3);
        puffAt(tl, P["steam-1"], 0.1, 0.8, 0.4);
      },
      celebrate: (tl, { P }) => {
        tl.to(P.lid, { y: 0.22, rz: 14, duration: 0.3, ease: "power2.out" }, 0.25).to(P.lid, { y: 0, rz: 0, duration: 0.25, ease: "power2.in" }, 0.55);
        clink(tl, P, 0.8);
        puffAt(tl, P["steam-1"], 0.3, 1);
        puffAt(tl, P["steam-3"], 0.4, 1, 0.4, -0.1);
      },
      thinking: (tl, { P }) => puffAt(tl, P["steam-1"], 0.5, 1.4, 0.55, 0.05),
      walk: (tl, { P }) => tl.to(P.body, { keyframes: [{ rz: 5, duration: 0.45, ease: "sine.inOut" }, { rz: -5, duration: 0.45, ease: "sine.inOut" }] }, 0),
      sleep: (tl, { P }) => puffAt(tl, P["steam-1"], 0.6, 2.2, 0.5, 0.04),
      sad: (tl, { P }) => tl.to(P["right-arm"], { rz: -18, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0),
    },
  }),

  signature: {
    duration: 2.8,
    blink: false,
    track: false,
    pose: { look: [0, 0], parts: {} },
    loop(tl, { P, look, mouthTo }) {
      const L = P["left-arm"], R = P["right-arm"];
      const open = [P["left-eye-open"], P["right-eye-open"]];
      const happy = [P["left-eye-happy"], P["right-eye-happy"]];
      const pupils = [P["left-pupil"], P["right-pupil"]];
      const cheeks = [P["left-cheek"], P["right-cheek"]];
      // boil: the lid rattles, steam puffs, cheeks flush, the pot trembles
      tl.to(P.lid, { keyframes: [0, 1, 2, 3].flatMap((k) => [{ y: 0.07, rz: k % 2 ? -8 : 8, duration: 0.065, ease: "power2.out" }, { y: 0, rz: 0, duration: 0.065, ease: "power2.in" }]) }, 0.04);
      puffAt(tl, P["steam-1"], 0.05, 0.7, 0.5);
      puffAt(tl, P["steam-3"], 0.2, 0.7, 0.4, -0.12);
      puffAt(tl, P["steam-2"], 0.35, 0.7, 0.5, 0.02);
      tl.to(P.spin, { rz: 2, duration: 0.05, yoyo: true, repeat: 9, ease: "sine.inOut" }, 0.05);
      tl.to(cheeks, { s: 1.5, duration: 0.3, ease: "power2.out" }, 0.05).to(cheeks, { s: 0.9, duration: 0.5, ease: "power2.inOut" }, 2.2);
      tl.to(open, { s: 1.12, duration: 0.15, ease: "back.out(2)" }, 0.05).to(open, { s: 1, duration: 0.2, ease: "power2.out" }, 0.62);
      tl.to(pupils, { s: 0.72, duration: 0.15, ease: "power2.out" }, 0.05).to(pupils, { s: 1, duration: 0.2, ease: "power2.out" }, 0.62);
      mouthTo(tl, "o", 0.05, 0.12);
      // anticipation: lean away, squash, hand on hip, spout up
      tl.to(P.rig, { rz: 8, y: 0.05, ...sq3(0.1), duration: 0.22, ease: "power2.inOut" }, 0.6);
      tl.to(L, { rz: -22, duration: 0.25, ease: "back.out(2)" }, 0.6);
      tl.to(R, { rz: 16, duration: 0.22, ease: "power2.inOut" }, 0.6);
      mouthTo(tl, "smile", 0.62, 0.15);
      // tip over onto the foot edge and pour
      tl.to(P.rig, { rz: POUR.rz, x: POUR.x, y: POUR.y, sx: 1, sy: 1, sz: 1, duration: 0.32, ease: "back.out(1.4)" }, 0.84);
      tl.to(R, { rz: POUR.spout, duration: 0.3, ease: "back.out(1.6)" }, 0.88);
      tl.to(look, { x: 0.7, y: 0.65, duration: 0.25, ease: "power2.inOut" }, 0.9);
      tl.to(P.lid, { x: 0.04, rz: -6, duration: 0.2, ease: "power2.out" }, 0.95);
      tl.to(P.lid, { keyframes: [{ y: 0.03, duration: 0.08 }, { y: 0, duration: 0.08 }, { y: 0.025, duration: 0.08 }, { y: 0, duration: 0.08 }] }, 1.3);
      tl.to(P.rig, { sy: 1.03, duration: 0.15, yoyo: true, repeat: 3, ease: "sine.inOut" }, 1.16);
      DROPS.forEach((i) => {
        const el = P[`drop-${i}`], t0 = 1.08 + (i - 1) * 0.09;
        tl.set(el, { x: 0, y: 0 }, t0);
        tl.to(el, { s: 1, duration: 0.06, ease: "power2.out" }, t0);
        tl.to(el, { x: 0.12, duration: 0.3, ease: "power1.out" }, t0);
        tl.to(el, { y: -(pourTip[1] - 0.04), duration: 0.3, ease: "power2.in" }, t0);
        tl.to(el, { s: 0.001, duration: 0.05, ease: "power2.in" }, t0 + 0.26);
        tl.set(el, { x: 0, y: 0 }, t0 + 0.32);
      });
      tl.to(P.puddle, { s: 1, duration: 0.5, ease: "power2.out" }, 1.3).to(P.puddle, { s: 0.001, duration: 0.4, ease: "power2.in" }, 2.05);
      mouthTo(tl, "grin", 1.1, 0.2);
      // back upright with an overshoot, a squash on landing and a lid clink
      tl.to(P.rig, { rz: 7, x: 0, y: 0, duration: 0.26, ease: "power2.inOut" }, 1.8).to(P.rig, { rz: 0, duration: 0.45, ease: "elastic.out(1.1, 0.45)" }, 2.06);
      tl.to(P.rig, { ...sq3(0.12), duration: 0.08, ease: "power2.out" }, 2.04).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.45, ease: "elastic.out(1.1, 0.45)" }, 2.12);
      tl.to(R, { rz: 20, duration: 0.25, ease: "power2.out" }, 1.82).to(R, { rz: 0, duration: 0.4, ease: "back.out(1.6)" }, 2.1);
      tl.to(L, { rz: 0, duration: 0.35, ease: "back.out(1.6)" }, 2.1);
      tl.to(look, { x: 0, y: 0, duration: 0.3, ease: "power2.inOut" }, 1.85);
      tl.to(P.lid, { x: 0, rz: 0, duration: 0.15, ease: "power2.out" }, 1.85);
      tl.to(P.lid, { y: 0.14, rz: 10, duration: 0.14, ease: "power2.out" }, 2.04).to(P.lid, { y: 0, rz: 0, duration: 0.14, ease: "power2.in" }, 2.18);
      clink(tl, P, 2.32, 0.03);
      puffAt(tl, P["steam-1"], 2.1, 0.6, 0.4);
      tl.to(open, { s: 0.001, duration: 0.1, ease: "power2.in" }, 2.06);
      tl.to(happy, { s: 1, duration: 0.16, ease: "back.out(2)" }, 2.1).to(happy, { s: 0.001, duration: 0.1, ease: "power2.in" }, 2.56);
      tl.to(open, { s: 1, duration: 0.14, ease: "back.out(2)" }, 2.6);
      mouthTo(tl, "smile", 2.5, 0.2);
      tl.to([P["sparkle-1"], P["sparkle-2"]], { s: 1, duration: 0.16, ease: "back.out(2)" }, 2.12).to([P["sparkle-1"], P["sparkle-2"]], { s: 0.001, duration: 0.14, ease: "power2.in" }, 2.56);
    },
  },

  ...reactions3D({ armsUp: [-40, 30], armsOut: [-20, 15], legs: false, extra: { scared: { lid: { y: 0.08 } } } }),
};

export const teapotDefinition = {
  name: "teapot",
  label: "Teapot character (3D)",
  build,
  rest,
  states,
  mouthShapes: MOUTH_SHAPES,
  transitionDuration: 0.45,
  lookAnchor: [0, 0.94, 0.72],
  lookTargets: [
    { part: "left-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "right-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "head", ry: 16, rx: 8 },
  ],
  easing: { ...BASE_EASING3, lid: ["elastic.out(1.2, 0.4)", 1.2], knob: ["elastic.out(1.2, 0.4)", 1.3] },
  landIntro: landIntro3,
  pokeIntro: pokeIntro3,
  onRender: shadowFollows3("rig"),
};

export function createTeapot(container, options = {}) {
  return createCharacter3D(container, teapotDefinition, options);
}

export default {
  name: "teapot",
  title: "Teapot",
  nickname: "Chamomile",
  category: "3d",
  tagline: "Cosy and welcoming, a little hot-headed at the boil",
  create: createTeapot,
  states: [...TEAPOT_STATES, "signature"],
};
