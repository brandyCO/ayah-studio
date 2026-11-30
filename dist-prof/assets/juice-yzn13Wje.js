import { n as h } from "./dom-DKhyu8gd.js";
//#region src/ui/juice.ts
var reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Old-phone mode (src/lite.ts sets `html.lite`): fewer sparks, the same moments. */
var lite = () => document.documentElement.classList.contains("lite");
/** Named feels, so every moment in the app moves with the same character (motion engine 2026-11-19, Duolingo's
*  principles in our own style: anticipation, overshoot, squash and stretch, follow-through, settle).
*  snappy: buttons, chips, ticks. bouncy: things landing, popping in. jelly: squash on impact. heavy: big chests,
*  emblems (slow, weighty). gentle: calm pieces (cards, rows), a small overshoot only. */
var FEEL = {
	snappy: {
		stiffness: 620,
		damping: 22
	},
	bouncy: {
		stiffness: 320,
		damping: 14
	},
	jelly: {
		stiffness: 420,
		damping: 11
	},
	heavy: {
		stiffness: 220,
		damping: 15
	},
	gentle: {
		stiffness: 260,
		damping: 22
	}
};
var memo = /* @__PURE__ */ new Map();
/** A damped spring from `from` to `to`, sampled at 60 fps until it settles (the same spring is simulated once). */
function springValues(o = {}) {
	const f = o.feel ? FEEL[o.feel] : null;
	const to = o.to ?? 1, k = o.stiffness ?? f?.stiffness ?? 320, c = o.damping ?? f?.damping ?? 16;
	const from = o.from ?? 0, v0 = o.v0 ?? 0;
	const key = `${from},${to},${v0},${k},${c}`;
	const hit = memo.get(key);
	if (hit) return hit;
	let x = from, v = v0;
	const out = [x];
	const dt = 1 / 60;
	for (let i = 0; i < 240; i++) {
		for (let s = 0; s < 4; s++) {
			const a = -k * (x - to) - c * v;
			v += a * (dt / 4);
			x += v * (dt / 4);
		}
		out.push(x);
		if (Math.abs(x - to) < .002 && Math.abs(v) < .02) break;
	}
	out[out.length - 1] = to;
	if (memo.size > 200) memo.clear();
	memo.set(key, out);
	return out;
}
var mine = /* @__PURE__ */ new WeakMap();
/** Every scripted move still playing (for `holdPage`: document.getAnimations() would restyle the whole page). */
var running = /* @__PURE__ */ new Set();
if (typeof Element !== "undefined" && !Element.prototype.animate.noted) {
	const native = Element.prototype.animate;
	const noted = function(k, o) {
		const a = native.call(this, k, o);
		let set = mine.get(this);
		if (!set) mine.set(this, set = /* @__PURE__ */ new Set());
		set.add(a);
		running.add(a);
		a.addEventListener("finish", () => running.delete(a));
		a.addEventListener("cancel", () => running.delete(a));
		const fill = typeof o === "object" ? o.fill : void 0;
		if (fill !== "forwards" && fill !== "both") a.addEventListener("finish", () => set.delete(a));
		a.addEventListener("cancel", () => set.delete(a));
		return a;
	};
	noted.noted = true;
	Element.prototype.animate = noted;
}
/** Stops the moves scripts left on `el` (CSS loops are left alone). One element, one motion: two moves on the same
*  element, or a move on top of a CSS loop, send all of its motion to the main thread (the chest lag on slow
*  phones). A new move takes over from the last; in replace mode the picture is the same. */
function own(el) {
	const set = mine.get(el);
	if (!set?.size) return;
	for (const a of [...set]) a.cancel();
}
/** Takes over `el` from wherever its last scripted move has got to: returns the pose it shows now (to start the
*  next move from, so nothing jumps) and stops that move. */
function takeOver(el) {
	if (!mine.get(el)?.size) return "none";
	const t = getComputedStyle(el).transform;
	own(el);
	return t && t !== "none" ? t : "none";
}
/** Plays a spring on `el`: `frame(v)` turns each value into a keyframe; earlier scripted moves on it stop (`own`). */
function spring(el, frame, o = {}) {
	if (reduced()) return null;
	const vs = springValues(o);
	if (!o.keep) own(el);
	return el.animate(vs.map(frame), {
		duration: (vs.length - 1) * (1e3 / 60),
		delay: o.delay ?? 0,
		easing: "linear",
		fill: o.fill ?? "none"
	});
}
/** Squash and stretch: a jelly wobble that settles (a landing, a tap, an impact). */
var squash = (el, amount = .2, o = {}) => spring(el, (d) => ({ transform: `scale(${1 + amount * d}, ${1 - amount * d})` }), {
	from: 1,
	to: 0,
	stiffness: 420,
	damping: 11,
	...o
});
/** Pops in from nothing with an overshoot. */
var popIn = (el, o = {}) => spring(el, (v) => ({
	transform: `scale(${Math.max(0, v)})`,
	opacity: Math.min(1, v * 2)
}), {
	from: 0,
	to: 1,
	stiffness: 300,
	damping: 14,
	...o
});
/** A quick bump (a counter step, a chip receiving light). */
var bump = (el, amount = .22) => spring(el, (d) => ({ transform: `scale(${1 + amount * d})` }), {
	from: 1,
	to: 0,
	stiffness: 600,
	damping: 18
});
/** Falls in from above, stretched by its speed, hits, squashes flat, rebounds a little and settles with a jelly
*  wobble (an emblem, a chest, a prize landing). `height` px of fall; `onLand` at the impact (sound, vibration). */
function drop(el, o = {}) {
	if (reduced()) return null;
	const h0 = o.height ?? 220, sq = o.squash ?? .26, fall = Math.round(10 + Math.sqrt(h0) * .5);
	const out = [];
	for (let i = 0; i <= fall; i++) {
		const p = i / fall, y = -h0 * (1 - p * p), st = 1 + .16 * p * p;
		out.push({
			transform: `translateY(${y.toFixed(1)}px) scale(${(1 / st).toFixed(3)}, ${st.toFixed(3)})`,
			opacity: Math.min(1, p * 3)
		});
	}
	const d = springValues({
		from: 1,
		to: 0,
		stiffness: 380,
		damping: 9
	});
	const y = springValues({
		from: 0,
		to: 0,
		v0: -h0 * 2.1,
		stiffness: 260,
		damping: 15
	});
	const n = Math.max(d.length, y.length);
	for (let i = 1; i < n; i++) {
		const dd = d[Math.min(i, d.length - 1)] * sq, yy = y[Math.min(i, y.length - 1)];
		out.push({
			transform: `translateY(${yy.toFixed(1)}px) scale(${(1 + dd).toFixed(3)}, ${(1 - dd).toFixed(3)})`,
			opacity: 1
		});
	}
	own(el);
	if (o.onLand) setTimeout(o.onLand, (o.delay ?? 0) + fall * (1e3 / 60));
	return el.animate(out, {
		duration: (out.length - 1) * (1e3 / 60),
		delay: o.delay ?? 0,
		easing: "linear",
		fill: o.fill ?? "both"
	});
}
/** Rises into place from `dy` px below with an overshoot (rows, cards, text coming in). */
var rise = (el, dy = 28, o = {}) => spring(el, (v) => ({
	transform: `translateY(${(dy * v).toFixed(1)}px) scale(${(1 + ((o.scale0 ?? 1) - 1) * v).toFixed(3)})`,
	opacity: Math.min(1, Math.max(0, 1 - v * 1.4))
}), {
	from: 1,
	to: 0,
	feel: o.feel ?? "gentle",
	delay: o.delay,
	fill: "backwards"
});
/** Plays `move` on each element one after another, `gap` ms apart (a list coming in, prizes in a row). */
function stagger(els, move, gap = 55, start = 0) {
	let i = 0;
	for (const el of els) {
		move(el, start + i * gap, i);
		i++;
	}
}
/** A decaying wobble (a shake that settles: "not yet", a locked thing). `deg` the first swing. */
var wobble = (el, deg = 8) => spring(el, (v) => ({ transform: `rotate(${(deg * v).toFixed(2)}deg)` }), {
	from: 0,
	to: 0,
	v0: deg * 30,
	stiffness: 520,
	damping: 9
});
/** Counts `el` from `from` to `n` (eased), popping a little on each new value; `prefix` e.g. '+'. */
function tick(el, n, o = {}) {
	const from = o.from ?? 0, ms = o.ms ?? 900, pre = o.prefix ?? "", fmt = o.fmt ?? String;
	if (reduced()) {
		el.textContent = pre + fmt(n);
		return;
	}
	const t0 = performance.now();
	let shown = NaN, lastPop = 0;
	const step = (now) => {
		const p = Math.min(1, (now - t0) / ms);
		const v = Math.round(from + (n - from) * (1 - (1 - p) ** 3));
		if (v !== shown) {
			shown = v;
			el.textContent = pre + fmt(v);
			if (now - lastPop > 70 || p >= 1) {
				lastPop = now;
				bump(el, p >= 1 ? .35 : .14);
				o.onPop?.();
			}
		}
		if (p < 1) requestAnimationFrame(step);
	};
	requestAnimationFrame(step);
}
/** How many rewards were claimed in a row (each within 2 minutes of the last), this one included. */
function combo() {
	try {
		const now = Date.now();
		const raw = JSON.parse(sessionStorage.getItem("celCombo") || "{}");
		const n = raw.at && now - raw.at < 12e4 ? (raw.n ?? 0) + 1 : 1;
		sessionStorage.setItem("celCombo", JSON.stringify({
			n,
			at: now
		}));
		return n;
	} catch {
		return 1;
	}
}
/** Noor: a small floating light that breathes, hops and brightens. Place `el` absolutely. */
function noor(cls = "") {
	const halo = h("span", { class: "nr-halo" });
	const core = h("span", { class: "nr-core" });
	const flareEl = h("span", { class: "nr-flare" }, halo);
	const hopEl = h("span", { class: "nr-hop" }, flareEl, core);
	const body = h("span", { class: "nr-body" }, hopEl);
	const el = h("span", {
		class: `noor-sprite ${cls}`,
		"aria-hidden": "true"
	}, h("span", { class: "nr-trail" }, h("i", {}), h("i", {}), h("i", {})), body);
	let level = 0;
	const flare = (k) => {
		if (reduced()) return;
		own(flareEl);
		flareEl.animate([{
			transform: `scale(${1 + k})`,
			opacity: 1
		}, {
			transform: "scale(1)",
			opacity: 1
		}], {
			duration: 520,
			easing: "ease-out"
		});
	};
	return {
		el,
		hop(s = 1) {
			spring(hopEl, (v) => ({ transform: `translateY(${-v * (14 + 8 * s)}px) scale(${1 - v * .12}, ${1 + v * .16})` }), {
				from: 0,
				to: 0,
				v0: 9 + 3 * s,
				stiffness: 260,
				damping: 13
			});
			flare(.5 + .25 * s);
		},
		cheer() {
			if (reduced()) return;
			own(hopEl);
			hopEl.animate(Array.from({ length: 13 }, (_, i) => {
				const a = i / 12 * Math.PI * 2;
				return { transform: `translate(${Math.sin(a) * 18}px, ${-Math.abs(Math.sin(a / 2)) * 26 + (1 - Math.cos(a)) * 4}px) scale(${1 + .25 * Math.sin(a / 2)})` };
			}), {
				duration: 900,
				easing: "cubic-bezier(.4, 0, .3, 1)"
			});
			setTimeout(() => flare(1.4), 700);
		},
		lean(dx) {
			if (!reduced()) {
				own(hopEl);
				hopEl.animate([
					{ translate: "0 0" },
					{ translate: `${dx}px 0` },
					{ translate: "0 0" }
				], {
					duration: 600,
					easing: "ease-in-out"
				});
			}
		},
		glow(l) {
			level = Math.max(0, Math.min(1, l));
			el.style.setProperty("--nr", String(level));
		}
	};
}
/** While a full-screen moment plays, the screen behind it is skipped (`content-visibility: hidden` once the
*  moment's opaque sky has faded in: not styled, laid out or drawn, its CSS animations stop, its size is kept), so
*  a phone only draws the moment. Animations started from script on the page are paused. Released as the moment
*  starts to fade out. Counted, so two moments in a row hand over cleanly. */
var held = 0;
var coverT = 0;
var covered = [];
var cover = () => {
	for (const c of document.body.children) if (!c.classList.contains("cel") && !c.classList.contains("gm") && !c.classList.contains("ul") && !c.classList.contains("lt-fly-layer")) {
		c.classList.add("cel-off");
		covered.push(c);
	}
};
/** Shows the page behind a moment again before the moment ends (while it stands still): its restyle happens then. */
function uncover() {
	clearTimeout(coverT);
	if (!covered.length) return;
	for (const c of covered) c.classList.remove("cel-off");
	covered = [];
	for (const a of paused) try {
		a.play();
	} catch {}
	paused = [];
}
var paused = [];
function holdPage(on) {
	held = Math.max(0, held + (on ? 1 : -1));
	clearTimeout(coverT);
	if (held > 0) coverT = window.setTimeout(() => {
		if (held <= 0 || covered.length) return;
		for (const a of running) {
			const el = a.effect?.target;
			if (a.playState !== "running" || !el || el.closest(".cel, .gm, .ul, .lt-fly-layer")) continue;
			a.pause();
			paused.push(a);
		}
		cover();
	}, 340);
	else uncover();
}
//#endregion
export { wobble as _, lite as a, popIn as c, springValues as d, squash as f, uncover as g, tick as h, holdPage as i, reduced as l, takeOver as m, combo as n, noor as o, stagger as p, drop as r, own as s, bump as t, rise as u };
