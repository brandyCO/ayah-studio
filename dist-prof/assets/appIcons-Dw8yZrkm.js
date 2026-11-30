import { n as h, r as haptic, u as toast } from "./dom-DKhyu8gd.js";
import { t as Capacitor } from "./dist-5ubE-ycm.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { a as refreshAppIcon, f as themeIconUrl, h as pickedTier, m as ICON_TIERS } from "./theme-k6MlSVrf.js";
import { i as badgeStates } from "./badges-z1i7X8Bw.js";
import { r as levelOf, s as myXp } from "./xp-BAT43tP9.js";
import { r as bt } from "./badges-1NrKG80W.js";
//#region src/ui/appIcons.ts
var APP_ICONS = ICON_TIERS;
var RULES = {
	crystal: { level: 5 },
	molten: { level: 10 },
	garden: { level: 15 },
	pearl: { level: 20 },
	borealis: {
		level: 25,
		diamonds: 2
	},
	galaxy: {
		level: 30,
		diamonds: 3
	},
	starlight: {
		level: 35,
		diamonds: 4
	},
	prism: {
		level: 40,
		diamonds: 5
	},
	gate: {
		level: 45,
		diamonds: 7
	},
	light: {
		level: 50,
		diamonds: 10
	}
};
/** Each tier's colour, for its glow in the lists. */
var TIER_GLOW = {
	crystal: "#8fd0ff",
	molten: "#ff8a1a",
	garden: "#4fe0a0",
	pearl: "#7fd8f0",
	borealis: "#5ff5e0",
	galaxy: "#c87bff",
	starlight: "#9fc8ff",
	prism: "#ff7ad9",
	gate: "#9f8bff",
	light: "#ffd36b"
};
var json = (k) => {
	try {
		return JSON.parse(localStorage.getItem(k) ?? "null");
	} catch {
		return null;
	}
};
/** Which icons are won. */
function unlockedIcons() {
	const diamonds = badgeStates().filter((b) => b.earned && b.def.step >= 4).length;
	const level = levelOf(myXp());
	const out = /* @__PURE__ */ new Set();
	for (const id of ICON_TIERS) {
		const r = RULES[id];
		if (level >= r.level || r.diamonds && diamonds >= r.diamonds) out.add(id);
	}
	return out;
}
/** [your level, the tier's level], for a progress bar. */
var levelNeed = (id) => [Math.min(levelOf(myXp()), RULES[id].level), RULES[id].level];
/** Rarity in the shop: two rare, two epic, three legendary, three mythic. */
var tierRarity = (id) => {
	const i = ICON_TIERS.indexOf(id);
	return i < 2 ? "rare" : i < 4 ? "epic" : i < 7 ? "legendary" : "mythic";
};
var pickedIcon = () => pickedTier();
function wear(id) {
	try {
		if (id) localStorage.setItem("appIconPick", id);
		else localStorage.removeItem("appIconPick");
	} catch {}
	refreshAppIcon();
	haptic();
	toast(Capacitor.getPlatform() === "ios" ? bt("ic.setIos") : Capacitor.isNativePlatform() ? bt("ic.set") : bt("ic.web"));
}
var SEEN = "appIconsSeen";
var seen = () => {
	const v = json(SEEN);
	return Array.isArray(v) ? v : [];
};
/** Icons won since the user last looked at them. */
var newIcons = () => [...unlockedIcons()].filter((id) => !seen().includes(id));
var markSeen = () => {
	try {
		localStorage.setItem(SEEN, JSON.stringify([...unlockedIcons()]));
	} catch {}
};
var img = (id) => h("img", {
	class: "aic-img",
	src: `./icons/app-${id}.webp`,
	alt: "",
	width: 72,
	height: 72,
	loading: "lazy"
});
/** The app icons card (Me → Stats, under the badges): the theme's icon and the ten tiers to win. */
function iconCard() {
	const box = h("section", { class: "aic" });
	const paint = () => {
		const won = unlockedIcons(), pick = pickedIcon(), fresh = newIcons();
		const opt = (id, pic, name, sub, open) => h("div", {
			class: `aic-opt${open ? "" : " locked"}${pick === id ? " on" : ""}${id && fresh.includes(id) ? " fresh" : ""}${id ? ` r-tier${tierRarity(id) === "mythic" ? " r-myth" : ""}` : ""}`,
			style: id ? `--aic:${TIER_GLOW[id]}` : ""
		}, h("span", { class: "aic-pic" }, pic, open ? "" : h("i", {
			class: "aic-lock",
			"aria-hidden": "true"
		}, icon("lock", 22))), h("span", { class: "aic-txt" }, h("b", {}, name), h("span", { class: "muted small" }, sub), id && !open ? h("span", {
			class: "aic-bar",
			"aria-label": bt("ic.level", {
				n: levelNeed(id)[0],
				m: levelNeed(id)[1]
			})
		}, h("i", { style: `width:${Math.round(levelNeed(id)[0] / levelNeed(id)[1] * 100)}%` })) : ""), open ? h("button", {
			class: `chip${pick === id ? " on" : ""}`,
			disabled: pick === id,
			onclick: () => {
				wear(id);
				paint();
			}
		}, pick === id ? bt("ic.inUse") : bt("ic.use")) : h("span", { class: "aic-state muted small" }, bt("ic.locked")));
		const themePic = h("img", {
			class: "aic-img",
			src: themeIconUrl(),
			alt: "",
			width: 72,
			height: 72
		});
		const wasOpen = box.querySelector("details")?.open;
		const now = pick ? img(pick) : h("img", {
			class: "aic-img",
			src: themeIconUrl(),
			alt: "",
			width: 72,
			height: 72
		});
		box.replaceChildren(h("details", {
			class: "aic-fold",
			open: wasOpen ?? fresh.length > 0
		}, h("summary", {}, h("span", { class: "aic-now" }, now), h("span", { class: "aic-txt" }, h("b", { class: "aic-title" }, bt("icons")), h("span", { class: "muted small" }, `${won.size + 1} / ${APP_ICONS.length + 1}`)), h("span", {
			class: "fold-chev",
			"aria-hidden": "true"
		}, icon("down", 18))), h("p", { class: "muted small" }, bt("iconsSub")), opt("", themePic, bt("ic.theme"), bt("ic.themeSub"), true), ...APP_ICONS.map((id) => opt(id, img(id), bt(`ic.${id}`), bt(`ic.${id}How`), won.has(id)))));
		markSeen();
	};
	paint();
	return box;
}
/** On Me: a card when an icon was just won (until it is looked at). */
function newIconCard() {
	const fresh = newIcons();
	if (!fresh.length) return null;
	const id = fresh[fresh.length - 1];
	return h("a", {
		class: "aic-new r-tier",
		style: `--aic:${TIER_GLOW[id]}`,
		href: "#/me/stats"
	}, img(id), h("span", { class: "aic-txt" }, h("b", {}, bt("ic.new")), h("span", { class: "small" }, bt("ic.newSub", { name: bt(`ic.${id}`) }))), h("span", {
		class: "aic-go",
		"aria-hidden": "true"
	}, "›"));
}
//#endregion
export { newIconCard as a, unlockedIcons as c, levelNeed as i, RULES as n, pickedIcon as o, iconCard as r, tierRarity as s, APP_ICONS as t };
