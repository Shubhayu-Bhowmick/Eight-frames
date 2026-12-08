"use client";

import { useState } from "react";
import { round } from "./math";
import { Caption, Plot, Slider } from "./ui";

const act = (v: number, on: boolean) => (on ? Math.max(0, v) : v);
const net = (x: number, on: boolean) => 1 * act(1 * x + 0, on) - 2 * act(1 * x - 1, on);

// Topic 2.2: two neurons and an output. With ReLU the line bends; without, it stays straight.
export function ReluBend() {
  const [x, setX] = useState(0.5);
  const [on, setOn] = useState(true);
  const h1 = act(x, on);
  const h2 = act(x - 1, on);
  const y = h1 - 2 * h2;
  const X = (v: number) => 40 + ((v + 2) / 5) * 545;
  const Y = (v: number) => 125 - v * 32;
  let curve = "";
  for (let i = 0; i <= 200; i++) {
    const v = -2 + (i / 200) * 5;
    curve += `${i ? "L" : "M"}${X(v).toFixed(1)} ${Y(net(v, on)).toFixed(1)}`;
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-4">
        <div className="min-w-60 flex-1">
          <Slider label="input x" value={x} onChange={setX} min={-2} max={3} step={0.25} />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} className="h-4 w-4 accent-white" />
          ReLU on
        </label>
      </div>
      <div className="mt-4 grid gap-2 font-mono text-sm sm:grid-cols-3">
        <div className="rounded-lg border border-line px-3 py-2">
          neuron 1: w=1 · x + b=0 = {round(x, 2)}
          {on && <> → ReLU → {round(h1, 2)}</>}
        </div>
        <div className="rounded-lg border border-line px-3 py-2">
          neuron 2: w=1 · x + b=−1 = {round(x - 1, 2)}
          {on && <> → ReLU → {round(h2, 2)}</>}
        </div>
        <div className="rounded-lg border border-accent px-3 py-2">
          output: w=1 · {round(h1, 2)} + w=−2 · {round(h2, 2)} = {round(y, 2)}
        </div>
      </div>
      <Plot label={on ? "Output bends twice: flat, up, then down." : "Without ReLU the output is the straight line y = 2 − x."}>
        <line x1="40" y1={Y(0)} x2="585" y2={Y(0)} stroke="#262626" />
        <path d={curve} stroke="#ffffff" strokeWidth="2.5" fill="none" />
        <circle cx={X(x)} cy={Y(y)} r="6" fill="#ffffff" />
        <text x="585" y="250" textAnchor="end" fill="#a3a3a3" fontSize="11">input x from −2 to 3</text>
      </Plot>
      <Caption>
        {on
          ? "Each ReLU neuron switches on at one point, which puts a corner in the output: neuron 1 at x = 0, neuron 2 at x = 1."
          : "Without the bend, a weighted sum of weighted sums is still one weighted sum: the whole network collapses to y = 2 − x."}
      </Caption>
    </div>
  );
}
