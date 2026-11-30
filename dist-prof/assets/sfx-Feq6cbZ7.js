//#region src/ui/sfx.ts
var KEY = "rewardSounds";
var soundsOn = () => {
	try {
		return localStorage.getItem(KEY) !== "off";
	} catch {
		return true;
	}
};
var setSoundsOn = (on) => {
	try {
		localStorage.setItem(KEY, on ? "on" : "off");
	} catch {}
};
var ctx = null;
var noise = null;
function ready() {
	if (!soundsOn() || document.hidden) return null;
	if (document.documentElement.classList.contains("calm")) return null;
	if (navigator.mediaSession?.playbackState === "playing") return null;
	try {
		if (localStorage.getItem("kidsOn") === "true" || document.body.dataset.view === "kids") return null;
	} catch {}
	try {
		ctx ??= new AudioContext();
		if (ctx.state === "suspended") ctx.resume();
		if (!noise) {
			noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
			const d = noise.getChannelData(0);
			let s = 12345;
			for (let i = 0; i < d.length; i++) {
				s = s * 1103515245 + 12345 & 2147483647;
				d[i] = s / 1073741823 - 1;
			}
		}
		return ctx;
	} catch {
		return null;
	}
}
/** Builds the sound engine ahead of time (when a chest comes on screen), so the first tap is heard at once. */
function warmSounds() {
	ready();
}
var MASTER = .32;
/** A small random pitch change, so a sound heard many times never feels canned. */
var vary = () => .94 + Math.random() * .12;
/** Steps of a pentatonic scale, as frequency ratios (prizes landing in a row climb it). */
var SCALE = [
	1,
	1.125,
	1.25,
	1.5,
	1.6875,
	2,
	2.25,
	2.5
];
/** Vibrates with a sound: waits for the audio to actually come out of the speaker first. */
function buzz(p) {
	try {
		if (matchMedia("(prefers-reduced-motion: reduce)").matches || !navigator.vibrate) return;
		const lag = ctx && soundsOn() && ctx.state === "running" ? Math.min(.12, (ctx.outputLatency || 0) + (ctx.baseLatency || 0)) : 0;
		if (lag > .01) setTimeout(() => navigator.vibrate(p), lag * 1e3);
		else navigator.vibrate(p);
	} catch {}
}
/** Shaped noise through a band-pass whose centre moves from f0 to f1. */
function breath(c, at, dur, f0, f1, q, vol, attack = .01) {
	const src = c.createBufferSource();
	src.buffer = noise;
	const bp = c.createBiquadFilter();
	bp.type = "bandpass";
	bp.Q.value = q;
	bp.frequency.setValueAtTime(f0, at);
	bp.frequency.exponentialRampToValueAtTime(f1, at + dur);
	const g = c.createGain();
	g.gain.setValueAtTime(1e-4, at);
	g.gain.exponentialRampToValueAtTime(vol * MASTER, at + attack);
	g.gain.exponentialRampToValueAtTime(1e-4, at + dur);
	src.connect(bp).connect(g).connect(c.destination);
	src.start(at, Math.random() * .5, dur + .05);
}
/** A soft low thud (felt more than heard). */
function thud(c, at, vol, from = 150, to = 55, dur = .14) {
	const o = c.createOscillator();
	o.type = "sine";
	o.frequency.setValueAtTime(from, at);
	o.frequency.exponentialRampToValueAtTime(to, at + dur);
	const g = c.createGain();
	g.gain.setValueAtTime(1e-4, at);
	g.gain.exponentialRampToValueAtTime(vol * MASTER, at + .008);
	g.gain.exponentialRampToValueAtTime(1e-4, at + dur);
	o.connect(g).connect(c.destination);
	o.start(at);
	o.stop(at + dur + .02);
}
var TIER_RING = [
	900,
	2700,
	620,
	4600,
	3400
];
var TIER_BUZZ = [
	(p) => 10 + Math.round(p * 18),
	(p) => [
		8 + Math.round(p * 8),
		30,
		6
	],
	(p) => 16 + Math.round(p * 22),
	(p) => [
		6,
		24,
		6 + Math.round(p * 10)
	],
	(p) => [
		10 + Math.round(p * 10),
		20,
		6,
		20,
		4
	]
];
var TIER_OPEN = [
	[
		26,
		70,
		12
	],
	[
		24,
		40,
		10,
		40,
		8
	],
	[
		40,
		80,
		18
	],
	[
		14,
		30,
		14,
		30,
		20,
		50,
		10
	],
	[
		30,
		40,
		16,
		40,
		10,
		40,
		6
	]
];
/** The knock of the chest's material on top of the thud. */
function knock(c, t, tier, p, v) {
	const f = TIER_RING[Math.min(4, tier)] * v * (1 + p * .08);
	if (tier === 0 || tier === 2) {
		breath(c, t, .06 + tier * .02, f * 1.6, f * .8, 1.6, .2 + .12 * p, .002);
		breath(c, t + .012, .09, f, f * .7, 5, .12, .003);
	} else {
		breath(c, t, .05, 2200 * v, 900 * v, 1.2, .12 + .1 * p, .003);
		breath(c, t, .25 + tier * .08, f, f * 1.01, 18 + tier * 4, .1 + .08 * p, .004);
		if (tier >= 3) breath(c, t + .02, .3, f * 1.5, f * 1.52, 22, .06 + .05 * p, .004);
	}
}
var sfx = {
	/** A tap on the chest, `p` = how far it has given way (0–1). Each kind of chest sounds and feels like
	*  what it is made of: wood knocks, brass rings, cedar booms, emerald chimes like glass, pearl hums. */
	tap(p, tier = 0) {
		buzz(TIER_BUZZ[Math.min(4, tier)](p));
		const c = ready();
		if (!c) return;
		const t = c.currentTime, v = vary();
		thud(c, t, .45 + .35 * p, (170 - 30 * p - tier * 12) * v, 55 - tier * 3);
		knock(c, t, tier, p, v);
	},
	/** The chest strains on its own between taps (a rattle that grows as it gives way). */
	strain(p, tier = 0) {
		buzz(p > .6 ? [
			6,
			40,
			6,
			40,
			6
		] : [
			5,
			40,
			5
		]);
		const c = ready();
		if (!c) return;
		const t = c.currentTime, v = vary(), f = TIER_RING[Math.min(4, tier)];
		for (let i = 0; i < 3; i++) breath(c, t + i * .05, .05, f * .7 * v, f * .5 * v, 2, .05 + .08 * p, .003);
	},
	/** Almost open: the lid creaks up, light hisses out, then it slams shut again. */
	almost(tier = 0) {
		buzz([
			8,
			30,
			10,
			30,
			14,
			260,
			34
		]);
		const c = ready();
		if (!c) return;
		const t = c.currentTime, v = vary(), f = TIER_RING[Math.min(4, tier)];
		breath(c, t, .32, 380 * v, 1300 * v, 6, .22, .12);
		breath(c, t + .1, .34, 2600 * v, 7800, 2.2, .18, .1);
		thud(c, t + .36, .85, 130 * v, 42, .22);
		knock(c, t + .36, tier, .6, v);
		breath(c, t + .37, .22, f * 1.2, f * .6, 3, .14, .004);
	},
	/** The chest bursts open: a thud and a rising whoosh of light, with the ring of what it is made of. */
	open(big = 0, tier = -1) {
		buzz(big >= 2 ? [
			40,
			50,
			26,
			50,
			18,
			50,
			10
		] : big ? [
			34,
			60,
			20,
			60,
			12
		] : tier >= 0 ? TIER_OPEN[Math.min(4, tier)] : [
			30,
			70,
			14
		]);
		const c = ready();
		if (!c) return;
		const t = c.currentTime, v = vary();
		thud(c, t, .9, 120 * v, 40, .3 + big * .08);
		breath(c, t, .75 + big * .15, 300 * v, 4200 * v, .9, .55, .06);
		breath(c, t + .12, .9 + big * .3, 5e3 * v, 9e3, 2.5, .16 + big * .05, .2);
		if (tier >= 0) {
			const f = TIER_RING[Math.min(4, tier)];
			for (let i = 0; i < 2 + Math.min(3, tier); i++) breath(c, t + .05 + i * .08, .5 + tier * .15, f * SCALE[i * 2 % SCALE.length] * v, f * SCALE[i * 2 % SCALE.length] * 1.02 * v, 14 + tier * 6, .07 + tier * .012, .01);
		}
		if (big >= 2) for (let i = 0; i < 6; i++) breath(c, t + .3 + i * .07, .6, 5200 * SCALE[i], 9800, 7, .1, .04);
	},
	/** A prize lands on its card (i-th prize sits a little higher). */
	pop(i = 0, rare = false) {
		buzz(rare ? [
			22,
			40,
			14
		] : 14);
		const c = ready();
		if (!c) return;
		const t = c.currentTime, k = SCALE[i % SCALE.length] * vary() ** .3;
		breath(c, t, .09, 900 * k, 2600 * k, 3, .4, .004);
		thud(c, t, .35, 240 * k, 120, .08);
		if (rare) for (let j = 0; j < 4; j++) breath(c, t + .06 + j * .06, .45, 6200 * SCALE[j + 2], 1e4, 8, .11, .03);
	},
	/** A shimmer of light (the reveal, a combo, the flame catching). */
	shimmer() {
		buzz([
			6,
			70,
			6,
			70,
			6
		]);
		const c = ready();
		if (!c) return;
		const t = c.currentTime, v = vary();
		for (let i = 0; i < 4; i++) breath(c, t + i * .09, .5, (6e3 + i * 900) * v, 9500, 6, .12, .05);
	},
	/** A whoosh as light flies to the counter. */
	whoosh() {
		buzz(12);
		const c = ready();
		if (!c) return;
		const v = vary();
		breath(c, c.currentTime, .5, 600 * v, 2800 * v, 1.4, .3, .12);
	},
	/** A page turned in the mushaf: a soft paper swish, felt as one light tap (owner request 2026-11-12). */
	page() {
		buzz(5);
		const c = ready();
		if (!c) return;
		const t = c.currentTime, v = vary();
		breath(c, t, .24, 3200 * v, 1100 * v, .9, .07, .07);
		breath(c, t + .05, .12, 1500 * v, 900 * v, 2.2, .035, .03);
	},
	/** A tasbih bead: a small wooden click; `full` = the round is complete (a deeper click and a soft shimmer). */
	bead(full = false) {
		buzz(full ? [
			16,
			60,
			26
		] : 7);
		const c = ready();
		if (!c) return;
		const t = c.currentTime, v = vary();
		breath(c, t, .035, 2300 * v, 1500 * v, 5, .16, .002);
		thud(c, t, .18, 260 * v, 140, .05);
		if (full) for (let i = 0; i < 3; i++) breath(c, t + .08 + i * .08, .45, (5600 + i * 800) * v, 9200, 7, .08, .04);
	},
	/** A tiny tick (counters, at most every 70 ms by the caller). */
	tick() {
		buzz(3);
		const c = ready();
		if (!c) return;
		const v = vary();
		breath(c, c.currentTime, .03, 4200 * v, 3800 * v, 4, .12, .002);
	},
	/** Light gathering before a rare prize: a slow rising swell with a soft heartbeat under it (`ms` long). */
	rare(ms = 900) {
		const d = ms / 1e3;
		buzz([
			10,
			150,
			14,
			110,
			20,
			70,
			28
		]);
		const c = ready();
		if (!c) return;
		const t = c.currentTime;
		breath(c, t, d, 250, 5200, 1.1, .5, d * .85);
		breath(c, t + d * .35, d * .75, 3e3, 11e3, 4, .14, d * .6);
		for (let i = 0; i < 3; i++) thud(c, t + i * d * .3, .35 + i * .12, 110, 50, .16);
	},
	/** A crouch before a leap: a low rising rumble that tightens (`ms` long). */
	gather(ms = 500) {
		const d = ms / 1e3;
		buzz([
			6,
			60,
			8,
			50,
			10,
			40,
			14
		]);
		const c = ready();
		if (!c) return;
		const t = c.currentTime;
		breath(c, t, d, 120, 520, 1.2, .42, d * .8);
		for (let i = 0; i < 4; i++) breath(c, t + i * d * .22, .04, 2200 * vary(), 1800, 2, .08 + i * .03, .003);
	},
	/** A leap: a short rushing whoosh upwards. */
	leap() {
		buzz(16);
		const c = ready();
		if (!c) return;
		const v = vary();
		breath(c, c.currentTime, .34, 500 * v, 3200 * v, 1.1, .4, .03);
	},
	/** Fire catching all at once: a deep whump, a roar that opens up, and crackles (`level` 1–5 bigger). */
	ignite(level = 1) {
		buzz([
			50,
			40,
			30,
			40,
			20,
			40,
			12
		]);
		const c = ready();
		if (!c) return;
		const t = c.currentTime, v = vary(), k = .8 + level * .08;
		thud(c, t, 1, 110 * v, 34, .42);
		breath(c, t, .9, 160 * v, 900 * v, .7, .75 * k, .025);
		breath(c, t + .03, .7, 1800 * v, 5200, .9, .22 * k, .04);
		for (let i = 0; i < 10 + level * 3; i++) breath(c, t + .05 + Math.random() * .9, .012 + Math.random() * .02, 1500 + Math.random() * 3500, 1200, 1.5, .12 + Math.random() * .14, .002);
	},
	/** Fire burning steadily for `ms`: a soft low roar with crackles (quietly, under everything else). */
	burn(ms = 2e3, level = 1) {
		const c = ready();
		if (!c) return;
		const t = c.currentTime, d = ms / 1e3;
		breath(c, t, d, 260, 380, .8, .22 + level * .02, .3);
		const n = Math.round(d * (7 + level));
		for (let i = 0; i < n; i++) breath(c, t + Math.random() * d, .01 + Math.random() * .02, 1400 + Math.random() * 3800, 1100, 1.5, .05 + Math.random() * .1, .002);
	},
	/** A heavy landing with a flare of fire round the feet. */
	slam() {
		buzz([
			38,
			30,
			14
		]);
		const c = ready();
		if (!c) return;
		const t = c.currentTime, v = vary();
		thud(c, t, 1, 140 * v, 38, .3);
		breath(c, t, .45, 220 * v, 1400 * v, .9, .45, .01);
	},
	/** A soft landing (a character landing after a hop). */
	land() {
		buzz(9);
		const c = ready();
		if (!c) return;
		thud(c, c.currentTime, .4, 180 * vary(), 70, .1);
	}
};
//#endregion
export { warmSounds as i, sfx as n, soundsOn as r, setSoundsOn as t };
