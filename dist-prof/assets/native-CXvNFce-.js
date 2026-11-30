const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./esm-CwcgSppw.js","./preload-helper-pLTTlFDv.js","./dist-5ubE-ycm.js","./synapse-DhWU51FR.js","./definitions-bBBrw93C.js","./esm-BLNUsuAl.js"])))=>i.map(i=>d[i]);
import { _ as t, l as lang } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { c as registerPlugin, t as Capacitor } from "./dist-5ubE-ycm.js";
import { r as PUBLIC_URL } from "./config-CTbKjme1.js";
//#region src/native.ts
var isNative = () => Capacitor.isNativePlatform();
/** The iPhone app (ios/, docs/ios.md). */
var isIOS = () => Capacitor.getPlatform() === "ios";
/** 'android' | 'ios' | 'web', for reports and usage counts. */
var platform = () => Capacitor.getPlatform();
/** Whether this app build has one of our own native plugins (the iPhone has no widgets, Play font pack or
*  Android media service; those parts hide or skip themselves). */
var hasPlugin = (name) => isNative() && Capacitor.isPluginAvailable(name);
/** Our own small native plugin (android/…/MediaScanPlugin.java): adds a written file to the gallery now. */
var MediaScan = registerPlugin("MediaScan");
var CHUNK = 3145728;
function base64(blob) {
	return new Promise((resolve, reject) => {
		const r = new FileReader();
		r.onload = () => resolve(String(r.result).slice(String(r.result).indexOf(",") + 1));
		r.onerror = () => reject(r.error);
		r.readAsDataURL(blob);
	});
}
/** Writes the video to Movies/Ayah Studio (else Documents/Ayah Studio, else the app's own folder). iPhone: to the
*  app's Documents/Ayah Studio (the Files app shows it), then copied into Photos (ios/App/App/MediaScanPlugin.swift). */
async function saveVideo(blob, name, onProgress) {
	const { Filesystem, Directory } = await __vitePreload(async () => {
		const { Filesystem, Directory } = await import("./esm-CwcgSppw.js");
		return {
			Filesystem,
			Directory
		};
	}, __vite__mapDeps([0,1,2,3,4]), import.meta.url);
	if (isIOS()) return saveVideoIOS(blob, name, onProgress);
	try {
		if ((await Filesystem.checkPermissions()).publicStorage !== "granted") await Filesystem.requestPermissions();
	} catch {}
	const targets = [
		{
			directory: Directory.ExternalStorage,
			path: `Movies/Ayah Studio/${name}`,
			where: "Movies/Ayah Studio"
		},
		{
			directory: Directory.Documents,
			path: `Ayah Studio/${name}`,
			where: "Documents/Ayah Studio"
		},
		{
			directory: Directory.External,
			path: name,
			where: "the app's own folder"
		}
	];
	let lastErr;
	for (const t of targets) try {
		for (let at = 0; at < blob.size || at === 0; at += CHUNK) {
			const data = await base64(blob.slice(at, at + CHUNK));
			if (at === 0) await Filesystem.writeFile({
				directory: t.directory,
				path: t.path,
				data,
				recursive: true
			});
			else await Filesystem.appendFile({
				directory: t.directory,
				path: t.path,
				data
			});
			onProgress?.(Math.min(1, (at + CHUNK) / blob.size));
		}
		const { uri } = await Filesystem.getUri({
			directory: t.directory,
			path: t.path
		});
		if (t.directory !== Directory.External) {
			const path = decodeURIComponent(uri.replace(/^file:\/\//, ""));
			await MediaScan.scan({
				path,
				mime: blob.type.split(";")[0] || "video/mp4"
			}).catch((e) => console.warn("Media scan failed", e));
		}
		return {
			uri,
			where: t.where
		};
	} catch (e) {
		console.warn(`Could not save to ${t.where}`, e);
		lastErr = e;
		await Filesystem.deleteFile({
			directory: t.directory,
			path: t.path
		}).catch(() => {});
	}
	throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}
async function writeChunks(blob, directory, path, onProgress) {
	const { Filesystem } = await __vitePreload(async () => {
		const { Filesystem } = await import("./esm-CwcgSppw.js");
		return { Filesystem };
	}, __vite__mapDeps([0,1,2,3,4]), import.meta.url);
	for (let at = 0; at < blob.size || at === 0; at += CHUNK) {
		const data = await base64(blob.slice(at, at + CHUNK));
		if (at === 0) await Filesystem.writeFile({
			directory,
			path,
			data,
			recursive: true
		});
		else await Filesystem.appendFile({
			directory,
			path,
			data
		});
		onProgress?.(Math.min(1, (at + CHUNK) / blob.size));
	}
	return (await Filesystem.getUri({
		directory,
		path
	})).uri;
}
async function saveVideoIOS(blob, name, onProgress) {
	const { Directory } = await __vitePreload(async () => {
		const { Directory } = await import("./esm-CwcgSppw.js");
		return { Directory };
	}, __vite__mapDeps([0,1,2,3,4]), import.meta.url);
	const uri = await writeChunks(blob, Directory.Documents, `Ayah Studio/${name}`, onProgress);
	const mime = blob.type.split(";")[0] || "video/mp4";
	try {
		await MediaScan.scan({
			path: uri,
			mime
		});
		return {
			uri,
			where: t("ios.photos")
		};
	} catch (e) {
		console.warn("Not added to Photos", e);
		return {
			uri,
			where: t("ios.files")
		};
	}
}
/** Opens the Android share sheet (Instagram, TikTok, WhatsApp …) for a saved file. */
async function shareFile(uri, title, text) {
	const { Share } = await __vitePreload(async () => {
		const { Share } = await import("./esm-BLNUsuAl.js");
		return { Share };
	}, __vite__mapDeps([5,1,2]), import.meta.url);
	await Share.share({
		files: [uri],
		dialogTitle: title,
		...text ? { text } : {}
	});
}
/** Opens the share sheet for several saved files at once (WhatsApp Status takes them in order). */
async function shareFiles(uris, title, text) {
	const { Share } = await __vitePreload(async () => {
		const { Share } = await import("./esm-BLNUsuAl.js");
		return { Share };
	}, __vite__mapDeps([5,1,2]), import.meta.url);
	await Share.share({
		files: uris,
		dialogTitle: title,
		...text ? { text } : {}
	});
}
/** Writes a text file to the app's cache and opens the share sheet for it (data export). */
async function shareTextFile(name, text) {
	const { Filesystem, Directory, Encoding } = await __vitePreload(async () => {
		const { Filesystem, Directory, Encoding } = await import("./esm-CwcgSppw.js");
		return {
			Filesystem,
			Directory,
			Encoding
		};
	}, __vite__mapDeps([0,1,2,3,4]), import.meta.url);
	const { uri } = await Filesystem.writeFile({
		directory: Directory.Cache,
		path: name,
		data: text,
		encoding: Encoding.UTF8
	});
	await shareFile(uri, name);
}
/** Addresses with their own link preview (files/share.js on the public web app): an ayah or surah, a reel look,
*  and the invites. Shared as real paths (`/s/11/90`), because link previews never see what follows a `#`. */
var PREVIEWED = /^#\/((?:s|t|rf|rc|rb|bp|relight|join)\/[^?#]+)$/;
/** A link to an app address (e.g. `#/rc/CODE`) that works for anyone. It opens the installed app on that address
*  (iPhone Universal Links, Android App Links: `public/.well-known/`, AndroidManifest), else the store listing once
*  `public/i/stores.json` says the app is there, else the web app (`public/i/index.html`). Addresses with a preview
*  become `{PUBLIC_URL}s/11/90` (own banner and title; Arabic titles with `?l=ar`; files/share.js sends the visitor
*  on through /i/), the rest `{PUBLIC_URL}i/#/…`. Always the public site, also inside the apps (https://localhost). */
var shareableLink = (hash) => {
	const m = PREVIEWED.exec(hash);
	if (m) return `${PUBLIC_URL}${m[1]}${lang() === "ar" ? "?l=ar" : ""}`;
	return `${PUBLIC_URL}i/${hash}`;
};
var ExportService = registerPlugin("ExportService");
var guards = 0;
/**
* Android app: while a reel is being made, a foreground service with a progress notification keeps
* the app running when the user leaves it or turns the screen off; Cancel there calls `onCancel`.
* Elsewhere (web) it does nothing.
*/
function exportGuard(title, cancel, onCancel) {
	if (!hasPlugin("ExportService")) return {
		progress() {},
		stop() {}
	};
	let last = -1;
	let stopped = false;
	guards++;
	const listener = ExportService.addListener("cancel", onCancel).catch(() => null);
	ExportService.start({
		title,
		cancel,
		channel: t("notif.exportChannel")
	}).catch((e) => console.warn("Export service not started", e));
	return {
		progress(f) {
			const pct = Math.round(f * 100);
			if (stopped || pct === last) return;
			last = pct;
			ExportService.progress({ percent: pct }).catch(() => {});
		},
		stop() {
			if (stopped) return;
			stopped = true;
			if (--guards === 0) ExportService.stop().catch(() => {});
			listener.then((l) => l?.remove());
		}
	};
}
var PlaybackService = registerPlugin("PlaybackService");
var playbackListener = null;
/**
* Android app: while the Listen player is open, a media notification (previous / play-pause / next / stop)
* and a foreground service keep the recitation going when the user leaves the app or the screen goes off.
* `show` again updates it; `hide` ends it. Elsewhere (web) it does nothing.
*/
var listenGuard = {
	show(title, text, playing, labels, onButton) {
		if (!hasPlugin("PlaybackService")) return;
		playbackListener ??= PlaybackService.addListener("button", (e) => listenGuard.onButton?.(e.b)).catch(() => null);
		listenGuard.onButton = onButton;
		PlaybackService.show({
			title,
			text,
			playing,
			labels,
			channel: t("notif.listenChannel")
		}).catch(() => {});
	},
	hide() {
		if (!hasPlugin("PlaybackService")) return;
		listenGuard.onButton = null;
		PlaybackService.hide().catch(() => {});
	},
	onButton: null
};
//#endregion
export { listenGuard as a, shareFile as c, shareableLink as d, isNative as i, shareFiles as l, hasPlugin as n, platform as o, isIOS as r, saveVideo as s, exportGuard as t, shareTextFile as u };
