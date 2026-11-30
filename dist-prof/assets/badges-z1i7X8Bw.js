import { t as account } from "./auth-DVcxtb_2.js";
import { K as totals, O as lifetime, S as earnedBadges, W as streak, m as badgeClaimed, x as earnBadges } from "./journey-DH50JNp1.js";
//#region src/data/badges.ts
var TIERS = [
	"bronze",
	"silver",
	"gold",
	"platinum",
	"diamond"
];
var json = (k) => {
	try {
		return JSON.parse(localStorage.getItem(k) ?? "null");
	} catch {
		return null;
	}
};
var life = (k) => () => lifetime()[k] ?? 0;
var tot = (k) => () => totals()[k];
/** Learn: full-grown trees (the garden, synced as account data). */
var trees = () => Object.values(json("garden")?.trees ?? {}).filter((t) => t?.full).length;
/** Page memory: pages held strong now (box ≥ 4 and revised within its interval, as `level()` counts it). */
var DAYS = [
	1,
	2,
	4,
	8,
	16,
	30
];
var strong = () => {
	const now = Date.now();
	return Object.values(json("pageStrength") ?? {}).filter((r) => {
		if (!r || !(r.b > 0)) return false;
		const days = DAYS[Math.max(0, r.b - 1)], since = (now - r.at) / 864e5;
		return r.b / 6 * (since <= days ? 1 : Math.max(.2, 1 - (since - days) / (2 * days))) >= .6;
	}).length;
};
/** Ranks, from the answers kept on this device (src/together/ranks.ts `rankCache`). */
var ranks = () => {
	const c = json("rankCache");
	return c && c.who === account()?.id ? c.v ?? {} : {};
};
var prizes = () => Array.isArray(ranks().prizes) ? ranks().prizes : [];
/** Highest league reached (1 Star … 4 Sun), and 5 once a week was won in Sun. */
var league = () => prizes().some((p) => p.place === 1 && p.tier === 4) ? 5 : Math.max(0, ranks().status?.bestTier ?? 0, ...prizes().map((p) => p.tier));
var top3 = () => prizes().filter((p) => p.place).length;
var wins = () => Math.max(ranks().status?.wins ?? 0, prizes().filter((p) => p.place === 1).length);
var BADGES = [
	[
		"streak",
		"flame",
		"read",
		() => streak().best,
		[
			7,
			30,
			100,
			180,
			365
		]
	],
	[
		"pages",
		"page",
		"read",
		tot("pages"),
		[
			10,
			100,
			604,
			2e3,
			6040
		]
	],
	[
		"surahs",
		"book",
		"read",
		tot("surahs"),
		[
			1,
			10,
			30,
			60,
			114
		]
	],
	[
		"juz",
		"juz",
		"read",
		tot("juz"),
		[
			1,
			5,
			10,
			20,
			30
		]
	],
	[
		"kahf",
		"cave",
		"read",
		life("kf"),
		[
			1,
			4,
			12,
			26,
			52
		]
	],
	[
		"listen",
		"listen",
		"listen",
		() => Math.floor(totals().listen / 3600),
		[
			1,
			10,
			50,
			200,
			500
		]
	],
	[
		"lessons",
		"target",
		"learn",
		life("ls"),
		[
			1,
			25,
			100,
			300,
			1e3
		]
	],
	[
		"memo",
		"heart",
		"learn",
		tot("memorised"),
		[
			10,
			100,
			500,
			1500,
			6236
		]
	],
	[
		"trees",
		"tree",
		"learn",
		trees,
		[
			1,
			5,
			15,
			38,
			114
		]
	],
	[
		"water",
		"drop",
		"learn",
		life("wa"),
		[
			5,
			25,
			100,
			300,
			1e3
		]
	],
	[
		"strong",
		"layers",
		"learn",
		strong,
		[
			1,
			10,
			50,
			200,
			604
		]
	],
	[
		"dhikr",
		"beads",
		"dua",
		tot("dhikr"),
		[
			1e3,
			1e4,
			5e4,
			1e5,
			5e5
		]
	],
	[
		"adhkar",
		"sun",
		"dua",
		life("ad"),
		[
			7,
			30,
			100,
			365,
			1e3
		]
	],
	[
		"lanterns",
		"lantern",
		"dua",
		life("lt"),
		[
			10,
			100,
			500,
			1500,
			5e3
		]
	],
	[
		"nights",
		"moon",
		"dua",
		life("nt"),
		[
			7,
			30,
			100,
			180,
			365
		]
	],
	[
		"fullday",
		"mushaf",
		"dua",
		life("fd"),
		[
			1,
			7,
			30,
			100,
			365
		]
	],
	[
		"goals",
		"calendar",
		"goals",
		life("gd"),
		[
			7,
			30,
			100,
			180,
			365
		]
	],
	[
		"weeks",
		"flag",
		"goals",
		life("gw"),
		[
			1,
			4,
			12,
			26,
			52
		]
	],
	[
		"league",
		"shield",
		"ranks",
		league,
		[
			1,
			2,
			3,
			4,
			5
		]
	],
	[
		"top3",
		"trophy",
		"ranks",
		top3,
		[
			1,
			3,
			10,
			25,
			50
		]
	],
	[
		"wins",
		"crown",
		"ranks",
		wins,
		[
			1,
			2,
			5,
			10,
			25
		]
	],
	[
		"reels",
		"reel",
		"create",
		tot("reels"),
		[
			1,
			10,
			50,
			150,
			500
		]
	],
	[
		"shares",
		"share",
		"create",
		tot("shares"),
		[
			1,
			10,
			50,
			150,
			500
		]
	]
].flatMap(([fam, icon, group, have, needs]) => needs.map((need, step) => ({
	id: `${fam}-${step}`,
	fam,
	tier: TIERS[step],
	step,
	icon,
	group,
	need,
	have
})));
/** The badge's reward was claimed. */
var badgeDone = (id) => badgeClaimed(id);
function badgeStates() {
	const got = earnedBadges();
	const memo = /* @__PURE__ */ new Map();
	return BADGES.map((def) => {
		if (!memo.has(def.have)) memo.set(def.have, def.have());
		return {
			def,
			have: Math.min(def.need, memo.get(def.have)),
			earned: got[def.id]
		};
	});
}
/** Earns every badge whose goal is now met; returns the new ones. */
function checkBadges() {
	const got = earnedBadges();
	const memo = /* @__PURE__ */ new Map();
	const val = (b) => {
		if (!memo.has(b.have)) memo.set(b.have, b.have());
		return memo.get(b.have);
	};
	const ready = BADGES.filter((b) => !got[b.id] && val(b) >= b.need);
	if (!ready.length) return [];
	const fresh = earnBadges(ready.map((b) => b.id));
	return BADGES.filter((b) => fresh.includes(b.id));
}
//#endregion
export { checkBadges as a, badgeStates as i, TIERS as n, badgeDone as r, BADGES as t };
