import { CourseMap } from "@/components/maps/course-map";
import { ContinueButton } from "@/components/progress/progress";
import { StickyLayer } from "@/components/notes/sticky-layer";
import { SiteHeader } from "@/components/site-header";
import { getCourse, topicHref } from "@/lib/content";
import { lessonSteps } from "@/lib/lesson-steps";

export default function Home() {
  const { modules } = getCourse();
  const openTopics = modules
    .filter((m) => m.status === "open")
    .flatMap((m) =>
      m.topics.map((t) => ({ key: t.key, checkIds: t.checkIds, href: topicHref(m.slug, t.slug), label: `${t.code} ${t.title}` })),
    );
  return (
    <div data-page-root className="grid-paper flex-1 text-ink">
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
            <ContinueButton topics={openTopics} />
            <a href="#map" className="rounded-[10px] border border-line-strong px-5 py-3.5 font-medium text-ink">
              Explore the map
            </a>
          </div>
        </section>

        <CourseMap modules={modules} />
        <StickyLayer pageTitle="Course map" />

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
