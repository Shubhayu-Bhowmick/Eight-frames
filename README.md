# 8 Frames

**From one neuron to your own offline LLM.**

8 Frames is an interactive course for developers. It builds a working mental model of the whole stack, from deep learning to inference, LLMs, agents, and fine-tuning, and ends with a private, task-tuned model running on your own laptop.

## How the course works

The course is built on eight mental models, called frames. Each frame is one sentence with slots, and every topic fills a slot.

| # | Frame | The question it answers |
|---|---|---|
| 1 | Learning | How can a program learn its own rules from examples? |
| 2 | Representation | How can a model build its own features from raw data? |
| 3 | Generation | How does a model create new text? |
| 4 | Cost | What does it take to run a model on your own machine? |
| 5 | Context | What decides an answer, and which part should you change? |
| 6 | Loop | How does a model look things up and take actions? |
| 7 | Measurement | How do you know a change made it better? |
| 8 | System | How do the frames become one private assistant? |

Every lesson follows the same seven steps: where we are, the question, the mental model, a worked example with real numbers, an interactive widget, a check, and a code lab you run in the browser.

Learners can pin sticky notes on any paragraph, widget, or mind-map node.

## Editing the course

All course content lives in [`content/`](content/): one folder per module, one MDX file per topic, numbered in teaching order. You never need to touch the app code to change a lesson. Read [`content/README.md`](content/README.md) for the layout and writing rules, then run:

```bash
npm run check:content
```

## Status

Version 1 is in progress: Modules 1 and 2, no sign-in. Progress, check answers, and sticky notes are saved in your browser; use "My notes" → "Export backup" to keep a copy.

## Development

Requires Node.js 20 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

This project uses Next.js 16.5. Its APIs differ from older versions, so read the docs bundled in `node_modules/next/dist/docs/` before changing framework code (see `AGENTS.md`).

## Stack

- Next.js (App Router), React, TypeScript
- Tailwind CSS 4
- MDX for lesson content, loaded from `content/` with `@next/mdx`
- Pyodide for in-browser Python code labs (coming later)
