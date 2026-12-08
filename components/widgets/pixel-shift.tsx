"use client";

import { useState } from "react";
import { WidgetButton } from "./ui";

// Topic 1.10: move the same shape by one pixel and the numbers a
// classical model sees change, even though the shape is identical.
const SIZE = 6;
const base = [
  "......",
  ".####.",
  "...#..",
  "...#..",
  "...#..",
  "......",
];

function render(shift: number): number[] {
  const out: number[] = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const src = c - shift;
      out.push(src >= 0 && src < SIZE && base[r][src] === "#" ? 1 : 0);
    }
  }
  return out;
}

export function PixelShift() {
  const [shift, setShift] = useState(0);
  const original = render(0);
  const pixels = render(shift);
  const changed = pixels.filter((v, i) => v !== original[i]).length;

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <WidgetButton onClick={() => setShift((s) => Math.max(-1, s - 1))}>← Move left</WidgetButton>
        <WidgetButton onClick={() => setShift((s) => Math.min(1, s + 1))}>Move right →</WidgetButton>
        <WidgetButton onClick={() => setShift(0)}>Reset</WidgetButton>
      </div>
      <div className="mt-5 flex flex-wrap items-start gap-8">
        <div
          className="grid gap-1"
          style={{ gridTemplateColumns: `repeat(${SIZE}, 28px)` }}
          role="img"
          aria-label={`A 6 by 6 pixel letter T, moved ${shift} pixels.`}
        >
          {pixels.map((v, i) => (
            <span key={i} className={`h-7 w-7 rounded-[3px] ${v ? "bg-accent" : "bg-line"}`} />
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <p className="mb-2 font-mono text-xs text-ink-muted">WHAT A CLASSICAL MODEL SEES: 36 NUMBERS</p>
          <p className="m-0 break-all font-mono text-sm leading-relaxed">
            {pixels.map((v, i) => (
              <span key={i} className={v !== original[i] ? "rounded-sm bg-ink text-bg" : "text-ink-soft"}>
                {v}
                {i < pixels.length - 1 ? "," : ""}
              </span>
            ))}
          </p>
          <p className="mb-0 mt-3 text-[15px]" aria-live="polite">
            {shift === 0 ? (
              "Move the T one pixel. It is still obviously a T to you."
            ) : (
              <>
                <strong className="text-ink">{changed} of 36 numbers changed</strong>
                <span className="text-ink-soft"> (highlighted), yet it is the same letter.</span>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
