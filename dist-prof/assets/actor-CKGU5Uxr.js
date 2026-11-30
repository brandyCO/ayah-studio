import { n as h } from "./dom-DKhyu8gd.js";
import { b as parse, m as figureSvg, p as encode, r as FIG_CODE, v as normalize } from "./figure-DfeiMjwb.js";
import { l as reduced, s as own } from "./juice-yzn13Wje.js";
import { n as sfx } from "./sfx-Feq6cbZ7.js";
import { t as gesture } from "./rig-DinEcAO4.js";
//#region src/ui/actor.ts
/** The character this device last saved (kept by setFigure in together/ranks.ts). */
function myFigureCode() {
	try {
		const c = localStorage.getItem("rankFigure");
		return c && FIG_CODE.test(c) ? c : null;
	} catch {
		return null;
	}
}
/** Keeps in this copy of the drawing only what `sel` matches (and the groups around it). */
function only(svg, sel) {
	const bob = svg.querySelector(".fg-bob");
	if (!bob) return;
	const keep = [...bob.querySelectorAll(sel)];
	const walk = (n) => {
		for (const c of [...n.children]) {
			if (keep.includes(c)) continue;
			if (keep.some((k) => c.contains(k))) walk(c);
			else c.remove();
		}
	};
	walk(bob);
}
/** Wraps the character's SVG in `root` in HTML layers: a ground shadow, a mover (hops, leans), a breathing layer,
*  and the drawing cut into stacked copies — body, head (swaying on its own layer), raised arms, the waving arm —
*  so every moving part is moved by the compositor without repainting. Same picture: each copy has the same
*  view-box and the parts keep their order; the SVG's own shadow, bob, sway and wave are switched off by CSS. */
function layer(root) {
	const svg = root.querySelector("svg.fg");
	if (!svg || svg.parentElement?.classList.contains("fg-bb")) return;
	const kidHead = !!svg.querySelector("g[transform=\"translate(0 20)\"] > .fg-head");
	const back = backLayers(svg);
	const copy = (sel) => {
		const c = svg.cloneNode(true);
		c.removeAttribute("role");
		c.removeAttribute("aria-label");
		c.setAttribute("aria-hidden", "true");
		only(c, sel);
		return c;
	};
	const head = copy(".fg-head");
	const up = copy(".fg-up, .fg-wv");
	up.querySelector(".fg-wave-arm")?.remove();
	const wave = copy(".fg-wave-arm");
	const o = svg.querySelector(".fg-rig")?.getAttribute("data-o")?.split(",") ?? [];
	const rig = o.length === 4 ? h("span", { class: "fg-rg" }, ...["l", "r"].map((n, i) => {
		const fa = h("span", { class: `fg-rfa fg-rfa-${n}` }, copy(`.fg-fa-${n}`));
		fa.style.transformOrigin = o[i * 2 + 1];
		const ua = h("span", { class: `fg-rua fg-rua-${n}` }, copy(`.fg-ua-${n}`), fa);
		ua.style.transformOrigin = o[i * 2];
		return ua;
	})) : null;
	svg.querySelectorAll(".fg-head, .fg-up, .fg-wv, .fg-rig").forEach((e) => e.remove());
	const lay = h("span", { class: `fg-lay${kidHead ? " kid" : ""}` });
	const bb = h("span", { class: "fg-bb" });
	svg.replaceWith(lay);
	if (rig) rig.querySelectorAll(":scope svg").forEach((c) => {
		c.after(...twinkles(c));
	});
	bb.append(svg, ...twinkles(svg), ...rig ? [rig] : [], h("span", { class: "fg-hd" }, h("span", { class: "fg-hn" }, head, ...twinkles(head))), h("span", { class: "fg-pt" }, up, ...twinkles(up)), h("span", { class: "fg-wa" }, wave, ...twinkles(wave)));
	lay.append(...back);
	lay.append(h("span", { class: "fg-sh" }, h("i", {})), h("span", { class: "fg-mv" }, h("span", { class: "fg-ln" }, bb)));
}
var PLAIN = /^(defs|linearGradient|radialGradient|pattern|clipPath|mask|filter|symbol|style)$/i;
var FX = [
	"fg-twinkle",
	"fg-glow",
	"fg-spin"
];
/** A copy of `svg` holding only `keep` (and every gradient), its animation classes taken off. */
function fxCopy(svg, keep) {
	const c = svg.cloneNode(true);
	c.setAttribute("class", "fg-fxs");
	c.removeAttribute("role");
	c.removeAttribute("aria-label");
	c.setAttribute("aria-hidden", "true");
	const src = [...svg.querySelectorAll("*")], dst = [...c.querySelectorAll("*")];
	const kept = new Set(keep.map((k) => dst[src.indexOf(k)]));
	const walk = (n) => {
		for (const ch of [...n.children]) {
			if (kept.has(ch) || PLAIN.test(ch.tagName)) continue;
			if ([...kept].some((k) => ch.contains(k))) walk(ch);
			else ch.remove();
		}
	};
	walk(c);
	c.querySelectorAll(FX.map((x) => `.${x}`).join(",")).forEach((e) => {
		e.classList.remove(...FX);
		e.style.animationDelay = "";
	});
	return c;
}
/** The light behind the character (a mythic aura, a legendary glow: drawn outside the body group, so it never bobs)
*  taken out of the drawing onto layers of its own, behind it: the still part, the turning rays, the pulsing glows. */
function backLayers(svg) {
	const els = [...svg.children].filter((e) => !PLAIN.test(e.tagName) && !e.matches(".fg-act, .fg-shadow"));
	if (!els.length) return [];
	els.forEach((e) => e.remove());
	const host = svg.cloneNode(false);
	for (const e of svg.children) if (PLAIN.test(e.tagName)) host.append(e.cloneNode(true));
	host.append(...els);
	const all = [...host.querySelectorAll("*")];
	const spin = all.filter((e) => e.classList.contains("fg-spin"));
	const glow = all.filter((e) => e.classList.contains("fg-glow") && !spin.some((s) => s.contains(e)));
	const tw = all.filter((e) => e.classList.contains("fg-twinkle") && !spin.some((s) => s.contains(e)));
	const moving = /* @__PURE__ */ new Set([
		...spin,
		...glow,
		...tw
	]);
	const still = els.filter((e) => !moving.has(e) && ![...moving].some((m) => e.contains(m)));
	const out = [];
	const lay = (keep, cls, inner = false) => {
		if (!keep.length) return;
		const c = fxCopy(host, keep);
		out.push(h("span", { class: `fg-bk ${cls}` }, inner ? h("i", {}, c) : c));
	};
	lay(still, "still");
	for (const s of spin) {
		const o = s.style.transformOrigin.match(/([\d.]+)px ([\d.]+)px/);
		lay([s], "spin", true);
		if (o) out[out.length - 1].firstElementChild.style.transformOrigin = `${(+o[1] / 2).toFixed(2)}% ${(+o[2] / 2.62).toFixed(2)}%`;
	}
	lay(glow, "glow");
	lay(tw.filter((_, i) => i % 2 === 0), "tw");
	lay(tw.filter((_, i) => i % 2 === 1), "tw b");
	return out;
}
/** Twinkles inside one copy: lifted onto two layers over it (alternate twinkles out of step); glows stay, still. */
function twinkles(svg) {
	svg.querySelectorAll(".fg-glow, .fg-spin").forEach((e) => e.classList.remove("fg-glow", "fg-spin"));
	const tw = [...svg.querySelectorAll(".fg-twinkle")];
	if (!tw.length) return [];
	const out = [tw.filter((_, i) => i % 2 === 0), tw.filter((_, i) => i % 2 === 1)].filter((g) => g.length).map((g, i) => h("span", { class: `fg-tw${i ? " b" : ""}` }, fxCopy(svg, g)));
	tw.forEach((e) => e.remove());
	return out;
}
/** Sets a pose class (cheer, waving, sleepy) on the character: on every layer of a layered one. */
function poseClass(root, c, on) {
	root.querySelectorAll("svg.fg, .fg-lay").forEach((e) => e.classList.toggle(c, on));
}
var ux = (n) => `${(n / 2).toFixed(2)}%`;
var uy = (n) => `${(n / 2.62).toFixed(2)}%`;
var parts = (root) => {
	const mv = root.querySelector(".fg-mv");
	return {
		svg: root.querySelector("svg.fg"),
		/** HTML mover (percent units) when layered, else the SVG group (view-box units). */
		act: mv ?? root.querySelector(".fg-act"),
		/** The lean layer (leans, sinks, stretches) inside the mover, so they never share it with a hop. */
		lean: root.querySelector(".fg-ln") ?? mv ?? root.querySelector(".fg-act"),
		tx: mv ? ux : (n) => `${n}px`,
		ty: mv ? uy : (n) => `${n}px`,
		head: root.querySelector(".fg-hn") ?? root.querySelector(".fg-head"),
		/** Head moves add onto the SVG head's own sway; on a layered one they have a layer of their own. */
		comp: root.querySelector(".fg-hn") ? "replace" : "add",
		eyes: root.querySelector(".fg-eyes"),
		shadow: root.querySelector(".fg-sh > i") ?? root.querySelector(".fg-shadow")
	};
};
/** A hop: crouch, stretch on the way up, squash on landing. */
function hop(root, height = 26, ms = 620, sound = true, quiet = true) {
	const { act, shadow, ty } = parts(root);
	if (!act || reduced()) return;
	if (quiet && document.documentElement.classList.contains("reciting")) {
		nod(root, 3);
		return;
	}
	own(act);
	if (shadow) own(shadow);
	act.animate([
		{ transform: "none" },
		{
			transform: `translateY(${ty(4)}) scale(1.08, .9)`,
			offset: .16
		},
		{
			transform: `translateY(${ty(-height)}) scale(.94, 1.08)`,
			offset: .42,
			easing: "cubic-bezier(.3, 0, .6, 1)"
		},
		{
			transform: `translateY(${ty(2)}) scale(1.12, .86)`,
			offset: .72
		},
		{
			transform: `translateY(${ty(-3)}) scale(.98, 1.03)`,
			offset: .86
		},
		{ transform: "none" }
	], {
		duration: ms,
		easing: "cubic-bezier(.3, .7, .4, 1)"
	});
	shadow?.animate([
		{ scale: "1" },
		{
			scale: "1.06",
			offset: .16
		},
		{
			scale: ".45",
			offset: .42
		},
		{
			scale: "1.1",
			offset: .72
		},
		{ scale: "1" }
	], { duration: ms });
	if (sound) setTimeout(() => sfx.land(), ms * .7);
}
/** A little nod of the head. */
function nod(root, deg = 6) {
	const { head, ty, comp } = parts(root);
	if (!head || reduced()) return;
	if (comp === "replace") own(head);
	head.animate([
		{
			rotate: "0deg",
			translate: "0 0"
		},
		{
			rotate: `${-deg}deg`,
			translate: `0 ${ty(2)}`,
			offset: .35
		},
		{
			rotate: `${deg * .5}deg`,
			translate: "0 0",
			offset: .7
		},
		{
			rotate: "0deg",
			translate: "0 0"
		}
	], {
		duration: 560,
		easing: "ease-in-out",
		composite: comp
	});
}
/** A glance to one side (eyes and head), then back. */
function glance(root, dir = Math.random() < .5 ? -1 : 1, ms = 1300) {
	const { eyes, head, comp } = parts(root);
	if (reduced()) return;
	if (head && comp === "replace") own(head);
	eyes?.animate([
		{ transform: "none" },
		{
			transform: `translateX(${dir * 4}px)`,
			offset: .2
		},
		{
			transform: `translateX(${dir * 4}px)`,
			offset: .7
		},
		{ transform: "none" }
	], {
		duration: ms,
		easing: "ease-in-out",
		composite: "add"
	});
	head?.animate([
		{ rotate: "0deg" },
		{
			rotate: `${dir * 4}deg`,
			offset: .25
		},
		{
			rotate: `${dir * 4}deg`,
			offset: .7
		},
		{ rotate: "0deg" }
	], {
		duration: ms,
		easing: "ease-in-out",
		composite: comp
	});
}
/** Sparkles bursting out of the middle of `box` (a positioned element). */
function sparkle(box, n = 14, at = .45) {
	if (reduced()) return;
	for (let i = 0; i < n; i++) {
		const a = i / n * Math.PI * 2 + Math.random() * .4, r = 60 * (.6 + Math.random() * .6);
		const sp = h("span", {
			class: "fb-spark",
			"aria-hidden": "true"
		});
		sp.style.cssText = `left:calc(50% - 7px);top:${(at * 100).toFixed(1)}%;--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r * .8}px;animation-delay:${Math.random() * 120}ms;--s:${(.6 + Math.random() * .8).toFixed(2)}`;
		box.append(sp);
		setTimeout(() => sp.remove(), 1200);
	}
}
var watch = null;
function rest(el) {
	if (typeof IntersectionObserver === "undefined") return;
	watch ??= new IntersectionObserver((es) => {
		for (const e of es) {
			e.target.classList.toggle("fg-off", !e.isIntersecting);
			if (!e.target.isConnected) watch.unobserve(e.target);
		}
	});
	el.classList.add("fg-off");
	watch.observe(el);
}
function dayLook(code, o) {
	const f = parse(code);
	if (!f) return {
		code,
		mode: "day"
	};
	const hr = (o.now ?? /* @__PURE__ */ new Date()).getHours();
	if (hr >= 21 || hr < 4) {
		const g = normalize({
			...f,
			pose: 1,
			hold: o.bedtime ? f.hold === 3 ? 0 : f.hold : 5
		});
		return {
			code: encode(g),
			mode: o.bedtime ? "asleep" : "night"
		};
	}
	if (o.read && f.hold !== 2 && f.hold !== 3) return {
		code: encode(normalize({
			...f,
			hold: 2
		})),
		mode: "reading"
	};
	return {
		code,
		mode: hr >= 4 && hr < 10 ? "morning" : "day"
	};
}
var live = /* @__PURE__ */ new Set();
var acts = /* @__PURE__ */ new WeakMap();
var heard = false;
function listenForSurahs() {
	if (heard || typeof WeakRef === "undefined") return;
	heard = true;
	window.addEventListener("recitation-surah", () => {
		for (const r of live) {
			const el = r.deref();
			if (!el || !el.isConnected) {
				live.delete(r);
				continue;
			}
			if (el.classList.contains("fg-off")) continue;
			setTimeout(() => acts.get(el)?.cheer(2200), 300);
		}
	});
}
/** The character as an actor, or null when the user has not made one. `cls` places it. */
function actor(cls = "", code = myFigureCode()) {
	const f = parse(code);
	if (!f) return null;
	const el = h("span", {
		class: `fg-actor ${cls}`,
		"aria-hidden": "true"
	});
	el.innerHTML = figureSvg(f, { actor: true });
	layer(el);
	rest(el);
	let armsT = 0, faceT = 0;
	let faced = null;
	const face = (xp, ms = 1600) => {
		faced ??= [...el.querySelectorAll("svg.fg")].filter((e) => e.querySelector(".fg-xp, .fg-x0"));
		faced.forEach((e) => {
			for (const c of [...e.classList]) if (c.startsWith("xp-")) e.classList.remove(c);
			if (xp) e.classList.add(`xp-${xp}`);
		});
		clearTimeout(faceT);
		if (xp && ms > 0) faceT = window.setTimeout(() => face(null), ms);
	};
	const pose = (c, ms) => {
		poseClass(el, "cheer", false);
		poseClass(el, "waving", false);
		poseClass(el, c, true);
		clearTimeout(armsT);
		armsT = window.setTimeout(() => poseClass(el, c, false), ms);
	};
	const rig = (g) => !!el.querySelector(".fg-rg") && gesture(el, g, (xp, ms) => face(xp, ms)) > 0;
	const quiet = () => document.documentElement.classList.contains("reciting");
	const api = {
		el,
		hop: (k = .5) => hop(el, 10 + 22 * k, 480 + 160 * k, false),
		cheer(ms = 1900) {
			if (reduced()) {
				poseClass(el, "cheer", true);
				return;
			}
			if (rig("cheer")) {
				sparkle(el, 10, .3);
				return;
			}
			pose("cheer", ms);
			hop(el, 34, 600, false, false);
			setTimeout(() => hop(el, 20, 500, false, false), 580);
			sparkle(el, 10, .3);
		},
		wave(ms = 2200) {
			if (reduced()) return;
			if (!quiet() && rig("wave")) return;
			pose("waving", ms);
			nod(el, 3);
		},
		happy() {
			if (quiet()) {
				nod(el, 3);
				return;
			}
			if (!rig("happy")) {
				face("happy", 1200);
				hop(el, 12, 480, false);
			}
		},
		encourage() {
			if (quiet() || !rig("encourage")) api.sink();
		},
		proud() {
			if (quiet()) {
				nod(el, 3);
				return;
			}
			if (!rig("proud")) {
				face("proud", 1800);
				hop(el, 14, 520, false);
			}
		},
		lean(dir) {
			const { lean: act, tx } = parts(el);
			if (!act || reduced()) return;
			face("wow", 900);
			own(act);
			act.animate([
				{
					translate: "0 0",
					rotate: "0deg"
				},
				{
					translate: `${tx(dir * 5)} 0`,
					rotate: `${dir * 4}deg`,
					offset: .3
				},
				{
					translate: `${tx(dir * 5)} 0`,
					rotate: `${dir * 4}deg`,
					offset: .7
				},
				{
					translate: "0 0",
					rotate: "0deg"
				}
			], {
				duration: 700,
				easing: "ease-in-out"
			});
		},
		sink() {
			const { lean: act, head, ty, comp } = parts(el);
			face("calm", 1800);
			if (!act || reduced()) return;
			own(act);
			if (head && comp === "replace") own(head);
			act.animate([
				{ transform: "none" },
				{
					transform: `translateY(${ty(5)}) scale(1.03, .95)`,
					offset: .35
				},
				{
					transform: `translateY(${ty(5)}) scale(1.03, .95)`,
					offset: .65
				},
				{ transform: "none" }
			], {
				duration: 1600,
				easing: "ease-in-out"
			});
			head?.animate([
				{
					rotate: "0deg",
					translate: "0 0"
				},
				{
					rotate: "-4deg",
					translate: `0 ${ty(4)}`,
					offset: .35
				},
				{
					rotate: "-4deg",
					translate: `0 ${ty(4)}`,
					offset: .65
				},
				{
					rotate: "0deg",
					translate: "0 0"
				}
			], {
				duration: 1600,
				easing: "ease-in-out",
				composite: comp
			});
		},
		nod: () => nod(el),
		face,
		glance: (dir) => glance(el, dir),
		stretch() {
			const { lean: act, ty } = parts(el);
			if (!act || reduced()) return;
			face("sleepy", 900);
			pose("cheer", 1700);
			own(act);
			act.animate([
				{ transform: "none" },
				{
					transform: `translateY(${ty(-6)}) scale(.97, 1.06)`,
					offset: .45
				},
				{
					transform: `translateY(${ty(-6)}) scale(.97, 1.06)`,
					offset: .7
				},
				{
					transform: `translateY(${ty(1)}) scale(1.03, .97)`,
					offset: .88
				},
				{ transform: "none" }
			], {
				duration: 1700,
				easing: "ease-in-out"
			});
		}
	};
	acts.set(el, api);
	listenForSurahs();
	if (typeof WeakRef !== "undefined") live.add(new WeakRef(el));
	return api;
}
//#endregion
export { layer as a, poseClass as c, hop as i, sparkle as l, dayLook as n, myFigureCode as o, glance as r, nod as s, actor as t };
