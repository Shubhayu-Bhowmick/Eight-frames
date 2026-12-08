"use client";

import Link from "next/link";
import { useEffect } from "react";
import { markDone, markVisited } from "@/lib/storage";
import { topicStatus, useSavedState, type TopicRef } from "@/lib/use-saved-state";

// Marks a topic as started when it is opened, and as done once all of
// its checks are passed. Renders nothing.
export function TopicTracker({ topic }: { topic: TopicRef }) {
  const state = useSavedState();
  const done = topicStatus(state, topic) === "done";
  useEffect(() => {
    markVisited(topic.key);
  }, [topic.key]);
  useEffect(() => {
    if (done) markDone(topic.key);
  }, [done, topic.key]);
  return null;
}

const labels = { not_started: "Not started", in_progress: "In progress", done: "Done" } as const;

// Filled dot = done, ring = in progress, faint ring = not started.
export function StatusDot({ topic, className = "" }: { topic: TopicRef; className?: string }) {
  const status = topicStatus(useSavedState(), topic);
  const look =
    status === "done" ? "bg-accent" : status === "in_progress" ? "border-2 border-accent" : "border border-ink-faint";
  return (
    <span className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${look} ${className}`} role="img" aria-label={labels[status]} />
  );
}

// "2 of 5 done" with a bar, for a module on the course map.
export function ModuleProgress({ topics }: { topics: TopicRef[] }) {
  const state = useSavedState();
  const done = topics.filter((t) => topicStatus(state, t) === "done").length;
  const pct = topics.length ? Math.round((done / topics.length) * 100) : 0;
  return (
    <div>
      <div className="h-1 rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Module progress">
        <div className="h-1 rounded-full bg-accent transition-[width]" style={{ width: `${pct}%` }} />
      </div>
      <p className="mb-0 mt-2 font-mono text-[11px] text-ink-muted">
        {done} of {topics.length} done
      </p>
    </div>
  );
}

type NavTopic = TopicRef & { href: string; label: string };

// The main "Next" button. It unlocks once this topic's checks are passed,
// with a quiet way to skip ahead for learners who want to.
export function NextButton({ current, next }: { current: TopicRef; next: NavTopic }) {
  const done = topicStatus(useSavedState(), current) === "done";
  if (done) {
    return (
      <Link href={next.href} className="rounded-[10px] bg-accent px-5 py-3 text-[15px] font-semibold text-on-accent">
        Next: {next.label} →
      </Link>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Link href={next.href} className="text-sm text-ink-muted underline-offset-4 hover:text-ink hover:underline">
        Skip ahead
      </Link>
      <span className="rounded-[10px] border border-dashed border-line-strong px-5 py-3 text-[15px] text-ink-muted">
        Pass the {current.checkIds.length === 1 ? "check" : "checks"} to unlock {next.label.split(" ")[0]}
      </span>
    </div>
  );
}

// Home page button: the first topic the learner hasn't finished.
export function ContinueButton({ topics }: { topics: NavTopic[] }) {
  const state = useSavedState();
  const started = topics.some((t) => topicStatus(state, t) !== "not_started");
  const target = topics.find((t) => topicStatus(state, t) !== "done");
  if (!target) {
    return (
      <span className="rounded-[10px] border border-line-strong px-5 py-3.5 font-semibold text-ink">All open topics done</span>
    );
  }
  return (
    <Link href={target.href} className="rounded-[10px] bg-accent px-5 py-3.5 font-semibold text-on-accent">
      {started ? `Continue: ${target.label}` : "Start Module 1"}
    </Link>
  );
}
