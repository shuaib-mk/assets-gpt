/**
 * LIGHTBULB ("Edison") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: a big round pale-yellow glass bulb that narrows into a neck, a curly orange
 *           filament on two wires inside, a grey screw base with three threads and a dark
 *           contact tip, stubby grey arms on the glass and two little feet under the base.
 *   Palette (3 hues): glass #FFFDF0 / #FFF1A6 / #EBC54C, metal #EEF2F6 / #B4BEC8 / #7D8894,
 *           filament / glow #FFD88A / #FF9F1C / #D9730D (+ gold FX, ink, blush)
 *   Light: top-left. Radial clay gradients on every mass, 35% gloss on the glass, soft
 *           ground shadow. The glow is a radial gradient halo with fading stop-opacity.
 *   Personality: an eager ideas person. Fidgety while thinking, then beams; the filament
 *           buzzes and the bulb wobbles in its socket after every move.
 *
 * Signature: bright idea. Thinks hard with a hand on the chin, flickers, then lights up
 * with a glowing halo and radiating light lines and jumps with a grin.
 */
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, T, sq, cheeks, radial, clay, eyes, mouth, fx, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates, SPARKLES_ON } from "../../../src/rig/kit.js";

export const LIGHTBULB_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = {
  glass: ["#FFFDF0", "#FFF1A6", "#EBC54C"],
  metal: ["#EEF2F6", "#B4BEC8", "#7D8894"],
  glow: ["#FFD88A", "#FF9F1C", "#D9730D"],
  white: FX.white,
};
const CX = 120, CY = 82; // bulb centre
const EYE = { cx: [102, 138], cy: 78, rx: 13, ry: 16 };
const MOUTH = { cx: 120, cy: 108, s: 0.5 };
const FXPOS = {
  sparkles: [[30, 40, 10], [212, 34, 8]],
  tear: [96, 98],
  sweat: [178, 38],
  dots: [[176, 26, 4.5], [190, 10, 6.5], [206, -10, 9.5]],
  z: [178, 26],
  confetti: [120, 20],
};
const BULB = "M120 24C153 24 178 49 178 82C178 104 166 118 155 130C148 138 146 144 146 152H94C94 144 92 138 85 130C74 118 62 104 62 82C62 49 87 24 120 24Z";
// filament coil: loops between the two support wires (cubic only, no arcs)
const COIL = (() => {
  let d = "M108 128";
  for (let i = 0; i < 4; i++) {
    const x = 108 + i * 6;
    d += `C${x + 1} ${120} ${x + 7} ${120} ${x + 6} ${128}C${x + 5} ${132} ${x + 2} ${132} ${x + 3} ${128}`;
  }
  return d;
})();
const RAYS = Array.from({ length: 10 }, (_, i) => {
  const a = (-90 + i * 36) * (Math.PI / 180);
  const p = (r) => `${(CX + Math.cos(a) * r).toFixed(1)} ${(CY + Math.sin(a) * r).toFixed(1)}`;
  return i === 5 ? "" : `M${p(76)}L${p(i % 2 ? 90 : 98)}`; // no ray straight down through the base
}).filter(Boolean).join("");

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-glass)` });
  const m = mouth(u, MOUTH);
  const sh = shadow(u, 62);
  const f = fx(FXPOS);
  const arm = (side) => {
    const x = side === "left" ? 52 : 174;
    const hx = side === "left" ? 59 : 181;
    return `<g data-part="${side}-arm"><rect x="${x}" y="104" width="14" height="28" rx="7" fill="url(#${u}-arm${side})"/><circle cx="${hx}" cy="134" r="8.5" fill="url(#${u}-hand${side})"/></g>`;
  };
  const thread = (y, w) => `<rect x="${120 - w / 2}" y="${y}" width="${w}" height="12" rx="6" fill="url(#${u}-metal)"/>`;
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-lightbulb">
  <defs>
    ${clay(`${u}-glass`, CX, CY + 10, 62, C.glass)}
    ${radial(`${u}-lit`, CX - 14, CY - 12, 80, [[0, C.white], [0.45, "#FFF6B8"], [1, "#FFD23F"]])}
    ${radial(`${u}-halo`, CX, CY, 100, [[0, "#FFF3B0", 0.9], [0.5, FX.gold, 0.45], [1, FX.gold, 0]])}
    ${clay(`${u}-metal`, 120, 170, 34, C.metal)}
    ${clay(`${u}-tip`, 120, 196, 14, [C.metal[1], C.metal[2], "#4F5966"])}
    ${clay(`${u}-armleft`, 59, 118, 16, C.metal)}
    ${clay(`${u}-armright`, 181, 118, 16, C.metal)}
    ${clay(`${u}-handleft`, 59, 134, 9, C.glow)}
    ${clay(`${u}-handright`, 181, 134, 9, C.glow)}
    ${clay(`${u}-foot`, 120, 206, 30, C.metal)}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="left-leg"><ellipse cx="100" cy="207" rx="13" ry="7.5" fill="url(#${u}-foot)"/></g>
    <g data-part="right-leg"><ellipse cx="140" cy="207" rx="13" ry="7.5" fill="url(#${u}-foot)"/></g>

    <g data-part="glow">
      <g data-part="halo"><circle cx="${CX}" cy="${CY}" r="100" fill="url(#${u}-halo)"/></g>
      <g data-part="rays"><path d="${RAYS}" fill="none" stroke="${FX.gold}" stroke-width="7" stroke-linecap="round"/></g>
    </g>
    <g data-part="body">
      <path d="M110 194H130C130 202 126 206 120 206C114 206 110 202 110 194Z" fill="url(#${u}-tip)"/>
      ${thread(184, 44)}
      ${thread(172, 50)}
      ${thread(160, 54)}
      <rect data-shape="body" x="90" y="148" width="60" height="14" rx="6" fill="url(#${u}-metal)"/>
      <path d="M98 164H128M100 176H124" stroke="${C.white}" stroke-width="2.6" stroke-linecap="round" opacity="0.55"/>
    </g>

    <g data-part="head">
      <path data-shape="head" d="${BULB}" fill="url(#${u}-glass)"/>
      <g data-part="lit"><path d="${BULB}" fill="url(#${u}-lit)"/></g>
      <g data-part="filament">
        <path d="M110 150L108 128M130 150L132 128" fill="none" stroke="${C.metal[2]}" stroke-width="2.6" stroke-linecap="round"/>
        <path d="${COIL}" fill="none" stroke="${C.glow[1]}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
        <g data-part="filament-hot"><path d="${COIL}" fill="none" stroke="#FFF6C2" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></g>
      </g>
      <path data-shape="gloss" d="M74 82C74 60 84 44 100 36C105 34 108 39 104 42C90 50 82 64 82 82C82 88 74 88 74 82Z" fill="${C.white}" opacity="0.35"/>
      <ellipse cx="112" cy="36" rx="7" ry="3.6" fill="${C.white}" opacity="0.7"/>
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="86" cy="98" rx="8" ry="5" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="154" cy="98" rx="8" ry="5" fill="${FX.blush}"/></g>
        ${e.left}
        ${e.right}
        ${m.markup}
      </g>
      ${arm("left")}
      ${arm("right")}
    </g>
  </g>
  </g>
  ${f.markup}
  </g>
</svg>`;
}

const e0 = eyes("x", { ...EYE, lidFill: "none" });
const m0 = mouth("x", MOUTH);
const f0 = fx(FXPOS);
const origins = {
  ...shadow("x", 62).origins,
  lean: [120, 214],
  rig: [120, 214],
  spin: [120, 120],
  body: [120, 206],
  head: [120, 152], // the bulb wobbles in its socket
  glow: [CX, CY],
  halo: [CX, CY],
  rays: [CX, CY],
  lit: [CX, CY],
  filament: [120, 150],
  "filament-hot": [120, 128],
  face: [120, 88],
  "left-cheek": [86, 98],
  "right-cheek": [154, 98],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [62, 108],
  "right-arm": [178, 108],
  "left-leg": [100, 203],
  "right-leg": [140, 203],
  ...f0.origins,
};
export const LIGHTBULB_LIMITS = {
  head: { rotation: [-14, 14] },
  filament: { rotation: [-8, 8] },
  lit: { opacity: [0, 1] },
  "left-arm": { rotation: [-20, 165] },
  "right-arm": { rotation: [-165, 20] },
  pupils: { x: [-4.6, 4.6], y: [-5.3, 5.3] },
};
const OFF = {
  lit: { opacity: 0 },
  "filament-hot": { opacity: 0 },
  halo: { scaleX: 0.5, scaleY: 0.5, opacity: 0 },
  rays: { scaleX: 0.7, scaleY: 0.7, rotation: 0, opacity: 0 },
};
const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    body: { scaleX: 1, scaleY: 1 },
    filament: { rotation: 0 },
    glow: {},
    ...OFF,
    face: {},
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 10 },
    "right-arm": { x: 0, y: 0, rotation: -10 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    ...f0.rest,
  },
};
const ON = { lit: { opacity: 0.85 }, "filament-hot": { opacity: 1 }, halo: { scaleX: 0.9, scaleY: 0.9, opacity: 0.8 } };

const states = {
  ...standardStates({
    armsRest: [10, -10],
    armsUp: [140, -140],
    chin: { part: "right-arm", rotation: 72, x: -22, y: -2 },
    wave: { part: "right-arm", rotation: -150, swing: 28, x: 2, y: -4 },
    flops: [{ part: "filament", amp: 5 }],
    hop: 28,
    jump: 48,
    pose: {
      happy: { ...ON },
      celebrate: { ...ON, rays: { scaleX: 1, scaleY: 1, opacity: 1 } },
      thinking: { "filament-hot": { opacity: 0.5 } },
      sad: { filament: { rotation: 6 } },
    },
    extra: {
      idle: (tl, { P }) => tl.to(P["filament-hot"], { opacity: 0.6, duration: 0.08, yoyo: true, repeat: 3, ease: "sine.inOut" }, 2.4), // a little buzz
      happy: (tl, { P }) => tl.to(P.halo, { scaleX: 1, scaleY: 1, duration: 0.25, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.3),
      celebrate: (tl, { P }) => {
        tl.to(P.rays, { scaleX: 1.08, scaleY: 1.08, duration: 0.3, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0);
        tl.to(P.halo, { scaleX: 1.05, scaleY: 1.05, duration: 0.6, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      },
      thinking: (tl, { P }) => tl.to(P["filament-hot"], { opacity: 0.15, duration: 0.375, yoyo: true, repeat: 3, ease: "sine.inOut" }, 1.5),
    },
  }),

  signature: {
    duration: 3.0,
    blink: false,
    pose: { look: [0, -0.2], morph: { mouth: "smile" }, parts: {} },
    loop(tl, { P, morph, shapes, shapeToObj }) {
      const eyesOpen = [P["left-eye-open"], P["right-eye-open"]];
      const eyesHappy = [P["left-eye-happy"], P["right-eye-happy"]];
      // think hard: hand on chin, squint, head tilts and trembles
      tl.to(P["right-arm"], { rotation: 72, x: -22, y: -2, duration: 0.3, ease: "back.out(1.7)" }, 0);
      tl.to(P.head, { rotation: 9, duration: 0.35, ease: "power2.out" }, 0);
      tl.to(P.head, { rotation: 11, duration: 0.05, yoyo: true, repeat: 9, ease: "sine.inOut" }, 0.4);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.hmm), duration: 0.25, ease: "back.out(2)" }, 0.05);
      tl.to(P["right-eyelid"], { scaleY: 0.34, rotation: -6, duration: 0.25, ease: "power2.out" }, 0.05);
      tl.to(P["left-eyelid"], { scaleY: 0.2, duration: 0.25, ease: "power2.out" }, 0.05);
      // flicker... flicker...
      [[0.85, 0.5], [0.95, 0.05], [1.05, 0.7], [1.14, 0.1], [1.22, 0.9], [1.3, 0.2]].forEach(([t, v]) => {
        tl.to(P.lit, { opacity: v * 0.85, duration: 0.05, ease: "power1.inOut" }, t);
        tl.to(P["filament-hot"], { opacity: v, duration: 0.05, ease: "power1.inOut" }, t);
      });
      // anticipation, then the bright idea: light, halo, rays, a jump with a grin
      tl.to(P.rig, { ...sq(0.16), duration: 0.14, ease: "power2.in" }, 1.24);
      tl.to(P.head, { rotation: 0, duration: 0.2, ease: "back.out(2)" }, 1.3);
      tl.to(P["right-arm"], { rotation: -140, x: 0, y: 0, duration: 0.25, ease: "back.out(2)" }, 1.38);
      tl.to(P["left-arm"], { rotation: 140, duration: 0.25, ease: "back.out(2)" }, 1.38);
      tl.to([P["left-eyelid"], P["right-eyelid"]], { scaleY: 0, rotation: 0, duration: 0.12, ease: "power2.out" }, 1.38);
      tl.to(eyesOpen, { scaleX: 1.18, scaleY: 1.18, duration: 0.14, ease: "back.out(2)" }, 1.38);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.open), duration: 0.15, ease: "back.out(2)" }, 1.38);
      tl.to(P.lit, { opacity: 1, duration: 0.08, ease: "power2.out" }, 1.38);
      tl.to(P["filament-hot"], { opacity: 1, duration: 0.08, ease: "power2.out" }, 1.38);
      tl.to(P.halo, { scaleX: 1.1, scaleY: 1.1, opacity: 1, duration: 0.35, ease: "back.out(2)" }, 1.38);
      tl.to(P.rays, { scaleX: 1.08, scaleY: 1.08, opacity: 1, duration: 0.3, ease: "back.out(2.5)" }, 1.38);
      tl.to(P.rays, { rotation: 36, duration: 1.1, ease: "power1.out" }, 1.38);
      tl.to(P.rays, { scaleX: 0.95, scaleY: 0.95, duration: 0.12, yoyo: true, repeat: 3, ease: "sine.inOut" }, 1.7);
      tl.to(P.rig, { ...sq(-0.12), y: -48, duration: 0.34, ease: "power2.out" }, 1.38).to(P.rig, { scaleX: 1, scaleY: 1, y: 0, duration: 0.26, ease: "power2.in" }, 1.72);
      tl.to(P.rig, { ...sq(0.16), duration: 0.08, ease: "power2.out" }, 1.98).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.5, ease: "elastic.out(1.1, 0.4)" }, 2.06);
      tl.to(P.filament, { rotation: -8, duration: 0.12, ease: "power2.out" }, 1.98).to(P.filament, { rotation: 0, duration: 0.6, ease: "elastic.out(1.2, 0.3)" }, 2.1);
      tl.to(eyesOpen, { scaleX: 1, scaleY: 0.1, opacity: 0, duration: 0.1, ease: "power2.in" }, 1.98);
      tl.to(eyesHappy, { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.2, ease: "back.out(2)" }, 2.02).to(eyesHappy, { scaleX: 0.6, scaleY: 0.6, opacity: 0, duration: 0.12, ease: "power2.in" }, 2.66);
      tl.to(eyesOpen, { scaleY: 1, opacity: 1, duration: 0.15, ease: "back.out(2)" }, 2.72);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.grin), duration: 0.2, ease: "back.out(2)" }, 2.0).to(morph.mouth, { ...shapeToObj(shapes.mouth.smile), duration: 0.25, ease: "power2.inOut" }, 2.66);
      tl.to([P["left-cheek"], P["right-cheek"]], { scaleX: 1.3, scaleY: 1.3, duration: 0.2, ease: "back.out(2)" }, 2.02).to([P["left-cheek"], P["right-cheek"]], { scaleX: 0.9, scaleY: 0.9, duration: 0.2, ease: "power2.inOut" }, 2.66);
      tl.to(P["left-arm"], { rotation: 10, duration: 0.3, ease: "power2.inOut" }, 2.5);
      tl.to(P["right-arm"], { rotation: -10, duration: 0.3, ease: "power2.inOut" }, 2.5);
      const sp = [P["sparkle-1"], P["sparkle-2"]];
      tl.to(sp, { ...SPARKLES_ON["sparkle-1"], duration: 0.2, ease: "back.out(2)" }, 2.02).to(sp, { ...f0.rest["sparkle-1"], duration: 0.18, ease: "power2.in" }, 2.66);
      // the light dims back down
      tl.to(P.lit, { opacity: 0, duration: 0.35, ease: "power2.inOut" }, 2.6);
      tl.to(P["filament-hot"], { opacity: 0, duration: 0.35, ease: "power2.inOut" }, 2.6);
      tl.to(P.halo, { ...OFF.halo, duration: 0.35, ease: "power2.in" }, 2.6);
      tl.to(P.rays, { scaleX: 0.7, scaleY: 0.7, opacity: 0, duration: 0.3, ease: "power2.in" }, 2.6).set(P.rays, { rotation: 0 }, 2.92);
    },
  },

  ...reactions({ armsUp: [160, -160], armsOut: [70, -70], extra: { dragged: { filament: { rotation: 6 } }, scared: { "filament-hot": { opacity: 1 }, lit: { opacity: 0.4 } } } }),
};

export const lightbulbDefinition = {
  name: "lightbulb",
  label: "Lightbulb character",
  markup,
  origins,
  rest,
  states,
  transitionDuration: 0.45,
  lookAnchor: "face",
  lookTargets: [
    { part: "left-pupil", x: e0.lookScale.x, y: e0.lookScale.y },
    { part: "right-pupil", x: e0.lookScale.x, y: e0.lookScale.y },
    { part: "face", x: 4, y: 3 },
  ],
  morphs: { mouth: m0.morph },
  easing: { ...BASE_EASING, filament: ["elastic.out(1.2, 0.3)", 1.4] },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createLightbulb(container, options = {}) {
  const api = createCharacter(container, lightbulbDefinition, options);
  shadow("x", 62).flatten(api, 12);
  return api;
}

export default {
  name: "lightbulb",
  title: "Lightbulb",
  nickname: "Edison",
  category: "characters",
  tagline: "An eager ideas person who beams when it clicks",
  create: createLightbulb,
  states: [...LIGHTBULB_STATES, "signature"],
};
