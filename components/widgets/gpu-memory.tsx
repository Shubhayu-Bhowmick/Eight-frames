"use client";

import { useState } from "react";
import { devices, formats, kvGB, models, weightsGB } from "./hardware";
import { round } from "./math";
import { Caption, Readout, Readouts, Slider } from "./ui";

// Topics 4.1 and 4.3: memory = weights + KV cache + overhead, against what the device can spare.
function Choice<T extends { name: string }>({ label, items, value, onChange }: { label: string; items: T[]; value: string; onChange: (n: string) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={label}>
      <span className="w-20 shrink-0 font-mono text-xs text-ink-muted">{label}</span>
      {items.map((i) => (
        <button
          key={i.name}
          type="button"
          aria-pressed={value === i.name}
          onClick={() => onChange(i.name)}
          className={`min-h-9 rounded-full px-3 text-sm ${value === i.name ? "bg-accent text-on-accent" : "border border-line-strong text-ink-soft"}`}
        >
          {i.name}
        </button>
      ))}
    </div>
  );
}

export function GpuMemory() {
  const [m, setM] = useState("8B");
  const [f, setF] = useState("Q4_K_M");
  const [d, setD] = useState("MacBook M5, 16 GB");
  const [ctx, setCtx] = useState(8);
  const model = models.find((x) => x.name === m)!;
  const fmt = formats.find((x) => x.name === f)!;
  const dev = devices.find((x) => x.name === d)!;
  const w = weightsGB(model.params, fmt.bits);
  const kv = kvGB(model.kvKiB, ctx * 1024);
  const overhead = 0.5;
  const total = w + kv + overhead;
  const fits = total <= dev.usableGB;
  const scale = Math.max(total, dev.memoryGB) * 1.05;
  const pct = (v: number) => `${(v / scale) * 100}%`;

  return (
    <div>
      <div className="grid gap-2.5">
        <Choice label="model" items={models} value={m} onChange={setM} />
        <Choice label="format" items={formats} value={f} onChange={setF} />
        <Choice label="device" items={devices} value={d} onChange={setD} />
        <Slider label="context" value={ctx} onChange={setCtx} min={1} max={128} step={1} format={(n) => `${n}K tok`} />
      </div>
      <div className="relative mt-5 h-12 w-full overflow-hidden rounded-lg border border-line" role="img" aria-label={`Needs ${round(total, 1)} GB; the device can spare ${dev.usableGB} GB.`}>
        <div className="absolute inset-0 flex">
          <div className="h-full bg-accent" style={{ width: pct(w) }} title="weights" />
          <div className="h-full bg-ink-muted" style={{ width: pct(kv) }} title="KV cache" />
          <div className="h-full bg-ink-faint" style={{ width: pct(overhead) }} title="overhead" />
        </div>
        <div className="absolute inset-y-0 border-l-2 border-dashed border-note" style={{ left: pct(dev.usableGB) }} />
      </div>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs text-ink-muted">
        <span>
          <span className="mr-1.5 inline-block h-2.5 w-2.5 bg-accent" />
          weights {round(w, 1)} GB
        </span>
        <span>
          <span className="mr-1.5 inline-block h-2.5 w-2.5 bg-ink-muted" />
          KV cache {round(kv, 2)} GB
        </span>
        <span>
          <span className="mr-1.5 inline-block h-2.5 w-2.5 bg-ink-faint" />
          overhead {overhead} GB
        </span>
        <span>
          <span className="mr-1.5 inline-block h-2.5 w-0.5 bg-note" />
          usable on this device {dev.usableGB} GB
        </span>
      </div>
      <Readouts>
        <Readout label="weights = params × bits ÷ 8" value={`${model.params}B × ${fmt.bits} ÷ 8 = ${round(w, 1)} GB`} />
        <Readout label="total needed" value={`${round(total, 1)} GB`} />
        <Readout label="verdict" value={fits ? "fits" : "does not fit"} />
      </Readouts>
      <Caption>
        {model.example}-sized model. Usable memory leaves room for the operating system and apps: on a laptop the model shares memory with
        everything else, while a graphics card has its own. The KV cache grows with every token of context.
      </Caption>
    </div>
  );
}
