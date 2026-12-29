/**
 * SLIME ("Bloop") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: gumdrop body (wide base, domed top) with a soft-serve flick on top,
 *           two big oval eyes, capsule arms, nub feet, translucent belly core.
 *   Palette (7): base #58CC02, light #9DEB4F, deep #3A8F00, belly #D7FFB8,
 *                white #FFFFFF, ink #23303B, blush #FF9DB8
 *                (FX only: gold #FFC800, sky #1CB0F6, orange #FF9600)
 *   Light: top-left. Radial body gradient light->base->deep, 35% white gloss,
 *          soft radial-gradient ground shadow.
 *   Personality: eager, wobbly, a little clumsy. Jelly overshoot on every landing.
 *
 * Usage
 *   import { createSlime } from "./slime.js";
 *   const slime = createSlime(document.querySelector("#host"));
 *   slime.setState("happy"); slime.lookAt(x, y); slime.pause(); slime.play();
 *
 * Signature: the jelly boing. A deep squash, a tall stretch launch, and a wobbling
 * jelly landing with the belly sloshing.
 */
import { gsap } from "gsap";
import { createCharacter } from "../../../src/rig/character.js";

export const SLIME_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];

const C = {
  base: "#58CC02",
  light: "#9DEB4F",
  deep: "#3A8F00",
  belly: "#D7FFB8",
  white: "#FFFFFF",
  ink: "#23303B",
  blush: "#FF9DB8",
  gold: "#FFC800",
  sky: "#1CB0F6",
  orange: "#FF9600",
};

// Mouth shapes: A(x,y) top-c1 top-c2 B(x,y) bottom-c1 bottom-c2 (closed, 2 cubics)
const MOUTHS = {
  smile: [107, 149, 113, 152, 127, 152, 133, 149, 131, 160, 109, 160],
  grin: [99, 146, 111, 150, 129, 150, 141, 146, 139, 173, 101, 173],
  open: [103, 145, 112, 141, 128, 141, 137, 145, 141, 176, 99, 176],
  frown: [107, 161, 111, 150, 129, 150, 133, 161, 128, 157, 112, 157],
  hmm: [109, 155, 116, 152, 126, 150, 133, 152, 128, 157, 114, 158],
  hmm2: [107, 152, 112, 150, 124, 152, 131, 155, 126, 158, 112, 157],
  o: [114, 155, 115, 149, 125, 149, 126, 155, 125, 161, 115, 161],
  "o-big": [113, 155, 114, 147.5, 126, 147.5, 127, 155, 126, 162.5, 114, 162.5],
  scared: [107, 152, 109, 140, 131, 140, 133, 152, 131, 168, 109, 168],
  wave: [102, 147, 112, 151, 128, 151, 138, 147, 135, 167, 105, 167],
};
const r2 = (n) => Math.round(n * 100) / 100;
const mouthPath = (s) => {
  const v = s.map(r2);
  return `M${v[0]} ${v[1]}C${v[2]} ${v[3]} ${v[4]} ${v[5]} ${v[6]} ${v[7]}C${v[8]} ${v[9]} ${v[10]} ${v[11]} ${v[0]} ${v[1]}Z`;
};

// 4-point sparkle centred on (x, y)
const star = (x, y, r) => {
  const k = r * 0.16;
  return `M${x} ${y - r}C${x + k} ${y - k} ${x + k} ${y - k} ${x + r} ${y}C${x + k} ${y + k} ${x + k} ${y + k} ${x} ${y + r}C${x - k} ${y + k} ${x - k} ${y + k} ${x - r} ${y}C${x - k} ${y - k} ${x - k} ${y - k} ${x} ${y - r}Z`;
};

const CONFETTI = Array.from({ length: 14 }, (_, i) => i);
const confettiColor = (i) => [C.gold, C.sky, C.blush, C.light, C.orange][i % 5];

const radial = (id, cx, cy, r, stops) =>
  `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${stops
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`)
    .join("")}</radialGradient>`;

function markup(u) {
  const greenStops = [
    [0, C.light],
    [0.45, C.base],
    [1, C.deep],
  ];
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -40 280 280" class="kiro-character kiro-slime">
  <defs>
    ${radial(`${u}-body`, 92, 88, 150, greenStops)}
    ${radial(`${u}-armL`, 52, 136, 44, greenStops)}
    ${radial(`${u}-armR`, 176, 136, 44, greenStops)}
    ${radial(`${u}-legL`, 84, 190, 34, [[0, C.base], [1, C.deep]])}
    ${radial(`${u}-legR`, 142, 190, 34, [[0, C.base], [1, C.deep]])}
    ${radial(`${u}-eyeL`, 91, 112, 26, [[0, C.white], [0.55, C.white], [1, "#E3ECF2"]])}
    ${radial(`${u}-eyeR`, 137, 112, 26, [[0, C.white], [0.55, C.white], [1, "#E3ECF2"]])}
    ${radial(`${u}-belly`, 120, 184, 50, [[0, C.belly, 0.55], [0.6, C.belly, 0.28], [1, C.belly, 0]])}
    ${radial(`${u}-shadow`, 120, 214, 76, [[0, C.ink, 0.28], [0.55, C.ink, 0.14], [1, C.ink, 0]])}
    <clipPath id="${u}-clipL"><ellipse cx="97" cy="120" rx="17" ry="21"/></clipPath>
    <clipPath id="${u}-clipR"><ellipse cx="143" cy="120" rx="17" ry="21"/></clipPath>
    <clipPath id="${u}-mouthclip"><path data-morph="mouth" d="${mouthPath(MOUTHS.smile)}"/></clipPath>
  </defs>

  <g data-part="shadow"><g data-part="shadow-shape"><circle cx="120" cy="214" r="76" fill="url(#${u}-shadow)"/></g></g>

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="left-leg"><rect x="77" y="188" width="28" height="26" rx="13" fill="url(#${u}-legL)"/></g>
    <g data-part="right-leg"><rect x="135" y="188" width="28" height="26" rx="13" fill="url(#${u}-legR)"/></g>
    <g data-part="tuft"><path d="M100 68C101 48 118 36 141 29C136 40 136 50 142 58C146 63 144 68 140 70Z" fill="url(#${u}-body)"/></g>

    <g data-part="body">
      <path data-shape="body" d="M120 56C158 56 186 92 194 140C199 172 196 198 168 204C150 207 90 207 72 204C44 198 41 172 46 140C54 92 82 56 120 56Z" fill="url(#${u}-body)"/>
      <g data-part="belly"><g data-part="belly-shape"><circle cx="120" cy="184" r="50" fill="url(#${u}-belly)"/></g></g>
      <path data-shape="gloss" d="M64 118C63 98 74 80 94 68C101 64 106 71 100 75C86 85 77 99 75 116C74 124 64 125 64 118Z" fill="${C.white}" opacity="0.35"/>
      <ellipse data-shape="gloss-dot" cx="106" cy="62.5" rx="4" ry="2.6" fill="${C.white}" opacity="0.5"/>
    </g>

    <g data-part="head">
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="72" cy="148" rx="10" ry="6" fill="${C.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="168" cy="148" rx="10" ry="6" fill="${C.blush}"/></g>
        <g data-part="left-eye">
          <g data-part="left-eye-open">
            <ellipse cx="97" cy="120" rx="17" ry="21" fill="url(#${u}-eyeL)"/>
            <g data-part="left-pupil">
              <circle cx="97" cy="122" r="10" fill="${C.ink}"/>
              <circle cx="93" cy="117" r="3.8" fill="${C.white}"/>
              <circle cx="101" cy="126.5" r="1.7" fill="${C.white}"/>
            </g>
            <g clip-path="url(#${u}-clipL)">
              <g data-part="left-eyelid">
                <path d="M74 90H120V136C112 144 82 144 74 136Z" fill="url(#${u}-body)"/>
                <path d="M78 137C85 144.5 109 144.5 116 137" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
              </g>
              <g data-part="left-blink">
                <path d="M74 90H120V136C112 144 82 144 74 136Z" fill="url(#${u}-body)"/>
                <path d="M78 137C85 144.5 109 144.5 116 137" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
              </g>
            </g>
          </g>
          <g data-part="left-eye-happy"><path d="M84 124C89 111 105 111 110 124" fill="none" stroke="${C.ink}" stroke-width="5.5" stroke-linecap="round"/></g>
          <g data-part="left-eye-closed"><path d="M85 121C90 131 104 131 109 121" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/></g>
        </g>
        <g data-part="right-eye">
          <g data-part="right-eye-open">
            <ellipse cx="143" cy="120" rx="17" ry="21" fill="url(#${u}-eyeR)"/>
            <g data-part="right-pupil">
              <circle cx="143" cy="122" r="10" fill="${C.ink}"/>
              <circle cx="139" cy="117" r="3.8" fill="${C.white}"/>
              <circle cx="147" cy="126.5" r="1.7" fill="${C.white}"/>
            </g>
            <g clip-path="url(#${u}-clipR)">
              <g data-part="right-eyelid">
                <path d="M120 90H166V136C158 144 128 144 120 136Z" fill="url(#${u}-body)"/>
                <path d="M124 137C131 144.5 155 144.5 162 137" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
              </g>
              <g data-part="right-blink">
                <path d="M120 90H166V136C158 144 128 144 120 136Z" fill="url(#${u}-body)"/>
                <path d="M124 137C131 144.5 155 144.5 162 137" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round"/>
              </g>
            </g>
          </g>
          <g data-part="right-eye-happy"><path d="M130 124C135 111 151 111 156 124" fill="none" stroke="${C.ink}" stroke-width="5.5" stroke-linecap="round"/></g>
          <g data-part="right-eye-closed"><path d="M131 121C136 131 150 131 155 121" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/></g>
        </g>
        <g data-part="mouth">
          <path data-part="mouth-shape" data-morph="mouth" d="${mouthPath(MOUTHS.smile)}" fill="${C.ink}"/>
          <g clip-path="url(#${u}-mouthclip)"><ellipse cx="120" cy="169" rx="13" ry="8" fill="${C.blush}"/></g>
        </g>
      </g>
    </g>

    <g data-part="left-arm"><rect x="47" y="132" width="22" height="42" rx="11" fill="url(#${u}-armL)"/></g>
    <g data-part="right-arm"><rect x="171" y="132" width="22" height="42" rx="11" fill="url(#${u}-armR)"/></g>
  </g>
  </g>

  <g data-part="fx">
    <g data-part="sparkle-1"><path d="${star(54, 78, 10)}" fill="${C.gold}"/></g>
    <g data-part="sparkle-2"><path d="${star(188, 70, 8)}" fill="${C.gold}"/></g>
    <g data-part="tear"><path d="M80 134C83 140 86 143 86 147C86 151 83 153 80 153C77 153 74 151 74 147C74 143 77 140 80 134Z" fill="${C.sky}"/><ellipse cx="78" cy="147" rx="1.6" ry="2.4" fill="${C.white}" opacity="0.8"/></g>
    <g data-part="sweat"><path d="M182 74C185 80 188 83 188 87C188 91 185 93 182 93C179 93 176 91 176 87C176 83 179 80 182 74Z" fill="${C.sky}"/><ellipse cx="180" cy="87" rx="1.6" ry="2.4" fill="${C.white}" opacity="0.8"/></g>
    <g data-part="dot-1"><circle cx="170" cy="84" r="4.5" fill="${C.white}" stroke="#C9D3DB" stroke-width="2"/></g>
    <g data-part="dot-2"><circle cx="183" cy="67" r="6.5" fill="${C.white}" stroke="#C9D3DB" stroke-width="2"/></g>
    <g data-part="dot-3"><circle cx="199" cy="45" r="9.5" fill="${C.white}" stroke="#C9D3DB" stroke-width="2"/></g>
    ${[1, 2, 3]
      .map((i) => `<g data-part="z-${i}"><path d="M163 74H177L163 88H177" fill="none" stroke="${C.ink}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>`)
      .join("")}
    ${CONFETTI.map((i) =>
      i % 3 === 0
        ? `<g data-part="confetti-${i}"><circle cx="120" cy="96" r="3.6" fill="${confettiColor(i)}"/></g>`
        : `<g data-part="confetti-${i}"><rect x="117" y="91" width="6" height="10" rx="2" fill="${confettiColor(i)}"/></g>`,
    ).join("")}
  </g>
  </g>
</svg>`;
}

// ---------- rig: joints and pivots (SVG user units) ----------
const origins = {
  shadow: [120, 214],
  "shadow-shape": [120, 214],
  lean: [120, 214],
  rig: [120, 214],
  spin: [120, 140],
  body: [120, 214],
  belly: [120, 184],
  "belly-shape": [120, 184],
  tuft: [121, 64],
  head: [120, 182], // neck
  face: [120, 135],
  "left-cheek": [72, 148],
  "right-cheek": [168, 148],
  "left-eye": [97, 120],
  "right-eye": [143, 120],
  "left-eye-open": [97, 120],
  "right-eye-open": [143, 120],
  "left-eye-happy": [97, 118],
  "right-eye-happy": [143, 118],
  "left-eye-closed": [97, 126],
  "right-eye-closed": [143, 126],
  "left-pupil": [97, 122],
  "right-pupil": [143, 122],
  "left-eyelid": [97, 90],
  "right-eyelid": [143, 90],
  "left-blink": [97, 90],
  "right-blink": [143, 90],
  mouth: [120, 154],
  "left-arm": [58, 141], // shoulder
  "right-arm": [182, 141],
  "left-leg": [91, 194], // hip
  "right-leg": [149, 194],
  "sparkle-1": [54, 78],
  "sparkle-2": [188, 70],
  tear: [80, 146],
  sweat: [182, 86],
  "dot-1": [170, 84],
  "dot-2": [183, 67],
  "dot-3": [199, 45],
  "z-1": [170, 81],
  "z-2": [170, 81],
  "z-3": [170, 81],
  ...Object.fromEntries(CONFETTI.map((i) => [`confetti-${i}`, [120, 96]])),
};

// Joint limits documented for app authors (degrees / units).
export const SLIME_LIMITS = {
  head: { rotation: [-15, 15] },
  "left-arm": { rotation: [-20, 170] },
  "right-arm": { rotation: [-170, 20] },
  "left-leg": { rotation: [-30, 30] },
  "right-leg": { rotation: [-30, 30] },
  pupils: { x: [-6, 6], y: [-7, 7] },
};

const T = { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 };
const cheeks = (o) => ({ "left-cheek": o, "right-cheek": o });
const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    rig: { ...T },
    spin: { rotation: 0 },
    body: { scaleX: 1, scaleY: 1 },
    belly: { x: 0 },
    tuft: { rotation: 0, scaleX: 1, scaleY: 1 },
    head: { x: 0, y: 0, rotation: 0 },
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    "left-eye": { x: 0, scaleX: 1, scaleY: 1 },
    "right-eye": { x: 0, scaleX: 1, scaleY: 1 },
    "left-eye-open": { scaleX: 1, scaleY: 1, opacity: 1 },
    "right-eye-open": { scaleX: 1, scaleY: 1, opacity: 1 },
    "left-eye-happy": { scaleX: 0.6, scaleY: 0.6, opacity: 0 },
    "right-eye-happy": { scaleX: 0.6, scaleY: 0.6, opacity: 0 },
    "left-eye-closed": { scaleX: 0.7, scaleY: 0.7, opacity: 0 },
    "right-eye-closed": { scaleX: 0.7, scaleY: 0.7, opacity: 0 },
    "left-pupil": { scaleX: 1, scaleY: 1 },
    "right-pupil": { scaleX: 1, scaleY: 1 },
    "left-eyelid": { scaleY: 0, rotation: 0 },
    "right-eyelid": { scaleY: 0, rotation: 0 },
    mouth: { x: 0, y: 0, scaleX: 1, scaleY: 1 },
    "left-arm": { x: 0, y: 0, rotation: 18 },
    "right-arm": { x: 0, y: 0, rotation: -18 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    "sparkle-1": { scaleX: 0.4, scaleY: 0.4, rotation: 0, opacity: 0 },
    "sparkle-2": { scaleX: 0.4, scaleY: 0.4, rotation: 0, opacity: 0 },
    tear: { y: 0, opacity: 0 },
    sweat: { y: 0, opacity: 0 },
    "dot-1": { y: 0, scaleX: 0.3, scaleY: 0.3, opacity: 0 },
    "dot-2": { y: 0, scaleX: 0.3, scaleY: 0.3, opacity: 0 },
    "dot-3": { y: 0, scaleX: 0.3, scaleY: 0.3, opacity: 0 },
    "z-1": { ...T, opacity: 0 },
    "z-2": { ...T, opacity: 0 },
    "z-3": { ...T, opacity: 0 },
    ...Object.fromEntries(CONFETTI.map((i) => [`confetti-${i}`, { ...T, opacity: 0 }])),
  },
};

const cheeksF = (o) => ({ "left-cheek": o, "right-cheek": o });
const happyEyes = {
  "left-eye-open": { scaleY: 0.1, opacity: 0 },
  "right-eye-open": { scaleY: 0.1, opacity: 0 },
  "left-eye-happy": { scaleX: 1, scaleY: 1, opacity: 1 },
  "right-eye-happy": { scaleX: 1, scaleY: 1, opacity: 1 },
};
const sq = (a) => ({ scaleY: 1 - a, scaleX: 1 + a * 0.85 }); // volume-keeping squash
const ease = gsap.parseEase;

// ---------- animation states ----------
const states = {
  idle: {
    duration: 4,
    pose: { parts: {} },
    loop(tl, { P, look, blinkAt }) {
      tl.to(P.rig, { scaleY: 1.03, scaleX: 0.985, duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P["left-arm"], { rotation: "+=5", duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P["right-arm"], { rotation: "-=5", duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P.tuft, { keyframes: [{ rotation: 5, duration: 1, ease: "sine.inOut" }, { rotation: -5, duration: 2, ease: "sine.inOut" }, { rotation: 0, duration: 1, ease: "sine.inOut" }] }, 0);
      // occasional look-around
      tl.to(look, { x: -0.75, y: -0.15, duration: 0.35, ease: "power2.inOut" }, 1.1);
      tl.to(P.head, { rotation: -4, duration: 0.55, ease: "back.out(2)" }, 1.1);
      tl.to(look, { x: 0.7, y: 0.25, duration: 0.4, ease: "power2.inOut" }, 1.9);
      tl.to(P.head, { rotation: 3, duration: 0.55, ease: "back.out(2)" }, 1.9);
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
      parts: {
        ...happyEyes,
        ...cheeks({ scaleX: 1.12, scaleY: 1.12 }),
        "left-arm": { rotation: 145 },
        "right-arm": { rotation: -145 },
        "sparkle-1": { scaleX: 1, scaleY: 1, opacity: 1 },
        "sparkle-2": { scaleX: 1, scaleY: 1, opacity: 1 },
      },
    },
    loop(tl, { P }) {
      // anticipation -> launch -> hang -> fall -> land squash -> jelly settle
      tl.to(P.rig, { ...sq(0.14), duration: 0.12, ease: "power2.out" }, 0)
        .to(P.rig, { ...sq(-0.1), duration: 0.18, ease: "power2.out" }, 0.12)
        .to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.2, ease: "power1.inOut" }, 0.3)
        .to(P.rig, { ...sq(-0.06), duration: 0.16, ease: "power2.in" }, 0.5)
        .to(P.rig, { ...sq(0.15), duration: 0.1, ease: "power2.out" }, 0.66)
        .to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.24, ease: "elastic.out(1.2, 0.5)" }, 0.76);
      tl.to(P.rig, { y: -36, duration: 0.3, ease: "power2.out" }, 0.12).to(P.rig, { y: 0, duration: 0.24, ease: "power2.in" }, 0.42);
      tl.to(P["left-arm"], { rotation: "+=18", duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P["right-arm"], { rotation: "-=18", duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P.tuft, { keyframes: [{ rotation: -14, duration: 0.3, ease: "power2.out" }, { rotation: 10, duration: 0.3, ease: "sine.inOut" }, { rotation: -6, duration: 0.2, ease: "sine.inOut" }, { rotation: 0, duration: 0.2, ease: "sine.out" }] }, 0);
      tl.to([P["sparkle-1"], P["sparkle-2"]], { keyframes: [{ scaleX: 0.6, scaleY: 0.6, duration: 0.5, ease: "sine.inOut" }, { scaleX: 1, scaleY: 1, duration: 0.5, ease: "sine.inOut" }], rotation: 90, duration: 1, ease: "none", stagger: 0 }, 0);
      tl.set([P["sparkle-1"], P["sparkle-2"]], { rotation: 0 }, 1); // 90deg == 0deg for a 4-point star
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
        rig: { ...sq(0.1) },
        head: { y: 8 },
        tuft: { rotation: 28 },
        ...cheeks({ opacity: 0, scaleX: 0.6, scaleY: 0.6 }),
        "left-eyelid": { scaleY: 0.42, rotation: -14 },
        "right-eyelid": { scaleY: 0.42, rotation: 14 },
        "left-arm": { rotation: 6, y: 4 },
        "right-arm": { rotation: -6, y: 4 },
      },
    },
    loop(tl, { P, blinkAt }) {
      tl.to(P.rig, { scaleY: 0.925, scaleX: 1.06, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P.head, { rotation: -3, y: 9.5, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P.tuft, { rotation: 32, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P.tear, { opacity: 1, duration: 0.3, ease: "power2.out" }, 0.4)
        .to(P.tear, { y: 24, duration: 1.6, ease: "power1.in" }, 0.4)
        .to(P.tear, { opacity: 0, duration: 0.3, ease: "power2.in" }, 1.7)
        .set(P.tear, { y: 0 }, 2.9);
      blinkAt(tl, 1.2, 2.6);
    },
  },

  celebrate: {
    duration: 2.4,
    blink: false,
    refresh: true, // new confetti spread every cycle (live); baked exports keep cycle 1
    pose: {
      look: [0, -0.3],
      morph: { mouth: "open" },
      parts: {
        ...happyEyes,
        ...cheeks({ scaleX: 1.12, scaleY: 1.12 }),
        "left-arm": { rotation: 150 },
        "right-arm": { rotation: -150 },
      },
    },
    loop(tl, { P, rand }) {
      // anticipation
      tl.to(P.rig, { ...sq(0.22), duration: 0.22, ease: "power2.out" }, 0);
      tl.to(P["left-arm"], { rotation: 115, duration: 0.22, ease: "power2.out" }, 0);
      tl.to(P["right-arm"], { rotation: -115, duration: 0.22, ease: "power2.out" }, 0);
      // jump + spin
      tl.to(P.rig, { y: -58, duration: 0.4, ease: "power3.out" }, 0.22).to(P.rig, { y: 0, duration: 0.3, ease: "power2.in" }, 0.62);
      tl.to(P.rig, { ...sq(-0.16), duration: 0.18, ease: "power2.out" }, 0.22)
        .to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.22, ease: "sine.inOut" }, 0.4)
        .to(P.rig, { ...sq(-0.07), duration: 0.17, ease: "power2.in" }, 0.75)
        .to(P.rig, { ...sq(0.2), duration: 0.12, ease: "power2.out" }, 0.92)
        .to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.5, ease: "elastic.out(1.1, 0.4)" }, 1.04);
      tl.to(P.spin, { rotation: 360, duration: 0.65, ease: "power2.inOut" }, 0.3).set(P.spin, { rotation: 0 }, 0.96);
      // arms fling up then wave
      tl.to(P["left-arm"], { rotation: 165, duration: 0.3, ease: "back.out(2)" }, 0.22)
        .to(P["left-arm"], { rotation: 140, duration: 0.15, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.55)
        .to(P["left-arm"], { rotation: 150, duration: 0.25, ease: "power2.out" }, 1.45);
      tl.to(P["right-arm"], { rotation: -165, duration: 0.3, ease: "back.out(2)" }, 0.22)
        .to(P["right-arm"], { rotation: -140, duration: 0.15, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.55)
        .to(P["right-arm"], { rotation: -150, duration: 0.25, ease: "power2.out" }, 1.45);
      tl.to(P.tuft, { keyframes: [{ rotation: -18, duration: 0.3, ease: "power2.out" }, { rotation: 14, duration: 0.4, ease: "sine.inOut" }, { rotation: -8, duration: 0.3, ease: "sine.inOut" }, { rotation: 0, duration: 0.4, ease: "sine.out" }] }, 0.22);
      // little happy hop to finish
      tl.to(P.rig, { y: -14, duration: 0.16, ease: "power2.out" }, 1.7).to(P.rig, { y: 0, duration: 0.14, ease: "power2.in" }, 1.86);
      tl.to(P.rig, { ...sq(0.08), duration: 0.08, ease: "power2.out" }, 2.0).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.3, ease: "back.out(3)" }, 2.08);
      // confetti burst: ballistic arcs (out on x, rise then t^2 fall on y)
      const spread = CONFETTI.map(() => ({}));
      tl.call(() => spread.forEach((s) => {
        const a = -Math.PI / 2 + (rand() - 0.5) * 2.4;
        const d = 70 + rand() * 35;
        Object.assign(s, { dx: Math.cos(a) * d * 1.1, dy: Math.sin(a) * d, rot: (rand() - 0.5) * 900, fade: 1.45 + rand() * 0.3, sc: 0.7 + rand() * 0.5 });
      }), null, 0);
      CONFETTI.forEach((i) => {
        const el = P[`confetti-${i}`];
        const s = spread[i];
        tl.set(el, { x: 0, y: 0, rotation: 0, opacity: 1, scaleX: () => s.sc, scaleY: () => s.sc }, 0.4);
        tl.to(el, { x: () => s.dx, duration: 1.3, ease: "power2.out" }, 0.4);
        tl.to(el, { y: () => s.dy, duration: 0.45, ease: "power2.out" }, 0.4);
        tl.to(el, { y: () => s.dy + 110, duration: 0.95, ease: "power2.in" }, 0.85);
        tl.to(el, { rotation: () => s.rot, duration: 1.4, ease: "power1.out" }, 0.4);
        tl.to(el, { opacity: 0, duration: 0.3, ease: "power2.in" }, 1.45 + (i % 4) * 0.08);
      });
    },
  },

  thinking: {
    duration: 3,
    pose: {
      look: [0.55, -0.75],
      morph: { mouth: "hmm" },
      parts: {
        head: { rotation: 12 },
        tuft: { rotation: -10 },
        ...cheeks({ scaleX: 0.75, scaleY: 0.75 }),
        "right-eyelid": { scaleY: 0.32, rotation: -6 },
        "right-arm": { rotation: 72, x: -28, y: 28 }, // hand to chin
        mouth: { x: -8, y: -2 },
      },
    },
    loop(tl, { P, look, morph, shapes, shapeToObj, blinkAt }) {
      ["dot-1", "dot-2", "dot-3"].forEach((d, i) => {
        tl.to(P[d], { opacity: 1, scaleX: 1, scaleY: 1, duration: 0.35, ease: "back.out(3)" }, 0.2 + i * 0.3);
        tl.to(P[d], { y: -3, duration: 0.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.9 + i * 0.12);
        tl.to(P[d], { opacity: 0, scaleX: 0.6, scaleY: 0.6, duration: 0.3, ease: "power2.in" }, 2.3 + i * 0.06);
        tl.set(P[d], { scaleX: 0.3, scaleY: 0.3 }, 2.8);
      });
      tl.to(P.head, { rotation: 15, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P["right-arm"], { rotation: 64, duration: 0.12, yoyo: true, repeat: 3, ease: "power2.inOut" }, 1.0);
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
        spin: { rotation: 5 }, // body tilts into the wave
        head: { rotation: -4 },
        ...cheeks({ scaleX: 1, scaleY: 1 }),
        "right-arm": { rotation: -155, x: 4, y: -6 },
        "left-arm": { rotation: 14 },
      },
    },
    loop(tl, { P, blinkAt }) {
      tl.to(P["right-arm"], { rotation: -122, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P.spin, { rotation: 2, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P.tuft, { keyframes: [{ rotation: 7, duration: 0.3, ease: "sine.inOut" }, { rotation: -7, duration: 0.6, ease: "sine.inOut" }, { rotation: 0, duration: 0.3, ease: "sine.inOut" }] }, 0);
      tl.to(P.rig, { scaleY: 1.025, scaleX: 0.99, duration: 0.6, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      blinkAt(tl, 0.5);
    },
  },

  walk: {
    duration: 0.9,
    // side profile: face slides toward travel direction, far eye foreshortens,
    // feet tuck under the centre; legs and arms swing in opposition.
    pose: ({ dir }) => ({
      look: [0.7 * dir, 0],
      parts: {
        rig: { ...sq(0.04), scaleX: 0.98 },
        head: { x: 24 * dir, y: -2 },
        belly: { x: 9 * dir },
        tuft: { rotation: -12 * dir },
        [dir === 1 ? "left-eye" : "right-eye"]: { scaleX: 0.7, x: 4 * dir },
        [dir === 1 ? "right-eye" : "left-eye"]: { scaleX: 0.96 },
        [dir === 1 ? "right-cheek" : "left-cheek"]: { x: -12 * dir, scaleX: 0.7 },
        [dir === 1 ? "left-cheek" : "right-cheek"]: { x: 6 * dir, scaleX: 0.8 },
        "left-leg": { x: 16, rotation: -26 * dir },
        "right-leg": { x: -16, rotation: 26 * dir },
        "left-arm": { rotation: 10 + 24 * dir },
        "right-arm": { rotation: -10 - 24 * dir },
      },
    }),
    loop(tl, { P, dir, blinkAt }) {
      const h = 0.225;
      const swing = (el, from, to) =>
        tl.to(el, { keyframes: [{ rotation: to, duration: 2 * h, ease: "sine.inOut" }, { rotation: from, duration: 2 * h, ease: "sine.inOut" }] }, 0);
      swing(P["left-leg"], -26 * dir, 26 * dir);
      swing(P["right-leg"], 26 * dir, -26 * dir);
      swing(P["left-arm"], 10 + 24 * dir, 10 - 24 * dir);
      swing(P["right-arm"], -10 - 24 * dir, -10 + 24 * dir);
      // swing leg lifts mid-stride
      tl.to(P["right-leg"], { y: -6, duration: h, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P["left-leg"], { y: -6, duration: h, yoyo: true, repeat: 1, ease: "sine.inOut" }, 2 * h);
      // bob: high on passing frames, low + squashed on contact frames
      [0, 2 * h].forEach((t) => {
        tl.to(P.rig, { y: -5, scaleY: 1.02, scaleX: 0.97, duration: h, ease: "power2.out" }, t).to(P.rig, { y: 0, ...sq(0.04), scaleX: 0.98, duration: h, ease: "power2.in" }, t + h);
      });
      tl.to(P.tuft, { rotation: -18 * dir, duration: h, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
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
        rig: { scaleY: 0.94, scaleX: 1.05 },
        head: { rotation: -8, y: 6 },
        tuft: { rotation: -22 },
        ...cheeks({ scaleX: 0.8, scaleY: 0.8 }),
        "left-eye-open": { scaleY: 0.1, opacity: 0 },
        "right-eye-open": { scaleY: 0.1, opacity: 0 },
        "left-eye-closed": { scaleX: 1, scaleY: 1, opacity: 1 },
        "right-eye-closed": { scaleX: 1, scaleY: 1, opacity: 1 },
        "left-arm": { rotation: 6 },
        "right-arm": { rotation: -6 },
      },
    },
    loop(tl, { P, morph, shapes, shapeToObj }) {
      tl.to(P.rig, { scaleY: 0.985, scaleX: 1.025, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth["o-big"]), duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P.head, { rotation: -10, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P.tuft, { rotation: -26, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      // Zzz: three letters on a shared 3.6s phase, all hidden at phase 0 so entry never pops
      const zs = [P["z-1"], P["z-2"], P["z-3"]];
      const rise = ease("power1.out");
      const grow = ease("power2.out");
      const phase = { p: 0 };
      tl.to(phase, {
        p: 1,
        duration: 3.6,
        ease: "none", // phase driver only; each Z's motion below is eased
        onUpdate: () => {
          zs.forEach((z, i) => {
            const lp = (((phase.p * 3.6 - i * 0.6) % 3.6) + 3.6) % 3.6 / 2.4;
            if (lp >= 1) return gsap.set(z, { opacity: 0 });
            const op = lp < 0.2 ? lp / 0.2 : lp > 0.7 ? (1 - lp) / 0.3 : 1;
            const s = (0.55 + 0.55 * grow(lp)) * (1 + i * 0.12);
            gsap.set(z, { x: 22 * lp + 4 * Math.sin(lp * Math.PI * 2), y: -48 * rise(lp), rotation: -10 + 20 * lp, scaleX: s, scaleY: s, opacity: op * op * (3 - 2 * op) });
          });
        },
      }, 0);
    },
  },

  // signature: the jelly boing. Deep squash, tall stretch launch, wobbling jelly landing.
  signature: {
    duration: 1.5,
    blink: false,
    pose: { morph: { mouth: "grin" }, parts: { ...happyEyes, ...cheeksF({ scaleX: 1.12, scaleY: 1.12 }), "left-arm": { rotation: 60 }, "right-arm": { rotation: -60 } } },
    loop(tl, { P }) {
      tl.to(P.rig, { ...sq(0.3), duration: 0.18, ease: "power2.out" }, 0)
        .to(P.rig, { ...sq(-0.24), y: -44, duration: 0.26, ease: "power3.out" }, 0.18)
        .to(P.rig, { ...sq(-0.05), y: -50, duration: 0.14, ease: "sine.out" }, 0.44)
        .to(P.rig, { scaleX: 1, scaleY: 1, y: 0, duration: 0.22, ease: "power2.in" }, 0.58)
        .to(P.rig, { ...sq(0.26), duration: 0.08, ease: "power2.out" }, 0.8)
        .to(P.rig, { keyframes: [{ ...sq(-0.12), duration: 0.12, ease: "sine.inOut" }, { ...sq(0.08), duration: 0.12, ease: "sine.inOut" }, { ...sq(-0.04), duration: 0.12, ease: "sine.inOut" }, { scaleX: 1, scaleY: 1, duration: 0.26, ease: "sine.out" }] }, 0.88);
      tl.to(P["left-arm"], { rotation: 165, duration: 0.24, ease: "back.out(2)" }, 0.18).to(P["left-arm"], { rotation: 60, duration: 0.5, ease: "elastic.out(1, 0.45)" }, 0.8);
      tl.to(P["right-arm"], { rotation: -165, duration: 0.24, ease: "back.out(2)" }, 0.18).to(P["right-arm"], { rotation: -60, duration: 0.5, ease: "elastic.out(1, 0.45)" }, 0.8);
      tl.to(P.tuft, { keyframes: [{ rotation: -24, scaleY: 1.2, duration: 0.3, ease: "power2.out" }, { rotation: 18, scaleY: 0.9, duration: 0.3, ease: "sine.inOut" }, { rotation: -8, scaleY: 1, duration: 0.3, ease: "sine.inOut" }, { rotation: 0, duration: 0.4, ease: "sine.out" }] }, 0.18);
      tl.to(P.belly, { keyframes: [{ x: 6, duration: 0.12, ease: "sine.inOut" }, { x: -5, duration: 0.12, ease: "sine.inOut" }, { x: 3, duration: 0.12, ease: "sine.inOut" }, { x: 0, duration: 0.2, ease: "sine.out" }] }, 0.88);
    },
  },

  // ----- internal reaction states (drag); not part of the public 8 -----
  dragged: {
    internal: true,
    duration: 0.8,
    pose: {
      look: [0, -0.2],
      morph: { mouth: "o" },
      parts: {
        "left-eye-open": { scaleX: 1.06, scaleY: 1.06 },
        "right-eye-open": { scaleX: 1.06, scaleY: 1.06 },
        "left-arm": { rotation: 62 },
        "right-arm": { rotation: -62 },
        "left-leg": { rotation: 10, y: 2 },
        "right-leg": { rotation: -10, y: 2 },
        rig: { ...sq(-0.05) },
      },
    },
    loop(tl, { P }) {
      tl.to(P["left-leg"], { rotation: -8, duration: 0.2, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P["right-leg"], { rotation: 8, duration: 0.2, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.1);
    },
  },
  scared: {
    internal: true,
    duration: 0.4,
    blink: false,
    pose: {
      look: [0, 0],
      morph: { mouth: "scared" },
      parts: {
        rig: { ...sq(-0.06) },
        ...cheeks({ opacity: 0, scaleX: 0.6, scaleY: 0.6 }),
        tuft: { rotation: 0, scaleY: 1.15 },
        "left-eye-open": { scaleX: 1.18, scaleY: 1.18 },
        "right-eye-open": { scaleX: 1.18, scaleY: 1.18 },
        "left-pupil": { scaleX: 0.62, scaleY: 0.62 },
        "right-pupil": { scaleX: 0.62, scaleY: 0.62 },
        "left-arm": { rotation: 160 },
        "right-arm": { rotation: -160 },
        sweat: { opacity: 1 },
      },
    },
    loop(tl, { P }) {
      tl.to(P["left-arm"], { rotation: 135, duration: 0.1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P["right-arm"], { rotation: -135, duration: 0.1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P.spin, { rotation: 2.5, duration: 0.05, yoyo: true, repeat: 7, ease: "sine.inOut" }, 0);
      tl.to(P.sweat, { y: 8, duration: 0.4, ease: "power1.in" }, 0);
    },
  },
};

export const slimeDefinition = {
  name: "slime",
  label: "Slime character",
  markup,
  origins,
  rest,
  states,
  transitionDuration: 0.45,
  lookAnchor: "face",
  lookTargets: [
    { part: "left-pupil", x: 6, y: 7 },
    { part: "right-pupil", x: 6, y: 7 },
    { part: "face", x: 4, y: 3 },
  ],
  morphs: {
    mouth: { shapes: MOUTHS, build: mouthPath, targets: ['[data-morph="mouth"]'] },
  },
  easing: {
    default: ["power2.inOut", 1],
    rig: ["elastic.out(1, 0.55)", 1.5],
    body: ["elastic.out(1, 0.55)", 1.5],
    tuft: ["elastic.out(1.2, 0.4)", 1.4],
    head: ["back.out(1.6)", 1],
    "left-arm": ["back.out(1.7)", 1.1],
    "right-arm": ["back.out(1.7)", 1.1],
    "left-eye-happy": ["back.out(2.5)", 0.9],
    "left-eye-closed": ["back.out(2)", 1.2],
    "right-eye-closed": ["back.out(2)", 1.2],
    "right-eye-happy": ["back.out(2.5)", 0.9],
  },
  pokeExclude: ["rig"],
  pokeIntro: ({ P }) =>
    gsap
      .timeline()
      .to(P.rig, { ...sq(0.26), y: 0, duration: 0.09, ease: "power2.out" })
      .to(P.rig, { ...sq(-0.14), y: -18, duration: 0.18, ease: "power2.out" })
      .to(P.rig, { ...sq(0.1), y: 0, duration: 0.16, ease: "power2.in" })
      .to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.45, ease: "elastic.out(1, 0.45)" }),
  landIntro: ({ P }) =>
    gsap
      .timeline()
      .to(P.rig, { ...sq(0.18), y: 0, duration: 0.1, ease: "power2.out" })
      .to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.6, ease: "elastic.out(1, 0.45)" }),
  onRender: ({ P, gsap: g }) => {
    // shadow shrinks and fades as the body leaves the ground
    const lift = Math.max(0, -g.getProperty(P.rig, "y"));
    const k = Math.min(lift, 80) / 80;
    g.set(P.shadow, { scaleX: 1 - k * 0.45, scaleY: 1 - k * 0.45, opacity: 1 - k * 0.55 });
  },
};

/**
 * Mount a Slime into `container`.
 * @param {HTMLElement} container
 * @param {{state?: string, trackPointer?: boolean, draggable?: boolean, interactive?: boolean,
 *          autoplay?: boolean, reducedMotion?: boolean, seed?: number}} [options]
 */
export function createSlime(container, options = {}) {
  const api = createCharacter(container, slimeDefinition, options);
  gsap.set(api.parts["shadow-shape"], { scaleY: 12 / 76 }); // circle -> flat ellipse (radial falloff stays soft)
  gsap.set(api.parts["belly-shape"], { scaleY: 0.42 });
  return api;
}

export default {
  name: "slime",
  title: "Slime",
  category: "characters",
  nickname: "Bloop",
  tagline: "Eager, wobbly, a little clumsy",
  create: createSlime,
  states: [...SLIME_STATES, "signature"],
};
