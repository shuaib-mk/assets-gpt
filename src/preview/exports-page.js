/**
 * Shared exports page: plays one character's GSAP rig, Lottie JSON (lottie-web),
 * .lottie (dotLottie/ThorVG), .riv (Rive state machine) and GIF side by side.
 */
import lottie from "lottie-web";
import { DotLottie } from "@lottiefiles/dotlottie-web";
import { Rive } from "@rive-app/canvas";

export async function renderExportsPage(descriptor) {
  const { name, title, create, states: baseStates } = descriptor;
  document.title = `${title} · exported formats`;
  document.body.innerHTML = `
  <main class="pv">
    <header class="pv-head">
      <h1>${title} <span>exports</span></h1>
      <p>Every file below is generated from the same GSAP timelines and plays in its own official player. Pick a state to switch all of them.
        <a href="./preview.html">Back to preview</a></p>
    </header>
    <section class="fmt">
      <figure><div class="box" id="gsap"></div><figcaption>SVG + GSAP rig (source)</figcaption></figure>
      <figure><div class="box" id="lw"></div><figcaption>Lottie JSON · lottie-web</figcaption></figure>
      <figure><div class="box"><canvas id="dl" width="480" height="480"></canvas></div><figcaption>.lottie · dotLottie (ThorVG)</figcaption></figure>
      <figure><div class="box"><canvas id="rv" width="480" height="480"></canvas></div><figcaption>.riv · Rive state machine</figcaption></figure>
      <figure><div class="box"><img id="gif" alt="${title} GIF export" /></div><figcaption>GIF (sprite pipeline)</figcaption></figure>
    </section>
    <section class="pv-controls">
      <div class="pv-states" id="states"></div>
      <pre class="pv-log" id="log"></pre>
    </section>
  </main>`;

  const base = new URL("exports/", location.href).href;
  const riveInputs = await (await fetch(`${base}rive/${name}.rive-inputs.json`)).json();
  const log = document.getElementById("log");
  const say = (m) => (log.textContent = `${m}\n${log.textContent}`.split("\n").slice(0, 8).join("\n"));
  const STATES = [...baseStates, "walk-left"];

  const rig = create(document.getElementById("gsap"));

  const lw = lottie.loadAnimation({ container: document.getElementById("lw"), renderer: "svg", loop: true, autoplay: false, path: `${base}lottie/${name}.json` });
  const lwReady = new Promise((r) => lw.addEventListener("DOMLoaded", r));
  const dl = new DotLottie({ canvas: document.getElementById("dl"), src: `${base}lottie/${name}.lottie`, autoplay: true, loop: true });
  const dlReady = new Promise((r) => dl.addEventListener("load", r));

  let stateInput = null;
  let pokeInput = null;
  let pending = null;
  const rv = new Rive({
    src: `${base}rive/${name}.riv`,
    canvas: document.getElementById("rv"),
    stateMachines: riveInputs.stateMachine,
    autoplay: true,
    onLoad: () => {
      rv.resizeDrawingSurfaceToCanvas();
      const inputs = rv.stateMachineInputs(riveInputs.stateMachine);
      stateInput = inputs.find((i) => i.name === "mood");
      pokeInput = inputs.find((i) => i.name === "poke");
      say(`rive: loaded, inputs ${inputs.map((i) => i.name).join(", ")}`);
      if (pending !== null) stateInput.value = pending;
    },
  });

  async function show(s) {
    const [state, direction] = s === "walk-left" ? ["walk", "left"] : [s, undefined];
    if (s !== "signature") rig.setState(state, { direction });
    await lwReady;
    const m = lw.markers.find((mk) => mk.payload.name === s);
    lw.playSegments([m.time, m.time + m.duration], true);
    await dlReady;
    dl.loadAnimation(`${name}-${s}`);
    if (s === "signature") {
      rig.poke();
      pokeInput?.fire();
      say("rive: poke fired");
    } else {
      pending = riveInputs.inputs.mood[s];
      if (stateInput) {
        stateInput.value = pending;
        say(`rive: mood input = ${pending}`);
      }
    }
    document.getElementById("gif").src = `${base}sprites/${name}-${s}.gif`;
    document.querySelectorAll("#states button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.state === s)));
    say(`state: ${s}`);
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
  window.__exports = { show, lw, dl, rv, rig, ready: Promise.all([lwReady, dlReady]) };
  show("idle");
}
