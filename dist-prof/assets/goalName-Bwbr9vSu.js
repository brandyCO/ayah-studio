import { _ as t } from "./i18n-BgKUMknB.js";
import { r as DHIKR } from "./goals-BgaaXTVt.js";
//#region src/ui/goalName.ts
var goalText = (kind, n) => t(n === 1 && [
	"pages",
	"memorise",
	"reels",
	"surahs",
	"duas",
	"nights",
	"lessons"
].includes(kind) ? `goal.${kind}1` : `goal.${kind}`, { n });
var goalLabel = (g) => g.kind === "dhikr" ? t(DHIKR.find((x) => x.id === g.dhikr).key) : g.kind === "custom" ? g.custom.name : g.kind === "adhkar" ? t(g.period === "m" ? "goal.adhkarM" : "goal.adhkar") : goalText(g.kind, g.target);
//#endregion
export { goalText as n, goalLabel as t };
