"use client";

import { useState } from "react";

type Choice = "Rule" | "Model";

const tasks: { task: string; answer: Choice; why: string }[] = [
  { task: "Calculating income tax from a salary", answer: "Rule", why: "Tax laws are fixed and exact." },
  { task: "Spotting a cat in a photo", answer: "Model", why: "Cats look different in every photo." },
  { task: "Checking a password has at least 8 characters", answer: "Rule", why: "One small, exact condition." },
  { task: "Recommending the next song", answer: "Model", why: "Taste differs per person and changes." },
  { task: "Converting Celsius to Fahrenheit", answer: "Rule", why: "A fixed formula: F = C × 9/5 + 32." },
  { task: "Translating a sentence into Hindi", answer: "Model", why: "Language has too many patterns to write by hand." },
];

// Topic 1.1: sort tasks into "write a rule" or "train a model".
export function RuleOrModel() {
  const [picks, setPicks] = useState<Record<number, Choice>>({});
  const right = tasks.filter((t, i) => picks[i] === t.answer).length;
  const done = Object.keys(picks).length;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 text-[15px] text-ink-soft">Sort each task: would you write a rule or train a model?</p>
        <p className="m-0 font-mono text-xs text-ink-muted" aria-live="polite">
          {right} of {tasks.length} right{done === tasks.length && right === tasks.length ? " · all sorted" : ""}
        </p>
      </div>
      <ul className="flex flex-col gap-2.5">
        {tasks.map((t, i) => {
          const pick = picks[i];
          return (
            <li key={t.task} className="rounded-xl border border-line bg-bg px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-[15px]">{t.task}</span>
                <div className="flex gap-2" role="group" aria-label={`Rule or model: ${t.task}`}>
                  {(["Rule", "Model"] as Choice[]).map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={pick === c}
                      onClick={() => setPicks((p) => ({ ...p, [i]: c }))}
                      className={`min-h-10 rounded-lg px-4 text-sm font-medium ${
                        pick === c ? "bg-accent text-on-accent" : "border border-line-strong text-ink hover:border-ink-muted"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              {pick && (
                <p className="mb-0 mt-2 text-sm text-ink-soft">
                  <strong className="text-ink">{pick === t.answer ? "Right." : `Not quite, it's a ${t.answer.toLowerCase()}.`}</strong>{" "}
                  {t.why}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
