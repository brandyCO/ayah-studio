const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./native-DxvSqA6d.js","./native-CXvNFce-.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./dist-5ubE-ycm.js","./config-CTbKjme1.js","./notifText-scNb21es.js","./notifText-DDTfi-vO.js","./notifs-UWCEVi_n.js","./notifTap-CaeiQEPn.js","./esm-BL2EH6AX.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { t as account } from "./auth-DVcxtb_2.js";
import { W as streak, et as dayKey } from "./journey-DH50JNp1.js";
import { l as weekEndAt } from "./rankDay-DEGU64ki.js";
import { n as pendingRewards } from "./claims-D9n5EOuS.js";
import { o as nextRamadan } from "./season-CBBvTCD8.js";
import { t as earnedPieces } from "./wardrobe-s-Wc8i5V.js";
import { t as isFireDay } from "./fireDays-D506bqjm.js";
import { r as levelOf } from "./xp-BAT43tP9.js";
//#region src/data/notifs.ts
var GROUPS = [
	"win",
	"friend",
	"league",
	"news"
];
var LOG = "notifLog";
var GONE = "notifGone";
var PREFS = "notifPrefs";
var SENT = "notifSent";
var KEEP_DAYS = 60;
var MAX = 200;
var read = (k, d) => {
	try {
		return JSON.parse(localStorage.getItem(k) ?? "null") ?? d;
	} catch {
		return d;
	}
};
var write = (k, v) => {
	try {
		localStorage.setItem(k, JSON.stringify(v));
	} catch {}
};
var DEF = {
	app: {
		win: true,
		friend: true,
		league: true,
		news: true
	},
	phone: {
		win: true,
		friend: true,
		league: false,
		news: false
	},
	quiet: [22, 7]
};
function notifPrefs() {
	const v = read(PREFS, {});
	const out = {
		app: { ...DEF.app },
		phone: { ...DEF.phone },
		quiet: [...DEF.quiet]
	};
	for (const g of GROUPS) {
		if (typeof v.app?.[g] === "boolean") out.app[g] = v.app[g];
		if (typeof v.phone?.[g] === "boolean") out.phone[g] = v.phone[g];
	}
	if (Array.isArray(v.quiet) && v.quiet.length === 2 && v.quiet.every((x) => Number.isInteger(x) && x >= 0 && x < 24)) out.quiet = [v.quiet[0], v.quiet[1]];
	return out;
}
function setNotifPrefs(p) {
	write(PREFS, p);
	window.dispatchEvent(new Event("notifs-changed"));
}
/** Inside the user's quiet hours (default 22:00–07:00). */
function quietNow(now = /* @__PURE__ */ new Date(), p = notifPrefs()) {
	const [a, b] = p.quiet;
	if (a === b) return false;
	const h = now.getHours();
	return a < b ? h >= a && h < b : h >= a || h < b;
}
var mem = null;
function notifLog() {
	if (mem) return mem;
	const v = read(LOG, []);
	mem = Array.isArray(v) ? v.filter((e) => e && typeof e.k === "string" && GROUPS.includes(e.g) && typeof e.at === "string") : [];
	return mem;
}
window.addEventListener("storage", (e) => {
	if (e.key === LOG) mem = null;
});
window.addEventListener("sync-arrived", () => {
	mem = null;
});
var save = (list) => {
	const from = (/* @__PURE__ */ new Date(Date.now() - KEEP_DAYS * 864e5)).toISOString();
	mem = list.filter((e) => e.at >= from).sort((a, b) => a.at < b.at ? 1 : a.at > b.at ? -1 : 0).slice(0, MAX);
	write(LOG, mem);
	window.dispatchEvent(new Event("notifs-changed"));
};
var gone = () => read(GONE, {});
/** Visible entries (the groups the user keeps in the app). */
var visibleNotifs = (p = notifPrefs()) => notifLog().filter((e) => p.app[e.g]);
/** Unread, for the bell. */
var unreadCount = () => {
	try {
		collectNotifs();
		return visibleNotifs().filter((e) => !e.r).length;
	} catch {
		return 0;
	}
};
function markRead(keys) {
	const set = keys ? new Set(keys) : null;
	let changed = false;
	const list = notifLog().map((e) => !e.r && (!set || set.has(e.k)) ? (changed = true, {
		...e,
		r: 1
	}) : e);
	if (changed) save(list);
}
/** Deletes entries for good (their events do not come back). Returns what was removed, for Undo. */
function deleteNotifs(keys) {
	const set = new Set(keys);
	const out = notifLog().filter((e) => set.has(e.k));
	const g = gone();
	const now = (/* @__PURE__ */ new Date()).toISOString();
	for (const k of keys) g[k] = now;
	const from = (/* @__PURE__ */ new Date(Date.now() - 7776e6)).toISOString();
	for (const [k, at] of Object.entries(g)) if (at < from) delete g[k];
	write(GONE, g);
	save(notifLog().filter((e) => !set.has(e.k)));
	return out;
}
function undoDelete(entries) {
	const g = gone();
	for (const e of entries) delete g[e.k];
	write(GONE, g);
	const have = new Set(notifLog().map((e) => e.k));
	save([...notifLog(), ...entries.filter((e) => !have.has(e.k))]);
}
var rankKept = () => {
	try {
		const v = JSON.parse(localStorage.getItem("rankCache") ?? "null");
		return v && v.who && v.who === account()?.id && v.v && typeof v.v === "object" ? v.v : null;
	} catch {
		return null;
	}
};
var busy = false;
var lastRun = 0;
/** Adds what happened since the last look. Cheap: runs at most once a second. */
function collectNotifs(force = false) {
	if (busy || !force && Date.now() - lastRun < 1e3) return [];
	busy = true;
	lastRun = Date.now();
	try {
		const now = /* @__PURE__ */ new Date();
		const iso = now.toISOString();
		const day = dayKey(now);
		const have = new Set(notifLog().map((e) => e.k));
		const g = gone();
		const first = !localStorage.getItem(LOG);
		const add = [];
		const put = (e) => {
			if (have.has(e.k) || g[e.k]) return;
			have.add(e.k);
			add.push({
				...e,
				at: e.at && e.at <= iso ? e.at : iso
			});
		};
		for (const p of pendingRewards(now)) if (p.kind === "goal") {
			const { id, kind, week, dhikr, target } = p.goal;
			const goal = {
				...p.goal,
				id,
				kind,
				week,
				dhikr,
				target
			};
			put({
				k: `g:${week ?? day}:${id}`,
				g: "win",
				ty: week ? "weekGoal" : "goal",
				d: { goal }
			});
		} else if (p.kind === "all") put({
			k: `ga:${day}`,
			g: "win",
			ty: "all"
		});
		else if (p.kind === "weekAll") put({
			k: `gw:${day.slice(0, 8)}`,
			g: "win",
			ty: "weekAll"
		});
		else put({
			k: `b:${p.id}`,
			g: "win",
			ty: "badge",
			d: { id: p.id }
		});
		const pieces = earnedPieces(now);
		if (pieces.length) put({
			k: `pc:${pieces.sort().join(",")}`,
			g: "win",
			ty: "pieces",
			d: { n: pieces.length }
		});
		const st = streak(now);
		if (st.litToday && st.days >= 3 && isFireDay(st.days)) put({
			k: `sf:${st.days}:${day}`,
			g: "win",
			ty: "fire",
			d: { n: st.days }
		});
		try {
			const xp = Number(localStorage.getItem("rankXp")) || 0;
			const lv = levelOf(xp);
			if (xp > 0 && lv > 1) put({
				k: `lv:${lv}`,
				g: "win",
				ty: "level",
				d: { n: lv }
			});
		} catch {}
		const rk = rankKept();
		if (rk) {
			const fol = rk.follows?.followers ?? [];
			for (const f of fol) if (f.at) put({
				k: `fo:${f.pid ?? f.name}:${f.at.slice(0, 10)}`,
				g: "friend",
				ty: "follow",
				at: f.at,
				d: { name: f.name ?? "" }
			});
			const asks = rk.friends?.asks ?? [];
			for (const a of asks) put({
				k: `fa:${a.pid ?? a.name}`,
				g: "friend",
				ty: "ask",
				d: { name: a.name ?? "" }
			});
			const chs = rk.challenges ?? [];
			for (const c of chs) {
				if (c.incoming) put({
					k: `ci:${c.id}`,
					g: "friend",
					ty: "challenge",
					d: {
						name: c.friend?.name ?? "",
						kind: c.kind
					}
				});
				if (c.over && !c.claimed && c.start) put({
					k: `cc:${c.id}`,
					g: "win",
					ty: "chestCh",
					d: { name: c.friend?.name ?? "" }
				});
			}
			const cheers = rk.cheers ?? [];
			const week = now.getTime() - 6048e5;
			for (const c of cheers) if (!c.mine && Date.parse(c.at) > week) put({
				k: `gs:${c.ch}:${c.at}`,
				g: "friend",
				ty: "gesture",
				at: c.at,
				d: {
					name: chs.find((x) => x.id === c.ch)?.friend?.name ?? "",
					n: c.kind
				}
			});
			const feats = rk.feats;
			for (const f of feats?.friends ?? []) put({
				k: `ff:${f.id}`,
				g: "friend",
				ty: "feat",
				at: f.at,
				d: {
					name: f.name ?? "",
					kind: f.kind,
					n: f.n
				}
			});
			for (const f of feats?.mine ?? []) if ((f.cheers ?? 0) > 0) put({
				k: `fc:${f.id}`,
				g: "friend",
				ty: "cheer",
				d: {
					name: f.by?.[0] ?? "",
					n: f.cheers,
					kind: f.kind,
					g: f.n
				}
			});
			try {
				const gv = JSON.parse(localStorage.getItem("giftsWaiting") ?? "null");
				if (gv && (gv.n | 0) > 0) put({
					k: `gf:${day}`,
					g: "friend",
					ty: "gift",
					d: { n: Math.min(20, gv.n | 0) }
				});
			} catch {}
			const s = rk.status;
			const league = rk.league;
			if (s?.weekStart && s.last) put({
				k: `lr:${s.weekStart}`,
				g: "league",
				ty: "result",
				d: {
					place: s.last.place,
					tier: s.last.tier,
					n: s.last.size
				}
			});
			if (s?.weekStart && league?.players?.length) {
				const ps = league.players;
				const me = ps.findIndex((r) => r.me);
				if (me >= 0) {
					const above = ps.slice(0, me).map((r) => r.name).filter((n) => !!n);
					const seen = read("notifAbove", null);
					if (seen && seen.w === s.weekStart) {
						for (const n of seen.above) if (!above.includes(n) && ps.some((r) => r.name === n)) put({
							k: `lp:${s.weekStart}:${n}`,
							g: "league",
							ty: "passed",
							d: {
								name: n,
								place: me + 1
							}
						});
						for (const n of above) if (!seen.above.includes(n)) put({
							k: `lb:${s.weekStart}:${n}:${day}`,
							g: "league",
							ty: "passedBy",
							d: {
								name: n,
								place: me + 1
							}
						});
					}
					write("notifAbove", {
						w: s.weekStart,
						above
					});
					const left = weekEndAt(now).getTime() - now.getTime();
					if (left > 0 && left <= 108e5) put({
						k: `lh:${s.weekStart}`,
						g: "league",
						ty: "lastHours",
						d: { place: me + 1 }
					});
				}
			}
			const prizes = rk.prizes ?? [];
			for (const p of prizes) if (!p.claimed) put({
				k: `pz:${p.week}`,
				g: "league",
				ty: "prize",
				d: {
					week: p.week,
					place: p.place ?? 0
				}
			});
		}
		if (now.getDay() === 5) put({
			k: `nk:${day}`,
			g: "news",
			ty: "kahf"
		});
		const rm = nextRamadan(now);
		const days = rm.start ? Math.ceil((rm.start.getTime() - now.getTime()) / 864e5) : 0;
		if (days > 0 && days <= 30) put({
			k: `ns:${rm.year}`,
			g: "news",
			ty: "season",
			d: { n: days }
		});
		if (!add.length) return [];
		if (first) for (const e of add) e.r = 1;
		save([...notifLog(), ...add]);
		if (!first) phone(add);
		return add;
	} finally {
		busy = false;
	}
}
var PHONE_IDS = Array.from({ length: 10 }, (_, i) => 3650 + i);
var ORDER = [
	"friend",
	"win",
	"league",
	"news"
];
async function phone(add) {
	if (!document.hidden) return;
	const p = notifPrefs();
	if (quietNow(/* @__PURE__ */ new Date(), p)) return;
	const { isNative } = await __vitePreload(async () => {
		const { isNative } = await import("./native-DxvSqA6d.js");
		return { isNative };
	}, __vite__mapDeps([0,1,2,3,4,5]), import.meta.url);
	if (!isNative()) return;
	const today = dayKey();
	const sent = read(SENT, {
		d: today,
		n: 0
	});
	if (sent.d !== today) {
		sent.d = today;
		sent.n = 0;
	}
	if (sent.n >= 3) return;
	const pick = add.filter((e) => p.phone[e.g] && e.ty !== "goal" && e.ty !== "weekGoal" && e.ty !== "all").sort((a, b) => ORDER.indexOf(a.g) - ORDER.indexOf(b.g));
	if (!pick.length) return;
	const { notifText } = await __vitePreload(async () => {
		const { notifText } = await import("./notifText-scNb21es.js");
		return { notifText };
	}, __vite__mapDeps([6,7,3,8,2,9,1,4,5]), import.meta.url);
	const top = pick[0];
	const { title, sub, to } = await notifText(top, pick.filter((e) => e.g === top.g).length - 1);
	try {
		const { LocalNotifications } = await __vitePreload(async () => {
			const { LocalNotifications } = await import("./esm-BL2EH6AX.js");
			return { LocalNotifications };
		}, __vite__mapDeps([10,3,4]), import.meta.url);
		if ((await LocalNotifications.checkPermissions()).display !== "granted") return;
		sent.n++;
		write(SENT, sent);
		await LocalNotifications.schedule({ notifications: [{
			id: PHONE_IDS[sent.n % PHONE_IDS.length],
			title,
			body: sub || " ",
			smallIcon: "ic_stat_crescent",
			schedule: {
				at: new Date(Date.now() + 400),
				allowWhileIdle: true
			},
			extra: {
				hash: to.hash,
				sk: to.store?.[0],
				sv: to.store?.[1],
				run: to.run,
				fid: to.fid
			}
		}] });
	} catch {}
}
/** App start: keeps the history current in the background too (a phone notification needs the app to notice). */
function watchNotifs() {
	const run = () => {
		try {
			collectNotifs();
		} catch {}
	};
	for (const e of [
		"journey-changed",
		"rank-cache",
		"sync-arrived"
	]) window.addEventListener(e, () => setTimeout(run, 300));
	document.addEventListener("visibilitychange", () => setTimeout(run, 300));
	setTimeout(run, 2e3);
}
//#endregion
export { notifLog as a, setNotifPrefs as c, visibleNotifs as d, watchNotifs as f, markRead as i, undoDelete as l, collectNotifs as n, notifPrefs as o, deleteNotifs as r, quietNow as s, GROUPS as t, unreadCount as u };
