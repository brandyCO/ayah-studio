const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./esm-DKGdHL0M.js","./preload-helper-pLTTlFDv.js","./dist-5ubE-ycm.js","./synapse-DhWU51FR.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { i as isNative } from "./native-CXvNFce-.js";
//#region src/data/location.ts
var round = (x) => Math.round(x * 100) / 100;
var MAX_AGE = 216e5;
/** `ask`: the user tapped a button, so the permission may be asked for; otherwise only used when granted. */
async function getLocation(ask = true) {
	if (isNative()) return nativeLocation(ask);
	if (!navigator.geolocation) return {
		ok: false,
		why: "unsupported"
	};
	if (!ask) try {
		if ((await navigator.permissions?.query({ name: "geolocation" }))?.state !== "granted") return {
			ok: false,
			why: "denied"
		};
	} catch {
		return {
			ok: false,
			why: "denied"
		};
	}
	return new Promise((resolve) => {
		navigator.geolocation.getCurrentPosition((pos) => resolve({
			ok: true,
			lat: round(pos.coords.latitude),
			lng: round(pos.coords.longitude)
		}), (e) => resolve({
			ok: false,
			why: e.code === 1 ? "denied" : e.code === 2 ? "off" : "timeout"
		}), {
			maximumAge: MAX_AGE,
			timeout: 2e4
		});
	});
}
var why = (e) => {
	const m = String(e?.message ?? e).toLowerCase();
	if (/not enabled|disabled|services|turned off|location settings/.test(m)) return "off";
	if (/denied|permission/.test(m)) return "denied";
	return "timeout";
};
async function nativeLocation(ask) {
	try {
		const { Geolocation } = await __vitePreload(async () => {
			const { Geolocation } = await import("./esm-DKGdHL0M.js");
			return { Geolocation };
		}, __vite__mapDeps([0,1,2,3]), import.meta.url);
		const granted = (p) => p.location === "granted" || p.coarseLocation === "granted";
		let p = await Geolocation.checkPermissions();
		if (!granted(p)) {
			if (!ask) return {
				ok: false,
				why: "denied"
			};
			p = await Geolocation.requestPermissions({ permissions: ["coarseLocation"] });
			if (!granted(p)) return {
				ok: false,
				why: "denied"
			};
		}
		const pos = await Geolocation.getCurrentPosition({
			enableHighAccuracy: false,
			timeout: 2e4,
			maximumAge: MAX_AGE
		});
		return {
			ok: true,
			lat: round(pos.coords.latitude),
			lng: round(pos.coords.longitude)
		};
	} catch (e) {
		return {
			ok: false,
			why: why(e)
		};
	}
}
//#endregion
export { getLocation as t };
