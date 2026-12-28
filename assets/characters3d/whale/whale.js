/**
 * WHALE ("Splash") - rigged 3D character (Three.js + GSAP), vanilla JS.
 *
 * Design spec
 *   Shapes: one big rounded body that is also the head, a pale striped belly, a blowhole on
 *           top, two flippers for arms, a tail with two flukes curling up behind. It rests on
 *           its belly; no legs.
 *   Palette (3 hues): blue #5FA8F5 / #3B82D6, belly #E6F3FF, spout #9BE3FF
 *           (+ blush, ink eyes)
 *   Light: the shared 3D stage; clay material with clearcoat gloss; radial contact shadow.
 *   Personality: gentle, huge-hearted, a slow mover. Every move rolls through the body
 *           like a wave and the tail answers late.
 *
 * Signature: blowhole spout. Takes a deep breath, then a fountain of water bursts from the
 * blowhole and rains down around it while it shimmies.
 */
import { createCharacter3D } from "../../../src/rig3d/character3d.js";
import { createBuilder, clay, geo, eyes, mouth, cheeks3, fx3, scaffold3, standardStates3D, reactions3D, pokeIntro3, landIntro3, BASE_EASING3, MOUTH_SHAPES, shadowFollows3, sq3 } from "../../../src/rig3d/kit3d.js";

export const WHALE_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = { blue: "#5FA8F5", blueD: "#3B82D6", belly: "#E6F3FF", spout: "#9BE3FF" };
const DROPS = Array.from({ length: 10 }, (_, i) => i);

function build(B) {
  const blue = clay(C.blue);
  const blueD = clay(C.blueD);
  const belly = clay(C.belly, { rough: 0.45 });
    const spout = clay(C.spout, { rough: 0.15, coat: 1 });
  const sc = scaffold3(B, { shadow: [1.2, 0.62] });
  B.joint("body", "spin", [0, 0.1, 0]);
  B.mesh("body", geo.sphere(0.85), blue, { p: [0, 0.95, 0], s: [1.08, 1.02, 0.95], name: "body-shape" });
  B.mesh("body", geo.sphere(0.62), belly, { p: [0, 0.62, 0.42], s: [1.1, 0.75, 0.55] });
  B.mesh("body", geo.cyl(0.07, 0.09, 0.05), blueD, { p: [0, 1.86, -0.1] });
  B.joint("tail", "body", [0, 0.7, -0.75]);
  B.mesh("tail", geo.taper([[0, 0.7, -0.72], [0, 0.9, -1.0], [0, 1.25, -1.1]], 0.26, 0.1), blue, { p: [0, 0, 0] });
  B.joint("tail-fluke", "tail", [0, 1.25, -1.1]);
  for (const side of [-1, 1]) B.mesh("tail-fluke", geo.sphere(0.26), blueD, { p: [side * 0.22, 1.36, -1.12], s: [1, 0.35, 0.6], r: [0, 0, side * -25] });
  B.joint("head", "spin", [0, 0.55, 0]);
  B.joint("face", "head", [0, 1.1, 0.78]);
  const e = eyes(B, { parent: "face", cx: [-0.3, 0.3], y: 1.22, z: 0.74, rx: 0.15, ry: 0.18, lid: blue, yaw: 22 });
  const m = mouth(B, { parent: "face", p: [0, 0.96, 0.8], s: 0.9 });
  const ch = cheeks3(B, "face", [[-0.52, 1.02, 0.6], [0.52, 1.02, 0.6]], 0.12);
  for (const [side, x] of [["left", -0.82], ["right", 0.82]]) {
    B.joint(`${side}-arm`, "spin", [x, 0.72, 0.2]);
    B.mesh(`${side}-arm`, geo.sphere(0.3), blueD, { p: [x * 1.12, 0.5, 0.26], s: [0.4, 1, 0.7], r: [0, 0, x < 0 ? -30 : 30] });
  }
  B.joint("spout", "root", [0, 1.9, -0.1]);
  B.mesh("spout", geo.taper([[0, 1.88, -0.1], [0, 2.2, -0.08], [0, 2.5, -0.05]], 0.05, 0.12), spout, { p: [0, 0, 0] });
  DROPS.forEach((i) => {
    B.joint(`drop-${i}`, "root", [0, 2.5, -0.05]);
    B.mesh(`drop-${i}`, geo.sphere(0.07 + (i % 3) * 0.02), spout);
  });
  const f = fx3(B, {
    sparkles: [[-1.2, 2.0, 0.3, 0.13], [1.2, 2.2, 0.3, 0.1]],
    tear: [-0.36, 1.08, 0.88],
    sweat: [0.72, 1.85, 0.4],
    dots: [[0.8, 2.0, 0.3, 0.05], [0.98, 2.2, 0.3, 0.07], [1.18, 2.45, 0.3, 0.1]],
    z: [0.78, 1.95, 0.3],
    confetti: [0, 1.9, 0.4],
  });
  return { rest: { ...sc.rest, ...e.rest, ...m.rest, ...ch.rest, ...f.rest, spout: { s: 0.001, sy: 1 }, ...Object.fromEntries(DROPS.map((i) => [`drop-${i}`, { s: 0.001, x: 0, y: 0, z: 0 }])) }, lookScale: e.look };
}
const probe = build(createBuilder("whale-probe"));

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...probe.rest,
    body: { sx: 1, sy: 1, sz: 1 },
    head: { rx: 0, ry: 0, rz: 0, y: 0 },
    face: { x: 0, y: 0 },
    tail: { rx: 0, ry: 0 },
    "tail-fluke": { rx: 0, rz: 0 },
    "left-arm": { rz: -10, rx: 0, x: 0, y: 0, z: 0 },
    "right-arm": { rz: 10, rx: 0, x: 0, y: 0, z: 0 },
  },
};
const flops = [{ part: "tail", amp: 8, ch: "rx" }, { part: "tail-fluke", amp: 12, ch: "rx" }];
/** Water rains out from the top of the spout. */
function rain(tl, P, t0, power = 1) {
  DROPS.forEach((i) => {
    const a = (i / DROPS.length) * Math.PI * 2;
    const el = P[`drop-${i}`], t = t0 + (i % 3) * 0.06;
    tl.set(el, { s: 1, x: 0, y: 0, z: 0 }, t);
    tl.to(el, { x: Math.cos(a) * 0.9 * power, z: Math.sin(a) * 0.5 * power, duration: 0.9, ease: "power1.out" }, t);
    tl.to(el, { y: 0.35 * power, duration: 0.3, ease: "power2.out" }, t).to(el, { y: -1.9, duration: 0.6, ease: "power2.in" }, t + 0.3);
    tl.to(el, { s: 0.001, duration: 0.12, ease: "power2.in" }, t + 0.78);
  });
}

const states = {
  ...standardStates3D({
    armsRest: [-10, 10],
    armsUp: [-110, 110],
    chin: { part: "right-arm", rx: -60, rz: -55, y: 0.3, z: 0.25 },
    wave: { part: "right-arm", rz: 120, swing: -30 },
    flops,
    legs: false,
    hop: 0.24,
    jump: 0.4,
    pose: { walk: () => ({ body: { sz: 1.02 } }) },
    extra: {
      celebrate: (tl, { P }) => {
        tl.set(P.spout, { s: 1, sy: 0.2 }, 0.7);
        tl.to(P.spout, { sy: 1, duration: 0.2, ease: "power3.out" }, 0.7).to(P.spout, { s: 0.001, duration: 0.25, ease: "power2.in" }, 1.25);
        rain(tl, P, 0.85, 0.8);
      },
      walk: (tl, { P }) => {
        // whales flop forward on their flippers: the body rolls like a wave
        [0, 0.45].forEach((t) => tl.to(P.body, { sy: 0.94, sz: 1.06, duration: 0.225, yoyo: true, repeat: 1, ease: "sine.inOut" }, t));
      },
    },
  }),

  signature: {
    duration: 2.2,
    blink: false,
    pose: { look: [0, -0.3], parts: {} },
    loop(tl, { P, mouthTo }) {
      // deep breath: swell, flippers back, eyes squeeze
      tl.to(P.body, { sx: 1.08, sy: 1.08, sz: 1.08, duration: 0.45, ease: "power2.inOut" }, 0);
      tl.to(P.rig, { ...sq3(0.1), duration: 0.45, ease: "power2.inOut" }, 0);
      tl.to(P["left-arm"], { rz: 20, duration: 0.45, ease: "power2.inOut" }, 0);
      tl.to(P["right-arm"], { rz: -20, duration: 0.45, ease: "power2.inOut" }, 0);
      mouthTo(tl, "o", 0.1, 0.25);
      // spout: body squeezes, the water column shoots up, drops rain down
      tl.to(P.body, { sx: 0.96, sy: 0.94, sz: 0.96, duration: 0.1, ease: "power3.out" }, 0.48).to(P.body, { sx: 1, sy: 1, sz: 1, duration: 0.5, ease: "elastic.out(1, 0.45)" }, 0.58);
      tl.to(P.rig, { ...sq3(-0.1), duration: 0.12, ease: "power3.out" }, 0.48).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.5, ease: "elastic.out(1, 0.45)" }, 0.6);
      tl.set(P.spout, { s: 1, sy: 0.1 }, 0.48);
      tl.to(P.spout, { sy: 1.3, duration: 0.18, ease: "power3.out" }, 0.48).to(P.spout, { sy: 1, duration: 0.3, ease: "sine.inOut" }, 0.66).to(P.spout, { s: 0.001, duration: 0.3, ease: "power2.in" }, 1.1);
      rain(tl, P, 0.6);
      mouthTo(tl, "grin", 0.6, 0.2);
      // shimmy in the rain
      tl.to(P.spin, { keyframes: [{ rz: 8, duration: 0.15, ease: "sine.inOut" }, { rz: -8, duration: 0.15, ease: "sine.inOut" }, { rz: 6, duration: 0.15, ease: "sine.inOut" }, { rz: -4, duration: 0.15, ease: "sine.inOut" }, { rz: 0, duration: 0.2, ease: "sine.out" }] }, 0.8);
      tl.to(P["left-arm"], { rz: -90, duration: 0.15, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.8);
      tl.to(P["right-arm"], { rz: 90, duration: 0.15, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.8);
      tl.to(P.tail, { rx: -20, duration: 0.2, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.8);
      tl.to(P["left-arm"], { rz: -10, duration: 0.3, ease: "power2.out" }, 1.6);
      tl.to(P["right-arm"], { rz: 10, duration: 0.3, ease: "power2.out" }, 1.6);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { s: 0.001, duration: 0.12, ease: "power2.in" }, 0.7);
      tl.to([P["left-eye-happy"], P["right-eye-happy"]], { s: 1, duration: 0.2, ease: "back.out(2)" }, 0.75).to([P["left-eye-happy"], P["right-eye-happy"]], { s: 0.001, duration: 0.12, ease: "power2.in" }, 1.85);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { s: 1, duration: 0.18, ease: "back.out(2)" }, 1.88);
      mouthTo(tl, "smile", 1.9, 0.2);
    },
  },

  ...reactions3D({ armsUp: [-140, 140], armsOut: [-60, 60], legs: false, extra: { scared: { tail: { rx: -20 } } } }),
};

export const whaleDefinition = {
  name: "whale",
  label: "Whale character (3D)",
  build,
  rest,
  states,
  mouthShapes: MOUTH_SHAPES,
  transitionDuration: 0.55,
  lookAnchor: [0, 1.15, 0.85],
  lookTargets: [
    { part: "left-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "right-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "head", ry: 8, rx: 5 },
  ],
  easing: { ...BASE_EASING3, tail: ["back.out(1.4)", 1.4], "tail-fluke": ["elastic.out(1, 0.45)", 1.6] },
  landIntro: landIntro3,
  pokeIntro: pokeIntro3,
  onRender: shadowFollows3("rig"),
};

export function createWhale(container, options = {}) {
  return createCharacter3D(container, whaleDefinition, options);
}

export default {
  name: "whale",
  title: "Whale",
  nickname: "Splash",
  category: "3d",
  tagline: "Gentle, huge-hearted, a slow mover",
  create: createWhale,
  states: [...WHALE_STATES, "signature"],
};
