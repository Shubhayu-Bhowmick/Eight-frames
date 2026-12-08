"use client";

import { useState } from "react";
import { devices } from "./hardware";
import { round } from "./math";
import { Caption, Readout, Readouts, Slider } from "./ui";

// Topic 4.4: prefill reads the prompt in one parallel pass (limited by compute);
// decode makes one pass per new token, each reading every weight (limited by bandwidth).
const MODEL_GB = 4.9; // 8B model at Q4_K_M
const PARAMS = 8.03e9;
const ASSUMED_TFLOPS = 20; // stated assumption for prefill

export function PrefillDecode() {
  const [prompt, setPrompt] = useState(1000);
  const [output, setOutput] = useState(200);
  const [d, setD] = useState(1);
  const dev = devices[d];
  const prefillS = (2 * PARAMS * prompt) / (ASSUMED_TFLOPS * 1e12);
  const perToken = MODEL_GB / dev.bandwidth;
  const decodeS = output * perToken;
  const total = prefillS + decodeS;
  const W = 545;
  const xPre = (prefillS / total) * W;

  return (
    <div>
      <div className="grid gap-2.5">
        <Slider label="prompt tokens" value={prompt} onChange={setPrompt} min={100} max={8000} step={100} />
        <Slider label="output tokens" value={output} onChange={setOutput} min={10} max={1000} step={10} />
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Device">
          <span className="w-32 shrink-0 font-mono text-sm text-ink-soft">device</span>
          {devices.map((x, i) => (
            <button
              key={x.name}
              type="button"
              aria-pressed={d === i}
              onClick={() => setD(i)}
              className={`min-h-9 rounded-full px-3 text-xs ${d === i ? "bg-accent text-on-accent" : "border border-line-strong text-ink-soft"}`}
            >
              {x.name} · {x.bandwidth} GB/s
            </button>
          ))}
        </div>
      </div>
      <svg viewBox="0 0 600 90" className="mt-5 w-full" role="img" aria-label={`Prefill ${round(prefillS, 2)} seconds, then decode ${round(decodeS, 1)} seconds.`}>
        <rect x="30" y="20" width={Math.max(2, xPre)} height="34" fill="#ffffff" rx="3" />
        {Array.from({ length: Math.min(output, 60) }, (_, i) => {
          const step = (W - xPre) / Math.min(output, 60);
          return <rect key={i} x={30 + xPre + i * step + 1} y="20" width={Math.max(1, step - 2)} height="34" fill="#6b6b6b" rx="1" />;
        })}
        <text x="30" y="74" fill="#a3a3a3" fontSize="11">prefill: whole prompt, one pass</text>
        <text x="575" y="74" textAnchor="end" fill="#a3a3a3" fontSize="11">decode: one pass per token{output > 60 ? " (bars grouped)" : ""}</text>
      </svg>
      <Readouts>
        <Readout label="time to first token" value={`${round(prefillS, 2)} s`} />
        <Readout label="decode speed" value={`${round(1 / perToken, 0)} tok/s`} />
        <Readout label="total" value={`${round(total, 1)} s`} />
      </Readouts>
      <Caption>
        An 8B model at 4-bit is about 4.9 GB, and every decoded token reads all of it, so speed ≈ bandwidth ÷ model size (an upper bound; real
        speeds are lower). Prefill assumes {ASSUMED_TFLOPS} trillion operations per second and 2 operations per weight per token.
      </Caption>
    </div>
  );
}
