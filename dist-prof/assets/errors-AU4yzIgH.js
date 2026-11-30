const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./prod-CwaTIkMv.js","./rolldown-runtime-B-lAHAz2.js","./dist-Dmv5LykS.js","./dist-5ubE-ycm.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
//#region src/errors.ts
var DSN = "https://0c7a568f8a96fd268c7029a23457701f@o4512439928553472.ingest.de.sentry.io/4512439952932944";
var errorReportsOn = () => true;
var loading = null;
/** Sentry, loaded and set up once (crash reports and the Send feedback sheet share it); null without a DSN or offline. */
function sentry() {
	return loading ??= __vitePreload(() => import("./prod-CwaTIkMv.js").then((Sentry) => {
		Sentry.init({
			dsn: DSN,
			release: "6c4bf3575ee3",
			environment: location.protocol === "https:" && /(github\.io|workers\.dev)$/.test(location.hostname) ? "web" : "app",
			dataCollection: {
				userInfo: false,
				cookies: false,
				httpHeaders: false,
				httpBodies: [],
				urlQueryParams: false
			},
			tracesSampleRate: 0,
			sampleRate: 1,
			beforeSend(event) {
				if (!event.tags?.exit && Math.random() >= RATE) return null;
				if (event.request?.url) event.request.url = event.request.url.replace(/#\/([a-z]+).*/, "#/$1");
				return event;
			},
			beforeBreadcrumb: (b) => b.category === "navigation" || b.category === "ui.click" ? null : b
		});
		return Sentry;
	}), __vite__mapDeps([0,1]), import.meta.url).catch(() => {
		loading = null;
		return null;
	});
}
var RATE = Math.min(1, Math.max(0, .25));
/** Android: why the app was closed last time when it was not the user (crash, native crash, hang, the page's renderer
*  dying, killed for memory or by the phone's battery manager). The browser SDK cannot see those (owner 2026-11-24:
*  "suddenly it forced stop", nothing in Sentry); ExitsPlugin.java keeps them and they go here once, never sampled. */
async function sendExits(S) {
	const { Capacitor, registerPlugin } = await __vitePreload(async () => {
		const { Capacitor, registerPlugin } = await import("./dist-Dmv5LykS.js");
		return {
			Capacitor,
			registerPlugin
		};
	}, __vite__mapDeps([2,3]), import.meta.url);
	if (!Capacitor.isNativePlatform() || !Capacitor.isPluginAvailable("Exits")) return;
	const r = await registerPlugin("Exits").take().catch(() => null);
	if (!r) return;
	for (const e of r.exits) S.withScope((scope) => {
		scope.setLevel("fatal");
		scope.setTags({
			exit: e.reason,
			exit_when: e.importance ?? "",
			android_sdk: String(r.sdk),
			maker: r.maker
		});
		scope.setContext("exit", {
			...e,
			trace: void 0,
			at: new Date(e.time).toISOString(),
			model: r.model,
			ramMb: r.ramMb,
			lowRamDevice: r.lowRamDevice
		});
		if (e.trace) scope.setExtra("trace", e.trace);
		scope.setFingerprint([
			"app-exit",
			e.reason,
			e.trace && e.reason === "crash" ? e.description.split(":")[0] : ""
		]);
		S.captureMessage(`App closed: ${e.reason}${e.description ? ` (${e.description.slice(0, 120)})` : ""}`);
	});
}
function initErrors() {
	const early = [];
	const keep = (e) => {
		if (early.length < 5) early.push(e);
	};
	const onError = (e) => keep(e.error ?? e.message);
	const onReject = (e) => keep(e.reason);
	addEventListener("error", onError);
	addEventListener("unhandledrejection", onReject);
	const start = () => void sentry().then((S) => {
		removeEventListener("error", onError);
		removeEventListener("unhandledrejection", onReject);
		if (S) for (const e of early.splice(0)) S.captureException(e);
		if (S) sendExits(S).catch(() => {});
	});
	setTimeout(() => {
		if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 5e3 });
		else start();
	}, 8e3);
}
//#endregion
export { initErrors as n, sentry as r, errorReportsOn as t };
