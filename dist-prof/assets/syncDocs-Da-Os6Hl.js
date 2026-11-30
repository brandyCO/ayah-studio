const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./garden-CLFGDlSj.js","./garden-gyDagufg.js","./preload-helper-pLTTlFDv.js","./auth-DVcxtb_2.js","./config-CTbKjme1.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./i18n-BgKUMknB.js","./dist-5ubE-ycm.js","./journey-DH50JNp1.js","./prefs-Dousdwez.js"])))=>i.map(i=>d[i]);
import { n as __exportAll } from "./rolldown-runtime-B-lAHAz2.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { r as mergeBookmarks, t as bookmarkRecords } from "./bookmarks-DzGder6D.js";
import { a as listDrafts, i as getDraft, n as deletedDrafts, s as saveDraft, t as deleteDraft } from "./drafts-BJH7ZU4O.js";
import { a as mergePrefs, c as prefsBehind, s as prefRecords, t as SYNCED_PREFS } from "./prefs-Dousdwez.js";
import { r as installId } from "./net-DhTU2aO1.js";
import { c as mergeReflection, s as loadReflections, u as reflectionRecords } from "./reflections-D7XloZq0.js";
import { D as keptFrom, E as journeyRecord, N as otherJourney, T as journeyHooks, et as dayKey, nt as mergeOwnLog } from "./journey-DH50JNp1.js";
import { O as mergeGoals, T as goalsRecord } from "./goals-BgaaXTVt.js";
//#region src/data/journeyMerge.ts
var isDay = (k) => typeof k === "string" && /^\d{4}-\d{2}-\d{2}$/.test(k);
var union = (a = [], b = []) => [.../* @__PURE__ */ new Set([...a, ...b])];
var maxNums = (a, b) => {
	const out = { ...a };
	for (const [k, v] of Object.entries(b)) out[k] = Math.max(out[k] ?? 0, v);
	return out;
};
var DAY_FLAGS = [
	"o",
	"f",
	"g",
	"ad",
	"am"
];
var DAY_COUNTS = [
	"ay",
	"l",
	"r",
	"ls",
	"lf",
	"sh"
];
function growDay(a, b, keepM) {
	const o = { ...a };
	for (const f of DAY_FLAGS) if (b[f]) o[f] = 1;
	for (const f of DAY_COUNTS) if ((b[f] ?? 0) > (a[f] ?? 0)) o[f] = b[f];
	const m = keepM === "a" ? a.m : b.m;
	if (m) o.m = m;
	else delete o.m;
	if (b.s) o.s = union(a.s, b.s);
	if (b.j) o.j = union(a.j, b.j);
	if (b.cl) o.cl = union(a.cl, b.cl);
	if (b.dm) o.dm = union(a.dm, b.dm).slice(0, 20);
	if (b.dk) o.dk = maxNums(a.dk ?? {}, b.dk);
	if (b.cu) o.cu = maxNums(a.cu ?? {}, b.cu);
	if (b.n) o.n = maxNums(a.n ?? {}, b.n);
	return o;
}
/** `b` joined into `a` (a copy of `a` comes back). Days before `cutoff` are left out (dropped on purpose). */
function grow(a, b, keepM, cutoff = "") {
	const o = {
		...a,
		days: { ...a.days },
		totals: { ...a.totals }
	};
	for (const [k, d] of Object.entries(b.days)) if (k >= cutoff) o.days[k] = o.days[k] ? growDay(o.days[k], d, keepM) : { ...d };
	for (const k of Object.keys(o.totals)) if (k === "memorised") o.totals[k] = keepM === "a" ? a.totals[k] || b.totals[k] : b.totals[k] || a.totals[k];
	else o.totals[k] = Math.max(a.totals[k], b.totals[k]);
	o.frozen = union(a.frozen, b.frozen.filter((d) => d >= cutoff));
	o.revived = union(a.revived, b.revived.filter((d) => d >= cutoff));
	if (a.extra || b.extra) o.extra = union(a.extra ?? [], (b.extra ?? []).filter((d) => d >= cutoff));
	o.pageLast = maxNums(a.pageLast, b.pageLast);
	o.finished = maxNums(a.finished, b.finished);
	o.juzDone = maxNums(a.juzDone, b.juzDone);
	o.badges = { ...a.badges };
	for (const [id, d] of Object.entries(b.badges)) if (!o.badges[id] || d < o.badges[id]) o.badges[id] = d;
	o.claimed = {
		...a.claimed,
		...b.claimed
	};
	o.best = Math.max(a.best, b.best);
	if (a.past || b.past) o.past = maxNums(a.past ?? {}, b.past ?? {});
	return o;
}
/** True when `copy` holds something `remote` lacks (days from `from` on; with `top`, the fields beside the days). */
function holdsMore(copy, remote, from, to, top) {
	for (const [k, d] of Object.entries(copy.days)) {
		if (k < from || k > to) continue;
		const r = remote.days[k];
		if (!r) return true;
		const g = growDay(r, d, "a");
		delete g.m;
		const r2 = { ...r };
		delete r2.m;
		if (JSON.stringify(sortDay(g)) !== JSON.stringify(sortDay(r2))) return true;
	}
	if (!top) return false;
	for (const k of Object.keys(copy.totals)) if (k !== "memorised" && copy.totals[k] > remote.totals[k]) return true;
	if (Object.keys(copy.badges).some((id) => !remote.badges[id]) || Object.keys(copy.claimed).some((id) => !remote.claimed[id])) return true;
	return copy.best > remote.best;
}
var sortDay = (d) => Object.fromEntries(Object.entries(d).sort(([a], [b]) => a < b ? -1 : 1).map(([k, v]) => [k, Array.isArray(v) ? [...v].sort() : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).sort(([x], [y]) => x < y ? -1 : 1)) : v]));
/** Another device's journey arrived from the cloud. `changed`: it added anything here; `behind`: the
*  copy kept here holds more than what arrived (that device's storage came back older or empty), so the
*  cloud should be sent the joined copy (cloud/syncDocs.ts). */
function mergeJourney(remote, device, part) {
	const o = journeyHooks.clean(remote);
	if (!o || !device) return {
		changed: false,
		behind: false
	};
	const prev = journeyHooks.others()[device];
	if (!prev) return {
		changed: journeyHooks.putOther(device, o),
		behind: false
	};
	const head = remote.from;
	const from = part ? part.from : isDay(head) ? head : "", to = part ? part.to : "9999";
	const merged = {
		...grow(prev, o, "b", keptFrom()),
		log: { ...prev.log }
	};
	for (const [k, p] of Object.entries(o.log)) merged.log[k] = merged.log[k] ? union(merged.log[k], p) : p;
	const behind = holdsMore(prev, o, from, to, !part) || Object.entries(prev.log).some(([k, p]) => k >= from && k <= to && p.some((x) => !o.log[k]?.includes(x)));
	return {
		changed: journeyHooks.putOther(device, merged),
		behind
	};
}
/** This device's own journey as the cloud holds it: joined into the one here (the storage here came back
*  older or empty; or another device sent back what it kept of it). True when anything was added. */
function mergeOwnJourney(remote) {
	const o = journeyHooks.clean(remote);
	if (!o) return false;
	const s = journeyHooks.own();
	const grown = grow(s, o, "a", keptFrom());
	const logged = mergeOwnLog(o.log);
	const bare = (x) => {
		const { settled: _s, lost: _l, ...rest } = x;
		return JSON.stringify(rest);
	};
	if (bare(grown) === bare(s)) return logged;
	Object.assign(s, grown);
	journeyHooks.ownChanged();
	return true;
}
//#endregion
//#region src/cloud/kv.ts
var kv_exports = /* @__PURE__ */ __exportAll({
	hash: () => hash,
	kvRecords: () => kvRecords,
	kvSynced: () => kvSynced,
	linkKv: () => linkKv,
	mergeKv: () => mergeKv,
	mergeValues: () => mergeValues,
	resetKv: () => resetKv,
	scanKv: () => scanKv
});
/** This device's own: caches, downloads, scheduling state, its install id, and the Kids space
*  (nothing about a child leaves the device: docs/kids.md). */
var DEVICE = /* @__PURE__ */ new Set([
	"deviceId",
	"syncMeta",
	"kvMeta",
	"journeyOthers",
	"remoteConfig",
	"perfLog",
	"fpsLog",
	"liteMode",
	"warmedUp",
	"studioUsed",
	"readerText",
	"lastPage",
	"bootLook",
	"listenKept",
	"favKept",
	"kidsKept",
	"favAnyNet",
	"stockPages",
	"popular",
	"rankCache",
	"rankOutbox",
	"circles",
	"mushafKept",
	"mushafOk",
	"mushafAsked",
	"qcfDropped",
	"reportQueue",
	"rankFigureSent",
	"rankRoomSent",
	"rankSent",
	"rankShowSent",
	"rankXp",
	"asrToday",
	"prayerLocAt",
	"exportQuality",
	"pactMark",
	"vitals",
	"rankProfiles",
	"lampWall",
	"usage",
	"usageOff",
	"meTabAv",
	"myLookNow",
	"myFx",
	"obProgress",
	"prefsAt",
	"draftsDeleted",
	"bookmarks",
	"journey",
	"readLog",
	"garden",
	"goals",
	...SYNCED_PREFS
]);
var DEVICE_PREFIX = [
	"sb-",
	"flag:",
	"kids",
	"debug"
];
/** Progress: always merged, so two devices used the same day both keep what they did. */
var UNION = /* @__PURE__ */ new Set([
	"pageStrength",
	"learnWeak",
	"learnPageTasmi",
	"learnSimilar",
	"learnFlawless",
	"adhkarProgress",
	"ramadan",
	"goalTips",
	"rkCheerSeen",
	"nudgeFreeze"
]);
/** Fields kept on the device only (a location): left out of what is sent, kept as they are here. */
var LOCAL_FIELDS = {
	prayer: (o) => ({
		lat: o.lat ?? null,
		lng: o.lng ?? null
	}),
	"ramadan-settings": (o) => {
		const r = isObj(o.reminder) ? o.reminder : {};
		return { reminder: {
			lat: r.lat ?? null,
			lng: r.lng ?? null
		} };
	}
};
var STRIP = {
	prayer: ({ lat: _a, lng: _b, ...rest }) => rest,
	"ramadan-settings": (o) => {
		if (!isObj(o.reminder)) return o;
		const { lat: _a, lng: _b, ...rem } = o.reminder;
		return {
			...o,
			reminder: rem
		};
	}
};
/** `over` laid onto `base`, nested objects field by field. */
function overlay(base, over) {
	const out = { ...base };
	for (const [k, v] of Object.entries(over)) out[k] = isObj(v) && isObj(base[k]) ? overlay(base[k], v) : v;
	return out;
}
/** The value as sent: without its device-only fields. */
function outgoing(k, v) {
	if (v === null || !STRIP[k]) return v;
	const o = parse(v);
	return isObj(o) ? JSON.stringify(STRIP[k](o)) : v;
}
/** Larger values (a logo picture, say) are left on the device rather than refused by the server. */
var MAX_LEN = 3e5;
var kvSynced = (k) => k.length <= 61 && !DEVICE.has(k) && !DEVICE_PREFIX.some((p) => k.startsWith(p));
var META = "kvMeta";
function loadMeta() {
	try {
		const v = JSON.parse(localStorage.getItem(META) ?? "{}");
		return v && typeof v === "object" ? v : {};
	} catch {
		return {};
	}
}
function saveMeta(m) {
	try {
		localStorage.setItem(META, JSON.stringify(m));
	} catch {}
}
/** A short fingerprint of a stored value (FNV-1a), so the meta stays small. */
function hash(s) {
	if (s === null) return "-";
	let h = 2166136261;
	for (let i = 0; i < s.length; i++) {
		h ^= s.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return `${(h >>> 0).toString(36)}.${s.length}`;
}
var keys = () => {
	try {
		return Object.keys(localStorage);
	} catch {
		return [];
	}
};
var get = (k) => {
	try {
		return localStorage.getItem(k);
	} catch {
		return null;
	}
};
var touched = /* @__PURE__ */ new Set();
var everything = true;
try {
	const proto = Storage.prototype;
	const { setItem, removeItem, clear } = proto;
	const mark = (s, k) => {
		try {
			if (s === localStorage) touched.add(String(k));
		} catch {}
	};
	proto.setItem = function(k, v) {
		mark(this, k);
		return setItem.call(this, k, v);
	};
	proto.removeItem = function(k) {
		mark(this, k);
		return removeItem.call(this, k);
	};
	proto.clear = function() {
		try {
			if (this === localStorage) everything = true;
		} catch {}
		return clear.call(this);
	};
	window.addEventListener("storage", (e) => {
		if (e.key === null) everything = true;
		else touched.add(e.key);
	});
} catch {
	everything = true;
}
/** Notes every key that changed since the last look (its time = now). A key seen for the first time
*  gets time 0: it holds data from before syncing, which is merged with the account's, never replaced.
*  `quick`: only the keys written since the last look (the once-a-minute check, leaving the app). */
function scanKv(now = Date.now(), quick = false) {
	const m = loadMeta();
	let dirty = false, changed = false;
	if (quick && !everything) {
		if (!touched.size) return false;
		for (const k of touched) {
			if (!kvSynced(k)) continue;
			const v = get(k);
			if (v === null && !m[k]) continue;
			const h = hash(v);
			if (!m[k]) {
				m[k] = {
					h,
					at: 0
				};
				dirty = true;
			} else if (m[k].h !== h) {
				m[k] = {
					...m[k],
					h,
					at: now
				};
				dirty = changed = true;
			}
		}
		touched.clear();
		if (dirty) saveMeta(m);
		return changed;
	}
	everything = false;
	touched.clear();
	const seen = /* @__PURE__ */ new Set();
	for (const k of keys()) {
		if (!kvSynced(k)) continue;
		seen.add(k);
		const h = hash(get(k));
		if (!m[k]) {
			m[k] = {
				h,
				at: 0
			};
			dirty = true;
		} else if (m[k].h !== h) {
			m[k] = {
				...m[k],
				h,
				at: now
			};
			dirty = changed = true;
		}
	}
	for (const k of Object.keys(m)) {
		if (seen.has(k) || !kvSynced(k)) continue;
		if (m[k].h !== "-") {
			m[k] = {
				...m[k],
				h: "-",
				at: now
			};
			dirty = changed = true;
		}
	}
	if (dirty) saveMeta(m);
	return changed;
}
var parse = (s) => {
	if (s === null) return null;
	try {
		return JSON.parse(s);
	} catch {
		return;
	}
};
var isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
var sorted = (x) => Array.isArray(x) ? x.map(sorted) : isObj(x) ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, sorted(x[k])])) : x;
/** JSON with object keys in order, so equal values compare equal on every device. */
var stable = (x) => JSON.stringify(sorted(x));
/** Two versions of one value merged so that neither loses anything. Deterministic both ways round
*  (merge(a, b) equals merge(b, a)), so two devices end up with the same value. */
function mergeValues(a, b) {
	if (a === void 0 || a === null) return b;
	if (b === void 0 || b === null) return a;
	if (Array.isArray(a) && Array.isArray(b)) {
		const [x, y] = stable(a) >= stable(b) ? [a, b] : [b, a];
		const out = [];
		const seen = /* @__PURE__ */ new Set();
		for (const it of [...x, ...y]) {
			const s = stable(it);
			if (!seen.has(s)) {
				seen.add(s);
				out.push(it);
			}
		}
		return out;
	}
	if (isObj(a) && isObj(b)) {
		if (typeof a.at === "number" && typeof b.at === "number" && a.at !== b.at) return a.at > b.at ? a : b;
		if (a.day !== void 0 && b.day !== void 0 && a.day !== b.day && typeof a.day === typeof b.day) return String(a.day) > String(b.day) ? a : b;
		const out = {};
		for (const k of [.../* @__PURE__ */ new Set([...Object.keys(a), ...Object.keys(b)])].sort()) out[k] = mergeValues(a[k], b[k]);
		return out;
	}
	if (typeof a === "number" && typeof b === "number") return Math.max(a, b);
	if (typeof a === "boolean" && typeof b === "boolean") return a || b;
	return stable(a) >= stable(b) ? a : b;
}
/** Keys whose value is one state that must not be mixed field by field. */
var WHOLE = { weekGift: (a, b) => {
	const rank = (s) => [
		s.old ? 1 : 0,
		Number(s.got) || 0,
		String(s.last ?? ""),
		stable(s)
	];
	const ra = rank(a), rb = rank(b);
	const i = ra.findIndex((x, n) => x !== rb[n]);
	const [w, l] = i < 0 || ra[i] > rb[i] ? [a, b] : [b, a];
	const out = { ...w };
	if (typeof w.wk === "string" && w.wk === l.wk && Array.isArray(w.taken) && Array.isArray(l.taken)) out.taken = [.../* @__PURE__ */ new Set([...w.taken, ...l.taken])].sort();
	for (const k of ["from", "wfrom"]) {
		const xs = [w[k], l[k]].filter((x) => typeof x === "string");
		if (xs.length) out[k] = xs.sort()[0];
	}
	return out;
} };
/** This device's documents: [key, { v, at }, fingerprint, removed]. */
function kvRecords() {
	const m = loadMeta();
	const out = [];
	for (const [k, { h, at }] of Object.entries(m)) {
		if (!kvSynced(k)) continue;
		const v = outgoing(k, get(k));
		if (v !== null && JSON.stringify(v).length > MAX_LEN) continue;
		if (v === null && h !== "-") continue;
		out.push({
			key: k,
			data: {
				v,
				at
			},
			print: `${hash(v)}@${at}`,
			deleted: v === null
		});
	}
	return out;
}
/** Another device's version of a key. `print` = the fingerprint of what the server holds when this
*  device now has exactly that (nothing to send back); without it the merged value is sent this round. */
function mergeKv(key, data, deleted) {
	if (!kvSynced(key) || !isObj(data)) return { changed: false };
	const rAt = Number(data.at) || 0;
	const rv = deleted || typeof data.v !== "string" ? null : data.v;
	const remotePrint = `${hash(rv)}@${rAt}`;
	const m = loadMeta();
	const local = get(key);
	const known = !!m[key];
	const lAt = m[key]?.at ?? 0;
	const merge = UNION.has(key) || !m[key]?.l || rAt === lAt;
	let next;
	if (rv === null) {
		if (local === null) {
			if (m[key]) {
				m[key].l = 1;
				saveMeta(m);
			}
			return {
				print: remotePrint,
				changed: false
			};
		}
		if (merge || rAt <= lAt) return { changed: false };
		next = null;
	} else if (local === null) {
		if (known && lAt > rAt && m[key].h === "-") return { changed: false };
		next = rv;
	} else if (merge) {
		const a = parse(local), b = parse(rv);
		if (a === void 0 || b === void 0) next = rAt !== lAt ? rAt > lAt ? rv : local : local >= rv ? local : rv;
		else {
			let merged = WHOLE[key] && isObj(a) && isObj(b) ? WHOLE[key](b, a) : mergeValues(b, a);
			if (isObj(merged) && isObj(a) && LOCAL_FIELDS[key]) merged = overlay(merged, LOCAL_FIELDS[key](a));
			next = stable(merged) === stable(a) ? local : JSON.stringify(merged);
		}
	} else if (rAt > lAt) {
		next = rv;
		const a = parse(local), b = parse(rv);
		if (LOCAL_FIELDS[key] && isObj(a) && isObj(b)) next = JSON.stringify(overlay(b, LOCAL_FIELDS[key](a)));
	} else return { changed: false };
	const changed = next !== local;
	try {
		if (next === null) localStorage.removeItem(key);
		else if (changed) localStorage.setItem(key, next);
	} catch {
		return { changed: false };
	}
	const same = stable(parse(outgoing(key, next))) === stable(parse(rv)) || outgoing(key, next) === rv;
	m[key] = {
		h: hash(next),
		at: same ? Math.max(rAt, lAt) : Math.max(rAt, lAt, Date.now()),
		l: 1
	};
	saveMeta(m);
	return {
		print: same ? `${hash(outgoing(key, next))}@${m[key].at}` : void 0,
		changed
	};
}
/** These keys are on the server now: later changes from other devices replace them by time. */
function linkKv(keys) {
	if (!keys.length) return;
	const m = loadMeta();
	for (const k of keys) if (m[k]) m[k].l = 1;
	saveMeta(m);
}
/** Forget the account's merge history (another account signs in on this device). */
function resetKv() {
	try {
		localStorage.removeItem(META);
	} catch {}
}
//#endregion
//#region src/cloud/syncDocs.ts
async function applyRemote(rows, meta) {
	await loadReflections();
	let prefsChanged = false, kvChanged = false;
	for (const r of rows) {
		const key = `${r.kind}/${r.id}`;
		try {
			if (r.kind === "state" && r.id.startsWith("kv:")) {
				const res = mergeKv(r.id.slice(3), r.data, r.deleted);
				if (res.print) meta.pushed[key] = res.print;
				if (res.changed) kvChanged = true;
			} else if (r.kind === "state" && r.id === "bookmarks") mergeBookmarks(Array.isArray(r.data.items) ? r.data.items : []);
			else if (r.kind === "setting" && r.id === "prefs") {
				if (mergePrefs(r.data.prefs)) prefsChanged = true;
				if (prefsBehind(r.data.prefs)) delete meta.pushed[key];
			} else if (r.kind === "setting" && r.id.startsWith("pref:")) {
				const k = r.id.slice(5);
				if (mergePrefs({ [k]: r.data })) prefsChanged = true;
				if (prefsBehind({ [k]: r.data }, [k])) delete meta.pushed[key];
				else meta.pushed[key] = String(r.data.at);
			} else if (r.kind === "state" && r.id.startsWith("jm:")) {
				const rest = r.id.slice(3), i = rest.lastIndexOf(":");
				const dev = rest.slice(0, i), part = rest.slice(i + 1);
				if (dev === installId()) {
					if (!r.deleted) mergeOwnJourney(partAsJourney(part, r.data));
				} else if (mergeJourneyPart(dev, part, r.data, r.deleted)) heal(meta, dev);
			} else if (r.kind === "state" && r.id.startsWith("journey:")) {
				const dev = r.id.slice(8);
				if (dev === installId()) mergeOwnJourney(r.data);
				else if (mergeJourney(r.data, dev).behind) heal(meta, dev);
			} else if (r.kind === "state" && r.id === "garden") (await __vitePreload(async () => {
				const { mergeGarden } = await import("./garden-CLFGDlSj.js");
				return { mergeGarden };
			}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]), import.meta.url)).mergeGarden(r.data);
			else if (r.kind === "setting" && r.id === "goals") mergeGoals(r.data.goals);
			else if (r.kind === "reflection") mergeReflection(r.data);
			else if (r.kind === "draft") {
				const updated = typeof r.data.updated === "number" ? r.data.updated : 0;
				const local = await getDraft(r.id);
				if (r.deleted) {
					if (local && local.updated <= updated) await deleteDraft(r.id);
					meta.pushed[key] = `deleted:${updated}`;
				} else if (!local || local.updated < updated) {
					const project = r.data.project;
					if (!project || typeof project !== "object") continue;
					meta.pushed[key] = String(updated);
					await saveDraft({
						id: r.id,
						project,
						created: Number(r.data.created) || updated,
						updated
					});
				}
			}
		} catch (e) {
			console.warn("Sync: could not merge", key, e);
		}
	}
	if (prefsChanged) {
		window.dispatchEvent(new Event("prefs-synced"));
		window.dispatchEvent(new Event("journey-changed"));
	}
	return kvChanged;
}
var hasGarden = () => {
	try {
		return !!localStorage.getItem("garden");
	} catch {
		return false;
	}
};
async function localRows(user, meta) {
	const dev = installId();
	const out = [];
	const add = (kind, id, data, print, deleted = false) => out.push({
		key: `${kind}/${id}`,
		print,
		row: {
			user_id: user,
			kind,
			id,
			data,
			deleted,
			device_id: dev
		}
	});
	const items = bookmarkRecords();
	add("state", "bookmarks", { items }, JSON.stringify(items));
	const prefs = prefRecords();
	add("setting", "prefs", { prefs }, JSON.stringify(prefs));
	for (const [k, r] of Object.entries(prefs)) if (r.at > 0) add("setting", `pref:${k}`, r, String(r.at));
	const { head, parts } = journeyParts();
	add("state", `journey:${dev}`, head, JSON.stringify(head));
	for (const [p, data] of Object.entries(parts)) add("state", `jm:${dev}:${p}`, data, JSON.stringify(data));
	const mine = `state/jm:${dev}:`, oldest = keptFrom().slice(0, 7);
	for (const key of Object.keys(meta.pushed)) {
		const p = key.slice(mine.length);
		if (key.startsWith(mine) && meta.pushed[key] !== "deleted" && !(p in parts) && /^\d{4}-\d{2}$/.test(p) && p < oldest) add("state", key.slice(6), {}, "deleted", true);
	}
	for (const other of meta.heal ?? []) {
		const o = otherJourney(other);
		if (!o) continue;
		const { log, ...j } = o;
		const split = partsOf(j, log);
		add("state", `journey:${other}`, split.head, JSON.stringify(split.head));
		for (const [p, data] of Object.entries(split.parts)) add("state", `jm:${other}:${p}`, data, JSON.stringify(data));
	}
	delete meta.heal;
	const garden = hasGarden() ? (await __vitePreload(async () => {
		const { gardenRecord } = await import("./garden-CLFGDlSj.js");
		return { gardenRecord };
	}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]), import.meta.url)).gardenRecord() : null;
	if (garden) add("state", "garden", garden, JSON.stringify(garden));
	const g = goalsRecord();
	if (g) add("setting", "goals", { goals: g }, String(g.at));
	await loadReflections();
	for (const r of reflectionRecords()) {
		const data = {
			s: r.s,
			a: r.a,
			entries: r.entries
		};
		add("reflection", r.id, data, JSON.stringify(r.entries), r.entries.every((e) => e.deleted));
	}
	for (const r of kvRecords()) add("state", `kv:${r.key}`, r.data, r.print, r.deleted);
	for (const d of await listDrafts()) add("draft", d.id, {
		project: d.project,
		created: d.created,
		updated: d.updated
	}, String(d.updated));
	for (const [id, at] of Object.entries(deletedDrafts())) add("draft", id, { updated: at }, `deleted:${at}`, true);
	return out;
}
/** head = 'state/journey:{device}' (`from` = the first day it holds); parts = 'state/jm:{device}:{part}'. */
function journeyParts() {
	const { j, log } = journeyRecord();
	return partsOf(j, log);
}
function partsOf(j, log) {
	const from = `${dayKey().slice(0, 7)}-01`;
	const { days: allDays, pageLast, ...rest } = j;
	const days = {}, recent = {};
	const parts = {};
	const month = (k) => parts[k.slice(0, 7)] ??= {
		days: {},
		log: {}
	};
	for (const [k, d] of Object.entries(allDays)) if (k >= from) days[k] = d;
	else month(k).days[k] = d;
	for (const [k, p] of Object.entries(log)) if (k >= from) recent[k] = p;
	else month(k).log[k] = p;
	return {
		head: {
			j: {
				...rest,
				days
			},
			log: recent,
			from
		},
		parts: {
			...parts,
			pages: { pageLast }
		}
	};
}
/** A part ('YYYY-MM' or 'pages') as a journey holding only that part. */
function partAsJourney(part, data) {
	const d = data && typeof data === "object" ? data : {};
	if (part === "pages") return {
		j: {
			days: {},
			pageLast: d.pageLast ?? {}
		},
		log: {}
	};
	const inMonth = (o = {}) => Object.fromEntries(Object.entries(o).filter(([k]) => k.startsWith(part)));
	return {
		j: {
			days: inMonth(d.days),
			pageLast: {}
		},
		log: inMonth(d.log)
	};
}
/** Marks another device's journey to be sent back joined (what arrived was emptier than the copy here). */
function heal(meta, dev) {
	meta.heal = [.../* @__PURE__ */ new Set([...meta.heal ?? [], dev])];
	for (const k of Object.keys(meta.pushed)) if (k === `state/journey:${dev}` || k.startsWith(`state/jm:${dev}:`)) delete meta.pushed[k];
}
/** One part of another device's journey arrived: joined into that device's journey kept here (days only
*  ever added; a month is dropped only when it is older than the days kept). True when the copy here holds
*  more of that part than what arrived. */
function mergeJourneyPart(device, part, data, deleted) {
	if (!device) return false;
	if (part !== "pages" && !/^\d{4}-\d{2}$/.test(part)) return false;
	if (deleted) {
		if (part === "pages" || part >= keptFrom().slice(0, 7)) return !!otherJourney(device);
		return false;
	}
	const m = /^\d{4}-\d{2}$/.test(part) ? part : "";
	return mergeJourney(partAsJourney(part, data), device, m ? {
		from: `${m}-01`,
		to: `${m}-31`
	} : {
		from: "9999",
		to: "9999"
	}).behind;
}
/** Days in this device's own journey (a sudden drop means its storage came back older or empty). */
var ownDays = () => Object.keys(journeyRecord().j.days).length;
//#endregion
export { applyRemote, journeyParts, kv_exports as kv, localRows, mergeJourneyPart, ownDays };
