import { _ as t } from "./i18n-BgKUMknB.js";
import { n as h } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { y as touchPref } from "./prefs-Dousdwez.js";
import { s as ramadanNow } from "./ramadan-CWNyozOs.js";
import { c as saveBootLook } from "./theme-k6MlSVrf.js";
//#region src/ui/living.ts
var markSources = [];
var registerMarks = (src) => void markSources.push(src);
/** Draws the marks of a built page into its right-hand margin (at most two per line). */
function paintMarks(page) {
	for (const el of page.querySelectorAll(".mp-mark")) el.remove();
	const perLine = /* @__PURE__ */ new Map();
	for (const m of markSources.flatMap((src) => src())) {
		const line = page.querySelector(`.w[data-s="${m.s}"][data-a="${m.a}"][data-p="1"]`)?.closest(".mp-line");
		if (!line) continue;
		const n = perLine.get(line) ?? 0;
		if (n >= 2) continue;
		perLine.set(line, n + 1);
		const mark = h("span", {
			class: `mp-mark ${m.kind}`,
			title: m.title,
			"data-s": String(m.s),
			"data-a": String(m.a),
			"data-kind": m.kind
		});
		mark.style.top = `${line.offsetTop + line.offsetHeight / 2}px`;
		if (n) mark.style.marginTop = `${line.offsetHeight * .3}px`;
		page.append(mark);
	}
}
var TINT_KEY = "timeTint";
function timeTintOn() {
	try {
		return localStorage.getItem(TINT_KEY) !== "off";
	} catch {
		return true;
	}
}
function setTimeTint(on) {
	try {
		localStorage.setItem(TINT_KEY, on ? "on" : "off");
	} catch {}
	touchPref("timeTint");
	applyTimeTint();
}
/** A soft bump around `centre` (hours), `half` hours wide on each side, peaking at `max` %. */
var bump = (h, centre, half, max) => {
	const d = Math.min(Math.abs(h - centre), 24 - Math.abs(h - centre));
	return d >= half ? 0 : max * (.5 + .5 * Math.cos(Math.PI * d / half));
};
/** Tint colour and strength (%) for a local time: dawn rose, Maghrib amber, night indigo; none by day. */
function timeTint(date = /* @__PURE__ */ new Date()) {
	const hour = date.getHours() + date.getMinutes() / 60;
	const lastTen = ramadanNow(date).lastTen;
	const best = [
		{
			color: "#f0b49a",
			amount: bump(hour, 5.75, 1.75, 5)
		},
		{
			color: "#e9a053",
			amount: bump(hour, 18.25, 1.75, 6)
		},
		{
			color: "#3d4f86",
			amount: lastTen ? Math.min(6, bump(hour, .5, 6, 9)) : Math.min(4, bump(hour, .5, 4.5, 6.5))
		}
	].reduce((a, b) => b.amount > a.amount ? b : a);
	return {
		color: best.color,
		amount: Math.round(best.amount * 10) / 10
	};
}
function applyTimeTint() {
	const { color, amount } = timeTintOn() ? timeTint() : {
		color: "#ffffff",
		amount: 0
	};
	const root = document.documentElement.style;
	root.setProperty("--tod", color);
	root.setProperty("--tod-amt", `${amount}%`);
	saveBootLook({ ten: ramadanNow().lastTen ? "1" : "" });
}
/** Day of Ramadan, with the user's moon-sighting shift and the Ramadan-mode preview (T7). */
var ramadanDay = (date = /* @__PURE__ */ new Date()) => ramadanNow(date).day;
var crescent = () => {
	const el = h("span", {
		class: "crescent",
		"aria-hidden": "true"
	});
	el.innerHTML = "<svg viewBox=\"0 0 24 24\" width=\"13\" height=\"13\"><path d=\"M15.5 3.2a9 9 0 1 0 5.3 15.1A7.6 7.6 0 0 1 15.5 3.2z\" fill=\"currentColor\"/></svg>";
	return el;
};
var todaySources = [];
var registerToday = (src) => void todaySources.push(src);
/** Fills `card` with today's lines; hidden when there is nothing to say. */
async function fillToday(card, onPick) {
	const items = (await Promise.all(todaySources.map(async (src) => {
		try {
			return await src();
		} catch {
			return [];
		}
	}))).flat();
	card.replaceChildren(...items.map((it) => {
		const content = [h("span", {
			class: "today-icon",
			"aria-hidden": "true"
		}, icon(it.icon, 18)), h("span", { class: "today-text" }, it.text, it.sub ? h("span", {
			class: "today-sub",
			lang: it.sub.lang,
			dir: it.sub.dir
		}, it.sub.text) : null)];
		const main = it.href ? h("a", {
			class: "today-item",
			href: it.href,
			onclick: onPick
		}, ...content) : h("button", {
			class: "today-item",
			onclick: () => {
				onPick();
				it.onClick?.();
			}
		}, ...content);
		if (!it.actions?.length) return main;
		if (it.inline) {
			const btn = (x) => {
				const kids = [x.icon ? icon(x.icon, 18) : x.label];
				const at = {
					class: "today-ico",
					title: x.label,
					"aria-label": x.label
				};
				return x.href ? h("a", {
					...at,
					href: x.href,
					onclick: onPick
				}, ...kids) : h("button", {
					...at,
					type: "button",
					onclick: () => {
						onPick();
						x.onClick?.();
					}
				}, ...kids);
			};
			return h("div", { class: "today-block inline" }, main, ...it.actions.map(btn));
		}
		return h("div", { class: "today-block" }, main, h("div", { class: "today-actions" }, ...it.actions.map((x) => x.href ? h("a", {
			class: "chip",
			href: x.href,
			onclick: onPick
		}, x.label) : h("button", {
			class: "chip",
			onclick: () => {
				onPick();
				x.onClick?.();
			}
		}, x.label))));
	}));
	card.hidden = !items.length;
}
registerToday(() => {
	const now = ramadanNow();
	return now.day ? [{
		icon: "crescent",
		text: t(now.lastTen ? "today.ramadanLastTen" : "today.ramadan", { day: now.day })
	}] : [];
});
//#endregion
export { ramadanDay as a, setTimeTint as c, paintMarks as i, timeTintOn as l, crescent as n, registerMarks as o, fillToday as r, registerToday as s, applyTimeTint as t };
