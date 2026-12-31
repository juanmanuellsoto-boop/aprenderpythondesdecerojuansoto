import { loadPyodide } from "https://cdn.jsdelivr.net/pyodide/v0.29.3/full/pyodide.mjs";

const BASE = "https://cdn.jsdelivr.net/pyodide/v0.29.3/full/";
let enginePromise = null;

function getEngine() {
  if (!enginePromise) {
    enginePromise = loadPyodide({ indexURL: BASE });
  }
  return enginePromise;
}

self.onmessage = async (event) => {
  if (event.data.type !== "run") return;

  try {
    const py = await getEngine();
    self.postMessage({ type: "ready" });

    py.globals.set("student_code", event.data.code);

    const output = await py.runPythonAsync(`
import io
import sys
import traceback

buffer = io.StringIO()
old_stdout = sys.stdout
old_stderr = sys.stderr

try:
    sys.stdout = buffer
    sys.stderr = buffer

    try:
        exec(student_code)
    except BaseException:
        traceback.print_exc()
finally:
    sys.stdout = old_stdout
    sys.stderr = old_stderr

buffer.getvalue()
`);

    const result = String(output);

    self.postMessage({
      type: "result",
      output: result,
      error: result.includes("Traceback (most recent call last)")
    });

  } catch (error) {
    self.postMessage({
      type: "error",
      output: String(error)
    });
  }
};
