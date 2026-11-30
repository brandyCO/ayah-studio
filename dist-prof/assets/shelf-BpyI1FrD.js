import { n as h, r as haptic } from "./dom-DKhyu8gd.js";
import { P as pageLast } from "./journey-DH50JNp1.js";
import { t as fe } from "./front-BN6Y0dwF.js";
//#region src/ui/shelf.ts
/** First page of each juz in the Madinah mushaf (604 pages): juz 1 page 1, then every 20 pages from page 22. */
var juzStart = (j) => j === 1 ? 1 : 20 * (j - 1) + 2;
var juzEnd = (j) => j === 30 ? 604 : juzStart(j + 1) - 1;
function shelf(open) {
	const last = pageLast();
	let total = 0;
	const book = (j) => {
		const a = juzStart(j), b = juzEnd(j);
		let read = 0, first = 0;
		for (let p = a; p <= b; p++) if (last[p]) read++;
		else if (!first) first = p;
		total += read;
		const f = read / (b - a + 1);
		const full = read === b - a + 1;
		return h("button", {
			class: `sh-book${full ? " full" : read ? " some" : " empty"}`,
			type: "button",
			style: `--f:${f.toFixed(3)};--h:${84 + j * 37 % 5 * 4}%`,
			"aria-label": fe("gs.book", {
				j,
				n: read,
				of: b - a + 1
			}),
			onclick: () => {
				haptic(6);
				open(first || a);
			}
		}, h("span", {
			class: "sh-gold",
			"aria-hidden": "true"
		}), h("span", { class: "sh-n" }, String(j)));
	};
	const row = (from) => h("div", { class: "sh-row" }, ...Array.from({ length: 15 }, (_, i) => book(from + i)));
	const rows = [row(1), row(16)];
	const done = total >= 604;
	return h("section", { class: `me-card sh${done ? " done" : ""}` }, h("div", { class: "me-row" }, h("h2", { class: "me-h" }, fe("gs.title")), h("b", { class: "sh-count" }, `${total} / 604`)), h("div", { class: "sh-case" }, ...rows), h("p", { class: "muted small" }, done ? fe("gs.done") : fe("gs.sub")));
}
//#endregion
export { shelf };
