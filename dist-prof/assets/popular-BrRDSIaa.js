import { a as SUPABASE_URL, i as SUPABASE_KEY } from "./config-CTbKjme1.js";
import { a as remoteConfig, o as timedFetch, r as installId, t as EDGE } from "./net-DhTU2aO1.js";
import { n as RECITERS } from "./reciters-CcksF1jw.js";
//#region src/data/popular.ts
var base = "./";
var rpc = (fn, body = {}) => fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
	method: "POST",
	headers: {
		apikey: SUPABASE_KEY,
		"Content-Type": "application/json"
	},
	body: JSON.stringify(body)
});
/** Count an exported reel (fire and forget; offline or failing is fine). */
async function recordReel(reciterId, surah, from, to) {
	try {
		if (!(await remoteConfig()).popular) return;
		if (!(EDGE ? await timedFetch(`${EDGE}/reel?i=${installId()}`, {
			method: "POST",
			body: JSON.stringify({
				r: reciterId,
				s: surah,
				a: from,
				b: to
			})
		}).then((r) => r.ok || r.status === 429 || r.status === 400, () => false) : false)) await rpc("record_reel", {
			reciter_id: reciterId,
			s: surah,
			a_from: from,
			a_to: to
		});
	} catch {}
}
var parseRange = (key) => {
	const m = typeof key === "string" ? /^(\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?$/.exec(key) : null;
	if (!m) return null;
	const surah = +m[1], from = +m[2], to = m[3] ? +m[3] : from;
	return surah >= 1 && surah <= 114 && from >= 1 && to >= from && to - from < 10 ? {
		surah,
		from,
		to
	} : null;
};
var known = (id) => typeof id === "number" && RECITERS.some((r) => r.id === id);
var CACHE = "popular";
var TTL = 216e5;
var loading = null;
/** This week's popular reciters and ayat (kept for 6 hours on this device; empty when offline). */
function loadPopular() {
	loading ??= (async () => {
		try {
			const c = JSON.parse(localStorage.getItem(CACHE) ?? "null");
			if (c && Date.now() - c.at < TTL && Array.isArray(c.p?.reciters) && Array.isArray(c.p?.ayat)) return c.p;
		} catch {}
		const [counts, pick] = await Promise.all([remoteConfig().then(async (c) => {
			if (!c.popular) return null;
			const r = EDGE ? await timedFetch(`${EDGE}/popular`, {}, 8e3).catch(() => null) : null;
			return r?.ok ? r : rpc("popular_this_week");
		}).then((r) => r?.ok ? r.json() : null).catch(() => null), fetch(`${base}data/trending.json?v=6c4bf3575ee3`).then((r) => r.ok ? r.json() : null).catch(() => null)]);
		const p = {
			reciters: [],
			ayat: []
		};
		if (known(pick?.reciter)) p.reciters.push({
			id: pick.reciter,
			trending: true
		});
		for (const r of counts?.reciters ?? []) if (known(r.id) && !p.reciters.some((x) => x.id === r.id)) p.reciters.push({
			id: r.id,
			trending: false
		});
		const pickAyah = parseRange(pick?.ayah);
		if (pickAyah) p.ayat.push({
			...pickAyah,
			trending: true
		});
		for (const a of counts?.ayat ?? []) {
			const r = parseRange(a.key);
			if (r && !p.ayat.some((x) => x.surah === r.surah && x.from === r.from && x.to === r.to)) p.ayat.push({
				...r,
				trending: false
			});
		}
		if (counts || pick) try {
			localStorage.setItem(CACHE, JSON.stringify({
				at: Date.now(),
				p
			}));
		} catch {}
		return p;
	})();
	loading.catch(() => {
		loading = null;
	});
	return loading;
}
var popularReciters = () => loadPopular().then((p) => p.reciters);
//#endregion
export { popularReciters as n, recordReel as r, loadPopular as t };
