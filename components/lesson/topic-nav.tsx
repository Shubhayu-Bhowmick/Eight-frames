import Link from "next/link";
import type { CourseModule, TopicMeta } from "@/lib/content";
import { topicHref } from "@/lib/content";
import { NextButton, StatusDot } from "@/components/progress/progress";

// Left sidebar on lesson pages: the module's topics, grouped by theme.
export function TopicSidebar({ module: mod, current }: { module: CourseModule; current: string }) {
  const groups = mod.groups
    .map((g) => ({ name: g, topics: mod.topics.filter((t) => t.group === g) }))
    .filter((g) => g.topics.length > 0);

  return (
    <nav aria-label={`Module ${mod.number} topics`} className="text-sm">
      <Link href={`/learn/${mod.slug}`} className="mb-5 block font-mono text-xs text-ink-muted hover:text-ink">
        ← Module {mod.number} map
      </Link>
      {groups.map((g) => (
        <div key={g.name} className="mb-5">
          <p className="mb-2 font-mono text-[11px] uppercase tracking-wide text-ink-faint">{g.name}</p>
          <ol className="flex flex-col gap-1">
            {g.topics.map((t) => {
              const active = t.slug === current;
              return (
                <li key={t.slug}>
                  <Link
                    href={topicHref(mod.slug, t.slug)}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-start gap-2.5 rounded-lg px-2.5 py-2 ${
                      active ? "bg-surface-raised font-medium text-ink" : "text-ink-soft hover:text-ink"
                    }`}
                  >
                    <StatusDot topic={{ key: t.key, checkIds: t.checkIds }} className="mt-1.5" />
                    <span className="min-w-7 pt-px font-mono text-xs text-ink-muted">{t.code}</span>
                    <span className="leading-snug">{t.title}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      ))}
    </nav>
  );
}

// Bottom of a lesson: previous and next topic, or back to the module map.
export function TopicFooter({
  module: mod,
  current,
  previous,
  next,
}: {
  module: CourseModule;
  current: TopicMeta;
  previous?: TopicMeta;
  next?: TopicMeta;
}) {
  return (
    <nav aria-label="Topic navigation" className="mt-4 flex flex-wrap justify-between gap-3 border-t border-line pt-6">
      {previous ? (
        <Link href={topicHref(mod.slug, previous.slug)} className="py-3 text-[15px] text-ink-muted hover:text-ink">
          ← {previous.code} {previous.title}
        </Link>
      ) : (
        <Link href={`/learn/${mod.slug}`} className="py-3 text-[15px] text-ink-muted hover:text-ink">
          ← Module {mod.number} map
        </Link>
      )}
      {next ? (
        <NextButton
          current={{ key: current.key, checkIds: current.checkIds }}
          next={{ key: next.key, checkIds: next.checkIds, href: topicHref(mod.slug, next.slug), label: `${next.code} ${next.title}` }}
        />
      ) : (
        <Link href={`/learn/${mod.slug}`} className="rounded-[10px] border border-line-strong px-5 py-3 text-[15px] text-ink">
          Back to the Module {mod.number} map
        </Link>
      )}
    </nav>
  );
}
