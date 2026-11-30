import { et as dayKey } from "./journey-DH50JNp1.js";
import { $ as wallet, z as shopAdd } from "./garden-gyDagufg.js";
var KEY = "learnLamps";
var STEP = 18e5;
function read(now = Date.now()) {
	let s = null;
	try {
		const j = JSON.parse(localStorage.getItem(KEY) ?? "null");
		if (j && typeof j.d === "string" && Number.isFinite(j.n) && Number.isFinite(j.t)) s = {
			d: j.d,
			n: Math.max(0, Math.min(5, Math.round(j.n))),
			t: j.t
		};
	} catch {}
	const today = dayKey(new Date(now));
	if (!s || s.d !== today) return {
		d: today,
		n: 5,
		t: now
	};
	if (s.n < 5 && now > s.t) {
		const k = Math.floor((now - s.t) / STEP);
		if (k > 0) {
			s.n = Math.min(5, s.n + k);
			s.t += k * STEP;
		}
	}
	if (s.n >= 5) s.t = now;
	return s;
}
function write(s) {
	try {
		localStorage.setItem(KEY, JSON.stringify(s));
	} catch {}
	window.dispatchEvent(new CustomEvent("lamps-changed", { detail: s.n }));
}
/** Lamps lit now, and when the next one comes back (null when all are lit). */
function lamps(now = Date.now()) {
	const s = read(now);
	return {
		n: s.n,
		next: s.n < 5 ? s.t + STEP : null
	};
}
/** A wrong answer: one lamp dims. Returns the lamps still lit. */
function dimLamp() {
	const now = Date.now();
	const s = read(now);
	if (s.n <= 0) return 0;
	if (s.n >= 5) s.t = now;
	s.n--;
	write(s);
	return s.n;
}
/** Practising what was learned brings one back. False when all were already lit. */
function earnLamp() {
	const s = read();
	if (s.n >= 5) return false;
	s.n++;
	if (s.n >= 5) s.t = Date.now();
	write(s);
	return true;
}
var canRefill = () => lamps().n < 5 && wallet() >= 50;
/** All five lit again for Light (recorded with the shop's purchases, so it syncs and counts once). */
function refillLamps() {
	if (!canRefill()) return false;
	if (!shopAdd(`lr:${Date.now().toString(36)}`, 50)) return false;
	write({
		d: dayKey(),
		n: 5,
		t: Date.now()
	});
	return true;
}
/** All five lit again, free (a gift from the seven days of gifts). */
function giftLamps() {
	write({
		d: dayKey(),
		n: 5,
		t: Date.now()
	});
}
var FKEY = "learnFlawless";
function flawSet() {
	try {
		const j = JSON.parse(localStorage.getItem(FKEY) ?? "[]");
		return new Set(Array.isArray(j) ? j.filter((x) => typeof x === "string") : []);
	} catch {
		return /* @__PURE__ */ new Set();
	}
}
/** The lesson that ends at ayah `a` of surah `s` was flawless (a mark on its path step). */
var isFlawless = (s, a) => flawSet().has(`${s}:${a}`);
function markFlawless(s, a) {
	const f = flawSet();
	if (f.has(`${s}:${a}`)) return false;
	f.add(`${s}:${a}`);
	try {
		localStorage.setItem(FKEY, JSON.stringify([...f]));
	} catch {}
	return true;
}
//#endregion
export { isFlawless as a, refillLamps as c, giftLamps as i, dimLamp as n, lamps as o, earnLamp as r, markFlawless as s, canRefill as t };
