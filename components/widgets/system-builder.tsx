"use client";

import { useState } from "react";
import { Choice } from "./choice";
import { Caption } from "./ui";

// Topic 8.1: the five frames as one checklist. Each choice is checked the way its module taught.
const sizes: Record<string, number> = { "8B Q4_K_M": 6.5, "14B Q4_K_M": 11.1, "70B Q4_K_M": 46.4 }; // GB with an 8K context
const usable: Record<string, number> = { "16 GB laptop": 11, "48 GB laptop": 36 };

export function SystemBuilder() {
  const [device, setDevice] = useState("16 GB laptop");
  const [model, setModel] = useState("8B Q4_K_M");
  const [knowledge, setKnowledge] = useState("retrieval over your documents");
  const [tuning, setTuning] = useState("none");
  const [tools, setTools] = useState("read-only tools, max 5 steps");
  const [evals, setEvals] = useState("10 questions, beats baseline");

  const checks = [
    { frame: "Fit (Module 4)", ok: sizes[model] <= usable[device], why: `needs ${sizes[model]} GB, ${usable[device]} GB usable` },
    { frame: "Context (Module 5)", ok: knowledge !== "nothing: the model's memory", why: knowledge === "nothing: the model's memory" ? "answers come from memory, so expect hallucinations" : "answers cite your documents" },
    { frame: "Tuning (Module 5)", ok: tuning === "none" || evals !== "no evals", why: tuning === "none" ? "not needed until evals show a style or skill gap" : evals === "no evals" ? "tuning without evals can't show it helped" : "justified by an eval gap" },
    { frame: "Loop (Module 6)", ok: tools !== "all tools, no step limit", why: tools === "all tools, no step limit" ? "side effects and endless loops are possible" : "limited and permission-checked" },
    { frame: "Measurement (Module 7)", ok: evals !== "no evals", why: evals === "no evals" ? "no way to know if a change helped" : "every change is scored against fixed answers" },
  ];
  const ready = checks.every((c) => c.ok);

  return (
    <div>
      <div className="grid gap-2">
        <Choice label="device" options={Object.keys(usable)} value={device} onChange={setDevice} />
        <Choice label="model" options={Object.keys(sizes)} value={model} onChange={setModel} />
        <Choice label="knowledge" options={["retrieval over your documents", "nothing: the model's memory"]} value={knowledge} onChange={setKnowledge} />
        <Choice label="tuning" options={["none", "LoRA on your examples"]} value={tuning} onChange={setTuning} />
        <Choice label="tools" options={["read-only tools, max 5 steps", "all tools, no step limit"]} value={tools} onChange={setTools} />
        <Choice label="evals" options={["10 questions, beats baseline", "no evals"]} value={evals} onChange={setEvals} />
      </div>
      <ul className="mt-5 flex list-none flex-col gap-1.5 p-0">
        {checks.map((c) => (
          <li key={c.frame} className={`flex flex-wrap items-baseline gap-x-3 rounded-md border px-3 py-2 text-sm ${c.ok ? "border-line" : "border-note"}`}>
            <span className="w-12 font-mono text-xs">{c.ok ? "PASS" : "FIX"}</span>
            <span className="w-48 font-semibold">{c.frame}</span>
            <span className="text-ink-soft">{c.why}</span>
          </li>
        ))}
      </ul>
      <p className={`mb-0 mt-4 rounded-lg px-4 py-3 text-sm ${ready ? "bg-accent text-on-accent" : "border border-line-strong"}`} aria-live="polite">
        {ready
          ? `Ready: ${model} on a ${device}, ${knowledge}, ${tuning === "none" ? "no tuning" : "LoRA tuning"}, ${tools}, and evals that prove it.`
          : "Not ready yet: fix the rows marked FIX."}
      </p>
      <Caption>This is the Module 8 frame as a checklist. The lab runs the same checks in code.</Caption>
    </div>
  );
}
