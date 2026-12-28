// Bake a rigged character's state loops into data for the Lottie + sprite exporters.
//   node tools/bake.mjs slime [--fps 60] [--sprite-fps 20]
// Writes .checks/bake/<asset>/rig.json (per-frame node samples) and
// .checks/bake/<asset>/frames/<state>/NNNN.png (transparent 480px renders).
import { chromium } from "playwright";
import { mkdir, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { withServer, ROOT } from "./serve.mjs";

const args = process.argv.slice(2);
const asset = args[0] || "slime";
const opt = (k, d) => (args.includes(k) ? Number(args[args.indexOf(k) + 1]) : d);
const FPS = opt("--fps", 60);
const SPRITE_FPS = opt("--sprite-fps", 20);
const out = path.join(ROOT, ".checks/bake", asset);

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

await withServer(async (base) => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 480, height: 480 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const warnings = [];
  page.on("console", (m) => /longer than/.test(m.text()) && warnings.push(m.text()));
  await page.goto(`${base}/tools/bake.html?asset=${asset}`);
  await page.waitForFunction(() => window.__bakeReady, null, { timeout: 15000 });
  const states = await page.evaluate(() => window.__bake.states);
  const segments = [...states.map((s) => ({ name: s, state: s })), { name: "walk-left", state: "walk", direction: "left" }];

  const rig = { asset, fps: FPS, spriteFps: SPRITE_FPS, ...(await page.evaluate(() => window.__bake.describe())), segments: [] };
  for (const seg of segments) {
    const duration = await page.evaluate(({ state, direction }) => window.__bake.setState(state, direction), seg);
    const n = Math.round(duration * FPS);
    // n + 1 samples: the last one (t = duration) must equal the first for a seamless loop
    const frames = await page.evaluate(({ n, fps }) => Array.from({ length: n + 1 }, (_, k) => window.__bake.sample(k / fps)), { n, fps: FPS });
    rig.segments.push({ ...seg, duration, frames });

    const dir = path.join(out, "frames", seg.name);
    await mkdir(dir, { recursive: true });
    await page.evaluate(({ state, direction }) => window.__bake.setState(state, direction), seg);
    const m = Math.round(duration * SPRITE_FPS);
    for (let k = 0; k < m; k++) {
      await page.evaluate((t) => window.__bake.seek(t), k / SPRITE_FPS);
      await page.locator("#host").screenshot({ path: path.join(dir, `${String(k).padStart(4, "0")}.png`), omitBackground: true });
    }
    console.log(`${seg.name}: ${duration}s, ${n} lottie frames @${FPS}, ${m} sprite frames @${SPRITE_FPS}`);
  }
  rig.warnings = [...new Set(warnings)];
  if (warnings.length) console.error("loop overruns:\n" + rig.warnings.join("\n"));
  await writeFile(path.join(out, "rig.json"), JSON.stringify(rig));
  if (errors.length) {
    console.error("page errors:\n" + errors.join("\n"));
    process.exitCode = 1;
  }
  await browser.close();
});
