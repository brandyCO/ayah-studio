import { n as h, r as haptic } from "./dom-DKhyu8gd.js";
import { u as unreadCount } from "./notifs-B88q7nrc.js";
/* empty css                   */
import { t as nt } from "./notifs-UWCEVi_n.js";
//#region src/ui/inbox.ts
/** The bell for a top bar: a count while something is new, kept current while on screen. */
function inboxBell() {
	const n = h("i", { class: "ib-n" });
	const el = h("button", {
		class: "icon-btn ib-bell",
		type: "button",
		onclick: () => {
			haptic(6);
			location.hash = "#/notifications";
		}
	}, bellSvg(), n);
	let last = -1;
	const paint = () => {
		if (!el.isConnected && last >= 0) {
			off();
			return;
		}
		const c = unreadCount();
		n.textContent = c > 9 ? "9+" : String(c);
		el.classList.toggle("has", c > 0);
		if (c > last && last >= 0) {
			el.classList.remove("ring");
			el.offsetWidth;
			el.classList.add("ring");
		}
		last = c;
		el.setAttribute("aria-label", c ? nt("nt.bell", { n: c }) : nt("nt.title"));
	};
	const evs = [
		"journey-changed",
		"garden-changed",
		"rank-cache",
		"notifs-changed",
		"sync-arrived",
		"hashchange"
	];
	const off = () => evs.forEach((e) => window.removeEventListener(e, paint));
	evs.forEach((e) => window.addEventListener(e, paint));
	if ("requestIdleCallback" in window) requestIdleCallback(paint, { timeout: 600 });
	else setTimeout(paint, 50);
	return el;
}
function bellSvg() {
	const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
	s.setAttribute("viewBox", "0 0 24 24");
	s.setAttribute("aria-hidden", "true");
	s.innerHTML = "<path d=\"M6 16.5V11a6 6 0 0 1 12 0v5.5l1.6 1.8H4.4z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M10 20.5a2.2 2.2 0 0 0 4 0\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"/>";
	return s;
}
//#endregion
export { inboxBell as t };
