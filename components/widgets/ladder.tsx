"use client";

import { useState } from "react";
import { Caption } from "./ui";

// Topic 5.3: climb only as high as the problem needs.
const rungs = [
  { name: "Prompt", cost: "minutes, free", fixes: "clear instructions, output format, role" },
  { name: "Examples in the prompt", cost: "minutes, free", fixes: "format and style shown by 2 to 5 examples" },
  { name: "Retrieval", cost: "hours", fixes: "knowledge of your documents, up-to-date facts, citations" },
  { name: "Tools", cost: "hours to days", fixes: "live data, calculations, actions in other systems" },
  { name: "Fine-tuning (LoRA)", cost: "days, plus hundreds of good examples", fixes: "a consistent style or narrow skill the prompt cannot teach" },
  { name: "Pretraining", cost: "months, millions of dollars", fixes: "a new language or a whole new domain; almost never needed" },
];
const problems = [
  { p: "It ignores an instruction", rung: 0 },
  { p: "Answers come back in the wrong format", rung: 1 },
  { p: "It doesn't know what is in our contracts", rung: 2 },
  { p: "It needs today's exchange rate", rung: 3 },
  { p: "It must write in our firm's house style across thousands of reports, and examples aren't enough", rung: 4 },
];

export function Ladder() {
  const [pick, setPick] = useState(2);
  const target = problems[pick].rung;
  return (
    <div>
      <div className="flex flex-col gap-1.5" role="group" aria-label="Problem">
        {problems.map((x, i) => (
          <button
            key={x.p}
            type="button"
            aria-pressed={pick === i}
            onClick={() => setPick(i)}
            className={`min-h-10 rounded-lg px-3 py-2 text-left text-sm ${pick === i ? "bg-accent text-on-accent" : "border border-line-strong text-ink-soft"}`}
          >
            {x.p}
          </button>
        ))}
      </div>
      <ol className="mt-5 flex list-none flex-col-reverse gap-1.5 p-0">
        {rungs.map((r, i) => (
          <li
            key={r.name}
            className={`rounded-lg border px-4 py-2.5 ${i === target ? "border-accent bg-surface-raised" : i < target ? "border-line" : "border-line opacity-40"}`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-display font-semibold">
                {i + 1}. {r.name}
                {i === target && <span className="ml-2 font-mono text-xs text-ink-muted">← start here</span>}
              </span>
              <span className="font-mono text-xs text-ink-muted">{r.cost}</span>
            </div>
            <p className="m-0 mt-1 text-sm text-ink-soft">Fixes: {r.fixes}</p>
          </li>
        ))}
      </ol>
      <Caption>Rungs below the highlighted one are worth trying first; rungs above it cost more and do not fix this problem better.</Caption>
    </div>
  );
}
