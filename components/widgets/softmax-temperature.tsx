"use client";

import { useState } from "react";
import { round } from "./math";
import { Caption, Slider } from "./ui";

// Topic 3.3: scores (logits) are divided by the temperature, then softmax
// turns them into probabilities that add up to 1.
export const nextAfterDue = [
  { w: "30", score: 2.0 },
  { w: "45", score: 1.6 },
  { w: "60", score: 1.0 },
  { w: "the", score: 0.2 },
  { w: "banana", score: -2.0 },
];

export const softmaxT = (scores: number[], t: number) => {
  const exps = scores.map((s) => Math.exp(s / t));
  const total = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / total);
};

export function SoftmaxTemperature() {
  const [t, setT] = useState(1);
  const probs = softmaxT(
    nextAfterDue.map((o) => o.score),
    t,
  );
  return (
    <div>
      <p className="mb-3 mt-0 font-mono text-sm text-ink-soft">“Payment is due within …”</p>
      <Slider label="temperature" value={t} onChange={setT} min={0.1} max={2} step={0.1} format={(n) => n.toFixed(1)} />
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[440px] border-collapse font-mono text-sm">
          <thead>
            <tr className="text-xs text-ink-muted">
              <th className="border-b border-line px-2 py-1.5 text-left font-normal">next token</th>
              <th className="border-b border-line px-2 py-1.5 text-left font-normal">score</th>
              <th className="border-b border-line px-2 py-1.5 text-left font-normal">score ÷ {t.toFixed(1)}</th>
              <th className="border-b border-line px-2 py-1.5 text-left font-normal">probability</th>
            </tr>
          </thead>
          <tbody>
            {nextAfterDue.map((o, i) => (
              <tr key={o.w}>
                <td className="border-b border-line px-2 py-1.5">{o.w}</td>
                <td className="border-b border-line px-2 py-1.5 text-ink-muted">{o.score}</td>
                <td className="border-b border-line px-2 py-1.5 text-ink-muted">{round(o.score / t, 2)}</td>
                <td className="border-b border-line px-2 py-1.5">
                  <span className="mr-2 inline-block h-2.5 rounded-sm bg-accent align-middle" style={{ width: `${probs[i] * 140}px` }} />
                  {round(probs[i], 3)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Caption>
        {t < 0.5
          ? "Low temperature: the top token takes almost everything, so output is predictable and repetitive."
          : t > 1.4
            ? "High temperature: the scores are squashed together, so even “banana” gets a real chance."
            : "Temperature 1 keeps the model's own probabilities. Lower makes it more certain; higher makes it more random."}
      </Caption>
    </div>
  );
}
