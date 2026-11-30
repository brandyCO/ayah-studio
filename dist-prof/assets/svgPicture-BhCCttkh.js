//#region src/ui/svgPicture.ts
var NS = "http://www.w3.org/2000/svg";
var PAD = .25;
var urls = /* @__PURE__ */ new Map();
var bitmaps = /* @__PURE__ */ new Map();
var STORE = "art-thumbs-v1";
function hash(s) {
	let a = 2166136261, b = 16777619;
	for (let i = 0; i < s.length; i++) {
		const c = s.charCodeAt(i);
		a = Math.imul(a ^ c, 16777619);
		b = Math.imul(b ^ c, 2246822519) ^ b >>> 13;
	}
	return (a >>> 0).toString(36) + (b >>> 0).toString(36) + s.length.toString(36);
}
var padded = (vx, vy, vw, vh) => {
	const px = vw * PAD, py = vh * PAD;
	return {
		x: vx - px,
		y: vy - py,
		w: vw + 2 * px,
		h: vh + 2 * py
	};
};
function dataUrl(b, inner) {
	const key = `${b.x} ${b.y} ${b.w} ${b.h}|${inner}`;
	let src = urls.get(key);
	if (!src) {
		const still = inner.replace(/<(animate\w*|set)\b[^>]*\/>|<(animate\w*|set)\b[^>]*>[^]*?<\/\2>/g, "");
		src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${b.x} ${b.y} ${b.w} ${b.h}" width="${b.w}" height="${b.h}" overflow="visible"><style>*{animation:none!important;transition:none!important}</style>${still}</svg>`)}`;
		if (urls.size > 300) urls.delete(urls.keys().next().value);
		urls.set(key, src);
	}
	return src;
}
/** Whether the drawing stands on its own: every `url(#id)` it uses is defined inside it, no page colours. */
function selfContained(inner) {
	if (/currentColor|var\(--/.test(inner)) return false;
	const ids = new Set([...inner.matchAll(/\bid="([^"]+)"/g)].map((x) => x[1]));
	for (const r of inner.matchAll(/url\(\s*['"]?#([^'")\s]+)|href="#([^"]+)"/g)) if (!ids.has(r[1] ?? r[2])) return false;
	return true;
}
function imageOf(b, src, par) {
	const im = document.createElementNS(NS, "image");
	im.setAttribute("x", String(b.x));
	im.setAttribute("y", String(b.y));
	im.setAttribute("width", String(b.w));
	im.setAttribute("height", String(b.h));
	if (par) im.setAttribute("preserveAspectRatio", par);
	im.dataset.src = src;
	const kept = bitmaps.get(src);
	if (kept) im.setAttribute("href", kept);
	else fromStore(im);
	return im;
}
/** A bitmap kept on the phone from an earlier session is shown at once (no drawing parsed); otherwise the drawing
*  itself shows now and its bitmap is made later. */
async function fromStore(im) {
	const src = im.dataset.src;
	const hit = await (await openStore())?.match(storeUrl(src)).catch(() => void 0);
	if (hit) {
		const url = bitmaps.get(src) ?? URL.createObjectURL(await hit.blob());
		keep(src, url);
		im.setAttribute("href", url);
		return;
	}
	im.setAttribute("href", src);
	toBitmap(im);
}
/** At most 300 bitmaps held in memory (the oldest let go; pictures already on screen keep showing). */
function keep(src, url) {
	if (bitmaps.get(src) === url) return;
	bitmaps.set(src, url);
	if (bitmaps.size > 300) {
		const [k, u] = bitmaps.entries().next().value;
		bitmaps.delete(k);
		URL.revokeObjectURL(u);
	}
}
var storeUrl = (src) => `${location.origin}/__art/${hash(src)}.webp`;
var queue = [];
var running = false;
var lastScroll = 0;
if (typeof window !== "undefined") addEventListener("scroll", () => {
	lastScroll = performance.now();
}, {
	capture: true,
	passive: true
});
var idle = (f) => "requestIdleCallback" in window ? requestIdleCallback(f, { timeout: 2500 }) : setTimeout(f, 60);
function toBitmap(im) {
	queue.push(im);
	if (!running) {
		running = true;
		idle(pump);
	}
}
var store = null;
var openStore = () => store ??= "caches" in window ? caches.open(STORE).catch(() => null) : Promise.resolve(null);
async function pump() {
	if (performance.now() - lastScroll < 250) {
		setTimeout(() => idle(pump), 200);
		return;
	}
	const im = queue.shift();
	if (!im) {
		running = false;
		return;
	}
	try {
		await makeBitmap(im);
	} catch {}
	if (im.isConnected && !im.getAttribute("href")) im.setAttribute("href", bitmaps.get(im.dataset.src) ?? im.dataset.src);
	idle(pump);
}
async function makeBitmap(im) {
	const src = im.dataset.src;
	if (!im.isConnected || bitmaps.has(src)) {
		const u = bitmaps.get(src);
		if (u) im.setAttribute("href", u);
		return;
	}
	const svg = im.ownerSVGElement;
	const r = svg?.getBoundingClientRect();
	const vb = svg?.viewBox.baseVal;
	if (!svg || !r || !r.width || !vb?.width) return;
	const ppu = Math.min(r.width / vb.width, r.height / vb.height) * Math.min(3, devicePixelRatio || 1);
	const w = Math.min(720, Math.ceil(Number(im.getAttribute("width")) * ppu)), h = Math.min(720, Math.ceil(Number(im.getAttribute("height")) * ppu));
	const cv = document.createElement("canvas");
	cv.width = w;
	cv.height = h;
	const g = cv.getContext("2d");
	try {
		g.drawImage(im, 0, 0, w, h);
	} catch {
		await new Promise((ok, no) => {
			im.addEventListener("load", () => ok(), { once: true });
			im.addEventListener("error", () => no(), { once: true });
			setTimeout(no, 8e3);
		});
		g.drawImage(im, 0, 0, w, h);
	}
	const blob = await new Promise((ok) => cv.toBlob(ok, "image/webp", .92));
	if (!blob) return;
	openStore().then((c) => c?.put(storeUrl(src), new Response(blob, { headers: { "content-type": "image/webp" } }))).catch(() => {});
	const url = URL.createObjectURL(blob);
	keep(src, url);
	const pre = new Image();
	pre.src = url;
	await pre.decode().catch(() => {});
	im.setAttribute("href", url);
	for (let i = queue.length - 1; i >= 0; i--) if (queue[i].dataset.src === src) {
		queue[i].setAttribute("href", url);
		queue.splice(i, 1);
	}
}
function flattenOne(svg) {
	if (svg.dataset.flat || svg.closest("[data-live]")) return;
	const vb = svg.viewBox?.baseVal;
	const inner = svg.innerHTML;
	if (!vb || !vb.width || !vb.height || !selfContained(inner)) return;
	const b = padded(vb.x, vb.y, vb.width, vb.height);
	svg.replaceChildren(imageOf(b, dataUrl(b, inner), svg.getAttribute("preserveAspectRatio")));
	svg.dataset.flat = "1";
}
/** Turns every drawing in `root` (or `root` itself) into a still picture; returns `root`. */
function flattenSvg(root) {
	if (root instanceof SVGSVGElement) flattenOne(root);
	else if (root instanceof Element || root instanceof DocumentFragment) {
		for (const s of [...root.querySelectorAll("svg")]) if (!s.parentElement?.closest("svg")) flattenOne(s);
	}
	return root;
}
/** The same picture straight from markup (no parsing into elements): `<svg …>…</svg>` → an <svg> with the root's
*  attributes and one <image> of the drawing. `null` when the markup is not one self-contained drawing. */
function svgPictureFromMarkup(markup) {
	const m = /^\s*<svg\b([^>]*)>([^]*)<\/svg>\s*$/.exec(markup);
	if (!m) return null;
	const [, attrs, inner] = m;
	const vb = /viewBox="([^"]+)"/.exec(attrs)?.[1].trim().split(/[\s,]+/).map(Number);
	if (!vb || vb.length !== 4 || vb.some((x) => !Number.isFinite(x)) || !vb[2] || !vb[3] || !selfContained(inner)) return null;
	const svg = document.createElementNS(NS, "svg");
	for (const a of attrs.matchAll(/([\w:-]+)="([^"]*)"/g)) if (a[1] !== "xmlns" && !a[1].startsWith("xmlns:")) svg.setAttribute(a[1], a[2]);
	const b = padded(vb[0], vb[1], vb[2], vb[3]);
	svg.append(imageOf(b, dataUrl(b, inner), /preserveAspectRatio="([^"]+)"/.exec(attrs)?.[1] ?? null));
	svg.dataset.flat = "1";
	return svg;
}
//#endregion
export { svgPictureFromMarkup as n, flattenSvg as t };
