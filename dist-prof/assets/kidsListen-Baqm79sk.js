import { _ as t, g as surahName, r as dir, x as uiRef } from "./i18n-BgKUMknB.js";
import { n as h } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { a as translationInfo, t as currentTranslation } from "./translations-B1_eCan4.js";
import { c as surahWordMeanings, n as loadWordMap, o as surahText, s as surahTranslation, t as loadMeta } from "./quran-B448pIRj.js";
import { a as isKidsSurah, c as kidsSettings, d as setKidsSettings, f as setLearned, l as learned } from "./kids-BhSadXWQ.js";
import { r as kidsRecitation } from "./kidsAudio-mcnLHdNA.js";
import { a as everyayahUrl, c as reciterById } from "./reciters-CcksF1jw.js";
import { a as validSegments, n as parseSpans, s as wordTimings, t as displayWords } from "./words-hPe8uOS3.js";
import { a as parentButton, c as bloomNext, n as makeKeepsake, s as kidsNoor, t as kidsReciter } from "./kids-BbkWXekS.js";
//#region src/ui/kidsListen.ts
var TURN_EXTRA = 1.5;
async function showKidsSurah(root, n) {
	if (!isKidsSurah(n)) {
		location.replace("#/kids");
		return () => {};
	}
	const [meta, arabic, english, meanings, wordMap] = await Promise.all([
		loadMeta(),
		surahText(n),
		surahTranslation(n),
		surahWordMeanings(n).catch(() => []),
		loadWordMap().catch(() => ({}))
	]);
	const s = meta[n - 1];
	const reciter = reciterById(kidsReciter());
	root.classList.add("kids", "kids-surah");
	const words = arabic.map((t) => displayWords(t));
	let ayah = 1;
	let round = 1;
	let state = "idle";
	let audios = null;
	let blobUrl = "";
	let loadErr = "";
	let raf = 0;
	let timer = 0;
	let stopAt = Infinity;
	let alive = true;
	let litT = 0;
	let stillT = -1, stillAt = 0;
	const audio = new Audio();
	audio.preload = "auto";
	audio.preservesPitch = true;
	const back = dir() === "rtl" ? "right" : "left";
	const fwd = dir() === "rtl" ? "left" : "right";
	const wordEls = [];
	const ar = h("p", {
		class: "kids-ar",
		lang: "ar",
		dir: "rtl"
	});
	const tInfo = translationInfo(currentTranslation());
	const en = h("p", {
		class: "kids-en",
		lang: tInfo.lang,
		dir: tInfo.dir
	});
	const ref = h("p", {
		class: "kids-ref",
		dir: "ltr"
	});
	const meaning = h("p", {
		class: "kids-meaning",
		"aria-live": "polite"
	});
	const status = h("p", {
		class: "kids-status",
		"aria-live": "polite"
	});
	const stage = h("main", { class: "kids-stage" }, h("div", { class: "kids-ayah" }, ar), ref, meaning, en, status);
	const playBtn = h("button", {
		class: "kids-btn main",
		"aria-label": t("kids.listen"),
		onclick: () => state === "idle" || state === "done" || state === "word" ? start() : stop()
	});
	const prev = h("button", {
		class: "kids-btn",
		"aria-label": t("kids.prevAyah"),
		onclick: () => goAyah(ayah - 1)
	}, icon(back, 28));
	const next = h("button", {
		class: "kids-btn",
		"aria-label": t("kids.nextAyah"),
		onclick: () => goAyah(ayah + 1)
	}, icon(fwd, 28));
	const speedBtn = h("button", {
		class: "kids-chip",
		onclick: () => {
			setKidsSettings({ speed: kidsSettings().speed === 1 ? .75 : 1 });
			paintChips();
		}
	});
	const repBtn = h("button", {
		class: "kids-chip",
		onclick: () => {
			setKidsSettings({ repeats: kidsSettings().repeats === 1 ? 3 : 1 });
			paintChips();
		}
	});
	const done = h("section", {
		class: "kids-done",
		hidden: true
	});
	const noor = kidsNoor("kids-noor-corner");
	let lastWord = null;
	function paintChips() {
		const k = kidsSettings();
		speedBtn.replaceChildren(icon("clock", 22), h("span", { class: "kc-t" }, h("small", {}, t("kids.speedK")), h("b", {}, k.speed === 1 ? t("kids.normal") : t("kids.slow"))));
		speedBtn.setAttribute("aria-label", k.speed === 1 ? t("kids.speedNormalAria") : t("kids.speedSlowAria"));
		repBtn.replaceChildren(icon("restart", 22), h("span", { class: "kc-t" }, h("small", {}, t("kids.repeatK")), h("b", {}, k.repeats === 1 ? t("kids.once") : t("kids.thrice"))));
		repBtn.setAttribute("aria-label", k.repeats === 1 ? t("kids.onceAria") : t("kids.thriceAria"));
	}
	function paint() {
		playBtn.replaceChildren(state === "loading" ? h("span", { class: "spinner" }) : icon(state === "playing" || state === "turn" ? "pause" : "play", 34));
		playBtn.setAttribute("aria-label", state === "playing" || state === "turn" ? t("kids.pause") : t("kids.listen"));
		stage.classList.toggle("turn", state === "turn");
		noor.mood(state === "playing" || state === "word" ? "listen" : state === "turn" ? "turn" : "rest");
		const reps = kidsSettings().repeats;
		status.textContent = state === "turn" ? t("kids.yourTurn") : state === "playing" && reps > 1 ? t("kids.listenRound", {
			round,
			reps
		}) : state === "playing" ? t("kids.listen") : loadErr;
		prev.disabled = ayah === 1;
		next.disabled = ayah === s.ayahs;
	}
	function showAyah(a) {
		ayah = Math.min(s.ayahs, Math.max(1, a));
		wordEls.length = 0;
		const heard = audios?.[ayah - 1]?.heard;
		ar.replaceChildren(...words[ayah - 1].flatMap((w, i) => {
			const el = h("span", {
				class: `kids-word${heard?.[i] ? " tap" : ""}`,
				onclick: () => tapWord(i)
			}, w);
			if (heard?.[i]) {
				el.setAttribute("role", "button");
				el.setAttribute("aria-label", `${t("kids.hearWord")}${meaningOf(ayah, i) ? `: ${meaningOf(ayah, i)}` : ""}`);
			}
			wordEls.push(el);
			return [i ? " " : "", el];
		}));
		ref.textContent = uiRef(s, ayah);
		en.textContent = english[ayah - 1];
		en.hidden = !kidsSettings().translation;
		meaning.textContent = "";
		paint();
	}
	/** Quran.com word meanings of the API positions inside display word i ("a|b|…" per position). */
	function meaningOf(a, i) {
		const list = (meanings[a - 1] ?? "").split("|");
		const spans = parseSpans(wordMap[`${n}:${a}`]);
		if (!spans) return list[i] ?? "";
		return spans.map(([f, l], p) => i >= f && i <= l ? list[p] : "").filter(Boolean).join(" ");
	}
	function lightWord(i) {
		wordEls.forEach((el, k) => el.classList.toggle("on", k === i));
	}
	async function ensureAudio() {
		if (audios) return true;
		state = "loading";
		loadErr = "";
		paint();
		try {
			const r = await kidsRecitation(reciter.id, n);
			if (!alive) return false;
			blobUrl = r.src;
			audios = words.map((ws, i) => {
				const v = r.qdc.timings.get(`${n}:${i + 1}`);
				if (!v || !(v.timestamp_to > v.timestamp_from)) return everyayah(i + 1);
				const spans = parseSpans(wordMap[`${n}:${i + 1}`]);
				const wt = wordTimings(ws.length, v, spans);
				const heard = new Array(ws.length).fill(false);
				for (const [p] of validSegments(v.segments, spans ? spans.length : ws.length)) {
					const [f, l] = spans ? spans[p - 1] : [p - 1, p - 1];
					for (let w = f; w <= l; w++) heard[w] = true;
				}
				if (ws.length === 1 && wt) heard[0] = true;
				const to = v.timestamp_to / 1e3;
				return {
					src: blobUrl,
					from: v.timestamp_from / 1e3,
					to: i === words.length - 1 && wt ? Math.min(to, wt.last + .8) : to,
					words: wt,
					heard: wt ? heard : heard.fill(false)
				};
			});
		} catch (e) {
			console.warn("Kids recitation (QDC) failed, using per-ayah files", e);
			if (!alive) return false;
			if (!navigator.onLine) {
				loadErr = t("kids.needsInternet");
				state = "idle";
				paint();
				return false;
			}
			audios = words.map((_, i) => everyayah(i + 1));
		}
		state = "idle";
		showAyah(ayah);
		return true;
	}
	const everyayah = (a) => ({
		src: everyayahUrl(reciter, n, a),
		from: 0,
		to: Infinity,
		words: null,
		heard: words[a - 1].map(() => false)
	});
	async function seek(src, at) {
		if (audio.src !== src) {
			audio.src = src;
			await new Promise((resolve, reject) => {
				const ok = () => {
					off();
					resolve();
				};
				const bad = () => {
					off();
					reject(new Error(t("kids.loadFailed")));
				};
				const off = () => {
					audio.removeEventListener("loadedmetadata", ok);
					audio.removeEventListener("error", bad);
				};
				audio.addEventListener("loadedmetadata", ok);
				audio.addEventListener("error", bad);
			});
		}
		audio.currentTime = at;
	}
	async function playSpan(x, from, to, rate) {
		await seek(x.src, from);
		audio.playbackRate = rate;
		stopAt = to;
		stillT = -1;
		stillAt = performance.now();
		await audio.play();
	}
	function cancel() {
		cancelAnimationFrame(raf);
		clearTimeout(timer);
		stopAt = Infinity;
		audio.pause();
		lightWord(null);
	}
	async function start() {
		done.hidden = true;
		stage.hidden = false;
		if (!await ensureAudio()) return;
		if (state === "done") goAyah(1, true);
		round = 1;
		playAyah();
	}
	function stop() {
		cancel();
		state = "idle";
		paint();
	}
	async function playAyah() {
		const x = audios[ayah - 1];
		cancel();
		state = "playing";
		meaning.textContent = "";
		paint();
		try {
			await playSpan(x, x.from, x.to, kidsSettings().speed);
		} catch (e) {
			if (e.name === "AbortError") return;
			loadErr = navigator.onLine ? t("kids.playFailed") : t("kids.needsInternet");
			state = "idle";
			paint();
			return;
		}
		raf = requestAnimationFrame(follow);
	}
	/** Follows the recitation: lights the word being recited; at the ayah's end, the child's turn. */
	function follow() {
		raf = requestAnimationFrame(follow);
		const x = audios[ayah - 1];
		const t = audio.currentTime;
		if (state === "playing" && x.words) {
			let w = null;
			for (const [i, a, b] of x.words.seq) if (a <= t && t < b) w = i;
			if (w !== null && w !== lastWord) noor.pulse();
			lastWord = w;
			if (w !== null) lightWord(w);
		}
		const now = performance.now();
		if (t !== stillT || audio.seeking) {
			stillT = t;
			stillAt = now;
		}
		const lastEnd = state === "playing" && x.words ? x.words.last : stopAt;
		const still = now - stillAt;
		const atEnd = Number.isFinite(audio.duration) && t >= audio.duration - .05;
		if (t >= stopAt || audio.ended || atEnd || still > 1200 && t >= lastEnd - 1 || still > 4e3 && audio.src.startsWith("blob:")) ended();
	}
	function ended() {
		cancelAnimationFrame(raf);
		audio.pause();
		stopAt = Infinity;
		if (state === "word") {
			state = "idle";
			lightWordSoon();
			paint();
			return;
		}
		if (state !== "playing") return;
		lightWord(null);
		const x = audios[ayah - 1];
		const len = (Number.isFinite(x.to) ? x.to - x.from : audio.duration || 4) / kidsSettings().speed;
		state = "turn";
		paint();
		timer = window.setTimeout(afterTurn, (len + TURN_EXTRA) * 1e3);
	}
	let fade = 0;
	function lightWordSoon() {
		clearTimeout(fade);
		fade = window.setTimeout(() => {
			if (state === "idle") lightWord(null);
		}, 900);
	}
	function afterTurn() {
		if (round < kidsSettings().repeats) {
			round++;
			playAyah();
		} else if (ayah < s.ayahs) {
			round = 1;
			goAyah(ayah + 1, true);
			playAyah();
		} else finish();
	}
	audio.addEventListener("ended", () => {
		if (state === "playing" || state === "word") ended();
	});
	function goAyah(a, keepPlaying = false) {
		if (!keepPlaying) {
			cancel();
			if (state !== "loading") state = "idle";
		}
		showAyah(a);
	}
	async function tapWord(i) {
		if (!await ensureAudio()) return;
		const x = audios[ayah - 1];
		const m = meaningOf(ayah, i);
		cancel();
		meaning.replaceChildren(...m ? [
			h("span", {
				class: "kids-meaning-ar",
				lang: "ar",
				dir: "rtl"
			}, words[ayah - 1][i]),
			" ",
			h("span", {}, m)
		] : []);
		if (!x.words || !x.heard[i]) {
			state = "idle";
			paint();
			return;
		}
		state = "word";
		paint();
		lightWord(i);
		try {
			await playSpan(x, x.words.start[i], x.words.end[i] + .06, kidsSettings().speed);
			raf = requestAnimationFrame(follow);
		} catch {
			state = "idle";
			paint();
		}
	}
	function finish() {
		cancel();
		state = "done";
		paint();
		const isLit = !!learned()[n];
		done.replaceChildren(h("div", {
			class: "kids-done-glow",
			"aria-hidden": "true"
		}), h("h2", {}, t("kids.wellDone")), h("p", {}, isLit ? t("kids.listenedAgain", { surah: surahName(s) }) : t("kids.listenedAll", { surah: surahName(s) })), h("div", { class: "kids-done-actions" }, h("button", {
			class: "kids-btn",
			onclick: () => start()
		}, t("kids.listenAgain")), !isLit && h("button", {
			class: "kids-btn lamp",
			onclick: (e) => {
				e.currentTarget.disabled = true;
				setLearned(n, true);
				bloomNext(n);
				noor.brighten();
				litT = window.setTimeout(() => {
					if (alive) location.hash = "#/kids";
				}, 1400);
			}
		}, t("kids.weLearned"))));
		done.hidden = false;
		stage.hidden = true;
		noor.brighten();
	}
	paintChips();
	showAyah(1);
	root.append(h("header", { class: "kids-top" }, h("a", {
		class: "kids-back",
		href: "#/kids",
		"aria-label": t("mushaf.allSurahs")
	}, icon(back, 26)), h("h1", { class: "kids-title" }, surahName(s)), parentButton()), stage, done, h("div", { class: "kids-chips" }, speedBtn, repBtn, learned()[n] ? h("button", {
		class: "kids-chip",
		"aria-label": t("kids.keepsakeAria"),
		onclick: () => void makeKeepsake(n)
	}, t("kids.keepsake")) : null), h("nav", { class: "kids-controls" }, prev, playBtn, next, noor.el), h("p", { class: "kids-hint" }, t("kids.tapWord")));
	return () => {
		alive = false;
		cancel();
		clearTimeout(litT);
		noor.dispose();
		clearTimeout(fade);
		audio.removeAttribute("src");
		audio.load();
		if (blobUrl) URL.revokeObjectURL(blobUrl);
	};
}
//#endregion
export { showKidsSurah };
