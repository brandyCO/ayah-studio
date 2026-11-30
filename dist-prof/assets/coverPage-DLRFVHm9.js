//#region src/ui/coverPage.ts
var count = 0;
var covered = [];
var timer = 0;
var keepers = /* @__PURE__ */ new Set();
/** Covers the page behind `sheet` after `delay` ms (once it has slid in); call the returned function as it closes. */
function coverPage(sheet, delay = 380) {
	count++;
	keepers.add(sheet);
	clearTimeout(timer);
	timer = window.setTimeout(() => {
		if (count <= 0) return;
		for (const c of document.body.children) {
			if (keepers.has(c) || c.classList.contains("page-off") || c.tagName === "DIALOG" || c.tagName === "SCRIPT") continue;
			c.classList.add("page-off");
			covered.push(c);
		}
	}, delay);
	let done = false;
	return () => {
		if (done) return;
		done = true;
		count = Math.max(0, count - 1);
		keepers.delete(sheet);
		if (count) return;
		clearTimeout(timer);
		for (const c of covered) c.classList.remove("page-off");
		covered = [];
	};
}
/** For a full-page dialog just opened: covers the page behind it until it closes. */
function coverWhileOpen(d, delay) {
	const off = coverPage(d, delay);
	d.addEventListener("close", off, { once: true });
}
//#endregion
export { coverWhileOpen as t };
