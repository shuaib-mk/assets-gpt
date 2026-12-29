/**
 * MERMAID ("Pearl") - rigged SVG + GSAP character, vanilla JS.
 *
 * Design spec
 *   Shapes: a big round peach head under a swoopy coral fringe, long flowing locks that
 *           frame the face, a shell clip, a small torso with a seashell top, stubby arms,
 *           and a chunky emerald tail that sweeps along the ground and curls up into a
 *           two-lobed fin. No legs: the tail is the base.
 *   Palette (3 hues): hair #FF8A7A / #F2545B / #B8323F, tail #7BEDC0 / #2BC48A / #12866A,
 *           shell #EEDFFF / #B99CF5 / #7A58CC (+ skin #FFE6D6 / #FFC9AE / #E3967A, ink, blush)
 *   Light: top-left. Radial clay gradients on every mass, 35% gloss on the head, soft
 *           ground shadow; water FX in sky blue.
 *   Personality: bubbly show-off, a little splashy. Her hair never stops drifting as if
 *           she were still underwater, and the fin flicks whenever she is excited.
 *
 * Signature: tail splash. Coils, leaps with the tail flipped up, slaps it down into a
 * puddle that throws a splash crown of drops, then comes back up with a wink and bubbles.
 */
import { createCharacter } from "../../../src/rig/character.js";
import { VIEWBOX, FX, T, sq, cheeks, clay, drop, eyes, mouth, fx, shadow, shadowFollows, reactions, pokeIntro, landIntro, BASE_EASING, ROOT_REST, standardStates, SPARKLES_ON } from "../../../src/rig/kit.js";

export const MERMAID_STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];
const C = {
  skin: ["#FFE6D6", "#FFC9AE", "#E3967A"],
  hair: ["#FF8A7A", "#F2545B", "#B8323F"],
  tail: ["#7BEDC0", "#2BC48A", "#12866A"],
  shell: ["#EEDFFF", "#B99CF5", "#7A58CC"],
  water: ["#B8ECFF", "#5CC8FF", "#1CB0F6"],
  scale: "#A9F5D6",
  white: FX.white,
};
const EYE = { cx: [102, 138], cy: 96, rx: 12.5, ry: 15 };
const MOUTH = { cx: 120, cy: 122, s: 0.5 };
const FXPOS = {
  sparkles: [[30, 50, 10], [210, 42, 8]],
  tear: [94, 114],
  sweat: [176, 54],
  dots: [[174, 40, 4.5], [188, 24, 6.5], [204, 4, 9.5]],
  z: [176, 40],
  confetti: [120, 36],
};
const mirror = (d) => d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (_, x, y) => `${240 - Number(x)} ${y}`);
const ARM = "M103 140C94 141 88 151 86 163C85 170 91 173 95 168C97 160 101 153 106 149Z";
const LOCK = "M80 84C64 96 58 116 64 134C68 146 62 158 54 168C68 170 78 160 79 146C81 130 76 112 90 96Z";
const SHELL = (x) => `M${x} 163C${x - 8} 161 ${x - 12} 153 ${x - 11} 146C${x - 8} 142 ${x - 4} 141 ${x} 143C${x + 4} 141 ${x + 8} 142 ${x + 11} 146C${x + 12} 153 ${x + 8} 161 ${x} 163Z`;
const RIDGES = (x) => `M${x} 161C${x - 5} 155 ${x - 7} 150 ${x - 7} 146M${x} 161C${x} 155 ${x} 149 ${x} 144M${x} 161C${x + 5} 155 ${x + 7} 150 ${x + 7} 146`;
const TAIL = "M96 160C86 184 90 212 124 213C150 214 172 208 182 196C187 190 189 185 188 180L177 181C175 189 166 195 153 193C142 191 145 176 145 160Z";
const FIN = "M184 186C176 174 164 164 160 148C172 148 182 156 186 168C189 154 198 144 214 142C214 158 204 176 190 188Z";
const SCALES = [[104, 174], [120, 174], [136, 174], [98, 188], [114, 189], [130, 189], [104, 202], [120, 203], [136, 202], [152, 202], [166, 197]];
const SPRAY = [-62, -38, -16, 14, 36, 58];
const BUBBLES = [[152, 112, 7], [166, 102, 5], [146, 92, 5.5], [160, 84, 4]];
const PUDDLE = [140, 212];

function markup(u) {
  const e = eyes(u, { ...EYE, lidFill: `url(#${u}-skin)` });
  const m = mouth(u, MOUTH);
  const sh = shadow(u, 70);
  const f = fx(FXPOS);
  const arm = (side) => {
    const M = side === "left" ? (d) => d : mirror;
    const hx = side === "left" ? 90 : 150;
    return `<g data-part="${side}-arm"><path d="${M(ARM)}" fill="url(#${u}-skin)"/><circle cx="${hx}" cy="168" r="6.5" fill="url(#${u}-skin)"/></g>`;
  };
  const lock = (side) => `<g data-part="${side}-lock"><path d="${side === "left" ? LOCK : mirror(LOCK)}" fill="url(#${u}-hair)"/></g>`;
  const scale = ([x, y]) => `M${x - 7} ${y}C${x - 5} ${y + 6} ${x + 5} ${y + 6} ${x + 7} ${y}`;
  const [px, py] = PUDDLE;
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEWBOX}" class="kiro-character kiro-mermaid">
  <defs>
    ${clay(`${u}-skin`, 120, 96, 56, C.skin)}
    ${clay(`${u}-hair`, 120, 84, 74, C.hair)}
    ${clay(`${u}-tail`, 132, 186, 52, C.tail)}
    ${clay(`${u}-fin`, 188, 162, 28, C.tail)}
    ${clay(`${u}-shell`, 120, 152, 18, C.shell)}
    ${clay(`${u}-clip`, 164, 60, 10, C.shell)}
    ${clay(`${u}-water`, 140, 196, 40, C.water)}
    ${e.defs}
    ${m.defs}
    ${sh.defs}
  </defs>

  ${sh.markup}

  <g data-part="lean">
  <g data-part="puddle"><ellipse cx="${px}" cy="${py}" rx="74" ry="13" fill="${C.water[2]}" opacity="0.75"/><ellipse cx="${px - 6}" cy="${py - 2}" rx="56" ry="8" fill="${C.water[1]}" opacity="0.8"/><path d="M${px - 46} ${py - 5}C${px - 30} ${py - 9} ${px - 14} ${py - 9} ${px} ${py - 8}" fill="none" stroke="${C.white}" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/></g>
  <g data-part="rig">
  <g data-part="spin">
    <g data-part="body">
      <path data-shape="body" d="M101 134C96 146 96 160 98 170H142C144 160 144 146 139 134Z" fill="url(#${u}-skin)"/>
      <path d="${SHELL(108)}" fill="url(#${u}-shell)"/>
      <path d="${SHELL(132)}" fill="url(#${u}-shell)"/>
      <path d="${RIDGES(108)}${RIDGES(132)}" fill="none" stroke="${C.shell[0]}" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="120" cy="146" r="3.2" fill="${C.white}"/>
      <g data-part="tail">
        <g data-part="fin">
          <path d="${FIN}" fill="url(#${u}-fin)"/>
          <path d="M184 182C178 172 172 164 168 156M186 178C190 166 198 156 206 150" fill="none" stroke="${C.scale}" stroke-width="2.2" stroke-linecap="round"/>
        </g>
        <path d="${TAIL}" fill="url(#${u}-tail)"/>
        <path d="M97 163C110 168 132 168 144 163" fill="none" stroke="${C.tail[2]}" stroke-width="3" stroke-linecap="round" opacity="0.5"/>
        <path d="${SCALES.map(scale).join("")}" fill="none" stroke="${C.scale}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M100 176C98 188 100 198 108 204" fill="none" stroke="${C.white}" stroke-width="4" stroke-linecap="round" opacity="0.35"/>
      </g>
    </g>
    <g data-part="head">
      <path d="M120 30C156 30 184 56 184 94C184 118 180 136 172 148C164 142 160 130 160 118H80C80 130 76 142 68 148C60 136 56 118 56 94C56 56 84 30 120 30Z" fill="url(#${u}-hair)"/>
      ${lock("left")}
      ${lock("right")}
      <path data-shape="head" d="M120 40C152 40 172 62 172 94C172 122 152 140 120 140C88 140 68 122 68 94C68 62 88 40 120 40Z" fill="url(#${u}-skin)"/>
      <path d="M66 98C60 62 86 34 120 34C154 34 180 60 174 98C168 80 156 68 140 62C132 76 112 82 92 80C82 84 72 90 66 98Z" fill="url(#${u}-hair)"/>
      <path d="M88 50C96 43 106 40 116 40" fill="none" stroke="${C.hair[0]}" stroke-width="3.5" stroke-linecap="round" opacity="0.9"/>
      <g data-part="clip">
        <path d="M164 70C157 69 153 63 154 57C156 54 160 53 164 55C168 53 172 54 174 57C175 63 171 69 164 70Z" fill="url(#${u}-clip)"/>
        <path d="M164 68C161 64 160 61 160 57M164 68C164 64 164 60 164 56M164 68C167 64 168 61 168 57" fill="none" stroke="${C.shell[0]}" stroke-width="1.4" stroke-linecap="round"/>
      </g>
      <path data-shape="gloss" d="M76 108C76 98 78 90 82 85C85 83 88 86 86 89C83 94 82 100 83 108C83 113 76 113 76 108Z" fill="${C.white}" opacity="0.35"/>
      <g data-part="face">
        <g data-part="left-cheek"><ellipse cx="85" cy="114" rx="8.5" ry="5" fill="${FX.blush}"/></g>
        <g data-part="right-cheek"><ellipse cx="155" cy="114" rx="8.5" ry="5" fill="${FX.blush}"/></g>
        ${e.left}
        ${e.right}
        ${m.markup}
      </g>
    </g>
    ${arm("left")}
    ${arm("right")}
  </g>
  </g>
  <g data-part="splash">
    <path d="M118 214C116 202 112 192 106 184C116 188 120 194 124 200C124 188 126 178 132 170C134 182 136 192 140 198C142 186 146 176 154 168C154 182 154 194 156 200C160 192 166 186 174 182C170 192 166 202 164 214Z" fill="url(#${u}-water)"/>
    <circle cx="106" cy="178" r="3.5" fill="${C.water[1]}"/><circle cx="132" cy="163" r="4" fill="${C.water[1]}"/><circle cx="154" cy="161" r="4" fill="${C.water[1]}"/><circle cx="175" cy="176" r="3.5" fill="${C.water[1]}"/>
    <path d="M124 208C126 200 130 194 134 190" fill="none" stroke="${C.white}" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
  </g>
  ${SPRAY.map((a, i) => `<g data-part="spray-${i}"><path d="${drop(px, 200, 0.7)}" fill="${C.water[1]}"/></g>`).join("")}
  ${BUBBLES.map(([x, y, r], i) => `<g data-part="bubble-${i}"><circle cx="${x}" cy="${y}" r="${r}" fill="${C.water[0]}" stroke="${C.water[2]}" stroke-width="1.8"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.3}" fill="${C.white}"/></g>`).join("")}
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
  body: [120, 212],
  head: [120, 140],
  face: [120, 110],
  clip: [164, 62],
  "left-lock": [82, 88],
  "right-lock": [158, 88],
  "left-cheek": [85, 114],
  "right-cheek": [155, 114],
  ...e0.origins,
  ...m0.origins,
  "left-arm": [102, 142],
  "right-arm": [138, 142],
  tail: [120, 166],
  fin: [184, 184],
  puddle: PUDDLE,
  splash: [140, 214],
  ...Object.fromEntries(SPRAY.map((a, i) => [`spray-${i}`, [PUDDLE[0], 200]])),
  ...Object.fromEntries(BUBBLES.map(([x, y], i) => [`bubble-${i}`, [x, y]])),
  ...f0.origins,
};
export const MERMAID_LIMITS = {
  head: { rotation: [-15, 15] },
  "left-arm": { rotation: [-30, 150] },
  "right-arm": { rotation: [-150, 30] },
  "left-lock": { rotation: [-25, 25] },
  "right-lock": { rotation: [-25, 25] },
  tail: { rotation: [-36, 12] },
  fin: { rotation: [-35, 35] },
  pupils: { x: [-4.4, 4.4], y: [-5, 5] },
};
const HIDDEN = { ...T, scaleX: 0.3, scaleY: 0.3, opacity: 0 };
const SPRAY_REST = Object.fromEntries(SPRAY.map((a, i) => [`spray-${i}`, { ...HIDDEN }]));
const BUBBLE_REST = Object.fromEntries(BUBBLES.map((b, i) => [`bubble-${i}`, { ...HIDDEN }]));
const rest = {
  look: [0, 0],
  morph: { mouth: "smile" },
  parts: {
    ...ROOT_REST,
    body: { scaleX: 1, scaleY: 1 },
    face: {},
    clip: { rotation: 0, scaleX: 1, scaleY: 1 },
    "left-lock": { rotation: 0 },
    "right-lock": { rotation: 0 },
    ...cheeks({ opacity: 1, scaleX: 0.9, scaleY: 0.9 }),
    ...e0.rest,
    ...m0.rest,
    "left-arm": { x: 0, y: 0, rotation: 0 },
    "right-arm": { x: 0, y: 0, rotation: 0 },
    tail: { rotation: 0 },
    fin: { rotation: 0 },
    puddle: { scaleX: 0.3, scaleY: 0.3, opacity: 0 },
    splash: { scaleX: 0.3, scaleY: 0.1, opacity: 0 },
    ...SPRAY_REST,
    ...BUBBLE_REST,
    ...f0.rest,
  },
};
/** Fin flick: a quick whip and an elastic settle, `k` scales the timing. */
const flick = (tl, P, t, amp = 22, k = 1) =>
  tl.to(P.fin, { keyframes: [{ rotation: -amp * 0.5, duration: 0.1 * k, ease: "power2.out" }, { rotation: amp, duration: 0.12 * k, ease: "power3.in" }, { rotation: 0, duration: 0.38 * k, ease: "elastic.out(1, 0.4)" }] }, t);

const states = {
  ...standardStates({
    armsRest: [0, 0],
    armsUp: [128, -128],
    chin: { part: "right-arm", rotation: 128, x: -2, y: 2 },
    wave: { part: "right-arm", rotation: -118, swing: 24, x: 12, y: -4 },
    flops: [{ part: "left-lock", amp: 7 }, { part: "right-lock", amp: -7 }, { part: "tail", amp: 2 }, { part: "fin", amp: 12 }],
    hop: 24,
    jump: 44,
    legs: false,
    headShift: 10,
    pose: {
      sad: { "left-arm": { rotation: -6 }, "right-arm": { rotation: 6 }, fin: { rotation: 18 }, tail: { rotation: 3 } },
      sleep: { "left-arm": { rotation: -10 }, "right-arm": { rotation: 10 }, fin: { rotation: 14 } },
      thinking: { "left-arm": { rotation: 18 } },
    },
    extra: {
      idle: (tl, { P }) => flick(tl, P, 2.6, 16),
      happy: (tl, { P }) => tl.to(P.clip, { rotation: 14, duration: 0.15, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.1),
      wave: (tl, { P }) => flick(tl, P, 0.3, 18, 0.9),
    },
  }),

  signature: {
    duration: 2.8,
    blink: false,
    track: false,
    pose: { look: [0, 0], morph: { mouth: "smile" }, parts: {} },
    loop(tl, { P, look, morph, shapes, shapeToObj }) {
      const L = P["left-arm"], R = P["right-arm"];
      const locks = [P["left-lock"], P["right-lock"]];
      // anticipation: coil down, arms up into a dive, a puddle spreads below
      tl.to(P.rig, { ...sq(0.2), duration: 0.2, ease: "power2.out" }, 0);
      tl.to(L, { rotation: 150, duration: 0.2, ease: "back.out(2)" }, 0);
      tl.to(R, { rotation: -150, duration: 0.2, ease: "back.out(2)" }, 0);
      tl.to(P.tail, { rotation: 6, duration: 0.2, ease: "power2.out" }, 0);
      tl.to(P.fin, { rotation: 18, duration: 0.2, ease: "power2.out" }, 0);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.o), duration: 0.15, ease: "back.out(2)" }, 0);
      tl.to(P.puddle, { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.35, ease: "back.out(1.4)" }, 0);
      tl.to(look, { x: 0, y: 0.5, duration: 0.15 }, 0);
      // leap: stretch up, the tail flips up behind her
      tl.to(P.rig, { y: -48, ...sq(-0.14), duration: 0.32, ease: "power3.out" }, 0.2);
      tl.to(P.tail, { rotation: -34, duration: 0.3, ease: "back.out(2)" }, 0.22);
      tl.to(P.fin, { rotation: -30, duration: 0.3, ease: "back.out(2)" }, 0.24);
      tl.to(locks, { rotation: (i) => (i ? -16 : 16), duration: 0.3, ease: "power2.out" }, 0.2);
      // slap: drop fast, tail whips down into the puddle
      tl.to(P.rig, { y: 0, scaleX: 1, scaleY: 1, duration: 0.22, ease: "power2.in" }, 0.52);
      tl.to(P.tail, { rotation: 10, duration: 0.16, ease: "power3.in" }, 0.58);
      tl.to(P.fin, { rotation: 30, duration: 0.12, ease: "power3.in" }, 0.62);
      tl.to(L, { rotation: 96, duration: 0.2, ease: "power2.inOut" }, 0.52);
      tl.to(R, { rotation: -96, duration: 0.2, ease: "power2.inOut" }, 0.52);
      tl.to(locks, { rotation: (i) => (i ? 14 : -14), duration: 0.22, ease: "power2.in" }, 0.52);
      tl.to(P.rig, { ...sq(0.22), duration: 0.08, ease: "power2.out" }, 0.74).to(P.rig, { scaleX: 1, scaleY: 1, duration: 0.5, ease: "elastic.out(1.1, 0.4)" }, 0.82);
      tl.to(P.tail, { rotation: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" }, 0.8);
      tl.to(P.fin, { rotation: 0, duration: 0.7, ease: "elastic.out(1, 0.35)" }, 0.8);
      tl.to(locks, { rotation: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" }, 0.8);
      tl.to([P["left-eye-open"], P["right-eye-open"]], { scaleY: 0.4, duration: 0.08, yoyo: true, repeat: 1, ease: "power2.out" }, 0.74);
      // splash crown and spray
      tl.set(P.splash, { scaleX: 0.3, scaleY: 0.1, opacity: 1 }, 0.74);
      tl.to(P.splash, { scaleX: 1.25, scaleY: 1.25, duration: 0.26, ease: "back.out(1.8)" }, 0.74);
      tl.to(P.splash, { scaleY: 0.2, scaleX: 1.15, opacity: 0, duration: 0.3, ease: "power2.in" }, 1.08);
      tl.set(P.splash, { scaleX: 0.3, scaleY: 0.1 }, 1.4);
      SPRAY.forEach((a, i) => {
        const el = P[`spray-${i}`];
        const r = (a * Math.PI) / 180, d = 70 + (i % 2) * 18;
        tl.set(el, { x: 0, y: 0, rotation: a, scaleX: 0.6, scaleY: 0.6, opacity: 1 }, 0.76);
        tl.to(el, { x: Math.sin(r) * d, duration: 0.7, ease: "power1.out" }, 0.76);
        tl.to(el, { y: -Math.cos(r) * d * 0.9, scaleX: 1, scaleY: 1, duration: 0.3, ease: "power2.out" }, 0.76);
        tl.to(el, { y: 10, rotation: a * 2.2, duration: 0.4, ease: "power2.in" }, 1.06);
        tl.to(el, { opacity: 0, duration: 0.16, ease: "power2.in" }, 1.3);
        tl.set(el, { x: 0, y: 0, rotation: 0, scaleX: 0.3, scaleY: 0.3 }, 1.48);
      });
      tl.to(P.puddle, { scaleX: 1.12, scaleY: 1.3, duration: 0.2, ease: "power2.out" }, 0.74).to(P.puddle, { scaleX: 0.3, scaleY: 0.3, opacity: 0, duration: 0.4, ease: "power2.in" }, 2.1);
      // back up with a wink, a grin and bubbles
      tl.to(L, { rotation: 0, duration: 0.5, ease: "back.out(1.6)" }, 1.1);
      tl.to(R, { rotation: -128, duration: 0.3, ease: "back.out(2)" }, 1.1).to(R, { rotation: -100, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 1.4).to(R, { rotation: 0, duration: 0.45, ease: "power2.inOut" }, 2.1);
      tl.to(morph.mouth, { ...shapeToObj(shapes.mouth.grin), duration: 0.22, ease: "back.out(2)" }, 1.2).to(morph.mouth, { ...shapeToObj(shapes.mouth.smile), duration: 0.3, ease: "power2.inOut" }, 2.3);
      tl.to(look, { x: 0.3, y: 0, duration: 0.2 }, 1.2).to(look, { x: 0, y: 0, duration: 0.3 }, 2.3);
      tl.to(P.head, { rotation: -8, duration: 0.3, ease: "back.out(2)" }, 1.25).to(P.head, { rotation: 0, duration: 0.4, ease: "power2.inOut" }, 2.2);
      tl.to(P["right-eye-open"], { scaleY: 0.1, opacity: 0, duration: 0.1, ease: "power2.in" }, 1.3).to(P["right-eye-open"], { scaleY: 1, opacity: 1, duration: 0.14, ease: "power2.out" }, 2.0);
      tl.to(P["right-eye-happy"], { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.18, ease: "back.out(2.5)" }, 1.32).to(P["right-eye-happy"], { scaleX: 0.6, scaleY: 0.6, opacity: 0, duration: 0.1, ease: "power2.in" }, 1.96);
      tl.to([P["left-cheek"], P["right-cheek"]], { scaleX: 1.2, scaleY: 1.2, duration: 0.22, ease: "back.out(2)" }, 1.3).to([P["left-cheek"], P["right-cheek"]], { scaleX: 0.9, scaleY: 0.9, duration: 0.3, ease: "power2.inOut" }, 2.1);
      flick(tl, P, 1.5, 20);
      BUBBLES.forEach((b, i) => {
        const el = P[`bubble-${i}`], t0 = 1.34 + i * 0.16;
        tl.set(el, { x: 0, y: 0, scaleX: 0.3, scaleY: 0.3, opacity: 1 }, t0);
        tl.to(el, { scaleX: 1, scaleY: 1, duration: 0.2, ease: "back.out(2.5)" }, t0);
        tl.to(el, { y: -44 - i * 6, duration: 0.8, ease: "sine.out" }, t0);
        tl.to(el, { keyframes: [{ x: 5, duration: 0.2, ease: "sine.inOut" }, { x: -5, duration: 0.4, ease: "sine.inOut" }, { x: 0, duration: 0.2, ease: "sine.inOut" }] }, t0);
        tl.to(el, { scaleX: 1.5, scaleY: 1.5, opacity: 0, duration: 0.1, ease: "power2.out" }, t0 + 0.8);
        tl.set(el, { x: 0, y: 0, scaleX: 0.3, scaleY: 0.3 }, t0 + 0.92);
      });
      const sp = [P["sparkle-1"], P["sparkle-2"]];
      tl.to(sp, { ...SPARKLES_ON["sparkle-1"], duration: 0.2, ease: "back.out(2)" }, 1.3).to(sp, { ...f0.rest["sparkle-1"], duration: 0.2, ease: "power2.in" }, 2.2);
    },
  },

  ...reactions({ armsUp: [130, -130], armsOut: [60, -60], legs: false, extra: { dragged: { fin: { rotation: 20 }, tail: { rotation: -6 } }, scared: { fin: { rotation: -24 }, "left-lock": { rotation: 12 }, "right-lock": { rotation: -12 } } } }),
};

export const mermaidDefinition = {
  name: "mermaid",
  label: "Mermaid character",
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
  easing: { ...BASE_EASING, tail: ["back.out(1.4)", 1.2], fin: ["elastic.out(1, 0.45)", 1.5], "left-lock": ["elastic.out(1, 0.5)", 1.4], "right-lock": ["elastic.out(1, 0.5)", 1.4] },
  pokeExclude: ["rig"],
  pokeIntro,
  landIntro,
  onRender: shadowFollows("rig"),
};

export function createMermaid(container, options = {}) {
  const api = createCharacter(container, mermaidDefinition, options);
  shadow("x", 70).flatten(api, 12);
  return api;
}

export default {
  name: "mermaid",
  title: "Mermaid",
  nickname: "Pearl",
  category: "characters",
  tagline: "Bubbly show-off, a little splashy",
  create: createMermaid,
  states: [...MERMAID_STATES, "signature"],
};
