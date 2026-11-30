const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./shop-BVX3ekSS.js","./limited-DsSdRRjf.js","./journey-DH50JNp1.js","./prefs-Dousdwez.js","./config-CTbKjme1.js","./rankDay-DEGU64ki.js","./preload-helper-pLTTlFDv.js","./shop-RfHrp5M9.js","./garden-gyDagufg.js","./auth-DVcxtb_2.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./i18n-BgKUMknB.js","./dist-5ubE-ycm.js","./dom-3Ypec3D-.js","./dom-DKhyu8gd.js","./roomItems-luNzGe2F.js","./roomItems-CBf4goP3.js","./garden-CLFGDlSj.js","./esm-BL2EH6AX.js","./ranks-BF8ul0wS.js","./ranks-BuLb7hfF.js","./friends-CJPmHgq8.js","./icons-YSrudWjy.js","./quran-B448pIRj.js","./translations-B1_eCan4.js","./tabs-C8ZWIKu0.js","./daily-GYgda20i.js","./playerHub-CXBNGFz8.js","./badges-z1i7X8Bw.js","./xp-BAT43tP9.js","./friends-B2R3D3ha.js","./actor-CKGU5Uxr.js","./figure-DfeiMjwb.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./rig-DinEcAO4.js","./actor-GfJUNNEW.css","./badge-vC6k9b-a.js","./flat-G2nwEkfk.js","./roomHQ-aNJMU2Yd.js","./offscreen-DBRBPcqs.js","./hifzBadge-CJFELdWd.js","./flame-KPLhSS4M.js","./theme-k6MlSVrf.js","./flatFireCore-GQkK2sUz.js","./rankAvatars-CpXZPCtb.js","./deco-Tz15L_CX.js","./deco-1QrA-KBl.css","./lampPill-B5CiAqZJ.js","./lampPill-pO19dKTp.css","./account-eEMAHJtF.js","./sync-Xh4JtjJP.js","./bookmarks-DzGder6D.js","./drafts-BJH7ZU4O.js","./db-DtrGoKOh.js","./reflections-D7XloZq0.js","./appleLogo-BQ3g8FxH.js","./coverPage-DLRFVHm9.js","./ranks-BmRJCvjt.js","./wardrobe-s-Wc8i5V.js","./ramadan-CWNyozOs.js","./season-CBBvTCD8.js","./chest-BTJAliGK.js","./chest-Bj_KfdK1.css","./figureBuilder-CJDKfQKt.js","./news-CXknTKyw.js","./inbox-BUNBcd5V.js","./notifs-B88q7nrc.js","./claims-D9n5EOuS.js","./goals-BgaaXTVt.js","./adhkar-B2NQLVw5.js","./fireDays-D506bqjm.js","./notifs-UWCEVi_n.js","./lightChip-BAcUgTUI.css","./lightChip-CstGjd--.js","./wardrobeCard-DqWnvUZs.js","./rankMoment-Crb86dc-.js","./sparks-DhqDqWPz.js","./flare-CURCBox0.js","./fps-CSlqGfIj.js","./rankMoment-eNWRs91R.css","./cel-DOWREmse.css","./levelLook-B_GWwOBZ.js","./levelLook-BZFZ2FDk.css","./svgPicture-BhCCttkh.js","./powerUp-essM6lrM.js","./moments-C6Di4vpj.js","./flatFire-CCAeMgeO.js","./powerUp-5gZnb7AR.css","./richIcon-Cio4fg3v.js","./richIcon-Bh8-hSMm.css","./friends-CbM1PcAs.css","./news-BkjyOWTO.css","./badges-BUPqeZY6.js","./hifzBadge-DLESZgWG.js"])))=>i.map(i=>d[i]);
import { d as localMsg } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { a as remoteConfig, o as timedFetch, r as installId, t as EDGE } from "./net-DhTU2aO1.js";
import { d as shareableLink, i as isNative } from "./native-CXvNFce-.js";
import { o as onAccount, t as account, u as supabase } from "./auth-DVcxtb_2.js";
import { G as todayRec, S as earnedBadges, W as streak, et as dayKey, g as claimGoal, it as readLogAll, o as addDays, p as allDays } from "./journey-DH50JNp1.js";
import { a as rankDay, c as watchMaghrib, l as weekEndAt, r as islamicTotals, s as utcOff, t as dayTotals } from "./rankDay-DEGU64ki.js";
import { et as Offline, nt as sendLater, rt as watchOutbox, tt as isOffline, z as shopAdd } from "./garden-gyDagufg.js";
import { n as isFriendFireDay, t as isFireDay } from "./fireDays-D506bqjm.js";
import { c as setMyXp } from "./xp-BAT43tP9.js";
//#region src/together/ranks.ts
async function rpc(fn, args = {}) {
	if (navigator.onLine === false) throw new Offline("offline");
	const { data, error, status } = await (await supabase()).rpc(fn, args);
	if (error) throw status === 0 ? new Offline(localMsg(error.message)) : new Error(localMsg(error.message));
	return data;
}
/** Sends now, or with no connection keeps it to send later (outbox.ts) and resolves as if it went. */
async function rpcOrLater(key, fn, args, cancels) {
	try {
		await rpc(fn, args);
		return true;
	} catch (e) {
		if (!isOffline(e)) throw e;
		sendLater(key, fn, args, cancels);
		return false;
	}
}
var TIERS = [
	"lantern",
	"star",
	"moon",
	"dawn",
	"sun"
];
var tierOf = (n) => TIERS[Math.max(0, Math.min(4, n | 0))];
/** League size and how many move up / down at the week's end (server: rank_join_league). */
var LEAGUE = {
	size: 15,
	up: 3,
	down: 3,
	downFrom: 8
};
/** Points, as the server counts them (rank_score). */
var POINTS = {
	page: 10,
	minute: 2,
	surah: 30,
	reel: 15,
	lesson: 15,
	flawless: 10,
	day: 20
};
var METRICS = [
	"all",
	"pages",
	"listen",
	"surahs",
	"reels"
];
var firstName = () => (account()?.name ?? "").trim().split(/\s+/)[0]?.slice(0, 24) || "Reader";
/** The name others see: the user's own choice, else the first name of the account. */
var rankName = () => {
	try {
		return localStorage.getItem("rankName") || firstName();
	} catch {
		return firstName();
	}
};
var GAP = 5200;
var lastAt = 0;
var totals = dayTotals;
var timer = 0;
var busy = false;
function reportSoon(delay = 2500) {
	if (!account() || timer) return;
	timer = window.setTimeout(() => {
		timer = 0;
		report();
	}, delay);
}
var LISTEN_GAP = 6e4;
var listenAt = 0;
/** Two report signatures (id:pages:listen:…) that differ only in the minutes listened. */
var sameButListen = (a, b) => {
	if (!a) return false;
	const x = a.split(":"), y = b.split(":");
	x[2] = y[2] = "";
	return x.join(":") === y.join(":");
};
/** `now`: send everything at once (the app is being left). */
async function report(now = false) {
	if (!account() || busy) return;
	busy = true;
	try {
		const wait = lastAt + GAP - Date.now();
		if (wait > 0) await new Promise((r) => setTimeout(r, wait));
		if (!account()) return;
		let sent = {};
		try {
			sent = JSON.parse(localStorage.getItem("rankSent") ?? "{}");
		} catch {}
		const today = rankDay();
		for (const k of [addDays(today, -1), today]) {
			const v = islamicTotals(k, totals);
			const sig = `${account().id}:${v.pages}:${v.listen}:${v.surahs}:${v.reels}:${v.lessons}:${v.flawless}:${v.adhkar}:${v.dhikr}`;
			if (sent[k] === sig || k !== today && !v.pages && !v.listen && !v.surahs && !v.reels && !v.lessons && !v.adhkar && !v.dhikr) continue;
			if (!now && k === today && sameButListen(sent[k], sig) && Date.now() - listenAt < LISTEN_GAP) {
				reportSoon(LISTEN_GAP - (Date.now() - listenAt) + 200);
				continue;
			}
			if (k === today) listenAt = Date.now();
			lastAt = Date.now();
			await rpc("rank_report", {
				d: k,
				pages: v.pages,
				listen: v.listen,
				surahs: v.surahs,
				reels: v.reels,
				my_name: rankName(),
				lessons: v.lessons,
				adhkar: v.adhkar,
				dhikr: v.dhikr,
				week_end: weekEndAt().toISOString(),
				utc_off: utcOff()
			});
			if (v.flawless) await rpc("rank_flawless", {
				d: k,
				n: v.flawless
			}).catch(() => void 0);
			sent[k] = sig;
			ownPulse = null;
			ownSocial = null;
			if (k === today) setTimeout(() => void friendMoments(), 1500);
		}
		const lamp = (await __vitePreload(async () => {
			const { lampOf } = await import("./shop-BVX3ekSS.js");
			return { lampOf };
		}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13]), import.meta.url)).lampOf();
		if (String(lamp) !== (localStorage.getItem("rankLamp") ?? "0")) {
			await rpc("rank_set_lamp", { n: lamp });
			try {
				localStorage.setItem("rankLamp", String(lamp));
			} catch {}
		}
		for (const k of Object.keys(sent)) if (k < addDays(today, -3)) delete sent[k];
		try {
			localStorage.setItem("rankSent", JSON.stringify(sent));
		} catch {}
	} catch {} finally {
		busy = false;
	}
}
/** Keeps the server's numbers in step (main.ts). */
function watchRanks() {
	watchMaghrib(totals);
	watchOutbox((fn, args) => rpc(fn, args).then((v) => {
		dropCache();
		return v;
	}));
	addEventListener("outbox-done", (e) => {
		const p = e.detail;
		if (p.fn === "rank_gift_send" && typeof p.result === "string") shopAdd(`gf:${p.result}`, p.hold ?? 0);
	});
	addEventListener("outbox-refused", (e) => {
		const m = e.detail?.message;
		if (m) __vitePreload(() => import("./dom-3Ypec3D-.js").then((d) => d.toast(m)), __vite__mapDeps([14,15,12,6]), import.meta.url);
	});
	const soon = () => reportSoon();
	window.addEventListener("journey-changed", soon);
	window.addEventListener("journey-changed", () => featsSoon());
	let liveK = null;
	let liveAt = 0;
	setInterval(() => {
		if (!account() || document.hidden) return;
		const b = document.body.classList;
		const k = b.contains("listening") || b.contains("listening-away") ? "listen" : b.contains("mushaf-mode") ? "read" : null;
		if (!k) {
			liveK = null;
			return;
		}
		if (k === liveK && Date.now() - liveAt < 12e4) return;
		liveK = k;
		liveAt = Date.now();
		rpc("rank_live", { k }).catch(() => {});
	}, 3e4);
	window.addEventListener("readlog-changed", soon);
	document.addEventListener("visibilitychange", () => {
		if (document.hidden && timer) {
			clearTimeout(timer);
			timer = 0;
			report(true);
		}
		if (!document.hidden) {
			setTimeout(() => void friendMoments(), 2500);
			setTimeout(() => void cheersSoon(), 6e3);
		}
	});
	onAccount((a) => {
		kept = null;
		cache.clear();
		profs.clear();
		profsLoaded = false;
		if (!a) return;
		reportSoon(3e3);
		setTimeout(() => void friendMoments(), 4e3);
		setTimeout(() => void cheersSoon(), 7e3);
		featsSoon();
		try {
			if ((sessionStorage.getItem("pendingBoard") || sessionStorage.getItem("pendingChallenge")) && location.hash !== "#/ranks") location.hash = "#/ranks";
		} catch {}
		scheduleLeagueNote();
	});
}
var cache = /* @__PURE__ */ new Map();
var STORE = "rankCache";
var kept = null;
var keptTimes = {};
var keptAll = () => {
	if (kept) return kept;
	try {
		const v = JSON.parse(localStorage.getItem(STORE) ?? "null");
		const ok = v && v.who === account()?.id && v.v && typeof v.v === "object";
		kept = ok ? v.v : {};
		keptTimes = ok && v.t && typeof v.t === "object" ? v.t : {};
	} catch {
		kept = {};
		keptTimes = {};
	}
	return kept;
};
/** When the answer for `key` last came from the server (ms since 1970), or null when it never did on this device. */
var keptAt = (key) => {
	const c = cache.get(key);
	if (c?.got) return c.got;
	keptAll();
	return keptTimes[key] ?? null;
};
/** The oldest of several answers' times (a screen built from them is as old as its oldest part). */
var keptSince = (...keys) => {
	const ts = keys.map(keptAt);
	return ts.some((t) => t === null) ? null : Math.min(...ts);
};
/** Whether this device kept an answer for `key` (Ranks draws at once from it; with none, the first league shows a reveal). */
var isKept = (key) => key in keptAll();
var keepTimer = 0;
var keep = (key, v) => {
	keptAll()[key] = v;
	keptTimes[key] = Date.now();
	clearTimeout(keepTimer);
	keepTimer = window.setTimeout(() => {
		try {
			localStorage.setItem(STORE, JSON.stringify({
				who: account()?.id,
				v: kept ?? {},
				t: keptTimes
			}));
		} catch {}
		window.dispatchEvent(new Event("rank-cache"));
	}, 400);
};
/** Thrown while painting from the kept answers when one is missing: the fresh paint follows. */
var StaleMiss = class extends Error {};
var stale = false;
/** Runs `paint` with the answers kept on this device (no network); a missing one throws StaleMiss. */
async function staleFirst(paint) {
	stale = true;
	try {
		return await paint();
	} finally {
		stale = false;
	}
}
async function cached(key, load, fresh = false) {
	const c = cache.get(key);
	if (!fresh && c && Date.now() - c.at < 6e4) return c.v;
	if (stale && !fresh) {
		if (c) return c.v;
		const k = keptAll();
		if (key in k) return k[key];
		throw new StaleMiss();
	}
	const running = loading.get(key);
	if (running) return running;
	const p = load().then((v) => {
		cache.set(key, {
			at: Date.now(),
			got: Date.now(),
			v,
			json: JSON.stringify(v) ?? "",
			load
		});
		keep(key, v);
		return v;
	}).finally(() => loading.delete(key));
	loading.set(key, p);
	return p;
}
var loading = /* @__PURE__ */ new Map();
var dropCache = () => {
	for (const c of cache.values()) c.at = 0;
	ownSocial = null;
};
/** Asks again for the kept answers `live` picks (what is on screen now); true when any of them changed. */
async function refreshCached(live) {
	let changed = false;
	await Promise.all([...cache.entries()].filter(([key]) => live(key)).map(async ([key, c]) => {
		try {
			const v = await c.load();
			const json = JSON.stringify(v) ?? "";
			if (json !== c.json) changed = true;
			cache.set(key, {
				at: Date.now(),
				got: Date.now(),
				v,
				json,
				load: c.load
			});
			keep(key, v);
		} catch {}
	}));
	return changed;
}
/** One short fingerprint of everything the league screen shows (null on an older server: then everything is asked). */
var fullPulse = () => rpc("rank_pulse", { d: rankDay() }).catch(() => null);
var ownPulse = null;
async function rankPulse() {
	const d = rankDay();
	if (!EDGE || !(await remoteConfig()).leaguePulse) return fullPulse();
	if (!ownPulse || ownPulse.d !== d || ownPulse.u !== account()?.id || Date.now() - ownPulse.at > 6e4) {
		const m = await rpc("rank_my_pulse", { d }).catch(() => void 0);
		if (m === void 0) return fullPulse();
		if (m === null) return null;
		ownPulse = {
			...m,
			d,
			u: account()?.id,
			at: Date.now()
		};
	}
	if (!ownPulse.l) return ownPulse.p;
	try {
		const r = await timedFetch(`${EDGE}/lp?l=${encodeURIComponent(ownPulse.l)}&d=${d}&i=${encodeURIComponent(installId())}`);
		const lp = r.ok ? (await r.json()).p : void 0;
		if (typeof lp === "string") return `${ownPulse.p}:${lp}`;
	} catch {}
	return fullPulse();
}
var ownSocial = null;
var forgetSocial = () => {
	ownSocial = null;
};
async function socialPulse(only = "all") {
	const d = rankDay();
	if (!EDGE || !account() || !(await remoteConfig()).friendPulse) return null;
	if (!ownSocial || ownSocial.d !== d || ownSocial.u !== account()?.id || Date.now() - ownSocial.at > 6e4) {
		const m = await rpc("rank_my_social", { d }).catch(() => void 0);
		if (!m) return null;
		ownSocial = {
			p: m.p,
			f: (m.f ?? []).filter((x) => /^[0-9a-f]{10}$/.test(x)),
			r: m.r && /^[0-9a-f]{10}$/.test(m.r) ? m.r : null,
			d,
			u: account()?.id,
			at: Date.now()
		};
	}
	const pids = only === "own" ? [] : only === "rival" ? ownSocial.r ? [ownSocial.r] : [] : [.../* @__PURE__ */ new Set([...ownSocial.f, ...ownSocial.r ? [ownSocial.r] : []])].sort();
	if (!pids.length) return ownSocial.p;
	try {
		const parts = [];
		for (let i = 0; i < pids.length; i += 50) {
			const r = await timedFetch(`${EDGE}/pp?p=${pids.slice(i, i + 50).join(",")}&d=${d}&i=${encodeURIComponent(installId())}`);
			if (!r.ok) return null;
			const m = (await r.json()).p;
			if (!m || typeof m !== "object") return null;
			for (const k of pids.slice(i, i + 50)) parts.push(`${k}=${m[k] ?? ""}`);
		}
		return `${ownSocial.p}:${parts.join(",")}`;
	} catch {
		return null;
	}
}
var socialSeen = /* @__PURE__ */ new Map();
/** The fingerprint `tag` should compare with, or null when it must ask in full (no proxy, failure, or a change). */
async function socialUnchanged(tag, only = "all") {
	const p = await socialPulse(only).catch(() => null);
	return {
		same: p !== null && socialSeen.get(tag) === p,
		p
	};
}
var markSocialSeen = (tag, p) => {
	if (p) socialSeen.set(tag, p);
};
var rankStatus = (fresh = false) => cached("status", async () => {
	const s = await rpc("rank_status", { d: rankDay() });
	if (s) {
		setMyXp(s.total);
		s.figure = await myFigure();
		await sendLocalFigure();
		sendRoom();
		sendProfile();
	}
	return s;
}, fresh);
var FIG = "rankFigure";
async function myFigure() {
	try {
		const v = localStorage.getItem(FIG);
		if (v !== null) return v || null;
	} catch {}
	const v = await rpc("rank_my_figure").catch(() => null);
	try {
		localStorage.setItem(FIG, v ?? "");
	} catch {}
	return v;
}
/** Wears a character on the boards (null = back to the avatar disc). The prize outfit is checked by the server. */
var SENT = "rankFigureSent";
async function setFigure(code) {
	if (account()) {
		await rpc("rank_set_figure", { code });
		try {
			localStorage.setItem(SENT, code ?? "");
		} catch {}
	}
	try {
		localStorage.setItem(FIG, code ?? "");
	} catch {}
	dropCache();
	window.dispatchEvent(new Event("my-look"));
}
/** Your room as friends see it on a visit (round 5): sent when it changed, once signed in and playing. */
var ROOM_SENT = "rankRoomSent";
async function sendRoom() {
	if (!account()) return;
	try {
		const code = (await __vitePreload(async () => {
			const { myRoomCode } = await import("./roomItems-luNzGe2F.js");
			return { myRoomCode };
		}, __vite__mapDeps([16,17,2,3,4,8,6,9,10,11,12,13,1,5]), import.meta.url)).myRoomCode();
		if (localStorage.getItem(ROOM_SENT) === code) return;
		await rpc("rank_set_room", { code });
		localStorage.setItem(ROOM_SENT, code);
	} catch {}
}
/** A character made before signing in goes up the first time the boards are read. */
async function sendLocalFigure() {
	try {
		const v = localStorage.getItem(FIG);
		if (!v || localStorage.getItem(SENT) === v) return;
		await rpc("rank_set_figure", { code: v });
		localStorage.setItem(SENT, v);
	} catch {}
}
var rankLeague = (fresh = false) => cached("league", () => rpc("rank_league", { d: rankDay() }), fresh);
var rankGlobal = (allTime, metric = "all", fresh = false) => cached(`global:${allTime}:${metric}`, () => rpc("rank_global", {
	d: rankDay(),
	all_time: allTime,
	metric
}), fresh);
/** The user's own row from a board this phone kept (league first), else the league asked once: opens their own profile
*  from anywhere (Me's character, owner 2026-11-26). Null when signed out or not in the ranks yet. */
async function myRankRow() {
	const find = (v) => {
		return (Array.isArray(v) ? v : v?.players)?.find((r) => r && r.me && r.pid) ?? null;
	};
	const vals = (key) => [cache.get(key)?.v, keptAll()[key]];
	for (const v of vals("league")) {
		const r = find(v);
		if (r) return r;
	}
	for (const key of /* @__PURE__ */ new Set([...cache.keys(), ...Object.keys(keptAll())])) {
		if (!key.startsWith("global:") && !key.startsWith("board:")) continue;
		for (const v of vals(key)) {
			const r = find(v);
			if (r) return r;
		}
	}
	if (!account()) return null;
	try {
		return find(await rankLeague());
	} catch {
		return null;
	}
}
var rankHall = (fresh = false) => cached("hall", () => rpc("rank_hall"), fresh);
var myBoards = (fresh = false) => cached("boards", () => rpc("rank_my_boards"), fresh);
var boardRanks = (id, metric = "all", fresh = false) => cached(`board:${id}:${metric}`, () => rpc("rank_board", {
	board: id,
	d: rankDay(),
	metric
}), fresh);
var boardGoal = (id, fresh = false) => cached(`goal:${id}`, () => rpc("rank_board_goal", {
	board: id,
	d: rankDay()
}), fresh);
async function setBoardGoal(id, pages) {
	await rpc("rank_set_board_goal", {
		board: id,
		pages
	});
	dropCache();
}
/** The profile effect worn (src/ui/deco/effects.ts; 0 = none), shown to others on the profile page. */
async function setEffect(fx) {
	await rpc("rank_set_effect", { e: fx });
	try {
		localStorage.setItem("myFx", JSON.stringify({
			who: account()?.id,
			fx
		}));
	} catch {}
	dropCache();
	window.dispatchEvent(new Event("my-look"));
}
/** The effect this device last set for the signed-in player (the profile and the shop show it before the server answers). */
function myEffect() {
	try {
		const v = JSON.parse(localStorage.getItem("myFx") ?? "null");
		return v && v.who === account()?.id ? Number(v.fx) || 0 : 0;
	} catch {
		return 0;
	}
}
/** Avatar (0–23, drawn in the app; no photos) and private mode. */
async function setLook(avatar, priv, frame = 0) {
	await rpc("rank_set_look", {
		my_avatar: avatar,
		is_private: priv,
		my_frame: frame
	});
	try {
		localStorage.setItem("myLookNow", JSON.stringify({
			who: account()?.id,
			avatar,
			frame
		}));
	} catch {}
	dropCache();
	window.dispatchEvent(new Event("my-look"));
}
async function setRankName(name) {
	await rpc("rank_set_name", { my_name: name });
	try {
		localStorage.setItem("rankName", name);
	} catch {}
	dropCache();
}
async function createBoard(name) {
	await report();
	const r = await rpc("rank_create_board", { board_name: name });
	dropCache();
	return r;
}
async function joinBoard(code) {
	await report();
	const id = await rpc("rank_join_board", { board_code: code.trim().toLowerCase() });
	dropCache();
	return id;
}
async function leaveBoard(id) {
	await rpc("rank_leave_board", { board: id });
	dropCache();
}
var boardPreview = (code) => rpc("rank_board_preview", { board_code: code.toLowerCase() });
var boardLink = (code) => shareableLink(`#/rb/${code}`);
var CHALLENGE_KINDS = [
	"pages",
	"dhikr",
	"adhkar",
	"listen",
	"lessons",
	"read"
];
var myChallenges = (fresh = false) => cached("challenges", () => rpc("rank_my_challenges", { d: rankDay() }), fresh);
async function createChallenge(kind = "read") {
	await report();
	const r = await rpc("rank_challenge_create", { k: kind });
	dropCache();
	return r;
}
async function acceptChallenge(code) {
	await report();
	const id = await rpc("rank_challenge_accept", {
		ch_code: code.trim().toLowerCase(),
		d: rankDay()
	});
	dropCache();
	return id;
}
/** Challenges a friend straight away (no link); it waits for their yes. */
async function challengeFriend(pid, kind) {
	report().catch(() => {});
	const id = await rpc("rank_challenge_friend", {
		who: pid,
		k: kind
	});
	dropCache();
	return id;
}
/** A team quest with a friend: one shared goal for the 7 days; it waits for their yes. */
async function teamWithFriend(pid, kind, goal) {
	report().catch(() => {});
	const id = await rpc("rank_challenge_team", {
		who: pid,
		k: kind,
		g: goal
	});
	dropCache();
	return id;
}
/** The friend's answer: yes starts the 7 days today, no removes it. */
async function answerChallenge(id, yes) {
	if (yes) await report();
	await rpc("rank_challenge_answer", {
		ch: id,
		yes,
		d: rankDay()
	});
	dropCache();
}
async function cancelChallenge(id) {
	await rpc("rank_challenge_cancel", { ch: id });
	dropCache();
}
var challengePreview = (code) => rpc("rank_challenge_preview", { ch_code: code.toLowerCase() });
var challengeLink = (code) => shareableLink(`#/rc/${code}`);
var myCheers = (fresh = false) => cached("cheers", () => rpc("rank_challenge_cheers"), fresh);
/** Sends a gesture; returns how many are left today (5 a day). */
async function sendCheer(ch, kind) {
	try {
		const n = await rpc("rank_challenge_cheer", {
			ch,
			kind
		});
		cache.delete("cheers");
		return n;
	} catch (e) {
		if (!isOffline(e)) throw e;
		sendLater(`cheer:${ch}:${Date.now()}`, "rank_challenge_cheer", {
			ch,
			kind
		});
		const mine = (keptAll().cheers ?? []).filter((c) => c.mine && c.at.slice(0, 10) === (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)).length;
		return Math.max(0, 4 - mine);
	}
}
/** Claims a finished challenge's Light once (winner 100, tie 60, otherwise 30). */
async function claimChallenge(c) {
	const r = await rpc("rank_challenge_claim", { ch: c.id });
	dropCache();
	if (r) claimGoal(`ch:${c.id}`, r.light);
	return r;
}
var myDuel = (fresh = false) => cached("duel", () => rpc("rank_my_duel", { d: rankDay() }), fresh);
/** Opens last week's duel chest once (won 100, tie 60, otherwise 30). */
async function claimDuel(id) {
	const r = await rpc("rank_duel_claim", { duel: id });
	dropCache();
	if (r) claimGoal(`du:${id}`, r.light);
	return r;
}
var myPrizes = (fresh = false) => cached("prizes", () => rpc("rank_my_prizes"), fresh);
/** Claims a prize once: its Light joins the journey and a freeze is kept for later. */
async function claimPrize(p) {
	const r = await rpc("rank_claim_prize", { wk: p.week });
	dropCache();
	if (!r) return false;
	const { keepFreeze } = await __vitePreload(async () => {
		const { keepFreeze } = await import("./shop-BVX3ekSS.js");
		return { keepFreeze };
	}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13]), import.meta.url);
	claimGoal(`rk:${p.week}`, r.light);
	if (r.freeze) keepFreeze(`prize:${p.week}`);
	if (p.place && p.place <= 3) {
		const { grantPrizeDeco } = await __vitePreload(async () => {
			const { grantPrizeDeco } = await import("./garden-CLFGDlSj.js");
			return { grantPrizeDeco };
		}, __vite__mapDeps([18,8,6,9,4,10,11,12,13,2,3]), import.meta.url);
		grantPrizeDeco(p.week, p.place);
	}
	return true;
}
var ls = {
	get(k, d) {
		try {
			const v = localStorage.getItem(k);
			return v ? JSON.parse(v) : d;
		} catch {
			return d;
		}
	},
	set(k, v) {
		try {
			localStorage.setItem(k, JSON.stringify(v));
		} catch {}
	}
};
/** What is waiting to be shown (nothing is cleared). */
function rankMoments(s, league) {
	const out = {
		week: null,
		passed: []
	};
	if (s?.last && ls.get("rankWeekSeen", "") !== s.weekStart) out.week = {
		...s.last,
		tierNow: s.tier,
		weekStart: s.weekStart
	};
	if (league && s) {
		const seen = ls.get("rankAbove", null);
		const me = league.players.findIndex((r) => r.me);
		const above = league.players.slice(0, Math.max(0, me)).map((r) => r.name).filter((n) => !!n);
		if (seen && seen.w === s.weekStart) out.passed = seen.above.filter((n) => !above.includes(n) && league.players.some((r) => r.name === n));
		else ls.set("rankAbove", {
			w: s.weekStart,
			above
		});
	}
	return out;
}
/** Marks the moments as seen. */
function takeRankMoments(s, league) {
	if (s?.last) ls.set("rankWeekSeen", s.weekStart);
	if (league && s) {
		const me = league.players.findIndex((r) => r.me);
		ls.set("rankAbove", {
			w: s.weekStart,
			above: league.players.slice(0, Math.max(0, me)).map((r) => r.name).filter(Boolean)
		});
	}
}
/** When this week's league ends for this phone: its own Friday Maghrib (owner decision 2026-11-12). */
var weekEnds = (now = /* @__PURE__ */ new Date()) => weekEndAt(now);
/** What this week's league needs from you: points to the top 3, your lead over #4, or out of the bottom 3. */
function standing(players) {
	const i = players.findIndex((r) => r.me);
	if (i < 0) return { kind: "join" };
	const n = players.length, me = players[i].score;
	if (i < LEAGUE.up) {
		if (n <= LEAGUE.up || me === 0) return me === 0 ? {
			kind: "up",
			n: 1
		} : { kind: "top" };
		return {
			kind: "hold",
			n: me - players[LEAGUE.up].score,
			place: i + 1
		};
	}
	if (n >= LEAGUE.downFrom && i >= n - LEAGUE.down) return {
		kind: "safe",
		n: players[n - LEAGUE.down - 1].score - me + 1
	};
	return {
		kind: "up",
		n: players[LEAGUE.up - 1].score - me + 1
	};
}
/** The last 3 hours before this phone's Friday Maghrib. */
var lastHours = (now = /* @__PURE__ */ new Date()) => {
	const left = weekEnds(now).getTime() - now.getTime();
	return left > 0 && left <= 108e5;
};
/** The last 3 days of the week (Wednesday → Friday, Islamic days): danger shows in red. */
var lastDays = (now = /* @__PURE__ */ new Date()) => weekEnds(now).getTime() - now.getTime() <= 2592e5;
var NOTE_ID = 3300;
var leagueNoteOn = () => {
	try {
		return localStorage.getItem("rankNote") !== "0";
	} catch {
		return true;
	}
};
function setLeagueNote(on) {
	try {
		localStorage.setItem("rankNote", on ? "1" : "0");
	} catch {}
	scheduleLeagueNote();
}
/** Android: one note 3 hours before this phone's Friday Maghrib with where you stand (rescheduled whenever the league is read). */
async function scheduleLeagueNote(players) {
	if (!isNative()) return;
	try {
		const { LocalNotifications } = await __vitePreload(async () => {
			const { LocalNotifications } = await import("./esm-BL2EH6AX.js");
			return { LocalNotifications };
		}, __vite__mapDeps([19,6,13]), import.meta.url);
		await LocalNotifications.cancel({ notifications: [{ id: NOTE_ID }] });
		if (!leagueNoteOn() || !account()) return;
		if ((await LocalNotifications.checkPermissions()).display !== "granted") return;
		const at = /* @__PURE__ */ new Date(weekEnds().getTime() - 108e5);
		if (at.getTime() < Date.now() + 6e4) return;
		const { rt } = await __vitePreload(async () => {
			const { rt } = await import("./ranks-BF8ul0wS.js");
			return { rt };
		}, __vite__mapDeps([20,21,12,6]), import.meta.url);
		const st = players ? standing(players) : { kind: "join" };
		const body = st.kind === "up" ? rt("rk.noteUp", {
			n: st.n,
			pages: Math.ceil(st.n / POINTS.page)
		}) : st.kind === "hold" ? rt("rk.noteHold", {
			place: st.place,
			n: st.n
		}) : st.kind === "safe" ? rt("rk.noteSafe", {
			n: st.n,
			pages: Math.ceil(st.n / POINTS.page)
		}) : st.kind === "top" ? rt("rk.noteTop") : rt("rk.noteJoin");
		await LocalNotifications.schedule({ notifications: [{
			id: NOTE_ID,
			smallIcon: "ic_stat_crescent",
			title: rt("rk.noteTitle", { h: 3 }),
			body,
			schedule: {
				at,
				allowWhileIdle: true
			},
			extra: {
				hash: "#/ranks",
				sk: "rankView",
				sv: "league"
			}
		}] });
	} catch {}
}
/** Last week from this device's own log: pages read and minutes of recitation (the 7 days before this week). */
function lastWeekLocal(weekStart) {
	const days = allDays(), log = readLogAll();
	let pages = 0, listen = 0, active = 0;
	for (let i = -7; i < 0; i++) {
		const k = addDays(weekStart, i);
		const p = log[k]?.length ?? 0, l = Math.floor((days[k]?.l ?? 0) / 60);
		pages += p;
		listen += l;
		if (p || l) active++;
	}
	return {
		pages,
		listen,
		active
	};
}
/** What a profile shows (bits, as on the server): this week's points, the flame streak, trophies, pages, listening. */
var SHOW = {
	week: 1,
	streak: 2,
	trophies: 4,
	pages: 8,
	listen: 16,
	badges: 32
};
/** A friend streak that reached a milestone and was not shown on this device yet (`frMs:{pid}:{n}`). */
function friendMilestoneDue(list) {
	for (const f of list) {
		if (!f.pid || !isFriendFireDay(f.streak)) continue;
		try {
			if (localStorage.getItem(`frMs:${f.pid}:${f.streak}`)) continue;
		} catch {
			continue;
		}
		return f;
	}
	return null;
}
var momentAt = 0;
/** Checks the friend streaks (app open, return, after today's points went out, Ranks) and plays a milestone reached:
*  both characters on fire together. Not over the studio, the Kids space or another moment; at most every 20 s. */
async function friendMoments() {
	if (!account() || document.hidden || Date.now() - momentAt < 2e4) return;
	try {
		if (!localStorage.getItem("rankFigure")) return;
	} catch {
		return;
	}
	momentAt = Date.now();
	const pulse = await socialUnchanged("moments");
	if (pulse.same) return;
	let data;
	try {
		data = await myFriends(true);
	} catch {
		return;
	}
	if (friendMilestoneDue(data.friends)) {
		await (await __vitePreload(() => import("./friends-CJPmHgq8.js"), __vite__mapDeps([22,12,6,15,23,24,25,3,9,4,10,11,13,2,26,27,28,29,8,30,31,21,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,5,61,62,63,7,1,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94]), import.meta.url)).friendMilestone(data.friends);
		return;
	}
	const today = dayKey();
	const kept = data.friends.filter((f) => {
		if (!f.pid || !f.meToday || !f.themToday || f.streak < 1) return false;
		try {
			return !localStorage.getItem(`frUp:${today}:${f.pid}`);
		} catch {
			return false;
		}
	});
	if (!kept.length) {
		markSocialSeen("moments", pulse.p);
		return;
	}
	await (await __vitePreload(() => import("./friends-CJPmHgq8.js"), __vite__mapDeps([22,12,6,15,23,24,25,3,9,4,10,11,13,2,26,27,28,29,8,30,31,21,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,5,61,62,63,7,1,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94]), import.meta.url)).friendDayMoment(kept);
}
var PROF_STORE = "rankProfiles";
var profs = /* @__PURE__ */ new Map();
var profsLoaded = false;
var loadProfs = () => {
	if (profsLoaded) return;
	profsLoaded = true;
	try {
		const v = JSON.parse(localStorage.getItem(PROF_STORE) ?? "null");
		if (v && v.who === account()?.id && v.p && typeof v.p === "object") for (const [k, p] of Object.entries(v.p)) profs.set(k, {
			at: 0,
			v: p
		});
	} catch {}
};
var profTimer = 0;
var keepProfs = () => {
	clearTimeout(profTimer);
	profTimer = window.setTimeout(() => {
		const p = {};
		for (const [k, e] of [...profs.entries()].slice(-60)) p[k] = e.v;
		try {
			localStorage.setItem(PROF_STORE, JSON.stringify({
				who: account()?.id,
				p
			}));
		} catch {}
	}, 600);
};
/** The profile kept on this device (undefined when never seen). */
function peekProfile(pid) {
	loadProfs();
	return profs.get(pid)?.v;
}
/** When the kept profile of `pid` came (ms), or null when none is kept. */
function profileAt(pid) {
	loadProfs();
	return profs.get(pid)?.at ?? null;
}
/** Sets the kept profile (after an action, so a reopened profile shows the new state at once). */
function putProfile(pid, v) {
	loadProfs();
	profs.delete(pid);
	profs.set(pid, {
		at: Date.now(),
		v
	});
	keepProfs();
}
var inflight = /* @__PURE__ */ new Map();
/** A player's profile: kept for 2 minutes unless `fresh`. */
function rankProfile(pid, fresh = false) {
	loadProfs();
	const c = profs.get(pid);
	if (!fresh && c && Date.now() - c.at < 12e4) return Promise.resolve(c.v);
	const running = inflight.get(pid);
	if (running) return running;
	const p = rpc("rank_profile", {
		who: pid,
		d: rankDay()
	}).then((v) => {
		putProfile(pid, v);
		return v;
	}).finally(() => inflight.delete(pid));
	inflight.set(pid, p);
	return p;
}
/** Fetches ahead the profiles a tap may open (top 3 first): in one call (`rank_profiles`), kept 10 minutes. A tap
*  shows the kept one at once and asks again (`rankProfile`). */
var batchOk = true;
async function preloadProfiles(pids) {
	if (!account()) return;
	loadProfs();
	const todo = [...new Set(pids.filter((x) => !!x))].filter((pid) => {
		const c = profs.get(pid);
		return !c || Date.now() - c.at > 6e5;
	});
	if (!todo.length) return;
	if (batchOk) try {
		for (let i = 0; i < todo.length; i += 40) {
			const part = todo.slice(i, i + 40);
			const got = await rpc("rank_profiles", {
				whos: part,
				d: rankDay()
			});
			for (const pid of part) putProfile(pid, got?.[pid] ?? null);
		}
		return;
	} catch (e) {
		if (!navigator.onLine) return;
		if (/rank_profiles|PGRST202|function/i.test(String(e?.message ?? e))) batchOk = false;
	}
	const next = async () => {
		const pid = todo.shift();
		if (!pid) return;
		try {
			await rankProfile(pid);
		} catch {}
		return next();
	};
	await Promise.all([next(), next()]);
}
var myFriends = (fresh = false) => cached("friends", () => rpc("rank_my_friends", { d: rankDay() }), fresh);
async function askFriend(pid) {
	const r = await rpc("rank_friend_ask", { who: pid });
	dropCache();
	return r;
}
async function answerFriend(pid, ok) {
	if (await rpcOrLater(`ask:${pid}`, "rank_friend_answer", {
		who: pid,
		ok
	})) dropCache();
}
async function removeFriend(pid) {
	await rpc("rank_friend_remove", { who: pid });
	dropCache();
}
async function blockPlayer(pid) {
	await rpc("rank_block", { who: pid });
	dropCache();
}
async function unblockPlayer(pid) {
	await rpc("rank_unblock", { who: pid });
	dropCache();
}
var myBlocks = () => rpc("rank_my_blocks");
var reportPlayer = (pid, why, note) => rpc("rank_report_player", {
	who: pid,
	why,
	note: note.trim() || null
});
var myFollows = (fresh = false) => cached("follows", () => rpc("rank_my_follows", { d: rankDay() }), fresh);
var undoes = (fn) => (old) => old.fn !== fn;
async function followPlayer(pid) {
	if (await rpcOrLater(`follow:${pid}`, "rank_follow", { who: pid }, undoes("rank_follow"))) dropCache();
}
async function unfollowPlayer(pid) {
	if (await rpcOrLater(`follow:${pid}`, "rank_unfollow", { who: pid }, undoes("rank_unfollow"))) dropCache();
}
async function dropFollower(pid) {
	await rpc("rank_drop_follower", { who: pid });
	dropCache();
}
var followList = (pid, kind) => rpc("rank_follow_list", {
	who: pid,
	kind
});
var FLAG = "rankFlag";
/** The flag this player picked ('' = none), kept on this device too. */
var myFlag = () => {
	try {
		return localStorage.getItem(FLAG) ?? "";
	} catch {
		return "";
	}
};
async function setFlag(code) {
	await rpc("rank_set_flag", { code: code || null });
	try {
		localStorage.setItem(FLAG, code);
	} catch {}
	dropCache();
}
/** New followers not seen yet (for the bell): those who followed after the last look at the Friends tab. */
var FSEEN = "followSeen";
var newFollowers = (f) => {
	let seen = "";
	try {
		seen = localStorage.getItem(FSEEN) ?? "";
	} catch {}
	return (f?.followers ?? []).filter((x) => !x.on && x.at > seen);
};
var markFollowersSeen = (f) => {
	const top = f?.followers?.[0]?.at;
	if (top) try {
		localStorage.setItem(FSEEN, top);
	} catch {}
};
var friendInvite = () => rpc("rank_friend_invite");
var friendInviteLink = (code) => shareableLink(`#/rf/${code}`);
var friendInvitePreview = (code) => rpc("rank_friend_invite_preview", { code: code.toLowerCase() });
var myInvites = (fresh = false) => cached("invites", () => rpc("rank_my_invites"), fresh);
/** Claims once: pid = the friend you invited, null = your own reward for being invited. */
async function claimInvite(pid) {
	const r = await rpc("rank_claim_invite", { who: pid });
	dropCache();
	if (!r) return 0;
	claimGoal(`iv:${r.id}`, r.light);
	return r.light;
}
async function joinFriend(code) {
	const r = await rpc("rank_friend_join", { code: code.toLowerCase() });
	dropCache();
	return r;
}
/** What your profile shows (kept on this device too) and your flame streak, sent when either changed. */
var SHOWN = "rankShow";
var myShow = () => {
	try {
		const v = Number(localStorage.getItem(SHOWN));
		return Number.isInteger(v) && v >= 0 && v <= 63 && localStorage.getItem(SHOWN) !== null ? v : 39;
	} catch {
		return 39;
	}
};
async function sendProfile(show = myShow(), force = false) {
	if (!account()) return;
	try {
		const days = streak().days;
		const sig = `${show}:${days}`;
		if (!force && localStorage.getItem("rankShowSent") === sig) return;
		await rpc("rank_set_profile", {
			show_bits: show,
			my_streak: days
		});
		localStorage.setItem(SHOWN, String(show));
		localStorage.setItem("rankShowSent", sig);
	} catch {}
	sendBadges();
}
/** The best badges earned (at most 6, rarest first) and how many in all, for the profile others see. */
async function sendBadges() {
	try {
		const { badgeStates } = await __vitePreload(async () => {
			const { badgeStates } = await import("./badges-BUPqeZY6.js");
			return { badgeStates };
		}, __vite__mapDeps([95,29,9,6,4,10,11,12,13,2,3]), import.meta.url);
		const order = {
			diamond: 0,
			platinum: 1,
			emerald: 2,
			gold: 2,
			silver: 3,
			bronze: 4
		};
		const got = badgeStates().filter((b) => b.earned);
		const [{ hifzAll }, { hifzIds }] = await Promise.all([__vitePreload(() => import("./garden-CLFGDlSj.js"), __vite__mapDeps([18,8,6,9,4,10,11,12,13,2,3]), import.meta.url), __vitePreload(() => import("./hifzBadge-DLESZgWG.js"), __vite__mapDeps([96,43,40,41]), import.meta.url)]);
		const hz = hifzIds(hifzAll());
		const top = [...got.sort((a, b) => (order[a.def.tier] ?? 9) - (order[b.def.tier] ?? 9) || String(b.earned).localeCompare(String(a.earned))).slice(0, 6 - hz.length).map((b) => b.def.id), ...hz].filter((id) => /^[a-z][a-z0-9]{1,15}-[0-4]$/.test(id));
		const sig = `${top.join(",")}:${got.length}`;
		if (localStorage.getItem("rankBadgesSent") === sig) return;
		await rpc("rank_set_badges", {
			top,
			n: Math.min(500, Math.max(got.length, top.length))
		});
		localStorage.setItem("rankBadgesSent", sig);
	} catch {}
}
var FEAT_SENT = "featSent";
var sentKeys = () => {
	try {
		const v = JSON.parse(localStorage.getItem(FEAT_SENT) ?? "null");
		if (v?.day === dayKey() && Array.isArray(v.k)) return v;
	} catch {}
	return {
		day: dayKey(),
		k: []
	};
};
var featTimer = 0;
var featsSoon = () => {
	if (!account() || featTimer) return;
	featTimer = window.setTimeout(() => {
		featTimer = 0;
		sendFeats();
	}, 4e3);
};
var featBusy = false;
/** The milestones reached today, from the journey (all devices) and this device's level. */
function todaysFeats() {
	const out = [];
	const st = streak();
	if (st.litToday && st.days >= 3 && isFireDay(st.days)) out.push(["streak", st.days]);
	const r = todayRec();
	for (const n of r.s ?? []) out.push(["surah", n]);
	for (const n of r.j ?? []) out.push(["juz", n]);
	if (earnedBadges()["pages-2"] === dayKey()) out.push(["khatm", 1]);
	return out;
}
/** Shares one milestone now (a level up, levelUp.ts) or the day's from the journey. */
async function sendFeats(extra) {
	if (!account() || featBusy) return;
	featBusy = true;
	try {
		const sent = sentKeys();
		for (const [kind, n] of [...todaysFeats(), ...extra ? [extra] : []]) {
			const k = `${kind}:${n}`;
			if (sent.k.includes(k)) continue;
			try {
				await rpc("rank_feat", {
					kind,
					n
				});
			} catch {
				break;
			}
			sent.k.push(k);
			try {
				localStorage.setItem(FEAT_SENT, JSON.stringify(sent));
			} catch {}
		}
	} finally {
		featBusy = false;
	}
}
var featsFeed = (fresh = false) => cached("feats", () => rpc("rank_feats_feed"), fresh);
/** When the newest news on the News page happened (ms), from what this device kept: Ranks' News button shows a dot
*  while it is newer than the last visit (`newsSeen`). */
function newestNews() {
	const k = keptAll();
	const at = (xs) => (Array.isArray(xs) ? xs : []).reduce((m, x) => Math.max(m, Date.parse(x?.at ?? "") || 0), 0);
	return Math.max(at(k.feats?.friends), at(k.near));
}
var featsNear = (fresh = false) => cached("near", () => rpc("rank_feats_near"), fresh);
async function cheerFeat(id) {
	let n;
	try {
		n = await rpc("rank_feat_cheer", { id });
	} catch (e) {
		if (!isOffline(e)) throw e;
		sendLater(`feat:${id}`, "rank_feat_cheer", { id });
		const f = (cache.get("feats")?.v ?? keptAll().feats)?.friends.find((x) => x.id === id);
		n = (f?.cheers ?? 0) + (f?.cheered ? 0 : 1);
	}
	const c = cache.get("feats");
	if (c) {
		const f = c.v.friends.find((x) => x.id === id);
		if (f) {
			f.cheered = true;
			f.cheers = n;
		}
	}
	const nr = cache.get("near");
	if (nr) {
		const f = nr.v.find((x) => x.id === id);
		if (f) {
			f.cheered = true;
			f.cheers = n;
		}
	}
	return n;
}
var cheersAt = 0;
/** Friends who said MashaAllah to my milestones since last time (one toast; at most every 2 min). */
async function cheersSoon() {
	if (!account() || document.hidden || Date.now() - cheersAt < 12e4) return;
	cheersAt = Date.now();
	myCheers(true).then(() => myChallenges(true)).catch(() => {});
	await (await __vitePreload(async () => {
		const { cheersArrived } = await import("./friends-CJPmHgq8.js");
		return { cheersArrived };
	}, __vite__mapDeps([22,12,6,15,23,24,25,3,9,4,10,11,13,2,26,27,28,29,8,30,31,21,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,5,61,62,63,7,1,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94]), import.meta.url)).cheersArrived();
}
//#endregion
export { myBoards as $, weekEnds as $t, featsFeed as A, reportSoon as At, isKept as B, setLeagueNote as Bt, claimDuel as C, rankProfile as Ct, createChallenge as D, removeFriend as Dt, createBoard as E, refreshCached as Et, friendInvite as F, sendRoom as Ft, lastDays as G, staleFirst as Gt, joinFriend as H, setRankName as Ht, friendInviteLink as I, setBoardGoal as It, leagueNoteOn as J, teamWithFriend as Jt, lastHours as K, standing as Kt, friendInvitePreview as L, setEffect as Lt, followList as M, sendCheer as Mt, followPlayer as N, sendFeats as Nt, dropCache as O, report as Ot, forgetSocial as P, sendProfile as Pt, myBlocks as Q, watchRanks as Qt, friendMilestoneDue as R, setFigure as Rt, claimChallenge as S, rankName as St, claimPrize as T, rankStatus as Tt, keptAt as U, socialPulse as Ut, joinBoard as V, setLook as Vt, keptSince as W, socialUnchanged as Wt, markFollowersSeen as X, unblockPlayer as Xt, leaveBoard as Y, tierOf as Yt, markSocialSeen as Z, unfollowPlayer as Zt, cancelChallenge as _, putProfile as _t, SHOW as a, myFlag as at, challengePreview as b, rankLeague as bt, acceptChallenge as c, myInvites as ct, askFriend as d, myShow as dt, myChallenges as et, blockPlayer as f, newFollowers as ft, boardRanks as g, profileAt as gt, boardPreview as h, preloadProfiles as ht, POINTS as i, myFigure as it, featsNear as j, scheduleLeagueNote as jt, dropFollower as k, reportPlayer as kt, answerChallenge as l, myPrizes as lt, boardLink as m, peekProfile as mt, LEAGUE as n, myDuel as nt, StaleMiss as o, myFollows as ot, boardGoal as p, newestNews as pt, lastWeekLocal as q, takeRankMoments as qt, METRICS as r, myEffect as rt, TIERS as s, myFriends as st, CHALLENGE_KINDS as t, myCheers as tt, answerFriend as u, myRankRow as ut, challengeFriend as v, rankGlobal as vt, claimInvite as w, rankPulse as wt, cheerFeat as x, rankMoments as xt, challengeLink as y, rankHall as yt, friendMoments as z, setFlag as zt };
