const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./esm-CwcgSppw.js","./preload-helper-pLTTlFDv.js","./dist-5ubE-ycm.js","./synapse-DhWU51FR.js","./definitions-bBBrw93C.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { u as toast } from "./dom-DKhyu8gd.js";
import { c as shareFile, d as shareableLink, i as isNative } from "./native-CXvNFce-.js";
import { W as streak } from "./journey-DH50JNp1.js";
import { P as prizeWins } from "./garden-gyDagufg.js";
import { b as parse, d as bgDeco, l as WARDROBE, m as figureSvg, t as BG } from "./figure-DfeiMjwb.js";
import { i as ownsPiece } from "./wardrobe-s-Wc8i5V.js";
import { t as rt } from "./ranks-BuLb7hfF.js";
//#region src/ui/charCard.ts
var W = 1080;
var H = 1350;
function img(svg, w, h) {
	const s = svg.replace("<svg ", `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `);
	const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}`;
	return new Promise((ok, no) => {
		const i = new Image();
		i.onload = () => ok(i);
		i.onerror = no;
		i.src = url;
	});
}
function round(g, x, y, w, h, r) {
	g.beginPath();
	g.moveTo(x + r, y);
	g.arcTo(x + w, y, x + w, y + h, r);
	g.arcTo(x + w, y + h, x, y + h, r);
	g.arcTo(x, y + h, x, y, r);
	g.arcTo(x, y, x + w, y, r);
	g.closePath();
}
async function charCanvas(code) {
	const f = parse(code);
	const c = document.createElement("canvas");
	c.width = W;
	c.height = H;
	const g = c.getContext("2d");
	await document.fonts?.load("900 64px Nunito").catch(() => {});
	const [b0, b1] = BG[f.bg];
	const bg = g.createLinearGradient(0, 0, 0, H);
	bg.addColorStop(0, b1);
	bg.addColorStop(1, b0);
	g.fillStyle = bg;
	g.fillRect(0, 0, W, H);
	const deco = bgDeco(f.bg, 20, 20, 20);
	if (deco) g.drawImage(await img(`<svg viewBox="0 0 40 40">${deco}</svg>`, W, W), 0, 120, W, W);
	const glow = g.createRadialGradient(W / 2, 640, 40, W / 2, 640, 520);
	glow.addColorStop(0, "rgba(255,255,255,.35)");
	glow.addColorStop(1, "rgba(255,255,255,0)");
	g.fillStyle = glow;
	g.fillRect(0, 0, W, H);
	const fig = figureSvg(f, {
		still: true,
		cheer: true
	});
	g.drawImage(await img(fig, 640, 838), 220, 230, 640, 838);
	const font = (w, px) => `${w} ${px}px Nunito, system-ui, sans-serif`;
	g.textAlign = "center";
	g.fillStyle = "rgba(255,255,255,.85)";
	g.font = font(800, 40);
	g.fillText("Ayah Studio", W / 2, 96);
	g.fillStyle = "#fff";
	g.font = font(900, 70);
	g.fillText(rt("cc.kicker"), W / 2, 180);
	const best = Math.max(streak().best, streak().days);
	const pieces = Object.keys(WARDROBE).filter((id) => ownsPiece(id)).length;
	const cups = prizeWins().length;
	const tiles = [
		[
			best,
			rt("cc.streak", { n: best }),
			"#ff7a3d"
		],
		[
			pieces,
			rt("cc.pieces", { n: pieces }),
			"#7b5ce0"
		],
		[
			cups,
			rt("cc.cups", { n: cups }),
			"#d99a14"
		]
	].filter(([v]) => v > 0);
	const tw = 300, x0 = (W - (tw * tiles.length + 24 * (tiles.length - 1))) / 2, y = 1090;
	tiles.forEach(([, label, col], i) => {
		const x = x0 + i * 324;
		g.fillStyle = "rgba(0,0,0,.18)";
		round(g, x, 1098, tw, 100, 30);
		g.fill();
		g.fillStyle = "#fff";
		round(g, x, y, tw, 100, 30);
		g.fill();
		g.fillStyle = col;
		g.font = font(900, 34);
		g.fillText(label, x + tw / 2, 1152, 276);
	});
	g.fillStyle = "#fff";
	g.font = font(900, 42);
	g.fillText(rt("cc.cta"), W / 2, 1290);
	return c;
}
async function shareCharCard(code) {
	try {
		const c = await charCanvas(code);
		const blob = await new Promise((ok, no) => c.toBlob((b) => b ? ok(b) : no(/* @__PURE__ */ new Error("no image")), "image/png"));
		const name = "ayah-studio-character.png";
		const text = `${rt("cc.text")} ${shareableLink("#/ranks")}`;
		if (isNative()) {
			const { Filesystem, Directory } = await __vitePreload(async () => {
				const { Filesystem, Directory } = await import("./esm-CwcgSppw.js");
				return {
					Filesystem,
					Directory
				};
			}, __vite__mapDeps([0,1,2,3,4]), import.meta.url);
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
			await shareFile(uri, rt("room.share"), text);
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
		toast(rt("cc.saved"));
	} catch (e) {
		if (e.name !== "AbortError") toast(e.message);
	}
}
//#endregion
export { charCanvas, shareCharCard };
