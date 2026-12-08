// Checks content/ for mistakes before they reach learners.
// Run with: npm run check:content   (rules: content/README.md)
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const ROOT = path.join(process.cwd(), "content");
const NUMBERED = /^(\d{2})-([a-z0-9-]+)$/;
const NUMBERED_MDX = /^(\d{2})-([a-z0-9-]+)\.mdx$/;
const REQUIRED_BLOCKS = ["WhereWeAre", "Question", "MentalModel", "WorkedExample", "Check"];
const LAB_FILES = ["lab.json", "starter.py", "solution.py", "output.txt"];
const BLOCK_ORDER = ["WhereWeAre", "Question", "MentalModel", "WorkedExample", "Interactive", "Check", "RunIt", "CodeLab"];

// Widget names come from components/widgets/registry.ts.
const registry = fs.readFileSync(path.join(process.cwd(), "components/widgets/registry.ts"), "utf8");
const WIDGETS = new Set([...registry.matchAll(/^\s*"([a-z0-9-]+)":\s*\{/gm)].map((m) => m[1]));

const errors = [];
const fail = (where, message) => errors.push(`${where}: ${message}`);
const rel = (p) => path.relative(process.cwd(), p);

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    fail(rel(file), `is not valid JSON (${e.message})`);
    return null;
  }
}

function checkNumbering(where, numbers) {
  numbers.forEach((n, i) => {
    if (n !== i + 1) fail(where, `numbering should run 01, 02, 03... with no gaps, but found ${String(n).padStart(2, "0")} at position ${i + 1}`);
  });
}

// course.json and glossary.json
const course = readJson(path.join(ROOT, "course.json"));
if (course && (!course.title || !course.tagline)) fail("content/course.json", "needs a title and a tagline");

const glossary = readJson(path.join(ROOT, "glossary.json"));
if (glossary) {
  if (!Array.isArray(glossary)) fail("content/glossary.json", "should be a list of { term, definition }");
  else glossary.forEach((g, i) => (!g.term || !g.definition) && fail("content/glossary.json", `entry ${i + 1} needs a term and a definition`));
}

// Modules
const entries = fs.readdirSync(ROOT, { withFileTypes: true }).filter((d) => d.isDirectory());
for (const d of entries) if (!NUMBERED.test(d.name)) fail(`content/${d.name}`, "module folders must be named like 01-learning");
const moduleFolders = entries.map((d) => d.name).filter((n) => NUMBERED.test(n)).sort();
checkNumbering("content/", moduleFolders.map((f) => Number(f.slice(0, 2))));

const checkIds = new Map();
let topicCount = 0;

for (const folder of moduleFolders) {
  const dir = path.join(ROOT, folder);
  const where = `content/${folder}`;
  const mod = readJson(path.join(dir, "module.json"));
  if (!mod) continue;
  for (const key of ["title", "question", "status"]) if (!mod[key]) fail(`${where}/module.json`, `is missing "${key}"`);
  if (mod.status && !["open", "soon"].includes(mod.status)) fail(`${where}/module.json`, `status must be "open" or "soon", not "${mod.status}"`);
  if (!Array.isArray(mod.groups)) fail(`${where}/module.json`, `"groups" must be a list`);

  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".mdx"));
  for (const f of files) if (!NUMBERED_MDX.test(f)) fail(`${where}/${f}`, "topic files must be named like 01-why-models.mdx");
  const topics = files.filter((f) => NUMBERED_MDX.test(f)).sort();
  checkNumbering(where, topics.map((f) => Number(f.slice(0, 2))));
  if (mod.status === "open" && topics.length === 0) fail(where, `is "open" but has no topics`);

  const slugs = new Set();
  for (const f of topics) {
    topicCount++;
    const file = `${where}/${f}`;
    const slug = f.match(NUMBERED_MDX)[2];
    if (slugs.has(slug)) fail(file, `another topic in this module already uses the name "${slug}"`);
    slugs.add(slug);

    let parsed;
    try {
      parsed = matter(fs.readFileSync(path.join(dir, f), "utf8"));
    } catch (e) {
      fail(file, `the frontmatter is not valid YAML (${e.reason ?? e.message}). If a value contains ": ", wrap it in double quotes.`);
      continue;
    }
    const { data, content } = parsed;
    for (const key of ["title", "group", "mentalModel"]) if (!data[key]) fail(file, `header is missing "${key}"`);
    if (data.group && Array.isArray(mod.groups) && !mod.groups.includes(data.group))
      fail(file, `group "${data.group}" is not one of this module's groups: ${mod.groups.join(", ")}`);
    for (const block of REQUIRED_BLOCKS) if (!new RegExp(`<${block}[\\s>/]`).test(content)) fail(file, `is missing a <${block}> block`);

    // The last step is <RunIt> or a <CodeLab>, and a CodeLab must point at a real lab.
    if (!/<RunIt[\s>]/.test(content) && !/<CodeLab[\s/]/.test(content)) fail(file, "is missing a <RunIt> or <CodeLab> block");
    for (const m of content.matchAll(/<CodeLab\b[^>]*\blab="([^"]+)"/g)) {
      const labJson = path.join(dir, "labs", m[1], "lab.json");
      if (!fs.existsSync(labJson)) fail(file, `<CodeLab lab="${m[1]}"> has no folder at ${where}/labs/${m[1]}`);
    }

    // Blocks must appear in the lesson order (several Check blocks in a row are fine).
    const seen = [...content.matchAll(/<([A-Z][A-Za-z]+)[\s>/]/g)].map((m) => m[1]).filter((b) => BLOCK_ORDER.includes(b));
    for (let i = 1; i < seen.length; i++) {
      if (BLOCK_ORDER.indexOf(seen[i]) < BLOCK_ORDER.indexOf(seen[i - 1])) {
        fail(file, `<${seen[i]}> comes after <${seen[i - 1]}>, but lessons run in this order: ${BLOCK_ORDER.join(", ")}`);
        break;
      }
    }

    if (/<[A-Z][A-Za-z]*\b[^>]*\\"/.test(content))
      fail(file, 'a component attribute contains \\" which MDX cannot read. Use curly quotes (“ ”) or single quotes inside the text instead.');
    for (const m of content.matchAll(/<Interactive\b[^>]*\bname="([^"]+)"/g))
      if (!WIDGETS.has(m[1])) fail(file, `<Interactive name="${m[1]}"> is not a known widget. Known widgets: ${[...WIDGETS].join(", ")}`);

    for (const m of content.matchAll(/<Check\b[\s\S]*?\/>/g)) {
      const id = m[0].match(/\bid="([^"]+)"/)?.[1];
      if (!id) fail(file, "a <Check> block has no id");
      else if (checkIds.has(id)) fail(file, `check id "${id}" is already used in ${checkIds.get(id)}`);
      else checkIds.set(id, file);
      if (!/\banswer=/.test(m[0])) fail(file, `check "${id ?? "?"}" has no answer`);
    }
  }

  const labsDir = path.join(dir, "labs");
  if (fs.existsSync(labsDir)) {
    for (const lab of fs.readdirSync(labsDir, { withFileTypes: true }).filter((e) => e.isDirectory())) {
      const labWhere = `${where}/labs/${lab.name}`;
      for (const need of LAB_FILES) if (!fs.existsSync(path.join(labsDir, lab.name, need))) fail(labWhere, `is missing ${need}`);
      const meta = fs.existsSync(path.join(labsDir, lab.name, "lab.json")) ? readJson(path.join(labsDir, lab.name, "lab.json")) : null;
      if (meta) {
        for (const key of ["title", "task"]) if (!meta[key]) fail(`${labWhere}/lab.json`, `is missing "${key}"`);
        if (!Array.isArray(meta.checks) || meta.checks.length === 0) fail(`${labWhere}/lab.json`, `needs a "checks" list`);
        for (const c of meta.checks ?? []) {
          if (!["no-placeholders", "assigns", "steps", "returns", "function-uses"].includes(c.kind)) fail(`${labWhere}/lab.json`, `unknown check kind "${c.kind}"`);
          if (!c.message) fail(`${labWhere}/lab.json`, `a check of kind "${c.kind}" has no message`);
          if (!c.label) fail(`${labWhere}/lab.json`, `a check of kind "${c.kind}" has no label (shown when it passes)`);
        }
      }
    }
  }
}

if (errors.length) {
  console.error(`Content check found ${errors.length} problem${errors.length === 1 ? "" : "s"}:\n`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`Content check passed: ${moduleFolders.length} modules, ${topicCount} topics, ${checkIds.size} checks.`);
