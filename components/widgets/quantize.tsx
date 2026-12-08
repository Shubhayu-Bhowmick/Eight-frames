"use client";

import { useState } from "react";
import { round } from "./math";
import { Caption, Readout, Readouts } from "./ui";

// Topic 4.2: quantization snaps each weight to the nearest of 2^bits levels,
// stored as a small integer plus one shared scale per block.
const weights = [0.82, -0.31, 0.05, -0.97, 0.44, 0.18, -0.62, 0.71];

export function Quantize() {
  const [bits, setBits] = useState(4);
  const maxAbs = Math.max(...weights.map(Math.abs));
  const levels = 2 ** bits;
  const qmax = levels / 2 - 1; // symmetric: e.g. 4 bits → integers −7..7
  const scale = maxAbs / qmax;
  const rows = weights.map((w) => {
    const q = Math.round(w / scale);
    return { w, q, back: q * scale };
  });
  const err = rows.reduce((a, r) => a + Math.abs(r.w - r.back), 0) / rows.length;
  const sizeGB = (8.03e9 * (bits + (bits < 16 ? 0.5 : 0))) / 8 / 1e9;

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Bits per weight">
        {[16, 8, 4, 3, 2].map((b) => (
          <button
            key={b}
            type="button"
            aria-pressed={bits === b}
            onClick={() => setBits(b)}
            className={`min-h-10 rounded-lg px-4 text-sm font-medium ${bits === b ? "bg-accent text-on-accent" : "border border-line-strong text-ink"}`}
          >
            {b} bits
          </button>
        ))}
      </div>
      <svg viewBox="0 0 600 120" className="mt-4 w-full" role="img" aria-label={`${levels > 64 ? "Thousands of" : levels} levels between −1 and 1.`}>
        <line x1="30" y1="60" x2="570" y2="60" stroke="#333333" />
        {levels <= 64 &&
          Array.from({ length: 2 * qmax + 1 }, (_, i) => {
            const v = (i - qmax) * scale;
            return <line key={i} x1={300 + v * 270} y1="50" x2={300 + v * 270} y2="70" stroke="#6b6b6b" />;
          })}
        {rows.map((r, i) => (
          <g key={i}>
            <circle cx={300 + r.w * 270} cy="38" r="4" fill="#a3a3a3" />
            <line x1={300 + r.w * 270} y1="42" x2={300 + r.back * 270} y2="78" stroke="#6b6b6b" strokeDasharray="2 2" />
            <circle cx={300 + r.back * 270} cy="82" r="4" fill="#ffffff" />
          </g>
        ))}
        <text x="30" y="110" fill="#a3a3a3" fontSize="11">−1</text>
        <text x="570" y="110" textAnchor="end" fill="#a3a3a3" fontSize="11">+1</text>
        <text x="300" y="110" textAnchor="middle" fill="#a3a3a3" fontSize="11">grey: original · white: after quantizing</text>
      </svg>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[420px] border-collapse font-mono text-xs">
          <tbody>
            {[
              ["original", rows.map((r) => r.w.toFixed(2))],
              ["stored integer", rows.map((r) => (bits === 16 ? "—" : String(r.q)))],
              ["read back", rows.map((r) => (bits === 16 ? r.w.toFixed(2) : r.back.toFixed(2)))],
            ].map(([label, vals]) => (
              <tr key={label as string}>
                <td className="border-b border-line py-1.5 pr-3 text-ink-muted">{label}</td>
                {(vals as string[]).map((v, i) => (
                  <td key={i} className="border-b border-line px-1.5 py-1.5 text-right">
                    {v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readouts>
        <Readout label="levels" value={bits === 16 ? "65,536" : `${2 * qmax + 1} used of ${levels}`} />
        <Readout label="average error" value={bits === 16 ? "≈ 0" : round(err, 3)} />
        <Readout label="8B model size" value={`${round(sizeGB, 1)} GB`} />
      </Readouts>
      <Caption>
        Each block of weights stores one scale (here {round(scale, 3)}) plus a small integer per weight. Fewer bits mean a smaller, faster model
        but coarser weights: 8 and 4 bits usually lose little quality, while 2 bits loses a lot.
      </Caption>
    </div>
  );
}
