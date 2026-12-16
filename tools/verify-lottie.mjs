// Prove the Lottie exports play: render each state's frames in lottie-web (SVG)
// and dotLottie (ThorVG/WASM canvas), save PNGs next to the GSAP rig renders.
//   node tools/verify-lottie.mjs slime
// Then tools/compare_frames.py scores rig vs players per frame.
import { chromium } from "playwright";
import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import { withServer, ROOT } from "./serve.mjs";

const asset = process.argv[2] || "slime";
const bake = path.join(ROOT, ".checks/bake", asset);
const lottieDir = `/assets/characters/${asset}/exports/lottie`;
const states = (await readdir(path.join(bake, "frames"))).sort();

await withServer(async (base) => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 480, height: 960 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${base}/tools/verify.html`);
  await page.waitForFunction(() => window.__verifyReady, null, { timeout: 20000 });
  for (const st of states) {
    const sprites = (await readdir(path.join(bake, "frames", st))).filter((f) => f.endsWith(".png"));
    const url = `${lottieDir}/${asset}-${st}.json`;
    const lw = await page.evaluate((u) => window.__verify.loadLottieWeb(u), url);
    const dl = await page.evaluate((u) => window.__verify.loadDot(u), url);
    const step = lw.fr / 20; // sprite frames were rendered at 20 fps
    for (const kind of ["lottieweb", "dotlottie"]) await mkdir(path.join(bake, kind, st), { recursive: true });
    for (let k = 0; k < sprites.length; k++) {
      const f = k * step;
      await page.evaluate((f) => window.__verify.frameLottieWeb(f), f);
      await page.locator("#host").screenshot({ path: path.join(bake, "lottieweb", st, sprites[k]), omitBackground: true });
      await page.evaluate((f) => window.__verify.frameDot(f), f);
      await page.locator("#cv").screenshot({ path: path.join(bake, "dotlottie", st, sprites[k]), omitBackground: true });
    }
    console.log(`${st}: lottie-web ${lw.frames}f @${lw.fr}fps, dotLottie ${dl.frames}f, ${sprites.length} frames compared`);
  }
  if (errors.length) {
    console.error("page errors:\n" + errors.join("\n"));
    process.exitCode = 1;
  }
  await browser.close();
});
