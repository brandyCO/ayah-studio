import { f as locale } from "./i18n-BgKUMknB.js";
import { n as h } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { m as ICON_TIERS } from "./theme-k6MlSVrf.js";
import { W as streak, b as dayStates, et as dayKey, o as addDays } from "./journey-DH50JNp1.js";
import { t as isFireDay } from "./fireDays-D506bqjm.js";
import { a as levelStart, i as levelProgress, n as levelLabel, o as lookBand, s as myXp } from "./xp-BAT43tP9.js";
import { r as bt } from "./badges-1NrKG80W.js";
import { t as fe } from "./front-BN6Y0dwF.js";
import { n as RULES } from "./appIcons-Dw8yZrkm.js";
import { t as dayMark } from "./streakMoment-CRQLvuQy.js";
import { t as mpt } from "./mePages-hbQijp1w.js";
//#region src/ui/meScreens.ts
var parse = (k) => {
	const [y, m, d] = k.split("-").map(Number);
	return new Date(y, m - 1, d);
};
var firstOfMonth = (d) => dayKey(new Date(d.getFullYear(), d.getMonth(), 1));
var lastOfMonth = (d) => dayKey(new Date(d.getFullYear(), d.getMonth() + 1, 0));
var shownMonth = 0;
/** #/me/streak under the streak card: the month of lit days, the numbers, the next fire day and how it works. */
function paintStreakPage(box) {
	const s = streak();
	const now = /* @__PURE__ */ new Date();
	const month = new Date(now.getFullYear(), now.getMonth() - shownMonth, 1);
	const days = dayStates(firstOfMonth(month), lastOfMonth(month), now);
	const lit = days.filter((d) => d.state === "lit" || d.state === "revived").length;
	const lead = (parse(days[0].day).getDay() + 1) % 7;
	const wk = new Intl.DateTimeFormat(locale(), { weekday: "narrow" });
	const heads = Array.from({ length: 7 }, (_, i) => wk.format(parse(addDays("2026-01-03", i))));
	const today = dayKey(now);
	const cell = (d) => h("span", {
		class: `me-pip sk-day ${d.state}${d.day === today ? " is-today" : ""}`,
		title: d.day
	}, dayMark(d.state), h("span", { class: "me-pip-d" }, String(parse(d.day).getDate())));
	const canBack = shownMonth < 12;
	const step = (by) => () => {
		shownMonth = Math.max(0, Math.min(12, shownMonth + by));
		paintStreakPage(box);
	};
	const title = new Intl.DateTimeFormat(locale(), {
		month: "long",
		year: "numeric"
	}).format(month);
	const tile = (n, label, cls = "") => h("div", { class: `me-tile sk-tile${cls}` }, h("span", { class: "me-tile-n" }, h("b", {}, n)), h("span", {}, label));
	const freezes = (s.freeze.free ? 1 : 0) + (s.extra.free ? 1 : 0);
	let to = s.days + 1;
	while (!isFireDay(to)) to++;
	const left = to - s.days;
	box.replaceChildren(h("div", { class: "me-tiles sk-tiles" }, tile(String(s.days), mpt("mp.stCur")), tile(String(s.best), mpt("mp.stBest")), tile(String(s.weeks), mpt("mp.stWeeks")), tile(`${freezes} ❄`, mpt("mp.stFreezes"), " sk-ice")), s.days > 0 ? h("p", { class: "sk-fire" }, icon("flame", 18), left === 1 ? fe(s.litToday ? "st.fire1" : "st.fire0", { m: to }) : fe("st.fireN", {
		n: left,
		m: to
	})) : "", h("div", { class: "sk-cal" }, h("div", { class: "me-row sk-cal-head" }, h("button", {
		class: "icon-btn sk-nav",
		type: "button",
		disabled: !canBack,
		"aria-label": mpt("mp.stPrev"),
		onclick: step(1)
	}, icon("back", 20)), h("b", {}, title), h("button", {
		class: "icon-btn sk-nav sk-next",
		type: "button",
		disabled: shownMonth === 0,
		"aria-label": mpt("mp.stNext"),
		onclick: step(-1)
	}, icon("back", 20))), h("div", {
		class: "sk-grid",
		role: "list"
	}, ...heads.map((x) => h("span", {
		class: "sk-wd",
		"aria-hidden": "true"
	}, x)), ...Array.from({ length: lead }, () => h("span", { class: "sk-gap" })), ...days.map(cell)), h("p", { class: "muted small sk-lit" }, mpt("mp.stMonthLit", { n: lit }))), h("p", { class: "muted small sk-how" }, mpt("mp.stHow")));
}
/** #/me/level: the level, the XP to the next one and what the next levels unlock. */
function paintLevelPage(box) {
	const xp = myXp();
	const pr = levelProgress(xp);
	const nf = new Intl.NumberFormat(locale());
	const steps = [];
	for (const l of [
		5,
		10,
		20,
		30,
		40,
		50
	]) steps.push({
		level: l,
		label: mpt("mp.lvLook"),
		pic: h("span", {
			class: `lv-glow b${lookBand(l)}`,
			"aria-hidden": "true"
		}, icon("sparkle", 22))
	});
	for (const id of ICON_TIERS) steps.push({
		level: RULES[id].level,
		label: mpt("mp.lvIcon", { name: bt(`ic.${id}`) }),
		pic: h("img", {
			class: "lv-ic",
			src: `./icons/app-${id}.webp`,
			alt: "",
			width: 40,
			height: 40,
			loading: "lazy"
		})
	});
	steps.sort((a, b) => a.level - b.level);
	const next = steps.filter((x) => x.level > pr.level).slice(0, 4);
	const got = steps.filter((x) => x.level <= pr.level).slice(-2);
	const row = (x, done) => h("div", { class: `lv-step${done ? " done" : ""}` }, x.pic, h("span", { class: "lv-step-t" }, h("b", {}, x.label), h("span", { class: "muted small" }, levelLabel(x.level))), done ? h("span", { class: "lv-ok" }, mpt("mp.lvGot")) : h("span", { class: "lv-need muted small" }, `${nf.format(Math.max(0, levelStart(x.level) - xp))} XP`));
	box.replaceChildren(h("div", { class: "lv-hero" }, h("span", { class: "lv-num" }, String(pr.level)), h("b", { class: "lv-name" }, levelLabel(pr.level)), h("span", { class: "muted small" }, mpt("mp.lvXp", { n: nf.format(xp) })), h("span", {
		class: "goal-bar lv-bar",
		role: "progressbar",
		"aria-valuemin": "0",
		"aria-valuemax": "100",
		"aria-valuenow": String(Math.round(pr.p * 100))
	}, h("i", { style: `--p:${pr.p}` })), h("span", { class: "small" }, pr.level >= 50 ? mpt("mp.lvMax") : mpt("mp.lvNext", {
		n: nf.format(pr.need),
		level: levelLabel(pr.level + 1)
	}))), next.length ? h("h2", { class: "me-h" }, mpt("mp.lvUnlocks")) : "", ...next.map((x) => row(x, false)), ...got.reverse().map((x) => row(x, true)), h("p", { class: "muted small sk-how" }, mpt("mp.lvHow")), h("a", {
		class: "chip lv-ranks",
		href: "#/ranks"
	}, icon("trophy", 18), mpt("mp.lvRanks")));
}
//#endregion
export { paintLevelPage, paintStreakPage };
