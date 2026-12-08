"use client";

import { useId, useState } from "react";
import { recordCheck } from "@/lib/storage";
import { useSavedState } from "@/lib/use-saved-state";

type CheckProps = {
  id: string;
  question: string;
  answer: string | string[];
  options?: string[];
  hint?: string;
  explanation?: string;
};

const normalize = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

// A short question the learner answers before moving on.
// Results are saved, so a passed check stays passed after a reload.
export function Check({ id, question, answer, options, hint, explanation }: CheckProps) {
  const inputId = useId();
  const accepted = (Array.isArray(answer) ? answer : [answer]).map(normalize);
  const saved = useSavedState().checks[id];
  const [value, setValue] = useState<string | null>(null);
  const [result, setResult] = useState<"idle" | "empty" | "right" | "wrong">("idle");

  // Until the learner acts, show what they answered last time.
  const shown = value ?? saved?.answer ?? "";
  const status = result === "idle" && saved?.correct ? "right" : result;

  const submit = (picked?: string) => {
    const v = picked ?? shown;
    setValue(v);
    if (!v.trim()) return setResult("empty");
    const correct = accepted.includes(normalize(v));
    setResult(correct ? "right" : "wrong");
    recordCheck(id, v, correct);
  };

  return (
    <section data-check-id={id} data-anchor={`check:${id}`} aria-label="Check" className="rounded-2xl border border-line-strong p-6">
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="m-0 font-mono text-xs text-accent">CHECK</p>
        {status === "right" && <p className="m-0 font-mono text-xs text-ink-muted">Passed</p>}
      </div>
      {options ? (
        <>
          <p className="mb-4 text-[17px] leading-normal">{question}</p>
          <div className="flex flex-wrap gap-2.5" role="group" aria-label="Answers">
            {options.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => submit(o)}
                aria-pressed={shown === o}
                className={`min-h-11 rounded-[10px] px-5 text-[15px] font-medium transition-colors ${
                  shown === o ? "bg-accent text-on-accent" : "border border-line-strong text-ink hover:border-ink-muted"
                }`}
              >
                {o}
              </button>
            ))}
          </div>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <label htmlFor={inputId} className="mb-4 block text-[17px] leading-normal">
            {question}
          </label>
          <div className="flex flex-wrap gap-2.5">
            <input
              id={inputId}
              value={shown}
              onChange={(e) => {
                setValue(e.target.value);
                setResult("idle");
              }}
              className="h-11 w-40 rounded-[10px] border border-line-strong bg-bg px-3.5 font-mono text-base text-ink outline-none focus:border-ink"
            />
            <button type="submit" className="h-11 rounded-[10px] bg-accent px-5 text-[15px] font-semibold text-on-accent">
              Check
            </button>
          </div>
        </form>
      )}
      <div aria-live="polite">
        {status === "empty" && <p className="mt-3.5 text-[15px] text-ink-muted">Enter an answer first.</p>}
        {status === "right" && (
          <p className="mt-3.5 text-[15px] leading-normal text-ink">
            <strong>Right.</strong> {explanation}
          </p>
        )}
        {status === "wrong" && (
          <p className="mt-3.5 text-[15px] leading-normal text-ink-soft">
            <strong className="text-ink">Not quite.</strong> {hint}
          </p>
        )}
      </div>
    </section>
  );
}
