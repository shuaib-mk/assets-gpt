// Generate assets/characters/<name>/README.md from the character module itself:
// design spec (file header), named parts, joint limits, states + loop lengths,
// Rive inputs, export sizes, and the latest verification report.
//   node tools/write-readme.mjs knight robot ...
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { withServer, ROOT } from "./serve.mjs";

const names = process.argv.slice(2);
const STATE_NOTES = {
  idle: "Breathing, sway, look-around, random blinks",
  happy: "Anticipation squash, hop, land squash, elastic settle; arms up, arc eyes, sparkles",
  sad: "Droop, head down, slanted lids, slow blinks, a tear",
  celebrate: "Crouch, big jump, waving arms, confetti burst on ballistic arcs, landing squash",
  thinking: "Head tilt, hand to chin, eyes up, thought bubbles",
  wave: "Arm waves from the shoulder, body tilts into the wave",
  walk: "Side profile cycle, limbs in opposition, bob up on passing frames and down on contact; `direction: \"left\"` mirrors it",
  signature: "Signature move: SIG. Click, tap or `poke()` plays it once, then returns to the previous state",
  sleep: "Closed eyes, slow breathing, mouth breathes, Zzz rise",
};

await withServer(async (base) => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const name of names) {
    const dir = path.join(ROOT, "assets/characters", name);
    const src = readFileSync(path.join(dir, `${name}.js`), "utf8");
    const header = src.match(/\/\*\*([\s\S]*?)\*\//)[1].split("\n").map((l) => l.replace(/^ \* ?/, "")).join("\n").trim();
    await page.goto(`${base}/assets/characters/${name}/preview.html`);
    await page.waitForFunction(() => window.character);
    const info = await page.evaluate(async (name) => {
      const mod = await import(`/assets/characters/${name}/${name}.js`);
      const d = mod.default;
      const def = Object.values(mod).find((v) => v && v.states && v.markup);
      const limits = Object.entries(mod).find(([k]) => k.endsWith("_LIMITS"))?.[1] || {};
      return {
        title: d.title, nickname: d.nickname, tagline: d.tagline,
        parts: Object.keys(window.character.parts),
        states: d.states.map((s) => ({ s, dur: def.states[s].duration })),
        limits,
      };
    }, name);
    const T = info.title, Comp = T.replace(/\s+/g, "");
    const rive = JSON.parse(readFileSync(path.join(dir, "exports/rive", `${name}.rive-inputs.json`), "utf8"));
    const kb = (f) => (existsSync(f) ? `${Math.round(statSync(f).size / 1024)} KB` : "missing");
    const report = existsSync(path.join(ROOT, ".checks", `report-${name}.txt`)) ? readFileSync(path.join(ROOT, ".checks", `report-${name}.txt`), "utf8") : "";
    const worst = report.match(/WORST MEAN MAE (.*?)  /)?.[1] || "not run";
    const checks = report.match(/(\d+\/\d+) checks passed/)?.[1] || "not run";
    const lint = report.match(/lottie lint PASS files: (\S+)/)?.[1] || "not run";
    const fx = ["sparkle-", "tear", "sweat", "dot-", "z-", "confetti-"];
    const bodyParts = info.parts.filter((p) => !fx.some((f) => p.startsWith(f)));
    const md = `# ${T}${info.nickname ? ` ("${info.nickname}")` : ""}

${info.tagline}. A rigged, interactive character: inline SVG with separated named parts, a GSAP state machine, and Lottie, dotLottie, Rive, sprite-sheet and GIF exports baked from the same timelines.

Pages: [preview](./preview.html) (every state, scrub, lookAt) · [exports](./exports.html) (all formats side by side) · [React](./react-preview.html). Run \`npm run dev\` first.

## Design spec

\`\`\`
${header}
\`\`\`

## Rig

${bodyParts.length} named body parts, each a \`<g data-part>\` pivoting at its joint (see \`origins\` in \`${name}.js\`):

${bodyParts.map((p) => `\`${p}\``).join(", ")}

FX parts from the shared kit: \`sparkle-1..2\`, \`tear\`, \`sweat\`, \`dot-1..3\`, \`z-1..3\`, \`confetti-0..13\`.

Joint limits (\`${name.toUpperCase()}_LIMITS\`):

| Part | Limits |
|---|---|
${Object.entries(info.limits).map(([k, v]) => `| \`${k}\` | ${Object.entries(v).map(([a, b]) => (Array.isArray(b) ? `${a} ${b[0]}..${b[1]}` : b)).join(", ")} |`).join("\n")}

## States

| State | Loop | Motion |
|---|---|---|
${info.states.map(({ s, dur }) => `| \`${s}\` | ${dur}s | ${STATE_NOTES[s].replace("SIG", (header.match(/Signature: ([^.]+)\./) || [, "see design spec"])[1].replace(/\s+/g, " "))} |`).join("\n")}

Drag reactions (internal states): \`dragged\` while held, \`scared\` above the fling speed.

## Interaction

- **Hover**: pupils and face follow the cursor anywhere on the page.
- **Click / tap / Enter**: plays the signature move once (${(header.match(/Signature: ([^.]+)\./) || [, "see design spec"])[1].replace(/\s+/g, " ")}), then returns to the previous state.
- **Drag**: leans toward the drag direction, scared face when flung fast, elastic spring home on release.
- **Scrub**: \`scrub(progress)\` drives the current loop from a slider or scroll value.
- \`prefers-reduced-motion\` holds the pose (override with \`reducedMotion: false\`).

## Vanilla JS

\`\`\`js
import ${name} from "./assets/characters/${name}/${name}.js"; // needs gsap; copy src/rig/ too

const ch = ${name}.create(document.querySelector("#host"), { state: "idle", trackPointer: true, draggable: true });
ch.setState("celebrate");
ch.setState("walk", { direction: "left" });
ch.setState("happy", { hold: 2, then: "idle" });
ch.lookAt(x, y); ch.lookAt(null);
ch.pause(); ch.play(); ch.scrub(0.4); ch.poke();
ch.on("statechange", ({ state, previous }) => {}); // also "poke", "dragstart", "dragend"
ch.destroy();
\`\`\`

## React

\`\`\`jsx
import { ${Comp} } from "./assets/characters/${name}/${Comp}.jsx";
<${Comp} state="happy" size={200} onStateChange={(e) => console.log(e.state)} ref={ref} />
\`\`\`

Props: \`state\`, \`direction\`, \`paused\`, \`lookAt\`, \`trackPointer\`, \`draggable\`, \`interactive\`, \`reducedMotion\`, \`size\`, \`onStateChange\`, \`onPoke\`. The ref exposes \`setState\`, \`lookAt\`, \`play\`, \`pause\`, \`scrub\`, \`poke\`.

## Exports

| File | Size | Use |
|---|---|---|
| \`exports/lottie/${name}.json\` | ${kb(path.join(dir, `exports/lottie/${name}.json`))} | All loops on one timeline, one marker per state |
| \`exports/lottie/${name}-<state>.json\` | | One seamless loop per state |
| \`exports/lottie/${name}.lottie\` | ${kb(path.join(dir, `exports/lottie/${name}.lottie`))} | dotLottie, animation id \`${name}-<state>\` |
| \`exports/rive/${name}.riv\` | ${kb(path.join(dir, `exports/rive/${name}.riv`))} | Artboard \`${rive.artboard}\`, state machine \`${rive.stateMachine}\` |
| \`exports/sprites/${name}-<state>.png\` + \`.meta.json\` + \`.gif\` | | 256px frames, 20 fps, frame rects and pivot |

Rive inputs: \`mood\` (number: ${Object.entries(rive.inputs.mood).map(([k, v]) => `${k} ${v}`).join(", ")}), \`lookX\` and \`lookY\` (-100..100), \`poke\` (trigger: plays the signature move once, then returns to the current mood). Mood changes are 380 ms eased mixes; clicking the body fires \`poke\`.

\`\`\`js
// lottie-web: play one state
const m = anim.markers.find((m) => m.payload.name === "celebrate");
anim.playSegments([m.time, m.time + m.duration], true);
// dotLottie
dot.loadAnimation("${name}-sleep");
// Rive
const mood = useStateMachineInput(rive, "${rive.stateMachine}", "mood"); mood.value = ${rive.inputs.mood.celebrate};
const poke = useStateMachineInput(rive, "${rive.stateMachine}", "poke"); poke.fire();
\`\`\`

Limits: Lottie cuts between states (no runtime blending) and has no pointer or drag reactions. The \`.riv\` blends states and takes \`lookX/lookY\` from your app, but drag and scared reactions exist only in the code rig.

Regenerate: \`tools/build-asset.sh ${name}\`.

## Verified

- Browser check (\`node tools/check-character.mjs ${name}\`): **${checks}** (states, hover in 4 directions, click, drag slow and fast, spring home, scrub, 56 transition pairs, 60 fps, 390 px mobile, React StrictMode, export players, no console errors).
- Exports rendered in their own players and compared to the GSAP rig frame by frame, worst state mean pixel difference out of 255: ${worst}.
- Lottie linter (\`--strict\`): ${lint} files pass.
- Measured proof (look travel, interaction pixel change, no-pop, play-test of every file): [EVIDENCE.md](./EVIDENCE.md).
`;
    writeFileSync(path.join(dir, "README.md"), md);
    console.log(`wrote assets/characters/${name}/README.md (${checks}, ${worst})`);
  }
  await browser.close();
});
