// Browser only: runs the candidate's code in a throwaway Web Worker so it cannot touch the page
// and can be killed if it loops forever. The server runtime cannot evaluate code.
import { TESTS, type TestResult } from "./task";

const WORKER_SOURCE = `
self.onmessage = function (e) {
  var code = e.data.code, tests = e.data.tests, fn = null, loadError = null;
  try {
    fn = new Function(code + "\\n;return typeof summarizeOrders === 'function' ? summarizeOrders : null;")();
  } catch (err) { loadError = String((err && err.message) || err); }
  function norm(v) {
    if (!Array.isArray(v)) return v;
    return v.map(function (o) { return o && typeof o === 'object' ? [o.customer, o.total, o.orders] : o; });
  }
  var results = tests.map(function (t) {
    if (!fn) return { id: t.id, passed: false, error: loadError || 'summarizeOrders is not defined' };
    try {
      var out = fn(JSON.parse(JSON.stringify(t.input)));
      var got = String(JSON.stringify(norm(out)));
      var passed = got === JSON.stringify(norm(t.expected));
      return { id: t.id, passed: passed, error: passed ? null : 'Returned ' + String(JSON.stringify(out)).slice(0, 160) };
    } catch (err) { return { id: t.id, passed: false, error: String((err && err.message) || err) }; }
  });
  self.postMessage(results);
};`;

export function runTests(code: string, timeoutMs = 3000): Promise<TestResult[]> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(new Blob([WORKER_SOURCE], { type: "text/javascript" }));
    const worker = new Worker(url);
    const finish = (results: TestResult[]) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(results);
    };
    const fail = (error: string) => finish(TESTS.map((t) => ({ id: t.id, passed: false, error })));
    const timer = setTimeout(() => fail("Timed out after 3 seconds"), timeoutMs);
    worker.onmessage = (e: MessageEvent<TestResult[]>) => finish(e.data);
    worker.onerror = () => fail("The code could not be run");
    worker.postMessage({ code, tests: TESTS });
  });
}
