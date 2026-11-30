import { _ as t, i as errMsg } from "./i18n-BgKUMknB.js";
//#region src/ui/dom.ts
/** Tiny element builder: h('button', { class: 'x', onclick: fn }, 'Label'). */
function h(tag, attrs = {}, ...children) {
	const el = document.createElement(tag);
	for (const [k, v] of Object.entries(attrs)) {
		if (v === void 0 || v === null || v === false) continue;
		if (k === "class") el.className = String(v);
		else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
		else if (k in el && k !== "list") el[k] = v;
		else el.setAttribute(k, v === true ? "" : String(v));
	}
	const kids = children.filter((c) => c !== null && c !== void 0 && c !== false);
	for (const c of kids) el.append(c);
	if (kids.length === 1 && kids[0] instanceof SVGElement) el.dataset.ico = "";
	return el;
}
var toastTimer = 0;
function toast(msg) {
	let el = document.querySelector(".toast");
	if (!el) {
		el = h("div", {
			class: "toast",
			role: "status"
		});
		document.body.append(el);
	}
	el.textContent = errMsg(msg);
	if ("showPopover" in el) {
		if (!el.popover) el.popover = "manual";
		try {
			if (el.matches(":popover-open")) el.hidePopover();
			el.classList.remove("show");
			el.showPopover();
			el.offsetWidth;
		} catch {}
	} else ([...document.querySelectorAll("dialog[open]")].pop() ?? document.body).append(el);
	el.classList.add("show");
	clearTimeout(toastTimer);
	toastTimer = window.setTimeout(() => el.classList.remove("show"), 2200);
}
var fmtTime = (s) => {
	return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};
/** A light tap felt in the hand (Android; ignored where vibration is not available or reduced motion is on). */
function haptic(ms = 8) {
	try {
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		navigator.vibrate?.(ms);
	} catch {}
}
/** A skeleton of a screen while it loads: a mushaf page (15 soft lines) or a list (a header and rows). */
function skeleton(kind) {
	if (kind === "page") return h("div", {
		class: "route-skel skel skel-page",
		"aria-busy": "true"
	}, ...Array.from({ length: 15 }, (_, i) => h("span", {
		class: "skel-line",
		style: i === 14 ? "width:58%" : ""
	})));
	return h("div", {
		class: "route-skel skel skel-list",
		"aria-busy": "true"
	}, h("span", { class: "skel-bar skel-title" }), h("span", { class: "skel-bar skel-search" }), ...Array.from({ length: 8 }, () => h("span", { class: "skel-row" }, h("span", { class: "skel-dot" }), h("span", { class: "skel-lines" }, h("span", { class: "skel-bar" }), h("span", { class: "skel-bar short" })))));
}
/** The studio's loading light (owner request 2026-11-19): motes of light drift in and gather into the gold
*  star while the reel gets ready. Transform / opacity only, so it stays smooth on a busy slow phone. */
var studioLoader = () => h("div", {
	class: "studio-load",
	"aria-hidden": "true"
}, h("i", { class: "sl-halo" }), ...[
	0,
	1,
	2,
	3,
	4,
	5,
	6,
	7
].map((i) => h("i", {
	class: "sl-m",
	style: `--a:${i * 45 + 20}deg;--d:${i * .37 % 1.6}s`
})), h("i", { class: "sl-star" }));
/** The studio's frame shown at once while its code and the reel load (main.ts; the editor replaces it). */
var studioShell = () => h("div", {
	class: "studio studio-shell",
	"aria-busy": "true"
}, h("header", { class: "studio-top" }, h("span", { class: "shell-pill" }), h("span", { class: "shell-pill wide" })), h("div", { class: "studio-stage" }, h("div", { class: "stage loading" }, studioLoader())), h("div", { class: "transport" }), h("div", { class: "studio-bottom" }, h("span", { class: "shell-track" }), h("span", { class: "shell-track" }), h("span", { class: "shell-tools" })));
/** Rows of a list while it loads (search results, drafts; `dot`: with an avatar, as on Ranks). */
var skeletonRows = (n = 4, dot = false) => h("div", {
	class: `skel skel-rows${dot ? " with-dot" : ""}`,
	"aria-busy": "true",
	"aria-label": t("common.loading")
}, ...Array.from({ length: n }, () => h("span", { class: "skel-row" }, ...dot ? [h("span", { class: "skel-dot" })] : [], h("span", { class: "skel-lines" }, h("span", { class: "skel-bar" }), h("span", { class: "skel-bar short" })))));
var bound = /* @__PURE__ */ new Set();
/** `target.addEventListener(type, fn)` for as long as `el` is on the page. */
function listenWhile(el, target, type, fn) {
	target.addEventListener(type, fn);
	bound.add({
		el,
		target,
		type,
		fn
	});
}
/** Drops the listeners of pieces no longer on the page (main.ts, on each screen change). */
function sweepListeners() {
	for (const b of bound) if (!b.el.isConnected) {
		b.target.removeEventListener(b.type, b.fn);
		bound.delete(b);
	}
}
//#endregion
export { skeleton as a, studioShell as c, listenWhile as i, sweepListeners as l, h as n, skeletonRows as o, haptic as r, studioLoader as s, fmtTime as t, toast as u };
