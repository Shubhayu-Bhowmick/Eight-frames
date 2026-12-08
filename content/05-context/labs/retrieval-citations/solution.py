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

# Small words that match everything and mean little.
STOP = {"the", "a", "of", "is", "to", "this", "in", "at", "with", "per", "all", "if", "may", "shall", "what", "when", "how", "can", "does", "do", "i", "we", "our", "my"}

def words(text):
    return [w.strip(".,?").lower().replace("'s", "") for w in text.split()]

def vectorize(text, vocab):
    ws = [w for w in words(text) if w not in STOP]
    return [ws.count(v) for v in vocab]

def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    norm = (sum(x * x for x in a) ** 0.5) * (sum(y * y for y in b) ** 0.5)
    return dot / norm if norm else 0.0

vocab = sorted({w for c in CLAUSES for w in words(c)} - STOP)
clause_vectors = [vectorize(c, vocab) for c in CLAUSES]

def retrieve(question, k=3):
    q = vectorize(question, vocab)
    scored = [(cosine(q, v), i) for i, v in enumerate(clause_vectors)]
    top = sorted(scored, reverse=True)[:k]                  # the k highest scores first
    return [i for score, i in top if score > 0]

def build_prompt(question, k=3):
    ids = retrieve(question, k)
    lines = [f"[{n}] {CLAUSES[i]}" for n, i in enumerate(ids, start=1)]   # numbered sources
    if not lines:
        lines = ["(no matching clauses found)"]
    return (
        "Answer using only the numbered clauses below. Cite them like [1].\n"
        "If they do not contain the answer, say: Not in the contract.\n\n"
        + "\n".join(lines)
        + f"\n\nQuestion: {question}"
    )

for question in ["When is payment due?", "Can the customer terminate early?", "Who owns the intellectual property?"]:
    print(build_prompt(question))
    print("-" * 40)
