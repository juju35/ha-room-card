// Minifies the JavaScript of a release in place with esbuild, once built and its translations split: comments and
// white space go, local names are shortened. Top-level names, element names and texts stay as they are.
// Third-party files (vendor/, leaflet/, maplibre/, *.min.js) are left alone: they come minified, with their licence.
// Usage: node scripts/minify.mjs [folder]  (default: dist)
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, sep } from "node:path";
import { transformSync } from "esbuild";

const THIRD_PARTY = new Set(["vendor", "leaflet", "maplibre"]);
const dir = process.argv[2] ?? "dist";
const files = readdirSync(dir, { recursive: true })
  .filter((f) => f.endsWith(".js") && !f.endsWith(".min.js") && !f.split(sep).some((d) => THIRD_PARTY.has(d)))
  .sort();
if (!files.length) throw new Error(`minify: no JavaScript file in ${dir}`);

let before = 0;
let after = 0;
for (const file of files) {
  const path = join(dir, file);
  const source = readFileSync(path, "utf8");
  const { code } = transformSync(source, { minify: true, charset: "utf8", legalComments: "inline", sourcefile: file });
  writeFileSync(path, code);
  before += source.length;
  after += code.length;
}
console.log(`Minified ${files.length} files of ${dir}: ${(before / 1024).toFixed(1)} KB → ${(after / 1024).toFixed(1)} KB`);
