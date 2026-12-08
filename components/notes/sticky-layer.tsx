"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { addNote, deleteNote, updateNote, type Note, type NoteKind } from "@/lib/storage";
import { useSavedState } from "@/lib/use-saved-state";
import { anchorKindOf, kindLabel, noteKinds } from "./note-kinds";

// Sticky notes for one page. Notes attach to elements with a data-anchor
// attribute (lesson blocks, paragraphs, widgets, checks, mind-map nodes).
// "Add a note" turns on note mode: click any of those to write a note,
// or select text first to quote it.

type Draft =
  | { mode: "new"; anchorId: string; quote: string }
  | { mode: "edit"; note: Note };

const SLOT_ATTR = "data-note-slot";
const clean = (s: string) => s.replace(/\s+/g, " ").trim();

function textWithoutNotes(el: Element): string {
  const copy = el.cloneNode(true) as Element;
  copy.querySelectorAll(`[${SLOT_ATTR}]`).forEach((n) => n.remove());
  return clean(copy.textContent ?? "");
}

function findAnchor(target: EventTarget | Node | null): HTMLElement | null {
  const el = target instanceof Element ? target : target instanceof Node ? target.parentElement : null;
  if (!el || el.closest(`[${SLOT_ATTR}], [data-note-ui]`)) return null;
  return el.closest<HTMLElement>("[data-anchor]");
}

export function StickyLayer({ pageTitle }: { pageTitle: string }) {
  const page = usePathname();
  // Next.js can keep a visited page mounted but hidden, so every search is
  // scoped to this page's root element, never the whole document.
  const markerRef = useRef<HTMLSpanElement>(null);
  const root = useCallback(
    (): ParentNode => markerRef.current?.closest("[data-page-root]") ?? document,
    [],
  );
  const state = useSavedState();
  const notes = useMemo(() => state.notes.filter((n) => n.page === page), [state.notes, page]);
  const [noting, setNoting] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [slots, setSlots] = useState<Map<string, HTMLElement>>(new Map());

  // Find where each note belongs, re-attach notes whose text moved, and
  // create a slot inside each anchor to render its notes into.
  useEffect(() => {
    const anchors = Array.from(root().querySelectorAll<HTMLElement>("[data-anchor]"));
    const byId = new Map(anchors.map((a) => [a.dataset.anchor!, a]));
    const next = new Map<string, HTMLElement>();

    for (const note of notes) {
      let el = byId.get(note.anchorId);
      if (!el && note.quote) {
        const q = clean(note.quote).slice(0, 80);
        // Pick the smallest element that still contains the quote, so a
        // paragraph's note doesn't jump to the whole block around it.
        el = anchors
          .map((a) => ({ a, text: textWithoutNotes(a) }))
          .filter((x) => x.text.includes(q))
          .sort((x, y) => x.text.length - y.text.length)[0]?.a;
        if (el) updateNote(note.id, { anchorId: el.dataset.anchor!, detached: false }, false);
      }
      if (!el) {
        if (!note.detached) updateNote(note.id, { detached: true }, false);
        continue;
      }
      if (note.detached && el) updateNote(note.id, { detached: false }, false);
      const id = el.dataset.anchor!;
      if (!next.has(id)) {
        let slot = el.querySelector<HTMLElement>(`:scope > [${SLOT_ATTR}]`);
        if (!slot) {
          slot = document.createElement("span");
          slot.setAttribute(SLOT_ATTR, "");
          slot.className = "relative z-20 block";
          el.appendChild(slot);
        }
        next.set(id, slot);
      }
    }

    // Remove slots that no longer hold notes.
    root()
      .querySelectorAll<HTMLElement>(`[${SLOT_ATTR}]`)
      .forEach((slot) => {
        if (![...next.values()].includes(slot)) slot.remove();
      });
    // Render into the new slots on the next frame.
    const frame = requestAnimationFrame(() => setSlots(next));
    return () => cancelAnimationFrame(frame);
  }, [notes, root]);

  // Remove this page's slots when it unmounts or is hidden.
  useEffect(() => () => root().querySelectorAll(`[${SLOT_ATTR}]`).forEach((s) => s.remove()), [root]);

  // Scroll to a note when arriving from the notes panel (#note-<id>).
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith("#note-") && slots.size > 0) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: "center" });
    }
  }, [slots]);

  const startNote = useCallback((el: HTMLElement, quote?: string) => {
    setNoting(false);
    setDraft({ mode: "new", anchorId: el.dataset.anchor!, quote: quote ?? textWithoutNotes(el).slice(0, 160) });
  }, []);

  // Note mode: highlight the anchor under the pointer, and open the editor
  // on click or Enter instead of following links.
  useEffect(() => {
    if (!noting) return;
    const scope = root();
    const inScope = (el: HTMLElement | null) => (el && (scope === document || (scope as Element).contains(el)) ? el : null);
    const anchors = Array.from(scope.querySelectorAll<HTMLElement>("[data-anchor]"));
    const added: HTMLElement[] = [];
    anchors.forEach((a) => {
      if (!a.hasAttribute("tabindex")) {
        a.setAttribute("tabindex", "0");
        added.push(a);
      }
    });
    let hovered: HTMLElement | null = null;
    const setHover = (el: HTMLElement | null) => {
      hovered?.removeAttribute("data-note-target");
      hovered = el;
      hovered?.setAttribute("data-note-target", "");
    };
    const onMove = (e: MouseEvent) => setHover(inScope(findAnchor(e.target)));
    const onClick = (e: MouseEvent) => {
      const el = inScope(findAnchor(e.target));
      if (!el) return;
      e.preventDefault();
      e.stopPropagation();
      startNote(el);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNoting(false);
      if (e.key === "Enter" && document.activeElement instanceof HTMLElement && document.activeElement.dataset.anchor) {
        e.preventDefault();
        startNote(document.activeElement);
      }
    };
    document.body.classList.add("noting");
    document.addEventListener("mousemove", onMove);
    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKey);
    return () => {
      setHover(null);
      document.body.classList.remove("noting");
      added.forEach((a) => a.removeAttribute("tabindex"));
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKey);
    };
  }, [noting, startNote, root]);

  const onAddClick = () => {
    if (noting) return setNoting(false);
    // Text selected? Attach the note to it straight away.
    const sel = window.getSelection();
    const quote = sel ? clean(sel.toString()) : "";
    const el = quote && sel ? findAnchor(sel.anchorNode) : null;
    if (el) {
      sel?.removeAllRanges();
      return startNote(el, quote.slice(0, 160));
    }
    setNoting(true);
  };

  const save = (kind: NoteKind, body: string) => {
    if (!draft) return;
    if (draft.mode === "new") {
      addNote({ page, pageTitle, anchorId: draft.anchorId, anchorKind: anchorKindOf(draft.anchorId), quote: draft.quote, kind, body });
    } else {
      updateNote(draft.note.id, { kind, body });
    }
    setDraft(null);
  };

  return (
    <>
      <span ref={markerRef} hidden />
      {[...slots.entries()].map(([anchorId, slot]) =>
        createPortal(
          <NoteStack
            notes={notes.filter((n) => n.anchorId === anchorId)}
            onEdit={(note) => setDraft({ mode: "edit", note })}
          />,
          slot,
          anchorId,
        ),
      )}

      <div data-note-ui className="fixed bottom-5 right-5 z-40 flex max-w-[calc(100vw-2.5rem)] flex-col items-end gap-2">
        {noting && (
          <p className="m-0 max-w-xs rounded-lg border border-line-strong bg-surface-raised px-3 py-2 text-sm text-ink-soft" role="status">
            Click any paragraph, widget, check, or map node to add a note. Tip: select text first to quote it. Press Esc to cancel.
          </p>
        )}
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onAddClick}
          aria-pressed={noting}
          className="flex min-h-11 items-center gap-2 rounded-full bg-note px-5 font-medium text-on-note shadow-[0_8px_24px_rgba(0,0,0,0.6)]"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M4 4h16v11l-5 5H4z" />
            <path d="M15 20v-5h5" />
          </svg>
          {noting ? "Cancel" : "Add a note"}
        </button>
      </div>

      {draft && <NoteEditor draft={draft} onSave={save} onCancel={() => setDraft(null)} />}
    </>
  );
}

function NoteStack({ notes, onEdit }: { notes: Note[]; onEdit: (n: Note) => void }) {
  return (
    <span data-note-ui className="my-3 flex flex-col gap-2.5">
      {notes.map((n, i) => (
        <span
          key={n.id}
          id={`note-${n.id}`}
          className={`block max-w-md rounded-[3px] bg-note px-3.5 py-3 text-left font-sans text-[13px] font-normal leading-snug tracking-normal text-on-note shadow-[0_8px_18px_rgba(0,0,0,0.5)] ${
            i % 2 ? "rotate-[0.8deg]" : "-rotate-[0.8deg]"
          }`}
        >
          <span className="mb-1 flex items-center justify-between gap-3 font-mono text-[11px] uppercase">
            <span>{kindLabel(n.kind)}</span>
            <span className="flex gap-3 normal-case">
              <button type="button" onClick={() => onEdit(n)} className="underline-offset-2 hover:underline">
                Edit
              </button>
              <button
                type="button"
                onClick={() => window.confirm("Delete this note?") && deleteNote(n.id)}
                className="underline-offset-2 hover:underline"
              >
                Delete
              </button>
            </span>
          </span>
          <span className="block whitespace-pre-wrap">{n.body}</span>
        </span>
      ))}
    </span>
  );
}

function NoteEditor({ draft, onSave, onCancel }: { draft: Draft; onSave: (k: NoteKind, b: string) => void; onCancel: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const bodyId = useId();
  const [kind, setKind] = useState<NoteKind>(draft.mode === "edit" ? draft.note.kind : "question");
  const [body, setBody] = useState(draft.mode === "edit" ? draft.note.body : "");
  const [error, setError] = useState("");
  const quote = draft.mode === "edit" ? draft.note.quote : draft.quote;

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      data-note-ui
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-2xl border border-line-strong bg-surface-raised p-0 text-ink backdrop:bg-black/70"
      aria-labelledby={`${bodyId}-title`}
    >
      <form
        className="flex flex-col gap-4 p-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (!body.trim()) return setError("Write something first.");
          onSave(kind, body.trim());
        }}
      >
        <h2 id={`${bodyId}-title`} className="m-0 font-display text-lg font-semibold">
          {draft.mode === "edit" ? "Edit note" : "New note"}
        </h2>
        {quote && (
          <blockquote className="m-0 border-l-2 border-note pl-3 text-sm leading-relaxed text-ink-muted">
            {quote.length > 140 ? `${quote.slice(0, 140)}…` : quote}
          </blockquote>
        )}
        <fieldset className="m-0 border-0 p-0">
          <legend className="mb-2 text-sm text-ink-soft">Kind</legend>
          <div className="flex flex-wrap gap-2">
            {noteKinds.map((k) => (
              <label
                key={k.value}
                className={`cursor-pointer rounded-full px-3.5 py-2 text-sm ${
                  kind === k.value ? "bg-note text-on-note" : "border border-line-strong text-ink-soft"
                }`}
              >
                <input
                  type="radio"
                  name="kind"
                  value={k.value}
                  checked={kind === k.value}
                  onChange={() => setKind(k.value)}
                  className="sr-only"
                />
                {k.label}
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor={bodyId} className="mb-2 block text-sm text-ink-soft">
            Note
          </label>
          <textarea
            id={bodyId}
            autoFocus
            rows={4}
            value={body}
            onChange={(e) => {
              setBody(e.target.value);
              setError("");
            }}
            className="w-full resize-y rounded-[10px] border border-line-strong bg-bg p-3 text-[15px] text-ink outline-none focus:border-ink"
          />
          {error && <p className="mb-0 mt-1.5 text-[13px] text-ink-soft">{error}</p>}
        </div>
        <div className="flex justify-end gap-2.5">
          <button type="button" onClick={onCancel} className="min-h-11 rounded-[10px] border border-line-strong px-5 text-ink">
            Cancel
          </button>
          <button type="submit" className="min-h-11 rounded-[10px] bg-note px-5 font-semibold text-on-note">
            Save note
          </button>
        </div>
      </form>
    </dialog>
  );
}
