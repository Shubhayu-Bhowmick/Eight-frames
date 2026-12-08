"use client";

import { useMemo, useState } from "react";
import { mean, noise, round, seeded } from "./math";
import { Caption, Plot, Readout, Readouts, Slider } from "./ui";

type Family = "line" | "tree" | "knn";
type Pt = { x: number; y: number };

// Topic 1.8: three model families on the same data. Each is just a
// different shape of function filling the "model" slot.

function fitLine(pts: Pt[]) {
  const mx = mean(pts.map((p) => p.x));
  const my = mean(pts.map((p) => p.y));
  const w = pts.reduce((a, p) => a + (p.x - mx) * (p.y - my), 0) / pts.reduce((a, p) => a + (p.x - mx) ** 2, 0);
  return (x: number) => my + w * (x - mx);
}

// A regression tree: split where it lowers the squared error most.
function fitTree(pts: Pt[], depth: number): (x: number) => number {
  const avg = mean(pts.map((p) => p.y));
  if (depth === 0 || pts.length < 4) return () => avg;
  const sorted = [...pts].sort((a, b) => a.x - b.x);
  let best = { err: Infinity, split: 0 };
  for (let i = 2; i < sorted.length - 1; i++) {
    const left = sorted.slice(0, i);
    const right = sorted.slice(i);
    const sse = (s: Pt[]) => {
      const m = mean(s.map((p) => p.y));
      return s.reduce((a, p) => a + (p.y - m) ** 2, 0);
    };
    const err = sse(left) + sse(right);
    if (err < best.err) best = { err, split: (sorted[i - 1].x + sorted[i].x) / 2 };
  }
  const l = fitTree(sorted.filter((p) => p.x < best.split), depth - 1);
  const r = fitTree(sorted.filter((p) => p.x >= best.split), depth - 1);
  return (x) => (x < best.split ? l(x) : r(x));
}

function fitKnn(pts: Pt[], k: number) {
  return (x: number) => mean([...pts].sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x)).slice(0, k).map((p) => p.y));
}

export function ModelFamilies() {
  const pts = useMemo(() => {
    const rand = seeded(5);
    return Array.from({ length: 30 }, () => {
      const x = rand() * 10;
      return { x, y: (x < 4 ? 2 + 0.3 * x : x < 7 ? 6 : 6 - 0.8 * (x - 7)) + noise(rand, 0.9) };
    });
  }, []);
  const [family, setFamily] = useState<Family>("line");
  const [depth, setDepth] = useState(2);
  const [k, setK] = useState(5);

  const model = family === "line" ? fitLine(pts) : family === "tree" ? fitTree(pts, depth) : fitKnn(pts, k);
  const trainErr = mean(pts.map((p) => (model(p.x) - p.y) ** 2));

  const X = (x: number) => 40 + (x / 10) * 545;
  const Y = (y: number) => 230 - (y / 9) * 210;
  let curve = "";
  for (let i = 0; i <= 400; i++) {
    const x = (i / 400) * 10;
    curve += `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(Math.max(0, Math.min(9, model(x)))).toFixed(1)}`;
  }

  const blurb = {
    line: "A straight line: one slope, one intercept. Simple and easy to explain, but it can't bend.",
    tree: "A decision tree: a chain of yes/no questions like \"is x < 4?\". Each extra level of depth adds more steps.",
    knn: "k-nearest neighbors: predict the average of the k closest known points. Small k follows the noise; large k smooths it out.",
  }[family];

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Model family">
        {(
          [
            ["line", "Linear regression"],
            ["tree", "Decision tree"],
            ["knn", "k-nearest neighbors"],
          ] as [Family, string][]
        ).map(([f, label]) => (
          <button
            key={f}
            type="button"
            aria-pressed={family === f}
            onClick={() => setFamily(f)}
            className={`min-h-10 rounded-lg px-4 text-sm font-medium ${
              family === f ? "bg-accent text-on-accent" : "border border-line-strong text-ink hover:border-ink-muted"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {family === "tree" && (
        <div className="mt-3">
          <Slider label="tree depth" value={depth} onChange={setDepth} min={1} max={4} step={1} />
        </div>
      )}
      {family === "knn" && (
        <div className="mt-3">
          <Slider label="k neighbors" value={k} onChange={setK} min={1} max={15} step={1} />
        </div>
      )}
      <Plot label={`${family} model fitted to 30 points, training error ${round(trainErr, 2)}.`}>
        {pts.map((p, i) => (
          <circle key={i} cx={X(p.x)} cy={Y(p.y)} r="4" fill="#a3a3a3" />
        ))}
        <path d={curve} stroke="#ffffff" strokeWidth="2.5" fill="none" />
      </Plot>
      <Readouts>
        <Readout label="training error" value={round(trainErr, 2)} />
      </Readouts>
      <Caption>{blurb}</Caption>
    </div>
  );
}
