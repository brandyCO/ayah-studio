//#region src/ui/suraName.ts
var faces = /* @__PURE__ */ new Map();
function loadSuraFont(n) {
	if (!faces.has(n)) {
		const url = `./fonts/suras/s${String(n).padStart(3, "0")}.woff2`;
		const p = new FontFace(`sn${n}`, `url(${url})`, { display: "block" }).load().then((f) => void document.fonts.add(f));
		p.catch(() => faces.delete(n));
		faces.set(n, p);
	}
	return faces.get(n);
}
function suraName(n) {
	loadSuraFont(n).catch(() => {});
	const el = document.createElement("span");
	el.className = "surah-name";
	el.style.fontFamily = `sn${n}`;
	el.textContent = String(n).padStart(3, "0");
	return el;
}
//#endregion
export { suraName as n, loadSuraFont as t };
