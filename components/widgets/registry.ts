import type { ComponentType } from "react";
import { AgentTrace } from "./agent-trace";
import { Attention } from "./attention";
import { ContextWindow } from "./context-window";
import { DepthFold } from "./depth-fold";
import { EdgeFilter } from "./edge-filter";
import { EmbeddingSpace } from "./embedding-space";
import { EvalNoise } from "./eval-noise";
import { EvalScorecard } from "./eval-scorecard";
import { FourInputs } from "./four-inputs";
import { GpuMemory } from "./gpu-memory";
import { KMeans } from "./k-means";
import { Ladder } from "./ladder";
import { LoraParams } from "./lora-params";
import { LossBars } from "./loss-bars";
import { LossBowl } from "./loss-bowl";
import { ModelFamilies } from "./model-families";
import { Neuron } from "./neuron";
import { NextToken } from "./next-token";
import { Overfitting } from "./overfitting";
import { ParameterExplorer } from "./parameter-explorer";
import { PixelShift } from "./pixel-shift";
import { PrefillDecode } from "./prefill-decode";
import { PromptInjection } from "./prompt-injection";
import { Quantize } from "./quantize";
import { ReluBend } from "./relu-bend";
import { Retrieval } from "./retrieval";
import { RnnMemory } from "./rnn-memory";
import { RuleOrModel } from "./rule-or-model";
import { SamplingFilters } from "./sampling-filters";
import { SoftmaxTemperature } from "./softmax-temperature";
import { StepSize } from "./step-size";
import { SystemBuilder } from "./system-builder";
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
  "next-token": { title: "Generate one word at a time", component: NextToken },
  "softmax-temperature": { title: "Turn the temperature dial", component: SoftmaxTemperature },
  "sampling-filters": { title: "Cut off the unlikely tail", component: SamplingFilters },
  "context-window": { title: "Shrink the context window", component: ContextWindow },
  "gpu-memory": { title: "Will it fit in memory?", component: GpuMemory },
  "quantize": { title: "Fewer bits per weight", component: Quantize },
  "prefill-decode": { title: "Prefill, then decode", component: PrefillDecode },
  "four-inputs": { title: "Change one input at a time", component: FourInputs },
  "ladder": { title: "Pick the cheapest fix", component: Ladder },
  "retrieval": { title: "Retrieve, then prompt", component: Retrieval },
  "lora-params": { title: "How few numbers LoRA trains", component: LoraParams },
  "agent-trace": { title: "Step through an agent run", component: AgentTrace },
  "prompt-injection": { title: "Stop an injected instruction", component: PromptInjection },
  "eval-scorecard": { title: "Score two versions", component: EvalScorecard },
  "eval-noise": { title: "How noisy is a small eval?", component: EvalNoise },
  "system-builder": { title: "Assemble the system", component: SystemBuilder },
};
