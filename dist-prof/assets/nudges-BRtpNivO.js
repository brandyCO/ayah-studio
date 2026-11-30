const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./esm-BL2EH6AX.js","./preload-helper-pLTTlFDv.js","./dist-5ubE-ycm.js"])))=>i.map(i=>d[i]);
import { _ as t } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, r as haptic } from "./dom-DKhyu8gd.js";
import { i as isNative } from "./native-CXvNFce-.js";
import { $ as smartReminder, G as todayRec, W as streak, et as dayKey } from "./journey-DH50JNp1.js";
import { M as todayGoals } from "./goals-BgaaXTVt.js";
import { t as goalLabel } from "./goalName-Bwbr9vSu.js";
//#region src/ui/nudges.ts
var RISK_TIMES = [
	"auto",
	"18:00",
	"19:00",
	"20:00",
	"21:00",
	"22:00"
];
var DEFAULTS = {
	goal: true,
	all: true,
	risk: true,
	riskAt: "auto",
	freeze: true
};
var CAP = 2;
var RISK_IDS = Array.from({ length: 7 }, (_, i) => 3400 + i);
var NOW_ID = 3200;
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
function nudgeSettings() {
	const v = read("nudges", {});
	const out = { ...DEFAULTS };
	for (const k of [
		"goal",
		"all",
		"risk",
		"freeze"
	]) if (typeof v[k] === "boolean") out[k] = v[k];
	if (RISK_TIMES.includes(v.riskAt)) out.riskAt = v.riskAt;
	return out;
}
function setNudgeSettings(s) {
	write("nudges", s);
	scheduleRisk();
}
var said = () => {
	const v = read("nudgeSaid", null);
	return v && v.day === dayKey() ? v : {
		day: dayKey(),
		ids: [],
		sent: 0
	};
};
var quiet = (d = /* @__PURE__ */ new Date()) => d.getHours() >= 22 || d.getHours() < 6;
var busyScreen = () => /^#\/(reel|kids|me)(\/|$)/.test(location.hash) || !!document.querySelector("dialog[open], .cel");
/** Called after every rewards check: says what became true since the last look. */
function checkNudges() {
	const s = nudgeSettings();
	const st = said();
	const list = todayGoals();
	const met = list.filter((g) => g.done >= g.target);
	const fresh = met.filter((g) => !st.ids.includes(g.id));
	const allNow = list.length > 1 && met.length === list.length && !st.ids.includes("all");
	let msg = null;
	if (allNow && s.all) msg = {
		title: t("nudge.allTitle"),
		body: t("nudge.allBody")
	};
	else if (fresh.length && s.goal) {
		const n = streak().days;
		msg = {
			title: t("nudge.goalTitle", { goal: goalLabel(fresh[0]) }),
			body: n > 1 ? t("nudge.goalBodyN", { n }) : t("nudge.goalBody")
		};
	}
	const fz = streak().freeze.day;
	const fzMsg = fz && s.freeze && !read("nudgeFreeze", []).includes(fz) && fz >= dayKey(/* @__PURE__ */ new Date(Date.now() - 2592e5)) ? {
		title: t("nudge.freezeTitle", { n: streak().days }),
		body: t("nudge.freezeBody")
	} : null;
	const first = !localStorage.getItem("nudgeSaid");
	if (!fresh.length && !allNow && !fzMsg && !first) return;
	st.ids.push(...fresh.map((g) => g.id), ...allNow ? ["all"] : []);
	if (fzMsg) write("nudgeFreeze", [...read("nudgeFreeze", []), fz].slice(-8));
	if (first) {
		write("nudgeSaid", st);
		return;
	}
	if (msg && !allNow) {
		if (!document.hidden) tabTick();
		msg = null;
	}
	const say = msg ?? fzMsg;
	if (!say) {
		write("nudgeSaid", st);
		return;
	}
	if (document.hidden) {
		if (isNative() && st.sent < CAP && !quiet() && say !== fzMsg) {
			st.sent++;
			notifyNow(say.title, say.body);
		}
	} else if (!busyScreen()) banner(say.title, say.body);
	write("nudgeSaid", st);
}
async function notifyNow(title, body) {
	try {
		const { LocalNotifications } = await __vitePreload(async () => {
			const { LocalNotifications } = await import("./esm-BL2EH6AX.js");
			return { LocalNotifications };
		}, __vite__mapDeps([0,1,2]), import.meta.url);
		if ((await LocalNotifications.checkPermissions()).display !== "granted") return;
		await LocalNotifications.schedule({ notifications: [{
			id: NOW_ID,
			title,
			body,
			smallIcon: "ic_stat_crescent",
			schedule: {
				at: new Date(Date.now() + 400),
				allowWhileIdle: true
			},
			extra: {
				hash: "#/me/goals",
				focus: "claim"
			}
		}] });
	} catch {}
}
/** A goal met: the Goals tab gives a small check and a soft tap, nothing more. */
function tabTick() {
	const me = [...document.querySelectorAll(".tab-btn.goals")].find((b) => b.getClientRects().length);
	if (!me || busyScreen()) return;
	me.classList.remove("ticked");
	me.offsetWidth;
	me.classList.add("ticked");
	haptic(6);
	setTimeout(() => me.classList.remove("ticked"), 1600);
}
/** The in-app note: slides down from the top, stays ~4 s, tap → Me. Never over a dialog. */
function banner(title, body) {
	if (document.documentElement.classList.contains("calm")) return;
	document.querySelector(".nudge")?.remove();
	const el = h("a", {
		class: "nudge",
		href: "#/me/goals",
		role: "status",
		onclick: () => {
			focusClaim();
			el.remove();
		}
	}, h("span", {
		class: "nudge-spark",
		"aria-hidden": "true"
	}), h("span", { class: "nudge-txt" }, h("b", {}, title), h("span", {}, body)), h("span", { class: "nudge-go" }, t("nudge.open")));
	document.body.append(el);
	haptic(12);
	requestAnimationFrame(() => el.classList.add("show"));
	const hide = () => {
		el.classList.remove("show");
		window.removeEventListener("hashchange", hide);
		setTimeout(() => el.remove(), 400);
	};
	window.addEventListener("hashchange", hide);
	let tm = window.setTimeout(hide, 4200);
	el.addEventListener("pointerenter", () => clearTimeout(tm));
	el.addEventListener("pointerleave", () => {
		tm = window.setTimeout(hide, 1800);
	});
}
var riskTimer = 0;
function scheduleRiskSoon() {
	clearTimeout(riskTimer);
	riskTimer = window.setTimeout(() => void scheduleRisk(), 1500);
}
async function scheduleRisk() {
	if (!isNative()) return;
	try {
		const { LocalNotifications } = await __vitePreload(async () => {
			const { LocalNotifications } = await import("./esm-BL2EH6AX.js");
			return { LocalNotifications };
		}, __vite__mapDeps([0,1,2]), import.meta.url);
		await LocalNotifications.cancel({ notifications: RISK_IDS.map((id) => ({ id })) });
		const s = nudgeSettings();
		const k = streak();
		if (!s.risk || k.best < 1 && k.days < 1) return;
		if ((await LocalNotifications.checkPermissions()).display !== "granted") return;
		const smart = s.riskAt === "auto" ? smartReminder() : null;
		const [hh, mm] = smart ? [smart.h, smart.m] : s.riskAt.split(":").map(Number);
		const now = /* @__PURE__ */ new Date();
		const lit = !!todayRec().f;
		const list = [];
		for (let i = 0; i < 7; i++) {
			const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, hh, mm);
			if (i === 0 && (lit || at.getTime() < now.getTime() + 6e4)) continue;
			const days = i === 0 ? k.days : i === 1 && lit ? k.days : 0;
			list.push({
				id: RISK_IDS[i],
				smallIcon: "ic_stat_crescent",
				title: days > 1 ? t("nudge.riskTitleN", { n: days }) : t("nudge.riskTitle"),
				body: t(smart?.learned ? "nudge.riskBodyUsual" : "nudge.riskBody"),
				schedule: {
					at,
					allowWhileIdle: true
				},
				extra: { hash: "#/me/streak" }
			});
		}
		if (list.length) await LocalNotifications.schedule({ notifications: list });
	} catch {}
}
/** App start (Android): keep the evening reminder in step. */
/** Me opens with the waiting Claim in view (read once by Me). */
var focusClaim = () => {
	try {
		sessionStorage.setItem("meFocus", "claim");
	} catch {}
};
function initNudges() {
	if (!isNative()) return;
	scheduleRisk();
	window.addEventListener("journey-changed", scheduleRiskSoon);
	document.addEventListener("visibilitychange", () => {
		if (!document.hidden) scheduleRiskSoon();
	});
}
/** After the first Claim (Android): asks once whether goal notes may come as notifications. */
async function maybeAskNudges() {
	if (!isNative() || read("nudgeAsked", false)) return;
	write("nudgeAsked", true);
	const { LocalNotifications } = await __vitePreload(async () => {
		const { LocalNotifications } = await import("./esm-BL2EH6AX.js");
		return { LocalNotifications };
	}, __vite__mapDeps([0,1,2]), import.meta.url);
	if ((await LocalNotifications.checkPermissions()).display === "granted") return void scheduleRisk();
	const d = h("dialog", { class: "sheet nudge-ask" }, h("div", {
		class: "nudge-ask-art",
		"aria-hidden": "true"
	}), h("h2", {}, t("nudge.askTitle")), h("p", { class: "muted" }, t("nudge.askBody")), h("div", { class: "nudge-ask-row" }, h("button", {
		class: "chip",
		onclick: () => d.close()
	}, t("nudge.notNow")), h("button", {
		class: "primary brand-btn",
		onclick: async () => {
			d.close();
			if ((await LocalNotifications.requestPermissions()).display === "granted") scheduleRisk();
		}
	}, t("nudge.yes"))));
	d.addEventListener("close", () => d.remove());
	document.body.append(d);
	d.showModal();
}
//#endregion
export { maybeAskNudges as a, scheduleRiskSoon as c, initNudges as i, setNudgeSettings as l, banner as n, nudgeSettings as o, checkNudges as r, scheduleRisk as s, RISK_TIMES as t };
