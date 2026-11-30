const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./adhkar-vP9ak4ai.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./dom-DKhyu8gd.js","./quran-B448pIRj.js","./translations-B1_eCan4.js","./prefs-Dousdwez.js","./journey-DH50JNp1.js","./config-CTbKjme1.js","./adhkar-B2NQLVw5.js","./goals-BgaaXTVt.js","./rankDay-DEGU64ki.js","./duas-CpfHGyv3.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./adhkar-BOP7zSGM.js","./chest-BTJAliGK.js","./theme-k6MlSVrf.js","./dist-5ubE-ycm.js","./flat-G2nwEkfk.js","./roomHQ-aNJMU2Yd.js","./chest-Bj_KfdK1.css","./adhkar-DiNf7tK2.css","./pact-mQpIutv6.js","./icons-YSrudWjy.js","./native-CXvNFce-.js","./auth-DVcxtb_2.js","./net-DhTU2aO1.js","./tabs-C8ZWIKu0.js","./daily-GYgda20i.js","./playerHub-CXBNGFz8.js","./ranks-BuLb7hfF.js","./pacts-CQENAbWk.js","./rankAvatars-CpXZPCtb.js","./figure-DfeiMjwb.js","./deco-Tz15L_CX.js","./deco-1QrA-KBl.css","./account-eEMAHJtF.js","./sync-Xh4JtjJP.js","./bookmarks-DzGder6D.js","./drafts-BJH7ZU4O.js","./db-DtrGoKOh.js","./reflections-D7XloZq0.js","./appleLogo-BQ3g8FxH.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, r as haptic } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { G as todayRec } from "./journey-DH50JNp1.js";
import { o as finishedIds } from "./adhkar-B2NQLVw5.js";
import { a as momentKey, c as prayerNow, i as loadDuas, o as momentList } from "./duas-CpfHGyv3.js";
import { c as popIn } from "./juice-yzn13Wje.js";
import { t as akt } from "./adhkar-BOP7zSGM.js";
//#region src/ui/dayLanterns.ts
var STOPS = [
	{
		m: "wake",
		label: "du.title.wake"
	},
	...[
		"fajr",
		"dhuhr",
		"asr",
		"maghrib",
		"isha"
	].map((p) => ({
		m: "salah",
		p,
		label: `du.p.${p}`
	})),
	{
		m: "sleep",
		label: "du.title.sleep"
	}
];
var SHORT = {
	wake: "du.short.wake",
	sleep: "du.short.sleep"
};
var all = null;
var pactBox = h("div", { class: "bp" });
var pactAt = 0;
var seen = /* @__PURE__ */ new Set();
var lanternSvg = () => {
	const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
	s.setAttribute("viewBox", "0 0 32 48");
	s.setAttribute("aria-hidden", "true");
	s.innerHTML = "<path class=\"dl-hook\" d=\"M16 1v5\"/><rect class=\"dl-cap\" x=\"10\" y=\"6\" width=\"12\" height=\"4\" rx=\"2\"/><path class=\"dl-body\" d=\"M9 12h14c3 6 3 18 0 24H9c-3-6-3-18 0-24z\"/><path class=\"dl-ribs\" d=\"M16 12v24M12 12c-1.6 7-1.6 17 0 24M20 12c1.6 7 1.6 17 0 24\"/><ellipse class=\"dl-flame\" cx=\"16\" cy=\"25\" rx=\"3.4\" ry=\"5\"/><rect class=\"dl-cap\" x=\"11\" y=\"36\" width=\"10\" height=\"3.5\" rx=\"1.7\"/>";
	return s;
};
/** Fills `slot` with today's string (and keeps it up to date when called again). */
async function paintDayLanterns(slot) {
	try {
		all ??= await loadDuas();
	} catch {
		slot.replaceChildren();
		return;
	}
	const data = all;
	const now = await prayerNow();
	const hour = (/* @__PURE__ */ new Date()).getHours();
	const nowStop = hour >= 21 || hour < 3 ? "sleep" : `salah:${now}`;
	const said = todayRec().dm ?? [];
	const done = (st) => {
		if (said.includes(momentKey(st.m, st.p))) return true;
		const list = momentList(data, st.m, st.p);
		const f = new Set(finishedIds(momentKey(st.m, st.p)));
		return list.every((d) => f.has(d.id));
	};
	const lit = STOPS.filter(done).length;
	slot.replaceChildren(h("div", { class: "me-row" }, h("h2", { class: "me-h" }, akt("du.moments")), h("span", { class: "muted small" }, akt("du.lit", {
		n: lit,
		of: STOPS.length
	}))), h("div", {
		class: "dl-string",
		role: "list"
	}, ...STOPS.map((st) => {
		const key = momentKey(st.m, st.p);
		const on = done(st);
		const isNow = !on && key === nowStop;
		const name = akt(SHORT[st.m] ?? st.label);
		const b = h("button", {
			class: `dl-stop${on ? " on" : ""}${isNow ? " now" : ""}`,
			role: "listitem",
			"aria-label": `${akt(st.m === "salah" ? "du.title.salah" : st.label)}${st.p ? ` · ${name}` : ""}${on ? ` · ${akt("du.didIt")}` : ""}`,
			onclick: () => {
				haptic();
				__vitePreload(() => import("./adhkar-vP9ak4ai.js").then((x) => x.openDuas(st.m, st.p)), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23]), import.meta.url);
			}
		}, lanternSvg(), h("span", { class: "dl-name" }, name));
		if (on && !seen.has(key)) {
			seen.add(key);
			if (slot.isConnected && slot.dataset.ready) requestAnimationFrame(() => popIn(b.firstElementChild, {
				stiffness: 380,
				damping: 11
			}));
		}
		return b;
	})), h("div", { class: "dl-acts" }, h("button", {
		class: "chip dl-adhan",
		onclick: () => {
			haptic();
			__vitePreload(() => import("./adhkar-vP9ak4ai.js").then((x) => x.openDuas("adhan")), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23]), import.meta.url);
		}
	}, icon("mosque", 18), akt("du.title.adhan")), pactBox));
	slot.dataset.ready = "1";
	if (Date.now() - pactAt > 6e4) {
		pactAt = Date.now();
		__vitePreload(() => import("./pact-mQpIutv6.js").then((m) => m.paintPacts(pactBox)), __vite__mapDeps([24,2,3,1,25,26,19,8,27,28,29,6,30,31,32,33,7,12,16,17,18,20,21,22,34,35,36,37,38,39,40,41,42,43,44]), import.meta.url);
	}
}
/** The goal's button: the moment whose time it is, if it is still unlit, else the first unlit one. */
async function openNextMoment() {
	const now = await prayerNow();
	const hour = (/* @__PURE__ */ new Date()).getHours();
	const said = todayRec().dm ?? [];
	const lit = (st) => said.includes(momentKey(st.m, st.p));
	const cur = STOPS.find((st) => hour >= 21 || hour < 3 ? st.m === "sleep" : st.p === now);
	const st = cur && !lit(cur) ? cur : STOPS.find((x) => !lit(x)) ?? cur ?? STOPS[0];
	const { openDuas } = await __vitePreload(async () => {
		const { openDuas } = await import("./adhkar-vP9ak4ai.js");
		return { openDuas };
	}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23]), import.meta.url);
	await openDuas(st.m, st.p);
}
//#endregion
export { openNextMoment, paintDayLanterns };
