import Link from "next/link";
import type { ReactNode } from "react";
import { widgets } from "@/components/widgets/registry";

// The lesson blocks used inside topic MDX files. See content/README.md.

type TopicLink = { title: string; href: string } | undefined;

export function WhereWeAreBlock({
  children,
  previous,
  next,
}: {
  children: ReactNode;
  previous: TopicLink;
  next: TopicLink;
}) {
  return (
    <section data-anchor="block:where-we-are" className="rounded-xl border border-line bg-surface px-5 py-4" aria-label="Where we are">
      <p className="mb-1.5 font-mono text-[11px] text-ink-muted">WHERE WE ARE</p>
      <div className="text-[15px] leading-relaxed text-ink-soft [&>p]:m-0">{children}</div>
      {(previous || next) && (
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 font-mono text-xs text-ink-muted">
          {previous && (
            <Link href={previous.href} className="hover:text-ink">
              ← {previous.title}
            </Link>
          )}
          {next && (
            <Link href={next.href} className="hover:text-ink">
              Next: {next.title} →
            </Link>
          )}
        </div>
      )}
    </section>
  );
}

export function QuestionBlock({ children, code }: { children: ReactNode; code: string }) {
  return (
    <section data-anchor="block:question" aria-label="The question">
      <p className="mb-2.5 font-mono text-xs text-accent">{code} · THE QUESTION</p>
      <div className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl [&>p]:m-0">{children}</div>
    </section>
  );
}

export function MentalModelBlock({ line, children }: { line: string; children: ReactNode }) {
  return (
    <section data-anchor="block:mental-model" className="rounded-2xl border border-accent bg-surface-raised px-6 py-5" aria-label="Mental model">
      <p className="mb-2.5 font-mono text-xs text-accent">MENTAL MODEL</p>
      <p className="mb-3 font-display text-xl font-semibold leading-snug">{line}</p>
      <div className="text-base leading-relaxed text-ink-soft [&>p]:m-0">{children}</div>
    </section>
  );
}

export function WorkedExample({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section data-anchor="block:worked-example" aria-label="Worked example">
      <h2 className="mb-3 font-display text-xl font-semibold">{title ? `Worked example: ${title}` : "Worked example"}</h2>
      <div className="lesson-prose">{children}</div>
    </section>
  );
}

export function Interactive({ name }: { name: string }) {
  const widget = widgets[name];
  if (!widget) {
    return (
      <section
        aria-label="Interactive"
        className="flex min-h-40 items-center justify-center rounded-2xl border border-dashed border-line-strong bg-surface p-6 text-center"
      >
        <p className="m-0 font-mono text-sm text-ink-muted">Interactive widget “{name}” is coming soon.</p>
      </section>
    );
  }
  const Widget = widget.component;
  return (
    <section data-anchor={`widget:${name}`} aria-label="Interactive" className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <h2 className="mb-4 font-display text-xl font-semibold">Try it: {widget.title}</h2>
      <Widget />
    </section>
  );
}

export function RunIt({ children }: { children: ReactNode }) {
  return (
    <section data-anchor="block:run-it" aria-label="Run it">
      <h2 className="mb-3 font-display text-xl font-semibold">Run it</h2>
      <div className="lesson-prose">{children}</div>
      <p className="mt-3 font-mono text-xs text-ink-faint">Running code in the browser arrives with the code labs.</p>
    </section>
  );
}
