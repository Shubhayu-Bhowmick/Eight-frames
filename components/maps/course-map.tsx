import Link from "next/link";
import type { CourseModule } from "@/lib/content";
import { ModuleProgress } from "@/components/progress/progress";

// The course mind map on the home page: the eight modules as one chain.
// Each node carries a data-anchor so sticky notes (milestone 6) can attach.
export function CourseMap({ modules }: { modules: CourseModule[] }) {
  return (
    <section id="map" className="mt-14 rounded-[20px] border border-line bg-surface p-6 sm:p-8" aria-labelledby="map-title">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 id="map-title" className="font-display text-[22px] font-semibold">
          The course map
        </h2>
        <div className="flex flex-wrap gap-4 font-mono text-xs text-ink-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full border-2 border-accent" aria-hidden="true" />
            Open
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full border border-dashed border-ink-faint" aria-hidden="true" />
            Coming soon
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-note" aria-hidden="true" />
            Your sticky note
          </span>
        </div>
      </div>
      <ol className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {modules.map((m, i) => {
          const open = m.status === "open";
          const isRowEnd = (i + 1) % 4 === 0;
          const isLast = i === modules.length - 1;
          return (
            <li
              key={m.slug}
              data-anchor={`course:${m.slug}`}
              className={`relative flex min-h-[200px] flex-col gap-3 rounded-[14px] p-5 ${
                open ? "border border-line-strong bg-surface-raised hover:border-ink-muted" : "border border-dashed border-line-strong opacity-75"
              }`}
            >
              {/* Arrow to the next module, along each row on wide screens. */}
              {!isRowEnd && !isLast && (
                <span aria-hidden="true" className="absolute -right-[18px] top-1/2 z-10 hidden -translate-y-1/2 text-ink-faint lg:block">
                  →
                </span>
              )}
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-ink-muted">MODULE {m.number}</span>
                <span
                  className={`rounded-md px-2 py-0.5 font-mono text-[11px] ${
                    open ? "border border-accent text-accent" : "border border-line-strong text-ink-faint"
                  }`}
                >
                  {open ? `${m.topics.length} ${m.topics.length === 1 ? "TOPIC" : "TOPICS"}` : "SOON"}
                </span>
              </div>
              <h3 className="font-display text-2xl font-semibold">
                {open ? (
                  <Link href={`/learn/${m.slug}`} className="text-ink after:absolute after:inset-0">
                    {m.title}
                  </Link>
                ) : (
                  m.title
                )}
              </h3>
              <p className="text-sm leading-normal text-ink-soft">{m.question}</p>
              {m.project && (
                <p className="text-xs leading-relaxed text-ink-muted">
                  <span className="font-mono">Project · </span>
                  {m.project.split(":")[0]}
                </p>
              )}
              {open && m.groups.length > 0 && (
                <ul className="flex flex-wrap gap-1.5" aria-label="Themes">
                  {m.groups.map((g) => (
                    <li key={g} className="rounded-md border border-line px-2 py-0.5 text-[11px] text-ink-muted">
                      {g}
                    </li>
                  ))}
                </ul>
              )}
              {open && (
                <div className="mt-auto">
                  <ModuleProgress topics={m.topics.map((t) => ({ key: t.key, checkIds: t.checkIds }))} />
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
