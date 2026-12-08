# Will it fit? Pick the model Clause can run on a 16 GB laptop.

# Models: billions of parameters, and KV cache size per token in KiB.
MODELS = {
    "3B": (3.21, 112),
    "8B": (8.03, 128),
    "14B": (14.7, 192),
    "32B": (32.5, 256),
}
# Formats: average bits per weight (GGUF formats include their block scales).
FORMATS = {"FP16": 16, "Q8_0": 8.5, "Q4_K_M": 4.9}

USABLE_GB = 11       # a 16 GB laptop, after the operating system and apps
BANDWIDTH_GBS = 153  # memory bandwidth, GB per second
CONTEXT = 8192       # tokens of context Clause needs
OVERHEAD_GB = 0.5    # runtime buffers
MIN_SPEED = 20       # tokens per second that feels responsive

def weights_gb(params_billions, bits):
    return params_billions * 1e9 * bits / 8 / 1e9        # parameters × bits ÷ 8 bits per byte

def kv_cache_gb(kib_per_token, tokens):
    return kib_per_token * 1024 * tokens / 1e9           # bytes per token × tokens

def tokens_per_second(model_gb):
    return BANDWIDTH_GBS / model_gb                      # every token reads every weight once

best = None
for name, (params, kib) in MODELS.items():
    for fmt, bits in FORMATS.items():
        w = weights_gb(params, bits)
        total = w + kv_cache_gb(kib, CONTEXT) + OVERHEAD_GB
        fits = total <= USABLE_GB
        speed = tokens_per_second(w)
        print(f"{name:>4} {fmt:<7} {total:6.1f} GB  {'fits' if fits else 'too big':<8} ~{speed:5.1f} tok/s")
        # Prefer the biggest model that fits and is fast enough; on a tie, the faster format.
        if fits and speed >= MIN_SPEED and (best is None or (params, speed) > best[1:]):
            best = (f"{name} {fmt}", params, speed)

print("pick:", best[0])
