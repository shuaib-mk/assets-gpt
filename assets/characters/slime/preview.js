import { createSlime, SLIME_STATES } from "./slime.js";
import { fpsMeter } from "../../../src/preview/fps.js";

const slime = createSlime(document.getElementById("slime"));
window.slime = slime; // handy for console poking and automated checks

const log = document.getElementById("log");
const say = (msg) => {
  log.textContent = `${msg}\n${log.textContent}`.split("\n").slice(0, 6).join("\n");
};

const statesEl = document.getElementById("states");
const buttons = new Map();
SLIME_STATES.forEach((name) => {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = name;
  b.dataset.state = name;
  b.addEventListener("click", () => slime.setState(name));
  statesEl.appendChild(b);
  buttons.set(name, b);
});

const scrub = document.getElementById("scrub");
const scrubState = document.getElementById("scrubState");
const playPause = document.getElementById("playPause");
const syncPlay = () => (playPause.textContent = slime.paused ? "play()" : "pause()");

slime.on("statechange", ({ state, previous, direction }) => {
  buttons.forEach((b, n) => b.setAttribute("aria-pressed", String(n === state)));
  scrubState.textContent = state === "walk" && direction === "left" ? "walk-left" : state;
  scrub.value = 0;
  say(`statechange: ${previous ?? "-"} → ${state}`);
  if (slime.paused && !scrubbing) slime.play();
  syncPlay();
});
slime.on("poke", () => say("poke"));
slime.on("dragstart", () => say("dragstart"));
slime.on("dragend", () => say("dragend"));
buttons.get("idle").setAttribute("aria-pressed", "true");

document.getElementById("walkLeft").addEventListener("click", () => slime.setState("walk", { direction: "left" }));
document.getElementById("poke").addEventListener("click", () => slime.poke());
playPause.addEventListener("click", () => {
  slime.paused ? slime.play() : slime.pause();
  syncPlay();
});

let scrubbing = false;
scrub.addEventListener("input", () => {
  scrubbing = true;
  slime.scrub(Number(scrub.value));
  syncPlay();
  scrubbing = false;
});

// lookAt() demo: gaze orbits around the character until toggled off
const lookBtn = document.getElementById("lookDemo");
let raf = 0;
lookBtn.addEventListener("click", () => {
  const on = lookBtn.getAttribute("aria-pressed") !== "true";
  lookBtn.setAttribute("aria-pressed", String(on));
  cancelAnimationFrame(raf);
  if (!on) return slime.lookAt(null);
  const t0 = performance.now();
  const tick = () => {
    const r = slime.el.getBoundingClientRect();
    const a = ((performance.now() - t0) / 1000) * 2;
    slime.lookAt(r.left + r.width / 2 + Math.cos(a) * 400, r.top + r.height / 2 + Math.sin(a) * 300);
    raf = requestAnimationFrame(tick);
  };
  tick();
});

fpsMeter(document.getElementById("fps"));
