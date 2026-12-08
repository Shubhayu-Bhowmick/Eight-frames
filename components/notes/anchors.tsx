import { isValidElement, type ComponentPropsWithoutRef, type ReactNode } from "react";

// Gives every paragraph, heading, list item, and code block in a lesson a
// stable data-anchor built from its text, so sticky notes can attach to it.
// If the text changes, notes re-attach by their quoted text (see sticky-layer.tsx).

function textOf(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

function hash(text: string): string {
  let h = 5381;
  const t = text.replace(/\s+/g, " ").trim();
  for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

const anchor = (prefix: string, children: ReactNode) => `${prefix}:${hash(textOf(children))}`;

export const anchoredElements = {
  p: (props: ComponentPropsWithoutRef<"p">) => <p data-anchor={anchor("p", props.children)} {...props} />,
  li: (props: ComponentPropsWithoutRef<"li">) => <li data-anchor={anchor("li", props.children)} {...props} />,
  h2: (props: ComponentPropsWithoutRef<"h2">) => <h2 data-anchor={anchor("h", props.children)} {...props} />,
  h3: (props: ComponentPropsWithoutRef<"h3">) => <h3 data-anchor={anchor("h", props.children)} {...props} />,
  pre: (props: ComponentPropsWithoutRef<"pre">) => (
    <div data-anchor={anchor("code", props.children)}>
      <pre {...props} />
    </div>
  ),
};
