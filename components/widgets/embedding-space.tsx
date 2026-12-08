"use client";

import { useState } from "react";
import { round } from "./math";
import { Caption, Plot } from "./ui";

// Topic 2.9: words as 2-number vectors, with similarity as cosine.
// Real embeddings have hundreds to thousands of numbers and are learned;
// these are set by hand so the geometry is visible.
const words: { w: string; v: [number, number]; left?: boolean }[] = [
  { w: "cat", v: [0.9, 0.8] },
  { w: "kitten", v: [0.95, 0.55] },
  { w: "dog", v: [0.8, 0.9], left: true },
  { w: "car", v: [0.9, -0.3] },
  { w: "truck", v: [0.75, -0.55] },
  { w: "terminate", v: [-0.7, 0.6] },
  { w: "cancel", v: [-0.8, 0.35] },
  { w: "payment", v: [-0.6, -0.7] },
  { w: "invoice", v: [-0.3, -0.75] },
];

const cosine = (a: [number, number], b: [number, number]) =>
  (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b));

export function EmbeddingSpace() {
  const [pick, setPick] = useState("cat");
  const me = words.find((x) => x.w === pick)!;
  const ranked = words
    .filter((x) => x.w !== pick)
    .map((x) => ({ ...x, sim: cosine(me.v, x.v) }))
    .sort((a, b) => b.sim - a.sim);
  const X = (v: number) => 312 + v * 250;
  const Y = (v: number) => 120 - v * 95;

  return (
    <div>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Pick a word">
        {words.map((x) => (
          <button
            key={x.w}
            type="button"
            aria-pressed={pick === x.w}
            onClick={() => setPick(x.w)}
            className={`min-h-9 rounded-full px-3 text-sm ${pick === x.w ? "bg-accent text-on-accent" : "border border-line-strong text-ink-soft"}`}
          >
            {x.w}
          </button>
        ))}
      </div>
      <Plot label={`Word vectors in 2D. Closest to ${pick}: ${ranked[0].w}.`}>
        <line x1="62" y1={Y(0)} x2="562" y2={Y(0)} stroke="#262626" />
        <line x1={X(0)} y1="20" x2={X(0)} y2="225" stroke="#262626" />
        {ranked.slice(0, 2).map((x) => (
          <line key={x.w} x1={X(me.v[0])} y1={Y(me.v[1])} x2={X(x.v[0])} y2={Y(x.v[1])} stroke="#6b6b6b" strokeDasharray="4 3" />
        ))}
        {words.map((x) => (
          <g key={x.w}>
            <circle cx={X(x.v[0])} cy={Y(x.v[1])} r={x.w === pick ? 7 : 5} fill={x.w === pick ? "#ffffff" : "#a3a3a3"} />
            <text x={X(x.v[0]) + (x.left ? -9 : 9)} y={Y(x.v[1]) + 4} textAnchor={x.left ? "end" : "start"} fill={x.w === pick ? "#ffffff" : "#a3a3a3"} fontSize="12">
              {x.w}
            </text>
          </g>
        ))}
      </Plot>
      <ol className="mt-3 grid gap-1.5 font-mono text-sm sm:grid-cols-2">
        {ranked.map((x) => (
          <li key={x.w} className="flex justify-between rounded-md border border-line px-3 py-1.5">
            <span>{x.w}</span>
            <span className="text-ink-muted">similarity {round(x.sim, 2)}</span>
          </li>
        ))}
      </ol>
      <Caption>
        Similarity here is the cosine: the dot product of two vectors divided by their lengths, from 1 (same direction) to −1 (opposite). These
        2-number vectors are set by hand; a real model learns hundreds of numbers per word.
      </Caption>
    </div>
  );
}
