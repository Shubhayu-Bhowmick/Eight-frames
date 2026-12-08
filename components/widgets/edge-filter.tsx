"use client";

import { useState } from "react";
import { WidgetButton } from "./ui";

// Topic 2.7: a 3×3 filter slides over a 6×6 image and paints a feature map.
const image = [
  [0, 0, 0, 9, 9, 9],
  [0, 0, 0, 9, 9, 9],
  [0, 0, 0, 9, 9, 9],
  [0, 0, 0, 9, 9, 9],
  [9, 9, 9, 9, 9, 9],
  [9, 9, 9, 9, 9, 9],
];

const filters = {
  "vertical edge": [
    [-1, 0, 1],
    [-1, 0, 1],
    [-1, 0, 1],
  ],
  "horizontal edge": [
    [-1, -1, -1],
    [0, 0, 0],
    [1, 1, 1],
  ],
} as const;
type FilterName = keyof typeof filters;

const shade = (v: number, max: number) => {
  const t = Math.max(0, Math.min(1, v / max));
  const g = Math.round(26 + t * 229);
  return `rgb(${g},${g},${g})`;
};

export function EdgeFilter() {
  const [name, setName] = useState<FilterName>("vertical edge");
  const [pos, setPos] = useState(0); // 0..16, which window
  const f = filters[name];
  const cell = (r: number, c: number) => {
    let s = 0;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s += f[i][j] * image[r + i][c + j];
    return s;
  };
  const r0 = Math.floor(pos / 4);
  const c0 = pos % 4;
  const current = cell(r0, c0);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(filters) as FilterName[]).map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={name === n}
            onClick={() => {
              setName(n);
              setPos(0);
            }}
            className={`min-h-10 rounded-lg px-4 text-sm font-medium ${
              name === n ? "bg-accent text-on-accent" : "border border-line-strong text-ink hover:border-ink-muted"
            }`}
          >
            {n} filter
          </button>
        ))}
        <WidgetButton onClick={() => setPos((p) => (p + 1) % 16)}>
          Slide →
        </WidgetButton>
        <WidgetButton onClick={() => setPos(15)}>Finish</WidgetButton>
      </div>
      <div className="mt-5 flex flex-wrap items-start gap-8">
        <figure className="m-0">
          <figcaption className="mb-2 font-mono text-xs text-ink-muted">IMAGE (0 dark, 9 bright)</figcaption>
          <div className="grid w-fit grid-cols-6 gap-0.5">
            {image.flatMap((row, r) =>
              row.map((v, c) => {
                const inWin = r >= r0 && r < r0 + 3 && c >= c0 && c < c0 + 3;
                return (
                  <span
                    key={`${r}-${c}`}
                    className={`flex h-9 w-9 items-center justify-center font-mono text-xs ${inWin ? "outline outline-2 outline-white" : ""}`}
                    style={{ background: shade(v, 9), color: v > 4 ? "#000" : "#a3a3a3" }}
                  >
                    {v}
                  </span>
                );
              }),
            )}
          </div>
        </figure>
        <figure className="m-0">
          <figcaption className="mb-2 font-mono text-xs text-ink-muted">FILTER (9 weights, reused everywhere)</figcaption>
          <div className="grid w-fit grid-cols-3 gap-0.5">
            {f.flatMap((row, i) =>
              row.map((v, j) => (
                <span key={`${i}-${j}`} className="flex h-9 w-9 items-center justify-center rounded-sm border border-line font-mono text-sm">
                  {v}
                </span>
              )),
            )}
          </div>
        </figure>
        <figure className="m-0">
          <figcaption className="mb-2 font-mono text-xs text-ink-muted">FEATURE MAP</figcaption>
          <div className="grid w-fit grid-cols-4 gap-0.5">
            {Array.from({ length: 16 }, (_, k) => {
              const v = cell(Math.floor(k / 4), k % 4);
              const shown = k <= pos;
              return (
                <span
                  key={k}
                  className={`flex h-9 w-9 items-center justify-center font-mono text-xs ${k === pos ? "outline outline-2 outline-white" : ""}`}
                  style={{ background: shown ? shade(Math.abs(v), 27) : "#111111", color: shown && Math.abs(v) > 13 ? "#000" : "#a3a3a3" }}
                >
                  {shown ? v : ""}
                </span>
              );
            })}
          </div>
        </figure>
      </div>
      <p className="mb-0 mt-4 font-mono text-sm text-ink-soft" aria-live="polite">
        window at row {r0 + 1}, column {c0 + 1}: weighted sum = {current}
      </p>
      <p className="mb-0 mt-3 text-sm leading-relaxed text-ink-muted">
        Bright cells in the feature map mark where the filter&apos;s pattern appears. The same 9 weights slide everywhere, so a pattern learned once
        is found anywhere in the image.
      </p>
    </div>
  );
}
