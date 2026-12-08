"use client";

import { useMemo, useState } from "react";
import { seeded } from "./math";
import { Caption, Readout, Readouts, Slider } from "./ui";

// Topic 7.5: with few questions, the score itself is noisy.
export function EvalNoise() {
  const [n, setN] = useState(10);
  const [p, setP] = useState(0.8);
  const margin = 1.96 * Math.sqrt((p * (1 - p)) / n);
  const runs = useMemo(() => {
    const rand = seeded(42);
    return Array.from({ length: 30 }, () => {
      let right = 0;
      for (let i = 0; i < n; i++) if (rand() < p) right++;
      return right / n;
    });
  }, [n, p]);
  const X = (v: number) => 30 + v * 540;

  return (
    <div>
      <div className="grid gap-2.5">
        <Slider label="questions" value={n} onChange={setN} min={10} max={500} step={10} />
        <Slider label="true accuracy" value={p} onChange={setP} min={0.5} max={0.95} step={0.05} format={(v) => `${Math.round(v * 100)}%`} />
      </div>
      <svg viewBox="0 0 600 110" className="mt-4 w-full" role="img" aria-label={`30 repeated evals of ${n} questions.`}>
        <line x1="30" y1="60" x2="570" y2="60" stroke="#333333" />
        <rect x={X(Math.max(0, p - margin))} y="45" width={X(Math.min(1, p + margin)) - X(Math.max(0, p - margin))} height="30" fill="#262626" />
        <line x1={X(p)} y1="35" x2={X(p)} y2="85" stroke="#ffffff" strokeDasharray="3 3" />
        {runs.map((v, i) => (
          <circle key={i} cx={X(v)} cy={52 + (i % 4) * 5} r="3.5" fill="#a3a3a3" />
        ))}
        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <text key={t} x={X(t)} y="104" textAnchor="middle" fill="#6b6b6b" fontSize="11">
            {t * 100}%
          </text>
        ))}
      </svg>
      <Readouts>
        <Readout label="typical range (95%)" value={`${Math.max(0, Math.round((p - margin) * 100))}% to ${Math.min(100, Math.round((p + margin) * 100))}%`} />
        <Readout label="± margin" value={`${Math.round(margin * 100)} points`} />
      </Readouts>
      <Caption>
        Each dot is the same system scored on a fresh set of {n} questions. With 10 questions, a true 80% often scores anywhere from about 55% to
        100%, so a 1-point win means nothing. More questions shrink the spread, with the square root of n.
      </Caption>
    </div>
  );
}
