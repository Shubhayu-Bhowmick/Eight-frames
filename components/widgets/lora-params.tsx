"use client";

import { useState } from "react";
import { Caption, Readout, Readouts, Slider } from "./ui";

// Topic 5.6: instead of changing a d × d weight matrix, LoRA trains two thin
// matrices, d × r and r × d, whose product is added to it.
export function LoraParams() {
  const [d, setD] = useState(4096);
  const [r, setR] = useState(16);
  const full = d * d;
  const lora = 2 * d * r;
  const W = 220;
  const thin = Math.max(3, (r / d) * W * 8);

  return (
    <div>
      <div className="grid gap-2.5">
        <Slider label="matrix size d" value={d} onChange={setD} min={1024} max={8192} step={1024} />
        <Slider label="rank r" value={r} onChange={setR} min={1} max={64} step={1} />
      </div>
      <svg viewBox="0 0 600 256" className="mt-4 w-full" role="img" aria-label={`Full matrix ${full} numbers; LoRA ${lora} numbers.`}>
        <rect x="20" y="15" width={W} height={W} fill="#262626" stroke="#6b6b6b" />
        <text x={20 + W / 2} y={20 + W / 2} textAnchor="middle" fill="#a3a3a3" fontSize="13">frozen W</text>
        <text x={20 + W / 2} y={38 + W / 2} textAnchor="middle" fill="#6b6b6b" fontSize="11">{d} × {d}</text>
        <text x="270" y={20 + W / 2} textAnchor="middle" fill="#a3a3a3" fontSize="22">+</text>
        <rect x="300" y="15" width={thin} height={W} fill="#ffffff" />
        <text x="300" y="248" fill="#a3a3a3" fontSize="11">A: {d} × {r}</text>
        <text x={320 + thin} y={20 + W / 2} textAnchor="middle" fill="#a3a3a3" fontSize="18">×</text>
        <rect x={345 + thin} y="15" width={W} height={thin} fill="#ffffff" />
        <text x={345 + thin} y={30 + thin} fill="#a3a3a3" fontSize="11">B: {r} × {d}</text>
      </svg>
      <Readouts>
        <Readout label="full fine-tune trains" value={full.toLocaleString("en-US")} />
        <Readout label="LoRA trains" value={lora.toLocaleString("en-US")} />
        <Readout label="share" value={`${((lora / full) * 100).toFixed(2)}%`} />
      </Readouts>
      <Caption>
        Per weight matrix. The big matrix stays frozen; only A and B learn, and their product A × B is added to W. With QLoRA the frozen W is also
        stored in 4 bits, so an 8B model can be fine-tuned in roughly 6 GB of GPU memory.
      </Caption>
    </div>
  );
}
