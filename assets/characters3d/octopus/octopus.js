/**
 * OCTOPUS ("Inky") - rigged 3D character (Three.js + GSAP), vanilla JS.
 *
 * Design spec
 *   Shapes: a big soft dome head with pale spots, the face low on the dome, six tentacles
 *           in two segments each (base + curling tip) with pale suckers; the two front
 *           tentacles are the arms. No legs: it floats and paddles.
 *   Palette (3 hues): teal #5ED6CB / #2FAFA6, sucker cream #FFE9D6, ink #3B3458
 *           (+ blush, white eyes)
 *   Light: the shared 3D stage; clay material with clearcoat gloss; radial contact shadow.
 *   Personality: shy, clever, easily flustered. Tentacle tips curl and uncurl on a
 *           delay, so it never looks still; it hides behind ink when embarrassed.
 *
 * Signature: ink cloud. The dome swells, it squirts a cloud of ink, vanishes in the
 * puffs and pops back out blushing.
 */
import { createCharacter3D } from "../../../src/rig3d/character3d.js";
import { createBuilder, clay, geo, eyes, mouth, cheeks3, fx3, scaffold3, standardStates3D, reactions3D, pokeIntro3, landIntro3, BASE_EASING3, MOUTH_SHAPES, shadowFollows3, sq3 } from "../../../src/rig3d/kit3d.js";

export const OCTOPUS_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = { teal: "#5ED6CB", tealD: "#2FAFA6", cream: "#FFE9D6", ink: "#3B3458" };
const FLOAT = 0.12;
// tentacles: [name, x, z, outward angle (deg)]; the front two are the arms
const TENT = [["left-arm", -0.42, 0.32, -32], ["right-arm", 0.42, 0.32, 32], ["t-1", -0.62, -0.05, -48], ["t-2", 0.62, -0.05, 48], ["t-3", -0.3, -0.4, -16], ["t-4", 0.3, -0.4, 16]];
const INK = Array.from({ length: 7 }, (_, i) => i);

function build(B) {
  const teal = clay(C.teal);
  const tealD = clay(C.tealD);
  const cream = clay(C.cream, { rough: 0.5, coat: 0.3 });
  const sc = scaffold3(B, { shadow: [1.05, 0.62] });
  B.joint("body", "spin", [0, 0.6, 0]);
  B.joint("head", "spin", [0, 0.8, 0]);
  B.mesh("head", geo.sphere(0.72), teal, { p: [0, 1.45, 0], s: [1, 1.08, 0.95], name: "head-shape" });
  for (const [x, y, z, r] of [[-0.35, 1.95, 0.35, 0.08], [0.18, 2.08, 0.38, 0.06], [0.45, 1.72, 0.48, 0.07], [-0.55, 1.6, 0.4, 0.05], [0.05, 1.98, -0.3, 0.07]]) B.mesh("head", geo.sphere(r), tealD, { p: [x, y, z], s: [1, 1, 0.4] });
  B.joint("face", "head", [0, 1.3, 0.62]);
  const e = eyes(B, { parent: "face", cx: [-0.25, 0.25], y: 1.4, z: 0.62, rx: 0.17, ry: 0.205, lid: teal, yaw: 18 });
  const m = mouth(B, { parent: "face", p: [0, 1.1, 0.67], s: 0.8 });
  const ch = cheeks3(B, "face", [[-0.45, 1.18, 0.5], [0.45, 1.18, 0.5]], 0.11);
  for (const [n, x, z, a] of TENT) {
    // one smooth tapered tentacle in two jointed halves (base and curling tip)
    const out = Math.sin((a * Math.PI) / 180);
    const zo = Math.cos((a * Math.PI) / 180) * Math.sign(z || 1) * 0.15;
    const p0 = [x * 0.85, 0.9, z * 0.85], p1 = [x + out * 0.08, 0.6, z + zo * 0.3], p2 = [x + out * 0.2, 0.36, z + zo * 0.6];
    const p3 = [x + out * 0.36, 0.18, z + zo], p4 = [x + out * 0.52, 0.16, z + zo * 1.5], p5 = [x + out * 0.6, 0.26, z + zo * 1.8];
    B.joint(n, "spin", p0);
    B.mesh(n, geo.taper([p0, p1, p2], 0.16, 0.115), teal, { p: [0, 0, 0] });
    B.mesh(n, geo.sphere(0.115, 20, 14), teal, { p: p2 });
    B.mesh(n, geo.sphere(0.045, 12, 8), cream, { p: [p1[0], p1[1], p1[2] + 0.14] });
    B.joint(`${n}-tip`, n, p2);
    B.mesh(`${n}-tip`, geo.taper([p2, p3, p4, p5], 0.115, 0.045), teal, { p: [0, 0, 0] });
    B.mesh(`${n}-tip`, geo.sphere(0.045, 12, 8), cream, { p: [p3[0], p3[1] + 0.02, p3[2] + 0.1] });
    B.mesh(`${n}-tip`, geo.sphere(0.035, 12, 8), cream, { p: [p4[0], p4[1] + 0.04, p4[2] + 0.06] });
  }
  B.joint("ink", "root", [0, 0.9, -0.3]);
  const inkM = clay(C.ink, { rough: 0.7, coat: 0 });
  INK.forEach((i) => {
    B.joint(`ink-${i}`, "ink", [0, 0.9, -0.3]);
    B.mesh(`ink-${i}`, geo.sphere(0.2 + (i % 3) * 0.06), inkM);
  });
  const f = fx3(B, {
    sparkles: [[-1.15, 2.25, 0.3, 0.13], [1.15, 2.4, 0.3, 0.1]],
    tear: [-0.3, 1.3, 0.8],
    sweat: [0.7, 2.1, 0.45],
    dots: [[0.8, 2.35, 0.3, 0.05], [0.98, 2.55, 0.3, 0.07], [1.18, 2.8, 0.3, 0.1]],
    z: [0.75, 2.3, 0.3],
    confetti: [0, 2.2, 0.4],
  });
  return { rest: { ...sc.rest, ...e.rest, ...m.rest, ...ch.rest, ...f.rest, ...Object.fromEntries(INK.map((i) => [`ink-${i}`, { s: 0.001, x: 0, y: 0, z: 0 }])) }, lookScale: e.look };
}
const probe = build(createBuilder("octopus-probe"));

const tentRest = Object.fromEntries(TENT.flatMap(([n]) => [[n, { rz: n.startsWith("left") ? -6 : n.startsWith("right") ? 6 : 0, rx: 0, x: 0, y: 0, z: 0, s: 1 }], [`${n}-tip`, { rz: 0, rx: 0 }]]));
const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...probe.rest,
    rig: { ...probe.rest.rig, y: FLOAT },
    body: {},
    head: { rx: 0, ry: 0, rz: 0, y: 0, sx: 1, sy: 1, sz: 1 },
    face: { x: 0, y: 0 },
    ...tentRest,
  },
};
/** Tentacle tips curl and uncurl in a travelling wave around the body. Seamless over dur. */
function ripple(tl, P, dur, amp = 14, cycles = 1) {
  TENT.forEach(([n, , , a], i) => {
    const b = 0, q = dur / cycles;
    for (let c = 0; c < cycles; c++) {
      const t = c * q + (i % 3) * 0.02;
      tl.to(P[`${n}-tip`], { keyframes: [{ rz: b + amp * Math.sign(a || 1), rx: -amp * 0.6, duration: q / 2, ease: "sine.inOut" }, { rz: b, rx: 0, duration: q / 2 - (i % 3) * 0.02, ease: "sine.inOut" }] }, t);
    }
  });
}

const states = {
  ...standardStates3D({
    armsRest: [-6, 6],
    armsUp: [-130, 130],
    chin: { part: "right-arm", rx: -70, rz: -40, y: 0.25 },
    wave: { part: "right-arm", rz: 135, swing: -30 },
    legs: false,
    base: FLOAT,
    hop: 0.3,
    jump: 0.5,
    pose: {
      sad: { head: { rx: 12, sy: 0.95 } },
      sleep: { head: { rx: 8 } },
    },
    extra: {
      idle: (tl, { P }) => {
        ripple(tl, P, 4, 14, 2);
        tl.to(P.rig, { y: FLOAT + 0.06, duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      },
      happy: (tl, { P }) => ripple(tl, P, 1, 24, 2),
      celebrate: (tl, { P }) => ripple(tl, P, 2.4, 26, 4),
      sad: (tl, { P }) => ripple(tl, P, 3, 6, 1),
      thinking: (tl, { P }) => ripple(tl, P, 3, 10, 2),
      wave: (tl, { P }) => ripple(tl, P, 1.2, 12, 1),
      walk: (tl, { P }) => ripple(tl, P, 0.9, 22, 2),
      sleep: (tl, { P }) => ripple(tl, P, 3.6, 5, 1),
    },
  }),

  signature: {
    duration: 2.2,
    blink: false,
    pose: { look: [0, 0], parts: {} },
    loop(tl, { P, mouthTo }) {
      // inhale: dome swells, tentacles gather
      tl.to(P.head, { sx: 1.12, sy: 1.1, sz: 1.12, duration: 0.35, ease: "power2.inOut" }, 0);
      tl.to(P.rig, { ...sq3(0.12), duration: 0.35, ease: "power2.inOut" }, 0);
      TENT.forEach(([n]) => tl.to(P[`${n}-tip`], { rx: -30, duration: 0.35, ease: "power2.inOut" }, 0));
      mouthTo(tl, "o", 0.1, 0.2);
      // squirt: dome snaps back, rig jets up a little, ink clouds bloom and swallow it
      tl.to(P.head, { sx: 0.94, sy: 0.92, sz: 0.94, duration: 0.1, ease: "power3.out" }, 0.38).to(P.head, { sx: 1, sy: 1, sz: 1, duration: 0.5, ease: "elastic.out(1, 0.45)" }, 0.48);
      tl.to(P.rig, { y: FLOAT + 0.25, sx: 1, sy: 1, sz: 1, duration: 0.25, ease: "power3.out" }, 0.38);
      INK.forEach((i) => {
        const a = (i / INK.length) * Math.PI * 2;
        const t = 0.4 + (i % 3) * 0.05;
        tl.set(P[`ink-${i}`], { s: 0.3, x: 0, y: 0, z: 0 }, t);
        tl.to(P[`ink-${i}`], { s: 1.6 + (i % 2) * 0.4, x: Math.cos(a) * 0.55, y: 0.2 + Math.sin(a) * 0.45, z: 0.45 + (i % 2) * 0.1, duration: 0.45, ease: "power2.out" }, t);
        tl.to(P[`ink-${i}`], { s: 0.001, y: `+=0.3`, duration: 0.5, ease: "power2.in" }, 1.25 + (i % 3) * 0.06);
      });
      // hidden in the cloud, then pops out blushing
      tl.to([P.head, ...TENT.map(([n]) => P[n])], { s: 0.001, duration: 0.15, ease: "power2.in" }, 0.62);
      tl.to([P.head, ...TENT.map(([n]) => P[n])], { s: 1, duration: 0.35, ease: "back.out(2.2)" }, 1.35);
      tl.to(P.rig, { y: FLOAT, duration: 0.5, ease: "back.out(1.6)" }, 1.35);
      tl.to([P["left-cheek"], P["right-cheek"]], { s: 1.5, duration: 0.25, ease: "back.out(2)" }, 1.45).to([P["left-cheek"], P["right-cheek"]], { s: 0.9, duration: 0.3, ease: "power2.inOut" }, 1.9);
      mouthTo(tl, "hmm", 1.4, 0.2);
      mouthTo(tl, "smile", 1.95, 0.2);
      tl.to(P["left-arm"], { rz: 40, rx: -60, y: 0.25, duration: 0.3, ease: "back.out(2)" }, 1.45).to(P["left-arm"], { rz: -6, rx: 0, y: 0, duration: 0.35, ease: "power2.inOut" }, 1.85);
      tl.to(P["right-arm"], { rz: -40, rx: -60, y: 0.25, duration: 0.3, ease: "back.out(2)" }, 1.45).to(P["right-arm"], { rz: 6, rx: 0, y: 0, duration: 0.35, ease: "power2.inOut" }, 1.85);
      TENT.forEach(([n]) => tl.to(P[`${n}-tip`], { rx: 0, rz: 0, duration: 0.4, ease: "elastic.out(1, 0.45)" }, 1.4));
    },
  },

  ...reactions3D({ armsUp: [-150, 150], armsOut: [-60, 60], legs: false }),
};

export const octopusDefinition = {
  name: "octopus",
  label: "Octopus character (3D)",
  build,
  rest,
  states,
  mouthShapes: MOUTH_SHAPES,
  transitionDuration: 0.5,
  lookAnchor: [0, 1.4, 0.7],
  lookTargets: [
    { part: "left-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "right-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "head", ry: 12, rx: 7 },
  ],
  easing: { ...BASE_EASING3, rig: ["back.out(1.4)", 1.3] },
  landIntro: ({ P }) => landIntro3({ P }).to(P.rig, { y: FLOAT, duration: 0.3, ease: "power2.out" }, 0),
  pokeIntro: pokeIntro3,
  onRender: ({ P }) => {
    const k = Math.min(Math.max(0, P.rig.y - FLOAT), 0.9) / 0.9;
    P.shadow.s = 0.9 - k * 0.4;
  },
};

export function createOctopus(container, options = {}) {
  return createCharacter3D(container, octopusDefinition, options);
}

export default {
  name: "octopus",
  title: "Octopus",
  nickname: "Inky",
  category: "3d",
  tagline: "Shy, clever, easily flustered",
  create: createOctopus,
  states: [...OCTOPUS_STATES, "signature"],
};
