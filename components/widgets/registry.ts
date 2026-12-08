import type { ComponentType } from "react";
import { ParameterExplorer } from "./parameter-explorer";
import { RuleOrModel } from "./rule-or-model";

// Widgets that topics can use with <Interactive name="..." />.
// Add a widget here, then list its name in content/README.md.
export const widgets: Record<string, { title: string; component: ComponentType }> = {
  "rule-or-model": { title: "Rule or model?", component: RuleOrModel },
  "parameter-explorer": { title: "Drag the parameters", component: ParameterExplorer },
};
