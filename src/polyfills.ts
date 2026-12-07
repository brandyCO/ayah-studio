// Older phone web views (Chrome < 98, iOS < 15.4) have no structuredClone: Learn's path and Goals failed to build on one
// (Sentry AYAH-STUDIO-H, QA 2026-12-07). Everything the app clones is plain data, so a JSON copy is the same thing there.
if (typeof (globalThis as { structuredClone?: unknown }).structuredClone !== 'function') {
  (globalThis as { structuredClone?: unknown }).structuredClone = <T>(v: T): T => (v === undefined ? v : JSON.parse(JSON.stringify(v)));
}
export {};
