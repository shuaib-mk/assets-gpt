// Measured proof for one character, in both runtimes:
//   GSAP rig (browser): look travel of the pupils toward far points in 4 directions.
//   Rive runtime (official WASM): look travel from lookX/lookY, mood switching, poke ->
//   signature -> back to the current mood, frames for pixel-change and transition-step math.
// Raw numbers + frames go to .checks/evidence/<name>/; tools/evidence_report.py turns
// them (plus bake frames, check and lint reports) into assets/characters/<name>/EVIDENCE.md.
//   node tools/evidence.mjs knight
import { chromium } from "playwright";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { RiveHost } from "rive-mcp-server/dist/riveHost.js";
import { PAGE_SCRIPT } from "rive-mcp-server/dist/pageScript.js";
import { withServer, ROOT } from "./serve.mjs";

const name = process.argv[2];
const out = path.join(ROOT, ".checks/evidence", name);
await rm(out, { recursive: true, force: true });
await mkdir(path.join(out, "rive"), { recursive: true });
const rig = JSON.parse(await readFile(path.join(ROOT, ".checks/bake", name, "rig.json"), "utf8"));
const inputs = JSON.parse(await readFile(path.join(ROOT, "assets/characters", name, "exports/rive", `${name}.rive-inputs.json`), "utf8"));
const riv = await readFile(path.join(ROOT, "assets/characters", name, "exports/rive", `${name}.riv`));
const ev = { name, gsap: {}, rive: {} };

// ---------------- GSAP rig: look travel ----------------
await withServer(async (base) => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1000, height: 900 } });
  await page.goto(`${base}/assets/characters/${name}/preview.html`);
  await page.waitForFunction(() => window.character);
  await page.waitForTimeout(500);
  ev.gsap.look = await page.evaluate(async () => {
    const ch = window.character;
    const r = ch.el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const pupil = () => ({ x: parseFloat(ch.parts["left-pupil"]._gsap.x) || 0, y: parseFloat(ch.parts["left-pupil"]._gsap.y) || 0 });
    const res = {};
    for (const [k, dx, dy] of [["left", -2000, 0], ["right", 2000, 0], ["up", 0, -2000], ["down", 0, 2000]]) {
      ch.lookAt(cx + dx, cy + dy);
      await new Promise((r) => setTimeout(r, 700));
      res[k] = pupil();
    }
    ch.lookAt(null);
    // SVG units -> screen px at this render size
    const vb = ch.el.viewBox.baseVal;
    res.pxPerUnit = r.width / vb.width;
    return res;
  });
  await browser.close();
});

// ---------------- Rive runtime ----------------
const host = new RiveHost(PAGE_SCRIPT);
try {
  const sm = inputs.stateMachine;
  const lp = rig.nodes.find((n) => n.part === "left-pupil");
  const watch = [{ target: `LX${lp.id}`, property: "x" }, { target: `LY${lp.id}`, property: "y" }];
  const play = (steps, w = 480) => host.playStateMachine(Buffer.from(riv), { stateMachine: sm, width: w, height: w, steps, watchProperties: watch });
  const save = async (res, prefix) => {
    for (const r of res.report) if (r.frameIndex !== undefined) await writeFile(path.join(out, "rive", `${prefix}-${String(r.frameIndex).padStart(3, "0")}.png`), Buffer.from(res.frames[r.frameIndex], "base64"));
  };

  // look travel
  const look = await play([
    { advance: 0.3 },
    { input: "lookX", value: -100 }, { advance: 0.05, capture: true },
    { input: "lookX", value: 100 }, { advance: 0.05, capture: true },
    { input: "lookX", value: 0 }, { input: "lookY", value: -100 }, { advance: 0.05, capture: true },
    { input: "lookY", value: 100 }, { advance: 0.05, capture: true },
    { input: "lookY", value: 0 }, { advance: 0.05, capture: true },
  ]);
  await save(look, "look");
  const pv = (i) => Object.fromEntries((look.report[i].properties || []).map((p) => [p.property, p.value]));
  ev.rive.look = { left: pv(2), right: pv(4), up: pv(7), down: pv(9), center: pv(11), warnings: look.report.flatMap((r) => r.propertyWarnings || []).slice(0, 3) };

  // moods: every mood is reachable from the input
  const moodSteps = [{ advance: 0.4 }];
  for (const [m, v] of Object.entries(inputs.inputs.mood)) moodSteps.push({ input: "mood", value: v }, { advance: 2.6, capture: true });
  const moods = await play(moodSteps, 240);
  // each mood is two report rows: the input change, then the advance (gated states switch during it)
  ev.rive.moods = Object.keys(inputs.inputs.mood).map((m, i) => ({ mood: m, entered: [...(moods.report[2 + i * 2]?.statesChanged || []), ...(moods.report[3 + i * 2]?.statesChanged || [])] }));

  // poke -> signature -> back to mood (from idle and from sad)
  if (inputs.signature) {
    const dur = inputs.signature.durationMs / 1000;
    const n = Math.ceil((dur + 0.8) / 0.05);
    for (const [label, mood] of [["idle", 0], ["sad", inputs.inputs.mood.sad]]) {
      const steps = [{ input: "mood", value: mood }, { advance: 1.0 }, { advance: 0.0, capture: true }, { input: "poke" }];
      for (let k = 0; k < n; k++) steps.push({ advance: 0.05, capture: true });
      const res = await play(steps);
      if (label === "idle") await save(res, "poke");
      const changes = res.report.filter((r) => r.statesChanged?.length).map((r) => ({ step: r.step, states: r.statesChanged }));
      ev.rive[`poke_from_${label}`] = { changes, frames: res.frames.length };
    }
  }

  const loopOf = Object.fromEntries(rig.segments.map((s) => [s.name, s.duration]));
  // transition steps at 60 fps across mood switches, plus two baselines with no switch:
  // the source mood carrying on, and the destination mood already running.
  for (const [a, b] of [["idle", "happy"], ["happy", "sleep"], ["celebrate", "sad"], ["sleep", "celebrate"]]) {
    const seq = (switchTo, settle) => {
      const steps = [{ input: "mood", value: inputs.inputs.mood[settle ?? a] }, { advance: settle ? 1.4 : 0.8 }];
      for (let k = 0; k < 8; k++) steps.push({ advance: 1 / 60, capture: true });
      if (switchTo) steps.push({ input: "mood", value: inputs.inputs.mood[switchTo] });
      // a gated source state changes at its loop end, so record long enough to see the mix
      const n = switchTo && (inputs.exitAtLoopEnd || []).includes(a) ? Math.ceil((loopOf[a] + 0.7) * 60) : 36;
      for (let k = 0; k < n; k++) steps.push({ advance: 1 / 60, capture: true });
      return steps;
    };
    const trRes = await play(seq(b), 240);
    await save(trRes, `tr-${a}-${b}`);
    const sw = trRes.report.find((r) => r.applied?.name === "mood" && r.step >= 1);
    const entered = trRes.report.find((r) => typeof r.step === "number" && r.step >= sw.step && (r.statesChanged || []).includes(b));
    ev.rive.switchLatency = ev.rive.switchLatency || {};
    ev.rive.switchLatency[`${a}-${b}`] = entered ? Math.round(((entered.step - sw.step) * 1000) / 60) : null;
    await save(await play(seq(null), 240), `ba-${a}-${b}`);
    // destination animation played from its own first frame, the way a switch starts it
    const dest = await host.renderFrames(Buffer.from(riv), { animation: b, startTime: 0, fps: 60, frameCount: 44, width: 240, height: 240, format: "png" });
    for (let k = 0; k < dest.frames.length; k++) await writeFile(path.join(out, "rive", `bb-${a}-${b}-${String(k).padStart(3, "0")}.png`), Buffer.from(dest.frames[k], "base64"));
  }
} finally {
  await host.close();
}
await writeFile(path.join(out, "evidence.json"), JSON.stringify(ev, null, 2));
console.log(`evidence frames + numbers in .checks/evidence/${name}`);
