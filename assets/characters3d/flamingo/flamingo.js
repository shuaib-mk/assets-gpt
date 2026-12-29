/**
 * FLAMINGO ("Rosie") - rigged 3D character (Three.js + GSAP), vanilla JS.
 *
 * Design spec
 *   Shapes: an egg body tipped with tail plumes, a long S-curved neck (one tapered tube),
 *           a small round head with big eyes, a cream beak that bends down to an ink tip,
 *           folded wings with dark flight feathers, long thin legs with backward knees and
 *           flat webbed feet.
 *   Palette (3 hues): pink #FF86AE / #F0628F, beak cream #FFE8CC, legs coral #F7739E
 *           (pink family) (+ blush, ink eyes and beak tip)
 *   Light: the shared 3D stage; clay material with clearcoat gloss; radial contact shadow.
 *   Personality: elegant, a little vain, a born dancer. Poses whenever it can; the neck
 *           sways a beat behind the body and it sleeps standing on one leg.
 *
 * Signature: one-leg pirouette. Tucks one leg up, winds up, spins on the other leg with
 * its wings out, strikes a wings-high pose, then steps down with a bouncy landing.
 */
import { createCharacter3D } from "../../../src/rig3d/character3d.js";
import { createBuilder, clay, geo, eyes, mouth, cheeks3, fx3, scaffold3, standardStates3D, reactions3D, pokeIntro3, landIntro3, BASE_EASING3, MOUTH_SHAPES, shadowFollows3, sq3 } from "../../../src/rig3d/kit3d.js";

export const FLAMINGO_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = { pink: "#FF86AE", pinkD: "#F0628F", beak: "#FFE8CC", leg: "#F7739E", tip: "#2F3540" };

function build(B) {
  const pink = clay(C.pink);
  const pinkD = clay(C.pinkD, { rough: 0.5 });
  const beak = clay(C.beak, { rough: 0.35, coat: 0.8 });
  const leg = clay(C.leg, { rough: 0.4, coat: 0.6 });
  const tip = clay(C.tip, { rough: 0.2, coat: 1 });
  const sc = scaffold3(B, { shadow: [0.75, 0.45] });
  // legs: hip > shin (the backward "knee" is the ankle), flat webbed foot
  for (const [side, x] of [["left", -0.12], ["right", 0.12]]) {
    B.joint(`${side}-leg`, "spin", [x, 0.92, 0.02]);
    B.mesh(`${side}-leg`, geo.cyl(0.045, 0.04, 0.48), leg, { p: [x, 0.68, 0.02] });
    B.joint(`${side}-shin`, `${side}-leg`, [x, 0.46, 0.02]);
    B.mesh(`${side}-shin`, geo.sphere(0.062), leg, { p: [x, 0.46, 0.02], name: `${side}-knee` });
    B.mesh(`${side}-shin`, geo.cyl(0.04, 0.036, 0.4), leg, { p: [x, 0.26, 0.02] });
    B.mesh(`${side}-shin`, geo.sphere(0.13), leg, { p: [x + (x < 0 ? -0.02 : 0.02), 0.04, 0.12], s: [1, 0.24, 1.45] });
  }
  B.joint("body", "spin", [0, 1.0, 0]);
  B.mesh("body", geo.sphere(0.5), pink, { p: [0, 1.22, -0.06], s: [1.04, 0.86, 1.26], name: "body-shape" });
  B.joint("tail", "body", [0, 1.28, -0.58]);
  B.mesh("tail", geo.cone(0.13, 0.34, 24), pinkD, { p: [0, 1.36, -0.76], r: [-115, 0, 0], s: [1.3, 1, 0.5] });
  B.mesh("tail", geo.cone(0.09, 0.26, 24), pinkD, { p: [0.12, 1.3, -0.72], r: [-105, 0, -20], s: [1.2, 1, 0.5] });
  B.mesh("tail", geo.cone(0.09, 0.26, 24), pinkD, { p: [-0.12, 1.3, -0.72], r: [-105, 0, 20], s: [1.2, 1, 0.5] });
  // the S-neck: one tapered tube built in character space
  B.joint("neck", "spin", [0, 1.4, 0.26]);
  const npts = [[0, 1.34, 0.26], [0.15, 1.55, 0.38], [0.18, 1.75, 0.3], [0.02, 1.93, 0.18], [-0.02, 2.06, 0.15]];
  B.mesh("neck", geo.taper(npts, 0.13, 0.085, 40), pink, { p: [0, 0, 0], name: "neck-shape" });
  B.joint("head", "neck", [0, 2.04, 0.14]);
  B.mesh("head", geo.sphere(0.32), pink, { p: [0, 2.17, 0.15], s: [1.02, 0.95, 1], name: "head-shape" });
  B.joint("face", "head", [0, 2.16, 0.42]);
  const e = eyes(B, { parent: "face", cx: [-0.135, 0.135], y: 2.22, z: 0.4, rx: 0.11, ry: 0.135, lid: pink, yaw: 24 });
  // the bent beak: cream root that hooks down to an ink tip
  B.joint("beak", "face", [0, 2.06, 0.42]);
  B.mesh("beak", geo.taper([[0, 2.08, 0.36], [0, 2.05, 0.52], [0, 1.97, 0.63], [0, 1.86, 0.66]], 0.09, 0.055, 32), beak, { p: [0, 0, 0], name: "beak-root" });
  B.mesh("beak", geo.taper([[0, 1.88, 0.66], [0, 1.79, 0.645], [0, 1.72, 0.59]], 0.056, 0.022, 20), tip, { p: [0, 0, 0], name: "beak-tip" });
  B.mesh("beak", geo.sphere(0.022, 12, 8), tip, { p: [0, 1.715, 0.588] });
  const m = mouth(B, { parent: "beak", p: [0, 1.99, 0.69], s: 0.36 });
  const ch = cheeks3(B, "face", [[-0.235, 2.08, 0.34], [0.235, 2.08, 0.34]], 0.075);
  // folded wings with dark flight feathers at the tips
  for (const [side, x] of [["left", -0.42], ["right", 0.42]]) {
    B.joint(`${side}-arm`, "spin", [x, 1.38, 0.0]);
    B.mesh(`${side}-arm`, geo.sphere(0.4), pinkD, { p: [x * 1.1, 1.16, -0.06], s: [0.28, 0.66, 1], r: [-12, 0, x < 0 ? -8 : 8] });
    B.mesh(`${side}-arm`, geo.sphere(0.22), tip, { p: [x * 1.12, 0.96, -0.22], s: [0.22, 0.6, 0.9], r: [-20, 0, x < 0 ? -8 : 8], noHit: true });
  }
  const f = fx3(B, {
    sparkles: [[-0.95, 2.4, 0.3, 0.13], [0.95, 2.55, 0.3, 0.1]],
    tear: [-0.15, 2.12, 0.52],
    sweat: [0.34, 2.45, 0.4],
    dots: [[0.42, 2.5, 0.3, 0.05], [0.58, 2.68, 0.3, 0.07], [0.76, 2.9, 0.3, 0.09]],
    z: [0.42, 2.45, 0.3],
    confetti: [0, 2.3, 0.4],
  });
  return { rest: { ...sc.rest, ...e.rest, ...m.rest, ...ch.rest, ...f.rest }, lookScale: e.look };
}
const probe = build(createBuilder("flamingo-probe"));

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...probe.rest,
    body: { sx: 1, sy: 1, sz: 1 },
    tail: { rx: 0, ry: 0 },
    neck: { rx: 0, ry: 0, rz: 0 },
    head: { rx: 0, ry: 0, rz: 0, y: 0 },
    face: { x: 0, y: 0 },
    beak: { rx: 0 },
    "left-arm": { rz: -4, rx: 0, ry: 0, x: 0, y: 0, z: 0 },
    "right-arm": { rz: 4, rx: 0, ry: 0, x: 0, y: 0, z: 0 },
    "left-leg": { rx: 0, rz: 0, y: 0 },
    "right-leg": { rx: 0, rz: 0, y: 0 },
    "left-shin": { rx: 0 },
    "right-shin": { rx: 0 },
  },
};
/** One leg folded up under the body (flamingo rest pose). */
const tuck = (side = "right") => ({ [`${side}-leg`]: { rx: -34, rz: side === "right" ? 8 : -8 }, [`${side}-shin`]: { rx: 150 } });

const states = {
  ...standardStates3D({
    armsRest: [-4, 4],
    armsUp: [-115, 115],
    chin: { part: "right-arm", rx: -95, rz: -48, y: 0.08 },
    wave: { part: "right-arm", rz: 130, swing: -30 },
    flops: [{ part: "neck", amp: 3 }, { part: "tail", amp: 10, ch: "ry" }],
    hop: 0.26,
    jump: 0.2,
    pose: {
      sad: { neck: { rx: 14 }, head: { rx: 10 } },
      sleep: { ...tuck("right"), neck: { rx: 16, rz: -4 }, head: { rx: 22, y: -0.02 } },
      happy: { neck: { rx: -6 } },
      thinking: { neck: { rz: -4 } },
    },
    extra: {
      // stands on one leg for a moment, then puts it back down
      idle: (tl, { P }) => {
        tl.to(P["right-leg"], { rx: -34, rz: 8, duration: 0.4, ease: "power2.inOut" }, 0.4).to(P["right-leg"], { rx: 0, rz: 0, duration: 0.4, ease: "power2.inOut" }, 2.3);
        tl.to(P["right-shin"], { rx: 150, duration: 0.4, ease: "power2.inOut" }, 0.4).to(P["right-shin"], { rx: 0, duration: 0.4, ease: "back.out(1.6)" }, 2.3);
      },
      walk: (tl, { P }) => {
        tl.to(P["left-shin"], { rx: 40, duration: 0.225, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.45);
        tl.to(P["right-shin"], { rx: 40, duration: 0.225, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
        tl.to(P.neck, { rx: 6, duration: 0.225, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      },
    },
  }),

  signature: {
    duration: 2.8,
    blink: false,
    track: false,
    pose: { look: [0, 0], parts: {} },
    loop(tl, { P, mouthTo }) {
      const L = P["left-arm"], R = P["right-arm"];
      const open = [P["left-eye-open"], P["right-eye-open"]], happy = [P["left-eye-happy"], P["right-eye-happy"]];
      // anticipation: dip, twist back, fold the right leg up
      tl.to(P.rig, { ...sq3(0.12), duration: 0.22, ease: "power2.in" }, 0);
      tl.to(P.spin, { ry: -30, duration: 0.32, ease: "power2.inOut" }, 0);
      tl.to(P.neck, { rx: 10, rz: 6, duration: 0.25, ease: "power2.inOut" }, 0);
      tl.to(P["right-leg"], { rx: -34, rz: 8, duration: 0.24, ease: "power2.inOut" }, 0.14);
      tl.to(P["right-shin"], { rx: 150, duration: 0.24, ease: "power2.inOut" }, 0.14);
      mouthTo(tl, "o", 0.05, 0.12);
      // up on the toes and spin, wings out, neck trailing
      tl.to(P.rig, { ...sq3(-0.08), y: 0.07, duration: 0.16, ease: "back.out(2)" }, 0.26).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.3, ease: "sine.inOut" }, 0.42);
      tl.to(P.spin, { ry: 360, duration: 0.86, ease: "power2.inOut" }, 0.34).set(P.spin, { ry: 0 }, 1.2);
      tl.to(L, { rz: -95, duration: 0.2, ease: "back.out(2)" }, 0.32);
      tl.to(R, { rz: 95, duration: 0.2, ease: "back.out(2)" }, 0.32);
      tl.to(P.neck, { rx: -4, rz: -8, duration: 0.3, ease: "power2.out" }, 0.34).to(P.neck, { rz: 6, duration: 0.4, ease: "sine.inOut" }, 0.64).to(P.neck, { rx: 0, rz: 0, duration: 0.25, ease: "back.out(2)" }, 1.04);
      tl.to(P.tail, { ry: 16, duration: 0.2, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.38);
      tl.to(P.head, { rx: -10, duration: 0.25, ease: "power2.out" }, 0.34);
      tl.to(open, { s: 0.001, duration: 0.1, ease: "power2.in" }, 0.34);
      tl.to(happy, { s: 1, duration: 0.16, ease: "back.out(2)" }, 0.38);
      mouthTo(tl, "grin", 0.4, 0.15);
      // ta-da: wings high, chin up, sparkles
      tl.to(L, { rz: -140, duration: 0.22, ease: "back.out(2.4)" }, 1.18);
      tl.to(R, { rz: 140, duration: 0.22, ease: "back.out(2.4)" }, 1.18);
      tl.to(P.head, { rx: -16, rz: 8, duration: 0.25, ease: "back.out(2)" }, 1.18);
      tl.to(P.body, { sy: 1.06, sx: 0.97, sz: 0.97, duration: 0.2, ease: "back.out(2)" }, 1.18).to(P.body, { sx: 1, sy: 1, sz: 1, duration: 0.3, ease: "power2.inOut" }, 1.8);
      tl.to([P["sparkle-1"], P["sparkle-2"]], { s: 1, duration: 0.18, ease: "back.out(2)" }, 1.22).to([P["sparkle-1"], P["sparkle-2"]], { s: 0.001, duration: 0.15, ease: "power2.in" }, 1.95);
      tl.to([P["sparkle-1"], P["sparkle-2"]], { rz: 90, duration: 0.88, ease: "sine.inOut" }, 1.22).set([P["sparkle-1"], P["sparkle-2"]], { rz: 0 }, 2.12);
      // step down: leg unfolds, a bouncy squash landing, wings fold
      tl.to(P["right-leg"], { rx: 0, rz: 0, duration: 0.26, ease: "power2.inOut" }, 1.8);
      tl.to(P["right-shin"], { rx: 0, duration: 0.26, ease: "power2.inOut" }, 1.8);
      tl.to(P.rig, { y: 0, duration: 0.2, ease: "power2.in" }, 1.86);
      tl.to(P.rig, { ...sq3(0.14), duration: 0.07, ease: "power2.out" }, 2.06).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.5, ease: "elastic.out(1.1, 0.4)" }, 2.13);
      tl.to(P.neck, { rx: 8, duration: 0.08, ease: "power2.out" }, 2.06).to(P.neck, { rx: 0, duration: 0.5, ease: "elastic.out(1.2, 0.4)" }, 2.14);
      tl.to(L, { rz: -4, duration: 0.4, ease: "power2.inOut" }, 1.95);
      tl.to(R, { rz: 4, duration: 0.4, ease: "power2.inOut" }, 1.95);
      tl.to(P.head, { rx: 0, rz: 0, duration: 0.4, ease: "power2.inOut" }, 2.0);
      tl.to(happy, { s: 0.001, duration: 0.12, ease: "power2.in" }, 2.3);
      tl.to(open, { s: 1, duration: 0.18, ease: "back.out(2)" }, 2.34);
      mouthTo(tl, "smile", 2.3, 0.2);
    },
  },

  ...reactions3D({ armsUp: [-140, 140], armsOut: [-70, 70], extra: { scared: { neck: { rx: -10 }, head: { rx: -8 } } } }),
};

export const flamingoDefinition = {
  name: "flamingo",
  label: "Flamingo character (3D)",
  build,
  rest,
  states,
  mouthShapes: MOUTH_SHAPES,
  transitionDuration: 0.45,
  lookAnchor: [0, 2.22, 0.5],
  lookTargets: [
    { part: "left-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "right-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "head", ry: 20, rx: 9 },
  ],
  easing: { ...BASE_EASING3, neck: ["elastic.out(1.1, 0.45)", 1.3], tail: ["elastic.out(1.2, 0.4)", 1.3], "left-shin": ["back.out(1.6)", 1], "right-shin": ["back.out(1.6)", 1] },
  landIntro: landIntro3,
  pokeIntro: pokeIntro3,
  onRender: shadowFollows3("rig"),
};

export function createFlamingo(container, options = {}) {
  return createCharacter3D(container, flamingoDefinition, options);
}

export default {
  name: "flamingo",
  title: "Flamingo",
  nickname: "Rosie",
  category: "3d",
  tagline: "Elegant, a little vain, a born dancer",
  create: createFlamingo,
  states: [...FLAMINGO_STATES, "signature"],
};
