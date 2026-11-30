//#region src/ui/backCloses.ts
var SELF_MANAGED = [
	"sh-page",
	"fr-page",
	"lw-page"
];
var stack = [];
var seq = 0;
var ignorePops = 0;
var openedAt = /* @__PURE__ */ new WeakMap();
/** A new screen: close the sheets the last one left open (a sheet opened in the last moment
*  belongs to the new screen, e.g. one opened just before its address was set). */
function closeSheetsOnRoute() {
	const now = performance.now();
	for (const d of document.querySelectorAll("dialog[open]")) {
		if (d.dataset.keep !== void 0) continue;
		const at = openedAt.get(d);
		if (at !== void 0 && now - at < 400) continue;
		d.close();
	}
}
function prune() {
	for (let i = stack.length - 1; i >= 0; i--) {
		const s = stack[i];
		if (!s.d.open || !s.d.isConnected) stack.splice(i, 1);
	}
}
function goBackQuietly() {
	ignorePops++;
	history.back();
}
var showModal = HTMLDialogElement.prototype.showModal;
HTMLDialogElement.prototype.showModal = function() {
	showModal.call(this);
	backCloses(this);
};
/** Gives an open sheet its history entry, so back closes it. Called by `showModal()`; a sheet opened with `show()`
*  inside a full page (no `inert` on everything behind it, which restyles the whole page) calls it itself. */
function backCloses(d) {
	openedAt.set(d, performance.now());
	if (SELF_MANAGED.some((c) => d.classList.contains(c))) return;
	if (stack.some((s) => s.d === d)) return;
	const id = ++seq;
	try {
		history.pushState({
			...history.state ?? {},
			__sheet: id
		}, "");
	} catch {
		return;
	}
	stack.push({
		d,
		id
	});
	d.addEventListener("close", function onClose() {
		d.removeEventListener("close", onClose);
		const i = stack.findIndex((s) => s.id === id);
		if (i >= 0) stack.splice(i, 1);
		if (history.state?.__sheet === id) goBackQuietly();
	});
}
window.addEventListener("popstate", (e) => {
	if (ignorePops > 0) {
		ignorePops--;
		e.stopImmediatePropagation();
		return;
	}
	prune();
	const top = stack[stack.length - 1];
	const at = history.state?.__sheet;
	if (top && at !== top.id && !(at && at > top.id)) {
		e.stopImmediatePropagation();
		const ev = new Event("cancel", { cancelable: true });
		if (top.d.dispatchEvent(ev)) {
			stack.pop();
			top.d.close();
		} else try {
			history.pushState({
				...history.state ?? {},
				__sheet: top.id
			}, "");
		} catch {}
		return;
	}
	if (at && !stack.some((s) => s.id === at)) {
		e.stopImmediatePropagation();
		goBackQuietly();
	}
});
//#endregion
export { closeSheetsOnRoute as n, backCloses as t };
