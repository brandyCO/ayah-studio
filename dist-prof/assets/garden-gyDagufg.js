const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./mushaf-Be0pBPu6.js","./mushaf-yNKrwBWf.js","./dist-5ubE-ycm.js","./net-DhTU2aO1.js","./fontPack-Dkz1cOvN.js","./config-CTbKjme1.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { o as onAccount, t as account } from "./auth-DVcxtb_2.js";
import { U as stats } from "./journey-DH50JNp1.js";
//#region src/together/outbox.ts
var STORE = "rankOutbox";
var sender = null;
var busy = false;
var timer = 0;
function load$1() {
	try {
		const v = JSON.parse(localStorage.getItem(STORE) ?? "null");
		return v && v.who === account()?.id && Array.isArray(v.q) ? v.q : [];
	} catch {
		return [];
	}
}
function save$1(q) {
	try {
		if (q.length) localStorage.setItem(STORE, JSON.stringify({
			who: account()?.id,
			q
		}));
		else localStorage.removeItem(STORE);
	} catch {}
	window.dispatchEvent(new Event("outbox"));
}
/** Light held by gifts waiting to be sent (not spendable meanwhile; released if the server refuses one). */
function heldLight() {
	try {
		const v = JSON.parse(localStorage.getItem(STORE) ?? "null");
		return v && Array.isArray(v.q) ? v.q.reduce((a, p) => a + (p.hold ?? 0), 0) : 0;
	} catch {
		return 0;
	}
}
/** A failure of the connection (no answer at all), not a refusal by the server. */
var Offline = class extends Error {
	offline = true;
};
var isOffline = (e) => !!(e && typeof e === "object" && e.offline);
/** Keeps an action to send later; one waiting on the same `key` is replaced (or, with `cancels`, both go). */
function sendLater(key, fn, args, cancels, hold) {
	if (!account()) return;
	let q = load$1();
	const old = q.find((p) => p.key === key);
	q = q.filter((p) => p.key !== key);
	if (!(old && cancels?.(old))) q.push({
		key,
		fn,
		args,
		at: Date.now(),
		...hold ? { hold } : {}
	});
	save$1(q.slice(-100));
	soon(4e3);
}
/** Sends what waits, oldest first; stops at the first network failure and tries again later. */
async function flushOutbox() {
	if (busy || !sender || !account() || navigator.onLine === false) return;
	busy = true;
	try {
		for (;;) {
			const q = load$1();
			const p = q[0];
			if (!p) break;
			try {
				const result = await sender(p.fn, p.args);
				window.dispatchEvent(new CustomEvent("outbox-done", { detail: {
					...p,
					result
				} }));
			} catch (e) {
				if (isOffline(e)) {
					p.tries = (p.tries ?? 0) + 1;
					save$1(q);
					soon(Math.min(9e5, 3e4 * 2 ** Math.min(5, p.tries - 1)));
					break;
				}
				window.dispatchEvent(new CustomEvent("outbox-refused", { detail: {
					...p,
					message: e.message
				} }));
			}
			save$1(load$1().filter((x) => !(x.key === p.key && x.at === p.at)));
		}
	} finally {
		busy = false;
	}
	window.dispatchEvent(new Event("outbox-sent"));
}
function soon(ms) {
	clearTimeout(timer);
	timer = window.setTimeout(() => void flushOutbox(), ms);
}
/** Starts sending with `send` (the Ranks rpc): on start, when the connection or the app comes back, and after sign-in. */
function watchOutbox(send) {
	if (sender) return;
	sender = send;
	addEventListener("online", () => soon(1500));
	document.addEventListener("visibilitychange", () => {
		if (!document.hidden) soon(2e3);
	});
	onAccount(() => soon(3e3));
	soon(5e3);
}
//#endregion
//#region src/data/garden.ts
var CHUNK_SIZES = [
	1,
	2,
	3,
	5,
	"half",
	"page"
];
var DECOS = [
	{
		k: "flowers",
		rarity: "common",
		price: 30
	},
	{
		k: "stones",
		rarity: "common",
		price: 30
	},
	{
		k: "lamp",
		rarity: "common",
		price: 30
	},
	{
		k: "bench",
		rarity: "common",
		price: 30
	},
	{
		k: "pond",
		rarity: "rare",
		price: 120
	},
	{
		k: "fountain",
		rarity: "rare",
		price: 120
	},
	{
		k: "arch",
		rarity: "epic",
		price: 300
	},
	{
		k: "pavilion",
		rarity: "epic",
		price: 300
	},
	{
		k: "moongate",
		rarity: "legendary",
		price: 800
	},
	{
		k: "starwell",
		rarity: "legendary",
		price: 800
	},
	{
		k: "goldfountain",
		rarity: "prize",
		price: 0,
		place: 1
	},
	{
		k: "winnerarch",
		rarity: "prize",
		price: 0,
		place: 1
	},
	{
		k: "silvergate",
		rarity: "prize",
		price: 0,
		place: 2
	},
	{
		k: "silverlamps",
		rarity: "prize",
		price: 0,
		place: 2
	},
	{
		k: "bronzebench",
		rarity: "prize",
		price: 0,
		place: 3
	},
	{
		k: "bronzelantern",
		rarity: "prize",
		price: 0,
		place: 3
	},
	{
		k: "juzgate",
		rarity: "prize",
		price: 0
	}
];
/** Tree varieties: 0 free; the others bought per surah. */
var VARIETIES = [
	{
		v: 0,
		rarity: "common",
		price: 0
	},
	{
		v: 1,
		rarity: "common",
		price: 40
	},
	{
		v: 2,
		rarity: "rare",
		price: 80
	},
	{
		v: 3,
		rarity: "legendary",
		price: 120
	}
];
/** Light for each step (the Me tab's Light; each id is claimed once). */
var LIGHT = {
	new: 5,
	link: 5,
	whole: 30,
	water: 10
};
/** Days a full tree stays watered, by review step; after the last, every 30 days. */
var WATER_DAYS = [
	1,
	3,
	7,
	14,
	30
];
/** Days a growing tree stays watered without a lesson. */
var GROWING_DAYS = 3;
var DAY = 864e5;
var KEY = "garden";
var cache = null;
function blank() {
	return {
		trees: {},
		decos: {},
		owned: {}
	};
}
var isChunk = (c) => CHUNK_SIZES.includes(c);
var num = (v, d = 0) => typeof v === "number" && Number.isFinite(v) ? v : d;
function cleanTree(s, r) {
	if (!r || typeof r !== "object" || s < 1 || s > 114) return null;
	const o = r;
	return {
		s,
		x: Math.round(num(o.x, -1)),
		y: Math.round(num(o.y, -1)),
		v: Math.min(3, Math.max(0, Math.round(num(o.v)))),
		chunk: isChunk(o.chunk) ? o.chunk : 1,
		learned: Math.max(0, Math.round(num(o.learned))),
		linked: Math.max(0, Math.round(num(o.linked))),
		full: num(o.full) > 0 ? num(o.full) : void 0,
		step: Math.min(WATER_DAYS.length, Math.max(0, Math.round(num(o.step)))),
		water: num(o.water),
		planted: num(o.planted),
		at: num(o.at),
		...num(o.full) > 0 ? {
			hz: Math.min(4, Math.max(0, Math.round(num(o.hz)))),
			hk: num(o.hk) > 0 ? num(o.hk) : num(o.full)
		} : {}
	};
}
function cleanDeco(id, r) {
	if (!r || typeof r !== "object") return null;
	const o = r;
	if (!DECOS.some((d) => d.k === o.k)) return null;
	return {
		id,
		k: o.k,
		juz: Math.round(num(o.juz, 30)),
		x: Math.round(num(o.x, -1)),
		y: Math.round(num(o.y, -1)),
		at: num(o.at),
		...o.gone ? { gone: 1 } : {}
	};
}
function clean(raw) {
	const s = blank();
	if (!raw || typeof raw !== "object") return s;
	const o = raw;
	for (const [k, v] of Object.entries(o.trees ?? {})) {
		const t = cleanTree(Number(k), v);
		if (t) s.trees[k] = t;
	}
	for (const [k, v] of Object.entries(o.decos ?? {})) {
		const d = cleanDeco(k, v);
		if (d) s.decos[k] = d;
	}
	for (const [k, v] of Object.entries(o.owned ?? {})) if (typeof v === "number" && v >= 0 && /^(v:\d+:\d|d:[\w-]+|s:[\w:.-]+)$/.test(k)) s.owned[k] = v;
	if (typeof o.juz === "number" && o.juz >= 1 && o.juz <= 30) s.juz = o.juz;
	return s;
}
function load() {
	if (cache) return cache;
	try {
		cache = clean(JSON.parse(localStorage.getItem(KEY) ?? "null"));
	} catch {
		cache = blank();
	}
	return cache;
}
function save(quiet = false) {
	try {
		localStorage.setItem(KEY, JSON.stringify(load()));
	} catch {}
	if (!quiet) window.dispatchEvent(new Event("garden-changed"));
}
var trees = () => Object.values(load().trees);
var tree = (s) => load().trees[s] ?? null;
var decos = (juz) => Object.values(load().decos).filter((d) => d.juz === juz && !d.gone);
/** Decorations bought and not yet placed in any garden. */
/** Ranks prize pieces kept (one a week won): the week and the place, newest first. */
var prizeWins = () => Object.values(load().decos).map((d) => ({
	m: /^prize-(.+)-[a-z]+$/.exec(d.id),
	place: DECOS.find((x) => x.k === d.k)?.place
})).filter((x) => !!x.m && !!x.place).map((x) => ({
	week: x.m[1],
	place: x.place
})).sort((a, b) => a.week < b.week ? 1 : -1);
var unplacedDecos = () => Object.values(load().decos).filter((d) => !d.gone && d.x < 0);
var ownsVariety = (s, v) => v === 0 || load().owned[`v:${s}:${v}`] !== void 0;
var spent = () => Object.values(load().owned).reduce((a, b) => a + b, 0);
/** Light to spend: everything earned (all devices) minus what was spent here and in the Ranks shop. */
var wallet = () => Math.max(0, stats("all").light - spent() - heldLight());
var shopHas = (id) => load().owned[`s:${id}`] !== void 0;
var shopIds = (prefix) => Object.keys(load().owned).filter((k) => k.startsWith(`s:${prefix}`)).map((k) => k.slice(2));
/** Records a purchase or a won thing (price 0); false when already there. */
function shopAdd(id, price) {
	if (shopHas(id)) return false;
	load().owned[`s:${id}`] = Math.max(0, Math.round(price));
	save();
	return true;
}
var lastJuz = () => load().juz ?? 30;
function setLastJuz(j) {
	load().juz = j;
	save(true);
}
/** Seed → sapling → small → medium → full grown (only after the whole surah from memory). */
function stageOf(t, ayahs) {
	if (t.full) return 4;
	if (t.learned <= 0) return 0;
	const p = t.learned / ayahs;
	return p < 1 / 3 ? 1 : p < 2 / 3 ? 2 : 3;
}
/** When the tree gets thirsty (ms), or null for a seed nobody has started. */
function dueAt(t) {
	if (t.full) return t.water + (WATER_DAYS[t.step] ?? 30) * DAY;
	if (t.learned > 0) return t.water + 3 * DAY;
	return null;
}
var thirsty = (t, now = Date.now()) => {
	const d = dueAt(t);
	return d !== null && now >= d;
};
/** Thirsty trees, the longest waiting first. */
var thirstyTrees = (now = Date.now()) => trees().filter((t) => started(t) && thirsty(t, now)).sort((a, b) => dueAt(a) - dueAt(b));
/** A surah whose learning has begun (the path makes its tree at the first lesson). */
var started = (t) => t.learned > 0 || !!t.full;
/** The surah's tree, made (not placed anywhere) when its first lesson opens. */
function ensureTree(s, chunk) {
	const st = load();
	if (st.trees[s]) return st.trees[s];
	const now = Date.now();
	st.trees[s] = {
		s,
		x: -1,
		y: -1,
		v: 0,
		chunk,
		learned: 0,
		linked: 0,
		step: 0,
		water: now,
		planted: now,
		at: now
	};
	save();
	return st.trees[s];
}
function touch(t) {
	t.at = Date.now();
}
/** Plants (or moves) a surah's tree at a free cell of its garden. */
function plant(s, x, y) {
	const st = load();
	const now = Date.now();
	const t = st.trees[s] ?? {
		s,
		x: -1,
		y: -1,
		v: 0,
		chunk: 1,
		learned: 0,
		linked: 0,
		step: 0,
		water: now,
		planted: now,
		at: now
	};
	t.x = x;
	t.y = y;
	touch(t);
	st.trees[s] = t;
	save();
}
/** Back to the store: the progress stays with the surah. */
function unplant(s) {
	const t = load().trees[s];
	if (!t) return;
	t.x = -1;
	t.y = -1;
	touch(t);
	save();
}
function setChunk(s, c) {
	const t = load().trees[s];
	if (!t || t.chunk === c) return;
	t.chunk = c;
	touch(t);
	save();
}
function setVariety(s, v) {
	const t = load().trees[s];
	if (!t || !ownsVariety(s, v)) return;
	t.v = v;
	touch(t);
	save();
}
/** Buys a variety (true when paid or owned already). */
function buyVariety(s, v) {
	const def = VARIETIES.find((x) => x.v === v);
	if (!def || ownsVariety(s, v)) return !!def;
	if (wallet() < def.price) return false;
	load().owned[`v:${s}:${v}`] = def.price;
	const t = load().trees[s];
	if (t) {
		t.v = v;
		touch(t);
	}
	save();
	return true;
}
/** Buys a decoration; it waits unplaced until dragged into a garden. */
function buyDeco(k) {
	const def = DECOS.find((d) => d.k === k);
	if (!def || def.rarity === "prize" || wallet() < def.price) return null;
	const id = `${k}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
	const st = load();
	st.owned[`d:${id}`] = def.price;
	const d = {
		id,
		k,
		juz: 0,
		x: -1,
		y: -1,
		at: Date.now()
	};
	st.decos[id] = d;
	save();
	return d;
}
/** Gives a Ranks prize decoration for finishing week `week` at `place` (1–3), once per week on every device:
*  the place's prize not owned yet (else its first). It waits unplaced, like a bought one. */
function grantPrizeDeco(week, place) {
	const kinds = DECOS.filter((d) => d.place === place).map((d) => d.k);
	if (!kinds.length || !/^[\w.-]+$/.test(week)) return null;
	const st = load();
	const key = `s:prize:${week}`;
	if (st.owned[key] !== void 0) return null;
	const have = new Set(Object.values(st.decos).map((d) => d.k));
	const k = kinds.find((x) => !have.has(x)) ?? kinds[0];
	const id = `prize-${week}-${k}`;
	st.owned[key] = 0;
	const d = {
		id,
		k,
		juz: 0,
		x: -1,
		y: -1,
		at: Date.now()
	};
	st.decos[id] = d;
	save();
	return d;
}
/** Juz checkpoint passed (the Learn path): a gate for that juz in Your garden, once. */
var juzGate = (j) => load().owned[`s:gate:${j}`] !== void 0;
function grantJuzGate(j) {
	if (!(j >= 1 && j <= 30)) return false;
	const st = load();
	const key = `s:gate:${j}`;
	if (st.owned[key] !== void 0) return false;
	st.owned[key] = 0;
	const id = `gate-${j}`;
	st.decos[id] = {
		id,
		k: "juzgate",
		juz: j,
		x: -1,
		y: -1,
		at: Date.now()
	};
	save();
	return true;
}
/** Juz whose gates stand in Your garden. */
var juzGates = () => Array.from({ length: 30 }, (_, i) => i + 1).filter(juzGate);
function placeDeco(id, juz, x, y) {
	const d = load().decos[id];
	if (!d) return;
	Object.assign(d, {
		juz,
		x,
		y,
		at: Date.now()
	});
	save();
}
/** Takes a decoration out of the garden (kept, to place again). */
function storeDeco(id) {
	const d = load().decos[id];
	if (!d) return;
	Object.assign(d, {
		x: -1,
		y: -1,
		at: Date.now()
	});
	save();
}
/** A New chunk recited from memory: ayat 1..to are learned. */
function learnTo(s, to) {
	const t = load().trees[s];
	if (!t || to <= t.learned) return;
	t.learned = to;
	t.water = Date.now();
	touch(t);
	save();
}
/** Everything learned so far recited together from ayah 1. */
function linkTo(s, to) {
	const t = load().trees[s];
	if (!t) return;
	t.linked = Math.max(t.linked, Math.min(to, t.learned));
	t.water = Date.now();
	touch(t);
	save();
}
/** The whole surah from memory: the tree is full grown (or, already full, watered: when it was thirsty
*  the next watering moves further away after a smooth recitation and closer after a few slips). */
function reciteWhole(s, ayahs, smooth) {
	const t = load().trees[s];
	if (!t) return null;
	const now = Date.now();
	const due = thirsty(t, now);
	t.learned = t.linked = ayahs;
	let out;
	if (!t.full) {
		t.full = now;
		t.step = 0;
		t.hz = 0;
		t.hk = now;
		out = {
			from: -1,
			to: 0
		};
	} else {
		const { tier, dropped } = hifzAt(t, now);
		const from = t.hz ?? 0;
		t.hz = tier;
		if (dropped) t.hk = now;
		if (smooth && !dropped) t.hz = Math.min(4, tier + (keptTier(now - (t.hk ?? t.full)) > tier ? 1 : 0));
		out = {
			from,
			to: t.hz
		};
		if (due) t.step = smooth ? Math.min(WATER_DAYS.length, t.step + 1) : Math.max(0, t.step - 1);
	}
	t.water = now;
	touch(t);
	save();
	return out;
}
/** Days kept, every review on time, for each tier: Bronze when earned, Silver a week, Gold a month, Platinum
*  three months, Diamond a year. */
var HIFZ_DAYS = [
	0,
	7,
	30,
	90,
	365
];
/** Days after a review falls due before the badge drops. */
var HIFZ_GRACE = 2;
/** Light added when a review climbs to each Hifz tier. */
var HIFZ_LIGHT = [
	0,
	20,
	40,
	70,
	120
];
var keptTier = (ms) => HIFZ_DAYS.reduce((k, d, i) => ms >= d * DAY ? i : k, 0);
/** A surah's badge now: its tier (lowered for reviews missed past the grace), whether it dropped, and whether
*  a review is due (the badge shows dusty). Null until the whole surah was recited from memory. */
function hifzAt(t, now = Date.now()) {
	if (!t.full) return null;
	const at = dueAt(t);
	const late = now - at - 2 * DAY;
	const drops = late > 0 ? 1 + Math.floor(late / (30 * DAY)) : 0;
	const tier = Math.max(0, (t.hz ?? 0) - drops);
	return {
		tier,
		dropped: tier < (t.hz ?? 0),
		due: now >= at,
		dueAt: at
	};
}
/** The next tier's day count from when the surah has been kept on time, or null at Diamond. */
function hifzNext(t, now = Date.now()) {
	const h = hifzAt(t, now);
	if (!h || h.tier >= 4) return null;
	const since = h.dropped ? now : t.hk ?? t.full;
	return {
		tier: h.tier + 1,
		inDays: Math.max(0, Math.ceil((since + HIFZ_DAYS[h.tier + 1] * DAY - now) / DAY))
	};
}
/** Every surah held: its badge tier, for the shelf and the profile. */
function hifzAll(now = Date.now()) {
	return trees().filter((t) => t.full).map((t) => {
		const h = hifzAt(t, now);
		return {
			s: t.s,
			tier: h.tier,
			due: h.due
		};
	}).sort((a, b) => a.s - b.s);
}
/** Each ayah's page and half page (lines 1–8 or 9–15) in the Madinah mushaf. */
function ayahPlaces(m, s) {
	const out = [];
	for (let p = m.surahStartPage(s); p <= m.pages.length; p++) {
		const lines = m.pages[p - 1].lines;
		let past = false;
		lines.forEach((line, li) => {
			if (line[0] === "h" || line[0] === "b") return;
			for (const [su, a] of line) {
				if (su > s) past = true;
				if (su === s && !out[a - 1]) out[a - 1] = {
					page: p,
					half: li < 8 ? 0 : 1
				};
			}
		});
		if (past) break;
	}
	return out;
}
/** The next chunk to learn after `learned` ayat: [from, to], or null when every ayah is learned. */
function nextChunk(learned, ayahs, size, places) {
	if (learned >= ayahs) return null;
	const from = learned + 1;
	if (typeof size === "number") return [from, Math.min(ayahs, learned + size)];
	const key = (a) => size === "page" ? `${places[a - 1]?.page}` : `${places[a - 1]?.page}.${places[a - 1]?.half}`;
	let to = from;
	while (to < ayahs && key(to + 1) === key(from)) to++;
	return [from, to];
}
var juzMemo = null;
/** Juz of each surah (index s − 1): the juz of the page holding ayah 1. */
async function surahJuz() {
	if (juzMemo) return juzMemo;
	const { loadMushaf } = await __vitePreload(async () => {
		const { loadMushaf } = await import("./mushaf-Be0pBPu6.js");
		return { loadMushaf };
	}, __vite__mapDeps([0,1,2,3,4,5]), import.meta.url);
	const m = await loadMushaf();
	juzMemo = Array.from({ length: 114 }, (_, i) => m.pages[m.pageOf(i + 1, 1) - 1].juz);
	return juzMemo;
}
/** Side of a juz garden's square grid. */
var gridSize = (surahs) => Math.min(8, Math.max(5, Math.ceil(Math.sqrt(surahs * 1.75))));
function gardenRecord() {
	const s = load();
	return Object.keys(s.trees).length || Object.keys(s.owned).length ? {
		trees: s.trees,
		decos: s.decos,
		owned: s.owned
	} : null;
}
/** Merges another device's garden: per tree and decoration the newest change wins; purchases add up. */
function mergeGarden(remote) {
	const r = clean(remote);
	const st = load();
	let changed = false;
	for (const [k, t] of Object.entries(r.trees)) {
		const mine = st.trees[k];
		if (!mine || t.at > mine.at) {
			st.trees[k] = mine ? {
				...t,
				learned: Math.max(t.learned, mine.learned),
				linked: Math.max(t.linked, mine.linked),
				full: t.full ?? mine.full
			} : t;
			changed = true;
		}
	}
	for (const [k, d] of Object.entries(r.decos)) if (!st.decos[k] || d.at > st.decos[k].at) {
		st.decos[k] = d;
		changed = true;
	}
	for (const [k, v] of Object.entries(r.owned)) if (st.owned[k] === void 0) {
		st.owned[k] = v;
		changed = true;
	}
	if (changed) save();
	return changed;
}
var _resetGarden = () => {
	cache = null;
};
//#endregion
export { wallet as $, nextChunk as A, shopHas as B, hifzNext as C, learnTo as D, lastJuz as E, reciteWhole as F, storeDeco as G, spent as H, setChunk as I, thirstyTrees as J, surahJuz as K, setLastJuz as L, placeDeco as M, plant as N, linkTo as O, prizeWins as P, unplant as Q, setVariety as R, hifzAt as S, juzGates as T, stageOf as U, shopIds as V, started as W, trees as X, tree as Y, unplacedDecos as Z, gardenRecord as _, HIFZ_GRACE as a, gridSize as b, VARIETIES as c, ayahPlaces as d, Offline as et, buyDeco as f, ensureTree as g, dueAt as h, HIFZ_DAYS as i, ownsVariety as j, mergeGarden as k, WATER_DAYS as l, decos as m, DECOS as n, sendLater as nt, HIFZ_LIGHT as o, buyVariety as p, thirsty as q, GROWING_DAYS as r, watchOutbox as rt, LIGHT as s, CHUNK_SIZES as t, isOffline as tt, _resetGarden as u, grantJuzGate as v, juzGate as w, hifzAll as x, grantPrizeDeco as y, shopAdd as z };
