// End-to-end browser check for one character. Prints a PASS/FAIL report and saves screenshots.
//   node tools/check-character.mjs <name>
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { withServer } from "./serve.mjs";

const NAME = process.argv[2] || "slime";
import { existsSync } from "node:fs";
const KIND = existsSync(`assets/characters3d/${NAME}`) ? "characters3d" : "characters";
const IS3D = KIND === "characters3d";
const OUT = `.checks/e2e/${NAME}`;
await mkdir(OUT, { recursive: true });
const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
};
const STATES = ["idle", "happy", "sad", "celebrate", "thinking", "wave", "walk", "sleep"];

await withServer(async (base) => {
  const browser = await chromium.launch({ args: ["--enable-gpu-rasterization", "--ignore-gpu-blocklist"] });
  const errors = [];
  const watch = (page, label) => {
    page.on("pageerror", (e) => errors.push(`${label}: ${e.message}`));
    page.on("console", (m) => m.type() === "error" && errors.push(`${label}: ${m.text()}`));
  };

  // ---------------- desktop preview page ----------------
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
  watch(page, "preview");
  await page.goto(`${base}/assets/${KIND}/${NAME}/preview.html`);
  await page.waitForFunction(() => window.character && window.__fps);
  await page.waitForTimeout(800);

  // 0. structure: every body part is a separate named element with a pivot
  const parts = await page.evaluate(() => Object.keys(window.character.parts));
  const required = ["rig", "spin", "body", "head", "face", "left-eye", "right-eye", "left-pupil", "right-pupil", "left-eyelid", "right-eyelid", "left-blink", "right-blink", "mouth", "left-arm", "right-arm"];
  const missing = required.filter((p) => !parts.includes(p));
  check("rig: required named parts present", missing.length === 0, `${parts.length} named parts${missing.length ? ", missing " + missing.join(",") : ""}`);

  const getProps = () => page.evaluate(() => window.character.probe());
  const parse = (v) => (typeof v === "string" ? parseFloat(v) : v);

  // 1. every state button
  for (const s of STATES) {
    await page.click(`#states button[data-state="${s}"]`);
    await page.waitForTimeout(1300);
    const st = await page.evaluate(() => window.character.state);
    const fps = await page.evaluate(() => ({ ...window.__fps }));
    await page.locator("#stage").screenshot({ path: `${OUT}/state-${s}.png` });
    check(`button "${s}" sets state`, st === s, `state=${st}, ${fps.fps} fps, worst frame ${fps.worstFrameMs} ms`);
  }
  await page.click('#states button[data-state="idle"]');
  await page.waitForTimeout(900);

  // 2. hover: pupils track the cursor
  const box = await page.locator("#char").boundingBox();
  const cx = box.x + box.width / 2, cy = box.y + box.height * 0.45;
  const gaze = {};
  for (const [name, dx, dy] of [["left", -420, 0], ["right", 420, 0], ["up", 0, -380], ["down", 0, 380]]) {
    await page.mouse.move(cx + dx, cy + dy, { steps: 6 });
    await page.waitForTimeout(450);
    const p = await getProps();
    gaze[name] = { x: p.gaze[0], y: p.gaze[1] };
  }
  // gaze is normalized: 1 = the pupil's full travel
  check("hover: pupils look left", gaze.left.x < -0.5, `gaze x=${gaze.left.x.toFixed(2)}`);
  check("hover: pupils look right", gaze.right.x > 0.5, `gaze x=${gaze.right.x.toFixed(2)}`);
  check("hover: pupils look up", gaze.up.y < -0.5, `gaze y=${gaze.up.y.toFixed(2)}`);
  check("hover: pupils look down", gaze.down.y > 0.5, `gaze y=${gaze.down.y.toFixed(2)}`);
  await page.mouse.move(cx + 300, cy - 200);
  await page.waitForTimeout(300);
  await page.locator("#stage").screenshot({ path: `${OUT}/hover-look-up-right.png` });

  // 3. click / tap: plays the signature move (or a squash bounce into happy), then returns
  await page.mouse.move(cx, cy + 40);
  const before = await page.evaluate(() => window.character.state);
  const sig = await page.evaluate(() => window.character.states.includes("signature"));
  const sigDur = await page.evaluate(() => window.character._internal.loopDuration("signature") || 1.8);
  const motion = page.evaluate(() => new Promise((res) => {
    const snap = () => window.character.probe().all;
    const a = snap();
    let maxMove = 0;
    const t0 = performance.now();
    const tick = () => {
      snap().forEach((v, i) => { const d = v.reduce((acc, x, k) => acc + Math.abs(x - a[i][k]), 0); if (d > maxMove) maxMove = d; });
      performance.now() - t0 < 900 ? requestAnimationFrame(tick) : res(maxMove);
    };
    requestAnimationFrame(tick);
  }));
  await page.mouse.click(cx, cy + 40);
  await page.waitForTimeout(80);
  const afterClick = await page.evaluate(() => window.character.state);
  const moved = await motion;
  check(`click: plays ${sig ? "the signature move" : "happy"}`, afterClick === (sig ? "signature" : "happy"), `${before} → ${afterClick}`);
  check("click: the rig visibly reacts", moved > 10, `largest part travel in 0.9s: ${moved.toFixed(1)} units`);
  await page.waitForTimeout((sig ? sigDur + 0.9 : 2.6) * 1000);
  check("click: returns to previous state", (await page.evaluate(() => window.character.state)) === before, `back to ${await page.evaluate(() => window.character.state)}`);

  // 4. drag: lean toward motion; fast = scared; release springs home
  // 3D: drawing is paused during the drag so pointer events arrive at real-input speed on
  // this GPU-less sandbox (the rig, drag physics and states still run every frame)
  if (IS3D) await page.evaluate(() => window.character._internal.setRender(false));
  await page.mouse.move(cx, cy + 40);
  await page.mouse.down();
  for (let i = 1; i <= 20; i++) {
    await page.mouse.move(cx + i * 6, cy + 40, { steps: 1 });
    await page.waitForTimeout(30);
  }
  const slow = await getProps();
  check("drag slow: dragged face", slow.state === "dragged", `state=${slow.state}`);
  check("drag slow: leans toward drag (right)", parse(slow.lean) > 0.5, `lean=${parse(slow.lean).toFixed(2)}°`);
  for (let i = 1; i <= 8; i++) {
    await page.mouse.move(cx + 120 - i * 50, cy + 40, { steps: 1 });
    await page.waitForTimeout(16);
  }
  await page.waitForTimeout(60);
  const fast = await getProps();
  if (IS3D) await page.evaluate(() => window.character._internal.render());
  await page.locator("#stage").screenshot({ path: `${OUT}/drag-fast-scared.png` });
  check("drag fast: scared face", fast.state === "scared", `state=${fast.state}`);
  check("drag fast: leans toward drag (left)", parse(fast.lean) < -0.5, `lean=${parse(fast.lean).toFixed(2)}°`);
  await page.mouse.up();
  await page.waitForTimeout(1500);
  if (IS3D) await page.evaluate(() => window.character._internal.setRender(true));
  const home = await getProps();
  if (IS3D) check("drag: spins the model on its turntable", Math.abs(fast.turn) > 20, `turned ${fast.turn.toFixed(0)}°`);
  check("release: springs home and restores state", Math.abs(home.home) < 1 && home.state === "idle", `${IS3D ? "turn" : "x"}=${home.home.toFixed(2)}, state=${home.state}`);

  // 5. scrub: slider drives loop progress
  await page.click('#states button[data-state="happy"]');
  await page.waitForTimeout(1000);
  const scrubAt = async (v) => {
    await page.locator("#scrub").fill(String(v));
    await page.waitForTimeout(120);
    return page.evaluate(() => ({ y: window.character.probe().rigUp, paused: window.character.paused }));
  };
  const a = await scrubAt(0.05), b = await scrubAt(0.35), c = await scrubAt(0.35);
  check("scrub: slider pauses and drives progress", a.paused && Math.abs(parse(a.y) - parse(b.y)) > 5 && parse(b.y) === parse(c.y), `rig y @0.05=${parse(a.y).toFixed(1)}, @0.35=${parse(b.y).toFixed(1)}`);
  await page.click("#playPause");

  // 6. no popping: per-frame deltas across every state-to-state switch
  const pop = await page.evaluate(async (states) => {
    const s = window.character;
    const read = () => s.probe();
    let worst = { rot: 0, scale: 0, op: 0, where: "" };
    for (const from of states) for (const to of states) {
      if (from === to) continue;
      // step the timelines at exactly 1/60 s per sample, independent of the page's frame rate
      s.setState(from, { immediate: true });
      s.scrub(0.3);
      s.play();
      s.setState(to);
      const M = s._internal.master;
      M.pause();
      let prev = read();
      for (let f = 0; f < 50; f++) {
        M.time(M.time() + 1 / 60);
        s._internal.apply?.();
        const cur = read();
        const rot = Math.max(...cur.rot.map((v, k) => Math.abs(v - prev.rot[k])));
        const sc = Math.max(...cur.sc.map((v, k) => Math.abs(v - prev.sc[k])));
        const op = Math.max(...cur.op.map((v, k) => Math.abs(v - prev.op[k])));
        if (rot > worst.rot) worst = { ...worst, rot, rotWhere: `${from}→${to}` };
        if (sc > worst.scale) worst = { ...worst, scale: sc, scaleWhere: `${from}→${to}` };
        if (op > worst.op) worst = { ...worst, op, opWhere: `${from}→${to}` };
        prev = cur;
      }
    }
    s.play();
    s.setState("idle");
    return worst;
  }, STATES);
  check("transitions: no rotation pops (all 56 state pairs)", pop.rot < 30, `worst ${pop.rot.toFixed(1)}°/frame (${pop.rotWhere})`);
  check("transitions: no scale/eyelid pops", pop.scale < 0.2, `worst ${pop.scale.toFixed(3)}/frame (${pop.scaleWhere})`);
  check(IS3D ? "transitions: no eye-shape pops (scale swap)" : "transitions: no opacity pops", pop.op < 0.5, `worst ${pop.op.toFixed(2)}/frame (${pop.opWhere})`);

  // 7. frame rate under load: 3s of celebrate (most expensive state)
  await page.click('#states button[data-state="celebrate"]');
  const perf = await page.evaluate(async () => {
    const t = [];
    let last = performance.now();
    await new Promise((res) => {
      const end = last + 3000;
      const tick = (now) => { t.push(now - last); last = now; now < end ? requestAnimationFrame(tick) : res(); };
      requestAnimationFrame(tick);
    });
    t.sort((a, b) => a - b);
    return { fps: Math.round(1000 / (t.reduce((a, b) => a + b, 0) / t.length)), p95: t[Math.floor(t.length * 0.95)].toFixed(1), frames: t.length };
  });
  if (IS3D) {
    // This sandbox has no GPU (WebGL runs on SwiftShader, a CPU emulator), so frame rate
    // measures the emulator. Measure what the asset costs: rig update time per frame.
    const cost = await page.evaluate(() => {
      const I = window.character._internal;
      const t0 = performance.now();
      for (let i = 0; i < 600; i++) {
        I.master.time(I.master.time() + 1 / 60);
        I.apply();
      }
      const t1 = performance.now();
      const gl = document.createElement("canvas").getContext("webgl2");
      const ext = gl?.getExtension("WEBGL_debug_renderer_info");
      return { msPerFrame: (t1 - t0) / 600, renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown" };
    });
    check("60fps budget: rig update per frame < 2 ms", cost.msPerFrame < 2, `${cost.msPerFrame.toFixed(3)} ms per frame (animation + pose); render measured ${perf.fps} fps on ${cost.renderer.split("(")[0].trim()} ${/SwiftShader/.test(cost.renderer) ? "(CPU-emulated WebGL, not a GPU)" : ""}`);
  } else check("60fps: celebrate for 3s", perf.fps >= 58, `${perf.fps} fps avg, p95 frame ${perf.p95} ms over ${perf.frames} frames`);
  await page.close();

  // ---------------- mobile 390px ----------------
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
  watch(m, "mobile");
  await m.goto(`${base}/assets/${KIND}/${NAME}/preview.html`);
  await m.waitForFunction(() => window.character);
  await m.waitForTimeout(900);
  const overflow = await m.evaluate(() => document.documentElement.scrollWidth);
  await m.screenshot({ path: `${OUT}/mobile-390.png`, fullPage: true });
  check("mobile 390px: no horizontal overflow", overflow <= 390, `scrollWidth=${overflow}`);
  const sb = await m.locator("#char").boundingBox();
  await m.touchscreen.tap(sb.x + sb.width / 2, sb.y + sb.height * 0.6);
  await m.waitForTimeout(300);
  const mstate = await m.evaluate(() => window.character.state);
  check("mobile: tap pokes", mstate === "happy" || mstate === "signature", `state=${mstate}`);
  const tapTargets = await m.evaluate(() => [...document.querySelectorAll(".pv button")].every((b) => b.getBoundingClientRect().height >= 44));
  check("mobile: buttons are >= 44px tall", tapTargets);
  await m.close();

  // ---------------- React page ----------------
  const r = await browser.newPage({ viewport: { width: 1000, height: 900 } });
  watch(r, "react");
  await r.goto(`${base}/assets/${KIND}/${NAME}/react-preview.html`);
  await r.waitForSelector('[data-testid="react-character"] .kiro-character');
  const count = await r.locator(".kiro-character").count();
  await r.getByRole("button", { name: "celebrate" }).click();
  await r.waitForTimeout(1200);
  const logText = await r.locator(".pv-log").textContent();
  await r.screenshot({ path: `${OUT}/react.png` });
  check("React: 3 independent instances mount (StrictMode)", count === 3, `found ${count} ${IS3D ? "canvases" : "svgs"}`);
  check("React: state prop drives the rig + onStateChange fires", logText.includes("→ celebrate"), logText.split("\n")[0]);
  await r.close();

  // ---------------- exports page ----------------
  const e = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  watch(e, "exports");
  await e.goto(`${base}/assets/${KIND}/${NAME}/exports.html`);
  await e.waitForFunction(() => window.__exports);
  await e.evaluate(() => window.__exports.ready);
  await e.waitForTimeout(1500);
  await e.click('#states button[data-state="wave"]');
  await e.waitForTimeout(1500);
  const rv = await e.evaluate((is3d) => {
    const c = is3d ? document.querySelector("#glb canvas") : document.getElementById("rv");
    const d = document.createElement("canvas");
    d.width = c.width; d.height = c.height;
    const ctx = d.getContext("2d");
    ctx.drawImage(c, 0, 0);
    const px = ctx.getImageData(0, 0, d.width, d.height).data;
    let ink = 0;
    for (let i = 3; i < px.length; i += 4) if (px[i] > 0) ink++;
    return ink / (px.length / 4);
  }, IS3D);
  const logE = await e.locator("#log").textContent();
  await e.screenshot({ path: `${OUT}/exports.png`, fullPage: true });
  if (IS3D) check("exports: .glb plays in three.js with mood clips", rv > 0.05 && logE.includes("glb: mood wave"), `coverage ${(rv * 100).toFixed(1)}%; ${logE.split("\n").find((l) => l.startsWith("glb: loaded")) || ""}`);
  else check("exports: Rive canvas draws via state machine", rv > 0.1, `coverage ${(rv * 100).toFixed(1)}%; ${logE.split("\n").find((l) => l.startsWith("rive:")) || ""}`);
  await e.close();

  check("no console errors on any page", errors.length === 0, errors.slice(0, 5).join(" | "));
  await browser.close();
});

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exitCode = failed.length ? 1 : 0;
