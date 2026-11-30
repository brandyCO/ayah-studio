const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./esm-BL2EH6AX.js","./preload-helper-pLTTlFDv.js","./dist-5ubE-ycm.js","./myAyah-CeFZiLQN.js","./myAyah-BCOaVZ6u.js","./bookmarks-DzGder6D.js","./quran-B448pIRj.js","./translations-B1_eCan4.js","./i18n-BgKUMknB.js","./prefs-Dousdwez.js","./daily-GYgda20i.js","./garden-gyDagufg.js","./auth-DVcxtb_2.js","./config-CTbKjme1.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./journey-DH50JNp1.js","./daily-C7wT2Ii8.js","./daily-BS6rJpT2.js","./ayahCards-CknLbmr3.js","./dom-DKhyu8gd.js","./icons-YSrudWjy.js","./ayahCards-CzkZJlWd.css","./widgets-BGvaVcRr.js","./widgets-BHHjlfKr.js","./theme-k6MlSVrf.js","./goals-BgaaXTVt.js","./adhkar-B2NQLVw5.js","./rankDay-DEGU64ki.js","./prayer-BW3a7PGE.js","./location-BG8lF0Hi.js","./adhkar-BOP7zSGM.js","./mePages-hbQijp1w.js","./esm-_2CquNZJ.js"])))=>i.map(i=>d[i]);
import { _ as t, g as surahName, l as lang, x as uiRef } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, u as toast } from "./dom-DKhyu8gd.js";
import { c as registerPlugin } from "./dist-5ubE-ycm.js";
import { a as translationInfo, t as currentTranslation } from "./translations-B1_eCan4.js";
import { o as surahText, s as surahTranslation, t as loadMeta } from "./quran-B448pIRj.js";
import { n as loadDaily, r as pick } from "./daily-GYgda20i.js";
import { i as isNative, n as hasPlugin } from "./native-CXvNFce-.js";
//#region src/ui/morning.ts
var Daily = registerPlugin("Daily");
var IDS = Array.from({ length: 14 }, (_, i) => 2e3 + i);
var DEFAULT = {
	on: false,
	time: "07:30"
};
function morningSettings() {
	try {
		const v = JSON.parse(localStorage.getItem("morningAyah") ?? "null");
		return v && typeof v.on === "boolean" && typeof v.time === "string" && quietOk(v.time) ? {
			on: v.on,
			time: v.time
		} : DEFAULT;
	} catch {
		return DEFAULT;
	}
}
var quietOk = (time) => {
	const m = /^(\d\d):(\d\d)$/.exec(time);
	return !!m && Number(m[1]) >= 6 && Number(m[1]) <= 21 && Number(m[2]) < 60;
};
function setMorning(s) {
	try {
		localStorage.setItem("morningAyah", JSON.stringify(s));
	} catch {}
}
var MINE_DAYS = 14;
var dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
var key = (x) => `${x.s}:${x.from}${x.to > x.from ? `-${x.to}` : ""}`;
/** (Re)schedules the next 14 mornings; returns false if notifications are not allowed. */
async function scheduleMorning() {
	if (!isNative()) return true;
	const { LocalNotifications } = await __vitePreload(async () => {
		const { LocalNotifications } = await import("./esm-BL2EH6AX.js");
		return { LocalNotifications };
	}, __vite__mapDeps([0,1,2]), import.meta.url);
	await LocalNotifications.cancel({ notifications: IDS.map((id) => ({ id })) });
	const st = morningSettings();
	if (!st.on) return true;
	let p = await LocalNotifications.checkPermissions();
	if (p.display !== "granted") p = await LocalNotifications.requestPermissions();
	if (p.display !== "granted") return false;
	const [d, meta] = await Promise.all([loadDaily(), loadMeta()]);
	const info = translationInfo(currentTranslation());
	const [hh, mm] = st.time.split(":").map(Number);
	const now = /* @__PURE__ */ new Date();
	const list = [];
	for (let k = 0; k < 15 && list.length < IDS.length; k++) {
		const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + k, hh, mm);
		if (at.getTime() < Date.now() + 6e4) continue;
		const x = pick(d, at);
		const ar = lang() === "ar" ? await surahText(x.s).catch(() => null) : null;
		const tr = ar ? null : await surahTranslation(x.s, info.id).catch(() => null);
		const body = ar ? ar.slice(x.from - 1, x.to).join(" ") : tr ? tr.slice(x.from - 1, x.to).join(" ") : x.en;
		list.push({
			id: IDS[list.length],
			title: t("today.ayah", { ref: uiRef(meta[x.s - 1], x.from, x.to) }),
			body,
			largeBody: body,
			smallIcon: "ic_stat_crescent",
			schedule: {
				at,
				allowWhileIdle: true
			},
			extra: { hash: `#/s/${x.s}/${x.from}` }
		});
	}
	await LocalNotifications.schedule({ notifications: list });
	return true;
}
/** The daily ayah widget's text: the Arabic (drawn by the app in the Quran font) or the translation. */
function dailyWidgetLang() {
	try {
		return localStorage.getItem("dailyWidgetLang") === "ar" ? "ar" : "tr";
	} catch {
		return "tr";
	}
}
function setDailyWidgetLang(v) {
	try {
		localStorage.setItem("dailyWidgetLang", v);
	} catch {}
	if (hasPlugin("Daily")) storeWidgetTexts().catch((e) => console.warn("Widget texts not stored", e));
}
var AR_DAYS = 21;
/** The ayat as a white picture (transparent background) in the KFGQPC font: the widget cannot use the
*  app's Quran font, and the Quran is never drawn in a system font. Wrapped only between words, never
*  cut (rule 1); the widget tints it and scales it to fit. */
async function arabicPicture(text) {
	const W = 960;
	const font = (px) => `${px}px UthmanicHafs`;
	await document.fonts.load(font(60), text).catch(() => {});
	const c = document.createElement("canvas");
	const ctx = c.getContext("2d");
	const words = text.split(" ");
	const wrap = (px) => {
		ctx.font = font(px);
		const lines = [];
		let cur = "";
		for (const w of words) {
			const next = cur ? `${cur} ${w}` : w;
			if (cur && ctx.measureText(next).width > W) {
				lines.push(cur);
				cur = w;
			} else cur = next;
		}
		if (cur) lines.push(cur);
		return lines;
	};
	let px = 64;
	let lines = wrap(px);
	while (px > 30 && lines.length * px * 1.75 > 470) lines = wrap(--px);
	const lh = Math.round(px * 1.75);
	c.width = W;
	c.height = lines.length * lh + Math.round(px * .6);
	ctx.font = font(px);
	ctx.direction = "rtl";
	ctx.textAlign = "center";
	ctx.textBaseline = "alphabetic";
	ctx.fillStyle = "#fff";
	lines.forEach((l, i) => ctx.fillText(l, W / 2, i * lh + Math.round(px * 1.3)));
	return c.toDataURL("image/png").split(",")[1];
}
/** The widget shows the chosen translation, or the Arabic as pictures: hand it the whole list. */
async function storeWidgetTexts() {
	const [d, meta] = await Promise.all([loadDaily(), loadMeta()]);
	const info = translationInfo(currentTranslation());
	const lang = dailyWidgetLang();
	const texts = {};
	const names = {};
	for (const x of d.items) {
		const tr = await surahTranslation(x.s, info.id);
		texts[key(x)] = tr.slice(x.from - 1, x.to).join(" ");
		names[String(x.s)] = surahName(meta[x.s - 1]);
	}
	const images = {};
	const now = /* @__PURE__ */ new Date();
	const dayAt = (i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
	if (lang === "ar") for (let i = 0; i < AR_DAYS; i++) {
		const x = pick(d, dayAt(i));
		if (images[key(x)]) continue;
		const ar = await surahText(x.s);
		images[key(x)] = await arabicPicture(ar.slice(x.from - 1, x.to).join(" "));
	}
	const [{ myAyah }, { dyt }, { whyLine }] = await Promise.all([
		__vitePreload(() => import("./myAyah-CeFZiLQN.js"), __vite__mapDeps([3,4,5,6,7,8,1,9,10,11,12,13,14,15,2,16]), import.meta.url),
		__vitePreload(() => import("./daily-C7wT2Ii8.js"), __vite__mapDeps([17,18,8,1]), import.meta.url),
		__vitePreload(() => import("./ayahCards-CknLbmr3.js"), __vite__mapDeps([19,8,1,20,21,7,9,6,10,15,2,13,4,5,11,12,14,16,18,22]), import.meta.url)
	]);
	const mine = {};
	for (let i = 0; i < MINE_DAYS; i++) {
		const date = dayAt(i);
		const m = await myAyah(date, pick(d, date));
		const k = `${m.s}:${m.a}`;
		const tr = await surahTranslation(m.s, info.id);
		mine[dayKey(date)] = {
			key: k,
			ref: `${surahName(meta[m.s - 1])} · ${m.s}:${m.a}`,
			text: tr[m.a - 1],
			why: whyLine(meta, m),
			hash: `#/s/${m.s}/${m.a}`
		};
		if (lang === "ar" && !images[k]) images[k] = await arabicPicture((await surahText(m.s))[m.a - 1]);
	}
	const today = {};
	for (let i = 0; i < AR_DAYS; i++) {
		const x = pick(d, dayAt(i));
		today[dayKey(dayAt(i))] = {
			key: key(x),
			ref: `${names[String(x.s)]} · ${x.s}:${x.from}${x.to > x.from ? `–${x.to}` : ""}`,
			text: texts[key(x)],
			credit: info.translator,
			hash: `#/s/${x.s}/${x.from}`
		};
	}
	const { widgetTheme } = await __vitePreload(async () => {
		const { widgetTheme } = await import("./widgets-BGvaVcRr.js");
		return { widgetTheme };
	}, __vite__mapDeps([23,24,8,1,2,15,13,25,9,16,26,27,28,29,30,31,32]), import.meta.url);
	await Daily.store({
		texts,
		names,
		credit: info.translator,
		lang,
		images,
		mine,
		labels: {
			today: dyt("dy.today"),
			mine: dyt("dy.mine")
		},
		today,
		theme: widgetTheme()
	});
}
/** App start (Android): taps on the widget or a notification open the ayah; keep the widget and the
*  mornings in step with the chosen translation. */
async function initDailyNative() {
	if (!isNative()) return;
	const takeHash = () => Daily.takeLaunchHash().then((r) => {
		if (r.hash?.startsWith("#/")) location.hash = r.hash;
	}).catch(() => {});
	await takeHash();
	const { App } = await __vitePreload(async () => {
		const { App } = await import("./esm-_2CquNZJ.js");
		return { App };
	}, __vite__mapDeps([33,1,2]), import.meta.url);
	App.addListener("resume", () => void takeHash());
	const sync = () => {
		if (hasPlugin("Daily")) storeWidgetTexts().catch((e) => console.warn("Widget texts not stored", e));
		scheduleMorning().catch(() => {});
	};
	sync();
	window.addEventListener("translation-changed", sync);
	let synced = Date.now();
	document.addEventListener("visibilitychange", () => {
		if (!document.hidden || Date.now() - synced < 6e5 || !hasPlugin("Daily")) return;
		synced = Date.now();
		storeWidgetTexts().catch((e) => console.warn("Widget texts not stored", e));
	});
}
/** Settings → Morning ayah (Android app): on/off and the time. */
function openMorning() {
	const st = morningSettings();
	const time = h("input", {
		type: "time",
		class: "search",
		value: st.time,
		min: "06:00",
		max: "21:59"
	});
	const save = async (on) => {
		if (!quietOk(time.value)) {
			toast(t("morning.quiet"));
			return;
		}
		setMorning({
			on,
			time: time.value
		});
		if (!await scheduleMorning()) {
			setMorning({
				on: false,
				time: time.value
			});
			toast(t("morning.denied"));
		} else toast(on ? t("morning.onToast", { time: time.value }) : t("morning.offToast"));
		d.close();
	};
	const d = h("dialog", { class: "sheet bottom" }, h("div", { class: "sheet-head" }, h("h2", {}, t("morning.title")), h("button", {
		class: "icon-btn",
		"aria-label": t("common.close"),
		onclick: () => d.close()
	}, "✕")), h("p", { class: "muted small" }, t("morning.note")), h("label", { class: "sub-row" }, h("span", {}, t("morning.time")), time), h("div", { class: "row" }, h("button", {
		class: "primary",
		onclick: () => void save(true)
	}, st.on ? t("morning.save") : t("morning.turnOn")), st.on ? h("button", {
		class: "chip",
		onclick: () => void save(false)
	}, t("morning.turnOff")) : null));
	d.addEventListener("close", () => d.remove());
	document.body.append(d);
	d.showModal();
}
//#endregion
export { scheduleMorning as a, openMorning as i, initDailyNative as n, setDailyWidgetLang as o, morningSettings as r, dailyWidgetLang as t };
