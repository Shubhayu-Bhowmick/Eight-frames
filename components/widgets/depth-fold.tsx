"use client";

import { useState } from "react";
import { Caption, Plot } from "./ui";

// Topic 2.4: each layer folds the curve it receives, so bends multiply with depth.
// One layer computes p = ReLU(u), q = ReLU(u − 0.5), and passes on 2p − 4q:
// a "tent" that goes up then down on [0, 1].
const layer = (u: number) => 2 * Math.max(0, u) - 4 * Math.max(0, u - 0.5);

export function DepthFold() {
  const [depth, setDepth] = useState(1);
  const X = (v: number) => 40 + v * 545;
  const Y = (v: number) => 225 - v * 200;
  let curve = "";
  for (let i = 0; i <= 600; i++) {
    let v = i / 600;
    const x = v;
    for (let k = 0; k < depth; k++) v = layer(v);
    curve += `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(v).toFixed(1)}`;
  }
  const peaks = 2 ** (depth - 1);
  const neurons = depth * 2;

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Number of layers">
        {[1, 2, 3, 4].map((d) => (
          <button
            key={d}
            type="button"
            aria-pressed={depth === d}
            onClick={() => setDepth(d)}
            className={`min-h-10 rounded-lg px-4 text-sm font-medium ${
              depth === d ? "bg-accent text-on-accent" : "border border-line-strong text-ink hover:border-ink-muted"
            }`}
          >
            {d} {d === 1 ? "layer" : "layers"}
          </button>
        ))}
      </div>
      <Plot label={`After ${depth} layers the curve has ${peaks} peaks, using ${neurons} neurons.`}>
        <path d={curve} stroke="#ffffff" strokeWidth="2.5" fill="none" />
        <text x="585" y="250" textAnchor="end" fill="#a3a3a3" fontSize="11">input from 0 to 1</text>
      </Plot>
      <p className="mb-0 mt-2 font-mono text-sm text-ink-soft" aria-live="polite">
        {depth} {depth === 1 ? "layer" : "layers"} · {neurons} neurons · {peaks} {peaks === 1 ? "peak" : "peaks"}
      </p>
      <Caption>
        Every layer has the same two neurons. Adding a layer doubles the peaks, while adding neurons side by side to one layer only adds
        bends one at a time. Depth multiplies; width adds.
      </Caption>
    </div>
  );
}
