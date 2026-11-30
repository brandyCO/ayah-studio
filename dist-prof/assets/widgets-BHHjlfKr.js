const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./esm-BL2EH6AX.js","./preload-helper-pLTTlFDv.js","./dist-5ubE-ycm.js","./prayerAlerts-BXcBwjh6.js","./prayerAlerts-CauQQZJq.js","./i18n-BgKUMknB.js","./native-CXvNFce-.js","./config-CTbKjme1.js","./journey-DH50JNp1.js","./prefs-Dousdwez.js","./prayer-BW3a7PGE.js","./location-BG8lF0Hi.js","./adhkar-BOP7zSGM.js","./notifyChannels-DuJsYG9G.js"])))=>i.map(i=>d[i]);
import { _ as t, f as locale } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { c as registerPlugin } from "./dist-5ubE-ycm.js";
import { i as isNative } from "./native-CXvNFce-.js";
import { o as rewardPalette } from "./theme-k6MlSVrf.js";
import { G as todayRec, W as streak, et as dayKey, s as addDhikr } from "./journey-DH50JNp1.js";
import { r as DHIKR, w as goals } from "./goals-BgaaXTVt.js";
import { n as PRAYERS, o as prayerDay, s as prayerSettings } from "./prayer-BW3a7PGE.js";
import { t as akt } from "./adhkar-BOP7zSGM.js";
import { t as mpt } from "./mePages-hbQijp1w.js";
//#region src/ui/widgets.ts
var Widgets = registerPlugin("Widgets");
var WIDGETS = [
	"streak",
	"tasbih",
	"prayer",
	"duas",
	"daily",
	"mine"
];
var NONE = {
	canPin: false,
	on: {
		streak: 0,
		tasbih: 0,
		prayer: 0,
		duas: 0,
		daily: 0,
		mine: 0
	}
};
/** Which widgets are on the home screen (Android); web: none, and none can be added. */
async function widgetStatus() {
	if (!isNative()) return NONE;
	try {
		const r = await Widgets.status();
		return {
			canPin: !!r.canPin,
			on: {
				...NONE.on,
				...r.on
			}
		};
	} catch {
		return NONE;
	}
}
/** Asks the launcher to place a widget; false when it cannot (the page then shows the steps). */
async function pinWidget(kind) {
	if (!isNative()) return false;
	try {
		syncWidgets(true);
		return (await Widgets.pin({ kind })).ok;
	} catch {
		return false;
	}
}
async function data() {
	const s = streak();
	const ps = prayerSettings();
	const days = [];
	const now = /* @__PURE__ */ new Date();
	for (let i = 0; i < 14; i++) {
		const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
		const times = await prayerDay(date, ps);
		if (!times) break;
		days.push({
			d: dayKey(date),
			t: times.map((x) => x.getTime())
		});
	}
	const g = goals();
	const str = (k) => t(k);
	const hist = {};
	for (const w of [...streak(/* @__PURE__ */ new Date(Date.now() - 6048e5)).week, ...s.week]) if (w.state === "lit" || w.state === "frozen" || w.state === "revived") hist[w.day] = w.state;
	const narrow = new Intl.DateTimeFormat(locale(), { weekday: "narrow" });
	const letters = Array.from({ length: 7 }, (_, i) => narrow.format(new Date(2026, 0, 3 + i)));
	return {
		streak: {
			days: s.days,
			lit: s.litToday,
			today: dayKey(),
			weeks: s.weeks,
			freeze: s.freeze.free,
			week: s.week.map((w) => w.state),
			hist,
			best: s.best
		},
		theme: widgetTheme(),
		prayers: {
			days,
			names: PRAYERS.map((p) => str(`pr.${p}`)),
			place: ps.lat !== null ? `${ps.lat.toFixed(2)}, ${ps.lng.toFixed(2)}` : ""
		},
		dhikr: DHIKR.map((d) => ({
			id: d.id,
			ar: d.ar,
			en: str(d.key),
			target: g.dhikr[d.id] || 33
		})),
		lockScreen: ps.lockScreen && days.length > 0,
		dhikrDay: dayKey(),
		dhikrToday: { ...todayRec().dk ?? {} },
		strings: {
			dayStreak: str("w.dayStreak"),
			litToday: str("w.litToday"),
			openToday: str("w.openToday"),
			start: str("w.start"),
			weeks: str("w.weeks"),
			next: str("w.next"),
			noLocation: str("w.noLocation"),
			tapToCount: str("w.tapToCount"),
			prayerChannel: str("w.prayerChannel"),
			letters: letters.join("|"),
			best: str("w.best"),
			streakHead: str("w.streakHead"),
			todayAyah: str("wg.dailyHead"),
			inLeft: mpt("mp.inLeft")
		},
		duas: {
			day: dayKey(),
			lit: [...todayRec().dm ?? []],
			names: [
				"du.short.wake",
				"du.p.fajr",
				"du.p.dhuhr",
				"du.p.asr",
				"du.p.maghrib",
				"du.p.isha",
				"du.short.sleep"
			].map((k) => akt(k)),
			title: akt("du.moments"),
			of: akt("du.lit")
		}
	};
}
var timer = 0;
/** Hands the widgets fresh data (debounced). */
function syncWidgets(now = false) {
	if (!isNative()) return;
	clearTimeout(timer);
	timer = window.setTimeout(() => void data().then((d) => Widgets.update(d)).catch(() => {}), now ? 0 : 1500);
}
/** Counts made on the tasbih widget since the app last looked → today's (or that day's) journey. */
async function pullTasbih() {
	try {
		const { counts } = await Widgets.takeTasbih();
		for (const [day, byId] of Object.entries(counts ?? {})) {
			const [y, m, d] = day.split("-").map(Number);
			const at = new Date(y, m - 1, d, 12);
			for (const [id, n] of Object.entries(byId)) if (n > 0 && DHIKR.some((x) => x.id === id)) addDhikr(id, n, at);
		}
	} catch {}
}
var REMINDER_TIMES = [
	"06:30",
	"09:00",
	"13:00",
	"17:00",
	"21:00"
];
var REMIND_IDS = REMINDER_TIMES.map((_, i) => 3e3 + i);
function dhikrReminders() {
	try {
		const v = JSON.parse(localStorage.getItem("dhikrReminders") ?? "[]");
		return Array.isArray(v) ? v.filter((x) => REMINDER_TIMES.includes(x)) : [];
	} catch {
		return [];
	}
}
/** Saves the reminder times and schedules them (daily). False when notifications are not allowed. */
async function setDhikrReminders(times, ask = true) {
	try {
		localStorage.setItem("dhikrReminders", JSON.stringify(times));
	} catch {}
	if (!isNative()) return true;
	const { LocalNotifications } = await __vitePreload(async () => {
		const { LocalNotifications } = await import("./esm-BL2EH6AX.js");
		return { LocalNotifications };
	}, __vite__mapDeps([0,1,2]), import.meta.url);
	await LocalNotifications.cancel({ notifications: REMIND_IDS.map((id) => ({ id })) });
	if (!times.length) return true;
	let p = await LocalNotifications.checkPermissions();
	if (p.display !== "granted" && ask) p = await LocalNotifications.requestPermissions();
	if (p.display !== "granted") return false;
	await LocalNotifications.schedule({ notifications: times.map((time) => {
		const [hour, minute] = time.split(":").map(Number);
		return {
			id: REMIND_IDS[REMINDER_TIMES.indexOf(time)],
			title: t("rem.title"),
			body: t("rem.body"),
			smallIcon: "ic_stat_crescent",
			schedule: {
				on: {
					hour,
					minute
				},
				allowWhileIdle: true
			},
			extra: { hash: "#/me/tasbih" }
		};
	}) });
	return true;
}
/** Asks Android to allow notifications (the lock-screen prayer line needs it). */
async function allowNotifications() {
	if (!isNative()) return false;
	const { LocalNotifications } = await __vitePreload(async () => {
		const { LocalNotifications } = await import("./esm-BL2EH6AX.js");
		return { LocalNotifications };
	}, __vite__mapDeps([0,1,2]), import.meta.url);
	let p = await LocalNotifications.checkPermissions();
	if (p.display !== "granted") p = await LocalNotifications.requestPermissions();
	return p.display === "granted";
}
/** Android app start: pull widget counts, keep the widgets in step from now on. */
function initWidgets() {
	if (!isNative()) return;
	__vitePreload(() => import("./prayerAlerts-BXcBwjh6.js").then((m) => m.initPrayerAlerts()), __vite__mapDeps([3,4,5,1,6,2,7,8,9,10,11,12]), import.meta.url);
	const times = dhikrReminders();
	if (times.length) setDhikrReminders(times, false).catch(() => {});
	__vitePreload(() => import("./notifyChannels-DuJsYG9G.js").then((m) => m.nameChannels()), __vite__mapDeps([13,5,1]), import.meta.url);
	const refresh = () => void pullTasbih().then(() => syncWidgets(true));
	refresh();
	document.addEventListener("visibilitychange", () => {
		if (!document.hidden) refresh();
	});
	for (const ev of [
		"journey-changed",
		"prayer-changed",
		"readlog-changed",
		"theme-changed"
	]) window.addEventListener(ev, () => syncWidgets());
}
/** The theme colours for the widgets (hex): the flame, the week's checks, the glow and the night. */
function widgetTheme() {
	const p = rewardPalette();
	const hsl = (hue, sat, l) => {
		const a = sat / 100 * Math.min(l / 100, 1 - l / 100);
		const f = (n) => {
			const k = (n + hue / 30) % 12;
			const c = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
			return Math.round(255 * c).toString(16).padStart(2, "0");
		};
		return `#${f(0)}${f(8)}${f(4)}`;
	};
	return {
		deep: p.deep,
		deep2: p.deep2,
		n1: p.n1,
		n2: p.n2,
		n3: p.n3,
		hi: p.hi,
		core: p.core,
		night: hsl(p.hue, 55, 13),
		night2: hsl(p.hue, 40, 7),
		night3: hsl(p.hue, 35, 4)
	};
}
//#endregion
export { initWidgets as a, syncWidgets as c, dhikrReminders as i, widgetStatus as l, WIDGETS as n, pinWidget as o, allowNotifications as r, setDhikrReminders as s, REMINDER_TIMES as t, widgetTheme as u };
