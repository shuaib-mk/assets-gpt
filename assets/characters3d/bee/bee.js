/**
 * BEE ("Buzz") - rigged 3D character (Three.js + GSAP), vanilla JS.
 *
 * Design spec
 *   Shapes: a round fuzzy-yellow body with black stripe bands and a little stinger, a round
 *           head with two springy antennae, four see-through wings that never stop, tiny
 *           arms and dangling legs. It hovers.
 *   Palette (3 hues): yellow #FFD23F / #F2B705, stripe ink #2B2F3A, wing #E8F7FF at 60%
 *           opacity (+ blush, white eyes)
 *   Light: the shared 3D stage; clay material with clearcoat gloss; radial contact shadow.
 *   Personality: busy, cheerful, can't sit still. The wings buzz in every state (slower when
 *           sad or asleep), the antennae bob a beat behind the head.
 *
 * Signature: loop-de-loop. Zooms up and around a full vertical loop, wings in a blur, and
 * comes back to hover with a proud wiggle.
 */
import * as THREE from "three";
import { createCharacter3D } from "../../../src/rig3d/character3d.js";
import { createBuilder, clay, geo, eyes, mouth, cheeks3, fx3, scaffold3, standardStates3D, reactions3D, pokeIntro3, landIntro3, BASE_EASING3, MOUTH_SHAPES, sq3 } from "../../../src/rig3d/kit3d.js";

export const BEE_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = { yellow: "#FFD23F", yellowD: "#F2B705", ink: "#2B2F3A", wing: "#E8F7FF" };
const FLOAT = 0.42;
const WINGS = [["wing-l1", -1, 0.0], ["wing-r1", 1, 0.0], ["wing-l2", -1, -0.12], ["wing-r2", 1, -0.12]];

function build(B) {
  const yel = clay(C.yellow);
  const yelD = clay(C.yellowD);
  const ink = clay(C.ink, { rough: 0.35, coat: 0.7 });
  const wingM = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(C.wing), roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false });
  wingM.name = "wing";
  const sc = scaffold3(B, { shadow: [0.85, 0.5] });
  B.joint("body", "spin", [0, 0.5, 0]);
  B.mesh("body", geo.sphere(0.6), yel, { p: [0, 0.78, -0.05], s: [0.95, 0.9, 1.05], name: "body-shape" });
  // stripes: bands of a sphere just outside the body surface
  for (const [t0, tl] of [[1.05, 0.32], [1.7, 0.32]]) B.mesh("body", geo.sphere(0.612, 40, 12, 0, Math.PI * 2, t0, tl), ink, { p: [0, 0.78, -0.05], s: [0.95, 0.9, 1.05] });
  B.joint("stinger", "body", [0, 0.4, -0.5]);
  B.mesh("stinger", geo.cone(0.08, 0.2, 20), ink, { p: [0, 0.32, -0.55], r: [-150, 0, 0] });
  for (const [n, side, dz] of WINGS) {
    const x = side * 0.28;
    B.joint(n, "body", [x, 1.12, -0.25 + dz]);
    B.mesh(n, geo.sphere(0.3, 24, 16), wingM, { p: [x + side * 0.28, 1.36 + dz * 1.5, -0.32 + dz], s: dz ? [0.8, 0.5, 0.06] : [1, 0.6, 0.06], r: [0, side * 30, side * -30], noHit: true });
  }
  B.joint("head", "spin", [0, 1.15, 0.05]);
  B.mesh("head", geo.sphere(0.5), yel, { p: [0, 1.6, 0.12], name: "head-shape" });
  for (const [side, x] of [["left", -0.18], ["right", 0.18]]) {
    B.joint(`${side}-antenna`, "head", [x, 2.02, 0.12]);
    B.mesh(`${side}-antenna`, geo.tube([[x, 2.0, 0.12], [x * 1.3, 2.22, 0.16], [x * 1.9, 2.35, 0.2]], 0.025), ink, { p: [0, 0, 0] });
    B.mesh(`${side}-antenna`, geo.sphere(0.065), ink, { p: [x * 1.95, 2.37, 0.2] });
  }
  B.joint("face", "head", [0, 1.55, 0.58]);
  const e = eyes(B, { parent: "face", cx: [-0.2, 0.2], y: 1.66, z: 0.53, rx: 0.15, ry: 0.18, lid: yel, yaw: 20 });
  const m = mouth(B, { parent: "face", p: [0, 1.39, 0.58], s: 0.75 });
  const ch = cheeks3(B, "face", [[-0.36, 1.48, 0.44], [0.36, 1.48, 0.44]], 0.09);
  for (const [side, x] of [["left", -0.52], ["right", 0.52]]) {
    B.joint(`${side}-arm`, "spin", [x, 0.92, 0.18]);
    B.mesh(`${side}-arm`, geo.capsule(0.07, 0.18), ink, { p: [x * 1.12, 0.78, 0.22] });
    B.joint(`${side}-leg`, "spin", [x * 0.4, 0.3, 0.12]);
    B.mesh(`${side}-leg`, geo.capsule(0.055, 0.16), ink, { p: [x * 0.42, 0.18, 0.14] });
    B.mesh(`${side}-leg`, geo.sphere(0.07), yelD, { p: [x * 0.42, 0.07, 0.16] });
  }
  const f = fx3(B, {
    sparkles: [[-1.1, 2.3, 0.3, 0.13], [1.1, 2.45, 0.3, 0.1]],
    tear: [-0.25, 1.55, 0.7],
    sweat: [0.55, 2.1, 0.4],
    dots: [[0.66, 2.3, 0.3, 0.05], [0.84, 2.5, 0.3, 0.07], [1.04, 2.75, 0.3, 0.1]],
    z: [0.66, 2.25, 0.3],
    confetti: [0, 2.1, 0.4],
  });
  return { rest: { ...sc.rest, ...e.rest, ...m.rest, ...ch.rest, ...f.rest }, lookScale: e.look };
}
const probe = build(createBuilder("bee-probe"));

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...probe.rest,
    rig: { ...probe.rest.rig, y: FLOAT },
    body: { sx: 1, sy: 1, sz: 1 },
    stinger: { rx: 0 },
    head: { rx: 0, ry: 0, rz: 0, y: 0 },
    face: { x: 0, y: 0 },
    ...Object.fromEntries(WINGS.map(([n]) => [n, { rz: 0, rx: 0 }])),
    "left-antenna": { rz: 0, rx: 0 },
    "right-antenna": { rz: 0, rx: 0 },
    "left-arm": { rz: -10, rx: 0, x: 0, y: 0, z: 0 },
    "right-arm": { rz: 10, rx: 0, x: 0, y: 0, z: 0 },
    "left-leg": { rx: 0, rz: 0, y: 0 },
    "right-leg": { rx: 0, rz: 0, y: 0 },
  },
};
/** Wing buzz: each wing beats `hz` times a second for `dur` seconds (seamless when dur*hz is whole). */
function buzz(tl, P, dur, hz = 12, amp = 28) {
  const n = Math.round(dur * hz), b = dur / n;
  WINGS.forEach(([w, side], k) => {
    for (let i = 0; i < n; i++) tl.to(P[w], { rz: side * amp * (i % 2 ? -0.2 : 1), duration: b, ease: "sine.inOut" }, i * b + (k > 1 ? b * 0.25 : 0) * 0);
  });
  WINGS.forEach(([w]) => tl.set(P[w], { rz: 0 }, dur));
}
const hover = (tl, P, dur, times, amp = 0.06) => tl.to(P.rig, { keyframes: Array.from({ length: times }, () => [{ y: FLOAT + amp, duration: dur / times / 2, ease: "sine.inOut" }, { y: FLOAT, duration: dur / times / 2, ease: "sine.inOut" }]).flat() }, 0);
const flops = [{ part: "left-antenna", amp: 8 }, { part: "right-antenna", amp: -8 }];

const states = {
  ...standardStates3D({
    armsRest: [-10, 10],
    armsUp: [-130, 130],
    chin: { part: "right-arm", rx: -70, rz: -46, y: 0.1 },
    wave: { part: "right-arm", rz: 135, swing: -30 },
    flops,
    legs: false,
    base: FLOAT,
    hop: 0.24,
    jump: 0.3,
    pose: {
      sad: { "left-antenna": { rz: 30 }, "right-antenna": { rz: -30 } },
      sleep: { "left-antenna": { rz: 24, rx: 20 }, "right-antenna": { rz: -16, rx: 20 } },
    },
    extra: {
      idle: (tl, { P }) => {
        buzz(tl, P, 4, 12);
        hover(tl, P, 4, 2);
        tl.to([P["left-leg"], P["right-leg"]], { rx: 18, duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      },
      happy: (tl, { P }) => buzz(tl, P, 1, 16, 36),
      sad: (tl, { P }) => buzz(tl, P, 3, 5, 14),
      celebrate: (tl, { P }) => buzz(tl, P, 2.4, 16, 38),
      thinking: (tl, { P }) => buzz(tl, P, 3, 10, 24),
      wave: (tl, { P }) => buzz(tl, P, 1.2, 12, 28),
      walk: (tl, { P }) => {
        buzz(tl, P, 0.9, 14.44, 30);
        tl.to(P.spin, { rx: 12, duration: 0.45, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0); // flies nose-forward
      },
      sleep: (tl, { P }) => buzz(tl, P, 3.6, 2.78, 8),
    },
  }),

  signature: {
    duration: 2.2,
    blink: false,
    pose: { look: [0, -0.4], morph: { mouth: "grin" }, parts: { "left-arm": { rz: -60 }, "right-arm": { rz: 60 } } },
    loop(tl, ctx) {
      const { P } = ctx;
      buzz(tl, P, 2.2, 20, 40);
      // anticipation dip, then around a vertical loop (up, over, down, back)
      tl.to(P.rig, { y: FLOAT - 0.12, ...sq3(0.12), duration: 0.18, ease: "power2.out" }, 0);
      const R = 0.5, t0 = 0.2, dur = 1.1, ph = { a: 0 };
      tl.to(ph, {
        a: 1,
        duration: dur,
        ease: "power2.inOut",
        onUpdate: () => {
          const a = ph.a * Math.PI * 2;
          P.rig.y = FLOAT + R - Math.cos(a) * R;
          P.rig.z = Math.sin(a) * 0.35;
          P.spin.rx = -ph.a * 360;
        },
      }, t0);
      tl.to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.2, ease: "power2.out" }, t0);
      tl.set(P.spin, { rx: 0 }, t0 + dur);
      tl.set(P.rig, { y: FLOAT, z: 0 }, t0 + dur);
      // proud wiggle on arrival
      tl.to(P.spin, { keyframes: [{ rz: 10, duration: 0.12, ease: "sine.inOut" }, { rz: -10, duration: 0.12, ease: "sine.inOut" }, { rz: 6, duration: 0.12, ease: "sine.inOut" }, { rz: 0, duration: 0.2, ease: "sine.out" }] }, t0 + dur + 0.05);
      tl.to([P["left-antenna"], P["right-antenna"]], { rx: -25, duration: 0.25, yoyo: true, repeat: 1, ease: "sine.inOut" }, t0 + dur);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { s: 0.001, duration: 0.12, ease: "power2.in" }, t0 + dur);
      tl.to([P["left-eye-happy"], P["right-eye-happy"]], { s: 1, duration: 0.2, ease: "back.out(2)" }, t0 + dur + 0.05).to([P["left-eye-happy"], P["right-eye-happy"]], { s: 0.001, duration: 0.12, ease: "power2.in" }, 2.0);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { s: 1, duration: 0.15, ease: "back.out(2)" }, 2.02);
    },
  },

  ...reactions3D({ armsUp: [-150, 150], armsOut: [-60, 60], legs: false, extra: { scared: { "left-antenna": { rz: -20 }, "right-antenna": { rz: 20 } } } }),
};

export const beeDefinition = {
  name: "bee",
  label: "Bee character (3D)",
  build,
  rest,
  states,
  mouthShapes: MOUTH_SHAPES,
  transitionDuration: 0.4,
  lookAnchor: [0, 1.65, 0.6],
  lookTargets: [
    { part: "left-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "right-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "head", ry: 14, rx: 8 },
  ],
  easing: { ...BASE_EASING3, rig: ["back.out(1.4)", 1.2], "left-antenna": ["elastic.out(1.2, 0.4)", 1.4], "right-antenna": ["elastic.out(1.2, 0.4)", 1.5] },
  landIntro: ({ P }) => landIntro3({ P }).to(P.rig, { y: FLOAT, duration: 0.3, ease: "power2.out" }, 0),
  pokeIntro: pokeIntro3,
  onRender: ({ P }) => {
    const k = Math.min(Math.max(0, P.rig.y - FLOAT), 1.0) / 1.0;
    P.shadow.s = 0.85 - k * 0.4;
  },
};

export function createBee(container, options = {}) {
  return createCharacter3D(container, beeDefinition, options);
}

export default {
  name: "bee",
  title: "Bee",
  nickname: "Buzz",
  category: "3d",
  tagline: "Busy, cheerful, can't sit still",
  create: createBee,
  states: [...BEE_STATES, "signature"],
};
