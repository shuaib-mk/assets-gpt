/**
 * PENGUIN ("Pip") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: one egg-shaped body that is also the head, navy back, a white heart-shaped
 *           face mask that runs down into the belly, a short orange beak over the mouth,
 *           flipper wings, wide orange feet, a little tuft on top, a woolly scarf.
 *   Palette (4 hues): navy #5A7BA8 / #2F4B78 / #1C2F52, belly #FFFFFF / #F2F6FB / #D7E2F0,
 *           beak #FFC266 / #FF9600 / #D96E00, scarf #2EC4E8 / #1CB0F6 / #0F86C2 (+ ink)
 *   Light: top-left. Radial clay gradients, 35% gloss on the head, soft ground shadow.
 *   Personality: earnest, wobbly, delighted by small things. Waddles side to side,
 *           flaps both flippers when excited; the scarf tail lags.
 *
 * Signature: belly slide. Leans forward onto its tummy, whooshes forward across the
 * floor with flippers back, pops upright, and shakes off with a flap.
 *
 * Walk is a waddle: no knees, so the whole body rocks side to side over each foot.
 */
import { gsap } from "gsap";
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, sq, cheeks, radial, clay, eyes, mouth, fx, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates, puffs } from "../../../src/rig/kit.js";

export const PENGUIN_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];

const C = {
  navy: ["#5A7BA8", "#2F4B78", "#1C2F52"],
  belly: ["#FFFFFF", "#F2F6FB", "#D7E2F0"],
  beak: ["#FFC266", "#FF9600", "#D96E00"],
  scarf: ["#7EDCF5", "#1CB0F6", "#0F86C2"],
  ink: FX.ink,
  white: FX.white,
};

const EYE = { cx: [104, 136], cy: 96, rx: 13, ry: 16 };
const MOUTH = { cx: 120, cy: 127, s: 0.5 };
const FXPOS = {
  sparkles: [[44, 60, 10], [196, 52, 8]],
  tear: [92, 116],
  sweat: [178, 56],
  dots: [[166, 46, 4.5], [180, 30, 6.5], [196, 10, 9.5]],
  z: [168, 40],
  confetti: [120, 52],
};
const DUST = puffs("dust", 5, 96, 210, 7, "#DCE6F2");

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-mask)`, lidLine: C.navy[2] });
  const m = mouth(u, { ...MOUTH, fill: C.beak[2], tongue: FX.blush });
  const sh = shadow(u, 72);
  const f = fx(FXPOS);
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-penguin">
  <defs>
    ${clay(`${u}-navy`, 120, 124, 76, C.navy)}
    ${clay(`${u}-mask`, 120, 128, 52, C.belly)}
    ${clay(`${u}-beak`, 120, 112, 14, C.beak)}
    ${clay(`${u}-flipL`, 64, 150, 26, C.navy)}
    ${clay(`${u}-flipR`, 176, 150, 26, C.navy)}
    ${radial(`${u}-foot`, 104, 204, 30, [[0, C.beak[0]], [0.5, C.beak[1]], [1, C.beak[2]]])}
    ${clay(`${u}-scarf`, 120, 146, 46, C.scarf)}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="left-leg"><path d="M84 206C84 200 92 198 102 198C112 198 116 202 116 207C116 211 110 213 100 213C90 213 84 211 84 206Z" fill="url(#${u}-foot)"/></g>
    <g data-part="right-leg"><path d="M156 206C156 200 148 198 138 198C128 198 124 202 124 207C124 211 130 213 140 213C150 213 156 211 156 206Z" fill="url(#${u}-foot)"/></g>

    <g data-part="body">
      <path data-shape="body" d="M120 46C162 46 180 88 180 140C180 186 158 206 120 206C82 206 60 186 60 140C60 88 78 46 120 46Z" fill="url(#${u}-navy)"/>
      <path d="M120 150C148 150 164 164 164 180C164 196 146 204 120 204C94 204 76 196 76 180C76 164 92 150 120 150Z" fill="url(#${u}-mask)"/>
      <path data-shape="gloss" d="M70 116C70 90 80 68 98 56C104 52 108 58 103 62C88 74 80 92 80 116C80 122 70 122 70 116Z" fill="${C.white}" opacity="0.35"/>
      <ellipse cx="112" cy="50" rx="4" ry="2.4" fill="${C.white}" opacity="0.5"/>
    </g>

    <g data-part="head">
      <g data-part="tuft"><path d="M114 50C112 40 116 32 124 28C122 36 126 40 130 42C126 44 122 48 120 50Z" fill="${C.navy[2]}"/></g>
      <g data-part="face">
        <path d="M120 78C126 68 136 64 146 66C160 70 166 86 160 104C156 118 140 134 120 140C100 134 84 118 80 104C74 86 80 70 94 66C104 64 114 68 120 78Z" fill="url(#${u}-mask)"/>
        <g data-part="left-cheek"><ellipse cx="90" cy="114" rx="8" ry="5" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="150" cy="114" rx="8" ry="5" fill="${FX.blush}"/></g>
        ${e.left}
        ${e.right}
        ${m.markup}
        <g data-part="beak"><path d="M108 112C108 106 113 104 120 104C127 104 132 106 132 112C132 116 126 120 120 121C114 120 108 116 108 112Z" fill="url(#${u}-beak)"/><ellipse cx="115" cy="108" rx="3" ry="1.6" fill="${C.white}" opacity="0.6"/></g>
      </g>
    </g>

    <g data-part="scarf">
      <path d="M76 138C90 148 150 148 164 138C168 146 166 154 160 158C146 164 94 164 80 158C74 154 72 146 76 138Z" fill="url(#${u}-scarf)"/>
      <path d="M90 150C104 154 136 154 150 150" fill="none" stroke="${C.scarf[0]}" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
      <g data-part="scarf-tail"><path d="M142 152C150 160 154 172 152 184C146 186 140 184 136 180C138 170 136 162 132 156Z" fill="url(#${u}-scarf)"/><path d="M138 182L140 189M144 184L146 191M149 184L151 190" stroke="${C.scarf[2]}" stroke-width="2.6" stroke-linecap="round"/></g>
    </g>

    <g data-part="left-arm"><path d="M70 136C58 148 52 166 54 182C56 188 62 188 66 184C74 172 78 156 80 142Z" fill="url(#${u}-flipL)"/></g>
    <g data-part="right-arm"><path d="M170 136C182 148 188 166 186 182C184 188 178 188 174 184C166 172 162 156 160 142Z" fill="url(#${u}-flipR)"/></g>
  </g>
  </g>
  <g data-part="dust-fx">${DUST.markup}</g>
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
  spin: [120, 180], // low pivot: penguins tip from the belly
  body: [120, 206],
  head: [120, 150],
  face: [120, 104],
  beak: [120, 112],
  tuft: [122, 48],
  scarf: [120, 146],
  "scarf-tail": [138, 154],
  "left-cheek": [90, 114],
  "right-cheek": [150, 114],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [74, 140], // flipper root
  "right-arm": [166, 140],
  "left-leg": [100, 204],
  "right-leg": [140, 204],
  "dust-fx": [96, 210],
  ...DUST.origins,
  ...f0.origins,
};

export const PENGUIN_LIMITS = {
  head: { rotation: [-15, 15] },
  spin: { rotation: [-75, 75], note: "belly slide tips the whole body forward" },
  "left-arm": { rotation: [-30, 120] },
  "right-arm": { rotation: [-120, 30] },
  "scarf-tail": { rotation: [-30, 40] },
  pupils: { x: [-4.6, 4.6], y: [-5.3, 5.3] },
};

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    rig: { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 },
    body: { scaleX: 1, scaleY: 1 },
    beak: { scaleX: 1, scaleY: 1, y: 0 },
    tuft: { rotation: 0 },
    scarf: { rotation: 0 },
    "scarf-tail": { rotation: 0 },
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 6 },
    "right-arm": { x: 0, y: 0, rotation: -6 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    ...DUST.rest,
    ...f0.rest,
  },
};

/** Excited flipper flaps, n beats over dur from t0. */
const flaps = (tl, P, t0, n, dur, amp = 34) => {
  const b = dur / n;
  for (let i = 0; i < n; i++) {
    tl.to(P["left-arm"], { rotation: `+=${amp}`, duration: b / 2, ease: "power2.out" }, t0 + i * b).to(P["left-arm"], { rotation: `-=${amp}`, duration: b / 2, ease: "power2.in" }, t0 + i * b + b / 2);
    tl.to(P["right-arm"], { rotation: `-=${amp}`, duration: b / 2, ease: "power2.out" }, t0 + i * b).to(P["right-arm"], { rotation: `+=${amp}`, duration: b / 2, ease: "power2.in" }, t0 + i * b + b / 2);
  }
};

const states = {
  ...standardStates({
    armsRest: [6, -6],
    armsUp: [80, -80], // flippers only reach about shoulder height
    chin: { part: "right-arm", rotation: 70, x: -18, y: -30 },
    wave: { part: "right-arm", rotation: -105, swing: 26, x: 2, y: -4 },
    flops: [{ part: "scarf-tail", amp: 8 }, { part: "tuft", amp: 8 }],
    hop: 22,
    jump: 42,
    legs: false, // waddle, built below
    headShift: 8,
    pose: {
      sad: { tuft: { rotation: 30 } },
      thinking: { mouth: { x: 0 } },
      walk: (dir) => ({ "left-leg": { x: 0 }, "right-leg": { x: 0 }, spin: { rotation: -7 } }),
    },
    extra: {
      happy: (tl, { P }) => flaps(tl, P, 0, 4, 1, 22),
      celebrate: (tl, { P }) => flaps(tl, P, 0.24, 6, 1.2, 26),
      walk: (tl, { P, dir }) => {
        // waddle: rock over each foot, the lifted foot paddles
        const h = 0.225;
        tl.to(P.spin, { keyframes: [{ rotation: 7, duration: 2 * h, ease: "sine.inOut" }, { rotation: -7, duration: 2 * h, ease: "sine.inOut" }] }, 0);
        tl.to(P["left-leg"], { y: -6, rotation: -10 * dir, duration: h, yoyo: true, repeat: 1, ease: "sine.inOut" }, 2 * h);
        tl.to(P["right-leg"], { y: -6, rotation: -10 * dir, duration: h, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      },
      sleep: (tl, { P }) => tl.to(P.beak, { y: 1.5, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0),
    },
  }),

  signature: {
    duration: 2.2,
    blink: false,
    pose: { look: [0.8, 0], morph: { mouth: "grin" }, parts: {} },
    loop(tl, { P }) {
      // tip forward onto the belly (anticipation: a little crouch back first)
      tl.to(P.spin, { rotation: -6, duration: 0.15, ease: "power2.out" }, 0);
      tl.to(P.rig, { ...sq(0.1), duration: 0.15, ease: "power2.out" }, 0);
      tl.to(P.rig, { x: -30, duration: 0.45, ease: "power2.inOut" }, 0); // backs up for a run-up
      tl.to(P.spin, { rotation: 62, duration: 0.3, ease: "power2.in" }, 0.15);
      tl.to(P.rig, { scaleX: 1, scaleY: 1, y: -8, duration: 0.3, ease: "power2.in" }, 0.15);
      tl.to(P["left-arm"], { rotation: -50, duration: 0.3, ease: "power2.out" }, 0.15);
      tl.to(P["right-arm"], { rotation: 40, duration: 0.3, ease: "power2.out" }, 0.15);
      tl.to([P["left-leg"], P["right-leg"]], { rotation: -60, y: -8, duration: 0.3, ease: "power2.out" }, 0.15);
      // whoosh forward, decelerating, with dust behind
      tl.to(P.rig, { x: 10, duration: 0.7, ease: "power2.out" }, 0.45);
      tl.to(P.rig, { y: -6, duration: 0.1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.45);
      DUST.ids.forEach((i) => {
        const el = P[`dust-${i}`];
        const t = 0.48 + i * 0.1;
        tl.set(el, { x: 10 + i * 12, y: 0, scaleX: 0.4, scaleY: 0.4, opacity: 0.9 }, t);
        tl.to(el, { x: i * 12 - 4, y: -10 - (i % 2) * 6, scaleX: 1.2, scaleY: 1.2, duration: 0.5, ease: "power2.out" }, t);
        tl.to(el, { opacity: 0, duration: 0.3, ease: "power2.in" }, t + 0.3);
        tl.set(el, { x: 0, y: 0, scaleX: 0.3, scaleY: 0.3 }, t + 0.6);
      });
      tl.to(P["scarf-tail"], { rotation: 35, duration: 0.3, ease: "power2.out" }, 0.45).to(P["scarf-tail"], { rotation: 0, duration: 0.6, ease: "elastic.out(1, 0.45)" }, 1.25);
      // pop back upright
      tl.to(P.spin, { rotation: -8, duration: 0.25, ease: "back.out(1.8)" }, 1.15).to(P.spin, { rotation: 0, duration: 0.3, ease: "back.out(2)" }, 1.4);
      tl.to(P.rig, { y: 0, duration: 0.2, ease: "power2.in" }, 1.15);
      tl.to([P["left-leg"], P["right-leg"]], { rotation: 0, y: 0, duration: 0.25, ease: "back.out(2)" }, 1.15);
      tl.to(P.rig, { ...sq(0.14), duration: 0.08, ease: "power2.out" }, 1.35).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.35, ease: "elastic.out(1, 0.45)" }, 1.43);
      // shake off, then waddle-slide back to the mark
      tl.to(P["left-arm"], { rotation: 70, duration: 0.12, yoyo: true, repeat: 3, ease: "sine.inOut" }, 1.4);
      tl.to(P["right-arm"], { rotation: -70, duration: 0.12, yoyo: true, repeat: 3, ease: "sine.inOut" }, 1.4);
      tl.to(P["left-arm"], { rotation: 6, duration: 0.2, ease: "power2.out" }, 1.9);
      tl.to(P["right-arm"], { rotation: -6, duration: 0.2, ease: "power2.out" }, 1.9);
      tl.to(P.rig, { x: 0, duration: 0.6, ease: "power2.inOut" }, 1.6);
      tl.to(P.tuft, { keyframes: [{ rotation: 30, duration: 0.25, ease: "power2.out" }, { rotation: -20, duration: 0.25, ease: "sine.inOut" }, { rotation: 10, duration: 0.25, ease: "sine.inOut" }, { rotation: 0, duration: 0.25, ease: "sine.out" }] }, 1.15);
    },
  },

  ...reactions({
    armsUp: [100, -100],
    armsOut: [50, -50],
    extra: { dragged: { "scarf-tail": { rotation: 26 } }, scared: { tuft: { rotation: 0 }, "scarf-tail": { rotation: -20 } } },
  }),
};

export const penguinDefinition = {
  name: "penguin",
  label: "Penguin character",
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
  easing: { ...BASE_EASING, "scarf-tail": ["elastic.out(1, 0.45)", 1.4], tuft: ["elastic.out(1.2, 0.4)", 1.4], spin: ["back.out(1.6)", 1] },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createPenguin(container, options = {}) {
  const api = createCharacter(container, penguinDefinition, options);
  shadow("x", 72).flatten(api, 12);
  return api;
}

export default {
  name: "penguin",
  title: "Penguin",
  nickname: "Pip",
  category: "characters",
  tagline: "Earnest, wobbly, delighted by small things",
  create: createPenguin,
  states: [...PENGUIN_STATES, "signature"],
};
