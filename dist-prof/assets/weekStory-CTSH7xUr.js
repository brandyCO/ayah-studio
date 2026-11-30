const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./xp-BOyuWyKB.js","./xp-BAT43tP9.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./auth-Bz6Wbz7k.js","./auth-DVcxtb_2.js","./config-CTbKjme1.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./dist-5ubE-ycm.js","./ranks-DN_udw2X.js","./ranks-LCPRA48y.js","./journey-DH50JNp1.js","./prefs-Dousdwez.js","./rankDay-DEGU64ki.js","./garden-gyDagufg.js","./fireDays-D506bqjm.js","./esm-CwcgSppw.js","./synapse-DhWU51FR.js","./definitions-bBBrw93C.js"])))=>i.map(i=>d[i]);
import { f as locale } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { u as toast } from "./dom-DKhyu8gd.js";
import { c as shareFile, d as shareableLink, i as isNative } from "./native-CXvNFce-.js";
import { W as streak, o as addDays, p as allDays } from "./journey-DH50JNp1.js";
import { a as rankDay, i as maghribOf, o as rankWeek, u as weekTotals } from "./rankDay-DEGU64ki.js";
import { b as parse, m as figureSvg } from "./figure-DfeiMjwb.js";
import { t as fe } from "./front-BN6Y0dwF.js";
import { o as myFigureCode } from "./actor-CKGU5Uxr.js";
import { n as drawFire } from "./flatFireCore-GQkK2sUz.js";
import { r as themeFire } from "./flatFire-CCAeMgeO.js";
//#region src/ui/weekStory.ts
var W = 1080;
var H = 1920;
var parseKey = (k) => {
	const [y, m, d] = k.split("-").map(Number);
	return new Date(y, m - 1, d);
};
/** The week to show: on the Islamic Saturday and Sunday (from Friday Maghrib) the week that just ended, else this one so far. */
function storyWeek(now = /* @__PURE__ */ new Date()) {
	const k = rankDay(now);
	const wd = parseKey(k).getDay();
	const ended = wd === 6 || wd === 0;
	const at = ended ? /* @__PURE__ */ new Date(maghribOf(addDays(rankWeek(k), -1)).getTime() - 6e4) : now;
	const w = weekTotals(at);
	return {
		week: w.week,
		end: rankDay(at),
		tot: w.tot,
		ended
	};
}
var any = (t) => t.pages + t.listen + t.adhkar + t.surahs + t.lessons + t.dhikr > 0;
/** Me's card: from Friday Maghrib through Sunday, when the week had something in it, until shared or closed. */
function storyDue(now = /* @__PURE__ */ new Date()) {
	const w = storyWeek(now);
	if (!w.ended || !any(w.tot)) return false;
	try {
		return localStorage.getItem("weekStorySeen") !== w.week;
	} catch {
		return false;
	}
}
var storySeen = () => {
	try {
		localStorage.setItem("weekStorySeen", storyWeek().week);
	} catch {}
};
function round(g, x, y, w, h, r) {
	g.beginPath();
	g.moveTo(x + r, y);
	g.arcTo(x + w, y, x + w, y + h, r);
	g.arcTo(x + w, y + h, x, y + h, r);
	g.arcTo(x, y + h, x, y, r);
	g.arcTo(x, y, x + w, y, r);
	g.closePath();
}
var img = (svg) => new Promise((ok, no) => {
	const i = new Image();
	i.onload = () => ok(i);
	i.onerror = no;
	i.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
});
async function storyCanvas(now = /* @__PURE__ */ new Date()) {
	const w = storyWeek(now);
	const c = document.createElement("canvas");
	c.width = W;
	c.height = H;
	const g = c.getContext("2d");
	await document.fonts?.load("900 64px Nunito").catch(() => {});
	const font = (wt, px) => `${wt} ${px}px Nunito, system-ui, sans-serif`;
	const bg = g.createLinearGradient(0, 0, 0, H);
	bg.addColorStop(0, "#12153d");
	bg.addColorStop(.42, "#3b2f86");
	bg.addColorStop(.78, "#a8568a");
	bg.addColorStop(1, "#f4a06b");
	g.fillStyle = bg;
	g.fillRect(0, 0, W, H);
	let seed = 11;
	const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
	g.fillStyle = "#fff";
	for (let i = 0; i < 70; i++) {
		g.globalAlpha = .2 + rnd() * .65;
		g.beginPath();
		g.arc(rnd() * W, rnd() * 900, 1.4 + rnd() * 2.6, 0, Math.PI * 2);
		g.fill();
	}
	g.globalAlpha = 1;
	const halo = g.createRadialGradient(900, 560, 30, 900, 560, 130);
	halo.addColorStop(0, "rgba(255,225,160,.45)");
	halo.addColorStop(1, "rgba(255,225,160,0)");
	g.fillStyle = halo;
	g.fillRect(760, 420, 280, 280);
	g.save();
	g.fillStyle = "#ffe9b0";
	g.beginPath();
	g.rect(0, 0, W, H);
	g.arc(924, 540, 44, 0, Math.PI * 2);
	g.clip("evenodd");
	g.beginPath();
	g.arc(900, 560, 50, 0, Math.PI * 2);
	g.fill();
	g.restore();
	g.textAlign = "center";
	g.fillStyle = "rgba(255,255,255,.75)";
	g.font = font(800, 38);
	g.fillText(fe("ws.brand"), W / 2, 300);
	g.fillStyle = "#fff";
	g.font = font(900, 76);
	g.fillText(fe("ws.title"), W / 2, 390);
	const fmt = new Intl.DateTimeFormat(locale(), {
		day: "numeric",
		month: "short"
	});
	g.fillStyle = "rgba(255,255,255,.7)";
	g.font = font(700, 36);
	g.fillText(`${fmt.format(parseKey(w.week))} – ${fmt.format(parseKey(w.end))}`, W / 2, 446);
	const glow = g.createRadialGradient(W / 2, 740, 30, W / 2, 740, 400);
	glow.addColorStop(0, "rgba(255,236,190,.55)");
	glow.addColorStop(1, "rgba(255,236,190,0)");
	g.fillStyle = glow;
	g.fillRect(0, 340, W, 800);
	const days = streak().days;
	const fig = parse(myFigureCode() ?? "");
	const flameAt = (x, y, k) => {
		g.save();
		g.translate(x, y);
		g.scale(k, k);
		drawFire(g, 0, 0, {
			w: 40,
			h: 104,
			lean: 5.5,
			bump: 31,
			sq: 1
		}, themeFire(), 1);
		g.restore();
	};
	if (fig) {
		const s = figureSvg(fig, {
			still: true,
			cheer: true
		}).replace("<svg ", "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"400\" height=\"523\" ");
		const { levelOf, myXp, lookBand } = await __vitePreload(async () => {
			const { levelOf, myXp, lookBand } = await import("./xp-BOyuWyKB.js");
			return {
				levelOf,
				myXp,
				lookBand
			};
		}, __vite__mapDeps([0,1,2,3]), import.meta.url);
		const xp = myXp(), band = xp > 0 ? lookBand(levelOf(xp)) : 0;
		if (band) {
			const gold = band >= 6;
			const pool = g.createRadialGradient(W / 2 - 100, 975, 10, W / 2 - 100, 975, 150 + band * 18);
			pool.addColorStop(0, gold ? "rgba(255,214,120,.85)" : "rgba(255,244,214,.7)");
			pool.addColorStop(1, "rgba(255,236,190,0)");
			g.save();
			g.translate(0, 975);
			g.scale(1, .32);
			g.translate(0, -975);
			g.fillStyle = pool;
			g.fillRect(W / 2 - 400, 600, 600, 750);
			g.restore();
		}
		g.drawImage(await img(s), W / 2 - 300, 470, 400, 523);
		if (xp > 0) {
			const lv = fe("cb.level", { n: levelOf(xp) });
			g.font = font(900, 30);
			const pw = g.measureText(lv).width + 44;
			g.fillStyle = band >= 6 ? "#e8b53c" : "rgba(255,255,255,.92)";
			g.beginPath();
			g.roundRect(W / 2 - 100 - pw / 2, 966, pw, 46, 23);
			g.fill();
			g.fillStyle = band >= 6 ? "#3a2500" : "#3b2a6b";
			g.fillText(lv, W / 2 - 100, 999);
		}
		if (days > 0) {
			flameAt(750, 840, 2);
			g.fillStyle = "#fff";
			g.font = font(900, 92);
			g.fillText(String(days), 750, 940);
			g.font = font(800, 32);
			g.fillStyle = "rgba(255,255,255,.85)";
			g.fillText(fe("ws.streak"), 750, 984);
		}
	} else {
		flameAt(W / 2, 830, 3.2);
		if (days > 0) {
			g.fillStyle = "#fff";
			g.font = font(900, 120);
			g.fillText(String(days), W / 2, 950);
			g.font = font(800, 36);
			g.fillStyle = "rgba(255,255,255,.85)";
			g.fillText(fe("ws.streak"), W / 2, 994);
		}
	}
	const t = w.tot;
	const tiles = [
		[
			t.pages,
			"ws.pages",
			"#12a594"
		],
		[
			Math.floor(t.listen / 60),
			"ws.listen",
			"#2f7fd6"
		],
		[
			t.adhkar,
			"ws.adhkar",
			"#6c5ce7"
		],
		[
			t.surahs,
			"ws.surahs",
			"#0b8a7a"
		],
		[
			t.lessons,
			"ws.lessons",
			"#4caf2a"
		],
		[
			t.dhikr,
			"ws.dhikr",
			"#ff6b4a"
		]
	].filter(([v]) => v > 0).slice(0, 4);
	const tw = 450, th = 170, gap = 24;
	const rows = Math.ceil(tiles.length / 2);
	const y0 = 1030;
	tiles.forEach(([n, key, col], i) => {
		const r = Math.floor(i / 2), inRow = Math.min(2, tiles.length - r * 2), ci = i % 2;
		const x = (W - (tw * inRow + gap * (inRow - 1))) / 2 + ci * 474, y = y0 + r * 194;
		g.fillStyle = "rgba(0,0,0,.2)";
		round(g, x, y + 10, tw, th, 40);
		g.fill();
		g.fillStyle = "#fff";
		round(g, x, y, tw, th, 40);
		g.fill();
		g.fillStyle = col;
		g.font = font(900, 80);
		g.fillText(n.toLocaleString(locale()), x + tw / 2, y + 94);
		g.fillStyle = "#55546a";
		g.font = font(800, 33);
		g.fillText(fe(key), x + tw / 2, y + 142);
	});
	const dy = y0 + rows * 194 + 20;
	const all = allDays();
	const dayFmt = new Intl.DateTimeFormat(locale(), { weekday: "narrow" });
	const fri = parseKey(w.week).getDay() === 6 ? addDays(w.week, 6) : addDays(w.week, (5 - parseKey(w.week).getDay() + 7) % 7);
	for (let i = 0; i < 7; i++) {
		const k = addDays(fri, i - 6);
		const lit = !!all[k]?.f;
		const x = W / 2 + (i - 3) * 118;
		g.beginPath();
		g.arc(x, dy + 44, 42, 0, Math.PI * 2);
		g.fillStyle = lit ? "#ffc94a" : "rgba(255,255,255,.16)";
		g.fill();
		if (lit) {
			g.strokeStyle = "#7a4a00";
			g.lineWidth = 9;
			g.lineCap = "round";
			g.lineJoin = "round";
			g.beginPath();
			g.moveTo(x - 18, dy + 46);
			g.lineTo(x - 5, dy + 59);
			g.lineTo(x + 19, dy + 31);
			g.stroke();
		}
		g.fillStyle = "rgba(255,255,255,.85)";
		g.font = font(800, 30);
		g.fillText(dayFmt.format(parseKey(k)), x, dy + 124);
	}
	g.fillStyle = "#fff";
	g.font = font(900, 44);
	g.fillText(fe("ws.cta"), W / 2, dy + 210);
	return c;
}
/** Signed in: your friend invite link (a new friend joining with it gives you both Light), else the app's link. */
async function storyLink() {
	try {
		const { account } = await __vitePreload(async () => {
			const { account } = await import("./auth-Bz6Wbz7k.js");
			return { account };
		}, __vite__mapDeps([4,5,3,6,7,8,2,9]), import.meta.url);
		if (account()) {
			const { friendInvite, friendInviteLink } = await __vitePreload(async () => {
				const { friendInvite, friendInviteLink } = await import("./ranks-DN_udw2X.js");
				return {
					friendInvite,
					friendInviteLink
				};
			}, __vite__mapDeps([10,11,2,3,7,8,9,6,5,12,13,14,15,16,1]), import.meta.url);
			return friendInviteLink(await friendInvite());
		}
	} catch {}
	return shareableLink("#/");
}
/** Shares the card (Android share sheet, Web Share with files, else a download and the text copied). */
async function shareStory() {
	try {
		const c = await storyCanvas();
		const blob = await new Promise((ok, no) => c.toBlob((b) => b ? ok(b) : no(/* @__PURE__ */ new Error("no image")), "image/png"));
		const name = `ayah-studio-my-week-${storyWeek().week}.png`;
		const text = `${fe("ws.text")} ${await storyLink()}`;
		storySeen();
		if (isNative()) {
			const { Filesystem, Directory } = await __vitePreload(async () => {
				const { Filesystem, Directory } = await import("./esm-CwcgSppw.js");
				return {
					Filesystem,
					Directory
				};
			}, __vite__mapDeps([17,3,9,18,19]), import.meta.url);
			const data = await new Promise((ok) => {
				const r = new FileReader();
				r.onload = () => ok(String(r.result).split(",")[1]);
				r.readAsDataURL(blob);
			});
			const { uri } = await Filesystem.writeFile({
				directory: Directory.Cache,
				path: name,
				data
			});
			await shareFile(uri, fe("ws.share"), text);
			return;
		}
		const file = new File([blob], name, { type: "image/png" });
		if (navigator.canShare?.({ files: [file] })) {
			await navigator.share({
				files: [file],
				text
			});
			return;
		}
		const a = document.createElement("a");
		a.href = URL.createObjectURL(blob);
		a.download = name;
		a.click();
		setTimeout(() => URL.revokeObjectURL(a.href), 4e3);
		try {
			await navigator.clipboard.writeText(text);
		} catch {}
		toast(fe("ws.saved"));
	} catch (e) {
		if (e.name !== "AbortError") toast(e.message);
	}
}
//#endregion
export { shareStory, storyDue, storySeen };
