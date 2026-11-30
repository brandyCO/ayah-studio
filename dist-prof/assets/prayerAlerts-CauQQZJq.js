const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./esm-BL2EH6AX.js","./preload-helper-pLTTlFDv.js","./dist-5ubE-ycm.js","./location-CUqLfDUH.js","./location-BG8lF0Hi.js","./native-CXvNFce-.js","./i18n-BgKUMknB.js","./config-CTbKjme1.js","./duas-DV96Uq99.js","./duas-CpfHGyv3.js","./nudges-01pagEiQ.js","./nudges-BRtpNivO.js","./dom-DKhyu8gd.js","./journey-DH50JNp1.js","./prefs-Dousdwez.js","./goals-BgaaXTVt.js","./adhkar-B2NQLVw5.js","./rankDay-DEGU64ki.js","./goalName-Bwbr9vSu.js","./adhkar-vP9ak4ai.js","./quran-B448pIRj.js","./translations-B1_eCan4.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./adhkar-BOP7zSGM.js","./chest-BTJAliGK.js","./theme-k6MlSVrf.js","./flat-G2nwEkfk.js","./roomHQ-aNJMU2Yd.js","./chest-Bj_KfdK1.css","./adhkar-DiNf7tK2.css"])))=>i.map(i=>d[i]);
import { _ as t, f as locale } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { i as isNative, r as isIOS } from "./native-CXvNFce-.js";
import { G as todayRec } from "./journey-DH50JNp1.js";
import { c as setPrayerSettings, n as PRAYERS, o as prayerDay, s as prayerSettings } from "./prayer-BW3a7PGE.js";
import { t as akt } from "./adhkar-BOP7zSGM.js";
//#region src/ui/prayerAlerts.ts
var ALERT_PRAYERS = [
	"fajr",
	"dhuhr",
	"asr",
	"maghrib",
	"isha"
];
var BEFORE = [
	0,
	5,
	10,
	15,
	30
];
var SOUNDS = [
	"adhan",
	"adhanFull",
	"chime",
	"default",
	"quiet"
];
var DAYS = 10;
var BASE = 3100;
var IDS = Array.from({ length: DAYS * ALERT_PRAYERS.length }, (_, i) => BASE + i);
var DUA_BASE = 3150;
var DUA_IDS = IDS.map((id) => id - BASE + DUA_BASE);
/** Minutes after the prayer time (the adhan is over by then). */
var DUA_AFTER = 4;
var SALAH_BASE = 3500;
var SALAH_IDS = IDS.map((id) => id - BASE + SALAH_BASE);
/** Minutes after the prayer time when the salah is usually over (the wait for the iqamah, then the prayer). */
var SALAH_AFTER = {
	fajr: 25,
	dhuhr: 20,
	asr: 20,
	maghrib: 12,
	isha: 20
};
var OFF = {
	fajr: false,
	dhuhr: false,
	asr: false,
	maghrib: false,
	isha: false
};
function prayerAlerts() {
	const base = {
		on: { ...OFF },
		before: 0,
		sound: "adhan",
		duas: false,
		salah: false
	};
	try {
		const v = JSON.parse(localStorage.getItem("prayerAlerts") ?? "null");
		if (!v || typeof v !== "object") return base;
		const on = { ...OFF };
		for (const p of ALERT_PRAYERS) on[p] = v.on?.[p] === true;
		return {
			on,
			before: BEFORE.includes(v.before) ? v.before : 0,
			sound: SOUNDS.includes(v.sound) ? v.sound : "adhan",
			duas: v.duas === true,
			salah: v.salah === true
		};
	} catch {
		return base;
	}
}
var anyAlert = (a = prayerAlerts()) => a.duas || a.salah || ALERT_PRAYERS.some((p) => a.on[p]);
/** Saves the settings and schedules them; false when notifications are not allowed. */
async function setPrayerAlerts(a) {
	try {
		localStorage.setItem("prayerAlerts", JSON.stringify(a));
	} catch {}
	window.dispatchEvent(new Event("prayer-alerts-changed"));
	if (a.duas || a.salah) watchDuaBanners();
	return schedulePrayerAlerts(true);
}
var channels = null;
var makeChannels = (ln) => channels ??= (async () => {
	const name = t("pa.title");
	await ln.createChannel({
		id: "prayer_adhan",
		name: `${name} · ${t("pa.s.adhan")}`,
		importance: 4,
		sound: "prayer_adhan.ogg",
		vibration: true,
		visibility: 1
	});
	await ln.createChannel({
		id: "prayer_adhanFull",
		name: `${name} · ${t("pa.s.adhanFull")}`,
		importance: 4,
		sound: "prayer_adhan_full.ogg",
		vibration: true,
		visibility: 1
	});
	await ln.createChannel({
		id: "prayer_chime",
		name: `${name} · ${t("pa.s.chime")}`,
		importance: 4,
		sound: "prayer_chime.wav",
		vibration: true,
		visibility: 1
	});
	await ln.createChannel({
		id: "prayer_default",
		name: `${name} · ${t("pa.s.default")}`,
		importance: 4,
		vibration: true,
		visibility: 1
	});
	await ln.createChannel({
		id: "prayer_duas",
		name: akt("du.notes"),
		importance: 2,
		vibration: false,
		visibility: 1
	});
	await ln.createChannel({
		id: "prayer_quiet",
		name: `${name} · ${t("pa.s.quiet")}`,
		importance: 2,
		vibration: false,
		visibility: 1
	});
})().catch(() => {
	channels = null;
});
var sample = null;
/** Plays the reminder sound once in the app, so the choice can be heard (the chime has no web copy). */
function previewSound(s) {
	sample?.pause();
	sample = null;
	if (s !== "adhan" && s !== "adhanFull") return;
	sample = new Audio(s === "adhan" ? "sounds/prayer-adhan.ogg" : "sounds/prayer-adhan-full.ogg");
	sample.play().catch(() => {});
}
/** Whether Android lets reminders ring on the minute (else they can be a few minutes late). */
async function exactAllowed() {
	if (!isNative()) return true;
	try {
		const { LocalNotifications } = await __vitePreload(async () => {
			const { LocalNotifications } = await import("./esm-BL2EH6AX.js");
			return { LocalNotifications };
		}, __vite__mapDeps([0,1,2]), import.meta.url);
		return (await LocalNotifications.checkExactNotificationSetting()).exact_alarm === "granted";
	} catch {
		return true;
	}
}
/** Opens Android's "Alarms & reminders" setting for the app. */
async function askExact() {
	try {
		const { LocalNotifications } = await __vitePreload(async () => {
			const { LocalNotifications } = await import("./esm-BL2EH6AX.js");
			return { LocalNotifications };
		}, __vite__mapDeps([0,1,2]), import.meta.url);
		return (await LocalNotifications.changeExactNotificationSetting()).exact_alarm === "granted";
	} catch {
		return false;
	}
}
var running = null;
var again = false;
/** Cancels and schedules the next 10 days. `ask`: the user just acted, so a permission may be asked. */
function schedulePrayerAlerts(ask = false) {
	if (!isNative()) return Promise.resolve(true);
	if (running) {
		again = true;
		return running;
	}
	running = (async () => {
		try {
			return await scheduleNow(ask);
		} catch {
			return false;
		} finally {
			running = null;
			if (again) {
				again = false;
				schedulePrayerAlerts();
			}
		}
	})();
	return running;
}
async function scheduleNow(ask) {
	const { LocalNotifications } = await __vitePreload(async () => {
		const { LocalNotifications } = await import("./esm-BL2EH6AX.js");
		return { LocalNotifications };
	}, __vite__mapDeps([0,1,2]), import.meta.url);
	await LocalNotifications.cancel({ notifications: [
		...IDS,
		...DUA_IDS,
		...SALAH_IDS
	].map((id) => ({ id })) });
	const a = prayerAlerts();
	const ps = prayerSettings();
	if (!anyAlert(a) || ps.lat === null) return true;
	let p = await LocalNotifications.checkPermissions();
	if (p.display !== "granted" && ask) p = await LocalNotifications.requestPermissions();
	if (p.display !== "granted") return false;
	await makeChannels(LocalNotifications);
	const exact = await exactAllowed();
	const fmt = new Intl.DateTimeFormat(locale(), {
		hour: "numeric",
		minute: "2-digit"
	});
	const now = Date.now();
	const list = [];
	const d0 = /* @__PURE__ */ new Date();
	const days = isIOS() ? 3 : DAYS;
	for (let day = 0; day < days; day++) {
		const times = await prayerDay(new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + day), ps);
		if (!times) break;
		for (const [k, name] of ALERT_PRAYERS.entries()) {
			const pTime = times[PRAYERS.indexOf(name)].getTime() + DUA_AFTER * 6e4;
			if (a.duas && pTime > now + 5e3) list.push({
				id: DUA_BASE + day * ALERT_PRAYERS.length + k,
				title: akt("du.noteTitle", { name: akt(`du.p.${name}`) }),
				body: akt("du.noteBody"),
				smallIcon: "ic_stat_crescent",
				channelId: "prayer_duas",
				schedule: {
					at: new Date(pTime),
					allowWhileIdle: true
				},
				extra: {
					hash: "#/me/prayer",
					du: name
				}
			});
			const sTime = times[PRAYERS.indexOf(name)].getTime() + SALAH_AFTER[name] * 6e4;
			if (a.salah && sTime > now + 5e3) list.push({
				id: SALAH_BASE + day * ALERT_PRAYERS.length + k,
				title: akt("du.salahTitle", { name: akt(`du.p.${name}`) }),
				body: akt("du.salahBody"),
				smallIcon: "ic_stat_crescent",
				channelId: "prayer_duas",
				schedule: {
					at: new Date(sTime),
					allowWhileIdle: true
				},
				extra: {
					hash: "#/me/prayer",
					dus: name
				}
			});
			if (!a.on[name]) continue;
			const time = times[PRAYERS.indexOf(name)];
			const at = time.getTime() - a.before * 6e4;
			if (at < now + 5e3) continue;
			const pn = t(`pr.${name}`);
			list.push({
				id: BASE + day * ALERT_PRAYERS.length + k,
				title: a.before ? t("pa.soon", {
					name: pn,
					n: a.before
				}) : t("pa.now", { name: pn }),
				body: t("pa.body", {
					name: pn,
					time: fmt.format(time)
				}),
				smallIcon: "ic_stat_crescent",
				channelId: `prayer_${a.sound}`,
				...isIOS() ? iosSound(a.sound) : {},
				schedule: {
					at: new Date(at),
					allowWhileIdle: true
				},
				isExactNotification: exact,
				extra: { hash: "#/me/prayer" }
			});
		}
	}
	if (list.length) await LocalNotifications.schedule({ notifications: list });
	return true;
}
function iosSound(s) {
	if (s === "adhan" || s === "adhanFull") return { sound: "prayer_adhan.caf" };
	if (s === "chime") return { sound: "prayer_chime.caf" };
	return s === "default" ? { sound: "default" } : {};
}
/** Travel: a fresh location (rounded as always) when the phone already allows it, at most every 6 h. */
async function relocate() {
	const ps = prayerSettings();
	if (ps.lat === null || !(anyAlert() || ps.lockScreen)) return;
	let last = 0;
	try {
		last = Number(localStorage.getItem("prayerLocAt") ?? 0);
	} catch {}
	if (Date.now() - last < 216e5) return;
	const r = await (await __vitePreload(async () => {
		const { getLocation } = await import("./location-CUqLfDUH.js");
		return { getLocation };
	}, __vite__mapDeps([3,4,1,5,6,2,7]), import.meta.url)).getLocation(false);
	if (!r.ok) return;
	try {
		localStorage.setItem("prayerLocAt", String(Date.now()));
	} catch {}
	const cur = prayerSettings();
	if (cur.lat !== r.lat || cur.lng !== r.lng) setPrayerSettings({
		...cur,
		lat: r.lat,
		lng: r.lng
	});
}
/** Android app start: keep the reminders scheduled ahead, and follow location and settings changes. */
function initPrayerAlerts() {
	if (!isNative()) return;
	let lastRun = 0;
	const refresh = () => {
		if (Date.now() - lastRun < 36e5) return;
		lastRun = Date.now();
		relocate();
		if (anyAlert()) schedulePrayerAlerts();
	};
	refresh();
	document.addEventListener("visibilitychange", () => {
		if (!document.hidden) refresh();
	});
	let timer = 0;
	window.addEventListener("prayer-changed", () => {
		clearTimeout(timer);
		timer = window.setTimeout(() => {
			if (anyAlert()) schedulePrayerAlerts();
		}, 800);
	});
}
/** In the app (web and Android): when a du'a moment comes while the app is open — a few minutes after
*  an adhan, or after the salah — a soft banner at the top opens its session. Once per moment a day,
*  never over the studio, the Kids space or a sheet, and not when that session is already said. */
var watching = false;
function watchDuaBanners() {
	if (watching) return;
	watching = true;
	let timer = 0;
	const plan = async () => {
		clearTimeout(timer);
		const a = prayerAlerts();
		const ps = prayerSettings();
		if (!(a.duas || a.salah) || ps.lat === null) return;
		const times = await prayerDay(/* @__PURE__ */ new Date(), ps);
		if (!times) return;
		const now = Date.now();
		const evs = [];
		for (const p of ALERT_PRAYERS) {
			const t0 = times[PRAYERS.indexOf(p)].getTime();
			if (a.duas) evs.push({
				at: t0 + DUA_AFTER * 6e4,
				p,
				m: "adhan"
			});
			if (a.salah) evs.push({
				at: t0 + SALAH_AFTER[p] * 6e4,
				p,
				m: "salah"
			});
		}
		const due = evs.filter((e) => e.at <= now && now - e.at < 72e4).sort((x, y) => y.at - x.at)[0];
		if (due) show(due.p, due.m);
		const next = evs.filter((e) => e.at > now).sort((x, y) => x.at - y.at)[0];
		if (next) timer = window.setTimeout(() => void plan(), Math.min(next.at - now + 800, 216e5));
	};
	const show = async (p, m) => {
		if (document.hidden || /^#\/(reel|kids)(\/|$)/.test(location.hash) || document.querySelector("dialog[open], .cel")) return;
		const d = /* @__PURE__ */ new Date();
		const key = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}:${m}:${p}`;
		let seen = [];
		try {
			seen = JSON.parse(sessionStorage.getItem("duaBanner") ?? "[]");
		} catch {}
		if (seen.includes(key)) return;
		const { momentKey } = await __vitePreload(async () => {
			const { momentKey } = await import("./duas-DV96Uq99.js");
			return { momentKey };
		}, __vite__mapDeps([8,9,1]), import.meta.url);
		if (m === "salah" && (todayRec().dm ?? []).includes(momentKey("salah", p))) return;
		try {
			sessionStorage.setItem("duaBanner", JSON.stringify([...seen, key].slice(-12)));
		} catch {}
		const name = akt(`du.p.${p}`);
		const { banner } = await __vitePreload(async () => {
			const { banner } = await import("./nudges-01pagEiQ.js");
			return { banner };
		}, __vite__mapDeps([10,11,6,1,12,5,2,7,13,14,15,16,17,18]), import.meta.url);
		banner(m === "adhan" ? akt("du.noteTitle", { name }) : akt("du.salahTitle", { name }), akt(m === "adhan" ? "du.noteBody" : "du.salahBody"));
		const el = document.querySelector(".nudge");
		el?.addEventListener("click", (e) => {
			e.preventDefault();
			e.stopImmediatePropagation();
			el.remove();
			__vitePreload(() => import("./adhkar-vP9ak4ai.js").then((x) => x.openDuas(m, p)), __vite__mapDeps([19,6,1,12,20,21,14,13,7,16,15,17,9,22,23,24,25,26,27,2,28,29,30,31]), import.meta.url);
		}, { capture: true });
	};
	plan();
	document.addEventListener("visibilitychange", () => {
		if (!document.hidden) plan();
	});
	window.addEventListener("prayer-alerts-changed", () => void plan());
	window.addEventListener("prayer-changed", () => void plan());
}
/** Turns on both du'a notes (the "ask once" card on Me); false when the phone said no. */
async function turnOnDuaNotes() {
	const ok = await setPrayerAlerts({
		...prayerAlerts(),
		duas: true,
		salah: true
	});
	watchDuaBanners();
	return ok;
}
//#endregion
export { anyAlert as a, initPrayerAlerts as c, schedulePrayerAlerts as d, setPrayerAlerts as f, SOUNDS as i, prayerAlerts as l, watchDuaBanners as m, BEFORE as n, askExact as o, turnOnDuaNotes as p, SALAH_AFTER as r, exactAllowed as s, ALERT_PRAYERS as t, previewSound as u };
