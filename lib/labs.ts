import "server-only";
import fs from "node:fs";
import path from "node:path";

// Reads a code lab from content/<module>/labs/<name>/. See content/README.md.

export type LabCheck = {
  kind: "no-placeholders" | "assigns" | "steps" | "returns" | "function-uses";
  name?: string;
  uses?: string[];
  label: string; // shown when the check passes
  message: string; // shown when it fails
};

export type Lab = {
  name: string;
  title: string;
  task: string;
  hints: string[];
  checks: LabCheck[];
  starter: string;
  expectedOutput: string;
  recordedWith: string;
};

export function getLab(moduleFolder: string, name: string): Lab | undefined {
  const dir = path.join(process.cwd(), "content", moduleFolder, "labs", name);
  if (!fs.existsSync(path.join(dir, "lab.json"))) return undefined;
  const meta = JSON.parse(fs.readFileSync(path.join(dir, "lab.json"), "utf8"));
  return {
    name,
    title: meta.title,
    task: meta.task,
    hints: meta.hints ?? [],
    checks: meta.checks ?? [],
    starter: fs.readFileSync(path.join(dir, "starter.py"), "utf8"),
    // The solution file stays on the server; only its recorded output is sent.
    expectedOutput: fs.readFileSync(path.join(dir, "output.txt"), "utf8"),
    recordedWith: meta.recordedWith ?? "",
  };
}
