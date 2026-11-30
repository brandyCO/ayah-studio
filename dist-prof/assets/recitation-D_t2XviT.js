import { n as parseSpans, r as recitedSpan, s as wordTimings, t as displayWords } from "./words-hPe8uOS3.js";
//#region src/engine/recitation.ts
var LEAD_IN = .4;
var TAIL = .8;
var PRE_ROLL = .25;
var POST_ROLL = .6;
var HOLD = .6;
var CLEAR = .15;
var GAP = -.04;
var CLIP_XF = .04;
/** Slice of the surah recording covering ayat from..to, never reaching into the neighbouring ayat. */
function clipBounds(timings, surah, from, to) {
	const first = timings.get(`${surah}:${from}`), last = timings.get(`${surah}:${to}`);
	const a = first && recitedSpan(first), b = last && recitedSpan(last);
	if (!a || !b) return null;
	for (let k = from; k <= to; k++) if (!timings.has(`${surah}:${k}`)) return null;
	const prev = timings.get(`${surah}:${from - 1}`), next = timings.get(`${surah}:${to + 1}`);
	const prevEnd = (prev && recitedSpan(prev)?.[1]) ?? 0;
	const nextStart = (next && recitedSpan(next)?.[0]) ?? Infinity;
	return [Math.min(a[0], Math.max(0, prevEnd, a[0] - PRE_ROLL)), Math.max(b[1], Math.min(nextStart - .05, b[1] + POST_ROLL))];
}
var reelDuration = (clip) => LEAD_IN + (clip[1] - clip[0]) + TAIL;
/**
* Holds each ayah's text a little after its last word (or, with `hold`, until just before the next
* ayah), clearing it before the next ayah starts. Text ends by `end` (the video's end or the closing
* card). A last word whose timing runs past the next ayah's first word (seen in the data) is cut at that word.
*/
function holdEnds(ayat, end, hold = false, holds = []) {
	ayat.forEach((a, i) => {
		const next = i + 1 < ayat.length ? ayat[i + 1].start : end;
		const limit = i + 1 < ayat.length ? next - CLEAR : end - .2;
		const own = holds[i];
		const want = own != null ? a.last + own : hold ? limit : a.last + HOLD;
		a.end = Math.min(next, Math.max(a.last, Math.min(want, limit)));
	});
}
/** Silence always kept next to a word when audio is trimmed: between ayat, and at the reel's ends. */
var MIN_SILENCE = .15;
var MIN_EDGE = .05;
/** Kept before the reciter's voice at the very start of the reel (owner decision 2026-10-08). */
var MIN_LEAD = .1;
/**
* Plan from QDC timings. `texts` are our ayah texts for from..to; `wordMap` is word-map.json's map.
* Returns null when QDC has no usable timing for some ayah (the caller falls back to everyayah).
*/
function planQdcReel(timings, surah, from, texts, wordMap) {
	const clip = clipBounds(timings, surah, from, from + texts.length - 1);
	if (!clip) return null;
	const reel = (fileSec) => LEAD_IN + fileSec - clip[0];
	const duration = reelDuration(clip);
	const ayat = texts.map((text, i) => {
		const key = `${surah}:${from + i}`;
		const v = timings.get(key);
		const n = displayWords(text).length;
		const wt = wordTimings(n, v, parseSpans(wordMap[key]));
		if (!wt) {
			const [a, b] = recitedSpan(v);
			const last = reel(Math.min(b, clip[1]));
			return {
				ayah: from + i,
				start: reel(Math.max(a, clip[0])),
				end: 0,
				last,
				wordStart: null,
				seq: null,
				stats: null
			};
		}
		const wordStart = wt.start.map((s) => Math.max(LEAD_IN, reel(s)));
		const last = reel(Math.min(wt.last, clip[1]));
		const seq = wt.seq.map(([w, a, b]) => [
			w,
			Math.max(LEAD_IN, reel(a)),
			reel(b)
		]);
		return {
			ayah: from + i,
			start: Math.min(wordStart[0], seq[0][1]),
			end: 0,
			last,
			wordStart,
			seq,
			stats: wt.stats
		};
	});
	holdEnds(ayat, duration);
	return {
		source: "qdc",
		duration,
		ayat,
		wordTimed: ayat.every((a) => a.wordStart),
		clip
	};
}
/** Plan for per-ayah clips (everyayah): no word timings, so Ayah mode only. */
function planClipReel(from, durations, words) {
	let t = LEAD_IN;
	const offsets = [];
	const ayat = durations.map((d, i) => {
		offsets.push(t);
		const at = t;
		const wt = words?.segments[i] ? wordTimings(displayWords(words.texts[i]).length, {
			verse_key: "",
			timestamp_from: 0,
			timestamp_to: d * 1e3,
			segments: words.segments[i]
		}, null) : null;
		const a = wt ? {
			ayah: from + i,
			start: at + Math.min(wt.start[0], wt.seq[0][1]),
			end: 0,
			last: at + Math.min(wt.last, d),
			wordStart: wt.start.map((s) => at + s),
			seq: wt.seq.map(([w, x, y]) => [
				w,
				at + x,
				at + y
			]),
			stats: wt.stats
		} : {
			ayah: from + i,
			start: t,
			end: 0,
			last: t + d,
			wordStart: null,
			seq: null,
			stats: null
		};
		t += d + GAP;
		return a;
	});
	const duration = t - GAP + TAIL;
	holdEnds(ayat, duration);
	return {
		source: "everyayah",
		duration,
		ayat,
		wordTimed: ayat.every((a) => a.wordStart),
		offsets
	};
}
/** Extra seconds the pacing adds to a reel of n ayat (for the length estimate). */
var pacingExtra = (o, n) => o.intro + Math.max(0, n - 1) * o.pause + o.outro + (o.tail ?? 0);
/**
* Each ayah's audio before trimming (base reel seconds): the recording is cut in the middle of the
* pause between ayat, the first ayah starts with the lead-in and the last ends with the tail.
*/
function audioSpans(base) {
	const A = base.ayat, n = A.length;
	const cut = A.map((_, i) => i === 0 ? 0 : Math.min(A[i].start, Math.max(A[i - 1].last, (A[i - 1].last + A[i].start) / 2)));
	return A.map((_, i) => [cut[i], i + 1 < n ? cut[i + 1] : base.duration]);
}
/** Where the recitation starts sounding: the voice found in the audio, else the first word's timing. */
var voiceStart = (base) => base.onset ?? base.ayat[0].start;
/** The most that can be trimmed from the start and end of ayah i's audio: silence only, never a word.
*  At the very start: up to MIN_LEAD before the voice heard in the audio (the timings can be off by
*  a few tenths of a second either way). */
function trimLimits(base, i) {
	const A = base.ayat, n = A.length;
	const [a, b] = audioSpans(base)[i];
	return [i > 0 && base.joins?.[i] ? 0 : Math.max(0, i === 0 ? voiceStart(base) - a - MIN_LEAD : A[i].start - a - MIN_SILENCE), i < n - 1 && base.joins?.[i + 1] ? 0 : Math.max(0, b - A[i].last - (i === n - 1 ? MIN_EDGE : MIN_SILENCE))];
}
/**
* The reel as edited: each ayah's audio keeps its words and loses only the silence trimmed from its
* start and end; the ayat follow each other with `pause` (+ the ayah's own gap) seconds of silence
* added before each; the intro card goes before and the closing card after. Every time in the plan
* moves with its ayah; `pieces` say where the base audio goes.
*/
function arrangeReel(base, o) {
	const n = base.ayat.length;
	const A = base.ayat;
	const spans = audioSpans(base);
	const pieces = [];
	spans.forEach(([a, b], i) => {
		const [maxHead, maxTail] = trimLimits(base, i);
		const head = Math.min(Math.max(0, o.trims?.[i]?.[0] ?? 0), maxHead);
		const tail = Math.min(Math.max(0, o.trims?.[i]?.[1] ?? 0), maxTail);
		const prev = pieces[i - 1];
		const at = i === 0 ? o.intro : prev.at + (prev.to - prev.from) + (base.joins?.[i] ? 0 : Math.max(0, o.pause + (o.gaps?.[i] ?? 0)));
		pieces.push({
			from: a + head,
			to: b - tail,
			at
		});
	});
	pieces.forEach((p, i) => {
		const end = p.at + (p.to - p.from);
		const next = pieces[i + 1];
		if (!next || next.at - end > .005) p.fadeOut = Math.max(.01, Math.min(.9, p.to - A[i].last - .05));
		const prevEnd = i > 0 ? pieces[i - 1].at + (pieces[i - 1].to - pieces[i - 1].from) : 0;
		if (i === 0 ? p.from > 0 : p.at - prevEnd > .005) p.fadeIn = Math.max(.01, Math.min(.12, A[i].start - p.from - .02));
	});
	const lastP = pieces[n - 1];
	const duration = lastP.at + (lastP.to - lastP.from) + Math.max(0, o.tail ?? 0) + o.outro;
	const ayat = A.map((a, i) => {
		const d0 = pieces[i].at - pieces[i].from;
		const sh = (x) => Math.max(pieces[i].at, x + d0);
		return {
			...a,
			start: sh(a.start),
			end: 0,
			last: sh(a.last),
			wordStart: a.wordStart?.map(sh) ?? null,
			seq: a.seq?.map(([w, s, e]) => [
				w,
				sh(s),
				sh(e)
			]) ?? null
		};
	});
	holdEnds(ayat, duration - o.outro, o.hold, o.holds);
	return {
		...base,
		duration,
		ayat,
		intro: o.intro,
		outro: o.outro,
		pieces
	};
}
/**
* Where the voice starts near `timed` (the first word's timing), from the audio itself: 10 ms
* loudness windows compared with the loudest moment of the next 3 s. If the audio is already
* sounding at `timed`, walk back to the last 60 ms of quiet; if it is quiet, walk forward (≤ 0.8 s)
* to the first 30 ms of sound. Null when nothing clear is found.
*/
function voiceOnset(data, rate, timed) {
	const win = Math.max(1, Math.round(rate * .01));
	const n = Math.floor(data.length / win);
	if (n < 10) return null;
	const ti = Math.min(n - 1, Math.max(0, Math.round(timed / .01)));
	const rms = new Float32Array(n);
	for (let i = Math.max(0, ti - 150); i < Math.min(n, ti + 300); i++) {
		let sum = 0;
		for (let k = i * win; k < (i + 1) * win; k++) sum += data[k] * data[k];
		rms[i] = Math.sqrt(sum / win);
	}
	let peak = 0;
	for (let i = ti; i < Math.min(n, ti + 300); i++) peak = Math.max(peak, rms[i]);
	if (peak < 1e-4) return null;
	const loud = (i) => rms[i] > peak * .06;
	if (loud(ti)) {
		let first = ti, quiet = 0;
		for (let i = ti - 1; i >= Math.max(0, ti - 150); i--) if (loud(i)) {
			first = i;
			quiet = 0;
		} else if (++quiet >= 6) return first * .01;
		return first <= 1 ? 0 : null;
	}
	for (let i = ti; i < Math.min(n - 2, ti + 80); i++) if (loud(i) && loud(i + 1) && loud(i + 2)) return i * .01;
	return null;
}
/**
* Where the reciter joins ayat in one breath, heard in the base reel's audio (the word timings cannot tell:
* Quran.com's last word often runs on to the next ayah's first). Between two ayat: no quiet stretch of
* QUIET_RUN s (BREATH_DB under the speech level) in the second before the next ayah starts. At the reel's
* end: the recording is still sounding where it was cut (only where a next ayah exists).
*/
function breathJoins(plan, data, rate, surahAyahs) {
	const win = Math.round(rate * .02);
	const n = Math.floor(data.length / win);
	const rms = new Float32Array(n);
	for (let k = 0; k < n; k++) {
		let e = 0;
		for (let j = k * win; j < (k + 1) * win; j++) e += data[j] * data[j];
		rms[k] = Math.sqrt(e / win);
	}
	const sorted = Array.from(rms).filter((x) => x > 1e-4).sort((a, b) => a - b);
	const speech = sorted[Math.floor(sorted.length * .9)] ?? 0;
	const quiet = speech * 10 ** (-18 / 20);
	const at = (t) => Math.max(0, Math.min(n - 1, Math.floor(t / .02)));
	const hasPause = (a, b) => {
		let run = 0;
		for (let k = at(a); k <= at(b); k++) if (rms[k] < quiet) {
			if (++run * .02 >= .18) return true;
		} else run = 0;
		return false;
	};
	const loud = (a, b) => {
		for (let k = at(a); k <= at(b); k++) if (rms[k] >= quiet) return true;
		return false;
	};
	const A = plan.ayat, cut = audioSpans(plan);
	if (!speech || !A.length) return A.map(() => false).concat(false);
	const last = A[A.length - 1].ayah;
	const end = plan.offsets ? plan.duration - TAIL : LEAD_IN + (plan.clip ? plan.clip[1] - plan.clip[0] : 0);
	const joins = A.map((a, i) => i > 0 && !hasPause(Math.max(A[i - 1].start, cut[i][0] - 1), Math.max(cut[i][0], a.start) + .3));
	joins[0] = false;
	joins.push(last < surahAyahs && loud(end - .08, end - .02));
	return joins;
}
/** Quieter than the speech level by this much (dB) for QUIET_RUN seconds = a pause between ayat. */
var BREATH_DB = 18;
var QUIET_RUN = .18;
//#endregion
export { reelDuration as _, MIN_EDGE as a, voiceStart as b, QUIET_RUN as c, audioSpans as d, breathJoins as f, planQdcReel as g, planClipReel as h, LEAD_IN as i, TAIL as l, pacingExtra as m, CLIP_XF as n, MIN_LEAD as o, clipBounds as p, GAP as r, MIN_SILENCE as s, BREATH_DB as t, arrangeReel as u, trimLimits as v, voiceOnset as y };
