// Dedupe, prune and resample a .glb with glTF-Transform (no compression extensions,
// so it loads in any glTF viewer without decoders), then validate with the Khronos
// glTF-Validator. Prints sizes and validator issue counts.
//   node tools/optimize_glb.mjs <file.glb>
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, prune, resample } from "@gltf-transform/functions";
import validator from "gltf-validator";
import { readFile, writeFile } from "node:fs/promises";

export async function optimize(file) {
  const before = (await readFile(file)).length;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
  const doc = await io.read(file);
  await doc.transform(dedup(), resample({ tolerance: 1e-4 }), prune()); // no weld: it adds index buffers here
  const bytes = await io.writeBinary(doc);
  await writeFile(file, bytes);
  const rep = await validator.validateBytes(new Uint8Array(bytes), { maxIssues: 50 });
  return { before, after: bytes.length, errors: rep.issues.numErrors, warnings: rep.issues.numWarnings, infos: rep.issues.numInfos, messages: rep.issues.messages.filter((m) => m.severity <= 1).slice(0, 8).map((m) => `${m.code}: ${m.message} @ ${m.pointer}`), animations: rep.info?.animationCount, validatorVersion: rep.validatorVersion };
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const r = await optimize(process.argv[2]);
  console.log(JSON.stringify(r, null, 1));
}
