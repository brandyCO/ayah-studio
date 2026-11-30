const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./learnLamps-D-xqQgKQ.js","./learnLamps-N0LadlBY.js","./journey-DH50JNp1.js","./prefs-Dousdwez.js","./config-CTbKjme1.js","./garden-gyDagufg.js","./preload-helper-pLTTlFDv.js","./auth-DVcxtb_2.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./i18n-BgKUMknB.js","./dist-5ubE-ycm.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { et as dayKey, g as claimGoal, o as addDays } from "./journey-DH50JNp1.js";
import { B as shopHas, z as shopAdd } from "./garden-gyDagufg.js";
//#region src/data/weekGift.ts
/** The first week: Light, a freeze, the shop, a palm for the room, a lantern to hold, more Light, the big chest. */
var FIRST_WEEK = [
	{ light: 50 },
	{ freeze: true },
	{
		light: 100,
		opens: "shop"
	},
	{
		room: "palm",
		opens: "room"
	},
	{
		piece: "hold:5",
		opens: "wardrobe"
	},
	{ light: 150 },
	{
		light: 300,
		frame: "fr:2"
	}
];
/** Saturday → Friday, every week after the first (owner 2026-11-24: things people need, no freezes or repairs here). */
var WEEK = [
	{ light: 20 },
	{ lamps: true },
	{ light: 30 },
	{ boost: 3 },
	{ light: 40 },
	{ lamps: true },
	{
		light: 150,
		jumuah: true
	}
];
var JUMUAH = [
	"fr:20",
	"fr:21",
	"fr:22",
	"fr:23",
	"fr:24",
	"fr:25"
];
var weekIndex = (sat) => Math.round((Date.parse(`${sat}T12:00Z`) - Date.parse("2026-11-21T12:00Z")) / 6048e5);
/** This week's Jumu'ah piece (the week starting on Saturday `sat`). */
var jumuahPiece = (sat = saturday()) => JUMUAH[(weekIndex(sat) % JUMUAH.length + JUMUAH.length) % JUMUAH.length];
/** Weeks until a Jumu'ah piece is in Friday's chest again (0 = this week), −1 if it is not one. */
function jumuahIn(id, sat = saturday()) {
	for (let i = 0; i < JUMUAH.length; i++) if (jumuahPiece(addDays(sat, i * 7)) === id) return i;
	return -1;
}
/** Lanterns lit on Friday's chest this week: the days Saturday → Thursday taken. */
function lanternsLit() {
	const s = load();
	return s.wk === saturday() ? (s.taken ?? []).filter((i) => i < 6).length : 0;
}
/** Lanterns this week asks for: Saturday → Thursday, less the days before the calendar began for this user. */
function lanternsNeed() {
	const from = load().wfrom ?? today(), wk = saturday();
	return Array.from({ length: 6 }, (_, i) => addDays(wk, i)).filter((d) => d >= from).length;
}
var fullWeek = () => {
	const n = lanternsNeed();
	return n > 0 && lanternsLit() >= n;
};
var BKEY = "lightBoost";
function boostsLeft() {
	try {
		return Math.max(0, Number(localStorage.getItem(BKEY)) || 0);
	} catch {
		return 0;
	}
}
function setBoosts(n) {
	try {
		localStorage.setItem(BKEY, String(Math.max(0, n)));
	} catch {}
}
/** Takes one boost for a chest being opened: 2 when one was left, else 1. */
function useBoost() {
	const n = boostsLeft();
	if (!n) return 1;
	setBoosts(n - 1);
	return 2;
}
var KEY = "weekGift";
function load() {
	try {
		const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
		if (v && Number.isInteger(v.got)) return {
			...v,
			got: Math.max(0, Math.min(7, v.got)),
			last: v.last ?? null
		};
	} catch {}
	return {
		got: 0,
		last: null
	};
}
function save(s) {
	try {
		localStorage.setItem(KEY, JSON.stringify(s));
	} catch {}
	window.dispatchEvent(new Event("weekgift-changed"));
}
var today = () => dayKey(/* @__PURE__ */ new Date());
/** Saturday 0 … Friday 6. */
var weekday = (d = /* @__PURE__ */ new Date()) => (d.getDay() + 1) % 7;
var saturday = (d = /* @__PURE__ */ new Date()) => addDays(dayKey(d), -weekday(d));
/** Sets the calendar up the first time it is looked at: a new user starts the first week; people who used the app
*  before it came in (more than two days opened) go straight to the weekly calendar. Always true (everyone has it). */
function giftsOn(daysOpened, waiting = false) {
	const s = load();
	if (s.from || s.got) return true;
	if (waiting) return false;
	if (daysOpened > 2) save({
		got: 7,
		last: null,
		from: today(),
		wfrom: today(),
		old: true
	});
	else save({
		...s,
		from: today()
	});
	return true;
}
/** The first week stays on screen through the day its seventh tile is taken, then the weekly calendar. */
var inFirst = (s) => !s.old && (s.got < 7 || s.last === today());
function giftView() {
	const s = load();
	const t = today();
	if (inFirst(s)) {
		const ready = s.got < 7 && s.last !== t;
		return {
			first: true,
			prizes: FIRST_WEEK,
			states: FIRST_WEEK.map((_, i) => i < s.got ? "got" : ready && i === s.got ? "today" : "later"),
			ready,
			at: s.got
		};
	}
	const wk = saturday();
	const taken = s.wk === wk ? s.taken ?? [] : [];
	const from = s.wfrom ?? t;
	const now = weekday();
	const states = WEEK.map((_, i) => {
		const day = addDays(wk, i);
		if (taken.includes(i)) return "got";
		if (day < from) return "none";
		return i === now ? "today" : i < now ? "missed" : "later";
	});
	return {
		first: false,
		prizes: WEEK,
		states,
		ready: states[now] === "today",
		at: now
	};
}
/** Takes today's gift: credits it and marks its tile. Null when today's is already taken. */
function claimGift() {
	const s = load();
	const v = giftView();
	if (!v.ready) return null;
	const t = today();
	const p = v.prizes[v.at];
	const id = v.first ? `wg:0:${v.at + 1}` : `wg:${saturday()}:${v.at}`;
	let light = p.light ?? 0;
	let piece = null;
	const full = !!p.jumuah && fullWeek();
	if (full) {
		piece = jumuahPiece();
		if (shopHas(piece)) {
			light += 100;
			piece = null;
		} else shopAdd(piece, 0);
		shopAdd(`fz:${id}`, 0);
	}
	claimGoal(id, light);
	if (p.lamps) __vitePreload(() => import("./learnLamps-D-xqQgKQ.js").then((m) => m.giftLamps()), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11]), import.meta.url);
	if (p.boost) setBoosts(boostsLeft() + p.boost);
	if (p.freeze) shopAdd(`fz:${id}`, 0);
	if (p.room) shopAdd(`rm:${p.room}`, 0);
	if (p.piece) shopAdd(`fg:${p.piece}`, 0);
	if (p.frame) shopAdd(p.frame, 0);
	if (v.first) save({
		...s,
		got: v.at + 1,
		last: t,
		...v.at === 6 ? { wfrom: addDays(t, 1) } : {}
	});
	else {
		const wk = saturday();
		save({
			...s,
			wk,
			taken: [...s.wk === wk ? s.taken ?? [] : [], v.at],
			last: t
		});
	}
	return {
		day: v.at + 1,
		first: v.first,
		prize: p,
		light,
		piece,
		full
	};
}
//#endregion
export { jumuahIn as a, lanternsNeed as c, giftsOn as i, useBoost as l, claimGift as n, jumuahPiece as o, giftView as r, lanternsLit as s, boostsLeft as t };
