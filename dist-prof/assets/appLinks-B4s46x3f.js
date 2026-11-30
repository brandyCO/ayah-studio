const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./esm-_2CquNZJ.js","./preload-helper-pLTTlFDv.js","./dist-5ubE-ycm.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import "./config-CTbKjme1.js";
import { i as isNative } from "./native-CXvNFce-.js";
//#region src/appLinks.ts
/** The app route in a shared link, or null. */
function routeOf(url) {
	try {
		const u = new URL(url);
		if (u.host !== new URL("https://ayah-studio.brandlift-888.workers.dev/").host) return null;
		const p = /^\/((?:s|t|rf|rc|rb|bp|relight|join)\/[^?#]+)$/.exec(u.pathname.replace(/\/+$/, ""));
		if (p) return `#/${p[1]}`;
		if (!/^\/i(\/|$)/.test(u.pathname)) return null;
		const r = u.hash.startsWith("#/") ? u.hash : u.searchParams.get("r") ?? "";
		return r.startsWith("#/") ? r : null;
	} catch {
		return null;
	}
}
var open = (url) => {
	const r = url ? routeOf(url) : null;
	if (r && location.hash !== r) location.hash = r;
};
async function initAppLinks() {
	if (!isNative()) return;
	const { App } = await __vitePreload(async () => {
		const { App } = await import("./esm-_2CquNZJ.js");
		return { App };
	}, __vite__mapDeps([0,1,2]), import.meta.url);
	App.addListener("appUrlOpen", (e) => open(e.url));
	open((await App.getLaunchUrl().catch(() => void 0))?.url);
}
initAppLinks();
//#endregion
export { routeOf };
