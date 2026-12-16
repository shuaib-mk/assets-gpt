/**
 * WIZARD ("Merlo") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: tall pointed hat with a floppy tip, gold band and stars; round face with
 *           bushy white brows, round nose and mustache; big cloud beard; bell robe with
 *           wide sleeves; shoe nubs. Prop: wooden staff with a glowing orb (right hand).
 *   Palette (7 hues): purple #C9A3FF / #A560E8 / #6B35B5, beard #FFFFFF / #F4F4F8 / #D5D8E6,
 *           skin #FFE3CC / #FFD0AA / #F2AE84, gold #FFC800, wood #A9714B / #7A4E33,
 *           orb #E6FDFF / #8CF2FF / #1CB0F6, ink #23303B
 *   Light: top-left. Radial clay gradients, 35% gloss on hat and robe, soft ground shadow.
 *   Personality: wise, theatrical, slightly forgetful. Slow grand gestures, the hat tip
 *           and beard swing after every move, the brows do most of the acting.
 *
 * Signature: cast a spell. The orb charges, flares and throws a ring of stars; the hat
 * hops and the beard bounces.
 */
import { gsap } from "gsap";
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, sq, pair, cheeks, radial, clay, star5, eyes, EYES, mouth, fx, SPARKLES_ON, loops, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST } from "../../../src/rig/kit.js";

export const WIZARD_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];

const C = {
  purple: ["#C9A3FF", "#A560E8", "#6B35B5"],
  beard: ["#FFFFFF", "#F4F4F8", "#D5D8E6"],
  skin: ["#FFE3CC", "#FFD0AA", "#F2AE84"],
  gold: ["#FFE066", "#FFC800", "#E0A000"],
  wood: ["#C98D62", "#A9714B", "#7A4E33"],
  orb: ["#E6FDFF", "#8CF2FF", "#1CB0F6"],
  ink: FX.ink,
  white: FX.white,
};

const SPELL = [0, 1, 2, 3, 4, 5];
const EYE = { cx: [104, 136], cy: 112, rx: 11.5, ry: 13.5 };
const MOUTH = { cx: 120, cy: 145, s: 0.5 };
const FXPOS = {
  sparkles: [[44, 70, 10], [204, 66, 8]],
  tear: [93, 133],
  sweat: [180, 76],
  dots: [[176, 70, 4.5], [190, 56, 6.5], [207, 38, 9.5]],
  z: [176, 64],
  confetti: [120, 70],
};

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-skin)` });
  const m = mouth(u, { ...MOUTH, tongue: FX.blush });
  const sh = shadow(u, 74);
  const f = fx(FXPOS);
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-wizard">
  <defs>
    ${clay(`${u}-robe`, 120, 176, 52, C.purple)}
    ${clay(`${u}-hat`, 120, 56, 46, C.purple)}
    ${clay(`${u}-tip`, 128, 24, 22, C.purple)}
    ${clay(`${u}-sleeveL`, 82, 176, 22, C.purple)}
    ${clay(`${u}-sleeveR`, 158, 176, 22, C.purple)}
    ${radial(`${u}-brim`, 104, 80, 70, [[0, C.purple[1]], [1, C.purple[2]]])}
    ${clay(`${u}-skin`, 120, 110, 44, C.skin)}
    ${clay(`${u}-beard`, 120, 156, 44, C.beard)}
    ${radial(`${u}-wood`, 154, 150, 60, [[0, C.wood[0]], [0.5, C.wood[1]], [1, C.wood[2]]])}
    ${clay(`${u}-orb`, 158, 110, 12, C.orb)}
    ${radial(`${u}-orbglow`, 158, 110, 26, [[0, C.orb[0], 0.9], [0.45, C.orb[1], 0.45], [1, C.orb[1], 0]])}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="left-leg"><ellipse cx="102" cy="207" rx="15" ry="8" fill="${C.purple[2]}"/></g>
    <g data-part="right-leg"><ellipse cx="138" cy="207" rx="15" ry="8" fill="${C.purple[2]}"/></g>

    <g data-part="body">
      <path data-shape="body" d="M120 140C150 140 166 176 172 204C173 209 168 211 162 211H78C72 211 67 209 68 204C74 176 90 140 120 140Z" fill="url(#${u}-robe)"/>
      <path d="M71 204C100 210 140 210 169 204" fill="none" stroke="${C.gold[1]}" stroke-width="4" stroke-linecap="round"/>
      <path d="${star5(146, 188, 6)}" fill="${C.gold[1]}"/>
      <path data-shape="gloss" d="M80 190C82 172 88 160 96 152C100 149 103 153 100 156C94 163 90 174 89 189C88 195 79 196 80 190Z" fill="${C.white}" opacity="0.35"/>
    </g>

    <g data-part="head">
      <circle cx="75" cy="116" r="7" fill="${C.skin[2]}"/>
      <circle cx="165" cy="116" r="7" fill="${C.skin[2]}"/>
      <ellipse cx="120" cy="114" rx="46" ry="40" fill="url(#${u}-skin)"/>
      <g data-part="beard">
        <path d="M76 122C74 152 90 184 120 198C150 184 166 152 164 122C152 134 136 139 120 139C104 139 88 134 76 122Z" fill="url(#${u}-beard)"/>
        <path d="M96 160C102 172 110 180 120 186M144 160C138 172 130 180 120 186" fill="none" stroke="${C.beard[2]}" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
      </g>
      <g data-part="hat">
        <ellipse cx="120" cy="86" rx="66" ry="12" fill="url(#${u}-brim)"/>
        <path d="M80 86C86 66 96 48 108 34H138C144 50 152 68 160 86Z" fill="url(#${u}-hat)"/>
        <path d="M83 79C106 84 134 84 157 79L154 71C132 76 108 76 86 71Z" fill="${C.gold[1]}"/>
        <path d="${star5(104, 58, 6.5)}" fill="${C.gold[1]}"/>
        <path d="${star5(136, 46, 4.5)}" fill="${C.gold[0]}"/>
        <path data-shape="gloss" d="M92 66C96 56 101 47 106 41C109 38 112 41 110 44C106 50 102 58 99 67C97 72 90 71 92 66Z" fill="${C.white}" opacity="0.35"/>
        <g data-part="hat-tip">
          <path d="M108 35C111 22 123 9 147 3C140 11 139 20 139 35Z" fill="url(#${u}-tip)"/>
          <circle cx="147" cy="4" r="5" fill="${C.gold[1]}"/>
        </g>
      </g>
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="88" cy="128" rx="7.5" ry="4.5" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="152" cy="128" rx="7.5" ry="4.5" fill="${FX.blush}"/></g>
        ${m.markup}
        <g data-part="mustache">
          <path d="M120 133C113 125 99 124 90 133C97 139 111 139 120 135Z" fill="url(#${u}-beard)"/>
          <path d="M120 133C127 125 141 124 150 133C143 139 129 139 120 135Z" fill="url(#${u}-beard)"/>
        </g>
        <circle cx="120" cy="126" r="7.5" fill="${C.skin[2]}"/>
        <circle cx="117.5" cy="123.5" r="2.2" fill="${C.white}" opacity="0.6"/>
        ${e.left}
        ${e.right}
        <g data-part="left-brow"><path d="M93 99C96 93 106 91 115 96C110 101 99 102 93 99Z" fill="${C.beard[1]}"/></g>
        <g data-part="right-brow"><path d="M147 99C144 93 134 91 125 96C130 101 141 102 147 99Z" fill="${C.beard[1]}"/></g>
      </g>
    </g>

    <g data-part="left-arm">
      <path d="M74 153C69 168 67 183 70 195C76 200 90 200 95 193C93 179 93 166 91 154Z" fill="url(#${u}-sleeveL)"/>
      <circle cx="82" cy="198" r="8" fill="url(#${u}-skin)"/>
    </g>
    <g data-part="right-arm">
      <g data-part="staff">
        <rect x="155" y="118" width="7" height="94" rx="3.5" fill="url(#${u}-wood)"/>
        <path d="M152 124C150 118 152 112 158 110C164 112 166 118 164 124Z" fill="${C.wood[2]}"/>
        <g data-part="orb-glow"><circle cx="158" cy="108" r="26" fill="url(#${u}-orbglow)"/></g>
        ${SPELL.map((i) => `<g data-part="spell-${i}"><path d="${star5(158, 108, i % 2 ? 6 : 8)}" fill="${i % 2 ? C.orb[1] : C.gold[1]}"/></g>`).join("")}
        <g data-part="orb"><circle cx="158" cy="108" r="11" fill="url(#${u}-orb)"/><circle cx="154.5" cy="104.5" r="3.4" fill="${C.white}" opacity="0.85"/></g>
      </g>
      <path d="M166 153C171 168 173 183 170 195C164 200 150 200 145 193C147 179 147 166 149 154Z" fill="url(#${u}-sleeveR)"/>
      <circle cx="158" cy="198" r="8" fill="url(#${u}-skin)"/>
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
  ...shadow("x", 74).origins,
  lean: [120, 214],
  rig: [120, 214],
  spin: [120, 140],
  body: [120, 211],
  head: [120, 150], // neck
  face: [120, 118],
  hat: [120, 86], // sits on the brow
  "hat-tip": [123, 35],
  beard: [120, 130], // hangs from the chin
  mustache: [120, 132],
  "left-brow": [104, 97],
  "right-brow": [136, 97],
  "left-cheek": [88, 128],
  "right-cheek": [152, 128],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [82, 158], // shoulder
  "right-arm": [158, 158],
  staff: [158, 198], // right hand
  orb: [158, 108],
  "orb-glow": [158, 108],
  ...Object.fromEntries(SPELL.map((i) => [`spell-${i}`, [158, 108]])),
  "left-leg": [102, 200],
  "right-leg": [138, 200],
  ...f0.origins,
};

export const WIZARD_LIMITS = {
  head: { rotation: [-15, 15] },
  "hat-tip": { rotation: [-40, 60] },
  beard: { rotation: [-10, 10] },
  "left-arm": { rotation: [-20, 165] },
  "right-arm": { rotation: [-165, 75] },
  staff: { rotation: [-30, 175] },
  brows: { rotation: [-20, 20], y: [-6, 4] },
  pupils: { x: [-4.1, 4.1], y: [-4.5, 4.5] },
};

const brows = (l, r) => ({ "left-brow": l, "right-brow": r });

const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    body: { scaleX: 1, scaleY: 1 },
    hat: { x: 0, y: 0, rotation: 0 },
    "hat-tip": { rotation: 0 },
    beard: { rotation: 0, scaleX: 1, scaleY: 1 },
    mustache: { scaleX: 1, scaleY: 1 },
    ...brows({ x: 0, y: 0, rotation: 0 }, { x: 0, y: 0, rotation: 0 }),
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 12 },
    "right-arm": { x: 0, y: 0, rotation: -14 },
    staff: { rotation: 22 },
    orb: { scaleX: 1, scaleY: 1 },
    "orb-glow": { scaleX: 0.8, scaleY: 0.8, opacity: 0.6 },
    ...Object.fromEntries(SPELL.map((i) => [`spell-${i}`, { x: 0, y: 0, rotation: 0, scaleX: 0.3, scaleY: 0.3, opacity: 0 }])),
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
      tl.to(P.staff, { rotation: "+=3", duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P["orb-glow"], { scaleX: 1.05, scaleY: 1.05, opacity: 0.95, duration: 1, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      loops.sway(tl, P["hat-tip"], 7, 4, 0);
      loops.sway(tl, P.beard, 2.5, 4, 0);
      tl.to(look, { x: -0.75, y: -0.1, duration: 0.4, ease: "power2.inOut" }, 1.1);
      tl.to(P.head, { rotation: -5, duration: 0.6, ease: "back.out(1.8)" }, 1.1);
      tl.to([P["left-brow"], P["right-brow"]], { y: -3, duration: 0.3, yoyo: true, repeat: 1, ease: "power2.inOut" }, 1.2);
      tl.to(look, { x: 0.7, y: 0.2, duration: 0.45, ease: "power2.inOut" }, 1.9);
      tl.to(P.head, { rotation: 4, duration: 0.6, ease: "back.out(1.8)" }, 1.9);
      tl.to(look, { x: 0, y: 0, duration: 0.4, ease: "power2.inOut" }, 2.8);
      tl.to(P.head, { rotation: 0, duration: 0.6, ease: "power2.inOut" }, 2.8);
      blinkAt(tl, 0.6);
      blinkAt(tl, 3.4);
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
        ...brows({ y: -4, rotation: 6 }, { y: -4, rotation: -6 }),
        "left-arm": { rotation: 140 },
        "right-arm": { rotation: -145 },
        staff: { rotation: 135 },
        "orb-glow": { scaleX: 1.3, scaleY: 1.3, opacity: 1 },
        ...SPARKLES_ON,
      },
    },
    loop(tl, { P }) {
      loops.hop(tl, P.rig, 0, 24);
      tl.to(P["left-arm"], { rotation: "+=14", duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P["right-arm"], { rotation: "-=10", duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P["hat-tip"], { keyframes: [{ rotation: -18, duration: 0.3, ease: "power2.out" }, { rotation: 14, duration: 0.3, ease: "sine.inOut" }, { rotation: -6, duration: 0.2, ease: "sine.inOut" }, { rotation: 0, duration: 0.2, ease: "sine.out" }] }, 0);
      tl.to(P.beard, { keyframes: [{ scaleY: 0.94, duration: 0.3, ease: "power2.out" }, { scaleY: 1.05, duration: 0.36, ease: "sine.inOut" }, { scaleY: 1, duration: 0.34, ease: "elastic.out(1, 0.5)" }] }, 0);
      tl.to(P.orb, { scaleX: 1.2, scaleY: 1.2, duration: 0.25, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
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
        rig: { ...sq(0.06) },
        head: { y: 6, rotation: 3 },
        "hat-tip": { rotation: 52 },
        hat: { y: 3 },
        ...brows({ rotation: -16, y: 1 }, { rotation: 16, y: 1 }),
        ...cheeks({ opacity: 0, scaleX: 0.6, scaleY: 0.6 }),
        ...EYES.sad,
        "left-arm": { rotation: 4, y: 3 },
        "right-arm": { rotation: -4, y: 3 },
        staff: { rotation: 18 },
        "orb-glow": { opacity: 0.15, scaleX: 0.7, scaleY: 0.7 },
      },
    },
    loop(tl, { P, blinkAt }) {
      tl.to(P.rig, { scaleY: 0.925, scaleX: 1.05, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P.head, { rotation: 0, y: 8, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P["hat-tip"], { rotation: 58, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P.beard, { scaleY: 1.04, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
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
        ...brows({ y: -5, rotation: 8 }, { y: -5, rotation: -8 }),
        "left-arm": { rotation: 150 },
        "right-arm": { rotation: -160 },
        staff: { rotation: 160 },
        "orb-glow": { scaleX: 1.4, scaleY: 1.4, opacity: 1 },
        ...SPARKLES_ON,
      },
    },
    loop(tl, { P, rand }) {
      tl.to(P.rig, { ...sq(0.2), duration: 0.24, ease: "power2.out" }, 0);
      tl.to(P["right-arm"], { rotation: -142, duration: 0.24, ease: "power2.out" }, 0);
      tl.to(P.rig, { y: -34, duration: 0.42, ease: "power3.out" }, 0.24).to(P.rig, { y: 0, duration: 0.3, ease: "power2.in" }, 0.66);
      tl.to(P.rig, { ...sq(-0.14), duration: 0.18, ease: "power2.out" }, 0.24)
        .to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.24, ease: "sine.inOut" }, 0.42)
        .to(P.rig, { ...sq(-0.06), duration: 0.18, ease: "power2.in" }, 0.78)
        .to(P.rig, { ...sq(0.18), duration: 0.12, ease: "power2.out" }, 0.96)
        .to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.5, ease: "elastic.out(1.1, 0.4)" }, 1.08);
      // staff thrust: the orb flares at the top of the leap
      tl.to(P["right-arm"], { rotation: -168, duration: 0.3, ease: "back.out(2)" }, 0.24)
        .to(P["right-arm"], { rotation: -150, duration: 0.18, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.7)
        .to(P["right-arm"], { rotation: -160, duration: 0.3, ease: "power2.out" }, 1.42);
      tl.to(P["orb-glow"], { scaleX: 2.2, scaleY: 2.2, duration: 0.25, ease: "power2.out" }, 0.4).to(P["orb-glow"], { scaleX: 1.4, scaleY: 1.4, duration: 0.8, ease: "elastic.out(1, 0.4)" }, 0.65);
      tl.to(P.orb, { scaleX: 1.4, scaleY: 1.4, duration: 0.2, yoyo: true, repeat: 1, ease: "power2.out" }, 0.4);
      tl.to(P["left-arm"], { rotation: 165, duration: 0.3, ease: "back.out(2)" }, 0.24)
        .to(P["left-arm"], { rotation: 135, duration: 0.15, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.55)
        .to(P["left-arm"], { rotation: 150, duration: 0.25, ease: "power2.out" }, 1.45);
      tl.to(P["hat-tip"], { keyframes: [{ rotation: -24, duration: 0.3, ease: "power2.out" }, { rotation: 20, duration: 0.4, ease: "sine.inOut" }, { rotation: -10, duration: 0.3, ease: "sine.inOut" }, { rotation: 0, duration: 0.4, ease: "sine.out" }] }, 0.24);
      tl.to(P.hat, { y: -6, duration: 0.2, ease: "power2.out" }, 0.66).to(P.hat, { y: 0, duration: 0.4, ease: "bounce.out" }, 0.86);
      loops.sparkles(tl, P, 2.4);
      tl.to(P.rig, { y: -10, duration: 0.16, ease: "power2.out" }, 1.75).to(P.rig, { y: 0, duration: 0.14, ease: "power2.in" }, 1.91);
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
        head: { rotation: 9 },
        "hat-tip": { rotation: -14 },
        ...brows({ y: 2, rotation: 4 }, { y: -6, rotation: -10 }),
        ...cheeks({ scaleX: 0.75, scaleY: 0.75 }),
        ...EYES.squint,
        "left-arm": { rotation: -52, x: 16, y: -6 }, // strokes the beard
      },
    },
    loop(tl, { P, look, morph, shapes, shapeToObj, blinkAt }) {
      loops.thought(tl, P);
      tl.to(P.head, { rotation: 12, duration: 1.5, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P["left-arm"], { y: 6, rotation: -46, duration: 0.5, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0);
      tl.to(P.beard, { rotation: 3, duration: 0.5, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0);
      loops.sway(tl, P["hat-tip"], 5, 3, 0, -14);
      tl.to(look, { x: -0.4, y: -0.8, duration: 0.4, ease: "power2.inOut" }, 1.4).to(look, { x: 0.55, y: -0.75, duration: 0.4, ease: "power2.inOut" }, 2.4);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.hmm2), duration: 0.35, ease: "back.out(2)" }, 1.4).to(morph.mouth, { ...shapeToObj(shapes.mouth.hmm), duration: 0.35, ease: "back.out(2)" }, 2.4);
      blinkAt(tl, 2.0);
    },
  },

  wave: {
    duration: 1.2,
    pose: {
      look: [-0.15, 0],
      morph: { mouth: "wave" },
      parts: {
        spin: { rotation: -5 },
        head: { rotation: 4 },
        ...brows({ y: -3 }, { y: -3 }),
        ...cheeks({ scaleX: 1, scaleY: 1 }),
        "left-arm": { rotation: 150, x: -3, y: -6 }, // the free hand waves
        "right-arm": { rotation: -12 },
      },
    },
    loop(tl, { P, blinkAt }) {
      tl.to(P["left-arm"], { rotation: 118, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P.spin, { rotation: -2, duration: 0.3, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      loops.sway(tl, P["hat-tip"], 9, 1.2, 0);
      loops.sway(tl, P.beard, 3, 1.2, 0);
      tl.to(P.rig, { scaleY: 1.02, scaleX: 0.99, duration: 0.6, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      blinkAt(tl, 0.5);
    },
  },

  walk: {
    duration: 1.0,
    // shuffling under the robe; the staff plants on each step like a walking stick
    pose: ({ dir }) => ({
      look: [0.7 * dir, 0],
      parts: {
        rig: { ...sq(0.03) },
        head: { x: 10 * dir, y: -2 },
        "hat-tip": { rotation: -12 * dir },
        beard: { rotation: -4 * dir },
        [dir === 1 ? "left-eye" : "right-eye"]: { scaleX: 0.74, x: 4 * dir },
        [dir === 1 ? "right-eye" : "left-eye"]: { scaleX: 0.96, x: 2 * dir },
        [dir === 1 ? "left-brow" : "right-brow"]: { scaleX: 0.75, x: 4 * dir },
        [dir === 1 ? "right-cheek" : "left-cheek"]: { x: -6 * dir, scaleX: 0.7 },
        [dir === 1 ? "left-cheek" : "right-cheek"]: { x: 4 * dir, scaleX: 0.8 },
        "left-leg": { x: 0, rotation: 0 },
        "right-leg": { x: 0, rotation: 0 },
        "left-arm": { rotation: 12 + 20 * dir },
        "right-arm": { rotation: -14 - 18 * dir },
        staff: { rotation: 22 + 18 * dir },
      },
    }),
    loop(tl, { P, dir, blinkAt }) {
      const h = 0.25;
      const swing = (el, from, to) => tl.to(el, { keyframes: [{ rotation: to, duration: 2 * h, ease: "sine.inOut" }, { rotation: from, duration: 2 * h, ease: "sine.inOut" }] }, 0);
      swing(P["left-arm"], 12 + 20 * dir, 12 - 20 * dir);
      swing(P["right-arm"], -14 - 18 * dir, -14 + 18 * dir);
      swing(P.staff, 22 + 18 * dir, 22 - 18 * dir); // counter-rotates: the staff stays near upright
      // feet shuffle forward and back under the robe
      tl.to(P["left-leg"], { keyframes: [{ x: 9 * dir, y: -3, duration: h, ease: "sine.out" }, { y: 0, duration: h, ease: "sine.in" }, { x: 0, duration: 2 * h, ease: "sine.inOut" }] }, 0);
      tl.to(P["right-leg"], { keyframes: [{ x: 0, duration: 2 * h, ease: "sine.inOut" }, { x: 9 * dir, y: -3, duration: h, ease: "sine.out" }, { y: 0, x: 0, duration: h, ease: "sine.in" }] }, 0);
      [0, 2 * h].forEach((t) => {
        tl.to(P.rig, { y: -4, scaleY: 1.015, scaleX: 0.985, duration: h, ease: "power2.out" }, t).to(P.rig, { y: 0, ...sq(0.03), duration: h, ease: "power2.in" }, t + h);
      });
      tl.to(P["hat-tip"], { rotation: -22 * dir, duration: h, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      tl.to(P.beard, { rotation: -7 * dir, duration: h, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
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
        head: { rotation: -8, y: 5 },
        hat: { y: 4, rotation: -4 }, // slipping over the eyes
        "hat-tip": { rotation: -46 },
        ...brows({ y: 2 }, { y: 2 }),
        ...cheeks({ scaleX: 0.8, scaleY: 0.8 }),
        ...EYES.closed,
        "left-arm": { rotation: 5 },
        "right-arm": { rotation: -5 },
        staff: { rotation: 30 },
        "orb-glow": { opacity: 0.25, scaleX: 0.7, scaleY: 0.7 },
      },
    },
    loop(tl, { P, morph, shapes, shapeToObj }) {
      tl.to(P.rig, { scaleY: 0.985, scaleX: 1.015, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth["o-big"]), duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P.mustache, { scaleY: 1.12, scaleX: 1.05, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P.head, { rotation: -11, y: 7, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P["hat-tip"], { rotation: -52, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      tl.to(P["orb-glow"], { opacity: 0.45, scaleX: 0.85, scaleY: 0.85, duration: 1.8, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      loops.zzz(tl, P, 3.6);
    },
  },

  // signature: cast a spell. The orb charges, flares, and throws a ring of stars.
  signature: {
    duration: 1.8,
    blink: false,
    pose: { look: [0.5, -0.7], morph: { mouth: "o" }, parts: { ...brows({ y: -6, rotation: -6 }, { y: -6, rotation: 6 }), "right-arm": { rotation: -150 }, staff: { rotation: 155 }, "left-arm": { rotation: 60 } } },
    loop(tl, { P, morph, shapes, shapeToObj }) {
      // charge: crouch, orb swells
      tl.to(P.rig, { ...sq(0.14), duration: 0.45, ease: "power2.inOut" }, 0);
      tl.to(P["orb-glow"], { scaleX: 1.6, scaleY: 1.6, opacity: 1, duration: 0.5, ease: "power2.in" }, 0);
      tl.to(P.orb, { scaleX: 0.8, scaleY: 0.8, duration: 0.45, ease: "power2.in" }, 0);
      tl.to(P["left-arm"], { rotation: 40, duration: 0.45, ease: "power2.inOut" }, 0);
      // release
      tl.to(P.rig, { ...sq(-0.1), y: -10, duration: 0.18, ease: "power3.out" }, 0.5).to(P.rig, { scaleX: 1, scaleY: 1, y: 0, duration: 0.6, ease: "elastic.out(1, 0.45)" }, 0.68);
      tl.to(P.orb, { scaleX: 1.5, scaleY: 1.5, duration: 0.12, ease: "power3.out" }, 0.5).to(P.orb, { scaleX: 1, scaleY: 1, duration: 0.6, ease: "elastic.out(1, 0.4)" }, 0.62);
      tl.to(P["orb-glow"], { scaleX: 2.8, scaleY: 2.8, duration: 0.2, ease: "power3.out" }, 0.5).to(P["orb-glow"], { scaleX: 0.8, scaleY: 0.8, opacity: 0.6, duration: 1.0, ease: "power2.out" }, 0.7);
      tl.to(P["left-arm"], { rotation: 140, duration: 0.25, ease: "back.out(2)" }, 0.5).to(P["left-arm"], { rotation: 60, duration: 0.6, ease: "power2.inOut" }, 1.1);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.grin), duration: 0.2, ease: "back.out(2)" }, 0.5).to(morph.mouth, { ...shapeToObj(shapes.mouth.o), duration: 0.4, ease: "power2.inOut" }, 1.35);
      SPELL.forEach((_, i) => {
        const a = (i / SPELL.length) * Math.PI * 2 - Math.PI / 2;
        const el = P[`spell-${i}`];
        tl.set(el, { x: 0, y: 0, scaleX: 0.3, scaleY: 0.3, rotation: 0, opacity: 1 }, 0.5);
        tl.to(el, { x: Math.cos(a) * 46, y: Math.sin(a) * 46, scaleX: 1, scaleY: 1, rotation: 180, duration: 0.7, ease: "power3.out" }, 0.5);
        tl.to(el, { opacity: 0, scaleX: 0.4, scaleY: 0.4, duration: 0.35, ease: "power2.in" }, 1.05);
        tl.set(el, { x: 0, y: 0, rotation: 0 }, 1.75);
      });
      tl.to(P["hat-tip"], { keyframes: [{ rotation: -10, duration: 0.45, ease: "power2.inOut" }, { rotation: 28, duration: 0.2, ease: "power3.out" }, { rotation: -12, duration: 0.35, ease: "sine.inOut" }, { rotation: 5, duration: 0.35, ease: "sine.inOut" }, { rotation: 0, duration: 0.45, ease: "sine.out" }] }, 0);
      tl.to(P.hat, { y: -8, duration: 0.16, ease: "power3.out" }, 0.5).to(P.hat, { y: 0, duration: 0.5, ease: "bounce.out" }, 0.66);
      tl.to(P.beard, { keyframes: [{ scaleY: 0.92, duration: 0.45, ease: "power2.inOut" }, { scaleY: 1.06, duration: 0.2, ease: "power3.out" }, { scaleY: 1, duration: 0.6, ease: "elastic.out(1, 0.5)" }] }, 0);
    },
  },

  ...reactions({
    armsUp: [160, -160],
    armsOut: [62, -62],
    extra: {
      dragged: { staff: { rotation: 70 }, "hat-tip": { rotation: 24 }, beard: { rotation: 6 } },
      scared: { staff: { rotation: 170 }, hat: { y: -10 }, "hat-tip": { rotation: 0 }, ...brows({ y: -6, rotation: 10 }, { y: -6, rotation: -10 }), beard: { scaleX: 1.06, scaleY: 1.06 } },
    },
  }),
};

export const wizardDefinition = {
  name: "wizard",
  label: "Wizard character",
  markup,
  origins,
  rest,
  states,
  transitionDuration: 0.5,
  lookAnchor: "face",
  lookTargets: [
    { part: "left-pupil", x: e0.lookScale.x, y: e0.lookScale.y },
    { part: "right-pupil", x: e0.lookScale.x, y: e0.lookScale.y },
    { part: "face", x: 3.5, y: 2.5 },
  ],
  morphs: { mouth: m0.morph },
  easing: {
    ...BASE_EASING,
    "hat-tip": ["elastic.out(1.1, 0.4)", 1.6],
    hat: ["back.out(1.6)", 1.1],
    beard: ["elastic.out(1, 0.5)", 1.4],
    staff: ["back.out(1.5)", 1.2],
    "left-brow": ["back.out(2.2)", 0.8],
    "right-brow": ["back.out(2.2)", 0.8],
  },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createWizard(container, options = {}) {
  const api = createCharacter(container, wizardDefinition, options);
  shadow("x", 74).flatten(api, 12);
  return api;
}

export default {
  name: "wizard",
  title: "Wizard",
  nickname: "Merlo",
  category: "characters",
  tagline: "Wise, theatrical, slightly forgetful",
  create: createWizard,
  states: [...WIZARD_STATES, "signature"],
};
