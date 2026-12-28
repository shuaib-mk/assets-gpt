// Verify a 3D character's .glb in the three.js runtime and write raw evidence:
//   - every clip renders at the bake sprite times (for glb-vs-rig comparison + play-test)
//   - mood cross-fades at 60 fps (no-pop) with no-switch baselines
//   - poke from idle and from sad: signature plays, then the mood returns
//   - look travel: lookAt(-1..1) moves the pupils (pixel change)
//   - rig look travel: the GSAP rig's lookAt toward far points (units)
//   node tools/verify3d.mjs bear
import { chromium } from "playwright";
import { mkdir, readFile, writeFile, rm, readdir } from "node:fs/promises";
import path from "node:path";
import { withServer, ROOT } from "./serve.mjs";
import { optimize } from "./optimize_glb.mjs";

const name = process.argv[2];
const dir = `assets/characters3d/${name}`;
const glbRel = `/${dir}/exports/glb/${name}.glb`;
const bake = path.join(ROOT, ".checks/bake", name);
const out = path.join(ROOT, ".checks/evidence", name);
await rm(out, { recursive: true, force: true });
await mkdir(path.join(out, "glb"), { recursive: true });
const rig = JSON.parse(await readFile(path.join(bake, "rig.json"), "utf8"));
const ev = { name, kind: "3d", gsap: {}, glb: {} };
const val = await optimize(path.join(ROOT, dir, "exports/glb", `${name}.glb`)); // idempotent; validates
ev.glb.validator = val;
const save = async (p, url) => writeFile(p, Buffer.from(url.split(",")[1], "base64"));

await withServer(async (base) => {
  const browser = await chromium.launch();
  const errors = [];
  // ---- rig look travel (units) on the live GSAP rig
  const rp = await browser.newPage({ viewport: { width: 900, height: 900 } });
  rp.on("pageerror", (e) => errors.push(e.message));
  await rp.goto(`${base}/${dir}/preview.html`);
  await rp.waitForFunction(() => window.character);
  await rp.waitForTimeout(400);
  ev.gsap.look = await rp.evaluate(async () => {
    const ch = window.character;
    const r = ch.el.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height * 0.35;
    const res = {};
    for (const [k, dx, dy] of [["left", -2000, 0], ["right", 2000, 0], ["up", 0, -2000], ["down", 0, 2000]]) {
      ch.lookAt(cx + dx, cy + dy);
      await new Promise((r) => setTimeout(r, 900));
      const j = ch._internal.joints["left-pupil"];
      res[k] = { x: +(j.position.x - j.userData.base.x - ch.parts["left-pupil"].x).toFixed(4), y: +(j.position.y - j.userData.base.y - ch.parts["left-pupil"].y).toFixed(4), headRy: +ch._internal.joints.head.rotation.y.toFixed(4) };
    }
    ch.lookAt(null);
    return res;
  });
  await rp.close();

  // ---- glb runtime
  const page = await browser.newPage({ viewport: { width: 480, height: 480 }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${base}/tools/verify3d.html`);
  await page.waitForFunction(() => window.__v3Ready);
  const lookUnits = { x: Math.abs(ev.gsap.look.right.x), y: Math.abs(ev.gsap.look.down.y) };
  const info = await page.evaluate(([u, l]) => window.__v3.load(u, l), [glbRel, lookUnits]);
  ev.glb.clips = info.clips;
  // clip frames at sprite times
  for (const seg of rig.segments) {
    const files = (await readdir(path.join(bake, "frames", seg.name))).filter((f) => f.endsWith(".png")).sort();
    const times = files.map((_, k) => k / rig.spriteFps);
    await mkdir(path.join(bake, "glb", seg.name), { recursive: true });
    for (let k0 = 0; k0 < times.length; k0 += 10) {
      const urls = await page.evaluate(([n, t]) => window.__v3.clipFrames(n, t), [seg.name, times.slice(k0, k0 + 10)]);
      for (let i = 0; i < urls.length; i++) await save(path.join(bake, "glb", seg.name, files[k0 + i]), urls[i]);
    }
  }
  // look travel in the glb player
  const look = await page.evaluate(() => window.__v3.script([{ mood: "idle" }, { advance: 0.3 }, { look: [-1, 0] }, { advance: 0.0, capture: true }, { look: [1, 0] }, { advance: 0.0, capture: true }, { look: [0, -1] }, { advance: 0, capture: true }, { look: [0, 1] }, { advance: 0, capture: true }]));
  for (let i = 0; i < look.length; i++) await save(path.join(out, "glb", `look-${i}.png`), look[i].png);
  // moods reachable + cross-fades at 60fps with baselines
  const moods = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep", "walk-left"];
  const mr = await page.evaluate((ms) => window.__v3.script(ms.flatMap((m) => [{ mood: m }, { advance: 0.6, capture: true }])), moods);
  ev.glb.moods = moods.map((m, i) => ({ mood: m, active: mr[i].active }));
  for (const [a, b] of [["idle", "happy"], ["happy", "sleep"], ["celebrate", "sad"], ["sleep", "celebrate"]]) {
    const pre = [{ mood: a }, { advance: 0.8 }];
    const run = async (steps, tag) => {
      const fr = await page.evaluate((s) => window.__v3.script(s), steps);
      for (let i = 0; i < fr.length; i++) await save(path.join(out, "glb", `${tag}-${a}-${b}-${String(i).padStart(3, "0")}.png`), fr[i].png);
    };
    const cap = (n) => Array.from({ length: n }, () => ({ advance: 1 / 60, capture: true }));
    await run([...pre, ...cap(8), { mood: b }, ...cap(36)], "tr");
    await run([...pre, ...cap(44)], "ba");
    await run([{ mood: b }, { advance: 0 }, ...cap(44)], "bb");
  }
  // poke from idle and from sad
  const sigDur = rig.segments.find((s) => s.name === "signature").duration;
  for (const from of ["idle", "sad"]) {
    const steps = [{ mood: from }, { advance: 1.0, capture: true }, { poke: true }];
    const n = Math.ceil((sigDur + 0.8) / 0.05);
    for (let i = 0; i < n; i++) steps.push({ advance: 0.05, capture: true });
    const fr = await page.evaluate((s) => window.__v3.script(s), steps);
    if (from === "idle") for (let i = 0; i < fr.length; i++) await save(path.join(out, "glb", `poke-${String(i).padStart(3, "0")}.png`), fr[i].png);
    const seq = [];
    for (const f of fr) {
      const top = f.active.sort((x, y) => Number(y.split(":")[1]) - Number(x.split(":")[1]))[0]?.split(":")[0];
      if (top && seq[seq.length - 1] !== top) seq.push(top);
    }
    ev.glb[`poke_from_${from}`] = seq;
  }
  ev.errors = errors;
  await browser.close();
});
await writeFile(path.join(out, "evidence.json"), JSON.stringify(ev, null, 1));
console.log(`glb validator: ${val.errors} errors, ${val.warnings} warnings; ${(val.after / 1024).toFixed(0)} KB; clips ${ev.glb.clips.length}; poke idle: ${ev.glb.poke_from_idle.join(" → ")}; poke sad: ${ev.glb.poke_from_sad.join(" → ")}${ev.errors.length ? "; ERRORS " + ev.errors.join(" | ") : ""}`);
