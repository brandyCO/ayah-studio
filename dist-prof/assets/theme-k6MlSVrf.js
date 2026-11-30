import { c as registerPlugin, t as Capacitor } from "./dist-5ubE-ycm.js";
import { y as touchPref } from "./prefs-Dousdwez.js";
//#region src/data/iconTiers.ts
var ICON_TIERS = [
	"crystal",
	"molten",
	"garden",
	"pearl",
	"borealis",
	"galaxy",
	"starlight",
	"prism",
	"gate",
	"light"
];
/** Old unlockable icons → the tier that is won the same way. */
var LEGACY = {
	sapphire: "garden",
	legend: "borealis",
	celestial: "prism"
};
/** The tier icon worn instead of the theme's ('' = the theme's own icon). */
function pickedTier() {
	try {
		let v = localStorage.getItem("appIconPick") ?? "";
		if (LEGACY[v]) {
			v = LEGACY[v];
			localStorage.setItem("appIconPick", v);
		}
		return ICON_TIERS.includes(v) ? v : "";
	} catch {
		return "";
	}
}
//#endregion
//#region src/ui/theme.ts
var THEMES = [
	{
		id: "emerald",
		name: "Emerald",
		hue: 160,
		fill: ["#05573d", "#0f8273"],
		neon: ["#22b3a0", "#5eead4"],
		accentLight: "#0a6e55",
		accentDark: "#3dd1ad",
		accentInkDark: "#04201a"
	},
	{
		id: "aurora",
		name: "Aurora",
		hue: 175,
		fill: [
			"#006b54",
			"#00607a",
			"#4b3bb8"
		],
		neon: [
			"#00f5a0",
			"#00d9f5",
			"#8b7bff"
		],
		accentLight: "#00695c",
		accentDark: "#2ef0c4",
		accentInkDark: "#021c18"
	},
	{
		id: "ultraviolet",
		name: "Ultraviolet",
		hue: 275,
		fill: ["#5b0fc4", "#9b14c9"],
		neon: ["#9d4dff", "#e14dff"],
		accentLight: "#6a1bd1",
		accentDark: "#c49bff",
		accentInkDark: "#1a0633"
	},
	{
		id: "synthwave",
		name: "Synthwave",
		hue: 300,
		fill: ["#b0126a", "#6d1fc2"],
		neon: [
			"#ff2d95",
			"#b86bff",
			"#3dd8ff"
		],
		accentLight: "#b0126a",
		accentDark: "#ff7ac0",
		accentInkDark: "#2a0318"
	},
	{
		id: "sunset",
		name: "Neon Sunset",
		hue: 12,
		fill: ["#c2185b", "#c2410c"],
		neon: [
			"#ff3d77",
			"#ff8a3d",
			"#ffd23d"
		],
		accentLight: "#c0254f",
		accentDark: "#ff8f6b",
		accentInkDark: "#2b0a05"
	},
	{
		id: "ocean",
		name: "Deep Ocean",
		hue: 215,
		fill: ["#0b4dd6", "#0077a8"],
		neon: ["#2b6bff", "#2ee6ff"],
		accentLight: "#0b55c9",
		accentDark: "#5cc8ff",
		accentInkDark: "#03182b"
	},
	{
		id: "gold",
		name: "Royal Gold",
		hue: 42,
		fill: ["#7a4e00", "#8f6200"],
		neon: [
			"#e0a106",
			"#ffd76a",
			"#fff0b8"
		],
		accentLight: "#855400",
		accentDark: "#ffcc4d",
		accentInkDark: "#2a1c00"
	},
	{
		id: "rose",
		name: "Rose Quartz",
		hue: 330,
		fill: ["#b3155e", "#8a2bb8"],
		neon: [
			"#ff5fa2",
			"#ff8fd0",
			"#c86bff"
		],
		accentLight: "#b0195c",
		accentDark: "#ff8fc4",
		accentInkDark: "#2b0518"
	},
	{
		id: "cyber",
		name: "Cyber Lime",
		hue: 140,
		fill: ["#2c6e00", "#00745c"],
		neon: ["#a8ff3d", "#3dffb0"],
		accentLight: "#2f6b00",
		accentDark: "#a6f55a",
		accentInkDark: "#0d1f00"
	},
	{
		id: "nebula",
		name: "Nebula",
		hue: 260,
		fill: [
			"#3a1fb8",
			"#a3137a",
			"#b5420c"
		],
		neon: [
			"#6a5cff",
			"#f72585",
			"#ffb703"
		],
		accentLight: "#5a2ad1",
		accentDark: "#b39bff",
		accentInkDark: "#120a33"
	},
	{
		id: "ice",
		name: "Arctic Ice",
		hue: 200,
		fill: ["#1d5fa8", "#4a46b8"],
		neon: [
			"#7fe7ff",
			"#a5b4ff",
			"#e0c3fc"
		],
		accentLight: "#1b5e9e",
		accentDark: "#8fdcff",
		accentInkDark: "#041a2b"
	},
	{
		id: "ember",
		name: "Ember",
		hue: 0,
		fill: ["#b80f2e", "#a8320b"],
		neon: [
			"#ff1f4b",
			"#ff6a3d",
			"#ffb199"
		],
		accentLight: "#b5122f",
		accentDark: "#ff7a7a",
		accentInkDark: "#2b0507"
	}
];
var DEFAULT_THEME = "emerald";
var KEY = "brandTheme";
function themeId() {
	try {
		const v = localStorage.getItem(KEY);
		return v && THEMES.some((x) => x.id === v) ? v : DEFAULT_THEME;
	} catch {
		return DEFAULT_THEME;
	}
}
var themeById = (id) => THEMES.find((x) => x.id === id) ?? THEMES[0];
/** `#rrggbb` + alpha → `rgba(...)`. */
function rgba(hex, a) {
	const n = parseInt(hex.slice(1), 16);
	return `rgba(${n >> 16}, ${n >> 8 & 255}, ${n & 255}, ${a})`;
}
var grad = (deg, stops) => `linear-gradient(${deg}deg, ${stops.join(", ")})`;
/** Night colours tinted towards the theme's hue. */
function night(x) {
	const h = x.hue;
	return {
		bg: `hsl(${h} 10% 6%)`,
		card: `hsl(${h} 9% 10.5%)`,
		line: `hsl(${h} 8% 17%)`,
		sel: `hsl(${h} 24% 14%)`,
		muted: `hsl(${h} 6% 62%)`,
		studio: `hsl(${h} 8% 4.5%)`,
		studioCard: `hsl(${h} 7% 10%)`,
		studioLine: `hsl(${h} 7% 16%)`,
		meta: hslHex(h, 10, 6)
	};
}
function hslHex(h, s, l) {
	s /= 100;
	l /= 100;
	const f = (n) => {
		const k = (n + h / 30) % 12;
		const c = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
		return Math.round(c * 255).toString(16).padStart(2, "0");
	};
	return `#${f(0)}${f(8)}${f(4)}`;
}
/** The CSS that overrides the brand tokens for a theme (emerald: only the night surfaces). Its selectors carry
*  [data-theme] so they win over styles.css's own :root tokens whatever the order (the boot script puts this style
*  before the stylesheet, where a plain :root lost and every theme showed emerald's accent and buttons). */
function themeCss(x) {
	const n = night(x);
	if (x.id === "emerald") return `@media (prefers-color-scheme: dark) {
  :root[data-theme] { --bg: ${n.bg}; --card: ${n.card}; --line: ${n.line}; --muted: ${n.muted}; }
}
[data-theme] body[data-view="reel"] { --bg: ${n.studio}; --card: ${n.studioCard}; --line: ${n.studioLine}; }`;
	const shadow = (a) => `0 8px 22px -10px ${rgba(x.neon[x.neon.length - 1], a)}`;
	return `:root[data-theme] {
  --accent: ${x.accentLight}; --sel-line: ${x.accentLight}; --sel: ${rgba(x.accentLight, .12)};
  --brand-fill: ${grad(45, x.fill)}; --brand-bar: ${grad(90, x.neon)}; --brand-text: ${grad(90, x.fill)};
  --brand-glow: ${rgba(x.neon[0], .18)}; --brand-shadow: ${shadow(.28)};
}
@media (prefers-color-scheme: dark) {
  :root[data-theme] {
    --bg: ${n.bg}; --card: ${n.card}; --line: ${n.line}; --muted: ${n.muted}; --sel: ${n.sel};
    --accent: ${x.accentDark}; --accent-ink: ${x.accentInkDark}; --sel-line: ${x.accentDark};
    --brand-bar: ${grad(90, x.neon)}; --brand-text: ${grad(90, x.neon)};
    --brand-glow: ${rgba(x.neon[0], .2)}; --brand-shadow: ${shadow(.6)};
  }
}
[data-theme] body[data-view="reel"] {
  --bg: ${n.studio}; --card: ${n.studioCard}; --line: ${n.studioLine};
  --accent: ${x.accentDark}; --accent-ink: ${x.accentInkDark};
  --brand-bar: ${grad(90, x.neon)}; --brand-shadow: ${shadow(.6)};
}`;
}
/** Mixes two `#rrggbb` colours (t = share of b). */
function mix(a, b, t) {
	const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
	const ch = (sh) => Math.round((pa >> sh & 255) * (1 - t) + (pb >> sh & 255) * t);
	return `#${[
		16,
		8,
		0
	].map((sh) => ch(sh).toString(16).padStart(2, "0")).join("")}`;
}
function rewardPalette(x = themeById(themeId())) {
	const n = x.neon;
	return {
		deep: x.fill[0],
		deep2: x.fill[x.fill.length - 1],
		n1: n[0],
		n2: n[Math.min(1, n.length - 1)],
		n3: n[n.length - 1],
		hi: mix(n[n.length - 1], "#ffffff", .55),
		core: mix(n[n.length - 1], "#ffffff", .85),
		ink: x.accentInkDark,
		hue: x.hue
	};
}
/** The palette as CSS custom properties (set for every theme, emerald included). */
function rewardCss(x) {
	const p = rewardPalette(x);
	return `:root {
  --rw-deep: ${p.deep}; --rw-deep2: ${p.deep2}; --rw-n1: ${p.n1}; --rw-n2: ${p.n2}; --rw-n3: ${p.n3};
  --rw-hi: ${p.hi}; --rw-core: ${p.core}; --rw-ink: ${p.ink};
  --rw-hero: ${grad(100, x.fill)}; --rw-hero-glow: 0 8px 22px -10px ${rgba(p.n3, .6)};
  --rw-night: hsl(${p.hue} 55% 13%); --rw-night2: hsl(${p.hue} 40% 7%); --rw-night3: hsl(${p.hue} 35% 4%);
}`;
}
var AppIcon = registerPlugin("AppIcon");
/** The web tab / bookmark icon: the theme's character icon (public/icons/theme-{id}.webp, scripts/make-character-icons.py). */
var themeIconUrl = (x = themeById(themeId())) => `./icons/theme-${x.id}.webp`;
function setFavicon(x) {
	const link = document.querySelector("link[rel=\"icon\"]");
	if (link) link.href = themeIconUrl(x);
}
var iconFor = "";
/** An unlockable icon the user wears instead of the theme's (src/ui/appIcons.ts; synced as account data). */
function setAppIcon(x) {
	const pick = pickedTier();
	const id = pick || x.id;
	if (iconFor === id) return;
	iconFor = id;
	if (Capacitor.isNativePlatform()) AppIcon.set({ id }).catch(() => {});
	else if (pick) {
		const link = document.querySelector("link[rel=\"icon\"]");
		if (link) link.href = `./icons/app-${pick}.webp`;
	} else setFavicon(x);
}
/** The worn icon changed: apply it (or the theme's again). */
var refreshAppIcon = () => setAppIcon(themeById(themeId()));
/** Applies the saved theme (call once at start, before the first screen). */
/** What index.html applies before the app's code is in (the first picture already in the user's colours). */
function saveBootLook(part) {
	try {
		const was = JSON.parse(localStorage.getItem("bootLook") ?? "{}");
		const now = {
			...was,
			...part
		};
		if (Object.keys(part).every((k) => was[k] === now[k])) return;
		localStorage.setItem("bootLook", JSON.stringify(now));
	} catch {}
}
function applyTheme(id = themeId()) {
	const x = themeById(id);
	let style = document.getElementById("brand-theme");
	if (!style) {
		style = document.createElement("style");
		style.id = "brand-theme";
		document.head.append(style);
	}
	style.textContent = `${themeCss(x)}\n${rewardCss(x)}`;
	document.documentElement.dataset.theme = x.id;
	saveBootLook({
		css: style.textContent,
		id: x.id
	});
	const dark = document.querySelector("meta[name=\"theme-color\"][media*=\"dark\"]");
	if (dark) dark.content = night(x).meta;
	setAppIcon(x);
	window.dispatchEvent(new Event("theme-changed"));
}
function setTheme(id) {
	try {
		localStorage.setItem(KEY, id);
	} catch {}
	applyTheme(id);
	touchPref(KEY);
}
//#endregion
export { refreshAppIcon as a, saveBootLook as c, themeCss as d, themeIconUrl as f, pickedTier as h, night as i, setTheme as l, ICON_TIERS as m, THEMES as n, rewardPalette as o, themeId as p, applyTheme as r, rgba as s, DEFAULT_THEME as t, themeById as u };
