// Browser check for the gallery page: every card live, search, categories, state buttons,
// copy-code, hover tracking, 60 fps with all cards animating, mobile 390px. Saves screenshots.
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { withServer } from "./serve.mjs";

const OUT = ".checks/e2e/gallery";
await mkdir(OUT, { recursive: true });
const results = [];
const check = (name, ok, detail = "") => {
  results.push(ok);
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
};
await withServer(async (base) => {
  const browser = await chromium.launch();
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 1000 }, permissions: ["clipboard-read", "clipboard-write"] });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(`${base}/index.html`);
  await page.waitForFunction(() => window.__gallery);
  await page.waitForTimeout(1500);
  const info = await page.evaluate(() => ({ n: window.__gallery.cards.length, names: window.__gallery.assets.map((a) => a.name) }));
  check("gallery lists every asset", info.n >= 12, `${info.n}: ${info.names.join(", ")}`);
  // scroll through so every card mounts
  const pageH = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < pageH + 600; y += 600) { await page.mouse.wheel(0, 600); await page.waitForTimeout(150); }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  const mounted = await page.evaluate(() => window.__gallery.cards.filter((c) => c.api && c.el.querySelector("svg, canvas")).length);
  check("every card mounts a live rig", mounted === info.n, `${mounted}/${info.n}`);

  // state tester buttons on every card
  const stateResults = await page.evaluate(async () => {
    const out = [];
    for (const c of window.__gallery.cards) {
      for (const s of c.a.states) {
        c.el.querySelector(`.gl-states button[data-state="${s}"]`).click();
        await new Promise((r) => setTimeout(r, 30));
        out.push(c.api.state === s);
      }
      c.el.querySelector(`.gl-states button[data-state="idle"]`).click();
    }
    return { ok: out.filter(Boolean).length, total: out.length };
  });
  check("state buttons drive each card", stateResults.ok === stateResults.total, `${stateResults.ok}/${stateResults.total} clicks`);

  // hover tracking on the first card
  const first = page.locator(".gl-card").first();
  const box = await first.locator(".gl-stage").boundingBox();
  await page.mouse.move(box.x + box.width + 300, box.y + box.height / 2, { steps: 5 });
  await page.waitForTimeout(500);
  const px = await page.evaluate(() => parseFloat(window.__gallery.cards[0].api.parts["left-pupil"]._gsap.x));
  check("hover: pupils track the cursor in the gallery", px > 3, `pupil x=${px.toFixed(2)}`);

  // fps with every card animating in celebrate.
  // This sandbox has no GPU: WebGL runs on SwiftShader (CPU emulation), so 3D draw time
  // measures the emulator. When SwiftShader is detected the 3D cards keep animating but
  // skip their draw, and their rig update cost is measured separately (same as check-character).
  const renderer = await page.evaluate(() => {
    const gl = document.createElement("canvas").getContext("webgl");
    const ext = gl && gl.getExtension("WEBGL_debug_renderer_info");
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown";
  });
  const cpuGL = /SwiftShader/i.test(renderer);
  await page.evaluate(() => window.__gallery.cards.forEach((c) => c.api.setState("celebrate")));
  const n3d = await page.evaluate(() => window.__gallery.cards.filter((c) => c.api?.is3d).length);
  if (cpuGL) await page.evaluate(() => window.__gallery.cards.forEach((c) => c.api?.is3d && c.api._internal.setRender(false)));
  const perf = await page.evaluate(async () => {
    const t = []; let last = performance.now();
    await new Promise((res) => { const end = last + 3000; const tick = (now) => { t.push(now - last); last = now; now < end ? requestAnimationFrame(tick) : res(); }; requestAnimationFrame(tick); });
    t.sort((a, b) => a - b);
    return { fps: Math.round(1000 / (t.reduce((a, b) => a + b, 0) / t.length)), p95: t[Math.floor(t.length * 0.95)].toFixed(1) };
  });
  check("60fps with every visible card in celebrate", perf.fps >= 57, `${perf.fps} fps, p95 ${perf.p95} ms${cpuGL ? `; ${n3d} 3D cards animating with draw skipped (SwiftShader: CPU-emulated WebGL)` : ""}`);
  if (n3d) {
    const cost = await page.evaluate(() => {
      const list = window.__gallery.cards.filter((c) => c.api?.is3d).map((c) => c.api._internal);
      const t0 = performance.now();
      for (let i = 0; i < 120; i++) for (const I of list) { const m = I.master; if (m) m.time(m.time() + 1 / 60); I.apply(); }
      return (performance.now() - t0) / 120;
    });
    // Off-screen cards pause, so what matters is the cost of one rig times the cards that fit on screen (about 12).
    const per = cost / n3d;
    check("3D cards: rig update per card per frame < 0.5 ms", per < 0.5, `${per.toFixed(3)} ms per 3D rig per frame (${cost.toFixed(2)} ms for all ${n3d} animating at once)`);
  }
  if (cpuGL) await page.evaluate(() => window.__gallery.cards.forEach((c) => c.api?.is3d && c.api._internal.setRender(true)));
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/gallery-desktop.png` });
  await page.evaluate(() => window.__gallery.cards.forEach((c) => c.api.setState("idle")));

  // search
  await page.fill("#search", "wizard");
  await page.waitForTimeout(200);
  const vis1 = await page.locator(".gl-card:not([hidden])").count();
  await page.fill("#search", "spooked");
  await page.waitForTimeout(200);
  const vis2 = await page.evaluate(() => [...document.querySelectorAll(".gl-card:not([hidden])")].map((e) => e.dataset.name));
  await page.fill("#search", "zzqq");
  await page.waitForTimeout(200);
  const empty = await page.locator("#empty").isVisible();
  await page.fill("#search", "");
  check("search by name", vis1 === 1, `"wizard" → ${vis1} card`);
  check("search by personality text", vis2.length === 1 && vis2[0] === "ghost", `"spooked" → ${vis2.join(",")}`);
  check("search with no match shows empty message", empty);

  // categories
  const cats = await page.evaluate(() => window.__gallery.assets.reduce((m, a) => ({ ...m, [a.category]: (m[a.category] || 0) + 1 }), {}));
  const tabCounts = {};
  for (const c of Object.keys(cats)) {
    await page.click(`#tabs button[data-cat="${c}"]`);
    tabCounts[c] = await page.locator(".gl-card:not([hidden])").count();
  }
  const tabs = await page.locator("#tabs button").allTextContents();
  await page.click('#tabs button[data-cat="all"]');
  check("category tabs: 2D / 3D characters, each filters exactly", Object.keys(cats).every((c) => tabCounts[c] === cats[c]), `tabs: ${tabs.join(" | ")}`);
  const subjects = await page.evaluate(() => window.__gallery.assets.map((a) => a.title));
  check("every character is a different subject", new Set(subjects).size === subjects.length, subjects.join(", "));

  // copy code
  await first.locator(".copy").click();
  await page.waitForTimeout(200);
  const clip = await page.evaluate(() => navigator.clipboard.readText().catch(() => window.__lastCopied));
  check("copy-code button copies a working snippet", /import slime from .*slime\.js/.test(clip) && clip.includes("<Slime"), clip.split("\n")[1]);

  // click poke from the gallery
  const sb = await first.locator(".gl-stage").boundingBox();
  await page.mouse.click(sb.x + sb.width / 2, sb.y + sb.height * 0.6);
  await page.waitForTimeout(250);
  check("click plays a gallery card's signature move", (await page.evaluate(() => window.__gallery.cards[0].api.state)) === "signature");
  await page.close();

  // mobile
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  m.on("pageerror", (e) => errors.push("mobile: " + e.message));
  await m.goto(`${base}/index.html`);
  await m.waitForFunction(() => window.__gallery);
  await m.waitForTimeout(1200);
  const sw = await m.evaluate(() => document.documentElement.scrollWidth);
  const cols = await m.evaluate(() => getComputedStyle(document.getElementById("grid")).gridTemplateColumns.split(" ").length);
  await m.screenshot({ path: `${OUT}/gallery-mobile-390.png` });
  check("mobile 390px: single column, no overflow", sw <= 390 && cols === 1, `scrollWidth=${sw}, columns=${cols}`);
  const fb = await m.locator(".gl-card .gl-stage").first().boundingBox();
  await m.touchscreen.tap(fb.x + fb.width / 2, fb.y + fb.height * 0.6);
  await m.waitForTimeout(250);
  check("mobile: tap plays the signature move", (await m.evaluate(() => window.__gallery.cards[0].api.state)) === "signature");
  // every card at 390px: scroll each into view, check it mounted and fits the column
  const fit = await m.evaluate(async () => {
    const res = [];
    for (const c of window.__gallery.cards) {
      c.el.scrollIntoView({ block: "center" });
      await new Promise((r) => setTimeout(r, 250));
      const r = c.el.getBoundingClientRect();
      const svg = c.el.querySelector("svg, canvas");
      res.push({ name: c.a.name, mounted: !!svg, fits: r.left >= 0 && r.right <= 390, w: Math.round(r.width) });
    }
    return res;
  });
  check("mobile: every card mounts and fits 390px", fit.every((f) => f.mounted && f.fits), fit.map((f) => `${f.name}:${f.w}px`).join(" "));
  for (const [i, c] of [[0, "a"], [11, "b"], [22, "c"], [31, "d"], [42, "e"]]) {
    await m.evaluate((i) => window.__gallery.cards[i].el.scrollIntoView({ block: "start" }), i);
    await m.waitForTimeout(500);
    await m.screenshot({ path: `${OUT}/gallery-mobile-390-${c}.png` });
  }
  check("no console errors", errors.length === 0, errors.slice(0, 3).join(" | "));
  await browser.close();
});
const failed = results.filter((r) => !r).length;
console.log(`\n${results.length - failed}/${results.length} gallery checks passed`);
process.exitCode = failed ? 1 : 0;
