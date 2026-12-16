/**
 * KNIGHT ("Sir Clank") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: oversized round helmet with an open face window, red plume, stubby
 *           breastplate torso with a gold belt, round pauldrons, capsule arms with
 *           gauntlets, boot nubs. Props: heater shield (left hand), short sword (right hand).
 *   Palette (5 hues): steel #EEF3F8 / #B8C6D3 / #7A8B9C, red #FF8A8A / #FF4B4B / #D33131,
 *           skin #FFE3CC / #FFD0AA / #F2AE84, gold #FFC800 / #E0A000, ink #23303B (+ white)
 *   Light: top-left. Radial clay gradients on every mass, 35% white gloss on helmet,
 *          soft radial-gradient ground shadow.
 *   Personality: brave, earnest, a little top-heavy. Big swings, proud chest-out poses,
 *          the plume always lags behind the head.
 *
 * Rig notes: the shield and sword are their own parts pivoting at the hands, so the
 * arms can swing freely while poses keep the props upright.
 *
 * Signature: sword flourish. Raises the sword, twirls it a full turn, plants it with a
 * shield bash and a gleam of sparkles.
 */
import { gsap } from "gsap";
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, T, sq, pair, cheeks, radial, clay, star5, eyes, EYES, mouth, fx, SPARKLES_ON, loops, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST } from "../../../src/rig/kit.js";

export const KNIGHT_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];

const C = {
  steel: ["#EEF3F8", "#B8C6D3", "#7A8B9C"],
  red: ["#FF8A8A", "#FF4B4B", "#D33131"],
  skin: ["#FFE3CC", "#FFD0AA", "#F2AE84"],
  gold: ["#FFE066", "#FFC800", "#E0A000"],
  ink: FX.ink,
  white: FX.white,
};

// Kit pieces placed for this body
const EYE = { cx: [104, 136], cy: 108, rx: 12.5, ry: 15.5 };
const MOUTH = { cx: 120, cy: 130, s: 0.55 };
const FXPOS = {
  sparkles: [[48, 66, 10], [196, 58, 8]],
  tear: [92, 128],
  sweat: [180, 60],
  dots: [[168, 60, 4.5], [182, 44, 6.5], [198, 24, 9.5]],
  z: [170, 52],
  confetti: [120, 62],
};

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-skin)` });
  const m = mouth(u, MOUTH);
  const sh = shadow(u, 72);
  const f = fx(FXPOS);
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-knight">
  <defs>
    ${clay(`${u}-helm`, 120, 100, 60, C.steel)}
    ${clay(`${u}-torso`, 120, 174, 40, C.steel)}
    ${clay(`${u}-pauldL`, 78, 152, 16, C.steel)}
    ${clay(`${u}-pauldR`, 162, 152, 16, C.steel)}
    ${clay(`${u}-armL`, 79, 172, 22, C.steel)}
    ${clay(`${u}-armR`, 161, 172, 22, C.steel)}
    ${radial(`${u}-boot`, 112, 192, 46, [[0, C.steel[1]], [1, C.steel[2]]])}
    ${radial(`${u}-gauntlet`, 150, 182, 40, [[0, C.steel[1]], [1, C.steel[2]]])}
    ${clay(`${u}-skin`, 120, 110, 40, C.skin)}
    ${clay(`${u}-plume`, 132, 28, 26, C.red)}
    ${clay(`${u}-shield`, 62, 180, 26, C.red)}
    ${clay(`${u}-gold`, 120, 186, 40, C.gold)}
    ${radial(`${u}-blade`, 150, 130, 70, [[0, C.white], [0.5, C.steel[0]], [1, C.steel[1]]])}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="left-leg"><rect x="86" y="186" width="28" height="28" rx="12" fill="url(#${u}-boot)"/></g>
    <g data-part="right-leg"><rect x="126" y="186" width="28" height="28" rx="12" fill="url(#${u}-boot)"/></g>

    <g data-part="body">
      <path data-shape="body" d="M98 144H142C150 144 155 148 156 156L161 190C162 199 156 205 147 205H93C84 205 78 199 79 190L84 156C85 148 90 144 98 144Z" fill="url(#${u}-torso)"/>
      <rect x="80" y="182" width="80" height="11" rx="5.5" fill="url(#${u}-gold)"/>
      <rect x="112" y="180" width="16" height="15" rx="4" fill="${C.gold[2]}"/>
      <rect x="116" y="184" width="8" height="7" rx="2" fill="${C.gold[0]}"/>
      <path d="${star5(120, 166, 8)}" fill="${C.red[1]}"/>
      <path data-shape="gloss" d="M90 160C91 152 95 148 101 147C104 147 104 150 102 151C98 153 96 157 95 162C94 166 89 165 90 160Z" fill="${C.white}" opacity="0.35"/>
    </g>

    <g data-part="head">
      <g data-part="plume"><path d="M113 48C107 26 121 8 150 10C142 16 139 23 143 30C147 35 146 39 141 39C133 38 128 42 127 48Z" fill="url(#${u}-plume)"/>
        <path d="M120 40C121 28 129 20 140 17" fill="none" stroke="${C.red[0]}" stroke-width="3" stroke-linecap="round" opacity="0.7"/></g>
      <circle cx="120" cy="100" r="60" fill="url(#${u}-helm)"/>
      <rect x="113" y="40" width="14" height="36" rx="7" fill="${C.steel[2]}"/>
      <rect x="115" y="42" width="6" height="30" rx="3" fill="${C.steel[1]}"/>
      <circle cx="66" cy="114" r="4" fill="${C.steel[2]}"/>
      <circle cx="174" cy="114" r="4" fill="${C.steel[2]}"/>
      <rect x="75" y="73" width="90" height="74" rx="31" fill="${C.steel[2]}"/>
      <path data-shape="gloss" d="M69 88C71 68 85 52 104 45C110 43 112 49 107 52C92 59 82 71 80 88C79 94 69 94 69 88Z" fill="${C.white}" opacity="0.35"/>
      <ellipse cx="108" cy="46" rx="4" ry="2.4" fill="${C.white}" opacity="0.5"/>
      <g data-part="face">
        <rect x="80" y="78" width="80" height="64" rx="27" fill="url(#${u}-skin)"/>
        <g data-part="left-cheek"><ellipse cx="89" cy="126" rx="7" ry="4.5" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="151" cy="126" rx="7" ry="4.5" fill="${FX.blush}"/></g>
        ${e.left}
        ${e.right}
        ${m.markup}
      </g>
    </g>

    <g data-part="left-arm">
      <rect x="68" y="150" width="22" height="40" rx="11" fill="url(#${u}-armL)"/>
      <circle cx="79" cy="190" r="10" fill="url(#${u}-gauntlet)"/>
      <ellipse cx="78" cy="152" rx="17" ry="12" fill="url(#${u}-pauldL)"/>
      <g data-part="shield">
        <path d="M42 163C42 158 46 156 51 156H73C78 156 82 158 82 163C82 183 74 197 62 205C50 197 42 183 42 163Z" fill="url(#${u}-shield)" stroke="${C.gold[1]}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M62 164V194M50 174H74" fill="none" stroke="${C.gold[1]}" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M48 166C48 162 50 161 53 161" fill="none" stroke="${C.white}" stroke-width="3" stroke-linecap="round" opacity="0.5"/>
      </g>
    </g>
    <g data-part="right-arm">
      <g data-part="sword">
        <path d="M156.5 186V124L161 111L165.5 124V186Z" fill="url(#${u}-blade)"/>
        <path d="M161 182V122" fill="none" stroke="${C.steel[1]}" stroke-width="1.6" stroke-linecap="round"/>
        <rect x="158" y="190" width="6" height="12" rx="3" fill="${C.steel[2]}"/>
        <circle cx="161" cy="204" r="4.5" fill="${C.gold[1]}"/>
        <rect x="146" y="184" width="30" height="7" rx="3.5" fill="url(#${u}-gold)"/>
      </g>
      <rect x="150" y="150" width="22" height="40" rx="11" fill="url(#${u}-armR)"/>
      <circle cx="161" cy="190" r="10" fill="url(#${u}-gauntlet)"/>
      <ellipse cx="162" cy="152" rx="17" ry="12" fill="url(#${u}-pauldR)"/>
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
  ...shadow("x", 72).origins,
  lean: [120, 214],
  rig: [120, 214],
  spin: [120, 140],
  body: [120, 205],
  head: [120, 150], // neck
  face: [120, 110],
  plume: [120, 46],
  "left-cheek": [89, 126],
  "right-cheek": [151, 126],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [78, 154], // shoulder
  "right-arm": [162, 154],
  shield: [72, 186], // left hand
  sword: [161, 190], // right fist
  "left-leg": [100, 192], // hip
  "right-leg": [140, 192],
  ...f0.origins,
};

export const KNIGHT_LIMITS = {
  head: { rotation: [-15, 15] },
  "left-arm": { rotation: [-20, 165] },
  "right-arm": { rotation: [-165, 75] },
  sword: { rotation: [-80, 175] },
  "left-leg": { rotation: [-28, 28] },
  "right-leg": { rotation: [-28, 28] },
  pupils: { x: [-4.4, 4.4], y: [-5.2, 5.2] },
};

// Arm + prop poses. World sword angle = right-arm + sword rotation (0 = blade up).
const ARMS = {
  rest: { "left-arm": { rotation: 16 }, shield: { rotation: 0 }, "right-arm": { rotation: -16 }, sword: { rotation: 46 } },
  raised: { "left-arm": { rotation: 140 }, shield: { rotation: -140 }, "right-arm": { rotation: -148 }, sword: { rotation: 158 } },
};

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    body: { scaleX: 1, scaleY: 1 },
    plume: { rotation: 0, scaleX: 1, scaleY: 1 },
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 16 },
    "right-arm": { x: 0, y: 0, rotation: -16 },
    shield: { rotation: 0 },
    sword: { rotation: 46 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    ...f0.rest,
  },
};

const states = {
  idle: {
    duration: 4,
    pose: { parts: {} },
    loop(tl, { P, look, blinkAt }) {
      loops.breathe(tl, P.rig, 1, 4, 0.025);
      tl.to(P["left-arm"], { rotation: "+=4", duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P["right-arm"], { rotation: "-=4", duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P.sword, { rotation: "+=5", duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      loops.sway(tl, P.plume, 6, 4, 0);
      // proud look-around, plume lags
      tl.to(look, { x: -0.75, y: -0.1, duration: 0.35, ease: "power2.inOut" }, 1.1);
      tl.to(P.head, { rotation: -5, duration: 0.55, ease: "back.out(2)" }, 1.1);
      tl.to(look, { x: 0.7, y: 0.2, duration: 0.4, ease: "power2.inOut" }, 1.9);
      tl.to(P.head, { rotation: 4, duration: 0.55, ease: "back.out(2)" }, 1.9);
      tl.to(look, { x: 0, y: 0, duration: 0.35, ease: "power2.inOut" }, 2.8);
      tl.to(P.head, { rotation: 0, duration: 0.6, ease: "power2.inOut" }, 2.8);
      blinkAt(tl, 0.6);
      blinkAt(tl, 3.3);
    },
  },

  happy: {
    duration: 1,
    blink: false,
    pose: {
      morph: { mouth: "grin" },
      parts: { ...EYES.happy, ...cheeks({ scaleX: 1.15, scaleY: 1.15 }), ...ARMS.raised, ...SPARKLES_ON },
    },
    loop(tl, { P }) {
      loops.hop(tl, P.rig, 0, 30);
      tl.to(P["left-arm"], { rotation: "+=14", duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P["right-arm"], { rotation: "-=14", duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P.sword, { rotation: "+=10", duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P.plume, { keyframes: [{ rotation: -16, duration: 0.3, ease: "power2.out" }, { rotation: 12, duration: 0.3, ease: "sine.inOut" }, { rotation: -6, duration: 0.2, ease: "sine.inOut" }, { rotation: 0, duration: 0.2, ease: "sine.out" }] }, 0);
      loops.sparkles(tl, P, 1);
      tl.to([P["left-eye-happy"], P["right-eye-happy"]], { scaleY: 1.15, duration: 0.15, yoyo: true, repeat: 1, ease: "power2.out" }, 0.66);
    },
  },

  sad: {
    duration: 3,
    blink: "slow",
    pose: {
      look: [0, 0.6],
      morph: { mouth: "frown" },
      parts: {
        rig: { ...sq(0.06) },
        head: { y: 6, rotation: 4 },
        plume: { rotation: 48 },
        ...cheeks({ opacity: 0, scaleX: 0.6, scaleY: 0.6 }),
        ...EYES.sad,
        "left-arm": { rotation: 4, y: 3 },
        "right-arm": { rotation: -2, y: 3 },
        sword: { rotation: 112 }, // blade drooping out to the side
      },
    },
    loop(tl, { P, blinkAt }) {
      tl.to(P.rig, { scaleY: 0.925, scaleX: 1.05, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P.head, { rotation: 1, y: 8, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P.plume, { rotation: 54, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P.sword, { rotation: 118, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      loops.tear(tl, P, 0.4, 20);
      blinkAt(tl, 1.2, 2.6);
    },
  },

  celebrate: {
    duration: 2.4,
    blink: false,
    refresh: true,
    pose: {
      look: [0, -0.3],
      morph: { mouth: "open" },
      parts: { ...EYES.happy, ...cheeks({ scaleX: 1.15, scaleY: 1.15 }), ...ARMS.raised, "right-arm": { rotation: -160 }, sword: { rotation: 166 } },
    },
    loop(tl, { P, rand }) {
      // crouch, sword pulled back
      tl.to(P.rig, { ...sq(0.2), duration: 0.24, ease: "power2.out" }, 0);
      tl.to(P["right-arm"], { rotation: -120, duration: 0.24, ease: "power2.out" }, 0);
      tl.to(P["left-arm"], { rotation: 110, duration: 0.24, ease: "power2.out" }, 0);
      // leap with the sword thrust high
      tl.to(P.rig, { y: -52, duration: 0.42, ease: "power3.out" }, 0.24).to(P.rig, { y: 0, duration: 0.3, ease: "power2.in" }, 0.66);
      tl.to(P.rig, { ...sq(-0.15), duration: 0.18, ease: "power2.out" }, 0.24)
        .to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.24, ease: "sine.inOut" }, 0.42)
        .to(P.rig, { ...sq(-0.06), duration: 0.18, ease: "power2.in" }, 0.78)
        .to(P.rig, { ...sq(0.2), duration: 0.12, ease: "power2.out" }, 0.96)
        .to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.5, ease: "elastic.out(1.1, 0.4)" }, 1.08);
      tl.to(P["right-arm"], { rotation: -168, duration: 0.3, ease: "back.out(2.2)" }, 0.24)
        .to(P["right-arm"], { rotation: -150, duration: 0.16, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.6)
        .to(P["right-arm"], { rotation: -160, duration: 0.24, ease: "power2.out" }, 1.56);
      tl.to(P["left-arm"], { rotation: 150, duration: 0.3, ease: "back.out(2.2)" }, 0.24)
        .to(P["left-arm"], { rotation: 128, duration: 0.16, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.6)
        .to(P["left-arm"], { rotation: 140, duration: 0.24, ease: "power2.out" }, 1.56);
      tl.to(P.shield, { rotation: -150, duration: 0.3, ease: "back.out(2)" }, 0.24)
        .to(P.shield, { rotation: -128, duration: 0.16, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.6)
        .to(P.shield, { rotation: -140, duration: 0.24, ease: "power2.out" }, 1.56);
      tl.to(P.plume, { keyframes: [{ rotation: -22, duration: 0.3, ease: "power2.out" }, { rotation: 18, duration: 0.4, ease: "sine.inOut" }, { rotation: -8, duration: 0.3, ease: "sine.inOut" }, { rotation: 0, duration: 0.4, ease: "sine.out" }] }, 0.24);
      // victory stomp
      tl.to(P.rig, { y: -12, duration: 0.16, ease: "power2.out" }, 1.75).to(P.rig, { y: 0, duration: 0.14, ease: "power2.in" }, 1.91);
      tl.to(P.rig, { ...sq(0.08), duration: 0.08, ease: "power2.out" }, 2.05).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.27, ease: "back.out(3)" }, 2.13);
      loops.confetti(tl, P, rand, 0.42);
    },
  },

  thinking: {
    duration: 3,
    pose: {
      look: [0.55, -0.75],
      morph: { mouth: "hmm" },
      parts: {
        head: { rotation: 10 },
        plume: { rotation: -14 },
        ...cheeks({ scaleX: 0.75, scaleY: 0.75 }),
        ...EYES.squint,
        "right-arm": { rotation: 58, x: -6, y: -10 }, // gauntlet under the chin
        mouth: { x: -7, y: -1 },
        sword: { rotation: 72 }, // resting across the lap
        "left-arm": { rotation: 10 },
      },
    },
    loop(tl, { P, look, morph, shapes, shapeToObj, blinkAt }) {
      loops.thought(tl, P);
      tl.to(P.head, { rotation: 13, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P["right-arm"], { y: -7, duration: 0.12, yoyo: true, repeat: 3, ease: "power2.inOut" }, 1.0);
      loops.sway(tl, P.plume, 5, 3, 0, -14);
      tl.to(look, { x: -0.4, y: -0.8, duration: 0.4, ease: "power2.inOut" }, 1.4).to(look, { x: 0.55, y: -0.75, duration: 0.4, ease: "power2.inOut" }, 2.4);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.hmm2), duration: 0.35, ease: "back.out(2)" }, 1.4).to(morph.mouth, { ...shapeToObj(shapes.mouth.hmm), duration: 0.35, ease: "back.out(2)" }, 2.4);
      blinkAt(tl, 2.0);
    },
  },

  wave: {
    duration: 1.2,
    pose: {
      look: [0.15, 0],
      morph: { mouth: "wave" },
      parts: {
        spin: { rotation: 4 },
        head: { rotation: -4 },
        ...cheeks({ scaleX: 1, scaleY: 1 }),
        "right-arm": { rotation: -150, x: 2, y: -4 },
        sword: { rotation: 160 },
        "left-arm": { rotation: 12 },
      },
    },
    loop(tl, { P, blinkAt }) {
      tl.to(P["right-arm"], { rotation: -118, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P.sword, { rotation: 140, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P.spin, { rotation: 1.5, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      loops.sway(tl, P.plume, 8, 1.2, 0);
      tl.to(P.rig, { scaleY: 1.02, scaleX: 0.99, duration: 0.6, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      blinkAt(tl, 0.5);
    },
  },

  walk: {
    duration: 0.9,
    // a proud march in side profile: face slides toward travel, far eye foreshortens
    pose: ({ dir }) => ({
      look: [0.7 * dir, 0],
      parts: {
        rig: { ...sq(0.03) },
        head: { x: 10 * dir, y: -2 },
        plume: { rotation: -14 * dir },
        [dir === 1 ? "left-eye" : "right-eye"]: { scaleX: 0.74, x: 4 * dir },
        [dir === 1 ? "right-eye" : "left-eye"]: { scaleX: 0.96, x: 2 * dir },
        [dir === 1 ? "right-cheek" : "left-cheek"]: { x: -6 * dir, scaleX: 0.7 },
        [dir === 1 ? "left-cheek" : "right-cheek"]: { x: 4 * dir, scaleX: 0.8 },
        "left-leg": { x: 10, rotation: -24 * dir },
        "right-leg": { x: -10, rotation: 24 * dir },
        "left-arm": { rotation: 12 + 22 * dir },
        "right-arm": { rotation: -12 - 22 * dir },
        sword: { rotation: 46 + 22 * dir },
      },
    }),
    loop(tl, { P, dir, blinkAt }) {
      const h = 0.225;
      const swing = (el, from, to) => tl.to(el, { keyframes: [{ rotation: to, duration: 2 * h, ease: "sine.inOut" }, { rotation: from, duration: 2 * h, ease: "sine.inOut" }] }, 0);
      swing(P["left-leg"], -24 * dir, 24 * dir);
      swing(P["right-leg"], 24 * dir, -24 * dir);
      swing(P["left-arm"], 12 + 22 * dir, 12 - 22 * dir);
      swing(P["right-arm"], -12 - 22 * dir, -12 + 22 * dir);
      swing(P.sword, 46 + 22 * dir, 46 - 22 * dir);
      tl.to(P["right-leg"], { y: -7, duration: h, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P["left-leg"], { y: -7, duration: h, yoyo: true, repeat: 1, ease: "sine.inOut" }, 2 * h);
      [0, 2 * h].forEach((t) => {
        tl.to(P.rig, { y: -5, scaleY: 1.02, scaleX: 0.98, duration: h, ease: "power2.out" }, t).to(P.rig, { y: 0, ...sq(0.03), duration: h, ease: "power2.in" }, t + h);
      });
      tl.to(P.plume, { rotation: -22 * dir, duration: h, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P.head, { rotation: 2 * dir, duration: h, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      blinkAt(tl, 0.3);
    },
  },

  sleep: {
    duration: 3.6,
    blink: false,
    track: false,
    pose: {
      look: [0, 0.3],
      morph: { mouth: "o" },
      parts: {
        rig: { scaleY: 0.96, scaleX: 1.03 },
        head: { rotation: -9, y: 5 },
        plume: { rotation: -38 },
        ...cheeks({ scaleX: 0.8, scaleY: 0.8 }),
        ...EYES.closed,
        "left-arm": { rotation: 5 },
        "right-arm": { rotation: -5 },
        sword: { rotation: 104 }, // sword slumps to the ground
      },
    },
    loop(tl, { P, morph, shapes, shapeToObj }) {
      tl.to(P.rig, { scaleY: 0.985, scaleX: 1.015, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth["o-big"]), duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P.head, { rotation: -12, y: 7, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P.plume, { rotation: -44, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      loops.zzz(tl, P, 3.6);
    },
  },

  // signature: sword flourish. Raise, twirl the sword a full turn, plant it with a shield bash and a gleam.
  signature: {
    duration: 1.7,
    blink: false,
    pose: { look: [0.2, -0.3], morph: { mouth: "grin" }, parts: { ...cheeks({ scaleX: 1.1, scaleY: 1.1 }), "right-arm": { rotation: -120 }, sword: { rotation: 130 }, ...SPARKLES_ON } },
    loop(tl, { P }) {
      tl.to(P.rig, { ...sq(0.12), duration: 0.16, ease: "power2.out" }, 0).to(P.rig, { ...sq(-0.06), duration: 0.2, ease: "back.out(2)" }, 0.16);
      tl.to(P["right-arm"], { rotation: -165, duration: 0.25, ease: "back.out(1.8)" }, 0);
      tl.to(P.sword, { rotation: 130 + 360, duration: 0.6, ease: "power2.inOut" }, 0.2).set(P.sword, { rotation: 130 }, 0.8);
      // plant + shield bash
      tl.to(P["right-arm"], { rotation: -150, duration: 0.25, ease: "power3.in" }, 0.85);
      tl.to(P.spin, { rotation: -5, duration: 0.12, ease: "power2.out" }, 0.95).to(P.spin, { rotation: 0, duration: 0.5, ease: "elastic.out(1, 0.45)" }, 1.07);
      tl.to(P["left-arm"], { rotation: 60, x: -6, duration: 0.14, ease: "power3.out" }, 0.95).to(P["left-arm"], { rotation: 16, x: 0, duration: 0.5, ease: "back.out(1.6)" }, 1.1);
      tl.to(P.rig, { ...sq(0.14), duration: 0.08, ease: "power2.out" }, 1.08).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.45, ease: "elastic.out(1.1, 0.4)" }, 1.16);
      tl.to(P.plume, { keyframes: [{ rotation: -26, duration: 0.25, ease: "power2.out" }, { rotation: 20, duration: 0.35, ease: "sine.inOut" }, { rotation: -16, duration: 0.3, ease: "sine.inOut" }, { rotation: 6, duration: 0.3, ease: "sine.inOut" }, { rotation: 0, duration: 0.3, ease: "sine.out" }] }, 0);
      tl.to(P.head, { rotation: 6, duration: 0.3, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.9);
      loops.sparkles(tl, P, 1.7);
    },
  },

  ...reactions({
    armsUp: [160, -160],
    armsOut: [62, -62],
    extra: {
      dragged: { shield: { rotation: -50 }, sword: { rotation: 80 }, plume: { rotation: 20 } },
      scared: { shield: { rotation: -160 }, sword: { rotation: 170 }, plume: { rotation: 0, scaleY: 1.12 } },
    },
  }),
};

export const knightDefinition = {
  name: "knight",
  label: "Knight character",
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
  easing: {
    ...BASE_EASING,
    rig: ["elastic.out(1, 0.6)", 1.4],
    plume: ["elastic.out(1.2, 0.4)", 1.5],
    sword: ["back.out(1.6)", 1.15],
    shield: ["back.out(1.6)", 1.1],
  },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

/**
 * Mount a Knight into `container`.
 * @param {HTMLElement} container
 * @param {{state?: string, trackPointer?: boolean, draggable?: boolean, interactive?: boolean,
 *          autoplay?: boolean, reducedMotion?: boolean, seed?: number}} [options]
 */
export function createKnight(container, options = {}) {
  const api = createCharacter(container, knightDefinition, options);
  shadow("x", 72).flatten(api, 12);
  return api;
}

export default {
  name: "knight",
  title: "Knight",
  nickname: "Sir Clank",
  category: "characters",
  tagline: "Brave, earnest, a little top-heavy",
  create: createKnight,
  states: [...KNIGHT_STATES, "signature"],
};
