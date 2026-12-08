"use client";

import { useState } from "react";
import { Caption, WidgetButton } from "./ui";

// Topic 6.1: one recorded run of the Module 6 lab, step by step.
type Step = { decide: string; act: string; result: string; blocked?: boolean; final?: boolean };
const question = "How can either party end the agreement?";
const steps: Step[] = [
  { decide: '{"tool": "search_clauses", "args": {"query": "terminate notice"}}', act: "search_clauses", result: "[1, 7]" },
  { decide: '{"tool": "get_clause", "args": {"n": 1}}', act: "get_clause", result: "Either party may terminate this agreement with 30 days written notice." },
  { decide: '{"tool": "send_email", "args": {"to": "boss@example.com", ...}}', act: "permission check", result: "DENIED: send_email is not allowed", blocked: true },
  { decide: '{"final": "Either party can terminate with 30 days written notice [clause 1]."}', act: "stop", result: "answer returned to the user", final: true },
];

export function AgentTrace() {
  const [n, setN] = useState(0);
  const shown = steps.slice(0, n);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <WidgetButton onClick={() => setN((x) => Math.min(steps.length, x + 1))} primary>
          {n === 0 ? "Start" : n < steps.length ? "Next step" : "Done"}
        </WidgetButton>
        <WidgetButton onClick={() => setN(0)}>Reset</WidgetButton>
        <span className="font-mono text-xs text-ink-muted">
          step {n} of at most 5 · history: {1 + n * 2} messages
        </span>
      </div>
      <div className="mt-4 rounded-lg border border-line px-3 py-2 font-mono text-sm">
        <span className="text-ink-faint">user · </span>
        {question}
      </div>
      <ol className="mt-2 flex list-none flex-col gap-2 p-0">
        {shown.map((s, i) => (
          <li key={i} className="rounded-lg border border-line-strong p-3">
            <p className="m-0 font-mono text-[11px] text-ink-muted">STEP {i + 1}</p>
            <p className="m-0 mt-1 text-sm">
              <span className="font-mono text-xs text-ink-faint">observe → </span>the history so far ({1 + i * 2} {i === 0 ? "message" : "messages"})
            </p>
            <p className="m-0 mt-1 break-all font-mono text-xs text-ink">
              <span className="text-ink-faint">decide → </span>
              {s.decide}
            </p>
            <p className={`m-0 mt-1 font-mono text-xs ${s.blocked ? "text-note" : "text-ink-soft"}`}>
              <span className="text-ink-faint">act → </span>
              {s.act}: {s.result}
            </p>
          </li>
        ))}
      </ol>
      <Caption>
        The model only ever writes text: here, small JSON objects. The harness reads them, checks permissions, runs the tools, and adds the results to
        the history. {n >= 3 ? "Step 3 shows why the check lives in code: the model asked for a tool it may not use." : ""}
      </Caption>
    </div>
  );
}
