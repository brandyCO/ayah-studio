import { G as todayRec, et as dayKey, it as readLogAll, j as markGoalsMet, o as addDays, p as allDays } from "./journey-DH50JNp1.js";
import { a as finishedCount, i as eveningOpen, t as ADHKAR_TOTAL } from "./adhkar-B2NQLVw5.js";
import { a as rankDay, l as weekEndAt, o as rankWeek, u as weekTotals } from "./rankDay-DEGU64ki.js";
//#region src/data/goals.ts
/** The dhikr on the tasbih counter. Short fixed phrases only; never altered. */
var DHIKR = [
	{
		id: "subhan",
		ar: "سُبْحَانَ اللَّهِ",
		key: "dk.subhan"
	},
	{
		id: "hamd",
		ar: "الْحَمْدُ لِلَّهِ",
		key: "dk.hamd"
	},
	{
		id: "takbir",
		ar: "اللَّهُ أَكْبَرُ",
		key: "dk.takbir"
	},
	{
		id: "tahleel",
		ar: "لَا إِلَٰهَ إِلَّا اللَّهُ",
		key: "dk.tahleel"
	},
	{
		id: "istighfar",
		ar: "أَسْتَغْفِرُ اللَّهَ",
		key: "dk.istighfar"
	},
	{
		id: "hawqala",
		ar: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
		key: "dk.hawqala"
	}
];
var PAGE_GOALS = [
	0,
	1,
	2,
	5,
	10,
	20
];
var MEMO_GOALS = [
	0,
	1,
	3,
	5,
	10
];
var REEL_GOALS = [
	0,
	1,
	2,
	3
];
var DHIKR_GOALS = [
	0,
	33,
	100,
	300,
	1e3
];
var WEEK_PAGES = [
	0,
	7,
	14,
	25,
	50,
	100
];
/** Minutes of recitation listened to. */
var WEEK_LISTEN = [
	0,
	30,
	60,
	120,
	300
];
var WEEK_SURAHS = [
	0,
	1,
	2,
	3,
	5
];
var WEEK_REELS = [
	0,
	1,
	3,
	5,
	7
];
var WEEK_NIGHTS = [
	0,
	3,
	5,
	7
];
/** Du'a lanterns a day (of 7: waking, after the five prayers, sleep). */
var DUA_GOALS = [
	0,
	1,
	3,
	5,
	7
];
/** Learn lessons passed a day (optional, off by default). */
var LESSON_GOALS = [
	0,
	1,
	2,
	3
];
var LANTERNS = [
	"wake",
	"salah:fajr",
	"salah:dhuhr",
	"salah:asr",
	"salah:maghrib",
	"salah:isha",
	"sleep"
];
/** Lanterns lit on a day. */
var litCount = (d) => (d?.dm ?? []).filter((k) => LANTERNS.includes(k)).length;
var CUSTOM_TIMES = [
	1,
	2,
	3,
	5,
	7,
	10,
	20
];
var WEEK_DEFAULT = {
	pages: 14,
	listen: 60,
	surahs: 1,
	reels: 0,
	nights: 3
};
var DEFAULT = {
	pages: 2,
	memorise: 0,
	reels: 0,
	dhikr: { subhan: 33 },
	adhkar: true,
	duas: 3,
	lessons: 0,
	custom: [],
	weekly: WEEK_DEFAULT,
	pace: null,
	since: "",
	at: 0
};
var PACES = {
	gentle: {
		pages: 1,
		memorise: 0,
		reels: 0,
		dhikr: { subhan: 33 },
		adhkar: false,
		duas: 1,
		weekly: {
			pages: 7,
			listen: 30,
			surahs: 0,
			reels: 0,
			nights: 0
		}
	},
	steady: {
		pages: 2,
		memorise: 1,
		reels: 0,
		dhikr: { subhan: 100 },
		adhkar: true,
		duas: 3,
		weekly: WEEK_DEFAULT
	},
	devoted: {
		pages: 5,
		memorise: 3,
		reels: 0,
		dhikr: {
			subhan: 100,
			istighfar: 100,
			tahleel: 100
		},
		adhkar: true,
		duas: 5,
		weekly: {
			pages: 50,
			listen: 120,
			surahs: 2,
			reels: 1,
			nights: 7
		}
	}
};
var memo = null;
/** The goals (parsed once per change; callers get their own copy). */
function goals() {
	let raw = null;
	try {
		raw = localStorage.getItem("goals");
	} catch {}
	if (memo?.raw !== raw || !memo) memo = {
		raw,
		g: parseGoals(raw)
	};
	return structuredClone(memo.g);
}
function parseGoals(raw) {
	try {
		const v = JSON.parse(raw ?? "null");
		if (!v || typeof v !== "object") return structuredClone(DEFAULT);
		const pick = (x, list, d) => list.includes(Number(x)) ? Number(x) : d;
		const dhikr = {};
		for (const { id } of DHIKR) {
			const n = pick(v.dhikr?.[id], DHIKR_GOALS, 0);
			if (n) dhikr[id] = n;
		}
		return {
			pages: pick(v.pages, PAGE_GOALS, DEFAULT.pages),
			memorise: pick(v.memorise, MEMO_GOALS, 0),
			reels: pick(v.reels, REEL_GOALS, 0),
			dhikr,
			adhkar: v.adhkar !== false,
			duas: pick(v.duas, DUA_GOALS, v.pace === "gentle" ? 1 : 3),
			lessons: pick(v.lessons, LESSON_GOALS, 0),
			custom: Array.isArray(v.custom) ? v.custom.filter((c) => c && typeof c.id === "string" && typeof c.name === "string" && c.name.trim()).slice(0, 5).map((c) => ({
				id: c.id,
				name: c.name.trim().slice(0, 40),
				target: pick(c.target, CUSTOM_TIMES, 1),
				days: Array.isArray(c.days) ? c.days.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6) : []
			})) : [],
			weekly: {
				pages: pick(v.weekly?.pages, WEEK_PAGES, WEEK_DEFAULT.pages),
				listen: pick(v.weekly?.listen, WEEK_LISTEN, WEEK_DEFAULT.listen),
				surahs: pick(v.weekly?.surahs, WEEK_SURAHS, WEEK_DEFAULT.surahs),
				reels: pick(v.weekly?.reels, WEEK_REELS, WEEK_DEFAULT.reels),
				nights: pick(v.weekly?.nights, WEEK_NIGHTS, 0)
			},
			pace: v.pace === "gentle" || v.pace === "steady" || v.pace === "devoted" ? v.pace : "steady",
			since: typeof v.since === "string" ? v.since : "",
			at: Number.isFinite(v.at) ? v.at : 0
		};
	} catch {
		return structuredClone(DEFAULT);
	}
}
function setGoals(g) {
	try {
		g.since = dayKey();
		g.at = Date.now();
		g.pace ??= "steady";
		localStorage.setItem("goals", JSON.stringify(g));
	} catch {}
	window.dispatchEvent(new Event("journey-changed"));
}
/** Today's goals that are on, with progress. */
function todayGoals(now = /* @__PURE__ */ new Date()) {
	const g = goals();
	const d = todayRec(now);
	const out = [];
	if (g.pages) out.push({
		id: "pages",
		kind: "pages",
		done: readLogAll()[dayKey(now)]?.length ?? 0,
		target: g.pages
	});
	if (g.memorise) out.push({
		id: "memorise",
		kind: "memorise",
		done: d.m ?? 0,
		target: g.memorise
	});
	if (g.reels) out.push({
		id: "reels",
		kind: "reels",
		done: d.r ?? 0,
		target: g.reels
	});
	for (const { id } of DHIKR) {
		const n = g.dhikr[id];
		if (n) out.push({
			id: `dhikr:${id}`,
			kind: "dhikr",
			dhikr: id,
			done: d.dk?.[id] ?? 0,
			target: n
		});
	}
	if (g.adhkar) {
		out.push({
			id: "adhkar",
			kind: "adhkar",
			period: "s",
			done: d.ad ? ADHKAR_TOTAL.s : Math.min(ADHKAR_TOTAL.s - 1, finishedCount("s")),
			target: ADHKAR_TOTAL.s
		});
		if (d.am || eveningOpen(now)) out.push({
			id: "adhkarM",
			kind: "adhkar",
			period: "m",
			done: d.am ? ADHKAR_TOTAL.m : Math.min(ADHKAR_TOTAL.m - 1, finishedCount("m")),
			target: ADHKAR_TOTAL.m
		});
	}
	if (g.duas) out.push({
		id: "duas",
		kind: "duas",
		done: litCount(d),
		target: g.duas
	});
	if (g.lessons) out.push({
		id: "lessons",
		kind: "lessons",
		done: d.ls ?? 0,
		target: g.lessons
	});
	const wd = now.getDay();
	for (const c of g.custom) if (!c.days.length || c.days.includes(wd)) out.push({
		id: `c:${c.id}`,
		kind: "custom",
		custom: c,
		done: d.cu?.[c.id] ?? 0,
		target: c.target
	});
	return out;
}
/** This week's goals that are on, with progress: the week runs Saturday → Friday by Islamic days and ends at Friday
*  Maghrib, like Ranks (F9). Ids carry the week, so each week's claim is new. */
function weekGoals(now = /* @__PURE__ */ new Date()) {
	const w = goals().weekly;
	const { week: wk, tot } = weekTotals(now);
	const out = [];
	const add = (kind, done, target) => {
		if (target) out.push({
			id: `w:${wk}:${kind}`,
			kind,
			week: wk,
			done,
			target
		});
	};
	add("pages", tot.pages, w.pages);
	add("listen", Math.floor(tot.listen / 60), w.listen);
	add("surahs", tot.surahs, w.surahs);
	add("reels", tot.reels, w.reels);
	add("nights", tot.nights, w.nights);
	return out;
}
/** Id of the reward for every weekly goal met. */
var weekAllId = (now = /* @__PURE__ */ new Date()) => `w:${rankWeek(rankDay(now))}:all`;
/** A weekly reward claimed on any day of its week (local days, Friday evening before it to the Saturday after). */
function weekClaimed(id, now = /* @__PURE__ */ new Date()) {
	const wk = rankWeek(rankDay(now));
	const days = allDays();
	for (let i = -1; i <= 8; i++) if (days[addDays(wk, i)]?.cl?.includes(id)) return true;
	return false;
}
/** When the day's goals start again (local midnight) and the week's (this week's Friday Maghrib). */
function resetsAt(now = /* @__PURE__ */ new Date()) {
	return {
		day: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1),
		week: weekEndAt(now)
	};
}
/** The flame's rule: one goal met (or one counted page) lights the day; with no goals, opening does. */
function anyGoalMet(now = /* @__PURE__ */ new Date()) {
	const list = todayGoals(now);
	return !list.length || (readLogAll()[dayKey(now)]?.length ?? 0) > 0 || list.some((x) => x.done >= x.target);
}
/** Marks the day when every goal is met; true when that just happened. */
function checkGoals(now = /* @__PURE__ */ new Date()) {
	const list = todayGoals(now);
	if (!list.length || todayRec(now).g) return false;
	if (list.every((x) => x.done >= x.target)) {
		markGoalsMet(now);
		return true;
	}
	return false;
}
/** Picks a starting pace (keeps the user's own goals). */
function choosePace(p) {
	setGoals({
		...goals(),
		...structuredClone(PACES[p]),
		pace: p
	});
}
/** At most one gentle suggestion a week: a goal met nearly every day → a step up; one rarely met → a step down. */
function goalTip(now = /* @__PURE__ */ new Date()) {
	const g = goals();
	const today = dayKey(now);
	if (!g.since || g.since > addDays(today, -7)) return null;
	const days = allDays();
	const log = readLogAll();
	const last7 = Array.from({ length: 7 }, (_, i) => addDays(today, -1 - i));
	const used = last7.filter((k) => days[k]?.o).length;
	const step = (list, cur, up) => {
		const i = list.indexOf(cur);
		const j = up ? i + 1 : i - 1;
		return j >= 1 && j < list.length ? list[j] : null;
	};
	const cands = [];
	if (g.pages) cands.push({
		kind: "pages",
		cur: g.pages,
		list: PAGE_GOALS,
		met: last7.filter((k) => (log[k]?.length ?? 0) >= g.pages).length
	});
	if (g.memorise) cands.push({
		kind: "memorise",
		cur: g.memorise,
		list: MEMO_GOALS,
		met: last7.filter((k) => (days[k]?.m ?? 0) >= g.memorise).length
	});
	for (const { id } of DHIKR) {
		const n = g.dhikr[id];
		if (n) cands.push({
			kind: "dhikr",
			dhikr: id,
			cur: n,
			list: DHIKR_GOALS,
			met: last7.filter((k) => (days[k]?.dk?.[id] ?? 0) >= n).length
		});
	}
	let dismissed = [];
	try {
		dismissed = JSON.parse(localStorage.getItem("goalTips") ?? "[]");
	} catch {}
	for (const c of cands) {
		const up = c.met >= 5;
		const down = c.met <= 1 && used >= 3;
		if (!up && !down) continue;
		const to = step(c.list, c.cur, up);
		if (to === null) continue;
		const key = `${c.kind}${c.dhikr ? `:${c.dhikr}` : ""}:${c.cur}>${to}:${g.since}`;
		if (dismissed.includes(key)) continue;
		return {
			key,
			kind: c.kind,
			dhikr: c.dhikr,
			from: c.cur,
			to,
			up
		};
	}
	return null;
}
function acceptTip(tip) {
	const g = goals();
	if (tip.kind === "pages") g.pages = tip.to;
	else if (tip.kind === "memorise") g.memorise = tip.to;
	else if (tip.dhikr) g.dhikr[tip.dhikr] = tip.to;
	setGoals(g);
}
function dismissTip(tip) {
	try {
		const v = JSON.parse(localStorage.getItem("goalTips") ?? "[]");
		localStorage.setItem("goalTips", JSON.stringify([...v, tip.key].slice(-30)));
	} catch {}
	window.dispatchEvent(new Event("journey-changed"));
}
/** True until the user picked a pace (or saved any goals). */
var needsPace = () => {
	try {
		return localStorage.getItem("goals") === null;
	} catch {
		return false;
	}
};
/** The raw goals for the cloud (null until the user chose any). */
var goalsRecord = () => needsPace() ? null : goals();
/** Another device's goals: the most recently changed set wins. */
function mergeGoals(remote) {
	if (!remote || typeof remote !== "object") return false;
	const at = Number(remote.at);
	if (!Number.isFinite(at) || at <= goals().at || needsPace() && at <= 0) return false;
	const g = parseGoals(JSON.stringify(remote));
	try {
		localStorage.setItem("goals", JSON.stringify(g));
	} catch {
		return false;
	}
	window.dispatchEvent(new Event("journey-changed"));
	return true;
}
var DHIKR_LIGHT = {
	33: 5,
	100: 10,
	300: 20,
	1e3: 40
};
/** Light for a met goal. */
function lightFor(g) {
	if (g.week) switch (g.kind) {
		case "pages": return 3 * g.target;
		case "listen": return Math.round(g.target / 2);
		case "surahs": return 40 * g.target;
		case "nights": return 15 * g.target;
		default: return 10 * g.target;
	}
	switch (g.kind) {
		case "pages": return 10 * g.target;
		case "memorise": return 15 * g.target;
		case "reels": return 10 * g.target;
		case "dhikr": return DHIKR_LIGHT[g.target] ?? 5;
		case "adhkar": return 20;
		case "duas": return 8 * g.target;
		case "lessons": return 15 * g.target;
		default: return 10;
	}
}
/** Light for a badge, by its tier. */
var BADGE_LIGHT = {
	bronze: 25,
	silver: 50,
	gold: 100,
	platinum: 200,
	diamond: 400,
	emerald: 200
};
/** The most Light today's goals can give (for the week's lantern). */
function dayLightMax(now = /* @__PURE__ */ new Date()) {
	const list = todayGoals(now);
	return list.reduce((a, g) => a + lightFor(g), 0) + (list.length > 1 ? 20 : 0);
}
//#endregion
export { resetsAt as A, goalTip as C, litCount as D, lightFor as E, weekGoals as F, todayGoals as M, weekAllId as N, mergeGoals as O, weekClaimed as P, dismissTip as S, goalsRecord as T, acceptTip as _, DUA_GOALS as a, choosePace as b, MEMO_GOALS as c, REEL_GOALS as d, WEEK_LISTEN as f, WEEK_SURAHS as g, WEEK_REELS as h, DHIKR_GOALS as i, setGoals as j, needsPace as k, PACES as l, WEEK_PAGES as m, CUSTOM_TIMES as n, LANTERNS as o, WEEK_NIGHTS as p, DHIKR as r, LESSON_GOALS as s, BADGE_LIGHT as t, PAGE_GOALS as u, anyGoalMet as v, goals as w, dayLightMax as x, checkGoals as y };
