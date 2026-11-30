import { t as Capacitor } from "./dist-5ubE-ycm.js";
import { a as remoteConfig } from "./net-DhTU2aO1.js";
import { n as keepPageFont, r as keptPageFonts } from "./mushaf-yNKrwBWf.js";
//#region src/data/mushafDownload.ts
var DONE = "mushafKept";
var OK = "mushafOk";
var running = false;
var started = false;
var kept = -1;
var near = () => 1;
var conn = () => navigator.connection;
var get = (k) => {
	try {
		return localStorage.getItem(k);
	} catch {
		return null;
	}
};
var set = (k, v) => {
	try {
		localStorage.setItem(k, v);
	} catch {}
};
/** Wi-Fi or a wired connection. Without the Network Information API (desktop Safari/Firefox) a
*  computer counts as unmetered, a phone does not. */
function unmetered() {
	const c = conn();
	if (c?.saveData) return false;
	if (c?.type) return c.type === "wifi" || c.type === "ethernet";
	return !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
}
var idle = () => new Promise((r) => "requestIdleCallback" in window ? requestIdleCallback(() => r(), { timeout: 2e3 }) : setTimeout(r, 200));
/** The whole mushaf is on this device (always in the Android app). */
var mushafKept = () => Capacitor.isNativePlatform() || !!get(DONE);
/** The reader said yes to the download (any connection). */
var mushafAllowed = () => !!get(OK);
function mushafProgress() {
	const done = mushafKept();
	return {
		kept: done ? 604 : Math.max(0, kept),
		total: 604,
		running,
		done,
		allowed: mushafAllowed()
	};
}
/** Count the pages already on this device (for the progress shown before a run). */
async function countMushafKept() {
	if (kept >= 0 || mushafKept()) return;
	const n = (await keptPageFonts()).size;
	if (kept < 0) {
		kept = n;
		changed();
	}
}
var changed = () => window.dispatchEvent(new Event("mushaf-download"));
var go = () => {
	if (!running && !mushafKept() && document.visibilityState === "visible" && navigator.onLine && (mushafAllowed() || unmetered())) run();
};
/** The reader's yes: download every page now, on any connection. */
function allowMushafDownload() {
	set(OK, "1");
	navigator.storage?.persist?.().catch(() => false);
	restUntil = 0;
	listen();
	go();
	changed();
}
function listen() {
	if (started) return;
	started = true;
	conn()?.addEventListener?.("change", go);
	window.addEventListener("online", go);
	document.addEventListener("visibilitychange", go);
}
/** Start (or resume) the background download around `near()`, the page being read. */
function keepWholeMushaf(reading) {
	near = reading;
	if (Capacitor.isNativePlatform()) {
		dropOldAppCopies();
		return;
	}
	if (mushafKept() || started) return;
	listen();
	setTimeout(go, mushafAllowed() ? 1500 : 4e3 + Math.random() * 26e3);
}
/** Before the pages were in the APK the app downloaded them into Cache Storage `qcf-v2`; free that space. */
function dropOldAppCopies() {
	if (get("qcfDropped")) return;
	set("qcfDropped", "1");
	caches?.delete("qcf-v2").catch(() => false);
}
var restUntil = 0;
async function run() {
	if (Date.now() < restUntil) return;
	running = true;
	changed();
	try {
		if (!(await remoteConfig()).mushafDownload) return;
		const have = await keptPageFonts();
		const left = /* @__PURE__ */ new Set();
		for (let p = 1; p <= 604; p++) if (!have.has(p)) left.add(p);
		kept = 604 - left.size;
		changed();
		while (left.size) {
			const fast = mushafAllowed();
			if (document.visibilityState !== "visible" || !navigator.onLine || !(fast || unmetered())) return;
			if (!fast) await idle();
			const at = near();
			const next = [...left].sort((a, b) => Math.abs(a - at) - Math.abs(b - at)).slice(0, fast ? 6 : 3);
			await Promise.all(next.map((p) => keepPageFont(p).then(() => {
				left.delete(p);
				kept++;
			}, () => {})));
			changed();
			if (next.every((p) => left.has(p))) {
				restUntil = Date.now() + 3e5 + Math.random() * 10 * 6e4;
				setTimeout(go, restUntil - Date.now() + 100);
				return;
			}
		}
		set(DONE, "1");
	} finally {
		running = false;
		changed();
	}
}
//#endregion
export { mushafKept as a, keepWholeMushaf as i, countMushafKept as n, mushafProgress as o, idle as r, unmetered as s, allowMushafDownload as t };
