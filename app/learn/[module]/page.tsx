import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { getCourse, getModule, topicHref } from "@/lib/content";

export function generateStaticParams() {
  return getCourse()
    .modules.filter((m) => m.status === "open")
    .map((m) => ({ module: m.slug }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[module]">): Promise<Metadata> {
  const { module: slug } = await params;
  const mod = getModule(slug);
  return mod ? { title: `Module ${mod.number}: ${mod.title} · 8 Frames`, description: mod.question } : {};
}

// A simple topic list for now. Milestone 4 turns this into the module mind map.
export default async function ModulePage({ params }: PageProps<"/learn/[module]">) {
  const { module: slug } = await params;
  const mod = getModule(slug);
  if (!mod || mod.status !== "open") notFound();

  const groups = mod.groups
    .map((g) => ({ name: g, topics: mod.topics.filter((t) => t.group === g) }))
    .filter((g) => g.topics.length > 0);

  return (
    <div className="grid-paper flex-1">
      <SiteHeader crumbs={[{ label: `Module ${mod.number}: ${mod.title}` }]} />
      <main className="mx-auto w-full max-w-4xl px-6 py-12 sm:px-10">
        <p className="mb-2 font-mono text-xs text-accent">MODULE {mod.number} ASKS</p>
        <h1 className="font-display text-4xl font-bold leading-tight tracking-tight">{mod.question}</h1>
        <div className="mt-10 grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-5">
          {groups.map((g) => (
            <section key={g.name} className="rounded-2xl border border-line bg-surface p-5">
              <h2 className="mb-3.5 font-display text-lg font-semibold">{g.name}</h2>
              <ol className="flex flex-col gap-2">
                {g.topics.map((t) => (
                  <li key={t.slug}>
                    <Link
                      href={topicHref(mod.slug, t.slug)}
                      className="flex items-center gap-3 rounded-[10px] border border-line bg-surface-raised px-3 py-2.5 text-ink hover:border-ink-muted"
                    >
                      <span className="min-w-8 font-mono text-xs text-ink-muted">{t.code}</span>
                      <span className="text-sm">{t.title}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
        {mod.bridge && <p className="mt-10 max-w-2xl text-[15px] leading-relaxed text-ink-muted">{mod.bridge}</p>}
      </main>
    </div>
  );
}
