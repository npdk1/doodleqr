// runner.mjs — runs the doodle worker inside a worker_thread.
// worker.js uses Web Worker style addEventListener("message") / postMessage -> emulate that here.
import { parentPort, workerData } from "node:worker_threads";

const listeners = [];
let lastSeq = 0;

globalThis.addEventListener = (type, fn) => {
  if (type === "message") listeners.push(fn);
};
globalThis.postMessage = (m) => {
  parentPort.postMessage({ ...m, __seq: lastSeq });
};
globalThis.self = globalThis;

parentPort.on("message", (data) => {
  lastSeq = data?.__seq ?? 0;
  const job = { content: data.content, text: data.text, seed: data.seed, density: data.density, dotDensity: data.dotDensity };
  for (const fn of listeners) {
    try {
      fn({ data: job });
    } catch (err) {
      parentPort.postMessage({ __err: String(err?.message || err), __seq: lastSeq });
    }
  }
});

try {
  await import(workerData.workerUrl);
  parentPort.postMessage({ __ready: true });
} catch (err) {
  parentPort.postMessage({ __err: String(err?.message || err) });
}
