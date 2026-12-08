"use client";

import { useMemo, useState } from "react";
import { mean, noise, polyfit, polyval, round, seeded } from "./math";
import { Caption, Plot, Readout, Readouts, Slider } from "./ui";

// Topic 1.7: more flexible curves fit the training points better,
// but past a point they get worse on points they never saw.
export function Overfitting() {
  const data = useMemo(() => {
    const rand = seeded(39);
    const xs = Array.from({ length: 12 }, (_, i) => -1 + (2 * i) / 11);
    const ys = xs.map((x) => Math.sin(2.5 * x) + noise(rand, 0.3));
    const test = new Set([1, 4, 8, 10]);
    return {
      train: xs.map((x, i) => ({ x, y: ys[i] })).filter((_, i) => !test.has(i)),
      test: xs.map((x, i) => ({ x, y: ys[i] })).filter((_, i) => test.has(i)),
    };
  }, []);
  const [degree, setDegree] = useState(1);

  const c = polyfit(data.train.map((p) => p.x), data.train.map((p) => p.y), degree);
  const err = (pts: { x: number; y: number }[]) => mean(pts.map((p) => (polyval(c, p.x) - p.y) ** 2));
  const trainErr = err(data.train);
  const testErr = err(data.test);

  const X = (x: number) => 40 + ((x + 1.05) / 2.1) * 545;
  const Y = (y: number) => 125 - y * 70;
  let curve = "";
  for (let i = 0; i <= 300; i++) {
    const x = -1.02 + (i / 300) * 2.04;
    const y = Math.max(-1.5, Math.min(1.5, polyval(c, x)));
    curve += `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`;
  }
  const verdict =
    degree <= 2
      ? "Too simple: it misses the curve, so both errors are high (underfitting)."
      : degree >= 5 && testErr > trainErr * 2
        ? "Too flexible: training error keeps falling, but test error rises because the curve bends through the noise (overfitting)."
        : "A good fit: low error on both sets.";

  return (
    <div>
      <Slider label="curve flexibility" value={degree} onChange={setDegree} min={1} max={7} step={1} format={(n) => `degree ${n}`} />
      <Plot label={`A degree ${degree} curve. Training error ${round(trainErr, 3)}, test error ${round(testErr, 3)}.`}>
        <path d={curve} stroke="#ffffff" strokeWidth="2.5" fill="none" />
        {data.train.map((p, i) => (
          <circle key={`tr${i}`} cx={X(p.x)} cy={Y(p.y)} r="6" fill="#ffffff" />
        ))}
        {data.test.map((p, i) => (
          <circle key={`te${i}`} cx={X(p.x)} cy={Y(p.y)} r="6" fill="#000000" stroke="#ffffff" strokeWidth="2" />
        ))}
        <circle cx="60" cy="250" r="5" fill="#ffffff" />
        <text x="72" y="254" fill="#a3a3a3" fontSize="11">training points (the model sees these)</text>
        <circle cx="330" cy="250" r="5" fill="#000000" stroke="#ffffff" strokeWidth="2" />
        <text x="342" y="254" fill="#a3a3a3" fontSize="11">test points (kept hidden)</text>
      </Plot>
      <Readouts>
        <Readout label="training error" value={round(trainErr, 3)} />
        <Readout label="test error" value={round(testErr, 3)} />
      </Readouts>
      <Caption>{verdict} Judge a model by its test error, never by its training error alone.</Caption>
    </div>
  );
}
