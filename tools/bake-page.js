// In-browser half of the exporter. Mounts a character in bake mode (no random
// timers, blinks baked into loops) and samples every SVG node per frame by
// seeking the state's GSAP timeline. tools/bake.mjs drives this page.
import { gsap } from "gsap";

// Every asset module exports a default descriptor { name, create, states }.
const MODULES = import.meta.glob("../assets/*/*/*.js");
const asset = new URLSearchParams(location.search).get("asset");
const key = Object.keys(MODULES).find((k) => k.endsWith(`/${asset}/${asset}.js`));
if (!key) throw new Error(`no asset module for "${asset}"`);
const { create, states } = (await MODULES[key]()).default;
const host = document.getElementById("host");
const api = create(host, { bake: true, autoplay: false, trackPointer: false, interactive: false, draggable: false, seed: 7 });
const svg = api.el;
const round = (v, n = 3) => Math.round(v * 10 ** n) / 10 ** n;

// ---------- static description of the render tree ----------
const nodes = [];
function paintOf(el) {
  const attr = (k) => el.getAttribute(k);
  return {
    fill: attr("fill") ?? "#000000",
    fillOpacity: Number(attr("fill-opacity") ?? 1),
    stroke: attr("stroke"),
    strokeWidth: Number(attr("stroke-width") ?? 1),
    linecap: attr("stroke-linecap") || "butt",
    linejoin: attr("stroke-linejoin") || "miter",
  };
}
function geomOf(el) {
  const tag = el.tagName.toLowerCase();
  const n = (k) => Number(el.getAttribute(k) ?? 0);
  if (tag === "path") return { type: "path", d: el.getAttribute("d"), morph: el.dataset.morph || null };
  if (tag === "ellipse") return { type: "ellipse", cx: n("cx"), cy: n("cy"), rx: n("rx"), ry: n("ry") };
  if (tag === "circle") return { type: "ellipse", cx: n("cx"), cy: n("cy"), rx: n("r"), ry: n("r") };
  if (tag === "rect") return { type: "rect", x: n("x"), y: n("y"), w: n("width"), h: n("height"), rx: n("rx") };
  throw new Error(`unsupported element <${tag}>`);
}
function walk(el, parent) {
  const tag = el.tagName.toLowerCase();
  if (tag === "defs") return;
  const node = { id: nodes.length, tag, parent, part: el.dataset.part || null, shape: el.dataset.shape || null };
  node.el = el;
  nodes.push(node);
  if (tag !== "g" && el._gsap) throw new Error(`<${tag} data-part="${node.part}"> is animated directly; wrap it in a <g data-part> so its transform is exported`);
  if (tag === "g") {
    const clip = el.getAttribute("clip-path");
    if (clip) {
      const cp = svg.querySelector(clip.match(/#([^)]+)/)[0]);
      node.clip = [...cp.children].map((c) => ({ geom: geomOf(c), el: c }));
    }
    [...el.children].forEach((c) => walk(c, node.id));
  } else {
    node.geom = geomOf(el);
    node.paint = paintOf(el);
  }
}
[...svg.children].forEach((c) => walk(c, null));

const gradients = {};
svg.querySelectorAll("radialGradient, linearGradient").forEach((g) => {
  const n = (k) => Number(g.getAttribute(k));
  gradients[g.id] = {
    type: g.tagName === "radialGradient" ? "radial" : "linear",
    ...(g.tagName === "radialGradient" ? { cx: n("cx"), cy: n("cy"), r: n("r") } : { x1: n("x1"), y1: n("y1"), x2: n("x2"), y2: n("y2") }),
    stops: [...g.querySelectorAll("stop")].map((s) => [Number(s.getAttribute("offset")), s.getAttribute("stop-color"), Number(s.getAttribute("stop-opacity") ?? 1)]),
  };
});

// ---------- per-frame sampling ----------
function sampleNode(n) {
  const el = n.el;
  const op = Number(getComputedStyle(el).opacity);
  if (n.tag === "g") {
    const c = el._gsap;
    if (!c) return { o: op };
    return {
      o: op,
      ax: round(c.xOrigin), ay: round(c.yOrigin),
      x: round(gsap.getProperty(el, "x")), y: round(gsap.getProperty(el, "y")),
      r: round(gsap.getProperty(el, "rotation")),
      sx: round(gsap.getProperty(el, "scaleX"), 4), sy: round(gsap.getProperty(el, "scaleY"), 4),
      k: round(gsap.getProperty(el, "skewX")),
    };
  }
  const s = { o: op };
  if (n.geom.morph) s.d = el.getAttribute("d");
  return s;
}

window.__bake = {
  states,
  describe() {
    return {
      viewBox: svg.getAttribute("viewBox").split(/\s+/).map(Number),
      lookTargets: api._internal.def.lookTargets,
      gradients,
      nodes: nodes.map(({ el, clip, ...rest }) => ({ ...rest, clip: clip?.map((c) => c.geom) })),
    };
  },
  setState(name, direction) {
    api.setState(name, { immediate: true, direction });
    api._internal.master.pause();
    return api._internal.loopDuration(name);
  },
  seek(t) {
    api._internal.master.time(t);
    api._internal.render();
  },
  sample(t) {
    this.seek(t);
    return {
      nodes: nodes.map(sampleNode),
      clips: nodes.filter((n) => n.clip).map((n) => ({ id: n.id, d: n.clip.map((c) => (c.geom.morph ? c.el.getAttribute("d") : null)) })),
    };
  },
};
window.__bakeReady = true;
