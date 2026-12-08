"use client";

import { useState } from "react";
import { bestW, gradAt, lossAt, round } from "./math";
import { Caption, Plot, Readout, Readouts, Slider } from "./ui";

// Topic 1.4: loss against w is a bowl; the gradient is its slope.
export function LossBowl() {
  const [w, setW] = useState(3.2);
  const X = (v: number) => 40 + (v / 4) * 545;
  const maxLoss = lossAt(0);
  const Y = (l: number) => 230 - (l / maxLoss) * 210;

  let curve = "";
  for (let i = 0; i <= 200; i++) {
    const v = (i / 200) * 4;
    curve += `${i ? "L" : "M"}${X(v).toFixed(1)} ${Y(lossAt(v)).toFixed(1)}`;
  }
  const g = gradAt(w);
  const l = lossAt(w);
  // Tangent line: a short segment with the gradient as its slope.
  const dw = 0.35;
  const direction = Math.abs(g) < 0.5 ? "Nearly flat: you're at the bottom, so steps get tiny." : g > 0 ? "Slope is positive: loss rises to the right, so step w left (decrease it)." : "Slope is negative: loss falls to the right, so step w right (increase it).";

  return (
    <div>
      <Slider label="w" value={w} onChange={setW} min={0} max={4} step={0.05} format={(n) => n.toFixed(2)} />
      <Plot label={`Loss plotted against w as a bowl. At w = ${w.toFixed(2)} the gradient is ${round(g, 1)}.`}>
        <path d={curve} stroke="#a3a3a3" strokeWidth="2" fill="none" />
        <line x1={X(bestW)} y1="20" x2={X(bestW)} y2="230" stroke="#333333" strokeDasharray="4 4" />
        <line
          x1={X(w - dw)}
          y1={Y(l - g * dw)}
          x2={X(w + dw)}
          y2={Y(l + g * dw)}
          stroke="#ffffff"
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        <circle cx={X(w)} cy={Y(l)} r="7" fill="#ffffff" />
        <text x="585" y="250" textAnchor="end" fill="#a3a3a3" fontSize="11">w</text>
        <text x="46" y="24" fill="#a3a3a3" fontSize="11">loss</text>
        <text x={X(bestW) + 6} y="244" fill="#6b6b6b" fontSize="11">best w ≈ {round(bestW, 2)}</text>
      </Plot>
      <Readouts>
        <Readout label="loss" value={round(l, 2)} />
        <Readout label="gradient (slope)" value={round(g, 2)} />
      </Readouts>
      <Caption>{direction} The farther from the bottom, the steeper the slope.</Caption>
    </div>
  );
}
