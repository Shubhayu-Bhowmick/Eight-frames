// Runs learners' Python in a Web Worker, so a slow or endless loop can
// never freeze the page. Python itself is Pyodide, served from /pyodide/.
import { loadPyodide } from "/pyodide/pyodide.mjs";

const PYTHON_HELPERS = String.raw`
import ast, sys, io, traceback, types

def _names_in(node):
    return {n.id for n in ast.walk(node) if isinstance(n, ast.Name)}

def check_code(code, checks):
    try:
        tree = ast.parse(code)
    except SyntaxError as e:
        return [{"ok": False, "line": e.lineno, "message": f"Python can't read this line ({e.msg})."}]

    def assigned(name):
        for n in ast.walk(tree):
            if isinstance(n, ast.Assign) and any(isinstance(t, ast.Name) and t.id == name for t in n.targets):
                yield n
            elif isinstance(n, ast.AnnAssign) and isinstance(n.target, ast.Name) and n.target.id == name and n.value:
                yield n

    def stepped(name):
        for n in ast.walk(tree):
            if isinstance(n, ast.AugAssign) and isinstance(n.target, ast.Name) and n.target.id == name and isinstance(n.op, ast.Sub):
                yield n
            elif (isinstance(n, ast.Assign) and any(isinstance(t, ast.Name) and t.id == name for t in n.targets)
                  and isinstance(n.value, ast.BinOp) and isinstance(n.value.op, ast.Sub)
                  and isinstance(n.value.left, ast.Name) and n.value.left.id == name):
                yield n

    def returns_of(name):
        for n in ast.walk(tree):
            if isinstance(n, ast.FunctionDef) and n.name == name:
                for r in ast.walk(n):
                    if isinstance(r, ast.Return) and r.value is not None:
                        yield r

    placeholders = sorted({n.lineno for n in ast.walk(tree) if isinstance(n, ast.Constant) and n.value is Ellipsis})
    results = []
    for c in checks:
        kind = c.get("kind")
        if kind == "no-placeholders":
            ok, line = not placeholders, (placeholders[0] if placeholders else None)
        elif kind == "function-uses":
            funcs = [n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef) and n.name == c["name"]]
            body_names = set().union(*(_names_in(f) for f in funcs)) if funcs else set()
            # Placeholders don't count: a function still made of ... is not done.
            ok = bool(funcs) and set(c.get("uses", [])) <= body_names
            line = funcs[0].lineno if funcs else None
        elif kind in ("assigns", "steps", "returns"):
            finder = {"assigns": assigned, "steps": stepped, "returns": returns_of}[kind]
            nodes = list(finder(c["name"]))
            needed = set(c.get("uses", []))
            ok = any(needed <= _names_in(n.value) for n in nodes)
            line = nodes[0].lineno if nodes else None
        else:
            ok, line = True, None
        results.append({"ok": ok, "line": line, "label": c.get("label", ""), "message": c.get("message", "")})
    return results

def _size(value):
    try:
        total = sys.getsizeof(value)
        if isinstance(value, (list, tuple)):
            total += sum(sys.getsizeof(v) for v in value)
        return total
    except Exception:
        return None

def describe(ns):
    out = []
    for name, value in ns.items():
        if name.startswith("_") or isinstance(value, (types.ModuleType, types.FunctionType, type)):
            continue
        shape = getattr(value, "shape", None)
        if shape is not None and hasattr(value, "nbytes"):
            desc, size = f"array {tuple(shape)}, {value.dtype}", int(value.nbytes)
        elif isinstance(value, (list, tuple)):
            kinds = sorted({type(v).__name__ for v in value}) or ["empty"]
            desc, size = f"{type(value).__name__} of {len(value)} {'/'.join(kinds)}", _size(value)
        elif isinstance(value, float):
            desc, size = f"float {value:.4g}", _size(value)
        elif isinstance(value, (int, bool, str)):
            text = repr(value)
            desc, size = f"{type(value).__name__} {text if len(text) < 30 else text[:27] + '...'}", _size(value)
        else:
            desc, size = type(value).__name__, _size(value)
        out.append({"name": name, "desc": desc, "bytes": size})
    return out

def run_code(code):
    ns = {"__name__": "__main__"}
    buf = io.StringIO()
    old = sys.stdout, sys.stderr
    sys.stdout = sys.stderr = buf
    error = None
    try:
        exec(compile(code, "lab.py", "exec"), ns)
    except BaseException as e:
        frames = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == "lab.py"]
        error = "Traceback (most recent call last):\n" + "".join(traceback.format_list(frames)) + "".join(traceback.format_exception_only(type(e), e))
    finally:
        sys.stdout, sys.stderr = old
    return {"stdout": buf.getvalue(), "error": error, "vars": describe(ns)}
`;

let pyodidePromise = null;

function getPyodide() {
  if (!pyodidePromise) {
    postMessage({ type: "status", status: "loading" });
    pyodidePromise = loadPyodide({ indexURL: "/pyodide/" })
      .then(async (py) => {
        await py.runPythonAsync(PYTHON_HELPERS);
        postMessage({ type: "status", status: "ready" });
        return py;
      })
      .catch((err) => {
        pyodidePromise = null;
        postMessage({ type: "status", status: "error", message: String(err) });
        throw err;
      });
  }
  return pyodidePromise;
}

self.onmessage = async (event) => {
  const { id, type, code, checks } = event.data;
  if (type === "warmup") {
    getPyodide().catch(() => {});
    return;
  }
  if (type !== "run") return;
  try {
    const py = await getPyodide();
    const started = performance.now();
    py.globals.set("_code", code);
    py.globals.set("_checks", py.toPy(checks ?? []));
    const checkResults = py.runPython("check_code(_code, _checks)").toJs({ dict_converter: Object.fromEntries });
    const structureOk = checkResults.every((c) => c.ok);
    let run = null;
    if (structureOk) {
      run = py.runPython("run_code(_code)").toJs({ dict_converter: Object.fromEntries });
    }
    postMessage({ id, type: "result", checks: checkResults, run, ms: Math.round(performance.now() - started) });
  } catch (err) {
    postMessage({ id, type: "result", checks: [], run: null, failure: String(err) });
  }
};
