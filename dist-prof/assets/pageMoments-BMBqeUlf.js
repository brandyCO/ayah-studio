import { _ as t, g as surahName } from "./i18n-BgKUMknB.js";
import { n as h, r as haptic } from "./dom-DKhyu8gd.js";
import { M as todayGoals } from "./goals-BgaaXTVt.js";
import { b as parse, f as bustMarkup } from "./figure-DfeiMjwb.js";
import { o as myFigureCode, t as actor } from "./actor-CKGU5Uxr.js";
import { t as flare } from "./flare-CURCBox0.js";
import { t as mt } from "./moments-C6Di4vpj.js";
//#region src/ui/pageMoments.ts
var still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
var surahsOn = (pg) => pg.lines.filter((l) => l[0] !== "h" && l[0] !== "b").flat().map((g) => g[0]);
/** Pages from this one to the end of the surah it carries on into (the page's last surah). */
function surahLeft(mushaf, meta, p) {
	const s = surahsOn(mushaf.pages[p - 1]).pop();
	if (!s) return void 0;
	let end = p;
	while (end < mushaf.pages.length && surahsOn(mushaf.pages[end]).includes(s)) end++;
	return end > p ? {
		n: end - p,
		name: surahName(meta[s - 1])
	} : void 0;
}
/** The page just counted: a sweep of light along the bottom edge + the pages goal for a moment. */
function pageCounted(area, left) {
	area.querySelector(".page-light")?.remove();
	const g = todayGoals().find((x) => x.kind === "pages");
	const code = myFigureCode();
	const f = parse(code);
	const bust = f ? h("span", { class: "page-light-me" }) : "";
	if (bust && f) {
		f.hold = 2;
		bust.innerHTML = `<svg viewBox="1 1 38 38" width="22" height="22">${bustMarkup(f, 18)}</svg>`;
	}
	const pill = g ? h("span", { class: `page-light-pill${g.done >= g.target ? " met" : ""}` }, bust, g.done >= g.target ? `✓ ${t("pm.pagesMet", { n: g.target })}` : t("pm.pages", {
		done: g.done,
		n: g.target
	})) : "";
	const rest = left && left.n > 0 ? h("span", { class: "page-light-pill" }, mt(left.n === 1 ? "mt.pm.left1" : "mt.pm.left", {
		n: left.n,
		name: left.name
	})) : "";
	const el = h("div", {
		class: "page-light",
		"aria-hidden": "true"
	}, h("span", { class: "page-light-line" }), pill, rest);
	area.append(el);
	haptic(6);
	setTimeout(() => el.remove(), still() ? 2400 : 3200);
}
/** A surah (or a juz) finished on this page. */
function finished(surahs, juz) {
	if (!surahs.length && !juz.length) return;
	document.querySelector(".done-card")?.remove();
	const s = surahs[surahs.length - 1];
	const close = () => {
		card.classList.remove("show");
		document.removeEventListener("pointerdown", outside, true);
		window.removeEventListener("hashchange", close);
		setTimeout(() => card.remove(), 450);
	};
	const outside = (e) => {
		if (!card.contains(e.target)) close();
	};
	const card = h("section", {
		class: "done-card",
		role: "status"
	}, h("span", {
		class: "done-glow",
		"aria-hidden": "true"
	}), s ? h("p", {
		class: "done-ar",
		lang: "ar",
		dir: "rtl"
	}, s.ar) : "", h("h2", {}, s ? t("pm.surahDone", { name: surahName(s) }) : t("pm.juzDone", { n: juz[0] })), h("p", { class: "muted small" }, s ? [t("pm.ayat", { n: s.ayahs }), juz.length ? t("pm.andJuz", { n: juz[0] }) : ""].filter(Boolean).join(" · ") : t("pm.juzSub")), h("div", { class: "done-row" }, h("a", {
		class: "chip",
		href: "#/me",
		onclick: close
	}, t("pm.seeMe")), h("button", {
		class: "primary brand-btn",
		onclick: close
	}, t("pm.continue"))));
	const me = actor("done-actor");
	if (me) {
		card.prepend(me.el);
		setTimeout(() => me.cheer(juz.length ? 2600 : 2e3), 520);
	}
	document.body.append(card);
	haptic(14);
	requestAnimationFrame(() => requestAnimationFrame(() => {
		card.classList.add("show");
		setTimeout(() => flare(card, juz.length ? 3 : 2, {
			y: card.clientHeight * .3,
			size: card.clientWidth * 1.1,
			under: true
		}), 260);
	}));
	setTimeout(() => document.addEventListener("pointerdown", outside, true), 300);
	window.addEventListener("hashchange", close);
}
//#endregion
export { finished, pageCounted, surahLeft };
