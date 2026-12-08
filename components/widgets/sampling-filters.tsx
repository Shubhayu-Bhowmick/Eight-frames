"use client";

import { useState } from "react";
import { round } from "./math";
import { nextAfterDue, softmaxT } from "./softmax-temperature";
import { Caption, Slider } from "./ui";

// Topic 3.4: top-k keeps the k most likely tokens; top-p keeps the smallest
// set whose probabilities add up to at least p. Survivors are rescaled to sum to 1.
export function SamplingFilters() {
  const [k, setK] = useState(5);
  const [p, setP] = useState(1);
  const probs = softmaxT(
    nextAfterDue.map((o) => o.score),
    1,
  );
  const ranked = nextAfterDue.map((o, i) => ({ ...o, prob: probs[i] })).sort((a, b) => b.prob - a.prob);
  // A token survives top-p if the tokens ranked above it add up to less than p.
  const kept = ranked.map((o, i) => {
    const before = ranked.slice(0, i).reduce((a, r) => a + r.prob, 0);
    return { ...o, kept: i < k && before < p - 1e-9 };
  });
  const keptTotal = kept.filter((o) => o.kept).reduce((a, o) => a + o.prob, 0);

  return (
    <div>
      <p className="mb-3 mt-0 font-mono text-sm text-ink-soft">“Payment is due within …” at temperature 1</p>
      <div className="grid gap-2.5">
        <Slider label="top-k" value={k} onChange={setK} min={1} max={5} step={1} />
        <Slider label="top-p" value={p} onChange={setP} min={0.1} max={1} step={0.05} format={(n) => n.toFixed(2)} />
      </div>
      <ul className="mt-4 flex list-none flex-col gap-1.5 p-0">
        {kept.map((o) => (
          <li key={o.w} className={`flex items-center gap-3 font-mono text-sm ${o.kept ? "" : "opacity-35"}`}>
            <span className="w-20 shrink-0">{o.w}</span>
            <span className="w-24 shrink-0 text-ink-muted">was {round(o.prob, 3)}</span>
            <span className="h-3 rounded-sm bg-accent" style={{ width: `${(o.kept ? o.prob / keptTotal : 0) * 50}%` }} />
            <span>{o.kept ? `now ${round(o.prob / keptTotal, 3)}` : "removed"}</span>
          </li>
        ))}
      </ul>
      <Caption>
        Both filters cut off the unlikely tail, so a rare bad token like “banana” can never be picked, then rescale the survivors to add up to 1.
        Top-p adapts: when the model is confident, few tokens survive; when it is unsure, more do.
      </Caption>
    </div>
  );
}
