"use client";

import { useState } from "react";
import { Choice } from "./choice";
import { Caption } from "./ui";

// Topic 5.1: weights, context, sampling, and numerics together decide the answer.
// The answers are written by hand to show each input's typical effect.
export function FourInputs() {
  const [weights, setWeights] = useState("general instruct model");
  const [context, setContext] = useState("question only");
  const [sampling, setSampling] = useState("temperature 0");
  const [numerics, setNumerics] = useState("FP16");

  const withClause = context === "question + clause 1";
  const tuned = weights === "fine-tuned on your reports";
  const facts = withClause
    ? ["30 days written notice [1]", "30 days, given in writing [1]", "30 days written notice from either party [1]"]
    : ["usually 30 days", "typically 60 to 90 days", "often one month"];
  const say = (f: string) => (tuned ? `Notice period: ${f}.` : `The notice period is ${f}.`);
  const greedyPick = numerics === "Q4_K_M" && withClause ? 1 : 0; // a near-tie can flip under different numerics
  const runs = sampling === "temperature 0" ? [0, 0, 0].map(() => say(facts[greedyPick])) : facts.map(say);
  const repeatable = sampling === "temperature 0";

  return (
    <div>
      <p className="mb-3 mt-0 font-mono text-sm text-ink-soft">Question: “What is the notice period?”</p>
      <div className="grid gap-2">
        <Choice label="1. weights" options={["general instruct model", "fine-tuned on your reports"]} value={weights} onChange={setWeights} />
        <Choice label="2. context" options={["question only", "question + clause 1"]} value={context} onChange={setContext} />
        <Choice label="3. sampling" options={["temperature 0", "temperature 1"]} value={sampling} onChange={setSampling} />
        <Choice label="4. numerics" options={["FP16", "Q4_K_M"]} value={numerics} onChange={setNumerics} />
      </div>
      <ol className="mt-4 flex list-none flex-col gap-1.5 p-0">
        {runs.map((r, i) => (
          <li key={i} className="rounded-md border border-line px-3 py-2 font-mono text-sm">
            <span className="mr-2 text-ink-faint">run {i + 1}</span>
            {r}
          </li>
        ))}
      </ol>
      <Caption>
        {withClause
          ? "With the clause in context, every run states the true fact. "
          : repeatable
            ? "Without the clause, the model can only guess; at temperature 0 it repeats the same guess, which looks reliable but is not from the contract. "
            : "Without the clause, the model guesses, and the guesses disagree. "}
        {repeatable
          ? "At temperature 0 the three runs match, but a different number format can still pick a different word where two are almost tied."
          : "At temperature 1 each run samples differently."}
        {tuned ? " Fine-tuning changed the format, not the facts." : ""}
      </Caption>
    </div>
  );
}
