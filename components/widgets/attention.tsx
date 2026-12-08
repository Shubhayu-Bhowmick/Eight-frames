"use client";

import { useState } from "react";
import { round } from "./math";
import { Caption } from "./ui";

// Topic 2.10: attention as real arithmetic. "it" makes a query, every word
// offers a key, scores are dot products, and softmax turns them into weights.
// In a trained model the vectors are learned; here they are set by hand.
const sentence = ["The", "trophy", "didn't", "fit", "in", "the", "suitcase", "because", "it", "was", "too"];
const keys: Record<string, [number, number]> = {
  trophy: [1, 0],
  suitcase: [0, 1],
};
const keyOf = (w: string): [number, number] => keys[w] ?? [0.1, 0.1];

export function Attention() {
  const [ending, setEnding] = useState<"big" | "small">("big");
  const query: [number, number] = ending === "big" ? [3, 0.3] : [0.3, 3];
  const words = [...sentence, ending];
  const scores = words.map((w) => query[0] * keyOf(w)[0] + query[1] * keyOf(w)[1]);
  const exps = scores.map((s) => Math.exp(s));
  const total = exps.reduce((a, b) => a + b, 0);
  const weights = exps.map((e) => e / total);
  const top = words[weights.indexOf(Math.max(...weights))];

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Sentence ending">
        <span className="text-sm text-ink-soft">The sentence ends with</span>
        {(["big", "small"] as const).map((e) => (
          <button
            key={e}
            type="button"
            aria-pressed={ending === e}
            onClick={() => setEnding(e)}
            className={`min-h-10 rounded-lg px-4 text-sm font-medium ${ending === e ? "bg-accent text-on-accent" : "border border-line-strong text-ink"}`}
          >
            “too {e}”
          </button>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-end gap-1" role="img" aria-label={`Attention from "it": most weight on "${top}".`}>
        {words.map((w, i) => (
          <div key={i} className="flex w-12 flex-col items-center gap-1">
            <span className="font-mono text-[11px] text-ink-muted">{round(weights[i], 2)}</span>
            <div className="w-8 rounded-t-sm bg-accent" style={{ height: `${Math.max(2, weights[i] * 120)}px` }} />
            <span className={`text-xs ${w === "it" ? "font-semibold text-ink underline" : "text-ink-soft"}`}>{w}</span>
          </div>
        ))}
      </div>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[420px] border-collapse font-mono text-xs">
          <thead>
            <tr className="text-ink-muted">
              <th className="border-b border-line px-2 py-1.5 text-left font-normal">word</th>
              <th className="border-b border-line px-2 py-1.5 text-left font-normal">key</th>
              <th className="border-b border-line px-2 py-1.5 text-left font-normal">score = query · key</th>
              <th className="border-b border-line px-2 py-1.5 text-left font-normal">weight (softmax)</th>
            </tr>
          </thead>
          <tbody>
            {["trophy", "suitcase", "fit"].map((w) => {
              const i = words.indexOf(w);
              return (
                <tr key={w}>
                  <td className="border-b border-line px-2 py-1.5">{w}</td>
                  <td className="border-b border-line px-2 py-1.5">({keyOf(w).join(", ")})</td>
                  <td className="border-b border-line px-2 py-1.5">
                    {query[0]}×{keyOf(w)[0]} + {query[1]}×{keyOf(w)[1]} = {round(scores[i], 2)}
                  </td>
                  <td className="border-b border-line px-2 py-1.5">{round(weights[i], 3)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mb-0 mt-3 font-mono text-xs text-ink-muted">
        query for “it” = ({query.join(", ")}) · other words have key (0.1, 0.1)
      </p>
      <Caption>
        Switch the last word and the query for “it” changes, so the weight moves between trophy and suitcase. The learned weights are fixed
        rules; the attention weights are recalculated for every sentence.
      </Caption>
    </div>
  );
}
