//#region src/data/hijri.ts
var fmt;
var memo = /* @__PURE__ */ new Map();
function hijriDate(d) {
	const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
	if (memo.has(key)) return memo.get(key);
	if (fmt === void 0) try {
		fmt = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
			year: "numeric",
			month: "numeric",
			day: "numeric"
		});
	} catch {
		fmt = null;
	}
	let v = null;
	if (fmt) try {
		const p = fmt.formatToParts(d);
		const n = (t) => parseInt(p.find((x) => x.type === t)?.value ?? "", 10);
		const r = {
			year: n("year"),
			month: n("month"),
			day: n("day")
		};
		v = Number.isInteger(r.year) && Number.isInteger(r.month) && Number.isInteger(r.day) ? r : null;
	} catch {
		v = null;
	}
	if (memo.size > 1e3) memo.clear();
	memo.set(key, v);
	return v;
}
//#endregion
//#region src/data/ramadan.ts
var KEY = "ramadan";
var DAY = 864e5;
var read = (k, fallback) => {
	try {
		const v = JSON.parse(localStorage.getItem(k) ?? "null");
		return v && typeof v === "object" ? {
			...fallback,
			...v
		} : fallback;
	} catch {
		return fallback;
	}
};
var write = (k, v) => {
	try {
		localStorage.setItem(k, JSON.stringify(v));
	} catch {}
	window.dispatchEvent(new Event("ramadan-changed"));
};
function ramadanSettings() {
	const s = read(`${KEY}-settings`, {
		shift: 0,
		reminder: {
			on: false,
			lat: null,
			lng: null,
			time: "18:00",
			before: 15
		},
		preview: null
	});
	if (![
		-1,
		0,
		1
	].includes(s.shift)) s.shift = 0;
	return s;
}
var setRamadanSettings = (s) => write(`${KEY}-settings`, s);
var hijri = (date) => hijriDate(date);
/** Where today falls, with the user's ±1 day shift (or the preview). */
function ramadanNow(date = /* @__PURE__ */ new Date()) {
	const st = ramadanSettings();
	const h = hijri(/* @__PURE__ */ new Date(date.getTime() - st.shift * DAY));
	const year = h?.year ?? 0;
	if (st.preview === "eid") return {
		day: null,
		length: 30,
		eid: true,
		year,
		lastTen: false
	};
	if (typeof st.preview === "number") return {
		day: st.preview,
		length: 30,
		eid: false,
		year,
		lastTen: st.preview >= 21
	};
	if (!h) return {
		day: null,
		length: 30,
		eid: false,
		year,
		lastTen: false
	};
	if (h.month === 9) {
		const length = hijri(/* @__PURE__ */ new Date(date.getTime() - st.shift * DAY + (30 - h.day) * DAY))?.month === 9 ? 30 : 29;
		return {
			day: h.day,
			length,
			eid: false,
			year,
			lastTen: h.day >= 21
		};
	}
	return {
		day: null,
		length: 30,
		eid: h.month === 10 && h.day <= 3,
		year,
		lastTen: false
	};
}
/** Days until Ramadan starts (for the sheet out of season), roughly. */
function daysToRamadan(date = /* @__PURE__ */ new Date()) {
	for (let i = 1; i <= 360; i++) {
		const h = hijri(/* @__PURE__ */ new Date(date.getTime() + i * DAY - ramadanSettings().shift * DAY));
		if (!h) return null;
		if (h.month === 9 && h.day === 1) return i;
	}
	return null;
}
var empty = (year) => ({
	year,
	plan: null,
	welcomed: false,
	read: [],
	khatms: 0,
	days: [],
	today: null,
	ayat: {},
	recapSeen: false
});
function ramadanData(now = ramadanNow()) {
	const d = read(KEY, empty(now.year));
	return d.year === now.year ? d : empty(now.year);
}
var save = (d) => write(KEY, d);
var planPages = (p) => p === "two" ? 1208 : p === "one" ? 604 : 0;
function setPlan(plan) {
	const d = ramadanData();
	d.plan = plan;
	d.welcomed = true;
	d.today = null;
	save(d);
}
function setWelcomed() {
	const d = ramadanData();
	d.welcomed = true;
	save(d);
}
/** Taraweeh prayed on this Ramadan night (or taken back). */
function setTaraweeh(day, on) {
	const d = ramadanData();
	const set = new Set(d.taraweeh ?? []);
	if (on) set.add(day);
	else set.delete(day);
	d.taraweeh = [...set].sort((a, b) => a - b);
	save(d);
}
function setRecapSeen() {
	const d = ramadanData();
	d.recapSeen = true;
	save(d);
}
/** Today's portion: fixed at the day's first look, from what is left over the days left. */
function todayPortion(now = ramadanNow()) {
	const d = ramadanData(now);
	if (!now.day || !d.plan || d.plan === "company") return null;
	if (!d.today || d.today.day !== now.day) {
		const total = planPages(d.plan);
		const done = d.khatms * 604 + d.read.length;
		const remainingDays = Math.max(1, now.length - now.day + 1);
		const n = Math.max(0, Math.ceil((total - done) / remainingDays));
		const readSet = new Set(d.read);
		const unread = [];
		for (let p = 1; p <= 604 && unread.length < n; p++) if (!readSet.has(p)) unread.push(p);
		d.today = {
			day: now.day,
			pages: unread
		};
		save(d);
	}
	const readSet = new Set(d.read);
	return {
		pages: d.today.pages,
		left: d.today.pages.filter((p) => !readSet.has(p))
	};
}
/** A page stayed open long enough to count as read (during Ramadan, with a plan or keeping company). */
function markRamadanRead(page) {
	const now = ramadanNow();
	if (!now.day) return;
	const d = ramadanData(now);
	if (!d.plan) return;
	let changed = false;
	if (!d.days.includes(now.day)) {
		d.days.push(now.day);
		changed = true;
	}
	if (d.plan !== "company" && !d.read.includes(page)) {
		d.read.push(page);
		changed = true;
		if (d.read.length >= 604) {
			d.khatms++;
			d.read = [];
			window.dispatchEvent(new Event("ramadan-khatm"));
		}
	}
	if (changed) save(d);
}
/** The user came back to an ayah (listened, selected, reflected) — for the Eid recap. */
function noteAyah(s, a) {
	const now = ramadanNow();
	if (!now.day) return;
	const d = ramadanData(now);
	const k = `${s}:${a}`;
	d.ayat[k] = (d.ayat[k] ?? 0) + 1;
	save(d);
}
function mostReturned(d = ramadanData()) {
	const best = Object.entries(d.ayat).sort((a, b) => b[1] - a[1])[0];
	if (!best) return null;
	const [s, a] = best[0].split(":").map(Number);
	return Number.isInteger(s) && Number.isInteger(a) ? [s, a] : null;
}
//#endregion
export { planPages as a, ramadanSettings as c, setRecapSeen as d, setTaraweeh as f, hijriDate as h, noteAyah as i, setPlan as l, todayPortion as m, markRamadanRead as n, ramadanData as o, setWelcomed as p, mostReturned as r, ramadanNow as s, daysToRamadan as t, setRamadanSettings as u };
