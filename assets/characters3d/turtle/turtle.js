/**
 * TURTLE ("Pebble") - rigged 3D character (Three.js + GSAP), vanilla JS.
 *
 * Design spec
 *   Shapes: a tall domed amber shell with darker raised scutes on the back and a rolled rim,
 *           a cream plastron belly in front, a big round green head on a short neck with a
 *           few freckle spots, stubby flipper arms, chunky round feet and a little pointed
 *           tail.
 *   Palette (3 hues): skin #8FD46B / #6DB34B, shell #E0A050 / #B8742F, plastron #FFE6A8 / #EFCB7E
 *           (+ blush, ink eyes)
 *   Light: the shared 3D stage; clay material with clearcoat gloss; radial contact shadow.
 *   Personality: patient, cheerful, steady wins the race. Slow and deliberate, but the
 *           neck pokes out curiously at everything and pulls back in when it is shy.
 *
 * Signature: shell spin. Pulls head, arms and legs into the shell, spins on the spot like
 * a wobbling top, then pops back out a little dizzy and grinning.
 */
import { createCharacter3D } from "../../../src/rig3d/character3d.js";
import { createBuilder, clay, geo, eyes, mouth, cheeks3, fx3, scaffold3, standardStates3D, reactions3D, pokeIntro3, landIntro3, BASE_EASING3, MOUTH_SHAPES, shadowFollows3, sq3 } from "../../../src/rig3d/kit3d.js";

export const TURTLE_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = { skin: "#8FD46B", skinD: "#6DB34B", shell: "#E0A050", shellD: "#B8742F", plate: "#FFE6A8", plateD: "#EFCB7E" };
const R2D = 180 / Math.PI;
const norm = (v) => {
  const l = Math.hypot(...v);
  return v.map((c) => c / l);
};
/** Place a flattened disc on an ellipsoid surface, facing out along direction d. */
const onShell = (c, rad, d, lift = 0.97) => {
  const n = norm(d);
  return { p: [c[0] + n[0] * rad[0] * lift, c[1] + n[1] * rad[1] * lift, c[2] + n[2] * rad[2] * lift], r: [-Math.asin(n[1]) * R2D, Math.atan2(n[0], n[2]) * R2D, 0], order: "YXZ" };
};

function build(B) {
  const skin = clay(C.skin, { rough: 0.45 });
  const skinD = clay(C.skinD, { rough: 0.5 });
  const shell = clay(C.shell, { rough: 0.35, coat: 0.85 });
  const shellD = clay(C.shellD, { rough: 0.4, coat: 0.7 });
  const plate = clay(C.plate, { rough: 0.45, coat: 0.4 });
  const plateD = clay(C.plateD, { rough: 0.5, coat: 0.3 });
  const sc = scaffold3(B, { shadow: [1.0, 0.6] });
  for (const [side, x] of [["left", -0.28], ["right", 0.28]]) {
    B.joint(`${side}-leg`, "spin", [x, 0.26, 0.05]);
    B.mesh(`${side}-leg`, geo.sphere(0.17), skin, { p: [x, 0.12, 0.1], s: [1, 0.72, 1.2] });
    for (const dx of [-0.07, 0, 0.07]) B.mesh(`${side}-leg`, geo.sphere(0.035, 16, 12), plate, { p: [x + dx, 0.08, 0.29], noHit: true });
  }
  // the body is the shell: domed carapace, rolled rim and the cream plastron in front
  B.joint("body", "spin", [0, 0.1, 0]);
  const cc = [0, 0.8, -0.18], cr = [0.68, 0.7, 0.68];
  B.mesh("body", geo.sphere(1), shell, { p: cc, s: cr, name: "body-shape" });
  B.mesh("body", geo.torus(0.62, 0.075), shellD, { p: [0, 0.8, 0.1], s: [1, 1.03, 1] });
  B.mesh("body", geo.sphere(0.56), plate, { p: [0, 0.76, 0.2], s: [0.88, 1.0, 0.55] });
  for (const [y, w] of [[0.98, 0.3], [0.76, 0.36], [0.54, 0.3]]) B.mesh("body", geo.capsule(0.016, w), plateD, { p: [0, y, 0.5 - Math.abs(y - 0.76) * 0.35], r: [0, 0, 90], noHit: true });
  B.mesh("body", geo.capsule(0.016, 0.5), plateD, { p: [0, 0.76, 0.51], noHit: true });
  // raised scutes on the back and crown of the shell
  const scutes = [[0, 0.05, -1, 0.2], [0, 0.62, -0.75, 0.17], [0, -0.55, -0.8, 0.16], [0.68, 0.32, -0.62, 0.15], [-0.68, 0.32, -0.62, 0.15], [0.68, -0.32, -0.62, 0.15], [-0.68, -0.32, -0.62, 0.15], [0, 0.98, -0.2, 0.15], [0.62, 0.72, -0.1, 0.12], [-0.62, 0.72, -0.1, 0.12], [0.92, 0, -0.2, 0.13], [-0.92, 0, -0.2, 0.13]];
  for (const [x, y, z, r] of scutes) B.mesh("body", geo.sphere(r), shellD, { ...onShell(cc, cr, [x, y, z]), s: [1.15, 1, 0.28], noHit: true });
  B.joint("tail", "body", [0, 0.3, -0.55]);
  B.mesh("tail", geo.cone(0.09, 0.22, 20), skinD, { p: [0, 0.24, -0.68], r: [-115, 0, 0] });

  B.joint("head", "spin", [0, 1.22, 0.15]);
  B.mesh("head", geo.capsule(0.17, 0.22), skin, { p: [0, 1.28, 0.2] });
  B.mesh("head", geo.sphere(0.47), skin, { p: [0, 1.64, 0.24], s: [1.06, 0.94, 1.04], name: "head-shape" });
  for (const [x, y, z, r] of [[-0.2, 1.98, 0.36, 0.07], [0.14, 2.02, 0.3, 0.055], [0.3, 1.88, 0.42, 0.045], [-0.04, 2.05, 0.12, 0.05]]) {
    const n = norm([x, y - 1.64, z - 0.24]);
    B.mesh("head", geo.sphere(r), skinD, { p: [x, y, z], s: [1, 1, 0.35], r: [-Math.asin(n[1]) * R2D, Math.atan2(n[0], n[2]) * R2D, 0], order: "YXZ", noHit: true });
  }
  B.joint("face", "head", [0, 1.62, 0.66]);
  const e = eyes(B, { parent: "face", cx: [-0.2, 0.2], y: 1.72, z: 0.62, rx: 0.14, ry: 0.165, lid: skin, yaw: 16 });
  const m = mouth(B, { parent: "face", p: [0, 1.46, 0.67], s: 0.55 });
  const ch = cheeks3(B, "face", [[-0.35, 1.52, 0.59], [0.35, 1.52, 0.59]], 0.085);
  for (const [side, x] of [["left", -0.52], ["right", 0.52]]) {
    B.joint(`${side}-arm`, "spin", [x, 0.98, 0.2]);
    B.mesh(`${side}-arm`, geo.capsule(0.1, 0.2), skin, { p: [x * 1.12, 0.8, 0.24], r: [0, 0, x < 0 ? -16 : 16] });
  }
  const f = fx3(B, {
    sparkles: [[-1.1, 2.1, 0.3, 0.13], [1.1, 2.25, 0.3, 0.1]],
    tear: [-0.27, 1.6, 0.74],
    sweat: [0.6, 2.05, 0.45],
    dots: [[0.66, 2.1, 0.3, 0.05], [0.84, 2.3, 0.3, 0.07], [1.04, 2.55, 0.3, 0.1]],
    z: [0.66, 2.1, 0.3],
    confetti: [0, 2.0, 0.4],
  });
  return { rest: { ...sc.rest, ...e.rest, ...m.rest, ...ch.rest, ...f.rest }, lookScale: e.look };
}
const probe = build(createBuilder("turtle-probe"));

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...probe.rest,
    body: { sx: 1, sy: 1, sz: 1, y: 0, rx: 0, rz: 0 },
    head: { rx: 0, ry: 0, rz: 0, y: 0, z: 0, s: 1 },
    face: { x: 0, y: 0 },
    tail: { ry: 0, s: 1 },
    "left-arm": { rz: 0, rx: 0, s: 1 },
    "right-arm": { rz: 0, rx: 0, s: 1 },
    "left-leg": { rx: 0, y: 0, s: 1 },
    "right-leg": { rx: 0, y: 0, s: 1 },
  },
};
/** The neck pokes out curiously and settles back. */
const poke = (tl, P, t0, d = 0.5) => tl.to(P.head, { keyframes: [{ z: 0.1, y: 0.03, duration: d * 0.4, ease: "back.out(2)" }, { z: 0, y: 0, duration: d * 0.6, ease: "sine.inOut" }] }, t0);
const tuck = ["left-arm", "right-arm", "left-leg", "right-leg", "tail"];

const states = {
  ...standardStates3D({
    armsRest: [0, 0],
    armsUp: [-120, 120],
    chin: { part: "right-arm", rx: -62, rz: -44, y: 0.1 },
    wave: { part: "right-arm", rz: 125, swing: -30 },
    flops: [{ part: "tail", amp: 16, ch: "ry" }],
    hop: 0.26,
    jump: 0.42,
    pose: {
      sad: { head: { rx: 14, y: -0.14, z: -0.08 } }, // shy: the neck sinks into the shell
      sleep: { head: { rx: 10, rz: 8, y: -0.18, z: -0.1 } },
    },
    extra: {
      idle: (tl, { P }) => poke(tl, P, 0.2, 0.7),
      thinking: (tl, { P }) => poke(tl, P, 0.5, 0.6),
      walk: (tl, { P }) => tl.to(P.head, { z: 0.05, duration: 0.225, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0),
      happy: (tl, { P }) => tl.to(P.body, { rz: 4, duration: 0.25, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.5),
    },
  }),

  signature: {
    duration: 2.4,
    blink: false,
    track: false,
    pose: { look: [0, 0], parts: {} },
    loop(tl, { P, mouthTo }) {
      const limbs = tuck.map((k) => P[k]);
      // anticipation: a startled gasp and squash
      tl.to(P.rig, { ...sq3(0.12), duration: 0.14, ease: "power2.out" }, 0).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.16, ease: "power2.out" }, 0.3);
      mouthTo(tl, "o", 0, 0.1);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { s: 0.001, duration: 0.1, ease: "power2.in" }, 0.12);
      tl.to([P["left-eye-closed"], P["right-eye-closed"]], { s: 1, duration: 0.1, ease: "power2.out" }, 0.14);
      // tuck in: head, arms, legs and tail pull into the shell, the shell drops to the ground
      tl.to(P.head, { s: 0.001, y: -0.35, z: -0.25, duration: 0.28, ease: "back.in(1.6)" }, 0.12);
      tl.to(limbs, { s: 0.001, duration: 0.24, ease: "back.in(1.6)" }, 0.14);
      tl.to(P.body, { y: -0.1, duration: 0.16, ease: "power2.in" }, 0.3);
      // spin up like a top with a wobbling tilt, then wind down
      tl.to(P.rig, { y: 0.16, duration: 0.14, ease: "power2.out" }, 0.46).to(P.rig, { y: 0, duration: 0.12, ease: "power2.in" }, 0.6);
      tl.to(P.spin, { ry: 1080, duration: 1.2, ease: "power2.inOut" }, 0.5).set(P.spin, { ry: 0 }, 1.7);
      tl.to(P.body, { keyframes: [{ rz: 9, rx: 4, duration: 0.2, ease: "sine.inOut" }, { rz: -8, rx: -5, duration: 0.25, ease: "sine.inOut" }, { rz: 7, rx: 5, duration: 0.25, ease: "sine.inOut" }, { rz: -6, rx: -3, duration: 0.25, ease: "sine.inOut" }, { rz: 0, rx: 0, duration: 0.2, ease: "sine.out" }] }, 0.55);
      // pop back out: spring up, limbs and head shoot out, land with a squash, a dizzy wobble
      tl.to(P.body, { y: 0, duration: 0.2, ease: "back.out(2)" }, 1.72);
      tl.to(P.head, { s: 1, y: 0, z: 0, duration: 0.3, ease: "back.out(2.4)" }, 1.74);
      tl.to(limbs, { s: 1, duration: 0.28, ease: "back.out(2.4)" }, 1.74);
      tl.to(P.rig, { ...sq3(-0.1), y: 0.22, duration: 0.16, ease: "power2.out" }, 1.72).to(P.rig, { sx: 1, sy: 1, sz: 1, y: 0, duration: 0.16, ease: "power2.in" }, 1.88);
      tl.to(P.rig, { ...sq3(0.14), duration: 0.07, ease: "power2.out" }, 2.04).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.28, ease: "elastic.out(1.1, 0.45)" }, 2.11);
      tl.to(P.head, { keyframes: [{ rz: 10, duration: 0.12, ease: "sine.inOut" }, { rz: -8, duration: 0.14, ease: "sine.inOut" }, { rz: 0, duration: 0.12, ease: "sine.out" }] }, 2.0);
      tl.to([P["left-eye-closed"], P["right-eye-closed"]], { s: 0.001, duration: 0.1, ease: "power2.in" }, 1.74);
      tl.to([P["left-eye-happy"], P["right-eye-happy"]], { s: 1, duration: 0.16, ease: "back.out(2)" }, 1.78).to([P["left-eye-happy"], P["right-eye-happy"]], { s: 0.001, duration: 0.1, ease: "power2.in" }, 2.18);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { s: 1, duration: 0.14, ease: "back.out(2)" }, 2.24);
      mouthTo(tl, "grin", 1.78, 0.14);
      mouthTo(tl, "smile", 2.18, 0.16);
      tl.to([P["sparkle-1"], P["sparkle-2"]], { s: 1, duration: 0.16, ease: "back.out(2)" }, 1.8).to([P["sparkle-1"], P["sparkle-2"]], { s: 0.001, duration: 0.14, ease: "power2.in" }, 2.2);
    },
  },

  ...reactions3D({ armsUp: [-140, 140], armsOut: [-60, 60], extra: { scared: { head: { y: -0.12, z: -0.08 } } } }),
};

export const turtleDefinition = {
  name: "turtle",
  label: "Turtle character (3D)",
  build,
  rest,
  states,
  mouthShapes: MOUTH_SHAPES,
  transitionDuration: 0.5,
  lookAnchor: [0, 1.72, 0.74],
  lookTargets: [
    { part: "left-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "right-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "head", ry: 18, rx: 8 },
  ],
  easing: { ...BASE_EASING3, tail: ["elastic.out(1.2, 0.4)", 1.3], body: ["back.out(1.4)", 1.2] },
  landIntro: landIntro3,
  pokeIntro: pokeIntro3,
  onRender: shadowFollows3("rig"),
};

export function createTurtle(container, options = {}) {
  return createCharacter3D(container, turtleDefinition, options);
}

export default {
  name: "turtle",
  title: "Turtle",
  nickname: "Pebble",
  category: "3d",
  tagline: "Patient, cheerful, steady wins the race",
  create: createTurtle,
  states: [...TURTLE_STATES, "signature"],
};
