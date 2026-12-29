/**
 * UNICORN ("Sprinkles") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: a big round white pony head with a soft muzzle, pointy ears and a gold spiral
 *           horn, a pastel rainbow forelock and a mane flowing down one side, a chunky
 *           barrel body on four stubby legs with gold hooves, and a rainbow tail. The front
 *           legs are the arms (it rears up to raise them).
 *   Palette (3 hues): coat #FFFFFF / #F6F2FF / #CBBEEC, gold #FFE7A0 / #FFC800 / #D08E00,
 *           pastel rainbow mane pink #FFD1E8 / #FF9FCF / #E06AA6, lilac #E4D4FF / #B98CFF /
 *           #8A5ED9, sky #CDEBFF / #7CC8FF / #3C94E0, mint #D2FBE4 / #7FE3AE / #3BB27A
 *           (+ ink, blush)
 *   Light: top-left. Radial clay gradients on every mass, 35% gloss on the head, soft
 *           ground shadow.
 *   Personality: sweet, dreamy, a little vain about its mane. Prances instead of walking
 *           and tosses its mane whenever it is pleased with itself.
 *
 * Signature: rainbow gallop. Crouches, rears up with its hooves paddling while the horn
 * pops a burst of sparkles, then gallops on the spot trailing a short rainbow ribbon.
 */
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, T, sq, cheeks, clay, star, eyes, mouth, fx, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates, SPARKLES_ON } from "../../../src/rig/kit.js";

export const UNICORN_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = {
  coat: ["#FFFFFF", "#F6F2FF", "#CBBEEC"],
  gold: ["#FFE7A0", "#FFC800", "#D08E00"],
  pink: ["#FFD1E8", "#FF9FCF", "#E06AA6"],
  lilac: ["#E4D4FF", "#B98CFF", "#8A5ED9"],
  sky: ["#CDEBFF", "#7CC8FF", "#3C94E0"],
  mint: ["#D2FBE4", "#7FE3AE", "#3BB27A"],
  nostril: "#CDB6E6",
  white: FX.white,
};
const EYE = { cx: [100, 140], cy: 86, rx: 12.5, ry: 15 };
const MOUTH = { cx: 120, cy: 124, s: 0.42 };
const FXPOS = {
  sparkles: [[30, 46, 10], [210, 40, 8]],
  tear: [92, 104],
  sweat: [186, 40],
  dots: [[178, 30, 4.5], [192, 14, 6.5], [208, -6, 9.5]],
  z: [180, 30],
  confetti: [120, 30],
};
const mirror = (d) => d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_, x, y) => `${240 - Number(x)} ${y}`);
const EAR = "M76 70C68 56 68 40 76 28C88 36 96 48 96 60Z";
const EAR_IN = "M79 62C75 52 75 44 78 37C84 43 88 50 89 58Z";
const FRONT_LEG = "M100 160C98 176 98 190 99 202C103 205 112 205 116 202C117 190 117 176 115 160Z";
const FRONT_HOOF = "M98 200L116 200L116 207C116 214 98 214 98 207Z";
const BACK_LEG = "M72 176C70 186 70 196 71 202C75 205 83 205 87 202C88 196 88 186 86 176Z";
const BACK_HOOF = "M70 200L88 200L88 207C88 213 70 213 70 207Z";
const MANE = [
  ["pink", "M124 38C156 28 184 46 186 74C174 66 162 64 150 68C146 56 138 46 124 38Z"],
  ["lilac", "M168 56C186 66 192 90 186 110C180 100 172 94 160 92C166 82 168 70 168 56Z"],
  ["sky", "M174 92C190 106 192 130 180 148C178 136 172 128 162 122C170 114 174 104 174 92Z"],
  ["mint", "M170 126C182 138 182 158 170 170C170 158 166 150 158 144C166 138 170 132 170 126Z"],
];
const FORELOCK = [
  ["pink", "M120 44C104 40 88 48 82 64C94 60 104 62 112 68C114 60 116 52 120 44Z"],
  ["sky", "M124 44C136 44 148 50 152 62C144 60 136 61 129 65C129 57 127 50 124 44Z"],
  ["lilac", "M122 44C110 52 104 62 104 74C112 66 122 61 134 60C130 54 126 48 122 44Z"],
];
const TAIL = [
  ["pink", "M84 158C64 148 44 158 40 180C48 174 58 174 66 180C70 170 76 164 84 158Z"],
  ["lilac", "M82 168C62 166 46 182 48 202C54 194 64 192 72 194C72 184 76 176 82 168Z"],
  ["sky", "M86 176C72 182 64 196 70 210C74 202 80 198 88 196C86 190 86 184 86 176Z"],
];
const BANDS = ["pink", "gold", "mint", "sky", "lilac"];
const BURST = [0, 60, 120, 180, 240, 300];
const HORN_TIP = [120, 6];
const TIP_AT_REAR = [-21, -24]; // horn tip offset while reared (rig lifted, spin tilted back)

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-coat)` });
  const m = mouth(u, MOUTH);
  const sh = shadow(u, 70);
  const f = fx(FXPOS);
  const locks = (list, id) => list.map(([c, d]) => `<path d="${d}" fill="url(#${u}-${id}-${c})"/>`).join("");
  const side = (s, d) => (s === "left" ? d : mirror(d));
  const leg = (s) => `<g data-part="${s}-leg"><path d="${side(s, BACK_LEG)}" fill="url(#${u}-back${s})"/><path d="${side(s, BACK_HOOF)}" fill="url(#${u}-hoofback)"/></g>`;
  const arm = (s) => `<g data-part="${s}-arm"><path d="${side(s, FRONT_LEG)}" fill="url(#${u}-leg${s})"/><path d="${side(s, FRONT_HOOF)}" fill="url(#${u}-hoof)"/></g>`;
  const ear = (s) => `<g data-part="${s}-ear"><path d="${side(s, EAR)}" fill="url(#${u}-coat)"/><path d="${side(s, EAR_IN)}" fill="${FX.blush}"/></g>`;
  const band = (c, i) => `<path d="M88 ${146 + i * 7}C70 ${136 + i * 7} 52 ${158 + i * 7} 30 ${146 + i * 7}C18 ${140 + i * 7} 8 ${144 + i * 7} 0 ${150 + i * 7}" fill="none" stroke="${C[c][1]}" stroke-width="7.5" stroke-linecap="round"/>`;
  const grads = (id, list, cx, cy, r) => list.map(([c]) => clay(`${u}-${id}-${c}`, cx, cy, r, C[c])).join("");
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-unicorn">
  <defs>
    ${clay(`${u}-coat`, 120, 90, 56, C.coat)}
    ${clay(`${u}-body`, 120, 166, 50, C.coat)}
    ${clay(`${u}-legleft`, 108, 186, 20, C.coat)}
    ${clay(`${u}-legright`, 133, 186, 20, C.coat)}
    ${clay(`${u}-muzzle`, 120, 118, 30, ["#FFFFFF", "#FBF3FF", "#E2D3F4"])}
    ${clay(`${u}-horn`, 120, 30, 24, C.gold)}
    ${clay(`${u}-hoof`, 120, 206, 30, C.gold)}
    ${clay(`${u}-backleft`, 79, 190, 16, ["#F2EDFF", "#DCD2F5", "#AE9DDA"])}
    ${clay(`${u}-backright`, 161, 190, 16, ["#F2EDFF", "#DCD2F5", "#AE9DDA"])}
    ${clay(`${u}-hoofback`, 120, 206, 50, [C.gold[1], C.gold[2], "#A86E00"])}
    ${grads("mane", MANE, 170, 96, 56)}
    ${grads("fore", FORELOCK, 118, 56, 30)}
    ${grads("tail", TAIL, 66, 182, 34)}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="rig">
  <g data-part="trail">${BANDS.map(band).join("")}</g>
  <g data-part="spin">
    <g data-part="tail">${locks(TAIL, "tail")}</g>
    ${leg("left")}
    ${leg("right")}
    <g data-part="body">
      <path data-shape="body" d="M84 140C74 156 76 180 96 188C110 192 130 192 144 188C164 180 166 156 156 140C146 130 94 130 84 140Z" fill="url(#${u}-body)"/>
      <ellipse cx="120" cy="189" rx="22" ry="4" fill="${C.coat[2]}"/>
      <path d="M88 156C88 168 92 176 98 181" fill="none" stroke="${C.white}" stroke-width="4" stroke-linecap="round" opacity="0.8"/>
    </g>
    <g data-part="head">
      <g data-part="mane">${locks(MANE, "mane")}</g>
      ${ear("left")}
      ${ear("right")}
      <path data-shape="head" d="M120 40C154 40 174 62 174 92C174 120 154 138 120 138C86 138 66 120 66 92C66 62 86 40 120 40Z" fill="url(#${u}-coat)"/>
      <path data-shape="gloss" d="M74 104C74 94 76 86 80 81C83 79 86 82 84 85C81 90 80 96 81 104C81 109 74 109 74 104Z" fill="${C.white}" opacity="0.35"/>
      <ellipse cx="120" cy="118" rx="31" ry="19" fill="url(#${u}-muzzle)"/>
      <ellipse cx="109" cy="113" rx="3.2" ry="2.4" fill="${C.nostril}"/>
      <ellipse cx="131" cy="113" rx="3.2" ry="2.4" fill="${C.nostril}"/>
      <g data-part="horn">
        <path d="M109 50C112 36 116 20 120 6C124 20 128 36 131 50C124 53 116 53 109 50Z" fill="url(#${u}-horn)"/>
        <path d="M111 43C117 43 124 40 129 36M113 33C118 33 123 30 127 27M115 23C118 23 121 21 124 18" fill="none" stroke="${C.gold[2]}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M115 44C116 34 118 24 120 14" fill="none" stroke="${C.white}" stroke-width="2.4" stroke-linecap="round" opacity="0.7"/>
      </g>
      <g data-part="forelock">${locks(FORELOCK, "fore")}</g>
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="80" cy="108" rx="8.5" ry="5" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="160" cy="108" rx="8.5" ry="5" fill="${FX.blush}"/></g>
        ${e.left}
        ${e.right}
        ${m.markup}
      </g>
    </g>
    ${arm("left")}
    ${arm("right")}
  </g>
  </g>
  <g data-part="glint"><path d="${star(HORN_TIP[0], HORN_TIP[1], 16)}" fill="${C.white}"/><path d="${star(HORN_TIP[0], HORN_TIP[1], 9)}" fill="${FX.gold}"/></g>
  ${BURST.map((a, i) => `<g data-part="burst-${i}"><path d="${star(HORN_TIP[0], HORN_TIP[1], i % 2 ? 6 : 8)}" fill="${i % 2 ? C.pink[1] : FX.gold}"/></g>`).join("")}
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
  spin: [120, 130],
  body: [120, 200],
  head: [120, 138],
  face: [120, 104],
  mane: [150, 44],
  forelock: [120, 46],
  horn: [120, 50],
  "left-ear": [86, 62],
  "right-ear": [154, 62],
  tail: [84, 166],
  trail: [88, 160],
  "left-cheek": [80, 108],
  "right-cheek": [160, 108],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [107, 162],
  "right-arm": [133, 162],
  "left-leg": [79, 174],
  "right-leg": [161, 174],
  glint: HORN_TIP,
  ...Object.fromEntries(BURST.map((a, i) => [`burst-${i}`, HORN_TIP])),
  ...f0.origins,
};
export const UNICORN_LIMITS = {
  head: { rotation: [-15, 15] },
  "left-arm": { rotation: [-30, 150] },
  "right-arm": { rotation: [-150, 30] },
  mane: { rotation: [-20, 20] },
  tail: { rotation: [-30, 30] },
  trail: { scale: [0.05, 1] },
  pupils: { x: [-4.4, 4.4], y: [-5, 5] },
};
const HIDDEN = { ...T, scaleX: 0.3, scaleY: 0.3, opacity: 0 };
const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    body: { scaleX: 1, scaleY: 1 },
    face: {},
    mane: { rotation: 0 },
    forelock: { rotation: 0 },
    horn: { scaleX: 1, scaleY: 1, rotation: 0 },
    "left-ear": { rotation: 0 },
    "right-ear": { rotation: 0 },
    tail: { rotation: 0 },
    trail: { scaleX: 0.05, scaleY: 1, opacity: 0 },
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 0 },
    "right-arm": { x: 0, y: 0, rotation: 0 },
    "left-leg": { x: 0, y: 0, rotation: 0 },
    "right-leg": { x: 0, y: 0, rotation: 0 },
    glint: { ...HIDDEN, scaleX: 0.2, scaleY: 0.2 },
    ...Object.fromEntries(BURST.map((a, i) => [`burst-${i}`, { ...HIDDEN }])),
    ...f0.rest,
  },
};
/** Ear twitch: one ear flicks and springs back. */
const twitch = (tl, P, t, side = "right") =>
  tl.to(P[`${side}-ear`], { keyframes: [{ rotation: side === "right" ? 16 : -16, duration: 0.08, ease: "power2.out" }, { rotation: 0, duration: 0.4, ease: "elastic.out(1, 0.4)" }] }, t);

const states = {
  ...standardStates({
    armsRest: [0, 0],
    armsUp: [100, -100],
    chin: { part: "right-arm", rotation: 148, x: -4, y: -6 },
    wave: { part: "right-arm", rotation: -112, swing: 22, x: 4, y: -6 },
    flops: [{ part: "mane", amp: 5 }, { part: "forelock", amp: 4 }, { part: "tail", amp: 10 }],
    hop: 26,
    jump: 46,
    pose: {
      sad: { "left-ear": { rotation: -26 }, "right-ear": { rotation: 26 }, tail: { rotation: -16 } },
      sleep: { "left-ear": { rotation: -18 }, "right-ear": { rotation: 18 }, tail: { rotation: -10 } },
      thinking: { "right-ear": { rotation: 10 } },
      happy: { "left-ear": { rotation: 6 }, "right-ear": { rotation: -6 } },
    },
    extra: {
      idle: (tl, { P }) => { twitch(tl, P, 2.4, "right"); twitch(tl, P, 3.0, "left"); },
      happy: (tl, { P }) => tl.to(P.horn, { scaleX: 1.1, scaleY: 1.1, duration: 0.15, yoyo: true, repeat: 1, ease: "back.out(2)" }, 0.3),
      wave: (tl, { P }) => twitch(tl, P, 0.4, "left"),
    },
  }),

  signature: {
    duration: 2.8,
    blink: false,
    track: false,
    pose: { look: [0, 0], morph: { mouth: "smile" }, parts: {} },
    loop(tl, { P, look, morph, shapes, shapeToObj }) {
      const L = P["left-arm"], R = P["right-arm"];
      const hair = [P.mane, P.forelock, P.tail];
      // anticipation: crouch, ears back, head dips
      tl.to(P.rig, { ...sq(0.16), duration: 0.2, ease: "power2.out" }, 0);
      tl.to(P.head, { y: 4, rotation: 4, duration: 0.2, ease: "power2.out" }, 0);
      tl.to([P["left-ear"], P["right-ear"]], { rotation: (i) => (i ? 20 : -20), duration: 0.2, ease: "power2.out" }, 0);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.o), duration: 0.15, ease: "back.out(2)" }, 0);
      // rear: stretch up and tilt back, front hooves paddle
      tl.to(P.rig, { y: -22, ...sq(-0.12), duration: 0.3, ease: "power3.out" }, 0.2);
      tl.to(P.spin, { rotation: -10, duration: 0.3, ease: "back.out(2)" }, 0.2);
      tl.to(P.head, { y: 0, rotation: -6, duration: 0.3, ease: "back.out(2)" }, 0.2);
      tl.to([P["left-ear"], P["right-ear"]], { rotation: 0, duration: 0.4, ease: "elastic.out(1, 0.4)" }, 0.22);
      tl.to(L, { rotation: 110, duration: 0.22, ease: "back.out(2)" }, 0.2).to(L, { rotation: 70, duration: 0.12, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.42);
      tl.to(R, { rotation: -80, duration: 0.22, ease: "back.out(2)" }, 0.2).to(R, { rotation: -120, duration: 0.12, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.42);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.open), duration: 0.2, ease: "back.out(2)" }, 0.24);
      tl.to(hair, { rotation: (i) => [-8, -6, 18][i], duration: 0.3, ease: "power2.out" }, 0.2);
      // horn sparkle burst
      tl.to(P.horn, { scaleX: 1.2, scaleY: 1.2, duration: 0.12, ease: "back.out(3)" }, 0.4).to(P.horn, { scaleX: 1, scaleY: 1, duration: 0.4, ease: "elastic.out(1, 0.4)" }, 0.52);
      tl.set(P.glint, { x: TIP_AT_REAR[0], y: TIP_AT_REAR[1], scaleX: 0.2, scaleY: 0.2, rotation: 0, opacity: 1 }, 0.4);
      tl.to(P.glint, { scaleX: 1.3, scaleY: 1.3, rotation: 45, duration: 0.2, ease: "back.out(2)" }, 0.4).to(P.glint, { scaleX: 0.2, scaleY: 0.2, rotation: 90, opacity: 0, duration: 0.25, ease: "power2.in" }, 0.62);
      tl.set(P.glint, { x: 0, y: 0, rotation: 0 }, 0.9);
      BURST.forEach((a, i) => {
        const el = P[`burst-${i}`], r = (a * Math.PI) / 180, d = 44 + (i % 2) * 14;
        tl.set(el, { x: TIP_AT_REAR[0], y: TIP_AT_REAR[1], rotation: 0, scaleX: 0.3, scaleY: 0.3, opacity: 1 }, 0.42);
        tl.to(el, { x: TIP_AT_REAR[0] + Math.cos(r) * d, y: TIP_AT_REAR[1] + Math.sin(r) * d * 0.8 - 8, scaleX: 1.1, scaleY: 1.1, rotation: 90, duration: 0.5, ease: "power2.out" }, 0.42);
        tl.to(el, { scaleX: 0.3, scaleY: 0.3, opacity: 0, duration: 0.25, ease: "power2.in" }, 0.78);
        tl.set(el, { x: 0, y: 0, rotation: 0 }, 1.05);
      });
      // land the rear, then gallop on the spot with the rainbow ribbon streaming behind
      tl.to(P.spin, { rotation: 4, duration: 0.24, ease: "power2.in" }, 0.62);
      tl.to(L, { rotation: 0, duration: 0.16, ease: "power2.in" }, 0.92);
      tl.to(R, { rotation: 0, duration: 0.16, ease: "power2.in" }, 0.92);
      tl.to(P.trail, { scaleX: 1, opacity: 1, duration: 0.3, ease: "back.out(1.4)" }, 0.66);
      tl.to(P.trail, { scaleY: 0.8, duration: 0.15, yoyo: true, repeat: 5, ease: "sine.inOut" }, 0.9);
      tl.to(P.trail, { scaleX: 0.05, opacity: 0, duration: 0.3, ease: "power2.in" }, 1.86);
      tl.set(P.trail, { scaleY: 1 }, 2.16);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.grin), duration: 0.2, ease: "back.out(2)" }, 0.7);
      tl.to(P.head, { rotation: 4, duration: 0.3, ease: "power2.inOut" }, 0.7);
      [0.62, 1.04, 1.46].forEach((t, k) => {
        tl.to(P.rig, { y: -24, ...sq(-0.08), duration: 0.2, ease: "power2.out" }, t).to(P.rig, { y: 0, scaleX: 1, scaleY: 1, duration: 0.14, ease: "power2.in" }, t + 0.2).to(P.rig, { ...sq(0.12), duration: 0.08, ease: "power2.out" }, t + 0.34);
        tl.to(L, { rotation: 34, duration: 0.17, yoyo: true, repeat: 1, ease: "sine.inOut" }, t + 0.08);
        tl.to(R, { rotation: -34, duration: 0.17, yoyo: true, repeat: 1, ease: "sine.inOut" }, t + 0.08);
        tl.to([P["left-leg"], P["right-leg"]], { y: -5, duration: 0.17, yoyo: true, repeat: 1, ease: "sine.inOut" }, t);
        if (k === 0) tl.to(hair, { rotation: (i) => [6, 5, -14][i], duration: 0.2, ease: "sine.inOut" }, t + 0.2);
      });
      // settle: jelly squash, mane toss, grin with happy eyes and sparkles
      tl.to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.5, ease: "elastic.out(1.1, 0.4)" }, 1.88);
      tl.to(P.spin, { rotation: 0, duration: 0.4, ease: "back.out(2)" }, 1.88);
      tl.to(P.head, { rotation: 0, duration: 0.4, ease: "power2.inOut" }, 2.0);
      tl.to(hair, { keyframes: [{ rotation: (i) => [-10, -8, 16][i], duration: 0.25, ease: "power2.out" }, { rotation: 0, duration: 0.5, ease: "elastic.out(1, 0.4)" }] }, 1.88);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { scaleY: 0.1, opacity: 0, duration: 0.1, ease: "power2.in" }, 1.9).to([P["left-eye-open"], P["right-eye-open"]], { scaleY: 1, opacity: 1, duration: 0.14, ease: "power2.out" }, 2.5);
      tl.to([P["left-eye-happy"], P["right-eye-happy"]], { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.2, ease: "back.out(2.5)" }, 1.92).to([P["left-eye-happy"], P["right-eye-happy"]], { scaleX: 0.6, scaleY: 0.6, opacity: 0, duration: 0.1, ease: "power2.in" }, 2.46);
      tl.to([P["left-cheek"], P["right-cheek"]], { scaleX: 1.2, scaleY: 1.2, duration: 0.22, ease: "back.out(2)" }, 1.9).to([P["left-cheek"], P["right-cheek"]], { scaleX: 0.9, scaleY: 0.9, duration: 0.3, ease: "power2.inOut" }, 2.4);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.smile), duration: 0.3, ease: "power2.inOut" }, 2.4);
      const sp = [P["sparkle-1"], P["sparkle-2"]];
      tl.to(sp, { ...SPARKLES_ON["sparkle-1"], duration: 0.2, ease: "back.out(2)" }, 1.9).to(sp, { ...f0.rest["sparkle-1"], duration: 0.2, ease: "power2.in" }, 2.5);
      tl.to(look, { x: 0, y: -0.2, duration: 0.2 }, 0.4).to(look, { x: 0, y: 0, duration: 0.3 }, 2.3);
    },
  },

  ...reactions({ armsUp: [110, -110], armsOut: [50, -50], extra: { dragged: { tail: { rotation: 16 }, mane: { rotation: -8 } }, scared: { "left-ear": { rotation: -22 }, "right-ear": { rotation: 22 }, tail: { rotation: 20 } } } }),
};

export const unicornDefinition = {
  name: "unicorn",
  label: "Unicorn character",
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
  easing: { ...BASE_EASING, mane: ["elastic.out(1, 0.5)", 1.4], forelock: ["elastic.out(1, 0.5)", 1.2], tail: ["elastic.out(1, 0.45)", 1.5], "left-ear": ["back.out(2)", 0.8], "right-ear": ["back.out(2)", 0.8] },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createUnicorn(container, options = {}) {
  const api = createCharacter(container, unicornDefinition, options);
  shadow("x", 70).flatten(api, 12);
  return api;
}

export default {
  name: "unicorn",
  title: "Unicorn",
  nickname: "Sprinkles",
  category: "characters",
  tagline: "Sweet, dreamy, a little vain about its mane",
  create: createUnicorn,
  states: [...UNICORN_STATES, "signature"],
};
