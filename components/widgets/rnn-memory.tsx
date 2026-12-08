"use client";

import { useState } from "react";
import { Caption, Plot, Readout, Readouts, Slider } from "./ui";

// Topic 2.8: an RNN multiplies its old memory at every step, so early words fade.
export function RnnMemory() {
  const [keep, setKeep] = useState(0.5);
  const steps = 20;
  const influence = Array.from({ length: steps + 1 }, (_, t) => keep ** t);
  const X = (t: number) => 40 + (t / steps) * 545;
  const Y = (v: number) => 225 - v * 200;
  const after = influence[steps];

  return (
    <div>
      <Slider label="memory kept per step" value={keep} onChange={setKeep} min={0.3} max={0.98} step={0.02} format={(n) => n.toFixed(2)} />
      <Plot label={`Influence of word 1 after each step. After 20 steps it is ${after.toPrecision(2)}.`}>
        {influence.map((v, t) => (
          <rect key={t} x={X(t) - 9} y={Y(v)} width="18" height={225 - Y(v)} fill={t === 0 ? "#ffffff" : "#a3a3a3"} rx="2" />
        ))}
        <text x="44" y="22" fill="#a3a3a3" fontSize="11">how much of word 1 is left in the memory</text>
        <text x="585" y="250" textAnchor="end" fill="#a3a3a3" fontSize="11">steps after word 1 (0 to 20)</text>
      </Plot>
      <Readouts>
        <Readout label="left after 5 words" value={influence[5].toPrecision(2)} />
        <Readout label="left after 20 words" value={after < 0.001 ? after.toExponential(1) : after.toPrecision(2)} />
        <Readout label="attention (2.10)" value="always 1 step" />
      </Readouts>
      <Caption>
        Each step multiplies the old memory, so word 1 fades like an echo. Even keeping 98% per step leaves only about two thirds after 20 words.
        Attention avoids the chain entirely: every word can look straight at every other word.
      </Caption>
    </div>
  );
}
