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

def words(text):
    return [w.strip(".,?").lower().replace("'s", "") for w in text.split()]

vocab = sorted({w for c in CLAUSES for w in words(c)})

def vectorize(text):
    ws = words(text)
    return [ws.count(v) for v in vocab]       # one count per vocabulary word

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))   # multiply matching numbers, add up

def cosine(a, b):
    return dot(a, b) / (dot(a, a) ** 0.5 * dot(b, b) ** 0.5)

question = "When can a party terminate the agreement?"
q = vectorize(question)
scores = sorted(((cosine(q, vectorize(c)), c) for c in CLAUSES), reverse=True)

print("vocabulary size:", len(vocab))
for score, clause in scores[:3]:
    print(f"{score:.3f}  {clause}")
