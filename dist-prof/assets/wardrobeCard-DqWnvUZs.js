const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./celebrate-LPPESpMk.js","./celebrate-BWXqjiGI.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./dom-DKhyu8gd.js","./theme-k6MlSVrf.js","./dist-5ubE-ycm.js","./prefs-Dousdwez.js","./badges-z1i7X8Bw.js","./auth-DVcxtb_2.js","./config-CTbKjme1.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./journey-DH50JNp1.js","./badges-1NrKG80W.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./rig-DinEcAO4.js","./actor-CKGU5Uxr.js","./figure-DfeiMjwb.js","./actor-GfJUNNEW.css","./flat-G2nwEkfk.js","./roomHQ-aNJMU2Yd.js","./chest-BTJAliGK.js","./chest-Bj_KfdK1.css","./badge-vC6k9b-a.js","./offscreen-DBRBPcqs.js","./hifzBadge-CJFELdWd.js","./flame-KPLhSS4M.js","./flatFireCore-GQkK2sUz.js","./sparks-DhqDqWPz.js","./flare-CURCBox0.js","./moments-C6Di4vpj.js","./fps-CSlqGfIj.js","./celebrate-CH1BvB1y.css","./cel-DOWREmse.css"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h } from "./dom-DKhyu8gd.js";
import { C as wearing, b as parse, f as bustMarkup, l as WARDROBE, m as figureSvg, t as BG } from "./figure-DfeiMjwb.js";
import { n as grantPiece, t as earnedPieces } from "./wardrobe-s-Wc8i5V.js";
import { t as rt } from "./ranks-BuLb7hfF.js";
import { o as myFigureCode } from "./actor-CKGU5Uxr.js";
import { t as chest } from "./chest-BTJAliGK.js";
//#region src/ui/wardrobeCard.ts
var WEIGHT = {
	cute: 10,
	rare: 30,
	epic: 60,
	legendary: 120
};
/** A piece shown on the user's character (or the default one), in a disc. */
function pieceArt(id, size = 60) {
	const s = h("span", {
		class: "wd-piece",
		"aria-hidden": "true"
	});
	const f = wearing(parse(myFigureCode()), id);
	const slot = id.split(":")[0];
	s.innerHTML = slot === "bg" || slot === "glasses" ? `<svg viewBox="1 1 38 38" width="${size}" height="${size}">${bustMarkup(f, 18)}</svg>` : `<span style="display:grid;place-items:end center;width:${size}px;height:${size}px;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 35% 30%,${BG[f.bg][0]},${BG[f.bg][1]})">${figureSvg(f, {
		size: Math.round(size * .66),
		still: true
	})}</span>`;
	return s;
}
/** The waiting card, or null when nothing new was earned. */
function wardrobeCard(onDone) {
	const ids = earnedPieces();
	if (!ids.length) return null;
	const best = ids.reduce((m, id) => Math.max(m, WEIGHT[WARDROBE[id].r]), 0);
	const open = async (from) => {
		const loot = ids.map((id) => {
			const [slot, v] = id.split(":");
			return {
				kind: "item",
				art: pieceArt(id, 56),
				label: `${rt(`fb.${slot}.${v}`)} · ${rt(`fb.r.${WARDROBE[id].r}`)}`,
				rare: WARDROBE[id].r === "epic" || WARDROBE[id].r === "legendary"
			};
		});
		for (const id of ids) grantPiece(id);
		const { celebrate } = await __vitePreload(async () => {
			const { celebrate } = await import("./celebrate-LPPESpMk.js");
			return { celebrate };
		}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36]), import.meta.url);
		await celebrate({
			kind: "chest",
			kicker: rt("fb.newKicker"),
			title: rt("fb.newTitle"),
			sub: rt(`fb.how.${WARDROBE[ids[0]].how}`),
			loot
		}, from, best);
		card.remove();
		onDone();
	};
	const card = h("section", { class: "me-card wd-card" }, chest(best, "ready", rt("fb.newTitle"), (el) => void open(el)), h("div", { class: "wd-txt" }, h("b", {}, rt("fb.newTitle")), h("p", { class: "muted small" }, ids.length > 1 ? rt("fb.newSub", { n: ids.length }) : rt("fb.newSub1"))), h("span", { class: "wd-peek" }, ...ids.slice(0, 3).map((id) => pieceArt(id, 40))));
	return card;
}
//#endregion
export { wardrobeCard as n, pieceArt as t };
