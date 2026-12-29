/**
 * FOX ("Ember") - rigged 3D character (Three.js + GSAP), vanilla JS.
 *
 * Design spec
 *   Shapes: a round orange body with a cream chest, a wide head with a white cheek mask and
 *           a pointed cream muzzle tipped with a shiny nose, two tall pointed ears with
 *           cream insides and dark tips, dark-socked legs and paws, and a huge bushy tail
 *           that curls up beside the body with a cream tip.
 *   Palette (3 hues): fur #F2893A / #D9671F, cream #FFF1DE, socks #5A3A2E
 *           (+ blush, ink eyes and nose)
 *   Light: the shared 3D stage; clay material with clearcoat gloss; radial contact shadow.
 *   Personality: clever, playful, a little sly. Always listening: the ears swivel at every
 *           sound and the big tail swishes a beat behind every move.
 *
 * Signature: snow pounce. Turns side-on, crouches and wiggles, leaps in a high arc and
 * nose-dives into the snow with its tail swishing in the air, then pops out grinning.
 */
import { createCharacter3D } from "../../../src/rig3d/character3d.js";
import { createBuilder, clay, geo, eyes, mouth, cheeks3, fx3, scaffold3, standardStates3D, reactions3D, pokeIntro3, landIntro3, BASE_EASING3, MOUTH_SHAPES, shadowFollows3, sq3 } from "../../../src/rig3d/kit3d.js";

export const FOX_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = { fur: "#F2893A", furD: "#D9671F", cream: "#FFF1DE", sock: "#5A3A2E", nose: "#2F3540", snow: "#FFFFFF" };
const PUFFS = Array.from({ length: 7 }, (_, i) => i);
// where the nose lands in the signature (character space, the fox is side-on there)
const SNOW = [0.8, 0.1, 0.22];

function build(B) {
  const fur = clay(C.fur, { rough: 0.45 });
  const furD = clay(C.furD, { rough: 0.5 });
  const cream = clay(C.cream, { rough: 0.5, coat: 0.35 });
  const sock = clay(C.sock, { rough: 0.5, coat: 0.4 });
  const nose = clay(C.nose, { rough: 0.2, coat: 1 });
  const snow = clay(C.snow, { rough: 0.6, coat: 0.2, name: "fx-snow" });
  const sc = scaffold3(B, { shadow: [0.95, 0.55] });
  // everything rides "leap" so the pounce can pitch the whole fox about its middle
  B.joint("leap", "spin", [0, 0.7, 0]);
  for (const [side, x] of [["left", -0.22], ["right", 0.22]]) {
    B.joint(`${side}-leg`, "leap", [x, 0.26, 0.05]);
    B.mesh(`${side}-leg`, geo.capsule(0.1, 0.12), sock, { p: [x, 0.16, 0.08] });
    B.mesh(`${side}-leg`, geo.sphere(0.12), sock, { p: [x, 0.07, 0.16], s: [1, 0.6, 1.4] });
  }
  B.joint("body", "leap", [0, 0.1, 0]);
  B.mesh("body", geo.sphere(0.5), fur, { p: [0, 0.62, -0.02], s: [1, 1.05, 0.92], name: "body-shape" });
  B.mesh("body", geo.sphere(0.4), cream, { p: [0, 0.6, 0.22], s: [0.78, 0.92, 0.6] });
  // the bushy tail sweeps out behind and curls up on the right side
  B.joint("tail", "body", [0.12, 0.38, -0.4]);
  B.mesh("tail", geo.taper([[0.1, 0.36, -0.38], [0.38, 0.34, -0.6], [0.66, 0.52, -0.52], [0.78, 0.84, -0.36]], 0.1, 0.24), fur, { p: [0, 0, 0] });
  B.joint("tail-tip", "tail", [0.78, 0.84, -0.36]);
  B.mesh("tail-tip", geo.sphere(0.24), cream, { p: [0.8, 1.0, -0.33], s: [0.95, 1.2, 0.95], r: [0, 0, -12] });
  B.mesh("tail-tip", geo.cone(0.12, 0.22, 24), cream, { p: [0.82, 1.24, -0.32], r: [0, 0, -12] });

  B.joint("head", "leap", [0, 1.05, 0.02]);
  B.mesh("head", geo.sphere(0.52), fur, { p: [0, 1.42, 0.05], s: [1.12, 0.92, 0.95], name: "head-shape" });
  for (const [side, x] of [["left", -0.3], ["right", 0.3]]) {
    const tilt = x < 0 ? 16 : -16;
    B.joint(`${side}-ear`, "head", [x, 1.78, 0.0]);
    B.mesh(`${side}-ear`, geo.cone(0.19, 0.46, 28), fur, { p: [x * 1.16, 1.98, -0.02], r: [0, 0, tilt], s: [1, 1, 0.55] });
    B.mesh(`${side}-ear`, geo.cone(0.12, 0.3, 24), cream, { p: [x * 1.15, 1.94, 0.05], r: [0, 0, tilt], s: [1, 1, 0.4], noHit: true });
    B.mesh(`${side}-ear`, geo.cone(0.085, 0.14, 24), sock, { p: [x * 1.16 + (x < 0 ? -0.055 : 0.055), 2.17, -0.02], r: [0, 0, tilt], s: [1, 1, 0.62], noHit: true });
  }
  B.joint("face", "head", [0, 1.42, 0.5]);
  // white cheek mask on the lower face
  for (const x of [-0.21, 0.21]) B.mesh("face", geo.sphere(0.26), cream, { p: [x, 1.3, 0.33], s: [1, 0.72, 0.75] });
  B.mesh("face", geo.sphere(0.2), cream, { p: [0, 1.22, 0.36], s: [1, 0.7, 0.7] });
  B.joint("snout", "face", [0, 1.33, 0.52]);
  B.mesh("snout", geo.cone(0.15, 0.3, 28), cream, { p: [0, 1.32, 0.66], r: [90, 0, 0] });
  B.mesh("snout", geo.sphere(0.07), nose, { p: [0, 1.33, 0.81], name: "nose" });
  const e = eyes(B, { parent: "face", cx: [-0.2, 0.2], y: 1.52, z: 0.5, rx: 0.13, ry: 0.15, lid: fur, yaw: 16 });
  const m = mouth(B, { parent: "face", p: [0, 1.17, 0.52], s: 0.4 });
  const ch = cheeks3(B, "face", [[-0.36, 1.33, 0.46], [0.36, 1.33, 0.46]], 0.075);
  for (const [side, x] of [["left", -0.4], ["right", 0.4]]) {
    B.joint(`${side}-arm`, "leap", [x, 0.82, 0.14]);
    B.mesh(`${side}-arm`, geo.capsule(0.08, 0.18), furD, { p: [x * 1.1, 0.66, 0.18], r: [0, 0, x < 0 ? -14 : 14] });
    B.mesh(`${side}-arm`, geo.sphere(0.085), sock, { p: [x * 1.17, 0.52, 0.2], noHit: true });
  }
  PUFFS.forEach((i) => {
    B.joint(`puff-${i}`, "root", SNOW);
    B.mesh(`puff-${i}`, geo.sphere(0.1 + (i % 3) * 0.035, 20, 14), snow);
  });
  B.joint("snowbank", "root", SNOW);
  B.mesh("snowbank", geo.sphere(0.42), snow, { p: [SNOW[0], SNOW[1] + 0.06, SNOW[2]], s: [1.3, 0.62, 1.1] });
  const f = fx3(B, {
    sparkles: [[-1.05, 1.95, 0.3, 0.12], [1.05, 2.1, 0.3, 0.1]],
    tear: [-0.24, 1.44, 0.62],
    sweat: [0.55, 1.85, 0.45],
    dots: [[0.62, 1.9, 0.3, 0.05], [0.8, 2.1, 0.3, 0.07], [1.0, 2.35, 0.3, 0.1]],
    z: [0.62, 1.9, 0.3],
    confetti: [0, 1.9, 0.4],
  });
  const puffRest = Object.fromEntries(PUFFS.map((i) => [`puff-${i}`, { s: 0.001, x: 0, y: 0, z: 0 }]));
  return { rest: { ...sc.rest, ...e.rest, ...m.rest, ...ch.rest, ...f.rest, ...puffRest, snowbank: { s: 0.001, sy: 1 } }, lookScale: e.look };
}
const probe = build(createBuilder("fox-probe"));

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...probe.rest,
    leap: { rx: 0, rz: 0, y: 0 },
    body: { sx: 1, sy: 1, sz: 1 },
    tail: { rx: 0, ry: 0, rz: 0 },
    "tail-tip": { rx: 0, rz: 0 },
    head: { rx: 0, ry: 0, rz: 0, y: 0 },
    face: { x: 0, y: 0 },
    snout: { rx: 0, ry: 0 },
    "left-ear": { rz: 0, rx: 0 },
    "right-ear": { rz: 0, rx: 0 },
    "left-arm": { rz: 0, rx: 0 },
    "right-arm": { rz: 0, rx: 0 },
    "left-leg": { rx: 0, y: 0 },
    "right-leg": { rx: 0, y: 0 },
  },
};
const ears = (rz, rx = 0) => ({ "left-ear": { rz, rx }, "right-ear": { rz: -rz, rx } });
/** A quick side-to-side swish of the tail, closing on ry 0. */
const swish = (tl, P, t0, amp = 22, beat = 0.4, n = 1) => {
  for (let i = 0; i < n; i++)
    tl.to(P.tail, { keyframes: [{ ry: -amp, duration: beat / 4, ease: "sine.out" }, { ry: amp, duration: beat / 2, ease: "sine.inOut" }, { ry: 0, duration: beat / 4, ease: "sine.in" }] }, t0 + i * beat);
};
/** One ear swivels to a sound and back. */
const twitch = (tl, P, part, t0) =>
  tl.to(P[part], { keyframes: [{ rx: -22, duration: 0.08, ease: "power2.out" }, { rx: 6, duration: 0.1, ease: "sine.inOut" }, { rx: 0, duration: 0.14, ease: "sine.out" }] }, t0);

const states = {
  ...standardStates3D({
    armsRest: [0, 0],
    armsUp: [-120, 120],
    chin: { part: "right-arm", rx: -60, rz: -42, y: 0.06 },
    wave: { part: "right-arm", rz: 125, swing: -30 },
    flops: [{ part: "left-ear", amp: 6, ch: "rx" }, { part: "right-ear", amp: -6, ch: "rx" }, { part: "tail", amp: 7 }, { part: "tail-tip", amp: 8, ch: "rx" }],
    hop: 0.32,
    jump: 0.52,
    pose: {
      sad: { ...ears(32), tail: { ry: 30 } },
      sleep: { ...ears(20), tail: { ry: -30 } },
      walk: () => ({ tail: { ry: 55 } }), // tail streams out behind in profile
      thinking: ears(-6),
      happy: ears(-6),
    },
    extra: {
      idle: (tl, { P }) => {
        twitch(tl, P, "right-ear", 0.4);
        twitch(tl, P, "left-ear", 2.3);
      },
      happy: (tl, { P }) => swish(tl, P, 0.1, 18, 0.4, 2),
      thinking: (tl, { P }) => twitch(tl, P, "left-ear", 1.6),
    },
  }),

  signature: {
    duration: 2.4,
    blink: false,
    track: false,
    pose: { look: [0, 0], parts: {} },
    loop(tl, { P, look, mouthTo }) {
      const lids = [P["left-eyelid"], P["right-eyelid"]];
      // turn side-on and lock onto something under the snow
      tl.to(P.spin, { ry: 66, duration: 0.3, ease: "power2.inOut" }, 0);
      tl.to(look, { x: 0.5, y: 0.5, duration: 0.25, ease: "power2.inOut" }, 0.05);
      tl.to([P["left-ear"], P["right-ear"]], { rx: -24, duration: 0.2, ease: "back.out(2)" }, 0.05);
      tl.to(lids, { s: 1, sy: 0.45, duration: 0.15, ease: "power2.out" }, 0.1);
      mouthTo(tl, "hmm", 0.05, 0.15);
      // anticipation: crouch low, rear back, wiggle the rump, tail swishes
      tl.to(P.rig, { ...sq3(0.2), duration: 0.3, ease: "power2.out" }, 0.2);
      tl.to(P.leap, { rx: -14, duration: 0.3, ease: "power2.out" }, 0.2);
      tl.to(P.leap, { rz: 5, duration: 0.06, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.3);
      swish(tl, P, 0.2, 26, 0.36, 1);
      // launch: stretch out, arc high, pitch over into a nose-dive
      tl.to(P.rig, { ...sq3(-0.16), duration: 0.12, ease: "power2.out" }, 0.56).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.25, ease: "sine.inOut" }, 0.68);
      tl.to(P.rig, { y: 1.0, duration: 0.34, ease: "power2.out" }, 0.56).to(P.rig, { y: 0.34, duration: 0.3, ease: "power2.in" }, 0.9);
      tl.to(P.rig, { x: 0.35, duration: 0.64, ease: "sine.inOut" }, 0.56);
      tl.to(P.leap, { rx: 10, duration: 0.3, ease: "sine.inOut" }, 0.56).to(P.leap, { rx: 140, duration: 0.32, ease: "power2.in" }, 0.86);
      tl.to(lids, { s: 0.001, sy: 1, duration: 0.12, ease: "power2.in" }, 0.56);
      tl.to(look, { x: 0, y: 0, duration: 0.2, ease: "power2.inOut" }, 0.56);
      tl.to([P["left-arm"], P["right-arm"]], { rx: -150, duration: 0.3, ease: "power2.out" }, 0.6);
      tl.to([P["left-leg"], P["right-leg"]], { rx: 40, duration: 0.3, ease: "power2.out" }, 0.6);
      tl.to([P["left-ear"], P["right-ear"]], { rx: 20, duration: 0.25, ease: "power2.out" }, 0.7);
      mouthTo(tl, "o", 0.6, 0.12);
      // nose in the snow: a burst of snow, legs kick and the tail swishes in the air
      PUFFS.forEach((i) => {
        const a = (i / PUFFS.length) * Math.PI - Math.PI * 0.05;
        tl.set(P[`puff-${i}`], { x: 0, y: 0, z: 0 }, 1.18);
        tl.to(P[`puff-${i}`], { s: 1, duration: 0.14, ease: "back.out(2)" }, 1.18);
        tl.to(P[`puff-${i}`], { x: Math.cos(a) * (0.35 + (i % 2) * 0.15), y: 0.12 + Math.sin(a) * 0.22 + (i % 3) * 0.04, z: 0.2 * ((i % 3) - 1), duration: 0.4, ease: "power2.out" }, 1.18);
        tl.to(P[`puff-${i}`], { y: 0, duration: 0.3, ease: "power2.in" }, 1.58);
        tl.to(P[`puff-${i}`], { s: 0.001, duration: 0.25, ease: "power2.in" }, 1.6 + (i % 3) * 0.05);
        tl.set(P[`puff-${i}`], { x: 0, y: 0, z: 0 }, 2.0);
      });
      tl.to(P.snowbank, { s: 1, duration: 0.12, ease: "back.out(2.5)" }, 1.14).to(P.snowbank, { sy: 0.7, duration: 0.1, yoyo: true, repeat: 1, ease: "sine.inOut" }, 1.26).to(P.snowbank, { s: 0.001, duration: 0.18, ease: "power2.in" }, 1.72);
      tl.to([P["left-leg"], P["right-leg"]], { keyframes: [{ rx: 10, duration: 0.1, ease: "sine.inOut" }, { rx: 45, duration: 0.1, ease: "sine.inOut" }, { rx: 10, duration: 0.1, ease: "sine.inOut" }] }, 1.2);
      swish(tl, P, 1.18, 30, 0.22, 2);
      tl.to(P["tail-tip"], { rx: 18, duration: 0.11, yoyo: true, repeat: 3, ease: "sine.inOut" }, 1.18);
      // pop out: hop back up and round to face front, squash on landing, jelly settle
      tl.to(P.leap, { rx: 0, duration: 0.32, ease: "back.out(1.6)" }, 1.64);
      tl.to(P.rig, { y: 0.32, duration: 0.24, ease: "power2.out" }, 1.64).to(P.rig, { y: 0, duration: 0.2, ease: "power2.in" }, 1.88);
      tl.to(P.rig, { x: 0, duration: 0.44, ease: "sine.inOut" }, 1.64);
      tl.to(P.spin, { ry: 0, duration: 0.4, ease: "power2.inOut" }, 1.68);
      tl.to([P["left-arm"], P["right-arm"], P["left-leg"], P["right-leg"]], { rx: 0, duration: 0.3, ease: "back.out(2)" }, 1.66);
      tl.to([P["left-ear"], P["right-ear"]], { rx: 0, duration: 0.5, ease: "elastic.out(1.2, 0.4)" }, 1.7);
      tl.to(P.rig, { ...sq3(0.16), duration: 0.07, ease: "power2.out" }, 2.08).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.24, ease: "elastic.out(1.1, 0.45)" }, 2.15);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { s: 0.001, duration: 0.08, ease: "power2.in" }, 1.7);
      tl.to([P["left-eye-happy"], P["right-eye-happy"]], { s: 1, duration: 0.14, ease: "back.out(2)" }, 1.74).to([P["left-eye-happy"], P["right-eye-happy"]], { s: 0.001, duration: 0.1, ease: "power2.in" }, 2.2);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { s: 1, duration: 0.12, ease: "back.out(2)" }, 2.26);
      mouthTo(tl, "grin", 1.7, 0.14);
      mouthTo(tl, "smile", 2.2, 0.16);
      tl.to([P["sparkle-1"], P["sparkle-2"]], { s: 1, duration: 0.16, ease: "back.out(2)" }, 1.8).to([P["sparkle-1"], P["sparkle-2"]], { s: 0.001, duration: 0.14, ease: "power2.in" }, 2.2);
    },
  },

  ...reactions3D({ armsUp: [-140, 140], armsOut: [-60, 60], extra: { scared: { ...ears(-10, -20), tail: { rz: 20 } } } }),
};

export const foxDefinition = {
  name: "fox",
  label: "Fox character (3D)",
  build,
  rest,
  states,
  mouthShapes: MOUTH_SHAPES,
  transitionDuration: 0.45,
  lookAnchor: [0, 1.52, 0.62],
  lookTargets: [
    { part: "left-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "right-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "head", ry: 18, rx: 8 },
  ],
  easing: { ...BASE_EASING3, "left-ear": ["elastic.out(1.2, 0.4)", 1.3], "right-ear": ["elastic.out(1.2, 0.4)", 1.4], tail: ["elastic.out(1, 0.45)", 1.4], "tail-tip": ["elastic.out(1.1, 0.4)", 1.5] },
  landIntro: landIntro3,
  pokeIntro: pokeIntro3,
  onRender: shadowFollows3("rig"),
};

export function createFox(container, options = {}) {
  return createCharacter3D(container, foxDefinition, options);
}

export default {
  name: "fox",
  title: "Fox",
  nickname: "Ember",
  category: "3d",
  tagline: "Clever, playful and a little sly",
  create: createFox,
  states: [...FOX_STATES, "signature"],
};
