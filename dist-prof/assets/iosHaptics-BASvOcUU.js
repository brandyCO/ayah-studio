import { c as registerPlugin, t as Capacitor } from "./dist-5ubE-ycm.js";
//#region src/iosHaptics.ts
var Haptic = registerPlugin("Haptic");
function installIosHaptics() {
	if (Capacitor.getPlatform() !== "ios" || !Capacitor.isPluginAvailable("Haptic")) return;
	const tap = (ms) => void Haptic.impact({ style: ms <= 10 ? "light" : ms <= 20 ? "medium" : "heavy" }).catch(() => {});
	const vibrate = (p) => {
		const parts = typeof p === "number" ? [p] : Array.from(p);
		let at = 0;
		parts.forEach((ms, i) => {
			if (i % 2 === 0 && ms > 0) {
				if (at === 0) tap(ms);
				else window.setTimeout(() => tap(ms), at);
			}
			at += Math.max(0, ms);
		});
		return true;
	};
	try {
		Object.defineProperty(navigator, "vibrate", {
			value: vibrate,
			configurable: true
		});
	} catch {}
}
//#endregion
export { installIosHaptics };
