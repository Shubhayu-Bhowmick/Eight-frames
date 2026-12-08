"use client";

import { useState } from "react";
import { Caption, Readout, Readouts, Slider } from "./ui";

// Topic 3.5: the model sees only the last N tokens. Anything earlier is gone.
const chat =
  "User: Hi, I am Ada and I review supplier contracts. Assistant: Hello Ada, how can I help? User: Summarise clause 3 about payment terms. Assistant: Payment is due within 45 days of the invoice date. User: And late payments? Assistant: They incur interest at 2 percent per month. User: What is my name?";
const tokens = chat.split(" ");

export function ContextWindow() {
  const [win, setWin] = useState(tokens.length);
  const start = tokens.length - win;
  const sees = tokens.slice(start).some((t) => t.startsWith("Ada"));
  return (
    <div>
      <Slider label="context window" value={win} onChange={setWin} min={8} max={tokens.length} step={1} format={(n) => `${n} tok`} />
      <p className="mb-0 mt-4 font-mono text-[13px] leading-loose">
        {tokens.map((t, i) => (
          <span
            key={i}
            className={`mr-1 inline-block rounded px-1 ${i < start ? "text-ink-faint line-through decoration-ink-faint" : t.startsWith("Ada") ? "bg-note text-on-note" : "bg-surface-raised text-ink"}`}
          >
            {t}
          </span>
        ))}
      </p>
      <Readouts>
        <Readout label="tokens the model sees" value={`${win} of ${tokens.length}`} />
        <Readout label="attention pairs (n × n)" value={(win * win).toLocaleString("en-US")} />
        <Readout label="can it answer “What is my name?”" value={sees ? "yes" : "no: Ada is gone"} />
      </Readouts>
      <Caption>
        Each word here stands in for one token. The model has no other memory of this chat: whatever falls outside the window simply does not exist for
        it. Attention compares every pair of tokens, so doubling the window makes that work four times bigger.
      </Caption>
    </div>
  );
}
