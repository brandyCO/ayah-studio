const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./auth-Bz6Wbz7k.js","./auth-DVcxtb_2.js","./preload-helper-pLTTlFDv.js","./config-CTbKjme1.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./i18n-BgKUMknB.js","./dist-5ubE-ycm.js","./ranks-DN_udw2X.js","./ranks-LCPRA48y.js","./journey-DH50JNp1.js","./prefs-Dousdwez.js","./rankDay-DEGU64ki.js","./garden-gyDagufg.js","./fireDays-D506bqjm.js","./xp-BAT43tP9.js","./theme-CAV-l7TS.js","./theme-k6MlSVrf.js","./actor-CIedst_D.js","./actor-CKGU5Uxr.js","./dom-DKhyu8gd.js","./figure-DfeiMjwb.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./rig-DinEcAO4.js","./actor-GfJUNNEW.css","./lampWall-D5oD8ry2.js","./icons-YSrudWjy.js","./lightChip-CstGjd--.js","./lightChip-BAcUgTUI.css","./lampWall-CpJ8bO2t.js","./lampWall-Ce5H4hU2.css","./giftSend-gR2iTMpo.js","./lightGifts-MySt_jeg.js","./news-CXknTKyw.js","./shop-B7JwQ5LI.js","./news-BkjyOWTO.css","./lightGifts-BrPNWyF0.js"])))=>i.map(i=>d[i]);
import { t as backCloses } from "./backCloses-CHHxEp2z.js";
import { _ as t, b as tr, l as lang, y as timeLeft } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, r as haptic, u as toast } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { A as lightOn, U as stats, W as streak, et as dayKey } from "./journey-DH50JNp1.js";
import { l as weekEndAt, o as rankWeek } from "./rankDay-DEGU64ki.js";
import { $ as wallet, B as shopHas, z as shopAdd } from "./garden-gyDagufg.js";
import { C as wearing, a as PRICE, b as parse, f as bustMarkup, i as PIECES, l as WARDROBE, m as figureSvg, n as DEFAULT, o as PRIZE, p as encode, w as weekPiece, y as options } from "./figure-DfeiMjwb.js";
import { a as seasonNow, i as ownsPiece, o as streakNeed, r as hijri } from "./wardrobe-s-Wc8i5V.js";
import { n as limitedNow, t as limitedIn } from "./limited-DsSdRRjf.js";
import { i as buyRoom, o as ownsRoom, p as setRoomLook, t as ROOM_ITEMS, u as roomLook } from "./roomItems-CBf4goP3.js";
import { _ as won, c as buyFreeze, d as lampOf, g as weeksUntil, h as weekPrize, i as ITEMS, o as bankedFreezes, p as owns, s as buy, u as lampNext } from "./shop-RfHrp5M9.js";
import { r as bt } from "./badges-1NrKG80W.js";
import { t as fe } from "./front-BN6Y0dwF.js";
import { t as rt } from "./ranks-BuLb7hfF.js";
import { c as popIn, f as squash, h as tick, l as reduced } from "./juice-yzn13Wje.js";
import { n as sfx } from "./sfx-Feq6cbZ7.js";
import { o as myFigureCode, t as actor } from "./actor-CKGU5Uxr.js";
import { r as freezeArt } from "./flat-G2nwEkfk.js";
import { r as PREMIUM } from "./deco-Tz15L_CX.js";
import { a as lookName, i as avatar } from "./rankAvatars-CpXZPCtb.js";
import { n as effectLayer, t as FX } from "./effects-Cnm1uFcm.js";
import { t as coverWhileOpen } from "./coverPage-DLRFVHm9.js";
import { t as nwt } from "./news-CXknTKyw.js";
import { n as star } from "./lightChip-CstGjd--.js";
import { n as svgPictureFromMarkup, t as flattenSvg } from "./svgPicture-BhCCttkh.js";
import { t as sht } from "./shop-B7JwQ5LI.js";
import { n as lwt } from "./lampWall-CpJ8bO2t.js";
import { c as unlockedIcons, i as levelNeed, o as pickedIcon, s as tierRarity, t as APP_ICONS } from "./appIcons-Dw8yZrkm.js";
import { a as jumuahIn } from "./weekGift-qhbVHZz1.js";
import { o as specialNow, t as backSvg } from "./room-Cowg4oez.js";
import { n as tileArt } from "./roomShop-7D5roOev.js";
//#region src/ui/shop.ts
/** Today's three stall pieces: a fixed shuffle of every piece for Light, three a day, walked through in order so a
*  piece comes round again only after all the others. */
function stallPick(pool, now = /* @__PURE__ */ new Date()) {
	if (pool.length < 3) return [];
	const sorted = [...pool].sort((a, b) => a.id < b.id ? -1 : 1);
	let x = 7;
	for (let i = sorted.length - 1; i > 0; i--) {
		x = x * 1103515245 + 12345 & 2147483647;
		const j = x % (i + 1);
		[sorted[i], sorted[j]] = [sorted[j], sorted[i]];
	}
	const start = (Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12).getTime() - Date.UTC(2026, 10, 12, 12)) / 864e5) * 3 % sorted.length + sorted.length) % sorted.length;
	return [
		0,
		1,
		2
	].map((k) => sorted[(start + k) % sorted.length]);
}
var nf = () => new Intl.NumberFormat(document.documentElement.lang || void 0);
var num = (n) => nf().format(n);
/** Twinkles round the finest pieces (legendary and up; mythic a few more). */
var sparks = (rar, n) => rar === "legendary" || rar === "mythic" || rar === "prize" ? Array.from({ length: rar === "mythic" ? n + 2 : n }, (_, i) => h("i", {
	class: "sh-spark",
	"aria-hidden": "true",
	style: `--i:${i}`
})) : [];
var svgBox = (markup, cls = "sh-svg") => {
	const s = h("span", { class: cls });
	s.innerHTML = markup;
	return s;
};
/** A list tile's art: the drawing as one still picture, made without parsing its shapes (svgPicture.ts). */
var svgPic = (markup, cls = "sh-svg") => {
	const p = svgPictureFromMarkup(markup);
	if (!p) return svgBox(markup, cls);
	const s = h("span", { class: cls });
	s.append(p);
	return s;
};
/** Days until a season comes round again (0 = on now), from the Umm al-Qura calendar; −1 when unknown. */
var seasonCache = /* @__PURE__ */ new Map();
function daysUntilSeason(how) {
	const key = `${dayKey()}|${how}`;
	const kept = seasonCache.get(key);
	if (kept !== void 0) return kept;
	const now = /* @__PURE__ */ new Date();
	let out = -1;
	for (let i = 0; i < 400; i++) {
		const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, 12);
		const s = seasonNow(d);
		if (s === how || how === "qadr" && s === "ramadan" && (hijri(d)?.day ?? 0) >= 21) {
			out = i;
			break;
		}
	}
	seasonCache.set(key, out);
	return out;
}
var SEASONS = [
	"ramadan",
	"qadr",
	"fitr",
	"hajj",
	"adha"
];
var isSeason = (how) => SEASONS.includes(how);
/** Weeks until a weekly prize piece comes round (0 = this week). */
function pieceWeeks(id, week) {
	for (let i = 0; i < 6; i++) {
		const d = new Date(Date.parse(`${week}T12:00Z`) + i * 6048e5).toISOString().slice(0, 10);
		if (weekPiece(d) === id) return i;
	}
	return -1;
}
/** The character to show a part on: the user's own when it can wear it, else the default look that can. */
function figFor(piece) {
	const [slot, v] = piece.split(":");
	const mine = parse(myFigureCode());
	for (const base of [
		mine,
		DEFAULT,
		{
			...DEFAULT,
			body: 1
		},
		{
			...DEFAULT,
			body: 2
		},
		{
			...DEFAULT,
			body: 3
		}
	]) if (base && options(slot, base).includes(Number(v))) return wearing(base, piece);
	return null;
}
var canWearNow = (piece) => {
	const [slot, v] = piece.split(":");
	const mine = parse(myFigureCode()) ?? DEFAULT;
	return options(slot, mine).includes(Number(v));
};
var wearingNow = (piece) => {
	const [slot, v] = piece.split(":");
	const mine = parse(myFigureCode());
	return !!mine && mine[slot] === Number(v);
};
/** A part shown where it is worn: a headpiece or glasses close on the head, a held thing at the hands, a background
*  as the disc behind the bust, clothes on the whole character. */
var CROP = {
	head: "38 0 124 124",
	glasses: "50 20 100 100",
	wrap: "38 0 124 124",
	hold: "40 140 120 116"
};
/** Close-ups for the card: the small pieces, drawn again large in a round window. */
var ZOOM = {
	glasses: "55 30 90 90",
	hold: "30 140 140 110",
	acc: "38 170 70 70"
};
var figArt = (piece) => () => {
	const f = figFor(piece);
	if (!f) return svgBox("", "sh-svg fig");
	const slot = piece.split(":")[0];
	if (slot === "bg") return svgPic(`<svg viewBox="2 2 36 36">${bustMarkup(f, 18)}</svg>`, "sh-svg fig disc");
	const crop = CROP[slot];
	const svg = figureSvg(f, { still: true });
	return svgPic(crop ? svg.replace("viewBox=\"0 0 200 262\"", `viewBox="${crop}"`) : svg, `sh-svg fig${crop ? " crop" : ""}`);
};
/** A part's name as the builder shows it (the plain backgrounds are just "Background"). */
var partName = (piece) => {
	const [slot, v] = piece.split(":");
	if (slot === "bg" && Number(v) < 8) return v === "6" || v === "7" ? sht(`sh.bg.${v}`) : rt("fb.tab.bg");
	return rt(`fb.${slot}.${v}`);
};
/** A part large: on the user's whole character (a background as the big disc behind them), alive — it cheers once
*  it is theirs. */
var figBig = (piece) => (got) => {
	const f = figFor(piece);
	if (!f) return figArt(piece)();
	const a = actor("sh-actor", encode(f));
	if (!a) return figArt(piece)();
	const slot = piece.split(":")[0];
	const box = h("span", { class: `sh-big fig${slot === "bg" ? " on-bg" : ""}` });
	if (slot === "bg") box.append(svgBox(`<svg viewBox="2 2 36 36">${bustMarkup(f, 18).replace(/<g clip-path[^]*$/, "")}</svg>`, "sh-svg fig disc sh-bgdisc"));
	box.append(a.el);
	const zoom = ZOOM[slot];
	if (zoom) box.append(svgBox(figureSvg(f, { still: true }).replace("viewBox=\"0 0 200 262\"", `viewBox="${zoom}"`), "sh-zoom"));
	if (!reduced()) setTimeout(() => got ? a.cheer(1800) : a.hop(.5), got ? 120 : 420);
	return box;
};
/** You as you are now, without the piece. */
var figBare = () => {
	const a = actor("sh-actor", encode(parse(myFigureCode()) ?? DEFAULT));
	return a ? h("span", { class: "sh-big fig" }, a.el) : svgBox("", "sh-svg fig");
};
var skyNow = () => {
	const hr = (/* @__PURE__ */ new Date()).getHours();
	return hr >= 5 && hr < 8 ? "dawn" : hr >= 8 && hr < 16 ? "day" : hr >= 16 && hr < 19 ? "dusk" : "night";
};
/** A room piece standing in the user's own room, as it is now. */
var roomBig = (it) => () => {
	const best = Math.max(streak().best, streak().days);
	const look = {
		...roomLook(),
		[it.slot]: it.id
	};
	return svgBox(backSvg(skyNow(), best, false, look, seasonNow(), reduced(), {
		days: streak().days,
		special: specialNow()
	}), "sh-big room");
};
/** The user's room as it is now. */
var roomBare = () => svgBox(backSvg(skyNow(), Math.max(streak().best, streak().days), false, roomLook(), seasonNow(), reduced(), {
	days: streak().days,
	special: specialNow()
}), "sh-big room");
var partRar = (p) => p >= 3e3 ? "mythic" : p >= 1500 ? "legendary" : p >= 150 ? "epic" : p >= 100 ? "rare" : "common";
var RANK_RAR = {
	sun: "epic",
	p1: "legendary",
	p2: "epic",
	p3: "epic",
	w1: "epic",
	w3: "epic",
	w5: "legendary",
	w10: "mythic",
	week: "legendary",
	friday: "mythic"
};
/** Opens the shop full screen (Android back / ‹ close it). */
async function openShop(o = {}) {
	let status = null;
	let wonItems = [];
	const signedIn = async () => !!(await __vitePreload(async () => {
		const { account } = await import("./auth-Bz6Wbz7k.js");
		return { account };
	}, __vite__mapDeps([0,1,2,3,4,5,6,7]), import.meta.url)).account();
	const wins = () => ({
		bestTier: status?.bestTier ?? status?.tier ?? 0,
		bestPlace: status?.bestPlace ?? null,
		wins: status?.wins ?? 0,
		items: wonItems
	});
	const tier = () => status?.tier ?? 0;
	const week = () => status?.weekStart ?? rankWeek();
	const wares = () => {
		const out = [];
		out.push({
			id: "freeze",
			sec: "power",
			name: rt("rk.freezeTitle"),
			rar: "rare",
			price: 250,
			for: "sh.forStreak",
			art: () => freezeArt(84),
			why: "sh.why.freeze",
			state: () => bankedFreezes() >= 3 ? "own" : "buy",
			when: () => sht("sh.kept", {
				n: bankedFreezes(),
				m: 3
			}),
			doBuy: buyFreeze
		});
		for (const [piece, price] of Object.entries(PRICE)) out.push({
			id: `fg:${piece}`,
			sec: "char",
			name: partName(piece),
			rar: partRar(price),
			price,
			for: "sh.forChar",
			store: `fg:${piece}`,
			art: figArt(piece),
			big: figBig(piece),
			bare: figBare,
			why: "sh.why.char",
			state: () => shopHas(`fg:${piece}`) ? "own" : "buy",
			doBuy: () => wallet() >= price && shopAdd(`fg:${piece}`, price),
			use: {
				label: "sh.wear",
				done: "sh.worn",
				active: () => wearingNow(piece),
				run: () => wear(piece)
			}
		});
		for (const it of ROOM_ITEMS) {
			const win = !!it.win;
			out.push({
				id: `rm:${it.id}`,
				sec: win ? "won" : "room",
				name: rt(`rs.i.${it.id}`),
				rar: win ? it.win === 1 ? "legendary" : "epic" : it.r === "legendary" ? it.price >= 2e3 ? "mythic" : "legendary" : it.r,
				price: it.price,
				for: "sh.forRoom",
				art: () => svgPic(tileArt(it.slot, it.id), "sh-svg room"),
				big: roomBig(it),
				bare: roomBare,
				why: "sh.why.room",
				store: win ? void 0 : `rm:${it.id}`,
				lim: !!it.limited,
				state: () => ownsRoom(it) ? "own" : win || it.limited && limitedNow(week()) !== `rm:${it.id}` ? "locked" : "buy",
				how: win ? rt(`rs.win${it.win}`) : it.limited ? sht("sh.limHow") : void 0,
				when: it.limited ? () => {
					if (ownsRoom(it)) return "";
					const n = limitedIn(`rm:${it.id}`, week());
					return n === 0 ? sht("sh.limLeft") : n === 1 ? sht("sh.nextWeek") : sht("sh.backWeeks", { n });
				} : void 0,
				doBuy: () => buyRoom(it),
				use: {
					label: "sh.place",
					done: "sh.placed",
					active: () => roomLook()[it.slot] === it.id,
					run: () => placeRoom(it)
				}
			});
		}
		const lookUse = (it) => ({
			label: "sh.use",
			done: "sh.inUse",
			active: () => it.kind === "avatar" ? status?.avatar === it.ref && !status?.figure : status?.frame === it.ref,
			run: () => useLook(it)
		});
		const lookArt = (it) => () => it.kind === "avatar" ? avatar(it.ref, tier(), 84) : avatar(status?.private ? 0 : status?.avatar ?? 0, tier(), 84, it.ref, status?.figure ?? myFigureCode());
		const lookBig = (it) => () => {
			const av = (size, live = false) => it.kind === "avatar" ? avatar(it.ref, tier(), size, status?.frame ?? 0, void 0, live) : avatar(status?.private ? 0 : status?.avatar ?? 0, tier(), size, it.ref, status?.figure ?? myFigureCode(), live);
			return h("span", { class: "sh-big look" }, h("span", { class: "sh-big-av" }, av(132, true)), h("span", {
				class: "sh-row",
				"aria-hidden": "true"
			}, h("b", { class: "sh-row-n" }, "1"), av(34), h("span", { class: "sh-row-name" }, status?.name || sht("sh.you"))));
		};
		const lookBare = () => {
			const av = (size, live = false) => avatar(status?.private ? 0 : status?.avatar ?? 0, tier(), size, status?.frame ?? 0, status?.figure ?? myFigureCode(), live);
			return h("span", { class: "sh-big look" }, h("span", { class: "sh-big-av" }, av(132, true)), h("span", {
				class: "sh-row",
				"aria-hidden": "true"
			}, h("b", { class: "sh-row-n" }, "1"), av(34), h("span", { class: "sh-row-name" }, status?.name || sht("sh.you"))));
		};
		for (const it of ITEMS) {
			if (it.kind === "icon" || it.kind === "effect") continue;
			const name = lookName(it.kind, it.ref, lang() === "ar") ?? (it.kind === "avatar" ? rt("rk.avatarN", { n: it.ref + 1 }) : rt("rk.frameN", { n: it.ref }));
			if (it.limited) {
				const name2 = sht(`sh.lim.${it.ref}`);
				out.push({
					id: it.id,
					sec: "look",
					name: name2,
					rar: (it.price ?? 0) >= 1e3 ? "mythic" : "legendary",
					price: it.price,
					for: "sh.forBoards",
					art: lookArt(it),
					big: lookBig(it),
					bare: lookBare,
					why: "sh.why.look",
					state: () => shopHas(it.id) ? "own" : limitedNow(week()) === it.id ? "buy" : "locked",
					how: sht("sh.limHow"),
					when: () => {
						if (shopHas(it.id)) return "";
						const n = limitedIn(it.id, week());
						return n === 0 ? sht("sh.limLeft") : n === 1 ? sht("sh.nextWeek") : sht("sh.backWeeks", { n });
					},
					doBuy: () => buy(it, week()),
					use: lookUse(it)
				});
			} else if (it.price) out.push({
				id: it.id,
				sec: "look",
				name,
				rar: it.kind === "frame" && PREMIUM[it.ref]?.r || (it.price >= 3e3 ? "mythic" : it.price >= 2e3 ? "legendary" : it.price >= 400 ? "epic" : "rare"),
				price: it.price,
				for: "sh.forBoards",
				art: lookArt(it),
				big: lookBig(it),
				bare: lookBare,
				why: "sh.why.look",
				store: it.id,
				state: () => owns(it.kind, it.ref, wins()) ? "own" : "buy",
				doBuy: () => buy(it),
				use: lookUse(it)
			});
			else if (it.win) {
				const w = it.win;
				out.push({
					id: it.id,
					sec: "won",
					name,
					rar: RANK_RAR[w],
					for: "sh.forBoards",
					art: lookArt(it),
					big: lookBig(it),
					bare: lookBare,
					why: "sh.why.won",
					state: () => (w === "friday" ? shopHas(it.id) : w === "week" ? wonItems.includes(it.id) : won(w, wins())) ? "own" : "locked",
					how: w === "friday" ? fe("wg.jmHow") : w === "week" ? it.kind === "avatar" ? `${sht("sh.first")} · ${rt("rk.win.week")}` : `${sht("sh.top23")} · ${rt("rk.win.week")}` : rt(`rk.win.${w}`),
					when: w === "friday" ? () => {
						if (shopHas(it.id)) return "";
						const n = jumuahIn(it.id);
						return n === 0 ? sht("sh.thisWeek") : n === 1 ? sht("sh.nextWeek") : n > 0 ? sht("sh.backWeeks", { n }) : "";
					} : w === "week" ? () => {
						const n = weeksUntil(it.id, week());
						return n === 0 ? sht("sh.thisWeek") : n > 0 ? n === 1 ? sht("sh.nextWeek") : sht("sh.backWeeks", { n }) : "";
					} : void 0,
					use: lookUse(it)
				});
			}
		}
		const fxCard = (n, w, live, named) => {
			const av = avatar(status?.private ? 0 : status?.avatar ?? 0, tier(), Math.round(w * .44), status?.frame ?? 0, status?.figure ?? myFigureCode(), live);
			return h("span", {
				class: `sh-fx${named ? " big" : ""}`,
				style: `width:${w}px;height:${Math.round(w * 400 / 240)}px`
			}, h("span", { class: "sh-fx-ban" }), h("span", { class: "sh-fx-av" }, av), named ? h("b", { class: "sh-fx-name" }, status?.name || sht("sh.you")) : "", h("i", { class: "sh-fx-ln" }), h("i", { class: "sh-fx-ln short" }), effectLayer(n, w, live) ?? "");
		};
		for (const it of ITEMS) {
			if (it.kind !== "effect") continue;
			const n = it.ref, x = FX[n];
			if (!x || !it.price) continue;
			out.push({
				id: it.id,
				sec: "fx",
				name: lang() === "ar" ? x.ar : tr("extra", `fx.${n}`) ?? x.en,
				rar: x.r,
				price: it.price,
				for: "sh.forProfile",
				store: it.id,
				art: () => fxCard(n, 50, false, false),
				big: () => h("span", { class: "sh-big look" }, fxCard(n, 168, !reduced(), true)),
				why: "sh.why.fx",
				state: () => shopHas(it.id) ? "own" : "buy",
				doBuy: () => buy(it),
				use: {
					label: "sh.use",
					done: "sh.inUse",
					active: () => myFx() === n,
					run: () => useFx(n)
				}
			});
		}
		const best = () => Math.max(streak().best, streak().days);
		out.push({
			id: `fg:${PRIZE}`,
			sec: "won",
			name: rt(`fb.${PRIZE.replace(":", ".")}`),
			rar: "legendary",
			for: "sh.forChar",
			art: figArt(PRIZE),
			big: figBig(PRIZE),
			why: "sh.why.won",
			state: () => (status?.wins ?? 0) > 0 ? "own" : "locked",
			how: rt("rk.win.w1"),
			use: {
				label: "sh.wear",
				done: "sh.worn",
				active: () => wearingNow(PRIZE),
				run: () => wear(PRIZE)
			}
		});
		for (const [piece, p] of Object.entries(WARDROBE)) {
			if (piece === "outfit:6") continue;
			const season = isSeason(p.how);
			const need = streakNeed(p.how);
			out.push({
				id: `fg:${piece}`,
				sec: season ? "season" : "won",
				name: partName(piece),
				rar: p.r,
				for: "sh.forChar",
				art: figArt(piece),
				big: figBig(piece),
				bare: figBare,
				why: season ? "sh.why.season" : "sh.why.won",
				state: () => ownsPiece(piece) ? "own" : "locked",
				how: p.how === "week" ? `${sht("sh.top3")} · ${rt("fb.how.week")}` : rt(`fb.how.${p.how}`),
				when: season ? () => {
					const n = daysUntilSeason(p.how);
					return n === 0 ? sht("sh.onNow") : n > 0 ? sht("sh.backIn", { n }) : "";
				} : p.how === "week" && PIECES.includes(piece) ? () => {
					const n = pieceWeeks(piece, week());
					return n === 0 ? sht("sh.thisWeek") : n > 0 ? n === 1 ? sht("sh.nextWeek") : sht("sh.backWeeks", { n }) : "";
				} : void 0,
				progress: need ? () => [Math.min(best(), need), need] : void 0,
				use: {
					label: "sh.wear",
					done: "sh.worn",
					active: () => wearingNow(piece),
					run: () => wear(piece)
				}
			});
		}
		const pool = out.filter((w) => w.store && w.price && !w.lim && (w.sec === "char" || w.sec === "room" || w.sec === "look" || w.sec === "fx"));
		for (const w of stallPick(pool)) {
			const p = Math.round(w.price * .7 / 5) * 5, id = w.store, after = w.sec === "room" ? ROOM_ITEMS.find((r) => `rm:${r.id}` === id) : null;
			w.was = w.price;
			w.price = p;
			w.doBuy = () => {
				if (wallet() < p || !shopAdd(id, p)) return false;
				if (after) setRoomLook(after.slot, after.id);
				return true;
			};
		}
		for (const id of APP_ICONS) out.push({
			id: `ic:${id}`,
			sec: "icons",
			name: bt(`ic.${id}`),
			rar: tierRarity(id),
			for: "sh.forHome",
			why: "sh.why.icon",
			art: () => h("img", {
				class: "sh-icon",
				src: `./icons/app-${id}.webp`,
				alt: "",
				width: 84,
				height: 84,
				loading: "lazy"
			}),
			state: () => unlockedIcons().has(id) ? "own" : "locked",
			how: bt(`ic.${id}How`),
			progress: () => levelNeed(id),
			use: {
				label: "sh.use",
				done: "sh.inUse",
				active: () => pickedIcon() === id,
				run: () => useIcon(id)
			}
		});
		return out;
	};
	async function wear(piece) {
		if (!canWearNow(piece)) {
			toast(sht("sh.cantWear"));
			return;
		}
		const { setFigure } = await __vitePreload(async () => {
			const { setFigure } = await import("./ranks-DN_udw2X.js");
			return { setFigure };
		}, __vite__mapDeps([8,9,6,2,4,5,7,3,1,10,11,12,13,14,15]), import.meta.url);
		const f = wearing(parse(myFigureCode()) ?? DEFAULT, piece);
		await setFigure(encode(f));
		if (status) status.figure = encode(f);
	}
	function placeRoom(it) {
		setRoomLook(it.slot, it.id);
		__vitePreload(() => import("./ranks-DN_udw2X.js").then((m) => m.sendRoom()), __vite__mapDeps([8,9,6,2,4,5,7,3,1,10,11,12,13,14,15]), import.meta.url).catch(() => {});
	}
	async function useLook(it) {
		if (!status) {
			toast(sht("sh.signIn"));
			return;
		}
		const { setLook, setFigure } = await __vitePreload(async () => {
			const { setLook, setFigure } = await import("./ranks-DN_udw2X.js");
			return {
				setLook,
				setFigure
			};
		}, __vite__mapDeps([8,9,6,2,4,5,7,3,1,10,11,12,13,14,15]), import.meta.url);
		if (it.kind === "avatar") {
			await setLook(it.ref, status.private, status.frame);
			if (status.figure) await setFigure(null);
			status.avatar = it.ref;
			status.figure = null;
		} else {
			await setLook(status.avatar, status.private, it.ref);
			status.frame = it.ref;
		}
	}
	let fxNow = 0;
	const myFx = () => fxNow;
	__vitePreload(() => import("./ranks-DN_udw2X.js").then((m) => {
		fxNow = m.myEffect();
	}), __vite__mapDeps([8,9,6,2,4,5,7,3,1,10,11,12,13,14,15]), import.meta.url);
	async function useFx(n) {
		if (!status) {
			toast(sht("sh.signIn"));
			return;
		}
		const { setEffect } = await __vitePreload(async () => {
			const { setEffect } = await import("./ranks-DN_udw2X.js");
			return { setEffect };
		}, __vite__mapDeps([8,9,6,2,4,5,7,3,1,10,11,12,13,14,15]), import.meta.url);
		await setEffect(n);
		fxNow = n;
	}
	async function useIcon(id) {
		try {
			localStorage.setItem("appIconPick", id);
		} catch {}
		(await __vitePreload(async () => {
			const { refreshAppIcon } = await import("./theme-CAV-l7TS.js");
			return { refreshAppIcon };
		}, __vite__mapDeps([16,17,7,11]), import.meta.url)).refreshAppIcon();
	}
	const purseN = h("b", { class: "sh-purse-n" });
	const purse = h("button", {
		class: "sh-purse",
		type: "button",
		"aria-label": sht("sh.purse")
	}, star(), purseN);
	const earnLine = h("p", { class: "sh-earn small" });
	const lampLine = h("p", { class: "sh-lampline small" });
	const counter = h("div", {
		class: "sh-counter",
		"aria-hidden": "true"
	});
	const cats = h("nav", {
		class: "sh-cats",
		role: "tablist"
	});
	const body = h("div", { class: "sh-body" });
	const back = h("button", {
		class: "icon-btn sh-back back-btn",
		"aria-label": t("common.close")
	}, icon("back", 22));
	const lanterns = h("div", {
		class: "sh-lanterns",
		"aria-hidden": "true"
	}, ...[
		0,
		1,
		2,
		3,
		4
	].map((i) => h("i", { style: `--i:${i}` })));
	const stall = h("header", { class: "sh-stall" }, lanterns, h("div", { class: "sh-top" }, back, h("h1", {}, sht("sh.title")), h("span", { class: "sh-gap" })), h("div", { class: "sh-hero" }, counter, h("div", { class: "sh-wallet" }, h("span", { class: "sh-wallet-k small" }, sht("sh.purse")), purse, earnLine, lampLine)), h("div", {
		class: "sh-awning",
		"aria-hidden": "true"
	}));
	const giftBar = o.giftTo ? h("div", { class: "sh-giftbar" }, icon("gift", 18), sht("sh.giftMode", { name: o.giftTo.name })) : "";
	const d = h("dialog", {
		class: `sh-page${reduced() ? " still" : ""}`,
		"aria-label": sht("sh.title")
	}, giftBar, stall, cats, body);
	let pushed = false;
	/** Closes the piece open over the page (Esc on the page goes to it first). */
	let topSheet = null;
	try {
		history.pushState({ shop: 1 }, "");
		pushed = true;
	} catch {}
	const onPop = () => {
		pushed = false;
		d.close();
	};
	window.addEventListener("popstate", onPop);
	const close = () => {
		if (pushed) history.back();
		else d.close();
	};
	back.onclick = close;
	d.addEventListener("cancel", (e) => {
		e.preventDefault();
		if (topSheet) topSheet();
		else close();
	});
	d.addEventListener("close", () => {
		window.removeEventListener("popstate", onPop);
		clearInterval(clock);
		io.disconnect();
		clearTimeout(filling);
		clearTimeout(lighting);
		d.remove();
		o.onChange?.();
	});
	window.addEventListener("hashchange", () => {
		pushed = false;
		d.close();
	}, { once: true });
	let shown = -1;
	const paintPurse = () => {
		const n = wallet();
		if (shown >= 0 && n !== shown && !reduced()) tick(purseN, n, {
			from: shown,
			ms: 600,
			fmt: num
		});
		else purseN.textContent = num(n);
		shown = n;
		earnLine.textContent = sht("sh.earned", {
			d: num(lightOn(dayKey())),
			w: num(stats("week").light),
			a: num(stats("all").light)
		});
		const lamp = lampOf(), next = lampNext();
		lampLine.hidden = !lamp;
		lampLine.replaceChildren(lamp ? rt(`rk.lamp${lamp}`) : "");
		earnLine.append(h("span", { class: "sh-lampnext" }, " · ", next === null ? sht("sh.lampTop") : sht("sh.lampNext", { n: num(next) })));
	};
	purse.onclick = () => {
		earnLine.classList.toggle("open");
		haptic();
	};
	const paintCounter = async () => {
		const code = myFigureCode();
		if (code) {
			const { actor } = await __vitePreload(async () => {
				const { actor } = await import("./actor-CIedst_D.js");
				return { actor };
			}, __vite__mapDeps([18,19,20,6,2,21,22,23,24,25,26]), import.meta.url);
			const a = actor("sh-actor", code);
			if (a) {
				counter.replaceChildren(a.el);
				if (!reduced()) setTimeout(() => a.wave(1400), 500);
				counter.onclick = () => a.happy();
				return;
			}
		}
		counter.replaceChildren(h("span", { class: "sh-noor" }));
	};
	const CATS = [
		"featured",
		"power",
		"char",
		"room",
		"look",
		"fx",
		"won",
		"season",
		"icons"
	];
	const catKey = (c) => `sh.c.${c}`;
	const sections = /* @__PURE__ */ new Map();
	let all = [];
	const pending = /* @__PURE__ */ new Map();
	const near = /* @__PURE__ */ new Set();
	let filling = 0;
	let quietUntil = Date.now() + 450, lastScroll = 0;
	const later = () => {
		if (!filling) filling = window.setTimeout(() => requestAnimationFrame(fill), 50);
	};
	/** The waiting art within a screen of the view, nearest first (all places read before anything changes). */
	const wanted = () => {
		const vh = innerHeight, out = [];
		for (const c of near) for (const el of c.querySelectorAll(".sh-art")) {
			if (!pending.has(el)) continue;
			const r = el.getBoundingClientRect();
			if (r.bottom > -vh && r.top < 2 * vh) out.push([el, r.top < 0 ? -r.bottom + vh : r.top > vh ? r.top : 0]);
		}
		return out.sort((a, b) => a[1] - b[1]).map((x) => x[0]);
	};
	const fill = () => {
		filling = 0;
		if (!pending.size || !near.size) return;
		if (d.classList.contains("held") || Date.now() < quietUntil || Date.now() - lastScroll < 140) {
			later();
			return;
		}
		const list = wanted();
		const t0 = performance.now();
		while (list.length && performance.now() - t0 < 6) {
			const el = list.shift(), w = pending.get(el);
			pending.delete(el);
			el.replaceChildren(flattenSvg(w.art()));
			if (el.querySelector("img")) break;
		}
		if (list.length) later();
	};
	const lit = /* @__PURE__ */ new Set();
	let lighting = 0;
	const light = () => {
		lighting = 0;
		const held = d.classList.contains("held");
		if (!held && Date.now() - lastScroll < 160) {
			lighting = window.setTimeout(light, 180);
			return;
		}
		const want = /* @__PURE__ */ new Set();
		if (!held) for (const c of near) for (const t of c.querySelectorAll(".sh-tile")) {
			const r = t.getBoundingClientRect();
			if (r.bottom > 0 && r.top < innerHeight) want.add(t);
		}
		for (const t of lit) if (!want.has(t)) {
			t.classList.remove("on");
			lit.delete(t);
		}
		for (const t of want) if (!lit.has(t)) {
			t.classList.add("on");
			lit.add(t);
		}
	};
	const io = new IntersectionObserver((es) => {
		for (const e of es) if (e.isIntersecting) near.add(e.target);
		else near.delete(e.target);
		later();
		if (!lighting) lighting = window.setTimeout(light, 0);
	}, {
		root: d,
		rootMargin: "100% 0px"
	});
	const hold = (on) => {
		if (on === d.classList.contains("held")) return;
		d.classList.toggle("held", on);
		clearTimeout(lighting);
		lighting = 0;
		if (on) light();
		else lighting = window.setTimeout(light, 0);
	};
	const lazyArt = (w, cls = "sh-art") => {
		const el = h("span", { class: cls });
		pending.set(el, w);
		return el;
	};
	const tile = (w) => {
		const st = w.state();
		const left = wallet();
		const el = h("button", {
			class: `sh-tile r-${w.rar} s-${st}${st === "buy" && (w.price ?? 0) > left ? " short" : ""}`,
			type: "button",
			onclick: () => openWare(w)
		}, h("span", { class: "sh-rar" }, sht(`sh.r.${w.rar}`)), ...sparks(w.rar, 3), lazyArt(w), h("span", { class: "sh-name" }, w.name), foot(w, st));
		el.dataset.id = w.id;
		return el;
	};
	const foot = (w, st) => {
		if (st === "own") return h("span", { class: "sh-foot own" }, w.use?.active() ? `✓ ${sht(w.use.done)}` : `✓ ${sht("sh.owned")}`);
		if (st === "buy") return h("span", { class: "sh-foot price" }, w.was ? h("s", { class: "sh-was" }, num(w.was)) : "", star(), num(w.price ?? 0));
		const when = w.when?.() ?? "";
		const pr = w.progress?.();
		return h("span", { class: "sh-foot lock" }, pr ? h("span", {
			class: "sh-prog",
			style: `--p:${pr[0] / pr[1]}`
		}, h("i", {})) : "", h("span", { class: "sh-lock-t" }, icon("lock", 14), when || (pr ? sht("sh.days", {
			n: pr[0],
			m: pr[1]
		}) : w.how ?? sht("sh.locked"))));
	};
	const section = (c, sub, list) => {
		const now = slowly ? list.slice(0, 12) : list;
		const grid = h("div", { class: `sh-grid${c === "power" ? " wide" : ""}` }, ...now.map(tile));
		const later = [];
		for (let i = 12; slowly && i < list.length; i += 12) {
			const part = list.slice(i, i + 12);
			later.push(() => {
				grid.append(...part.map(tile));
			});
		}
		rest.unshift(...later);
		const s = h("section", {
			class: `sh-sec sec-${c}`,
			id: `sh-${c}`
		}, h("h2", {}, sht(catKey(c))), h("p", { class: "muted small" }, sht(sub)), grid);
		sections.set(c, s);
		io.observe(s);
		return s;
	};
	const featured = () => {
		const wk = week();
		const ids = [
			weekPrize(wk, 1),
			weekPrize(wk, 2),
			`fg:${weekPiece(wk)}`
		];
		const tags = [
			sht("sh.first"),
			sht("sh.top23"),
			sht("sh.top3")
		];
		const prizes = ids.map((id) => all.find((w) => w.id === id)).filter((w) => !!w);
		const left = weekEndAt().getTime() - Date.now();
		const weekCard = h("div", { class: "sh-feat week" }, h("div", { class: "sh-feat-head" }, h("b", {}, icon("trophy", 18), sht("sh.weekTitle")), h("span", { class: "sh-pill" }, sht("sh.weekEnds", { t: timeLeft(left) }))), h("div", { class: "sh-feat-row" }, ...prizes.map((w, i) => h("button", {
			class: `sh-prize r-${w.rar}`,
			type: "button",
			onclick: () => openWare(w)
		}, lazyArt(w), h("span", { class: "sh-tag" }, tags[i])))), h("p", { class: "small sh-feat-sub" }, sht("sh.weekSub")));
		const seasonal = all.filter((w) => w.sec === "season");
		const next = Math.min(...seasonal.map((w) => daysUntilSeason(WARDROBE[w.id.slice(3)].how)).filter((n) => n >= 0));
		const on = seasonNow();
		const sCard = h("button", {
			class: "sh-feat season",
			type: "button",
			onclick: () => jump("season")
		}, h("span", {
			class: "sh-crescent",
			"aria-hidden": "true"
		}), h("div", { class: "sh-feat-head" }, h("b", {}, on ? sht("sh.seasonNow") : sht("sh.seasonTitle")), Number.isFinite(next) && !on ? h("span", { class: "sh-pill gold" }, sht("sh.seasonIn", { n: next })) : ""), h("div", { class: "sh-feat-row" }, ...seasonal.slice(0, 4).map((w) => h("span", { class: `sh-prize sm r-${w.rar}` }, lazyArt(w)))));
		const deals = all.filter((w) => w.was);
		const nextDay = /* @__PURE__ */ new Date();
		nextDay.setHours(24, 0, 0, 0);
		const ml = nextDay.getTime() - Date.now();
		const stallCard = deals.length ? h("div", { class: "sh-feat stall" }, h("div", { class: "sh-feat-head" }, h("b", {}, icon("lamp", 18), sht("sh.stallTitle")), h("span", { class: "sh-pill" }, sht("sh.stallEnds", { t: timeLeft(ml) }))), h("div", { class: "sh-feat-row" }, ...deals.map((w) => h("button", {
			class: `sh-prize r-${w.rar}${w.state() === "own" ? " own" : ""}`,
			type: "button",
			onclick: () => openWare(w)
		}, lazyArt(w), h("span", { class: "sh-tag deal" }, w.state() === "own" ? `✓ ${sht("sh.owned")}` : "−30%")))), h("p", { class: "small sh-feat-sub" }, sht("sh.stallSub"))) : "";
		const lim = all.find((w) => w.id === limitedNow(week()));
		const limCard = lim ? h("button", {
			class: `sh-feat limited r-${lim.rar}`,
			type: "button",
			onclick: () => openWare(lim)
		}, h("div", { class: "sh-feat-head" }, h("b", {}, `✦ ${sht("sh.limTitle")}`), h("span", { class: "sh-pill gold" }, sht("sh.weekEnds", { t: timeLeft(left) }))), h("div", { class: "sh-lim-row" }, lazyArt(lim, "sh-art big"), h("span", { class: "sh-lim-txt" }, h("b", {}, lim.name), h("span", { class: "small" }, lim.state() === "own" ? `✓ ${sht("sh.owned")}` : sht("sh.limSub")), lim.state() === "own" ? "" : h("span", { class: "sh-foot price" }, star(), num(lim.price ?? 0))))) : "";
		const lwCard = h("button", {
			class: "sh-feat lamps",
			type: "button",
			onclick: () => void __vitePreload(() => import("./lampWall-D5oD8ry2.js").then((m) => m.openLampWall({ onChange: paintPurse })), __vite__mapDeps([27,6,2,20,28,1,3,4,5,7,13,10,11,22,23,29,30,31,32]), import.meta.url)
		}, h("div", { class: "sh-lw-row" }, h("span", {
			class: "sh-lw-ic",
			"aria-hidden": "true"
		}, icon("lamp", 22)), h("span", { class: "sh-lim-txt" }, h("b", {}, lwt("lw.door")), h("span", { class: "small" }, lwt("lw.doorSub")))));
		const s = h("section", {
			class: "sh-sec sec-featured",
			id: "sh-featured"
		}, limCard, stallCard, weekCard, lwCard, sCard);
		sections.set("featured", s);
		io.observe(s);
		return s;
	};
	let rest = [];
	let resting = 0, slowly = false;
	const buildRest = () => {
		clearTimeout(resting);
		resting = 0;
		for (const f of rest.splice(0)) {
			const el = f();
			if (el) body.append(el);
		}
	};
	const buildNext = () => {
		resting = 0;
		if (!rest.length || !d.isConnected) return;
		if (d.classList.contains("held") || Date.now() - lastScroll < 200) {
			resting = window.setTimeout(buildNext, 250);
			return;
		}
		slowly = true;
		const el = rest.shift()();
		if (el) body.append(el);
		slowly = false;
		if (rest.length) resting = window.setTimeout(() => "requestIdleCallback" in window ? requestIdleCallback(buildNext, { timeout: 600 }) : buildNext(), 30);
	};
	const paint = (first = false) => {
		io.disconnect();
		pending.clear();
		near.clear();
		lit.clear();
		clearTimeout(resting);
		resting = 0;
		all = wares();
		sections.clear();
		const by = (c) => all.filter((w) => w.sec === c);
		const rank = {
			mythic: 0,
			legendary: 1,
			prize: 2,
			epic: 3,
			rare: 4,
			cute: 5,
			common: 6
		};
		const parts = [
			featured,
			() => section("power", "sh.powerSub", by("power")),
			() => section("char", "sh.charSub", by("char").sort((a, b) => (a.price ?? 0) - (b.price ?? 0))),
			() => section("room", "sh.roomSub", by("room").sort((a, b) => (a.price ?? 0) - (b.price ?? 0))),
			() => section("look", "sh.lookSub", by("look")),
			() => section("fx", "sh.fxSub", by("fx").sort((a, b) => (a.price ?? 0) - (b.price ?? 0))),
			() => section("won", "sh.wonSub", by("won").sort((a, b) => Number(b.state() === "own") - Number(a.state() === "own") || rank[a.rar] - rank[b.rar])),
			() => section("season", "sh.seasonSub", by("season").sort((a, b) => daysUntilSeason(WARDROBE[a.id.slice(3)].how) - daysUntilSeason(WARDROBE[b.id.slice(3)].how))),
			() => section("icons", "sh.iconsSub", by("icons")),
			() => h("p", { class: "muted small sh-note" }, sht("sh.note"))
		];
		if (first) {
			body.replaceChildren(...parts.slice(0, 2).map((f) => f()));
			rest = parts.slice(2);
			resting = window.setTimeout(buildNext, 700);
		} else {
			rest = [];
			body.replaceChildren(...parts.map((f) => f()));
		}
		paintPurse();
	};
	const jump = (c) => {
		if (!sections.has(c)) buildRest();
		const s = sections.get(c);
		if (!s) return;
		const top = s.getBoundingClientRect().top - d.getBoundingClientRect().top + d.scrollTop - cats.offsetHeight - 8;
		d.scrollTo({
			top,
			behavior: reduced() ? "auto" : "smooth"
		});
	};
	const paintCats = (on) => cats.replaceChildren(...CATS.map((c) => h("button", {
		class: `sh-cat${c === on ? " on" : ""}`,
		role: "tab",
		"aria-selected": String(c === on),
		type: "button",
		"data-c": c,
		onclick: () => {
			haptic();
			jump(c);
		}
	}, sht(catKey(c)))));
	let curCat = "featured";
	let catT = 0;
	d.addEventListener("scroll", () => {
		lastScroll = Date.now();
		later();
		if (!lighting) lighting = window.setTimeout(light, 180);
		if (!catT) catT = window.setTimeout(pickCat, 120);
	}, { passive: true });
	function pickCat() {
		catT = 0;
		const y = d.scrollTop + cats.offsetHeight + 40;
		let cur = "featured";
		const base = d.getBoundingClientRect().top - d.scrollTop;
		for (const c of CATS) {
			const s = sections.get(c);
			if (s && s.getBoundingClientRect().top - base <= y) cur = c;
		}
		if (cur !== curCat) {
			curCat = cur;
			for (const b of cats.children) {
				const on = b.dataset.c === cur;
				b.classList.toggle("on", on);
				b.setAttribute("aria-selected", String(on));
			}
			const on = cats.querySelector(".on");
			if (on) cats.scrollTo({
				left: on.offsetLeft - (cats.clientWidth - on.offsetWidth) / 2,
				behavior: reduced() ? "auto" : "smooth"
			});
		}
	}
	const refresh = (id) => {
		const y = d.scrollTop;
		paint();
		d.scrollTop = y;
		if (id && !reduced()) {
			const el = body.querySelector(`[data-id="${CSS.escape(id)}"]`);
			if (el) squash(el, .12);
		}
	};
	function openWare(w) {
		haptic();
		const card = h("div", { class: `sh-card r-${w.rar}` });
		const dim = h("i", {
			class: "sh-dim",
			"aria-hidden": "true"
		});
		const sheet = h("dialog", {
			class: "sh-sheet in-page",
			"aria-modal": "true"
		}, dim, card);
		let shutting = false;
		const shut = () => {
			if (shutting) return;
			shutting = true;
			if (reduced() || !sheet.open) {
				sheet.close();
				return;
			}
			sheet.classList.add("out");
			card.animate([{
				transform: "none",
				opacity: 1
			}, {
				transform: "translateY(40%)",
				opacity: 0
			}], {
				duration: 180,
				easing: "cubic-bezier(.4,0,1,1)",
				fill: "forwards"
			}).finished.then(() => sheet.close(), () => sheet.close());
		};
		sheet.addEventListener("cancel", (e) => {
			e.preventDefault();
			shut();
		});
		sheet.addEventListener("click", (e) => {
			if (e.target === sheet || e.target === dim) shut();
		});
		sheet.addEventListener("close", () => {
			sheet.remove();
			if (topSheet === shut) topSheet = null;
			setTimeout(() => {
				if (!d.querySelector("dialog.sh-sheet")) hold(false);
			}, 220);
		});
		topSheet = shut;
		hold(true);
		let without = false;
		const paintCard = (justGot = false) => {
			const st = w.state();
			const left = wallet();
			if (st === "own") without = false;
			const big = without && w.bare ? w.bare() : w.big?.(justGot);
			const art = h("div", { class: `sh-card-art${big ? " wide" : ""}` }, h("i", {
				class: "sh-rays",
				"aria-hidden": "true"
			}), ...sparks(w.rar, 8), big ?? w.art());
			const tryOn = w.bare && w.big && st !== "own" ? h("div", {
				class: "sh-try",
				role: "group",
				"aria-label": nwt("nw.tryOn")
			}, ...[false, true].map((wear) => h("button", {
				class: `sh-try-b${without !== wear ? " on" : ""}`,
				type: "button",
				"aria-pressed": String(without !== wear),
				onclick: () => {
					if (without === !wear) return;
					without = !wear;
					haptic(6);
					sfx.tick();
					paintCard();
				}
			}, wear ? nwt("nw.tryWith") : nwt("nw.tryWithout")))) : "";
			const acts = [];
			if (st === "buy") {
				const price = w.price ?? 0;
				if (left >= price) acts.push(h("button", {
					class: "primary brand-btn sh-buy",
					type: "button",
					onclick: () => {
						if (!w.doBuy?.()) {
							toast(sht("sh.need", { n: Math.max(0, price - wallet()) }));
							return;
						}
						sfx.pop(0, w.rar === "legendary" || w.rar === "mythic");
						sfx.shimmer();
						haptic(20);
						toast(sht("sh.got", { name: w.name }));
						paintCard(true);
						refresh(w.id);
						o.onChange?.();
					}
				}, sht("sh.get"), " ", star(), num(price)));
				else acts.push(h("p", { class: "sh-short" }, sht("sh.need", { n: num(price - left) })), h("button", {
					class: "chip sh-earn-btn",
					type: "button",
					onclick: () => {
						shut();
						close();
						setTimeout(() => {
							location.hash = "#/goals";
						}, 60);
					}
				}, `✦ ${sht("sh.earn")}`));
			} else if (st === "own" && w.use) {
				const u = w.use;
				const on = u.active();
				acts.push(h("button", {
					class: `primary brand-btn sh-use${on ? " done" : ""}`,
					type: "button",
					disabled: on,
					onclick: async (e) => {
						const b = e.currentTarget;
						b.disabled = true;
						try {
							await u.run();
							sfx.tick();
							haptic(12);
						} catch (err) {
							toast(err.message);
						}
						paintCard();
						refresh(w.id);
						o.onChange?.();
					}
				}, on ? `✓ ${sht(u.done)}` : sht(u.label)));
			} else if (st === "own") acts.push(h("p", { class: "sh-owned" }, `✓ ${w.id === "freeze" ? sht("sh.full") : sht("sh.owned")}`));
			const gift = o.giftTo;
			if (gift && w.store && w.price && st !== "locked") {
				const price = w.price;
				acts.push(h("button", {
					class: `${st === "own" ? "primary brand-btn" : "chip"} sh-gift-btn`,
					type: "button",
					disabled: wallet() < price,
					onclick: async (e) => {
						const b = e.currentTarget;
						const { confirmGift } = await __vitePreload(async () => {
							const { confirmGift } = await import("./giftSend-gR2iTMpo.js");
							return { confirmGift };
						}, __vite__mapDeps([33,6,2,20,28,13,1,3,4,5,7,10,11,34,35,29,30,36,37]), import.meta.url);
						if (!await confirmGift(gift.name, h("span", { class: "gs-confirm-amt" }, w.name ?? "", " · ", star(), ` ${num(price)}`))) return;
						b.disabled = true;
						try {
							const { giftPiece } = await __vitePreload(async () => {
								const { giftPiece } = await import("./lightGifts-BrPNWyF0.js");
								return { giftPiece };
							}, __vite__mapDeps([38,34,6,2,1,3,4,5,7,10,11,13]), import.meta.url);
							const now = await giftPiece(gift.pid, w.store, price);
							sfx.pop(0, true);
							sfx.shimmer();
							haptic(20);
							toast(sht(now ? "sh.giftSent" : "sh.giftQueued", { name: gift.name }));
							shut();
							close();
						} catch (err) {
							toast(err.message === "need" ? sht("sh.need", { n: price - wallet() }) : err.message);
							b.disabled = false;
						}
					}
				}, icon("gift", 18), `${sht("sh.giftThis", { name: gift.name })} · `, star(), num(price)));
			}
			if (st === "locked") {
				const pr = w.progress?.();
				acts.push(h("p", { class: "sh-how" }, icon("lock", 18), w.how ?? sht("sh.locked")));
				if (pr) acts.push(h("div", {
					class: "sh-prog big",
					style: `--p:${pr[0] / pr[1]}`
				}, h("i", {})), h("p", { class: "small muted" }, sht("sh.days", {
					n: pr[0],
					m: pr[1]
				})));
				const when = w.when?.();
				if (when) acts.push(h("span", { class: "sh-pill gold" }, when));
			}
			card.replaceChildren(h("button", {
				class: "icon-btn sh-card-x",
				"aria-label": t("common.close"),
				onclick: shut
			}, "✕"), h("span", { class: "sh-rar big" }, sht(`sh.r.${w.rar}`)), art, tryOn, h("h2", {}, w.name), h("p", { class: "muted small sh-for" }, sht(w.for), w.when && st !== "locked" ? ` · ${w.when()}` : ""), w.why ? h("p", { class: "sh-why" }, sht(w.why)) : "", ...acts);
			if (justGot && !reduced()) {
				art.classList.add("got");
				if (!big) popIn(art.lastElementChild);
				__vitePreload(() => import("./actor-CIedst_D.js").then((m) => m.sparkle(art, 18, .5)), __vite__mapDeps([18,19,20,6,2,21,22,23,24,25,26]), import.meta.url);
			}
		};
		d.append(sheet);
		sheet.setAttribute("open", "");
		backCloses(sheet);
		const focusX = () => card.querySelector(".sh-card-x")?.focus({ preventScroll: true });
		if (reduced()) {
			paintCard();
			focusX();
			return;
		}
		card.style.opacity = "0";
		const frame = () => new Promise((r) => requestAnimationFrame(r));
		frame().then(() => new Promise((r) => setTimeout(r, 0))).then(() => {
			if (!sheet.open) return;
			paintCard();
			const imgs = [...card.querySelectorAll("img")].map((i) => i.decode().catch(() => {}));
			return Promise.race([Promise.all(imgs), new Promise((r) => setTimeout(r, 450))]).then(frame).then(frame).then(() => {
				if (!sheet.open) return;
				card.style.opacity = "";
				popIn(card, {
					stiffness: 260,
					damping: 18
				});
				focusX();
			});
		});
	}
	const clock = window.setInterval(() => {
		if (d.open) paintPurse();
	}, 6e4);
	paint(true);
	paintCats("featured");
	document.body.append(d);
	d.showModal();
	coverWhileOpen(d);
	quietUntil = Date.now() + 500;
	paintCounter();
	if (!reduced()) {
		sfx.whoosh();
		popIn(purse);
	}
	if (o.focus && o.focus !== "featured") requestAnimationFrame(() => jump(o.focus));
	if (await signedIn()) {
		const r = await __vitePreload(() => import("./ranks-DN_udw2X.js"), __vite__mapDeps([8,9,6,2,4,5,7,3,1,10,11,12,13,14,15]), import.meta.url);
		const [s, p] = await Promise.all([r.rankStatus().catch(() => null), r.myPrizes().catch(() => [])]);
		status = s;
		wonItems = (p ?? []).map((x) => x.item).filter((i) => !!i);
		if (d.open) refresh();
	}
}
//#endregion
export { openShop };
