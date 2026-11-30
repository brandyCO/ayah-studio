const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./player-BSm7GR8q.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./dom-DKhyu8gd.js","./icons-YSrudWjy.js","./prefs-Dousdwez.js","./native-CXvNFce-.js","./dist-5ubE-ycm.js","./config-CTbKjme1.js","./journey-DH50JNp1.js","./keptAudio-CKcDH_Fk.js","./qdc-DUe5GoDI.js","./db-DtrGoKOh.js","./reciters-CcksF1jw.js","./mp3quran-BOK-wKiq.js","./net-DhTU2aO1.js","./reciterDownload-DJDqNRIz.js","./quran-B448pIRj.js","./translations-B1_eCan4.js","./mushafDownload-Plx_pvKv.js","./mushaf-yNKrwBWf.js","./fontPack-Dkz1cOvN.js","./favStar-CxjTH2AF.js","./recordings-CeLF9wbD.js","./offlineMarks-f0_-rjTa.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
//#region src/ui/playerHub.ts
var shared = null;
var view = null;
var markAway = () => document.body.classList.toggle("listening-away", !!shared?.active() && !view);
/** player.ts: the shared player was made. */
function setShared(p) {
	shared = p;
}
var hubView = () => view;
var markListeningAway = markAway;
/** The shared player, loading its code first (the first play, a tap on an ayah while listening). */
async function loadPlayer(meta) {
	return (await __vitePreload(async () => {
		const { sharedPlayer } = await import("./player-BSm7GR8q.js");
		return { sharedPlayer };
	}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24]), import.meta.url)).sharedPlayer(meta);
}
/** The mushaf follows the recitation while it is open; returns the detach. */
function attachPlayer(v) {
	view = v;
	markAway();
	return () => {
		if (view === v) {
			view = null;
			markAway();
		}
	};
}
/** Once the attached view is built: what is playing now (the bar's room, the page, the lit ayah). */
function replayPosition() {
	if (!view || !shared?.active()) return;
	view.onShow(true);
	const pos = shared.position();
	if (pos) view.onPosition({
		s: pos.s,
		a: pos.a,
		w: null
	});
}
var playerActive = () => !!shared?.active();
/** Open the page being recited (the mushaf then tracks it). */
function followAlong() {
	const pos = shared?.position();
	if (!pos) return;
	try {
		sessionStorage.removeItem("tabIntent");
	} catch {}
	location.hash = `#/s/${pos.s}/${Math.max(1, pos.a)}`;
}
/** Screens with their own sound (the studio) pause it; the Kids space stops it. */
function quietPlayer(stop = false) {
	if (!shared?.active()) return;
	if (stop) shared.stop();
	else shared.pause();
}
window.addEventListener("player-quiet", () => quietPlayer());
//#endregion
export { markListeningAway as a, replayPosition as c, loadPlayer as i, setShared as l, followAlong as n, playerActive as o, hubView as r, quietPlayer as s, attachPlayer as t };
