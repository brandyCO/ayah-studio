import { b as tr, l as lang } from "./i18n-BgKUMknB.js";
//#region src/data/xp.ts
var MAX_LEVEL = 50;
var levelOf = (xp) => Math.min(50, Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1);
/** XP at which level `l` starts. */
var levelStart = (l) => 100 * (Math.max(1, l) - 1) ** 2;
/** How far into the current level (0–1), and the XP still needed for the next. */
function levelProgress(xp) {
	const level = levelOf(xp);
	if (level >= 50) return {
		level,
		p: 1,
		need: 0
	};
	const a = levelStart(level), b = levelStart(level + 1);
	return {
		level,
		p: (xp - a) / (b - a),
		need: b - xp
	};
}
/** The look band a level gives the character: 0 plain … 6 radiant (levelLook.ts). */
var lookBand = (level) => level >= 50 ? 6 : level >= 40 ? 5 : level >= 30 ? 4 : level >= 20 ? 3 : level >= 10 ? 2 : level >= 5 ? 1 : 0;
var myXp = () => {
	try {
		return Math.max(0, Number(localStorage.getItem("rankXp")) || 0);
	} catch {
		return 0;
	}
};
var setMyXp = (xp) => {
	try {
		localStorage.setItem("rankXp", String(Math.max(0, xp | 0)));
	} catch {}
};
/** "Lv 12" / "م 12" (short) or "Level 12" / "المستوى 12". */
var levelLabel = (l, short = false) => lang() === "ar" ? short ? `م ${l}` : `المستوى ${l}` : (tr("extra", short ? "xp.lv" : "xp.level") ?? (short ? "Lv {n}" : "Level {n}")).replace("{n}", String(l));
//#endregion
export { levelStart as a, setMyXp as c, levelProgress as i, levelLabel as n, lookBand as o, levelOf as r, myXp as s, MAX_LEVEL as t };
