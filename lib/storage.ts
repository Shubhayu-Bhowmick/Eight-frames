// The only file that reads or writes localStorage.
// Everything a learner saves lives under one versioned key, so a database
// can replace this module later without changing any component.

export type TopicStatus = "in_progress" | "done";

export type CheckRecord = {
  answer: string;
  correct: boolean;
  attempts: number;
  updatedAt: string;
};

export type NoteKind = "question" | "confusing" | "insight" | "todo";
export type AnchorKind = "block" | "map-node" | "widget" | "check";

export type Note = {
  id: string;
  page: string; // path, e.g. "/learn/learning/why-models"
  pageTitle: string; // shown in the notes panel
  anchorId: string; // the data-anchor of the element it sticks to
  anchorKind: AnchorKind;
  quote: string; // text it was attached to; used to re-attach if the lesson changes
  kind: NoteKind;
  body: string;
  detached?: boolean; // true when its text is no longer on the page
  createdAt: string;
  updatedAt: string;
};

export type SavedState = {
  version: 1;
  progress: Record<string, TopicStatus>; // key: "<module>/<topic>"
  checks: Record<string, CheckRecord>; // key: check id
  notes: Note[];
  labs: Record<string, { code: string; updatedAt: string }>; // key: lab name
};

const KEY = "8frames:v1";
const CHANGE_EVENT = "8frames:change";

const empty = (): SavedState => ({ version: 1, progress: {}, checks: {}, notes: [], labs: {} });

let cache: SavedState | null = null;
let cacheRaw: string | null = null;

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null; // storage blocked (private mode, settings)
  }
}

// Returns the same object until the stored data changes, as
// useSyncExternalStore requires.
export function getState(): SavedState {
  if (typeof window === "undefined") return serverState;
  const raw = readRaw();
  if (cache && raw === cacheRaw) return cache;
  let parsed: SavedState = empty();
  if (raw) {
    try {
      const data = JSON.parse(raw);
      if (data && data.version === 1) parsed = { ...empty(), ...data };
    } catch {
      // Corrupt data: start fresh rather than crash.
    }
  }
  cache = parsed;
  cacheRaw = raw;
  return parsed;
}

const serverState: SavedState = empty();
export const getServerState = () => serverState;

function save(next: SavedState) {
  const raw = JSON.stringify(next);
  try {
    window.localStorage.setItem(KEY, raw);
  } catch {
    // Storage full or blocked: keep the change in memory for this visit.
  }
  cache = next;
  cacheRaw = raw;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) onChange(); // another tab changed it
  };
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function markVisited(topicKey: string) {
  const state = getState();
  if (state.progress[topicKey]) return;
  save({ ...state, progress: { ...state.progress, [topicKey]: "in_progress" } });
}

export function markDone(topicKey: string) {
  const state = getState();
  if (state.progress[topicKey] === "done") return;
  save({ ...state, progress: { ...state.progress, [topicKey]: "done" } });
}

export function recordCheck(checkId: string, answer: string, correct: boolean) {
  const state = getState();
  const prev = state.checks[checkId];
  // Once a check is passed, later wrong tries don't undo it.
  const record: CheckRecord = {
    answer: prev?.correct && !correct ? prev.answer : answer,
    correct: Boolean(prev?.correct) || correct,
    attempts: (prev?.attempts ?? 0) + 1,
    updatedAt: new Date().toISOString(),
  };
  save({ ...state, checks: { ...state.checks, [checkId]: record } });
}

export function saveLabCode(lab: string, code: string) {
  const state = getState();
  save({ ...state, labs: { ...state.labs, [lab]: { code, updatedAt: new Date().toISOString() } } });
}

export function resetProgress() {
  const state = getState();
  save({ ...state, progress: {}, checks: {} });
}

// ---- Sticky notes ----

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export function addNote(note: Omit<Note, "id" | "createdAt" | "updatedAt">): Note {
  const now = new Date().toISOString();
  const full: Note = { ...note, id: newId(), createdAt: now, updatedAt: now };
  const state = getState();
  save({ ...state, notes: [...state.notes, full] });
  return full;
}

export function updateNote(id: string, changes: Partial<Omit<Note, "id" | "createdAt">>, touch = true) {
  const state = getState();
  save({
    ...state,
    notes: state.notes.map((n) =>
      n.id === id ? { ...n, ...changes, updatedAt: touch ? new Date().toISOString() : n.updatedAt } : n,
    ),
  });
}

export function deleteNote(id: string) {
  const state = getState();
  save({ ...state, notes: state.notes.filter((n) => n.id !== id) });
}

// ---- Backup ----

export function exportState(): string {
  return JSON.stringify({ ...getState(), exportedAt: new Date().toISOString() }, null, 2);
}

// Merges a backup into what is saved, so nothing is lost: notes are
// matched by id (the newer edit wins), progress keeps the furthest status,
// and a check passed in either copy stays passed.
export function importState(json: string): { notes: number; topics: number } {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new Error("That file isn't valid JSON.");
  }
  const d = data as Partial<SavedState>;
  if (!d || d.version !== 1 || !Array.isArray(d.notes) || typeof d.progress !== "object" || typeof d.checks !== "object") {
    throw new Error("That file isn't an 8 Frames backup.");
  }
  const state = getState();

  const notes = new Map(state.notes.map((n) => [n.id, n]));
  for (const n of d.notes as Note[]) {
    if (!n || typeof n.id !== "string" || typeof n.body !== "string") continue;
    const mine = notes.get(n.id);
    if (!mine || String(n.updatedAt) > String(mine.updatedAt)) notes.set(n.id, n);
  }

  const progress = { ...state.progress };
  for (const [k, v] of Object.entries(d.progress ?? {})) {
    if (v === "done" || (v === "in_progress" && !progress[k])) progress[k] = v;
  }

  const checks = { ...state.checks };
  for (const [k, v] of Object.entries(d.checks ?? {})) {
    const mine = checks[k];
    if (!mine || (v.correct && !mine.correct)) checks[k] = v;
  }

  const labs = { ...state.labs };
  for (const [k, v] of Object.entries(d.labs ?? {})) {
    if (!labs[k] || String(v.updatedAt) > String(labs[k].updatedAt)) labs[k] = v;
  }

  save({ ...state, notes: [...notes.values()], progress, checks, labs });
  return { notes: d.notes.length, topics: Object.keys(d.progress ?? {}).length };
}
