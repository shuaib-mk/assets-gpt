/**
 * SNAIL ("Shelly") - rigged 3D character (Three.js + GSAP), vanilla JS.
 *
 * Design spec
 *   Shapes: a soft upright body that flows into a long gliding foot, a round head, eyes on
 *           two wobbly stalks, a big spiral shell on the back (rings of cream spiral), tiny
 *           nub arms. No legs: it glides.
 *   Palette (4 hues): body lilac #C9A6F2 / #A27BD6, shell coral #FF9F6B / #E46F3C, spiral cream
 *           #FFE7C9, blush #FF9DB8 (+ ink eyes)
 *   Light: the shared 3D stage; clay material with clearcoat gloss; radial contact shadow.
 *   Personality: slow, dreamy, quietly brave. The eye stalks lag and wobble after every
 *           move; the shell is home, and it hides in it at the first fright.
 *
 * Signature: shell hide. Squashes down and slides back into the shell, stalks retract,
 * the shell rocks; one stalk peeks out and looks around, then it pops out with a grin.
 */
import { createCharacter3D } from "../../../src/rig3d/character3d.js";
import { createBuilder, clay, geo, eyes, mouth, cheeks3, fx3, scaffold3, standardStates3D, reactions3D, pokeIntro3, landIntro3, BASE_EASING3, MOUTH_SHAPES, shadowFollows3, sq3 } from "../../../src/rig3d/kit3d.js";

export const SNAIL_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = { body: "#C9A6F2", bodyD: "#A27BD6", shell: "#FF9F6B", shellD: "#E46F3C", cream: "#FFE7C9" };

function build(B) {
  const body = clay(C.body);
  const bodyD = clay(C.bodyD);
  const shell = clay(C.shell, { rough: 0.35, coat: 0.85 });
  const cream = clay(C.cream, { rough: 0.4 });
  const sc = scaffold3(B, { shadow: [1.05, 0.62] });

  // the gliding foot (in body), shell on the back
  B.joint("body", "spin", [0, 0.1, 0]);
  B.mesh("body", geo.sphere(0.5), bodyD, { p: [0, 0.12, 0.38], s: [0.82, 0.24, 1.6], name: "foot" });
  B.mesh("body", geo.capsule(0.4, 0.55), body, { p: [0, 0.78, 0.08], name: "body-shape" });
  B.joint("shell", "spin", [0, 0.6, -0.4]);
  B.mesh("shell", geo.sphere(0.7), shell, { p: [0, 1.05, -0.5], s: [1, 1, 0.82], name: "shell-shape" });
  const spiral = [];
  for (let k = 0; k <= 60; k++) {
    const t = k / 60, a = t * Math.PI * 2 * 2.3, r = 0.66 - t * 0.5;
    const z = -0.5 + Math.sqrt(Math.max(0, 0.7 * 0.7 - r * r)) * 0.82 + 0.015;
    spiral.push([Math.cos(a) * r, 1.05 + Math.sin(a) * r, z]);
  }
  B.mesh("shell", geo.tube(spiral, 0.035), cream, { p: [0, 0, 0] });

  // head
  B.joint("head", "spin", [0, 1.15, 0.05]);
  B.mesh("head", geo.sphere(0.46), body, { p: [0, 1.5, 0.12], name: "head-shape" });
  B.joint("face", "head", [0, 1.45, 0.55]);
  // eye stalks
  for (const [side, x] of [["left", -0.18], ["right", 0.18]]) {
    B.joint(`${side}-stalk`, "head", [x, 1.84, 0.12]);
    B.mesh(`${side}-stalk`, geo.capsule(0.055, 0.38), body, { p: [x * 1.25, 2.06, 0.14], r: [0, 0, x < 0 ? 10 : -10] });
  }
  const e = eyes(B, { parent: ["left-stalk", "right-stalk"], cx: [-0.26, 0.26], y: 2.33, z: 0.17, rx: 0.15, ry: 0.175, lid: body, yaw: 12, depth: 0.75 });
  // a soft body-coloured bulb behind each eye so it reads as an eyeball on a stalk
  for (const [side, x] of [["left", -0.26], ["right", 0.26]]) B.mesh(`${side}-eye`, geo.sphere(0.165), body, { p: [x, 2.33, 0.08], s: [1, 1.06, 0.8] });
  const m = mouth(B, { parent: "face", p: [0, 1.4, 0.56], s: 0.85 });
  const ch = cheeks3(B, "face", [[-0.3, 1.5, 0.44], [0.3, 1.5, 0.44]], 0.09);
  for (const [side, x] of [["left", -0.4], ["right", 0.4]]) {
    B.joint(`${side}-arm`, "spin", [x, 1.0, 0.18]);
    B.mesh(`${side}-arm`, geo.capsule(0.08, 0.16), body, { p: [x * 1.14, 0.88, 0.24] });
  }
  const f = fx3(B, {
    sparkles: [[-1.1, 2.3, 0.3, 0.13], [1.1, 2.45, 0.3, 0.1]],
    tear: [-0.27, 2.18, 0.3],
    sweat: [0.55, 2.4, 0.3],
    dots: [[0.62, 2.55, 0.3, 0.05], [0.8, 2.72, 0.3, 0.07], [1.0, 2.92, 0.3, 0.1]],
    z: [0.62, 2.45, 0.3],
    confetti: [0, 2.2, 0.4],
  });
  return { rest: { ...sc.rest, ...e.rest, ...m.rest, ...ch.rest, ...f.rest }, lookScale: e.look };
}
const probe = build(createBuilder("snail-probe"));

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...probe.rest,
    body: { sx: 1, sy: 1, sz: 1 },
    shell: { rx: 0, ry: 0, rz: 0, x: 0, y: 0, z: 0, s: 1 },
    head: { rx: 0, ry: 0, rz: 0, x: 0, y: 0, z: 0, s: 1 },
    face: { x: 0, y: 0 },
    "left-stalk": { rz: 0, rx: 0, sy: 1 },
    "right-stalk": { rz: 0, rx: 0, sy: 1 },
    "left-arm": { rz: -10, rx: 0, x: 0, y: 0, z: 0, s: 1 },
    "right-arm": { rz: 10, rx: 0, x: 0, y: 0, z: 0, s: 1 },
  },
};
const flops = [{ part: "left-stalk", amp: 9 }, { part: "right-stalk", amp: -9 }];

const states = {
  ...standardStates3D({
    armsRest: [-10, 10],
    armsUp: [-120, 120],
    chin: { part: "right-arm", rx: -60, rz: -46, y: 0.12 },
    wave: { part: "right-arm", rz: 130, swing: -30 },
    flops,
    legs: false,
    hop: 0.26,
    jump: 0.46,
    pose: {
      sad: { "left-stalk": { rz: 26, rx: 18 }, "right-stalk": { rz: -26, rx: 18 } }, // stalks droop
      sleep: { "left-stalk": { rz: 34, rx: 6 }, "right-stalk": { rz: -14, rx: 6 }, shell: { rz: -4 } },
      happy: { "left-stalk": { rz: -8 }, "right-stalk": { rz: 8 } },
      walk: () => ({ shell: { rx: -4 } }),
    },
    extra: {
      walk: (tl, { P }) => {
        // a glide: the foot ripples, the shell rocks, no steps
        [0, 0.45].forEach((t) => tl.to(P.body, { sz: 1.06, sy: 0.97, duration: 0.225, yoyo: true, repeat: 1, ease: "sine.inOut" }, t));
        tl.to(P.shell, { rz: 4, duration: 0.225, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      },
      idle: (tl, { P }) => tl.to(P.shell, { rz: 2.5, duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0),
      celebrate: (tl, { P }) => tl.to(P.shell, { keyframes: [{ rz: -10, duration: 0.3, ease: "power2.out" }, { rz: 8, duration: 0.4, ease: "sine.inOut" }, { rz: 0, duration: 0.5, ease: "elastic.out(1, 0.45)" }] }, 0.9),
    },
  }),

  signature: {
    duration: 2.4,
    blink: false,
    pose: { look: [0, 0], parts: {} },
    loop(tl, { P, look, mouthTo }) {
      const hide = [P.head, P["left-arm"], P["right-arm"]];
      // duck into the shell: head and arms shrink back toward the shell opening
      tl.to(P.rig, { ...sq3(0.12), duration: 0.15, ease: "power2.out" }, 0);
      tl.to([P["left-stalk"], P["right-stalk"]], { sy: 0.2, duration: 0.2, ease: "power3.in" }, 0.05);
      tl.to(hide, { s: 0.001, z: -0.5, y: -0.1, duration: 0.3, ease: "back.in(1.6)" }, 0.12);
      tl.to(P.body, { sy: 0.45, sz: 0.6, duration: 0.3, ease: "back.in(1.4)" }, 0.12);
      tl.to(P.shell, { y: -0.35, z: 0.25, rx: 14, duration: 0.3, ease: "power2.in" }, 0.12);
      tl.to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.2, ease: "power2.out" }, 0.3);
      // the shell rocks on the ground
      tl.to(P.shell, { keyframes: [{ rz: 10, duration: 0.14, ease: "sine.inOut" }, { rz: -8, duration: 0.14, ease: "sine.inOut" }, { rz: 4, duration: 0.14, ease: "sine.inOut" }, { rz: 0, duration: 0.18, ease: "sine.out" }] }, 0.45);
      // peek: head pops partway with one stalk, looks left and right
      tl.to(P.head, { s: 0.75, z: -0.2, y: -0.05, duration: 0.25, ease: "back.out(2)" }, 1.0);
      tl.to(P["right-stalk"], { sy: 1, duration: 0.2, ease: "back.out(3)" }, 1.1);
      tl.to(look, { x: -0.8, duration: 0.2, ease: "power2.inOut" }, 1.2).to(look, { x: 0.8, duration: 0.25, ease: "power2.inOut" }, 1.45).to(look, { x: 0, duration: 0.2, ease: "power2.inOut" }, 1.7);
      // pop out with a grin
      tl.to(hide, { s: 1, z: 0, y: 0, duration: 0.35, ease: "back.out(2.2)" }, 1.85);
      tl.to(P.body, { sy: 1, sz: 1, duration: 0.35, ease: "back.out(2)" }, 1.85);
      tl.to(P.shell, { y: 0, z: 0, rx: 0, duration: 0.35, ease: "back.out(1.6)" }, 1.85);
      tl.to(P["left-stalk"], { sy: 1, duration: 0.3, ease: "back.out(3)" }, 1.9);
      tl.to(P.rig, { y: 0.16, ...sq3(-0.08), duration: 0.18, ease: "power2.out" }, 1.85).to(P.rig, { y: 0, sx: 1, sy: 1, sz: 1, duration: 0.2, ease: "power2.in" }, 2.03);
      mouthTo(tl, "o", 1.0, 0.2);
      mouthTo(tl, "grin", 1.9, 0.25);
      mouthTo(tl, "smile", 2.2, 0.15);
    },
  },

  ...reactions3D({ armsUp: [-150, 150], armsOut: [-60, 60], legs: false, extra: { scared: { "left-stalk": { sy: 0.6 }, "right-stalk": { sy: 0.6 }, shell: { y: -0.05 } } } }),
};

export const snailDefinition = {
  name: "snail",
  label: "Snail character (3D)",
  build,
  rest,
  states,
  mouthShapes: MOUTH_SHAPES,
  transitionDuration: 0.5,
  lookAnchor: [0, 2.2, 0.3],
  lookTargets: [
    { part: "left-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "right-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "left-stalk", ry: 14, rx: 10 },
    { part: "right-stalk", ry: 14, rx: 10 },
  ],
  easing: { ...BASE_EASING3, "left-stalk": ["elastic.out(1, 0.4)", 1.5], "right-stalk": ["elastic.out(1, 0.4)", 1.6], shell: ["back.out(1.4)", 1.3] },
  landIntro: landIntro3,
  pokeIntro: pokeIntro3,
  onRender: shadowFollows3("rig"),
};

export function createSnail(container, options = {}) {
  return createCharacter3D(container, snailDefinition, options);
}

export default {
  name: "snail",
  title: "Snail",
  nickname: "Shelly",
  category: "3d",
  tagline: "Slow, dreamy, quietly brave",
  create: createSnail,
  states: [...SNAIL_STATES, "signature"],
};
