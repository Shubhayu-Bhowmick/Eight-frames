# 8 Frames: course plan

From one neuron to your own offline LLM. All eight modules are built and open: 59 topics, 33 interactive widgets, and 8 code labs. This file is the blueprint for all eight modules: what each one teaches, the mental model (frame) it leaves behind, how it connects to the others, and the step it adds to the running project.

## The big picture

Each module answers one question and leaves one frame: a sentence with slots that every topic fills. Each module ends at a wall that the next module exists to get past.

| # | Module | Frame | The wall it hits |
|---|---|---|---|
| 1 | Learning | A model predicts with parameters, measures its error with a loss, and adjusts the parameters to shrink it. | Hand-made features fail on raw pixels, audio, and text. |
| 2 | Representation | Deep networks turn raw data into useful numbers layer by layer; an architecture is an assumption about how the parts of the data relate. | These networks recognize and represent, but don't generate. |
| 3 | Generation | An LLM generates by predicting the next token, sampling it, and repeating; its context window is its only working memory. | Billions of parameters are slow and memory-hungry to run. |
| 4 | Cost | A model is a pile of numbers; memory capacity decides what fits and memory bandwidth decides how fast it runs. | The model runs, but its answers depend on more than its weights. |
| 5 | Context | An answer depends on four inputs (weights, context, sampling, numerics); change the cheapest one that works. | A model that only writes text can't look things up or act. |
| 6 | Loop | An agent is a model in a loop: observe, decide, act, repeat, with tools it may use and limits it may not cross. | Many moving parts; each change can help or hurt. |
| 7 | Measurement | You can only improve what you measure: judge every change against fixed examples with known answers. | Every piece works; now put them together. |
| 8 | System | A private assistant = a model that fits + context with your knowledge + tuning only if needed + a loop that acts + evals that prove it. | The capstone. |

On the site, the course map shows this chain. Each module card shows its question, its themes, its project step, and progress. Each module's mind map shows the frame under the question, so the learner always sees the sentence they are filling in.

## How a learner keeps the whole picture

1. **One frame per module**, stated at the top of the module map and repeated in every topic's mental-model line.
2. **Every topic answers a question a developer would ask**, in four plain sentences, with real numbers before any widget.
3. **Bridges**: the last topic of each module names the wall, and the next module opens by naming it again.
4. **Threads that run across modules:**
   - **Memory math** (parameters × bytes): 2.3 → 4.1 → 5.6 → 8.2.
   - **Determinism** (why the same prompt can give different answers): 3.3 sampling → 4.2 numerics → 5.1 the four inputs → 6.6 logged, replayable runs.
   - **Vectors and similarity**: 2.9 embeddings → 2.10 attention → 5.4 retrieval.
5. **One running project** (below), so every module ends by adding a real piece.
6. **Sticky notes and the notebook**: learners pin questions anywhere, and every mental-model line is collected.

## The running project: Clause, a private contract-review assistant

Every learner builds the same small assistant, which can then be adapted to any domain. All labs use the same eight contract clauses, so the project grows one piece at a time.

| Module | Lab (runs in the browser) | What it adds to Clause |
|---|---|---|
| 1 | Gradient descent from scratch | The training loop every later piece relies on |
| 2 | Clause vectors | Turns clauses into vectors and finds the most similar clause |
| 3 | A tiny language model | Learns next-word counts from contract text and generates with temperature |
| 4 | Will it fit? | Works out which model and quantization fit a 16 GB laptop, and how fast it will run |
| 5 | Retrieval with citations | Finds the clauses that answer a question and builds a prompt that cites them |
| 6 | The agent loop | Runs Clause as an agent with two tools, a step limit, and a permission check |
| 7 | An eval harness | Scores two versions of Clause on ten questions with known answers |
| 8 | Assemble Clause | Combines fit, retrieval, tools, and evals into one checked configuration |

The final capstone runs Clause, or the learner's own domain version, offline on their machine with a local runtime.

All labs use the Python standard library only, so they run for real in the browser (Pyodide) with no downloads beyond Python itself, and every output is compared with a recorded run.

## Module by module

### Module 1: Learning (10 topics)

Why models · parameters · error and loss · gradient · learning rate · training loop (lab) · overfitting · classical model families · learning signals · why features fail on raw images.

### Module 2: Representation (11 topics)

| Group | Topics | Widgets |
|---|---|---|
| Neural network basics | 2.1 The neuron · 2.2 Activation: why the bend matters · 2.3 Layers and the forward pass · 2.4 Depth: layers re-describe the input · 2.5 Backpropagation · 2.6 Features emerge from training | neuron, relu-bend, depth-fold |
| Architectures | 2.7 CNNs: look locally, reuse weights · 2.8 RNNs: memory that fades | edge-filter, rnn-memory |
| Toward transformers | 2.9 Tokens and embeddings (lab: clause vectors) · 2.10 Attention · 2.11 The transformer block | embedding-space, attention |

### Module 3: Generation (7 topics)

| Group | Topics | Widgets |
|---|---|---|
| Generating text | 3.1 What "generative" means · 3.2 Next-token prediction in a loop · 3.3 Softmax and temperature · 3.4 Top-k and top-p sampling (lab: a tiny language model) · 3.5 The context window | next-token, softmax-temperature, context-window |
| How LLMs are made | 3.6 Pretraining and post-training | |
| Limits | 3.7 Hallucination and other generators | |

### Module 4: Cost (7 topics)

| Group | Topics | Widgets |
|---|---|---|
| Memory | 4.1 Memory math · 4.2 Number formats and quantization · 4.3 The KV cache | gpu-memory, quantize |
| Speed | 4.4 Prefill and decode · 4.5 Batching and other speed tricks | prefill-decode |
| Your hardware | 4.6 GPUs, unified memory, CPUs, and NPUs · 4.7 Hosting a model on your laptop (lab: will it fit?) | |

### Module 5: Context (7 topics)

| Group | Topics | Widgets |
|---|---|---|
| What decides the answer | 5.1 The four inputs and determinism · 5.2 Context engineering | four-inputs |
| Changing the context | 5.3 The customization ladder · 5.4 Retrieval (lab: retrieval with citations) | ladder, retrieval |
| Changing the weights | 5.5 When to fine-tune · 5.6 LoRA and QLoRA · 5.7 Building a fine-tuning dataset | |

### Module 6: Loop (6 topics)

| Group | Topics | Widgets |
|---|---|---|
| The loop | 6.1 The agent loop · 6.2 Structured outputs and tool calling | agent-trace |
| Tools and memory | 6.3 Tool protocols and harnesses · 6.4 Memory and sessions | |
| Safety | 6.5 Prompt injection · 6.6 Permissions, limits, and logs (lab: the agent loop) | prompt-injection |

### Module 7: Measurement (5 topics)

| Group | Topics | Widgets |
|---|---|---|
| Why measure | 7.1 When "better" is worse | |
| Building evals | 7.2 Building a task eval · 7.3 Deciding what counts as correct | |
| Reading results | 7.4 Baselines and regression tests (lab: an eval harness) · 7.5 Small eval sets and benchmarks | eval-scorecard |

### Module 8: System (6 topics)

| Group | Topics | Widgets |
|---|---|---|
| Assemble | 8.1 The system frame · 8.2 Fit: pick the model · 8.3 Context and tools for your domain · 8.4 Eval first, then tune | system-builder |
| Ship | 8.5 Determinism, logging, and shipping (lab: assemble Clause) · 8.6 Capstone: your own private assistant | |

## Facts that change fast

Local runtimes, model names, and hardware figures change every few months. Topics teach the concept (GGUF files, quantization levels, OpenAI-compatible local servers, LoRA adapters) and the arithmetic (parameters × bytes, bandwidth ÷ model size), and name tools only as current examples with a pointer to their docs. Numbers that come from sources are dated in the text.
