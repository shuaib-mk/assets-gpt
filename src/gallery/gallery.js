/**
 * Gallery: every asset live on one page. Cards mount their rig when scrolled near
 * the viewport and pause when off-screen, so the page stays at 60 fps as the
 * library grows.
 */
// Display order follows the build batches; anything unlisted sorts by title at the end.
const ORDER = [
  // batch 1
  "slime", "knight", "robot", "cat", "wizard", "ghost", "dragon", "frog", "mushroom", "penguin", "cupcake",
  // batch 2 (3D and 2D, interleaved in build order)
  "bear", "duck", "snail", "sushi", "pig", "octopus", "rocket", "bee", "whale", "crab",
  "owl", "snowman", "hedgehog", "cactus", "taco", "cloud", "tree", "vampire", "astronaut", "alien",
  // batch 3
  "fox", "pizza", "turtle", "donut", "lion", "moon", "sheep", "sun", "koala", "pirate",
  "flamingo", "ninja", "toaster", "mermaid", "teapot", "unicorn", "lighthouse", "book", "dinosaur", "lightbulb",
];
const rank = (n) => (ORDER.includes(n) ? ORDER.indexOf(n) : ORDER.length);
const modules = import.meta.glob("../../assets/*/*/*.js", { eager: true });
const assets = Object.entries(modules)
  .filter(([path, m]) => m.default?.create && path.endsWith(`/${m.default.name}/${m.default.name}.js`))
  .map(([path, m]) => ({ ...m.default, dir: path.replace("../../", "").replace(/\/[^/]+\.js$/, "") }))
  .sort((a, b) => rank(a.name) - rank(b.name) || a.title.localeCompare(b.title));

// Characters only. Tabs appear for any category that has assets.
const LABELS = { characters: "2D characters", "3d": "3D characters" };
const CATEGORIES = [["all", "All"], ...[...new Set(assets.map((a) => a.category))].map((c) => [c, LABELS[c] || c[0].toUpperCase() + c.slice(1)])];

const grid = document.getElementById("grid");
const search = document.getElementById("search");
const tabsEl = document.getElementById("tabs");
const countEl = document.getElementById("count");
const emptyEl = document.getElementById("empty");
const toast = document.getElementById("toast");
let category = new URLSearchParams(location.search).get("cat") || "all";

// ---------- tabs ----------
CATEGORIES.forEach(([id, label]) => {
  const n = id === "all" ? assets.length : assets.filter((a) => a.category === id).length;
  const b = document.createElement("button");
  b.type = "button";
  b.role = "tab";
  b.dataset.cat = id;
  b.innerHTML = `${label}<span class="n">${n}</span>`;
  b.addEventListener("click", () => {
    category = id;
    render();
  });
  tabsEl.appendChild(b);
});

// ---------- cards ----------
const snippet = (a) => {
  const Comp = a.title.replace(/\s+/g, "");
  return `// vanilla JS
import ${a.name} from "./${a.dir}/${a.name}.js";
const ch = ${a.name}.create(document.querySelector("#host"));
ch.setState("happy");

// React
import { ${Comp} } from "./${a.dir}/${Comp}.jsx";
<${Comp} state="happy" size={200} />`;
};

const cards = assets.map((a) => {
  const el = document.createElement("article");
  el.className = "gl-card";
  el.dataset.name = a.name;
  el.innerHTML = `
    <header><h2>${a.title}${a.nickname ? `<small>“${a.nickname}”</small>` : ""}</h2><span class="cat">${a.category === "3d" ? "3D" : "2D"}</span></header>
    <p class="tag">${a.tagline || ""}</p>
    <div class="gl-stage"><div class="host" aria-label="${a.title}, interactive"></div></div>
    <div class="gl-states" role="group" aria-label="${a.title} states">
      ${a.states.map((s) => `<button type="button" data-state="${s}" aria-pressed="${s === "idle"}">${s}</button>`).join("")}
    </div>
    <div class="gl-actions">
      <button type="button" class="copy">Copy code</button>
      <a href="./${a.dir}/preview.html">Preview</a>
      <a href="./${a.dir}/exports.html">Exports</a>
      <a href="./${a.dir}/EVIDENCE.md">Evidence</a>
    </div>`;
  const card = { a, el, api: null, visible: false, text: [a.name, a.title, a.nickname, a.tagline, a.category, ...a.states].join(" ").toLowerCase() };
  el.querySelectorAll(".gl-states button").forEach((b) =>
    b.addEventListener("click", () => {
      mount(card);
      b.dataset.state === "signature" ? card.api.poke() : card.api.setState(b.dataset.state);
    }),
  );
  el.querySelector(".copy").addEventListener("click", async () => {
    const code = snippet(a);
    try {
      await navigator.clipboard.writeText(code);
      flash(`Copied ${a.title} code`);
    } catch {
      // clipboard blocked (insecure context): show the code so it can be selected
      let pre = el.querySelector(".gl-code");
      if (!pre) {
        pre = document.createElement("pre");
        pre.className = "gl-code";
        el.appendChild(pre);
      }
      pre.textContent = code;
      flash("Clipboard blocked; code shown below");
    }
    window.__lastCopied = code;
  });
  return card;
});

function mount(card) {
  if (card.api) return;
  card.api = card.a.create(card.el.querySelector(".host"));
  card.api.on("statechange", ({ state }) =>
    card.el.querySelectorAll(".gl-states button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.state === state))),
  );
}

// mount near the viewport, pause when off-screen
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      const card = cards.find((c) => c.el === e.target);
      card.visible = e.isIntersecting;
      if (e.isIntersecting) {
        mount(card);
        card.api.play();
      } else card.api?.pause();
    });
  },
  { rootMargin: "200px" },
);

let toastTimer = 0;
function flash(msg) {
  toast.textContent = msg;
  toast.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("on"), 1600);
}

function render() {
  const q = search.value.trim().toLowerCase();
  const terms = q.split(/\s+/).filter(Boolean);
  let shown = 0;
  cards.forEach((c) => {
    const ok = (category === "all" || c.a.category === category) && terms.every((t) => c.text.includes(t));
    c.el.hidden = !ok;
    if (ok) shown++;
    if (!ok) c.api?.pause();
  });
  tabsEl.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.cat === category)));
  countEl.textContent = `${shown} of ${assets.length} assets`;
  emptyEl.hidden = shown > 0;
  if (!shown) {
    emptyEl.textContent =
      category !== "all" && !assets.some((a) => a.category === category)
        ? `No ${category} yet. They come in a later batch.`
        : `Nothing matches “${search.value}”.`;
  }
  const url = new URL(location.href);
  url.searchParams.set("cat", category);
  if (q) url.searchParams.set("q", q);
  else url.searchParams.delete("q");
  history.replaceState(null, "", url);
}

cards.forEach((c) => {
  grid.appendChild(c.el);
  io.observe(c.el);
});
search.value = new URLSearchParams(location.search).get("q") || "";
search.addEventListener("input", render);
render();
window.__gallery = { cards, assets };
