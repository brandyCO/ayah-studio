import { b as tr, f as locale, l as lang } from "./i18n-BgKUMknB.js";
import { n as h } from "./dom-DKhyu8gd.js";
import { I as pageSeconds, W as streak, et as dayKey } from "./journey-DH50JNp1.js";
import { M as todayGoals } from "./goals-BgaaXTVt.js";
import { J as thirstyTrees, W as started, X as trees } from "./garden-gyDagufg.js";
import { b as parse, f as bustMarkup } from "./figure-DfeiMjwb.js";
import { o as myFigureCode } from "./actor-CKGU5Uxr.js";
//#region src/ui/noor.ts
var en = {
	lit: "Your flame is lit for today. See you tomorrow.",
	pages1: "One more page and today is lit.",
	pagesN: "{n} more pages and today is lit.",
	oneGoal: "Meet one goal to light today’s flame.",
	readDone: "Today’s pages are done. Keep going if you like.",
	readTime: "Each page counts after {t} on screen.",
	reel: "Your reel counts for today’s goal.",
	share: "Share an ayah you love with someone today.",
	dry1: "A surah is due for review. One recitation keeps its badge shining.",
	dryN: "{n} surahs are due for review. One recitation keeps each badge shining.",
	plant: "Start a surah, and earn its Hifz badge as you memorise.",
	grow: "Your memorisation is growing. Come back tomorrow to keep it.",
	ofPages: "{n} of {of} pages today",
	pagesToday: "{n} pages today",
	page1Today: "1 page today",
	days: "{n}-day streak"
};
var ar = {
	lit: "شعلتك مضيئة اليوم. نلقاك غدًا.",
	pages1: "صفحة واحدة أخرى ويضيء يومك.",
	pagesN: "{n} صفحات أخرى ويضيء يومك.",
	oneGoal: "أكمل هدفًا واحدًا لتضيء شعلة اليوم.",
	readDone: "أتممت صفحات اليوم. واصل إن شئت.",
	readTime: "تُحسب كل صفحة بعد {t} على الشاشة.",
	reel: "مقطعك يُحسب لهدف اليوم.",
	share: "شارك آية تحبها مع أحد اليوم.",
	dry1: "حان وقت مراجعة سورة. تسميع واحد يبقي شارتها لامعة.",
	dryN: "حان وقت مراجعة {n} سور. تسميع واحد يبقي كل شارة لامعة.",
	plant: "ابدأ سورة، وانل شارة حفظها وأنت تحفظ.",
	grow: "حفظك يزداد. عد غدًا لتحافظ عليه.",
	ofPages: "{n} من {of} صفحات اليوم",
	pagesToday: "{n} صفحات اليوم",
	page1Today: "صفحة واحدة اليوم",
	days: "سلسلة {n} أيام"
};
var say = (k, vars = {}) => ((lang() === "ar" ? ar[k] : tr("noor", k)) ?? en[k]).replace(/\{(\w+)\}/g, (_, v) => String(vars[v] ?? ""));
var minutes = (sec) => {
	const m = sec / 60;
	const n = Number.isInteger(m) ? String(m) : `${Math.floor(m)}½`;
	if (lang() === "ar") return `${n} ${m <= 1 ? "دقيقة" : "دقائق"}`;
	if (lang() === "en") return `${n} ${m <= 1 ? "minute" : "minutes"}`;
	return new Intl.NumberFormat(locale(), {
		style: "unit",
		unit: "minute",
		unitDisplay: "long"
	}).format(m);
};
/** Noor's line for a screen, from what is true now. */
function noorText(where) {
	const goals = (() => {
		try {
			return todayGoals();
		} catch {
			return [];
		}
	})();
	const g = (k) => goals.find((x) => x.kind === k);
	if (where === "me") {
		if (streak().litToday) return say("lit");
		const p = g("pages");
		const left = p ? p.target - p.done : 0;
		if (left > 0) return say(left === 1 ? "pages1" : "pagesN", { n: left });
		return say("oneGoal");
	}
	if (where === "read") {
		const p = g("pages");
		if (p && p.done >= p.target) return say("readDone");
		return say("readTime", { t: minutes(pageSeconds()) });
	}
	if (where === "create") {
		const r = g("reels");
		return say(r && r.done < r.target ? "reel" : "share");
	}
	const dry = thirstyTrees().length;
	if (dry) return say(dry === 1 ? "dry1" : "dryN", { n: dry });
	return say(trees().some(started) ? "grow" : "plant");
}
/** Who says the line (owner 2026-11-24): the user's own character when they have one, else Noor's light. */
function speaker() {
	const f = (() => {
		try {
			return parse(myFigureCode());
		} catch {
			return null;
		}
	})();
	if (!f) return h("span", {
		class: "noor-dot",
		"aria-hidden": "true"
	});
	const me = h("span", {
		class: "noor-me",
		"aria-hidden": "true"
	});
	me.innerHTML = `<svg viewBox="1 1 38 38" width="36" height="36">${bustMarkup(f, 18)}</svg>`;
	return me;
}
/** The speaker beside a speech bubble. */
function noorLine(where) {
	return h("div", {
		class: `noor-line at-${where}`,
		role: "note"
	}, speaker(), h("span", { class: "noor-say" }, noorText(where)));
}
/** Put (or refresh) Noor's line as the last child of `box`; on Read, today's pages ring above it. */
function noorInto(box, where) {
	if (where === "read") {
		const day = dayKey();
		let seen = "";
		try {
			seen = localStorage.getItem("readNoorDay") ?? "";
		} catch {}
		if (seen === day) {
			box.querySelector(":scope > .noor-line")?.remove();
			return;
		}
		try {
			localStorage.setItem("readNoorDay", day);
		} catch {}
	}
	const old = box.querySelector(":scope > .noor-line");
	const text = noorText(where);
	if (old) {
		old.querySelector(".noor-say").textContent = text;
		old.firstElementChild.replaceWith(speaker());
		box.append(old);
		return;
	}
	box.append(noorLine(where));
}
//#endregion
export { noorLine as n, noorText as r, noorInto as t };
