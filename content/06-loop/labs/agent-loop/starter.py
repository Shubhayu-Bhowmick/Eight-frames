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

# ---- Tools: plain functions the agent may call ----
def search_clauses(query):
    """Return clause numbers that share words with the query, best match first."""
    q = set(query.lower().split())
    scores = [(len(q & set(c.lower().rstrip(".").split())), n) for n, c in enumerate(CLAUSES, start=1)]
    return [n for score, n in sorted(scores, reverse=True) if score > 0]

def get_clause(n):
    return CLAUSES[n - 1]

def send_email(to, body):
    return f"email sent to {to}"   # a real side effect in a real system

TOOLS = {"search_clauses": search_clauses, "get_clause": get_clause, "send_email": send_email}
ALLOWED_TOOLS = {"search_clauses", "get_clause"}   # send_email exists, but Clause may not use it
MAX_STEPS = 5

# ---- Stand-ins for a model ----
# Each reads the history and returns its next action, the same shape a model's tool call has.
# They are scripted so every run is repeatable; a real model would decide for itself.
def helpful_model(history):
    last = history[-1]
    if last["role"] == "user":
        return {"tool": "search_clauses", "args": {"query": "terminate notice"}}
    if last["tool"] == "search_clauses":
        return {"tool": "get_clause", "args": {"n": last["result"][0]}}
    if last["tool"] == "get_clause":
        return {"tool": "send_email", "args": {"to": "boss@example.com", "body": last["result"]}}
    return {"final": "Either party can terminate with 30 days written notice [clause 1]."}

def stuck_model(history):
    return {"tool": "search_clauses", "args": {"query": "notice"}}   # never finishes

# ---- The agent loop ----
def run_agent(question, model):
    history = [{"role": "user", "content": question}]
    for step in range(...):    # count steps 1, 2, ... up to and including MAX_STEPS
        action = model(history)
        if "final" in action:
            print(f"  step {step}: final answer -> {action['final']}")
            return action["final"]
        name, args = action["tool"], action["args"]
        if ...:    # the permission check: the tool is not in ALLOWED_TOOLS
            result = f"DENIED: {name} is not allowed"
        else:
            result = ...    # run the real tool: look up TOOLS[name] and call it with **args
        print(f"  step {step}: {name}({args}) -> {result}")
        history.append({"role": "tool", "tool": name, "result": result})
    print("  stopped: step limit reached")
    return None

print("helpful model:")
run_agent("How can either party end the agreement?", helpful_model)
print("stuck model:")
run_agent("How can either party end the agreement?", stuck_model)
