"use client";

import { useId, useState } from "react";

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
// Saving the result (and unlocking Next) arrives in milestone 5.
export function Check({ id, question, answer, options, hint, explanation }: CheckProps) {
  const inputId = useId();
  const accepted = (Array.isArray(answer) ? answer : [answer]).map(normalize);
  const [value, setValue] = useState("");
  const [result, setResult] = useState<"idle" | "empty" | "right" | "wrong">("idle");

  const submit = (picked?: string) => {
    const v = picked ?? value;
    if (picked !== undefined) setValue(picked);
    if (!v.trim()) return setResult("empty");
    setResult(accepted.includes(normalize(v)) ? "right" : "wrong");
  };

  return (
    <section data-check-id={id} aria-label="Check" className="rounded-2xl border border-line-strong p-6">
      <p className="mb-2 font-mono text-xs text-accent">CHECK</p>
      {options ? (
        <>
          <p className="mb-4 text-[17px] leading-normal">{question}</p>
          <div className="flex flex-wrap gap-2.5" role="group" aria-label="Answers">
            {options.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => submit(o)}
                aria-pressed={value === o}
                className={`min-h-11 rounded-[10px] px-5 text-[15px] font-medium transition-colors ${
                  value === o ? "bg-accent text-on-accent" : "border border-line-strong text-ink hover:border-ink-muted"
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
              value={value}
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
        {result === "empty" && <p className="mt-3.5 text-[15px] text-ink-muted">Enter an answer first.</p>}
        {result === "right" && (
          <p className="mt-3.5 text-[15px] leading-normal text-ink">
            <strong>Right.</strong> {explanation}
          </p>
        )}
        {result === "wrong" && (
          <p className="mt-3.5 text-[15px] leading-normal text-ink-soft">
            <strong className="text-ink">Not quite.</strong> {hint}
          </p>
        )}
      </div>
    </section>
  );
}
