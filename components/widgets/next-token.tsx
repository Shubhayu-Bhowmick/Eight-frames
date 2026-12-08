"use client";

import { useMemo, useState } from "react";
import { clauseCounts } from "./clause-counts";
import { round, seeded } from "./math";
import { Caption, WidgetButton } from "./ui";

// Topic 3.2: generation is a loop. Look at the last word, get next-word
// probabilities, pick one, append it, repeat. The model is the 3.4 lab's model.
const probsAfter = (word: string) => {
  const c = clauseCounts[word] ?? {};
  const total = Object.values(c).reduce((a, b) => a + b, 0);
  return Object.entries(c)
    .map(([w, n]) => ({ w, p: n / total }))
    .sort((a, b) => b.p - a.p);
};

export function NextToken() {
  const [words, setWords] = useState<string[]>([]);
  const [seed, setSeed] = useState(7);
  const rand = useMemo(() => seeded(seed), [seed]);
  const last = words.length ? words[words.length - 1] : "<s>";
  const done = last === "</s>" || words.length >= 20;
  const options = done ? [] : probsAfter(last);

  const pick = (mode: "greedy" | "sample") => {
    if (done) return;
    let choice = options[0].w;
    if (mode === "sample") {
      let r = rand();
      for (const o of options) {
        r -= o.p;
        if (r <= 0) {
          choice = o.w;
          break;
        }
      }
    }
    setWords([...words, choice]);
  };

  return (
    <div>
      <div className="min-h-16 rounded-lg border border-line bg-surface-raised px-4 py-3 font-mono text-[15px] leading-relaxed" aria-live="polite">
        <span className="text-ink-faint">&lt;s&gt; </span>
        {words.map((w, i) => (
          <span key={i} className={w === "</s>" ? "text-ink-faint" : i === words.length - 1 ? "text-ink underline" : "text-ink-soft"}>
            {w === "</s>" ? "</s>" : w}{" "}
          </span>
        ))}
        {!done && <span className="animate-pulse text-ink-faint">▍</span>}
      </div>
      <p className="mb-2 mt-4 font-mono text-xs text-ink-muted">
        {done ? "The model produced </s>: the clause is finished." : `NEXT-WORD PROBABILITIES AFTER “${last}”`}
      </p>
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
        {options.map((o) => (
          <li key={o.w} className="flex items-center gap-3 font-mono text-sm">
            <span className="w-28 shrink-0 truncate text-ink-soft">{o.w}</span>
            <span className="h-3 rounded-sm bg-accent" style={{ width: `${o.p * 60}%` }} />
            <span className="text-ink-muted">{round(o.p, 2)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap gap-2">
        <WidgetButton onClick={() => pick("greedy")} primary>
          Pick the most likely
        </WidgetButton>
        <WidgetButton onClick={() => pick("sample")}>Sample one</WidgetButton>
        <WidgetButton
          onClick={() => {
            setWords([]);
            setSeed((s) => s + 1);
          }}
        >
          Start over
        </WidgetButton>
      </div>
      <Caption>
        This model only looks at the last word and learned its counts from the eight Clause clauses. An LLM does the same loop, but its
        probabilities come from a transformer reading the whole context.
      </Caption>
    </div>
  );
}
