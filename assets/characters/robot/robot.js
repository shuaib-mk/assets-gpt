/**
 * ROBOT ("Bolt") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: rounded-box head with side bolts and a dark face screen, spring antenna
 *           with a light bulb, rounded-box torso with a chest panel, capsule arms with
 *           round hands, piston legs on wide feet.
 *   Palette (5 hues): blue #7FD7FF / #1CB0F6 / #0A7FBF, screen #23303B / #34495C,
 *           glow #B8F7FF / #8CF2FF, gold bulb #FFE066 / #FFC800 / #E0A000, red #FF4B4B (+ white)
 *   Light: top-left. Radial clay gradients, 35% gloss on head and torso, soft ground shadow.
 *   Personality: precise, cheerful, a bit jittery. Snappy back.out moves, the antenna
 *           boings after every stop, the bulb shows its mood.
 *
 * Eyes and mouth glow on the screen (cyan sclera, cyan arcs, cyan mouth).
 *
 * Signature: antenna sparks. The antenna shoots up, the bulb crackles, lightning bolts
 * fly, the robot jolts with wide eyes and then grins.
 */
import { gsap } from "gsap";
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, sq, cheeks, radial, clay, eyes, EYES, mouth, fx, SPARKLES_ON, loops, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST } from "../../../src/rig/kit.js";

export const ROBOT_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];

const C = {
  blue: ["#7FD7FF", "#1CB0F6", "#0A7FBF"],
  screen: ["#34495C", "#23303B"],
  glow: ["#E6FDFF", "#B8F7FF", "#8CF2FF"],
  gold: ["#FFE066", "#FFC800", "#E0A000"],
  red: "#FF4B4B",
  white: FX.white,
};

const SPARKS = [0, 1, 2, 3, 4];
const bolt = (x, y) => `M${x - 2} ${y - 7}L${x + 3} ${y - 1}L${x - 1} ${y}L${x + 2} ${y + 7}L${x - 3} ${y + 1}L${x + 1} ${y}Z`;
const EYE = { cx: [102, 138], cy: 96, rx: 12, ry: 14 };
const MOUTH = { cx: 120, cy: 121, s: 0.55 };
const FXPOS = {
  sparkles: [[46, 60, 10], [196, 52, 8]],
  tear: [92, 116],
  sweat: [182, 58],
  dots: [[164, 40, 4.5], [178, 26, 6.5], [195, 8, 9.5]],
  z: [166, 36],
  confetti: [120, 40],
  zColor: C.blue[2],
};

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: C.screen[1], lidLine: C.glow[2], arc: C.glow[2], sclera: C.glow[1], scleraEdge: C.glow[2] });
  const m = mouth(u, { ...MOUTH, fill: C.glow[2], tongue: null });
  const sh = shadow(u, 70);
  const f = fx(FXPOS);
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-robot">
  <defs>
    ${clay(`${u}-head`, 120, 98, 58, C.blue)}
    ${clay(`${u}-torso`, 120, 176, 42, C.blue)}
    ${clay(`${u}-armL`, 78, 172, 22, C.blue)}
    ${clay(`${u}-armR`, 162, 172, 22, C.blue)}
    ${radial(`${u}-deep`, 110, 180, 60, [[0, C.blue[1]], [1, C.blue[2]]])}
    ${radial(`${u}-screen`, 104, 80, 70, [[0, C.screen[0]], [1, C.screen[1]]])}
    ${clay(`${u}-bulb`, 120, 27, 10, C.gold)}
    ${radial(`${u}-bulbglow`, 120, 27, 18, [[0, C.gold[0], 0.9], [0.5, C.gold[1], 0.35], [1, C.gold[1], 0]])}
    ${radial(`${u}-chestglow`, 110, 172, 10, [[0, "#FF9A9A"], [0.6, C.red], [1, "#D33131"]])}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="left-leg">
      <rect x="97" y="194" width="10" height="12" rx="3" fill="${C.blue[2]}"/>
      <rect x="86" y="202" width="30" height="12" rx="6" fill="url(#${u}-deep)"/>
    </g>
    <g data-part="right-leg">
      <rect x="133" y="194" width="10" height="12" rx="3" fill="${C.blue[2]}"/>
      <rect x="124" y="202" width="30" height="12" rx="6" fill="url(#${u}-deep)"/>
    </g>

    <g data-part="body">
      <rect x="108" y="136" width="24" height="16" rx="4" fill="${C.blue[2]}"/>
      <rect data-shape="body" x="80" y="146" width="80" height="58" rx="18" fill="url(#${u}-torso)"/>
      <rect x="97" y="158" width="46" height="30" rx="9" fill="url(#${u}-screen)"/>
      <g data-part="chest-light"><circle cx="110" cy="173" r="6" fill="url(#${u}-chestglow)"/></g>
      <g data-part="chest-bars">
        <rect x="121" y="166" width="15" height="4" rx="2" fill="${C.glow[2]}"/>
        <rect x="121" y="176" width="10" height="4" rx="2" fill="${C.glow[2]}" opacity="0.7"/>
      </g>
      <path data-shape="gloss" d="M86 168C86 158 90 152 97 150C101 149 102 153 99 154C94 156 92 161 92 167C92 172 86 172 86 168Z" fill="${C.white}" opacity="0.35"/>
    </g>

    <g data-part="head">
      <g data-part="antenna">
        <rect x="117" y="30" width="6" height="26" rx="3" fill="${C.blue[2]}"/>
        <g data-part="bulb-glow"><circle cx="120" cy="27" r="18" fill="url(#${u}-bulbglow)"/></g>
        ${SPARKS.map((i) => `<g data-part="spark-${i}"><path d="${bolt(120, 27)}" fill="${i % 2 ? C.glow[1] : C.gold[0]}" stroke="${C.gold[2]}" stroke-width="1" stroke-linejoin="round"/></g>`).join("")}
        <g data-part="bulb"><circle cx="120" cy="27" r="9" fill="url(#${u}-bulb)"/><circle cx="117" cy="24" r="2.6" fill="${C.white}" opacity="0.8"/></g>
      </g>
      <rect x="55" y="82" width="14" height="30" rx="6" fill="${C.blue[2]}"/>
      <rect x="171" y="82" width="14" height="30" rx="6" fill="${C.blue[2]}"/>
      <rect x="64" y="50" width="112" height="94" rx="32" fill="url(#${u}-head)"/>
      <rect x="75" y="63" width="90" height="70" rx="24" fill="url(#${u}-screen)"/>
      <path data-shape="gloss" d="M70 92C70 72 80 58 96 54C102 53 103 58 99 60C86 64 79 76 79 92C79 98 70 98 70 92Z" fill="${C.white}" opacity="0.35"/>
      <path d="M86 70C92 67 100 66 108 66" fill="none" stroke="${C.white}" stroke-width="3" stroke-linecap="round" opacity="0.18"/>
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="87" cy="115" rx="6" ry="3.6" fill="${FX.blush}" opacity="0.85"/></g>
        <g data-part="right-cheek"><ellipse cx="153" cy="115" rx="6" ry="3.6" fill="${FX.blush}" opacity="0.85"/></g>
        ${e.left}
        ${e.right}
        ${m.markup}
      </g>
    </g>

    <g data-part="left-arm">
      <rect x="69" y="150" width="20" height="38" rx="10" fill="url(#${u}-armL)"/>
      <circle cx="79" cy="155" r="9" fill="${C.blue[2]}"/>
      <circle cx="79" cy="192" r="10.5" fill="url(#${u}-deep)"/>
      <circle cx="76" cy="189" r="3" fill="${C.white}" opacity="0.35"/>
    </g>
    <g data-part="right-arm">
      <rect x="151" y="150" width="20" height="38" rx="10" fill="url(#${u}-armR)"/>
      <circle cx="161" cy="155" r="9" fill="${C.blue[2]}"/>
      <circle cx="161" cy="192" r="10.5" fill="url(#${u}-deep)"/>
      <circle cx="158" cy="189" r="3" fill="${C.white}" opacity="0.35"/>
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
  ...shadow("x", 70).origins,
  lean: [120, 214],
  rig: [120, 214],
  spin: [120, 140],
  body: [120, 204],
  head: [120, 146], // neck
  face: [120, 98],
  antenna: [120, 54],
  bulb: [120, 27],
  "bulb-glow": [120, 27],
  ...Object.fromEntries(SPARKS.map((i) => [`spark-${i}`, [120, 27]])),
  "chest-light": [110, 173],
  "chest-bars": [121, 172],
  "left-cheek": [87, 115],
  "right-cheek": [153, 115],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [79, 155], // shoulder
  "right-arm": [161, 155],
  "left-leg": [102, 196], // hip
  "right-leg": [138, 196],
  ...f0.origins,
};

export const ROBOT_LIMITS = {
  head: { rotation: [-15, 15], note: "celebrate spins the head a full turn on its neck" },
  antenna: { rotation: [-45, 45] },
  "left-arm": { rotation: [-20, 170] },
  "right-arm": { rotation: [-170, 20] },
  "left-leg": { rotation: [-22, 22] },
  "right-leg": { rotation: [-22, 22] },
  pupils: { x: [-4.2, 4.2], y: [-4.7, 4.7] },
};

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    body: { scaleX: 1, scaleY: 1 },
    antenna: { rotation: 0, scaleY: 1 },
    bulb: { scaleX: 1, scaleY: 1, opacity: 1 },
    "bulb-glow": { scaleX: 0.8, scaleY: 0.8, opacity: 0.55 },
    ...Object.fromEntries(SPARKS.map((i) => [`spark-${i}`, { x: 0, y: 0, rotation: 0, scaleX: 0.4, scaleY: 0.4, opacity: 0 }])),
    "chest-light": { scaleX: 1, scaleY: 1, opacity: 1 },
    "chest-bars": { scaleX: 1, opacity: 1 },
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 14 },
    "right-arm": { x: 0, y: 0, rotation: -14 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    ...f0.rest,
  },
};

/** Antenna boing after a stop: damped wobble. */
const boing = (tl, P, t, amp = 12) =>
  tl.to(P.antenna, { keyframes: [{ rotation: amp, duration: 0.1, ease: "power2.out" }, { rotation: -amp * 0.6, duration: 0.14, ease: "sine.inOut" }, { rotation: amp * 0.3, duration: 0.14, ease: "sine.inOut" }, { rotation: 0, duration: 0.16, ease: "sine.out" }] }, t);

const states = {
  idle: {
    duration: 4,
    pose: { parts: {} },
    loop(tl, { P, look, blinkAt }) {
      loops.breathe(tl, P.rig, 1, 4, 0.02);
      tl.to(P["left-arm"], { rotation: "+=4", duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P["right-arm"], { rotation: "-=4", duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P["bulb-glow"], { scaleX: 1, scaleY: 1, opacity: 0.85, duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P["chest-light"], { opacity: 0.45, scaleX: 0.85, scaleY: 0.85, duration: 0.5, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0);
      tl.to(P["chest-bars"], { scaleX: 0.55, duration: 0.25, yoyo: true, repeat: 15, ease: "power2.inOut" }, 0);
      // scanning look-around: snappy head ticks, antenna boings after each
      tl.to(look, { x: -0.8, y: 0, duration: 0.22, ease: "power3.out" }, 1.1);
      tl.to(P.head, { rotation: -6, duration: 0.35, ease: "back.out(2.6)" }, 1.1);
      boing(tl, P, 1.3, 10);
      tl.to(look, { x: 0.8, y: 0.1, duration: 0.22, ease: "power3.out" }, 2.0);
      tl.to(P.head, { rotation: 6, duration: 0.35, ease: "back.out(2.6)" }, 2.0);
      boing(tl, P, 2.2, -10);
      tl.to(look, { x: 0, y: 0, duration: 0.25, ease: "power3.out" }, 3.0);
      tl.to(P.head, { rotation: 0, duration: 0.4, ease: "back.out(2)" }, 3.0);
      boing(tl, P, 3.2, 7);
      blinkAt(tl, 0.6);
      blinkAt(tl, 3.6);
    },
  },

  happy: {
    duration: 1,
    blink: false,
    pose: {
      morph: { mouth: "grin" },
      parts: {
        ...EYES.happy,
        ...cheeks({ scaleX: 1.15, scaleY: 1.15 }),
        "left-arm": { rotation: 145 },
        "right-arm": { rotation: -145 },
        "bulb-glow": { scaleX: 1.2, scaleY: 1.2, opacity: 1 },
        ...SPARKLES_ON,
      },
    },
    loop(tl, { P }) {
      loops.hop(tl, P.rig, 0, 26);
      tl.to(P["left-arm"], { rotation: "+=18", duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P["right-arm"], { rotation: "-=18", duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P.antenna, { keyframes: [{ rotation: 0, scaleY: 0.8, duration: 0.12, ease: "power2.out" }, { scaleY: 1.15, duration: 0.18, ease: "power2.out" }, { scaleY: 1, rotation: -10, duration: 0.3, ease: "sine.inOut" }, { rotation: 8, duration: 0.2, ease: "sine.inOut" }, { rotation: 0, duration: 0.2, ease: "sine.out" }] }, 0);
      tl.to(P.bulb, { scaleX: 1.25, scaleY: 1.25, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P["chest-light"], { scaleX: 1.3, scaleY: 1.3, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      loops.sparkles(tl, P, 1);
    },
  },

  sad: {
    duration: 3,
    blink: "slow",
    pose: {
      look: [0, 0.6],
      morph: { mouth: "frown" },
      parts: {
        rig: { ...sq(0.05) },
        head: { y: 6, rotation: -5 },
        antenna: { rotation: -42 },
        bulb: { opacity: 0.55 },
        "bulb-glow": { opacity: 0, scaleX: 0.6, scaleY: 0.6 },
        "chest-light": { opacity: 0.3 },
        "chest-bars": { scaleX: 0.3, opacity: 0.4 },
        ...cheeks({ opacity: 0, scaleX: 0.6, scaleY: 0.6 }),
        ...EYES.sad,
        "left-arm": { rotation: 3, y: 3 },
        "right-arm": { rotation: -3, y: 3 },
      },
    },
    loop(tl, { P, blinkAt }) {
      tl.to(P.rig, { scaleY: 0.93, scaleX: 1.05, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P.head, { rotation: -2, y: 8, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P.antenna, { rotation: -48, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      // the bulb flickers like it is running low
      tl.to(P.bulb, { opacity: 0.25, duration: 0.08, yoyo: true, repeat: 3, ease: "power2.inOut" }, 2.1);
      loops.tear(tl, P, 0.4, 18);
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
      parts: {
        ...EYES.happy,
        ...cheeks({ scaleX: 1.15, scaleY: 1.15 }),
        "left-arm": { rotation: 150 },
        "right-arm": { rotation: -150 },
        "bulb-glow": { scaleX: 1.2, scaleY: 1.2, opacity: 1 },
      },
    },
    loop(tl, { P, rand }) {
      tl.to(P.rig, { ...sq(0.22), duration: 0.22, ease: "power2.out" }, 0);
      tl.to(P["left-arm"], { rotation: 115, duration: 0.22, ease: "power2.out" }, 0);
      tl.to(P["right-arm"], { rotation: -115, duration: 0.22, ease: "power2.out" }, 0);
      tl.to(P.rig, { y: -44, duration: 0.4, ease: "power3.out" }, 0.22).to(P.rig, { y: 0, duration: 0.3, ease: "power2.in" }, 0.62);
      tl.to(P.rig, { ...sq(-0.15), duration: 0.18, ease: "power2.out" }, 0.22)
        .to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.22, ease: "sine.inOut" }, 0.4)
        .to(P.rig, { ...sq(-0.06), duration: 0.17, ease: "power2.in" }, 0.75)
        .to(P.rig, { ...sq(0.2), duration: 0.12, ease: "power2.out" }, 0.92)
        .to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.5, ease: "elastic.out(1.1, 0.4)" }, 1.04);
      // head does a full turn on its neck at the top of the jump
      tl.to(P.head, { rotation: 360, duration: 0.7, ease: "back.inOut(1.4)" }, 0.26).set(P.head, { rotation: 0 }, 0.96);
      boing(tl, P, 0.96, 16);
      // arms windmill
      tl.to(P["left-arm"], { rotation: 165, duration: 0.3, ease: "back.out(2)" }, 0.22)
        .to(P["left-arm"], { rotation: 135, duration: 0.15, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.55)
        .to(P["left-arm"], { rotation: 150, duration: 0.25, ease: "power2.out" }, 1.45);
      tl.to(P["right-arm"], { rotation: -165, duration: 0.3, ease: "back.out(2)" }, 0.22)
        .to(P["right-arm"], { rotation: -135, duration: 0.15, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.55)
        .to(P["right-arm"], { rotation: -150, duration: 0.25, ease: "power2.out" }, 1.45);
      tl.to(P.bulb, { scaleX: 1.35, scaleY: 1.35, duration: 0.12, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0.4);
      tl.to(P["chest-light"], { scaleX: 1.35, scaleY: 1.35, duration: 0.12, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0.46);
      tl.to(P.rig, { y: -14, duration: 0.16, ease: "power2.out" }, 1.7).to(P.rig, { y: 0, duration: 0.14, ease: "power2.in" }, 1.86);
      tl.to(P.rig, { ...sq(0.08), duration: 0.08, ease: "power2.out" }, 2.0).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.3, ease: "back.out(3)" }, 2.08);
      loops.confetti(tl, P, rand, 0.4);
    },
  },

  thinking: {
    duration: 3,
    pose: {
      look: [0.55, -0.75],
      morph: { mouth: "hmm" },
      parts: {
        head: { rotation: 11 },
        antenna: { rotation: -10 },
        ...cheeks({ scaleX: 0.75, scaleY: 0.75 }),
        ...EYES.squint,
        "right-arm": { rotation: 66, x: -18, y: -12 }, // hand to chin
        "left-arm": { rotation: 10 },
      },
    },
    loop(tl, { P, look, morph, shapes, shapeToObj, blinkAt }) {
      loops.thought(tl, P);
      tl.to(P.head, { rotation: 14, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P["right-arm"], { y: -9, duration: 0.12, yoyo: true, repeat: 3, ease: "power2.inOut" }, 1.0);
      // processing: bulb and chest blink in a loading rhythm
      [0.2, 0.6, 1.0, 1.4, 1.8, 2.2].forEach((t) => {
        tl.to(P.bulb, { opacity: 0.35, scaleX: 0.85, scaleY: 0.85, duration: 0.1, ease: "power2.in" }, t).to(P.bulb, { opacity: 1, scaleX: 1, scaleY: 1, duration: 0.2, ease: "power2.out" }, t + 0.1);
      });
      tl.to(P["chest-bars"], { scaleX: 0.3, duration: 0.375, yoyo: true, repeat: 7, ease: "power2.inOut" }, 0);
      tl.to(look, { x: -0.4, y: -0.8, duration: 0.3, ease: "power3.out" }, 1.4).to(look, { x: 0.55, y: -0.75, duration: 0.3, ease: "power3.out" }, 2.4);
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
        spin: { rotation: 5 },
        head: { rotation: -5 },
        ...cheeks({ scaleX: 1, scaleY: 1 }),
        "right-arm": { rotation: -155, x: 3, y: -5 },
        "left-arm": { rotation: 12 },
        "bulb-glow": { opacity: 0.9, scaleX: 1, scaleY: 1 },
      },
    },
    loop(tl, { P, blinkAt }) {
      tl.to(P["right-arm"], { rotation: -120, duration: 0.3, yoyo: true, repeat: 3, ease: "back.inOut(1.4)" }, 0);
      tl.to(P.spin, { rotation: 2, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      loops.sway(tl, P.antenna, 9, 1.2, 0);
      tl.to(P.rig, { scaleY: 1.02, scaleX: 0.99, duration: 0.6, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      blinkAt(tl, 0.5);
    },
  },

  walk: {
    duration: 0.9,
    pose: ({ dir }) => ({
      look: [0.7 * dir, 0],
      parts: {
        rig: { ...sq(0.03) },
        head: { x: 10 * dir, y: -2 },
        antenna: { rotation: -12 * dir },
        [dir === 1 ? "left-eye" : "right-eye"]: { scaleX: 0.72, x: 4 * dir },
        [dir === 1 ? "right-eye" : "left-eye"]: { scaleX: 0.96, x: 2 * dir },
        [dir === 1 ? "right-cheek" : "left-cheek"]: { x: -6 * dir, scaleX: 0.7 },
        [dir === 1 ? "left-cheek" : "right-cheek"]: { x: 4 * dir, scaleX: 0.8 },
        "left-leg": { x: 8, rotation: -20 * dir },
        "right-leg": { x: -8, rotation: 20 * dir },
        "left-arm": { rotation: 10 + 24 * dir },
        "right-arm": { rotation: -10 - 24 * dir },
      },
    }),
    loop(tl, { P, dir, blinkAt }) {
      const h = 0.225;
      // robotic gait: each half-step uses back.inOut so limbs hit their marks with a tiny overshoot
      const swing = (el, from, to) => tl.to(el, { keyframes: [{ rotation: to, duration: 2 * h, ease: "back.inOut(1.2)" }, { rotation: from, duration: 2 * h, ease: "back.inOut(1.2)" }] }, 0);
      swing(P["left-leg"], -20 * dir, 20 * dir);
      swing(P["right-leg"], 20 * dir, -20 * dir);
      swing(P["left-arm"], 10 + 24 * dir, 10 - 24 * dir);
      swing(P["right-arm"], -10 - 24 * dir, -10 + 24 * dir);
      tl.to(P["right-leg"], { y: -6, duration: h, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P["left-leg"], { y: -6, duration: h, yoyo: true, repeat: 1, ease: "sine.inOut" }, 2 * h);
      [0, 2 * h].forEach((t) => {
        tl.to(P.rig, { y: -4, scaleY: 1.02, scaleX: 0.98, duration: h, ease: "power2.out" }, t).to(P.rig, { y: 0, ...sq(0.03), duration: h, ease: "power2.in" }, t + h);
      });
      tl.to(P.antenna, { rotation: -20 * dir, duration: h, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P["chest-bars"], { scaleX: 0.5, duration: h, yoyo: true, repeat: 3, ease: "power2.inOut" }, 0);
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
        antenna: { rotation: -30 },
        bulb: { opacity: 0.6 },
        "bulb-glow": { opacity: 0.2, scaleX: 0.7, scaleY: 0.7 },
        "chest-light": { opacity: 0.5 },
        "chest-bars": { scaleX: 0.2, opacity: 0.35 },
        ...cheeks({ scaleX: 0.8, scaleY: 0.8 }),
        ...EYES.closed,
        "left-arm": { rotation: 5 },
        "right-arm": { rotation: -5 },
      },
    },
    loop(tl, { P, morph, shapes, shapeToObj }) {
      tl.to(P.rig, { scaleY: 0.985, scaleX: 1.015, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth["o-big"]), duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P.head, { rotation: -12, y: 7, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P.antenna, { rotation: -36, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P["bulb-glow"], { opacity: 0.45, scaleX: 0.9, scaleY: 0.9, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P["chest-light"], { opacity: 0.15, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      loops.zzz(tl, P, 3.6);
    },
  },

  // signature: antenna sparks. Antenna shoots up, the bulb crackles, bolts fly, the robot jolts.
  signature: {
    duration: 1.5,
    blink: false,
    pose: { look: [0, -0.4], morph: { mouth: "scared" }, parts: { ...EYES.wide, "left-arm": { rotation: 60 }, "right-arm": { rotation: -60 } } },
    loop(tl, { P, morph, shapes, shapeToObj }) {
      tl.to(P.antenna, { scaleY: 1.3, duration: 0.12, ease: "back.out(3)" }, 0).to(P.antenna, { scaleY: 1, duration: 0.5, ease: "elastic.out(1.2, 0.35)" }, 0.9);
      // crackle: bulb and glow strobe
      [0.1, 0.22, 0.34, 0.5, 0.62].forEach((t, i) => {
        tl.to(P.bulb, { scaleX: 1.5, scaleY: 1.5, duration: 0.05, ease: "power3.out" }, t).to(P.bulb, { scaleX: 1.05, scaleY: 1.05, duration: 0.07, ease: "power2.in" }, t + 0.05);
        tl.to(P["bulb-glow"], { scaleX: 1.9 - i * 0.08, scaleY: 1.9 - i * 0.08, opacity: 1, duration: 0.05, ease: "power3.out" }, t).to(P["bulb-glow"], { scaleX: 1, scaleY: 1, opacity: 0.6, duration: 0.07, ease: "power2.in" }, t + 0.05);
      });
      SPARKS.forEach((_, i) => {
        const a = -Math.PI / 2 + (i - (SPARKS.length - 1) / 2) * 0.62;
        const el = P[`spark-${i}`];
        const t0 = 0.1 + (i % 3) * 0.12;
        tl.set(el, { x: 0, y: 0, scaleX: 0.4, scaleY: 0.4, opacity: 1, rotation: (a * 180) / Math.PI + 90 }, t0);
        tl.to(el, { x: Math.cos(a) * 30, y: Math.sin(a) * 30, scaleX: 1, scaleY: 1, duration: 0.28, ease: "power3.out" }, t0);
        tl.to(el, { opacity: 0, scaleX: 0.5, scaleY: 0.5, duration: 0.16, ease: "power2.in" }, t0 + 0.22);
        tl.set(el, { x: 0, y: 0 }, 1.45);
      });
      // electric jolt: rapid shake, then a relieved happy bounce
      tl.to(P.spin, { keyframes: Array.from({ length: 8 }, (_, k) => ({ rotation: k % 2 ? -3 : 3, duration: 0.045, ease: "sine.inOut" })).concat([{ rotation: 0, duration: 0.1, ease: "sine.out" }]) }, 0.1);
      tl.to(P.rig, { ...sq(-0.08), duration: 0.12, ease: "power2.out" }, 0.1).to(P.rig, { ...sq(0.1), duration: 0.3, ease: "power2.inOut" }, 0.6).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.5, ease: "elastic.out(1, 0.45)" }, 0.9);
      tl.to(P["left-arm"], { rotation: 150, duration: 0.14, ease: "back.out(2)" }, 0.1).to(P["left-arm"], { rotation: 60, duration: 0.5, ease: "back.out(1.6)" }, 0.8);
      tl.to(P["right-arm"], { rotation: -150, duration: 0.14, ease: "back.out(2)" }, 0.1).to(P["right-arm"], { rotation: -60, duration: 0.5, ease: "back.out(1.6)" }, 0.8);
      tl.to(P["chest-light"], { scaleX: 1.4, scaleY: 1.4, duration: 0.06, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.1);
      tl.to(P["chest-bars"], { scaleX: 0.2, duration: 0.06, yoyo: true, repeat: 7, ease: "power2.inOut" }, 0.1);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.grin), duration: 0.3, ease: "back.out(2)" }, 0.85);
      tl.to([P["left-pupil"], P["right-pupil"]], { scaleX: 0.7, scaleY: 0.7, duration: 0.08, ease: "power2.out" }, 0.1).to([P["left-pupil"], P["right-pupil"]], { scaleX: 1, scaleY: 1, duration: 0.4, ease: "back.out(2)" }, 0.85);
    },
  },

  ...reactions({
    armsUp: [160, -160],
    armsOut: [60, -60],
    extra: {
      dragged: { antenna: { rotation: 18 } },
      scared: { antenna: { rotation: 0, scaleY: 1.2 }, bulb: { scaleX: 1.3, scaleY: 1.3 }, "chest-light": { scaleX: 1.4, scaleY: 1.4 } },
    },
  }),
};

export const robotDefinition = {
  name: "robot",
  label: "Robot character",
  markup,
  origins,
  rest,
  states,
  transitionDuration: 0.4,
  lookAnchor: "face",
  lookTargets: [
    { part: "left-pupil", x: e0.lookScale.x, y: e0.lookScale.y },
    { part: "right-pupil", x: e0.lookScale.x, y: e0.lookScale.y },
    { part: "face", x: 5, y: 3 },
  ],
  morphs: { mouth: m0.morph },
  easing: {
    ...BASE_EASING,
    head: ["back.out(2.2)", 0.9],
    "left-arm": ["back.out(2)", 1],
    "right-arm": ["back.out(2)", 1],
    antenna: ["elastic.out(1.2, 0.35)", 1.6],
  },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createRobot(container, options = {}) {
  const api = createCharacter(container, robotDefinition, options);
  shadow("x", 70).flatten(api, 12);
  return api;
}

export default {
  name: "robot",
  title: "Robot",
  nickname: "Bolt",
  category: "characters",
  tagline: "Precise, cheerful, a bit jittery",
  create: createRobot,
  states: [...ROBOT_STATES, "signature"],
};
