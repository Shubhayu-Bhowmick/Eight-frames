"use client";

import { useState } from "react";
import { round } from "./math";
import { Caption, Readout, Readouts, Slider } from "./ui";

// Topic 2.1: one neuron, every number visible. Weights on arrows, bias in the box.
export function Neuron() {
  const [x1, setX1] = useState(3);
  const [x2, setX2] = useState(4);
  const [w1, setW1] = useState(2);
  const [w2, setW2] = useState(-1);
  const [b, setB] = useState(1);
  const z = w1 * x1 + w2 * x2 + b;
  const out = Math.max(0, z);

  return (
    <div>
      <div className="grid gap-2.5 sm:grid-cols-2">
        <Slider label="input x₁" value={x1} onChange={setX1} min={-5} max={5} step={1} />
        <Slider label="weight w₁" value={w1} onChange={setW1} min={-3} max={3} step={0.5} />
        <Slider label="input x₂" value={x2} onChange={setX2} min={-5} max={5} step={1} />
        <Slider label="weight w₂" value={w2} onChange={setW2} min={-3} max={3} step={0.5} />
        <Slider label="bias b" value={b} onChange={setB} min={-5} max={5} step={1} />
      </div>
      <svg viewBox="0 0 600 200" className="mt-4 w-full" role="img" aria-label={`Neuron: ${w1} times ${x1} plus ${w2} times ${x2} plus ${b} equals ${z}, after ReLU ${out}.`}>
        <defs>
          <marker id="nArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0L10 5L0 10z" fill="#a3a3a3" />
          </marker>
        </defs>
        {[
          { y: 50, x: x1, w: w1, label: "x₁" },
          { y: 150, x: x2, w: w2, label: "x₂" },
        ].map((inp) => (
          <g key={inp.label}>
            <rect x="20" y={inp.y - 22} width="80" height="44" rx="8" fill="none" stroke="#333333" />
            <text x="60" y={inp.y + 5} textAnchor="middle" fill="#f5f5f5" fontSize="15">
              {inp.label} = {inp.x}
            </text>
            <line x1="100" y1={inp.y} x2="248" y2="100" stroke="#a3a3a3" markerEnd="url(#nArrow)" />
            <text x="160" y={inp.y < 100 ? inp.y + 4 : inp.y + 6} textAnchor="middle" fill="#ffffff" fontSize="13">
              w = {inp.w}
            </text>
          </g>
        ))}
        <rect x="250" y="55" width="150" height="90" rx="10" fill="#111111" stroke="#ffffff" />
        <text x="325" y="82" textAnchor="middle" fill="#a3a3a3" fontSize="12">
          sum + bias (b = {b})
        </text>
        <text x="325" y="106" textAnchor="middle" fill="#f5f5f5" fontSize="15">
          z = {round(z, 2)}
        </text>
        <text x="325" y="130" textAnchor="middle" fill="#a3a3a3" fontSize="12">
          ReLU(z) = {round(out, 2)}
        </text>
        <line x1="400" y1="100" x2="478" y2="100" stroke="#a3a3a3" markerEnd="url(#nArrow)" />
        <rect x="480" y="78" width="100" height="44" rx="8" fill="none" stroke="#333333" />
        <text x="530" y="105" textAnchor="middle" fill="#ffffff" fontSize="15">
          out = {round(out, 2)}
        </text>
      </svg>
      <p className="mb-0 mt-2 font-mono text-sm text-ink-soft">
        z = {w1}×{x1} + ({w2})×{x2} + {b} = {round(z, 2)} → ReLU → {round(out, 2)}
      </p>
      <Readouts>
        <Readout label="weighted sum + bias" value={round(z, 2)} />
        <Readout label="output after ReLU" value={round(out, 2)} />
      </Readouts>
      <Caption>Make the sum negative and watch ReLU clamp the output to 0. Training adjusts the weights and bias; the inputs come from the data.</Caption>
    </div>
  );
}
