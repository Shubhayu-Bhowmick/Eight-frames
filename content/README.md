# Editing the course content

Everything learners read in 8 Frames lives in this folder. You never need to touch `app/`, `components/`, or `lib/` to change the course.

## Folder layout

```
content/
  README.md                 this guide
  course.json               course title and tagline
  glossary.json             terms and plain definitions
  01-learning/              one folder per module
    module.json             the module's question, topic groups, and bridge
    01-why-models.mdx       one file per topic, in teaching order
    02-parameters.mdx
    images/                 pictures used by this module's topics
    labs/
      gradient-descent/     one folder per code lab
        lab.json            title, task, and hints
        starter.py          the code the learner starts with
        solution.py         the reference answer
        output.txt          output recorded from a real run of solution.py
  02-representation/
    module.json
    ...
```

## Naming rules

- **The number prefix sets the order.** Module folders are `NN-name`, topic files are `NN-name.mdx`, both numbered from `01` with no gaps. To move a topic, rename its file.
- **The number never appears in the URL.** `01-learning/02-parameters.mdx` is served at `/learn/learning/parameters`.
- Names use lowercase letters, digits, and hyphens only.

## module.json

```json
{
  "title": "Learning",
  "question": "How can a program learn its own rules from examples?",
  "status": "open",
  "groups": ["Why models", "The training loop", "Judging and choosing models", "Bridge"],
  "bridge": "One or two sentences on why the next module exists."
}
```

- `status` is `"open"` (learners can see it) or `"soon"` (shown on the map as coming soon). An open module needs at least one topic.
- `groups` are the themes shown on the module's mind map. Every topic names one of them.

## A topic file

Each topic is one MDX file: a short header between `---` lines, then the lesson blocks in this order.

```mdx
---
title: Why use a model at all?
group: Why models
mentalModel: A rule is an instruction you write yourself, and a model learns its own instructions from examples.
---

<WhereWeAre>
One line: where the learner is coming from and why this topic comes now.
</WhereWeAre>

<Question>
The question a developer would naturally ask.
</Question>

<MentalModel>
Up to three plain sentences that explain the mental-model line from the header.
</MentalModel>

<WorkedExample title="A short title">
Small, real numbers, step by step.
</WorkedExample>

<Interactive name="loss-bowl" />

<Check
  id="unique-check-id"
  question="A short question the learner answers before moving on."
  options={["Rule", "Model"]}
  answer="Rule"
  hint="Splits the step into something smaller. Never gives the answer."
  explanation="Why the answer is right, in one sentence."
/>

<RunIt>
A short code block and what it prints.
</RunIt>
```

### Header fields

| Field | Required | What it is |
|---|---|---|
| `title` | Yes | The topic's name. Wrap it in quotes if it contains a colon. |
| `group` | Yes | One of the module's `groups`. |
| `mentalModel` | Yes | The one-sentence mental model. It is shown in bold in the `<MentalModel>` block and saved to the learner's notebook. |

### Lesson blocks

| Block | Required | Notes |
|---|---|---|
| `<WhereWeAre>` | Yes | One or two sentences. Links to the previous and next topics are added automatically. |
| `<Question>` | Yes | One question. |
| `<MentalModel>` | Yes | Up to three sentences; the bold line comes from the header. |
| `<WorkedExample title="...">` | Yes | Real numbers. Markdown, lists, and code blocks work inside. |
| `<Interactive name="..." />` | No | A widget from the list below. |
| `<Check ... />` | Yes, at least one | With `options`, the learner picks one; without, they type an answer. `answer` can be a list of accepted spellings, such as `{["140000", "140,000"]}`. Every `id` must be unique across the course. |
| `<RunIt>` | One of these two | A short code block and what it prints. |
| `<CodeLab lab="..." />` | One of these two | A full code lab from `labs/<name>/`. The learner edits code, it is checked and run for real in the browser, and passing it counts as a check. |

### Widgets

| Name | What it does | Used in |
|---|---|---|
| `rule-or-model` | Sort six tasks into "write a rule" or "train a model" | 1.1 |
| `parameter-explorer` | Drag `w`, `b`, and size to see the predicted price and the line move | 1.2 |
| `loss-bars` | Drag a line's slope; see each error as a gap and its square as a bar | 1.3 |
| `loss-bowl` | Loss against `w` as a bowl, with the slope (gradient) at any point | 1.4 |
| `step-size` | Run gradient descent with a chosen learning rate: smooth, slow, bouncy, or diverging | 1.5 |
| `training-loop` | Watch a line fit 24 points step by step, with loss, `w`, and `b` | 1.6 |
| `overfitting` | Change curve flexibility and compare training error with test error | 1.7 |
| `model-families` | Fit the same data with linear regression, a decision tree, or k-nearest neighbors | 1.8 |
| `k-means` | Step through k-means grouping unlabeled points | 1.9 |
| `pixel-shift` | Move a 6×6 letter by one pixel and see which of its 36 numbers change | 1.10 |
| `neuron` | Set two inputs, two weights, and a bias; see the sum and the ReLU output | 2.1 |
| `relu-bend` | A two-neuron network with ReLU on or off: a bent line or a straight one | 2.2 |
| `depth-fold` | Add layers and watch the number of peaks double | 2.4 |
| `edge-filter` | Slide a 3×3 filter over a 6×6 image and paint the feature map | 2.7 |
| `rnn-memory` | See how much of word 1 is left after each step of an RNN | 2.8 |
| `embedding-space` | Words as 2D vectors; pick one to rank the rest by cosine similarity | 2.9 |
| `attention` | Query, key, and softmax for "it" in the trophy and suitcase sentence | 2.10 |
| `next-token` | Generate a clause word by word, greedy or sampled, from the eight Clause clauses | 3.2 |
| `softmax-temperature` | Divide five scores by a temperature and see the probabilities change | 3.3 |
| `sampling-filters` | Apply top-k and top-p, and see which tokens survive and their new probabilities | 3.4 |
| `context-window` | Shrink the window over a chat and see what the model can no longer see | 3.5 |
| `gpu-memory` | Pick a model, format, device, and context; see weights + KV cache + overhead against usable memory | 4.1 |
| `quantize` | Quantize eight weights to 16, 8, 4, 3, or 2 bits and see the stored integers and the error | 4.2 |
| `prefill-decode` | Prompt length, output length, and device; see time to first token and decode speed | 4.4 |
| `four-inputs` | Change weights, context, sampling, and numerics; see three runs of the same question | 5.1 |
| `ladder` | Pick a problem and see the cheapest customization rung that fixes it | 5.3 |
| `retrieval` | Type a question; rank the eight clauses and see the cited prompt | 5.4 |
| `lora-params` | Matrix size and rank; see how many numbers LoRA trains | 5.6 |
| `agent-trace` | Step through one agent run: observe, decide, act, including a denied tool | 6.1 |
| `prompt-injection` | Turn defenses on and off against an instruction hidden in a document | 6.5 |
| `eval-scorecard` | Two versions on ten questions, with regressions and a grading switch | 7.4 |
| `eval-noise` | Number of questions and true accuracy; see how much the score varies | 7.5 |
| `system-builder` | Choose each part of the system and see which frame checks pass | 8.1 |

New widgets are React components in `components/widgets/`, registered in `components/widgets/registry.ts`. Ask a developer to add one, then use its name here.

## Writing style

These rules come from testing the course with real learners:

1. **Start with the question** a developer would ask, then the concept.
2. **Four sentences at most** per idea: one mental-model line plus up to three plain sentences. Bold the key terms.
3. **Real numbers before widgets.** Every concept gets a small worked example first.
4. **Follow the order the system runs in**: predict, then measure, then adjust.
5. **Label things the same way everywhere**: weights on arrows, biases in boxes.
6. **Teach a helper where it is used**, not as a detour.
7. **Simplest English**, full sentences, nothing left to read between the lines.

## Learners' sticky notes

Learners can pin notes on any paragraph, heading, list item, code block, widget, or check. A note remembers the text it was attached to, so if you reword or move a paragraph, the note re-attaches to wherever that text now appears. If the text is gone entirely, the note moves to a "Detached notes" list in the learner's notes panel, so it is never lost. Prefer small edits over rewriting whole paragraphs when you can.

## Labs

A lab folder needs all four files: `lab.json`, `starter.py`, `solution.py`, and `output.txt`. Record `output.txt` by running `solution.py` for real, and note the versions in `lab.json` under `recordedWith`. Never type an output by hand.

Labs run plain Python in the learner's browser (Pyodide, Python 3.14), so Module 1 labs use only the standard library. Make output deterministic, for example with `random.seed(0)`, so the learner's run can be compared with `output.txt` exactly.

`lab.json` holds the title, the task, hints (shown one at a time), and checks. Checks read the structure of the learner's code before it runs, and each points at a line:

```json
{ "kind": "no-placeholders", "label": "No ... placeholders left", "message": "Some lines still contain ..." }
{ "kind": "assigns", "name": "preds", "uses": ["w", "x", "b"], "label": "preds uses w, x, and b", "message": "preds should use w, x, and b." }
{ "kind": "steps", "name": "w", "uses": ["lr", "grad_w"], "label": "w steps with grad_w", "message": "Step w with its own gradient: w -= lr * grad_w." }
```

- `no-placeholders`: no `...` is left in the code.
- `assigns`: the variable `name` is assigned somewhere using every name in `uses`.
- `steps`: `name -= ...` (or `name = name - ...`) using every name in `uses`.
- `returns`: the function `name` returns a value using every name in `uses`.
- `function-uses`: the function `name` uses every name in `uses` somewhere in its body.

`label` is shown when a check passes and `message` when it fails. The learner passes when every check passes and the output matches `output.txt`. The solution file is never sent to the browser.

## Checking your changes

```bash
npm run check:content
```

This catches missing header fields, unknown groups, numbering gaps, blocks out of order, unknown widget names, duplicate check ids, and incomplete labs. Then run `npm run dev` and open the topic to read it as a learner would.
