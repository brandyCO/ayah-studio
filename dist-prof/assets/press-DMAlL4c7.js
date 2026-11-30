import { d as springValues } from "./juice-yzn13Wje.js";
//#region src/ui/stretch.ts
var MAX = .07;
var SOFT = 340;
function initStretch() {
	if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
	let y0 = 0, edge = 0, parts = [], k = 1, raf = 0, back = [];
	const atTop = () => scrollY <= 0;
	const atEnd = () => innerHeight + scrollY >= document.documentElement.scrollHeight - 1;
	const skip = (t) => {
		const b = document.body;
		if (b.classList.contains("mushaf-mode") || b.dataset.view === "reel" || document.querySelector("dialog[open], .cel")) return true;
		for (let n = t instanceof Element ? t : null; n && n !== b; n = n.parentElement) {
			const s = getComputedStyle(n);
			if (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 1) return true;
		}
		return false;
	};
	const paint = () => {
		raf = 0;
		for (const p of parts) p.style.transform = k === 1 ? "" : `scaleY(${k.toFixed(4)})`;
	};
	const begin = (dir) => {
		edge = dir;
		for (const a of back) a.cancel();
		back = [];
		const screen = document.querySelector("#app > .screen:not(.screen-kept):not(.screen-warm):not(.screen-ghost)") ?? document.getElementById("app")?.lastElementChild;
		parts = screen ? [...screen.children].filter((c) => c instanceof HTMLElement && !/fixed|sticky/.test(getComputedStyle(c).position) && c.offsetHeight > 0) : [];
		const y = dir < 0 ? 0 : innerHeight;
		for (const p of parts) {
			const r = p.getBoundingClientRect();
			p.style.transformOrigin = `50% ${(y - r.top).toFixed(1)}px`;
			p.style.willChange = "transform";
		}
	};
	const end = () => {
		if (!edge) return;
		edge = 0;
		cancelAnimationFrame(raf);
		raf = 0;
		const from = k;
		k = 1;
		const vs = springValues({
			from,
			to: 1,
			stiffness: 380,
			damping: 26
		});
		const done = parts;
		parts = [];
		back = done.map((p) => {
			p.style.transform = "";
			const a = p.animate(vs.map((v) => ({ transform: `scaleY(${v.toFixed(4)})` })), {
				duration: (vs.length - 1) * (1e3 / 60),
				easing: "linear"
			});
			a.onfinish = () => {
				p.style.willChange = "";
				p.style.transformOrigin = "";
			};
			return a;
		});
	};
	addEventListener("touchstart", (e) => {
		if (e.touches.length !== 1 || skip(e.target)) {
			y0 = NaN;
			return;
		}
		y0 = e.touches[0].clientY;
	}, { passive: true });
	addEventListener("touchmove", (e) => {
		if (Number.isNaN(y0) || e.touches.length !== 1) return;
		const y = e.touches[0].clientY, dy = y - y0;
		if (!edge) {
			if (dy > 0 && atTop()) begin(-1);
			else if (dy < 0 && atEnd()) begin(1);
			else {
				y0 = y;
				return;
			}
			y0 = y;
			return;
		}
		const pull = edge < 0 ? Math.max(0, dy) : Math.max(0, -dy);
		k = 1 + MAX * (1 - Math.exp(-pull / SOFT));
		if (!raf) raf = requestAnimationFrame(paint);
	}, { passive: true });
	addEventListener("touchend", end, { passive: true });
	addEventListener("touchcancel", end, { passive: true });
}
//#endregion
//#region src/ui/press.ts
var SEL = ".primary, .chip, .icon-btn, .tab-btn, .me-tile, .claim-all, .claim-badge, .pace-opt, .bd-tile, .tb-btn, .lp-step, .sh-tile, .lk-choice, .rw-btn";
var CALM = ".mushaf-strip, .studio, [data-view=\"reel\"], [data-view=\"kids\"]";
function initPress() {
	initStretch();
	if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
	const vs = springValues({
		from: .94,
		to: 1,
		stiffness: 420,
		damping: 13
	});
	const frames = vs.map((v) => ({ scale: `${v.toFixed(4)}` }));
	const ms = (vs.length - 1) * (1e3 / 60);
	let down = null;
	addEventListener("pointerdown", (e) => {
		const t = e.target?.closest?.(SEL);
		down = t && !t.closest(CALM) && !t.disabled ? t : null;
	}, {
		passive: true,
		capture: true
	});
	addEventListener("pointerup", (e) => {
		const t = e.target?.closest?.(SEL);
		if (!down || t !== down) {
			down = null;
			return;
		}
		down = null;
		t.animate(frames, {
			duration: ms,
			easing: "linear"
		});
	}, {
		passive: true,
		capture: true
	});
	addEventListener("pointercancel", () => {
		down = null;
	}, { passive: true });
}
//#endregion
export { initPress };
