import Link from "next/link";
import type { CSSProperties } from "react";
import type { CourseModule } from "@/lib/content";
import { topicHref } from "@/lib/content";
import { StatusDot } from "@/components/progress/progress";

// A module's mind map: its question at the center, topic groups below,
// and a bridge to the next module. Every node carries a data-anchor so
// sticky notes (milestone 6) can attach to it.
export function ModuleMap({ module: mod, nextModule }: { module: CourseModule; nextModule?: CourseModule }) {
  const groups = mod.groups.map((g) => ({ name: g, topics: mod.topics.filter((t) => t.group === g) }));
  const cols = groups.length;

  return (
    <div>
      <div className="flex flex-col items-center">
        <div data-anchor={`map:${mod.slug}`} className="max-w-2xl rounded-[18px] border-2 border-accent bg-surface-raised px-7 py-6 text-center">
          <p className="mb-2 font-mono text-xs text-accent">MODULE {mod.number} ASKS</p>
          <h1 className="m-0 font-display text-3xl font-bold leading-tight tracking-tight">{mod.question}</h1>
          {mod.frame && (
            <p className="mb-0 mt-4 border-t border-line pt-4 text-[15px] leading-relaxed text-ink-soft">
              <span className="font-mono text-[11px] text-ink-muted">THE FRAME · </span>
              {mod.frame}
            </p>
          )}
        </div>
        <div className="h-8 w-px bg-line-strong" aria-hidden="true" />
      </div>

      <div className="relative">
        {/* Horizontal connector across the group columns, on wide screens. */}
        <div
          aria-hidden="true"
          className="absolute top-0 hidden h-px bg-line-strong lg:block"
          style={{ left: `calc(100% / ${cols * 2})`, right: `calc(100% / ${cols * 2})` }}
        />
        <ol
          className="grid gap-5 lg:[grid-template-columns:repeat(var(--cols),minmax(0,1fr))]"
          style={{ "--cols": cols } as CSSProperties}
        >
          {groups.map((g, gi) => (
            <li key={g.name} className="flex flex-col">
              <div className="hidden h-6 w-px self-center bg-line-strong lg:block" aria-hidden="true" />
              <section
                data-anchor={`map:${mod.slug}:group-${gi + 1}`}
                className="flex-1 rounded-2xl border border-line bg-surface p-4"
                aria-label={g.name}
              >
                <h2 className="mb-3 font-display text-base font-semibold">{g.name}</h2>
                {g.topics.length === 0 ? (
                  <p className="m-0 rounded-lg border border-dashed border-line-strong px-3 py-2.5 text-sm text-ink-faint">
                    Topics coming soon
                  </p>
                ) : (
                  <ol className="flex flex-col gap-2">
                    {g.topics.map((t) => (
                      <li key={t.slug} data-anchor={`map:${mod.slug}:${t.slug}`}>
                        <Link
                          href={topicHref(mod.slug, t.slug)}
                          className="group block rounded-[10px] border border-line bg-surface-raised px-3 py-2.5 text-ink hover:border-ink-muted focus-visible:border-ink"
                        >
                          <span className="flex items-start gap-2.5">
                            <StatusDot topic={{ key: t.key, checkIds: t.checkIds }} className="mt-1.5" />
                            <span className="min-w-7 pt-px font-mono text-xs text-ink-muted">{t.code}</span>
                            <span className="text-sm leading-snug">{t.title}</span>
                          </span>
                          <span className="mt-2 hidden pl-5 text-xs leading-relaxed text-ink-muted group-hover:block group-focus-visible:block">
                            {t.mentalModel}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            </li>
          ))}
        </ol>
      </div>

      {mod.project && (
        <p className="mb-0 mt-8 rounded-xl border border-dashed border-line-strong px-4 py-3 text-sm leading-relaxed text-ink-soft">
          <span className="font-mono text-[11px] text-ink-muted">PROJECT STEP · </span>
          {mod.project}
        </p>
      )}

      {nextModule && (
        <div className="mt-8 flex flex-wrap items-center justify-end gap-3">
          <span className="text-sm text-ink-muted">This module leads to</span>
          <svg width="40" height="12" viewBox="0 0 40 12" fill="none" stroke="#6b6b6b" strokeWidth="1.5" aria-hidden="true">
            <path d="M0 6h36M31 1l5 5-5 5" />
          </svg>
          {nextModule.status === "open" ? (
            <Link href={`/learn/${nextModule.slug}`} className="rounded-xl border border-line-strong px-4 py-3 text-sm text-ink hover:border-ink-muted">
              <span className="block font-mono text-[11px] text-ink-muted">MODULE {nextModule.number}</span>
              {nextModule.title}
            </Link>
          ) : (
            <span className="rounded-xl border border-dashed border-line-strong px-4 py-3 text-sm text-ink-muted">
              <span className="block font-mono text-[11px]">MODULE {nextModule.number} · SOON</span>
              {nextModule.title}
            </span>
          )}
        </div>
      )}
      {mod.bridge && <p className="mt-4 text-right text-sm leading-relaxed text-ink-muted">{mod.bridge}</p>}
    </div>
  );
}
