# Assemble Clause: check a configuration against every frame, then write it out for a local runtime.

DEVICE = {"usable_gb": 11, "bandwidth_gbs": 153}       # Module 4: a 16 GB laptop
MODELS = {                                              # Module 4: Q4_K_M sizes
    "llama3.1:8b": {"weights_gb": 4.9, "kv_kib_per_token": 128},
    "qwen2.5:14b": {"weights_gb": 9.0, "kv_kib_per_token": 192},
}
SAFE_TOOLS = {"search_clauses", "get_clause"}          # Module 6: no side effects
BASELINE_ACCURACY = 0.9                                 # Module 7: version B's score
OVERHEAD_GB = 0.5

def memory_needed(cfg):
    m = MODELS[cfg["model"]]
    kv_gb = m["kv_kib_per_token"] * 1024 * cfg["context_tokens"] / 1e9
    return m["weights_gb"] + kv_gb + OVERHEAD_GB           # weights + KV cache + overhead

def problems(cfg):
    found = []
    if memory_needed(cfg) > DEVICE["usable_gb"]:
        found.append(f"needs {memory_needed(cfg):.1f} GB but only {DEVICE['usable_gb']} GB is usable")
    if cfg["temperature"] > 0.3:
        found.append("temperature above 0.3: answers about contracts should be predictable")
    risky = set(cfg["allowed_tools"]) - SAFE_TOOLS          # allowed tools that are not safe
    if risky:
        found.append(f"tools with side effects are allowed: {sorted(risky)}")
    if cfg["max_steps"] > 10:
        found.append("max_steps above 10: a stuck agent could run for a long time")
    if cfg["eval_accuracy"] < BASELINE_ACCURACY:           # never ship below the baseline
        found.append(f"eval accuracy {cfg['eval_accuracy']} is below the baseline {BASELINE_ACCURACY}")
    return found

draft = {"model": "qwen2.5:14b", "context_tokens": 8192, "temperature": 0.7, "retrieval_k": 3,
         "allowed_tools": ["search_clauses", "get_clause", "send_email"], "max_steps": 5, "eval_accuracy": 0.8}
final = {"model": "llama3.1:8b", "context_tokens": 8192, "temperature": 0.2, "retrieval_k": 3,
         "allowed_tools": ["search_clauses", "get_clause"], "max_steps": 5, "eval_accuracy": 0.9}

for name, cfg in [("draft", draft), ("final", final)]:
    found = problems(cfg)
    print(f"{name}: {'ready' if not found else str(len(found)) + ' problems'}")
    for p in found:
        print("  -", p)

speed = DEVICE["bandwidth_gbs"] / MODELS[final["model"]]["weights_gb"]
print(f"\nfinal: {memory_needed(final):.1f} GB, up to {speed:.0f} tokens/s\n")
print(f'''FROM {final["model"]}
PARAMETER temperature {final["temperature"]}
PARAMETER num_ctx {final["context_tokens"]}
SYSTEM """You are Clause, a contract assistant. Answer only from the numbered clauses you are given, cite them like [1], and say "Not in the contract." when they do not contain the answer."""''')
