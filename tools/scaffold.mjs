// Write the thin per-character page files that point at the shared preview modules.
//   node tools/scaffold.mjs knight Knight
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { ROOT } from "./serve.mjs";

// node tools/scaffold.mjs <name> <Title> [characters|characters3d]
const [name, Title = name[0].toUpperCase() + name.slice(1), kind = "characters"] = process.argv.slice(2);
const dir = path.join(ROOT, "assets", kind, name);
mkdirSync(dir, { recursive: true });
const head = (t) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${Title} · ${t}</title>
  <link rel="stylesheet" href="../../../src/preview/preview.css" />
</head>`;
const files = {
  "preview.html": `${head("animated asset preview")}
<body>
  <script type="module">
    import character from "./${name}.js";
    import { renderCharacterPreview } from "../../../src/preview/character-preview.js";
    renderCharacterPreview(character);
  </script>
</body>
</html>
`,
  "exports.html": `${head("exported formats")}
<body>
  <script type="module">
    import character from "./${name}.js";
    import { ${kind === "characters3d" ? "renderExportsPage3D as renderExportsPage" : "renderExportsPage"} } from "../../../src/preview/${kind === "characters3d" ? "exports3d-page.js" : "exports-page.js"}";
    renderExportsPage(character);
  </script>
</body>
</html>
`,
  "react-preview.html": `${head("React component")}
<body>
  <div id="root"></div>
  <script type="module" src="./react-preview.jsx"></script>
</body>
</html>
`,
  "react-preview.jsx": `import character from "./${name}.js";
import { ${Title} } from "./${Title}.jsx";
import { renderReactPreview } from "../../../src/preview/react-preview.jsx";

renderReactPreview(${Title}, character);
`,
  [`${Title}.jsx`]: `/**
 * <${Title} /> - React component for the rigged ${Title} character.
 *
 *   import { ${Title} } from "./${Title}.jsx";
 *   const ref = useRef();
 *   <${Title} state="happy" size={200} onStateChange={(e) => ...} ref={ref} />
 *   ref.current.setState("wave"); ref.current.lookAt(x, y); ref.current.pause();
 *
 * Props: state, direction ("left" for walk-left), paused, lookAt ([x, y] | null),
 *        trackPointer, draggable, interactive, reducedMotion, size, onStateChange, onPoke
 */
import { createCharacterComponent } from "../../../src/rig/react.jsx";
import character from "./${name}.js";

export const ${Title} = createCharacterComponent(character.create, "${Title}");
export const ${name.toUpperCase()}_STATES = character.states;
export default ${Title};
`,
};
for (const [f, text] of Object.entries(files)) writeFileSync(path.join(dir, f), text);
console.log(`scaffolded ${Object.keys(files).join(", ")} in assets/${kind}/${name}`);
