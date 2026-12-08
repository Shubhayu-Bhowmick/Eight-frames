"use client";

import { useState } from "react";
import { Caption, Readout, Readouts } from "./ui";

// Topic 7.4: the Module 7 lab's questions and recorded answers.
const rows = [
  { q: "Notice to terminate?", e: "30 days", a: "You need 30 days written notice.", b: "30 days written notice [1]." },
  { q: "When is payment due?", e: "45 days", a: "Payment is due within 30 days.", b: "Within 45 days of the invoice date [1]." },
  { q: "Late payment interest?", e: "2 percent", a: "Late payments incur 1.5 percent interest.", b: "Interest of 2 percent per month [1]." },
  { q: "Governing law?", e: "England", a: "The laws of England and Wales.", b: "The laws of England and Wales [1]." },
  { q: "Liability limit?", e: "12 months", a: "Liability is limited to the total contract value.", b: "The fees paid in the last 12 months [1]." },
  { q: "Who indemnifies?", e: "supplier", a: "The supplier.", b: "The supplier [1]." },
  { q: "Immediate termination when?", e: "confidentiality", a: "If there is a material breach.", b: "If the supplier breaches confidentiality [1]." },
  { q: "Confidential information?", e: "secret", alt: "confidential", a: "It must be kept secret.", b: "Each party must keep it confidential [1]." },
  { q: "Who owns the IP?", e: "not in the contract", a: "The customer owns all intellectual property.", b: "Not in the contract." },
  { q: "Automatic renewal?", e: "not in the contract", a: "Yes, it renews every year.", b: "Not in the contract." },
];

export function EvalScorecard() {
  const [lenient, setLenient] = useState(false);
  const ok = (ans: string, r: (typeof rows)[number]) => {
    const t = ans.toLowerCase();
    return t.includes(r.e.toLowerCase()) || (lenient && !!r.alt && t.includes(r.alt));
  };
  const graded = rows.map((r) => ({ ...r, aOk: ok(r.a, r), bOk: ok(r.b, r) }));
  const aScore = graded.filter((r) => r.aOk).length;
  const bScore = graded.filter((r) => r.bOk).length;
  const regressions = graded.map((r, i) => (r.aOk && !r.bOk ? i + 1 : 0)).filter(Boolean);
  const mark = (v: boolean) => <span className={v ? "text-ink" : "text-ink-faint"}>{v ? "✓" : "✗"}</span>;

  return (
    <div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={lenient} onChange={(e) => setLenient(e.target.checked)} className="h-4 w-4 accent-white" />
        Accept “confidential” as a synonym for “secret” in Q8
      </label>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-xs">
          <thead>
            <tr className="font-mono text-ink-muted">
              <th className="border-b border-line px-2 py-1.5 text-left font-normal">#</th>
              <th className="border-b border-line px-2 py-1.5 text-left font-normal">question</th>
              <th className="border-b border-line px-2 py-1.5 text-left font-normal">must contain</th>
              <th className="border-b border-line px-2 py-1.5 text-left font-normal">A: model alone</th>
              <th className="border-b border-line px-2 py-1.5 text-left font-normal">B: with retrieval</th>
            </tr>
          </thead>
          <tbody>
            {graded.map((r, i) => (
              <tr key={i} className={regressions.includes(i + 1) ? "bg-surface-raised" : ""}>
                <td className="border-b border-line px-2 py-1.5 font-mono">{i + 1}</td>
                <td className="border-b border-line px-2 py-1.5">{r.q}</td>
                <td className="border-b border-line px-2 py-1.5 font-mono text-ink-muted">{r.e}</td>
                <td className="border-b border-line px-2 py-1.5">
                  {mark(r.aOk)} <span className="text-ink-soft">{r.a}</span>
                </td>
                <td className="border-b border-line px-2 py-1.5">
                  {mark(r.bOk)} <span className="text-ink-soft">{r.b}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Readouts>
        <Readout label="A" value={`${aScore}/10`} />
        <Readout label="B" value={`${bScore}/10`} />
        <Readout label="regressions (A right, B wrong)" value={regressions.length ? regressions.map((n) => `Q${n}`).join(", ") : "none"} />
      </Readouts>
      <Caption>
        A higher total can hide a regression, so always list them. Here the “regression” is really the grader being too strict: fixing the grading rule
        is part of building the eval.
      </Caption>
    </div>
  );
}
