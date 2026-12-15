import lottie from "lottie-web";
import { DotLottie } from "@lottiefiles/dotlottie-web";
import { Rive } from "@rive-app/canvas";
import { createSlime, SLIME_STATES } from "./slime.js";
import riveInputs from "./exports/rive/slime.rive-inputs.json";

const base = new URL("exports/", location.href).href; // files sit next to this page
const log = document.getElementById("log");
const say = (m) => (log.textContent = `${m}\n${log.textContent}`.split("\n").slice(0, 8).join("\n"));
const STATES = [...SLIME_STATES, "walk-left"];

const gsapSlime = createSlime(document.getElementById("gsap"));

// Lottie JSON: one file, one marker per state, looped segment
const lw = lottie.loadAnimation({ container: document.getElementById("lw"), renderer: "svg", loop: true, autoplay: false, path: base + "lottie/slime.json" });
const lwReady = new Promise((r) => lw.addEventListener("DOMLoaded", r));

// dotLottie: one archive, one animation per state
const dl = new DotLottie({ canvas: document.getElementById("dl"), src: base + "lottie/slime.lottie", autoplay: true, loop: true });
const dlReady = new Promise((r) => dl.addEventListener("load", r));

// Rive: state machine with a number input `state`
let stateInput = null;
const rv = new Rive({
  src: base + "rive/slime.riv",
  canvas: document.getElementById("rv"),
  stateMachine: riveInputs.stateMachine,
  autoplay: true,
  onLoad: () => {
    rv.resizeDrawingSurfaceToCanvas();
    stateInput = rv.stateMachineInputs(riveInputs.stateMachine).find((i) => i.name === "state");
    say(`rive: loaded, inputs ${rv.stateMachineInputs(riveInputs.stateMachine).map((i) => i.name).join(", ")}`);
    if (pending !== null) stateInput.value = pending;
  },
});
let pending = null;

async function show(name) {
  const [state, direction] = name === "walk-left" ? ["walk", "left"] : [name, undefined];
  gsapSlime.setState(state, { direction });
  await lwReady;
  const m = lw.markers.find((mk) => mk.payload.name === name);
  lw.playSegments([m.time, m.time + m.duration], true);
  await dlReady;
  dl.loadAnimation(`slime-${name}`);
  pending = riveInputs.inputs.state[name];
  if (stateInput) {
    stateInput.value = pending;
    say(`rive: state input = ${pending}`);
  }
  document.getElementById("gif").src = `${base}sprites/slime-${name}.gif`;
  document.querySelectorAll("#states button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.state === name)));
  say(`state: ${name}`);
}

const box = document.getElementById("states");
STATES.forEach((s) => {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = s;
  b.dataset.state = s;
  b.onclick = () => show(s);
  box.appendChild(b);
});
window.__exports = { show, lw, dl, rv, gsapSlime, ready: Promise.all([lwReady, dlReady]) };
show("idle");
