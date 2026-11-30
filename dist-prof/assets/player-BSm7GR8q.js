const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./listenCache-BKczEySs.js","./keptAudio-CKcDH_Fk.js","./preload-helper-pLTTlFDv.js","./search--FxpyMfO.js","./search-DuytSQkG.js","./i18n-BgKUMknB.js","./translations-B1_eCan4.js","./prefs-Dousdwez.js","./quran-B448pIRj.js","./reflections-D7XloZq0.js","./db-DtrGoKOh.js","./report-663iP6S-.js","./report-DQ7TFoIw.js","./dom-DKhyu8gd.js","./config-CTbKjme1.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./dist-5ubE-ycm.js","./night-BhfMLmR5.js","./icons-YSrudWjy.js","./words-hPe8uOS3.js","./support-BsrACvQ_.js"])))=>i.map(i=>d[i]);
import { _ as t } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, u as toast } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { d as reelReciter, v as setReelReciter } from "./prefs-Dousdwez.js";
import { a as listenGuard } from "./native-CXvNFce-.js";
import { a as markListeningAway, l as setShared, n as followAlong, r as hubView } from "./playerHub-CXBNGFz8.js";
import { u as addListen } from "./journey-DH50JNp1.js";
import { i as playableUrl } from "./keptAudio-CKcDH_Fk.js";
import { r as qdcSurah } from "./qdc-DUe5GoDI.js";
import { a as everyayahUrl, c as reciterById, d as reciterPickerLabel, i as covers, m as wordsKey, n as RECITERS, o as groupRecordings } from "./reciters-CcksF1jw.js";
import { a as mp3quranSurah, o as alignedWords } from "./mp3quran-BOK-wKiq.js";
import { o as favouritesFirst } from "./reciterDownload-DJDqNRIz.js";
import { t as starButton } from "./favStar-CxjTH2AF.js";
import { i as stopSample, n as recordingChips, r as sampleButton, t as reciterSearchBox } from "./recordings-CeLF9wbD.js";
import { n as offlineSurahs } from "./offlineMarks-f0_-rjTa.js";
//#region src/data/basmala.ts
var data = null;
var load = () => {
	if (!data) {
		data = fetch("./data/basmala.json").then((r) => r.ok ? r.json() : {}, () => ({}));
		data.then((d) => {
			if (!Object.keys(d).length) data = null;
		});
	}
	return data;
};
var keyOf = (r) => r.mp3quran ? wordsKey(r) : r.qdc === false ? String(r.id) : `qdc${r.id}`;
function listed(ranges, s) {
	if (ranges === "all") return true;
	return ranges.split(",").some((p) => {
		const [a, b = a] = p.split("-").map(Number);
		return s >= a && s <= b;
	});
}
/** The Bismillah to play before this surah's recording, or null when the recording has its own (or none is due). */
async function basmalaBefore(r, s) {
	if (s === 9) return null;
	const e = (await load())[keyOf(r)];
	if (!e || !e.src || !listed(e.missing, s)) return null;
	if (e.src === "everyayah") {
		if (s === 1) return null;
	}
	if (e.src === "everyayah") return r.everyayah ? {
		url: everyayahUrl(r, 1, 1),
		from: 0,
		to: null
	} : null;
	if (e.src === "fatiha") {
		if (s === 1) return null;
		const q = await qdcSurah(r.id, 1);
		const v = q.timings.get("1:1");
		return v ? {
			url: q.audioUrl,
			from: v.timestamp_from / 1e3,
			to: v.timestamp_to / 1e3
		} : null;
	}
	const { surah, from, to } = e.src;
	return {
		url: (r.mp3quran ? await mp3quranSurah(r, surah) : await qdcSurah(r.id, surah)).audioUrl,
		from: from / 1e3,
		to: to / 1e3
	};
}
/** How this surah's recording opens: where its own Bismillah is recited (seconds) and where to start listening. */
async function openingOf(r, s) {
	const e = (await load())[keyOf(r)];
	const sp = e?.spans?.[String(s)];
	return {
		span: sp ? [sp[0] / 1e3, sp[1] / 1e3] : null,
		start: (e?.skip?.[String(s)] ?? 0) / 1e3,
		first: e?.first?.[String(s)] ?? null
	};
}
//#endregion
//#region src/ui/player.ts
var SHIFTED = /* @__PURE__ */ new Set([
	"2:181",
	"8:6",
	"13:37",
	"15:7",
	"27:20",
	"36:22",
	"37:130"
]);
var validSegs = (segs) => (Array.isArray(segs) ? segs : []).filter((x) => Array.isArray(x) && x.length >= 3 && x.slice(0, 3).every((n) => typeof n === "number" && Number.isFinite(n))).map((x) => [
	x[0],
	x[1],
	x[2]
]);
/** What an <audio> element should play: the copy on this device, else the stream, which is then kept
*  in the background for next time (listenCache.ts). */
async function local(url, tag) {
	const src = await playableUrl(url);
	if (src === url) __vitePreload(() => import("./listenCache-BKczEySs.js").then((m) => m.keepListened(url, tag)), __vite__mapDeps([0,1,2]), import.meta.url).catch(() => {});
	return src;
}
var REPEAT_KEY = "listenRepeat";
var savedRepeat = () => {
	try {
		const v = localStorage.getItem(REPEAT_KEY);
		return v === "ayah" || v === "surah" || v === "juz" ? v : "off";
	} catch {
		return "off";
	}
};
function createPlayer(o) {
	let audio = new Audio();
	audio.preload = "auto";
	let ahead = new Audio();
	ahead.preload = "auto";
	let aheadFor = 0;
	let surah = 0;
	let verses = [];
	let loadedFor = "";
	let shown = false;
	let raf = 0;
	let last = "";
	let cur = null;
	let req = 0;
	let perAyah = false;
	let using = null;
	let playing = 0;
	const listeners = /* @__PURE__ */ new Set();
	let repeat = savedRepeat();
	let bound = 0;
	let expect = null;
	const juz = [];
	__vitePreload(() => import("./search--FxpyMfO.js").then((m) => m.loadDivisions()), __vite__mapDeps([3,4,5,2,6,7,8,9,10]), import.meta.url).then((d) => {
		juz.push(...d.juz);
	}).catch(() => {});
	const before = (s, a, at) => s < at[0] || s === at[0] && a < at[1];
	const juzOf = (s, a) => {
		let j = 1;
		juz.forEach((at, i) => {
			if (!before(s, a, at)) j = i + 1;
		});
		return j;
	};
	/** Where playback goes once ayah a of surah s has been recited: on as recorded, stop, or another ayah. */
	function after(s, a) {
		if (repeat === "ayah") return {
			s,
			a
		};
		const next = a < o.meta[s - 1].ayahs ? {
			s,
			a: a + 1
		} : s < 114 ? {
			s: s + 1,
			a: 1
		} : null;
		if (repeat === "surah" && next?.s !== s) return {
			s,
			a: 1
		};
		if (bound && juz.length && (!next || juzOf(next.s, next.a) !== bound)) {
			if (repeat !== "juz") return "stop";
			const [js, ja] = juz[bound - 1];
			return {
				s: js,
				a: ja
			};
		}
		return next ? "go" : "stop";
	}
	function setRepeat(r) {
		repeat = r;
		try {
			localStorage.setItem(REPEAT_KEY, r);
		} catch {}
		const at = cur ?? pending;
		if (r === "juz" && !bound && at) bound = juzOf(at.s, Math.max(1, at.a));
		paint();
	}
	/** Play juz j from its first ayah to its last (then stop, or again with repeat juz). */
	function playJuz(j) {
		if (!juz[j - 1]) return;
		bound = j;
		const [s, a] = juz[j - 1];
		playFrom(s, a);
	}
	const tell = (pos) => {
		o.onPosition(pos);
		for (const f of listeners) f(pos);
	};
	const reciter = () => reciterById(reelReciter(7));
	/** The reciter for this surah: the chosen one, or the default when it has no checked recording of it. */
	function reciterIn(s) {
		const r = reciter();
		if (covers(r, s)) return r;
		const d = reciterById(7);
		toast(t("pl.notHere", {
			name: r.short,
			other: d.short
		}));
		return d;
	}
	const playBtn = h("button", {
		class: "icon-btn pl-play",
		"aria-label": "Play",
		onclick: () => toggle()
	});
	const label = h("span", { class: "pl-ref" });
	const who = h("button", {
		class: "pl-reciter",
		onclick: () => pickReciter()
	});
	const bar = h("div", {
		class: "player",
		role: "region",
		"aria-label": "Recitation player"
	}, h("button", {
		class: "icon-btn",
		"aria-label": "Previous ayah",
		onclick: () => step(-1)
	}, icon("left", 20)), playBtn, h("button", {
		class: "icon-btn",
		"aria-label": "Next ayah",
		onclick: () => step(1)
	}, icon("right", 20)), h("div", { class: "pl-info" }, label, who), h("button", {
		class: "icon-btn pl-follow",
		"aria-label": t("pl.follow"),
		title: t("pl.follow"),
		onclick: () => followAlong()
	}, icon("book", 20)), h("button", {
		class: "icon-btn pl-more",
		"aria-label": t("pl.more"),
		title: t("pl.more"),
		onclick: () => more()
	}, "⋯"), h("button", {
		class: "icon-btn",
		"aria-label": "Stop listening",
		onclick: () => stop()
	}, icon("close", 20)));
	let loading = false;
	let pending = null;
	function paint() {
		const playing = !audio.paused || introOn && !intro.paused;
		document.documentElement.classList.toggle("reciting", playing);
		playBtn.replaceChildren(loading ? h("span", { class: "spinner" }) : icon(playing ? "pause" : "play", 22));
		playBtn.setAttribute("aria-label", loading ? "Loading" : playing ? "Pause" : "Play");
		const at = loading && pending ? pending : cur;
		label.textContent = (repeat !== "off" ? "↻ " : "") + (at ? `${o.meta[at.s - 1].en} · ${at.s}:${at.a}${loading ? " · loading…" : ""}` : surah ? o.meta[surah - 1].en : "");
		who.textContent = `${(loading ? reciter() : using ?? reciter()).short} ▾`;
		if ("mediaSession" in navigator) {
			navigator.mediaSession.playbackState = playing ? "playing" : "paused";
			if (cur) navigator.mediaSession.metadata = new MediaMetadata({
				title: label.textContent,
				artist: (using ?? reciter()).name,
				album: "Ayah Studio"
			});
		}
		guard(playing);
	}
	let guardKey = "";
	let idleTimer = 0;
	function guard(playing) {
		clearTimeout(idleTimer);
		if (!shown) return;
		const at = cur ?? pending;
		const title = at ? `${o.meta[at.s - 1].en} · ${at.s}:${at.a}` : surah ? o.meta[surah - 1].en : t("pl.listening");
		const text = (using ?? reciter()).name;
		const key = `${title}|${text}|${playing}`;
		if (key !== guardKey) {
			guardKey = key;
			const show = (g) => g.show(title, text, playing, [
				t("pl.prev"),
				t("pl.play"),
				t("pl.pause"),
				t("pl.next"),
				t("pl.stop")
			], (b) => {
				if (b === "prev") step(-1);
				else if (b === "next") step(1);
				else if (b === "stop") stop();
				else toggle();
			});
			show(listenGuard);
		}
		if (!playing && !loading) idleTimer = window.setTimeout(() => {
			guardKey = "";
			listenGuard.hide();
		}, 6e5);
	}
	function show(on) {
		if (shown === on) return;
		shown = on;
		bar.classList.toggle("show", on);
		if (!on) {
			clearTimeout(idleTimer);
			guardKey = "";
			listenGuard.hide();
		}
		o.onShow(on);
	}
	let opening = {
		span: null,
		start: 0,
		first: null
	};
	async function load(s) {
		const r = reciterIn(s);
		const key = `${r.id}/${s}`;
		if (key === loadedFor) return true;
		const id = ++req;
		let url = "";
		if (r.qdc !== false || r.mp3quran) {
			const q = r.qdc !== false ? await qdcSurah(r.id, s) : await mp3quranSurah(r, s, true);
			if (id !== req) return false;
			verses = [...q.timings.values()].map((v) => ({
				a: Number(v.verse_key.split(":")[1]),
				from: v.timestamp_from,
				to: v.timestamp_to,
				words: r.qdc === false && SHIFTED.has(v.verse_key) ? [] : validSegs(v.segments)
			})).sort((x, y) => x.from - y.from);
			url = q.audioUrl;
			const op = await openingOf(r, s).catch(() => null);
			if (id !== req) return false;
			opening = op ?? {
				span: null,
				start: 0,
				first: null
			};
			const v1 = verses.find((v) => v.a === 1);
			if (opening.first !== null && v1?.words.length) {
				const f = opening.first;
				v1.words = v1.words.map((w, i) => i === 0 && w[1] < f && f < w[2] ? [
					w[0],
					f,
					w[2]
				] : w);
			}
		} else {
			opening = {
				span: null,
				start: 0,
				first: null
			};
			const words = await alignedWords(r, s);
			if (id !== req) return false;
			verses = Array.from({ length: o.meta[s - 1].ayahs }, (_, i) => ({
				a: i + 1,
				from: 0,
				to: 0,
				words: SHIFTED.has(`${s}:${i + 1}`) ? [] : validSegs(words[i + 1])
			}));
		}
		const src = url ? await local(url, `${r.id}:${s}`) : "";
		if (id !== req) return false;
		perAyah = !url;
		using = r;
		surah = s;
		loadedFor = key;
		if (src) audio.src = src;
		return true;
	}
	/** Play from the start of surah:ayah. */
	let calls = 0;
	async function playFrom(s, a) {
		const call = ++calls;
		expect = {
			s,
			a
		};
		if (juz.length) {
			if (bound && juzOf(s, Math.max(1, a)) !== bound) bound = 0;
			if (!bound && repeat === "juz") bound = juzOf(s, Math.max(1, a));
		}
		introDone?.(false);
		show(true);
		loading = true;
		pending = {
			s,
			a
		};
		paint();
		try {
			if (!await load(s)) return;
			const mine = req;
			const stale = () => mine !== req || call !== calls;
			const v = verses.find((x) => x.a === a) ?? verses[0];
			if (!v) throw new Error("No timings for this surah");
			let at = v.from;
			if (!perAyah && (a <= 1 || v.a !== a)) {
				const before = a <= 1 ? void 0 : verses.filter((x) => x.a < a).pop();
				at = before ? before.from : opening.start * 1e3;
			}
			if (perAyah) {
				playing = v.a;
				ahead.pause();
				const src = await local(everyayahUrl(using, s, v.a));
				if (stale()) return;
				audio.src = src;
				preload(v.a + 1);
			} else await seekTo(at / 1e3);
			if (stale()) return;
			if (a <= 1) {
				const b = await basmalaBefore(using, s).catch(() => null);
				if (mine !== req) return;
				if (b && !await playIntro(b)) return;
			}
			if (stale()) return;
			await audio.play();
		} catch (e) {
			if (e.name === "AbortError") return;
			if (call !== calls) return;
			toast(navigator.onLine ? t("pl.playFailed") : t("pl.needsNet"));
			console.warn("Recitation not played", e);
		}
		loading = false;
		paint();
	}
	const intro = new Audio();
	intro.preload = "auto";
	let introOn = false;
	let introDone = null;
	/** Plays the Bismillah; true when it finished, false when listening was stopped or moved on meanwhile. */
	async function playIntro(b) {
		const mine = req;
		intro.src = await local(b.url);
		if (mine !== req) return false;
		await new Promise((resolve, reject) => {
			if (intro.readyState >= 1) return resolve();
			intro.addEventListener("loadedmetadata", () => resolve(), { once: true });
			intro.addEventListener("error", () => reject(/* @__PURE__ */ new Error("the audio could not be loaded")), { once: true });
		});
		intro.currentTime = b.from;
		const end = b.to;
		return new Promise((resolve) => {
			const finish = (played) => {
				intro.removeEventListener("timeupdate", check);
				intro.removeEventListener("ended", ended);
				intro.pause();
				introOn = false;
				introDone = null;
				resolve(played && mine === req);
			};
			const check = () => {
				if (end !== null && intro.currentTime >= end) finish(true);
			};
			const ended = () => finish(true);
			intro.addEventListener("timeupdate", check);
			intro.addEventListener("ended", ended);
			introDone = finish;
			introOn = true;
			if (surah === 1) {
				cur = {
					s: 1,
					a: 1,
					w: null
				};
				last = "1:1:null";
				tell(cur);
			} else {
				last = `${surah}:0`;
				o.onPosition({
					s: surah,
					a: 0,
					w: null
				});
			}
			loading = false;
			intro.play().then(() => paint(), () => finish(true));
			paint();
		});
	}
	/** Load ayah `a` of the playing surah into the spare element. */
	function preload(a) {
		aheadFor = 0;
		if (!perAyah || !using || a > verses.length) return;
		const want = `${using.id}/${surah}/${a}`;
		aheadWant = want;
		local(everyayahUrl(using, surah, a)).then((src) => {
			if (aheadWant !== want) return;
			ahead.src = src;
			ahead.load();
			aheadFor = a;
		});
	}
	let aheadWant = "";
	/** everyayah: start the next ayah's file 40 ms before this one ends (crossfaded by the overlap). */
	function switchOver() {
		if (!perAyah || aheadFor !== playing + 1 || ahead.readyState < 3) return false;
		if (after(surah, playing) !== "go") return false;
		if (!(audio.duration > 0) || audio.currentTime < audio.duration - .04) return false;
		const prev = audio;
		audio = ahead;
		ahead = prev;
		playing = aheadFor;
		aheadFor = 0;
		audio.play().catch(() => toast(t("pl.playFailed")));
		prev.addEventListener("ended", () => preload(playing + 1), { once: true });
		return true;
	}
	function seekTo(sec) {
		if (audio.readyState >= 1) {
			audio.currentTime = sec;
			return Promise.resolve();
		}
		return new Promise((resolve, reject) => {
			const ok = () => {
				audio.currentTime = sec;
				done();
				resolve();
			};
			const fail = () => {
				done();
				reject(/* @__PURE__ */ new Error("the audio could not be loaded"));
			};
			const done = () => {
				audio.removeEventListener("loadedmetadata", ok);
				audio.removeEventListener("error", fail);
			};
			audio.addEventListener("loadedmetadata", ok);
			audio.addEventListener("error", fail);
		});
	}
	function toggle() {
		if (introOn) {
			if (intro.paused) intro.play().catch(() => {});
			else intro.pause();
			paint();
			return;
		}
		if (!surah) return;
		if (audio.paused) audio.play().catch(() => toast(t("pl.playFailed")));
		else audio.pause();
	}
	function step(d) {
		if (!cur) return;
		const i = verses.findIndex((v) => v.a === cur.a) + d;
		if (i >= 0 && i < verses.length) playFrom(cur.s, verses[i].a);
		else if (d > 0 && cur.s < 114) playFrom(cur.s + 1, 1);
		else if (d < 0 && cur.s > 1) playFrom(cur.s - 1, o.meta[cur.s - 2].ayahs);
	}
	function stop() {
		document.documentElement.classList.remove("reciting");
		req++;
		introDone?.(false);
		loading = false;
		audio.pause();
		ahead.pause();
		aheadFor = 0;
		cancelAnimationFrame(raf);
		cur = null;
		last = "";
		bound = 0;
		expect = null;
		tell(null);
		show(false);
	}
	/** Follows the recitation: the ayah whose span holds the time, and the word being recited. */
	function tick() {
		raf = requestAnimationFrame(tick);
		switchOver();
		const t = audio.currentTime * 1e3;
		if (!perAyah && opening.span && surah !== 1 && t >= opening.span[0] * 1e3 && t < opening.span[1] * 1e3) {
			const k = `${surah}:0`;
			if (k !== last) {
				last = k;
				o.onPosition({
					s: surah,
					a: 0,
					w: null
				});
			}
			return;
		}
		let v = null;
		if (perAyah) v = verses[playing - 1] ?? null;
		else for (const x of verses) {
			if (x.from > t) break;
			v = x;
		}
		if (!v) return;
		if (expect) {
			if (expect.s === surah && v.a >= expect.a) expect = null;
		} else if (!perAyah && cur && cur.s === surah && cur.a >= 1 && v.a > cur.a) {
			const x = after(surah, cur.a);
			if (x === "stop") {
				stop();
				return;
			}
			if (x !== "go") {
				playFrom(x.s, x.a);
				return;
			}
		}
		let w = null;
		for (const [pos, st, en] of v.words) if (st <= t && t < en) w = pos;
		if (w === null && cur?.a === v.a && cur.s === surah) w = cur.w;
		const key = `${surah}:${v.a}:${w}`;
		if (key === last) return;
		last = key;
		cur = {
			s: surah,
			a: v.a,
			w
		};
		tell(cur);
		paint();
	}
	/** Listen on both elements; only the one playing now counts. */
	const on = (type, f) => {
		for (const el of [audio, ahead]) el.addEventListener(type, (e) => {
			if (e.target === audio) f();
		});
	};
	let heard = 0;
	let lastT = -1;
	const flush = () => {
		if (heard >= 1) {
			addListen(heard);
			heard = 0;
		}
	};
	on("timeupdate", () => {
		const now = audio.currentTime;
		const dt = now - lastT;
		if (!audio.paused && lastT >= 0 && dt > 0 && dt < 2) heard += dt / (audio.playbackRate || 1);
		lastT = now;
		if (heard >= 15) flush();
	});
	on("seeking", () => {
		lastT = -1;
	});
	on("pause", () => {
		lastT = -1;
		flush();
	});
	on("emptied", () => {
		lastT = -1;
		flush();
	});
	on("play", () => {
		cancelAnimationFrame(raf);
		raf = requestAnimationFrame(tick);
		paint();
	});
	on("pause", () => {
		cancelAnimationFrame(raf);
		loading = false;
		paint();
	});
	on("waiting", () => {
		loading = true;
		paint();
	});
	on("playing", () => {
		loading = false;
		paint();
	});
	let stallTimer = 0;
	let tries = 0;
	const resume = () => {
		clearTimeout(stallTimer);
		stallTimer = 0;
		const el = audio;
		const mine = req;
		if (!surah || !el.src || tries >= 3 || !(el.currentTime > 0)) return;
		tries++;
		const at = el.currentTime;
		el.src = el.src;
		el.addEventListener("loadedmetadata", () => {
			if (el !== audio || mine !== req) return;
			el.currentTime = at;
			el.play().catch(() => {});
		}, { once: true });
	};
	on("waiting", () => {
		clearTimeout(stallTimer);
		stallTimer = window.setTimeout(() => {
			if (navigator.onLine !== false) resume();
		}, 8e3);
	});
	on("playing", () => {
		clearTimeout(stallTimer);
		stallTimer = 0;
		tries = 0;
	});
	on("pause", () => {
		clearTimeout(stallTimer);
		stallTimer = 0;
	});
	on("error", () => {
		if (audio.currentTime > 0 && !audio.paused) resume();
	});
	window.addEventListener("online", () => {
		if (loading && stallTimer) resume();
	});
	on("ended", () => {
		cancelAnimationFrame(raf);
		if (!surah) {
			stop();
			return;
		}
		if (!(perAyah && playing < verses.length)) window.dispatchEvent(new CustomEvent("recitation-surah", { detail: surah }));
		const x = after(surah, perAyah ? playing : verses[verses.length - 1]?.a ?? 1);
		if (x === "stop") stop();
		else if (x !== "go") playFrom(x.s, x.a);
		else if (perAyah && playing < verses.length) playFrom(surah, playing + 1);
		else if (surah < 114) playFrom(surah + 1, 1);
		else stop();
	});
	if ("mediaSession" in navigator) {
		navigator.mediaSession.setActionHandler("play", () => toggle());
		navigator.mediaSession.setActionHandler("pause", () => toggle());
		navigator.mediaSession.setActionHandler("previoustrack", () => step(-1));
		navigator.mediaSession.setActionHandler("nexttrack", () => step(1));
	}
	const countCovered = (r) => Array.from({ length: 114 }, (_, i) => i + 1).filter((x) => covers(r, x)).length;
	function pickReciter() {
		const now = (using ?? reciter()).id;
		const choose = (r) => {
			d.close();
			if (r.id === using?.id && loadedFor) return;
			setReelReciter(r.id);
			const at = cur;
			req++;
			introDone?.(false);
			audio.pause();
			ahead.pause();
			aheadFor = 0;
			aheadWant = "";
			loadedFor = "";
			if (at) playFrom(at.s, at.a);
			else paint();
		};
		const groups = groupRecordings(favouritesFirst(RECITERS.filter((r) => !surah || covers(r, surah))));
		const row = (g) => {
			const r = g.find((x) => x.id === now) ?? g[0];
			return h("div", { class: "rec-group" }, h("button", {
				class: `menu-item${g.some((x) => x.id === now) ? " on" : ""}`,
				onclick: () => choose(r)
			}, h("span", {}, g.length > 1 ? r.name : reciterPickerLabel(r)), surah && g.some((x) => offlineSurahs(x.id).has(surah)) ? h("small", {
				class: "off-pill",
				title: t("list.offline")
			}, icon("check", 12), t("list.offlineShort")) : "", starButton(r, surah || null, () => {
				d.close();
				pickReciter();
			}), sampleButton(r)), recordingChips(g, now, choose));
		};
		const others = surah ? RECITERS.filter((r) => !covers(r, surah) && !groups.some((g) => g[0].name === r.name)) : [];
		const goTo = (r) => {
			const n = Array.from({ length: 114 }, (_, i) => (surah + i) % 114 + 1).find((x) => covers(r, x));
			if (!n) return;
			d.close();
			setReelReciter(r.id);
			req++;
			introDone?.(false);
			audio.pause();
			ahead.pause();
			aheadFor = 0;
			aheadWant = "";
			loadedFor = "";
			toast(t("pl.other-surah", {
				r: r.short,
				s: o.meta[n - 1].en
			}));
			playFrom(n, 1);
		};
		const list = h("div", { class: "menu" }, ...groups.map(row), others.length ? h("p", { class: "rec-others" }, t("pl.others")) : null, ...others.map((r) => h("div", { class: "rec-group" }, h("button", {
			class: "menu-item off",
			onclick: () => goTo(r)
		}, h("span", {}, reciterPickerLabel(r)), h("small", { class: "rec-has" }, t("pl.has", { n: countCovered(r) }))), sampleButton(r))));
		const search = reciterSearchBox(list, t("ed.reciter-search"));
		const d = h("dialog", { class: "sheet bottom reciter-sheet" }, h("div", { class: "sheet-head" }, h("h2", {}, "Reciter"), h("button", {
			class: "icon-btn",
			"aria-label": "Close",
			onclick: () => d.close()
		}, "✕")), search, list);
		d.addEventListener("close", () => {
			stopSample();
			d.remove();
		});
		d.addEventListener("click", (e) => {
			if (e.target === d) d.close();
		});
		document.body.append(d);
		d.showModal();
	}
	/** ⋯: the less frequent actions, so the bar keeps room for the reference on small phones. */
	function more() {
		const away = document.body.classList.contains("listening-away");
		const item = (label, ic, f) => h("button", {
			class: "menu-item",
			onclick: () => {
				d.close();
				f();
			}
		}, h("span", { class: "mi-ic" }, icon(ic, 20)), label);
		const d = h("dialog", { class: "sheet bottom" }, h("div", { class: "sheet-head" }, h("h2", {}, label.textContent || t("pl.more")), h("button", {
			class: "icon-btn",
			"aria-label": t("common.close"),
			onclick: () => d.close()
		}, "✕")), h("p", { class: "pl-sec" }, t("pl.repeat")), h("div", { class: "chips pl-repeat" }, ...[
			"off",
			"ayah",
			"surah",
			"juz"
		].map((r) => h("button", {
			class: `chip${repeat === r ? " on" : ""}`,
			"aria-pressed": String(repeat === r),
			onclick: () => {
				setRepeat(r);
				d.close();
			}
		}, t(`pl.rep.${r}`)))), bound ? h("p", { class: "muted small" }, t(repeat === "juz" ? "pl.juzLoop" : "pl.juzStops", { n: bound })) : null, h("div", { class: "menu" }, item(t("pl.playJuz"), "book", pickJuz), away ? item(t("pl.follow"), "book", followAlong) : null, item(t("pl.reel"), "create", makeReel), item(t("night.open"), "moon", openNightView), item(t("pl.report"), "flag", report)));
		d.addEventListener("close", () => d.remove());
		d.addEventListener("click", (e) => {
			if (e.target === d) d.close();
		});
		document.body.append(d);
		d.showModal();
	}
	/** Play a juz: 30 buttons, the one being recited marked. */
	function pickJuz() {
		const at = cur ?? pending;
		const now = at && juz.length ? juzOf(at.s, Math.max(1, at.a)) : 0;
		const d = h("dialog", { class: "sheet bottom" }, h("div", { class: "sheet-head" }, h("h2", {}, t("pl.playJuz")), h("button", {
			class: "icon-btn",
			"aria-label": t("common.close"),
			onclick: () => d.close()
		}, "✕")), h("p", { class: "muted small" }, t("pl.juzHelp")), h("div", { class: "pl-juz" }, ...Array.from({ length: 30 }, (_, i) => h("button", {
			class: `chip${now === i + 1 ? " on" : ""}`,
			onclick: () => {
				d.close();
				playJuz(i + 1);
			}
		}, String(i + 1)))));
		d.addEventListener("close", () => d.remove());
		d.addEventListener("click", (e) => {
			if (e.target === d) d.close();
		});
		document.body.append(d);
		d.showModal();
	}
	/** The report sheet, with what is playing now. */
	function report() {
		const at = cur ?? pending;
		const r = using ?? reciter();
		const ms = Math.round((introOn ? intro.currentTime : audio.currentTime) * 1e3);
		__vitePreload(() => import("./report-663iP6S-.js").then((m) => m.openReport({
			r: r.id,
			rn: r.short,
			s: at?.s,
			a: at?.a,
			w: cur?.w ?? null,
			ms,
			intro: introOn,
			playing: !audio.paused,
			src: r.qdc !== false ? "qdc" : r.mp3quran ? "mp3quran" : "everyayah",
			url: (introOn ? intro.src : audio.src).slice(0, 160)
		}, {
			listening: true,
			summary: at ? `${o.meta[at.s - 1].en} ${at.s}:${at.a} · ${r.short}` : r.short
		})), __vite__mapDeps([11,12,5,2,13,14,15,16,17]), import.meta.url);
	}
	/** The ayah being recited (or about to be) as a new reel in this reciter's voice. */
	function makeReel() {
		const at = cur ?? pending;
		if (!at) return;
		audio.pause();
		location.hash = `#/reel/${at.s}/${at.a}-${at.a}`;
	}
	/** What Night listening reads: the recitation clock, the word timings and the controls. */
	const night = {
		meta: o.meta,
		position: () => cur,
		ms: () => audio.currentTime * 1e3,
		playing: () => !audio.paused,
		words: (s, a) => s === surah ? verses.find((v) => v.a === a)?.words ?? null : null,
		toggle: () => toggle(),
		subscribe(f) {
			listeners.add(f);
			return () => listeners.delete(f);
		}
	};
	function openNightView() {
		__vitePreload(() => import("./night-BhfMLmR5.js").then((m) => m.openNight(night)), __vite__mapDeps([18,5,2,13,19,6,7,8,20,21]), import.meta.url).catch(() => toast(t("common.wrong")));
	}
	return {
		bar,
		playFrom,
		playJuz,
		active: () => shown,
		toggle,
		pause: () => {
			if (introOn) intro.pause();
			audio.pause();
		},
		stop,
		position: () => cur ?? pending,
		destroy() {
			stop();
			for (const el of [audio, ahead]) {
				el.removeAttribute("src");
				el.load();
			}
			if ("mediaSession" in navigator) for (const a of [
				"play",
				"pause",
				"previoustrack",
				"nexttrack"
			]) navigator.mediaSession.setActionHandler(a, null);
		}
	};
}
var shared = null;
function sharedPlayer(meta) {
	if (!shared) {
		shared = createPlayer({
			meta,
			onPosition: (pos) => hubView()?.onPosition(pos),
			onShow: (on) => {
				hubView()?.onShow(on);
				markListeningAway();
			}
		});
		setShared(shared);
		document.body.append(shared.bar);
	}
	return shared;
}
//#endregion
export { sharedPlayer };
