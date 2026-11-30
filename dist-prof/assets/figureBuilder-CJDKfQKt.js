import { _ as t } from "./i18n-BgKUMknB.js";
import { n as h, r as haptic, u as toast } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { $ as wallet, B as shopHas, z as shopAdd } from "./garden-gyDagufg.js";
import { a as PRICE, b as parse, c as SWATCH, f as bustMarkup, h as hairHidden, l as WARDROBE, m as figureSvg, n as DEFAULT, o as PRIZE, p as encode, v as normalize, x as random, y as options } from "./figure-DfeiMjwb.js";
import { i as ownsPiece } from "./wardrobe-s-Wc8i5V.js";
import { t as rt } from "./ranks-BuLb7hfF.js";
import { Rt as setFigure } from "./ranks-LCPRA48y.js";
import { l as reduced, s as own } from "./juice-yzn13Wje.js";
import { n as sfx } from "./sfx-Feq6cbZ7.js";
import { a as layer, c as poseClass, i as hop, l as sparkle, r as glance, s as nod } from "./actor-CKGU5Uxr.js";
//#region src/ui/figureBuilder.ts
var TABS = [
	"body",
	"wardrobe",
	"skin",
	"eyes",
	"brows",
	"mouth",
	"cheeks",
	"age",
	"hair",
	"beard",
	"head",
	"wrap",
	"outfit",
	"pattern",
	"acc",
	"glasses",
	"hold",
	"pose",
	"bg"
];
/** Face tabs (round 5): shown only with a face; their tiles zoom in on it. */
var FACE = /* @__PURE__ */ new Set([
	"eyes",
	"brows",
	"mouth",
	"cheeks",
	"age"
]);
var RARITY = [
	"legendary",
	"epic",
	"rare",
	"cute"
];
/** A wardrobe piece (earned, never sold) other than the champion's outfit, which has its own rule. */
var piece = (slot, v) => key(slot, v) !== "outfit:6" ? WARDROBE[key(slot, v)] : void 0;
/** The colour each tab can also change. */
var COLOUR = {
	hair: "hairC",
	beard: "hairC",
	brows: "hairC",
	age: "hairC",
	head: "headC",
	wrap: "headC",
	outfit: "outC",
	pattern: "outC"
};
/** Tiles that show the whole character (the rest show head and shoulders). */
var WHOLE = /* @__PURE__ */ new Set([
	"body",
	"outfit",
	"pattern",
	"acc",
	"hold",
	"pose",
	"wardrobe"
]);
var key = (slot, v) => `${slot}:${v}`;
var shopId = (slot, v) => `fg:${slot}:${v}`;
var owned = (slot, v) => piece(slot, v) ? ownsPiece(key(slot, v)) : !PRICE[key(slot, v)] || shopHas(shopId(slot, v));
var label = (slot, v) => rt(`fb.${slot}.${v}`);
function disc(f, size) {
	const s = h("span", {
		class: "fb-disc",
		"aria-hidden": "true"
	});
	s.innerHTML = `<svg viewBox="2 2 36 36" width="${size}" height="${size}">${bustMarkup(f, 18)}</svg>`;
	return s;
}
/** Opens the builder; `done` runs after the character was saved (or taken off). */
function openBuilder(s, done, first = "body") {
	let f = parse(s.figure) ?? { ...DEFAULT };
	let tab = first;
	const champion = (s.wins ?? 0) > 0;
	const stage = h("div", { class: "fb-stage" });
	const tabs = h("div", {
		class: "fb-tabs",
		role: "tablist"
	});
	const panel = h("div", {
		class: "fb-panel",
		role: "tabpanel"
	});
	const wear = h("button", { class: "primary brand-btn fb-wear" });
	const light = h("span", { class: "fb-light" });
	const faceChips = h("div", {
		class: "fb-face chips",
		role: "group",
		"aria-label": rt("fb.face")
	});
	const cost = () => Object.entries(PRICE).filter(([k]) => {
		const [slot, v] = k.split(":");
		return f[slot] === Number(v) && !owned(slot, Number(v));
	}).reduce((a, [, p]) => a + p, 0);
	const prizeOn = () => key("outfit", f.outfit) === PRIZE;
	/** A worn wardrobe piece not earned yet: it can be tried on, not worn. */
	const unearned = () => [
		"outfit",
		"hold",
		"glasses",
		"bg"
	].find((sl) => piece(sl, f[sl]) && !owned(sl, f[sl]));
	let lastSlot = null;
	const react = () => {
		const faceSlot = lastSlot === "eyes" || lastSlot === "brows" || lastSlot === "mouth" || lastSlot === "cheeks" || lastSlot === "age";
		if (faceSlot) nod(stage, 4);
		else if (lastSlot === "head" || lastSlot === "headC" || lastSlot === "wrap" || lastSlot === "glasses" || lastSlot === "face" || lastSlot === "hair" || lastSlot === "hairC" || lastSlot === "beard") {
			nod(stage);
			hop(stage, 10, 480);
		} else hop(stage);
		if (f.face && !faceSlot && lastSlot !== "face") expr("happy", 900);
		idleAt = performance.now();
	};
	let idleAt = performance.now();
	const idle = window.setInterval(() => {
		if (!d.open || document.hidden || performance.now() - idleAt < 4e3) return;
		idleAt = performance.now() + Math.random() * 3e3;
		const r = Math.random();
		if (r < .35 && f.face) glance(stage);
		else if (r < .5 && f.face) expr(Math.random() < .5 ? "happy" : "wow", 1100);
		else if (r < .75) nod(stage, 3);
		else hop(stage, 12, 520);
	}, 1e3);
	let exprT = 0;
	const expr = (x, ms) => {
		if (!f.face) return;
		clearTimeout(exprT);
		stage.querySelectorAll("svg.fg").forEach((e) => e.classList.add(`xp-${x}`));
		exprT = window.setTimeout(() => stage.querySelectorAll("svg.fg").forEach((e) => e.classList.remove(`xp-${x}`)), ms);
	};
	const paintStage = (hop) => {
		const bg = SWATCH.bg[f.bg];
		stage.style.setProperty("--fb-a", bg[0]);
		stage.style.setProperty("--fb-b", bg[1]);
		stage.innerHTML = figureSvg(f, {
			label: rt("fb.title"),
			actor: true
		});
		layer(stage);
		if (hop) {
			react();
			sfx.pop(Math.floor(Math.random() * 3));
		}
		const c = cost();
		const un = unearned();
		wear.textContent = prizeOn() && !champion ? rt("fb.prize") : un ? rt("fb.earn") : c ? rt("fb.buy", { n: c }) : rt("fb.wear");
		wear.toggleAttribute("disabled", prizeOn() && !champion || !!un);
		light.textContent = `✦ ${wallet().toLocaleString()}`;
		faceChips.replaceChildren(...[0, 1].map((v) => h("button", {
			class: `chip${f.face === v ? " on" : ""}`,
			"aria-pressed": String(f.face === v),
			onclick: () => {
				if (f.face !== v) {
					lastSlot = "face";
					f = {
						...f,
						face: v
					};
					if (v) tab = "eyes";
					paintStage(true);
					paintTabs();
					paintPanel();
				}
			}
		}, rt(v ? "fb.faceOn" : "fb.faceOff"))));
	};
	const set = (slot, v) => {
		if (f[slot] === v) return;
		lastSlot = slot;
		f = normalize({
			...f,
			[slot]: v
		});
		paintStage(true);
		paintTabs();
		paintPanel();
	};
	const visible = (x) => x === "wardrobe" || (FACE.has(x) ? !!f.face : x === "hair" ? options("hair", f).length > 0 && !hairHidden(f) : options(x, f).length > 1);
	const paintTabs = () => {
		if (!visible(tab)) tab = "body";
		tabs.replaceChildren(...TABS.filter(visible).map((x) => h("button", {
			class: `chip${x === tab ? " on" : ""}`,
			role: "tab",
			"aria-selected": String(x === tab),
			onclick: () => {
				tab = x;
				haptic();
				paintTabs();
				paintPanel();
			}
		}, rt(`fb.tab.${x}`))));
	};
	const tile = (slot, v) => {
		const g = normalize({
			...f,
			[slot]: v
		});
		const on = f[slot] === v;
		const price = PRICE[key(slot, v)];
		const pc = WARDROBE[key(slot, v)];
		const locked = key(slot, v) === "outfit:6" && !champion || !!piece(slot, v) && !owned(slot, v);
		const art = h("span", {
			class: "fb-art",
			"aria-hidden": "true"
		});
		art.innerHTML = WHOLE.has(slot) ? figureSvg(g, { still: true }) : `<svg viewBox="2 2 36 36">${bustMarkup(g, 18, FACE.has(slot))}</svg>`;
		const how = pc ? rt(`fb.how.${key(slot, v) === "outfit:6" ? "week" : pc.how}`) : "";
		const name = slot === "bg" ? v >= 8 ? label(slot, v) : rt("fb.tab.bg") : label(slot, v);
		return h("button", {
			class: `fb-tile${on ? " on" : ""}${locked ? " locked" : ""}${pc ? ` r-${pc.r}` : ""}`,
			"aria-pressed": String(on),
			"aria-label": name + (pc ? ` · ${rt(`fb.r.${pc.r}`)}` : "") + (price && !owned(slot, v) ? ` · ✦ ${price}` : locked ? ` · ${key(slot, v) === "outfit:6" ? rt("fb.prize") : how}` : ""),
			onclick: () => {
				set(slot, v);
				if (locked && piece(slot, v)) toast(rt("fb.tryOn", { how }));
			}
		}, art, pc ? h("span", { class: "fb-rar" }, rt(`fb.r.${pc.r}`)) : "", h("span", { class: "fb-name small" }, name), locked && piece(slot, v) ? h("span", { class: "fb-how" }, how) : "", price && !owned(slot, v) ? h("span", { class: "fb-price" }, `✦ ${price}`) : "", key(slot, v) === "outfit:6" ? h("span", { class: "fb-price prize" }, icon("trophy", 14), "#1") : "");
	};
	const swatches = (slot) => h("div", {
		class: "fb-swatches",
		role: "group",
		"aria-label": rt("fb.colour")
	}, ...options(slot, f).filter((v) => !piece(slot, v) || owned(slot, v)).map((v) => {
		const [a, b] = SWATCH[slot][v];
		const price = PRICE[key(slot, v)];
		return h("button", {
			class: `fb-sw${f[slot] === v ? " on" : ""}`,
			style: `--a:${a};--b:${b}`,
			"aria-pressed": String(f[slot] === v),
			"aria-label": `${rt("fb.colour")} ${v + 1}${price && !owned(slot, v) ? ` · ✦ ${price}` : ""}`,
			onclick: () => set(slot, v)
		}, price && !owned(slot, v) ? h("span", { class: "fb-price" }, `✦${price}`) : "");
	}));
	const paintPanel = () => {
		const kids = [];
		if (tab === "wardrobe") {
			const all = Object.entries(WARDROBE).map(([k, p]) => {
				const [sl, v] = k.split(":");
				return {
					slot: sl,
					v: Number(v),
					p
				};
			}).filter((x) => options(x.slot, f).includes(x.v)).sort((a, b) => RARITY.indexOf(a.p.r) - RARITY.indexOf(b.p.r) || Number(owned(b.slot, b.v)) - Number(owned(a.slot, a.v)));
			kids.push(h("p", { class: "muted small fb-wd-sub" }, rt("fb.wardrobeSub")), h("div", { class: "fb-grid" }, ...all.map((x) => tile(x.slot, x.v))));
		} else if (tab === "skin" || tab === "bg") kids.push(swatches(tab));
		else {
			const c = COLOUR[tab];
			if (c && (tab !== "head" || f.head !== 0 && f.head < 8) && (tab !== "beard" || f.beard !== 0)) kids.push(swatches(c));
			kids.push(h("div", { class: "fb-grid" }, ...options(tab, f).filter((v) => !piece(tab, v) || owned(tab, v)).map((v) => tile(tab, v))));
			if (tab === "hold" && f.hold === 3) kids.push(h("p", { class: "muted small" }, rt("fb.standNote")));
		}
		panel.replaceChildren(...kids);
	};
	let rolling = false;
	const surprise = () => {
		if (rolling) return;
		if (reduced()) {
			f = random(f.face);
			lastSlot = null;
			paintStage(true);
			paintTabs();
			paintPanel();
			return;
		}
		rolling = true;
		const steps = [
			0,
			70,
			150,
			245,
			360
		];
		steps.forEach((ms, i) => setTimeout(() => {
			f = random(f.face);
			if (i < steps.length - 1) {
				paintStage(false);
				sfx.tick();
				const mv = stage.querySelector(".fg-mv");
				if (mv) own(mv);
				mv?.animate([{ transform: "scale(1.04, .96)" }, { transform: "none" }], { duration: 90 });
				return;
			}
			lastSlot = null;
			paintStage(true);
			paintTabs();
			paintPanel();
			rolling = false;
		}, ms));
	};
	const close = () => d.close();
	const d = h("dialog", {
		class: "fb",
		"aria-label": rt("fb.title")
	}, h("div", { class: "fb-top" }, h("button", {
		class: "icon-btn",
		"aria-label": t("common.close"),
		onclick: close
	}, "✕"), h("h2", {}, rt("fb.title")), light), stage, faceChips, tabs, panel, h("div", { class: "fb-foot" }, h("button", {
		class: "chip",
		onclick: surprise
	}, icon("dice", 18), rt("fb.random")), wear), s.figure ? h("button", {
		class: "fb-classic small",
		onclick: async () => {
			try {
				await setFigure(null);
				close();
				done();
			} catch (e) {
				toast(e.message);
			}
		}
	}, rt("fb.classic")) : "");
	wear.addEventListener("click", async () => {
		if (prizeOn() && !champion) {
			toast(rt("fb.prize"));
			return;
		}
		const c = cost();
		if (c > wallet()) {
			toast(rt("fb.noLight", { n: c - wallet() }));
			return;
		}
		try {
			await setFigure(encode(f));
			for (const [k, p] of Object.entries(PRICE)) {
				const [slot, v] = k.split(":");
				if (f[slot] === Number(v) && !owned(slot, Number(v))) shopAdd(shopId(slot, Number(v)), p);
			}
			sfx.shimmer();
			if (!reduced()) {
				wear.toggleAttribute("disabled", true);
				poseClass(stage, "cheer", true);
				hop(stage, 34, 600);
				sparkle(stage);
				setTimeout(() => {
					hop(stage, 18, 480);
					sparkle(stage, 8);
				}, 560);
				await new Promise((r) => setTimeout(r, 1100));
			}
			close();
			done();
		} catch (e) {
			toast(e.message);
		}
	});
	d.addEventListener("close", () => {
		clearInterval(idle);
		d.remove();
	});
	window.addEventListener("hashchange", close, { once: true });
	document.body.append(d);
	d.showModal();
	paintStage(false);
	paintTabs();
	paintPanel();
}
/** A small preview of a worn character (or a prompt to make one) for the look sheet. */
function builderCard(s, open) {
	const f = parse(s.figure);
	return h("button", {
		class: "fb-card me-card",
		onclick: open
	}, f ? disc(f, 64) : h("span", {
		class: "fb-card-new",
		"aria-hidden": "true"
	}, "+"), h("span", { class: "fb-card-txt" }, h("b", {}, rt(f ? "fb.edit" : "fb.open")), h("span", { class: "muted small" }, rt("fb.sub"))), h("span", {
		class: "muted",
		"aria-hidden": "true"
	}, "›"));
}
//#endregion
export { openBuilder as n, builderCard as t };
