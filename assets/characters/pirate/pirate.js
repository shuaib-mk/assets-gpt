/**
 * PIRATE ("Captain Pip") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: a big round peach head under a chunky brown tricorn with gold trim and a gold
 *           coin emblem, an eye patch on a strap over the left eye (it flips up onto the
 *           hat when excited), a gold hoop earring, a red-and-cream striped shirt, a brown
 *           belt with a gold buckle, short brown pants and boots.
 *   Palette (3 hues): skin #FFE6CF / #FFCFA6 / #E8A57A, shirt #FF8A80 / #F0504A / #B8302C,
 *           leather #8A5F45 / #5E3E2C / #3A2519 (+ cream stripes, gold trim, ink, blush)
 *   Light: top-left. Radial clay gradients on every mass, 35% gloss on the head, soft
 *           ground shadow.
 *   Personality: bold, cheerful, a born treasure hunter. Struts about; the hat wobbles and
 *           the earring swings after every move, and the patch pops up when he gets excited.
 *
 * Signature: treasure find. Pulls out a spyglass, scans the horizon, spots an X, digs in a
 * spray of dirt and pops up a chest that bursts open with gold coins.
 */
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, T, sq, cheeks, clay, eyes, mouth, fx, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates, puffs, SPARKLES_ON, star5, loops } from "../../../src/rig/kit.js";

export const PIRATE_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = {
  skin: ["#FFE6CF", "#FFCFA6", "#E8A57A"],
  shirt: ["#FF8A80", "#F0504A", "#B8302C"],
  leather: ["#8A5F45", "#5E3E2C", "#3A2519"],
  cream: ["#FFFFFF", "#FFF3E0", "#E8D3B4"],
  gold: ["#FFE27A", FX.gold, "#D99A00"],
  patch: ["#4A5662", "#2C3640", "#161D24"],
  white: FX.white,
};
const EYE = { cx: [102, 138], cy: 106, rx: 12.5, ry: 15 };
const MOUTH = { cx: 120, cy: 132, s: 0.5 };
const FXPOS = {
  sparkles: [[30, 56, 10], [212, 48, 8]],
  tear: [148, 124],
  sweat: [180, 86],
  dots: [[184, 30, 4.5], [198, 14, 6.5], [214, -6, 9.5]],
  z: [184, 30],
  confetti: [120, 30],
};
const DIRT = puffs("dirt", 6, 190, 208, 7, "#C9A27A");
const COINS = puffs("coin", 6, 190, 186, 4.5, FX.gold);
const PATCH = "M87 91H117C119 104 115 120 102 122C89 120 85 104 87 91Z";
const HAIR = "M70 84C65 92 65 101 70 108C73 100 76 93 81 87Z";
const mirror = (d) => d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_, x, y) => `${240 - Number(x)} ${y}`);

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-skin)` });
  const m = mouth(u, MOUTH);
  const sh = shadow(u, 66);
  const f = fx(FXPOS);
  const arm = (side) => {
    const x = side === "left" ? 70 : 154;
    return `<g data-part="${side}-arm"><rect x="${x}" y="142" width="16" height="32" rx="8" fill="url(#${u}-sleeve${side})"/><rect x="${x}" y="154" width="16" height="6" fill="url(#${u}-stripe)"/><circle cx="${x + 8}" cy="177" r="8.5" fill="url(#${u}-hand${side})"/></g>`;
  };
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-pirate">
  <defs>
    ${clay(`${u}-skin`, 120, 94, 56, C.skin)}
    ${clay(`${u}-shirt`, 120, 168, 48, C.shirt)}
    ${clay(`${u}-stripe`, 120, 164, 48, C.cream)}
    ${clay(`${u}-leather`, 120, 190, 46, C.leather)}
    ${clay(`${u}-hat`, 120, 52, 64, C.leather)}
    ${clay(`${u}-sleeveleft`, 78, 156, 16, C.shirt)}
    ${clay(`${u}-sleeveright`, 162, 156, 16, C.shirt)}
    ${clay(`${u}-handleft`, 78, 177, 9, C.skin)}
    ${clay(`${u}-handright`, 162, 177, 9, C.skin)}
    ${clay(`${u}-boot`, 120, 206, 28, C.leather)}
    ${clay(`${u}-coin`, 120, 48, 10, C.gold)}
    ${clay(`${u}-patch`, 102, 106, 16, C.patch)}
    ${clay(`${u}-brass`, 172, 106, 30, C.gold)}
    ${clay(`${u}-chest`, 190, 194, 24, C.leather)}
    ${clay(`${u}-band`, 190, 192, 24, C.gold)}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="xmark"><path d="M179 204L201 213M201 204L179 213" fill="none" stroke="${C.shirt[1]}" stroke-width="4.5" stroke-linecap="round"/></g>
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="left-leg"><ellipse cx="106" cy="206" rx="12" ry="8" fill="url(#${u}-boot)"/></g>
    <g data-part="right-leg"><ellipse cx="134" cy="206" rx="12" ry="8" fill="url(#${u}-boot)"/></g>
    <g data-part="body">
      <path data-shape="body" d="M100 134H140C156 134 164 140 164 150V188C164 197 157 202 148 202H92C83 202 76 197 76 188V150C76 140 84 134 100 134Z" fill="url(#${u}-shirt)"/>
      <rect x="76" y="152" width="88" height="8" fill="url(#${u}-stripe)"/>
      <rect x="76" y="166" width="88" height="8" fill="url(#${u}-stripe)"/>
      <path d="M76 188C76 197 83 202 92 202H148C157 202 164 197 164 188Z" fill="url(#${u}-leather)"/>
      <rect x="76" y="178" width="88" height="10" fill="${C.leather[2]}"/>
      <rect x="112" y="176" width="16" height="14" rx="3" fill="none" stroke="${FX.gold}" stroke-width="3"/>
      <path data-shape="gloss" d="M82 166C82 156 84 148 90 142C93 140 96 143 94 146C90 152 88 158 88 166C88 170 82 170 82 166Z" fill="${C.white}" opacity="0.35"/>
    </g>
    <g data-part="head">
      <circle cx="65" cy="106" r="8.5" fill="url(#${u}-skin)"/>
      <circle cx="175" cy="106" r="8.5" fill="url(#${u}-skin)"/>
      <g data-part="earring"><circle cx="176" cy="117" r="4.5" fill="none" stroke="${FX.gold}" stroke-width="2.4"/></g>
      <path data-shape="head" d="M120 44C149.8 44 174 66.4 174 94C174 121.6 149.8 144 120 144C90.2 144 66 121.6 66 94C66 66.4 90.2 44 120 44Z" fill="url(#${u}-skin)"/>
      <path d="${HAIR}" fill="${C.leather[1]}"/>
      <path d="${mirror(HAIR)}" fill="${C.leather[1]}"/>
      <path data-shape="gloss" d="M76 110C76 100 78 94 82 90C85 88 88 91 86 94C83 98 82 104 82 110C82 114 76 114 76 110Z" fill="${C.white}" opacity="0.35"/>
      <g data-part="hat">
        <path d="M86 64C86 36 102 24 120 24C138 24 154 36 154 64Z" fill="url(#${u}-hat)"/>
        <path d="M54 44C64 60 88 62 120 62C152 62 176 60 186 44C192 60 184 78 166 84C150 90 90 90 74 84C56 78 48 60 54 44Z" fill="url(#${u}-hat)"/>
        <path d="M54 44C64 60 88 62 120 62C152 62 176 60 186 44" fill="none" stroke="${FX.gold}" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M96 34C102 28 110 26 116 26" fill="none" stroke="${C.leather[0]}" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
        <circle cx="120" cy="48" r="9" fill="url(#${u}-coin)"/>
        <path d="${star5(120, 48.5, 5)}" fill="${C.gold[2]}"/>
      </g>
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="86" cy="124" rx="8.5" ry="5" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="154" cy="124" rx="8.5" ry="5" fill="${FX.blush}"/></g>
        ${e.left}
        ${e.right}
        ${m.markup}
        <path d="M67 100C80 94 94 92 104 92C126 90 150 86 170 81" fill="none" stroke="${FX.ink}" stroke-width="3" stroke-linecap="round"/>
        <g data-part="patch">
          <path d="${PATCH}" fill="url(#${u}-patch)"/>
          <path d="M92 97C95 95 99 95 102 95" fill="none" stroke="${C.white}" stroke-width="2.4" stroke-linecap="round" opacity="0.35"/>
        </g>
      </g>
      <g data-part="spyglass">
        <rect x="144" y="100" width="16" height="12" rx="3" fill="url(#${u}-brass)"/>
        <rect x="158" y="98" width="20" height="16" rx="3" fill="url(#${u}-leather)"/>
        <rect x="176" y="95" width="24" height="22" rx="4" fill="url(#${u}-brass)"/>
        <ellipse cx="200" cy="106" rx="3" ry="10" fill="${FX.sky}"/>
      </g>
    </g>
    ${arm("left")}
    ${arm("right")}
  </g>
  </g>
  <g data-part="dirt">${DIRT.markup}</g>
  <g data-part="chest">
    <ellipse cx="190" cy="190" rx="17" ry="5" fill="${FX.gold}"/>
    <rect x="170" y="188" width="40" height="24" rx="5" fill="url(#${u}-chest)"/>
    <rect x="176" y="188" width="5" height="24" fill="url(#${u}-band)"/>
    <rect x="199" y="188" width="5" height="24" fill="url(#${u}-band)"/>
    <rect x="186" y="194" width="8" height="9" rx="2" fill="url(#${u}-band)"/>
    <g data-part="chest-lid">
      <path d="M170 190V184C170 176 179 172 190 172C201 172 210 176 210 184V190Z" fill="url(#${u}-chest)"/>
      <rect x="176" y="176" width="5" height="14" fill="url(#${u}-band)"/>
      <rect x="199" y="176" width="5" height="14" fill="url(#${u}-band)"/>
    </g>
  </g>
  <g data-part="coins">${COINS.markup}</g>
  ${f.markup}
  </g>
</svg>`;
}

const e0 = eyes("x", { ...EYE, lidFill: "none" });
const m0 = mouth("x", MOUTH);
const f0 = fx(FXPOS);
const origins = {
  ...shadow("x", 66).origins,
  lean: [120, 214],
  rig: [120, 214],
  spin: [120, 130],
  body: [120, 202],
  head: [120, 140],
  face: [120, 110],
  hat: [120, 70],
  earring: [176, 112],
  patch: [102, 91],
  spyglass: [144, 106],
  "left-cheek": [86, 124],
  "right-cheek": [154, 124],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [78, 146],
  "right-arm": [162, 146],
  "left-leg": [106, 202],
  "right-leg": [134, 202],
  xmark: [190, 208],
  chest: [190, 212],
  "chest-lid": [210, 190],
  dirt: [190, 208],
  ...DIRT.origins,
  coins: [190, 186],
  ...COINS.origins,
  ...f0.origins,
};
export const PIRATE_LIMITS = {
  head: { rotation: [-14, 14] },
  hat: { rotation: [-12, 12] },
  earring: { rotation: [-40, 40] },
  patch: { rotation: [0, 180] },
  "left-arm": { rotation: [-20, 165] },
  "right-arm": { rotation: [-165, 20] },
  pupils: { x: [-4.4, 4.4], y: [-5, 5] },
};
const SPY_HIDDEN = { scaleX: 0.15, scaleY: 0.6, opacity: 0 };
const CHEST_HIDDEN = { ...T, scaleX: 0.4, scaleY: 0.1, opacity: 0 };
const X_HIDDEN = { scaleX: 0.2, scaleY: 0.2, opacity: 0 };
const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    body: { scaleX: 1, scaleY: 1 },
    face: {},
    hat: { rotation: 0, y: 0 },
    earring: { rotation: 0 },
    patch: { rotation: 0 },
    spyglass: { ...SPY_HIDDEN },
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 10 },
    "right-arm": { x: 0, y: 0, rotation: -10 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    xmark: { ...X_HIDDEN },
    chest: { ...CHEST_HIDDEN },
    "chest-lid": { rotation: 0 },
    ...DIRT.rest,
    ...COINS.rest,
    ...f0.rest,
  },
};
/** Dirt spray: clods fly up and out from the dig spot and drop back. */
const dirtSpray = (tl, P, t0) =>
  DIRT.ids.forEach((i) => {
    const el = P[`dirt-${i}`];
    const side = i % 2 ? 1 : -1;
    tl.set(el, { x: side * 4, y: 0, scaleX: 0.5, scaleY: 0.5, opacity: 1 }, t0);
    tl.to(el, { x: side * (16 + (i % 3) * 12), duration: 0.4, ease: "power1.out" }, t0);
    tl.to(el, { y: -26 - (i % 3) * 10, scaleX: 1.1, scaleY: 1.1, duration: 0.2, ease: "power2.out" }, t0).to(el, { y: -4, duration: 0.2, ease: "power2.in" }, t0 + 0.2);
    tl.to(el, { opacity: 0, duration: 0.12, ease: "power2.in" }, t0 + 0.3);
    tl.set(el, { x: 0, y: 0, scaleX: 0.3, scaleY: 0.3 }, t0 + 0.42);
  });
/** Gold coins burst out of the chest on little arcs and fade. */
const coinBurst = (tl, P, t0) =>
  COINS.ids.forEach((i) => {
    const el = P[`coin-${i}`];
    const dx = (i - 2.5) * 9;
    tl.set(el, { x: 0, y: 0, scaleX: 0.6, scaleY: 0.6, opacity: 1 }, t0);
    tl.to(el, { x: dx, duration: 0.6, ease: "power1.out" }, t0);
    tl.to(el, { y: -40 - (i % 3) * 10, scaleX: 1, scaleY: 1, duration: 0.3, ease: "power2.out" }, t0).to(el, { y: -14, duration: 0.3, ease: "power2.in" }, t0 + 0.3);
    tl.to(el, { opacity: 0, duration: 0.15, ease: "power2.in" }, t0 + 0.48);
    tl.set(el, { x: 0, y: 0, scaleX: 0.3, scaleY: 0.3 }, t0 + 0.64);
  });
const PATCH_UP = { patch: { rotation: 180 } };

const states = {
  ...standardStates({
    armsRest: [10, -10],
    armsUp: [140, -140],
    chin: { part: "right-arm", rotation: 70, x: -14, y: -14 },
    wave: { part: "right-arm", rotation: -150, swing: 28, x: 2, y: -4 },
    flops: [{ part: "hat", amp: 4 }, { part: "earring", amp: 16 }],
    hop: 28,
    jump: 50,
    pose: {
      happy: PATCH_UP,
      celebrate: PATCH_UP,
      sad: { hat: { y: 4 } },
      sleep: { hat: { y: 5 } },
      walk: (dir) => ({ hat: { rotation: -3 * dir } }),
    },
    extra: {
      idle: (tl, { P }) => tl.to(P.patch, { rotation: 8, duration: 0.15, yoyo: true, repeat: 1, ease: "sine.inOut" }, 2.4), // a quick patch adjust
    },
  }),

  signature: {
    duration: 3.6,
    blink: false,
    track: false,
    pose: { look: [0, 0], morph: { mouth: "smile" }, parts: {} },
    loop(tl, { P, look, morph, shapes, shapeToObj }) {
      const R = P["right-arm"], L = P["left-arm"];
      const openEyes = [P["left-eye-open"], P["right-eye-open"]], happyEyes = [P["left-eye-happy"], P["right-eye-happy"]];
      // anticipation dip, then the spyglass comes up and telescopes out
      tl.to(P.rig, { ...sq(0.1), duration: 0.16, ease: "power2.in" }, 0).to(P.rig, { ...sq(-0.05), duration: 0.18, ease: "power2.out" }, 0.16).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.3, ease: "elastic.out(1, 0.5)" }, 0.34);
      tl.to(R, { rotation: -145, y: -4, duration: 0.25, ease: "back.out(2)" }, 0.12);
      tl.to(P.spyglass, { opacity: 1, duration: 0.08, ease: "power2.out" }, 0.2);
      tl.to(P.spyglass, { scaleX: 1, scaleY: 1, duration: 0.32, ease: "back.out(2.5)" }, 0.2);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.hmm), duration: 0.2, ease: "back.out(2)" }, 0.2);
      // scan the horizon
      tl.to(P.head, { keyframes: [{ rotation: -6, duration: 0.3, ease: "sine.inOut" }, { rotation: 6, duration: 0.35, ease: "sine.inOut" }, { rotation: 0, duration: 0.15, ease: "back.out(2)" }] }, 0.4);
      tl.to(P.hat, { keyframes: [{ rotation: 4, duration: 0.3, ease: "sine.inOut" }, { rotation: -5, duration: 0.35, ease: "sine.inOut" }, { rotation: 0, duration: 0.3, ease: "elastic.out(1.2, 0.4)" }] }, 0.45);
      // spotted! a startled little hop, the X appears
      tl.to(P.rig, { y: -14, duration: 0.12, ease: "power2.out" }, 1.05).to(P.rig, { y: 0, duration: 0.12, ease: "power2.in" }, 1.17);
      tl.to(P.rig, { ...sq(0.1), duration: 0.07, ease: "power2.out" }, 1.29).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.25, ease: "elastic.out(1, 0.5)" }, 1.36);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.o), duration: 0.12, ease: "back.out(2)" }, 1.05);
      tl.to(P.xmark, { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.2, ease: "back.out(3)" }, 1.1);
      tl.to(P.spyglass, { scaleX: 0.15, scaleY: 0.6, duration: 0.14, ease: "power2.in" }, 1.15).to(P.spyglass, { opacity: 0, duration: 0.06, ease: "power2.in" }, 1.25);
      tl.to(R, { rotation: -10, y: 0, duration: 0.2, ease: "power2.inOut" }, 1.2);
      tl.to(look, { x: 0.8, y: 0.5, duration: 0.15, ease: "power2.out" }, 1.05);
      // dig: lean in, arms scoop, dirt flies
      tl.to(P.spin, { rotation: 7, duration: 0.15, ease: "power2.out" }, 1.35).to(P.spin, { rotation: 0, duration: 0.2, ease: "back.out(2)" }, 2.05);
      tl.to(L, { rotation: 60, duration: 0.11, yoyo: true, repeat: 5, ease: "sine.inOut" }, 1.38);
      tl.to(R, { rotation: -60, duration: 0.11, yoyo: true, repeat: 5, ease: "sine.inOut" }, 1.43);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.grin), duration: 0.15, ease: "back.out(2)" }, 1.4);
      tl.to(P.earring, { rotation: 18, duration: 0.11, yoyo: true, repeat: 5, ease: "sine.inOut" }, 1.4);
      dirtSpray(tl, P, 1.42);
      dirtSpray(tl, P, 1.86);
      tl.to(P.xmark, { ...X_HIDDEN, duration: 0.12, ease: "power2.in" }, 2.0);
      // the chest pops out of the ground and bursts open
      tl.to(P.chest, { opacity: 1, duration: 0.06, ease: "power2.out" }, 2.06);
      tl.to(P.chest, { scaleX: 1, scaleY: 1, duration: 0.3, ease: "back.out(2.2)" }, 2.06);
      tl.to(P.chest, { scaleY: 0.86, scaleX: 1.1, duration: 0.07, yoyo: true, repeat: 1, ease: "power2.out" }, 2.4);
      tl.to(P["chest-lid"], { rotation: 55, duration: 0.18, ease: "back.out(3)" }, 2.46);
      coinBurst(tl, P, 2.48);
      // jubilation: patch flips up, eyes squeeze happy, a hop with arms up
      tl.to(look, { x: 0, y: 0, duration: 0.2, ease: "power2.out" }, 2.45);
      tl.to(P.patch, { rotation: 180, duration: 0.22, ease: "back.out(1.8)" }, 2.45);
      tl.to(openEyes, { scaleY: 0.1, opacity: 0, duration: 0.1, ease: "power2.in" }, 2.5);
      tl.to(happyEyes, { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.2, ease: "back.out(2)" }, 2.55);
      tl.to(L, { rotation: 140, duration: 0.25, ease: "back.out(2)" }, 2.45);
      tl.to(R, { rotation: -140, duration: 0.25, ease: "back.out(2)" }, 2.45);
      loops.hop(tl, P.rig, 2.45, 26);
      tl.to(P.hat, { keyframes: [{ rotation: -8, duration: 0.25, ease: "power2.out" }, { rotation: 5, duration: 0.25, ease: "sine.inOut" }, { rotation: 0, duration: 0.4, ease: "elastic.out(1.2, 0.4)" }] }, 2.6);
      const sp = [P["sparkle-1"], P["sparkle-2"]];
      tl.to(sp, { ...SPARKLES_ON["sparkle-1"], duration: 0.2, ease: "back.out(2)" }, 2.5).to(sp, { ...f0.rest["sparkle-1"], duration: 0.18, ease: "power2.in" }, 3.05);
      // put it all away
      tl.to(P["chest-lid"], { rotation: 0, duration: 0.12, ease: "power2.in" }, 3.1);
      tl.to(P.chest, { scaleX: 0.4, scaleY: 0.1, opacity: 0, duration: 0.2, ease: "power2.in" }, 3.22);
      tl.to(happyEyes, { scaleX: 0.6, scaleY: 0.6, opacity: 0, duration: 0.12, ease: "power2.in" }, 3.15);
      tl.to(openEyes, { scaleY: 1, opacity: 1, duration: 0.15, ease: "back.out(2)" }, 3.25);
      tl.to(P.patch, { rotation: 0, duration: 0.25, ease: "power2.inOut" }, 3.2);
      tl.to(L, { rotation: 10, duration: 0.3, ease: "power2.inOut" }, 3.15);
      tl.to(R, { rotation: -10, duration: 0.3, ease: "power2.inOut" }, 3.15);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.smile), duration: 0.2, ease: "power2.inOut" }, 3.3);
    },
  },

  ...reactions({ armsUp: [160, -160], armsOut: [70, -70], extra: { scared: PATCH_UP } }),
};

export const pirateDefinition = {
  name: "pirate",
  label: "Pirate character",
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
  easing: { ...BASE_EASING, hat: ["elastic.out(1.2, 0.4)", 1.4], earring: ["elastic.out(1.2, 0.3)", 1.6], patch: ["back.out(1.8)", 0.9] },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createPirate(container, options = {}) {
  const api = createCharacter(container, pirateDefinition, options);
  shadow("x", 66).flatten(api, 12);
  return api;
}

export default {
  name: "pirate",
  title: "Pirate",
  nickname: "Captain Pip",
  category: "characters",
  tagline: "Bold, cheerful, a born treasure hunter",
  create: createPirate,
  states: [...PIRATE_STATES, "signature"],
};
