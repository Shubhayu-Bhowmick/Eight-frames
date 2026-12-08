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
    return ...    # one count per vocabulary word: how often each word in vocab appears in ws

def dot(a, b):
    return ...    # multiply matching numbers in a and b, then add them all up

def cosine(a, b):
    return ...    # dot(a, b) divided by the length of a times the length of b (length = dot(v, v) ** 0.5)

question = "When can a party terminate the agreement?"
q = vectorize(question)
scores = sorted(((cosine(q, vectorize(c)), c) for c in CLAUSES), reverse=True)

print("vocabulary size:", len(vocab))
for score, clause in scores[:3]:
    print(f"{score:.3f}  {clause}")
