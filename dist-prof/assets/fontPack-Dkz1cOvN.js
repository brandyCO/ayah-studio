import { c as registerPlugin, t as Capacitor } from "./dist-5ubE-ycm.js";
import { r as PUBLIC_URL } from "./config-CTbKjme1.js";
import { n as FILES } from "./net-DhTU2aO1.js";
var Pack = registerPlugin("FontPack");
var state = { state: "completed" };
var subs = /* @__PURE__ */ new Set();
/** Whether this page's font comes from the asset pack. */
var inPack = (page) => false;
/** Whether this page is still waiting for the pack (its font not on the phone yet). */
var packWaiting = (page) => inPack(page) && !state.path;
function packState() {
	return state;
}
function onPack(f) {
	subs.add(f);
	return () => subs.delete(f);
}
function allowMobileData() {
	return Pack.allowMobileData().then((r) => r.ok, () => false);
}
/** Resolves on the next pack change, the connection coming back, or after `ms`. */
function nextChance(ms) {
	return new Promise((resolve) => {
		let un = () => {};
		const done = () => {
			un();
			window.removeEventListener("online", done);
			clearTimeout(timer);
			resolve();
		};
		un = onPack(() => {
			if (state.path) done();
		});
		window.addEventListener("online", done);
		const timer = setTimeout(done, ms);
	});
}
async function loadFace(family, url) {
	try {
		const f = await new FontFace(family, `url(${url})`, { display: "block" }).load();
		document.fonts.add(f);
		return true;
	} catch {
		return false;
	}
}
/**
* Loads a pack page's font as `family`. Never fails: it waits for the pack (or for a connection to fetch just this
* page from our site), so the page shows the preparing card instead of an error or a wrong font.
*/
async function loadPackFont(page, family) {
	const fromPack = () => Capacitor.convertFileSrc(`${state.path}/qcf-v2/p${page}.woff2`);
	const sites = [FILES && `${FILES}/fonts/qcf-v2/p${page}.woff2`, `${PUBLIC_URL}fonts/qcf-v2/p${page}.woff2`].filter(Boolean);
	const nearly = state.state === "transferring" || !!state.total && (state.done ?? 0) / state.total > .9;
	if (!state.path && nearly) await nextChance(1200);
	for (let wait = 2e3;; wait = Math.min(wait * 2, 3e4)) {
		if (state.path && await loadFace(family, fromPack())) return;
		if (navigator.onLine !== false) {
			for (const u of sites) if (await loadFace(family, u)) return;
		}
		await nextChance(wait);
	}
}
//#endregion
export { packState as a, onPack as i, inPack as n, packWaiting as o, loadPackFont as r, allowMobileData as t };
