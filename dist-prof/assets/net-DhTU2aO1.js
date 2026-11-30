//#region src/net.ts
/** The edge proxy (Cloudflare Worker); empty in builds without one. */
var EDGE = "".replace(/\/+$/, "");
/**
* The Cloudflare copy of the built site (code, data, fonts, backgrounds; worker `ayah-studio-files`,
* files/wrangler.toml), which has no bandwidth limit, beside the edge proxy on the same
* workers.dev address (or `VITE_FILES_URL`). Empty when unknown: then everything comes from the Pages site.
* Every caller falls back to the Pages site when it does not answer.
*/
var FILES = EDGE.replace(/^https:\/\/ayah-studio-pixabay\.([a-z0-9-]+\.workers\.dev)$/, "https://ayah-studio-files.$1").replace(/^(?!https:\/\/ayah-studio-files\.).*$/, "").replace(/\/+$/, "");
/** A random id for this install (shared with sync's device id). Nothing about the person. */
function installId() {
	try {
		let id = localStorage.getItem("deviceId");
		if (!id) {
			id = crypto.randomUUID().slice(0, 18);
			localStorage.setItem("deviceId", id);
		}
		return id;
	} catch {
		return "unknown";
	}
}
/**
* fetch() that gives up: a connection that is "on" but passes nothing (weak signal, captive Wi-Fi, a lift) would
* otherwise hold a request for minutes, so screens wait and sync stalls. After `ms` (or at once when the phone says it
* is offline) the request fails like any network error, and callers fall back to what the phone keeps and try again
* later. An abort signal passed in still works.
*/
function timedFetch(input, init = {}, ms = 15e3) {
	if (typeof navigator !== "undefined" && navigator.onLine === false) return Promise.reject(/* @__PURE__ */ new TypeError("Failed to fetch (offline)"));
	const ctl = new AbortController();
	const outer = init.signal;
	if (outer) {
		if (outer.aborted) ctl.abort(outer.reason);
		else outer.addEventListener("abort", () => ctl.abort(outer.reason), { once: true });
	}
	const t = setTimeout(() => ctl.abort(new DOMException("The connection is too slow", "TimeoutError")), ms);
	return fetch(input, {
		...init,
		signal: ctl.signal
	}).finally(() => clearTimeout(t));
}
/** `ms` spread randomly between half and one and a half times, so phones don't act in step. */
var jitter = (ms) => Math.round(ms * (.5 + Math.random()));
var DEFAULTS = {
	stock: true,
	popular: true,
	mushafDownload: true,
	syncMinutes: 1,
	leaguePulse: true,
	friendPulse: true
};
var KEY = "remoteConfig";
var TTL = 36e5;
var loading = null;
/** The switches (kept an hour on this device; the defaults when offline or without a proxy). */
function remoteConfig() {
	loading ??= (async () => {
		try {
			const c = JSON.parse(localStorage.getItem(KEY) ?? "null");
			if (c && Date.now() - c.at < TTL) return clean(c.v);
		} catch {}
		if (!EDGE) return DEFAULTS;
		try {
			const r = await timedFetch(`${EDGE}/config`, {}, 3e3);
			if (!r.ok) return DEFAULTS;
			const v = clean(await r.json());
			try {
				localStorage.setItem(KEY, JSON.stringify({
					at: Date.now(),
					v
				}));
			} catch {}
			return v;
		} catch {
			return DEFAULTS;
		}
	})();
	return loading;
}
function clean(v) {
	const o = { ...DEFAULTS };
	if (v && typeof v === "object") {
		for (const k of [
			"stock",
			"popular",
			"mushafDownload",
			"leaguePulse",
			"friendPulse"
		]) if (typeof v[k] === "boolean") o[k] = v[k];
		if (typeof v.syncMinutes === "number" && v.syncMinutes >= 0 && v.syncMinutes <= 120) o.syncMinutes = v.syncMinutes;
	}
	return o;
}
//#endregion
export { remoteConfig as a, jitter as i, FILES as n, timedFetch as o, installId as r, EDGE as t };
