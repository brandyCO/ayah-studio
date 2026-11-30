//#region src/lite.ts
var KEY = "liteMode";
function liteSetting() {
	try {
		const v = localStorage.getItem(KEY);
		if (v === "on" || v === "off") return v;
	} catch {}
	return "auto";
}
/** What Auto decides for this device, and why (shown in Device check). */
function liteAuto() {
	const nav = navigator;
	const mem = nav.deviceMemory, cores = navigator.hardwareConcurrency;
	if (nav.connection?.saveData) return {
		on: true,
		saveData: true
	};
	if (mem && mem <= 3) return {
		on: true,
		mem
	};
	if (cores && cores <= 4) return {
		on: true,
		cores
	};
	return {
		on: false,
		mem,
		cores
	};
}
var liteMode = () => {
	const s = liteSetting();
	return s === "on" || s === "auto" && liteAuto().on;
};
function setLiteSetting(s) {
	try {
		if (s === "auto") localStorage.removeItem(KEY);
		else localStorage.setItem(KEY, s);
	} catch {}
	applyLite();
}
/** `html.lite` switches the heavy decorations off in the styles. */
function applyLite() {
	document.documentElement.classList.toggle("lite", liteMode());
}
//#endregion
export { setLiteSetting as a, liteSetting as i, liteAuto as n, liteMode as r, applyLite as t };
