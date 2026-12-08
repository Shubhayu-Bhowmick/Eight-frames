"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { deleteNote, exportState, importState, type Note, type NoteKind } from "@/lib/storage";
import { useSavedState } from "@/lib/use-saved-state";
import { kindLabel, noteKinds } from "./note-kinds";

// "My notes" in the header: every note in one list, with filters,
// export, and import.
export function NotesButton() {
  const { notes } = useSavedState();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex min-h-11 items-center gap-2 rounded-lg px-4 text-ink-soft hover:text-ink"
      >
        My notes
        <span className="rounded-md bg-note px-1.5 font-mono text-xs text-on-note">{notes.length}</span>
      </button>
      {open && <NotesPanel notes={notes} onClose={() => setOpen(false)} />}
    </>
  );
}

function NotesPanel({ notes, onClose }: { notes: Note[]; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [filter, setFilter] = useState<NoteKind | "all">("all");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  const shown = notes.filter((n) => filter === "all" || n.kind === filter);
  const attached = shown.filter((n) => !n.detached);
  const detached = shown.filter((n) => n.detached);
  const pages = [...new Map(attached.map((n) => [n.page, n.pageTitle])).entries()];

  const download = () => {
    const blob = new Blob([exportState()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `8frames-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMessage("Backup downloaded. It holds your notes and your progress.");
  };

  const upload = async (file: File | undefined) => {
    if (!file) return;
    try {
      const result = importState(await file.text());
      setMessage(`Imported ${result.notes} notes and progress for ${result.topics} topics. Nothing was overwritten.`);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Couldn't read that file.");
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <dialog
      ref={ref}
      data-note-ui
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      aria-labelledby="notes-panel-title"
      className="my-0 ml-auto mr-0 h-dvh max-h-dvh w-[min(28rem,100vw)] border-0 border-l border-line bg-surface p-0 text-ink backdrop:bg-black/60"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <h2 id="notes-panel-title" className="m-0 font-display text-lg font-semibold">
            My notes <span className="font-mono text-sm text-ink-muted">· {notes.length}</span>
          </h2>
          <button type="button" onClick={onClose} className="min-h-11 rounded-lg px-3 text-ink-soft hover:text-ink">
            Close
          </button>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-line px-5 py-3" role="group" aria-label="Filter by kind">
          {[{ value: "all" as const, label: "All" }, ...noteKinds].map((k) => (
            <button
              key={k.value}
              type="button"
              aria-pressed={filter === k.value}
              onClick={() => setFilter(k.value)}
              className={`min-h-9 rounded-full px-3 text-sm ${
                filter === k.value ? "bg-note text-on-note" : "border border-line-strong text-ink-soft"
              }`}
            >
              {k.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {shown.length === 0 && (
            <p className="text-sm leading-relaxed text-ink-muted">
              {notes.length === 0
                ? "No notes yet. On any lesson or map, press “Add a note” and click a paragraph, widget, check, or map node."
                : "No notes of this kind."}
            </p>
          )}
          {pages.map(([page, title]) => (
            <section key={page} className="mb-6">
              <h3 className="mb-2.5 font-mono text-xs uppercase text-ink-muted">{title}</h3>
              <ul className="flex flex-col gap-2.5">
                {attached
                  .filter((n) => n.page === page)
                  .map((n) => (
                    <NoteRow key={n.id} note={n} onOpen={onClose} />
                  ))}
              </ul>
            </section>
          ))}
          {detached.length > 0 && (
            <section className="mb-6">
              <h3 className="mb-1 font-mono text-xs uppercase text-ink-muted">Detached notes</h3>
              <p className="mb-2.5 text-xs leading-relaxed text-ink-faint">
                The text these notes were attached to has changed. They are kept here so nothing is lost.
              </p>
              <ul className="flex flex-col gap-2.5">
                {detached.map((n) => (
                  <NoteRow key={n.id} note={n} onOpen={onClose} />
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="border-t border-line px-5 py-4">
          <div className="flex flex-wrap gap-2.5">
            <button type="button" onClick={download} className="min-h-11 rounded-[10px] bg-accent px-4 text-sm font-semibold text-on-accent">
              Export backup
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="min-h-11 rounded-[10px] border border-line-strong px-4 text-sm text-ink"
            >
              Import backup
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              aria-label="Choose a backup file"
              onChange={(e) => upload(e.target.files?.[0])}
            />
          </div>
          <p className="mb-0 mt-2.5 text-xs leading-relaxed text-ink-muted" aria-live="polite">
            {message || "Notes and progress are saved in this browser only. Export a backup to keep them safe."}
          </p>
        </div>
      </div>
    </dialog>
  );
}

function NoteRow({ note, onOpen }: { note: Note; onOpen: () => void }) {
  return (
    <li className="rounded-[4px] bg-note px-3.5 py-3 text-[13px] leading-snug text-on-note">
      <div className="mb-1 flex items-center justify-between gap-3 font-mono text-[11px] uppercase">
        <span>{kindLabel(note.kind)}</span>
        <span className="flex gap-3 normal-case">
          {!note.detached && (
            <Link href={`${note.page}#note-${note.id}`} onClick={onOpen} className="text-on-note underline-offset-2 hover:underline">
              Open
            </Link>
          )}
          <button
            type="button"
            onClick={() => window.confirm("Delete this note?") && deleteNote(note.id)}
            className="underline-offset-2 hover:underline"
          >
            Delete
          </button>
        </span>
      </div>
      <p className="m-0 whitespace-pre-wrap">{note.body}</p>
      {note.quote && <p className="mb-0 mt-1.5 truncate text-[12px] opacity-70">on “{note.quote}”</p>}
      {note.detached && <p className="mb-0 mt-1 text-[12px] opacity-70">from {note.pageTitle}</p>}
    </li>
  );
}
