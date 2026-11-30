import { o as rewardPalette } from "./theme-k6MlSVrf.js";
import { n as drawFire, t as FireBits } from "./flatFireCore-GQkK2sUz.js";
//#region src/ui/flatFire.ts
/** The power-up's palette: the theme's flame, the same as the streak moment's; the level shows in its size and burst. */
function flatPalette(_level) {
	const look = themeFire();
	return {
		outer: look.bottom,
		inner: look.inTop,
		core: look.core,
		spark: look.top,
		look
	};
}
/** In the theme's colours (owner 2026-11-11: "relative to the theme colour"), like the Me tab's flame. */
function themeFire() {
	const p = rewardPalette();
	return {
		rim: p.n3,
		top: p.n2,
		bottom: p.n3,
		inTop: p.n1,
		inBottom: p.n2,
		core: "#ffffff"
	};
}
var worker;
var nextId = 0;
function fireWorker() {
	if (worker !== void 0) return worker;
	worker = null;
	try {
		if (typeof OffscreenCanvas === "function" && "transferControlToOffscreen" in HTMLCanvasElement.prototype) worker = new Worker(new URL(
			/* @vite-ignore */
			new URL("flatFireWorker-DoU4W3B9.js", import.meta.url).href,
			"" + import.meta.url
		), { type: "module" });
	} catch {
		worker = null;
	}
	return worker;
}
var FlatFire = class {
	cb;
	cf;
	pal;
	dpr;
	sharp;
	/** Each aura's big flame, drawn once at full sharpness and moved only by transforms (no repaint per frame). */
	statics = [];
	t = 0;
	dt = 0;
	auras = [];
	/** The flying bits: in a worker when it can draw there, else on the page. */
	local = null;
	id = ++nextId;
	w;
	constructor(cb, cf, pal, lite = false) {
		this.cb = cb;
		this.cf = cf;
		this.pal = pal;
		this.dpr = Math.min(lite ? 1.1 : 1.5, window.devicePixelRatio || 1);
		this.sharp = Math.min(lite ? 1.5 : 2.5, window.devicePixelRatio || 1);
		const r = cb.getBoundingClientRect();
		this.w = fireWorker();
		if (this.w) try {
			const b = cb.transferControlToOffscreen(), f = cf.transferControlToOffscreen();
			this.w.postMessage({
				t: "init",
				id: this.id,
				b,
				f,
				pal,
				dpr: this.dpr,
				w: r.width,
				h: r.height
			}, [b, f]);
		} catch {
			this.w = null;
		}
		if (!this.w) this.local = new FireBits(cb, cf, pal, this.dpr, r.width, r.height);
	}
	resize() {
		const r = this.cb.getBoundingClientRect();
		if (this.w) this.w.postMessage({
			t: "resize",
			id: this.id,
			w: r.width,
			h: r.height
		});
		else this.local.resize(r.width, r.height);
	}
	send(c) {
		if (this.w) this.w.postMessage({
			t: "cmd",
			id: this.id,
			c
		});
		else if (c.t === "burst") this.local.burst(...c.a);
		else if (c.t === "sparks") this.local.sparks(...c.a);
		else if (c.t === "ring") this.local.ring(...c.a);
		else this.local.swirl(...c.a);
	}
	/** Flame shards thrown out from (x, y), a few sparks with them. `flat` keeps them low (a landing). */
	burst(x, y, n, speed, flat = false) {
		this.send({
			t: "burst",
			a: [
				x,
				y,
				n,
				speed,
				flat
			]
		});
	}
	sparks(x, y, n, speed) {
		this.send({
			t: "sparks",
			a: [
				x,
				y,
				n,
				speed
			]
		});
	}
	/** A flat ring on the ground that opens out and thins. */
	ring(x, y, size) {
		this.send({
			t: "ring",
			a: [
				x,
				y,
				size
			]
		});
	}
	/** Two ribbons of flame spiralling up round a character from its feet to above its head, `dur` seconds. */
	swirl(a, dur) {
		this.send({
			t: "swirl",
			a: [this.auras.indexOf(a), dur]
		});
	}
	/** Ends the worker's part (the page removes the canvases). */
	stop() {
		this.w?.postMessage({
			t: "stop",
			id: this.id
		});
	}
	aura(a) {
		const x = {
			...a,
			lift: 0,
			heat: 0
		};
		this.auras.push(x);
		this.statics.push(this.staticFlame(x));
		return x;
	}
	/** The big flame for one aura at its resting size, drawn once into its own canvas behind the character (and its
	*  low, fading base again in front of the feet). The sway, breath, growth and lift are transforms on these, so
	*  the compositor moves them and nothing is repainted per frame (60 fps on slow phones). Drops rise off the tip
	*  as CSS animations inside the back layer. */
	staticFlame(a) {
		const R = a.w * .6, S = {
			w: R,
			h: a.h * 1.18,
			lean: a.w * .06,
			bump: a.h * .42,
			sq: 1
		};
		const baseY = a.foot + a.w * .06;
		const left = a.cx - a.w * .8, top = baseY - S.h - 30, wd = a.w * 1.6, ht = S.h + 30 + R * .5;
		const d = this.sharp;
		const layer = (cls, paint) => {
			const box = document.createElement("div");
			box.className = `ff-flame ${cls}`;
			box.style.cssText = `left:${left}px;top:${top}px;width:${wd}px;height:${ht}px;transform-origin:${a.cx - left}px ${baseY - top}px;opacity:0`;
			const cv = document.createElement("canvas");
			cv.width = Math.round(wd * d);
			cv.height = Math.round(ht * d);
			const c = cv.getContext("2d");
			c.setTransform(d, 0, 0, d, -left * d, -top * d);
			c.lineJoin = "round";
			paint(c);
			box.append(cv);
			return box;
		};
		const back = layer("ff-back", (c) => drawFire(c, a.cx, baseY, S, this.pal.look, 0));
		const drops = document.createElement("div");
		drops.className = "ff-drops";
		drops.style.setProperty("--ff-rim", this.pal.look.rim);
		for (let i = 0; i < 9; i++) {
			const u = (i / 8 - .5) * 1.5, r = a.w * (.08 + i * 7 % 5 * .012);
			const dot = document.createElement("i");
			dot.style.cssText = `left:${a.cx - left + u * a.w * .45 - r / 2}px;top:${baseY - top - a.h * (.78 + .42 * (1 - Math.abs(u))) - r / 2}px;width:${r}px;height:${r}px;--dx:${i * 37 % 11 - 5}px;--rise:${-90 - i * 53 % 60}px;animation-duration:${.5 + i * 29 % 7 * .05}s;animation-delay:${-(i * .137 % .6).toFixed(3)}s`;
			drops.append(dot);
		}
		back.append(drops);
		const front = layer("ff-front", (c) => {
			const foot = a.foot, y1 = foot - a.h * .2, n = 6;
			for (let i = 0; i < n; i++) {
				const y0 = y1 + (foot - y1) * i / n;
				c.save();
				c.beginPath();
				c.rect(a.cx - a.w * 2, y0, a.w * 4, i === 5 ? a.h : (foot - y1) / n + .5);
				c.clip();
				c.globalAlpha = ((i + 1) / n) ** 1.4;
				drawFire(c, a.cx, baseY, S, this.pal.look, 0);
				c.restore();
			}
		});
		this.cb.after(back);
		this.cf.after(front);
		return {
			a,
			back,
			front,
			h: S.h
		};
	}
	step(dt) {
		this.t += dt;
		this.dt += dt;
	}
	draw() {
		const t = this.t;
		for (const f of this.statics) {
			const heat = Math.min(1.25, f.a.heat);
			if (heat < .3) {
				f.back.style.opacity = "0";
				f.front.style.opacity = "0";
				continue;
			}
			const fl = 1 + .04 * Math.sin(t * 5.2) + .02 * Math.sin(t * 13);
			const sx = Math.min(1, .55 + heat * .45), sy = Math.min(1.15, heat) * fl;
			const skew = Math.atan(Math.sin(t * 2.1) * f.a.w * .05 / f.h);
			const tf = `translate(0px,${f.a.lift.toFixed(2)}px) skewX(${skew.toFixed(4)}rad) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
			f.back.style.transform = tf;
			f.front.style.transform = tf;
			f.back.style.opacity = "1";
			f.front.style.opacity = Math.min(1, (heat - .3) / .4).toFixed(3);
		}
		const auras = this.auras.map((a) => ({ ...a }));
		if (this.w) this.w.postMessage({
			t: "frame",
			id: this.id,
			dt: this.dt,
			auras
		});
		else {
			this.local.step(this.dt);
			this.local.draw(auras);
		}
		this.dt = 0;
	}
};
//#endregion
export { flatPalette as n, themeFire as r, FlatFire as t };
