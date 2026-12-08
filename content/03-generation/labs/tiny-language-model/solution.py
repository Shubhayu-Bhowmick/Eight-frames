import random
from collections import Counter, defaultdict

random.seed(0)

# The eight clauses every Clause lab uses.
CLAUSES = [
    "Either party may terminate this agreement with 30 days written notice.",
    "The supplier shall indemnify the customer against all third party claims.",
    "Payment is due within 45 days of the invoice date.",
    "Each party shall keep the other party's confidential information secret.",
    "This agreement is governed by the laws of England and Wales.",
    "Liability of either party is limited to the fees paid in the last 12 months.",
    "The customer may terminate immediately if the supplier breaches confidentiality.",
    "Late payments incur interest at 2 percent per month.",
]

# Training: count which word follows which. <s> starts a clause, </s> ends it.
counts = defaultdict(Counter)
for clause in CLAUSES:
    tokens = ["<s>"] + clause.lower().rstrip(".").split() + ["</s>"]
    for prev, nxt in zip(tokens, tokens[1:]):
        counts[prev][nxt] += 1

def probabilities(prev):
    total = sum(counts[prev].values())
    return {word: c / total for word, c in counts[prev].items()}   # each count divided by the total

def apply_temperature(probs, t):
    scaled = {w: p ** (1 / t) for w, p in probs.items()}            # raise each probability to the power 1/t
    total = sum(scaled.values())
    return {w: s / total for w, s in scaled.items()}

def sample(probs):
    return random.choices(list(probs), weights=list(probs.values()))[0]

def generate(t, max_words=15):
    words, prev = [], "<s>"
    for _ in range(max_words):
        prev = sample(apply_temperature(probabilities(prev), t))
        if prev == "</s>":
            break
        words.append(prev)
    return " ".join(words)

print("after 'the':", {w: round(p, 2) for w, p in probabilities("the").items()})
print("at t=0.3:   ", {w: round(p, 2) for w, p in apply_temperature(probabilities("the"), 0.3).items()})
for t in [0.3, 1.0, 2.0]:
    print(f"t={t}:", generate(t))
