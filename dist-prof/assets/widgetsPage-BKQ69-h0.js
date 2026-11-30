const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./myAyah-CeFZiLQN.js","./myAyah-BCOaVZ6u.js","./bookmarks-DzGder6D.js","./quran-B448pIRj.js","./translations-B1_eCan4.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./prefs-Dousdwez.js","./daily-GYgda20i.js","./garden-gyDagufg.js","./auth-DVcxtb_2.js","./config-CTbKjme1.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./dist-5ubE-ycm.js","./journey-DH50JNp1.js"])))=>i.map(i=>d[i]);
import { _ as t, f as locale, x as uiRef } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, r as haptic, u as toast } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { t as loadMeta } from "./quran-B448pIRj.js";
import { i as todaysAyah } from "./daily-GYgda20i.js";
import { i as isNative } from "./native-CXvNFce-.js";
import { G as todayRec, W as streak } from "./journey-DH50JNp1.js";
import { a as tabBar } from "./tabs-C8ZWIKu0.js";
import { r as DHIKR, w as goals } from "./goals-BgaaXTVt.js";
import { a as nextPrayer, n as PRAYERS } from "./prayer-BW3a7PGE.js";
import { t as dyt } from "./daily-BS6rJpT2.js";
import { n as flameTier, t as flame } from "./flame-KPLhSS4M.js";
import { t as mpt } from "./mePages-hbQijp1w.js";
import { l as widgetStatus, n as WIDGETS, o as pinWidget } from "./widgets-BHHjlfKr.js";
import { o as setDailyWidgetLang, t as dailyWidgetLang } from "./morning-CuowhZLB.js";
//#region src/ui/widgetsPage.ts
var timeFmt = () => new Intl.DateTimeFormat(locale(), {
	hour: "numeric",
	minute: "2-digit"
});
/** A small picture of the widget with today's numbers. */
async function preview(kind) {
	if (kind === "streak") {
		const s = streak();
		return h("div", { class: "wg-pv wg-streak" }, flame(flameTier(s.days, s.litToday), 46, true), h("div", {}, h("b", { class: "wg-big" }, String(s.days)), h("span", { class: "wg-small" }, t("w.dayStreak"))));
	}
	if (kind === "tasbih") {
		const d = DHIKR[0];
		const target = goals().dhikr[d.id] || 33;
		const n = todayRec().dk?.[d.id] ?? 0;
		const f = Math.min(1, n / target);
		return h("div", { class: "wg-pv wg-tasbih" }, h("span", {
			class: "wg-ring",
			style: `--f:${f}`
		}, h("b", {}, String(n))), h("div", {}, h("b", {
			class: "wg-ar",
			lang: "ar",
			dir: "rtl"
		}, d.ar), h("span", { class: "wg-small" }, `${n} / ${target}`)));
	}
	if (kind === "prayer") {
		const nx = await nextPrayer().catch(() => null);
		return h("div", { class: "wg-pv wg-prayer" }, nx ? h("div", {}, h("span", { class: "wg-small" }, t("w.next")), h("b", { class: "wg-big" }, t(`pr.${nx.name}`)), h("span", { class: "wg-small" }, timeFmt().format(nx.at))) : h("div", {}, h("b", {}, t("pr.title")), h("span", { class: "wg-small" }, t("w.noLocation"))), h("div", { class: "wg-dots" }, ...PRAYERS.filter((p) => p !== "sunrise").map((p) => h("i", { class: nx?.name === p ? "on" : "" }))));
	}
	if (kind === "duas") {
		const lit = todayRec().dm?.length ?? 0;
		return h("div", { class: "wg-pv wg-duas" }, h("div", {}, h("span", { class: "wg-small" }, mpt("mp.wgDuas")), h("b", { class: "wg-big" }, `${lit}/7`)), h("div", { class: "wg-lanterns" }, ...Array.from({ length: 7 }, (_, i) => h("i", { class: i < lit ? "on" : "" }))));
	}
	if (kind === "mine") {
		const [meta, d, mod] = await Promise.all([
			loadMeta(),
			todaysAyah(),
			__vitePreload(() => import("./myAyah-CeFZiLQN.js"), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]), import.meta.url)
		]).catch(() => [
			null,
			null,
			null
		]);
		const m = meta && d && mod ? await mod.myAyah(/* @__PURE__ */ new Date(), d).catch(() => null) : null;
		return h("div", { class: "wg-pv wg-daily wg-mine" }, h("div", {}, h("span", { class: "wg-small" }, dyt("dy.mine")), h("b", {}, m && meta ? uiRef(meta[m.s - 1], m.a) : dyt("dy.wgMine"))));
	}
	const item = await todaysAyah().catch(() => null);
	let ref = "";
	if (item) {
		const sm = (await loadMeta().catch(() => null))?.[item.s - 1];
		if (sm) ref = uiRef(sm, item.from, item.to);
	}
	return h("div", { class: "wg-pv wg-daily" }, h("div", {}, h("span", { class: "wg-small" }, t("wg.dailyHead")), h("b", {}, ref || t("wg.daily"))));
}
async function showMeWidgets(root) {
	const body = h("div", {});
	const native = isNative();
	let status = await widgetStatus();
	const cards = await Promise.all(WIDGETS.map(async (kind) => ({
		kind,
		pv: await preview(kind)
	})));
	const steps = () => h("section", { class: "me-card" }, h("h2", { class: "me-h" }, t("wg.byHand")), h("ol", { class: "wg-steps" }, h("li", {}, t("wg.step1")), h("li", {}, t("wg.step2")), h("li", {}, t("wg.step3"))));
	const langChips = () => h("div", { class: "wg-lang" }, h("span", { class: "muted small" }, t("wg.dailyLang")), h("div", { class: "chips" }, ...["ar", "tr"].map((l) => h("button", {
		class: `chip${dailyWidgetLang() === l ? " on" : ""}`,
		onclick: () => {
			haptic();
			setDailyWidgetLang(l);
			paint();
		}
	}, l === "ar" ? t("wg.langAr") : t("wg.langTr")))));
	const paint = () => {
		body.replaceChildren(h("p", { class: "muted wg-intro" }, native ? t("wg.intro") : t("wg.web")), ...cards.map(({ kind, pv }) => {
			const count = status.on[kind] ?? 0;
			return h("section", { class: "me-card wg-card" }, pv, h("div", { class: "wg-text" }, h("h3", {}, kind === "duas" ? mpt("mp.wgDuas") : kind === "mine" ? dyt("dy.wgMine") : kind === "daily" ? dyt("dy.today") : t(`wg.${kind}`)), h("p", { class: "muted small" }, kind === "duas" ? mpt("mp.wgDuasDesc") : kind === "mine" ? dyt("dy.wgMineDesc") : kind === "daily" ? dyt("dy.wgTodayDesc") : t(`wg.${kind}Desc`)), kind === "mine" ? langChips() : "", h("div", { class: "wg-actions" }, count ? h("span", { class: "wg-on" }, `✓ ${t("wg.onHome")}`) : "", native && status.canPin ? h("button", {
				class: `chip${count ? "" : " on"}`,
				onclick: async () => {
					haptic();
					if (!await pinWidget(kind)) toast(t("wg.cannot"));
				}
			}, count ? t("wg.addAnother") : t("wg.add")) : "")));
		}), native && !status.canPin ? steps() : native ? h("p", { class: "muted small wg-intro" }, t("wg.after")) : "");
	};
	paint();
	const onVis = async () => {
		if (document.hidden) return;
		status = await widgetStatus();
		paint();
	};
	document.addEventListener("visibilitychange", onVis);
	const poll = native ? window.setInterval(() => void onVis(), 4e3) : 0;
	root.append(h("header", { class: "topbar" }, h("a", {
		class: "icon-btn back-btn",
		href: "#/me/settings",
		"aria-label": t("me.settings")
	}, icon("back", 22)), h("div", { class: "brand" }, h("h1", {}, t("wg.title")))), body, tabBar("me"));
	return () => {
		document.removeEventListener("visibilitychange", onVis);
		clearInterval(poll);
	};
}
var HINT = "widgetHintOff";
/** The hint card on Me: only in the Android app, while no widget is on the home screen. */
async function widgetHint() {
	if (!isNative()) return null;
	try {
		if (localStorage.getItem(HINT)) return null;
	} catch {}
	const st = await widgetStatus();
	if (!st.canPin || WIDGETS.some((k) => st.on[k] > 0)) return null;
	const s = streak();
	const off = () => {
		try {
			localStorage.setItem(HINT, "1");
		} catch {}
		card.remove();
	};
	const card = h("section", { class: "me-card wg-hint" }, flame(flameTier(Math.max(1, s.days), true), 40, true), h("div", { class: "wg-text" }, h("b", {}, t("wg.hint")), h("div", { class: "wg-actions" }, h("button", {
		class: "chip on",
		onclick: async () => {
			haptic();
			if (await pinWidget("streak")) off();
			else toast(t("wg.cannot"));
		}
	}, t("wg.add")), h("a", {
		class: "chip",
		href: "#/me/widgets"
	}, t("wg.all")))), h("button", {
		class: "icon-btn wg-x",
		"aria-label": t("common.close"),
		onclick: off
	}, "✕"));
	return card;
}
//#endregion
export { widgetHint as n, showMeWidgets as t };
