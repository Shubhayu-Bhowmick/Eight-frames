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

export type Note = {
  id: string;
  page: string;
  anchorId: string;
  anchorKind: "block" | "map-node" | "widget" | "check";
  quote: string;
  kind: "question" | "confusing" | "insight" | "todo";
  body: string;
  createdAt: string;
  updatedAt: string;
};

export type SavedState = {
  version: 1;
  progress: Record<string, TopicStatus>; // key: "<module>/<topic>"
  checks: Record<string, CheckRecord>; // key: check id
  notes: Note[];
};

const KEY = "8frames:v1";
const CHANGE_EVENT = "8frames:change";

const empty = (): SavedState => ({ version: 1, progress: {}, checks: {}, notes: [] });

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

export function resetProgress() {
  const state = getState();
  save({ ...state, progress: {}, checks: {} });
}
