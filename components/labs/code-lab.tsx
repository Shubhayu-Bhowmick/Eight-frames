"use client";

import { python } from "@codemirror/lang-python";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { EditorView, basicSetup } from "codemirror";
import { tags } from "@lezer/highlight";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Lab } from "@/lib/labs";
import { getState, recordCheck, saveLabCode } from "@/lib/storage";

// A code lab: write Python, check its structure, run it for real in the
// browser, and compare the output with a recorded run of the reference
// solution. Python runs in a Web Worker (public/lab-worker.mjs).

type CheckResult = { ok: boolean; line: number | null; label?: string; message: string };
type RunResult = { stdout: string; error: string | null; vars: { name: string; desc: string; bytes: number | null }[] };
type Outcome = "pass" | "differs" | "checks" | "error" | "timeout" | "failed";

const TIMEOUT_MS = 15000;

// Black and white syntax colors: weight and shade instead of hue.
const mono = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.definitionKeyword], color: "#ffffff", fontWeight: "600" },
  { tag: [tags.string, tags.special(tags.string)], color: "#c4c4c4", fontStyle: "italic" },
  { tag: [tags.comment, tags.lineComment], color: "#6b6b6b" },
  { tag: [tags.number, tags.bool, tags.null], color: "#e5e5e5" },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: "#f5f5f5", textDecoration: "underline", textDecorationColor: "#444" },
]);

const theme = EditorView.theme(
  {
    "&": { backgroundColor: "#050505", color: "#d4d4d4", fontSize: "13.5px" },
    ".cm-content": { fontFamily: "var(--font-jetbrains-mono), monospace", padding: "12px 0" },
    ".cm-gutters": { backgroundColor: "#050505", color: "#6b6b6b", border: "none" },
    ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "#111111" },
    ".cm-cursor": { borderLeftColor: "#ffffff" },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": { backgroundColor: "#333333 !important" },
    "&.cm-focused": { outline: "none" },
  },
  { dark: true },
);

const normalize = (s: string) =>
  s
    .replace(/\r/g, "")
    .split("\n")
    .map((l) => l.trimEnd())
    .join("\n")
    .trim();

const formatBytes = (n: number | null) => (n == null ? "" : n < 1024 ? `${n} B` : `${(n / 1024).toFixed(1)} KB`);

export function CodeLab({ lab }: { lab: Lab }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [pyStatus, setPyStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [running, setRunning] = useState(false);
  const [checks, setChecks] = useState<CheckResult[] | null>(null);
  const [run, setRun] = useState<RunResult | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [hints, setHints] = useState(0);

  const startWorker = useCallback(() => {
    if (workerRef.current) return workerRef.current;
    const worker = new Worker("/lab-worker.mjs", { type: "module" });
    worker.onmessage = (e) => {
      const msg = e.data;
      if (msg.type === "status") setPyStatus(msg.status);
      if (msg.type !== "result") return;
      if (timerRef.current) clearTimeout(timerRef.current);
      setRunning(false);
      if (msg.failure) {
        setOutcome("failed");
        return;
      }
      setChecks(msg.checks);
      setRun(msg.run);
      const structureOk = msg.checks.every((c: CheckResult) => c.ok);
      if (!structureOk) setOutcome("checks");
      else if (msg.run?.error) setOutcome("error");
      else if (normalize(msg.run?.stdout ?? "") === normalize(lab.expectedOutput)) {
        setOutcome("pass");
        recordCheck(`lab:${lab.name}`, "passed", true);
      } else setOutcome("differs");
    };
    worker.onerror = () => setPyStatus("error");
    workerRef.current = worker;
    return worker;
  }, [lab.expectedOutput, lab.name]);

  // Editor, with the learner's saved code if there is any.
  useEffect(() => {
    if (!hostRef.current) return;
    const saved = getState().labs[lab.name]?.code;
    const view = new EditorView({
      doc: saved ?? lab.starter,
      parent: hostRef.current,
      extensions: [
        basicSetup,
        python(),
        theme,
        syntaxHighlighting(mono),
        EditorView.contentAttributes.of({ "aria-label": `Code editor for ${lab.title}` }),
        EditorView.updateListener.of((u) => {
          if (!u.docChanged) return;
          if (saveRef.current) clearTimeout(saveRef.current);
          saveRef.current = setTimeout(() => saveLabCode(lab.name, u.state.doc.toString()), 500);
        }),
      ],
    });
    viewRef.current = view;
    return () => {
      if (saveRef.current) clearTimeout(saveRef.current);
      saveLabCode(lab.name, view.state.doc.toString());
      view.destroy();
    };
  }, [lab.name, lab.starter, lab.title]);

  // Start loading Python when the lab scrolls into view, so the first run is quick.
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        startWorker().postMessage({ type: "warmup" });
        io.disconnect();
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      workerRef.current?.terminate();
      workerRef.current = null;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [startWorker]);

  const runCode = () => {
    const code = viewRef.current?.state.doc.toString() ?? "";
    setRunning(true);
    setOutcome(null);
    const worker = startWorker();
    worker.postMessage({ id: Date.now(), type: "run", code, checks: lab.checks });
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      // Stop a run that never ends and start a fresh Python.
      worker.terminate();
      workerRef.current = null;
      setRunning(false);
      setRun(null);
      setOutcome("timeout");
      startWorker().postMessage({ type: "warmup" });
    }, TIMEOUT_MS + (pyStatus === "ready" ? 0 : 30000));
  };

  const resetCode = () => {
    if (!window.confirm("Replace your code with the starter code?")) return;
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: lab.starter } });
    saveLabCode(lab.name, lab.starter);
    setChecks(null);
    setRun(null);
    setOutcome(null);
  };

  const status = running
    ? pyStatus === "ready"
      ? "Running your code…"
      : "Loading Python (about 13 MB, only the first time)…"
    : pyStatus === "loading"
      ? "Loading Python in the background…"
      : pyStatus === "error"
        ? "Python couldn't load. Check your connection and reload the page."
        : pyStatus === "ready"
          ? "Python is ready."
          : "";

  const verdict: Record<Outcome, string> = {
    pass: "It works. Your output matches the recorded run of the reference solution.",
    differs: "Your code ran, but its output differs from the reference run. Compare the two below and check your formulas.",
    checks: "Not yet. Fix the lines marked below, then run again.",
    error: "Your code stopped with an error. Read the last line of the traceback: it says what went wrong.",
    timeout: `Your code ran for more than ${TIMEOUT_MS / 1000} seconds and was stopped. Look for a loop that never ends.`,
    failed: "Something went wrong running your code. Try again.",
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="m-0 text-[15px] leading-relaxed text-ink-soft">{lab.task}</p>

      <div className="overflow-hidden rounded-xl border border-line-strong">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface px-3 py-2">
          <span className="font-mono text-xs text-ink-muted">lab.py</span>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={resetCode} className="min-h-9 rounded-lg px-3 text-sm text-ink-soft hover:text-ink">
              Reset code
            </button>
            <button
              type="button"
              onClick={() => setHints((h) => Math.min(h + 1, lab.hints.length))}
              disabled={hints >= lab.hints.length}
              className="min-h-9 rounded-lg border border-line-strong px-3 text-sm text-ink disabled:opacity-50"
            >
              {hints >= lab.hints.length ? "No more hints" : "Show a hint"}
            </button>
            <button
              type="button"
              onClick={runCode}
              disabled={running}
              className="min-h-9 rounded-lg bg-accent px-4 text-sm font-semibold text-on-accent disabled:opacity-60"
            >
              {running ? "Running…" : "Check and run"}
            </button>
          </div>
        </div>
        <div ref={hostRef} className="max-h-[520px] overflow-auto" />
      </div>

      {hints > 0 && (
        <ol className="m-0 flex list-decimal flex-col gap-1.5 rounded-xl border border-line bg-surface py-3 pl-9 pr-4 text-sm leading-relaxed text-ink-soft">
          {lab.hints.slice(0, hints).map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ol>
      )}

      <p className="m-0 font-mono text-xs text-ink-muted" aria-live="polite">
        {status}
      </p>

      {outcome && (
        <div aria-live="polite" className={`rounded-xl px-4 py-3 text-[15px] leading-relaxed ${outcome === "pass" ? "bg-accent text-on-accent" : "border border-line-strong text-ink"}`}>
          <strong>{outcome === "pass" ? "Passed. " : ""}</strong>
          {verdict[outcome]}
        </div>
      )}

      {checks && checks.length > 0 && (
        <ul className="m-0 flex flex-col gap-1.5 p-0" aria-label="Code checks">
          {checks.map((c, i) => (
            <li key={i} className="flex gap-3 text-sm leading-relaxed">
              <span className={`w-10 shrink-0 font-mono text-xs leading-6 ${c.ok ? "text-ink-muted" : "font-semibold text-ink"}`}>
                {c.ok ? "PASS" : "FIX"}
              </span>
              <span className={c.ok ? "text-ink-muted" : "text-ink"}>
                {c.ok ? c.label || c.message : `${c.line ? `Line ${c.line}: ` : ""}${c.message}`}
              </span>
            </li>
          ))}
        </ul>
      )}

      {run && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
          <div className="overflow-hidden rounded-xl border border-line bg-[#050505]">
            <div className="flex justify-between border-b border-line px-3 py-2 font-mono text-xs text-ink-muted">
              <span>Terminal</span>
              <span>Ran in your browser</span>
            </div>
            <pre className="m-0 max-h-80 overflow-auto whitespace-pre-wrap p-4 font-mono text-[13px] leading-relaxed text-[#d4d4d4]">
              {run.stdout || (run.error ? "" : "(no output)")}
              {run.error && <span className="text-ink">{run.error}</span>}
            </pre>
            {outcome === "differs" && (
              <details className="border-t border-line">
                <summary className="cursor-pointer px-3 py-2 font-mono text-xs text-ink-muted">Expected output (recorded run)</summary>
                <pre className="m-0 whitespace-pre-wrap px-4 pb-4 font-mono text-[13px] leading-relaxed text-ink-soft">{lab.expectedOutput}</pre>
              </details>
            )}
          </div>
          <div className="rounded-xl border border-line bg-surface p-3">
            <p className="mb-2 font-mono text-xs text-ink-muted">VARIABLES AND MEMORY</p>
            <ul className="m-0 flex flex-col gap-1.5 p-0">
              {run.vars.map((v) => (
                <li key={v.name} className="rounded-md border border-line px-2.5 py-1.5 font-mono text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-ink">{v.name}</span>
                    <span className="text-ink-muted">{formatBytes(v.bytes)}</span>
                  </div>
                  <div className="text-ink-soft">{v.desc}</div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
      <p className="m-0 font-mono text-[11px] text-ink-faint">Reference output recorded with {lab.recordedWith}.</p>
    </div>
  );
}
