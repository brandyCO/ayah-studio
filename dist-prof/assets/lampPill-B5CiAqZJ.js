import { n as h } from "./dom-DKhyu8gd.js";
import { t as rt } from "./ranks-BuLb7hfF.js";
//#region src/ui/lampPill.ts
var lampPill = (n, big = false) => !n ? "" : h("span", {
	class: `rk-lamp l${n}${big ? " big" : ""}`,
	title: rt(`rk.lamp${n}`),
	"aria-label": rt(`rk.lamp${n}`)
}, lampSvg());
function lampSvg() {
	const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
	s.setAttribute("viewBox", "0 0 16 16");
	s.innerHTML = "<circle class=\"g\" cx=\"8\" cy=\"9\" r=\"7\"/><path class=\"e\" d=\"M5.2 4.6h5.6l.8 1.4H4.4z\"/><path class=\"b\" d=\"M4.4 6h7.2q1.4 3-1 6.2H5.4Q3 9 4.4 6z\"/><path class=\"f\" d=\"M8 7.2c1 1.1 1.2 1.9 1.2 2.5a1.2 1.2 0 0 1-2.4 0c0-.6.2-1.4 1.2-2.5z\"/><path class=\"t\" d=\"M6.8 3.4h2.4l-.4 1.2H7.2z\"/>";
	return s;
}
//#endregion
export { lampPill as t };
