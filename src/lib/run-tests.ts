// Browser only: runs the candidate's code in a throwaway Web Worker so it cannot touch the page
// and can be killed if it loops forever. The server runtime cannot evaluate code.
import { WORKSPACE_WORKER } from "./workspace-worker";
import type { AssessmentTask } from "./assessment-task";
import { TESTS, type TestResult } from "./task";

const WORKER_SOURCE = `
self.onmessage = function (e) {
  var code = e.data.code, tests = e.data.tests, fn = null, loadError = null;
  self.fetch = function(){throw new Error("Network access is disabled");};
  self.XMLHttpRequest = undefined; self.WebSocket = undefined; self.importScripts = function(){throw new Error("Imports disabled");};
  try {
    fn = new Function(code + "\\n;return typeof " + e.data.functionName + " === 'function' ? " + e.data.functionName + " : null;")();
  } catch (err) { loadError = String((err && err.message) || err); }
  function norm(v) {
    if (e.data.functionName !== 'summarizeOrders') return v;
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

export function runTests(code: string, timeoutMs = 3000, task?: AssessmentTask): Promise<TestResult[]> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(new Blob([task&&(task.workspace!=='editor'||task.codeLanguage!=='javascript')?WORKSPACE_WORKER:WORKER_SOURCE], { type: "text/javascript" }));
    const worker = new Worker(url);
    const finish = (results: TestResult[]) => {
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(results);
    };
    const fail = (error: string) => finish((task?.tests ?? TESTS).map((t) => ({ id: t.id, passed: false, error })));
    let timer = setTimeout(() => fail("Runtime could not load. Check your connection and try again."), task&&task.codeLanguage!=="javascript"?90000:timeoutMs);
    worker.onmessage = (e: MessageEvent<TestResult[] | {ready?:boolean;results?:TestResult[];error?:string}>) => {if(Array.isArray(e.data)){finish(e.data);return;}if(e.data.ready){clearTimeout(timer);timer=setTimeout(()=>fail("Program execution timed out"),timeoutMs);}else if(e.data.results)finish(e.data.results);else if(e.data.error)fail(e.data.error);};
    worker.onerror = () => fail("The code could not be run");
    worker.postMessage({ code, language:task?.codeLanguage??'javascript',workspace:task?.workspace??'editor',functionName: task?.functionName ?? "summarizeOrders", tests: task ? task.tests.map(t=>({...t,input:JSON.parse(t.input),expected:JSON.parse(t.expected)})) : TESTS });
  });
}
