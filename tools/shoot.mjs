// Design check: screenshot a character in each state (mid-loop) into one contact sheet.
//   node tools/shoot.mjs <name> [waitMs]   -> .checks/shots/<name>.png
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { withServer } from "./serve.mjs";

const [name, wait = "1300"] = process.argv.slice(2);
const dir = `.checks/shots/${name}`;
await mkdir(dir, { recursive: true });
await withServer(async (base) => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errors.push(m.text()));
  await page.goto(`${base}/assets/characters/${name}/preview.html`);
  await page.waitForFunction(() => window.character);
  const states = await page.evaluate(() => window.character.states);
  await page.mouse.move(0, 0);
  for (const s of [...states, "scared"]) {
    await page.evaluate((s) => window.character.setState(s), s);
    await page.waitForTimeout(Number(wait));
    await page.locator("#char").screenshot({ path: `${dir}/${s}.png` });
  }
  await browser.close();
  console.log(errors.length ? "console:\n" + errors.join("\n") : "no console errors/warnings");
  execFileSync("tools/.venv/bin/python", ["-c", `
from PIL import Image, ImageDraw
import glob, os
names = ${JSON.stringify([...(await Promise.resolve([]))])} or None
fs = [f"${dir}/{s}.png" for s in ${JSON.stringify(["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep", "scared"])}]
tiles = []
for f in fs:
    im = Image.open(f).convert("RGB").resize((240, 240))
    ImageDraw.Draw(im).text((8, 6), os.path.basename(f)[:-4], fill=(35, 48, 59))
    tiles.append(im)
sheet = Image.new("RGB", (240 * 5, 240 * 2), "white")
for i, t in enumerate(tiles): sheet.paste(t, ((i % 5) * 240, (i // 5) * 240))
sheet.save(".checks/shots/${name}.png")
`]);
});
