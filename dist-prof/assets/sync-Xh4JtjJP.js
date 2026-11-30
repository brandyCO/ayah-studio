const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./syncDocs-Da-Os6Hl.js","./rolldown-runtime-B-lAHAz2.js","./preload-helper-pLTTlFDv.js","./bookmarks-DzGder6D.js","./drafts-BJH7ZU4O.js","./db-DtrGoKOh.js","./prefs-Dousdwez.js","./net-DhTU2aO1.js","./reflections-D7XloZq0.js","./journey-DH50JNp1.js","./config-CTbKjme1.js","./goals-BgaaXTVt.js","./adhkar-B2NQLVw5.js","./rankDay-DEGU64ki.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { a as remoteConfig, i as jitter, r as installId } from "./net-DhTU2aO1.js";
import { o as onAccount, t as account, u as supabase } from "./auth-DVcxtb_2.js";
import { _ as clearOtherJourneys } from "./journey-DH50JNp1.js";
//#region src/quiet.ts
var lastInput = 0;
if (typeof window !== "undefined") for (const ev of [
	"pointerdown",
	"keydown",
	"wheel",
	"touchmove"
]) addEventListener(ev, () => {
	lastInput = performance.now();
}, {
	capture: true,
	passive: true
});
/** True while something is animating in front of the person or they touched the screen in the last 1.5 s. */
var busyNow = () => performance.now() - lastInput < 1500 || !!document.querySelector("dialog[open], .cel, .ul");
/** Runs `fn` after `ms` at the next idle, quiet moment; `maxWait` (ms) runs it anyway after that long. */
function whenQuiet(fn, ms = 0, maxWait = Infinity) {
	const start = performance.now();
	const tryIt = () => busyNow() && performance.now() - start < maxWait ? setTimeout(tryIt, 1500) : fn();
	setTimeout(() => "requestIdleCallback" in window ? requestIdleCallback(tryIt, { timeout: 4e3 }) : tryIt(), ms);
}
//#endregion
//#region src/cloud/sync.ts
var docs = null;
var kvMod = null;
var loadDocs = async () => {
	docs ??= await __vitePreload(() => import("./syncDocs-Da-Os6Hl.js"), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13]), import.meta.url);
	kvMod = docs.kv;
	return docs;
};
var status = {
	state: "off",
	at: null
};
var statusListeners = /* @__PURE__ */ new Set();
var syncStatus = () => status;
function onSyncStatus(fn) {
	statusListeners.add(fn);
	fn(status);
	return () => statusListeners.delete(fn);
}
function setStatus(s) {
	status = {
		...status,
		...s
	};
	for (const fn of statusListeners) fn(status);
}
var META_KEY = "syncMeta";
function loadMeta(user) {
	try {
		const m = JSON.parse(localStorage.getItem(META_KEY) ?? "null");
		if (m && m.user === user && typeof m.pushed === "object") return m;
		if (m && m.user && m.user !== user) {
			clearOtherJourneys();
			try {
				localStorage.removeItem("kvMeta");
			} catch {}
		}
	} catch {}
	return {
		user,
		pulled: null,
		pushed: {}
	};
}
/** A round has finished here for this account (rounds before `synced` existed left pulled / pushed). */
var synced = (m) => !!(m.synced || m.pulled || Object.keys(m.pushed).length);
/** Signed in, and this account's data has not reached this phone yet. */
function firstSyncPending() {
	const acc = account();
	return !!acc && !synced(loadMeta(acc.id));
}
function saveMeta(m) {
	try {
		localStorage.setItem(META_KEY, JSON.stringify(m));
	} catch {}
}
var deviceId = installId;
/** Values that arrived from another device: every screen that shows them repaints. */
function announceKv() {
	quiet = true;
	try {
		for (const ev of [
			"kv-synced",
			"prefs-synced",
			"journey-changed",
			"garden-changed",
			"pages-changed",
			"room-look",
			"ramadan-changed",
			"bookmarks-changed"
		]) window.dispatchEvent(new Event(ev));
	} finally {
		quiet = false;
	}
}
var quiet = false;
var running = null;
var selfChecked = false;
/** The later of server times (ISO strings of one format compare as text). */
var maxAt = (...ts) => ts.reduce((a, b) => b && (!a || b > a) ? b : a, void 0);
var again = false;
function syncNow() {
	if (running) {
		again = true;
		return running;
	}
	running = round().finally(() => {
		running = null;
		if (again) {
			again = false;
			syncNow();
		}
	});
	return running;
}
async function round() {
	const acc = account();
	if (!acc) return setStatus({
		state: "off",
		first: false
	});
	const first = !synced(loadMeta(acc.id));
	if (!navigator.onLine) return setStatus({
		state: "offline",
		first
	});
	setStatus({
		state: "syncing",
		error: void 0,
		first
	});
	lastRound = Date.now();
	let arrived = false;
	const wasSynced = !first;
	try {
		const sb = await supabase();
		const { applyRemote, localRows, ownDays, kv: { linkKv, scanKv } } = await loadDocs();
		const meta = loadMeta(acc.id);
		scanKv();
		let kvChanged = false;
		for (;;) {
			let q = sb.from("user_docs").select("kind,id,data,deleted,updated_at").neq("device_id", deviceId()).order("updated_at").limit(500);
			if (meta.pulled) q = q.gt("updated_at", meta.pulled);
			const { data, error } = await q;
			if (error) throw error;
			const rows = data ?? [];
			if (wasSynced && rows.some((r) => r.kind === "state" && (r.id.startsWith("journey:") || r.id.startsWith("jm:") || r.id === "garden"))) arrived = true;
			if (await applyRemote(rows, meta)) kvChanged = true;
			if (rows.length) meta.pulled = rows[rows.length - 1].updated_at ?? meta.pulled;
			saveMeta(meta);
			if (rows.length < 500) break;
		}
		if (!meta.synced) {
			meta.synced = 1;
			saveMeta(meta);
		}
		const days = ownDays();
		const emptied = !!meta.ownDays && days < meta.ownDays * .8 - 1;
		if (!selfChecked || emptied || !meta.own) {
			for (let since = emptied ? null : meta.own ?? null;;) {
				let q = sb.from("user_docs").select("kind,id,data,deleted,updated_at").eq("device_id", deviceId()).order("updated_at").limit(500);
				if (since) q = q.gt("updated_at", since);
				const { data, error } = await q;
				if (error) throw error;
				const rows = data ?? [];
				if (await applyRemote(rows, meta)) kvChanged = true;
				if (rows.length) {
					since = rows[rows.length - 1].updated_at ?? since;
					meta.own = maxAt(meta.own, since);
				}
				saveMeta(meta);
				if (rows.length < 500) break;
			}
			selfChecked = true;
		}
		if (kvChanged) announceKv();
		const fp = (s) => s.length > 64 ? kvMod.hash(s) : s;
		const changed = [];
		for (const d of await localRows(acc.id, meta)) {
			const print = fp(d.print);
			if (meta.pushed[d.key] === print) continue;
			if (meta.pushed[d.key] === d.print) {
				meta.pushed[d.key] = print;
				continue;
			}
			changed.push({
				...d,
				print
			});
		}
		const refused = [];
		for (let i = 0; i < changed.length; i += 50) {
			const batch = changed.slice(i, i + 50);
			const { data: back, error } = await sb.from("user_docs").upsert(batch.map((d) => d.row), { onConflict: "user_id,kind,id" }).select("updated_at");
			if (error) {
				if (!navigator.onLine) throw error;
				for (const d of batch) {
					const one = await sb.from("user_docs").upsert([d.row], { onConflict: "user_id,kind,id" }).select("updated_at");
					if (one.error) {
						refused.push(d.key);
						console.warn("Sync: not saved", d.key, one.error.message);
						continue;
					}
					meta.own = maxAt(meta.own, ...(one.data ?? []).map((r) => r.updated_at));
					meta.pushed[d.key] = d.print;
					if (d.key.startsWith("state/kv:")) linkKv([d.key.slice(9)]);
				}
			} else {
				for (const d of batch) meta.pushed[d.key] = d.print;
				meta.own = maxAt(meta.own, ...(back ?? []).map((r) => r.updated_at));
				linkKv(batch.filter((d) => d.key.startsWith("state/kv:")).map((d) => d.key.slice(9)));
			}
			saveMeta(meta);
		}
		meta.ownDays = ownDays();
		saveMeta(meta);
		if (refused.length) setStatus({
			state: "error",
			at: Date.now(),
			error: `${refused.length} item(s) could not be saved: ${refused.slice(0, 3).join(", ")}`
		});
		else setStatus({
			state: "ok",
			at: Date.now(),
			first: false
		});
		failures = 0;
		if (arrived) window.dispatchEvent(new Event("sync-arrived"));
	} catch (e) {
		console.warn("Sync failed", e);
		if (navigator.onLine) {
			failures++;
			soon(0);
		}
		setStatus({
			state: navigator.onLine ? "error" : "offline",
			error: e instanceof Error ? e.message : String(e)
		});
	}
}
var timer = 0;
var lastRound = 0;
var failures = 0;
var pending = false;
var backoff = () => failures ? jitter(Math.min(9e5, 3e4 * 2 ** (failures - 1))) : 0;
var soon = (ms = 4e3) => {
	if (!account()) return;
	clearTimeout(timer);
	pending = true;
	timer = window.setTimeout(() => whenQuiet(() => {
		if (!pending) return;
		pending = false;
		syncNow();
	}, 0, 1e4), Math.max(ms, backoff()));
};
/** Leaving the app: send what is waiting now. A hidden app's timers stop (Android), so a streak lit or
*  a reward claimed just before leaving would otherwise reach the other devices only at the next open.
*  This is the round that was already due, only sooner (none after a failure: the back-off holds). */
var onHide = () => {
	if (account() && !failures && kvMod?.scanKv(Date.now(), true)) pending = true;
	if (!pending || failures) return;
	clearTimeout(timer);
	pending = false;
	syncNow();
};
/** Back in the app or online again: a round, but not more often than the remote setting allows
*  (a minute by default), a few random seconds later so phones don't arrive together. */
var onReturn = () => void remoteConfig().then((c) => {
	if (Date.now() - lastRound >= c.syncMinutes * 6e4) soon(jitter(3e3));
});
/** A screen showing progress opened: fetch what the other phones did, unless a round ran in the last 30 s. */
function freshen() {
	if (!account() || failures || running || Date.now() - lastRound < 3e4) return;
	soon(jitter(400));
}
var started = false;
/** Starts syncing whenever an account is signed in (call once at startup). */
function startSync() {
	if (started) return;
	started = true;
	onAccount((a) => {
		if (a) syncNow();
		else setStatus({
			state: "off",
			at: null
		});
	});
	for (const ev of [
		"bookmarks-changed",
		"reflections-changed",
		"garden-changed",
		"pages-changed",
		"room-look",
		"ramadan-changed"
	]) window.addEventListener(ev, () => {
		if (!quiet) soon();
	});
	for (const ev of ["journey-changed", "readlog-changed"]) window.addEventListener(ev, () => {
		if (!quiet) soon(2e4);
	});
	window.addEventListener("prefs-changed", (e) => quiet || soon(e.detail === "reelLook" ? 2e4 : 4e3));
	window.addEventListener("drafts-changed", () => soon(2e4));
	window.addEventListener("online", onReturn);
	window.setInterval(() => {
		if (document.visibilityState !== "visible" || pending || failures || !account()) return;
		if (kvMod?.scanKv(Date.now(), true) || Date.now() - lastRound >= 12e4) soon(jitter(3e3));
	}, 6e4);
	window.addEventListener("hashchange", () => {
		if (/^#\/(me|learn|ranks)(\/|$)/.test(location.hash)) freshen();
	});
	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState === "visible") onReturn();
		else onHide();
	});
}
//#endregion
export { syncNow as a, whenQuiet as c, startSync as i, freshen as n, syncStatus as o, onSyncStatus as r, busyNow as s, firstSyncPending as t };
