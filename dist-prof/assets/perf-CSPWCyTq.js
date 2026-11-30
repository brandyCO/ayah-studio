//#region src/features.ts
var DEFAULTS = { 
/** Tafsir beside the translation (G4): on since 2026-11-24 (owner: "do what Tarteel does"). */
tafsir: true };
function feature(f) {
	try {
		const v = localStorage.getItem(`flag:${f}`);
		return v === null ? DEFAULTS[f] : v === "1";
	} catch {
		return DEFAULTS[f];
	}
}
function setFeature(f, on) {
	try {
		localStorage.setItem(`flag:${f}`, on ? "1" : "0");
	} catch {}
}
//#endregion
//#region src/perf.ts
var KEY = "perfLog";
function perfLog() {
	try {
		const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
		return Array.isArray(v) ? v.filter((e) => e && typeof e.name === "string" && typeof e.ms === "number") : [];
	} catch {
		return [];
	}
}
/** Records one timing (also as a `performance.measure`, for DevTools). */
function perfRecord(name, ms) {
	if (!(ms >= 0) || !isFinite(ms)) return;
	try {
		performance.measure?.(name, {
			start: performance.now() - ms,
			duration: ms
		});
	} catch {}
	try {
		localStorage.setItem(KEY, JSON.stringify([...perfLog(), {
			name,
			ms: Math.round(ms),
			at: Date.now()
		}].slice(-30)));
	} catch {}
}
/** A timer: call the returned function when the moment is over. */
function perfStart(name) {
	const t0 = performance.now();
	let done = false;
	return () => {
		if (!done) {
			done = true;
			perfRecord(name, performance.now() - t0);
		}
	};
}
var launchDone = false;
/** Opening the app → its first screen ready (from the browser's navigation start); once per launch. */
function perfLaunch(screen) {
	if (launchDone) return;
	launchDone = true;
	perfRecord(`Open app → ${screen}`, performance.now());
}
/** Median and newest timing per name, for Device check. */
function perfSummary() {
	const by = /* @__PURE__ */ new Map();
	for (const e of perfLog()) by.set(e.name, [...by.get(e.name) ?? [], e.ms]);
	return [...by].map(([name, v]) => {
		const s = [...v].sort((a, b) => a - b);
		return {
			name,
			last: v[v.length - 1],
			median: s[Math.floor(s.length / 2)],
			n: v.length
		};
	});
}
/** Real-use speed on this device (Web Vitals, measured by the browser): how long the biggest thing on the
*  first screen took to show (LCP) and the slowest tap response of the visit (INP, ≥ 40 ms only). Both are
*  recorded when the page is hidden; shown in Device check with the other timings. */
function watchVitals() {
	if (typeof PerformanceObserver === "undefined") return;
	let lcp = 0;
	let inp = 0;
	const watch = (type, fn, extra = {}) => {
		try {
			new PerformanceObserver((l) => l.getEntries().forEach(fn)).observe({
				type,
				buffered: true,
				...extra
			});
		} catch {}
	};
	watch("largest-contentful-paint", (e) => {
		lcp = e.startTime;
	});
	watch("event", (e) => {
		if (e.interactionId) inp = Math.max(inp, e.duration);
	}, { durationThreshold: 40 });
	let sent = false;
	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState !== "hidden" || sent) return;
		sent = true;
		if (lcp) perfRecord("First screen drawn (LCP)", lcp);
		if (inp) perfRecord("Slowest tap response (INP)", inp);
	});
}
//#endregion
export { watchVitals as a, perfSummary as i, perfRecord as n, feature as o, perfStart as r, setFeature as s, perfLaunch as t };
