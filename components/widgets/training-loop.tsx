"use client";

import { useEffect, useMemo, useState } from "react";
import { mean, noise, round, seeded } from "./math";
import { Caption, Plot, Readout, Readouts, WidgetButton } from "./ui";

const phases = ["Predict", "Measure the loss", "Compute gradients", "Step downhill"];

// Topic 1.6: the whole loop, fitting a line with two parameters.
export function TrainingLoop() {
  const data = useMemo(() => {
    const rand = seeded(7);
    const xs = Array.from({ length: 24 }, () => rand() * 2 - 1);
    return { xs, ys: xs.map((x) => 3 * x + 2 + noise(rand, 0.6)) };
  }, []);
  const [params, setParams] = useState({ w: 0, b: 0, step: 0 });
  const [playing, setPlaying] = useState(false);
  const lr = 0.1;

  const stepOnce = (p: typeof params) => {
    const err = data.xs.map((x, i) => p.w * x + p.b - data.ys[i]);
    return {
      w: p.w - lr * mean(err.map((e, i) => 2 * e * data.xs[i])),
      b: p.b - lr * mean(err.map((e) => 2 * e)),
      step: p.step + 1,
    };
  };

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setParams((p) => (p.step >= 150 ? p : stepOnce(p))), 120);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  const loss = mean(data.xs.map((x, i) => (params.w * x + params.b - data.ys[i]) ** 2));
  const X = (x: number) => 40 + ((x + 1) / 2) * 545;
  const Y = (y: number) => 230 - ((y + 2) / 8) * 210;

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <WidgetButton onClick={() => setPlaying((v) => !v)} primary>
          {playing ? "Pause" : "Play"}
        </WidgetButton>
        <WidgetButton onClick={() => setParams((p) => stepOnce(p))}>One step</WidgetButton>
        <WidgetButton
          onClick={() => {
            setPlaying(false);
            setParams({ w: 0, b: 0, step: 0 });
          }}
        >
          Reset
        </WidgetButton>
      </div>
      <ol className="mt-4 flex flex-wrap gap-2" aria-label="The four steps of every round">
        {phases.map((ph, i) => (
          <li
            key={ph}
            className="rounded-full border border-line-strong px-3 py-1.5 font-mono text-xs text-ink-soft"
          >
            {i + 1}. {ph}
          </li>
        ))}
      </ol>
      <Plot label={`A line fitting 24 points. After ${params.step} steps, w is ${round(params.w, 2)} and b is ${round(params.b, 2)}.`}>
        {data.xs.map((x, i) => (
          <circle key={i} cx={X(x)} cy={Y(data.ys[i])} r="4" fill="#a3a3a3" />
        ))}
        <line x1={X(-1)} y1={Y(-params.w + params.b)} x2={X(1)} y2={Y(params.w + params.b)} stroke="#ffffff" strokeWidth="2.5" />
      </Plot>
      <Readouts>
        <Readout label="steps" value={params.step} />
        <Readout label="loss" value={round(loss, 3)} />
        <Readout label="w (hidden rule: 3)" value={round(params.w, 2)} />
        <Readout label="b (hidden rule: 2)" value={round(params.b, 2)} />
      </Readouts>
      <Caption>Each round runs the same four steps. The model never sees the hidden rule y = 3x + 2; it only sees the points.</Caption>
    </div>
  );
}
