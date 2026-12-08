"use client";

import { useState } from "react";
import { bowlData, lossAt, round } from "./math";
import { Caption, Plot, Readout, Readouts, Slider } from "./ui";

// Topic 1.3: each error is a gap; squaring makes big gaps count far more.
export function LossBars() {
  const [w, setW] = useState(1.2);
  const { xs, ys } = bowlData;
  const X = (x: number) => 40 + x * 90;
  const Y = (y: number) => 230 - y * 14;
  const errors = xs.map((x, i) => w * x - ys[i]);
  const sq = errors.map((e) => e * e);
  const maxSq = 110;

  return (
    <div>
      <Slider label="w (slope)" value={w} onChange={setW} min={0} max={4} step={0.1} format={(n) => n.toFixed(1)} />
      <Plot label={`Line y = ${w.toFixed(1)}x through five points, with the error of each point drawn as a gap.`}>
        <line x1={X(0)} y1={Y(0)} x2={X(6)} y2={Y(6 * w)} stroke="#ffffff" strokeWidth="2.5" />
        {xs.map((x, i) => (
          <g key={x}>
            <line x1={X(x)} y1={Y(ys[i])} x2={X(x)} y2={Y(w * x)} stroke="#a3a3a3" strokeDasharray="4 3" />
            <circle cx={X(x)} cy={Y(ys[i])} r="6" fill="#ffffff" />
          </g>
        ))}
        <text x="585" y="250" textAnchor="end" fill="#a3a3a3" fontSize="11">x</text>
        <text x="46" y="24" fill="#a3a3a3" fontSize="11">y (dashed = error)</text>
      </Plot>
      <svg viewBox="0 0 600 120" className="mt-2 w-full" role="img" aria-label="Squared error for each point as a bar.">
        {sq.map((s, i) => {
          const h = Math.min(s / maxSq, 1) * 80;
          const x = 70 + i * 105;
          return (
            <g key={i}>
              <rect x={x} y={95 - h} width="60" height={h} fill="#ffffff" rx="3" />
              <text x={x + 30} y="112" textAnchor="middle" fill="#a3a3a3" fontSize="11">
                {round(errors[i], 1)}² = {round(s, 1)}
              </text>
            </g>
          );
        })}
      </svg>
      <Readouts>
        <Readout label="loss (mean squared error)" value={round(lossAt(w), 2)} />
        <Readout label="biggest single error²" value={round(Math.max(...sq), 1)} />
      </Readouts>
      <Caption>Drag the slope until the loss is as small as you can make it. Notice how one big gap dominates the total.</Caption>
    </div>
  );
}
