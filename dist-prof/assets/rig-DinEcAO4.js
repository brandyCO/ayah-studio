import { l as reduced, s as own } from "./juice-yzn13Wje.js";
//#region src/ui/rig.ts
var K = {
	ual: [260, 19],
	fal: [300, 18],
	uar: [260, 19],
	far: [300, 18],
	sq: [420, 17],
	lift: [300, 20],
	tilt: [140, 12],
	dip: [200, 15]
};
/** Back-and-forth around `mid` for a wave: `n` swings of ±`amp` from `t0`, every `per` s. */
var swing = (t0, n, per, mid, amp) => Array.from({ length: n }, (_, i) => [t0 + i * per, mid + (i % 2 ? -amp : amp)]);
var SCRIPTS = {
	wave: () => ({
		dur: 2.3,
		arms: true,
		face: "happy",
		keys: {
			uar: [
				[0, 0],
				[.05, 98],
				[1.75, 0]
			],
			far: [
				[0, 0],
				[.05, 48],
				...swing(.42, 6, .21, 48, 18),
				[1.68, 0]
			],
			ual: [
				[0, 0],
				[.1, 6],
				[1.8, 0]
			],
			tilt: [
				[0, 0],
				[.12, -5],
				[1.8, 0]
			],
			sq: [
				[0, 0],
				[.04, -.035],
				[.16, .015],
				[.3, 0]
			]
		}
	}),
	hello: () => SCRIPTS.wave(),
	cheer: () => ({
		dur: 2.1,
		arms: true,
		face: "happy",
		keys: {
			ual: [
				[0, 0],
				[.12, 132],
				[1.5, 0]
			],
			uar: [
				[0, 0],
				[.12, 132],
				[1.5, 0]
			],
			fal: [
				[0, 0],
				[.12, -4],
				[1.5, 0]
			],
			far: [
				[0, 0],
				[.12, -4],
				[1.5, 0]
			],
			sq: [
				[0, -.07],
				[.12, .05],
				[.4, 0],
				[1.5, -.03],
				[1.7, 0]
			],
			lift: [
				[0, 0],
				[.12, 5],
				[.55, 0]
			],
			tilt: [
				[0, 0],
				[.16, 3],
				[.9, 0]
			],
			dip: [
				[0, 0],
				[.12, -2],
				[.6, 0]
			]
		}
	}),
	happy: () => ({
		dur: 1.2,
		arms: true,
		face: "happy",
		keys: {
			fal: [
				[0, 0],
				[.04, 52],
				[.6, 0]
			],
			far: [
				[0, 0],
				[.04, 52],
				[.6, 0]
			],
			ual: [
				[0, 0],
				[.04, 14],
				[.6, 0]
			],
			uar: [
				[0, 0],
				[.04, 14],
				[.6, 0]
			],
			sq: [
				[0, -.06],
				[.1, .04],
				[.26, 0]
			],
			dip: [
				[0, 0],
				[.18, 3],
				[.36, -1],
				[.5, 0]
			],
			tilt: [
				[0, 0],
				[.1, -3],
				[.5, 0]
			]
		}
	}),
	encourage: () => ({
		dur: 1.9,
		arms: true,
		face: "calm",
		keys: {
			uar: [
				[0, 0],
				[.1, 34],
				[1.3, 0]
			],
			far: [
				[0, 0],
				[.14, 62],
				[1.3, 0]
			],
			tilt: [
				[0, 0],
				[.12, 7],
				[1.35, 0]
			],
			dip: [
				[0, 0],
				[.5, 2.5],
				[.8, 0],
				[1, 2],
				[1.2, 0]
			],
			sq: [
				[0, 0],
				[.1, -.025],
				[.4, 0]
			]
		}
	}),
	proud: () => ({
		dur: 2.4,
		arms: true,
		face: "proud",
		keys: {
			ual: [
				[0, 0],
				[.08, 70],
				[1.75, 0]
			],
			uar: [
				[0, 0],
				[.08, 70],
				[1.75, 0]
			],
			fal: [
				[0, 0],
				[.08, -102],
				[1.75, 0]
			],
			far: [
				[0, 0],
				[.08, -102],
				[1.75, 0]
			],
			sq: [
				[0, -.05],
				[.1, .035],
				[1.75, 0]
			],
			lift: [
				[0, 0],
				[.1, 1.5],
				[1.75, 0]
			],
			dip: [
				[0, 0],
				[.1, -1.5],
				[1.75, 0]
			],
			tilt: [
				[0, 0],
				[.4, -3],
				[1.75, 0]
			]
		}
	})
};
/** The target of a channel at time t: the last key at or before t. */
function target(keys, t) {
	if (!keys) return 0;
	let v = 0;
	for (const [kt, kv] of keys) if (t >= kt) v = kv;
	return v;
}
var FPS = 30;
var DT = 1 / 240;
/** The springs chased through the script: one frame of every channel per 1/30 s. */
function simulate(s) {
	const chs = Object.keys(K);
	const x = Object.fromEntries(chs.map((c) => [c, 0]));
	const v = { ...x };
	const out = Object.fromEntries(chs.map((c) => [c, []]));
	const n = Math.round(s.dur * FPS);
	let t = 0;
	for (let f = 0; f <= n; f++) {
		for (const c of chs) out[c].push(x[c]);
		const next = (f + 1) / FPS;
		while (t < next - 1e-9) {
			for (const c of chs) {
				const [k, d] = K[c];
				v[c] += (-k * (x[c] - target(s.keys[c], t)) - d * v[c]) * DT;
				x[c] += v[c] * DT;
			}
			t += DT;
		}
	}
	for (const c of chs) out[c][n] = 0;
	return out;
}
var cache = /* @__PURE__ */ new Map();
var playing = /* @__PURE__ */ new WeakMap();
var framed = /* @__PURE__ */ new Map();
/** A gesture's keyframes, written once (building ~500 of them in the tap that bursts a chest cost a slow phone ~40 ms). */
function frames(name, F) {
	let k = framed.get(name);
	if (k) return k;
	const n = F.sq.length;
	const kept = (series) => {
		const keep = /* @__PURE__ */ new Set([0, n - 1]);
		const walk = (a, b) => {
			if (b - a < 2) return;
			let worst = -1, at = -1;
			for (let i = a + 1; i < b; i++) {
				const u = (i - a) / (b - a);
				for (const [v, tol] of series) {
					const d = Math.abs(v[i] - (v[a] + (v[b] - v[a]) * u)) / tol;
					if (d > worst) {
						worst = d;
						at = i;
					}
				}
			}
			if (worst > 1) {
				keep.add(at);
				walk(a, at);
				walk(at, b);
			}
		};
		walk(0, n - 1);
		return [...keep].sort((x, y) => x - y);
	};
	const fr = (f, series) => kept(series).map((i) => ({
		...f(i),
		offset: n > 1 ? i / (n - 1) : 0
	}));
	const A = .25, L = .15, S = .004;
	const pct = (u, of) => `${(u / of * 100).toFixed(3)}%`;
	k = {
		ual: fr((i) => ({ transform: `rotate(${F.ual[i].toFixed(2)}deg)` }), [[F.ual, A]]),
		fal: fr((i) => ({ transform: `rotate(${F.fal[i].toFixed(2)}deg)` }), [[F.fal, A]]),
		uar: fr((i) => ({ transform: `rotate(${(-F.uar[i]).toFixed(2)}deg)` }), [[F.uar, A]]),
		far: fr((i) => ({ transform: `rotate(${(-F.far[i]).toFixed(2)}deg)` }), [[F.far, A]]),
		mv: fr((i) => {
			const sy = 1 + F.sq[i], sx = 1 / Math.sqrt(Math.max(.5, sy));
			return { transform: `translateY(${pct(-F.lift[i], 262)}) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})` };
		}, [[F.lift, L], [F.sq, S]]),
		hn: fr((i) => ({
			rotate: `${(-F.tilt[i]).toFixed(2)}deg`,
			translate: `0 ${pct(F.dip[i] - F.lift[i] * .15, 262)}`
		}), [
			[F.tilt, A],
			[F.dip, L],
			[F.lift, L / .15]
		]),
		sh: fr((i) => ({ scale: `${(1 - F.lift[i] / 40).toFixed(3)}` }), [[F.lift, .04]])
	};
	framed.set(name, k);
	return k;
}
/** Works a gesture out ahead of time (while nothing else is happening), so playing it later costs almost nothing. */
function warmGesture(name) {
	const F = cache.get(name) ?? simulate(SCRIPTS[name]());
	cache.set(name, F);
	frames(name, F);
}
/** Plays a gesture on a layered character (`root` holds `.fg-lay`). Returns its length in ms (0 when nothing moved). */
function gesture(root, name, face) {
	const lay = root.querySelector(".fg-lay");
	if (!lay || reduced()) return 0;
	const s = SCRIPTS[name]();
	const F = cache.get(name) ?? simulate(s);
	cache.set(name, F);
	const ms = s.dur * 1e3;
	stop(root);
	const q = (sel) => lay.querySelector(sel);
	const anims = [];
	const play = (el, frames) => {
		if (el) {
			own(el);
			anims.push(el.animate(frames, {
				duration: ms,
				easing: "linear"
			}));
		}
	};
	const k = frames(name, F);
	if (s.arms) {
		play(q(".fg-rua-l"), k.ual);
		play(q(".fg-rfa-l"), k.fal);
		play(q(".fg-rua-r"), k.uar);
		play(q(".fg-rfa-r"), k.far);
		lay.classList.add("rigging");
	}
	play(q(".fg-mv"), k.mv);
	play(q(".fg-hn"), k.hn);
	play(lay.querySelector(":scope > .fg-sh > i"), k.sh);
	if (s.face && face) face(s.face, ms * .85);
	const t = window.setTimeout(() => {
		lay.classList.remove("rigging");
		playing.delete(root);
	}, ms);
	playing.set(root, {
		anims,
		t
	});
	return ms;
}
/** Stops a gesture at once (back to rest). */
function stop(root) {
	const p = playing.get(root);
	if (!p) return;
	for (const a of p.anims) a.cancel();
	clearTimeout(p.t);
	root.querySelector(".fg-lay")?.classList.remove("rigging");
	playing.delete(root);
}
//#endregion
export { stop as n, warmGesture as r, gesture as t };
