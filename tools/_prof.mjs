import { chromium } from "playwright";
import { withServer } from "./serve.mjs";
await withServer(async (base) => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 480, height: 480 } });
  await p.goto(`${base}/tools/bake3d.html?asset=bear`);
  await p.waitForFunction(() => window.__bake3dReady, null, { timeout: 60000 });
  console.log(await p.evaluate(() => {
    window.__bake3d.setSeg("idle");
    const t0 = performance.now();
    for (let i = 0; i < 10; i++) window.__bake3d.seek(i / 20);
    const t1 = performance.now();
    const c = document.querySelector("#host canvas");
    for (let i = 0; i < 5; i++) c.toDataURL("image/png");
    const t2 = performance.now();
    return { renderMs: (t1 - t0) / 10, pngMs: (t2 - t1) / 5, w: c.width };
  }));
  const t = Date.now();
  for (let i = 0; i < 5; i++) await p.locator("#host canvas").screenshot({ omitBackground: true });
  console.log("screenshot ms", (Date.now() - t) / 5);
  await b.close();
});
