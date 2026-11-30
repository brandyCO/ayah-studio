import { _ as t } from "./i18n-BgKUMknB.js";
import { n as h } from "./dom-DKhyu8gd.js";
import { i as holdPage } from "./juice-yzn13Wje.js";
import { n as sfx } from "./sfx-Feq6cbZ7.js";
import { n as drawFire } from "./flatFireCore-GQkK2sUz.js";
/* empty css             */
import { t as flare } from "./flare-CURCBox0.js";
import { t as mt } from "./moments-C6Di4vpj.js";
import { r as fpsStart } from "./fps-CSlqGfIj.js";
import { r as themeFire } from "./flatFire-CCAeMgeO.js";
//#region src/ui/milestone.ts
var MILESTONES = [
	7,
	30,
	100,
	365
];
var isMilestone = (n) => MILESTONES.includes(n);
var lantern = (hue, deep) => `<svg viewBox="0 0 20 30" aria-hidden="true">
  <path d="M7.5 1.5H12.5V5H7.5Z" fill="#5a3412"/><path d="M10 5C3 5 2.5 9 2.5 15S3 25 10 25S17.5 21 17.5 15S17 5 10 5Z" fill="#5a3412"/>
  <path d="M10 6.2C4.2 6.2 3.8 9.6 3.8 15S4.2 23.8 10 23.8S16.2 20.4 16.2 15S15.8 6.2 10 6.2Z" fill="${deep}"/>
  <path d="M10 6.2C6.5 6.2 5.6 9.6 5.6 15S6.5 23.8 10 23.8C9 21 8.6 18 8.6 15S9 9 10 6.2Z" fill="${hue}"/>
  <path d="M10 10.5C8.6 12 8.6 14 10 16C11.4 14 11.4 12 10 10.5Z" fill="#fff7d6"/>
  <path d="M7 25H13V28.5H7Z" fill="#5a3412"/></svg>`;
var PICS = [
	["#ffd36b", "#ff9a3c"],
	["#ffc2a8", "#ff7a6b"],
	["#ffe6a0", "#f5b13a"],
	["#fff0b8", "#ffc65a"]
].map(([a, b]) => `url("data:image/svg+xml,${encodeURIComponent(lantern(a, b).replace(" aria-hidden=\"true\"", " xmlns=\"http://www.w3.org/2000/svg\""))}")`);
/** The scene behind the streak moment for `days`, or null when it is not a milestone. */
function milestoneScene(days, still) {
	if (!isMilestone(days)) return null;
	const el = h("div", {
		class: `ms ms-${days}${still ? " still" : ""}`,
		"aria-hidden": "true"
	});
	if (days >= 100) el.append(h("span", { class: "ms-sky" }), h("span", { class: "ms-sun" }, h("span", { class: "ms-rays" }), h("span", { class: "ms-disc" })), h("span", { class: "ms-hills" }));
	if (days === 7) {
		const arc = h("span", { class: "ms-arc" });
		for (let i = 0; i < 7; i++) {
			const a = (-150 + i * 120 / 6) * (Math.PI / 180);
			const l = h("span", { class: "ms-l" });
			l.style.cssText = `left:${50 + Math.cos(a) * 40}%;top:${54 + Math.sin(a) * 40}%;--i:${i};background-image:${PICS[i % PICS.length]}`;
			arc.append(l);
		}
		el.append(arc);
	}
	if (days === 30 || days === 365) {
		const n = days === 365 ? 26 : 20;
		let s = days * 7919;
		const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
		for (let i = 0; i < n; i++) {
			const l = h("span", { class: "ms-rise" });
			const size = 18 + rnd() * 26;
			const side = i % 2 ? 78 + rnd() * 18 : 2 + rnd() * 16;
			l.style.cssText = `left:${side}%;width:${size}px;--d:${(rnd() * 3.2).toFixed(2)}s;--t:${(5 + rnd() * 3.5).toFixed(2)}s;--sw:${(rnd() * 24 - 12).toFixed(0)}px;--o:${(.55 + (size - 18) / 60).toFixed(2)};background-image:${PICS[i % PICS.length]}`;
			el.append(l);
		}
	}
	if (days === 365) {
		const top = h("span", { class: "ms-moon" });
		top.innerHTML = `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M38 6A24 24 0 1 0 54 44A20 20 0 1 1 38 6Z" fill="#fff1bf"/><path d="M38 6A24 24 0 0 0 30 52Q20 40 24 24Q28 12 38 6Z" fill="#ffe08a"/></svg>`;
		el.append(top);
		for (let i = 0; i < 9; i++) {
			const st = h("span", { class: "ms-star" });
			st.style.cssText = `left:${8 + i * 37 % 84}%;top:${4 + i * 23 % 30}%;--i:${i}`;
			el.append(st);
		}
	}
	return el;
}
//#endregion
//#region src/ui/streakMoment.ts
var CHECK = "M6.5 12.5l3.8 3.8 7.4-8.6";
/** A day's mark: a check in a theme-gradient circle (lit), a snowflake (frozen), or an empty ring. */
function dayMark(state, animate = false) {
	const el = h("span", { class: `me-pip-ic${animate ? " stamp" : ""}` });
	if (state === "lit" || state === "revived") el.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${CHECK}" pathLength="1" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
	else if (state === "frozen") el.textContent = "❄";
	return el;
}
var REST = {
	w: 66,
	h: 170,
	lean: 9,
	bump: 52,
	sq: 1
};
var PUDDLE = {
	w: 84,
	h: 88,
	lean: 0,
	bump: 0,
	sq: .42
};
var TAU = Math.PI * 2;
var clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
var ease = (p) => 1 - (1 - clamp(p)) ** 3;
var easeIn = (p) => clamp(p) ** 2;
var lerp = (a, b, p) => a + (b - a) * p;
var mixShape = (a, b, p) => ({
	w: lerp(a.w, b.w, p),
	h: lerp(a.h, b.h, p),
	lean: lerp(a.lean, b.lean, p),
	bump: lerp(a.bump, b.bump, p),
	sq: lerp(a.sq, b.sq, p)
});
/** A damped spring from `from` to `to`, `s` seconds after release. */
var spring = (from, to, s, f = 2.6, damp = 4.2) => to + (from - to) * Math.exp(-damp * s) * Math.cos(TAU * f * s);
var B = {
	melt: 520,
	charge: 820,
	launch: 1080,
	apex: 1520,
	land: 1900,
	shoot: 1960,
	settle: 2180,
	label: 2650,
	week: 3e3,
	fill: 3350,
	ok: 3700
};
/** Plays the moment; resolves when it is closed. */
function streakMoment(days, week, today, face = false) {
	const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const from = Math.max(0, days - 1);
	const oldNum = h("b", { class: "sx-n old" }, String(from));
	const newNum = h("b", { class: "sx-n new" }, String(days));
	const roll = h("span", { class: "sx-roll" }, oldNum, newNum);
	const cv = h("canvas", {
		class: "sx-cv",
		"aria-hidden": "true"
	});
	const label = h("span", { class: "sx-label" }, t(days === 1 ? "me.day" : "me.days"));
	const pips = week.map((w) => {
		const isToday = w.day === today;
		const on = isToday || w.state === "lit" || w.state === "revived";
		return h("span", { class: `sx-pip ${isToday ? "sx-now" : `sx-${w.state}`}${on && !isToday ? " sx-on" : ""}` }, h("span", { class: "sx-d" }, w.label), h("span", { class: "sx-c" }, isToday ? "" : dayMark(w.state)));
	});
	const row = h("div", { class: "sx-week" }, ...pips);
	const ok = h("button", { class: "cel-ok sx-ok" }, t("sm.continue"));
	const title = t(days === 1 ? "sm.title1" : "sm.title", { n: days });
	const sub = h("p", { class: "sx-sub" }, isMilestone(days) ? mt(`sm.m${days}`) : t(days === 1 ? "sm.sub1" : "sm.sub"));
	const el = h("div", {
		class: `cel go sx${still ? " done" : ""}`,
		role: "dialog",
		"aria-modal": "true",
		"aria-label": title
	}, h("div", { class: "sx-stage" }, cv), h("div", { class: "sx-count" }, roll, label), sub, row, ok);
	const scene = isMilestone(days) ? milestoneScene(days, still) : null;
	if (scene) {
		el.prepend(scene);
		el.classList.add("milestone");
	}
	return new Promise((resolve) => {
		const frames = still ? null : fpsStart("Streak");
		let closed = false, raf = 0, t0 = 0, last = 0;
		const opened = performance.now();
		const close = () => {
			if (closed) return;
			closed = true;
			frames?.();
			cancelAnimationFrame(raf);
			document.removeEventListener("keydown", onKey);
			window.removeEventListener("hashchange", close);
			window.removeEventListener("resize", size);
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
		const c = cv.getContext("2d");
		const dpr = Math.min(2, window.devicePixelRatio || 1);
		let W = 0, Hh = 0, k = 1;
		const size = () => {
			const r = cv.getBoundingClientRect();
			W = r.width;
			Hh = r.height;
			cv.width = Math.round(W * dpr);
			cv.height = Math.round(Hh * dpr);
			k = Math.min(W / 300, Hh / 400);
		};
		size();
		window.addEventListener("resize", size);
		const css = getComputedStyle(el);
		const grey = css.getPropertyValue("--sx-grey").trim() || "#c9c9c9";
		const greyIn = css.getPropertyValue("--sx-grey2").trim() || "#e9e9e9";
		const FIRE = themeFire();
		const col = {
			o: FIRE.inBottom,
			m: FIRE.inTop,
			m2: FIRE.bottom,
			c: FIRE.core
		};
		const bits = [];
		const trail = [];
		let skipped = false;
		const beats = [
			{
				at: B.melt,
				run: (s) => {
					if (!s) sfx.gather(B.launch - B.melt);
				}
			},
			{
				at: B.launch,
				run: (s) => {
					if (!s) {
						sfx.leap();
						fling(0, -20, 6, 260);
					}
				}
			},
			{
				at: B.land,
				run: (s) => {
					el.classList.add("rolled");
					if (s) return;
					sfx.slam();
					fling(0, -6, 14, 420, true);
					roll.animate([
						{ scale: 1 },
						{
							scale: 1.18,
							offset: .35
						},
						{
							scale: .96,
							offset: .7
						},
						{ scale: 1 }
					], {
						duration: 520,
						easing: "ease-out"
					});
				}
			},
			{
				at: B.shoot,
				run: (s) => {
					if (!s) {
						sfx.ignite(1);
						const st = cv.parentElement;
						flare(st, days >= 30 || isMilestone(days) ? 3 : days >= 7 ? 2 : 1, {
							y: st.clientHeight * .62,
							under: true,
							hold: 0
						});
					}
				}
			},
			{
				at: B.label,
				run: () => el.classList.add("labelled")
			},
			{
				at: B.week,
				run: () => el.classList.add("weeked")
			},
			{
				at: B.fill,
				run: (s) => {
					el.classList.add("filled");
					pips.find((p) => p.classList.contains("sx-now"))?.querySelector(".sx-c")?.append(dayMark("lit", !s));
					if (!s) sfx.pop(3);
				}
			},
			{
				at: B.ok,
				run: () => el.classList.add("done")
			}
		];
		const skipToEnd = () => {
			if (skipped) return;
			skipped = true;
			for (const b of beats) if (!b.done) {
				b.done = true;
				b.run(true);
			}
			t0 = performance.now() - B.ok - 600;
		};
		el.addEventListener("click", (e) => {
			if (e.target === ok) return;
			if (el.classList.contains("done") && performance.now() - opened > 1200) close();
			else skipToEnd();
		});
		/** Little flame commas thrown out from (x, y) (drawing units, from the flame's foot). */
		function fling(x, y, n, speed, flat = false) {
			for (let i = 0; i < n; i++) {
				const a = flat ? (i % 2 ? Math.PI : 0) + (Math.random() - .5) * .8 - (i % 2 ? -.35 : .35) : -Math.PI / 2 + (Math.random() - .5) * 2.4;
				const s = speed * (.5 + Math.random() * .6);
				bits.push({
					x,
					y,
					vx: Math.cos(a) * s,
					vy: Math.sin(a) * s * (flat ? .5 : 1) - (flat ? 160 : 0),
					r: 5 + Math.random() * 6,
					life: 0,
					max: .55 + Math.random() * .4,
					kind: "comma"
				});
			}
		}
		/** The head of the leap at time `tt` (drawing units). */
		const headAt = (tt) => {
			const u = clamp((tt - B.launch) / (B.land - B.launch));
			const y = -40 - 270 * (u < .55 ? ease(u / .55) : 1 - easeIn((u - .55) / .45));
			return {
				x: Math.sin(u * TAU * 1.6) * 74 * Math.sin(Math.PI * Math.min(1, u * 1.3)),
				y,
				u
			};
		};
		const draw = (tt, dt) => {
			c.setTransform(1, 0, 0, 1, 0, 0);
			c.clearRect(0, 0, cv.width, cv.height);
			c.setTransform(dpr * k, 0, 0, dpr * k, dpr * W / 2, dpr * (Hh - 12 * k));
			let s;
			let lit = 1;
			let showFlame = true;
			if (tt < B.melt) {
				s = REST;
				lit = 0;
			} else if (tt < B.charge) {
				s = mixShape(REST, PUDDLE, easeIn((tt - B.melt) / (B.charge - B.melt)));
				lit = 0;
			} else if (tt < B.launch) {
				const p = (tt - B.charge) / (B.launch - B.charge);
				s = {
					...PUDDLE,
					sq: PUDDLE.sq * (1 - .18 * Math.sin(p * Math.PI)),
					w: PUDDLE.w * (1 + .08 * Math.sin(p * Math.PI))
				};
				lit = ease(p * 1.4);
			} else if (tt < B.land) {
				s = PUDDLE;
				showFlame = false;
			} else if (tt < B.shoot) s = {
				w: 96,
				h: 80,
				lean: 0,
				bump: 0,
				sq: lerp(.3, .5, (tt - B.land) / (B.shoot - B.land))
			};
			else if (tt < B.settle) {
				const p = ease((tt - B.shoot) / (B.settle - B.shoot));
				s = {
					w: lerp(96, 50, p),
					h: lerp(40, 330, p),
					lean: lerp(0, -8, p),
					bump: lerp(0, 90, p),
					sq: lerp(.5, 1, p)
				};
			} else {
				const sec = (tt - B.settle) / 1e3;
				const fl = Math.sin(tt / 210) * .035 + Math.sin(tt / 83) * .015;
				s = {
					w: spring(50, REST.w, sec, 2.2, 4.4),
					h: spring(330, REST.h, sec, 2.4, 4) * (1 + fl),
					lean: spring(-8, REST.lean, sec, 1.6, 3) + Math.sin(tt / 340) * 5,
					bump: spring(90, REST.bump, sec, 2.8, 4) * (1 + Math.sin(tt / 170 + 1) * .08),
					sq: 1
				};
			}
			const groundW = (showFlame ? s.w : 44) * (tt >= B.launch && tt < B.land ? .6 + .4 * Math.abs(headAt(tt).u * 2 - 1) : 1);
			c.fillStyle = tt < B.charge ? "rgba(0,0,0,.1)" : FIRE.bottom;
			c.globalAlpha = tt < B.charge ? 1 : .3;
			c.beginPath();
			c.ellipse(0, 4, groundW * 1.2, 10, 0, 0, TAU);
			c.fill();
			c.globalAlpha = 1;
			if (tt >= B.land && tt < B.land + 600) {
				const p = (tt - B.land) / 600;
				c.strokeStyle = col.o;
				c.globalAlpha = 1 - p;
				c.lineWidth = 16 * (1 - p) + 2;
				c.beginPath();
				c.ellipse(0, -10, 50 + 140 * ease(p), 40 + 130 * ease(p), 0, Math.PI, TAU);
				c.stroke();
				c.globalAlpha = 1;
			}
			if (showFlame) {
				drawFire(c, 0, 0, s, {
					rim: grey,
					top: greyIn,
					bottom: greyIn,
					inTop: grey,
					inBottom: grey,
					core: "#ffffff"
				});
				if (lit > 0) {
					c.globalAlpha = lit;
					drawFire(c, 0, 0, s, FIRE);
					c.globalAlpha = 1;
				}
				if (face && tt > B.settle + 150) drawFace(s, tt, clamp((tt - B.settle - 150) / 250));
			}
			if (tt >= B.launch && tt < B.land + 40) {
				const hd = headAt(tt);
				trail.push({
					x: hd.x,
					y: hd.y
				});
				if (trail.length > 16) trail.shift();
				ribbon(trail, 9, col.o, 0);
				const ph = tt / 70;
				ribbon(trail.map((p, i) => ({
					x: p.x + Math.cos(ph - i * .5) * 40 * (i / trail.length),
					y: p.y + Math.sin(ph - i * .5) * 14
				})), 4, col.o, 0);
				const ang = trail.length > 2 ? Math.atan2(hd.x - trail[trail.length - 3].x, -(hd.y - trail[trail.length - 3].y)) : 0;
				c.save();
				c.translate(hd.x, hd.y + 18);
				c.rotate(ang * .35);
				drawFire(c, 0, 0, {
					w: 15,
					h: 44,
					lean: 3,
					bump: 12,
					sq: 1
				}, FIRE);
				c.restore();
				if (Math.random() < dt * 22) bits.push({
					x: hd.x,
					y: hd.y,
					vx: (Math.random() - .5) * 200,
					vy: (Math.random() - .3) * 160,
					r: 4 + Math.random() * 4,
					life: 0,
					max: .5,
					kind: "comma"
				});
			} else trail.length = 0;
			if (tt > B.settle && Math.random() < dt * 4) bits.push({
				x: (Math.random() - .5) * 40,
				y: -REST.h * .8,
				vx: (Math.random() - .5) * 30,
				vy: -60 - Math.random() * 50,
				r: 3 + Math.random() * 2.5,
				life: 0,
				max: 1.2,
				kind: "ember"
			});
			let j = 0;
			for (const b of bits) {
				b.life += dt;
				if (b.life >= b.max) continue;
				b.vx *= 1 - 2 * dt;
				b.vy = b.vy * (1 - 2 * dt) + (b.kind === "comma" ? 380 : -10) * dt;
				b.x += b.vx * dt;
				b.y += b.vy * dt;
				const f = b.life / b.max, r = b.r * (f < .2 ? .5 + f * 2.5 : 1 - (f - .2) / .8);
				if (b.kind === "ember") {
					c.fillStyle = col.o;
					c.globalAlpha = 1 - f;
					c.beginPath();
					c.arc(b.x, b.y, r * .8, 0, TAU);
					c.fill();
					c.globalAlpha = 1;
				} else {
					c.fillStyle = col.o;
					c.beginPath();
					c.arc(b.x, b.y, Math.max(.1, r) * .75, 0, TAU);
					c.fill();
				}
				bits[j++] = b;
			}
			bits.length = j;
		};
		/** Two round eyes with a shine, rosy cheeks and a small smile on the flame's body; it blinks now and then. */
		function drawFace(sh, tt, a) {
			const cx = sh.lean * .12, cy = -sh.w * 1.3;
			const e = sh.w * .13, gap = sh.w * .34;
			const ph = tt % 3400, blink = ph < 130 ? Math.abs(ph - 65) / 65 : 1;
			c.globalAlpha = a;
			c.fillStyle = "rgba(255, 120, 120, .45)";
			for (const sx of [-1, 1]) {
				c.beginPath();
				c.ellipse(cx + sx * gap * 1.35, cy + e * 1.7, e * 1.1, e * .65, 0, 0, TAU);
				c.fill();
			}
			c.fillStyle = "#4a2410";
			for (const sx of [-1, 1]) {
				c.beginPath();
				c.ellipse(cx + sx * gap, cy, e, e * 1.3 * Math.max(.12, blink), 0, 0, TAU);
				c.fill();
			}
			if (blink > .6) {
				c.fillStyle = "#fff";
				for (const sx of [-1, 1]) {
					c.beginPath();
					c.arc(cx + sx * gap + e * .32, cy - e * .45, e * .36, 0, TAU);
					c.fill();
				}
			}
			c.strokeStyle = "#4a2410";
			c.lineWidth = e * .55;
			c.lineCap = "round";
			c.beginPath();
			c.arc(cx, cy + e * 1.1, e * .85, .2 * Math.PI, .8 * Math.PI);
			c.stroke();
			c.globalAlpha = 1;
		}
		/** A ribbon along the points (oldest first), widest at the head, tapering to nothing. */
		function ribbon(pts, wd, color, _o) {
			c.strokeStyle = color;
			c.lineCap = "round";
			c.lineJoin = "round";
			for (let i = 1; i < pts.length; i++) {
				c.lineWidth = wd * 2 * (i / (pts.length - 1)) ** 1.2;
				c.beginPath();
				c.moveTo(pts[i - 1].x, pts[i - 1].y);
				c.lineTo(pts[i].x, pts[i].y);
				c.stroke();
			}
		}
		if (still) {
			for (const b of beats) {
				b.done = true;
				b.run(true);
			}
			draw(B.settle + 4e3, 0);
			return;
		}
		const frame = (time) => {
			if (closed) return;
			if (!t0) t0 = time;
			const tt = time - t0;
			for (const b of beats) if (!b.done && tt >= b.at) {
				b.done = true;
				b.run(false);
			}
			draw(tt, Math.min(.05, (time - (last || time)) / 1e3));
			last = time;
			raf = requestAnimationFrame(frame);
		};
		raf = requestAnimationFrame(frame);
	});
}
//#endregion
export { streakMoment as n, dayMark as t };
