import type { ComponentType } from "react";
import { KMeans } from "./k-means";
import { LossBars } from "./loss-bars";
import { LossBowl } from "./loss-bowl";
import { ModelFamilies } from "./model-families";
import { Overfitting } from "./overfitting";
import { ParameterExplorer } from "./parameter-explorer";
import { PixelShift } from "./pixel-shift";
import { RuleOrModel } from "./rule-or-model";
import { StepSize } from "./step-size";
import { TrainingLoop } from "./training-loop";

// Widgets that topics can use with <Interactive name="..." />.
// Add a widget here, then list its name in content/README.md.
export const widgets: Record<string, { title: string; component: ComponentType }> = {
  "rule-or-model": { title: "Rule or model?", component: RuleOrModel },
  "parameter-explorer": { title: "Drag the parameters", component: ParameterExplorer },
  "loss-bars": { title: "Measure the errors", component: LossBars },
  "loss-bowl": { title: "Find the slope of the bowl", component: LossBowl },
  "step-size": { title: "Pick a learning rate", component: StepSize },
  "training-loop": { title: "Watch the loop learn", component: TrainingLoop },
  "overfitting": { title: "Too simple, just right, too flexible", component: Overfitting },
  "model-families": { title: "Three models, same data", component: ModelFamilies },
  "k-means": { title: "Find groups without labels", component: KMeans },
  "pixel-shift": { title: "Move the letter", component: PixelShift },
};
