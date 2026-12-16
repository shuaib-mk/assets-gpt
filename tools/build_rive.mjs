// Build a Rive (.riv) file with a real state machine from the baked GSAP rig.
//   node tools/build_rive.mjs slime
// Uses rive-mcp-server's .riv writer (createRiv, unmodified npm package) and checks
// the result in the official Rive WASM runtime (@rive-app/canvas-advanced) via its RiveHost.
//
// Structure written:
//   every SVG <g>    -> joint group (x,y = pivot + translate, rotation, scale, opacity)
//                       + offset group (-pivot) so children keep SVG coordinates
//   shapes           -> rect / ellipse / cubic-vertex polygons, gradients, strokes
//   clip-path        -> invisible clip shape + clipBy on the group
//   morph paths      -> per-vertex tracks (x, y, in/out rotation + distance)
//   one animation per state (looping), every animated property keyed in every
//   animation so state-machine mixes never leave stale values behind
//   state machine "State Machine": number input `mood` (index per state, written to
//   <name>.rive-inputs.json) with 380 ms eased mixes; trigger `poke` plays the
//   signature move once and returns to the current mood; layers driven by `lookX` /
//   `lookY` (-100..100) move pupils + face; a click on the body fires `poke`.
import { createRiv } from "rive-mcp-server/dist/rivWriter.js";
import { RiveHost } from "rive-mcp-server/dist/riveHost.js";
import { PAGE_SCRIPT } from "rive-mcp-server/dist/pageScript.js";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { ROOT } from "./serve.mjs";

const asset = process.argv[2] || "slime";
const rig = JSON.parse(readFileSync(path.join(ROOT, ".checks/bake", asset, "rig.json"), "utf8"));
const outDir = path.join(ROOT, "assets/characters", asset, "exports/rive");
mkdirSync(outDir, { recursive: true });
const TOL = { x: 0.05, y: 0.05, rotation: 0.08, scaleX: 0.0015, scaleY: 0.0015, opacity: 0.005, v: 0.05, vr: 0.3 };
const r3 = (v) => Math.round(v * 1000) / 1000;

// ---------------------------------------------------------------- path parsing
function parsePath(d) {
  const toks = d.match(/[MLHVCZmlhvcz]|-?\d*\.?\d+(?:e-?\d+)?/g);
  let i = 0, cmd = null, cx = 0, cy = 0, sx = 0, sy = 0;
  const subs = [];
  let pts = [];
  const num = () => Number(toks[i++]);
  while (i < toks.length) {
    if (/[A-Za-z]/.test(toks[i])) {
      cmd = toks[i++];
      if (/[Zz]/.test(cmd)) {
        const a = pts[0], b = pts[pts.length - 1];
        if (pts.length > 1 && Math.abs(a.x - b.x) < 1e-6 && Math.abs(a.y - b.y) < 1e-6) {
          a.ix = b.ix; a.iy = b.iy; pts.pop();
        }
        subs.push({ pts, closed: true }); pts = []; cx = sx; cy = sy;
        continue;
      }
    }
    const rel = cmd === cmd.toLowerCase();
    const C = cmd.toUpperCase();
    if (C === "M") {
      let x = num(), y = num();
      if (rel) { x += cx; y += cy; }
      if (pts.length) subs.push({ pts, closed: false });
      pts = [{ x, y, ix: 0, iy: 0, ox: 0, oy: 0 }];
      cx = sx = x; cy = sy = y; cmd = rel ? "l" : "L";
    } else if (C === "L" || C === "H" || C === "V") {
      let x = cx, y = cy;
      if (C === "L") { x = num(); y = num(); if (rel) { x += cx; y += cy; } }
      else if (C === "H") x = num() + (rel ? cx : 0);
      else y = num() + (rel ? cy : 0);
      pts.push({ x, y, ix: 0, iy: 0, ox: 0, oy: 0 }); cx = x; cy = y;
    } else if (C === "C") {
      let v = [num(), num(), num(), num(), num(), num()];
      if (rel) v = v.map((n, k) => n + (k % 2 ? cy : cx));
      const last = pts[pts.length - 1];
      last.ox = v[0] - cx; last.oy = v[1] - cy;
      pts.push({ x: v[4], y: v[5], ix: v[2] - v[4], iy: v[3] - v[5], ox: 0, oy: 0 });
      cx = v[4]; cy = v[5];
    } else throw new Error(`unsupported path command ${cmd}`);
  }
  if (pts.length) subs.push({ pts, closed: false });
  return subs;
}
const deg = (y, x) => (Math.atan2(y, x) * 180) / Math.PI;
function vertexSpec(p) {
  const outD = Math.hypot(p.ox, p.oy), inD = Math.hypot(p.ix, p.iy);
  if (outD < 1e-6 && inD < 1e-6) return { x: r3(p.x), y: r3(p.y) };
  return { x: r3(p.x), y: r3(p.y), cubic: { rotation: r3(deg(p.oy, p.ox)), outDistance: r3(outD), inRotation: r3(deg(p.iy, p.ix)), inDistance: r3(inD) } };
}

// ---------------------------------------------------------------- eased keyframe fitting
// Same method as tools/build_lottie.py: handle x fixed at 1/3, 2/3; solve y1, y2 by least squares.
function fit(series, a, b) {
  const [fa, va] = series[a], [fb, vb] = series[b];
  const span = fb - fa, delta = vb - va;
  if (b - a < 2 || Math.abs(delta) < 1e-9) {
    if (Math.abs(delta) < 1e-9) return { h: [0, 1], err: Math.max(...series.slice(a, b + 1).map(([, v]) => Math.abs(v - va))) };
    const vel = (k) => {
      const lo = Math.max(0, k - 1), hi = Math.min(series.length - 1, k + 1);
      return (series[hi][1] - series[lo][1]) / (series[hi][0] - series[lo][0]);
    };
    return { h: [clampY((vel(a) * span) / (3 * delta)), clampY(1 - (vel(b) * span) / (3 * delta))], err: 0 };
  }
  let s11 = 0, s12 = 0, s22 = 0, r1 = 0, r2 = 0;
  const rows = [];
  for (let m = a + 1; m < b; m++) {
    const u = (series[m][0] - fa) / span;
    const b1 = 3 * (1 - u) ** 2 * u, b2 = 3 * (1 - u) * u * u, b3 = u ** 3;
    const y = series[m][1] - va - delta * b3, p = delta * b1, q = delta * b2;
    s11 += p * p; s12 += p * q; s22 += q * q; r1 += p * y; r2 += q * y;
    rows.push([p, q, y]);
  }
  const det = s11 * s22 - s12 * s12;
  let y1 = 1 / 3, y2 = 2 / 3;
  if (Math.abs(det) > 1e-9) { y1 = (r1 * s22 - r2 * s12) / det; y2 = (s11 * r2 - s12 * r1) / det; }
  y1 = clampY(y1); y2 = clampY(y2);
  let err = 0;
  for (const [p, q, y] of rows) err = Math.max(err, Math.abs(p * y1 + q * y2 - y));
  return { h: [y1, y2], err };
}
function clampY(v) { return Math.max(-3, Math.min(4, v)); }
function easedKeys(series, tol) {
  const keys = [{ frame: series[0][0], value: series[0][1] }];
  let a = 0;
  while (a < series.length - 1) {
    let best = null;
    for (let b = a + 1; b < series.length; b++) {
      const f = fit(series, a, b);
      if (f.err > tol) break;
      best = { b, h: f.h };
    }
    keys.push({ frame: series[best.b][0], value: series[best.b][1], easing: [1 / 3, r3(best.h[0]), 2 / 3, r3(best.h[1])] });
    a = best.b;
  }
  return keys.map((k) => ({ ...k, value: r3(k.value) }));
}
const unwrap = (vals) => {
  const out = [vals[0]];
  for (let i = 1; i < vals.length; i++) {
    let v = vals[i];
    while (v - out[i - 1] > 180) v -= 360;
    while (v - out[i - 1] < -180) v += 360;
    out.push(v);
  }
  return out;
};

// ---------------------------------------------------------------- scene structure
const nodes = rig.nodes;
const parentOf = (n) => (n.parent === null ? "ROOT" : `O${n.parent}`);
// viewBox origin offset: SVG user space -> artboard space
const groups = [{ id: "ROOT", x: -rig.viewBox[0], y: -rig.viewBox[1] }];
const shapes = [];
const s0 = rig.segments[0].frames[0];
let z = 0;
const jointOf = {}; // node id -> { ax, ay } for groups with GSAP transforms
for (const n of nodes) {
  if (n.tag !== "g") continue;
  const s = s0.nodes[n.id];
  const ax = s.ax ?? 0, ay = s.ay ?? 0;
  jointOf[n.id] = { ax, ay, animated: "ax" in s };
  groups.push({
    id: `J${n.id}`, x: r3(ax + (s.x ?? 0)), y: r3(ay + (s.y ?? 0)), parent: parentOf(n),
    ...(s.r ? { rotation: s.r } : {}), ...(s.sx !== undefined && s.sx !== 1 ? { scaleX: s.sx } : {}),
    ...(s.sy !== undefined && s.sy !== 1 ? { scaleY: s.sy } : {}), ...(s.o !== 1 ? { opacity: s.o } : {}),
  });
  groups.push({ id: `O${n.id}`, x: -ax, y: -ay, parent: `J${n.id}` });
  if (n.clip) {
    const clipId = `clip${n.id}`;
    const subs = parsePathOrPrimitive(n.clip[0]);
    shapes.push({ ...subs, id: clipId, parent: `O${n.id}`, z: z++ });
    groups.find((g) => g.id === `O${n.id}`).clipBy = clipId;
  }
}
// pupils + face get extra look wrappers driven by lookX / lookY (not keyed by state animations)
const LOOK = Object.fromEntries((rig.lookTargets || [
  { part: "left-pupil", x: 6, y: 7 }, { part: "right-pupil", x: 6, y: 7 }, { part: "face", x: 4, y: 3 },
]).map((t) => [t.part, t]));

function parsePathOrPrimitive(geom) {
  if (geom.type === "ellipse") return { type: "ellipse", x: geom.cx, y: geom.cy, width: geom.rx * 2, height: geom.ry * 2 };
  if (geom.type === "rect") return { type: "rect", x: geom.x + geom.w / 2, y: geom.y + geom.h / 2, width: geom.w, height: geom.h, ...(geom.rx ? { cornerRadius: geom.rx } : {}) };
  const subs = parsePath(geom.d);
  return { type: "polygon", x: 0, y: 0, subpaths: subs.map((sp) => ({ closed: sp.closed, points: sp.pts.map(vertexSpec) })) };
}
const hexA = (hex, a = 1) => "#" + Math.round(a * 255).toString(16).padStart(2, "0") + hex.replace("#", "");
function paint(n, local) {
  const p = n.paint;
  const out = {};
  if (p.fill && p.fill !== "none") {
    const m = p.fill.match(/url\(#([^)]+)\)/);
    if (m) {
      const g = rig.gradients[m[1]];
      out.fill = {
        gradient: {
          type: g.type,
          stops: g.stops.map(([o, c, a]) => ({ color: hexA(c, a), position: o })),
          start: { x: r3(g.cx - local.x), y: r3(g.cy - local.y) },
          end: { x: r3(g.cx + g.r - local.x), y: r3(g.cy - local.y) },
        },
      };
    } else out.fill = { color: hexA(p.fill, p.fillOpacity) };
  }
  if (p.stroke && p.stroke !== "none") out.stroke = { color: p.stroke, thickness: p.strokeWidth, cap: p.linecap, join: p.linejoin === "miter" ? "miter" : p.linejoin };
  return out;
}
const shapeIdOf = {};
for (const n of nodes) {
  if (n.tag === "g") continue;
  const base = parsePathOrPrimitive(n.geom);
  const op = s0.nodes[n.id].o;
  const id = n.part || `s${n.id}`;
  shapeIdOf[n.id] = id;
  shapes.push({ ...base, id, parent: parentOf(n), z: z++, ...(op < 1 ? { opacity: op } : {}), ...paint(n, base) });
}
// insert look wrappers between joint J and offset O of look targets
for (const n of nodes) {
  if (n.tag !== "g" || !LOOK[n.part]) continue;
  const o = groups.find((g) => g.id === `O${n.id}`);
  groups.splice(groups.indexOf(o), 0, { id: `LX${n.id}`, x: 0, y: 0, parent: `J${n.id}` }, { id: `LY${n.id}`, x: 0, y: 0, parent: `LX${n.id}` });
  o.parent = `LY${n.id}`;
}

// ---------------------------------------------------------------- animations
const fps = rig.fps;
const channels = []; // {target, property, get(frame)->value, tol}
for (const n of nodes) {
  if (n.tag !== "g") continue;
  const j = jointOf[n.id];
  if (j.animated) {
    // state animations keep their own gaze (idle look-around, thinking looks up);
    // lookX / lookY layers add the app-driven gaze on top through the L wrappers
    channels.push({ target: `J${n.id}`, property: "x", get: (fr) => j.ax + fr.nodes[n.id].x, tol: TOL.x });
    channels.push({ target: `J${n.id}`, property: "y", get: (fr) => j.ay + fr.nodes[n.id].y, tol: TOL.y });
    channels.push({ target: `J${n.id}`, property: "rotation", get: (fr) => fr.nodes[n.id].r, tol: TOL.rotation, rot: true });
    channels.push({ target: `J${n.id}`, property: "scaleX", get: (fr) => fr.nodes[n.id].sx, tol: TOL.scaleX });
    channels.push({ target: `J${n.id}`, property: "scaleY", get: (fr) => fr.nodes[n.id].sy, tol: TOL.scaleY });
  }
  channels.push({ target: `J${n.id}`, property: "opacity", get: (fr) => fr.nodes[n.id].o, tol: TOL.opacity });
}
// morph paths (shape vertices + clip vertices)
const morphTargets = [];
for (const n of nodes) {
  if (n.tag !== "g" && n.geom.morph) morphTargets.push({ id: shapeIdOf[n.id], get: (fr) => fr.nodes[n.id].d });
  if (n.tag === "g" && n.clip?.[0]?.morph) {
    morphTargets.push({ id: `clip${n.id}`, get: (fr) => fr.clips.find((c) => c.id === n.id).d[0] });
  }
}
for (const mt of morphTargets) {
  const sp0 = parsePath(mt.get(s0))[0];
  sp0.pts.forEach((_, pi) => {
    const v = (fr) => parsePath(mt.get(fr))[0].pts[pi];
    const t = `${mt.id}#p0_${pi}`;
    channels.push({ target: t, property: "x", get: (fr) => v(fr).x, tol: TOL.v });
    channels.push({ target: t, property: "y", get: (fr) => v(fr).y, tol: TOL.v });
    channels.push({ target: t, property: "outRotation", get: (fr) => deg(v(fr).oy, v(fr).ox), tol: TOL.vr, rot: true });
    channels.push({ target: t, property: "outDistance", get: (fr) => Math.hypot(v(fr).ox, v(fr).oy), tol: TOL.v });
    channels.push({ target: t, property: "inRotation", get: (fr) => deg(v(fr).iy, v(fr).ix), tol: TOL.vr, rot: true });
    channels.push({ target: t, property: "inDistance", get: (fr) => Math.hypot(v(fr).ix, v(fr).iy), tol: TOL.v });
  });
}
// keep only channels that change somewhere; key them in every animation
const allFrames = rig.segments.flatMap((s) => s.frames);
const live = channels.filter((c) => {
  const vals = allFrames.map(c.get);
  return Math.max(...vals) - Math.min(...vals) > c.tol * 0.25;
});
// States containing a full turn (spin, head turn, sword twirl, cherry flip) cannot be
// mixed out mid-loop: Rive blends angles linearly, so the blend jumps when the turn wraps
// 360 -> 0. Those states change mood at the end of their current loop instead.
const FX_PART = /^(confetti|sparkle|spell|spark|smoke|spore|dust|z|dot)-/;
const partOf = (target) => {
  const m = target.match(/^J(\d+)$/);
  return m ? nodes[Number(m[1])].part || "" : "";
};
const wrapStates = new Set();
const animations = rig.segments.map((seg) => {
  const n = seg.frames.length - 1;
  const tracks = live.map((c) => {
    let vals = seg.frames.map(c.get);
    if (c.rot) vals = unwrap(vals);
    const series = vals.map((v, k) => [k, v]);
    const flat = Math.max(...vals) - Math.min(...vals) <= c.tol * 0.25;
    if (c.property === "rotation" && !FX_PART.test(partOf(c.target)) && Math.max(...vals) - Math.min(...vals) >= 300) wrapStates.add(seg.name);
    const keyframes = flat ? [{ frame: 0, value: r3(vals[0]) }] : easedKeys(series, c.tol);
    return { target: c.target, property: c.property, keyframes };
  });
  return { name: seg.name, fps, duration: n, loop: "loop", tracks };
});
// look layers: neutral / extreme poses for the wrappers
const lookTargets = nodes.filter((n) => n.tag === "g" && LOOK[n.part]);
const lookAnim = (name, axis, amount) => ({
  name, fps, duration: 1, loop: "oneShot",
  tracks: lookTargets.map((n) => ({ target: `L${axis.toUpperCase()}${n.id}`, property: axis, keyframes: [{ frame: 0, value: amount * LOOK[n.part][axis] }] })),
});
animations.push(lookAnim("look-x-left", "x", -1), lookAnim("look-x-center", "x", 0), lookAnim("look-x-right", "x", 1));
animations.push(lookAnim("look-y-up", "y", -1), lookAnim("look-y-center", "y", 0), lookAnim("look-y-down", "y", 1));

// ---------------------------------------------------------------- state machine
// mood (number) picks the looping state; poke (trigger) plays the signature move once,
// then the machine returns to whatever mood is set. A click on the body fires poke.
const ALL = rig.segments.map((s) => s.name);
const HAS_SIG = ALL.includes("signature");
const MOODS = ALL.filter((s) => s !== "signature");
const MOOD_INDEX = Object.fromEntries(MOODS.map((s, i) => [s, i]));
const sigSeg = rig.segments.find((s) => s.name === "signature");
const transitions = [{ from: "entry", to: "idle" }];
const segDur = Object.fromEntries(rig.segments.map((s) => [s.name, s.duration]));
for (const from of MOODS) for (const to of MOODS) {
  if (from === to) continue;
  const gate = wrapStates.has(from) ? { exitTimeMs: Math.round(segDur[from] * 1000) } : {};
  transitions.push({ from, to, durationMs: 380, easing: "ease-in-out", ...gate, condition: { input: "mood", op: "==", value: MOOD_INDEX[to] } });
}
if (HAS_SIG) {
  transitions.push({ from: "any", to: "signature", durationMs: 160, easing: "ease-out", condition: { input: "poke" } });
  for (const to of MOODS) {
    transitions.push({ from: "signature", to, durationMs: 300, easing: "ease-in-out", exitTimeMs: Math.round(sigSeg.duration * 1000), condition: { input: "mood", op: "==", value: MOOD_INDEX[to] } });
  }
}
const bodyShape = nodes.find((n) => n.shape === "body");
const spec = {
  artboard: { name: asset[0].toUpperCase() + asset.slice(1), width: rig.viewBox[2], height: rig.viewBox[3] },
  groups,
  shapes,
  animations,
  stateMachine: {
    name: "State Machine",
    inputs: [
      { name: "mood", type: "number", initial: 0 },
      { name: "lookX", type: "number", initial: 0 },
      { name: "lookY", type: "number", initial: 0 },
      ...(HAS_SIG ? [{ name: "poke", type: "trigger" }] : []),
    ],
    layers: [
      { name: "mood", states: ALL.map((s) => ({ name: s, animation: s })), transitions },
      { name: "lookX", states: [{ name: "lookX", blend1d: { input: "lookX", animations: [{ animation: "look-x-left", value: -100 }, { animation: "look-x-center", value: 0 }, { animation: "look-x-right", value: 100 }] } }], transitions: [{ from: "entry", to: "lookX" }] },
      { name: "lookY", states: [{ name: "lookY", blend1d: { input: "lookY", animations: [{ animation: "look-y-up", value: -100 }, { animation: "look-y-center", value: 0 }, { animation: "look-y-down", value: 100 }] } }], transitions: [{ from: "entry", to: "lookY" }] },
    ],
    listeners: bodyShape && HAS_SIG ? [{ target: shapeIdOf[bodyShape.id], type: "click", actions: [{ input: "poke" }] }] : [],
  },
};

const { bytes, warnings } = createRiv(spec);
const rivPath = path.join(outDir, `${asset}.riv`);
writeFileSync(rivPath, bytes);
writeFileSync(path.join(outDir, `${asset}.rive-inputs.json`), JSON.stringify({ artboard: spec.artboard.name, stateMachine: "State Machine", signature: HAS_SIG ? { animation: "signature", durationMs: Math.round(sigSeg.duration * 1000) } : null, exitAtLoopEnd: [...wrapStates].filter((s) => s !== "signature"), inputs: { mood: MOOD_INDEX, lookX: "number -100..100", lookY: "number -100..100", ...(HAS_SIG ? { poke: "trigger" } : {}) } }, null, 2));
console.log(`full-turn states (mood changes wait for loop end): ${[...wrapStates].join(", ") || "none"}`);
console.log(`${path.relative(ROOT, rivPath)}  ${(bytes.length / 1024).toFixed(1)} KB  groups=${groups.length} shapes=${shapes.length} tracks/anim=${live.length}`);
if (warnings.length) console.log("writer warnings:", warnings.slice(0, 10));

// ---------------------------------------------------------------- verify in the official runtime
const host = new RiveHost(PAGE_SCRIPT);
try {
  const info = await host.inspect(Buffer.from(bytes));
  const ab = info.artboards[0];
  console.log(`runtime: artboard ${ab.name} ${ab.width}x${ab.height}, ${ab.animations.length} animations, SM inputs: ${ab.stateMachines[0].inputs.map((i) => i.name).join(", ")}`);
  const checkDir = path.join(ROOT, ".checks/bake", asset, "rive");
  mkdirSync(checkDir, { recursive: true });
  for (const seg of rig.segments) {
    const n = Math.round(seg.duration * rig.spriteFps);
    for (let k = 0; k < n; k++) {
      const res = await host.renderFrames(Buffer.from(bytes), { animation: seg.name, startTime: k / rig.spriteFps, frameCount: 1, width: 480, height: 480, format: "png" });
      mkdirSync(path.join(checkDir, seg.name), { recursive: true });
      writeFileSync(path.join(checkDir, seg.name, `${String(k).padStart(4, "0")}.png`), Buffer.from(res.frames[0], "base64"));
    }
  }
  // drive the state machine through every state via its input, capturing each
  const steps = [{ advance: 0.5, capture: true }];
  for (const s of MOODS) steps.push({ input: "mood", value: MOOD_INDEX[s] }, { advance: 0.19 }, { advance: 0.9, capture: true });
  steps.push({ input: "mood", value: 0 }, { advance: 0.6 });
  if (HAS_SIG) steps.push({ input: "poke" }, { advance: 0.3, capture: true }, { advance: sigSeg.duration + 0.4, capture: true });
  steps.push({ input: "lookX", value: 100 }, { input: "lookY", value: -100 }, { advance: 0.1, capture: true });
  const play = await host.playStateMachine(Buffer.from(bytes), { stateMachine: "State Machine", width: 240, height: 240, steps });
  const changes = play.report.filter((r) => r.statesChanged?.length).map((r) => r.statesChanged.join("/"));
  console.log("state machine transitions observed:", changes.join(" | "));
  play.frames.forEach((f, i) => writeFileSync(path.join(checkDir, `sm-${String(i).padStart(2, "0")}.png`), Buffer.from(f, "base64")));
} finally {
  await host.close();
}
