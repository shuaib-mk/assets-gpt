/**
 * MUSHROOM ("Morel") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: wide domed red cap with white spots and a cream gill rim, a plump cream
 *           stem that is the body, the face on the upper stem under the cap, tiny
 *           stub arms, two round root feet, a little leaf sprout on top of the cap.
 *   Palette (4 hues): cap red #FF8C8C / #FF4B4B / #C93232, stem #FFFBF2 / #FFEBD0 / #E8C9A0,
 *           gill #FFE2C4, leaf #9DEB4F / #58CC02, spores #FFD45C (+ ink, white)
 *   Light: top-left. Radial clay gradients, 35% gloss on cap and stem, soft ground shadow.
 *   Personality: gentle, sleepy, quietly pleased. The cap is heavy: it lags, wobbles and
 *           bounces after every move; the sprout flicks.
 *
 * Signature: spore puff. The cap squashes down hard, springs up, and a cloud of glowing
 * spores bursts from under the rim and drifts away.
 */
import { gsap } from "gsap";
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, sq, cheeks, radial, clay, eyes, mouth, fx, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates, puffs } from "../../../src/rig/kit.js";

export const MUSHROOM_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];

const C = {
  cap: ["#FF8C8C", "#FF4B4B", "#C93232"],
  stem: ["#FFFBF2", "#FFEBD0", "#E8C9A0"],
  gill: "#FFE2C4",
  leaf: ["#C8F59A", "#9DEB4F", "#58CC02"],
  spore: "#FFD45C",
  ink: FX.ink,
  white: FX.white,
};

const EYE = { cx: [103, 137], cy: 128, rx: 13, ry: 16 };
const MOUTH = { cx: 120, cy: 157, s: 0.55 };
const FXPOS = {
  sparkles: [[38, 74, 10], [202, 66, 8]],
  tear: [94, 148],
  sweat: [184, 70],
  dots: [[176, 56, 4.5], [190, 40, 6.5], [206, 20, 9.5]],
  z: [178, 50],
  confetti: [120, 60],
};
const SPORES = puffs("spore", 8, 120, 96, 4.5, C.spore);

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-stem)` });
  const m = mouth(u, MOUTH);
  const sh = shadow(u, 70);
  const f = fx(FXPOS);
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-mushroom">
  <defs>
    ${clay(`${u}-cap`, 120, 64, 72, C.cap)}
    ${clay(`${u}-stem`, 120, 156, 48, C.stem)}
    ${clay(`${u}-armL`, 80, 166, 16, C.stem)}
    ${clay(`${u}-armR`, 160, 166, 16, C.stem)}
    ${radial(`${u}-foot`, 108, 200, 40, [[0, C.stem[1]], [1, C.stem[2]]])}
    ${clay(`${u}-leaf`, 128, 6, 14, C.leaf)}
    ${radial(`${u}-spot`, 104, 36, 40, [[0, C.white], [1, "#FFE9E9"]])}
    ${radial(`${u}-sporeglow`, 120, 96, 16, [[0, C.spore, 0.9], [1, C.spore, 0]])}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="left-leg"><ellipse cx="102" cy="204" rx="17" ry="10" fill="url(#${u}-foot)"/></g>
    <g data-part="right-leg"><ellipse cx="138" cy="204" rx="17" ry="10" fill="url(#${u}-foot)"/></g>

    <g data-part="body">
      <path data-shape="body" d="M120 98C150 98 166 124 168 158C170 188 160 208 120 208C80 208 70 188 72 158C74 124 90 98 120 98Z" fill="url(#${u}-stem)"/>
      <path data-shape="gloss" d="M82 168C80 146 86 128 96 118C100 115 104 119 101 122C93 132 89 148 90 166C90 172 82 173 82 168Z" fill="${C.white}" opacity="0.5"/>
    </g>

    <g data-part="head">
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="88" cy="150" rx="8.5" ry="5" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="152" cy="150" rx="8.5" ry="5" fill="${FX.blush}"/></g>
        ${e.left}
        ${e.right}
        ${m.markup}
      </g>
      <g data-part="cap">
        <path d="M44 88C56 96 88 101 120 101C152 101 184 96 196 88C192 100 160 108 120 108C80 108 48 100 44 88Z" fill="${C.gill}"/>
        <path d="M120 6C168 6 204 42 200 82C199 92 180 96 120 96C60 96 41 92 40 82C36 42 72 6 120 6Z" fill="url(#${u}-cap)"/>
        <ellipse cx="96" cy="36" rx="15" ry="11" fill="url(#${u}-spot)"/>
        <ellipse cx="148" cy="28" rx="10" ry="7.5" fill="url(#${u}-spot)"/>
        <ellipse cx="170" cy="64" rx="12" ry="9" fill="url(#${u}-spot)"/>
        <ellipse cx="66" cy="70" rx="9" ry="7" fill="url(#${u}-spot)"/>
        <ellipse cx="128" cy="70" rx="11" ry="8" fill="url(#${u}-spot)"/>
        <path data-shape="gloss" d="M58 60C62 40 76 24 96 16C102 14 105 20 100 22C84 30 72 44 69 61C68 67 57 66 58 60Z" fill="${C.white}" opacity="0.35"/>
        <g data-part="sprout">
          <path d="M120 8C120 2 121 -2 123 -6" fill="none" stroke="${C.leaf[2]}" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M123 -4C128 -12 138 -14 144 -10C140 -2 130 1 123 -4Z" fill="url(#${u}-leaf)"/>
        </g>
      </g>
    </g>

    <g data-part="left-arm"><rect x="72" y="150" width="16" height="28" rx="8" fill="url(#${u}-armL)"/></g>
    <g data-part="right-arm"><rect x="152" y="150" width="16" height="28" rx="8" fill="url(#${u}-armR)"/></g>
  </g>
  </g>
  <g data-part="spores"><g data-part="spore-glow"><circle cx="120" cy="96" r="16" fill="url(#${u}-sporeglow)"/></g>${SPORES.markup}</g>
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
  body: [120, 208],
  head: [120, 170], // the whole upper stem and cap bend from the middle of the stem
  face: [120, 140],
  cap: [120, 98], // cap sits on the stem top
  sprout: [121, 8],
  "left-cheek": [88, 150],
  "right-cheek": [152, 150],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [80, 154],
  "right-arm": [160, 154],
  "left-leg": [102, 200],
  "right-leg": [138, 200],
  spores: [120, 96],
  "spore-glow": [120, 96],
  ...SPORES.origins,
  ...f0.origins,
};

export const MUSHROOM_LIMITS = {
  head: { rotation: [-15, 15] },
  cap: { rotation: [-20, 20], scaleY: [0.75, 1.15] },
  sprout: { rotation: [-40, 40] },
  "left-arm": { rotation: [-20, 165] },
  "right-arm": { rotation: [-165, 70] },
  pupils: { x: [-4.2, 4.2], y: [-4.8, 4.8] },
};

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    body: { scaleX: 1, scaleY: 1 },
    cap: { rotation: 0, scaleX: 1, scaleY: 1, y: 0 },
    sprout: { rotation: 0 },
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 16 },
    "right-arm": { x: 0, y: 0, rotation: -16 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    "spore-glow": { scaleX: 0.5, scaleY: 0.5, opacity: 0 },
    ...SPORES.rest,
    ...f0.rest,
  },
};

/** Heavy cap: squash on impact, then a wobbling settle. */
const capBounce = (tl, P, t, a = 1, k = 1) =>
  tl.to(P.cap, { keyframes: [{ scaleY: 1 - 0.14 * a, scaleX: 1 + 0.08 * a, y: 4 * a, duration: 0.1 * k, ease: "power2.out" }, { scaleY: 1 + 0.06 * a, scaleX: 0.97, y: -2 * a, duration: 0.14 * k, ease: "sine.inOut" }, { scaleY: 1, scaleX: 1, y: 0, duration: 0.3 * k, ease: "elastic.out(1, 0.5)" }] }, t);
const sporeBurst = (tl, P, t0, power = 1, glow = true) => {
  if (glow) tl.to(P["spore-glow"], { scaleX: 3.2 * power, scaleY: 1.6 * power, opacity: 0.9, duration: 0.2, ease: "power2.out" }, t0).to(P["spore-glow"], { opacity: 0, scaleX: 4 * power, duration: 0.6, ease: "power2.in" }, t0 + 0.2);
  SPORES.ids.forEach((i) => {
    const el = P[`spore-${i}`];
    const a = Math.PI * (0.05 + (0.9 * i) / (SPORES.ids.length - 1)); // fan out below and to the sides
    const d = (58 + (i % 3) * 16) * power;
    const t = t0 + (i % 4) * 0.03;
    tl.set(el, { x: 0, y: 0, scaleX: 0.4, scaleY: 0.4, opacity: 1 }, t);
    tl.to(el, { x: -Math.cos(a) * d, duration: 0.9, ease: "power2.out" }, t);
    tl.to(el, { y: -18 - (i % 3) * 10, duration: 0.35, ease: "power2.out" }, t);
    tl.to(el, { y: -60 - (i % 4) * 8, duration: 0.7, ease: "sine.inOut" }, t + 0.35);
    tl.to(el, { scaleX: 1.2, scaleY: 1.2, duration: 0.5, ease: "power1.out" }, t);
    tl.to(el, { opacity: 0, duration: 0.35, ease: "power2.in" }, t + 0.7);
    tl.set(el, { x: 0, y: 0, scaleX: 0.3, scaleY: 0.3 }, t + 1.08);
  });
};

const states = {
  ...standardStates({
    armsRest: [16, -16],
    armsUp: [135, -135],
    chin: { part: "right-arm", rotation: 62, x: -16, y: -4 },
    wave: { part: "right-arm", rotation: -148, swing: 30, x: 2, y: -4 },
    flops: [{ part: "sprout", amp: 10 }],
    hop: 26,
    jump: 44,
    pose: {
      sad: { cap: { rotation: 6, y: 4, scaleY: 0.94 }, sprout: { rotation: 34 } },
      sleep: { cap: { rotation: -6, y: 6 }, sprout: { rotation: -30 } },
      thinking: { cap: { rotation: 4 } },
      walk: (dir) => ({ cap: { rotation: -4 * dir } }),
    },
    extra: {
      idle: (tl, { P }) => tl.to(P.cap, { rotation: 2, duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0),
      happy: (tl, { P }) => capBounce(tl, P, 0.62, 1, 0.7),
      celebrate: (tl, { P }) => {
        capBounce(tl, P, 0.92, 1.4);
        sporeBurst(tl, P, 0.95, 0.8, false);
      },
      sad: (tl, { P }) => tl.to(P.cap, { rotation: 8, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0),
      walk: (tl, { P, dir }) => {
        [0.225, 0.675].forEach((t) => capBounce(tl, P, t, 0.35, 0.4));
        tl.to(P.cap, { rotation: -7 * dir, duration: 0.225, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      },
      sleep: (tl, { P }) => tl.to(P.cap, { scaleY: 0.97, scaleX: 1.015, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0),
    },
  }),

  signature: {
    duration: 1.8,
    blink: false,
    pose: { look: [0, -0.3], morph: { mouth: "o" }, parts: { "left-arm": { rotation: 40 }, "right-arm": { rotation: -40 } } },
    loop(tl, { P, morph, shapes, shapeToObj }) {
      // gather: cap crushes down, the stem squats
      tl.to(P.cap, { scaleY: 0.78, scaleX: 1.1, y: 8, duration: 0.32, ease: "power2.in" }, 0);
      tl.to(P.rig, { ...sq(0.16), duration: 0.32, ease: "power2.in" }, 0);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { scaleY: 0.6, duration: 0.3, ease: "power2.in" }, 0);
      // poof: cap springs up, spores burst from the rim
      tl.to(P.cap, { scaleY: 1.12, scaleX: 0.95, y: -8, duration: 0.14, ease: "power3.out" }, 0.34).to(P.cap, { scaleY: 1, scaleX: 1, y: 0, duration: 0.7, ease: "elastic.out(1.1, 0.4)" }, 0.48);
      tl.to(P.rig, { ...sq(-0.12), duration: 0.14, ease: "power3.out" }, 0.34).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.6, ease: "elastic.out(1, 0.45)" }, 0.48);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { scaleY: 1, duration: 0.3, ease: "back.out(2)" }, 0.34);
      tl.to(P["left-arm"], { rotation: 120, duration: 0.2, ease: "back.out(2)" }, 0.34).to(P["left-arm"], { rotation: 40, duration: 0.5, ease: "power2.inOut" }, 1.0);
      tl.to(P["right-arm"], { rotation: -120, duration: 0.2, ease: "back.out(2)" }, 0.34).to(P["right-arm"], { rotation: -40, duration: 0.5, ease: "power2.inOut" }, 1.0);
      tl.to(P.sprout, { keyframes: [{ rotation: 30, duration: 0.3, ease: "power2.in" }, { rotation: -34, duration: 0.18, ease: "power3.out" }, { rotation: 14, duration: 0.3, ease: "sine.inOut" }, { rotation: 0, duration: 0.4, ease: "sine.out" }] }, 0);
      sporeBurst(tl, P, 0.36);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.grin), duration: 0.3, ease: "back.out(2)" }, 0.9);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { scaleY: 0.1, opacity: 0, duration: 0.15, ease: "power2.in" }, 1.0);
      tl.to([P["left-eye-happy"], P["right-eye-happy"]], { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.25, ease: "back.out(2)" }, 1.05);
    },
  },

  ...reactions({
    armsUp: [155, -155],
    armsOut: [60, -60],
    extra: { dragged: { cap: { rotation: 8 }, sprout: { rotation: 20 } }, scared: { cap: { scaleY: 1.1, y: -6 }, sprout: { rotation: 0 } } },
  }),
};

export const mushroomDefinition = {
  name: "mushroom",
  label: "Mushroom character",
  markup,
  origins,
  rest,
  states,
  transitionDuration: 0.5,
  lookAnchor: "face",
  lookTargets: [
    { part: "left-pupil", x: e0.lookScale.x, y: e0.lookScale.y },
    { part: "right-pupil", x: e0.lookScale.x, y: e0.lookScale.y },
    { part: "face", x: 4, y: 3 },
  ],
  morphs: { mouth: m0.morph },
  easing: { ...BASE_EASING, cap: ["elastic.out(1, 0.5)", 1.5], sprout: ["elastic.out(1.2, 0.4)", 1.5] },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createMushroom(container, options = {}) {
  const api = createCharacter(container, mushroomDefinition, options);
  shadow("x", 70).flatten(api, 12);
  return api;
}

export default {
  name: "mushroom",
  title: "Mushroom",
  nickname: "Morel",
  category: "characters",
  tagline: "Gentle, sleepy, quietly pleased",
  create: createMushroom,
  states: [...MUSHROOM_STATES, "signature"],
};
