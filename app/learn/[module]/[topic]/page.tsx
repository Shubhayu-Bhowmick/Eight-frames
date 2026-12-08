import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { MentalModelBlock, QuestionBlock, WhereWeAreBlock } from "@/components/lesson/blocks";
import { TopicFooter, TopicSidebar } from "@/components/lesson/topic-nav";
import { TopicTracker } from "@/components/progress/progress";
import { StickyLayer } from "@/components/notes/sticky-layer";
import { CodeLab } from "@/components/labs/code-lab";
import { getCourse, getTopic, topicHref } from "@/lib/content";
import { getLab } from "@/lib/labs";

export function generateStaticParams() {
  return getCourse()
    .modules.filter((m) => m.status === "open")
    .flatMap((m) => m.topics.map((t) => ({ module: m.slug, topic: t.slug })));
}

export async function generateMetadata({ params }: PageProps<"/learn/[module]/[topic]">): Promise<Metadata> {
  const { module: moduleSlug, topic: topicSlug } = await params;
  const found = getTopic(moduleSlug, topicSlug);
  if (!found) return {};
  return { title: `${found.topic.code} ${found.topic.title} · 8 Frames`, description: found.topic.mentalModel };
}

export default async function TopicPage({ params }: PageProps<"/learn/[module]/[topic]">) {
  const { module: moduleSlug, topic: topicSlug } = await params;
  const found = getTopic(moduleSlug, topicSlug);
  if (!found) notFound();
  const { module: mod, topic, previous, next } = found;

  const { default: Topic } = await import(`@/content/${mod.folder}/${topic.file}.mdx`);

  const link = (t: typeof previous) => (t ? { title: `${t.code} ${t.title}`, href: topicHref(mod.slug, t.slug) } : undefined);

  // These blocks need the topic's data, so they are bound here.
  const components = {
    WhereWeAre: ({ children }: { children: ReactNode }) => (
      <WhereWeAreBlock previous={link(previous)} next={link(next)}>
        {children}
      </WhereWeAreBlock>
    ),
    Question: ({ children }: { children: ReactNode }) => <QuestionBlock code={topic.code}>{children}</QuestionBlock>,
    MentalModel: ({ children }: { children: ReactNode }) => (
      <MentalModelBlock line={topic.mentalModel}>{children}</MentalModelBlock>
    ),
    CodeLab: ({ lab }: { lab: string }) => {
      const data = getLab(mod.folder, lab);
      return (
        <section data-anchor={`lab:${lab}`} aria-label="Code lab">
          <h2 className="mb-3 font-display text-xl font-semibold">Code lab: {data?.title ?? lab}</h2>
          {data ? <CodeLab lab={data} /> : <p className="text-ink-muted">This lab is missing.</p>}
        </section>
      );
    },
  };

  return (
    <div data-page-root className="flex-1">
      <SiteHeader
        crumbs={[
          { label: `Module ${mod.number}: ${mod.title}`, href: `/learn/${mod.slug}` },
          { label: `${topic.code} ${topic.title}` },
        ]}
      />
      <div className="mx-auto flex w-full max-w-6xl gap-10 px-6 py-10 sm:px-8">
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-8">
            <TopicSidebar module={mod} current={topic.slug} />
          </div>
        </aside>
        <main className="min-w-0 max-w-3xl flex-1">
          <TopicTracker topic={{ key: topic.key, checkIds: topic.checkIds }} />
          <StickyLayer pageTitle={`${topic.code} ${topic.title}`} />
          <article className="flex flex-col gap-8">
            <Topic components={components} />
          </article>
          <TopicFooter module={mod} current={topic} previous={previous} next={next} />
        </main>
      </div>
    </div>
  );
}
