"use client";

// A row of pill buttons for picking one option. Shared by several widgets.
export function Choice({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={label}>
      <span className="w-28 shrink-0 font-mono text-xs text-ink-muted">{label}</span>
      {options.map((o) => (
        <button
          key={o}
          type="button"
          aria-pressed={value === o}
          onClick={() => onChange(o)}
          className={`min-h-9 rounded-full px-3 text-sm ${value === o ? "bg-accent text-on-accent" : "border border-line-strong text-ink-soft hover:border-ink-muted"}`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}
