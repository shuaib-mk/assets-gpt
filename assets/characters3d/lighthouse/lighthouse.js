/**
 * LIGHTHOUSE ("Beacon") - rigged 3D character (Three.js + GSAP), vanilla JS.
 *
 * Design spec
 *   Shapes: a chunky tapered tower of stacked red and white stripe bands with a little
 *           arched door, the face on the wide white top band, a balcony deck with a
 *           railing, a glowing lamp room with window frames, a red dome roof with a gold
 *           finial, stubby white arms, and a slate rock base whose two front rocks are feet.
 *   Palette (3 hues): stripes #FF5A4E / #D93A35 and #FFF6EA / #E9DCCB, lamp #FFD84A
 *           (+ slate rock #7F93A8 / #64788E, blush, ink eyes)
 *   Light: the shared 3D stage; clay material with clearcoat gloss; the lamp and its beam
 *           are emissive; radial contact shadow.
 *   Personality: steady, proud and watchful, the friend who keeps the light on for you.
 *           The lamp breathes softly in idle; the roof wobbles late like a hat.
 *
 * Signature: beacon sweep. Crouches and dims, then stretches up tall and proud as the
 * lamp flares and a beam of light sweeps a full circle around the tower.
 */
import { createCharacter3D } from "../../../src/rig3d/character3d.js";
import { createBuilder, clay, geo, eyes, mouth, cheeks3, fx3, scaffold3, standardStates3D, reactions3D, pokeIntro3, landIntro3, BASE_EASING3, MOUTH_SHAPES, shadowFollows3, sq3 } from "../../../src/rig3d/kit3d.js";

export const LIGHTHOUSE_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = { red: "#FF5A4E", redD: "#D93A35", white: "#FFF6EA", whiteD: "#E9DCCB", lamp: "#FFD84A", beam: "#FFF1A0", rock: "#7F93A8", rockD: "#64788E", door: "#8A3B36" };

// tower radius at height y (tapers toward the top)
const R = (y) => 0.62 - (y - 0.2) * 0.14;
const Y0 = 0.2, Y1 = 1.0, YF = 1.6; // tower foot, body/head seam, top of the face band

function build(B) {
  const red = clay(C.red, { rough: 0.45, coat: 0.6 });
  const redD = clay(C.redD, { rough: 0.5, coat: 0.5 });
  const white = clay(C.white, { rough: 0.45, coat: 0.6 });
  const whiteD = clay(C.whiteD, { rough: 0.5, coat: 0.4 });
  const lamp = clay(C.lamp, { rough: 0.25, coat: 1, emissive: C.lamp, emissiveIntensity: 0.75 });
  const beam = clay(C.beam, { rough: 0.4, coat: 0, emissive: C.beam, emissiveIntensity: 0.85, name: "beam-light" });
  const rock = clay(C.rock, { rough: 0.6, coat: 0.25 });
  const rockD = clay(C.rockD, { rough: 0.65, coat: 0.2 });
  const door = clay(C.door, { rough: 0.5, coat: 0.4 });
  const gold = clay("#FFC800", { rough: 0.3, coat: 0.9 });
  const sc = scaffold3(B, { shadow: [1.0, 0.6] });
  const band = (j, y0, y1, mat, name) => B.mesh(j, geo.cyl(R(y1), R(y0), y1 - y0, 48), mat, { p: [0, (y0 + y1) / 2, 0], name });

  // rock feet (swing in walk)
  for (const [side, x] of [["left", -0.3], ["right", 0.3]]) {
    B.joint(`${side}-leg`, "spin", [x, 0.24, 0.14]);
    B.mesh(`${side}-leg`, geo.sphere(0.2), rockD, { p: [x * 1.12, 0.12, 0.28], s: [1.2, 0.68, 1.05], r: [0, x < 0 ? 18 : -18, 0] });
    B.mesh(`${side}-leg`, geo.sphere(0.08), rock, { p: [x * 1.12 + (x < 0 ? -0.12 : 0.12), 0.19, 0.24], s: [1, 0.75, 1], noHit: true });
  }
  // tower: three bands, the rock mound it stands on, a door
  B.joint("body", "spin", [0, Y0, 0]);
  B.mesh("body", geo.sphere(0.56), rock, { p: [0, 0.16, -0.04], s: [1.22, 0.42, 1.1] });
  B.mesh("body", geo.sphere(0.16), rockD, { p: [-0.5, 0.2, -0.2], s: [1.1, 0.8, 1] });
  B.mesh("body", geo.sphere(0.13), rockD, { p: [0.54, 0.18, -0.16], s: [1.1, 0.8, 1] });
  band("body", Y0, 0.48, red, "body-shape");
  band("body", 0.48, 0.74, white);
  band("body", 0.74, Y1, red);
  B.mesh("body", geo.sphere(R(Y1) - 0.01), red, { p: [0, Y1, 0], s: [1, 0.35, 1] }); // seam filler for head tilts
  B.mesh("body", geo.box(0.22, 0.28, 0.08, 0.05), door, { p: [0, 0.34, R(0.34) - 0.02] });
  B.mesh("body", geo.cyl(0.11, 0.11, 0.08, 24), door, { p: [0, 0.48, R(0.48) - 0.03], r: [90, 0, 0] });
  B.mesh("body", geo.sphere(0.022, 12, 8), gold, { p: [0.06, 0.34, R(0.34) + 0.03] });

  // head: the face band, balcony, lamp room, roof
  B.joint("head", "spin", [0, Y1, 0]);
  band("head", Y1, YF, white, "head-shape");
  band("head", YF, 1.68, red);
  B.mesh("head", geo.cyl(0.54, 0.52, 0.07, 48), redD, { p: [0, 1.715, 0] });
  B.mesh("head", geo.torus(0.5, 0.025), white, { p: [0, 1.86, 0], r: [90, 0, 0] });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    B.mesh("head", geo.cyl(0.018, 0.018, 0.12, 8), white, { p: [Math.sin(a) * 0.5, 1.8, Math.cos(a) * 0.5] });
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    B.mesh("head", geo.box(0.04, 0.34, 0.04, 0.015), redD, { p: [Math.sin(a) * 0.3, 1.92, Math.cos(a) * 0.3], r: [0, (a * 180) / Math.PI, 0] });
  }
  B.mesh("head", geo.cyl(0.34, 0.34, 0.05, 40), redD, { p: [0, 1.76, 0] });
  // lamp: the glowing glass, breathes and flares
  B.joint("lamp", "head", [0, 1.92, 0]);
  B.mesh("lamp", geo.cyl(0.28, 0.28, 0.3, 40), lamp, { p: [0, 1.92, 0], name: "lamp-glass" });
  // beam: a cone of light from the lamp, hidden by scale, sweeps on ry
  B.joint("beam", "head", [0, 1.92, 0]);
  B.mesh("beam", geo.cone(0.34, 1.5, 32), beam, { p: [1.0, 1.92, 0], r: [0, 0, 90], noHit: true, name: "beam-cone" });
  // roof: dome with a finial, wobbles like a hat
  B.joint("roof", "head", [0, 2.08, 0]);
  B.mesh("roof", geo.cyl(0.4, 0.4, 0.06, 40), redD, { p: [0, 2.09, 0] });
  B.mesh("roof", geo.sphere(0.37, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), red, { p: [0, 2.11, 0], s: [1, 0.78, 1] });
  B.mesh("roof", geo.cyl(0.02, 0.03, 0.1, 12), redD, { p: [0, 2.43, 0] });
  B.mesh("roof", geo.sphere(0.065), gold, { p: [0, 2.5, 0] });

  B.joint("face", "head", [0, 1.3, R(1.3)]);
  const e = eyes(B, { parent: "face", cx: [-0.17, 0.17], y: 1.36, z: R(1.36) - 0.04, rx: 0.13, ry: 0.155, lid: whiteD, yaw: 20 });
  const m = mouth(B, { parent: "face", p: [0, 1.13, R(1.13) - 0.01], s: 0.55 });
  const ch = cheeks3(B, "face", [[-0.31, 1.18, 0.36], [0.31, 1.18, 0.36]], 0.07);
  for (const [side, x] of [["left", -0.5], ["right", 0.5]]) {
    B.joint(`${side}-arm`, "spin", [x, 0.9, 0.06]);
    B.mesh(`${side}-arm`, geo.capsule(0.1, 0.16), white, { p: [x * 1.18, 0.76, 0.1], r: [0, 0, x < 0 ? -16 : 16] });
  }
  const f = fx3(B, {
    sparkles: [[-1.05, 2.25, 0.3, 0.13], [1.05, 2.45, 0.3, 0.1]],
    tear: [-0.17, 1.27, 0.55],
    sweat: [0.46, 1.55, 0.4],
    dots: [[0.66, 1.98, 0.3, 0.05], [0.84, 2.18, 0.3, 0.07], [1.04, 2.42, 0.3, 0.1]],
    z: [0.66, 2.02, 0.3],
    confetti: [0, 2.1, 0.4],
  });
  return { rest: { ...sc.rest, ...e.rest, ...m.rest, ...ch.rest, ...f.rest }, lookScale: e.look };
}
const probe = build(createBuilder("lighthouse-probe"));

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...probe.rest,
    body: { sx: 1, sy: 1, sz: 1 },
    head: { rx: 0, ry: 0, rz: 0, y: 0 },
    face: { x: 0, y: 0 },
    lamp: { s: 1 },
    beam: { s: 0.001, ry: 0 },
    roof: { rz: 0, rx: 0, y: 0 },
    "left-arm": { rz: 0, rx: 0, ry: 0, x: 0, y: 0, z: 0 },
    "right-arm": { rz: 0, rx: 0, ry: 0, x: 0, y: 0, z: 0 },
    "left-leg": { rx: 0, y: 0 },
    "right-leg": { rx: 0, y: 0 },
  },
};

const eyeSwap = (tl, P, from, to, t, d = 0.12) => {
  tl.to([P[`left-eye-${from}`], P[`right-eye-${from}`]], { s: 0.001, duration: d, ease: "power2.in" }, t);
  tl.to([P[`left-eye-${to}`], P[`right-eye-${to}`]], { s: 1, duration: d + 0.06, ease: "back.out(2)" }, t + 0.03);
};

const states = {
  ...standardStates3D({
    armsRest: [0, 0],
    armsUp: [-120, 120],
    chin: { part: "right-arm", rx: -50, rz: -30, y: 0.08 },
    wave: { part: "right-arm", rz: 125, swing: -30 },
    flops: [{ part: "roof", amp: 4 }],
    hop: 0.24,
    jump: 0.4,
    pose: {
      happy: { lamp: { s: 1.1 } },
      celebrate: { lamp: { s: 1.15 } },
      sad: { lamp: { s: 0.86 }, roof: { rz: 7 } },
      sleep: { lamp: { s: 0.82 }, roof: { rz: -6, y: -0.02 } },
    },
    extra: {
      // the lamp breathes
      idle: (tl, { P }) => tl.to(P.lamp, { s: 1.06, duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0),
      happy: (tl, { P }) => tl.to(P.lamp, { s: 1.22, duration: 0.15, yoyo: true, repeat: 1, ease: "power2.out" }, 0.62),
      sleep: (tl, { P }) => tl.to(P.lamp, { s: 0.88, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0),
    },
  }),

  signature: {
    duration: 2.4,
    blink: false,
    track: false,
    pose: { look: [0, 0], parts: {} },
    loop(tl, { P, mouthTo }) {
      const arms = [P["left-arm"], P["right-arm"]];
      // wind up: crouch, the lamp dims, a little intake of breath
      tl.to(P.rig, { ...sq3(0.12), duration: 0.25, ease: "power2.in" }, 0);
      tl.to(P.lamp, { s: 0.8, duration: 0.25, ease: "power2.in" }, 0);
      tl.to(P["left-arm"], { rz: 14, duration: 0.25, ease: "power2.in" }, 0);
      tl.to(P["right-arm"], { rz: -14, duration: 0.25, ease: "power2.in" }, 0);
      mouthTo(tl, "o", 0, 0.14);
      // stretch tall and proud: the lamp flares, the beam switches on
      tl.to(P.rig, { ...sq3(-0.14), duration: 0.24, ease: "back.out(2.2)" }, 0.25);
      tl.to(P.lamp, { s: 1.4, duration: 0.16, ease: "back.out(3)" }, 0.26).to(P.lamp, { s: 1.15, duration: 0.25, ease: "power2.out" }, 0.42);
      tl.to(P.beam, { s: 1, duration: 0.22, ease: "back.out(2)" }, 0.3);
      tl.to(P.roof, { keyframes: [{ rz: 10, duration: 0.15, ease: "power2.out" }, { rz: -6, duration: 0.2, ease: "sine.inOut" }, { rz: 0, duration: 0.35, ease: "elastic.out(1, 0.4)" }] }, 0.26);
      tl.to(P["left-arm"], { rz: -110, duration: 0.3, ease: "back.out(2)" }, 0.28);
      tl.to(P["right-arm"], { rz: 110, duration: 0.3, ease: "back.out(2)" }, 0.28);
      mouthTo(tl, "grin", 0.3, 0.14);
      eyeSwap(tl, P, "open", "happy", 0.3);
      // the sweep: one full circle, the tower holds its proud stretch with a gentle sway
      tl.to(P.beam, { ry: -360, duration: 1.4, ease: "power1.inOut" }, 0.42).set(P.beam, { ry: 0 }, 1.82);
      tl.to(P.rig, { keyframes: [{ sy: 1.1, duration: 0.45, ease: "sine.inOut" }, { sy: 1.14, duration: 0.45, ease: "sine.inOut" }] }, 0.5);
      tl.to(arms, { rx: -12, duration: 0.35, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.6);
      // beam off, settle with a squash and a happy grin
      tl.to(P.beam, { s: 0.001, duration: 0.15, ease: "power2.in" }, 1.84);
      tl.to(P.lamp, { s: 1, duration: 0.3, ease: "power2.out" }, 1.8);
      tl.to(P.rig, { ...sq3(0.1), duration: 0.1, ease: "power2.out" }, 1.82).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.45, ease: "elastic.out(1.1, 0.45)" }, 1.92);
      tl.to(P["left-arm"], { rz: 0, duration: 0.35, ease: "back.out(1.6)" }, 1.86);
      tl.to(P["right-arm"], { rz: 0, duration: 0.35, ease: "back.out(1.6)" }, 1.86);
      tl.to(P.roof, { keyframes: [{ rz: -8, duration: 0.12, ease: "power2.out" }, { rz: 4, duration: 0.15, ease: "sine.inOut" }, { rz: 0, duration: 0.2, ease: "sine.out" }] }, 1.84);
      eyeSwap(tl, P, "happy", "open", 2.12);
      mouthTo(tl, "smile", 2.1, 0.2);
      tl.to([P["sparkle-1"], P["sparkle-2"]], { s: 1, duration: 0.18, ease: "back.out(2)" }, 1.86).to([P["sparkle-1"], P["sparkle-2"]], { s: 0.001, duration: 0.15, ease: "power2.in" }, 2.2);
    },
  },

  ...reactions3D({ armsUp: [-140, 140], armsOut: [-60, 60], extra: { scared: { lamp: { s: 1.3 } } } }),
};

export const lighthouseDefinition = {
  name: "lighthouse",
  label: "Lighthouse character (3D)",
  build,
  rest,
  states,
  mouthShapes: MOUTH_SHAPES,
  transitionDuration: 0.45,
  lookAnchor: [0, 1.36, R(1.36) + 0.06],
  lookTargets: [
    { part: "left-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "right-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "head", ry: 18, rx: 6 },
  ],
  easing: { ...BASE_EASING3, roof: ["elastic.out(1.2, 0.4)", 1.3], lamp: ["back.out(2)", 0.8] },
  landIntro: landIntro3,
  pokeIntro: pokeIntro3,
  onRender: shadowFollows3("rig"),
};

export function createLighthouse(container, options = {}) {
  return createCharacter3D(container, lighthouseDefinition, options);
}

export default {
  name: "lighthouse",
  title: "Lighthouse",
  nickname: "Beacon",
  category: "3d",
  tagline: "Steady and proud, always keeps the light on",
  create: createLighthouse,
  states: [...LIGHTHOUSE_STATES, "signature"],
};
