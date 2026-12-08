import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { getCourse, topicHref } from "@/lib/content";
import { lessonSteps } from "@/lib/lesson-steps";

export default function Home() {
  const { modules } = getCourse();
  const first = modules.find((m) => m.status === "open" && m.topics.length > 0);
  const start = first ? topicHref(first.slug, first.topics[0].slug) : "#map";
  return (
    <div className="grid-paper flex-1 text-ink">
      <SiteHeader />

      <main className="mx-auto w-full max-w-7xl px-6 pb-20 pt-16 sm:px-10">
        <section className="flex flex-wrap items-end justify-between gap-12">
          <div className="min-w-0 flex-[1_1_560px]">
            <p className="mb-4 font-mono text-[13px] tracking-wide text-accent">
              8 MENTAL MODELS · INTERACTIVE CODE LABS · YOUR OWN LOCAL LLM
            </p>
            <h1 className="font-display text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
              From one neuron to your own offline LLM.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-soft">
              Learn each idea through a question, real numbers and a live widget, then practise it in an interactive code
              lab. Finish with your own LLM running locally and connected to your dashboard.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={start} className="rounded-[10px] bg-accent px-5 py-3.5 font-semibold text-on-accent">
              Start Module 1
            </Link>
            <a href="#map" className="rounded-[10px] border border-line-strong px-5 py-3.5 font-medium text-ink">
              Explore the map
            </a>
          </div>
        </section>

        <section id="map" className="mt-14 rounded-[20px] border border-line bg-surface p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-[22px] font-semibold">The course map</h2>
            <div className="flex flex-wrap gap-4 font-mono text-xs text-ink-muted">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full border-2 border-accent" />
                Available
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full border border-dashed border-ink-faint" />
                Coming soon
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-note" />
                Your sticky note
              </span>
            </div>
          </div>
          <ol className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-5">
            {modules.map((m) => {
              const available = m.status === "open";
              return (
                <li
                  key={m.slug}
                  className={`relative flex min-h-[200px] flex-col gap-3 rounded-[14px] p-5 ${
                    available
                      ? "border border-line-strong bg-surface-raised hover:border-ink-muted"
                      : "border border-dashed border-line-strong opacity-75"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-ink-muted">MODULE {m.number}</span>
                    <span
                      className={`rounded-md px-2 py-0.5 font-mono text-[11px] ${
                        available ? "border border-accent text-accent" : "border border-line-strong text-ink-faint"
                      }`}
                    >
                      {available ? `${m.topics.length} TOPICS` : "SOON"}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-semibold">
                    {available ? (
                      <Link href={`/learn/${m.slug}`} className="text-ink after:absolute after:inset-0">
                        {m.title}
                      </Link>
                    ) : (
                      m.title
                    )}
                  </h3>
                  <p className="text-sm leading-normal text-ink-soft">{m.question}</p>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="mt-14">
          <h2 className="mb-2 font-display text-[22px] font-semibold">How every lesson works</h2>
          <p className="mb-6 text-[15px] text-ink-muted">
            Same seven steps on every page, so your brain spends its effort on the idea, not the layout.
          </p>
          <ol className="flex flex-wrap items-center gap-2.5">
            {lessonSteps.map((step, i) => (
              <li key={step} className="flex items-center gap-2.5 rounded-full border border-line bg-surface-raised py-2.5 pl-2.5 pr-4">
                <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-line font-mono text-xs text-accent">
                  {i + 1}
                </span>
                <span className="text-sm font-medium">{step}</span>
              </li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  );
}
