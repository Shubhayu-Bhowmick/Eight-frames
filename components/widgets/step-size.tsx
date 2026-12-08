"use client";

import { useState } from "react";
import { bestW, gradAt, lossAt, round } from "./math";
import { Caption, Plot, Readout, Readouts, Slider, WidgetButton } from "./ui";

// Topic 1.5: the learning rate decides whether training converges,
// crawls, or blows up.
export function StepSize() {
  const [lr, setLr] = useState(0.03);
  const [path, setPath] = useState<number[]>([0.2]);

  const step = () => setPath((p) => (p.length > 40 ? p : [...p, p[p.length - 1] - lr * gradAt(p[p.length - 1])]));
  const run = () =>
    setPath((p) => {
      const out = [...p];
      for (let i = 0; i < 12 && out.length <= 40; i++) out.push(out[out.length - 1] - lr * gradAt(out[out.length - 1]));
      return out;
    });
  const reset = (nextLr = lr) => {
    setLr(nextLr);
    setPath([0.2]);
  };

  const w = path[path.length - 1];
  const lo = -2;
  const hi = 6;
  const X = (v: number) => 40 + ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * 545;
  const maxLoss = lossAt(hi);
  const Y = (l: number) => 230 - (Math.min(l, maxLoss) / maxLoss) * 210;
  let curve = "";
  for (let i = 0; i <= 200; i++) {
    const v = lo + (i / 200) * (hi - lo);
    curve += `${i ? "L" : "M"}${X(v).toFixed(1)} ${Y(lossAt(v)).toFixed(1)}`;
  }

  const off = Math.abs(w - bestW);
  const status =
    !Number.isFinite(w) || off > 10
      ? "Diverging: every step overshoots by more than the last."
      : path.length < 3
        ? "Press Step or Run to start training."
        : off < 0.02
          ? `Converged in ${path.length - 1} steps.`
          : Math.abs(path[path.length - 1] - path[path.length - 2]) > off * 0.5 && off > 0.3
            ? "Bouncing around the bottom: the steps are large."
            : "Still creeping toward the bottom.";

  return (
    <div>
      <Slider label="learning rate" value={lr} onChange={(n) => reset(n)} min={0.005} max={0.1} step={0.005} format={(n) => n.toFixed(3)} />
      <div className="mt-3 flex flex-wrap gap-2">
        <WidgetButton onClick={step} primary>
          Step
        </WidgetButton>
        <WidgetButton onClick={run}>Run 12 steps</WidgetButton>
        <WidgetButton onClick={() => reset()}>Reset</WidgetButton>
      </div>
      <Plot label={`Gradient descent steps on the loss bowl with learning rate ${lr}. ${status}`}>
        <path d={curve} stroke="#6b6b6b" strokeWidth="2" fill="none" />
        <polyline
          points={path.map((v) => `${X(v).toFixed(1)},${Y(lossAt(v)).toFixed(1)}`).join(" ")}
          stroke="#ffffff"
          strokeWidth="1.5"
          fill="none"
        />
        {path.map((v, i) => (
          <circle key={i} cx={X(v)} cy={Y(lossAt(v))} r={i === path.length - 1 ? 6 : 3} fill="#ffffff" />
        ))}
        <text x="585" y="250" textAnchor="end" fill="#a3a3a3" fontSize="11">w</text>
        <text x="46" y="24" fill="#a3a3a3" fontSize="11">loss</text>
      </Plot>
      <Readouts>
        <Readout label="steps" value={path.length - 1} />
        <Readout label="w now" value={Number.isFinite(w) && Math.abs(w) < 1e4 ? round(w, 3) : "∞"} />
        <Readout label="loss now" value={Number.isFinite(lossAt(w)) && lossAt(w) < 1e6 ? round(lossAt(w), 3) : "huge"} />
      </Readouts>
      <Caption>
        {status} Try 0.005 (slow), 0.03 (smooth), 0.085 (bouncy), and 0.1 (diverges).
      </Caption>
    </div>
  );
}
