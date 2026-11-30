import { y as touchPref } from "./prefs-Dousdwez.js";
import { a as SUPABASE_URL, i as SUPABASE_KEY } from "./config-CTbKjme1.js";
//#region src/data/readLog.ts
var KEY$3 = "readLog";
var KEEP_DAYS = 400;
var dayKey = (d = /* @__PURE__ */ new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
var cache$1 = null;
function readLog() {
	if (cache$1) return cache$1;
	const out = {};
	try {
		const v = JSON.parse(localStorage.getItem(KEY$3) ?? "{}");
		if (v && typeof v === "object") for (const [k, pages] of Object.entries(v)) {
			if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !Array.isArray(pages)) continue;
			out[k] = pages.filter((p) => Number.isInteger(p) && p >= 1 && p <= 604);
		}
	} catch {}
	return cache$1 = out;
}
/** Records that `page` was read today; false when it already was (or is not a page). */
function logPageRead(page, now = /* @__PURE__ */ new Date()) {
	if (!Number.isInteger(page) || page < 1 || page > 604) return false;
	const log = readLog();
	const k = dayKey(now);
	if (log[k]?.includes(page)) return false;
	log[k] = [...log[k] ?? [], page];
	const cutoff = dayKey(/* @__PURE__ */ new Date(now.getTime() - KEEP_DAYS * 864e5));
	for (const d of Object.keys(log)) if (d < cutoff) delete log[d];
	try {
		localStorage.setItem(KEY$3, JSON.stringify(log));
	} catch {}
	allCache = null;
	window.dispatchEvent(new Event("readlog-changed"));
	return true;
}
/** This device's own log as the server last had it (its storage came back older or empty): pages are only
*  ever added, never taken away. True when anything was added. */
function mergeOwnLog(remote) {
	const log = readLog();
	const cutoff = dayKey(/* @__PURE__ */ new Date(Date.now() - KEEP_DAYS * 864e5));
	let changed = false;
	for (const [k, pages] of Object.entries(remote)) {
		if (k < cutoff || !/^\d{4}-\d{2}-\d{2}$/.test(k)) continue;
		const add = pages.filter((p) => Number.isInteger(p) && p >= 1 && p <= 604 && !log[k]?.includes(p));
		if (add.length) {
			log[k] = [...log[k] ?? [], ...add];
			changed = true;
		}
	}
	if (!changed) return false;
	try {
		localStorage.setItem(KEY$3, JSON.stringify(log));
	} catch {}
	allCache = null;
	window.dispatchEvent(new Event("readlog-changed"));
	return true;
}
var otherLogs = [];
var allCache = null;
function setOtherLogs(logs) {
	otherLogs = logs;
	allCache = null;
}
/** Pages read per day on all the user's devices (a page read on two devices the same day counts once). */
function readLogAll() {
	if (!otherLogs.length) return readLog();
	if (allCache) return allCache;
	const out = {};
	for (const log of [readLog(), ...otherLogs]) for (const [k, pages] of Object.entries(log)) out[k] = out[k] ? [.../* @__PURE__ */ new Set([...out[k], ...pages])] : [...pages];
	return allCache = out;
}
//#endregion
//#region src/data/usualTime.ts
var KEY$2 = "flameTimes";
var NEED = 4;
var load$2 = () => {
	try {
		const v = JSON.parse(localStorage.getItem(KEY$2) ?? "{}");
		return v && typeof v === "object" ? v : {};
	} catch {
		return {};
	}
};
/** The flame was lit now. */
function noteFlameTime(now = /* @__PURE__ */ new Date()) {
	const t = load$2();
	t[dayKey(now)] = now.getHours() * 60 + now.getMinutes();
	const keep = Object.keys(t).sort().slice(-30);
	const out = {};
	for (const k of keep) if (Number.isFinite(t[k])) out[k] = t[k];
	try {
		localStorage.setItem(KEY$2, JSON.stringify(out));
	} catch {}
}
/** Minutes after midnight this person usually lights the flame (median of the last 3 weeks), or
*  null until there are 4 days to go by. Small hours count as the night before (00:00–03:59 → +24 h). */
function usualMinutes(now = /* @__PURE__ */ new Date()) {
	const from = dayKey(/* @__PURE__ */ new Date(now.getTime() - 18144e5));
	const v = Object.entries(load$2()).filter(([k, m]) => k >= from && typeof m === "number").map(([, m]) => m < 240 ? m + 1440 : m).sort((a, b) => a - b);
	if (v.length < NEED) return null;
	const mid = v.length >> 1;
	const m = v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
	return Math.round(m) % 1440;
}
/** When the reminder comes: 45 min after the usual time, on the quarter hour, between 07:00 and
*  22:00 (never in quiet hours); 21:00 until the usual time is known. */
function smartReminder(now = /* @__PURE__ */ new Date()) {
	const u = usualMinutes(now);
	if (u == null) return {
		h: 21,
		m: 0,
		learned: false
	};
	let at = Math.round((u + 45) / 15) * 15;
	if (u < 240) at = 1320;
	at = Math.min(1320, Math.max(420, at));
	return {
		h: Math.floor(at / 60),
		m: at % 60,
		learned: true
	};
}
//#endregion
//#region src/usage.ts
var KEY$1 = "usage";
var OFF = "usageOff";
var KEEP = 4;
var dayOf = (d = /* @__PURE__ */ new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
var usageOn = () => {
	try {
		return localStorage.getItem(OFF) !== "1";
	} catch {
		return false;
	}
};
function setUsageOn(on) {
	try {
		if (on) localStorage.removeItem(OFF);
		else {
			localStorage.setItem(OFF, "1");
			localStorage.removeItem(KEY$1);
		}
	} catch {}
}
var kids = () => {
	try {
		return localStorage.getItem("kidsOn") === "true";
	} catch {
		return true;
	}
};
var live = () => usageOn() && !kids();
var state = null;
function load$1() {
	if (state) return state;
	try {
		state = JSON.parse(localStorage.getItem(KEY$1) ?? "null");
	} catch {
		state = null;
	}
	if (!state || typeof state.since !== "string" || typeof state.days !== "object") state = {
		since: dayOf(),
		days: {}
	};
	return state;
}
var save$1 = () => {
	try {
		localStorage.setItem(KEY$1, JSON.stringify(state));
	} catch {}
};
function ageKey(since, day) {
	const n = Math.round((Date.parse(day) - Date.parse(since)) / 864e5);
	return `age:${n <= 0 ? "0" : n === 1 ? "1" : n < 7 ? "2-6" : n < 14 ? "7-13" : n < 30 ? "14-29" : n < 90 ? "30-89" : "90+"}`;
}
/** Note that something happened today (`v:…` a screen, `ev:…` an action). Cheap: a list in localStorage. */
function mark(key) {
	if (!live() || !/^(v|ev):[a-z0-9-]{1,30}$/.test(key)) return;
	const s = load$1();
	const d = dayOf();
	let day = s.days[d];
	if (!day) {
		day = s.days[d] = {
			k: [],
			s: []
		};
		const cap = window.Capacitor;
		const plat = cap?.getPlatform?.() === "ios" ? "ios" : cap?.getPlatform?.() === "android" ? "android" : "web";
		const lang = (document.documentElement.lang || "en").slice(0, 2).toLowerCase();
		day.k.push(ageKey(s.since, d), `p:${plat}`, `l:${/^[a-z]{2}$/.test(lang) ? lang : "xx"}`);
	}
	const add = (k) => {
		if (!day.k.includes(k)) {
			day.k.push(k);
			dirty = true;
		}
	};
	add(key);
	if (d === s.since) add(`d0:${key}`);
	if (dirty) {
		save$1();
		schedule();
	}
}
/** The screen a route shows, in a few words (`#/learn/67` → `v:learn-lesson`). */
function markRoute(hash) {
	const [v = "", a = ""] = hash.replace(/^#\/?/, "").split("/");
	mark(`v:${v === "s" ? "read" : v === "reel" ? "studio" : v === "learn" ? !a ? "learn" : a === "garden" ? "learn-garden" : a === "pages" ? "learn-pages" : a === "page" ? "learn-page" : a === "tree" ? "learn-tree" : "learn-lesson" : v === "me" ? !a ? "me" : a === "settings" ? "me-settings" : /^(room|prayer|stats|library|widgets)$/.test(a) ? `me-${a}` : "me" : v === "ranks" ? "ranks" : /^(rb|rc|bp|rf)$/.test(v) ? "ranks-invite" : v === "" ? "surahs" : /^(search|drafts|season|relight|kids)$/.test(v) ? v : "other"}`);
}
var dirty = false;
var timer = 0;
function schedule() {
	if (timer) return;
	timer = window.setTimeout(() => {
		timer = 0;
		send(false);
	}, 6e4);
}
/** Sends what is not sent yet (today's new keys and any days kept while offline). */
async function send(leaving) {
	if (!live() || !state || !dirty && !leaving) return;
	dirty = false;
	const today = dayOf();
	for (const [d, day] of Object.entries(state.days)) {
		if (Date.parse(today) - Date.parse(d) > KEEP * 864e5) {
			delete state.days[d];
			continue;
		}
		const keys = day.k.filter((k) => !day.s.includes(k)).slice(0, 100);
		if (!keys.length) continue;
		try {
			const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/usage_add`, {
				method: "POST",
				keepalive: leaving,
				headers: {
					apikey: SUPABASE_KEY,
					"Content-Type": "application/json"
				},
				body: JSON.stringify({
					d,
					keys
				})
			});
			if (r.ok || r.status === 400) day.s.push(...keys);
			else dirty = true;
		} catch {
			dirty = true;
			break;
		}
	}
	for (const d of Object.keys(state.days)) if (d !== today && state.days[d].k.every((k) => state.days[d].s.includes(k))) delete state.days[d];
	save$1();
}
/** Starts sending: a minute after a change, and when the app is left. */
function initUsage() {
	if (!live()) return;
	load$1();
	dirty = Object.values(state.days).some((d) => d.k.some((k) => !d.s.includes(k)));
	try {
		if (Object.keys(localStorage).some((k) => k.startsWith("sb-") && k.endsWith("-auth-token"))) mark("ev:signed-in");
	} catch {}
	if (dirty) schedule();
	document.addEventListener("visibilitychange", () => {
		if (document.hidden) send(true);
	});
}
//#endregion
//#region src/data/journey.ts
var KEY = "journey";
var FINISH_WINDOW = 5184e6;
/** Days between two extra freezes. */
var EXTRA_EVERY = 30;
var empty = () => ({
	days: {},
	frozen: [],
	revived: [],
	pageLast: {},
	finished: {},
	juzDone: {},
	badges: {},
	claimed: {},
	best: 0,
	totals: {
		pages: 0,
		ayat: 0,
		listen: 0,
		surahs: 0,
		reels: 0,
		dhikr: 0,
		juz: 0,
		memorised: 0,
		shares: 0
	}
});
var cache = null;
function load() {
	if (cache) return cache;
	const s = empty();
	try {
		const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
		if (v && typeof v === "object") {
			const isDay = (k) => typeof k === "string" && /^\d{4}-\d{2}-\d{2}$/.test(k);
			if (v.days && typeof v.days === "object") {
				for (const [k, d] of Object.entries(v.days)) if (isDay(k) && d && typeof d === "object") s.days[k] = d;
			}
			if (Array.isArray(v.frozen)) s.frozen = v.frozen.filter(isDay);
			if (Array.isArray(v.revived)) s.revived = v.revived.filter(isDay);
			if (Array.isArray(v.extra)) s.extra = v.extra.filter(isDay);
			if (v.totals && typeof v.totals === "object") for (const k of Object.keys(s.totals)) {
				const n = Number(v.totals[k]);
				if (Number.isFinite(n) && n >= 0) s.totals[k] = n;
			}
			if (v.pageLast && typeof v.pageLast === "object") s.pageLast = v.pageLast;
			if (v.finished && typeof v.finished === "object") s.finished = v.finished;
			if (v.juzDone && typeof v.juzDone === "object") s.juzDone = v.juzDone;
			if (v.badges && typeof v.badges === "object") s.badges = renameBadges(v.badges);
			if (v.lost && Array.isArray(v.lost.days)) s.lost = v.lost;
			if (Number.isFinite(v.best)) s.best = v.best;
			if (typeof v.settled === "string") s.settled = v.settled;
			if (v.claimed && typeof v.claimed === "object") s.claimed = renameBadges(v.claimed);
			if (v.past && typeof v.past === "object") s.past = v.past;
		}
	} catch {}
	return cache = s;
}
/** Bumped on every change: lets streak() and stats('all') reuse their last answer. */
var ver = 0;
var writeTimer = 0;
function write() {
	clearTimeout(writeTimer);
	writeTimer = 0;
	if (!cache) return;
	try {
		localStorage.setItem(KEY, JSON.stringify(cache));
	} catch {}
}
/** Puts a waiting change into storage now (sync reads the stored copy; also on hide / close). */
function flushJourney() {
	if (writeTimer) write();
}
if (typeof document !== "undefined") {
	document.addEventListener("visibilitychange", () => {
		if (document.hidden) flushJourney();
	});
	window.addEventListener("pagehide", flushJourney);
}
function save() {
	ver++;
	load();
	if (!writeTimer) writeTimer = window.setTimeout(write, 1e3);
	window.dispatchEvent(new Event("journey-changed"));
}
var today = (now = /* @__PURE__ */ new Date()) => load().days[dayKey(now)] ??= {};
/** Today's record (read only). */
var todayRec = (now = /* @__PURE__ */ new Date()) => view().days[dayKey(now)] ?? {};
var totals = () => view().totals;
/** Distinct pages ever counted (on all the user's devices). */
var pagesEver = () => Object.keys(view().pageLast).length;
var pageLast = () => view().pageLast;
/** The page was counted as read at or after `ms`. */
var pageReadSince = (page, ms) => (view().pageLast[page] ?? 0) >= ms;
var earnedBadges = () => view().badges;
/** Records newly earned badges; returns their ids. */
function earnBadges(ids, now = /* @__PURE__ */ new Date()) {
	const s = load();
	const got = view().badges;
	const fresh = ids.filter((id) => !got[id]);
	if (!fresh.length) return [];
	for (const id of fresh) s.badges[id] = dayKey(now);
	save();
	return fresh;
}
/** Rewards: a goal met today (or 'all'), or an earned badge, once claimed on the Me screen. */
var goalClaimed = (id, now = /* @__PURE__ */ new Date()) => !!todayRec(now).cl?.includes(id);
var badgeClaimed = (id) => !!view().claimed[id];
function claimGoal(id, light = 0, now = /* @__PURE__ */ new Date()) {
	const d = today(now);
	if (d.cl?.includes(id)) return;
	mark("ev:claim");
	d.cl = [...d.cl ?? [], id];
	if (light > 0) d.n = {
		...d.n,
		[id]: Math.round(light)
	};
	save();
}
function claimBadge(id, light = 0, now = /* @__PURE__ */ new Date()) {
	const s = load();
	if (s.claimed[id]) return;
	s.claimed[id] = 1;
	if (light > 0) {
		const d = today(now);
		d.n = {
			...d.n,
			[`b:${id}`]: Math.round(light)
		};
	}
	save();
}
var dayLight = (d) => Object.values(d?.n ?? {}).reduce((a, b) => a + b, 0);
/** Light earned on one day (all the user's devices). */
var lightOn = (k) => dayLight(view().days[k]);
/** All days (read only), for summaries. */
var allDays = () => view().days;
var parse = (k) => {
	const [y, m, d] = k.split("-").map(Number);
	return new Date(y, m - 1, d);
};
var addDays = (k, n) => {
	const d = parse(k);
	d.setDate(d.getDate() + n);
	return dayKey(d);
};
/** The Saturday of the week holding day `k`: one week everywhere, Saturday → Friday like Ranks (owner decision 2026-11-13). */
var weekOf = (k) => {
	return addDays(k, -((parse(k).getDay() + 1) % 7));
};
function covered(s = view()) {
	const out = new Set(s.frozen.concat(s.revived));
	for (const [k, d] of Object.entries(s.days)) if (d.f) out.add(k);
	return out;
}
/** Settles the unlit days before day `k` once: the weekly freeze covers them, or the flame goes out. */
function settle(s, k) {
	if (s.settled === k) return;
	s.settled = k;
	if (s.lost?.at === k) delete s.lost;
	const v = view();
	const cov = covered(v);
	let last = "";
	for (const d of cov) if (d < k && d > last) last = d;
	if (last) {
		const gap = [];
		for (let d = addDays(last, 1); d < k && gap.length < 400; d = addDays(d, 1)) gap.push(d);
		if (gap.length) {
			const extra = v.extra ?? [];
			const frozenWeeks = new Set(v.frozen.filter((d) => !extra.includes(d)).map(weekOf));
			let lastExtra = extra.reduce((a, d) => d > a ? d : a, "");
			const used = [];
			if (gap.every((d) => {
				const w = weekOf(d);
				if (!frozenWeeks.has(w)) {
					frozenWeeks.add(w);
					return true;
				}
				if (lastExtra && d < addDays(lastExtra, 30)) return false;
				lastExtra = d;
				used.push(d);
				return true;
			})) {
				s.frozen.push(...gap);
				if (used.length) s.extra = [...s.extra ?? [], ...used];
			} else {
				const n = streakOn(last, cov);
				if (n >= 2) s.lost = {
					n,
					days: gap,
					at: k
				};
			}
		}
	}
}
/** Marks today as opened and settles any missed days before it. */
function recordOpen(now = /* @__PURE__ */ new Date()) {
	const s = load();
	const k = dayKey(now);
	if (s.days[k]?.o && s.settled === k) return;
	settle(s, k);
	today(now).o = 1;
	const cutoff = addDays(k, -400);
	for (const d of Object.keys(s.days)) if (d < cutoff) {
		for (const [f, n] of Object.entries(dayCounts(d, s.days[d]))) if (n) (s.past ??= {})[f] = (s.past[f] ?? 0) + n;
		delete s.days[d];
	}
	s.frozen = s.frozen.filter((d) => d >= cutoff);
	s.revived = s.revived.filter((d) => d >= cutoff);
	if (s.extra) s.extra = s.extra.filter((d) => d >= cutoff);
	if (s.lost && s.lost.at < addDays(k, -2)) delete s.lost;
	ver++;
	s.best = Math.max(s.best, streakOn(k, covered()));
	save();
}
/** Lights today's flame (a goal was met); false when it was already lit. */
function lightFlame(now = /* @__PURE__ */ new Date()) {
	const s = load();
	const k = dayKey(now);
	if (s.days[k]?.f) return false;
	settle(s, k);
	today(now).f = 1;
	noteFlameTime(now);
	ver++;
	s.best = Math.max(s.best, streakOn(k, covered()));
	save();
	return true;
}
/** Consecutive covered days ending on day `k` (0 when `k` is not covered). */
function streakOn(k, cov) {
	let n = 0;
	for (let d = k; cov.has(d) && n < 5e3; d = addDays(d, -1)) n++;
	return n;
}
var WEEK_DAYS = 3;
var streakMemo = null;
function streak(now = /* @__PURE__ */ new Date()) {
	const k = dayKey(now);
	if (streakMemo && streakMemo.ver === ver && streakMemo.k === k) return streakMemo.v;
	const v = computeStreak(k);
	streakMemo = {
		ver,
		k,
		v
	};
	return v;
}
function computeStreak(k) {
	const s = view();
	const cov = covered(s);
	const litToday = cov.has(k);
	const days = streakOn(litToday ? k : addDays(k, -1), cov);
	const wk = weekOf(k);
	const litIn = (w) => {
		let n = 0;
		for (let i = 0; i < 7; i++) if (cov.has(addDays(w, i))) n++;
		return n;
	};
	let weeks = litIn(wk) >= 3 ? 1 : 0;
	for (let w = addDays(wk, -7); litIn(w) >= 3 && weeks < 1e3; w = addDays(w, -7)) weeks++;
	const extra = s.extra ?? [];
	const frozenHere = s.frozen.find((d) => weekOf(d) === wk && !extra.includes(d));
	const lastExtra = extra.reduce((a, d) => d > a ? d : a, "");
	const extraNext = lastExtra ? addDays(lastExtra, 30) : "";
	const week = Array.from({ length: 7 }, (_, i) => {
		const day = addDays(wk, i);
		return {
			day,
			state: s.frozen.includes(day) ? "frozen" : s.revived.includes(day) ? "revived" : cov.has(day) ? "lit" : day === k ? "today" : day < k ? "missed" : "future"
		};
	});
	return {
		days,
		litToday,
		weeks,
		best: Math.max(s.best, days),
		freeze: {
			free: !frozenHere,
			day: frozenHere
		},
		week,
		extra: extraNext > k ? {
			free: false,
			next: extraNext
		} : { free: true },
		lost: s.lost && days < s.lost.n ? {
			n: s.lost.n,
			days: s.lost.days
		} : void 0
	};
}
/** Each day from `from` to `to` (day keys, inclusive) as the streak shows it: the streak screen's month (≤ 62 days). */
function dayStates(from, to, now = /* @__PURE__ */ new Date()) {
	const s = view();
	const cov = covered(s);
	const k = dayKey(now);
	const out = [];
	for (let day = from; day <= to && out.length < 62; day = addDays(day, 1)) out.push({
		day,
		state: s.frozen.includes(day) ? "frozen" : s.revived.includes(day) ? "revived" : cov.has(day) ? "lit" : day === k ? "today" : day < k ? "missed" : "future"
	});
	return out;
}
var surahPagesCache = /* @__PURE__ */ new WeakMap();
function surahPages(m) {
	let c = surahPagesCache.get(m);
	if (c) return c;
	const pages = /* @__PURE__ */ new Map();
	const onPage = /* @__PURE__ */ new Map();
	const juz = /* @__PURE__ */ new Map();
	const ayat = /* @__PURE__ */ new Map();
	m.pages.forEach((pg, i) => {
		const p = i + 1;
		juz.set(pg.juz, [...juz.get(pg.juz) ?? [], p]);
		const here = /* @__PURE__ */ new Set();
		for (const line of pg.lines) {
			if (line[0] === "h" || line[0] === "b") continue;
			for (const seg of line) {
				here.add(seg[0]);
				if (m.segStart.get(seg) === 1) ayat.set(p, (ayat.get(p) ?? 0) + 1);
			}
		}
		for (const su of here) pages.set(su, [...pages.get(su) ?? [], p]);
		onPage.set(p, [ayat.get(p) ?? 0, ...here]);
	});
	c = {
		pages,
		onPage,
		juz
	};
	surahPagesCache.set(m, c);
	return c;
}
/** A page was read (open for the reading time). Call after logging it in the reading log. */
function countPage(m, page, now = /* @__PURE__ */ new Date()) {
	mark("ev:page");
	const s = load();
	const { pages, onPage, juz } = surahPages(m);
	const [ay, ...surahs] = onPage.get(page) ?? [0];
	const t = now.getTime();
	const d = today(now);
	d.ay = (d.ay ?? 0) + ay;
	s.totals.pages++;
	s.totals.ayat += ay;
	s.pageLast[page] = t;
	for (const su of surahs) {
		const since = Math.max(s.finished[su] ?? 0, t - FINISH_WINDOW);
		if ((pages.get(su) ?? []).every((p) => (s.pageLast[p] ?? 0) > since)) {
			s.finished[su] = t;
			d.s = [...d.s ?? [], su];
			s.totals.surahs++;
		}
	}
	const jz = m.pages[page - 1]?.juz;
	if (jz) {
		const since = Math.max(s.juzDone[jz] ?? 0, t - FINISH_WINDOW);
		if ((juz.get(jz) ?? []).every((p) => (s.pageLast[p] ?? 0) > since)) {
			s.juzDone[jz] = t;
			d.j = [...d.j ?? [], jz];
			s.totals.juz++;
		}
	}
	save();
}
/** Dhikr counted on the tasbih counter (`n` more of `id`). */
function addDhikr(id, n = 1, now = /* @__PURE__ */ new Date()) {
	const d = today(now);
	d.dk = {
		...d.dk ?? {},
		[id]: Math.max(0, (d.dk?.[id] ?? 0) + n)
	};
	load().totals.dhikr = Math.max(0, load().totals.dhikr + n);
	save();
}
/** Ayat memorised today (marked by the user; `n` may be negative to correct). */
function addMemorised(n, now = /* @__PURE__ */ new Date()) {
	const d = today(now);
	const next = Math.max(0, (d.m ?? 0) + n);
	load().totals.memorised = Math.max(0, load().totals.memorised + next - (d.m ?? 0));
	d.m = next;
	save();
}
/** A Learn lesson or tasmi' was passed today (counted for goals, quests and Ranks). */
function addLesson(now = /* @__PURE__ */ new Date()) {
	mark("ev:lesson");
	const d = today(now);
	d.ls = (d.ls ?? 0) + 1;
	save();
}
/** A new lesson passed without a wrong answer or a slip (Ranks gives it extra XP). */
function addFlawless(now = /* @__PURE__ */ new Date()) {
	const d = today(now);
	d.lf = (d.lf ?? 0) + 1;
	save();
}
/** One of the user's own goals: `n` more (or fewer) times today. */
function addCustom(id, n, max, now = /* @__PURE__ */ new Date()) {
	const d = today(now);
	const v = Math.max(0, Math.min(max, (d.cu?.[id] ?? 0) + n));
	d.cu = {
		...d.cu ?? {},
		[id]: v
	};
	save();
}
/** The morning ('s') or evening ('m') adhkar all said today (set by the adhkar session). */
function setAdhkar(done, period = "s", now = /* @__PURE__ */ new Date()) {
	const d = today(now);
	const f = period === "m" ? "am" : "ad";
	if (done) d[f] = 1;
	else delete d[f];
	save();
}
/** A du'a moment was said in full today (its session key). */
function markMoment(key, now = /* @__PURE__ */ new Date()) {
	const d = today(now);
	if (d.dm?.includes(key)) return;
	d.dm = [...d.dm ?? [], key];
	save();
}
/** Marks today as a day every goal was met (set once, never taken back). */
function markGoalsMet(now = /* @__PURE__ */ new Date()) {
	const d = today(now);
	if (d.g) return;
	d.g = 1;
	save();
}
/** Seconds of recitation listened to. */
function addListen(sec, now = /* @__PURE__ */ new Date()) {
	if (sec > 0) mark("ev:listen");
	if (!(sec > 0)) return;
	const d = today(now);
	d.l = Math.round(((d.l ?? 0) + sec) * 10) / 10;
	load().totals.listen = Math.round((load().totals.listen + sec) * 10) / 10;
	save();
}
/** Ayat shared (copied as text or a reel shared). */
function addShare(n = 1, now = /* @__PURE__ */ new Date()) {
	if (!(n > 0)) return;
	const d = today(now);
	d.sh = (d.sh ?? 0) + n;
	load().totals.shares += n;
	save();
}
/** The badges of the first set (2026-10-28) → the family tier each became (src/data/badges.ts). */
var OLD_BADGES = {
	streak7: "streak-0",
	streak30: "streak-1",
	streak100: "streak-2",
	streak180: "streak-3",
	streak365: "streak-4",
	page1: "pages-0",
	pages100: "pages-1",
	surah1: "surahs-0",
	surahs10: "surahs-1",
	juz1: "juz-0",
	khatm: "pages-2",
	memo10: "memo-0",
	memo100: "memo-1",
	dhikr1k: "dhikr-0",
	dhikr10k: "dhikr-1",
	listen10h: "listen-1",
	reel1: "reels-0",
	reels10: "reels-1",
	goals7: "goals-0",
	goals30: "goals-1",
	nights7: "nights-0",
	nights30: "nights-1",
	lanterns7: "fullday-0",
	lanterns100: "lanterns-1"
};
/** Badges and claims under their new ids (nothing earned or claimed is lost). */
function renameBadges(o) {
	const out = {};
	for (const [id, v] of Object.entries(o)) {
		const n = OLD_BADGES[id] ?? id;
		if (!(n in out) || typeof v === "string" && v < out[n]) out[n] = v;
	}
	return out;
}
var LANTERN_KEYS = [
	"wake",
	"salah:fajr",
	"salah:dhuhr",
	"salah:asr",
	"salah:maghrib",
	"salah:isha",
	"sleep"
];
/** What one day adds to the lifetime badge counts: lessons, adhkar sessions, du'a lanterns, peaceful nights,
*  days with all seven lanterns, days with every goal met, weeks with every weekly goal met, Al-Kahf Fridays. */
function dayCounts(k, d) {
	const lit = (d.dm ?? []).filter((x) => LANTERN_KEYS.includes(x)).length;
	return {
		ls: d.ls ?? 0,
		ad: (d.ad ? 1 : 0) + (d.am ? 1 : 0),
		lt: lit,
		nt: d.dm?.includes("sleep") ? 1 : 0,
		fd: lit >= 7 ? 1 : 0,
		gd: d.g ? 1 : 0,
		gw: (d.cl ?? []).filter((x) => /^w:.*:all$/.test(x)).length,
		kf: parse(k).getDay() === 5 && d.s?.includes(18) ? 1 : 0,
		wa: (d.cl ?? []).filter((x) => x.startsWith("gl:wa:")).length
	};
}
/** Lifetime badge counts (dayCounts) on every device: the days kept plus the ones already dropped. */
var lifeMemo = null;
function lifetime() {
	if (lifeMemo?.ver === ver) return lifeMemo.v;
	const s = view();
	const v = { ...s.past ?? {} };
	for (const [k, d] of Object.entries(s.days)) for (const [f, n] of Object.entries(dayCounts(k, d))) v[f] = (v[f] ?? 0) + n;
	lifeMemo = {
		ver,
		v
	};
	return v;
}
/** A reel was exported. */
function reelMade(now = /* @__PURE__ */ new Date()) {
	mark("ev:export");
	const d = today(now);
	d.r = (d.r ?? 0) + 1;
	load().totals.reels++;
	save();
}
/** Stats for this week (from Saturday), this month, or all time on this device. */
var allMemo = null;
function stats(period, now = /* @__PURE__ */ new Date()) {
	const s = view();
	const k = dayKey(now);
	if (period === "all") {
		if (allMemo?.ver === ver) return allMemo.v;
		const surahList = [...new Set(Object.values(s.days).flatMap((d) => d.s ?? []))];
		const vals = Object.values(s.days);
		const v = {
			...s.totals,
			surahList,
			goalDays: vals.filter((d) => d.g).length,
			litDays: vals.filter((d) => d.f).length,
			light: vals.reduce((a, d) => a + dayLight(d), 0)
		};
		allMemo = {
			ver,
			v
		};
		return v;
	}
	const from = period === "week" ? weekOf(k) : `${k.slice(0, 8)}01`;
	const out = {
		pages: 0,
		ayat: 0,
		listen: 0,
		surahs: 0,
		reels: 0,
		dhikr: 0,
		juz: 0,
		memorised: 0,
		shares: 0,
		surahList: [],
		goalDays: 0,
		litDays: 0,
		light: 0
	};
	for (const [d, pages] of Object.entries(readLogAll())) if (d >= from && d <= k) out.pages += pages.length;
	for (const [d, r] of Object.entries(s.days)) {
		if (d < from || d > k) continue;
		out.ayat += r.ay ?? 0;
		out.listen += r.l ?? 0;
		out.reels += r.r ?? 0;
		out.juz += r.j?.length ?? 0;
		out.memorised += r.m ?? 0;
		out.shares += r.sh ?? 0;
		out.light += dayLight(r);
		for (const n of Object.values(r.dk ?? {})) out.dhikr += n;
		if (r.g) out.goalDays++;
		if (r.f) out.litDays++;
		for (const su of r.s ?? []) {
			out.surahs++;
			if (!out.surahList.includes(su)) out.surahList.push(su);
		}
	}
	return out;
}
var PAGE_TIMES = [
	60,
	90,
	120,
	180,
	240
];
function pageSeconds() {
	try {
		const v = Number(localStorage.getItem("pageSeconds"));
		return PAGE_TIMES.includes(v) ? v : 90;
	} catch {
		return 90;
	}
}
function setPageSeconds(sec) {
	try {
		localStorage.setItem("pageSeconds", String(sec));
	} catch {}
	touchPref("pageSeconds");
}
/** A friend relit the flame: the missed days count as covered again. */
function revive(days) {
	const s = load();
	for (const d of days) if (/^\d{4}-\d{2}-\d{2}$/.test(d) && !s.revived.includes(d)) s.revived.push(d);
	delete s.lost;
	ver++;
	s.best = Math.max(s.best, streakOn(dayKey(), covered()));
	save();
}
/** For tests: forget the cached state. */
var _reset = () => {
	cache = null;
};
/** This device's journey and reading log, for the cloud. */
function journeyRecord() {
	const { settled: _s, ...j } = load();
	return {
		j,
		log: readLog()
	};
}
var OTHERS = "journeyOthers";
var others = null;
var isDay = (k) => typeof k === "string" && /^\d{4}-\d{2}-\d{2}$/.test(k);
var num = (x) => typeof x === "number" && Number.isFinite(x) && x >= 0 ? x : 0;
var nums = (o) => {
	const out = {};
	if (o && typeof o === "object") {
		for (const [k, v] of Object.entries(o)) if (num(v)) out[k] = num(v);
	}
	return out;
};
var ints = (a) => Array.isArray(a) ? a.filter((x) => Number.isInteger(x)) : [];
var strs = (a) => Array.isArray(a) ? a.filter((x) => typeof x === "string") : [];
/** Another device's journey as stored (only known fields, checked). */
function cleanOther(v) {
	if (!v || typeof v !== "object") return null;
	const r = v;
	const j = r.j;
	if (!j || typeof j !== "object") return null;
	const days = {};
	if (j.days && typeof j.days === "object") for (const [k, d0] of Object.entries(j.days)) {
		if (!isDay(k) || !d0 || typeof d0 !== "object") continue;
		const d = d0;
		const o = {};
		for (const f of [
			"o",
			"f",
			"g",
			"ad",
			"am"
		]) if (d[f]) o[f] = 1;
		for (const f of [
			"ay",
			"l",
			"r",
			"m",
			"ls",
			"lf",
			"sh"
		]) if (num(d[f])) o[f] = num(d[f]);
		if (Array.isArray(d.s)) o.s = ints(d.s);
		if (Array.isArray(d.j)) o.j = ints(d.j);
		if (Array.isArray(d.cl)) o.cl = strs(d.cl);
		if (Array.isArray(d.dm)) o.dm = strs(d.dm).slice(0, 20);
		if (d.dk) o.dk = nums(d.dk);
		if (d.cu) o.cu = nums(d.cu);
		if (d.n) o.n = nums(d.n);
		days[k] = o;
	}
	const log = {};
	if (r.log && typeof r.log === "object") {
		for (const [k, pages] of Object.entries(r.log)) if (isDay(k)) log[k] = ints(pages).filter((p) => p >= 1 && p <= 604);
	}
	const totals = { ...empty().totals };
	for (const k of Object.keys(totals)) totals[k] = num(j.totals?.[k]);
	const badges = {};
	if (j.badges && typeof j.badges === "object") {
		for (const [id, d] of Object.entries(j.badges)) if (isDay(d)) badges[id] = d;
	}
	const claimed = {};
	if (j.claimed && typeof j.claimed === "object") for (const id of Object.keys(j.claimed)) claimed[id] = 1;
	return {
		days,
		log,
		totals,
		badges: renameBadges(badges),
		claimed: renameBadges(claimed),
		past: nums(j.past),
		frozen: strs(j.frozen).filter(isDay),
		revived: strs(j.revived).filter(isDay),
		extra: strs(j.extra).filter(isDay),
		pageLast: nums(j.pageLast),
		finished: nums(j.finished),
		juzDone: nums(j.juzDone),
		best: num(j.best)
	};
}
function loadOthers() {
	if (others) return others;
	others = {};
	try {
		const v = JSON.parse(localStorage.getItem(OTHERS) ?? "{}");
		if (v && typeof v === "object") for (const [dev, o] of Object.entries(v)) {
			const c = cleanOther({
				j: o,
				log: o?.log
			});
			if (c) others[dev] = c;
		}
	} catch {}
	setOtherLogs(Object.values(others).map((o) => o.log));
	return others;
}
/** The first day still kept (older days were folded into `past`). */
var keptFrom = () => addDays(dayKey(), -400);
var journeyHooks = {
	clean: (v) => cleanOther(v),
	others: () => loadOthers(),
	putOther: (device, o) => putOther(device, o),
	own: () => load(),
	/** The own journey was joined with what the cloud held: counted again, settled again, saved. */
	ownChanged: () => {
		ver++;
		const s = load();
		resettle();
		if (!s.settled) save();
	}
};
/** Another device's journey as kept here (cloud/syncDocs.ts adds a part to it). */
var otherJourney = (device) => loadOthers()[device];
function putOther(device, o) {
	const all = loadOthers();
	if (JSON.stringify(all[device]) === JSON.stringify(o)) return false;
	all[device] = o;
	try {
		localStorage.setItem(OTHERS, JSON.stringify(all));
	} catch {}
	setOtherLogs(Object.values(all).map((x) => x.log));
	ver++;
	resettle();
	window.dispatchEvent(new Event("journey-changed"));
	window.dispatchEvent(new Event("readlog-changed"));
	return true;
}
/** Today's missed days were settled before the other devices' days arrived (the app opens before the
*  sync's pull): settle them again with what is known now, so a day lit elsewhere is not frozen and
*  missed days the other devices left are covered. */
function resettle() {
	const s = load();
	const k = s.settled;
	if (!k) return;
	delete s.settled;
	settle(s, k);
	ver++;
	s.best = Math.max(s.best, streakOn(k, covered()));
	save();
}
/** Signed in with another account: the previous account's devices are not this one's. */
function clearOtherJourneys() {
	others = {};
	try {
		localStorage.removeItem(OTHERS);
	} catch {}
	setOtherLogs([]);
	ver++;
	window.dispatchEvent(new Event("journey-changed"));
	window.dispatchEvent(new Event("readlog-changed"));
}
var union = (a = [], b = []) => [.../* @__PURE__ */ new Set([...a, ...b])];
var addNums = (a = {}, b = {}) => {
	const out = { ...a };
	for (const [k, v] of Object.entries(b)) out[k] = (out[k] ?? 0) + v;
	return out;
};
var maxNums = (a, b) => {
	const out = { ...a };
	for (const [k, v] of Object.entries(b)) out[k] = Math.max(out[k] ?? 0, v);
	return out;
};
var viewMemo = null;
/** This device's journey with the user's other devices added in (read only). */
function view() {
	const mine = load();
	const devs = Object.values(loadOthers());
	if (!devs.length) return mine;
	if (viewMemo?.ver === ver) return viewMemo.v;
	const v = {
		...mine,
		days: {},
		totals: { ...mine.totals },
		frozen: [...mine.frozen],
		revived: [...mine.revived],
		extra: [...mine.extra ?? []],
		pageLast: { ...mine.pageLast },
		finished: { ...mine.finished },
		juzDone: { ...mine.juzDone },
		badges: { ...mine.badges },
		claimed: { ...mine.claimed },
		past: { ...mine.past ?? {} }
	};
	for (const [k, d] of Object.entries(mine.days)) v.days[k] = { ...d };
	for (const o of devs) {
		for (const [k, b] of Object.entries(o.days)) {
			const a = v.days[k] ??= {};
			for (const f of [
				"o",
				"f",
				"g",
				"ad",
				"am"
			]) if (b[f]) a[f] = 1;
			for (const f of [
				"ay",
				"l",
				"r",
				"m",
				"ls",
				"lf",
				"sh"
			]) if (b[f]) a[f] = (a[f] ?? 0) + b[f];
			if (b.s) a.s = union(a.s, b.s);
			if (b.j) a.j = union(a.j, b.j);
			if (b.cl) a.cl = union(a.cl, b.cl);
			if (b.dm) a.dm = union(a.dm, b.dm);
			if (b.dk) a.dk = addNums(a.dk, b.dk);
			if (b.cu) a.cu = addNums(a.cu, b.cu);
			if (b.n) a.n = maxNums(a.n ?? {}, b.n);
		}
		for (const k of Object.keys(v.totals)) v.totals[k] += o.totals[k];
		v.frozen = union(v.frozen, o.frozen);
		v.revived = union(v.revived, o.revived);
		v.extra = union(v.extra ?? [], o.extra ?? []);
		v.pageLast = maxNums(v.pageLast, o.pageLast);
		v.finished = maxNums(v.finished, o.finished);
		v.juzDone = maxNums(v.juzDone, o.juzDone);
		for (const [id, d] of Object.entries(o.badges)) if (!v.badges[id] || d < v.badges[id]) v.badges[id] = d;
		Object.assign(v.claimed, o.claimed);
		v.best = Math.max(v.best, o.best);
		for (const [f, n] of Object.entries(o.past ?? {})) v.past[f] = (v.past[f] ?? 0) + n;
	}
	v.frozen = v.frozen.filter((d) => !v.days[d]?.f);
	v.revived = v.revived.filter((d) => !v.days[d]?.f);
	v.extra = (v.extra ?? []).filter((d) => v.frozen.includes(d));
	if (v.lost && v.lost.days.every((d) => v.days[d]?.f || v.frozen.includes(d) || v.revived.includes(d))) delete v.lost;
	viewMemo = {
		ver,
		v
	};
	return v;
}
loadOthers();
//#endregion
export { smartReminder as $, lightOn as A, revive as B, flushJourney as C, keptFrom as D, journeyRecord as E, pageReadSince as F, todayRec as G, setPageSeconds as H, pageSeconds as I, initUsage as J, totals as K, pagesEver as L, markMoment as M, otherJourney as N, lifetime as O, pageLast as P, usageOn as Q, recordOpen as R, earnedBadges as S, journeyHooks as T, stats as U, setAdhkar as V, streak as W, markRoute as X, mark as Y, setUsageOn as Z, clearOtherJourneys as _, addCustom as a, dayStates as b, addFlawless as c, addMemorised as d, dayKey as et, addShare as f, claimGoal as g, claimBadge as h, _reset as i, readLogAll as it, markGoalsMet as j, lightFlame as k, addLesson as l, badgeClaimed as m, PAGE_TIMES as n, mergeOwnLog as nt, addDays as o, allDays as p, weekOf as q, WEEK_DAYS as r, readLog as rt, addDhikr as s, EXTRA_EVERY as t, logPageRead as tt, addListen as u, countPage as v, goalClaimed as w, earnBadges as x, dayCounts as y, reelMade as z };
