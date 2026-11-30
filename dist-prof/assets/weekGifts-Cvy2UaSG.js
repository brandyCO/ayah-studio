const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./shop-D8kuXJFF.js","./backCloses-CHHxEp2z.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./dom-DKhyu8gd.js","./icons-YSrudWjy.js","./journey-DH50JNp1.js","./prefs-Dousdwez.js","./config-CTbKjme1.js","./rankDay-DEGU64ki.js","./garden-gyDagufg.js","./auth-DVcxtb_2.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./dist-5ubE-ycm.js","./figure-DfeiMjwb.js","./wardrobe-s-Wc8i5V.js","./ramadan-CWNyozOs.js","./season-CBBvTCD8.js","./limited-DsSdRRjf.js","./roomItems-CBf4goP3.js","./shop-RfHrp5M9.js","./badges-1NrKG80W.js","./front-BN6Y0dwF.js","./ranks-BuLb7hfF.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./actor-CKGU5Uxr.js","./rig-DinEcAO4.js","./actor-GfJUNNEW.css","./flat-G2nwEkfk.js","./deco-Tz15L_CX.js","./deco-1QrA-KBl.css","./rankAvatars-CpXZPCtb.js","./effects-Cnm1uFcm.js","./coverPage-DLRFVHm9.js","./news-CXknTKyw.js","./lightChip-CstGjd--.js","./lightChip-BAcUgTUI.css","./svgPicture-BhCCttkh.js","./shop-B7JwQ5LI.js","./lampWall-CpJ8bO2t.js","./appIcons-Dw8yZrkm.js","./theme-k6MlSVrf.js","./badges-z1i7X8Bw.js","./xp-BAT43tP9.js","./weekGift-qhbVHZz1.js","./room-Cowg4oez.js","./roomHQ-aNJMU2Yd.js","./badge-vC6k9b-a.js","./offscreen-DBRBPcqs.js","./hifzBadge-CJFELdWd.js","./room-CZ4IlNq1.css","./roomShop-7D5roOev.js","./shop-4i11ii2f.css","./figureBuilder-DjMM5CCi.js","./figureBuilder-CJDKfQKt.js","./ranks-LCPRA48y.js","./fireDays-D506bqjm.js","./unlock-CYjLtxcJ.js","./unlock-DnNWwcW0.js","./flare-CURCBox0.js","./unlock-Dy0agp_9.css","./celebrate-LPPESpMk.js","./celebrate-BWXqjiGI.js","./chest-BTJAliGK.js","./chest-Bj_KfdK1.css","./flame-KPLhSS4M.js","./flatFireCore-GQkK2sUz.js","./sparks-DhqDqWPz.js","./moments-C6Di4vpj.js","./fps-CSlqGfIj.js","./celebrate-CH1BvB1y.css","./cel-DOWREmse.css","./sfx-DY6WIuX1.js"])))=>i.map(i=>d[i]);
import { a as syncNow, t as firstSyncPending } from "./sync-Xh4JtjJP.js";
import { f as locale } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, r as haptic } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { n as markRevealed, t as daysOpened } from "./reveal-DWLB120N.js";
import { t as fe } from "./front-BN6Y0dwF.js";
import { t as rt } from "./ranks-BuLb7hfF.js";
import { c as popIn, f as squash, l as reduced, p as stagger, u as rise } from "./juice-yzn13Wje.js";
import { o as myFigureCode } from "./actor-CKGU5Uxr.js";
import { r as freezeArt } from "./flat-G2nwEkfk.js";
import { n as chestArt, r as chestTier } from "./chest-BTJAliGK.js";
import { t as flare } from "./flare-CURCBox0.js";
import { a as lookName, i as avatar } from "./rankAvatars-CpXZPCtb.js";
import { t as pieceArt } from "./wardrobeCard-DqWnvUZs.js";
import { c as lanternsNeed, i as giftsOn, n as claimGift, o as jumuahPiece, r as giftView, s as lanternsLit } from "./weekGift-qhbVHZz1.js";
import { n as tileArt } from "./roomShop-7D5roOev.js";
//#region src/ui/weekGifts.ts
var NS = "http://www.w3.org/2000/svg";
/** A small paper lantern, lit (warm glow and flame) or waiting (grey). Friday's six, and the lamp refill's picture. */
function lantern(lit, size = 18) {
	const s = document.createElementNS(NS, "svg");
	s.setAttribute("viewBox", "0 0 24 30");
	s.setAttribute("width", String(size));
	s.setAttribute("height", String(Math.round(size * 1.25)));
	s.setAttribute("aria-hidden", "true");
	const [b, sh, w] = lit ? [
		"#ffcf55",
		"#d39a26",
		"#fff3c2"
	] : [
		"#b9b2cc",
		"#8e86a6",
		"#ddd8ea"
	];
	s.innerHTML = `${lit ? "<circle cx=\"12\" cy=\"16\" r=\"11\" fill=\"#ffd27a\" opacity=\".45\"/>" : ""}<path d="M8 6.5h8l-1.2 3H9.2z" fill="${sh}"/><path d="M10.6 3.2h2.8v3.3h-2.8z" fill="${sh}"/><path d="M7.6 9.5h8.8c.9 0 1.4.5 1.4 1.4v9.6c0 1.3-1 2.3-2.3 2.3H8.5c-1.3 0-2.3-1-2.3-2.3v-9.6c0-.9.5-1.4 1.4-1.4z" fill="${b}"/><path d="M8.8 11.4h6.4v8.8c0 .6-.4 1-1 1h-4.4c-.6 0-1-.4-1-1z" fill="${w}"/>` + (lit ? "<path d=\"M12 12.6c1.6 1.8 2.3 3.2 2.3 4.6a2.3 2.3 0 0 1-4.6 0c0-1.4.7-2.8 2.3-4.6z\" fill=\"#ff8a2e\"/><path d=\"M12 15.6c.7.8 1 1.4 1 2a1 1 0 0 1-2 0c0-.6.3-1.2 1-2z\" fill=\"#ffe27a\"/>" : "") + `<path d="M6.6 22.8h10.8l1 2.4H5.6z" fill="${sh}"/>`;
	return s;
}
var frameNo = (id) => +id.split(":")[1];
var frameArtEl = (id, size) => avatar(0, 0, size, frameNo(id), myFigureCode());
var frameLabel = (id) => lookName("frame", frameNo(id), document.documentElement.lang === "ar") ?? fe("wg.frame");
/** A chest at rest as one picture (Marwan 2026-11-24: the calendar lagged opening on a slow phone): its still layers
*  (shadow, box, lid) joined into one SVG image, made once per tier and theme, instead of ~6 stacked SVGs a tile
*  the phone has to lay out and paint. The moving parts (aura, open mouth, glints) are left out; they show only
*  when a chest is ready to open, which the calendar never shows. */
var stills = /* @__PURE__ */ new Map();
function stillChest(tier) {
	const key = `${tier}|${getComputedStyle(document.documentElement).getPropertyValue("--rw-n3")}`;
	let src = stills.get(key);
	if (!src) {
		const art = chestArt(tier);
		art.querySelectorAll(".ck-aura, .ck-mouth, .ck-glints").forEach((x) => x.remove());
		const inner = [...art.querySelectorAll("svg")].map((sv) => sv.innerHTML).join("");
		src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 76" overflow="visible">${inner}</svg>`)}`;
		stills.set(key, src);
	}
	return h("img", {
		class: "gw-chest",
		src,
		alt: "",
		draggable: "false",
		decoding: "async"
	});
}
/** The prize's picture: a chest sized by its Light, or the piece itself. */
function prizeArt(p, big = false) {
	const box = h("span", {
		class: "gw-art",
		"aria-hidden": "true"
	});
	if (p.room) box.innerHTML = tileArt("plant", p.room);
	else if (p.piece) box.append(pieceArt(p.piece, big ? 72 : 52));
	else if (p.freeze) box.append(freezeArt());
	else if (p.lamps) box.append(h("span", { class: "gw-lamps" }, lantern(true, 22), lantern(true, 30), lantern(true, 22)));
	else if (p.boost) box.append(h("span", { class: "gw-x2" }, "×2"));
	else if (p.jumuah) box.append(h("span", { class: "gw-jm" }, stillChest(4), h("span", { class: "gw-jm-piece" }, frameArtEl(jumuahPiece(), 54))));
	else box.append(stillChest(chestTier(p.light ?? 0)));
	return box;
}
function prizeLabel(p) {
	if (p.room) return rt(`rs.i.${p.room}`);
	if (p.piece) return rt(`fb.${p.piece.replace(":", ".")}`);
	if (p.freeze) return fe("wg.freeze");
	if (p.lamps) return fe("wg.lamps");
	if (p.boost) return fe("wg.boost", { n: p.boost });
	return fe("wg.light", { n: p.light ?? 0 });
}
/** Friday's tile: the week's piece and a freeze, and the six lanterns the days before it light. */
function fridayExtras(state) {
	const lit = lanternsLit(), need = lanternsNeed();
	const row = h("span", { class: "gw-six" }, ...Array.from({ length: 6 }, (_, i) => {
		const off = i < 6 - need;
		return h("i", { class: off ? "off" : i - (6 - need) < lit ? "lit" : "" }, lantern(!off && i - (6 - need) < lit, 16));
	}));
	const full = need > 0 && lit >= need;
	return h("span", { class: `gw-fri${full ? " full" : ""}` }, h("small", { class: "gw-plus" }, `+ ${frameLabel(jumuahPiece())} · ${fe("wg.freeze")}`), state === "got" ? "" : row, state === "got" ? "" : h("small", { class: "gw-six-t" }, full ? fe("wg.sixDone") : fe("wg.sixLeft", { n: Math.max(0, need - lit) })));
}
/** The tile's name: "Day 3" in the first week, the weekday after it (Friday called Jumu'ah). */
function dayName(first, i) {
	if (first) return fe("wg.day", { n: i + 1 });
	if (i === 6) return fe("wg.friday");
	const d = new Date(2026, 10, 21 + i);
	return new Intl.DateTimeFormat(locale(), { weekday: "long" }).format(d);
}
/** The grid (the sheet, Me's card and the onboarding use it). `stamp`: the tile whose stamp lands now. */
function giftGrid(opt = {}) {
	const v = giftView();
	const tiles = v.prizes.map((p, i) => {
		const state = v.states[i];
		const today = state === "today";
		const last = i === 6;
		const extras = p.frame && last ? h("span", { class: "gw-extra" }, frameArtEl(p.frame, 34), h("small", {}, `+ ${fe("wg.frame")}`)) : p.jumuah ? fridayExtras(state) : "";
		const t = h(today && opt.onClaim ? "button" : "div", { class: `gw-tile s-${state}${last ? " d7" : ""}${!v.first && last ? " jumua" : ""}` }, h("small", { class: "gw-day" }, dayName(v.first, i)), prizeArt(p, last), h("b", { class: "gw-name" }, prizeLabel(p)), extras, p.opens ? h("span", { class: "gw-opens" }, fe(`wg.opens.${p.opens}`)) : "", today ? h("span", { class: "gw-claim" }, fe("wg.claim")) : "", state === "missed" ? h("span", { class: "gw-missed" }, fe("wg.missed")) : "", state === "got" ? h("span", { class: `gw-stamp${opt.stamp === i ? " land" : ""}` }, icon("check", 20)) : "");
		if (today && opt.onClaim) t.addEventListener("click", () => opt.onClaim(t));
		return t;
	});
	return h("div", { class: `gw-grid${opt.small ? " small" : ""}` }, ...tiles);
}
function lootOf(p, got) {
	const loot = [];
	if (got.light) loot.push({
		kind: "light",
		n: got.light
	});
	if (p.freeze || got.full) loot.push({ kind: "freeze" });
	if (p.room || p.piece) loot.push({
		kind: "item",
		art: prizeArt(p),
		label: prizeLabel(p)
	});
	if (p.lamps) loot.push({
		kind: "item",
		art: h("span", { class: "gw-lamps" }, lantern(true, 22), lantern(true, 30), lantern(true, 22)),
		label: fe("wg.lamps")
	});
	if (p.boost) loot.push({
		kind: "item",
		art: h("span", { class: "cel-x2" }, "×2"),
		label: fe("wg.boost", { n: p.boost }),
		rare: true
	});
	if (p.frame) loot.push({
		kind: "item",
		art: frameArtEl(p.frame, 56),
		label: frameLabel(p.frame),
		rare: true
	});
	if (got.piece) loot.push({
		kind: "item",
		art: frameArtEl(got.piece, 60),
		label: frameLabel(got.piece),
		rare: true
	});
	return loot;
}
function openUnlock(k) {
	const done = () => markRevealed(k);
	const go = () => {
		done();
		if (k === "shop") __vitePreload(() => import("./shop-D8kuXJFF.js").then((m) => m.openShop()), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55]), import.meta.url);
		else if (k === "room") location.hash = "#/me/room";
		else __vitePreload(() => import("./figureBuilder-DjMM5CCi.js").then((b) => {
			let code = null;
			try {
				code = localStorage.getItem("rankFigure") || null;
			} catch {}
			b.openBuilder({
				figure: code,
				wins: 0
			}, () => void 0, "wardrobe");
		}), __vite__mapDeps([56,57,2,3,4,5,10,11,8,12,13,14,6,7,15,16,17,18,24,58,9,59,46,25,26,27,28,29,30]), import.meta.url);
	};
	try {
		const played = JSON.parse(localStorage.getItem("unlockPlayed") ?? "[]");
		if (played.includes(k)) return;
		localStorage.setItem("unlockPlayed", JSON.stringify([...played, k]));
	} catch {}
	__vitePreload(() => import("./unlock-CYjLtxcJ.js").then((m) => m.playUnlock(k, go, done)), __vite__mapDeps([60,61,3,4,2,23,25,26,27,28,15,29,30,49,31,62,63]), import.meta.url);
}
/** The calendar sheet. `stamp`: the day just claimed (its stamp lands); `after`: run when it closes. */
function openWeekGifts(stamp, after) {
	if (document.querySelector("dialog.gw")) return;
	if (!giftsOn(daysOpened(), firstSyncPending())) {
		syncNow();
		return;
	}
	const v = giftView();
	const close = () => {
		haptic(8);
		d.close();
	};
	const claim = async (tile) => {
		const got = claimGift();
		if (!got) return;
		haptic(14);
		squash(tile);
		const { celebrate } = await __vitePreload(async () => {
			const { celebrate } = await import("./celebrate-LPPESpMk.js");
			return { celebrate };
		}, __vite__mapDeps([64,65,2,3,4,44,14,7,45,11,8,12,13,6,22,25,26,27,29,28,15,30,31,49,66,67,50,51,52,68,69,70,62,71,72,73,74]), import.meta.url);
		d.close();
		const last = got.day === 7;
		await celebrate({
			kind: "chest",
			title: dayName(got.first, got.day - 1),
			sub: fe(last ? got.first ? "wg.lastSub" : got.full ? "wg.fridaySub" : "wg.fridayPart" : "wg.chestSub"),
			kicker: fe("wg.title"),
			loot: lootOf(got.prize, got)
		}, null, got.light);
		openWeekGifts(got.day - 1, got.prize.opens ? () => openUnlock(got.prize.opens) : void 0);
	};
	const grid = giftGrid({
		onClaim: (t) => void claim(t),
		stamp
	});
	const btn = v.ready ? h("button", {
		class: "primary brand-btn gw-go",
		onclick: () => {
			const t = grid.querySelector(".s-today");
			if (t) claim(t);
		}
	}, fe("wg.claimToday")) : h("button", {
		class: "primary brand-btn gw-go",
		onclick: close
	}, fe("wg.tomorrow"));
	const d = h("dialog", {
		class: "gw",
		"aria-label": fe("wg.title")
	}, h("div", { class: "gw-card" }, h("button", {
		class: "icon-btn gw-x",
		"aria-label": fe("co.close"),
		onclick: close
	}, icon("close", 22)), h("header", { class: "gw-head" }, h("span", { class: "gw-ribbon" }, fe(v.first ? "co.title" : "wg.thisWeek")), h("h2", {}, fe("wg.title")), h("p", {}, fe(v.first ? "wg.sub" : "wg.subWeek"))), grid, h("footer", { class: "gw-foot" }, btn)));
	d.addEventListener("close", () => {
		d.remove();
		after?.();
	});
	d.addEventListener("click", (e) => {
		if (e.target === d) close();
	});
	window.addEventListener("hashchange", () => d.open && d.close(), { once: true });
	document.body.append(d);
	d.showModal();
	if (!reduced()) {
		const card = d.querySelector(".gw-card");
		card.style.opacity = "0";
		const tiles = [...grid.children];
		const pics = [...d.querySelectorAll("img")].map((im) => im.decode().catch(() => void 0));
		const ready = Promise.race([Promise.all(pics), new Promise((r) => setTimeout(r, 450))]);
		const frame = () => new Promise((r) => requestAnimationFrame(() => r(void 0)));
		ready.then(frame).then(frame).then(() => {
			if (!d.open) return;
			card.style.opacity = "";
			popIn(card);
			stagger(tiles, (el, delay) => rise(el, 14, {
				delay,
				feel: "bouncy"
			}), 45, 120);
		});
	}
	if (stamp) __vitePreload(() => import("./sfx-DY6WIuX1.js").then((m) => setTimeout(() => {
		m.sfx.pop?.();
		const tile = grid.children[stamp];
		if (tile) flare(tile, stamp === 6 ? 3 : 1, {
			size: tile.clientWidth * 2.2,
			hold: 1400
		});
	}, 420)), __vite__mapDeps([75,27]), import.meta.url);
}
/** Me's card: the seven tiles as dots, today's waiting or the next one coming. */
function weekGiftCard() {
	if (!giftsOn(daysOpened(), firstSyncPending())) return "";
	const v = giftView();
	const dots = v.states.map((st) => h("i", { class: st }));
	const next = v.states.findIndex((st) => st === "later");
	const show = v.ready ? v.at : next >= 0 ? next : 6;
	return h("button", {
		class: `me-card gw-card-me${v.ready ? " ready" : ""}`,
		onclick: () => openWeekGifts()
	}, h("span", { class: "gw-me-art" }, prizeArt(v.prizes[show])), h("span", { class: "gw-me-txt" }, h("small", {}, fe("wg.title")), h("b", {}, v.ready ? fe("wg.waiting") : fe("wg.next", { day: dayName(v.first, show) })), h("span", {
		class: "gw-dots",
		"aria-hidden": "true"
	}, ...dots)), v.ready ? h("span", { class: "gw-claim" }, fe("wg.claim")) : icon("right", 18));
}
/** When the app opens (and on each return, once a day at most per launch): the calendar, while today's gift waits. */
var shownDay = "";
function maybeWeekGifts(tries = 4) {
	if (!giftsOn(daysOpened(), firstSyncPending()) || !giftView().ready) return;
	const day = (/* @__PURE__ */ new Date()).toDateString();
	if (shownDay === day) return;
	if (document.hidden || /^#\/(reel|kids|t\/)/.test(location.hash) || document.querySelector("dialog[open], .cel, .ul")) {
		if (tries > 0) setTimeout(() => maybeWeekGifts(tries - 1), 4e3);
		return;
	}
	shownDay = day;
	openWeekGifts();
}
//#endregion
export { weekGiftCard as i, maybeWeekGifts as n, openWeekGifts as r, giftGrid as t };
