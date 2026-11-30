const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./esm-BL2EH6AX.js","./preload-helper-pLTTlFDv.js","./dist-5ubE-ycm.js","./season-Db8ARMow.js","./i18n-BgKUMknB.js","./dom-DKhyu8gd.js","./icons-YSrudWjy.js","./native-CXvNFce-.js","./config-CTbKjme1.js","./ramadan-CWNyozOs.js","./journey-DH50JNp1.js","./prefs-Dousdwez.js","./tabs-C8ZWIKu0.js","./daily-GYgda20i.js","./playerHub-CXBNGFz8.js","./auth-DVcxtb_2.js","./net-DhTU2aO1.js","./figure-DfeiMjwb.js","./season-CBBvTCD8.js","./wardrobe-s-Wc8i5V.js","./garden-gyDagufg.js","./ranks-BuLb7hfF.js","./actor-CKGU5Uxr.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./rig-DinEcAO4.js","./actor-GfJUNNEW.css","./chest-BTJAliGK.js","./theme-k6MlSVrf.js","./flat-G2nwEkfk.js","./roomHQ-aNJMU2Yd.js","./chest-Bj_KfdK1.css","./badge-vC6k9b-a.js","./offscreen-DBRBPcqs.js","./flame-KPLhSS4M.js","./flatFireCore-GQkK2sUz.js","./season-Bw0V9r3H.js","./room-Cowg4oez.js","./badges-z1i7X8Bw.js","./roomItems-CBf4goP3.js","./limited-DsSdRRjf.js","./rankDay-DEGU64ki.js","./hifzBadge-CJFELdWd.js","./rankAvatars-CpXZPCtb.js","./deco-Tz15L_CX.js","./deco-1QrA-KBl.css","./room-CZ4IlNq1.css","./season-CP3TZ52s.css"])))=>i.map(i=>d[i]);
import { r as onSyncStatus } from "./sync-Xh4JtjJP.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h } from "./dom-DKhyu8gd.js";
import { i as isNative } from "./native-CXvNFce-.js";
import { a as planPages, o as ramadanData } from "./ramadan-CWNyozOs.js";
import { t as account } from "./auth-DVcxtb_2.js";
import { p as allDays } from "./journey-DH50JNp1.js";
import { o as kidsOn } from "./kids-BhSadXWQ.js";
import { a as lastTen, d as setTeaserSeen, f as teaserSeen, n as daysLeft, u as seasonState } from "./season-CBBvTCD8.js";
import { t as snt } from "./season-Bw0V9r3H.js";
//#region src/ui/seasonCard.ts
var MOON = "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M15.5 3.2a9 9 0 1 0 5.3 15.1A7.6 7.6 0 0 1 15.5 3.2z\" fill=\"currentColor\"/></svg>";
var FANOUS = (c) => `<svg viewBox="0 0 20 40" aria-hidden="true"><path d="M10 0v8" stroke="#e8c27a" stroke-width="1.2"/><path d="M5 8h10l3 5H2z" fill="#e0a33a"/><path d="M3 13Q10 11 17 13L15.5 28H4.5Z" fill="${c}"/><rect x="7" y="16" width="6" height="9" rx="2" fill="#fff3c4"/><path d="M3 28h14l-3 4H6z" fill="#e0a33a"/></svg>`;
/** Keeps the Ramadan look on the streak card in step with the calendar. */
function markSeason() {
	document.documentElement.classList.toggle("season-ramadan", seasonState().phase === "open");
}
/** Me: "Ramadan in N days" (or the season's day), opening the season screen. */
function seasonCard() {
	markSeason();
	const st = seasonState();
	if (st.phase === "eid") return null;
	let title, sub;
	if (st.phase === "open") {
		const d = ramadanData(st.now);
		title = snt("sn.cardLive", { day: st.now.day ?? 1 });
		sub = d.plan && d.plan !== "company" ? snt("sn.cardLiveSub", {
			n: d.khatms * 604 + d.read.length,
			total: planPages(d.plan)
		}) : snt("sn.cardLiveCompany");
		const night = (st.now.day ?? 0) >= 21 ? lastTen().nights.find((x) => x.when === "now") : void 0;
		if (night) sub = snt(night.claimed ? "sn.cardNightDone" : night.done ? "sn.cardNightChest" : "sn.cardNight", { n: night.n });
	} else {
		if (!st.start) return null;
		const n = daysLeft(st.start);
		title = n <= 1 ? snt("sn.cardIn1") : n <= 10 ? snt("sn.cardInFew", { n }) : snt("sn.cardIn", { n });
		sub = snt("sn.cardSub");
	}
	const art = h("span", {
		class: "snc-art",
		"aria-hidden": "true"
	});
	art.innerHTML = `<span class="snc-moon">${MOON}</span><span class="snc-f a">${FANOUS("#ff5d6c")}</span><span class="snc-f b">${FANOUS("#3cc98a")}</span>`;
	return h("a", {
		class: `me-card snc${st.phase === "open" ? " live" : ""}`,
		href: "#/season"
	}, art, h("span", { class: "snc-t" }, h("b", {}, title), h("span", {}, sub)), h("span", {
		class: "snc-go",
		"aria-hidden": "true"
	}, "›"));
}
var IDS = [7600, 7601];
async function scheduleSeasonReminders() {
	if (!isNative()) return;
	try {
		const { LocalNotifications } = await __vitePreload(async () => {
			const { LocalNotifications } = await import("./esm-BL2EH6AX.js");
			return { LocalNotifications };
		}, __vite__mapDeps([0,1,2]), import.meta.url);
		await LocalNotifications.cancel({ notifications: IDS.map((id) => ({ id })) });
		const st = seasonState();
		if (st.phase !== "soon" || !st.start) return;
		const s = st.start;
		const eve = new Date(s.getFullYear(), s.getMonth(), s.getDate() - 1, 17, 0);
		const soon = new Date(s.getFullYear(), s.getMonth(), s.getDate() - 3, 12, 0);
		const list = [{
			id: IDS[1],
			title: snt("sn.notifSoonTitle"),
			body: snt("sn.notifSoonBody"),
			schedule: {
				at: soon,
				allowWhileIdle: true
			},
			extra: { hash: "#/season" },
			smallIcon: "ic_stat_crescent"
		}, {
			id: IDS[0],
			title: snt("sn.notifTitle"),
			body: snt("sn.notifBody"),
			schedule: {
				at: eve,
				allowWhileIdle: true
			},
			extra: { hash: "#/season" },
			smallIcon: "ic_stat_crescent"
		}].filter((n) => n.schedule.at.getTime() > Date.now() + 6e4);
		if (list.length) await LocalNotifications.schedule({ notifications: list });
	} catch (e) {
		console.warn("Season reminders could not be scheduled", e);
	}
}
/** A new user: today is the only day the app was opened (after the account's days were merged in). */
var firstDay = () => Object.values(allDays()).filter((r) => r.o).length <= 1;
var busy = () => !!document.querySelector("dialog[open]") || /^#\/(reel|kids)/.test(location.hash) || document.hidden;
/** App start: the season's reminders and notification taps, and the teaser once the account has synced. */
function initSeason() {
	if (isNative()) try {
		if (localStorage.getItem("seasonRemind") === "1") scheduleSeasonReminders();
	} catch {}
	if (teaserSeen() || kidsOn()) return;
	let off = null;
	let done = false;
	const tryShow = () => {
		if (done || teaserSeen() || !account()) return;
		if (!firstDay() || seasonState().phase === "eid") {
			done = true;
			off?.();
			return;
		}
		if (busy()) {
			setTimeout(tryShow, 8e3);
			return;
		}
		done = true;
		off?.();
		setTeaserSeen();
		__vitePreload(() => import("./season-Db8ARMow.js").then((m) => m.openSeasonTeaser()), __vite__mapDeps([3,4,1,5,6,7,2,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48]), import.meta.url);
	};
	off = onSyncStatus((s) => {
		if (s.state === "ok") setTimeout(tryShow, 1500);
	});
	if (done) off();
}
//#endregion
export { seasonCard as i, markSeason as n, scheduleSeasonReminders as r, initSeason as t };
