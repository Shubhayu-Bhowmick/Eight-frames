"use client";

import { useSyncExternalStore } from "react";
import { getServerState, getState, subscribe, type SavedState } from "./storage";

// Reads the learner's saved state and re-renders when it changes,
// including changes made in another tab. On the server and during
// hydration it returns an empty state, so pages render the same HTML.
export function useSavedState(): SavedState {
  return useSyncExternalStore(subscribe, getState, getServerState);
}

export type TopicRef = { key: string; checkIds: string[] };

export function topicStatus(state: SavedState, topic: TopicRef): "not_started" | "in_progress" | "done" {
  const checksPassed = topic.checkIds.length > 0 && topic.checkIds.every((id) => state.checks[id]?.correct);
  if (checksPassed || state.progress[topic.key] === "done") return "done";
  if (state.progress[topic.key]) return "in_progress";
  return "not_started";
}
