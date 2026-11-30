const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./ramadan-DmXcGeZ9.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./dom-DKhyu8gd.js","./icons-YSrudWjy.js","./drafts-BJH7ZU4O.js","./db-DtrGoKOh.js","./prefs-Dousdwez.js","./quran-B448pIRj.js","./translations-B1_eCan4.js","./mushaf-yNKrwBWf.js","./dist-5ubE-ycm.js","./net-DhTU2aO1.js","./fontPack-Dkz1cOvN.js","./config-CTbKjme1.js","./native-CXvNFce-.js","./ramadan-CWNyozOs.js","./reciters-CcksF1jw.js","./prayer-BW3a7PGE.js","./location-BG8lF0Hi.js","./moods-BsV8bdyk.js","./project-DP3A0QDy.js","./keptAudio-CKcDH_Fk.js","./audioCache-GWY9_ULC.js","./tasbih-DOrwLLGl.js","./journey-DH50JNp1.js","./goals-BgaaXTVt.js","./adhkar-B2NQLVw5.js","./rankDay-DEGU64ki.js","./adhkar-vP9ak4ai.js","./duas-CpfHGyv3.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./adhkar-BOP7zSGM.js","./chest-BTJAliGK.js","./theme-k6MlSVrf.js","./flat-G2nwEkfk.js","./roomHQ-aNJMU2Yd.js","./chest-Bj_KfdK1.css","./adhkar-DiNf7tK2.css","./celebrate-LPPESpMk.js","./celebrate-BWXqjiGI.js","./badges-z1i7X8Bw.js","./auth-DVcxtb_2.js","./badges-1NrKG80W.js","./rig-DinEcAO4.js","./actor-CKGU5Uxr.js","./figure-DfeiMjwb.js","./actor-GfJUNNEW.css","./badge-vC6k9b-a.js","./offscreen-DBRBPcqs.js","./hifzBadge-CJFELdWd.js","./flame-KPLhSS4M.js","./flatFireCore-GQkK2sUz.js","./sparks-DhqDqWPz.js","./flare-CURCBox0.js","./moments-C6Di4vpj.js","./fps-CSlqGfIj.js","./celebrate-CH1BvB1y.css","./cel-DOWREmse.css","./seasonCard-DARkeg3t.js","./seasonCard-exw33DGq.js","./sync-Xh4JtjJP.js","./kids-BhSadXWQ.js","./season-CBBvTCD8.js","./season-Bw0V9r3H.js","./seasonCard-oaFvTXd3.css"])))=>i.map(i=>d[i]);
import { _ as t, f as locale } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, r as haptic, u as toast } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { i as isNative } from "./native-CXvNFce-.js";
import { a as planPages, l as setPlan, o as ramadanData } from "./ramadan-CWNyozOs.js";
import { g as claimGoal } from "./journey-DH50JNp1.js";
import { t as goMushaf } from "./tabs-C8ZWIKu0.js";
import { d as bgDeco, l as WARDROBE, m as figureSvg, n as DEFAULT, t as BG, v as normalize } from "./figure-DfeiMjwb.js";
import { a as lastTen, i as juzStart, l as seasonBadges, r as juzFill, s as nightClaimId, t as countdown, u as seasonState } from "./season-CBBvTCD8.js";
import { i as ownsPiece } from "./wardrobe-s-Wc8i5V.js";
import { t as rt } from "./ranks-BuLb7hfF.js";
import { i as hop } from "./actor-CKGU5Uxr.js";
import { t as chest } from "./chest-BTJAliGK.js";
import { t as badgeArt } from "./badge-vC6k9b-a.js";
import { t as flame } from "./flame-KPLhSS4M.js";
import { t as snt } from "./season-Bw0V9r3H.js";
import { t as backSvg } from "./room-Cowg4oez.js";
//#region src/ui/season.ts
var MAN = 0;
var WOMAN = 1;
var BOY = 2;
var GIRL = 3;
/** The Ramadan cast: our own characters, each wearing the piece it brings to the wardrobe. */
var CAST = [
	{
		id: "musaharati",
		piece: "hold:10",
		fig: normalize({
			...DEFAULT,
			body: MAN,
			skin: 3,
			hair: 1,
			hairC: 5,
			beard: 2,
			age: 1,
			head: 1,
			headC: 0,
			outfit: 12,
			outC: 2,
			hold: 10,
			bg: 6
		})
	},
	{
		id: "noura",
		piece: "hold:9",
		fig: normalize({
			...DEFAULT,
			body: GIRL,
			skin: 1,
			hair: 10,
			hairC: 1,
			beard: 0,
			head: 0,
			outfit: 16,
			outC: 8,
			hold: 9,
			bg: 3
		})
	},
	{
		id: "huda",
		piece: "hold:11",
		fig: normalize({
			...DEFAULT,
			body: WOMAN,
			skin: 2,
			hair: 0,
			beard: 0,
			head: 4,
			headC: 3,
			age: 1,
			outfit: 3,
			outC: 1,
			hold: 11,
			bg: 4
		})
	},
	{
		id: "yusuf",
		piece: "bg:12",
		fig: normalize({
			...DEFAULT,
			body: BOY,
			skin: 4,
			hair: 6,
			hairC: 0,
			beard: 0,
			head: 7,
			headC: 1,
			outfit: 14,
			outC: 0,
			hold: 4,
			bg: 12
		})
	}
];
var BADGE_ICON = {
	first: "moon",
	ten: "calendar",
	khatm: "mushaf",
	nights: "lantern"
};
var LOCK = "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M7 10V8a5 5 0 0 1 10 0v2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><rect x=\"4.5\" y=\"10\" width=\"15\" height=\"11\" rx=\"3.5\" fill=\"currentColor\"/><circle cx=\"12\" cy=\"15.2\" r=\"1.8\" fill=\"#1b1440\"/></svg>";
var CRESCENT = "<svg viewBox=\"0 0 100 100\" aria-hidden=\"true\"><defs><radialGradient id=\"snMoonG\" cx=\".5\" cy=\".5\" r=\".5\"><stop offset=\".55\" stop-color=\"#ffe7a3\" stop-opacity=\".5\"/><stop offset=\"1\" stop-color=\"#ffe7a3\" stop-opacity=\"0\"/></radialGradient></defs><circle cx=\"50\" cy=\"50\" r=\"50\" fill=\"url(#snMoonG)\"/><path d=\"M58 18a32 32 0 1 0 22 52a26 26 0 1 1 -22 -52z\" fill=\"#ffe08a\"/><path d=\"M58 18a32 32 0 1 0 22 52a26 26 0 1 1 -22 -52z\" fill=\"none\" stroke=\"#fff6d0\" stroke-width=\"2\" opacity=\".6\"/><path d=\"M46 34q-10 8 -10 20\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"none\" opacity=\".55\"/></svg>";
var el = (html, cls, tag = "span") => {
	const e = h(tag, {
		class: cls,
		"aria-hidden": "true"
	});
	e.innerHTML = html;
	return e;
};
var lockPill = (text = snt("sn.locked")) => {
	const p = h("span", { class: "sn-lock" });
	p.innerHTML = LOCK;
	p.append(text);
	return p;
};
/** A string of seven lanterns swaying under a cord (the season's mark). */
function garland(n = 7) {
	const cols = [
		["#ff5d6c", "#c22a3e"],
		["#ffd25e", "#d39a26"],
		["#3cc98a", "#1d8a5a"],
		["#4aa8ff", "#2366c4"],
		["#b48cff", "#7a52d8"]
	];
	const W = 360, cord = (x) => 10 + Math.sin(x / W * Math.PI) * 26;
	let s = `<svg viewBox="0 0 ${W} 120" preserveAspectRatio="xMidYMin meet"><path d="M0 10Q${W / 2} 62 ${W} 10" stroke="#e8c27a" stroke-width="1.6" fill="none" opacity=".8"/>`;
	for (let i = 0; i < n; i++) {
		const x = W / (n + 1) * (i + 1), y = cord(x) + 1, len = 14 + i % 3 * 9, [a, b] = cols[i % cols.length];
		const ly = y + len;
		s += `<g class="sn-fan" style="--d:${(i * .37).toFixed(2)}s;transform-origin:${x}px ${y}px"><path d="M${x} ${y}V${ly}" stroke="#e8c27a" stroke-width="1.2"/><circle cx="${x}" cy="${ly + 15}" r="18" fill="${a}" opacity=".18" class="sn-glow"/><path d="M${x - 6} ${ly}h12l4 6h-20z" fill="#e0a33a"/><path d="M${x - 9} ${ly + 6}Q${x} ${ly + 3} ${x + 9} ${ly + 6}L${x + 7} ${ly + 24}H${x - 7}Z" fill="${a}"/><path d="M${x - 2} ${ly + 6}V${ly + 24}M${x + 4} ${ly + 6}V${ly + 24}" stroke="${b}" stroke-width="1.4"/><rect x="${x - 3.5}" y="${ly + 10}" width="7" height="10" rx="2.5" fill="#fff3c4" opacity=".9"/><path d="M${x - 9} ${ly + 24}h18l-4 5h-10z" fill="#e0a33a"/><path d="M${x} ${ly + 29}v4" stroke="#e0a33a" stroke-width="1.6"/></g>`;
	}
	return el(`${s}</svg>`, "sn-garland");
}
/** The live countdown tiles; returns its element and a stop function. */
function countdownTiles(start) {
	const keys = [
		"sn.days",
		"sn.hours",
		"sn.mins",
		"sn.secs"
	];
	const nums = keys.map(() => h("b", {}, "0"));
	const node = h("div", {
		class: "sn-cd",
		role: "timer",
		"aria-live": "off"
	}, ...keys.map((k, i) => h("div", { class: "sn-cd-t" }, nums[i], h("span", {}, snt(k)))));
	const paint = () => {
		const c = countdown(start);
		[
			c.d,
			c.h,
			c.m,
			c.s
		].forEach((v, i) => {
			const txt = i === 0 ? String(v) : String(v).padStart(2, "0");
			if (nums[i].textContent === txt) return;
			nums[i].textContent = txt;
			nums[i].classList.remove("tick");
			nums[i].offsetWidth;
			nums[i].classList.add("tick");
		});
		node.setAttribute("aria-label", `${c.d} ${snt("sn.days")}, ${c.h} ${snt("sn.hours")}`);
		if (c.ms <= 0) {
			stop();
			setTimeout(() => window.dispatchEvent(new Event("ramadan-changed")), 1500);
		}
	};
	const id = window.setInterval(paint, 1e3);
	const stop = () => clearInterval(id);
	paint();
	return {
		node,
		stop
	};
}
/** The night-sky hero: garland, crescent, title, and the countdown or the day of Ramadan. */
function seasonHero(st, compact = false) {
	let stop = () => {};
	const kids = [
		garland(compact ? 5 : 7),
		el(CRESCENT, "sn-moon"),
		el("", "sn-stars")
	];
	if (st.phase === "soon") {
		kids.push(h("span", { class: "sn-kicker" }, snt("sn.kicker")), h("h1", { class: "sn-h" }, snt("sn.head", { year: st.year || "" })));
		if (st.start) {
			const cd = countdownTiles(st.start);
			stop = cd.stop;
			const date = st.start.toLocaleDateString(locale(), {
				weekday: "long",
				day: "numeric",
				month: "long",
				year: "numeric"
			});
			kids.push(cd.node, h("p", { class: "sn-date" }, snt("sn.expected", { date })));
		}
		if (!compact) kids.push(lockPill());
	} else if (st.phase === "open") kids.push(h("span", { class: "sn-kicker open" }, snt("sn.open")), h("h1", { class: "sn-h" }, snt("sn.head", { year: st.year })), h("p", { class: "sn-day" }, snt("sn.dayOf", {
		day: st.now.day ?? 1,
		n: st.now.length
	}) + (st.now.lastTen ? ` · ${snt("sn.lastTen")}` : "")), h("p", { class: "sn-date" }, snt("sn.liveSub")));
	else kids.push(h("h1", { class: "sn-h" }, snt("sn.eid")), h("p", { class: "sn-date" }, snt("sn.eidSub")), h("button", {
		class: "sn-btn",
		onclick: () => void __vitePreload(() => import("./ramadan-DmXcGeZ9.js").then((m) => m.openRecap()), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23]), import.meta.url)
	}, snt("sn.recap")));
	return {
		node: h("section", { class: `sn-hero${compact ? " compact" : ""} ph-${st.phase}` }, ...kids),
		stop
	};
}
/** One of the cast on its own little stage; a tap makes it hop and says who it is. */
function castCard(c, open, small = false) {
	const fig = h("span", { class: "sn-fig" });
	const [g1, g2] = BG[c.fig.bg];
	fig.innerHTML = `<span class="sn-disc" aria-hidden="true"><svg viewBox="0 0 100 100"><defs><linearGradient id="snd${c.id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${g1}"/><stop offset="1" stop-color="${g2}"/></linearGradient></defs><circle cx="50" cy="50" r="48" fill="url(#snd${c.id})"/>${bgDeco(c.fig.bg, 50, 50, 48)}<circle cx="36" cy="30" r="30" fill="#fff" opacity=".1"/></svg></span>` + figureSvg(c.fig, { label: snt(`sn.c.${c.id}`) });
	const pc = WARDROBE[c.piece];
	const pieceName = rt(`fb.${c.piece.replace(":", ".")}`);
	return h("button", {
		class: `sn-char${open ? " open" : ""}${small ? " small" : ""}`,
		type: "button",
		onclick: () => {
			hop(fig, 22, 600);
			haptic(10);
			if (!small) toast(snt(`sn.c.${c.id}Line`));
		}
	}, fig, h("b", {}, snt(`sn.c.${c.id}`)), small ? "" : h("span", { class: "sn-role" }, snt(`sn.c.${c.id}Role`)), small ? "" : h("span", { class: `sn-piece r-${pc?.r ?? "rare"}` }, open ? "" : el(LOCK, "sn-pl"), snt("sn.piece", { piece: pieceName })));
}
/** The Khatm ring: 30 arcs, each filled as far as its juz is read. */
function khatmRing(fill, locked, center, sub) {
	const R = 84, C = 100, gap = 2.2;
	const arc = (i, frac) => {
		const a0 = (i * 12 + gap / 2 - 90) * Math.PI / 180, a1 = (i * 12 + gap / 2 + 9.8 * frac - 90) * Math.PI / 180;
		const p = (a) => `${(C + R * Math.cos(a)).toFixed(2)} ${(C + R * Math.sin(a)).toFixed(2)}`;
		return `M${p(a0)}A${R} ${R} 0 0 1 ${p(a1)}`;
	};
	let s = "<svg viewBox=\"0 0 200 200\" aria-hidden=\"true\">";
	for (let i = 0; i < 30; i++) s += `<path d="${arc(i, 1)}" class="sn-k-track"/>`;
	fill.forEach((f, i) => {
		if (f > 0) s += `<path d="${arc(i, f)}" class="sn-k-fill${f >= 1 ? " full" : ""}" style="--i:${i}"/>`;
	});
	for (const j of [
		1,
		5,
		10,
		15,
		20,
		25,
		30
	]) {
		const a = ((j - .5) * 12 - 90) * Math.PI / 180;
		s += `<text x="${(C + 99 * Math.cos(a)).toFixed(1)}" y="${(C + 99 * Math.sin(a) + 3).toFixed(1)}" class="sn-k-n">${j}</text>`;
	}
	s += "</svg>";
	const ring = el(s, "sn-k-ring", "div");
	ring.append(h("div", { class: "sn-k-mid" }, locked ? el(LOCK, "sn-k-lock") : "", h("b", {}, center), h("span", {}, sub)));
	return ring;
}
function khatmSection(st, repaint) {
	const d = ramadanData(st.now);
	const open = st.phase !== "soon";
	const total = planPages(d.plan);
	const done = d.khatms * 604 + d.read.length;
	const fill = open ? juzFill(d.read) : Array(30).fill(0);
	const nextJuz = fill.findIndex((f) => f < 1) + 1;
	const center = d.plan && d.plan !== "company" ? `${done}` : "—";
	const sub = d.plan && d.plan !== "company" ? snt("sn.ofPages", { total }) : "";
	const plans = [
		{
			v: "one",
			k: "ram.one"
		},
		{
			v: "two",
			k: "ram.two"
		},
		{
			v: "company",
			k: "ram.company"
		}
	];
	const note = d.plan === "company" ? snt("sn.khatmCompany") : !d.plan ? snt("sn.khatmNone") : !open ? snt("sn.khatmEarly") : "";
	const sec = h("section", { class: `sn-sec sn-khatm${open ? " open" : ""}` }, h("div", { class: "sn-sec-h" }, h("h2", {}, snt("sn.khatm")), open ? "" : lockPill()), h("p", { class: "sn-sub" }, snt("sn.khatmSub")), khatmRing(fill, !open, center, sub), open && d.plan && d.plan !== "company" ? h("p", { class: "sn-k-line" }, [d.khatms ? snt("sn.khatms", { n: d.khatms }) : "", nextJuz ? snt("sn.juz", { n: nextJuz }) + ` · p. ${juzStart(nextJuz)}` : ""].filter(Boolean).join(" · ")) : "", h("div", {
		class: "sn-plans",
		role: "group",
		"aria-label": t("ram.plan")
	}, ...plans.map((p) => h("button", {
		class: `sn-plan${d.plan === p.v ? " on" : ""}`,
		"aria-pressed": String(d.plan === p.v),
		onclick: () => {
			setPlan(d.plan === p.v ? null : p.v);
			haptic(10);
			if (!open && d.plan !== p.v) toast(snt("sn.planSet"));
			__vitePreload(() => import("./ramadan-DmXcGeZ9.js").then((m) => m.scheduleReminders()), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23]), import.meta.url);
			repaint();
		}
	}, t(p.k)))), note ? h("p", { class: "sn-note" }, note) : "");
	if (open && st.phase === "open" && d.plan && d.plan !== "company") {
		const btn = h("a", {
			class: "sn-btn",
			href: "#/ramadan"
		}, snt("sn.read"));
		sec.append(btn);
		__vitePreload(() => import("./ramadan-DmXcGeZ9.js").then((m) => m.portionLabel()), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23]), import.meta.url).then((l) => {
			if (l?.text) btn.before(h("p", { class: "sn-k-line" }, snt("sn.today", { text: l.text })));
		});
	}
	return sec;
}
function rewardsSection(st) {
	const open = st.phase !== "soon";
	const room = h("div", { class: "sn-room" });
	room.innerHTML = backSvg("night", 7, false, {}, "ramadan", true);
	const card = h("div", { class: "sn-streak" }, garland(4), el(CRESCENT, "sn-streak-moon"), flame(2, 58, true), h("b", {}, "7"));
	const badges = seasonBadges(ramadanData(st.now));
	return h("section", { class: "sn-sec" }, h("div", { class: "sn-sec-h" }, h("h2", {}, snt("sn.rewards")), open ? "" : lockPill()), h("div", { class: "sn-rw" }, h("div", { class: `sn-rw-c${open ? "" : " locked"}` }, room, h("b", {}, snt("sn.sky")), h("span", {}, snt("sn.skySub"))), h("div", { class: `sn-rw-c${open ? "" : " locked"}` }, card, h("b", {}, snt("sn.streak")), h("span", {}, snt("sn.streakSub")))), h("h3", { class: "sn-h3" }, snt("sn.badges")), h("div", { class: "sn-badges" }, ...badges.map((b) => h("div", { class: `sn-badge${b.earned ? " earned" : ""}` }, badgeArt("gold", BADGE_ICON[b.id], b.earned, 64), h("b", {}, snt(`sn.b.${b.id}`)), h("span", {}, b.earned ? snt("sn.earned") : open ? `${snt(`sn.b.${b.id}Goal`)} · ${b.have}/${b.need}` : snt(`sn.b.${b.id}Goal`))))));
}
var LANTERN = (n, odd) => "<svg viewBox=\"0 0 40 64\" aria-hidden=\"true\"><path d=\"M20 0v9\" class=\"ln-cord\"/><path d=\"M11 9h18l5 7H6z\" class=\"ln-cap\"/><path d=\"M7 16Q20 12 33 16L30 46H10Z\" class=\"ln-body\"/><rect x=\"14\" y=\"20\" width=\"12\" height=\"20\" rx=\"5\" class=\"ln-glass\"/><path d=\"M8 46h24l-5 6H13z\" class=\"ln-cap\"/>" + (odd ? "<path d=\"M20 25l1.6 3.4 3.7.4-2.8 2.5.8 3.7-3.3-1.9-3.3 1.9.8-3.7-2.8-2.5 3.7-.4z\" class=\"ln-star\"/>" : `<circle cx="20" cy="30" r="3.2" class="ln-flame"/>`) + `<text x="20" y="62" class="ln-n">${n}</text></svg>`;
var TASK_GO = {
	pages: () => goMushaf(),
	listen: () => goMushaf("listen"),
	dhikr: () => void __vitePreload(() => import("./tasbih-DOrwLLGl.js").then((m) => m.openTasbih()), __vite__mapDeps([24,1,2,3,25,7,14,26,27,28]), import.meta.url),
	evening: () => void __vitePreload(() => import("./adhkar-vP9ak4ai.js").then((m) => m.openAdhkar("m")), __vite__mapDeps([29,1,2,3,8,9,7,25,14,27,26,28,30,31,32,33,34,35,36,11,37,38,39,40]), import.meta.url)
};
function questCard(night, year, repaint) {
	const ready = night.done && !night.claimed;
	const label = night.claimed ? snt("sn.kept") : snt("sn.chestT", { n: night.n });
	const box = chest(night.light, night.claimed ? "open" : ready ? "ready" : "locked", label, async (b) => {
		haptic();
		try {
			await (await __vitePreload(() => import("./celebrate-LPPESpMk.js"), __vite__mapDeps([41,42,1,2,3,36,11,7,43,44,14,12,15,25,45,31,32,33,46,47,48,49,37,38,35,39,50,51,52,53,54,55,56,57,58,59,60]), import.meta.url)).celebrate({
				kind: "chest",
				kicker: snt("sn.ten"),
				title: snt("sn.chestT", { n: night.n }),
				sub: snt("sn.chestSub")
			}, b, night.light);
		} finally {
			claimGoal(nightClaimId(year, night.n), night.light);
			repaint();
		}
	});
	return h("div", { class: `sn-quest${night.odd ? " odd" : ""}${night.done ? " done" : ""}` }, h("div", { class: "sn-quest-h" }, h("div", {}, h("span", { class: "sn-qk" }, h("span", { class: "sn-kicker" }, snt("sn.tonight"))), h("b", {}, snt("sn.night", { n: night.n })), night.odd ? h("span", { class: "sn-odd" }, `★ ${snt("sn.odd")}`) : "", h("span", { class: "sn-xp" }, night.odd ? snt("sn.xp2") : snt("sn.xp15"))), box), h("ul", { class: "sn-parts" }, ...night.parts.map((p) => {
		const met = p.have >= p.need;
		const txt = snt(`sn.q.${p.k}`, { n: p.need });
		return h("li", { class: met ? "met" : "" }, h("span", { class: "sn-pt" }, h("i", { "aria-hidden": "true" }, met ? "✓" : ""), txt), p.need > 1 ? h("span", {
			class: "sn-bar",
			role: "progressbar",
			"aria-valuemin": "0",
			"aria-valuemax": String(p.need),
			"aria-valuenow": String(p.have),
			"aria-label": txt
		}, h("span", { style: `width:${Math.round(p.have / p.need * 100)}%` })) : "", p.need > 1 ? h("small", {}, `${p.have}/${p.need}`) : "", met ? "" : h("button", {
			class: "sn-go",
			type: "button",
			onclick: () => {
				haptic(10);
				TASK_GO[p.k]();
			}
		}, snt("sn.go")));
	})));
}
function lastTenSection(st, repaint) {
	const t10 = lastTen();
	const soon = st.phase === "soon" || st.phase === "open" && !t10.tonight;
	const nights = t10.nights.filter((x) => x.n <= t10.length);
	const tonight = nights.find((x) => x.when === "now");
	const row = h("div", {
		class: "sn-nights",
		role: "list"
	}, ...nights.map((x) => {
		const state = x.done ? "kept" : x.when === "now" ? "now" : x.when === "past" ? "gone" : "soon";
		const sr = [
			snt("sn.night", { n: x.n }),
			x.odd ? snt("sn.odd") : "",
			state === "kept" ? snt("sn.kept") : state === "gone" ? snt("sn.missed") : ""
		].filter(Boolean).join(" · ");
		return h("span", {
			class: `sn-ln ${state}${x.odd ? " odd" : ""}`,
			role: "listitem",
			"aria-label": sr
		});
	}));
	row.querySelectorAll(".sn-ln").forEach((e, i) => {
		e.innerHTML = LANTERN(nights[i].n, nights[i].odd);
	});
	const qadr = ownsPiece("bg:12");
	return h("section", { class: `sn-sec sn-ten${soon ? " soon" : ""}` }, h("div", { class: "sn-sec-h" }, h("h2", {}, snt("sn.ten")), soon ? lockPill(snt("sn.tenSoon")) : ""), h("p", { class: "sn-sub" }, snt("sn.tenSub")), row, tonight ? questCard(tonight, t10.year, repaint) : "", h("p", { class: "sn-note" }, soon ? snt("sn.qadrGoal", { n: 5 }) : `${snt("sn.keptN", { n: t10.kept })} · ${qadr ? snt("sn.qadrHave") : snt("sn.qadrGoal", { n: 5 })}`));
}
var REMIND = "seasonRemind";
var remindOn = () => {
	try {
		return localStorage.getItem(REMIND) === "1";
	} catch {
		return false;
	}
};
async function showSeason(screen) {
	let stopHero = () => {};
	const paint = () => {
		stopHero();
		const st = seasonState();
		const hero = seasonHero(st);
		stopHero = hero.stop;
		const open = st.phase !== "soon";
		const remind = isNative() && st.phase === "soon" ? h("button", {
			class: `sn-btn${remindOn() ? " done" : ""}`,
			disabled: remindOn(),
			onclick: async () => {
				const { scheduleSeasonReminders } = await __vitePreload(async () => {
					const { scheduleSeasonReminders } = await import("./seasonCard-DARkeg3t.js");
					return { scheduleSeasonReminders };
				}, __vite__mapDeps([61,62,63,2,12,44,14,15,1,11,25,7,3,16,64,65,66,67]), import.meta.url);
				try {
					localStorage.setItem(REMIND, "1");
				} catch {}
				await scheduleSeasonReminders();
				toast(snt("sn.remindSet"));
				paint();
			}
		}, remindOn() ? snt("sn.reminded") : snt("sn.remind")) : "";
		screen.replaceChildren(h("div", { class: "sn" }, h("header", { class: "sn-top" }, h("button", {
			class: "icon-btn sn-back back-btn",
			"aria-label": snt("sn.back"),
			onclick: () => {
				if (history.length > 1) history.back();
				else location.hash = "#/me";
			}
		}, icon("back", 22)), h("span", {}, snt("sn.title"))), hero.node, remind, h("section", { class: "sn-sec" }, h("div", { class: "sn-sec-h" }, h("h2", {}, snt("sn.cast"))), h("p", { class: "sn-sub" }, open ? snt("sn.castLive") : snt("sn.castSub")), h("div", { class: "sn-cast" }, ...CAST.map((c) => castCard(c, open))), open ? h("a", {
			class: "sn-btn ghost",
			href: "#/me/room"
		}, snt("sn.dress")) : ""), lastTenSection(st, paint), khatmSection(st, paint), rewardsSection(st)));
	};
	paint();
	let dirty = false, timer = 0;
	const later = () => {
		dirty = true;
		if (timer) return;
		timer = window.setTimeout(() => {
			timer = 0;
			if (!dirty || !screen.isConnected || document.querySelector("dialog[open]")) return;
			dirty = false;
			const y = scrollY;
			paint();
			scrollTo(0, y);
		}, 500);
	};
	const evs = ["journey-changed", "readlog-changed"];
	window.addEventListener("ramadan-changed", paint);
	for (const e of evs) window.addEventListener(e, later);
	document.addEventListener("close", later, true);
	return () => {
		stopHero();
		clearTimeout(timer);
		window.removeEventListener("ramadan-changed", paint);
		for (const e of evs) window.removeEventListener(e, later);
		document.removeEventListener("close", later, true);
	};
}
/** The first-day teaser (once): the sky, the countdown, the four new characters, and a way in. */
function openSeasonTeaser() {
	const st = seasonState();
	const hero = seasonHero(st, true);
	const d = h("dialog", {
		class: "sn-tease",
		"aria-label": snt("sn.teaseTitle")
	}, hero.node, h("div", { class: "sn-tease-body" }, h("span", { class: "sn-kicker" }, snt("sn.teaseKicker")), h("h2", {}, snt("sn.teaseTitle")), h("p", {}, snt("sn.teaseSub")), h("div", { class: "sn-cast small" }, ...CAST.map((c) => castCard(c, st.phase !== "soon", true))), h("a", {
		class: "sn-btn",
		href: "#/season",
		autofocus: true,
		onclick: () => d.close()
	}, snt("sn.see")), h("button", {
		class: "sn-later",
		onclick: () => d.close()
	}, snt("sn.later"))));
	d.addEventListener("close", () => {
		hero.stop();
		d.remove();
	});
	d.addEventListener("cancel", () => d.close());
	document.body.append(d);
	d.showModal();
}
//#endregion
export { openSeasonTeaser, showSeason };
