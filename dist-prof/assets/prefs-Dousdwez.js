//#region src/ui/prefs.ts
var SYNCED_PREFS = [
	"readerMode",
	"reelReciter",
	"reelLook",
	"timeTint",
	"lastRead",
	"translation",
	"brandTheme",
	"journeyPlan",
	"pageSeconds"
];
function prefTimes() {
	try {
		const v = JSON.parse(localStorage.getItem("prefsAt") ?? "{}");
		return v && typeof v === "object" ? v : {};
	} catch {
		return {};
	}
}
/** Records that a synced preference changed now. */
function touchPref(key) {
	try {
		localStorage.setItem("prefsAt", JSON.stringify({
			...prefTimes(),
			[key]: Date.now()
		}));
	} catch {}
	window.dispatchEvent(new CustomEvent("prefs-changed", { detail: key }));
}
/** Gives a synced preference set before it was synced a change time (only when it has none). */
function seedPrefTime(key, at) {
	const times = prefTimes();
	if (times[key] || !(at > 0)) return;
	try {
		localStorage.setItem("prefsAt", JSON.stringify({
			...times,
			[key]: at
		}));
	} catch {}
}
/** Synced preferences with their change times (for syncing). */
function prefRecords() {
	const at = prefTimes();
	const out = {};
	for (const k of SYNCED_PREFS) try {
		out[k] = {
			v: localStorage.getItem(k),
			at: at[k] ?? 0
		};
	} catch {}
	return out;
}
/** True when this device holds a newer choice than `remote` for any of `keys` (default: all synced
*  preferences), so the document has to be sent again. */
function prefsBehind(remote, keys = SYNCED_PREFS) {
	const times = prefTimes();
	const r = remote && typeof remote === "object" ? remote : {};
	return keys.some((k) => (times[k] ?? 0) > (typeof r[k]?.at === "number" ? r[k].at : 0));
}
/** Takes the newer value of each preference from another device. Returns true if any changed. */
function mergePrefs(remote) {
	if (!remote || typeof remote !== "object") return false;
	const times = prefTimes();
	let changed = false;
	for (const k of SYNCED_PREFS) {
		const r = remote[k];
		if (!r || typeof r.at !== "number" || r.at <= (times[k] ?? 0)) continue;
		if (r.v !== null && typeof r.v !== "string") continue;
		if (typeof r.v === "string" && r.v.length > 2e4) continue;
		try {
			if (r.v === null) localStorage.removeItem(k);
			else localStorage.setItem(k, r.v);
			times[k] = r.at;
			changed = true;
		} catch {}
	}
	if (changed) try {
		localStorage.setItem("prefsAt", JSON.stringify(times));
	} catch {}
	return changed;
}
function readerMode() {
	try {
		return localStorage.getItem("readerMode") === "translation" ? "translation" : "mushaf";
	} catch {
		return "mushaf";
	}
}
function setReaderMode(m) {
	try {
		localStorage.setItem("readerMode", m);
	} catch {}
	touchPref("readerMode");
}
/** Last reciter picked in the editor (QDC id); also used for the length estimate while selecting. */
function reelReciter(fallback) {
	try {
		const v = Number(localStorage.getItem("reelReciter"));
		return Number.isInteger(v) && v > 0 ? v : fallback;
	} catch {
		return fallback;
	}
}
function setReelReciter(id) {
	try {
		localStorage.setItem("reelReciter", String(id));
	} catch {}
	touchPref("reelReciter");
}
/** The look of the last reel (text mode, mood settings, colours, pacing…), applied to the next one. */
function reelLook() {
	try {
		const look = JSON.parse(localStorage.getItem("reelLook") ?? "null");
		if (look && typeof look === "object" && !localStorage.getItem("pauseReset")) {
			localStorage.setItem("pauseReset", "1");
			if (look.pause) {
				look.pause = 0;
				localStorage.setItem("reelLook", JSON.stringify(look));
			}
		}
		if (look && typeof look === "object" && !localStorage.getItem("markDefault")) {
			localStorage.setItem("markDefault", "1");
			if (look.watermark === false) {
				look.watermark = true;
				localStorage.setItem("reelLook", JSON.stringify(look));
			}
		}
		return look;
	} catch {
		return null;
	}
}
function setReelLook(look) {
	try {
		localStorage.setItem("reelLook", JSON.stringify(look));
	} catch {}
	touchPref("reelLook");
}
/** Where the user was reading (`#/s/{surah}/{ayah}`): the app reopens there; Al-Fatiha the first time. */
var READ = /^#\/s\/\d{1,3}(\/\d{1,3})?$/;
/** Journey mode (owner decision 2026-11-30): the first tab is "My path" and opens the Learn path instead of the
*  mushaf, for people who like to memorise step by step. Off by default; synced with the account (cloud/kv.ts). */
function pathMode() {
	try {
		return localStorage.getItem("learnPathMode") === "on";
	} catch {
		return false;
	}
}
function setPathMode(on) {
	try {
		localStorage.setItem("learnPathMode", on ? "on" : "off");
	} catch {}
	window.dispatchEvent(new Event("path-mode"));
}
function lastRead() {
	try {
		const h = localStorage.getItem("lastRead");
		if (h && READ.test(h)) return h;
	} catch {}
	return "#/s/1";
}
function setLastRead(hash) {
	if (!READ.test(hash)) return;
	try {
		if (localStorage.getItem("lastRead") === hash) return;
		localStorage.setItem("lastRead", hash);
	} catch {}
	touchPref("lastRead");
}
/** The first-run tour (src/ui/tour.ts) was shown or skipped on this device. */
function tourSeen() {
	try {
		return !!localStorage.getItem("tourSeen");
	} catch {
		return true;
	}
}
function markTourSeen() {
	try {
		localStorage.setItem("tourSeen", "1");
	} catch {}
}
/** Export size last picked in the studio (1080P / 720P), this device only. */
function exportQuality() {
	try {
		return localStorage.getItem("exportQuality") === "1280" ? 1280 : 1920;
	} catch {
		return 1920;
	}
}
function setExportQuality(q) {
	try {
		localStorage.setItem("exportQuality", String(q));
	} catch {}
}
//#endregion
export { setReelLook as _, mergePrefs as a, tourSeen as b, prefsBehind as c, reelReciter as d, seedPrefTime as f, setReaderMode as g, setPathMode as h, markTourSeen as i, readerMode as l, setLastRead as m, exportQuality as n, pathMode as o, setExportQuality as p, lastRead as r, prefRecords as s, SYNCED_PREFS as t, reelLook as u, setReelReciter as v, touchPref as y };
