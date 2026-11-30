import { a as lite, l as reduced } from "./juice-yzn13Wje.js";
//#region src/ui/flare.ts
var COL = [
	[
		"#fff6d6",
		"#ffd36b",
		"#ffb53d"
	],
	[
		"#e3f4ff",
		"#6cc0ff",
		"#2f7fe8"
	],
	[
		"#f3e4ff",
		"#b77cff",
		"#7b3fe0"
	],
	[
		"#fff3c2",
		"#ffc53d",
		"#e08a00"
	],
	[
		"#fff1c9",
		"#b06bff",
		"#5fe3ff"
	]
];
var SPARKS = [
	6,
	9,
	12,
	16,
	20
];
var url = (inner) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${inner}</svg>`)}`;
var star = (cx, cy, R, r, k, rot = -90) => Array.from({ length: k * 2 }, (_, i) => {
	const a = (rot + i * 180 / k) * Math.PI / 180, q = i % 2 ? r : R;
	return `${i ? "L" : "M"}${(cx + Math.cos(a) * q).toFixed(1)} ${(cy + Math.sin(a) * q).toFixed(1)}`;
}).join("") + "Z";
function rays(c, n, phase = 0) {
	const w = 180 / n * .42;
	return `<defs><radialGradient id="g" cx="100" cy="100" r="100" gradientUnits="userSpaceOnUse"><stop offset=".05" stop-color="#fff" stop-opacity=".95"/><stop offset=".3" stop-color="${c}" stop-opacity=".7"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><path d="${Array.from({ length: n }, (_, i) => {
		const a = (phase + i * 360 / n) * Math.PI / 180, L = i % 2 ? 78 : 98, s = w * Math.PI / 180;
		const p = (q, d) => `${(100 + Math.cos(a + q) * d).toFixed(1)} ${(100 + Math.sin(a + q) * d).toFixed(1)}`;
		return `M${p(-s * .18, 8)}L${p(-s, L)}Q${p(0, L + 6)} ${p(s, L)}L${p(s * .18, 8)}Z`;
	}).join("")}" fill="url(#g)"/>`;
}
function ring([hi, c, deep]) {
	return `<circle cx="100" cy="100" r="80" fill="none" stroke="${deep}" stroke-width="9" opacity=".5"/><circle cx="100" cy="100" r="80" fill="none" stroke="${c}" stroke-width="6"/><circle cx="100" cy="100" r="80" fill="none" stroke="${hi}" stroke-width="2"/><circle cx="100" cy="100" r="68" fill="none" stroke="${hi}" stroke-width="1.2" opacity=".6" stroke-dasharray="3 5"/>${Array.from({ length: 8 }, (_, i) => {
		const a = i * Math.PI / 4;
		return `<path d="${star(100 + Math.cos(a) * 80, 100 + Math.sin(a) * 80, 7, 2.4, 4)}" fill="${hi}" stroke="${deep}" stroke-width="1"/>`;
	}).join("")}`;
}
function khatam([hi, c, deep]) {
	const sq = (r) => `M${100 - r} ${100 - r}H${100 + r}V${100 + r}H${100 - r}Z`;
	const both = (r) => `<path d="${sq(r)}"/><path d="${sq(r)}" transform="rotate(45 100 100)"/>`;
	return `<defs><radialGradient id="f" cx="100" cy="100" r="70" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${hi}" stop-opacity=".55"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><g fill="url(#f)">${both(62)}</g><g fill="none" stroke="${deep}" stroke-width="7" stroke-linejoin="round" opacity=".55">${both(62)}</g><g fill="none" stroke="${c}" stroke-width="4.5" stroke-linejoin="round">${both(62)}</g><g fill="none" stroke="${hi}" stroke-width="1.6" stroke-linejoin="round">${both(62)}${both(44)}</g>`;
}
function spark([hi, c]) {
	return `<defs><radialGradient id="s" cx="100" cy="100" r="100" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${c}" stop-opacity=".7"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="100" r="70" fill="url(#s)"/><path d="${star(100, 100, 96, 14, 4)}" fill="${c}"/><path d="${star(100, 100, 70, 9, 4)}" fill="${hi}"/><circle cx="100" cy="100" r="9" fill="#fff"/>`;
}
function bloom([hi, c]) {
	return `<defs><radialGradient id="b" cx="100" cy="100" r="100" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".25" stop-color="${hi}" stop-opacity=".8"/><stop offset=".6" stop-color="${c}" stop-opacity=".3"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="100" r="100" fill="url(#b)"/>`;
}
var bits = /* @__PURE__ */ new Map();
var pending = /* @__PURE__ */ new Set();
var SOFT = {
	rays: true,
	rays2: true,
	bloom: true,
	spark: true,
	spark2: true
};
var pxFor = (piece, css) => {
	const dpr = Math.min(2, window.devicePixelRatio || 1);
	return Math.max(32, Math.min(SOFT[piece] ? 640 : 900, Math.round(css * (SOFT[piece] ? 1 : dpr) / 32) * 32));
};
var bitKey = (r, piece, px) => `${r}|${piece}|${px}`;
async function drawBit(r, piece, px) {
	const key = bitKey(r, piece, px);
	if (bits.has(key) || pending.has(key)) return;
	const src = art(r)[piece];
	if (!src) return;
	pending.add(key);
	try {
		const im = new Image();
		im.src = src;
		await im.decode();
		const c = document.createElement("canvas");
		c.width = c.height = px;
		c.getContext("2d").drawImage(im, 0, 0, px, px);
		const blob = await new Promise((ok) => c.toBlob(ok, "image/png"));
		if (blob) bits.set(key, URL.createObjectURL(blob));
	} catch {} finally {
		pending.delete(key);
	}
}
/** The pieces a flare of this rarity and size will show, as [piece, css px]. */
function pieces(r, S) {
	const out = [
		["bloom", S * 1.1],
		["khatam", S * .62],
		["ring", S * .7],
		["spark", S * .13]
	];
	if (r >= 1) out.unshift(["rays", S * (r >= 3 ? 1.5 : 1.25)]);
	if (r === 4) out.push(["rays2", S * 1.3], ["spark2", S * .13]);
	return out;
}
/** Draws a flare's pieces ahead of time, one per quiet moment, so the burst itself only starts animations. */
function warmFlare(r, size) {
	if (reduced()) return;
	const todo = pieces(r, size).map(([p, css]) => [p, pxFor(p, css)]).filter(([p, px]) => !bits.has(bitKey(r, p, px)));
	const next = () => {
		const one = todo.shift();
		if (!one) return;
		const go = () => void drawBit(r, one[0], one[1]).then(next);
		if ("requestIdleCallback" in window) requestIdleCallback(go, { timeout: 800 });
		else setTimeout(go, 50);
	};
	next();
}
var cache = /* @__PURE__ */ new Map();
function art(r) {
	let a = cache.get(r);
	if (a) return a;
	const c = COL[r];
	a = {
		rays: url(rays(c[1], r >= 3 ? 16 : 12)),
		ring: url(ring(c)),
		khatam: url(khatam(c)),
		spark: url(spark(c)),
		bloom: url(bloom(c)),
		...r === 4 ? {
			rays2: url(rays(c[2], 12, 15)),
			spark2: url(spark([
				"#e9fdff",
				c[2],
				c[1]
			]))
		} : {}
	};
	cache.set(r, a);
	return a;
}
/** Plays the flare in `host` (which must be positioned). Returns the layer, which removes itself when done. */
function flare(host, r, o = {}) {
	if (reduced() || !host.isConnected) return null;
	const slow = lite();
	const given = o.x != null && o.y != null && o.size != null;
	if (!given && getComputedStyle(host).position === "static") host.style.position = "relative";
	const a = art(r);
	const w = given ? 0 : host.clientWidth || 300, hgt = given ? 0 : host.clientHeight || 300;
	const S = o.size ?? Math.min(420, Math.min(w, hgt) * .9);
	const pic = (piece, k) => bits.get(bitKey(r, piece, pxFor(piece, S * k))) ?? a[piece];
	const layer = document.createElement("span");
	layer.className = "flare";
	layer.setAttribute("aria-hidden", "true");
	layer.style.cssText = `position:absolute;left:${o.x ?? w / 2}px;top:${o.y ?? hgt / 2}px;width:0;height:0;pointer-events:none;z-index:${o.under ? 0 : 5}`;
	const img = (piece, k) => {
		const el = document.createElement("img");
		el.src = pic(piece, k);
		el.alt = "";
		el.decoding = "sync";
		const d = S * k;
		el.style.cssText = `position:absolute;left:${-d / 2}px;top:${-d / 2}px;width:${d}px;height:${d}px;max-width:none;opacity:0;will-change:transform,opacity`;
		layer.append(el);
		return el;
	};
	const E = "cubic-bezier(.15,.75,.3,1)";
	const anims = [];
	const wheelEls = /* @__PURE__ */ new Set();
	const go = (el, k, o2) => {
		const an = el.animate(k, {
			fill: "forwards",
			easing: E,
			...o2
		});
		anims.push(an);
		if (!wheelEls.has(el)) an.finished.then(() => el.remove(), () => {});
	};
	const hold = o.hold ?? 2600;
	if (r >= 1) {
		const wheels = [img("rays", r >= 3 ? 1.5 : 1.25), ...a.rays2 ? [img("rays2", 1.3)] : []];
		for (const w of wheels) wheelEls.add(w);
		wheels.forEach((el, i) => {
			const peak = r >= 3 ? .95 : .6, dir = i ? -1 : 1;
			go(el, [{
				opacity: 0,
				transform: "scale(.3) rotate(0deg)"
			}, {
				opacity: peak,
				transform: `scale(1) rotate(${dir * 20}deg)`
			}], { duration: 700 });
			if (r >= 3 && !slow) {
				const turn = el.animate([{ rotate: "0deg" }, { rotate: `${dir * 360}deg` }], {
					duration: i ? 3e4 : 22e3,
					iterations: Infinity
				});
				anims.push(turn);
			}
			if (hold) go(el, [{ opacity: peak }, { opacity: 0 }], {
				duration: 600,
				delay: hold,
				easing: "ease-in",
				composite: "replace"
			});
		});
	}
	go(img("bloom", 1.1), [
		{
			opacity: 0,
			transform: "scale(.2)"
		},
		{
			opacity: 1,
			transform: "scale(.9)",
			offset: .25
		},
		{
			opacity: 0,
			transform: "scale(1.25)"
		}
	], { duration: 900 + r * 120 });
	go(img("khatam", .62), [
		{
			opacity: 0,
			transform: "scale(.2) rotate(-45deg)"
		},
		{
			opacity: 1,
			transform: "scale(.95) rotate(0deg)",
			offset: .4
		},
		{
			opacity: 0,
			transform: "scale(1.35) rotate(22deg)"
		}
	], { duration: 1100 });
	const rings = r >= 2 ? 2 : 1;
	for (let i = 0; i < rings; i++) go(img("ring", .7), [{
		opacity: .95,
		transform: "scale(.15)"
	}, {
		opacity: 0,
		transform: `scale(${1.5 + i * .35})`
	}], {
		duration: 800 + i * 200,
		delay: 60 + i * 180
	});
	const n = slow ? Math.ceil(SPARKS[r] / 2) : SPARKS[r];
	const throwSparks = () => {
		if (!layer.isConnected) return;
		for (let i = 0; i < n; i++) {
			const ang = i / n * Math.PI * 2 + i % 3 * .31, dist = S * (.32 + i * 37 % 10 / 34);
			const k = .07 + i * 53 % 7 / 100;
			const el = img(a.spark2 && i % 3 === 0 ? "spark2" : "spark", .13);
			if (k !== .13) {
				const d = S * k;
				el.style.left = el.style.top = `${-d / 2}px`;
				el.style.width = el.style.height = `${d}px`;
			}
			const x = Math.cos(ang) * dist, y = Math.sin(ang) * dist;
			go(el, [
				{
					opacity: 0,
					transform: "translate(0,0) scale(.2) rotate(0deg)"
				},
				{
					opacity: 1,
					transform: `translate(${(x * .7).toFixed(1)}px,${(y * .7).toFixed(1)}px) scale(1.15) rotate(45deg)`,
					offset: .45
				},
				{
					opacity: 0,
					transform: `translate(${x.toFixed(1)}px,${(y + 14).toFixed(1)}px) scale(.4) rotate(90deg)`
				}
			], {
				duration: 900 + i % 4 * 140,
				delay: Math.max(0, 64 + i % 5 * 40)
			});
		}
	};
	if (o.under) host.prepend(layer);
	else host.append(layer);
	requestAnimationFrame(throwSparks);
	const end = Math.max(1500, hold ? hold + 700 : 0);
	if (hold || r < 1) setTimeout(() => {
		for (const x of anims) x.cancel();
		layer.remove();
	}, end);
	return layer;
}
//#endregion
export { warmFlare as n, flare as t };
