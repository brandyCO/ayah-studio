//#region src/fps.ts
var FPS_KEY = "fpsLog";
function fpsLog() {
	try {
		const v = JSON.parse(localStorage.getItem(FPS_KEY) ?? "[]");
		return Array.isArray(v) ? v.filter((e) => e && typeof e.name === "string" && typeof e.fps === "number") : [];
	} catch {
		return [];
	}
}
/** Starts counting frames for a moment; call the returned function when it ends.
*  Counting asks for a main-thread frame on every vsync, and each one re-styles every moving part of the moment
*  (measured 2026-11-26: ~20 % of the main thread during a chest's reveal at 6× CPU), so only one moment in four is
*  counted; Device check shows the newest 40 counted. */
function fpsStart(name) {
	if (typeof requestAnimationFrame === "undefined" || Math.random() >= .25) return () => {};
	const gaps = [];
	let last = 0, raf = 0, done = false;
	const step = (t) => {
		if (last && !document.hidden) gaps.push(t - last);
		last = t;
		raf = requestAnimationFrame(step);
	};
	raf = requestAnimationFrame(step);
	return () => {
		if (done) return;
		done = true;
		cancelAnimationFrame(raf);
		if (gaps.length < 20) return;
		const total = gaps.reduce((a, b) => a + b, 0);
		const e = {
			name,
			at: Date.now(),
			fps: Math.round(gaps.length / total * 1e3),
			worst: Math.round(Math.max(...gaps)),
			jank: Math.round(gaps.filter((g) => g > 25).length / gaps.length * 100)
		};
		try {
			localStorage.setItem(FPS_KEY, JSON.stringify([...fpsLog(), e].slice(-40)));
		} catch {}
	};
}
function clearFpsLog() {
	try {
		localStorage.removeItem(FPS_KEY);
	} catch {}
}
//#endregion
export { fpsLog as n, fpsStart as r, clearFpsLog as t };
