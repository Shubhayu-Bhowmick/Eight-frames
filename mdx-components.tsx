import type { MDXComponents } from "mdx/types";
import { Interactive, RunIt, WorkedExample } from "@/components/lesson/blocks";
import { Check } from "@/components/lesson/check";

// Components available in every MDX file under content/.
// WhereWeAre, Question, and MentalModel need the topic's data, so the lesson
// page passes them in (see app/learn/[module]/[topic]/page.tsx).
const components: MDXComponents = {
  WorkedExample,
  Interactive,
  RunIt,
  Check,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
