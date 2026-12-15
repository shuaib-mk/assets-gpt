// Visual check of the preview page in each state.
// node tools/shoot.mjs <page-path> <outDir> [states,comma,separated] [waitMs] [width]
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { withServer } from "./serve.mjs";

const [pagePath, outDir, states = "idle", wait = "1400", width = "900"] = process.argv.slice(2);
await mkdir(outDir, { recursive: true });
await withServer(async (base) => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: Number(width), height: 900 }, deviceScaleFactor: 2 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(base + pagePath);
  await page.waitForTimeout(600);
  for (const s of states.split(",")) {
    await page.evaluate((s) => window.slime.setState(s), s);
    await page.waitForTimeout(Number(wait));
    await page.locator("#stage").screenshot({ path: `${outDir}/${s}.png` });
  }
  if (errors.length) console.log("ERRORS:\n" + errors.join("\n"));
  else console.log("no console errors");
  await browser.close();
});
