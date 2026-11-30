import { _ as t } from "./i18n-BgKUMknB.js";
import { n as h } from "./dom-DKhyu8gd.js";
import { o as rewardPalette } from "./theme-k6MlSVrf.js";
import { a as lite, i as holdPage, l as reduced } from "./juice-yzn13Wje.js";
import { n as sfx } from "./sfx-Feq6cbZ7.js";
import { c as poseClass, t as actor } from "./actor-CKGU5Uxr.js";
import { t as flame } from "./flame-KPLhSS4M.js";
/* empty css             */
import { t as mt } from "./moments-C6Di4vpj.js";
import { r as fpsStart } from "./fps-CSlqGfIj.js";
import { n as flatPalette, t as FlatFire } from "./flatFire-CCAeMgeO.js";
//#region src/ui/powerUp.ts
var fireIds = 0;
/** Streak days at which each power level starts. */
var LEVELS = [
	1,
	7,
	30,
	100,
	365
];
var powerLevel = (days) => LEVELS.reduce((l, d, i) => days >= d ? i + 1 : l, 1);
/** The gradient map that lights a character from inside the flame (the power-up's own, at rest): dark → the flame's
*  deep colour, light → its pale core, blended with the character's colours by `k`. One per palette, shared. */
function insideFilter(k) {
	const fp = rewardPalette();
	const id = `pu-inside-${[
		fp.deep2,
		fp.n3,
		fp.core
	].join("").replace(/#/g, "")}-${Math.round(k * 100)}`;
	if (document.getElementById(id)) return id;
	const ch = (hex) => [
		1,
		3,
		5
	].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
	const stops = [
		fp.deep2,
		fp.n3,
		fp.n2,
		fp.hi,
		fp.core
	].map(ch);
	const tv = (i) => stops.map((c) => c[i].toFixed(3)).join(" ");
	const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
	svg.setAttribute("aria-hidden", "true");
	svg.setAttribute("style", "position:absolute;width:0;height:0");
	svg.innerHTML = `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0" result="g"/><feComponentTransfer in="g" result="m"><feFuncR type="table" tableValues="${tv(0)}"/><feFuncG type="table" tableValues="${tv(1)}"/><feFuncB type="table" tableValues="${tv(2)}"/></feComponentTransfer><feComposite in="m" in2="SourceGraphic" operator="arithmetic" k1="0" k2="${k.toFixed(2)}" k3="${(1 - k).toFixed(2)}" k4="0"/></filter>`;
	document.body.append(svg);
	return id;
}
/** One character standing inside the smooth streak flame (the same flame as the streak card and the power-up,
*  owner 2026-11-12: "the same flame that we use all the time … the character is inside the flame"): the flame
*  sways behind it, its base closes over the feet in front, and the character is lit in the flame's colours.
*  `px` is about the picture's height on screen, so the flame is drawn sharp. */
function inFlame(level, fig, px) {
	const tier = level >= 3 ? 3 : level >= 2 ? 2 : 1;
	const size = Math.round(px * 1.2);
	const body = h("span", { class: "pu-body" }, fig);
	body.style.filter = `url(#${insideFilter(.72)})`;
	return h("span", { class: "pu-fig" }, h("span", {
		class: "pu-flame",
		"aria-hidden": "true"
	}, flame(tier, size)), body, h("span", {
		class: "pu-flame pu-flame-front",
		"aria-hidden": "true"
	}, flame(tier, size)));
}
/** Two friends' characters side by side, both inside the flame while both earned XP today (friend cards and
*  profiles on Ranks). */
function blazingPair(level, a, b, on, px = 300) {
	const box = h("span", { class: `pu-mini${b ? " duo" : ""}${on ? " lit" : ""}` });
	const one = (el) => on ? inFlame(level, el, px) : h("span", { class: "pu-fig" }, h("span", { class: "pu-body" }, el));
	box.append(one(a));
	if (b) box.append(one(b));
	return box;
}
var clamp = (x) => Math.max(0, Math.min(1, x));
var outCubic = (x) => 1 - (1 - clamp(x)) ** 3;
var inQuad = (x) => clamp(x) ** 2;
/** A damped spring settling from 1 to 0 over time `s` seconds (`f` wobbles a second). */
var wobble = (s, f = 3, k = 7) => s < 0 ? 0 : Math.exp(-k * s) * Math.cos(Math.PI * 2 * f * s);
var B = {
	crouch: 320,
	leap: 900,
	ignite: 1180,
	fall: 1520,
	land: 1760,
	slam: 1960,
	flip: 2480,
	done: 2900
};
var APEX = -.24;
/** The character's jump at time `t` ms: height (share of the stage, negative is up), squash/stretch and tremble. */
function pose(t, delay) {
	t -= delay;
	let y = 0, sx = 1, sy = 1, tr = 0;
	if (t < B.crouch) sy = 1 + .012 * Math.sin(t / 140);
	else if (t < B.leap) {
		const e = outCubic((t - B.crouch) / 260);
		sy = 1 - .2 * e;
		sx = 1 + .13 * e;
		y = .015 * e;
		tr = clamp((t - B.crouch) / (B.leap - B.crouch)) * 3;
	} else if (t < B.ignite) {
		const p = (t - B.leap) / (B.ignite - B.leap);
		y = APEX * outCubic(p);
		sy = 1.24 - .24 * outCubic(p);
		sx = .84 + .16 * outCubic(p);
	} else if (t < B.fall) {
		const s = (t - B.ignite) / 1e3;
		y = APEX - .02 * Math.sin(Math.min(1, s * 3) * Math.PI);
		sy = 1 + .1 * wobble(s, 4);
		sx = 1 - .07 * wobble(s, 4);
	} else if (t < B.land) {
		const p = (t - B.fall) / (B.land - B.fall);
		y = APEX * (1 - inQuad(p));
		sy = 1 + .08 * inQuad(p);
		sx = 1 - .05 * inQuad(p);
	} else if (t < B.done) {
		const s = (t - B.land) / 1e3;
		sy = 1 - .22 * wobble(s, 3, 6);
		sx = 1 + .15 * wobble(s, 3, 6);
	} else {
		const ph = (t - B.done) % 1300 / 1300;
		if (ph < .08) {
			const e = ph / .08;
			sy = 1 - .1 * Math.sin(e * Math.PI);
			sx = 1 + .07 * Math.sin(e * Math.PI);
		} else if (ph < .42) {
			const p = (ph - .08) / .34;
			y = -.36 * p * (1 - p);
			sy = 1 + .06 * (1 - Math.abs(2 * p - 1));
			sx = 2 - sy;
		} else if (ph < .52) {
			const e = (ph - .42) / .1;
			sy = 1 - .12 * Math.sin(e * Math.PI);
			sx = 1 + .08 * Math.sin(e * Math.PI);
		}
	}
	return {
		y,
		sx,
		sy,
		tr
	};
}
/** How hot the fire round a character burns at time `t` ms (0 none … 1 burning … 2 a flare). */
function heat(t, level) {
	const k = .85 + level * .06;
	if (t < B.crouch) return .12;
	if (t < B.leap) return .12 + .4 * clamp((t - B.crouch) / (B.leap - B.crouch));
	if (t < B.ignite) return .6;
	if (t < B.land) return k * (1 + 1.1 * Math.exp(-(t - B.ignite) / 260));
	if (t < B.done) return k * (1 + .6 * Math.exp(-(t - B.land) / 300));
	return k * (.92 + .12 * Math.sin(t / 170) + .06 * Math.sin(t / 53));
}
function powerUp(days, o = {}) {
	const me = actor("sf-actor");
	if (!me) return null;
	const level = o.custom ? Math.max(1, Math.min(5, o.custom.aura)) : powerLevel(days);
	const still = reduced();
	const name = mt(`pu.l${level}`);
	const newLevel = level > 1 && days === LEVELS[level - 1];
	const buddy = o.friend ? actor("sf-actor", o.friend.code) : null;
	const actors = buddy ? [me, buddy] : [me];
	const bodies = actors.map((a) => h("span", { class: "sf-body" }, a.el));
	const rings = bodies.map(() => [h("i", { class: "sf-ring" }), h("i", { class: "sf-ring" })]);
	const figs = bodies.map((b, i) => h("span", { class: `sf-fig f${i}` }, ...rings[i], h("i", { class: "sf-shadow" }), b));
	const stage = h("div", { class: `sf-stage${buddy ? " duo" : ""}` }, ...figs);
	const back = h("canvas", {
		class: "sf-cv sf-back",
		"aria-hidden": "true"
	});
	const front = h("canvas", {
		class: "sf-cv sf-front",
		"aria-hidden": "true"
	});
	const prev = Math.max(0, days - 1);
	const numOld = h("span", { class: "sf-n old" }, String(prev));
	const numNew = h("span", { class: "sf-n new" }, String(days));
	const num = h("b", { class: "sf-num" }, numOld, numNew);
	const ok = h("button", { class: "cel-ok sf-ok" }, t("sm.continue"));
	const nextAt = LEVELS[level];
	const heatGlow = h("span", {
		class: "sf-heat",
		"aria-hidden": "true"
	});
	const flash = h("span", {
		class: "sf-flash",
		"aria-hidden": "true"
	});
	const text = h("div", { class: "sf-text" }, h("div", { class: "sf-count" }, num, h("span", { class: "sf-label" }, o.custom ? o.custom.label : o.friend ? mt("pu.friendDays") : t(days === 1 ? "me.day" : "me.days"))), o.custom ? "" : h("p", { class: "sf-level" }, mt("pu.level", {
		n: level,
		name
	})), h("p", { class: "sf-sub" }, o.custom ? o.custom.sub : nextAt ? mt("pu.next", {
		n: nextAt - days,
		name: mt(`pu.l${level + 1}`)
	}) : mt("pu.max")), ok);
	const label = o.custom ? `${o.custom.kicker} · ${o.custom.label} ${days}` : `${mt("pu.level", {
		n: level,
		name
	})} · ${days} ${t(days === 1 ? "me.day" : "me.days")}`;
	const shake = h("div", { class: "sf-shake" }, h("p", { class: "sf-kick" }, o.custom ? o.custom.kicker : o.friend ? mt("pu.friend", { name: o.friend.name }) : newLevel ? mt("pu.up") : mt("pu.kicker"), o.friend?.lamp || ""), stage, text);
	const fid = `pu-in-${++fireIds}`;
	const fp = rewardPalette();
	const ch = (hex) => [
		1,
		3,
		5
	].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
	const stops = [
		fp.deep2,
		fp.n3,
		fp.n2,
		fp.hi,
		fp.core
	].map(ch);
	const tv = (i) => stops.map((c) => c[i].toFixed(3)).join(" ");
	const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
	svg.setAttribute("aria-hidden", "true");
	svg.setAttribute("style", "position:absolute;width:0;height:0");
	svg.innerHTML = `<filter id="${fid}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0" result="g"/><feComponentTransfer in="g" result="m"><feFuncR type="table" tableValues="${tv(0)}"/><feFuncG type="table" tableValues="${tv(1)}"/><feFuncB type="table" tableValues="${tv(2)}"/></feComponentTransfer><feComposite in="m" in2="SourceGraphic" operator="arithmetic" k1="0" k2="0" k3="1" k4="0"/></filter>`;
	const mixer = svg.querySelector("feComposite");
	const inFire = (k) => {
		mixer.setAttribute("k2", k.toFixed(3));
		mixer.setAttribute("k3", (1 - k).toFixed(3));
		bodies.forEach((b) => {
			b.style.filter = `url(#${fid})`;
		});
	};
	const INSIDE = .8;
	const glowIn = () => {
		const t1 = performance.now();
		const step = () => {
			const u = Math.min(1, (performance.now() - t1) / 420);
			inFire(INSIDE * (1 - (1 - u) ** 3));
			if (u < 1) requestAnimationFrame(step);
		};
		requestAnimationFrame(step);
	};
	const el = h("div", {
		class: `cel go sf sf-l${level}${still ? " done slam" : ""}`,
		role: "dialog",
		"aria-modal": "true",
		"aria-label": label
	}, svg, h("span", {
		class: "sf-sky",
		"aria-hidden": "true"
	}), heatGlow, back, shake, front, flash);
	return new Promise((resolve) => {
		const frames = still ? null : fpsStart("Power up");
		let closed = false, raf = 0, t0 = 0, skipped = false;
		const burns = [];
		let stopFire = () => {};
		const close = () => {
			if (closed) return;
			closed = true;
			frames?.();
			cancelAnimationFrame(raf);
			stopFire();
			burns.forEach(clearTimeout);
			document.removeEventListener("keydown", onKey);
			window.removeEventListener("hashchange", close);
			window.removeEventListener("resize", place);
			el.classList.add("out");
			holdPage(false);
			setTimeout(() => {
				el.remove();
				resolve();
			}, still ? 0 : 280);
		};
		const onKey = (e) => {
			if (e.key === "Escape" || e.key === "Enter") close();
		};
		ok.addEventListener("click", (e) => {
			e.stopPropagation();
			close();
		});
		document.addEventListener("keydown", onKey);
		window.addEventListener("hashchange", close);
		document.body.append(el);
		holdPage(true);
		ok.focus({ preventScroll: true });
		const fire = new FlatFire(back, front, flatPalette(level), lite());
		stopFire = () => fire.stop();
		let spots = [];
		let numBox = {
			cx: 0,
			top: 0,
			w: 0
		};
		const place = () => {
			fire.resize();
			const c = back.getBoundingClientRect();
			spots = figs.map((f) => {
				const r = f.getBoundingClientRect();
				return {
					cx: r.left + r.width / 2 - c.left,
					foot: r.bottom - c.top,
					w: r.width,
					hgt: r.height,
					px: stage.getBoundingClientRect().height
				};
			});
			const n = num.getBoundingClientRect();
			numBox = {
				cx: n.left + n.width / 2 - c.left,
				top: n.top - c.top + n.height * .18,
				w: n.width * .8
			};
		};
		place();
		window.addEventListener("resize", place);
		const auras = spots.map((s) => fire.aura({
			cx: s.cx,
			foot: s.foot,
			w: s.w,
			h: s.hgt
		}));
		const jolt = (px, ms) => {
			if (still) return;
			const k = [];
			for (let i = 0; i <= 8; i++) {
				const f = 1 - i / 8;
				k.push({ translate: i === 8 ? "0 0" : `${((Math.random() - .5) * 2 * px * f).toFixed(1)}px ${((Math.random() - .5) * 2 * px * f).toFixed(1)}px` });
			}
			shake.animate(k, {
				duration: ms,
				easing: "linear"
			});
		};
		const ring = (i, big) => {
			for (const [j, r] of rings[i].entries()) r.animate([{
				opacity: .95,
				scale: "0.15 0.05"
			}, {
				opacity: 0,
				scale: `${big + j * .8} ${(big + j * .8) * .3}`
			}], {
				duration: 620 + j * 160,
				delay: j * 70,
				easing: "cubic-bezier(.1,.7,.3,1)"
			});
		};
		const flashNow = () => flash.animate([{ opacity: .45 }, { opacity: 0 }], {
			duration: 300,
			easing: "ease-out"
		});
		const slamNum = () => {
			el.classList.add("slam");
			numOld.animate([
				{
					scale: 3.2,
					opacity: 0
				},
				{
					scale: .86,
					opacity: 1,
					offset: .55
				},
				{
					scale: 1.07,
					offset: .78
				},
				{
					scale: 1,
					opacity: 1
				}
			], {
				duration: 380,
				easing: "cubic-bezier(.3,0,.4,1)",
				fill: "both"
			});
		};
		const flipNum = () => {
			el.classList.add("flip");
			numOld.animate([{
				translate: "0 0",
				opacity: 1,
				scale: 1
			}, {
				translate: "0 60%",
				opacity: 0,
				scale: .7
			}], {
				duration: 260,
				easing: "ease-in",
				fill: "both"
			});
			numNew.animate([
				{
					translate: "0 -40%",
					opacity: 0,
					scale: 1.9
				},
				{
					translate: "0 0",
					opacity: 1,
					scale: .9,
					offset: .6
				},
				{
					scale: 1.06,
					offset: .82
				},
				{
					translate: "0 0",
					opacity: 1,
					scale: 1
				}
			], {
				duration: 420,
				easing: "cubic-bezier(.3,0,.4,1)",
				fill: "both"
			});
		};
		const beats = [
			{
				at: B.crouch,
				run: (skip) => {
					if (!skip) {
						sfx.gather(B.leap - B.crouch);
						me.face("calm", 0);
						buddy?.face("calm", 0);
					}
				}
			},
			{
				at: B.leap,
				run: (skip) => {
					if (!skip) {
						sfx.leap();
						spots.forEach((s) => {
							fire.burst(s.cx, s.foot, 8, 300, true);
							fire.ring(s.cx, s.foot, s.w * .9);
						});
						auras.forEach((a) => fire.swirl(a, (B.ignite - B.leap) / 1e3 + .12));
					}
				}
			},
			{
				at: B.ignite,
				run: (skip) => {
					el.classList.add("lit");
					actors.forEach((a) => {
						poseClass(a.el, "cheer", true);
						a.face("star", 0);
					});
					if (skip) {
						inFire(INSIDE);
						return;
					}
					glowIn();
					sfx.ignite(level);
					flashNow();
					jolt(10 + level * 3, 560);
					spots.forEach((s) => {
						const y = s.foot + APEX * s.px - s.hgt * .5;
						fire.burst(s.cx, y, 18 + level * 4, 560 + level * 40);
					});
					const burn = () => {
						if (closed) return;
						sfx.burn(2400, level);
						burns.push(window.setTimeout(burn, 2300));
					};
					burns.push(window.setTimeout(burn, 500));
				}
			},
			{
				at: B.land,
				run: (skip) => {
					if (!skip) {
						sfx.slam();
						jolt(8 + level * 2, 380);
						spots.forEach((s, i) => {
							ring(i, 3.2);
							fire.ring(s.cx, s.foot, s.w * 1.6);
							fire.burst(s.cx, s.foot, 14 + level * 2, 520, true);
						});
					}
				}
			},
			{
				at: B.slam,
				run: (skip) => {
					if (skip) {
						el.classList.add("slam");
						return;
					}
					slamNum();
					setTimeout(() => {
						fire.sparks(numBox.cx, numBox.top + 30, 14, 420);
						sfx.pop(4, true);
						jolt(6 + level, 260);
					}, 200);
				}
			},
			{
				at: B.flip,
				run: (skip) => {
					if (skip) {
						el.classList.add("flip");
						return;
					}
					flipNum();
					setTimeout(() => {
						fire.burst(numBox.cx, numBox.top + 30, 12 + level * 2, 460);
						sfx.ignite(Math.max(1, level - 1));
						jolt(8, 300);
					}, 160);
				}
			},
			{
				at: B.done,
				run: () => {
					el.classList.add("done");
				}
			}
		];
		const skipToEnd = () => {
			if (skipped) return;
			skipped = true;
			for (const b of beats) if (!b.done) {
				b.done = true;
				b.run(true);
			}
			el.classList.add("skip");
			t0 = performance.now() - B.done;
		};
		el.addEventListener("click", () => {
			if (el.classList.contains("done")) close();
			else skipToEnd();
		});
		const frame = (time) => {
			if (closed) return;
			if (!t0) t0 = time;
			const tt = time - t0;
			for (const b of beats) if (!b.done && tt >= b.at) {
				b.done = true;
				b.run(false);
			}
			spots.forEach((s, i) => {
				const p = pose(tt, i * 70);
				const tr = p.tr ? `${((Math.random() - .5) * 2 * p.tr).toFixed(1)}px` : "0px";
				bodies[i].style.transform = `translate(${tr}, ${(p.y * s.px).toFixed(1)}px) scale(${p.sx.toFixed(3)}, ${p.sy.toFixed(3)})`;
				const hgt = heat(tt - i * 70, level);
				const lift = p.y * s.px;
				const a = auras[i];
				a.cx = s.cx;
				a.foot = s.foot;
				a.w = s.w;
				a.h = s.hgt;
				a.lift = lift;
				a.heat = tt < B.ignite ? Math.max(0, hgt - .12) * .5 : hgt;
				figs[i].style.setProperty("--sh", (1 - clamp(-lift / (s.hgt * .6)) * .7).toFixed(2));
			});
			heatGlow.style.opacity = Math.min(1, heat(tt, level) / 1.4).toFixed(2);
			fire.step(Math.min(.05, (time - (last || time)) / 1e3));
			last = time;
			fire.draw();
			raf = requestAnimationFrame(frame);
		};
		let last = 0;
		if (still) {
			for (const b of beats) {
				b.done = true;
				b.run(true);
			}
			for (let i = 0; i < 70; i++) {
				auras.forEach((a) => {
					a.heat = 1;
				});
				fire.step(1 / 60);
			}
			fire.draw();
			heatGlow.style.opacity = "0.8";
			return;
		}
		raf = requestAnimationFrame(frame);
	});
}
//#endregion
export { powerUp as i, blazingPair as n, powerLevel as r, LEVELS as t };
