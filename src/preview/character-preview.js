/**
 * Shared preview page for any character: state buttons, walk-left, poke, play/pause,
 * lookAt demo, scrub slider, event log, fps meter.
 * Page markup: see assets/characters/<name>/preview.html (ids: char, states, ...).
 */
import { fpsMeter } from "./fps.js";

export function mountCharacterPreview(descriptor) {
  const { create, states } = descriptor;
  const ch = create(document.getElementById("char"));
  window.character = ch; // automated checks and console poking
  window[descriptor.name] = ch;

  const log = document.getElementById("log");
  const say = (msg) => (log.textContent = `${msg}\n${log.textContent}`.split("\n").slice(0, 6).join("\n"));

  const statesEl = document.getElementById("states");
  const buttons = new Map();
  states.forEach((name) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = name;
    b.dataset.state = name;
    b.addEventListener("click", () => (name === "signature" ? ch.poke() : ch.setState(name)));
    statesEl.appendChild(b);
    buttons.set(name, b);
  });

  const scrub = document.getElementById("scrub");
  const scrubState = document.getElementById("scrubState");
  const playPause = document.getElementById("playPause");
  const syncPlay = () => (playPause.textContent = ch.paused ? "play()" : "pause()");
  let scrubbing = false;

  ch.on("statechange", ({ state, previous, direction }) => {
    buttons.forEach((b, n) => b.setAttribute("aria-pressed", String(n === state)));
    scrubState.textContent = state === "walk" && direction === "left" ? "walk-left" : state;
    scrub.value = 0;
    say(`statechange: ${previous ?? "-"} → ${state}`);
    if (ch.paused && !scrubbing) ch.play();
    syncPlay();
  });
  ch.on("poke", () => say("poke"));
  ch.on("dragstart", () => say("dragstart"));
  ch.on("dragend", () => say("dragend"));
  buttons.get(ch.state)?.setAttribute("aria-pressed", "true");

  document.getElementById("walkLeft").addEventListener("click", () => ch.setState("walk", { direction: "left" }));
  document.getElementById("poke").addEventListener("click", () => ch.poke());
  playPause.addEventListener("click", () => {
    ch.paused ? ch.play() : ch.pause();
    syncPlay();
  });
  scrub.addEventListener("input", () => {
    scrubbing = true;
    ch.scrub(Number(scrub.value));
    syncPlay();
    scrubbing = false;
  });

  const lookBtn = document.getElementById("lookDemo");
  let raf = 0;
  lookBtn.addEventListener("click", () => {
    const on = lookBtn.getAttribute("aria-pressed") !== "true";
    lookBtn.setAttribute("aria-pressed", String(on));
    cancelAnimationFrame(raf);
    if (!on) return ch.lookAt(null);
    const t0 = performance.now();
    const tick = () => {
      const r = ch.el.getBoundingClientRect();
      const a = ((performance.now() - t0) / 1000) * 2;
      ch.lookAt(r.left + r.width / 2 + Math.cos(a) * 400, r.top + r.height / 2 + Math.sin(a) * 300);
      raf = requestAnimationFrame(tick);
    };
    tick();
  });

  fpsMeter(document.getElementById("fps"));
  return ch;
}

/** Writes the standard preview markup into <body>, then mounts. */
export function renderCharacterPreview(descriptor) {
  document.title = `${descriptor.title} · animated asset preview`;
  document.body.innerHTML = `
  <main class="pv">
    <header class="pv-head">
      <h1>${descriptor.title} <span>${descriptor.nickname ? `“${descriptor.nickname}”` : ""}</span></h1>
      <p>Rigged SVG + GSAP. Hover to make it look at you, click to poke it, drag it around (fling it fast to scare it).
        <a href="./exports.html">Exports</a> · <a href="./react-preview.html">React</a> · <a href="../../../index.html">Gallery</a></p>
    </header>
    <section class="pv-stage" id="stage">
      <div class="pv-char" id="char"></div>
      <div class="pv-fps" id="fps" aria-live="off">-- fps</div>
    </section>
    <section class="pv-controls">
      <div class="pv-states" id="states" role="group" aria-label="Animation states"></div>
      <div class="pv-row">
        <button id="walkLeft" type="button">walk-left</button>
        <button id="poke" type="button">poke()</button>
        <button id="playPause" type="button">pause()</button>
        <button id="lookDemo" type="button" aria-pressed="false">lookAt() demo</button>
      </div>
      <label class="pv-scrub"><span>scrub the <code id="scrubState">idle</code> loop</span>
        <input id="scrub" type="range" min="0" max="1" step="0.001" value="0" />
      </label>
      <pre class="pv-log" id="log" aria-live="polite"></pre>
    </section>
  </main>`;
  return mountCharacterPreview(descriptor);
}
