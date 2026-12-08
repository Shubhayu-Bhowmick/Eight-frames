import type { AnchorKind, NoteKind } from "@/lib/storage";

export const noteKinds: { value: NoteKind; label: string }[] = [
  { value: "question", label: "Question" },
  { value: "insight", label: "Insight" },
  { value: "confusing", label: "Confusing" },
  { value: "todo", label: "To-do" },
];

export const kindLabel = (k: NoteKind) => noteKinds.find((n) => n.value === k)?.label ?? k;

export function anchorKindOf(anchorId: string): AnchorKind {
  if (anchorId.startsWith("map:") || anchorId.startsWith("course:")) return "map-node";
  if (anchorId.startsWith("widget:")) return "widget";
  if (anchorId.startsWith("check:")) return "check";
  return "block";
}
