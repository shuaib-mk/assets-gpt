/**
 * Exports page for a 3D character: the live GSAP rig, the exported .glb played by
 * three.js (GLTFLoader + AnimationMixer via src/rig3d/glb-player.js), and the GIF.
 */
import { loadCharacterGlb } from "../rig3d/glb-player.js";

export async function renderExportsPage3D(descriptor) {
  const { name, title, create, states } = descriptor;
  document.title = `${title} · exported formats`;
  document.body.innerHTML = `
  <main class="pv">
    <header class="pv-head">
      <h1>${title} <span>3D exports</span></h1>
      <p>The .glb is baked from the same GSAP timelines and played here by three.js with cross-faded clips. Pick a mood, or the signature move.
        <a href="./preview.html">Back to preview</a></p>
    </header>
    <section class="fmt">
      <figure><div class="box" id="rig"></div><figcaption>Three.js + GSAP rig (source)</figcaption></figure>
      <figure><div class="box" id="glb"></div><figcaption>.glb · three.js GLTFLoader + AnimationMixer</figcaption></figure>
      <figure><div class="box"><img id="gif" alt="${title} GIF export" /></div><figcaption>GIF (rendered frames)</figcaption></figure>
    </section>
    <section class="pv-controls">
      <div class="pv-states" id="states"></div>
      <pre class="pv-log" id="log"></pre>
    </section>
  </main>`;
  const base = new URL("exports/", location.href).href;
  const log = document.getElementById("log");
  const say = (m) => (log.textContent = `${m}\n${log.textContent}`.split("\n").slice(0, 8).join("\n"));
  const rig = create(document.getElementById("rig"));
  const glb = await loadCharacterGlb(`${base}glb/${name}.glb`, document.getElementById("glb"));
  say(`glb: loaded, clips ${glb.clips.join(", ")}`);
  const show = (s) => {
    if (s === "signature") {
      rig.poke();
      glb.poke();
      say("glb: poke");
    } else {
      const [state, direction] = s === "walk-left" ? ["walk", "left"] : [s, undefined];
      rig.setState(state, { direction });
      glb.setMood(s);
      say(`glb: mood ${s}`);
    }
    document.getElementById("gif").src = `${base}sprites/${name}-${s}.gif`;
    document.querySelectorAll("#states button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.state === s)));
  };
  const box = document.getElementById("states");
  [...states.filter((s) => s !== "signature"), "walk-left", "signature"].forEach((s) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = s;
    b.dataset.state = s;
    b.onclick = () => show(s);
    box.appendChild(b);
  });
  window.__exports = { show, rig, glb, ready: Promise.resolve() };
  show("idle");
}
