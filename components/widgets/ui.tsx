"use client";

import { useId, type ReactNode } from "react";

// Building blocks so every widget looks and behaves the same.

export function Slider({
  label,
  value,
  onChange,
  min,
  max,
  step,
  format = (n) => String(n),
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  step: number;
  format?: (n: number) => string;
}) {
  const id = useId();
  return (
    <div className="flex items-center gap-3">
      <label htmlFor={id} className="w-32 shrink-0 font-mono text-sm text-ink-soft">
        {label}
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="min-w-0 flex-1 accent-white"
      />
      <span className="w-16 text-right font-mono text-sm">{format(value)}</span>
    </div>
  );
}

export function Readout({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-lg bg-surface-raised px-3 py-2">
      <div className="font-mono text-[11px] text-ink-muted">{label}</div>
      <div className="font-mono text-lg text-ink">{value}</div>
    </div>
  );
}

export function Readouts({ children }: { children: ReactNode }) {
  return <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(120px,1fr))] gap-2.5">{children}</div>;
}

export function WidgetButton({ children, onClick, primary }: { children: ReactNode; onClick: () => void; primary?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-10 rounded-lg px-4 text-sm font-medium ${
        primary ? "bg-accent text-on-accent" : "border border-line-strong text-ink hover:border-ink-muted"
      }`}
    >
      {children}
    </button>
  );
}

export function Caption({ children }: { children: ReactNode }) {
  return <p className="mb-0 mt-3 text-sm leading-relaxed text-ink-muted">{children}</p>;
}

// A plot area with axes. Children draw in a 600×260 coordinate space.
export function Plot({ label, children, height = 260 }: { label: string; children: ReactNode; height?: number }) {
  return (
    <svg viewBox={`0 0 600 ${height}`} className="mt-4 w-full" role="img" aria-label={label}>
      <path d={`M40 ${height - 30}H585M40 15V${height - 30}`} stroke="#333333" fill="none" />
      {children}
    </svg>
  );
}
