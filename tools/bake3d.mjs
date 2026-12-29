// Bake a 3D character: .glb with one animation clip per state, plus transparent
// 480px frames per state (for sprite sheets, GIFs and glb-vs-rig verification).
//   node tools/bake3d.mjs bear
import { chromium } from "playwright";
import { mkdir, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { withServer, ROOT } from "./serve.mjs";

const asset = process.argv[2];
const SPRITE_FPS = 20;
const out = path.join(ROOT, ".checks/bake", asset);
const exp = path.join(ROOT, "assets/characters3d", asset, "exports");
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await mkdir(path.join(exp, "glb"), { recursive: true });

await withServer(async (base) => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 480, height: 480 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "warning" && /longer than/.test(m.text()) && errors.push(m.text()));
  await page.goto(`${base}/tools/bake3d.html?asset=${asset}`);
  await page.waitForFunction(() => window.__bake3dReady, null, { timeout: 30000 });
  const segs = await page.evaluate(() => window.__bake3d.segments);
  const rig = { asset, kind: "3d", assetDir: `assets/characters3d/${asset}`, spriteFps: SPRITE_FPS, viewBox: [0, 0, 280, 280], pivot: await page.evaluate(() => window.__bake3d.pivot()), segments: [] };
  for (const name of segs) {
    const dur = await page.evaluate((n) => window.__bake3d.setSeg(n), name);
    const dir = path.join(out, "frames", name);
    await mkdir(dir, { recursive: true });
    const m = Math.round(dur * SPRITE_FPS);
    for (let k0 = 0; k0 < m; k0 += 10) {
      const urls = await page.evaluate(([a, n, f]) => window.__bake3d.frames(a, n, f), [k0, Math.min(10, m - k0), SPRITE_FPS]);
      for (let i = 0; i < urls.length; i++) await writeFile(path.join(dir, `${String(k0 + i).padStart(4, "0")}.png`), Buffer.from(urls[i].split(",")[1], "base64"));
    }
    rig.segments.push({ name, duration: dur });
    console.log(`${name}: ${dur}s, ${m} frames @${SPRITE_FPS}`);
  }
  const g = await page.evaluate(() => window.__bake3d.exportGlb());
  const glbPath = path.join(exp, "glb", `${asset}.glb`);
  await writeFile(glbPath, Buffer.from(g.b64, "base64"));
  rig.glb = { clips: g.clips, keyCount: g.keyCount, joints: g.joints };
  rig.warnings = [...new Set(errors)];
  await writeFile(path.join(out, "rig.json"), JSON.stringify(rig, null, 1));
  console.log(`${path.relative(ROOT, glbPath)}  ${(Buffer.from(g.b64, "base64").length / 1024).toFixed(1)} KB  ${g.clips.length} clips, ${g.joints} joints, ${g.keyCount} keys`);
  if (errors.length) {
    console.error("page errors:\n" + errors.join("\n"));
    process.exitCode = 1;
  }
  await browser.close();
});
