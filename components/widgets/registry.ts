import type { ComponentType } from "react";
import { Attention } from "./attention";
import { DepthFold } from "./depth-fold";
import { EdgeFilter } from "./edge-filter";
import { EmbeddingSpace } from "./embedding-space";
import { KMeans } from "./k-means";
import { LossBars } from "./loss-bars";
import { LossBowl } from "./loss-bowl";
import { ModelFamilies } from "./model-families";
import { Neuron } from "./neuron";
import { Overfitting } from "./overfitting";
import { ParameterExplorer } from "./parameter-explorer";
import { PixelShift } from "./pixel-shift";
import { ReluBend } from "./relu-bend";
import { RnnMemory } from "./rnn-memory";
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
  "neuron": { title: "One neuron, every number", component: Neuron },
  "relu-bend": { title: "Turn the bend on and off", component: ReluBend },
  "depth-fold": { title: "Add layers, multiply bends", component: DepthFold },
  "edge-filter": { title: "Slide a filter over an image", component: EdgeFilter },
  "rnn-memory": { title: "Watch an early word fade", component: RnnMemory },
  "embedding-space": { title: "Words as points", component: EmbeddingSpace },
  "attention": { title: "Where does “it” look?", component: Attention },
};
