const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./location-CUqLfDUH.js","./location-BG8lF0Hi.js","./preload-helper-pLTTlFDv.js","./native-CXvNFce-.js","./i18n-BgKUMknB.js","./dist-5ubE-ycm.js","./config-CTbKjme1.js","./esm-BL2EH6AX.js"])))=>i.map(i=>d[i]);
import { _ as t, f as locale, x as uiRef } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, u as toast } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { o as newDraftId, r as draftHash, s as saveDraft } from "./drafts-BJH7ZU4O.js";
import { d as reelReciter, r as lastRead, u as reelLook } from "./prefs-Dousdwez.js";
import { o as surahText, t as loadMeta } from "./quran-B448pIRj.js";
import { i as loadMushaf } from "./mushaf-yNKrwBWf.js";
import { i as isNative } from "./native-CXvNFce-.js";
import { a as planPages, c as ramadanSettings, d as setRecapSeen, f as setTaraweeh, l as setPlan, m as todayPortion, o as ramadanData, p as setWelcomed, r as mostReturned, s as ramadanNow, t as daysToRamadan, u as setRamadanSettings } from "./ramadan-CWNyozOs.js";
import { c as reciterById, u as reciterFor } from "./reciters-CcksF1jw.js";
import { n as PRAYERS, o as prayerDay, s as prayerSettings } from "./prayer-BW3a7PGE.js";
import { i as MOODS, s as applyMood } from "./moods-BsV8bdyk.js";
import { d as giveEnding, en as ayahAudio, m as newProject, s as applyLook } from "./project-DP3A0QDy.js";
//#region src/ui/ramadan.ts
var CRESCENT = "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M15.5 3.2a9 9 0 1 0 5.3 15.1A7.6 7.6 0 0 1 15.5 3.2z\" fill=\"currentColor\"/></svg>";
var crescentBig = () => {
	const el = h("div", { class: "moment-crescent" });
	el.innerHTML = CRESCENT;
	return el;
};
var plans = () => [
	{
		value: "one",
		label: t("ram.one"),
		note: t("ram.oneNote")
	},
	{
		value: "two",
		label: t("ram.two"),
		note: t("ram.twoNote")
	},
	{
		value: "company",
		label: t("ram.company"),
		note: t("ram.companyNote")
	}
];
/** The first ayah that begins on a page. */
function firstAyahOn(m, page) {
	const segs = m.pages[page - 1].lines.filter((l) => l[0] !== "h" && l[0] !== "b").flat();
	const seg = segs.find((x) => m.segStart.get(x) === 1) ?? segs[0];
	return seg ? {
		s: seg[0],
		a: seg[1]
	} : {
		s: 1,
		a: 1
	};
}
var ranges = (pages) => {
	const out = [];
	for (let i = 0; i < pages.length; i++) {
		let j = i;
		while (j + 1 < pages.length && pages[j + 1] === pages[j] + 1) j++;
		out.push(i === j ? `${pages[i]}` : `${pages[i]}–${pages[j]}`);
		i = j;
	}
	return out.join(", ");
};
async function portionLabel() {
	const p = todayPortion();
	if (!p || !p.pages.length) return null;
	const m = await loadMushaf();
	const juz = [...new Set(p.pages.map((x) => m.pages[x - 1].juz))];
	if (!p.left.length) return {
		text: t("ram.portionRead"),
		page: null
	};
	return {
		text: t("ram.portion", {
			juz: juz.join(" & "),
			pages: ranges(p.pages),
			n: p.left.length
		}),
		page: p.left[0]
	};
}
/** Today card lines (registered by the mushaf). */
async function ramadanToday(ctx) {
	const now = ramadanNow();
	const d = ramadanData(now);
	const items = [];
	if (now.day && d.plan && d.plan !== "company") {
		const l = await portionLabel();
		if (l) items.push({
			icon: "crescent",
			text: t("ram.todaysPortion", { text: l.text }),
			onClick: () => l.page ? ctx.goToPage(l.page) : openRamadan(ctx)
		});
	}
	if (now.day && !d.plan) items.push({
		icon: "crescent",
		text: t("ram.choose"),
		onClick: () => openRamadan(ctx)
	});
	if (!now.day && !now.eid) {
		const n = daysToRamadan();
		if (n && n <= 30) items.push({
			icon: "crescent",
			text: d.plan ? t("ram.soonPlanned", { n }) : t("ram.soon", { n }),
			onClick: () => openRamadan(ctx)
		});
	}
	if (now.day) {
		const fast = await fastTimes();
		if (fast) items.push({
			icon: "◔",
			text: fast,
			onClick: () => {
				location.hash = "#/me";
			}
		});
		const isha = await prayerTime("isha");
		if (isha && Date.now() >= isha.getTime()) {
			const done = (d.taraweeh ?? []).includes(now.day);
			items.push({
				icon: done ? "check" : "crescent",
				text: done ? t("ram.taraweehDone") : t("ram.taraweehAsk"),
				onClick: () => {
					setTaraweeh(now.day, !done);
					window.dispatchEvent(new Event("journey-changed"));
					toast(done ? t("ram.taraweehUndo") : t("ram.taraweehMarked"));
				}
			});
		}
	}
	if (now.day && (/* @__PURE__ */ new Date()).getHours() >= 16) {
		const t$1 = await tonightsAyah();
		const meta = await loadMeta();
		items.push({
			icon: "sparkle",
			text: t("ram.tonight", { ref: uiRef(meta[t$1.s - 1], t$1.a, t$1.a) }),
			onClick: () => void tonightsReel()
		});
	}
	if (now.eid && (d.days.length || d.khatms)) items.push({
		icon: "crescent",
		text: t("ram.eidYours"),
		onClick: () => void openRecap()
	});
	return items;
}
async function prayerTime(name, date = /* @__PURE__ */ new Date()) {
	const t = await prayerDay(date, prayerSettings()).catch(() => null);
	return t ? t[PRAYERS.indexOf(name)] : null;
}
var clockFmt = () => new Intl.DateTimeFormat(locale(), {
	hour: "numeric",
	minute: "2-digit"
});
var inTime = (ms) => {
	const m = Math.max(1, Math.round(ms / 6e4));
	return m >= 60 ? t("ram.inHM", {
		h: Math.floor(m / 60),
		m: m % 60
	}) : t("ram.inM", { m });
};
/** "Iftar at 17:42 · in 2 h 10 min" before Maghrib, "Suhoor ends at 04:51" after it (null without a location). */
async function fastTimes() {
	const now = /* @__PURE__ */ new Date();
	const fajr = await prayerTime("fajr");
	const maghrib = await prayerTime("maghrib");
	if (!fajr || !maghrib) return null;
	if (now < fajr) return t("ram.suhoorEnds", {
		t: clockFmt().format(fajr),
		in: inTime(fajr.getTime() - now.getTime())
	});
	if (now < maghrib) return t("ram.iftarAt", {
		t: clockFmt().format(maghrib),
		in: inTime(maghrib.getTime() - now.getTime())
	});
	const next = await prayerTime("fajr", new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
	return next ? t("ram.suhoorEnds", {
		t: clockFmt().format(next),
		in: inTime(next.getTime() - now.getTime())
	}) : null;
}
/** An ayah from today's portion (or, keeping company, from the page last read). */
async function tonightsAyah() {
	const m = await loadMushaf();
	const p = todayPortion();
	let page = p?.pages.length ? p.pages[Math.floor(p.pages.length / 2)] : 0;
	if (!page) {
		const last = /^#\/s\/(\d+)(?:\/(\d+))?/.exec(lastRead());
		page = last ? m.pageOf(Number(last[1]), Number(last[2]) || 1) : 1;
	}
	return firstAyahOn(m, page);
}
async function newReel(s, a, setup) {
	const p = newProject(s, a, a, reciterFor(reelReciter(7), s).id);
	applyLook(p, reelLook(), () => true);
	setup(p);
	const id = newDraftId();
	const now = Date.now();
	await saveDraft({
		id,
		project: p,
		created: now,
		updated: now
	});
	document.querySelectorAll("dialog[open]").forEach((x) => x.close());
	location.hash = draftHash(p, id);
}
async function tonightsReel() {
	const t = await tonightsAyah();
	await newReel(t.s, t.a, (p) => applyMood(p, MOODS.find((m) => m.id === "night")));
}
function moment(cls, ...content) {
	const d = h("dialog", { class: `moment ${cls}` }, ...content);
	d.addEventListener("close", () => d.remove());
	document.body.append(d);
	d.showModal();
	return d;
}
/** The first night: Ramadan Mubarak and a plan. */
function ramadanWelcome(ctx) {
	const pick = (plan) => {
		setPlan(plan);
		d.close();
		scheduleReminders();
		portionLabel().then((l) => toast(plan === "company" ? t("ram.companyToast") : l ? t("ram.today", { text: l.text }) : t("ram.mubarak")));
	};
	const d = moment("ramadan-welcome", crescentBig(), h("h2", {}, t("ram.mubarak")), h("p", { class: "moment-sub" }, t("ram.how")), h("div", { class: "moment-choices" }, ...plans().map((p) => h("button", {
		class: "moment-choice",
		onclick: () => pick(p.value)
	}, h("b", {}, p.label), h("span", {}, p.note)))), h("button", {
		class: "link-btn moment-skip",
		onclick: () => {
			setWelcomed();
			d.close();
		}
	}, t("ram.notNow")));
}
/** Eid: Your Ramadan. */
async function openRecap() {
	const now = ramadanNow();
	const d = ramadanData(now);
	setRecapSeen();
	const meta = await loadMeta();
	const most = mostReturned(d);
	let ayahBlock = h("span");
	let audio = null;
	if (most) {
		const [s, a] = most;
		const text = (await surahText(s))[a - 1];
		const listen = h("button", {
			class: "chip",
			onclick: async () => {
				if (audio) {
					audio.src.stop();
					audio = null;
					listen.textContent = "▶ Listen";
					return;
				}
				listen.textContent = t("common.loading");
				try {
					const buf = await ayahAudio(reciterById(reelReciter(7)), s, a);
					const ctx = new AudioContext();
					const src = ctx.createBufferSource();
					src.buffer = buf;
					src.connect(ctx.destination);
					src.onended = () => {
						audio = null;
						listen.textContent = "▶ Listen";
						ctx.close();
					};
					src.start();
					audio = {
						ctx,
						src
					};
					listen.textContent = "■ Stop";
				} catch {
					listen.textContent = "▶ Listen";
					toast(t("kids.loadFailed"));
				}
			}
		}, t("today.listen"));
		ayahBlock = h("div", { class: "recap-ayah" }, h("p", { class: "moment-sub" }, t("ram.returnedMost")), h("p", {
			class: "recap-ar",
			dir: "rtl",
			lang: "ar"
		}, text), h("p", { class: "muted" }, uiRef(meta[s - 1], a, a)), listen);
	}
	const days = d.days.length;
	const dlg = moment("ramadan-recap", crescentBig(), h("h2", {}, t("ram.yours")), h("p", { class: "recap-line" }, days ? t(days === 1 ? "ram.days1" : "ram.days", { n: days }) : t("ram.eid")), d.khatms ? h("p", { class: "recap-line" }, d.khatms === 1 ? t("ram.khatm1Complete") : t("ram.khatmsComplete", { n: d.khatms })) : "", d.taraweeh?.length ? h("p", { class: "recap-line" }, t("ram.taraweehNights", { n: d.taraweeh.length })) : "", ayahBlock, h("div", { class: "moment-actions" }, most ? h("button", {
		class: "primary brand-btn",
		onclick: () => {
			const [s, a] = most;
			newReel(s, a, (p) => {
				applyMood(p, MOODS.find((m) => m.id === "gold"));
				giveEnding(p);
				const lines = [days ? t(days === 1 ? "ram.reelDays1" : "ram.reelDays", { n: days }) : "", d.khatms ? d.khatms === 1 ? t("ram.one") : t("ram.khatms", { n: d.khatms }) : ""].filter(Boolean);
				p.closing = {
					title: t("ram.reelTitle", { year: now.year }).slice(0, 80),
					names: lines
				};
			});
		}
	}, icon("film", 18), t("ram.makeReel")) : "", h("button", {
		class: "chip",
		onclick: () => dlg.close()
	}, t("common.close"))));
	dlg.addEventListener("close", () => {
		if (audio) {
			audio.src.stop();
			audio.ctx.close();
		}
	});
}
function openRamadan(ctx) {
	const body = h("div", { class: "ramadan" });
	const d = h("dialog", { class: "sheet bottom ramadan-sheet" }, h("div", { class: "sheet-head" }, h("h2", {}, icon("crescent", 18), t("ram.ramadan")), h("button", {
		class: "icon-btn",
		"aria-label": t("common.close"),
		onclick: () => d.close()
	}, "✕")), body);
	d.addEventListener("click", (e) => {
		if (e.target === d) d.close();
	});
	document.body.append(d);
	async function draw() {
		const now = ramadanNow();
		const data = ramadanData(now);
		const st = ramadanSettings();
		const status = now.day ? `${t("ram.dayOf", {
			day: now.day,
			n: now.length
		})}${now.lastTen ? ` · ${t("ram.lastTen")}` : ""}` : now.eid ? t("ram.eid") : (() => {
			const n = daysToRamadan();
			return n ? t("ram.beginsIn", { n }) : t("ram.mode");
		})();
		const portion = await portionLabel();
		const total = planPages(data.plan);
		const done = data.khatms * 604 + data.read.length;
		const nodes = [
			h("p", { class: "ramadan-status" }, status),
			h("p", { class: "circle-sub" }, t("ram.plan")),
			h("div", { class: "ramadan-plans" }, ...plans().map((p) => h("button", {
				class: `chip${data.plan === p.value ? " on" : ""}`,
				"aria-pressed": String(data.plan === p.value),
				onclick: () => {
					setPlan(data.plan === p.value ? null : p.value);
					scheduleReminders();
					draw();
				}
			}, p.label)))
		];
		if (now.day && portion) nodes.push(h("div", { class: "ramadan-today" }, h("div", {}, h("b", {}, t("mushaf.today")), h("div", { class: "muted small" }, portion.text)), portion.page ? h("button", {
			class: "primary brand-btn",
			onclick: () => {
				d.close();
				ctx.goToPage(portion.page);
			}
		}, t("ram.open")) : ""));
		if (total) nodes.push(h("p", { class: "muted small" }, t("ram.pagesRead", {
			n: Math.min(done, total),
			total
		})));
		if (now.day) {
			const fast = await fastTimes();
			nodes.push(h("p", { class: "muted small" }, fast ?? t("ram.fastNeedsLocation")));
			const tw = new Set(data.taraweeh ?? []);
			nodes.push(h("p", { class: "circle-sub" }, t("ram.taraweeh")), h("button", {
				class: `chip${tw.has(now.day) ? " on" : ""}`,
				"aria-pressed": String(tw.has(now.day)),
				onclick: () => {
					setTaraweeh(now.day, !tw.has(now.day));
					draw();
				}
			}, tw.has(now.day) ? t("ram.taraweehDone") : t("ram.taraweehTonight")), tw.size ? h("p", { class: "muted small" }, t("ram.taraweehNights", { n: tw.size })) : "");
		}
		nodes.push(h("p", { class: "circle-sub" }, t("ram.reminder")));
		if (!isNative()) nodes.push(h("p", { class: "muted small" }, t("ram.reminderWeb")));
		else {
			const r = st.reminder;
			const save = (patch) => {
				setRamadanSettings({
					...ramadanSettings(),
					reminder: {
						...ramadanSettings().reminder,
						...patch
					}
				});
				scheduleReminders().then((msg) => {
					if (msg) toast(msg);
				});
				draw();
			};
			const time = h("input", {
				type: "time",
				class: "search",
				value: r.time,
				"aria-label": t("ram.maghribTime"),
				onchange: (e) => save({
					time: e.target.value || "18:00",
					lat: null,
					lng: null
				})
			});
			nodes.push(h("label", { class: "ramadan-switch" }, h("input", {
				type: "checkbox",
				checked: r.on,
				onchange: async (e) => {
					const on = e.target.checked;
					if (on && !await notificationsAllowed()) {
						toast(t("ram.allowNotif"));
						draw();
						return;
					}
					save({ on });
				}
			}), ` ${t("ram.remindMe")}`), r.on ? h("div", { class: "ramadan-reminder" }, h("p", { class: "small" }, r.lat !== null ? t("ram.fromLocation") : t("ram.maghribAt", { time: r.time })), h("div", { class: "row" }, h("button", {
				class: "chip",
				onclick: () => locate(save)
			}, `⌖ ${t("ram.useLocation")}`), time, h("select", {
				class: "search",
				"aria-label": t("ram.howLong"),
				onchange: (e) => save({ before: Number(e.target.value) })
			}, ...[
				10,
				15,
				30,
				60
			].map((m) => h("option", {
				value: String(m),
				selected: r.before === m
			}, t("ram.minBefore", { n: m })))))) : "");
		}
		nodes.push(h("p", { class: "circle-sub" }, t("ram.dates")), h("div", { class: "row" }, h("span", { class: "small muted" }, t("ram.moon")), ...[
			-1,
			0,
			1
		].map((k) => h("button", {
			class: `chip${st.shift === k ? " on" : ""}`,
			onclick: () => {
				setRamadanSettings({
					...ramadanSettings(),
					shift: k
				});
				scheduleReminders();
				draw();
			}
		}, k === 0 ? t("ram.ummAlQura") : k < 0 ? t("ram.dayEarlier") : t("ram.dayLater")))), h("label", { class: "small muted ramadan-preview" }, `${t("ram.preview")} `, h("select", {
			class: "search",
			onchange: (e) => {
				const v = e.target.value;
				setRamadanSettings({
					...ramadanSettings(),
					preview: v === "off" ? null : v === "eid" ? "eid" : Number(v)
				});
				draw();
			}
		}, ...[
			["off", t("ram.pvOff")],
			["1", t("ram.pvNight", { n: 1 })],
			["10", t("ram.pvDay", { n: 10 })],
			["27", t("ram.pvNight", { n: 27 })],
			["eid", t("ram.pvEid")]
		].map(([v, l]) => h("option", {
			value: v,
			selected: String(st.preview ?? "off") === v
		}, l)))));
		if (now.eid) nodes.push(h("button", {
			class: "chip",
			onclick: () => {
				d.close();
				openRecap();
			}
		}, icon("crescent", 18), t("ram.yours")));
		body.replaceChildren(...nodes);
	}
	const onChange = () => void draw();
	window.addEventListener("ramadan-changed", onChange);
	d.addEventListener("close", () => {
		window.removeEventListener("ramadan-changed", onChange);
		d.remove();
	});
	draw().then(() => d.showModal());
}
function locate(save) {
	toast(t("ram.finding"));
	__vitePreload(() => import("./location-CUqLfDUH.js").then((m) => m.getLocation(true)), __vite__mapDeps([0,1,2,3,4,5,6]), import.meta.url).then((r) => {
		if (r.ok) save({
			lat: r.lat,
			lng: r.lng
		});
		else toast(r.why === "unsupported" ? t("ram.noLocation") : r.why === "denied" ? t("ram.locationDenied") : t(`pr.fail.${r.why}`));
	});
}
var IDS = Array.from({ length: 31 }, (_, i) => 7100 + i);
async function notificationsAllowed() {
	const { LocalNotifications } = await __vitePreload(async () => {
		const { LocalNotifications } = await import("./esm-BL2EH6AX.js");
		return { LocalNotifications };
	}, __vite__mapDeps([7,2,5]), import.meta.url);
	let p = await LocalNotifications.checkPermissions();
	if (p.display !== "granted") p = await LocalNotifications.requestPermissions();
	return p.display === "granted";
}
/** The local reminder time for a date: Maghrib (from the location, or the user's time) minus the lead. */
async function reminderAt(date) {
	const r = ramadanSettings().reminder;
	let maghrib;
	if (r.lat !== null && r.lng !== null) {
		const { Coordinates, CalculationMethod, PrayerTimes } = await __vitePreload(async () => {
			const { Coordinates, CalculationMethod, PrayerTimes } = await import("./Adhan-CTlUhAzk.js");
			return {
				Coordinates,
				CalculationMethod,
				PrayerTimes
			};
		}, [], import.meta.url);
		maghrib = new PrayerTimes(new Coordinates(r.lat, r.lng), date, CalculationMethod.UmmAlQura()).maghrib;
	} else {
		const [hh, mm] = r.time.split(":").map(Number);
		maghrib = new Date(date.getFullYear(), date.getMonth(), date.getDate(), hh || 18, mm || 0);
	}
	return /* @__PURE__ */ new Date(maghrib.getTime() - r.before * 6e4);
}
/** (Re)schedules the reminders for the rest of Ramadan; returns a line about the next one. */
async function scheduleReminders() {
	if (!isNative()) return null;
	try {
		const { LocalNotifications } = await __vitePreload(async () => {
			const { LocalNotifications } = await import("./esm-BL2EH6AX.js");
			return { LocalNotifications };
		}, __vite__mapDeps([7,2,5]), import.meta.url);
		await LocalNotifications.cancel({ notifications: IDS.map((id) => ({ id })) });
		const st = ramadanSettings();
		const now = ramadanNow();
		const data = ramadanData(now);
		if (!st.reminder.on || !data.plan || st.preview !== null) return null;
		const portion = await portionLabel();
		const list = [];
		const today = /* @__PURE__ */ new Date();
		const start = now.day ?? (() => {
			const n = daysToRamadan();
			return n && n <= 3 ? 1 - n : null;
		})();
		if (start === null) return null;
		for (let day = start; day <= now.length; day++) {
			const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + (day - (now.day ?? start)));
			if (day < 1) continue;
			const at = await reminderAt(date);
			if (at.getTime() < Date.now() + 6e4) continue;
			const isToday = day === now.day;
			list.push({
				id: IDS[day],
				title: t("ram.notifTitle", { day }),
				body: data.plan === "company" ? t("ram.notifCompany") : isToday && portion?.page ? t("ram.notifPortion", { text: portion.text }) : t("ram.notifWaiting"),
				schedule: {
					at,
					allowWhileIdle: true
				},
				extra: { hash: "#/ramadan" }
			});
		}
		if (!list.length) return null;
		await LocalNotifications.schedule({ notifications: list });
		const next = list[0].schedule.at;
		return t("ram.nextReminder", {
			day: next.toDateString() === today.toDateString() ? t("ram.todayWord") : next.toLocaleDateString(locale(), { weekday: "long" }),
			time: next.toLocaleTimeString(locale(), {
				hour: "2-digit",
				minute: "2-digit"
			})
		});
	} catch (e) {
		console.warn("Ramadan reminders could not be scheduled", e);
		return null;
	}
}
/** `#/ramadan` (a reminder was tapped): the mushaf on the next page of today's portion. */
async function ramadanTarget() {
	const l = await portionLabel();
	const m = await loadMushaf();
	if (l?.page) {
		const f = firstAyahOn(m, l.page);
		return `#/s/${f.s}/${f.a}`;
	}
	return lastRead();
}
//#endregion
export { openRamadan, openRecap, portionLabel, ramadanTarget, ramadanToday, ramadanWelcome, scheduleReminders };
