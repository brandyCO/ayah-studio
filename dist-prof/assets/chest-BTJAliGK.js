const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./celebrate-LPPESpMk.js","./celebrate-BWXqjiGI.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./dom-DKhyu8gd.js","./theme-k6MlSVrf.js","./dist-5ubE-ycm.js","./prefs-Dousdwez.js","./badges-z1i7X8Bw.js","./auth-DVcxtb_2.js","./config-CTbKjme1.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./journey-DH50JNp1.js","./badges-1NrKG80W.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./rig-DinEcAO4.js","./actor-CKGU5Uxr.js","./figure-DfeiMjwb.js","./actor-GfJUNNEW.css","./flat-G2nwEkfk.js","./roomHQ-aNJMU2Yd.js","./badge-vC6k9b-a.js","./offscreen-DBRBPcqs.js","./hifzBadge-CJFELdWd.js","./flame-KPLhSS4M.js","./flatFireCore-GQkK2sUz.js","./sparks-DhqDqWPz.js","./flare-CURCBox0.js","./moments-C6Di4vpj.js","./fps-CSlqGfIj.js","./celebrate-CH1BvB1y.css","./cel-DOWREmse.css","./sfx-DY6WIuX1.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h } from "./dom-DKhyu8gd.js";
import { o as rewardPalette } from "./theme-k6MlSVrf.js";
import { o as shine, s as starPath, t as circlePath } from "./flat-G2nwEkfk.js";
import { n as two, t as edge } from "./roomHQ-aNJMU2Yd.js";
//#region src/ui/chest.ts
var chestTier = (light) => light >= 100 ? 4 : light >= 50 ? 3 : light >= 25 ? 2 : light >= 15 ? 1 : 0;
var MATS = [
	{
		body: ["#c98a52", "#9a6033"],
		edge: "#5e3a20",
		metal: ["#c3c9cf", "#868d95"],
		line: "#7a4a26",
		planks: true
	},
	{
		body: ["#bd6a3a", "#8a4421"],
		edge: "#4e2512",
		metal: ["#ffd877", "#cf9530"],
		line: "#6a3216",
		planks: true
	},
	{
		body: ["#7c4428", "#542b17"],
		edge: "#2a140b",
		metal: ["#ffe08a", "#d39a2e"],
		line: "#3a1d0e",
		star: true
	},
	{
		body: ["#19a67b", "#0b6b4e"],
		edge: "#043427",
		metal: ["#ffe39a", "#d6a033"],
		line: "#075a41",
		star: true,
		gems: true
	},
	{
		body: ["#ffcd45", "#d18a1c"],
		edge: "#6e4508",
		metal: ["#fffaf0", "#d6cdb8"],
		line: "#c58f2c",
		star: true,
		gems: true,
		glow: true
	}
];
var uid = 0;
var rr = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
/** The chest picture (viewBox 80 × 76), in the characters' flat two-tone style. The lid is its own group
*  (`.ck-lid`) so it can open; the shapes keep their places so the moment's cracks line up.
*  Speed (owner 2026-11-10, "60fps, every animation"): the picture is a stack of SVGs with the same view-box —
*  aura, shadow, the light in the seam, box, lid, four glints — and every moving part is an HTML layer
*  (`span.ck-aura`, `.ck-mouth`, `.ck-lid`, `.ck-gl`) the compositor moves without repainting anything. */
function chestArt(tier) {
	const m = MATS[tier];
	const P = rewardPalette();
	const id = `ck${++uid}`;
	const [mb, ms] = m.metal;
	const box = rr(11, 36, 58, 31, 5);
	const lid = "M10 37V27Q10 13 40 13Q70 13 70 27V37Z";
	const lock = "M33.5 36H46.5V47Q46.5 51.5 40 53.5Q33.5 51.5 33.5 47Z";
	const planks = m.planks ? `<path d="M12 46.5H68M12 56H68" stroke="${m.line}" stroke-opacity=".5" stroke-width="1.6"/>` + [
		[14.5, 42],
		[14.5, 51],
		[65.5, 42],
		[65.5, 51]
	].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="${m.edge}" opacity=".5"/>`).join("") : "";
	const lidPlank = m.planks ? `<path d="M13 25.5H67" stroke="${m.line}" stroke-opacity=".45" stroke-width="1.5"/>` : "";
	const gem = (x, y, c, d) => `${two(circlePath(x, y, 2.6), c, d, -.8, -.8)}<circle cx="${x - .9}" cy="${y - .9}" r=".8" fill="#fff" opacity=".9"/>`;
	const plate = (x, y, w, h) => two(rr(x, y, w, h, 1.4), mb, ms, -1.2, -1.2);
	const grad = `<radialGradient id="${id}g" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${P.core}"/><stop offset=".45" stop-color="${P.hi}" stop-opacity=".8"/><stop offset="1" stop-color="${P.n3}" stop-opacity="0"/></radialGradient>`;
	const sv = (inner, vb = "0 0 80 76") => `<svg viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
	const el = h("span", {
		class: "ck-art",
		"aria-hidden": "true"
	});
	el.innerHTML = `
    <span class="ck-aura">${sv(`<defs>${grad}</defs>${m.glow ? Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} 40 40)" d="M40 40L37.5 2H42.5Z" fill="${P.hi}" opacity="${i % 2 ? .18 : .32}"/>`).join("") : ""}<circle cx="40" cy="40" r="34" fill="url(#${id}g)" opacity=".5"/>`)}</span>
    ${sv(`<ellipse class="ck-shadow" cx="40" cy="71.5" rx="28" ry="3.8" fill="#000" fill-opacity=".2"/>`)}
    <span class="ck-mouth">${sv(`<ellipse cx="40" cy="37" rx="27" ry="6" fill="url(#${id}g)"/>`)}</span>
    ${sv(`<g class="ck-box">
      ${edge(box, m.edge, 3)}
      ${two(box, m.body[0], m.body[1], -3, -3)}
      ${planks}
      <rect x="11" y="36" width="58" height="4.5" fill="${m.edge}" fill-opacity=".38"/>
      ${plate(18, 36, 6, 31)}${plate(56, 36, 6, 31)}
      ${tier >= 1 ? two("M11 58H17.5V67H16Q11 67 11 62Z", mb, ms, -1, -1) + two("M69 58H62.5V67H64Q69 67 69 62Z", mb, ms, -1, -1) : ""}
      ${m.gems ? gem(21, 56, "#ff6b7d", "#c32a43") + gem(59, 56, "#6fe0f5", "#1f9cc0") : ""}
      ${edge(lock, m.edge, 1.6)}${two(lock, mb, ms, -1.6, -1.6)}
      <circle cx="40" cy="43" r="2.2" fill="${m.edge}"/><path d="M39.1 43.8L38.5 48.4H41.5L40.9 43.8Z" fill="${m.edge}"/>
      ${shine("M14.5 59V46", 2.2, .3)}
    </g>`)}
    <span class="ck-lid">${sv(`
      ${two(lid, m.body[0], m.body[1], -3, -3)}
      ${lidPlank}
      ${shine("M15 21.5Q22 16.8 36 16.2", 2.4, .4)}
      ${two("M18 37V18.2Q20.5 16.6 24 15.9V37Z", mb, ms, -1.2, -1.2)}
      ${two("M62 37V18.2Q59.5 16.6 56 15.9V37Z", mb, ms, -1.2, -1.2)}
      ${edge(rr(9, 33, 62, 5, 2), m.edge, 1.4)}${two(rr(9, 33, 62, 5, 2), mb, ms, -1, -1.2)}
      ${m.star ? `<g class="ck-star">${edge(starPath(40, 24.5, 7.8, 5.6), m.edge, 1.2)}${two(starPath(40, 24.5, 7.8, 5.6), mb, ms, -1.4, -1.4)}</g><circle cx="40" cy="24.5" r="2.3" fill="${m.glow ? P.core : m.edge}"/>` : ""}
      ${m.gems ? gem(21, 26, "#6fe0f5", "#1f9cc0") + gem(59, 26, "#ff6b7d", "#c32a43") : ""}`)}</span>
    ${m.glow || tier >= 2 ? `<span class="ck-glints">${[
		[16, 12],
		[66, 16],
		[70, 44],
		[9, 50]
	].map(([x, y], i) => `<span class="ck-gl" style="--i:${i};left:${((x - 3) / .8).toFixed(2)}%;top:${((y - 3) / .76).toFixed(2)}%">${sv("<path fill=\"#fff\" d=\"M0 -3L.8 -.8L3 0L.8 .8L0 3L-.8 .8L-3 0L-.8 -.8Z\"/>", "-3 -3 6 6")}</span>`).join("")}</span>` : ""}`;
	return el;
}
var seen = null;
var preloaded = false;
function preload() {
	if (preloaded) return;
	preloaded = true;
	const go = () => {
		__vitePreload(() => import("./celebrate-LPPESpMk.js"), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34]), import.meta.url);
		__vitePreload(() => import("./sfx-DY6WIuX1.js").then((m) => m.warmSounds()), __vite__mapDeps([35,17]), import.meta.url);
	};
	if ("requestIdleCallback" in window) requestIdleCallback(go, { timeout: 2500 });
	else setTimeout(go, 800);
}
function watch(el) {
	if (typeof IntersectionObserver === "undefined") return;
	seen ??= new IntersectionObserver((es) => {
		for (const e of es) {
			e.target.classList.toggle("off", !e.isIntersecting);
			if (e.isIntersecting) preload();
		}
	});
	seen.observe(el);
}
/** A goal's chest: the picture, its state and the Light it holds. `onOpen` runs when a ready chest is tapped. */
function chest(light, state, label, onOpen) {
	const tier = chestTier(light);
	const art = chestArt(tier);
	const amount = h("span", { class: "ck-amt" }, `✦ ${light}`);
	if (state === "ready" && onOpen) {
		const b = h("button", {
			class: `chest t${tier} ready`,
			type: "button",
			"aria-label": label,
			onclick: () => onOpen(b)
		}, art, amount);
		watch(b);
		return b;
	}
	return h("span", {
		class: `chest t${tier} ${state}`,
		role: "img",
		"aria-label": label
	}, art, amount);
}
//#endregion
export { chestArt as n, chestTier as r, chest as t };
