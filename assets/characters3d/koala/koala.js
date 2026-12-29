/**
 * KOALA ("Gumleaf") - rigged 3D character (Three.js + GSAP), vanilla JS.
 *
 * Design spec
 *   Shapes: a wide round head with two huge round ears trimmed in a fringe of cream fluff,
 *           a big glossy spoon-shaped nose down the middle of the face, a cream chin, a
 *           pear body with a cream chest, short arms with dark palms, stubby legs. No tail.
 *   Palette (3 hues): fur #9DA7B3 / #7E8894, fluff cream #F4EEE6, eucalyptus #8CC2A0 / #5E9C78
 *           (+ blush, ink eyes and nose)
 *   Light: the shared 3D stage; clay material with clearcoat gloss; radial contact shadow.
 *   Personality: sleepy, slow, perfectly content. Everything happens at half speed; the
 *           big ears wobble a beat behind the head and the nose twitches when it smells food.
 *
 * Signature: eucalyptus munch. Pulls a eucalyptus sprig from behind its back, munches it
 * with puffing cheeks, gulps with a hop, then sways in a sleepy, contented daze.
 */
import { createCharacter3D } from "../../../src/rig3d/character3d.js";
import { createBuilder, clay, geo, eyes, mouth, cheeks3, fx3, scaffold3, standardStates3D, reactions3D, pokeIntro3, landIntro3, BASE_EASING3, MOUTH_SHAPES, shadowFollows3, sq3 } from "../../../src/rig3d/kit3d.js";

export const KOALA_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = { fur: "#9DA7B3", furD: "#7E8894", fluff: "#F4EEE6", leaf: "#8CC2A0", leafD: "#5E9C78", nose: "#2F3540" };

function build(B) {
  const fur = clay(C.fur, { rough: 0.5, coat: 0.45 });
  const furD = clay(C.furD, { rough: 0.55, coat: 0.35 });
  const fluff = clay(C.fluff, { rough: 0.6, coat: 0.2 });
  const nose = clay(C.nose, { rough: 0.15, coat: 1 });
  const leaf = clay(C.leaf, { rough: 0.45, coat: 0.5 });
  const leafD = clay(C.leafD, { rough: 0.5, coat: 0.4 });
  const sc = scaffold3(B, { shadow: [1.0, 0.56] });
  for (const [side, x] of [["left", -0.3], ["right", 0.3]]) {
    B.joint(`${side}-leg`, "spin", [x, 0.4, 0]);
    B.mesh(`${side}-leg`, geo.capsule(0.17, 0.12), fur, { p: [x, 0.25, 0.04] });
    B.mesh(`${side}-leg`, geo.sphere(0.19), furD, { p: [x, 0.09, 0.1], s: [1, 0.55, 1.2] });
    B.mesh(`${side}-leg`, geo.sphere(0.09), nose, { p: [x, 0.09, 0.3], s: [1, 0.7, 0.35] });
  }
  B.joint("body", "spin", [0, 0.2, 0]);
  B.mesh("body", geo.sphere(0.66), fur, { p: [0, 0.8, 0], s: [1, 0.95, 0.88], name: "body-shape" });
  B.mesh("body", geo.sphere(0.44), fluff, { p: [0, 0.74, 0.36], s: [1, 1.05, 0.5] });

  B.joint("head", "spin", [0, 1.2, 0]);
  B.mesh("head", geo.sphere(0.66), fur, { p: [0, 1.7, 0], s: [1.14, 0.92, 0.94], name: "head-shape" });
  // the big fluffy ears: grey disc, cream inner fluff, a fringe of cream puffs round the rim
  for (const [side, sx] of [["left", -1], ["right", 1]]) {
    const cx = 0.8 * sx, cy = 1.98;
    B.joint(`${side}-ear`, "head", [0.56 * sx, 1.9, -0.04]);
    B.mesh(`${side}-ear`, geo.sphere(0.3), fur, { p: [cx, cy, -0.06], s: [1, 1, 0.5] });
    B.mesh(`${side}-ear`, geo.sphere(0.19), fluff, { p: [cx + 0.02 * sx, cy - 0.02, 0.05], s: [1, 1, 0.4], noHit: true });
    for (let k = 0; k < 11; k++) {
      const a = ((-75 + k * 23) * Math.PI) / 180;
      const r = 0.11 + (k % 2) * 0.025;
      B.mesh(`${side}-ear`, geo.sphere(r, 20, 14), fluff, { p: [cx + Math.cos(a) * 0.28 * sx, cy + Math.sin(a) * 0.28, -0.02], s: [1, 1, 0.75], noHit: true });
    }
  }
  B.joint("face", "head", [0, 1.68, 0.6]);
  B.mesh("face", geo.sphere(0.22), fluff, { p: [0, 1.3, 0.44], s: [1.3, 0.62, 0.6] }); // cream chin
  const e = eyes(B, { parent: "face", cx: [-0.31, 0.31], y: 1.84, z: 0.54, rx: 0.13, ry: 0.16, lid: fur, yaw: 22 });
  // the big spoon nose
  B.joint("nose", "face", [0, 1.62, 0.64]);
  B.mesh("nose", geo.sphere(0.2), nose, { p: [0, 1.58, 0.6], s: [0.85, 1.02, 0.66], name: "nose-shape" });
  B.mesh("nose", geo.sphere(0.032, 14, 10), clay("#FFFFFF", { rough: 0.1 }), { p: [-0.065, 1.68, 0.71], s: [1, 1.4, 0.6], noHit: true });
  const m = mouth(B, { parent: "face", p: [0, 1.31, 0.57], s: 0.55 });
  const ch = cheeks3(B, "face", [[-0.5, 1.52, 0.42], [0.5, 1.52, 0.42]], 0.1);
  for (const [side, x] of [["left", -0.6], ["right", 0.6]]) {
    B.joint(`${side}-arm`, "spin", [x, 1.08, 0.08]);
    B.mesh(`${side}-arm`, geo.capsule(0.15, 0.28), fur, { p: [x * 1.06, 0.84, 0.12] });
    B.mesh(`${side}-arm`, geo.sphere(0.16), furD, { p: [x * 1.08, 0.65, 0.16] });
    B.mesh(`${side}-arm`, geo.sphere(0.075), nose, { p: [x * 1.08, 0.63, 0.29], s: [1, 1, 0.4] });
  }
  // eucalyptus sprig (hidden until the signature): its stem end sits in the mouth and the
  // leaves fan out to the right, flat to the camera; it shrinks into the mouth bite by bite.
  const base = [0.05, 1.31, 0.68];
  B.joint("leaf", "head", base);
  B.mesh("leaf", geo.tube([base, [0.18, 1.27, 0.72], [0.34, 1.2, 0.74]], 0.018), leafD, { p: [0, 0, 0] });
  B.mesh("leaf", geo.sphere(1, 24, 12), leaf, { p: [0.47, 1.14, 0.76], s: [0.19, 0.075, 0.018], r: [0, 0, -22] });
  B.mesh("leaf", geo.sphere(1, 24, 12), leafD, { p: [0.31, 1.33, 0.74], s: [0.15, 0.06, 0.016], r: [0, 0, 32] });
  B.mesh("leaf", geo.sphere(1, 24, 12), leaf, { p: [0.29, 1.07, 0.76], s: [0.14, 0.055, 0.016], r: [0, 0, -60] });
  for (const [x, y, rz] of [[0.47, 1.14, -22], [0.31, 1.33, 32]]) B.mesh("leaf", geo.capsule(0.006, 0.2), leafD, { p: [x, y, 0.78], r: [0, 0, rz + 90], noHit: true });
  const f = fx3(B, {
    sparkles: [[-1.25, 2.3, 0.3, 0.13], [1.25, 2.45, 0.3, 0.1]],
    tear: [-0.31, 1.66, 0.7],
    sweat: [0.5, 2.25, 0.45],
    dots: [[0.75, 2.45, 0.3, 0.05], [0.92, 2.65, 0.3, 0.07], [1.12, 2.9, 0.3, 0.1]],
    z: [0.72, 2.4, 0.3],
    confetti: [0, 2.1, 0.4],
  });
  return { rest: { ...sc.rest, ...e.rest, ...m.rest, ...ch.rest, ...f.rest, leaf: { s: 0.001, x: 0, y: 0, z: 0 } }, lookScale: e.look };
}
const probe = build(createBuilder("koala-probe"));

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...probe.rest,
    body: { sx: 1, sy: 1, sz: 1 },
    head: { rx: 0, ry: 0, rz: 0, y: 0, sx: 1 },
    face: { x: 0, y: 0 },
    nose: { sx: 1, sy: 1, y: 0 },
    "left-ear": { rz: 0, rx: 0 },
    "right-ear": { rz: 0, rx: 0 },
    "left-arm": { rz: -8, rx: 0, ry: 0, x: 0, y: 0, z: 0 },
    "right-arm": { rz: 8, rx: 0, ry: 0, x: 0, y: 0, z: 0 },
    "left-leg": { rx: 0, y: 0 },
    "right-leg": { rx: 0, y: 0 },
  },
};
const ears = (rz) => ({ "left-ear": { rz }, "right-ear": { rz: -rz } });
/** Nose twitch: a quick sniff-sniff. */
const twitch = (tl, P, t0) => tl.to(P.nose, { keyframes: [{ sy: 0.9, sx: 1.06, y: 0.01, duration: 0.07 }, { sy: 1, sx: 1, y: 0, duration: 0.08 }, { sy: 0.9, sx: 1.06, y: 0.01, duration: 0.07 }, { sy: 1, sx: 1, y: 0, duration: 0.12 }] }, t0);

const states = {
  ...standardStates3D({
    armsRest: [-8, 8],
    armsUp: [-140, 140],
    chin: { part: "right-arm", rx: -78, rz: -38, y: 0.02 },
    wave: { part: "right-arm", rz: 150, swing: -30 },
    flops: [{ part: "left-ear", amp: 5 }, { part: "right-ear", amp: -5 }],
    hop: 0.28,
    jump: 0.26,
    pose: {
      sad: ears(24),
      sleep: { ...ears(14), head: { rx: 14, rz: 10, y: -0.05 } },
      thinking: ears(-6),
    },
    extra: {
      idle: (tl, { P }) => {
        twitch(tl, P, 0.3);
        twitch(tl, P, 2.5);
        tl.to(P["left-ear"], { keyframes: [{ rz: -12, duration: 0.08 }, { rz: 0, duration: 0.5, ease: "elastic.out(1.2, 0.4)" }] }, 1.2);
        tl.to(P["right-ear"], { keyframes: [{ rz: 12, duration: 0.08 }, { rz: 0, duration: 0.5, ease: "elastic.out(1.2, 0.4)" }] }, 2.0);
      },
      thinking: (tl, { P }) => twitch(tl, P, 0.7),
    },
  }),

  signature: {
    duration: 3.2,
    blink: false,
    track: false,
    pose: { look: [0, 0], parts: {} },
    loop(tl, { P, look, mouthTo }) {
      const L = P["left-arm"], R = P["right-arm"];
      const open = [P["left-eye-open"], P["right-eye-open"]], happy = [P["left-eye-happy"], P["right-eye-happy"]], closed = [P["left-eye-closed"], P["right-eye-closed"]];
      const cheeks = [P["left-cheek"], P["right-cheek"]];
      // sniff, glance aside, reach behind the back (a little crouch of anticipation)
      twitch(tl, P, 0);
      tl.to(look, { x: 0.7, y: 0.1, duration: 0.2, ease: "power2.inOut" }, 0.02).to(look, { x: 0, y: 0.25, duration: 0.25, ease: "power2.inOut" }, 0.45);
      tl.to(P.head, { ry: 16, rz: -4, duration: 0.25, ease: "power2.out" }, 0).to(P.head, { ry: 0, rz: 0, rx: 10, duration: 0.3, ease: "back.out(2)" }, 0.42);
      tl.to(P.rig, { ...sq3(0.08), duration: 0.22, ease: "power2.in" }, 0).to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.3, ease: "back.out(2)" }, 0.24);
      tl.to(R, { rx: 50, rz: 14, duration: 0.25, ease: "power2.inOut" }, 0.02);
      // out comes the sprig, up to the mouth
      tl.set(P.leaf, { x: 0.6, y: -0.62, z: -0.25 }, 0.26);
      tl.to(P.leaf, { s: 1, duration: 0.22, ease: "back.out(2.5)" }, 0.28);
      tl.to(P.leaf, { x: 0, y: 0, z: 0, duration: 0.32, ease: "back.out(1.4)" }, 0.32);
      tl.to(R, { rx: -96, rz: -26, y: 0.12, duration: 0.32, ease: "back.out(1.6)" }, 0.3);
      mouthTo(tl, "open", 0.36, 0.12);
      tl.to(open, { s: 1.12, duration: 0.12, ease: "back.out(2)" }, 0.3);
      // munch munch munch munch: jaw, puffing cheeks, the sprig shrinks bite by bite
      tl.to(open, { s: 0.001, duration: 0.1, ease: "power2.in" }, 0.62);
      tl.to(happy, { s: 1, duration: 0.16, ease: "back.out(2)" }, 0.66);
      [0.7, 0.95, 1.2, 1.45].forEach((t, i) => {
        mouthTo(tl, "smile", t, 0.08);
        mouthTo(tl, "open", t + 0.13, 0.08);
        tl.to(cheeks, { s: 1.6, duration: 0.1, ease: "power2.out" }, t).to(cheeks, { s: 1.15, duration: 0.12, ease: "power2.in" }, t + 0.12);
        tl.to(P.head, { sx: 1.05, rx: 13, duration: 0.1, ease: "power2.out" }, t).to(P.head, { sx: 1, rx: 10, duration: 0.12, ease: "power2.in" }, t + 0.12);
        tl.to(P.leaf, { s: [0.78, 0.56, 0.34, 0.001][i], duration: 0.08, ease: "power2.out" }, t + 0.02);
        tl.to(P["left-ear"], { rz: 5, duration: 0.1, yoyo: true, repeat: 1, ease: "sine.inOut" }, t + 0.03);
        tl.to(P["right-ear"], { rz: -5, duration: 0.1, yoyo: true, repeat: 1, ease: "sine.inOut" }, t + 0.03);
      });
      // gulp: a tiny satisfied hop, arms fold over the tummy
      mouthTo(tl, "grin", 1.7, 0.12);
      tl.to(R, { rx: -30, rz: -14, y: 0, duration: 0.35, ease: "power2.inOut" }, 1.66);
      tl.to(L, { rx: -30, rz: 14, duration: 0.35, ease: "power2.inOut" }, 1.66);
      tl.to(P.head, { rx: 0, duration: 0.3, ease: "power2.inOut" }, 1.66);
      tl.to(P.rig, { ...sq3(0.1), duration: 0.1, ease: "power2.in" }, 1.7)
        .to(P.rig, { ...sq3(-0.06), y: 0.12, duration: 0.16, ease: "power2.out" }, 1.8)
        .to(P.rig, { sx: 1, sy: 1, sz: 1, y: 0, duration: 0.14, ease: "power2.in" }, 1.96)
        .to(P.rig, { ...sq3(0.1), duration: 0.06, ease: "power2.out" }, 2.1)
        .to(P.rig, { sx: 1, sy: 1, sz: 1, duration: 0.4, ease: "elastic.out(1, 0.45)" }, 2.16);
      // sleepy, contented sway: eyes drift shut, ears lag behind the body
      tl.to(happy, { s: 0.001, duration: 0.12, ease: "power2.in" }, 2.08);
      tl.to(closed, { s: 1, duration: 0.18, ease: "back.out(2)" }, 2.12);
      mouthTo(tl, "smile", 2.12, 0.2);
      tl.to(look, { x: 0, y: 0, duration: 0.3, ease: "power2.inOut" }, 1.7);
      tl.to(P.spin, { keyframes: [{ rz: 6, duration: 0.3, ease: "sine.inOut" }, { rz: -6, duration: 0.45, ease: "sine.inOut" }, { rz: 0, duration: 0.3, ease: "sine.inOut" }] }, 2.0);
      tl.to(P.head, { keyframes: [{ rz: -4, duration: 0.35, ease: "sine.inOut" }, { rz: 5, duration: 0.45, ease: "sine.inOut" }, { rz: 0, duration: 0.3, ease: "sine.inOut" }] }, 2.0);
      tl.to(P["left-ear"], { keyframes: [{ rz: -8, duration: 0.38, ease: "sine.inOut" }, { rz: 8, duration: 0.45, ease: "sine.inOut" }, { rz: 0, duration: 0.3, ease: "sine.inOut" }] }, 2.05);
      tl.to(P["right-ear"], { keyframes: [{ rz: -8, duration: 0.38, ease: "sine.inOut" }, { rz: 8, duration: 0.45, ease: "sine.inOut" }, { rz: 0, duration: 0.3, ease: "sine.inOut" }] }, 2.05);
      tl.to(cheeks, { s: 0.9, duration: 0.4, ease: "power2.inOut" }, 2.6);
      // wake back up to the loop start
      tl.to(closed, { s: 0.001, duration: 0.1, ease: "power2.in" }, 2.92);
      tl.to(open, { s: 1, duration: 0.16, ease: "back.out(2)" }, 2.96);
      tl.to([L, R], { rx: 0, duration: 0.3, ease: "power2.inOut" }, 2.86);
      tl.to(L, { rz: -8, duration: 0.3, ease: "power2.inOut" }, 2.86);
      tl.to(R, { rz: 8, duration: 0.3, ease: "power2.inOut" }, 2.86);
    },
  },

  ...reactions3D({ armsUp: [-160, 160], armsOut: [-62, 62], extra: { scared: ears(-18) } }),
};

export const koalaDefinition = {
  name: "koala",
  label: "Koala character (3D)",
  build,
  rest,
  states,
  mouthShapes: MOUTH_SHAPES,
  transitionDuration: 0.5,
  lookAnchor: [0, 1.84, 0.66],
  lookTargets: [
    { part: "left-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "right-pupil", x: probe.lookScale.x, y: probe.lookScale.y },
    { part: "head", ry: 14, rx: 8 },
  ],
  easing: { ...BASE_EASING3, "left-ear": ["elastic.out(1.1, 0.4)", 1.4], "right-ear": ["elastic.out(1.1, 0.4)", 1.5], nose: ["back.out(2)", 0.8] },
  landIntro: landIntro3,
  pokeIntro: pokeIntro3,
  onRender: shadowFollows3("rig"),
};

export function createKoala(container, options = {}) {
  return createCharacter3D(container, koalaDefinition, options);
}

export default {
  name: "koala",
  title: "Koala",
  nickname: "Gumleaf",
  category: "3d",
  tagline: "Sleepy, slow and perfectly content",
  create: createKoala,
  states: [...KOALA_STATES, "signature"],
};
