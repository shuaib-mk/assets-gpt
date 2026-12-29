// Fast design contact sheet for a 3D character: renders each state once (bake mode,
// no ticker) plus an 8-frame signature filmstrip.
//   node tools/shoot3d.mjs pig   -> .checks/shots/<name>.png, <name>-signature.png
import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { withServer } from "./serve.mjs";

const name = process.argv[2];
const dir = `.checks/shots/${name}`;
await mkdir(dir, { recursive: true });
await withServer(async (base) => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 480, height: 480 } });
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  p.on("console", (m) => /longer than/.test(m.text()) && errs.push(m.text()));
  await p.goto(`${base}/tools/bake3d.html?asset=${name}`);
  await p.waitForFunction(() => window.__bake3dReady, null, { timeout: 60000 });
  const shots = await p.evaluate(() => {
    const B = window.__bake3d, out = {};
    for (const s of ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep", "scared"]) {
      try {
        const d = B.setSeg(s);
        out[s] = B.frames(Math.round(Math.min(d * 0.4, 0.5) * 20), 1, 20)[0];
      } catch {}
    }
    const d = B.setSeg("signature");
    out.sig = Array.from({ length: 8 }, (_, k) => B.frames(Math.round((k / 8) * d * 20), 1, 20)[0]);
    return out;
  });
  for (const [k, v] of Object.entries(shots)) {
    if (k === "sig") for (let i = 0; i < v.length; i++) await writeFile(`${dir}/sig-${i}.png`, Buffer.from(v[i].split(",")[1], "base64"));
    else await writeFile(`${dir}/${k}.png`, Buffer.from(v.split(",")[1], "base64"));
  }
  console.log(errs.length ? errs.join("\n") : "no errors");
  await b.close();
});
execFileSync("tools/.venv/bin/python", ["-c", `
from PIL import Image, ImageDraw
import os
names = [n for n in ["idle","happy","sad","celebrate","thinking","wave","walk","sleep"] if os.path.exists(f"${dir}/{n}.png")]
def flat(p, s):
    im = Image.open(p).convert("RGBA").resize((s, s)); bg = Image.new("RGBA", im.size, (255,255,255,255)); bg.alpha_composite(im); return bg.convert("RGB")
sheet = Image.new("RGB", (1200, 480), "white")
for i, n in enumerate(names):
    t = flat(f"${dir}/{n}.png", 240); ImageDraw.Draw(t).text((8, 6), n, fill=(35, 48, 59)); sheet.paste(t, ((i % 5) * 240, (i // 5) * 240))
sheet.save(".checks/shots/${name}.png")
strip = Image.new("RGB", (1600, 200), "white")
for k in range(8):
    strip.paste(flat(f"${dir}/sig-{k}.png", 200), (k * 200, 0))
strip.save(".checks/shots/${name}-signature.png")
`]);
