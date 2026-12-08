"use client";

import { useState } from "react";
import { CLAUSES } from "./clauses";
import { round } from "./math";
import { Caption } from "./ui";

// Topic 5.4: the same word-count retrieval as the Module 5 lab.
const STOP = new Set(["the", "a", "of", "is", "to", "this", "in", "at", "with", "per", "all", "if", "may", "shall", "what", "when", "how", "can", "does", "do", "i", "we", "our", "my"]);
const words = (t: string) => t.split(/\s+/).filter(Boolean).map((w) => w.replace(/^[.,?]+|[.,?]+$/g, "").toLowerCase().replace("'s", ""));
const vocab = [...new Set(CLAUSES.flatMap(words))].filter((w) => !STOP.has(w)).sort();
const vec = (t: string) => {
  const ws = words(t).filter((w) => !STOP.has(w));
  return vocab.map((v) => ws.filter((w) => w === v).length);
};
const cosine = (a: number[], b: number[]) => {
  const dot = a.reduce((s, x, i) => s + x * b[i], 0);
  const n = Math.sqrt(a.reduce((s, x) => s + x * x, 0)) * Math.sqrt(b.reduce((s, x) => s + x * x, 0));
  return n ? dot / n : 0;
};
const clauseVecs = CLAUSES.map(vec);
const presets = ["When is payment due?", "Can the customer terminate early?", "Who owns the intellectual property?", "When do I have to pay?"];

export function Retrieval() {
  const [q, setQ] = useState(presets[0]);
  const qv = vec(q);
  const ranked = CLAUSES.map((c, i) => ({ c, i, s: cosine(qv, clauseVecs[i]) })).sort((a, b) => b.s - a.s || b.i - a.i);
  const top = ranked.filter((r) => r.s > 0).slice(0, 3);

  return (
    <div>
      <label className="block">
        <span className="font-mono text-xs text-ink-muted">QUESTION</span>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="mt-1 h-11 w-full rounded-lg border border-line-strong bg-surface-raised px-3 text-[15px] text-ink outline-none focus:border-ink-muted"
        />
      </label>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {presets.map((p) => (
          <button key={p} type="button" onClick={() => setQ(p)} className="min-h-8 rounded-full border border-line-strong px-3 text-xs text-ink-soft">
            {p}
          </button>
        ))}
      </div>
      <ol className="mt-4 flex list-none flex-col gap-1 p-0">
        {ranked.map((r) => {
          const n = top.findIndex((t) => t.i === r.i);
          return (
            <li key={r.i} className={`flex gap-3 rounded-md px-3 py-1.5 text-sm ${n >= 0 ? "bg-surface-raised text-ink" : "text-ink-faint"}`}>
              <span className="w-12 shrink-0 font-mono text-xs leading-5">{round(r.s, 2)}</span>
              <span>{r.c}</span>
            </li>
          );
        })}
      </ol>
      <pre className="mt-4 overflow-x-auto whitespace-pre-wrap rounded-lg border border-line bg-black p-3 font-mono text-xs leading-relaxed text-ink-soft">
        {`Answer using only the numbered clauses below. Cite them like [1].
If they do not contain the answer, say: Not in the contract.

${top.length ? top.map((t, k) => `[${k + 1}] ${t.c}`).join("\n") : "(no matching clauses found)"}

Question: ${q}`}
      </pre>
      <Caption>
        Scores are cosine similarities of word counts, ignoring small words. Try “When do I have to pay?”: it finds nothing, because “pay” doesn&apos;t
        match “payment” or “payments” exactly. Learned embeddings match by meaning and fix this.
      </Caption>
    </div>
  );
}
