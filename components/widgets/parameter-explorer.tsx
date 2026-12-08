"use client";

import { useId, useState } from "react";

const fmt = (n: number) => n.toLocaleString("en-US");

// Topic 1.2: drag the two parameters and watch the prediction move.
export function ParameterExplorer() {
  const [w, setW] = useState(2000);
  const [b, setB] = useState(50000);
  const [size, setSize] = useState(100);
  const ids = { w: useId(), b: useId(), size: useId() };
  const price = w * size + b;

  // Chart: price against size, from 0 to 200 square meters.
  const maxPrice = 4000 * 200 + 100000;
  const X = (s: number) => 40 + (s / 200) * 540;
  const Y = (p: number) => 200 - (p / maxPrice) * 180;

  const slider = (id: string, label: string, value: number, set: (n: number) => void, min: number, max: number, step: number) => (
    <div className="flex items-center gap-3">
      <label htmlFor={id} className="w-28 shrink-0 font-mono text-sm text-ink-soft">
        {label}
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => set(Number(e.target.value))}
        className="flex-1 accent-white"
      />
      <span className="w-20 text-right font-mono text-sm">{fmt(value)}</span>
    </div>
  );

  return (
    <div>
      <div className="flex flex-col gap-3">
        {slider(ids.w, "w (per m²)", w, setW, 0, 4000, 100)}
        {slider(ids.b, "b (base)", b, setB, 0, 100000, 5000)}
        {slider(ids.size, "size (m²)", size, setSize, 20, 200, 5)}
      </div>
      <p className="mb-0 mt-5 font-mono text-[15px]" aria-live="polite">
        price = {fmt(w)} × {fmt(size)} + {fmt(b)} = <strong className="text-ink">{fmt(price)}</strong>
      </p>
      <svg viewBox="0 0 600 220" className="mt-4 w-full" role="img" aria-label={`Predicted price against size. At ${size} square meters the price is ${fmt(price)}.`}>
        <path d="M40 200H580M40 20V200" stroke="#333333" fill="none" />
        <path d={`M${X(0)} ${Y(b)}L${X(200)} ${Y(w * 200 + b)}`} stroke="#ffffff" strokeWidth="2.5" fill="none" />
        <circle cx={X(size)} cy={Y(price)} r="6" fill="#ffffff" />
        <text x="580" y="215" textAnchor="end" fill="#a3a3a3" fontSize="11">size (m²)</text>
        <text x="44" y="16" fill="#a3a3a3" fontSize="11">price</text>
      </svg>
      <p className="mb-0 mt-2 text-sm text-ink-muted">
        <span className="font-mono">w</span> sets how steep the line is, and <span className="font-mono">b</span> lifts the whole line up or down. Training finds the values that fit real house prices.
      </p>
    </div>
  );
}
