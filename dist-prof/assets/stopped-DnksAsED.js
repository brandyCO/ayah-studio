//#region src/data/stopped.ts
var KEY = "stoppedAt";
function read() {
	try {
		const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
		return v && typeof v.s === "number" && typeof v.a === "number" && typeof v.p === "number" ? v : null;
	} catch {
		return null;
	}
}
function noteStop(s, a, p, how) {
	const was = read();
	if (how === "read" && was?.how === "listen" && was.p === p && Date.now() - was.at < 12e5) return;
	if (was && was.s === s && was.a === a && was.how === how && !was.shown) return;
	try {
		localStorage.setItem(KEY, JSON.stringify({
			s,
			a,
			p,
			at: Date.now(),
			how
		}));
	} catch {}
}
/** The stop to show on this page now (once, after a break), or null. */
function stopOn(p, now = Date.now()) {
	const v = read();
	return v && !v.shown && v.p === p && now - v.at >= 12e5 ? v : null;
}
function stopShown() {
	const v = read();
	if (!v) return;
	try {
		localStorage.setItem(KEY, JSON.stringify({
			...v,
			shown: 1
		}));
	} catch {}
}
//#endregion
export { stopOn as n, stopShown as r, noteStop as t };
