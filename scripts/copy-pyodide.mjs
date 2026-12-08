// Copies the Pyodide runtime (Python compiled to WebAssembly) from
// node_modules into public/pyodide, so code labs load Python from this
// site instead of a CDN. Runs before `next dev` and `next build`.
import fs from "node:fs";
import path from "node:path";

const from = path.join(process.cwd(), "node_modules", "pyodide");
const to = path.join(process.cwd(), "public", "pyodide");
const files = ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"];

fs.mkdirSync(to, { recursive: true });
for (const f of files) {
  const src = path.join(from, f);
  const dest = path.join(to, f);
  if (!fs.existsSync(src)) throw new Error(`Missing ${src}. Run npm install first.`);
  const same = fs.existsSync(dest) && fs.statSync(dest).size === fs.statSync(src).size;
  if (!same) fs.copyFileSync(src, dest);
}
console.log(`Pyodide ready in public/pyodide (${files.length} files).`);
