/**
 * TOASTER ("Crumbs") - rigged 3D character (Three.js + GSAP), vanilla JS.
 *
 * Design spec
 *   Shapes: a chunky rounded mint box with the face on the front, a chrome base plate,
 *           two chrome-rimmed slots on top with a slice of toast in each (crust lobes on
 *           top), a chrome push lever in a groove on the right side, stubby mint arms and
 *           round chrome feet.
 *   Palette (3 hues): shell #8EDDC0 / #5FBF9C, toast #F7CD84 / #C9803F,
 *           chrome #EEF2F5 / #B8C3CC (+ blush, ink eyes and slots; heat glow FX orange)
 *   Light: the shared 3D stage; clay material with clearcoat gloss; radial contact shadow.
 *   Personality: an eager early riser, warm-hearted and a bit jumpy. The toast slices
 *           jiggle loose in their slots and sink when it is glum.
 *
 * Signature: toast pop. Pushes the lever down, shakes and heats up, then both slices
 * shoot out flipping; one drops straight back in, the other cartwheels and lands late.
 */
import { createCharacter3D } from "../../../src/rig3d/character3d.js";
import { createBuilder, clay, geo, eyes, mouth, cheeks3, fx3, scaffold3, standardStates3D, reactions3D, pokeIntro3, landIntro3, BASE_EASING3, MOUTH_SHAPES, shadowFollows3, sq3, FX3 } from "../../../src/rig3d/kit3d.js";

export const TOASTER_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = { shell: "#8EDDC0", shellD: "#5FBF9C", bread: "#F7CD84", crust: "#C9803F", chrome: "#EEF2F5", chromeD: "#B8C3CC", slot: "#3E4A55" };
const TOP = 1.5; // top of the shell
const SLOTS = [["toast-1", 0.15], ["toast-2", -0.15]]; // front, back

function build(B) {
  const shell = clay(C.shell, { rough: 0.4, coat: 0.7 });
  const shellD = clay(C.shellD, { rough: 0.45, coat: 0.5 });
  const bread = clay(C.bread, { rough: 0.7, coat: 0.1 });
  const crust = clay(C.crust, { rough: 0.6, coat: 0.2 });
  const chrome = clay(C.chrome, { rough: 0.2, coat: 1 });
  const chromeD = clay(C.chromeD, { rough: 0.3, coat: 0.9 });
  const slot = clay(C.slot, { rough: 0.5, coat: 0.3 });
  const heat = clay(FX3.orange, { rough: 0.3, coat: 0.6, emissive: FX3.orange, emissiveIntensity: 0.8, name: "fx-heat" });
  const sc = scaffold3(B, { shadow: [1.05, 0.62] });
  B.joint("body", "spin", [0, 0.22, 0]);
  B.mesh("body", geo.box(1.32, 0.16, 0.86, 0.07), chromeD, { p: [0, 0.3, 0], name: "body-shape" });
  for (const [side, x] of [["left", -0.4], ["right", 0.4]]) {
    B.joint(`${side}-leg`, "body", [x, 0.22, 0.04]);
    B.mesh(`${side}-leg`, geo.sphere(0.14), chrome, { p: [x, 0.13, 0.08], s: [1.2, 0.75, 1.4] });
  }
  // the head is the whole box, rocking on its base plate
  B.joint("head", "body", [0, 0.36, 0]);
  B.mesh("head", geo.box(1.4, 1.12, 0.9, 0.26), shell, { p: [0, 0.94, 0], name: "head-shape" });
  for (const [, z] of SLOTS) {
    B.mesh("head", geo.box(0.98, 0.05, 0.22, 0.025), chrome, { p: [0, TOP - 0.005, z] });
    B.mesh("head", geo.box(0.88, 0.05, 0.12, 0.024), slot, { p: [0, TOP + 0.01, z] });
  }
  // lever groove on the right side
  B.mesh("head", geo.box(0.05, 0.6, 0.09, 0.024), slot, { p: [0.7, 1.06, -0.2] });
  B.joint("lever", "head", [0.72, 1.3, -0.2]);
  B.mesh("lever", geo.box(0.22, 0.1, 0.15, 0.045), chrome, { p: [0.81, 1.3, -0.2] });
  // toast, one slice per slot, pivoting at the slot mouth
  for (const [n, z] of SLOTS) {
    B.joint(n, "head", [0, TOP, z]);
    B.mesh(n, geo.box(0.74, 0.58, 0.1, 0.04), crust, { p: [0, 1.42, z] });
    B.mesh(n, geo.box(0.64, 0.5, 0.115, 0.04), bread, { p: [0, 1.4, z] });
    for (const sx of [-1, 1]) {
      B.mesh(n, geo.sphere(0.2), crust, { p: [sx * 0.19, 1.68, z], s: [1, 0.7, 0.25] });
      B.mesh(n, geo.sphere(0.16), bread, { p: [sx * 0.17, 1.66, z], s: [1, 0.7, 0.36] });
    }
    // heat glow strip in the slot (signature only)
    const g = n.replace("toast", "glow");
    B.joint(g, "head", [0, TOP + 0.02, z]);
    B.mesh(g, geo.box(0.84, 0.04, 0.1, 0.02), heat, { p: [0, TOP + 0.03, z] });
  }
  // heat shimmer above the box (signature only)
  [-0.56, 0.56].forEach((x, i) => {
    B.joint(`heat-${i + 1}`, "head", [x, 1.62, 0]);
    B.mesh(`heat-${i + 1}`, geo.tube([[x, 1.58, 0], [x + 0.05, 1.68, 0], [x - 0.05, 1.78, 0], [x + 0.05, 1.88, 0], [x, 1.96, 0]], 0.026), heat, { p: [0, 0, 0] });
  });
  B.joint("face", "head", [0, 1.0, 0.45]);
  const e = eyes(B, { parent: "face", cx: [-0.24, 0.24], y: 1.08, z: 0.43, rx: 0.15, ry: 0.18, lid: shell, yaw: 6 });
  const m = mouth(B, { parent: "face", p: [0, 0.8, 0.455], s: 0.5 });
  const ch = cheeks3(B, "face", [[-0.43, 0.86, 0.45], [0.43, 0.86, 0.45]], 0.085);
  for (const [side, x] of [["left", -0.7], ["right", 0.7]]) {
    B.joint(`${side}-arm`, "head", [x, 0.84, 0.08]);
    B.mesh(`${side}-arm`, geo.capsule(0.085, 0.2), shellD, { p: [x * 1.12, 0.67, 0.1], r: [0, 0, x < 0 ? -14 : 14] });
  }
  const f = fx3(B, {
    sparkles: [[-1.1, 1.95, 0.3, 0.12], [1.1, 2.1, 0.3, 0.1]],
    tear: [-0.24, 0.92, 0.52],
    sweat: [0.6, 1.6, 0.5],
    dots: [[0.72, 1.8, 0.3, 0.05], [0.9, 2.0, 0.3, 0.07], [1.1, 2.25, 0.3, 0.1]],
    z: [0.66, 1.85, 0.3],
    confetti: [0, 1.85, 0.4],
    dropParent: "face",
  });
  return { rest: { ...sc.rest, ...e.rest, ...m.rest, ...ch.rest, ...f.rest }, lookScale: e.look };
}
const probe = build(createBuilder("toaster-probe"));

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...probe.rest,
    body: { sx: 1, sy: 1, sz: 1 },
    head: { rx: 0, ry: 0, rz: 0, y: 0, sy: 1 },
    face: { x: 0, y: 0 },
    lever: { y: 0 },
    "toast-1": { x: 0, y: 0, rx: 0, rz: 0 },
    "toast-2": { x: 0, y: 0, rx: 0, rz: 0 },
    "glow-1": { s: 0.001 },
    "glow-2": { s: 0.001 },
    "heat-1": { s: 0.001, y: 0, rz: 0 },
    "heat-2": { s: 0.001, y: 0, rz: 0 },
    "left-arm": { rz: 0, rx: 0 },
    "right-arm": { rz: 0, rx: 0 },
    "left-leg": { rx: 0, y: 0 },
    "right-leg": { rx: 0, y: 0 },
  },
};
const toasts = (P) => [P["toast-1"], P["toast-2"]];

const states = {
  ...standardStates3D({
    armsRest: [0, 0],
    armsUp: [-120, 120],
    chin: { part: "right-arm", rx: -60, rz: -40, y: 0.06 },
    wave: { part: "right-arm", rz: 125, swing: -30 },
    flops: [{ part: "toast-1", amp: 3 }, { part: "toast-2", amp: -3 }],
    hop: 0.3,
    jump: 0.5,
    pose: {
      sad: { "toast-1": { y: -0.14 }, "toast-2": { y: -0.14 }, lever: { y: -0.12 } },
      sleep: { "toast-1": { y: -0.16 }, "toast-2": { y: -0.16 } },
      celebrate: { "toast-1": { y: 0.06 }, "toast-2": { y: 0.06 } },
    },
    extra: {
      // a slice peeks up now and then
      idle: (tl, { P }) => {
        tl.to(P["toast-2"], { y: 0.09, duration: 0.14, yoyo: true, repeat: 1, ease: "power2.out" }, 2.4);
        tl.to(P["toast-1"], { y: 0.06, duration: 0.12, yoyo: true, repeat: 1, ease: "power2.out" }, 2.62);
      },
      happy: (tl, { P }) => {
        tl.to(P["toast-1"], { y: 0.16, duration: 0.16, yoyo: true, repeat: 1, ease: "power2.out" }, 0.14);
        tl.to(P["toast-2"], { y: 0.2, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out" }, 0.18);
      },
      celebrate: (tl, { P }) => {
        tl.to(P["toast-1"], { y: 0.36, duration: 0.3, yoyo: true, repeat: 1, ease: "power2.out" }, 0.3);
        tl.to(P["toast-2"], { y: 0.46, duration: 0.34, yoyo: true, repeat: 1, ease: "power2.out" }, 0.34);
      },
      thinking: (tl, { P }) => tl.to(P.lever, { y: -0.06, duration: 0.12, yoyo: true, repeat: 3, ease: "sine.inOut" }, 1.6),
      walk: (tl, { P }) => tl.to(toasts(P), { y: 0.04, duration: 0.225, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0),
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
      const glow = [P["glow-1"], P["glow-2"]];
      const heat = [P["heat-1"], P["heat-2"]];
      // reach for the lever
      tl.to(R, { rz: 150, rx: 25, duration: 0.22, ease: "back.out(1.6)" }, 0);
      tl.to(look, { x: 0.55, y: -0.4, duration: 0.2, ease: "power2.out" }, 0);
      mouthTo(tl, "hmm", 0, 0.15);
      // push it down: the toast sinks, the box squashes
      tl.to(P.lever, { y: -0.42, duration: 0.16, ease: "power3.in" }, 0.24);
      tl.to(R, { rz: 70, rx: 10, duration: 0.16, ease: "power3.in" }, 0.24).to(R, { rz: 0, rx: 0, duration: 0.3, ease: "back.out(2)" }, 0.44);
      tl.to(toasts(P), { y: -0.3, duration: 0.16, ease: "power3.in" }, 0.26);
      tl.to(P.rig, { ...sq3(0.1), duration: 0.12, ease: "power2.out" }, 0.38).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.3, ease: "elastic.out(1, 0.5)" }, 0.5);
      tl.to(look, { x: 0, y: 0, duration: 0.2, ease: "power2.inOut" }, 0.4);
      // heat up: glowing slots, shimmer, blushing cheeks, rattling box
      tl.to(glow, { s: 1, duration: 0.2, ease: "back.out(2)" }, 0.45).to(glow, { s: 0.001, duration: 0.1, ease: "power2.in" }, 1.36);
      tl.to(heat, { s: 1, duration: 0.25, ease: "back.out(2)" }, 0.55);
      tl.to(heat, { y: 0.14, duration: 0.8, ease: "sine.out" }, 0.55);
      tl.to(heat, { rz: 6, duration: 0.1, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0.55);
      tl.to(heat, { s: 0.001, duration: 0.12, ease: "power2.in" }, 1.36).set(heat, { y: 0 }, 1.5);
      tl.to(cheeks, { s: 1.6, duration: 0.4, ease: "power2.out" }, 0.55).to(cheeks, { s: 0.9, duration: 0.5, ease: "power2.inOut" }, 2.2);
      tl.to(open, { s: 1.12, duration: 0.2, ease: "back.out(2)" }, 0.6);
      tl.to(pupils, { s: 0.7, duration: 0.2, ease: "power2.out" }, 0.6);
      mouthTo(tl, "scared", 0.6, 0.15);
      tl.to(P.spin, { rz: 2.5, duration: 0.05, yoyo: true, repeat: 9, ease: "sine.inOut" }, 0.7);
      tl.to(P.head, { sy: 0.97, duration: 0.06, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.75);
      // anticipation, then POP
      tl.to(P.rig, { ...sq3(0.16), duration: 0.16, ease: "power2.in" }, 1.2);
      tl.to(P.lever, { y: 0, duration: 0.12, ease: "back.out(3)" }, 1.36);
      tl.to(P.rig, { ...sq3(-0.14), duration: 0.1, ease: "power3.out" }, 1.36).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.45, ease: "elastic.out(1.1, 0.45)" }, 1.46);
      tl.to(P.rig, { y: 0.14, duration: 0.14, ease: "power2.out" }, 1.36).to(P.rig, { y: 0, duration: 0.14, ease: "power2.in" }, 1.5);
      mouthTo(tl, "open", 1.36, 0.12);
      tl.to(look, { y: -0.95, duration: 0.2, ease: "power2.out" }, 1.38);
      // front slice: straight up, one forward flip, back into its slot
      const t1 = P["toast-1"];
      tl.to(t1, { y: 0.95, duration: 0.36, ease: "power2.out" }, 1.36).to(t1, { y: 0, duration: 0.32, ease: "power2.in" }, 1.72);
      tl.to(t1, { rx: -360, duration: 0.6, ease: "power1.inOut" }, 1.38).set(t1, { rx: 0 }, 1.98);
      // back slice: higher, cartwheeling out to the left and back
      const t2 = P["toast-2"];
      tl.to(t2, { y: 1.15, duration: 0.46, ease: "power2.out" }, 1.36).to(t2, { y: 0, duration: 0.44, ease: "power2.in" }, 1.82);
      tl.to(t2, { keyframes: [{ x: -0.42, duration: 0.46, ease: "sine.out" }, { x: 0, duration: 0.4, ease: "sine.inOut" }] }, 1.36);
      tl.to(t2, { rz: 360, duration: 0.66, ease: "power1.inOut" }, 1.38).set(t2, { rz: 0 }, 2.04);
      tl.to(look, { x: -0.5, y: -0.8, duration: 0.25, ease: "power2.inOut" }, 1.68).to(look, { x: 0, y: 0, duration: 0.3, ease: "power2.inOut" }, 2.2);
      tl.to(open, { s: 1, duration: 0.2, ease: "power2.out" }, 1.5);
      tl.to(pupils, { s: 1, duration: 0.2, ease: "power2.out" }, 1.5);
      // landings: a bump for each slice, then a happy grin
      tl.to(P.head, { sy: 0.94, duration: 0.06, ease: "power2.out" }, 2.04).to(P.head, { sy: 1, duration: 0.3, ease: "elastic.out(1.2, 0.4)" }, 2.1);
      tl.to(P.rig, { ...sq3(0.1), duration: 0.07, ease: "power2.out" }, 2.26).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.4, ease: "elastic.out(1.1, 0.45)" }, 2.33);
      tl.to(L, { rz: -110, duration: 0.2, ease: "back.out(2)" }, 2.26).to(L, { rz: 0, duration: 0.3, ease: "back.out(1.6)" }, 2.46);
      tl.to(R, { rz: 110, duration: 0.2, ease: "back.out(2)" }, 2.26).to(R, { rz: 0, duration: 0.3, ease: "back.out(1.6)" }, 2.46);
      tl.to(open, { s: 0.001, duration: 0.1, ease: "power2.in" }, 2.26);
      tl.to(happy, { s: 1, duration: 0.16, ease: "back.out(2)" }, 2.3).to(happy, { s: 0.001, duration: 0.1, ease: "power2.in" }, 2.6);
      tl.to(open, { s: 1, duration: 0.12, ease: "back.out(2)" }, 2.64);
      mouthTo(tl, "grin", 2.28, 0.14);
      mouthTo(tl, "smile", 2.56, 0.2);
      tl.to([P["sparkle-1"], P["sparkle-2"]], { s: 1, duration: 0.16, ease: "back.out(2)" }, 2.3).to([P["sparkle-1"], P["sparkle-2"]], { s: 0.001, duration: 0.14, ease: "power2.in" }, 2.6);
    },
  },

  ...reactions3D({ armsUp: [-140, 140], armsOut: [-60, 60], extra: { scared: { "toast-1": { y: 0.12 }, "toast-2": { y: 0.18 } } } }),
};

export const toasterDefinition = {
  name: "toaster",
  label: "Toaster character (3D)",
  build,
  rest,
  states,
  mouthShapes: MOUTH_SHAPES,
  transitionDuration: 0.45,
  lookAnchor: [0, 1.08, 0.55],
  lookTargets: [
    { part: "left-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "right-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "head", ry: 14, rx: 5 },
  ],
  easing: { ...BASE_EASING3, "toast-1": ["elastic.out(1.2, 0.4)", 1.3], "toast-2": ["elastic.out(1.2, 0.4)", 1.4], lever: ["back.out(2)", 1] },
  landIntro: landIntro3,
  pokeIntro: pokeIntro3,
  onRender: shadowFollows3("rig"),
};

export function createToaster(container, options = {}) {
  return createCharacter3D(container, toasterDefinition, options);
}

export default {
  name: "toaster",
  title: "Toaster",
  nickname: "Crumbs",
  category: "3d",
  tagline: "An eager early riser with a warm heart",
  create: createToaster,
  states: [...TOASTER_STATES, "signature"],
};
