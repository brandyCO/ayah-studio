const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./claims-BHU4QrTw.js","./claims-D9n5EOuS.js","./journey-DH50JNp1.js","./prefs-Dousdwez.js","./config-CTbKjme1.js","./goals-BgaaXTVt.js","./adhkar-B2NQLVw5.js","./preload-helper-pLTTlFDv.js","./rankDay-DEGU64ki.js","./meTabAv-Bocjt1Hg.js","./icons-YSrudWjy.js","./auth-DVcxtb_2.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./i18n-BgKUMknB.js","./dist-5ubE-ycm.js","./rankAvatars-CpXZPCtb.js","./dom-DKhyu8gd.js","./figure-DfeiMjwb.js","./flat-G2nwEkfk.js","./deco-Tz15L_CX.js","./deco-1QrA-KBl.css"])))=>i.map(i=>d[i]);
import { _ as t } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, r as haptic, u as toast } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { o as pathMode, r as lastRead } from "./prefs-Dousdwez.js";
import { i as todaysAyah } from "./daily-GYgda20i.js";
import { n as followAlong, o as playerActive } from "./playerHub-CXBNGFz8.js";
import { o as onAccount } from "./auth-DVcxtb_2.js";
//#region src/ui/tabs.ts
var pending = null;
var asked = false;
var rewardWaiting = () => {
	if (!pending) {
		if (asked) return false;
		asked = true;
		const idle = window.requestIdleCallback;
		const later = (f) => idle ? idle(f, { timeout: 2500 }) : setTimeout(f, 1200);
		later(() => void __vitePreload(() => import("./claims-BHU4QrTw.js").then((m) => {
			pending = m.pendingRewards;
			const on = rewardWaiting();
			document.querySelectorAll(".tab-btn.goals").forEach((b) => b.classList.toggle("has-dot", on));
		}), __vite__mapDeps([0,1,2,3,4,5,6,7,8]), import.meta.url).catch(() => {
			asked = false;
		}));
		return false;
	}
	try {
		return pending().length > 0;
	} catch {
		return false;
	}
};
var goMushaf = (intent) => {
	if (intent === "pick" && document.body.classList.contains("mushaf-mode")) {
		document.querySelector(".mushaf-bar")?.classList.remove("show");
		document.body.classList.remove("tabs-up");
		pickHint();
		return;
	}
	try {
		if (intent) sessionStorage.setItem("tabIntent", intent);
	} catch {}
	const to = lastRead();
	if (location.hash === to) window.dispatchEvent(new HashChangeEvent("hashchange"));
	else location.hash = to;
};
/** What a tab tapped on another screen asked the mushaf to do once it opens (read once). */
function takeTabIntent() {
	try {
		const v = sessionStorage.getItem("tabIntent");
		sessionStorage.removeItem("tabIntent");
		return v && /^(listen|pick|bookmarks|reflections|ramadan|tour|page:\d+|play:\d+:\d+)$/.test(v) ? v : null;
	} catch {
		return null;
	}
}
var hopTo = 0;
var hopNext = (id) => {
	hopTo = id;
};
var hopped = (id) => hopTo === id && !(hopTo = 0);
/** A kept tab shown again (main.ts): its bar is the one drawn before, so the tapped tab hops here. */
function hopKept(screen) {
	const b = screen.querySelector(".tabbar .tab-btn.on");
	const id = [
		"read",
		"goals",
		"create",
		"ranks",
		"me"
	].find((x) => b?.classList.contains(x));
	if (!b || !id || !hopped(id)) return;
	b.classList.remove("hop");
	b.offsetWidth;
	b.classList.add("hop");
}
var meAv = () => {
	try {
		const v = JSON.parse(localStorage.getItem("meTabAv") ?? "null");
		if (v?.src) return h("span", {
			class: "tab-av",
			"aria-hidden": "true"
		}, h("img", {
			src: v.src,
			alt: "",
			draggable: "false"
		}));
	} catch {}
	return null;
};
var meWatch = false;
var repaintMe = () => void __vitePreload(() => import("./meTabAv-Bocjt1Hg.js").then((m) => m.paintMeTabs()), __vite__mapDeps([9,10,11,7,4,12,13,14,15,16,17,18,19,20,21]), import.meta.url).catch(() => {});
function watchMeTab() {
	if (meWatch) return;
	meWatch = true;
	for (const ev of ["rank-cache", "my-look"]) window.addEventListener(ev, () => setTimeout(repaintMe, 50));
	let first = true;
	onAccount(() => {
		if (first) first = false;
		else setTimeout(repaintMe, 50);
	});
	const idle = window.requestIdleCallback;
	if (idle) idle(repaintMe, { timeout: 4e3 });
	else setTimeout(repaintMe, 2500);
}
window.addEventListener("path-mode", () => {
	for (const nav of document.querySelectorAll("nav.tabbar")) {
		const on = nav.querySelector(".tab-btn.on");
		const id = [
			"read",
			"goals",
			"create",
			"ranks",
			"me"
		].find((x) => on?.classList.contains(x)) ?? "me";
		nav.replaceWith(tabBar(id, {}, nav.classList.contains("auto")));
	}
});
function tabBar(active, on = {}, auto = false) {
	watchMeTab();
	const journey = pathMode();
	if (active === "learn") active = journey ? "read" : "goals";
	const btn = (id, ic, label, act) => h("button", {
		class: `tab-btn ${id}${id === active ? " on" : ""}${id === active && hopped(id) ? " hop" : ""}${id === "goals" && rewardWaiting() ? " has-dot" : ""}`,
		"aria-current": id === active ? "page" : false,
		onclick: () => {
			haptic();
			if (id !== active) hopNext(id);
			act();
		}
	}, id === "me" && meAv() || icon(ic, 24), h("span", {}, label));
	return h("nav", {
		class: `tabbar${auto ? " auto" : ""}`,
		"aria-label": t("tab.nav")
	}, journey ? btn("read", "sprout", t("tab.path"), () => {
		if (location.hash !== "#/learn") location.hash = "#/learn";
	}) : btn("read", "book", t("tab.read"), on.read ?? (() => playerActive() ? followAlong() : goMushaf())), btn("goals", "target", t("tab.goals"), () => {
		if (location.hash !== "#/goals") location.hash = "#/goals";
	}), h("button", {
		class: `tab-btn create tab-fab${active === "create" ? " on" : ""}`,
		"aria-current": active === "create" ? "page" : false,
		onclick: () => {
			haptic(12);
			openCreate();
		}
	}, h("span", { class: "fab-disc" }, icon("plus", 28)), h("span", {}, t("tab.create"))), btn("ranks", "trophy", t("tab.ranks"), () => {
		if (location.hash !== "#/ranks") location.hash = "#/ranks";
	}), btn("me", "me", t("tab.me"), () => {
		if (location.hash !== "#/me") location.hash = "#/me";
	}));
}
/** Create opens the full studio at once (owner request 2026-11-19, no quick-reel step): today's ayah with
*  its recitation and a nature video from Pixabay already in place (src/data/starter.ts). Other ayat,
*  drafts and the mushaf selection are one tap away inside the studio's top bar. */
async function openCreate() {
	const daily = await todaysAyah().catch(() => null);
	const [s, a, b] = daily ? [
		daily.s,
		daily.from,
		daily.to
	] : [
		1,
		1,
		7
	];
	try {
		sessionStorage.setItem("reelFresh", "1");
	} catch {}
	location.hash = `#/reel/${s}/${a}-${b}`;
}
/** After "Pick ayat": say how to select, near where the user will do it. */
var pickHint = () => toast(t("create.pickHint"));
//#endregion
export { tabBar as a, pickHint as i, hopKept as n, takeTabIntent as o, openCreate as r, goMushaf as t };
