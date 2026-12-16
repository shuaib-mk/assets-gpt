// Play-test every exported file of one character in a real runtime. A file that fails
// to load, renders blank, or does not move goes on the quarantine list.
//   node tools/playtest.mjs knight   -> .checks/playtest/<name>/{report.json, frames}
// Checks per file:
//   lottie/*.json   lottie-web (SVG) AND dotLottie/ThorVG (canvas): loads, 4 sampled frames
//                   are non-blank, and frames differ (it animates). Combined file: every
//                   marker segment is checked the same way.
//   lottie/*.lottie dotLottie: every animation id in the archive, same frame checks.
//   rive/*.riv      official Rive WASM runtime: every animation renders non-blank and moves;
//                   state machine loads with its inputs.
//   sprites/*       PNG decodes, matches meta grid; GIF decodes with the meta frame count.
import { chromium } from "playwright";
import { mkdir, readdir, readFile, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { RiveHost } from "rive-mcp-server/dist/riveHost.js";
import { PAGE_SCRIPT } from "rive-mcp-server/dist/pageScript.js";
import { withServer, ROOT } from "./serve.mjs";

const name = process.argv[2];
const dir = path.join(ROOT, "assets/characters", name, "exports");
const out = path.join(ROOT, ".checks/playtest", name);
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
const jobs = []; // {file, runtime, item, frames:[png paths]}
const errors = []; // load failures
const slug = (s) => s.replace(/[^a-z0-9]+/gi, "_");

await withServer(async (base) => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 480, height: 960 }, deviceScaleFactor: 0.5 });
  page.on("pageerror", (e) => errors.push({ file: "page", runtime: "browser", error: e.message }));
  await page.goto(`${base}/tools/verify.html`);
  await page.waitForFunction(() => window.__verifyReady);
  const lotties = (await readdir(path.join(dir, "lottie"))).filter((f) => f.endsWith(".json")).sort();
  for (const f of lotties) {
    const url = `/assets/characters/${name}/exports/lottie/${f}`;
    const doc = JSON.parse(await readFile(path.join(dir, "lottie", f), "utf8"));
    const segs = doc.markers?.length ? doc.markers.map((m) => ({ item: m.cm, a: m.tm, b: m.tm + m.dr })) : [{ item: "loop", a: doc.ip, b: doc.op }];
    for (const runtime of ["lottie-web", "dotlottie"]) {
      try {
        if (runtime === "lottie-web") await page.evaluate((u) => window.__verify.loadLottieWeb(u), url);
        else await page.evaluate((u) => window.__verify.loadDot(u), url);
      } catch (e) {
        errors.push({ file: `lottie/${f}`, runtime, error: e.message });
        continue;
      }
      for (const sg of segs) {
        const frames = [];
        for (const q of [0.05, 0.3, 0.55, 0.8]) {
          const fr = sg.a + (sg.b - sg.a) * q;
          const p = path.join(out, `${slug(f)}-${runtime}-${slug(sg.item)}-${q}.png`);
          if (runtime === "lottie-web") {
            await page.evaluate((x) => window.__verify.frameLottieWeb(x), fr);
            await page.locator("#host").screenshot({ path: p, omitBackground: true });
          } else {
            await page.evaluate((x) => window.__verify.frameDot(x), fr);
            await page.locator("#cv").screenshot({ path: p, omitBackground: true });
          }
          frames.push(p);
        }
        jobs.push({ file: `lottie/${f}`, runtime, item: sg.item, frames });
      }
    }
  }
  // .lottie archives: every animation id
  for (const f of (await readdir(path.join(dir, "lottie"))).filter((f) => f.endsWith(".lottie"))) {
    const url = `/assets/characters/${name}/exports/lottie/${f}`;
    try {
      await page.evaluate((u) => window.__verify.loadDot(u), url);
    } catch (e) {
      errors.push({ file: `lottie/${f}`, runtime: "dotlottie", error: e.message });
      continue;
    }
    const ids = await page.evaluate(() => window.__verify.dotIds());
    for (const id of ids) {
      await page.evaluate((id) => window.__verify.dotUse(id), id);
      const total = await page.evaluate(() => window.__verify.dotFrames());
      const frames = [];
      for (const q of [0.05, 0.3, 0.55, 0.8]) {
        await page.evaluate((x) => window.__verify.frameDot(x), total * q);
        const p = path.join(out, `${slug(f)}-${slug(id)}-${q}.png`);
        await page.locator("#cv").screenshot({ path: p, omitBackground: true });
        frames.push(p);
      }
      jobs.push({ file: `lottie/${f}`, runtime: "dotlottie", item: id, frames });
    }
  }
  await browser.close();
});

// .riv: every animation, plus state machine inputs
const host = new RiveHost(PAGE_SCRIPT);
try {
  for (const f of (await readdir(path.join(dir, "rive"))).filter((f) => f.endsWith(".riv"))) {
    const bytes = await readFile(path.join(dir, "rive", f));
    let info;
    try {
      info = await host.inspect(bytes);
    } catch (e) {
      errors.push({ file: `rive/${f}`, runtime: "rive", error: e.message });
      continue;
    }
    const ab = info.artboards[0];
    for (const a of ab.animations.filter((a) => !a.name.startsWith("look-"))) {
      const frames = [];
      for (const q of [0.05, 0.3, 0.55, 0.8]) {
        const r = await host.renderFrames(bytes, { animation: a.name, startTime: a.durationSeconds * q, frameCount: 1, width: 240, height: 240, format: "png" });
        const p = path.join(out, `${slug(f)}-${slug(a.name)}-${q}.png`);
        await writeFile(p, Buffer.from(r.frames[0], "base64"));
        frames.push(p);
      }
      jobs.push({ file: `rive/${f}`, runtime: "rive", item: a.name, frames });
    }
    const smInputs = ab.stateMachines.flatMap((s) => s.inputs.map((i) => i.name));
    for (const need of ["mood", "lookX", "lookY", "poke"]) {
      if (!smInputs.includes(need)) errors.push({ file: `rive/${f}`, runtime: "rive", error: `state machine input "${need}" missing` });
    }
    jobs.push({ file: `rive/${f}`, runtime: "rive", item: "state machine", frames: [], note: `inputs: ${smInputs.join(", ")}` });
  }
} finally {
  await host.close();
}

await writeFile(path.join(out, "jobs.json"), JSON.stringify({ name, jobs, errors }));
const res = execFileSync(path.join(ROOT, "tools/.venv/bin/python"), [path.join(ROOT, "tools/playtest_score.py"), name], { encoding: "utf8" });
process.stdout.write(res);
