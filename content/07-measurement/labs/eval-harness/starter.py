# Ten questions about the eight Clause clauses, each with the fact a correct answer must contain.
QUESTIONS = [
    ("How much notice is needed to terminate?", "30 days"),
    ("When is payment due?", "45 days"),
    ("What interest applies to late payments?", "2 percent"),
    ("Which law governs the agreement?", "England"),
    ("What is liability limited to?", "12 months"),
    ("Who must indemnify against third party claims?", "supplier"),
    ("When can the customer terminate immediately?", "confidentiality"),
    ("What must happen to confidential information?", "secret"),
    ("Who owns the intellectual property?", "not in the contract"),
    ("Does the agreement renew automatically?", "not in the contract"),
]

# Answers recorded from two versions of Clause on the same questions.
# A: the model alone. B: the model with retrieval (Module 5).
VERSION_A = [
    "You need 30 days written notice.",
    "Payment is due within 30 days.",
    "Late payments incur 1.5 percent interest.",
    "The laws of England and Wales.",
    "Liability is limited to the total contract value.",
    "The supplier.",
    "If there is a material breach.",
    "It must be kept secret.",
    "The customer owns all intellectual property.",
    "Yes, it renews every year.",
]
VERSION_B = [
    "30 days written notice [1].",
    "Within 45 days of the invoice date [1].",
    "Interest of 2 percent per month [1].",
    "The laws of England and Wales [1].",
    "The fees paid in the last 12 months [1].",
    "The supplier [1].",
    "If the supplier breaches confidentiality [1].",
    "Each party must keep it confidential [1].",
    "Not in the contract.",
    "Not in the contract.",
]

def is_correct(answer, expected):
    return ...    # True if expected appears inside answer, ignoring capitals (use .lower() on both)

a_ok = [is_correct(a, expected) for a, (q, expected) in zip(VERSION_A, QUESTIONS)]
b_ok = [is_correct(b, expected) for b, (q, expected) in zip(VERSION_B, QUESTIONS)]
print(f"version A: {sum(a_ok)}/{len(QUESTIONS)} correct")
print(f"version B: {sum(b_ok)}/{len(QUESTIONS)} correct")

# A regression: a question A got right that B gets wrong.
regressions = ...    # question numbers (from 1) where a_ok is True and b_ok is False
print("regressions:", regressions)
for n in regressions:
    q, expected = QUESTIONS[n - 1]
    print(f"  Q{n}: {q} expected '{expected}', B said: {VERSION_B[n - 1]}")
