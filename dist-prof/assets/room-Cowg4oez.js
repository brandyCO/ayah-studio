const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./charCard-BcXRl-9D.js","./preload-helper-pLTTlFDv.js","./dom-DKhyu8gd.js","./i18n-BgKUMknB.js","./native-CXvNFce-.js","./dist-5ubE-ycm.js","./config-CTbKjme1.js","./journey-DH50JNp1.js","./prefs-Dousdwez.js","./garden-gyDagufg.js","./auth-DVcxtb_2.js","./net-DhTU2aO1.js","./figure-DfeiMjwb.js","./wardrobe-s-Wc8i5V.js","./ramadan-CWNyozOs.js","./season-CBBvTCD8.js","./ranks-BuLb7hfF.js","./roomShop-Dezvzpp9.js","./roomShop-7D5roOev.js","./icons-YSrudWjy.js","./limited-DsSdRRjf.js","./rankDay-DEGU64ki.js","./roomItems-CBf4goP3.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./actor-CKGU5Uxr.js","./rig-DinEcAO4.js","./actor-GfJUNNEW.css","./news-CXknTKyw.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, r as haptic } from "./dom-DKhyu8gd.js";
import { W as streak } from "./journey-DH50JNp1.js";
import { i as badgeStates, t as BADGES } from "./badges-z1i7X8Bw.js";
import { P as prizeWins, x as hifzAll } from "./garden-gyDagufg.js";
import { b as parse, l as WARDROBE, p as encode, v as normalize } from "./figure-DfeiMjwb.js";
import { a as seasonNow, i as ownsPiece, r as hijri } from "./wardrobe-s-Wc8i5V.js";
import { d as roomLookShown, n as SLOTS, s as readRoomCode, u as roomLook } from "./roomItems-CBf4goP3.js";
import { t as rt } from "./ranks-BuLb7hfF.js";
import { a as lite, l as reduced } from "./juice-yzn13Wje.js";
import { n as sfx } from "./sfx-Feq6cbZ7.js";
import { o as myFigureCode, t as actor } from "./actor-CKGU5Uxr.js";
import { i as mix, o as shine, s as starPath, t as circlePath } from "./flat-G2nwEkfk.js";
import { n as two, t as edge } from "./roomHQ-aNJMU2Yd.js";
import { t as badgeArt } from "./badge-vC6k9b-a.js";
import { a as parseHifz, n as hifzBadge } from "./hifzBadge-CJFELdWd.js";
import { o as trophy } from "./rankAvatars-CpXZPCtb.js";
//#region src/ui/roomPremium.ts
var uid = 0;
var gid = () => `rp${++uid}`;
/** A radial glow (inline gradient). */
var glow = (x, y, rx, ry, c, o = .6) => {
	const g = gid();
	return `<radialGradient id="${g}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${g})"/>`;
};
var lin = (stops, x2 = 0, y2 = 1) => {
	const g = gid();
	return {
		id: g,
		def: `<linearGradient id="${g}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`
	};
};
var GOLD = ["#ffe08a", "#d49a24"];
var sparkle = (x, y, r, c = "#fff") => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="${c}"/>`;
/** Legendary side piece: a brass astrolabe on a carved stand, its rete of stars over the plate. */
function astrolabe(night) {
	const cx = 272, cy = 136;
	const ring = circlePath(cx, cy, 30), plate = circlePath(cx, cy, 25);
	const stand = "M256 190L262 168H282L288 190Z", neck = "M268 168V160H276V168Z", throne = `M265 104Q${cx} 90 279 104Z`;
	const lines = Array.from({ length: 12 }, (_, k) => {
		const a = k * Math.PI / 6;
		return `M${cx} ${cy}L${(cx + Math.cos(a) * 25).toFixed(1)} ${(cy + Math.sin(a) * 25).toFixed(1)}`;
	}).join("");
	const rete = `<path d="M254 142Q${cx} 106 290 142" fill="none" stroke="#ffe9a8" stroke-width="1.6"/><path d="${circlePath(cx, 140, 15)}" fill="none" stroke="#ffe9a8" stroke-width="1.4"/>` + [
		[-14, -8],
		[10, -14],
		[16, 4],
		[-6, 16],
		[-18, 8],
		[4, -2]
	].map(([dx, dy]) => `<path d="${starPath(cx + dx, cy + dy, 2.6, 1.1, 4)}" fill="#fff6d0"/>`).join("");
	return `<g transform="translate(272 190) scale(.8) translate(-272 -190)">${night ? glow(cx, cy, 52, 46, "#ffd27a", .45) : glow(cx, cy, 44, 40, "#fff0b0", .35)}
    ${edge(stand, "#4a2408", 2)}${two(stand, "#9a5a24", "#6a3a14", -1, -1.5)}${edge(neck, "#4a2408", 1)}${two(neck, "#b8862e", "#8a5a12", -.6, 0)}
    ${edge(throne, "#7a3a06", 1.5)}${two(throne, GOLD[0], GOLD[1], -.8, -.8)}<path d="${circlePath(cx, 97, 2.4)}" fill="#c0473a"/>
    ${edge(ring, "#7a3a06", 2.2)}${two(ring, GOLD[0], GOLD[1], -1.6, -1.6)}${two(plate, "#2a4f9a", "#1a3266", -1, -1)}
    <path d="${lines}" stroke="#8fb0ff" stroke-width=".6" opacity=".6"/>${rete}
    <path d="M246 146L298 126" stroke="${GOLD[1]}" stroke-width="3" stroke-linecap="round"/><path d="M246 146L298 126" stroke="${GOLD[0]}" stroke-width="1.4" stroke-linecap="round"/>
    <path d="${circlePath(cx, cy, 2.6)}" fill="${GOLD[0]}" stroke="#7a3a06" stroke-width=".8"/>
    <path d="M252 116Q264 106 278 108" stroke="#fff" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/>
    ${sparkle(294, 114, 3.4)}${sparkle(248, 154, 2.4, "#fff6d0")}</g>`;
}
/** Legendary hanging piece: a crescent lamp of gold and glass, lit from inside, a star held in its curve. */
function hilal(night) {
	const x = 111, y = 30;
	const outer = circlePath(x, y, 14), cut = circlePath(118, 26, 12.4);
	const m = gid();
	const moon = `<mask id="${m}"><rect x="80" y="0" width="60" height="60" fill="#fff"/><path d="${cut}" fill="#000"/></mask>`;
	return `${glow(x, y, night ? 44 : 30, night ? 40 : 28, "#ffd27a", night ? .75 : .45)}
    <path d="M${x} 0V14" stroke="#7a3a06" stroke-width="1.6"/><path d="M${x} 0V14" stroke="${GOLD[0]}" stroke-width=".7"/>
    ${moon}<g mask="url(#${m})">${edge(outer, "#7a3a06", 1.6)}${two(outer, "#fff3c0", "#e8b84a", -1.4, -1.4)}<path d="M101 26Q102 38 113 42" stroke="#fff" stroke-width="2" fill="none" opacity=".7" stroke-linecap="round"/></g>
    ${edge(starPath(117, 28, 5, 2.2, 5), "#7a3a06", .8)}${two(starPath(117, 28, 5, 2.2, 5), "#fffbe6", "#f2c94c", -.5, -.5)}
    ${sparkle(97, 18, 2.6)}${sparkle(127, 44, 2)}`;
}
/** Legendary wall: Andalusian plaster with interlaced arches over a dado of blue and green tiles. */
function alhambra(night) {
	const wall = night ? "#4a3f70" : "#f2e2c4", deep = night ? "#2e2852" : "#dcc29a", carve = night ? "#6a5c9a" : "#fff6e2";
	let g = `<rect width="320" height="146" fill="${wall}"/>`;
	for (let x = -20; x < 340; x += 40) g += `<path d="M${x} 96V54Q${x} 30 ${x + 20} 22Q${x + 40} 30 ${x + 40} 54V96" fill="none" stroke="${deep}" stroke-width="5"/><path d="M${x} 96V54Q${x} 30 ${x + 20} 22Q${x + 40} 30 ${x + 40} 54V96" fill="none" stroke="${carve}" stroke-width="2"/><path d="M${x + 20} 96V54Q${x + 20} 34 ${x + 40} 30Q${x + 60} 34 ${x + 60} 54V96" fill="none" stroke="${deep}" stroke-width="3" opacity=".7"/><path d="${starPath(x + 20, 46, 5, 2.4, 8)}" fill="${deep}"/><path d="${starPath(x + 20, 45.4, 3.6, 1.8, 8)}" fill="#d4a22a"/>`;
	g += `<rect y="10" width="320" height="8" fill="${deep}"/><rect y="11" width="320" height="2" fill="#e0b04a"/>`;
	const tiles = [
		"#2f8ab0",
		"#2fa37a",
		"#f2c94c",
		"#1f5f9a"
	];
	g += `<rect y="98" width="320" height="48" fill="${night ? "#1f2a4a" : "#f6f0e4"}"/>`;
	for (let y = 102, r = 0; y < 144; y += 10, r++) for (let x = r % 2 * 10; x < 330; x += 20) {
		const c = tiles[(Math.floor(x / 20) + r) % 4];
		g += `<path d="M${x} ${y}L${x + 5} ${y + 5}L${x} ${y + 10}L${x - 5} ${y + 5}Z" fill="${night ? mix(c, .35) : c}"/>`;
	}
	return g + `<rect y="96" width="320" height="4" fill="#b8862e"/><rect y="96" width="320" height="1.4" fill="#ffe08a"/>`;
}
/** Mythic wall: the night sky itself, khatam stars joined as constellations in gold, a great crescent medallion. */
function cosmos(night) {
	const sky = lin([
		[0, night ? "#0a0a2a" : "#1a1a52"],
		[.6, night ? "#1a1250" : "#2a1f6e"],
		[1, night ? "#2a1a5a" : "#3a2a7a"]
	]);
	const neb = gid();
	let g = `<defs>${sky.def}<radialGradient id="${neb}"><stop offset="0" stop-color="#b48aff" stop-opacity=".45"/><stop offset="1" stop-color="#b48aff" stop-opacity="0"/></radialGradient></defs><rect width="320" height="146" fill="url(#${sky.id})"/><ellipse cx="230" cy="50" rx="110" ry="40" fill="url(#${neb})" transform="rotate(-14 230 50)"/>` + glow(70, 110, 90, 30, "#6fe0f5", .18);
	for (let k = 0; k < 70; k++) {
		const x = k * 97 % 320, y = k * 53 % 140, r = k % 9 ? .7 : 1.4;
		g += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${k % 3 ? .6 : .95}"/>`;
	}
	for (const c of [[
		[150, 30],
		[176, 46],
		[204, 38],
		[232, 60],
		[262, 50],
		[290, 72]
	], [
		[190, 100],
		[216, 88],
		[246, 104],
		[270, 92]
	]]) {
		g += `<path d="M${c.map(([x, y]) => `${x} ${y}`).join("L")}" stroke="#e0b04a" stroke-width=".9" fill="none" opacity=".7"/>`;
		g += c.map(([x, y], i) => `${glow(x, y, 8, 8, "#ffe08a", .7)}<path d="${starPath(x, y, i % 2 ? 3.4 : 4.6, i % 2 ? 1.6 : 2.4, 8)}" fill="#ffe9a8"/>`).join("");
	}
	const mx = 300, my = 24, m = gid();
	g += `${glow(mx, my, 40, 40, "#ffe08a", .5)}<mask id="${m}"><rect x="260" y="-20" width="80" height="80" fill="#fff"/><path d="${circlePath(307, 19, 14)}" fill="#000"/></mask><g mask="url(#${m})">${edge(circlePath(mx, my, 16), "#7a3a06", 1.4)}${two(circlePath(mx, my, 16), "#fff3c0", "#e8b84a", -1.4, -1.4)}</g>`;
	return g + `<rect y="128" width="320" height="18" fill="#140c3a"/><path d="M0 130H320M0 144H320" stroke="#e0b04a" stroke-width="1.6"/>` + Array.from({ length: 20 }, (_, i) => `<path d="${starPath(8 + i * 16, 137, 3.6, 1.6, 8)}" fill="#ffe08a"/>`).join("");
}
/** Mythic view: the northern lights over the desert, ribbons of green and violet, a shooting star. */
function auroraView() {
	const sky = lin([
		[0, "#06082a"],
		[.7, "#16205a"],
		[1, "#2a3a7a"]
	]);
	const a1 = lin([
		[0, "#5affc8"],
		[.5, "#3ad0ff"],
		[1, "#b48aff"]
	], 1, 0);
	let g = `<defs>${sky.def}${a1.def}</defs><rect x="30" y="30" width="72" height="76" fill="url(#${sky.id})"/>`;
	for (let k = 0; k < 24; k++) g += `<circle cx="${32 + k * 29 % 70}" cy="${34 + k * 17 % 40}" r="${k % 5 ? .5 : .9}" fill="#fff" opacity=".8"/>`;
	for (const [y, w, o] of [
		[
			54,
			14,
			.25
		],
		[
			56,
			7,
			.5
		],
		[
			50,
			4,
			.7
		],
		[
			62,
			10,
			.3
		]
	]) g += `<path d="M26 ${y + 6}Q46 ${y - 10} 64 ${y + 2}Q82 ${y + 12} 106 ${y - 6}" stroke="url(#${a1.id})" stroke-width="${w}" fill="none" opacity="${o}" stroke-linecap="round"/>`;
	g += `<path d="M84 38L70 44" stroke="#fff" stroke-width="1" opacity=".8" stroke-linecap="round"/><circle cx="84" cy="38" r="1.3" fill="#fff"/>`;
	g += "<path d=\"M30 88Q50 78 70 86Q86 80 102 84V106H30Z\" fill=\"#2a2050\"/><path d=\"M30 96Q56 86 80 96Q92 92 102 94V106H30Z\" fill=\"#1a1438\"/><path d=\"M30 88Q50 78 70 86Q86 80 102 84\" stroke=\"#5affc8\" stroke-width=\".8\" fill=\"none\" opacity=\".5\"/>";
	return `<g clip-path="url(#rmglass)">${g}</g>`;
}
/** Mythic rug: a rug of light, deep night blue woven with gold that glows, a khatam at its heart. */
function nurRug(night) {
	const shape = "M40 168Q130 150 220 168Q130 192 40 168Z", inner = "M60 168Q130 154 200 168Q130 186 60 168Z", inner2 = "M80 168Q130 158 180 168Q130 181 80 168Z";
	const fringe = Array.from({ length: 22 }, (_, i) => `<path d="M${(40 + i * 8.6).toFixed(1)} ${(169 + Math.sin(i / 21 * Math.PI) * 13).toFixed(1)}l-2 3" stroke="#ffe08a" stroke-width="1"/>`).join("");
	const med = starPath(130, 168, 14, 8, 8);
	return `${glow(130, 168, 110, 30, "#ffd27a", night ? .55 : .35)}
    ${edge(shape, "#0a0a2a", 3)}${two(shape, "#2a2a7a", "#141450")}${fringe}
    <path d="${inner}" fill="none" stroke="#e0b04a" stroke-width="2.2"/><path d="${inner}" fill="none" stroke="#fff6c0" stroke-width=".8" opacity=".9"/>
    <path d="${inner2}" fill="none" stroke="#e0b04a" stroke-width="1.2" stroke-dasharray="3 2"/>
    ${glow(130, 168, 34, 12, "#ffe08a", .8)}<g transform="translate(130 168) scale(1 .42) translate(-130 -168)">${edge(med, "#7a3a06", 1.4)}${two(med, "#fff3c0", "#e0b04a", -1, -1)}<path d="${starPath(130, 168, 6, 3.2, 8)}" fill="#c0473a"/></g>
    ${[70, 190].map((x) => `<g transform="translate(${x} 168) scale(1 .42) translate(${-x} -168)"><path d="${starPath(x, 168, 7, 3.4, 8)}" fill="#ffe08a"/></g>`).join("")}
    <path d="M72 162Q130 152 188 162" stroke="#fffbe6" stroke-width="2.4" fill="none" opacity=".3"/>
    ${sparkle(96, 160, 2.6)}${sparkle(170, 176, 2.2)}${sparkle(140, 158, 1.8)}`;
}
/** The rug of light from above, for the shop's tile (viewBox 0 0 100 100). */
function nurTop() {
	const R = "M14 22H86V78H14Z", field = "M21 29H79V71H21Z", big = starPath(50, 50, 16, 9.6, 8);
	return `${glow(50, 50, 50, 40, "#ffd27a", .5)}<g transform="rotate(-5 50 50)">${edge(R, "#0a0a2a", 2.4)}${two(R, "#e0b04a", "#b8862e", -1, -1)}${two(field, "#2a2a7a", "#141450", -1.4, -1.4)}
    <path d="M25 33H75V67H25Z" fill="none" stroke="#e0b04a" stroke-width="1.4"/>${glow(50, 50, 22, 22, "#ffe08a", .8)}${edge(big, "#7a3a06", .8)}${two(big, "#fff3c0", "#e0b04a", -.6, -.6)}<path d="${starPath(50, 50, 6.4, 3.4, 8)}" fill="#c0473a"/>
    ${[
		[30, 38],
		[70, 38],
		[30, 62],
		[70, 62]
	].map(([x, y]) => `<path d="${starPath(x, y, 3.6, 1.6, 8)}" fill="#ffe08a"/>`).join("")}
    ${sparkle(62, 34, 2.6)}${sparkle(36, 64, 2)}</g>`;
}
//#endregion
//#region src/ui/roomArt.ts
/** The part of the room each place takes, for the shop's tiles (x, y, w, h). */
var SLOT_BOX = {
	plant: [
		-4,
		96,
		50,
		96
	],
	side: [
		226,
		108,
		94,
		86
	],
	rug: [
		36,
		150,
		188,
		38
	],
	curtain: [
		8,
		10,
		112,
		100
	],
	hang: [
		92,
		0,
		38,
		50
	],
	wall: [
		146,
		12,
		100,
		138
	],
	floor: [
		60,
		146,
		140,
		54
	],
	view: [
		26,
		26,
		76,
		78
	],
	seat: [
		34,
		118,
		70,
		76
	],
	pet: [
		188,
		146,
		46,
		46
	]
};
/** Living pieces read the day (round 5): the sprout grows with the streak. */
var growDays = 0;
var setGrow = (days) => {
	growDays = days;
};
var leaf = (x, y, len, ang, w = .32) => {
	const a = ang * Math.PI / 180, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
	const nx = -Math.sin(a) * len * w, ny = Math.cos(a) * len * w, mx = (x + ex) / 2, my = (y + ey) / 2;
	return `M${x} ${y}Q${(mx + nx).toFixed(1)} ${(my + ny).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}Q${(mx - nx).toFixed(1)} ${(my - ny).toFixed(1)} ${x} ${y}Z`;
};
var pot = (c1, c2, rim) => {
	const body = "M9 165H33L30 186H12Z", lip = "M6 160H36V167H6Z";
	return `${edge(body, mix(c2, -.35), 2)}${two(body, c1, c2)}${edge(lip, mix(c2, -.35), 2)}${two(lip, rim, c2, 0, -1.5)}`;
};
function plant(id, still) {
	if (id === "sprout") return sprout(still);
	if (id === "orchid") return orchid(still);
	if (id === "lemon") return lemon(still);
	const sway = still ? "" : "<animateTransform attributeName=\"transform\" type=\"rotate\" values=\"-1.2 21 160;1.2 21 160;-1.2 21 160\" dur=\"6s\" repeatCount=\"indefinite\"/>";
	if (id === "fern") return `<g>${[
		-150,
		-128,
		-106,
		-90,
		-72,
		-52,
		-30
	].map((a, i) => two(leaf(21, 160, 30 + i % 3 * 6, a, .22), "#6fcf74", "#3f9f52", -1, -1)).join("")}${sway}</g>${pot("#d9774a", "#b85a33", "#e8915f")}`;
	if (id === "palm") {
		const trunk = "M19 162Q16 140 21 112L25 112Q21 140 24 162Z";
		const fr = [
			-170,
			-140,
			-110,
			-70,
			-40,
			-10
		].map((a) => two(leaf(23, 112, 26, a, .18), "#4fbf6e", "#2f8f4f", -1, -1)).join("");
		return `<g>${two(trunk, "#b8875a", "#8f6236")}<path d="M18 150H25M18 138H24M19 126H24" stroke="#7a5230" stroke-width="1.4" opacity=".7"/>${fr}${sway}</g>${pot("#3d8fc8", "#2a6ea3", "#5aa9e0")}`;
	}
	if (id === "jasmine") return `<g>${[
		[
			21,
			140,
			15
		],
		[
			10,
			150,
			10
		],
		[
			32,
			150,
			10
		],
		[
			21,
			128,
			10
		]
	].map(([x, y, r]) => two(circlePath(x, y, r), "#5fb86a", "#3f8f4f", -1.5, -1.5)).join("")}${[
		[14, 136],
		[26, 132],
		[20, 146],
		[8, 152],
		[33, 147],
		[24, 122],
		[29, 141]
	].map(([x, y]) => `<path d="${starPath(x, y, 3, 1.3, 5)}" fill="#fff"/><path d="${circlePath(x, y, .9)}" fill="#ffe08a"/>`).join("")}${sway}</g>${pot("#f3e6cf", "#d9c4a0", "#fff6e4")}`;
	const trunk = "M19 162Q14 146 22 136Q27 128 20 118L24 117Q31 128 26 138Q20 148 24 162Z";
	const crown = [
		[
			20,
			112,
			13
		],
		[
			9,
			120,
			9
		],
		[
			32,
			118,
			10
		],
		[
			22,
			100,
			9
		]
	].map(([x, y, r]) => two(circlePath(x, y, r), "#9cc48a", "#6f9a63", -1.5, -1.5)).join("");
	const olives = [
		[12, 122],
		[27, 110],
		[33, 122],
		[19, 104],
		[24, 119]
	].map(([x, y]) => two(`M${x - 1.6} ${y}a1.6 2.2 0 1 0 3.2 0a1.6 2.2 0 1 0 -3.2 0z`, "#5b3f6e", "#3d2a4a", -.5, -.5)).join("");
	return `<g>${two(trunk, "#9a7a5a", "#735638")}${crown}${olives}${sway}</g>${pot("#c8643c", "#9e4a2a", "#de7f52")}`;
}
/** The sprout grows with the streak: two leaves, then four, a stem with leaves at 7 days, buds at 30, in flower at 100. */
function sprout(still) {
	const d = growDays;
	const sway = still ? "" : "<animateTransform attributeName=\"transform\" type=\"rotate\" values=\"-1.6 21 160;1.6 21 160;-1.6 21 160\" dur=\"5s\" repeatCount=\"indefinite\"/>";
	const h = d < 3 ? 10 : d < 7 ? 18 : d < 30 ? 34 : d < 100 ? 48 : 60;
	const top = 160 - h;
	let g = `<path d="M21 160Q19 ${160 - h / 2} 21 ${top}" stroke="#4f9a4a" stroke-width="${d < 7 ? 2 : 3}" fill="none" stroke-linecap="round"/>`;
	const pairs = d < 3 ? 1 : d < 7 ? 2 : d < 30 ? 3 : 4;
	for (let i = 0; i < pairs; i++) {
		const y = top + 4 + i * (h - 6) / pairs, len = 7 + i * 1.5 + (d >= 30 ? 3 : 0);
		g += two(leaf(21, y, len, -160 + i * 6, .34), "#7ed67a", "#4fa65a", -.8, -.8) + two(leaf(21, y + 2, len, -20 - i * 6, .34), "#7ed67a", "#4fa65a", -.8, -.8);
	}
	if (d >= 30) {
		const fl = d >= 100 ? [
			[21, top - 3],
			[11, top + 10],
			[31, top + 8],
			[14, top + 24],
			[29, top + 22]
		] : [[21, top - 2], [13, top + 10]];
		g += fl.map(([x, y]) => d >= 100 ? `<path d="${starPath(x, y, 5, 2.4, 5)}" fill="#ff9ab8"/><path d="${circlePath(x, y, 1.6)}" fill="#ffe08a"/>` : `<path d="${circlePath(x, y, 2.6)}" fill="#ffb6c8"/>`).join("");
	}
	return `<g>${g}${sway}</g><path d="M9 162Q21 157 33 162" stroke="#6a4a2a" stroke-width="3" fill="none" stroke-linecap="round"/>${pot("#e8d6b4", "#c9b289", "#f4e6c8")}`;
}
var steam = (x, y, night, still, n = 2) => still ? "" : Array.from({ length: n }, (_, i) => `<path d="M${x + i * 4} ${y}Q${x - 3 + i * 4} ${y - 7} ${x + 1 + i * 4} ${y - 13}Q${x + 5 + i * 4} ${y - 19} ${x + i * 4} ${y - 25}" stroke="${night ? "#e6e0ff" : "#fff"}" stroke-width="2" fill="none" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values="0;.6;0" dur="3.6s" begin="${i * 1.8}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 3;0 -5" dur="3.6s" begin="${i * 1.8}s" repeatCount="indefinite"/></path>`).join("");
function side(id, night, still) {
	if (id === "astrolabe") return astrolabe(night);
	if (id === "kursi") return kursi(night);
	if (id === "lanterns") return lanterns(night, still);
	if (id === "fountain") {
		const basin = "M236 176Q274 164 312 176V186Q274 196 236 186Z", rim2 = "M236 176Q274 164 312 176Q274 186 236 176Z";
		const stem = "M268 176V150H280V176Z", bowl = "M256 150Q274 158 292 150Q290 140 274 140Q258 140 256 150Z", top = "M268 140Q274 126 280 140Z";
		let tiles = "";
		for (let x = 242; x < 308; x += 9) tiles += `<path d="${starPath(x, 184, 3.4, 1.6, 8)}" fill="${x % 18 < 9 ? "#2f8ab0" : "#2fa37a"}"/>`;
		const jet = (dx, i) => `<path d="M274 132Q${274 + dx * 10} 128 ${274 + dx * 16} 148" stroke="#bfe6ff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"/>
      <path d="M${274 + dx * 17} 151Q${274 + dx * 24} 158 ${274 + dx * 26} 172" stroke="#bfe6ff" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-dasharray="3 3" opacity=".9">${still ? "" : `<animate attributeName="stroke-dashoffset" values="0;-12" dur="${.9 + i * .1}s" repeatCount="indefinite"/>`}</path>`;
		const ripple = still ? "" : `<ellipse cx="274" cy="176" rx="10" ry="2.4" fill="none" stroke="#e6f6ff" stroke-width="1"><animate attributeName="rx" values="6;30" dur="2.4s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;0" dur="2.4s" repeatCount="indefinite"/></ellipse>`;
		return `${night ? "<circle cx=\"274\" cy=\"160\" r=\"40\" fill=\"url(#rmglow)\" opacity=\".5\"/>" : ""}${edge(basin, "#1a3a52", 2.5)}${two(basin, "#f4efe6", "#d9cfbf", 0, -1.5)}${tiles}
      ${two(rim2, "#4fb3e0", "#2f8ab0", 0, -1)}${ripple}${edge(stem, "#8a6a3a", 1.5)}${two(stem, "#f4efe6", "#d9cfbf", -1, 0)}
      ${edge(bowl, "#8a5a12", 1.5)}${two(bowl, "#f2c94c", "#cf9f22", -1, -1)}${two(top, "#ffd970", "#e0a830", -.6, -.6)}${jet(-1, 0)}${jet(1, 1)}${shine("M260 148Q262 143 268 142", 1.2, .6)}`;
	}
	if (id === "lamp") {
		const top = "M238 156H310V162H238Z", legs = "M244 162V188M304 162V188", shade = "M262 128H292L298 142H256Z";
		return `${night ? `<path d="M256 142L236 192H318L298 142Z" fill="#ffe7a3" opacity=".22"/><ellipse cx="277" cy="190" rx="44" ry="7" fill="#ffd27a" opacity=".35"/><circle cx="277" cy="140" r="26" fill="url(#rmglow)"/>` : ""}<path d="${legs}" stroke="#6e4a22" stroke-width="4" stroke-linecap="round"/>${edge(top, "#5a3a1a", 2)}${two(top, "#b07a42", "#8a5a2a", 0, -1.5)}
      <path d="M277 142V154" stroke="#7a5a1a" stroke-width="3"/>${two("M268 152H286L284 156H270Z", "#e0b04a", "#b07f22", -.6, -.6)}
      ${edge(shade, "#8a5a12", 1.5)}${two(shade, night ? "#fff0b8" : "#f3e2b8", night ? "#ffd27a" : "#d9c08a", -1, -1)}
      ${two("M244 148H262V156H244Z", "#3a6fb0", "#2a4f80", -.5, -.5)}${two("M246 143H260V148H246Z", "#c0473a", "#8e2f26", -.5, -.5)}`;
	}
	if (id === "dallah") {
		const tray = "M240 182Q274 172 308 182Q274 192 240 182Z";
		const body = "M262 178Q258 164 266 156Q262 150 270 146H280Q288 150 284 156Q292 164 288 178Z";
		const lid = "M268 146Q275 134 282 146Z", spout = "M264 160Q252 152 248 140Q254 142 258 148Q262 154 268 158Z";
		const cup = (x) => `${two(`M${x - 5} 174H${x + 5}L${x + 3} 181H${x - 3}Z`, "#fff6e4", "#d9c4a0", -.5, -.5)}<path d="M${x - 4} 175H${x + 4}" stroke="#3dd1ad" stroke-width="1.2"/>`;
		return `${edge(tray, "#7a5a1a", 2)}${two(tray, "#e8c66a", "#c79a32")}${steam(250, 140, night, still)}${edge(spout, "#7a5a1a", 1)}${two(spout, "#f2c94c", "#cf9f22", -.6, -.6)}
      ${edge(body, "#7a5a1a", 1.5)}${two(body, "#f2c94c", "#cf9f22", -1.2, -1.2)}<path d="M262 166H288" stroke="#a8650e" stroke-width="1.6"/>
      ${two(lid, "#ffd970", "#e0a830", -.6, -.6)}<path d="M275 134V129" stroke="#e0a830" stroke-width="2"/><path d="${circlePath(275, 128, 2)}" fill="#ffe08a"/>
      <path d="M288 154Q298 160 290 172" stroke="#cf9f22" stroke-width="2.4" fill="none"/>${shine("M266 172Q264 162 270 156", 1.4, .55)}${cup(296)}${cup(250)}`;
	}
	if (id === "books") {
		const box = "M238 142H310V190H238Z";
		const spines = [
			[
				242,
				9,
				"#c0473a"
			],
			[
				252,
				7,
				"#2f8a5a"
			],
			[
				260,
				10,
				"#3a6fb0"
			],
			[
				271,
				8,
				"#e0a33a"
			],
			[
				280,
				9,
				"#7a5cd0"
			],
			[
				290,
				7,
				"#2a2d38"
			],
			[
				298,
				9,
				"#1f8a5a"
			]
		].map(([x, w, c], i) => `${two(`M${x} ${i % 3 ? 150 : 152}H${x + w}V166H${x}Z`, c, mix(c, -.25), -.6, -.4)}<path d="M${x} 158H${x + w}" stroke="#f2c94c" stroke-width="1" opacity=".8"/>`).join("");
		const low = [
			[
				242,
				12,
				"#8e2f26"
			],
			[
				256,
				8,
				"#c99a5c"
			],
			[
				266,
				12,
				"#2a4f80"
			],
			[
				280,
				10,
				"#1f6b45"
			],
			[
				292,
				14,
				"#b07a42"
			]
		].map(([x, w, c]) => two(`M${x} 172H${x + w}V186H${x}Z`, c, mix(c, -.25), -.6, -.4)).join("");
		const x1 = "M262 140L286 126M286 140L262 126", book = "M256 128Q265 121 274 128Q283 121 292 128L291 133Q283 127 274 133Q265 127 257 133Z";
		return `${edge(box, "#4a2f14", 3)}${two(box, "#9a6a3a", "#7a5028", 0, -2)}<path d="M240 168H308" stroke="#5a3a1a" stroke-width="3"/>${spines}${low}
      <path d="${x1}" stroke="#7a4a22" stroke-width="4" stroke-linecap="round"/>${edge(book, "#0f4a32", 1.5)}${two(book, "#1f8a5a", "#136e46", 0, -1)}
      <path d="M259 128Q266 123 273 128M275 128Q282 123 289 128" stroke="#fff6e0" stroke-width="2.4" fill="none"/>`;
	}
	if (id === "corner") {
		const niche = "M256 146V132Q256 120 274 116Q292 120 292 132V146Z", inner = "M261 146V134Q261 125 274 121Q287 125 287 134V146Z";
		const mat = "M244 168L300 160L312 186L252 194Z", arch = "M258 186Q256 176 266 170Q276 168 280 174L282 184Z";
		const beads = Array.from({ length: 11 }, (_, i) => {
			const a = i / 11 * Math.PI * 2;
			return `<circle cx="${(294 + Math.cos(a) * 6).toFixed(1)}" cy="${(178 + Math.sin(a) * 4).toFixed(1)}" r="1.6" fill="#8e57e0"/>`;
		}).join("");
		return `${edge(niche, night ? "#2e2852" : "#c9a77c", 2)}${two(niche, night ? "#5b4a7a" : "#ead2ae", night ? "#463a62" : "#d9bc92", 0, -1)}<path d="${inner}" fill="${night ? "#2e2852" : "#c99a6a"}" opacity=".55"/>
      <path d="M274 124V128" stroke="#d4a22a" stroke-width="1.2"/>${night ? `<circle cx="274" cy="136" r="9" fill="url(#rmglow)"/>` : ""}<path d="M271 131H277L276 139H272Z" fill="#ffe9a8"/>
      ${edge(mat, "#13442c", 2)}${two(mat, "#2f8a5a", "#1f6b45", 0, -1)}<path d="${arch}" fill="none" stroke="#f3d27a" stroke-width="1.8"/><path d="M248 171L302 163" stroke="#f3d27a" stroke-width="1" stroke-dasharray="2 2"/>${beads}`;
	}
	if (id === "dates") {
		const basket = "M246 168H302Q300 186 274 187Q248 186 246 168Z";
		return `${[
			[256, 166],
			[264, 163],
			[272, 166],
			[280, 162],
			[288, 166],
			[268, 159],
			[284, 158],
			[276, 157],
			[296, 167],
			[252, 168]
		].map(([x, y]) => two(`M${x - 4} ${y}a4 2.6 0 1 0 8 0a4 2.6 0 1 0 -8 0z`, "#9a4a26", "#6e2f16", -1, -1)).join("")}${edge(basket, "#6e4a22", 2)}${two(basket, "#e2b06a", "#c08a42")}<path d="M249 174H299M252 180H296" stroke="#a8733a" stroke-width="1.4" stroke-dasharray="3 2"/>${shine("M252 171H270", 1.4, .5)}`;
	}
	if (id === "tea") {
		const top = "M240 160Q274 150 308 160Q274 170 240 160Z";
		const legs = "M250 163V186M298 163V186M274 168V188";
		const potB = "M262 158Q262 142 274 142Q286 142 286 158Z";
		const glass = (x) => `${two(`M${x} 146H${x + 8}L${x + 7} 158H${x + 1}Z`, "#ffd0a0", "#e08a4a", -.5, -.5)}${shine(`M${x + 2} 149V155`, 1, .6)}`;
		return `${steam(248, 142, night, still)}<path d="${legs}" stroke="#7a5230" stroke-width="4" stroke-linecap="round"/>${edge(top, "#6e4a22", 3)}${two(top, "#c99a6a", "#a8784a", 0, -2)}
      ${edge(potB, "#7a5a1a", 1.5)}${two(potB, "#f2c94c", "#cf9f22", -1, -1)}<path d="M286 150Q295 146 297 140" stroke="#cf9f22" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="${circlePath(274, 140, 2.6)}" fill="#cf9f22"/>${shine("M266 154Q266 147 271 145", 1.4, .55)}${glass(246)}${glass(292)}`;
	}
	if (id === "rehal") {
		const x1 = "M252 186L290 146M296 186L258 146";
		const book = "M246 150Q260 140 274 150Q288 140 302 150L300 158Q288 150 274 158Q260 150 248 158Z";
		return `<path d="${x1}" stroke="#7a4a22" stroke-width="7" stroke-linecap="round"/><path d="${x1}" stroke="#b07a42" stroke-width="4" stroke-linecap="round" transform="translate(-1 -1)"/>
      ${edge(book, "#0f4a32", 2)}${two(book, "#1f8a5a", "#136e46", 0, -1)}<path d="M250 150Q261 143 273 150M275 150Q287 143 298 150" stroke="#fff6e0" stroke-width="3.2" fill="none"/>
      <path d="M274 150V157" stroke="#d4a22a" stroke-width="1.4"/>`;
	}
	const base = "M260 186H288L284 176H264Z", bowl = "M258 176Q258 160 274 160Q290 160 290 176Z";
	return `${[
		0,
		1,
		2
	].map((i) => `<path d="M${272 + i * 3} 144Q${266 + i * 4} 132 ${276 + i * 2} 122Q284 112 ${276 + i * 3} 100" stroke="${night ? "#d9d2ff" : "#ffffff"}" stroke-width="${3 - i * .6}" fill="none" stroke-linecap="round" opacity="0">${still ? "" : `<animate attributeName="opacity" values="0;.55;0" dur="5s" begin="${i * 1.6}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 6;0 -6" dur="5s" begin="${i * 1.6}s" repeatCount="indefinite"/>`}</path>`).join("")}${edge(base, "#8a5a12", 2)}${two(base, "#e8b84a", "#c08a22")}${edge(bowl, "#8a5a12", 2)}${two(bowl, "#f2c94c", "#cf9f22")}
    <path d="M262 170H286" stroke="#a8650e" stroke-width="1.6" stroke-dasharray="2 3"/>${two("M266 160Q266 148 274 146Q282 148 282 160Z", "#ffd970", "#e0a830", -1, -1)}<path d="${circlePath(274, 145, 2.6)}" fill="#ffe9a8"/>${shine("M263 172Q263 165 270 163", 1.4, .55)}`;
}
/** The rug: the default or a bought one (shape always the same, so the character's place stays). */
function rugArt(id, night) {
	if (id === "nur") return nurRug(night);
	const shape = "M40 168Q130 150 220 168Q130 192 40 168Z", inner = "M66 168Q130 156 194 168Q130 184 66 168Z";
	const glow = night ? "<ellipse cx=\"128\" cy=\"166\" rx=\"80\" ry=\"34\" fill=\"url(#rmglow)\"/>" : "";
	const P = {
		kilim: [
			"#e2b77a",
			"#c99a5a",
			"#8a6232",
			"#b23d55"
		],
		prayer: [
			"#2f8a5a",
			"#1f6b45",
			"#13442c",
			"#f3d27a"
		],
		persian: [
			"#3a5fb0",
			"#2a4790",
			"#1a2c5c",
			"#f0e2c0"
		],
		royal: [
			"#f4e6c4",
			"#e2cfa0",
			"#a07a35",
			"#d4a22a"
		]
	};
	if (id === "silk") {
		const fringe = Array.from({ length: 22 }, (_, i) => {
			const x = 46 + i * 8.2, y = 168 + Math.sin(i / 21 * Math.PI) * -.5;
			return `<path d="M${(x - 6).toFixed(1)} ${(y + 1).toFixed(1)}l-3 2" stroke="#e6c25a" stroke-width="1"/>`;
		}).join("");
		const med = "M104 168L130 156L156 168L130 180Z";
		return `${edge(shape, "#7a5212", 3)}${two(shape, "#f6d97a", "#e2b84a")}${fringe}<path d="${inner}" fill="none" stroke="#1f3a8a" stroke-width="2.4"/>
      <path d="M52 168Q130 152 208 168Q130 186 52 168Z" fill="none" stroke="#b23d55" stroke-width="1.2" stroke-dasharray="2 3"/>
      ${edge(med, "#0f1f52", 1.5)}${two(med, "#2a4fb0", "#1f3a8a", 0, -1)}${two("M114 168L130 161L146 168L130 175Z", "#f6d97a", "#e2b84a", 0, -.6)}<path d="${starPath(130, 168, 5.4, 2.4, 8)}" fill="#b23d55"/>
      ${[78, 182].map((x) => `<path d="${starPath(x, 168, 4.6, 2, 8)}" fill="#1f3a8a"/>`).join("")}
      <path d="M70 162Q130 154 190 162" stroke="#fffbe6" stroke-width="3" fill="none" opacity=".35"/>${glow}`;
	}
	const [c1, c2, ed, trim] = id && P[id] || [
		"#d9566a",
		"#b23d55",
		"#7a2f3f",
		"#ffd27a"
	];
	let pat = `<path d="${starPath(130, 168, 8, 3.6, 8)}" fill="${trim}" opacity=".9"/>`;
	if (id === "kilim") pat = `<path d="M74 168L84 162L94 168L104 162L114 168L124 162L134 168L144 162L154 168L164 162L174 168L184 162" stroke="${trim}" stroke-width="2.4" fill="none" stroke-linejoin="round"/><path d="M84 172L94 176L104 172L114 176L124 172L134 176L144 172L154 176L164 172L174 176" stroke="#5a3a8a" stroke-width="1.8" fill="none"/>`;
	if (id === "prayer") pat = `<path d="M100 172Q100 160 130 156Q160 160 160 172" stroke="${trim}" stroke-width="2.2" fill="none"/><path d="M112 172Q112 164 130 161Q148 164 148 172" stroke="${trim}" stroke-width="1.4" fill="none" opacity=".8"/><path d="${starPath(130, 165, 3.2, 1.4, 8)}" fill="${trim}"/>`;
	if (id === "persian") pat = `<path d="M108 168L130 160L152 168L130 176Z" fill="${trim}" opacity=".9"/><path d="M118 168L130 164L142 168L130 172Z" fill="#b23d55"/>${[
		84,
		96,
		164,
		176
	].map((x) => `<path d="${circlePath(x, 168, 2.2)}" fill="${trim}"/>`).join("")}`;
	if (id === "royal") pat = `<path d="M54 168Q130 154 206 168Q130 188 54 168Z" fill="none" stroke="${trim}" stroke-width="1.6"/>${`<path d="${starPath(130, 168, 11, 5, 8)}" fill="${trim}"/><path d="${starPath(130, 168, 5, 2.4, 8)}" fill="#fff6dc"/>`}${[100, 160].map((x) => `<path d="${starPath(x, 168, 4, 1.8, 8)}" fill="${trim}" opacity=".85"/>`).join("")}`;
	return `${edge(shape, ed, 3)}${two(shape, c1, c2)}<path d="${inner}" fill="none" stroke="${trim}" stroke-width="2" stroke-dasharray="5 4" opacity=".9"/>${pat}${glow}`;
}
/** The rug seen from above, for the shop's tiles (viewBox 0 0 100 100): the whole design, border, field and medallion,
*  with its fringe, laid a little turned on the floor. */
function rugTop(id) {
	if (id === "nur") return nurTop();
	const [f1, f2, bd, tr, ac] = id && {
		kilim: [
			"#e9c48a",
			"#d4a866",
			"#8a5232",
			"#b23d55",
			"#5a3a8a"
		],
		prayer: [
			"#2f8a5a",
			"#1f6b45",
			"#13442c",
			"#f3d27a",
			"#c0473a"
		],
		persian: [
			"#2f55a8",
			"#24448a",
			"#f0e2c0",
			"#b23d55",
			"#f3d27a"
		],
		royal: [
			"#f6ead0",
			"#e6d2a8",
			"#b8862e",
			"#d4a22a",
			"#1f6b45"
		],
		silk: [
			"#f6d97a",
			"#e2b84a",
			"#1f3a8a",
			"#b23d55",
			"#fffbe6"
		]
	}[id] || [
		"#d9566a",
		"#b23d55",
		"#7a2f3f",
		"#ffd27a",
		"#2f4f9a"
	];
	const R = "M14 22H86V78H14Z", field = "M21 29H79V71H21Z";
	const fringe = [14, 86].map((x) => Array.from({ length: 13 }, (_, i) => `<path d="M${x} ${24 + i * 4.3}h${x < 50 ? -4 : 4}" stroke="${mix(tr, -.25)}" stroke-width="1.1" stroke-linecap="round"/>`).join("")).join("");
	let pat = "";
	if (id === "kilim") {
		for (const y of [
			36,
			50,
			64
		]) pat += Array.from({ length: 7 }, (_, i) => {
			const x = 26 + i * 8;
			return `<path d="M${x} ${y - 4}L${x + 4} ${y}L${x} ${y + 4}L${x - 4} ${y}Z" fill="${i % 2 ? tr : ac}"/><path d="M${x} ${y - 1.6}L${x + 1.6} ${y}L${x} ${y + 1.6}L${x - 1.6} ${y}Z" fill="${f1}"/>`;
		}).join("");
		pat += `<path d="M21 43H79M21 57H79" stroke="${bd}" stroke-width="1.2" stroke-dasharray="2 2"/>`;
	} else if (id === "prayer") pat = `<path d="M30 71V44Q30 33 50 30Q70 33 70 44V71Z" fill="${tr}"/><path d="M35 71V46Q35 37 50 35Q65 37 65 46V71Z" fill="${f2}"/><path d="M50 36V42" stroke="${tr}" stroke-width=".9"/>
      ${two("M47 42H53L52.4 48H47.6Z", "#fff2c4", "#f3c873", -.4, -.4)}<path d="M50 43.4c.8 1 .9 1.6 0 2.6c-.9-1-.8-1.6 0-2.6z" fill="#ff9a2e"/>
      ${[
		[40, 62],
		[50, 64],
		[60, 62]
	].map(([x, y]) => `<path d="${starPath(x, y, 3, 1.3, 8)}" fill="${tr}"/>`).join("")}<path d="M24 32h3M73 32h3" stroke="${tr}" stroke-width="1.4"/>`;
	else if (id === "persian") pat = `${two("M50 36L66 50L50 64L34 50Z", f1 === "#2f55a8" ? "#f0e2c0" : tr, "#d9c8a0", -.6, -.6)}<path d="M50 41L60 50L50 59L40 50Z" fill="${tr}"/><path d="${starPath(50, 50, 4.4, 2, 8)}" fill="${ac}"/>
      ${[
		[21, 29],
		[79, 29],
		[21, 71],
		[79, 71]
	].map(([x, y]) => `${`<path d="${circlePath(x, y, 7)}" fill="#f0e2c0" clip-path="url(#rugf)"/><path d="${circlePath(x, y, 4)}" fill="${tr}" clip-path="url(#rugf)"/>`}`).join("")}
      ${[
		[30, 40],
		[70, 40],
		[30, 60],
		[70, 60],
		[42, 33],
		[58, 67]
	].map(([x, y]) => `<path d="${starPath(x, y, 2.2, 1, 6)}" fill="${ac}"/>`).join("")}`;
	else if (id === "royal" || id === "silk") {
		const big = starPath(50, 50, 15, 9, 8);
		pat = `${edge(big, mix(bd, .2), .8)}${two(big, id === "silk" ? "#2a4fb0" : tr, id === "silk" ? "#1f3a8a" : mix(tr, .2), -.6, -.6)}<path d="${starPath(50, 50, 8, 4.4, 8)}" fill="${id === "silk" ? "#f6d97a" : "#fff6dc"}"/><path d="${starPath(50, 50, 3.4, 1.6, 8)}" fill="${id === "silk" ? tr : ac}"/>
      ${[
			[27, 35],
			[73, 35],
			[27, 65],
			[73, 65]
		].map(([x, y]) => `<path d="${starPath(x, y, 4, 2, 8)}" fill="${id === "silk" ? "#1f3a8a" : tr}"/>`).join("")}
      ${id === "silk" ? "<path d=\"M24 74L76 26\" stroke=\"#fffbe6\" stroke-width=\"7\" opacity=\".28\"/><path d=\"M34 74L80 32\" stroke=\"#fffbe6\" stroke-width=\"2\" opacity=\".35\"/>" : ""}`;
	} else pat = `<path d="M50 34L68 50L50 66L32 50Z" fill="${tr}"/><path d="${starPath(50, 50, 8, 3.6, 8)}" fill="${ac}"/><path d="${circlePath(50, 50, 2.2)}" fill="#fff6dc"/>`;
	const dash = `<path d="M17.5 25.5H82.5V74.5H17.5Z" fill="none" stroke="${tr}" stroke-width="1.1" stroke-dasharray="3 2"/>`;
	return `<defs><clipPath id="rugf"><path d="${field}"/></clipPath></defs><ellipse cx="50" cy="82" rx="42" ry="5" fill="#000" opacity=".14"/>
    <g transform="rotate(-5 50 50)">${fringe}${edge(R, mix(bd, .35), 2.4)}${two(R, bd, mix(bd, .18), -1, -1)}${dash}${two(field, f1, f2, -1.4, -1.4)}${pat}
    <path d="M18 24H60" stroke="#fff" stroke-width="1.6" opacity=".25" stroke-linecap="round"/></g>`;
}
function curtain(id) {
	if (id === "damask") return damask();
	if (id === "brocade") {
		const L = "M16 17H42Q34 56 40 106H16Z", R = "M112 17H86Q94 56 88 106H112Z";
		const stars = [
			[22, 34],
			[30, 52],
			[24, 72],
			[32, 90],
			[106, 34],
			[98, 52],
			[104, 72],
			[96, 90]
		].map(([x, y]) => `<path d="${starPath(x, y, 3.2, 1.4, 8)}" fill="#f2c94c" opacity=".9"/>`).join("");
		const val = "M10 13H118V28Q110 36 100 28Q90 36 80 28Q70 36 64 28Q58 36 48 28Q38 36 28 28Q18 36 10 28Z";
		const tassel = (x) => `<path d="M${x} 66V72" stroke="#cf9f22" stroke-width="1.4"/>${two(`M${x - 3} 72H${x + 3}L${x + 2} 82H${x - 2}Z`, "#ffd25e", "#cf9f22", -.4, -.4)}${two(`M${x - 7} 64H${x + 7}V69H${x - 7}Z`, "#ffd25e", "#cf9f22", 0, -1)}`;
		return `${edge(L, "#0a0f2a", 2)}${two(L, "#1f2a6e", "#141b4c")}${edge(R, "#0a0f2a", 2)}${two(R, "#1f2a6e", "#141b4c")}${stars}
      <path d="M25 22Q23 60 27 104M101 22Q103 60 99 104" stroke="#3a4aa0" stroke-width="2" opacity=".7" fill="none"/>${tassel(30)}${tassel(98)}
      <path d="M8 13H120" stroke="#8a5a12" stroke-width="3.4" stroke-linecap="round"/>${edge(val, "#5a3a0a", 2)}${two(val, "#ffd25e", "#e0a830", 0, -1.5)}
      <path d="M12 21H116" stroke="#1f2a6e" stroke-width="2" stroke-dasharray="4 3"/>${[
			28,
			48,
			64,
			80,
			100
		].map((x) => `<path d="${circlePath(x, 31, 1.4)}" fill="#fff6c9"/>`).join("")}`;
	}
	if (id === "mashrabiya") {
		const panel = (x) => {
			const d = `M${x} 30H${x + 22}V104H${x}Z`;
			let g = "";
			for (let yy = 34; yy < 102; yy += 8) for (let xx = x + 3; xx < x + 21; xx += 6) g += `<path d="${circlePath(xx + 1.5, yy + 2, 2.1)}" fill="none" stroke="#e8c08a" stroke-width="1.1"/>`;
			return `${edge(d, "#4a2f14", 2)}${two(d, "#8a5a2a", "#6e4520", 0, -1)}<g clip-path="url(#rmmash${x})">${g}</g><clipPath id="rmmash${x}"><path d="M${x + 2} 32H${x + 20}V102H${x + 2}Z"/></clipPath>
        <path d="M${x} 30H${x + 22}M${x} 104H${x + 22}" stroke="#5a3a1a" stroke-width="2.4"/>${shine(`M${x + 3} 36V98`, 1.2, .3)}`;
		};
		const top = "M18 20Q64 8 110 20V30H18Z";
		return `${panel(14)}${panel(92)}${edge(top, "#4a2f14", 2)}${two(top, "#9a6a3a", "#7a5028", 0, -1.5)}<path d="M28 26Q64 16 100 26" stroke="#e8c08a" stroke-width="1.4" fill="none" stroke-dasharray="3 2"/>`;
	}
	const L = "M16 17H40Q33 56 39 106H16Z", R = "M112 17H88Q95 56 89 106H112Z";
	const rod = `<path d="M10 16H118" stroke="#8a5a2a" stroke-width="3" stroke-linecap="round"/><path d="${circlePath(10, 16, 2.6)}${circlePath(118, 16, 2.6)}" fill="#d4a22a"/>`;
	if (id === "sheer") return `<path d="${L}${R}" fill="#ffffff" opacity=".55"/><path d="M22 20Q20 60 23 104M30 20Q28 60 31 104M106 20Q108 60 105 104M98 20Q100 60 97 104" stroke="#fff" stroke-width="1.2" opacity=".5" fill="none"/>${rod}`;
	const val = "M12 15H116V27Q104 33 92 27Q80 33 64 27Q48 33 36 27Q24 33 12 27Z";
	const tie = (x) => `${two(`M${x - 6} 66H${x + 6}V71H${x - 6}Z`, "#f2c94c", "#cf9f22", 0, -1)}`;
	return `${edge(L, "#3a1030", 2)}${two(L, "#8e2a5e", "#6a1c46")}${edge(R, "#3a1030", 2)}${two(R, "#8e2a5e", "#6a1c46")}
    <path d="M24 22Q22 60 26 104M100 22Q102 60 98 104" stroke="#b44a82" stroke-width="2" opacity=".6" fill="none"/>${tie(29)}${tie(99)}${rod}
    ${edge(val, "#3a1030", 2)}${two(val, "#a8366e", "#7a2450", 0, -1.5)}<path d="M14 27Q24 33 36 27Q48 33 64 27Q80 33 92 27Q104 33 114 27" stroke="#f2c94c" stroke-width="1.6" fill="none"/>`;
}
function hang(id, night, still) {
	if (id === "hilal") return hilal(night);
	if (id === "qandil") return qandil(night, still);
	if (id === "chandelier") {
		const x = 111, G1 = "#ffd25e", G2 = "#e09a1f", GD = "#8a5a12";
		const ring = (y, r) => `<ellipse cx="${x}" cy="${y + .8}" rx="${r}" ry="${r * .28}" fill="none" stroke="${GD}" stroke-width="2.6"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .28}" fill="none" stroke="${G1}" stroke-width="2"/>`;
		const lamp = (lx, ly, i) => `<circle cx="${lx}" cy="${ly - 3}" r="${night ? 6 : 4}" fill="url(#rmglow)">${still ? "" : `<animate attributeName="opacity" values=".6;1;.6" dur="${2.4 + i % 3 * .5}s" repeatCount="indefinite"/>`}</circle>
      ${two(`M${lx - 1.6} ${ly}H${lx + 1.6}L${lx + 1.2} ${ly - 4}H${lx - 1.2}Z`, "#fff6c9", "#ffd27a", -.3, -.3)}<path d="M${lx} ${ly - 6.4}c.8 1 .9 1.6 0 2.4c-.9-.8-.8-1.4 0-2.4z" fill="#ff9a2e"/>`;
		const drop = (dx, y) => `<path d="M${x + dx} ${y}l1.4 2.6l-1.4 2.6l-1.4 -2.6z" fill="#e6f6ff" stroke="#9fd8ff" stroke-width=".4"/>`;
		const big = [
			-14,
			-7,
			0,
			7,
			14
		].map((dx, i) => lamp(x + dx, 26 + Math.abs(dx) * -.05, i)).join("");
		const small = [
			-7,
			0,
			7
		].map((dx, i) => lamp(x + dx, 15, i + 5)).join("");
		return `<path d="M${x} 0V10" stroke="${GD}" stroke-width="1.6"/>${night ? `<circle cx="${x}" cy="22" r="34" fill="url(#rmglow)"/>` : ""}
      <path d="M${x} 10V36" stroke="${G2}" stroke-width="2"/>${ring(15, 9)}${ring(27, 17)}${small}${big}
      ${[
			-16,
			-8,
			0,
			8,
			16
		].map((dx, i) => drop(dx, 30 + i % 2 * 2)).join("")}${two(`M108 36H114L${x} 42Z`, G1, G2, -.4, -.4)}${drop(0, 42)}
      ${still ? "" : `<path d="${starPath(123, 20, 2.6, .7, 4)}" fill="#fff" opacity="0"><animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.6;.7;.8;1" dur="3.6s" repeatCount="indefinite"/></path>`}`;
	}
	const M = {
		brass: [
			"#d9a53a",
			"#b07f22",
			"#7a5212"
		],
		gold: [
			"#ffd25e",
			"#e09a1f",
			"#a8650e"
		],
		silver: [
			"#e8eef6",
			"#b8c4d4",
			"#6a7a90"
		],
		bronze: [
			"#e3a06a",
			"#b8743f",
			"#7a4a22"
		],
		glass: [
			"#d9a53a",
			"#b07f22",
			"#7a5212"
		]
	};
	const [m1, m2, md] = M[id] ?? M.brass;
	const x = 111, cap = `M104 16L${x} 9L118 16Z`, body = `M103 17H119L117 34H105Z`, foot = `M107 35H115L${x} 40Z`;
	const panes = id === "glass" ? `<path d="M105 19H110V32H106.5Z" fill="#3dd1ad"/><path d="M110 19H112V32H110Z" fill="#ffe08a"/><path d="M112 19H117L115.5 32H112Z" fill="#ff7a9a"/>` : `<path d="M105 19H117L115.5 32H106.5Z" fill="#ffe9a8"/>`;
	const prize = id === "gold" || id === "silver" || id === "bronze";
	const glow = `<circle cx="${x}" cy="26" r="${night ? 22 : 14}" fill="url(#rmglow)" opacity="${night ? 1 : .7}">${still ? "" : "<animate attributeName=\"opacity\" values=\".7;1;.7\" dur=\"3.2s\" repeatCount=\"indefinite\"/>"}</circle>`;
	const star = prize ? `${edge(starPath(x, 7, 4.5, 2, 8), md, 1)}${two(starPath(x, 7, 4.5, 2, 8), m1, m2, -.6, -.6)}` : "";
	const glint = prize && !still ? `<path d="${starPath(117, 20, 3, .8, 4)}" fill="#fff" opacity="0"><animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.7;.8;.9;1" dur="4s" repeatCount="indefinite"/></path>` : "";
	return `<path d="M${x} 0V10" stroke="${md}" stroke-width="1.4"/>${glow}${edge(cap, md, 1.5)}${two(cap, m1, m2, -1, -1)}${panes}
    <path d="${body}" fill="none" stroke="${m2}" stroke-width="2.2"/><path d="M${x} 18V33M104 25H118" stroke="${m2}" stroke-width="1.2" opacity=".8"/>
    ${two(foot, m1, m2, -.6, -.6)}${star}${glint}`;
}
/** Room pieces of 2026-11-14 (owner: "decos ... both", premium): an orchid, a lemon tree, a Damascene kursi with the
*  mushaf, a trio of floor lanterns, a Mamluk glass lamp and emerald damask curtains. */
function orchid(still) {
	const sway = still ? "" : "<animateTransform attributeName=\"transform\" type=\"rotate\" values=\"-1 21 160;1 21 160;-1 21 160\" dur=\"7s\" repeatCount=\"indefinite\"/>";
	const leaves = two(leaf(21, 160, 22, -160, .3), "#3f9a5a", "#2a7442", -1, -1) + two(leaf(21, 160, 20, -20, .3), "#3f9a5a", "#2a7442", -1, -1) + two(leaf(21, 158, 16, -120, .3), "#4fb06a", "#2f8a4a", -1, -1);
	const stem = "<path d=\"M22 158Q18 128 26 112Q32 104 38 108\" stroke=\"#5a7a3a\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\"/>";
	const fl = (x, y, k) => {
		return `${[
			0,
			72,
			144,
			216,
			288
		].map((a) => two(leaf(x, y, 6.4 * k, a - 90, .62), "#ffffff", "#ead9f2", -.4, -.4)).join("")}<path d="${circlePath(x, y + .6, 2 * k)}" fill="#c2508a"/><path d="${circlePath(x, y, 1 * k)}" fill="#ffd25e"/>`;
	};
	return `<g>${leaves}${stem}${fl(26, 112, 1)}${fl(34, 106, .9)}${fl(20, 124, .95)}${fl(40, 112, .7)}${sway}</g>${pot("#e0b04a", "#a8772a", "#f2c94c")}<path d="M10 175H32" stroke="#a8772a" stroke-width="1.2" stroke-dasharray="2 2"/>`;
}
function lemon(still) {
	const sway = still ? "" : "<animateTransform attributeName=\"transform\" type=\"rotate\" values=\"-1 21 160;1 21 160;-1 21 160\" dur=\"6.5s\" repeatCount=\"indefinite\"/>";
	const trunk = "M19 162Q18 146 21 128L24 128Q23 146 24 162Z";
	const crown = [
		[
			21,
			112,
			15
		],
		[
			8,
			122,
			10
		],
		[
			34,
			120,
			11
		],
		[
			14,
			102,
			10
		],
		[
			30,
			100,
			10
		]
	].map(([x, y, r]) => two(circlePath(x, y, r), "#4fae5a", "#2f8a42", -1.5, -1.5)).join("");
	const shines = [
		[16, 106],
		[26, 98],
		[8, 118]
	].map(([x, y]) => two(leaf(x, y, 6, -40, .4), "#7ed67a", "#5fb86a", -.4, -.4)).join("");
	const fruit = [
		[12, 124],
		[28, 112],
		[34, 126],
		[18, 100],
		[24, 120],
		[6, 112]
	].map(([x, y]) => `${two(`M${x - 3} ${y}a3 3.6 0 1 0 6 0a3 3.6 0 1 0 -6 0z`, "#ffd93a", "#e0aa12", -.8, -.8)}<path d="${circlePath(x - .9, y - 1.4, .9)}" fill="#fff6c0"/>`).join("");
	const blossom = [[30, 104], [10, 130]].map(([x, y]) => `<path d="${starPath(x, y, 2.6, 1.1, 5)}" fill="#fff"/>`).join("");
	const body = "M9 165H33L30 186H12Z", lip = "M6 160H36V167H6Z";
	let tiles = "";
	for (let x = 13; x < 31; x += 6) tiles += `<path d="${starPath(x + 1, 176, 2.6, 1.2, 8)}" fill="#fff6e4"/>`;
	return `<g>${two(trunk, "#9a7a5a", "#735638")}${crown}${shines}${fruit}${blossom}${sway}</g>${edge(body, "#123a5a", 2)}${two(body, "#2f7ab8", "#1f5a8a")}${tiles}${edge(lip, "#123a5a", 2)}${two(lip, "#4f9ad8", "#2f7ab8", 0, -1.5)}`;
}
function kursi(night) {
	const L = "M250 188L282 142L290 146L258 192Z", R = "M298 188L266 142L258 146L290 192Z";
	const inlay = (d) => `${edge(d, "#1e120a", 2)}${two(d, "#5a3a24", "#3a2414", -1, -1)}`;
	const pearls = [
		[262, 172],
		[270, 160],
		[286, 172],
		[278, 160],
		[274, 166]
	].map(([x, y]) => `<path d="${starPath(x, y, 3, 1.3, 8)}" fill="#f4eefc"/><path d="${circlePath(x, y, .8)}" fill="#c8e6ff"/>`).join("");
	const book = "M246 146Q260 136 274 144Q288 136 302 146L300 154Q288 146 274 152Q260 146 248 154Z";
	return `${night ? "<circle cx=\"274\" cy=\"140\" r=\"26\" fill=\"url(#rmglow)\"/>" : ""}${inlay(L)}${inlay(R)}${pearls}<path d="M256 186L292 186" stroke="#c9a24a" stroke-width="1.2" stroke-dasharray="2 2"/>
    ${edge(book, "#0b3a26", 2)}${two(book, "#1f8a5a", "#136e46", 0, -1)}<path d="M250 146Q261 139 273 145M275 145Q287 139 298 146" stroke="#fff6e0" stroke-width="2.6" fill="none"/>
    <path d="M274 144V151" stroke="#d4a22a" stroke-width="1.4"/><path d="${starPath(260, 149, 3, 1.4, 8)}${starPath(288, 149, 3, 1.4, 8)}" fill="#f2c94c"/>
    <path d="M272 152L274 162L276 152" stroke="#c0473a" stroke-width="1.6" fill="none"/>`;
}
function lanterns(night, still) {
	const one = (x, h, i) => {
		const top = 188 - h, body = `M${x - 8} ${top + 8}H${x + 8}L${x + 6} 184H${x - 6}Z`, cap = `M${x - 9} ${top + 8}Q${x} ${top - 6} ${x + 9} ${top + 8}Z`;
		const holes = Array.from({ length: Math.floor((h - 14) / 7) }, (_, k) => `<path d="${starPath(x, top + 15 + k * 7, 2.4, 1, 8)}" fill="#fff0b8"/>`).join("");
		const flick = still ? "" : `<animate attributeName="opacity" values=".55;.9;.6;.85;.55" dur="${2.6 + i * .5}s" repeatCount="indefinite"/>`;
		return `<circle cx="${x}" cy="${top + h / 2}" r="${night ? 20 : 12}" fill="url(#rmglow)">${flick}</circle>${edge(body, "#6a4212", 2)}${two(body, "#e0a83a", "#b07a1f", -1, -1)}${holes}
      ${edge(cap, "#6a4212", 1.5)}${two(cap, "#f2c94c", "#cf9f22", -.6, -.6)}<path d="M${x} ${top - 4}V${top - 9}" stroke="#cf9f22" stroke-width="1.6"/><path d="${circlePath(x, top - 10, 1.6)}" fill="#f2c94c"/>
      <path d="M${x - 7} 184H${x + 7}" stroke="#8a5a12" stroke-width="2.4" stroke-linecap="round"/>`;
	};
	return `${night ? "<ellipse cx=\"274\" cy=\"190\" rx=\"46\" ry=\"6\" fill=\"#ffd27a\" opacity=\".35\"/>" : ""}${one(252, 44, 0)}${one(296, 36, 1)}${one(274, 56, 2)}`;
}
function qandil(night, still) {
	const x = 111;
	const body = `M102 22Q99 32 105 38H117Q123 32 120 22Z`, neck = `M102 22L100 12H122L120 22Z`;
	const glow = `<circle cx="${x}" cy="28" r="${night ? 24 : 14}" fill="url(#rmglow)">${still ? "" : "<animate attributeName=\"opacity\" values=\".75;1;.75\" dur=\"3.4s\" repeatCount=\"indefinite\"/>"}</circle>`;
	return `<path d="M${x} 0V5M${x} 5L102 12M${x} 5V12M${x} 5L120 12" stroke="#a8740f" stroke-width="1"/><path d="${circlePath(x, 5, 1.8)}" fill="#f2c94c"/>${glow}
    <path d="${neck}" fill="#e9f3ff" opacity=".85"/><path d="M101 14H121" stroke="#2f5fc4" stroke-width="2.6"/><path d="M101.4 18H120.6" stroke="#f2c94c" stroke-width="1.2"/>
    <path d="${body}" fill="#e9f3ff" opacity=".9"/><path d="M100.5 27H121.5" stroke="#2f5fc4" stroke-width="3"/>
    ${[
		-6,
		0,
		6
	].map((d) => `<path d="${circlePath(x + d, 27, 1.6)}" fill="#d0283e"/>`).join("")}<path d="M102 32H120" stroke="#f2c94c" stroke-width="1.2"/>
    <path d="M109 33h4l-1 3h-2z" fill="#ffb24a"/><path d="M${x} 29c1 1.4 1.2 2.4 0 3.4c-1.2 -1 -1 -2 0 -3.4z" fill="#ff8a1e"/>
    <path d="M107 38H115L113 42H109Z" fill="#cf9f22"/>${shine(`M104 24Q102 30 106 35`, 1.2, .7)}`;
}
function damask() {
	const L = "M16 17H42Q34 56 40 106H16Z", R = "M112 17H86Q94 56 88 106H112Z";
	const motif = (x, y) => `<path d="M${x} ${y - 5}q4 3 0 5q-4 2 0 5q4 -3 0 -5q-4 -2 0 -5z" fill="#d9b35a" opacity=".85"/><path d="M${x - 3} ${y}h6" stroke="#d9b35a" stroke-width="1"/>`;
	const ms = [
		[24, 30],
		[32, 46],
		[24, 62],
		[32, 78],
		[26, 94],
		[104, 30],
		[96, 46],
		[104, 62],
		[96, 78],
		[102, 94]
	].map(([x, y]) => motif(x, y)).join("");
	const tie = (x) => `<path d="M${x - 8} 68Q${x} 64 ${x + 8} 68" stroke="#f2c94c" stroke-width="2.4" fill="none"/><path d="M${x + 6} 68V76" stroke="#cf9f22" stroke-width="1.2"/>${two(`M${x + 3} 76H${x + 9}L${x + 8} 86H${x + 4}Z`, "#ffd25e", "#cf9f22", -.4, -.4)}`;
	const val = "M10 13H118V30Q64 40 10 30Z";
	return `${edge(L, "#062a1e", 2)}${two(L, "#11704f", "#0a5038")}${edge(R, "#062a1e", 2)}${two(R, "#11704f", "#0a5038")}${ms}${tie(30)}${tie(98)}
    <path d="M8 13H120" stroke="#8a5a12" stroke-width="3.4" stroke-linecap="round"/>${edge(val, "#062a1e", 2)}${two(val, "#14845e", "#0a5038", 0, -1.5)}
    <path d="M12 29Q64 39 116 29" stroke="#f2c94c" stroke-width="1.8" fill="none"/>${[
		20,
		36,
		52,
		76,
		92,
		108
	].map((x) => `<path d="${starPath(x, 20, 2.8, 1.2, 8)}" fill="#f2c94c"/>`).join("")}`;
}
/** A piece in its place. */
function itemArt(id, slot, night, still) {
	if (slot === "wall") return wallArt(id, night);
	if (slot === "floor") return floorArt(id, night);
	if (slot === "view") return viewArt(id, night ? "night" : "day");
	if (slot === "seat") return seat(id);
	if (slot === "pet") return cat(id, night, still);
	if (slot === "plant") return plant(id, still);
	if (slot === "side") return side(id, night, still);
	if (slot === "curtain") return curtain(id);
	if (slot === "hang") return hang(id, night, still);
	return rugArt(id, night);
}
var along = (t) => {
	const [a, b, c, u] = t < .5 ? [
		[0, 3],
		[80, 24],
		[160, 6],
		t * 2
	] : [
		[160, 6],
		[240, 24],
		[320, 3],
		t * 2 - 1
	];
	const k = 1 - u;
	return [k * k * a[0] + 2 * k * u * b[0] + u * u * c[0], k * k * a[1] + 2 * k * u * b[1] + u * u * c[1]];
};
/** The season's touches: Ramadan lanterns and a crescent in the window, Eid pennants and lights, Dhul Hijjah pennants. */
function seasonArt(season, night, still) {
	if (!season) return {
		top: "",
		window: ""
	};
	const line = "<path d=\"M0 3Q80 24 160 6Q240 24 320 3\" stroke=\"#6a4a2a\" stroke-width=\"1.2\" fill=\"none\" opacity=\".8\"/>";
	const n = 13, pts = Array.from({ length: n }, (_, i) => along((i + .5) / n));
	if (season === "ramadan") {
		const cols = [
			["#ffd25e", "#e09a1f"],
			["#3dd1ad", "#1f9a7e"],
			["#ff8a5c", "#d9603a"]
		];
		const lamps = pts.map(([x, y], i) => {
			const [c1, c2] = cols[i % 3], b = `M${x - 4} ${y + 4}H${x + 4}L${x + 3} ${y + 13}H${x - 3}Z`;
			const tw = still ? "" : `<animate attributeName="opacity" values=".55;1;.55" dur="${2.6 + i % 4 * .4}s" begin="${i % 5 * .3}s" repeatCount="indefinite"/>`;
			return `<path d="M${x} ${y}V${y + 3}" stroke="#6a4a2a" stroke-width="1"/>${night ? `<circle cx="${x}" cy="${y + 9}" r="7" fill="url(#rmglow)">${tw}</circle>` : ""}
        <path d="M${x - 3.5} ${y + 4}L${x} ${y + 1.5}L${x + 3.5} ${y + 4}Z" fill="${c2}"/>${two(b, c1, c2, -.6, -.6)}<path d="M${x - 2} ${y + 6}H${x + 2}V${y + 11}H${x - 2}Z" fill="#fff6c9" opacity=".85"/>`;
		}).join("");
		const cres = `<path d="M45 33V42" stroke="#f2c94c" stroke-width=".9"/><path d="M40 50a7 7 0 1 0 10 -7a5.4 5.4 0 1 1 -10 7z" fill="#ffd25e"/><path d="${starPath(53, 45, 2.6, 1.1, 5)}" fill="#ffd25e"/>`;
		return {
			top: `${line}${lamps}`,
			window: cres
		};
	}
	const cols = season === "hajj" ? ["#ffffff", "#3dbf7a"] : [
		"#ff7a8a",
		"#ffd25e",
		"#3dd1ad",
		"#8a7af0"
	];
	return {
		top: `${line}${pts.map(([x, y], i) => `<path d="M${x - 5} ${y}L${x + 5} ${y + .5}L${x} ${y + 10}Z" fill="${cols[i % cols.length]}" stroke="${mix(cols[i % cols.length], -.3)}" stroke-width=".6"/>`).join("")}${season === "hajj" ? "" : Array.from({ length: 26 }, (_, i) => {
			const [x, y] = along((i + .25) / 26);
			const tw = still ? "" : `<animate attributeName="opacity" values=".35;1;.35" dur="${1.8 + i % 5 * .35}s" begin="${i % 7 * .25}s" repeatCount="indefinite"/>`;
			return `<circle cx="${x.toFixed(1)}" cy="${(y + 1.5).toFixed(1)}" r="1.4" fill="#fff4c4">${tw}</circle>`;
		}).join("")}`,
		window: ""
	};
}
/** The wall (round 5): wood panels below a rail, a zellige dado, or plaster arches in relief. The window, frame and
*  shelves are drawn over it. */
function wallArt(id, night) {
	if (id === "alhambra") return alhambra(night);
	if (id === "cosmos") return cosmos(night);
	const wall = night ? "#3b3466" : "#f3e2c7", wallSh = night ? "#2e2852" : "#e6cfac";
	if (id === "panels") {
		const w1 = night ? "#5a4470" : "#b98a5a", w2 = night ? "#46365c" : "#9a6e44", w3 = mix(w2, -.25);
		let g = `<rect y="78" width="320" height="68" fill="${w2}"/><rect y="74" width="320" height="6" fill="#c8962e"/><rect y="74" width="320" height="2" fill="#ffe08a" opacity=".7"/>`;
		for (let x = 4; x < 320; x += 40) g += `${two(`M${x} 86H${x + 32}V140H${x}Z`, w1, w3, -1.5, -1.5)}<path d="M${x + 4} 90H${x + 28}V136H${x + 4}Z" fill="none" stroke="${w3}" stroke-width="1.4"/>
        <path d="${starPath(x + 16, 113, 7, 3.6, 8)}" fill="${w3}"/><path d="${starPath(x + 16, 112.4, 5.4, 2.8, 8)}" fill="${mix(w1, -.12)}"/>${shine(`M${x + 6} 92V132`, 1.2, .3)}`;
		return g + [
			24,
			104,
			184,
			264
		].map((x) => `<path d="M${x} 0V74" stroke="${wallSh}" stroke-width="2" opacity=".6"/>`).join("");
	}
	if (id === "zellige") {
		const cols = night ? [
			"#2f6f8a",
			"#3a8a6a",
			"#d9d2ff",
			"#26507a"
		] : [
			"#2f8ab0",
			"#2fa37a",
			"#ffffff",
			"#1f5f9a"
		];
		let g = `<rect y="92" width="320" height="54" fill="${cols[2]}"/>`;
		for (let y = 96, r = 0; y < 146; y += 12, r++) for (let x = r % 2 * 6; x < 324; x += 12) {
			const c = cols[(Math.floor(x / 12) + r) % 2 ? 0 : 1];
			g += `<path d="${starPath(x, y + 4, 5.4, 2.6, 8)}" fill="${c}"/><path d="${circlePath(x, y + 4, 1.2)}" fill="${cols[3]}"/>`;
		}
		return g + `<rect y="88" width="320" height="5" fill="${cols[3]}"/><rect y="90" width="320" height="1.4" fill="#fff" opacity=".5"/>`;
	}
	if (id === "arches") {
		const deep = night ? "#262046" : "#d9bc92", frame = night ? "#4f4580" : "#fbf1de", gold = "#d4a22a";
		let g = "";
		for (const x of [
			116,
			196,
			276
		]) {
			const outer = `M${x - 32} 140V62Q${x - 32} 28 ${x} 20Q${x + 32} 28 ${x + 32} 62V140Z`, d = `M${x - 25} 140V64Q${x - 25} 36 ${x} 28Q${x + 25} 36 ${x + 25} 64V140Z`;
			g += `${edge(outer, mix(wallSh, .15), 2)}<path d="${outer}" fill="${frame}"/><path d="${d}" fill="${deep}"/><path d="${d}" fill="none" stroke="${gold}" stroke-width="1.4"/>
        <path d="M${x - 25} 64Q${x - 25} 36 ${x} 28Q${x + 25} 36 ${x + 25} 64" fill="none" stroke="${frame}" stroke-width="3" stroke-dasharray="4 3" opacity=".7"/>
        ${[
				-14,
				-5,
				5,
				14
			].map((dx) => `<path d="M${x + dx - 4} 70Q${x + dx} 63 ${x + dx + 4} 70" fill="none" stroke="${mix(deep, .2)}" stroke-width="1.6"/>`).join("")}
        <path d="${starPath(x, 22, 3.4, 1.5, 8)}" fill="${gold}"/><path d="M${x} 28V44" stroke="${gold}" stroke-width=".9"/>
        ${night ? `<circle cx="${x}" cy="50" r="12" fill="url(#rmglow)"/>` : ""}${two(`M${x - 3} 44H${x + 3}L${x + 2.4} 52H${x - 2.4}Z`, "#fff2c4", "#f3c873", -.4, -.4)}<path d="M${x} 46c.7.9.8 1.4 0 2.2c-.8-.8-.7-1.3 0-2.2z" fill="#ff9a2e"/>`;
		}
		return `<rect width="320" height="146" fill="${wall}"/>${g}<rect y="134" width="320" height="12" fill="${mix(wallSh, -.08)}"/><path d="M0 134H320" stroke="${gold}" stroke-width="1.4" opacity=".8"/>`;
	}
	if (id === "medallion") {
		const base = night ? "#0f3a30" : "#145c48", sh = night ? "#0b2c24" : "#0f4a3a";
		let g = `<rect width="320" height="146" fill="${base}"/>`;
		for (let y = 18, r = 0; y < 140; y += 30, r++) for (let x = r % 2 * 20; x < 330; x += 40) g += `<path d="${starPath(x, y, 11, 6, 8)}" fill="${sh}"/><path d="${starPath(x, y, 8, 4.4, 8)}" fill="none" stroke="#d4a22a" stroke-width="1.2" opacity=".85"/><path d="${circlePath(x, y, 2)}" fill="#f2c94c"/>`;
		return g + `<rect y="128" width="320" height="18" fill="${sh}"/><path d="M0 130H320M0 144H320" stroke="#e0b04a" stroke-width="1.6"/>` + Array.from({ length: 20 }, (_, i) => `<path d="${starPath(8 + i * 16, 137, 3.6, 1.6, 8)}" fill="#e0b04a"/>`).join("");
	}
	return [
		40,
		120,
		200,
		280
	].map((x) => `<path d="M${x} 0V132" stroke="${wallSh}" stroke-width="10" opacity=".45"/>`).join("");
}
/** The floor (round 5): terracotta tiles, marble with soft veins, or a small mosaic. */
function floorArt(id, night) {
	const dim = (c) => night ? mix(c, -.35) : c;
	if (id === "terracotta") {
		let g = `<rect y="146" width="320" height="54" fill="${dim("#d07a4a")}"/>`;
		for (let y = 146, r = 0; y < 200; y += 13, r++) for (let x = r % 2 * 13; x < 330; x += 26) g += `<path d="M${x} ${y}H${x + 25}V${y + 12}H${x}Z" fill="${dim(r % 2 ? "#c66e3e" : "#dc8a56")}"/>`;
		return g;
	}
	if (id === "marble") {
		let g = `<rect y="146" width="320" height="54" fill="${dim("#efeae2")}"/>`;
		for (let x = 0; x < 320; x += 40) g += `<path d="M${x} 146V200" stroke="${dim("#d6cfc3")}" stroke-width="1.2"/>`;
		g += `<path d="M0 172H320" stroke="${dim("#d6cfc3")}" stroke-width="1.2"/>`;
		g += [
			[
				10,
				150,
				60,
				168
			],
			[
				90,
				176,
				150,
				196
			],
			[
				200,
				152,
				250,
				166
			],
			[
				260,
				178,
				316,
				194
			],
			[
				40,
				182,
				96,
				192
			],
			[
				150,
				150,
				196,
				170
			],
			[
				118,
				158,
				140,
				150
			]
		].map(([a, b, c, d], i) => `<path d="M${a} ${b}Q${(a + c) / 2} ${b + (i % 2 ? -8 : 10)} ${c} ${d}" stroke="${dim(i % 3 ? "#c4bcb0" : "#b8a98a")}" stroke-width="${i % 3 ? 1 : 1.6}" fill="none" opacity=".8"/>`).join("");
		g += [
			[0, 160],
			[120, 150],
			[240, 160]
		].map(([x, y]) => `<path d="M${x + 6} ${y + 30}L${x + 34} ${y}" stroke="#fff" stroke-width="5" opacity="${night ? .08 : .45}"/>`).join("");
		g += `<path d="M0 146H320" stroke="${dim("#c8962e")}" stroke-width="2"/>`;
		return g;
	}
	if (id === "mosaic") {
		const cols = [
			"#2f8ab0",
			"#f2c94c",
			"#2fa37a",
			"#e9e2d0",
			"#c0473a"
		];
		let g = `<rect y="146" width="320" height="54" fill="${dim("#e9e2d0")}"/>`;
		for (let y = 148, r = 0; y < 200; y += 9, r++) for (let x = 2 + r % 2 * 4.5; x < 320; x += 9) {
			const k = (Math.floor(x / 9) * 7 + r * 3) % 11;
			if (k < 5) g += `<path d="M${x} ${y}h7v7h-7z" fill="${dim(cols[k])}"/>`;
		}
		return g;
	}
	return "";
}
/** The view from the window (round 5), inside the glass: desert dunes, the sea, mountains, an old city of domes. */
function viewArt(id, sky) {
	if (!id) return "";
	if (id === "aurora") return auroraView();
	const night = sky === "night", dim = (c) => night ? mix(c, -.55) : sky === "dusk" || sky === "dawn" ? mix(c, -.12) : c;
	let g = "";
	if (id === "desert") g = `<path d="M30 84Q50 74 70 82Q86 76 100 80V104H30Z" fill="${dim("#f0c27a")}"/><path d="M30 92Q56 82 80 92Q92 88 100 90V104H30Z" fill="${dim("#e0a85a")}"/><path d="M74 82V70M74 74l-5 -3M74 72l5 -4M74 76l4 -1" stroke="${dim("#3f7a4a")}" stroke-width="1.6" stroke-linecap="round"/>`;
	if (id === "sea") g = `<rect x="30" y="80" width="72" height="24" fill="${dim("#3a8fd0")}"/><path d="M30 80H102" stroke="${dim("#bfe6ff")}" stroke-width="1.4"/>` + [
		[40, 88],
		[62, 94],
		[84, 89],
		[50, 99],
		[76, 100]
	].map(([x, y]) => `<path d="M${x} ${y}q3 -2 6 0" stroke="${dim("#e6f6ff")}" stroke-width="1.2" fill="none"/>`).join("");
	if (id === "mountains") g = `<path d="M30 92L46 64L58 80L72 56L88 78L100 70V104H30Z" fill="${dim("#7a8fb0")}"/><path d="M46 64L42 71L48 70ZM72 56L67 65L75 63Z" fill="${dim("#ffffff")}"/><path d="M30 96Q60 86 100 94V104H30Z" fill="${dim("#5fa06a")}"/>`;
	if (id === "madinah") {
		const w = dim("#f4efe6"), w2 = dim("#ddd3c2"), green = dim("#2f9a5a"), gold = dim("#e0b04a");
		const minaret = (x, h0) => `<path d="M${x - 2.4} 104V${h0}H${x + 2.4}V104Z" fill="${w}"/><path d="M${x - 3.4} ${h0 + 8}H${x + 3.4}V${h0 + 10}H${x - 3.4}Z" fill="${w2}"/><path d="M${x - 2} ${h0}Q${x} ${h0 - 6} ${x + 2} ${h0}Z" fill="${green}"/><path d="M${x} ${h0 - 6}V${h0 - 9}" stroke="${gold}" stroke-width="1"/>`;
		g = `${minaret(38, 58)}${minaret(92, 54)}${minaret(50, 66)}<path d="M30 92H102V104H30Z" fill="${w2}"/><path d="M34 86H98V92H34Z" fill="${w}"/><path d="M58 86Q58 70 68 68Q78 70 78 86Z" fill="${green}"/><path d="M68 68V63" stroke="${gold}" stroke-width="1.2"/><path d="M66.6 62.6a1.6 1.6 0 1 0 2.8 0z" fill="${gold}"/>` + [
			[40, 96],
			[52, 96],
			[84, 96],
			[96, 96]
		].map(([x, y]) => `<path d="M${x - 5} ${y}Q${x} ${y - 4} ${x + 5} ${y}Z" fill="${w}"/><path d="M${x} ${y}V${y + 6}" stroke="${w2}" stroke-width=".8"/>`).join("") + (night ? [
			[36, 100],
			[46, 100],
			[62, 100],
			[74, 100],
			[88, 100],
			[98, 100]
		].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="#ffd27a"/>`).join("") + "<circle cx=\"68\" cy=\"78\" r=\"16\" fill=\"url(#rmglow)\" opacity=\".5\"/>" : "");
	}
	if (id === "city") {
		const c1 = dim("#e8d2b0"), c2 = dim("#d4b88e");
		g = `<path d="M30 88H44V82H52V90H60V84H70V88H80V80H90V90H100V104H30Z" fill="${c2}"/><path d="M48 82a8 8 0 0 1 16 0Z" fill="${dim("#5fbfa0")}"/><path d="M56 74V70" stroke="${dim("#e0b04a")}" stroke-width="1.2"/><path d="M84 90V60H88V90Z" fill="${c1}"/><path d="M83 62H89L86 56Z" fill="${dim("#5fbfa0")}"/><path d="M83 70H89" stroke="${c2}" stroke-width="1.2"/><path d="M34 92a6 6 0 0 1 12 0Z" fill="${dim("#e0b04a")}"/><rect x="30" y="92" width="72" height="12" fill="${c1}"/>` + (night ? [
			[38, 96],
			[54, 97],
			[70, 96],
			[92, 97],
			[86, 74]
		].map(([x, y]) => `<rect x="${x}" y="${y}" width="2.4" height="3" fill="#ffd27a"/>`).join("") : "");
	}
	return `<g clip-path="url(#rmglass)">${g}</g>`;
}
/** Floor seating beside the rug (round 5): two floor cushions, a leather pouf, or a low majlis seat along the wall. */
function seat(id) {
	if (id === "pouf") {
		const d = "M46 184Q44 166 68 164Q92 166 90 184Q68 192 46 184Z";
		return `<ellipse cx="68" cy="189" rx="24" ry="3.4" fill="#000" opacity=".18"/>${edge(d, "#6a3a1a", 2)}${two(d, "#c98a4a", "#a0662e")}
      <path d="M50 172Q68 166 86 172M58 167Q56 178 58 189M78 167Q80 178 78 189M68 165V190" stroke="#f3d6a8" stroke-width="1.2" fill="none" stroke-dasharray="2 2"/>
      <ellipse cx="68" cy="169" rx="12" ry="3.2" fill="#a0662e"/><path d="${starPath(68, 169, 6, 3, 8)}" fill="#f2c94c" transform="matrix(1 0 0 .32 0 114.9)"/>
      <path d="M50 180Q68 186 86 180" stroke="#2f8a5a" stroke-width="2" fill="none"/><path d="M50 182Q68 188 86 182" stroke="#b23d55" stroke-width="1" fill="none" stroke-dasharray="1.5 1.5"/>${shine("M52 172Q58 167 66 167", 1.6, .45)}`;
	}
	if (id === "majlis") {
		const back = "M34 124H104V160H34Z", base = "M30 156H108V176H30Z";
		return `${edge(back, "#4a1a2a", 2)}${two(back, "#a8366e", "#7a2450", 0, -1.5)}<path d="M38 132H100" stroke="#f2c94c" stroke-width="1.6" stroke-dasharray="4 3"/>
      ${edge(base, "#4a1a2a", 2)}${two(base, "#c0477e", "#8e2f5e", 0, -1.5)}<path d="M30 164H108" stroke="#f2c94c" stroke-width="2"/>
      ${two("M40 136H62V156H40Z", "#3dbfa0", "#24917a", -1, -1)}${two("M76 136H98V156H76Z", "#f2c94c", "#cf9f22", -1, -1)}`;
	}
	const c = (x, y, w, hh, a, b) => {
		const d = `M${x + 4} ${y}Q${x + w / 2} ${y + 3} ${x + w - 4} ${y}Q${x + w + 2} ${y + hh / 2} ${x + w - 4} ${y + hh}Q${x + w / 2} ${y + hh - 3} ${x + 4} ${y + hh}Q${x - 2} ${y + hh / 2} ${x + 4} ${y}Z`;
		return `${edge(d, mix(b, -.35), 2)}${two(d, a, b, -1.5, -1.5)}<path d="M${x + 7} ${y + 5}H${x + w - 7}V${y + hh - 5}H${x + 7}Z" fill="none" stroke="#f2c94c" stroke-width="1.2" stroke-dasharray="2 2"/>
      <path d="${circlePath(x + w / 2, y + hh / 2, 2)}" fill="#f2c94c"/><path d="M${x + 3} ${y + hh}l-3 4M${x + w - 3} ${y + hh}l3 4M${x + 3} ${y}l-3 -3M${x + w - 3} ${y}l3 -3" stroke="#f2c94c" stroke-width="1.6" stroke-linecap="round"/>`;
	};
	return `${c(60, 150, 30, 26, "#e0a33a", "#b8801f")}${c(42, 172, 40, 18, "#3a6fb0", "#2a4f80")}`;
}
/** A cat on the floor by the rug (round 5): sits and swishes its tail by day, sleeps curled up at night. */
function cat(id, night, still) {
	const P = {
		ginger: [
			"#f0a050",
			"#c8732e",
			"#fff1dc",
			"#3a8a3a"
		],
		tabby: [
			"#a8a8b4",
			"#76768a",
			"#eeeef2",
			"#d9a52a"
		],
		snow: [
			"#f7f4ee",
			"#d2cbbd",
			"#ffffff",
			"#4aa8ff"
		],
		ink: [
			"#3a3846",
			"#1d1c26",
			"#5a586a",
			"#ffd25e"
		]
	};
	const [c1, c2, belly, eye] = P[id] ?? P.ginger;
	const stripes = id === "ginger" || id === "tabby" ? 1 : 0;
	if (night) {
		const body = "M194 188Q192 172 210 170Q228 170 230 184Q228 192 210 192Q198 192 194 188Z";
		const breathe = still ? "" : "<animateTransform attributeName=\"transform\" type=\"scale\" values=\"1 1;1.02 1.04;1 1\" dur=\"3.4s\" repeatCount=\"indefinite\" additive=\"sum\"/>";
		return `<ellipse cx="212" cy="191" rx="20" ry="3" fill="#000" opacity=".2"/><g transform-origin="212 190">${edge(body, mix(c2, -.3), 1.5)}${two(body, c1, c2, -1.2, -1.2)}
      <path d="M228 186Q236 190 226 192Q214 194 200 191" stroke="${c2}" stroke-width="4.4" fill="none" stroke-linecap="round"/>
      ${two(circlePath(200, 181, 7), c1, c2, -1, -1)}<path d="M195 176L193 169L199 174ZM203 175L206 169L206 176Z" fill="${c1}"/>
      <path d="M196 182q2 1.4 4 0M201 182q2 1.4 4 0" stroke="${mix(c2, -.5)}" stroke-width="1" fill="none" stroke-linecap="round"/>
      ${stripes ? `<path d="M212 172q2 4 0 8M218 172q2 4 0 8M206 173q1 3 0 6" stroke="${c2}" stroke-width="1.6" fill="none"/>` : ""}${breathe}</g>
      ${still ? "" : `<text x="190" y="166" font-size="7" font-weight="900" fill="#e6e0ff" opacity="0" font-family="Nunito, system-ui">z<animate attributeName="opacity" values="0;.8;0" dur="3.4s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 2;-3 -5" dur="3.4s" repeatCount="indefinite"/></text>`}`;
	}
	const body = "M200 190Q196 172 206 162Q212 158 218 162Q228 172 224 190Z";
	const tail = `<path d="M222 186Q236 184 234 170Q233 162 228 160" stroke="${c2}" stroke-width="4" fill="none" stroke-linecap="round">${still ? "" : "<animateTransform attributeName=\"transform\" type=\"rotate\" values=\"0 222 186;-12 222 186;4 222 186;0 222 186\" dur=\"2.8s\" repeatCount=\"indefinite\"/>"}</path>`;
	const blink = still ? "" : "<animate attributeName=\"ry\" values=\"2;2;.3;2;2\" keyTimes=\"0;.9;.93;.96;1\" dur=\"5s\" repeatCount=\"indefinite\"/>";
	return `<ellipse cx="212" cy="191" rx="16" ry="3" fill="#000" opacity=".2"/>${tail}${edge(body, mix(c2, -.3), 1.5)}${two(body, c1, c2, -1.2, -1.2)}
    <path d="M207 176Q212 170 217 176V188H207Z" fill="${belly}" opacity=".85"/>${stripes ? `<path d="M201 176q4 1 6 -1M200 182q4 1 6 -1M223 176q-4 1 -6 -1M224 182q-4 1 -6 -1" stroke="${c2}" stroke-width="1.6" fill="none"/>` : ""}
    <path d="M204 189q2 -4 5 0M215 189q2 -4 5 0" stroke="${mix(c2, -.2)}" stroke-width="1.4" fill="none"/>
    ${two(circlePath(212, 154, 9), c1, c2, -1.2, -1.2)}<path d="M204 150L203 141L210 147ZM214 147L221 141L220 150Z" fill="${c1}"/><path d="M205 148L204.6 144L208 147ZM216 147L219.6 144L219 148Z" fill="#ff9aa8"/>
    ${stripes ? `<path d="M209 146l1 4M212 145v4M215 146l-1 4" stroke="${c2}" stroke-width="1.3"/>` : ""}
    <ellipse cx="208.5" cy="154" rx="1.8" ry="2" fill="${eye}">${blink}</ellipse><ellipse cx="215.5" cy="154" rx="1.8" ry="2" fill="${eye}">${blink}</ellipse>
    <path d="M211 157.5l1 1l1 -1Z" fill="#ff8a9a"/><path d="M212 158.6q-1.4 1.6 -3 .6M212 158.6q1.4 1.6 3 .6" stroke="${mix(c2, -.4)}" stroke-width=".8" fill="none"/>
    <path d="M203 157H197M203 159L197 160M221 157H227M221 159L227 160" stroke="${night ? "#999" : "#fff"}" stroke-width=".6" opacity=".7"/>`;
}
function specialArt(sp, night, still) {
	if (!sp) return {
		window: "",
		room: ""
	};
	const beams = (c, o) => `<path d="M33 60L95 54L170 196H60Z" fill="${c}" opacity="${o}"/><path d="M50 58L72 56L118 196H84Z" fill="${c}" opacity="${o * .8}"/>`;
	const vase = `${two("M58 98Q54 92 58 86H70Q74 92 70 98Z", "#e8eef6", "#b8c4d4", -.6, -.6)}` + [
		[60, 80],
		[66, 78],
		[63, 74],
		[69, 83],
		[56, 84]
	].map(([x, y]) => `<path d="M64 86L${x} ${y}" stroke="#4f9a4a" stroke-width="1"/><path d="${starPath(x, y, 3.4, 1.6, 5)}" fill="#ffffff"/><path d="${circlePath(x, y, .9)}" fill="#ffe08a"/>`).join("");
	if (sp === "jumuah") return {
		window: "",
		room: `${night ? "" : beams("#fff3c4", .16)}${vase}`
	};
	if (sp === "arafah") return {
		window: "",
		room: beams("#ffd98a", .18)
	};
	const stars = Array.from({ length: 16 }, (_, i) => {
		const x = 36 + i * 37 % 56, y = 38 + i * 23 % 52;
		const tw = still ? "" : `<animate attributeName="opacity" values=".3;1;.3" dur="${2 + i % 4 * .6}s" begin="${i % 5 * .4}s" repeatCount="indefinite"/>`;
		return `<path d="${starPath(x, y, 1.8 + i % 3 * .5, .7, 4)}" fill="#fff">${tw}</path>`;
	}).join("");
	const fall = still ? "" : Array.from({ length: 8 }, (_, i) => `<circle cx="${40 + i * 34}" cy="0" r="1.4" fill="#fff6d6" opacity="0"><animate attributeName="opacity" values="0;.8;0" dur="6s" begin="${i * .75}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 10;${i % 2 ? 6 : -6} 140" dur="6s" begin="${i * .75}s" repeatCount="indefinite"/></circle>`).join("");
	return {
		window: `<rect x="26" y="26" width="76" height="78" fill="#fff6d6" opacity=".12"/>${stars}`,
		room: `<path d="M33 60L95 54L170 196H60Z" fill="#e6e0ff" opacity=".1"/>${fall}`
	};
}
//#endregion
//#region src/ui/room.ts
var skyOf = (hr) => hr >= 5 && hr < 8 ? "dawn" : hr >= 8 && hr < 16 ? "day" : hr >= 16 && hr < 19 ? "dusk" : "night";
var SKY = {
	dawn: ["#ffc7a8", "#f08aa0"],
	day: ["#9fd8ff", "#5aa9ec"],
	dusk: ["#ffb86b", "#d9607a"],
	night: ["#2b2f7a", "#141640"]
};
/** The room's back: wall, window with this hour's sky, shelves, the flame frame, floor and rug (viewBox 320×200). */
function backSvg(sky, best, star, look = {}, season = null, still = false, more = {}) {
	const night = sky === "night";
	const sea = seasonArt(season, night, still);
	const sp = specialArt(more.special ?? null, night, still);
	setGrow(more.days ?? best);
	const wall = night ? "#3b3466" : "#f3e2c7", wallSh = night ? "#2e2852" : "#e6cfac";
	const [s1, s2] = SKY[sky];
	const win = "M26 104V52Q26 26 64 26Q102 26 102 52V104Z";
	const glass = "M33 98V54Q33 33 64 33Q95 33 95 54V98Z";
	const sun = sky === "night" ? `<path d="${circlePath(78, 52, 9)}" fill="#fff4c4"/><path d="${circlePath(82, 49, 8)}" fill="${s1}"/>
       ${[
		[44, 48],
		[56, 66],
		[86, 78],
		[48, 84]
	].map(([x, y]) => `<path d="${starPath(x, y, 2.4, 1, 4)}" fill="#fff" opacity=".85"/>`).join("")}` : sky === "day" ? `<path d="${circlePath(80, 50, 9)}" fill="#fff6c9"/><path d="M40 80Q46 72 54 76Q60 70 68 76Q74 76 74 82H40Z" fill="#fff" opacity=".9"/>` : `<path d="${circlePath(64, 92, 13)}" fill="#fff1c4" opacity=".95"/><path d="M33 90H95" stroke="#fff" stroke-width="1.5" opacity=".4"/>`;
	const plank = (y) => `${edge(`M190 ${y}H306V${y + 7}H190Z`, night ? "#1c1838" : "#a8784a", 3)}${two(`M190 ${y}H306V${y + 7}H190Z`, night ? "#7a5a9c" : "#d9a36a", night ? "#5b4380" : "#b9834c", 0, -2)}`;
	const frame = "M120 22H164V60H120Z";
	const fm = best >= 100 ? ["#e8b85e", "#c38f35"] : best >= 30 ? ["#dfe6ee", "#a9b4c2"] : best >= 7 ? ["#d99a5b", "#a8652e"] : ["#b98a5a", "#8f6236"];
	return `<svg class="rm-back" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="rmsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s2}"/><stop offset="1" stop-color="${s1}"/></linearGradient>
      <radialGradient id="rmglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd27a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
      <radialGradient id="rmwin" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${night ? "#b8c8ff" : "#fff4c8"}" stop-opacity="${night ? .22 : .5}"/><stop offset="1" stop-color="${night ? "#b8c8ff" : "#fff4c8"}" stop-opacity="0"/></radialGradient>
      <linearGradient id="rmpool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night ? "#c8d4ff" : "#fff2c0"}" stop-opacity="${night ? .2 : .42}"/><stop offset="1" stop-color="${night ? "#c8d4ff" : "#fff2c0"}" stop-opacity="0"/></linearGradient>
      <radialGradient id="rmsh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#1a0c08" stop-opacity=".42"/><stop offset=".6" stop-color="#1a0c08" stop-opacity=".18"/><stop offset="1" stop-color="#1a0c08" stop-opacity="0"/></radialGradient>
      <radialGradient id="rmvig" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#140a26" stop-opacity="0"/><stop offset="1" stop-color="#140a26" stop-opacity="${night ? .45 : .28}"/></radialGradient></defs>
    <clipPath id="rmglass"><path d="${glass}"/></clipPath>
    <rect width="320" height="146" fill="${wall}"/><rect y="132" width="320" height="14" fill="${wallSh}"/>
    ${wallArt(look.wall, night)}
    <ellipse cx="64" cy="70" rx="78" ry="64" fill="url(#rmwin)"/>
    ${edge(win, night ? "#1c1838" : "#a8784a", 3)}${two(win, night ? "#8a6bb0" : "#e0b07a", night ? "#634a8a" : "#c08a52")}
    <path d="${glass}" fill="url(#rmsky)"/>${sun}${viewArt(look.view, sky)}${sea.window}${sp.window}
    <path d="M64 33V98M33 66H95" stroke="${night ? "#634a8a" : "#c08a52"}" stroke-width="3"/>
    ${shine("M38 92V58Q38 42 52 38", 2, .4)}${look.curtain ? itemArt(look.curtain, "curtain", night, still) : ""}
    ${edge(frame, night ? "#1c1838" : "#8f6236", 3)}${two(frame, fm[0], fm[1], -1.5, -1.5)}<rect x="125" y="27" width="34" height="28" fill="#2a2150"/>
    ${best >= 100 ? `${two(circlePath(120, 22, 2.6), "#ff6b7d", "#c32a43", -.6, -.6)}${two(circlePath(164, 22, 2.6), "#6fe0f5", "#1f9cc0", -.6, -.6)}${two(circlePath(120, 60, 2.6), "#6fe0f5", "#1f9cc0", -.6, -.6)}${two(circlePath(164, 60, 2.6), "#ff6b7d", "#c32a43", -.6, -.6)}` : ""}
    ${best >= 365 ? `${edge("M142 9Q133 13 134 20Q137 15 142 15Q147 15 150 20Q151 13 142 9Z", "#a8650e", 1.6)}${two("M142 9Q133 13 134 20Q137 15 142 15Q147 15 150 20Q151 13 142 9Z", "#ffe08a", "#e0a92f", -1, -1)}` : ""}
    ${two("M142 28Q151 37 150 44Q149 51 142 52Q135 51 134 44Q134 39 138 35Q139 40 142 40Q144 34 142 28Z", "#ffb03a", "#ff6a3d", -1, -1)}<text x="155" y="53" text-anchor="middle" font-size="9" font-weight="900" fill="#fff" font-family="Nunito, system-ui, sans-serif">${best}</text>
    ${star ? `${edge(starPath(178, 30, 8, 3.6, 8), "#a8650e", 2)}${two(starPath(178, 30, 8, 3.6, 8), "#ffd25e", "#e09a1f", -1.5, -1.5)}` : ""}
    ${plank(70)}${plank(118)}
    ${two("M0 146H320V200H0Z", night ? "#5b4a7a" : "#c99a6a", night ? "#463a62" : "#b5875a", 0, -3)}
    ${look.floor ? floorArt(look.floor, night) : [
		160,
		176,
		190
	].map((y) => `<path d="M0 ${y}H320" stroke="${mix(night ? "#463a62" : "#b5875a", .12)}" stroke-width="1.2" opacity=".6"/>`).join("")}
    ${sp.room}${rugArt(look.rug, night)}
    <path d="M34 146H100L196 200H52Z" fill="url(#rmpool)"/>
    ${look.seat ? "<ellipse cx=\"70\" cy=\"190\" rx=\"40\" ry=\"7\" fill=\"url(#rmsh)\"/>" : ""}${look.plant ? "<ellipse cx=\"22\" cy=\"188\" rx=\"22\" ry=\"5\" fill=\"url(#rmsh)\"/>" : ""}
    ${look.side ? "<ellipse cx=\"272\" cy=\"192\" rx=\"46\" ry=\"7\" fill=\"url(#rmsh)\"/>" : ""}${look.pet ? "<ellipse cx=\"211\" cy=\"191\" rx=\"20\" ry=\"4\" fill=\"url(#rmsh)\"/>" : ""}
    ${look.seat ? itemArt(look.seat, "seat", night, still) : ""}
    ${look.plant ? itemArt(look.plant, "plant", night, still) : ""}${look.side ? itemArt(look.side, "side", night, still) : ""}
    ${look.pet ? itemArt(look.pet, "pet", night, still) : ""}
    ${look.hang ? itemArt(look.hang, "hang", night, still) : ""}${sea.top}
    ${night && look.hang ? "<ellipse cx=\"111\" cy=\"46\" rx=\"60\" ry=\"46\" fill=\"url(#rmglow)\" opacity=\".7\"/><ellipse cx=\"111\" cy=\"186\" rx=\"70\" ry=\"12\" fill=\"url(#rmglow)\" opacity=\".5\"/>" : ""}
    <rect width="320" height="200" fill="url(#rmvig)" pointer-events="none"/>
  </svg>`;
}
/** Today's special touch (round 5): Jumu'ah on Fridays, the odd nights of Ramadan's last ten (an Islamic night begins
*  at sunset, so the evening before counts), the day of Arafah (9 Dhul Hijjah). */
function specialNow(now = /* @__PURE__ */ new Date()) {
	const hr = now.getHours();
	const hj = hijri(now);
	if (hj?.month === 9) {
		const night = hr >= 18 ? hj.day + 1 : hr < 5 ? hj.day : 0;
		if (night >= 21 && night <= 29 && night % 2) return "qadr";
	}
	if (hj?.month === 12 && hj.day === 9) return "arafah";
	return now.getDay() === 5 ? "jumuah" : null;
}
function buildScene(visit) {
	const code = visit ? visit.figure : myFigureCode();
	const f = parse(code);
	if (!f) return null;
	const theirs = visit ? readRoomCode(visit.room) : null;
	const look = visit ? theirs?.look ?? {} : null;
	const sky = skyOf((/* @__PURE__ */ new Date()).getHours());
	const night = sky === "night";
	const best = visit ? theirs?.best || visit.best || 0 : Math.max(streak().best, streak().days);
	const legendary = !visit && Object.entries(WARDROBE).some(([id, p]) => p.r === "legendary" && ownsPiece(id));
	const scene = h("div", { class: `rm-scene sky-${sky}` });
	const draw = () => {
		const html = backSvg(sky, best, legendary, look ?? roomLookShown(), seasonNow(), reduced() || lite(), {
			days: visit ? best : streak().days,
			special: specialNow()
		});
		const old = scene.querySelector(".rm-back");
		if (old) old.outerHTML = html;
		else scene.insertAdjacentHTML("afterbegin", html);
	};
	draw();
	const wins = visit ? (theirs?.cups ?? []).map((place) => ({
		place,
		week: ""
	})) : prizeWins().slice(0, 5);
	const top = h("div", { class: "rm-shelf top" }, ...wins.map((w) => h("span", {
		class: `rm-cup p${w.place}`,
		title: w.week ? `#${w.place} · ${w.week}` : `#${w.place}`
	}, trophy(w.place, 30))));
	if (!wins.length && !visit) top.append(h("span", { class: "rm-empty" }, rt("room.emptyCups")));
	const order = {
		diamond: 0,
		platinum: 1,
		emerald: 2,
		gold: 2,
		silver: 3,
		bronze: 4
	};
	const got = visit ? (visit.badges ?? []).map((id) => BADGES.find((b) => b.id === id)).filter((d) => !!d).slice(0, 4).map((def) => ({ def })) : badgeStates().filter((b) => b.earned).sort((a, b) => order[a.def.tier] - order[b.def.tier]).slice(0, 4);
	const hz = visit ? parseHifz(visit.badges).list : hifzAll().sort((x, y) => y.tier - x.tier || y.s - x.s).slice(0, 2);
	const low = h("div", { class: "rm-shelf low" }, ...hz.map((x) => hifzBadge(x.s, x.tier, 30)), ...got.slice(0, hz.length ? 3 : 4).map((b) => badgeArt(b.def.tier, b.def.icon, true, 30, true)));
	if (!got.length && !hz.length && !visit) low.append(h("span", { class: "rm-empty" }, rt("room.emptyBadges")));
	const sit = encode(normalize({
		...f,
		pose: 1,
		hold: night ? 5 : f.hold === 0 || f.hold === 1 ? 2 : f.hold
	}));
	const cushion = h("span", {
		class: "rm-cushion",
		"aria-hidden": "true"
	});
	const a = actor("rm-actor", sit);
	if (a) {
		a.el.addEventListener("click", () => {
			haptic(6);
			sfx.tick();
			a.happy();
		});
		scene.append(cushion, a.el);
	}
	scene.append(top, low);
	let restT = 0;
	const wake = () => {
		scene.classList.remove("rest");
		scene.querySelector(".rm-back")?.unpauseAnimations?.();
		clearTimeout(restT);
		restT = window.setTimeout(sleep, 14e3);
	};
	const sleep = () => {
		scene.classList.add("rest");
		scene.querySelector(".rm-back")?.pauseAnimations?.();
	};
	new IntersectionObserver((es) => {
		if (es.some((x) => x.isIntersecting)) wake();
		else {
			clearTimeout(restT);
			sleep();
		}
	}).observe(scene);
	scene.addEventListener("pointerdown", wake);
	if (a) {
		const io = new IntersectionObserver((es) => {
			if (es.some((x) => x.isIntersecting)) {
				io.disconnect();
				setTimeout(() => night ? a.nod() : a.wave(), 300);
			}
		}, { threshold: .6 });
		io.observe(scene);
	}
	return {
		scene,
		draw,
		sit,
		code,
		night,
		cups: wins.length
	};
}
var shareChar = async (code) => {
	haptic(6);
	(await __vitePreload(() => import("./charCard-BcXRl-9D.js"), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16]), import.meta.url)).shareCharCard(code);
};
/** The room card, or null without a character. `edit` opens the builder. */
function roomCard(edit) {
	const b = buildScene();
	if (!b) return null;
	return h("section", { class: "me-card rm-card" }, h("h2", { class: "me-h" }, rt("room.title")), b.scene, h("div", { class: "rm-btns" }, h("button", {
		class: "primary brand-btn",
		type: "button",
		onclick: async () => {
			haptic(6);
			(await __vitePreload(async () => {
				const { openRoomShop } = await import("./roomShop-Dezvzpp9.js");
				return { openRoomShop };
			}, __vite__mapDeps([17,18,3,1,2,19,7,8,6,9,10,11,4,5,13,14,12,15,20,21,22,16,23,24,25,26,27,28,29]), import.meta.url)).openRoomShop(b.draw, b.sit);
		}
	}, rt("room.decorate")), h("button", {
		class: "chip",
		type: "button",
		onclick: () => edit()
	}, rt("room.edit")), h("button", {
		class: "chip",
		type: "button",
		onclick: () => void shareChar(b.code)
	}, rt("room.share"))), h("p", { class: "muted small" }, b.cups ? rt("room.sub", { n: b.cups }) : rt("room.subEmpty")));
}
/** #/me/room (owner request 2026-11-10): the whole screen is the room. A small back and the Light star float
*  at the top; the room is wider than a phone, so it can be swiped sideways; the floor runs on into a dock with
*  a button per place (showing what stands there now), Shop, Dress up and Share. Decorating opens as a low
*  panel over the room, which changes behind it at once. */
function roomScreen(edit, top) {
	const b = buildScene();
	if (!b) return null;
	const room = h("div", { class: "rm-room" }, b.scene);
	const stage = h("div", { class: "rm-stage" }, room);
	const slots = h("div", { class: "rm-slots" });
	const shop = (slot) => void __vitePreload(() => import("./roomShop-Dezvzpp9.js").then((m) => {
		haptic(6);
		m.openRoomShop(() => {
			b.draw();
			paintSlots();
		}, b.sit, {
			slot,
			inRoom: true
		});
	}), __vite__mapDeps([17,18,3,1,2,19,7,8,6,9,10,11,4,5,13,14,12,15,20,21,22,16,23,24,25,26,27,28,29]), import.meta.url);
	const paintSlots = () => void __vitePreload(() => import("./roomShop-Dezvzpp9.js").then((m) => {
		const look = roomLook();
		slots.replaceChildren(...SLOTS.map((s) => {
			const btn = h("button", {
				class: `rm-slot-b${look[s] ? " set" : ""}`,
				type: "button",
				onclick: () => shop(s)
			}, h("span", {
				class: "rm-slot-art",
				"aria-hidden": "true"
			}), h("span", { class: "rm-slot-n" }, rt(`rs.${s}`)));
			btn.querySelector(".rm-slot-art").innerHTML = m.tileArt(s, look[s] ?? null);
			return btn;
		}));
	}), __vite__mapDeps([17,18,3,1,2,19,7,8,6,9,10,11,4,5,13,14,12,15,20,21,22,16,23,24,25,26,27,28,29]), import.meta.url);
	paintSlots();
	const el = h("div", { class: `rm-full${b.night ? " night" : ""}` }, top, stage, h("div", { class: "rm-dock" }, b.cups ? h("p", { class: "rm-full-sub small" }, rt("room.sub", { n: b.cups })) : "", slots, h("div", { class: "rm-dock-main" }, h("button", {
		class: "primary brand-btn rm-shop-b",
		type: "button",
		onclick: () => shop()
	}, `✦ ${rt("rs.shop")}`), h("button", {
		class: "chip",
		type: "button",
		onclick: () => edit()
	}, rt("room.edit")), h("button", {
		class: "chip",
		type: "button",
		onclick: () => void shareChar(b.code)
	}, rt("room.share")))));
	requestAnimationFrame(() => {
		const to = (stage.scrollWidth - stage.clientWidth) * .8;
		if (to <= 0) return;
		if (reduced()) {
			stage.scrollLeft = to;
			return;
		}
		setTimeout(() => stage.scrollTo({
			left: to,
			behavior: "smooth"
		}), 500);
	});
	return el;
}
/** A friend's room, view only (round 5): opened from their row on the boards. Their character sits in it and waves;
*  a tap makes them hop. Nothing can be changed. */
/** A room scene to place in another page (the profile's header): yours with no `v`, else someone else's. */
function roomStage(v) {
	return buildScene(v)?.scene ?? null;
}
function openVisit(v) {
	const b = buildScene(v);
	if (!b) return;
	const close = () => d.close();
	const d = h("dialog", { class: "sheet bottom rm-visit" }, h("div", { class: "sheet-head" }, h("h2", {}, rt("room.visit", { name: v.name ?? "" })), h("button", {
		class: "icon-btn",
		"aria-label": rt("room.close"),
		onclick: close
	}, "✕")), b.scene, h("p", { class: "muted small" }, rt("room.visitSub")));
	d.addEventListener("close", () => d.remove());
	d.addEventListener("click", (e) => {
		if (e.target === d) close();
	});
	window.addEventListener("hashchange", close, { once: true });
	document.body.append(d);
	d.showModal();
	haptic(6);
}
//#endregion
export { roomStage as a, itemArt as c, roomScreen as i, rugTop as l, openVisit as n, specialNow as o, roomCard as r, SLOT_BOX as s, backSvg as t };
