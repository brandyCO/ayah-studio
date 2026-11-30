const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./garden-CLFGDlSj.js","./garden-gyDagufg.js","./preload-helper-pLTTlFDv.js","./auth-DVcxtb_2.js","./config-CTbKjme1.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./i18n-BgKUMknB.js","./dist-5ubE-ycm.js","./journey-DH50JNp1.js","./prefs-Dousdwez.js","./xp-BOyuWyKB.js","./xp-BAT43tP9.js","./levelLook-CYc9RmwQ.js","./levelLook-B_GWwOBZ.js","./dom-DKhyu8gd.js","./levelLook-BZFZ2FDk.css","./tabs-DS6k9DWr.js","./tabs-C8ZWIKu0.js","./icons-YSrudWjy.js","./daily-GYgda20i.js","./playerHub-CXBNGFz8.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, r as haptic } from "./dom-DKhyu8gd.js";
import { t as account } from "./auth-DVcxtb_2.js";
import { S as earnedBadges, o as addDays, p as allDays } from "./journey-DH50JNp1.js";
import { t as fe } from "./front-BN6Y0dwF.js";
import { c as popIn, f as squash, l as reduced, o as noor } from "./juice-yzn13Wje.js";
import { n as sfx } from "./sfx-Feq6cbZ7.js";
import { t as actor } from "./actor-CKGU5Uxr.js";
//#region src/ui/comeback.ts
var AWAY_DAYS = 3;
var dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
var get = (k) => {
	try {
		return localStorage.getItem(k);
	} catch {
		return null;
	}
};
var set = (k, v) => {
	try {
		localStorage.setItem(k, v);
	} catch {}
};
/** Days since the app was last opened before today (null on a first day). */
function daysAway(now = /* @__PURE__ */ new Date()) {
	const today = dayKey(now);
	let last = "";
	for (const [k, d] of Object.entries(allDays())) if (k < today && d.o && k > last) last = k;
	if (!last) return null;
	let n = 0;
	for (let k = last; k < today && n < 400; k = addDays(k, 1)) n++;
	return n;
}
function comebackDue(now = /* @__PURE__ */ new Date()) {
	const away = daysAway(now);
	return away != null && away >= 3 && get("comebackSeen") !== dayKey(now);
}
async function showComeback() {
	const now = /* @__PURE__ */ new Date();
	if (!comebackDue(now)) return;
	if (/^#\/(reel|kids|rc|rb|rf|bp|t)(\/|$)/.test(location.hash) || document.querySelector("dialog[open], .cel")) return;
	set("comebackSeen", dayKey(now));
	const [{ wallet }, { levelOf, myXp }] = await Promise.all([__vitePreload(() => import("./garden-CLFGDlSj.js"), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]), import.meta.url), __vitePreload(() => import("./xp-BOyuWyKB.js"), __vite__mapDeps([11,12,7,2]), import.meta.url)]);
	const light = wallet(), badges = Object.keys(earnedBadges()).length, xp = myXp();
	let name = (get("rankName") || account()?.name || "").trim().split(/\s+/)[0]?.slice(0, 24) ?? "";
	if (name === "Reader") name = "";
	const kept = [
		light > 0 ? h("span", { class: "cb-kept k-light" }, "✦ ", fe("cb.light", { n: light.toLocaleString() })) : "",
		badges > 0 ? h("span", { class: "cb-kept k-badge" }, fe("cb.badges", { n: badges })) : "",
		xp > 0 ? h("span", { class: "cb-kept k-level" }, fe("cb.level", { n: levelOf(xp) })) : ""
	].filter(Boolean);
	const who = actor("cb-actor");
	if (who && xp > 0) {
		const { withLevel } = await __vitePreload(async () => {
			const { withLevel } = await import("./levelLook-CYc9RmwQ.js");
			return { withLevel };
		}, __vite__mapDeps([13,14,15,7,2,12,16]), import.meta.url);
		withLevel(who.el, levelOf(xp));
	}
	const light2 = who ? null : noor("cb-noor");
	const stage = h("div", {
		class: "cb-stage",
		"aria-hidden": "true"
	}, h("span", { class: "cb-glow" }), who?.el ?? light2.el, h("span", { class: "cb-hill" }));
	const go = h("button", {
		class: "primary brand-btn cb-go",
		onclick: () => {
			haptic(12);
			dialog.close();
			__vitePreload(() => import("./tabs-DS6k9DWr.js").then((m) => m.goMushaf()), __vite__mapDeps([17,18,7,2,15,19,10,20,21,3,4,5,6,8]), import.meta.url);
		}
	}, fe("cb.go"));
	const card = h("div", {
		class: "cb-card",
		tabindex: "-1",
		autofocus: true
	}, h("p", { class: "cb-kicker" }, fe("cb.kicker")), h("h2", { class: "cb-title" }, name ? fe("cb.titleName", { name }) : fe("cb.title")), h("p", { class: "cb-body" }, fe("cb.body")), kept.length ? h("div", { class: "cb-kepts" }, ...kept) : "", go, h("p", { class: "cb-sub" }, fe("cb.goSub")), h("button", {
		class: "chip cb-later",
		onclick: () => dialog.close()
	}, fe("cb.later")));
	const dialog = h("dialog", {
		class: "comeback",
		"aria-label": fe("cb.kicker")
	}, h("div", {
		class: "cb-sky",
		"aria-hidden": "true"
	}), h("div", {
		class: "cb-rays",
		"aria-hidden": "true"
	}), stage, card);
	dialog.addEventListener("close", () => dialog.remove());
	window.addEventListener("hashchange", () => dialog.close(), { once: true });
	document.body.append(dialog);
	dialog.showModal();
	if (reduced()) {
		dialog.classList.add("up");
		card.classList.add("in");
		return;
	}
	requestAnimationFrame(() => requestAnimationFrame(() => dialog.classList.add("up")));
	(who?.el ?? light2.el).animate([{ translate: "0 -60vh" }, { translate: "0 0" }], {
		duration: 620,
		delay: 380,
		easing: "cubic-bezier(.5, 0, .9, .5)",
		fill: "backwards"
	});
	setTimeout(() => {
		sfx.pop(2);
		haptic(10);
		if (who) {
			squash(who.el, .22);
			setTimeout(() => {
				who.wave(1800);
				who.face("happy", 2400);
				sfx.shimmer();
			}, 260);
		} else {
			light2.hop(1);
			setTimeout(() => light2.cheer(), 300);
			sfx.shimmer();
		}
	}, 1e3);
	setTimeout(() => {
		card.classList.add("in");
		popIn(card, {
			stiffness: 190,
			damping: 17
		});
		kept.forEach((k, i) => popIn(k, { delay: 220 + i * 110 }));
	}, 1250);
}
//#endregion
export { AWAY_DAYS, comebackDue, daysAway, showComeback };
