/**
 * SNOWMAN ("Frost") - rigged 3D character (Three.js + GSAP), vanilla JS.
 *
 * Design spec
 *   Shapes: three stacked snowballs (base, middle, head), a carrot nose, coal buttons,
 *           twig arms with little twig fingers, a red knitted scarf with a hanging tail,
 *           a blue beanie with a pom-pom. No legs: the base ball rolls.
 *   Palette (4 hues): snow #FFFFFF / #E4EEF7, carrot #FF9A3C, scarf #FF5A5A / #D93A3A,
 *           beanie #4FA3FF / #2D7FD9, twig #8A5A3C, coal #2F3540 (+ blush, ink eyes)
 *   Light: the shared 3D stage; clay material with clearcoat gloss; radial contact shadow.
 *   Personality: jolly, cool-headed, a little fragile. Snowballs wobble against each other;
 *           the pom-pom and scarf tail swing late.
 *
 * Signature: head pop. The head pops off, flips through the air, and lands back on the
 * snowman's shoulders with a squash and a grin.
 */
import { createCharacter3D } from "../../../src/rig3d/character3d.js";
import { createBuilder, clay, geo, eyes, mouth, cheeks3, fx3, scaffold3, standardStates3D, reactions3D, pokeIntro3, landIntro3, BASE_EASING3, MOUTH_SHAPES, shadowFollows3, sq3 } from "../../../src/rig3d/kit3d.js";

export const SNOWMAN_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = { snow: "#FFFFFF", snowD: "#E4EEF7", carrot: "#FF9A3C", scarf: "#FF5A5A", scarfD: "#D93A3A", beanie: "#4FA3FF", beanieD: "#2D7FD9", twig: "#8A5A3C", coal: "#2F3540" };

function build(B) {
  const snow = clay(C.snow, { rough: 0.5, coat: 0.4 });
  const snowD = clay(C.snowD, { rough: 0.55, coat: 0.3 });
  const carrot = clay(C.carrot, { rough: 0.4, coat: 0.6 });
  const scarf = clay(C.scarf, { rough: 0.6, coat: 0.2 });
  const scarfD = clay(C.scarfD, { rough: 0.6, coat: 0.2 });
  const beanie = clay(C.beanie, { rough: 0.6, coat: 0.2 });
  const beanieD = clay(C.beanieD, { rough: 0.6, coat: 0.2 });
  const twig = clay(C.twig, { rough: 0.7, coat: 0.1 });
  const coal = clay(C.coal, { rough: 0.3, coat: 0.8 });
  const sc = scaffold3(B, { shadow: [0.95, 0.55] });
  B.joint("body", "spin", [0, 0.05, 0]);
  B.mesh("body", geo.sphere(0.56), snow, { p: [0, 0.5, 0], s: [1.02, 0.92, 1], name: "body-shape" });
  B.joint("middle", "body", [0, 0.9, 0]);
  B.mesh("middle", geo.sphere(0.42), snow, { p: [0, 1.12, 0], s: [1, 0.95, 1] });
  for (const y of [1.2, 1.02]) B.mesh("middle", geo.sphere(0.05), coal, { p: [0, y, 0.41] });
  B.mesh("body", geo.sphere(0.05), coal, { p: [0, 0.62, 0.53] });
  // scarf
  B.joint("scarf", "middle", [0, 1.42, 0]);
  B.mesh("scarf", geo.torus(0.3, 0.09), scarf, { p: [0, 1.44, 0], r: [90, 0, 0] });
  B.joint("scarf-tail", "scarf", [0.2, 1.4, 0.24]);
  B.mesh("scarf-tail", geo.box(0.16, 0.4, 0.06, 0.03), scarfD, { p: [0.22, 1.22, 0.3], r: [-10, 0, 8] });
  B.joint("head", "spin", [0, 1.45, 0]);
  B.mesh("head", geo.sphere(0.4), snow, { p: [0, 1.82, 0.02], name: "head-shape" });
  B.joint("hat", "head", [0, 2.12, 0]);
  B.mesh("hat", geo.sphere(0.38, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), beanie, { p: [0, 2.02, 0], s: [1.02, 0.85, 1.02] });
  B.mesh("hat", geo.torus(0.36, 0.06), beanieD, { p: [0, 2.03, 0], r: [90, 0, 0] });
  B.joint("pompom", "hat", [0, 2.34, 0]);
  B.mesh("pompom", geo.sphere(0.1), snowD, { p: [0, 2.38, 0] });
  B.joint("face", "head", [0, 1.8, 0.38]);
  const e = eyes(B, { parent: "face", cx: [-0.15, 0.15], y: 1.9, z: 0.35, rx: 0.12, ry: 0.14, lid: snowD, yaw: 20 });
  B.joint("nose", "face", [0, 1.8, 0.4]);
  B.mesh("nose", geo.cone(0.06, 0.3, 20), carrot, { p: [0, 1.79, 0.55], r: [90, 0, 0] });
  const m = mouth(B, { parent: "face", p: [0, 1.66, 0.39], s: 0.6 });
  const ch = cheeks3(B, "face", [[-0.27, 1.74, 0.3], [0.27, 1.74, 0.3]], 0.07);
  for (const [side, x] of [["left", -0.38], ["right", 0.38]]) {
    const sx = Math.sign(x);
    B.joint(`${side}-arm`, "middle", [x, 1.2, 0]);
    B.mesh(`${side}-arm`, geo.tube([[x, 1.2, 0], [x + sx * 0.12, 1.0, 0.05], [x + sx * 0.22, 0.82, 0.08]], 0.03), twig, { p: [0, 0, 0] });
    B.mesh(`${side}-arm`, geo.tube([[x + sx * 0.18, 0.88, 0.07], [x + sx * 0.3, 0.86, 0.1]], 0.02), twig, { p: [0, 0, 0] });
    B.mesh(`${side}-arm`, geo.tube([[x + sx * 0.2, 0.86, 0.07], [x + sx * 0.22, 0.74, 0.1]], 0.02), twig, { p: [0, 0, 0] });
  }
  const f = fx3(B, {
    sparkles: [[-1.0, 2.3, 0.3, 0.13], [1.0, 2.45, 0.3, 0.1]],
    tear: [-0.2, 1.84, 0.52],
    sweat: [0.45, 2.25, 0.3],
    dots: [[0.55, 2.4, 0.3, 0.05], [0.72, 2.6, 0.3, 0.07], [0.92, 2.85, 0.3, 0.1]],
    z: [0.55, 2.3, 0.3],
    confetti: [0, 2.2, 0.4],
  });
  return { rest: { ...sc.rest, ...e.rest, ...m.rest, ...ch.rest, ...f.rest }, lookScale: e.look };
}
const probe = build(createBuilder("snowman-probe"));

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...probe.rest,
    body: { sx: 1, sy: 1, sz: 1, rz: 0 },
    middle: { rz: 0, x: 0 },
    scarf: { ry: 0 },
    "scarf-tail": { rz: 0, rx: 0 },
    head: { rx: 0, ry: 0, rz: 0, x: 0, y: 0 },
    hat: { rz: 0, y: 0 },
    pompom: { rz: 0, rx: 0 },
    face: { x: 0, y: 0 },
    nose: { rz: 0 },
    "left-arm": { rz: 20, rx: 0, x: 0, y: 0, z: 0 },
    "right-arm": { rz: -20, rx: 0, x: 0, y: 0, z: 0 },
  },
};
const flops = [{ part: "pompom", amp: 10 }, { part: "scarf-tail", amp: 8 }];

const states = {
  ...standardStates3D({
    armsRest: [20, -20],
    armsUp: [-90, 90],
    chin: { part: "right-arm", rx: -60, rz: -10, y: 0.1 },
    wave: { part: "right-arm", rz: 120, swing: -30 },
    flops,
    legs: false,
    hop: 0.28,
    jump: 0.45,
    pose: {
      sad: { hat: { rz: 8 }, nose: { rz: 0 } },
      sleep: { hat: { rz: -10, y: -0.04 } },
      walk: () => ({ body: { rz: 0 } }),
    },
    extra: {
      // the snowballs wobble against each other
      idle: (tl, { P }) => tl.to(P.middle, { rz: 3, duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0),
      happy: (tl, { P }) => tl.to(P.middle, { keyframes: [{ rz: -6, duration: 0.22, ease: "power2.out" }, { rz: 4, duration: 0.22, ease: "sine.inOut" }, { rz: 0, duration: 0.3, ease: "elastic.out(1, 0.45)" }] }, 0.2),
      walk: (tl, { P }) => {
        // the base rolls; the top two balls ride it
        tl.to(P.body, { keyframes: [{ rz: 6, duration: 0.45, ease: "sine.inOut" }, { rz: -6, duration: 0.45, ease: "sine.inOut" }] }, 0);
        tl.to(P.middle, { keyframes: [{ rz: -8, duration: 0.45, ease: "sine.inOut" }, { rz: 8, duration: 0.45, ease: "sine.inOut" }] }, 0);
      },
    },
  }),

  signature: {
    duration: 2.2,
    blink: false,
    pose: { look: [0, -0.3], morph: { mouth: "o" }, parts: {} },
    loop(tl, { P, mouthTo }) {
      // wind up: squash the stack
      tl.to(P.rig, { ...sq3(0.16), duration: 0.22, ease: "power2.in" }, 0);
      // pop: the head flies up and flips, the body springs
      tl.to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.3, ease: "elastic.out(1, 0.45)" }, 0.24);
      tl.to(P.head, { y: 0.75, duration: 0.42, ease: "power2.out" }, 0.24).to(P.head, { y: 0, duration: 0.38, ease: "power2.in" }, 0.66);
      tl.to(P.head, { rx: -360, duration: 0.78, ease: "power1.inOut" }, 0.24).set(P.head, { rx: 0 }, 1.02);
      tl.to(P.hat, { y: 0.08, duration: 0.3, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.3);
      tl.to(P["left-arm"], { rz: -90, duration: 0.25, ease: "back.out(2)" }, 0.3).to(P["left-arm"], { rz: -40, duration: 0.3, ease: "power2.inOut" }, 0.6);
      tl.to(P["right-arm"], { rz: 90, duration: 0.25, ease: "back.out(2)" }, 0.3).to(P["right-arm"], { rz: 40, duration: 0.3, ease: "power2.inOut" }, 0.6);
      // catch: the head lands, everything squashes, a happy grin
      tl.to(P.rig, { ...sq3(0.12), duration: 0.07, ease: "power2.out" }, 1.04).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.45, ease: "elastic.out(1.1, 0.45)" }, 1.11);
      tl.to(P.head, { sy: 0.85, duration: 0.07, ease: "power2.out" }, 1.04).to(P.head, { sy: 1, duration: 0.4, ease: "elastic.out(1.2, 0.4)" }, 1.11);
      tl.to(P.pompom, { keyframes: [{ rz: 30, duration: 0.15, ease: "power2.out" }, { rz: -20, duration: 0.2, ease: "sine.inOut" }, { rz: 0, duration: 0.3, ease: "elastic.out(1, 0.4)" }] }, 1.04);
      tl.to(P["left-arm"], { rz: 20, duration: 0.4, ease: "back.out(1.6)" }, 1.4);
      tl.to(P["right-arm"], { rz: -20, duration: 0.4, ease: "back.out(1.6)" }, 1.4);
      mouthTo(tl, "grin", 1.06, 0.2);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { s: 0.001, duration: 0.12, ease: "power2.in" }, 1.08);
      tl.to([P["left-eye-happy"], P["right-eye-happy"]], { s: 1, duration: 0.2, ease: "back.out(2)" }, 1.12).to([P["left-eye-happy"], P["right-eye-happy"]], { s: 0.001, duration: 0.12, ease: "power2.in" }, 1.9);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { s: 1, duration: 0.18, ease: "back.out(2)" }, 1.92);
      mouthTo(tl, "smile", 1.95, 0.2);
    },
  },

  ...reactions3D({ armsUp: [-130, 130], armsOut: [-50, 50], legs: false, extra: { scared: { hat: { y: 0.06 } } } }),
};

export const snowmanDefinition = {
  name: "snowman",
  label: "Snowman character (3D)",
  build,
  rest,
  states,
  mouthShapes: MOUTH_SHAPES,
  transitionDuration: 0.45,
  lookAnchor: [0, 1.85, 0.42],
  lookTargets: [
    { part: "left-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "right-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "head", ry: 16, rx: 8 },
  ],
  easing: { ...BASE_EASING3, pompom: ["elastic.out(1.2, 0.4)", 1.4], "scarf-tail": ["elastic.out(1, 0.45)", 1.5], middle: ["elastic.out(1, 0.5)", 1.2] },
  landIntro: landIntro3,
  pokeIntro: pokeIntro3,
  onRender: shadowFollows3("rig"),
};

export function createSnowman(container, options = {}) {
  return createCharacter3D(container, snowmanDefinition, options);
}

export default {
  name: "snowman",
  title: "Snowman",
  nickname: "Frost",
  category: "3d",
  tagline: "Jolly, cool-headed, a little fragile",
  create: createSnowman,
  states: [...SNOWMAN_STATES, "signature"],
};
