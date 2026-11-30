import { _ as t, x as uiRef } from "./i18n-BgKUMknB.js";
import { n as h } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { a as translationInfo, t as currentTranslation } from "./translations-B1_eCan4.js";
import { n as loadWordMap, o as surahText, s as surahTranslation } from "./quran-B448pIRj.js";
import { n as parseSpans, t as displayWords } from "./words-hPe8uOS3.js";
import { t as reducedMotion } from "./support-BsrACvQ_.js";
//#region src/light/noise.ts
/** mulberry32: a tiny deterministic PRNG in [0, 1). */
function rng(seed) {
	let a = seed >>> 0;
	return () => {
		a = a + 1831565813 >>> 0;
		let t = a;
		t = Math.imul(t ^ t >>> 15, t | 1);
		t ^= t + Math.imul(t ^ t >>> 7, t | 61);
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
//#endregion
//#region src/light/flat.ts
function glow(x, cx, cy, r, color, a) {
	const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
	g.addColorStop(0, color);
	g.addColorStop(1, "transparent");
	x.globalAlpha = a;
	x.fillStyle = g;
	x.fillRect(cx - r, cy - r, r * 2, r * 2);
	x.globalAlpha = 1;
}
/** Night sky over a cloud sea, with a crescent and Noor (`glow` brightens Noor). */
function paintNightFlat(canvas, seed = 1, noorGlow = 0) {
	const dpr = Math.min(devicePixelRatio || 1, 1.5);
	const W = Math.max(1, canvas.clientWidth), H = Math.max(1, canvas.clientHeight);
	canvas.width = Math.round(W * dpr);
	canvas.height = Math.round(H * dpr);
	const x = canvas.getContext("2d");
	x.setTransform(dpr, 0, 0, dpr, 0, 0);
	const hz = H * .66;
	const sky = x.createLinearGradient(0, 0, 0, hz);
	sky.addColorStop(0, "#070b24");
	sky.addColorStop(.55, "#141c48");
	sky.addColorStop(1, "#3a3466");
	x.fillStyle = sky;
	x.fillRect(0, 0, W, hz + 2);
	const r = rng(seed);
	for (let i = 0; i < Math.round(W * hz / 900); i++) {
		const sx = r() * W, sy = Math.pow(r(), 1.3) * hz * .95, s = .4 + r() ** 3 * 1.4;
		x.globalAlpha = (.3 + .6 * r()) * Math.min(1, (hz - sy) / (hz * .25));
		x.fillStyle = "#fff6e6";
		x.beginPath();
		x.arc(sx, sy, s, 0, Math.PI * 2);
		x.fill();
	}
	x.globalAlpha = 1;
	const mx = W * .2, my = H * .13, mr = Math.min(W, H) * .035;
	glow(x, mx, my, mr * 7, "rgba(255,233,196,0.5)", .5);
	const m = document.createElement("canvas");
	m.width = m.height = Math.ceil(mr * 2 * dpr) + 4;
	const mc = m.getContext("2d");
	mc.scale(dpr, dpr);
	mc.fillStyle = "#fff1d6";
	mc.beginPath();
	mc.arc(mr + 1, mr + 1, mr, 0, Math.PI * 2);
	mc.fill();
	mc.globalCompositeOperation = "destination-out";
	mc.beginPath();
	mc.arc(mr + 1 + mr * .42, mr + 1 - mr * .22, mr * .93, 0, Math.PI * 2);
	mc.fill();
	x.drawImage(m, mx - mr - 1, my - mr - 1, m.width / dpr, m.height / dpr);
	const sea = x.createLinearGradient(0, hz, 0, H);
	sea.addColorStop(0, "#2c2a58");
	sea.addColorStop(.4, "#262b5a");
	sea.addColorStop(1, "#0d1233");
	x.fillStyle = sea;
	x.fillRect(0, hz, W, H - hz);
	for (let i = 0; i < 26; i++) {
		const cy = hz + Math.pow(r(), 1.6) * (H - hz), cx = r() * W, cw = W * (.25 + r() * .5) * (1 + (cy - hz) / (H - hz));
		x.save();
		x.translate(cx, cy);
		x.scale(1, .18);
		glow(x, 0, 0, cw, "rgba(109,103,153,0.9)", .35 + .3 * r());
		x.restore();
	}
	glow(x, W * .35, hz + 6, W * .5, "rgba(184,138,142,0.6)", .35);
	const nx = W * .72, ny = H * .8;
	glow(x, nx, ny, 70 * (1 + noorGlow * .5), "rgba(255,201,119,0.55)", .8);
	glow(x, nx, ny, 14 * (1 + noorGlow * .4), "rgba(255,244,220,1)", 1);
}
//#endregion
//#region src/ui/night.ts
/** A soft swell at each word start (rises in ~80 ms, settles over ~0.7 s), so pauses go quiet. */
function breathAt(starts, ms) {
	let b = 0;
	for (const s of starts) {
		const x = (ms - s) / 1e3;
		if (x < 0 || x > 4) continue;
		b += (1 - Math.exp(-x / .08)) * Math.exp(-x / .7);
	}
	return Math.min(1, b);
}
var SIZES = [
	38,
	34,
	30,
	27
];
var SLEEP = [
	0,
	15,
	30,
	60
];
var open = null;
async function openNight(src) {
	if (open) return;
	open = () => {};
	const canvas = h("canvas", {
		class: "night-canvas",
		"aria-hidden": "true"
	});
	const breathEl = h("div", {
		class: "night-breath",
		"aria-hidden": "true"
	});
	const dark = h("div", { class: "night-dark" });
	const textLayer = h("div", {
		class: "night-text-layer",
		"aria-live": "polite"
	});
	const measure = h("div", {
		class: "night-ar night-measure",
		"aria-hidden": "true"
	});
	const playBtn = h("button", {
		class: "icon-btn night-btn",
		"aria-label": "Play",
		onclick: (e) => {
			e.stopPropagation();
			src.toggle();
		}
	});
	const sleepRow = h("div", { class: "night-sleep" });
	const controls = h("div", { class: "night-controls" }, h("button", {
		class: "icon-btn night-btn",
		"aria-label": t("night.close"),
		onclick: (e) => {
			e.stopPropagation();
			close();
		}
	}, icon("close", 22)), h("div", { class: "night-spacer" }), playBtn);
	const bottomCtl = h("div", { class: "night-controls night-bottom" }, sleepRow);
	const asleepNote = h("div", { class: "night-asleep" }, t("night.asleep"));
	const root = h("div", {
		class: "night is-flat",
		role: "dialog",
		"aria-label": t("night.open")
	}, canvas, breathEl, textLayer, dark, asleepNote, controls, bottomCtl, measure);
	document.body.append(root);
	document.body.classList.add("night-open");
	paintNightFlat(canvas);
	const input = {
		breath: 0,
		glow: 0
	};
	let glowFrom = -1e9;
	const calm = reducedMotion();
	let breathRaf = 0;
	const breathe = () => {
		breathRaf = requestAnimationFrame(breathe);
		if (asleep) return;
		feed();
		breathEl.style.opacity = String(Math.min(1, .3 + (calm ? 0 : .45 * input.breath) + .5 * input.glow));
	};
	const onResize = () => paintNightFlat(canvas);
	addEventListener("resize", onResize);
	function feed() {
		const p = src.position();
		let starts = [];
		if (p && src.playing()) {
			const now = src.ms();
			for (const a of [p.a - 1, p.a]) starts = starts.concat((src.words(p.s, a) ?? []).map((w) => w[1]).filter((s) => s <= now && now - s < 4e3));
			input.breath = breathAt(starts, now);
		} else input.breath *= .95;
		input.glow = Math.max(0, 1 - (performance.now() - glowFrom) / 2500);
	}
	const wordMap = await loadWordMap().catch(() => ({}));
	const trId = currentTranslation();
	const trDir = translationInfo(trId).dir;
	let block = null;
	let req = 0;
	/** Pages of whole words that fit the text area at the largest size that fits (≥ the minimum). */
	function paginate(words) {
		const maxH = Math.max(160, innerHeight * .42);
		measure.style.width = `${Math.min(innerWidth - 40, 640)}px`;
		measure.replaceChildren(...words.flatMap((w, i) => i ? [" ", h("span", {}, w)] : [h("span", {}, w)]));
		let tops = [];
		for (const size of SIZES) {
			measure.style.fontSize = `${size}px`;
			tops = [...measure.children].map((s) => s.offsetTop);
			if (measure.scrollHeight <= maxH || size === SIZES[SIZES.length - 1]) {
				if (measure.scrollHeight <= maxH) return {
					size,
					pages: [[0, words.length - 1]]
				};
				const lineH = size * 2.05;
				const perPage = Math.max(2, Math.floor(maxH / lineH));
				const lineStarts = [];
				tops.forEach((tp, i) => {
					if (i === 0 || tp !== tops[i - 1]) lineStarts.push(i);
				});
				const pages = [];
				for (let l = 0; l < lineStarts.length; l += perPage) {
					const end = l + perPage < lineStarts.length ? lineStarts[l + perPage] - 1 : words.length - 1;
					pages.push([lineStarts[l], end]);
				}
				return {
					size,
					pages
				};
			}
		}
		return {
			size: SIZES[0],
			pages: [[0, words.length - 1]]
		};
	}
	const pageText = (b) => b.words.slice(b.pages[b.page][0], b.pages[b.page][1] + 1).join(" ");
	async function showAyah(s, a) {
		const id = ++req;
		const [ar, en] = await Promise.all([surahText(s), surahTranslation(s, trId).catch(() => null)]);
		if (id !== req || !root.isConnected) return;
		const text = ar[a - 1];
		const words = displayWords(text);
		const { size, pages } = paginate(words);
		const arEl = h("p", {
			class: "night-ar",
			lang: "ar",
			dir: "rtl"
		});
		arEl.style.fontSize = `${size}px`;
		const enEl = h("p", {
			class: "night-en",
			dir: trDir
		}, en?.[a - 1] ?? "");
		const more = pages.length > 1 ? h("div", { class: "night-more" }, `${t("night.swipe")}`) : null;
		const el = h("div", { class: "night-block" }, arEl, enEl, h("p", { class: "night-ref" }, uiRef(src.meta[s - 1], a)), ...more ? [more] : []);
		const b = {
			el,
			ar: arEl,
			en: enEl,
			s,
			a,
			words,
			pages,
			page: 0,
			spans: parseSpans(wordMap[`${s}:${a}`])
		};
		arEl.textContent = pageText(b);
		const old = block;
		block = b;
		textLayer.append(el);
		requestAnimationFrame(() => requestAnimationFrame(() => {
			el.classList.add("in");
			enEl.classList.toggle("scrolls", enEl.scrollHeight > enEl.clientHeight + 2);
		}));
		if (old) {
			old.el.classList.add("gone");
			old.el.classList.remove("in");
			setTimeout(() => old.el.remove(), 400);
		}
	}
	function setPage(b, page) {
		page = Math.max(0, Math.min(b.pages.length - 1, page));
		if (page === b.page) return;
		b.page = page;
		b.ar.classList.add("turn");
		setTimeout(() => {
			b.ar.textContent = pageText(b);
			b.ar.classList.remove("turn");
			b.en.scrollTop = (b.en.scrollHeight - b.en.clientHeight) * (page / Math.max(1, b.pages.length - 1));
		}, 450);
	}
	/** The recited word (QDC position) → our word → the page that holds it (rule 8: from timings only). */
	function follow(p) {
		const b = block;
		if (!b || b.s !== p.s || b.a !== p.a || p.w === null || b.pages.length < 2) return;
		const i = b.spans ? b.spans[p.w - 1]?.[0] : p.w - 1;
		if (i === void 0) return;
		const pg = b.pages.findIndex(([x, y]) => i >= x && i <= y);
		if (pg >= 0) setPage(b, pg);
	}
	let lastS = 0;
	const onPos = (p) => {
		if (!p) {
			close();
			return;
		}
		if (lastS && p.s !== lastS) glowFrom = performance.now();
		lastS = p.s;
		if (!block || block.s !== p.s || block.a !== p.a) showAyah(p.s, p.a).then(() => follow(p));
		else follow(p);
		paintPlay();
	};
	const unsub = src.subscribe(onPos);
	const start = src.position();
	if (start) onPos(start);
	let sx = 0, sy = 0;
	root.addEventListener("pointerdown", (e) => {
		sx = e.clientX;
		sy = e.clientY;
	});
	root.addEventListener("pointerup", (e) => {
		const dx = e.clientX - sx, dy = e.clientY - sy;
		if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5 && block && block.pages.length > 1) {
			setPage(block, block.page + (dx < 0 ? 1 : -1));
			return;
		}
		if (Math.abs(dx) < 10 && Math.abs(dy) < 10) onTap();
	});
	let hideT = 0;
	function showControls() {
		root.classList.add("show-ctl");
		clearTimeout(hideT);
		hideT = window.setTimeout(() => root.classList.remove("show-ctl"), 4e3);
	}
	function paintPlay() {
		const on = src.playing();
		playBtn.replaceChildren(icon(on ? "pause" : "play", 22));
		playBtn.setAttribute("aria-label", on ? "Pause" : "Play");
	}
	const playTimer = setInterval(paintPlay, 800);
	let sleepMin = 0, sleepAt = 0, asleep = false, sleepRaf = 0;
	breathRaf = requestAnimationFrame(breathe);
	function paintSleep() {
		const left = sleepAt ? Math.max(0, Math.ceil((sleepAt - Date.now()) / 6e4)) : 0;
		sleepRow.replaceChildren(h("span", { class: "night-sleep-label" }, icon("moon", 16), sleepAt ? t("night.left", { n: left }) : t("night.sleep")), ...SLEEP.map((m) => h("button", {
			class: `chip${m === sleepMin ? " on" : ""}`,
			onclick: (e) => {
				e.stopPropagation();
				setSleep(m);
				showControls();
			}
		}, m ? t("night.min", { n: m }) : t("night.off"))));
	}
	function setSleep(m) {
		sleepMin = m;
		sleepAt = m ? Date.now() + m * 6e4 : 0;
		paintSleep();
	}
	function sleepTick() {
		sleepRaf = requestAnimationFrame(sleepTick);
		if (!sleepAt || asleep) return;
		const left = (sleepAt - Date.now()) / 1e3;
		dark.style.opacity = String(Math.min(1, Math.max(0, 1 - left / 60)));
		if (left <= 0) {
			asleep = true;
			if (src.playing()) src.toggle();
			root.classList.add("is-asleep");
			lock?.release().catch(() => {});
			lock = null;
			setSleep(0);
		}
	}
	sleepRaf = requestAnimationFrame(sleepTick);
	const sleepPaint = setInterval(() => {
		if (sleepAt) paintSleep();
	}, 2e4);
	paintSleep();
	function onTap() {
		if (asleep) {
			asleep = false;
			root.classList.remove("is-asleep");
			dark.style.opacity = "0";
			wake();
		}
		showControls();
	}
	let lock = null;
	const wake = () => {
		if (document.visibilityState === "visible" && !asleep) navigator.wakeLock?.request("screen").then((l) => lock = l, () => {});
	};
	const onVis = () => {
		if (document.visibilityState === "visible") wake();
	};
	document.addEventListener("visibilitychange", onVis);
	wake();
	const onKey = (e) => {
		if (e.key === "Escape") close();
		else if (e.key === " ") {
			e.preventDefault();
			src.toggle();
		}
	};
	addEventListener("keydown", onKey);
	addEventListener("hashchange", close);
	function close() {
		if (!open) return;
		open = null;
		req++;
		unsub();
		clearInterval(playTimer);
		cancelAnimationFrame(breathRaf);
		clearInterval(sleepPaint);
		clearTimeout(hideT);
		cancelAnimationFrame(sleepRaf);
		removeEventListener("resize", onResize);
		removeEventListener("keydown", onKey);
		removeEventListener("hashchange", close);
		document.removeEventListener("visibilitychange", onVis);
		lock?.release().catch(() => {});
		root.classList.add("out");
		document.body.classList.remove("night-open");
		setTimeout(() => root.remove(), 600);
	}
	open = close;
	paintPlay();
	showControls();
}
//#endregion
export { openNight };
