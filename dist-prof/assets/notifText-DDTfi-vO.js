const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./ranks-BF8ul0wS.js","./ranks-BuLb7hfF.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./friends-CHScfdQ3.js","./friends-B2R3D3ha.js","./challenges-BDYjWFlc.js","./challenges-CIyLwvG0.js","./goalName-DTFuaiOE.js","./goalName-Bwbr9vSu.js","./goals-BgaaXTVt.js","./journey-DH50JNp1.js","./prefs-Dousdwez.js","./config-CTbKjme1.js","./adhkar-B2NQLVw5.js","./rankDay-DEGU64ki.js","./badges-C8doYtx_.js","./badges-1NrKG80W.js","./quran-CbPOx_hO.js","./quran-B448pIRj.js","./translations-B1_eCan4.js","./i18n-57SfBpbE.js","./xp-BOyuWyKB.js","./xp-BAT43tP9.js","./giftOpen-C7gau_QJ.js","./dom-DKhyu8gd.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./flare-CURCBox0.js","./news-CXknTKyw.js","./giftArt-B79yvu0c.js","./giftOpen-CRQPZzEz.css","./claims-BHU4QrTw.js","./claims-D9n5EOuS.js","./wardrobe-ByZmEwr9.js","./wardrobe-s-Wc8i5V.js","./ramadan-CWNyozOs.js","./garden-gyDagufg.js","./auth-DVcxtb_2.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./dist-5ubE-ycm.js","./figure-DfeiMjwb.js","./season-CBBvTCD8.js","./notifs-ERMLcvdF.js","./notifs-B88q7nrc.js","./fireDays-D506bqjm.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { t as nt } from "./notifs-UWCEVi_n.js";
import { t as goTo } from "./notifTap-CaeiQEPn.js";
//#region src/ui/notifText.ts
var nav = (hash, store, fid) => ({
	to: {
		hash,
		store,
		fid
	},
	go: () => goTo({
		hash,
		store,
		fid
	})
});
var toGoals = (fid) => nav("#/me/goals", ["meFocus", "claim"], fid);
var REWARD = /* @__PURE__ */ new Set([
	"goal",
	"weekGoal",
	"all",
	"weekAll",
	"badge",
	"pieces",
	"chestCh",
	"pact",
	"gift",
	"prize"
]);
var toFriends = nav("#/news");
var toLeague = nav("#/ranks", ["rankView", "league"]);
var toChallenges = nav("#/me/challenges");
var mods = null;
/** The other modules' words, loaded once. */
var loadWords = () => mods ??= Promise.all([
	__vitePreload(() => import("./ranks-BF8ul0wS.js"), __vite__mapDeps([0,1,2,3]), import.meta.url),
	__vitePreload(() => import("./friends-CHScfdQ3.js"), __vite__mapDeps([4,5,2,3]), import.meta.url),
	__vitePreload(() => import("./challenges-BDYjWFlc.js"), __vite__mapDeps([6,7,2,3]), import.meta.url),
	__vitePreload(() => import("./goalName-DTFuaiOE.js"), __vite__mapDeps([8,9,2,3,10,11,12,13,14,15]), import.meta.url),
	__vitePreload(() => import("./badges-C8doYtx_.js"), __vite__mapDeps([16,17,2,3]), import.meta.url),
	__vitePreload(() => import("./quran-CbPOx_hO.js").then((q) => q.loadMeta()), __vite__mapDeps([18,19,20,2,3,12]), import.meta.url).catch(() => null),
	__vitePreload(() => import("./i18n-57SfBpbE.js"), __vite__mapDeps([21,2,3]), import.meta.url),
	__vitePreload(() => import("./xp-BOyuWyKB.js"), __vite__mapDeps([22,23,2,3]), import.meta.url)
]).then(([r, f, c, g, b, meta, i, x]) => ({
	rt: r.rt,
	ft: f.ft,
	clt: c.clt,
	goalLabel: g.goalLabel,
	badgeName: b.badgeName,
	meta,
	surahName: i.surahName,
	levelLabel: x.levelLabel
}));
/** Synchronous once `loadWords()` has resolved (the screen awaits it first). `waiting`: rewards still to claim. */
function viewOf(e, w, waiting) {
	const v = baseView(e, w, waiting);
	if (!REWARD.has(e.ty)) return v;
	return {
		...v,
		reward: true,
		claimed: !waiting.has(e.k)
	};
}
function baseView(e, w, waiting) {
	const d = e.d ?? {};
	const name = d.name || nt("nt.someone");
	const what = () => {
		const k = d.kind;
		if (k === "surah") {
			const m = w.meta?.[(d.g ?? d.n ?? 1) - 1];
			return w.ft("fn.surah", { name: m ? w.surahName(m) : String(d.g ?? d.n) });
		}
		const n = e.ty === "cheer" ? d.g ?? 0 : d.n ?? 0;
		return k === "streak" ? w.ft("fn.streak", { n }) : k === "level" ? w.ft("fn.level", { n }) : k === "juz" ? w.ft("fn.juz", { n }) : k === "khatm" ? w.ft("fn.khatm") : "";
	};
	const wait = waiting.has(e.k);
	switch (e.ty) {
		case "goal":
		case "weekGoal": {
			const goal = d.goal ? w.goalLabel(d.goal) : "";
			return {
				icon: "gift",
				title: nt(e.ty === "goal" ? "nt.goal" : "nt.weekGoal", { goal }),
				sub: wait ? nt("nt.chestSub") : void 0,
				act: wait ? nt("nt.claim") : void 0,
				...toGoals(d.goal?.id)
			};
		}
		case "all": return {
			icon: "star",
			title: nt("nt.allGoals"),
			sub: wait ? nt("nt.chestSub") : void 0,
			act: wait ? nt("nt.claim") : void 0,
			...toGoals("all")
		};
		case "weekAll": return {
			icon: "star",
			title: nt("nt.weekAll"),
			sub: wait ? nt("nt.chestSub") : void 0,
			act: wait ? nt("nt.claim") : void 0,
			...toGoals()
		};
		case "badge": {
			const id = d.id ?? "";
			return {
				icon: "medal",
				title: nt("nt.badge", { badge: w.badgeName({
					fam: id.slice(0, -2),
					step: +id.slice(-1)
				}) }),
				act: wait ? nt("nt.claim") : void 0,
				...nav("#/me/badges", ["meBadge", id])
			};
		}
		case "pieces": return {
			icon: "shirt",
			title: (d.n ?? 1) > 1 ? nt("nt.piecesN", { n: d.n ?? 1 }) : nt("nt.pieces1"),
			act: wait ? nt("nt.claim") : void 0,
			...nav("#/me/wardrobe")
		};
		case "level": return {
			icon: "sparkle",
			title: nt("nt.level", { n: d.n ?? 1 }),
			sub: nt("nt.levelSub"),
			...nav("#/me/level")
		};
		case "fire": return {
			icon: "flame",
			title: nt("nt.fire", { n: d.n ?? 0 }),
			sub: nt("nt.fireSub"),
			...nav("#/me/streak")
		};
		case "chestCh": return {
			icon: "swords",
			title: nt("nt.chestCh", { name }),
			sub: wait ? nt("nt.chestSub") : void 0,
			act: wait ? nt("nt.claim") : void 0,
			...toChallenges
		};
		case "pact": return {
			icon: "moon",
			title: nt("nt.pact"),
			act: wait ? nt("nt.claim") : void 0,
			...nav("#/goals")
		};
		case "gift": return {
			icon: "gift",
			title: (d.n ?? 1) > 1 ? nt("nt.giftN", { n: d.n ?? 1 }) : nt("nt.gift1"),
			act: wait ? nt("nt.open") : void 0,
			go: () => void __vitePreload(() => import("./giftOpen-C7gau_QJ.js").then((m) => m.openWaitingGifts()), __vite__mapDeps([24,3,25,2,26,27,28,29,30,31,32]), import.meta.url),
			to: {
				hash: "#/me",
				run: "gifts"
			}
		};
		case "follow": return {
			icon: "users",
			title: nt("nt.follow", { name }),
			act: nt("nt.see"),
			...toFriends
		};
		case "ask": return {
			icon: "users",
			title: nt("nt.ask", { name }),
			act: nt("nt.see"),
			...toFriends
		};
		case "challenge": return {
			icon: "swords",
			title: nt("nt.challenge", { name }),
			sub: d.kind ? w.clt(`cl.k.${d.kind}`) : void 0,
			act: nt("nt.see"),
			...toChallenges
		};
		case "gesture": return {
			icon: "hands",
			title: `${name}: ${w.rt(`rk.g${d.n ?? 0}`)}`,
			...toChallenges
		};
		case "cheer": return {
			icon: "hands",
			title: (d.n ?? 1) > 1 ? nt("nt.cheerN", { n: d.n ?? 1 }) : nt("nt.cheer", { name }),
			sub: nt("nt.cheerSub", { what: what() }),
			...toFriends
		};
		case "feat": return {
			icon: "star",
			title: name,
			sub: what(),
			...toFriends
		};
		case "passed": return {
			icon: "trophy",
			title: nt("nt.passed", { name }),
			sub: nt("nt.place", { place: d.place ?? 0 }),
			...toLeague
		};
		case "passedBy": return {
			icon: "trophy",
			title: nt("nt.passedBy", { name }),
			sub: nt("nt.passedBySub", { place: d.place ?? 0 }),
			act: nt("nt.read"),
			...nav("#/")
		};
		case "lastHours": return {
			icon: "clock",
			title: nt("nt.lastHours"),
			sub: nt("nt.place", { place: d.place ?? 0 }),
			...toLeague
		};
		case "result": return {
			icon: "trophy",
			title: nt("nt.result", {
				place: d.place ?? 0,
				n: d.n ?? 0
			}),
			sub: nt("nt.resultSub"),
			...toLeague
		};
		case "prize": return {
			icon: "trophy",
			title: nt("nt.prize"),
			act: wait ? nt("nt.claim") : void 0,
			...toLeague
		};
		case "kahf": return {
			icon: "book",
			title: nt("nt.kahf"),
			sub: nt("nt.kahfSub"),
			act: nt("nt.read"),
			...nav("#/s/18")
		};
		case "season": return {
			icon: "crescent",
			title: (d.n ?? 0) > 1 ? nt("nt.seasonN", { n: d.n ?? 0 }) : nt("nt.season1"),
			sub: nt("nt.seasonSub"),
			...nav("#/season")
		};
	}
}
/** Title and line for a phone notification ("…and 2 more" folded into the line). */
async function notifText(e, more) {
	const v = viewOf(e, await loadWords(), /* @__PURE__ */ new Set());
	const extra = more > 0 ? `+${more}` : "";
	return {
		title: v.title,
		sub: [v.sub, extra].filter(Boolean).join(" · "),
		to: v.to
	};
}
/** Which kept entries are still waiting for their Claim (from what is waiting now, the same keys the log uses). */
async function waitingKeys(list) {
	const [{ pendingRewards }, { earnedPieces }, { dayKey }] = await Promise.all([
		__vitePreload(() => import("./claims-BHU4QrTw.js"), __vite__mapDeps([33,34,11,12,13,10,14,3,15]), import.meta.url),
		__vitePreload(() => import("./wardrobe-ByZmEwr9.js"), __vite__mapDeps([35,36,37,11,12,13,38,3,39,40,41,2,42,43,44]), import.meta.url),
		__vitePreload(() => import("./notifs-ERMLcvdF.js"), __vite__mapDeps([45,11,12,13,46,3,39,40,41,2,42,15,34,10,14,44,37,36,38,43,47,23]), import.meta.url)
	]);
	const day = dayKey();
	const keys = /* @__PURE__ */ new Set();
	for (const p of pendingRewards()) if (p.kind === "goal") keys.add(`g:${p.goal.week ?? day}:${p.goal.id}`);
	else if (p.kind === "all") keys.add(`ga:${day}`);
	else if (p.kind === "weekAll") keys.add("weekAll");
	else keys.add(`b:${p.id}`);
	let rk = {};
	try {
		rk = JSON.parse(localStorage.getItem("rankCache") ?? "null")?.v ?? {};
	} catch {}
	for (const p of rk.prizes ?? []) if (!p.claimed) keys.add(`pz:${p.week}`);
	for (const c of rk.challenges ?? []) if (c.over && !c.claimed) keys.add(`cc:${c.id}`);
	let gifts = 0;
	try {
		gifts = JSON.parse(localStorage.getItem("giftsWaiting") ?? "null")?.n | 0;
	} catch {}
	const out = /* @__PURE__ */ new Set();
	for (const e of list) if (keys.has(e.k) || e.ty === "weekAll" && keys.has("weekAll") || e.ty === "pieces" && earnedPieces().length || e.ty === "gift" && gifts > 0) out.add(e.k);
	return out;
}
//#endregion
export { waitingKeys as i, notifText as n, viewOf as r, loadWords as t };
