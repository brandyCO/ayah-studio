//#region src/data/daily.ts
var base = "./";
var data = null;
function loadDaily() {
	data ??= fetch(`${base}data/daily.json?v=6c4bf3575ee3`).then((r) => {
		if (!r.ok) throw new Error(`daily.json: HTTP ${r.status}`);
		return r.json();
	});
	data.catch(() => {
		data = null;
	});
	return data;
}
/** Whole days from the epoch to `date`'s local calendar day (immune to daylight-saving shifts). */
function dayNumber(epoch, date) {
	const [y, m, d] = epoch.split("-").map(Number);
	return Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(y, m - 1, d)) / 864e5);
}
var pick = (d, date) => {
	const n = d.items.length;
	return d.items[(dayNumber(d.epoch, date) % n + n) % n];
};
async function todaysAyah(date = /* @__PURE__ */ new Date()) {
	return pick(await loadDaily(), date);
}
//#endregion
export { todaysAyah as i, loadDaily as n, pick as r, dayNumber as t };
