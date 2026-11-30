import { o as validTranslation } from "./translations-B1_eCan4.js";
import { n as keptBlob } from "./keptAudio-CKcDH_Fk.js";
import { t as cachedBytes } from "./audioCache-GWY9_ULC.js";
import { a as everyayahUrl, c as reciterById } from "./reciters-CcksF1jw.js";
//#region src/data/mp3.ts
var BR1 = [
	0,
	32,
	40,
	48,
	56,
	64,
	80,
	96,
	112,
	128,
	160,
	192,
	224,
	256,
	320
];
var BR2 = [
	0,
	8,
	16,
	24,
	32,
	40,
	48,
	56,
	64,
	80,
	96,
	112,
	128,
	144,
	160
];
var SR = [
	44100,
	48e3,
	32e3
];
/** MPEG audio Layer III frame header at b[i], or null. */
function frameAt(b, i) {
	if (i < 0 || i + 4 > b.length || b[i] !== 255 || (b[i + 1] & 224) !== 224) return null;
	const ver = b[i + 1] >> 3 & 3;
	if (ver === 1 || (b[i + 1] >> 1 & 3) !== 1) return null;
	const bri = b[i + 2] >> 4, sri = b[i + 2] >> 2 & 3;
	if (bri === 0 || bri === 15 || sri === 3) return null;
	const mpeg1 = ver === 3;
	const sr = SR[sri] / (mpeg1 ? 1 : ver === 2 ? 2 : 4);
	const br = (mpeg1 ? BR1 : BR2)[bri] * 1e3;
	const spf = mpeg1 ? 1152 : 576;
	return {
		len: Math.floor(spf / 8 * br / sr) + (b[i + 2] >> 1 & 1),
		spf,
		sr,
		br,
		mpeg1,
		mono: b[i + 3] >> 6 === 3
	};
}
var sameStream = (a, b) => a.sr === b.sr && a.mpeg1 === b.mpeg1 && a.mono === b.mono;
/** First offset ≥ from where a frame is followed by two more of the same stream (or the buffer ends). */
function sync(b, from) {
	for (let i = from; i + 4 <= b.length; i++) {
		const f = frameAt(b, i);
		if (!f) continue;
		let j = i + f.len, ok = true;
		for (let k = 0; k < 2 && j + 4 <= b.length; k++) {
			const g = frameAt(b, j);
			if (!g || !sameStream(f, g)) {
				ok = false;
				break;
			}
			j += g.len;
		}
		if (ok) return i;
	}
	return -1;
}
var u32 = (b, i) => (b[i] << 24 | b[i + 1] << 16 | b[i + 2] << 8 | b[i + 3]) >>> 0;
var ascii = (b, i, n) => String.fromCharCode(...b.subarray(i, i + n));
/** Bytes a..b (inclusive): kept on the device after the first download (offline use). */
var range = (url, a, b, signal) => cachedBytes(`${url}|${a}-${b}`, () => fetchRange(url, a, b, signal));
/** Fetch bytes a..b (inclusive). Reads only what is needed if the server ignores Range. */
async function fetchRange(url, a, b, signal) {
	const res = await fetch(url, {
		headers: { Range: `bytes=${a}-${b}` },
		signal
	});
	if (!res.ok) throw new Error(`HTTP ${res.status}`);
	if (res.status === 206) return new Uint8Array(await res.arrayBuffer());
	const out = new Uint8Array(b - a + 1);
	const reader = res.body.getReader();
	let at = 0, got = 0;
	while (got < out.length) {
		const { done, value } = await reader.read();
		if (done) break;
		const lo = Math.max(a - at, 0), hi = Math.min(value.length, b + 1 - at);
		if (hi > lo) {
			out.set(value.subarray(lo, hi), got);
			got += hi - lo;
		}
		at += value.length;
	}
	reader.cancel().catch(() => {});
	return out.subarray(0, got);
}
var probes = /* @__PURE__ */ new Map();
function probeMp3(url) {
	if (!probes.has(url)) {
		const p = probe(url);
		p.catch(() => probes.delete(url));
		probes.set(url, p);
	}
	return probes.get(url);
}
async function probe(url) {
	let base = 0;
	let b = await range(url, 0, 16383);
	while (b.length >= 10 && ascii(b, 0, 3) === "ID3") {
		const size = (b[6] & 127) << 21 | (b[7] & 127) << 14 | (b[8] & 127) << 7 | b[9] & 127;
		base += 10 + size + (b[5] & 16 ? 10 : 0);
		b = await range(url, base, base + 16383);
	}
	const i = sync(b, 0);
	if (i < 0) throw new Error("Not an MP3 stream");
	const f = frameAt(b, i);
	const side = f.mpeg1 ? f.mono ? 17 : 32 : f.mono ? 9 : 17;
	const x = i + 4 + side;
	const tag = ascii(b, x, 4);
	const info = {
		audioStart: base + i,
		sr: f.sr,
		spf: f.spf,
		br: f.br,
		bytesPerFrame: f.spf / 8 * f.br / f.sr,
		skip: 0
	};
	if (tag === "Xing" || tag === "Info") {
		info.audioStart = base + i + f.len;
		const audio = frameAt(b, i + f.len);
		if (audio) info.br = audio.br;
		info.bytesPerFrame = f.spf / 8 * info.br / f.sr;
		const flags = u32(b, x + 4);
		const p = x + 8 + (flags & 1 ? 4 : 0) + (flags & 2 ? 4 : 0) + (flags & 4 ? 100 : 0) + (flags & 8 ? 4 : 0);
		if (/^(LAME|Lavc|Lavf|GOGO|L3.9)/.test(ascii(b, p, 4))) info.skip = (b[p + 21] << 4 | b[p + 22] >> 4) + 529;
		if (tag === "Xing") info.bytesPerFrame = null;
	} else if (ascii(b, i + 36, 4) === "VBRI") info.bytesPerFrame = null;
	return info;
}
var VbrError = class extends Error {};
var tables = /* @__PURE__ */ new WeakMap();
function offsets(s) {
	let o = tables.get(s);
	if (!o) {
		o = [];
		let at = 0;
		for (const x of s.d) o.push(at += x);
		tables.set(s, o);
	}
	return o;
}
var MARGIN_FRAMES = 12;
/** Decode file seconds [t0, t1] (plus a margin) at `rate`. */
async function decodeMp3Span(url, t0, t1, rate, signal, seek) {
	const info = await probeMp3(url);
	const bpf = info.bytesPerFrame;
	if (!bpf && seek) return decodeSeek(url, info, seek, t0, t1, rate, signal);
	if (!bpf) throw new VbrError("Variable-bitrate MP3: cannot seek exactly");
	const byteOf = (k) => info.audioStart + Math.floor(k * bpf);
	const frameAtTime = (t) => Math.floor((t * info.sr + info.skip) / info.spf);
	const k0 = Math.max(0, frameAtTime(t0) - MARGIN_FRAMES);
	const k1 = frameAtTime(t1) + 4;
	const a = Math.max(info.audioStart, byteOf(k0) - 16);
	const bytes = await range(url, a, byteOf(k1 + 1) + 2048, signal);
	const first = sync(bytes, 0);
	if (first < 0) throw new Error("No MP3 frames in the fetched range");
	let end = first, frames = 0;
	for (let f = frameAt(bytes, end); f && end + f.len <= bytes.length; f = frameAt(bytes, end)) {
		if (f.br !== info.br) throw new VbrError("MP3 bitrate changes: not constant-bitrate");
		end += f.len;
		frames++;
	}
	if (frames < 2) throw new Error("MP3 range too short");
	const firstFrame = Math.round((a + first - info.audioStart) / bpf);
	const buffer = await new OfflineAudioContext(2, 1, rate).decodeAudioData(bytes.slice(first, end).buffer);
	return {
		buffer,
		t: ((firstFrame + frames) * info.spf - info.skip) / info.sr - buffer.duration
	};
}
/** decodeMp3Span for a VBR file with a seek table: whole table steps around the span, aligned by the end. */
async function decodeSeek(url, info, seek, t0, t1, rate, signal) {
	const at = offsets(seek);
	const frameAtTime = (t) => Math.floor((t * info.sr + info.skip) / info.spf);
	const i0 = Math.max(0, Math.floor((frameAtTime(t0) - MARGIN_FRAMES) / seek.n));
	const i1 = Math.ceil((frameAtTime(t1) + 4) / seek.n);
	if (i0 >= at.length) throw new Error("Span past the end of the recording");
	const a = at[i0];
	const bytes = await range(url, a, i1 < at.length ? at[i1] + 2048 : await probeSize(url) - 1, signal);
	if (!frameAt(bytes, 0)) throw new Error("Seek table does not match the recording");
	let end = 0, frames = 0;
	for (let f = frameAt(bytes, end); f && end + f.len <= bytes.length; f = frameAt(bytes, end)) {
		end += f.len;
		frames++;
	}
	if (frames < 2) throw new Error("MP3 range too short");
	const buffer = await new OfflineAudioContext(2, 1, rate).decodeAudioData(bytes.slice(0, end).buffer);
	return {
		buffer,
		t: ((i0 * seek.n + frames) * info.spf - info.skip) / info.sr - buffer.duration
	};
}
/** The file's size (bytes), from a one-byte Range request. */
async function probeSize(url) {
	const kept = await keptBlob(url);
	if (kept) return kept.size;
	const res = await fetch(url, { headers: { Range: "bytes=0-0" } });
	const n = Number(res.headers.get("Content-Range")?.split("/")[1]);
	if (!n) throw new Error("Unknown file size");
	return n;
}
//#endregion
//#region src/data/audio.ts
var SAMPLE_RATE = 48e3;
var WHOLE_FILE_MAX = 240;
var FADE = .015;
var decoded = /* @__PURE__ */ new Map();
var decode = (buf) => new OfflineAudioContext(2, 1, SAMPLE_RATE).decodeAudioData(buf);
/** A whole file (kept on the device for offline use); a fresh copy each time, as decoding consumes it. */
async function download(url) {
	return (await cachedBytes(`${url}|all`, async () => {
		const res = await fetch(url);
		if (!res.ok) throw new Error(`Could not download recitation audio (HTTP ${res.status})`);
		return new Uint8Array(await res.arrayBuffer());
	})).slice().buffer;
}
/** One ayah from everyayah.com (cached in memory; the HTTP cache keeps the MP3). A reciter who is not
*  on everyayah (mp3quran only) is replaced by the default one. */
function ayahAudio(r, surah, ayah) {
	if (!r.everyayah) r = reciterById(7);
	const key = `${r.everyayah}/${surah}/${ayah}`;
	if (!decoded.has(key)) {
		const p = download(everyayahUrl(r, surah, ayah)).then(decode);
		p.catch(() => decoded.delete(key));
		decoded.set(key, p);
	}
	return decoded.get(key);
}
/** Join clips into one stereo buffer, clip i at offsets[i] seconds. Where a clip starts before the
*  previous one ends (per-ayah files joined directly), the overlap is crossfaded (equal power). */
function mixdown(clips, offsets, duration) {
	const length = Math.ceil(duration * SAMPLE_RATE);
	const out = new AudioBuffer({
		length,
		numberOfChannels: 2,
		sampleRate: SAMPLE_RATE
	});
	const starts = offsets.map((o) => Math.round(o * SAMPLE_RATE));
	for (let ch = 0; ch < 2; ch++) {
		const dst = out.getChannelData(ch);
		clips.forEach((clip, i) => {
			const at = starts[i];
			const src = clip.getChannelData(Math.min(ch, clip.numberOfChannels - 1));
			const n = Math.max(0, Math.min(src.length, length - at));
			const xin = i > 0 ? Math.max(0, starts[i - 1] + clips[i - 1].length - at) : 0;
			const xout = i + 1 < clips.length ? Math.max(0, at + src.length - starts[i + 1]) : 0;
			for (let k = 0; k < n; k++) {
				let g = 1;
				if (k < xin) g *= Math.sin(Math.PI / 2 * (k / xin));
				if (k >= src.length - xout) g *= Math.cos(Math.PI / 2 * ((k - (src.length - xout)) / xout));
				dst[at + k] += src[k] * g;
			}
		});
	}
	return out;
}
/**
* The reel's recitation: file seconds clip[0]..clip[1] of the surah recording, placed at `at` seconds
* in a buffer of `duration` seconds. Only the bytes covering the clip are downloaded.
*/
async function sliceAudio(url, clip, at, duration, fileDuration, seek) {
	let span;
	try {
		span = await decodeMp3Span(url, clip[0], clip[1], SAMPLE_RATE, void 0, seek);
	} catch (e) {
		if (!(e instanceof VbrError) || !fileDuration || fileDuration > WHOLE_FILE_MAX) throw e;
		span = {
			buffer: await decode(await download(url)),
			t: 0
		};
	}
	const R = SAMPLE_RATE;
	const out = new AudioBuffer({
		length: Math.ceil(duration * R),
		numberOfChannels: 2,
		sampleRate: R
	});
	const from = Math.round((clip[0] - span.t) * R);
	const n = Math.min(Math.round((clip[1] - clip[0]) * R), span.buffer.length - from, out.length - Math.round(at * R));
	if (from < 0 || n <= 0) throw new Error("Recitation audio does not cover the selected ayat");
	const fade = Math.round(FADE * R);
	for (let ch = 0; ch < 2; ch++) {
		const seg = span.buffer.getChannelData(Math.min(ch, span.buffer.numberOfChannels - 1)).slice(from, from + n);
		for (let i = 0; i < fade && i < n; i++) {
			const g = Math.sin(Math.PI / 2 * (i / fade));
			seg[i] *= g;
			seg[n - 1 - i] *= g;
		}
		out.copyToChannel(seg, ch, Math.round(at * R));
	}
	return out;
}
/** The base reel audio rearranged into its pieces (pauses between ayat, room for the cards). */
function arrangeAudio(src, pieces, duration) {
	const R = src.sampleRate;
	const out = new AudioBuffer({
		length: Math.ceil(duration * R),
		numberOfChannels: 2,
		sampleRate: R
	});
	const cut = Math.round(.01 * R);
	pieces.forEach((p, k) => {
		const a = Math.round(p.from * R), b = Math.min(src.length, Math.round(p.to * R)), at = Math.round(p.at * R);
		const n = Math.min(b - a, out.length - at);
		if (n <= 0) return;
		const prev = pieces[k - 1], next = pieces[k + 1];
		const joinedBefore = !!prev && Math.abs(prev.to - p.from) < 1e-4 && Math.abs(prev.at + (prev.to - prev.from) - p.at) < 1e-4;
		const joinedAfter = !!next && Math.abs(next.from - p.to) < 1e-4 && Math.abs(p.at + (p.to - p.from) - next.at) < 1e-4;
		const fin = joinedBefore || a === 0 ? 0 : Math.min(n, Math.round((p.fadeIn ?? .01) * R));
		const fout = joinedAfter || b >= src.length ? 0 : Math.min(n, Math.round((p.fadeOut ?? .01) * R));
		for (let ch = 0; ch < 2; ch++) {
			const seg = src.getChannelData(Math.min(ch, src.numberOfChannels - 1)).slice(a, a + n);
			for (let i = 0; i < fin; i++) seg[i] *= Math.sin(Math.PI / 2 * (i / fin));
			for (let i = 0; i < fout; i++) {
				const x = i / fout;
				seg[n - 1 - i] *= fout > cut ? x * x : Math.sin(Math.PI / 2 * x);
			}
			out.copyToChannel(seg, ch, at);
		}
	});
	return out;
}
/**
* The finished recitation, as platforms like it: brought to one steady loudness (speech around
* -18 dBFS RMS, peaks kept under -1 dBFS) with a soft fade at the very start and end. Nothing is added
* (rule 3); the words are untouched. Same input → same output, so preview = export.
*/
function polishAudio(src) {
	const R = src.sampleRate, n = src.length, chs = Math.min(2, src.numberOfChannels);
	const data = Array.from({ length: chs }, (_, c) => src.getChannelData(c));
	const win = Math.max(1, Math.round(.05 * R));
	let sum = 0, count = 0, peak = 0;
	for (let i = 0; i < n; i += win) {
		let p = 0;
		const e = Math.min(n, i + win);
		for (let c = 0; c < chs; c++) for (let j = i; j < e; j++) {
			const v = data[c][j];
			p += v * v;
			if (Math.abs(v) > peak) peak = Math.abs(v);
		}
		p /= (e - i) * chs;
		if (p > 32e-6) {
			sum += p;
			count++;
		}
	}
	const rms = count ? Math.sqrt(sum / count) : 0;
	const gain = rms > 0 ? Math.min(8, Math.max(.25, .126 / rms), peak > 0 ? .89 / peak : 8) : 1;
	const out = new AudioBuffer({
		length: n,
		numberOfChannels: 2,
		sampleRate: R
	});
	const fin = Math.min(n, Math.round(.03 * R)), fout = Math.min(n, Math.round(.35 * R));
	for (let c = 0; c < 2; c++) {
		const seg = data[Math.min(c, chs - 1)].slice();
		for (let i = 0; i < n; i++) seg[i] *= gain;
		for (let i = 0; i < fin; i++) seg[i] *= Math.sin(Math.PI / 2 * (i / fin));
		for (let i = 0; i < fout; i++) seg[n - 1 - i] *= Math.sin(Math.PI / 2 * (i / fout));
		out.copyToChannel(seg, c);
	}
	return out;
}
var ECHO_PRESETS = {
	room: {
		amount: .25,
		space: .25,
		tail: .3,
		repeat: 0
	},
	hall: {
		amount: .35,
		space: .6,
		tail: .6,
		repeat: 0
	},
	masjid: {
		amount: .45,
		space: .85,
		tail: .8,
		repeat: .1
	},
	mountain: {
		amount: .35,
		space: .7,
		tail: .5,
		repeat: .45
	}
};
function validEcho(v) {
	if (!v || typeof v !== "object") return void 0;
	const o = v;
	const n = (x) => typeof x === "number" && Number.isFinite(x) ? Math.min(1, Math.max(0, Math.round(x * 100) / 100)) : 0;
	const e = {
		amount: n(o.amount),
		space: n(o.space),
		tail: n(o.tail),
		repeat: n(o.repeat)
	};
	return e.amount > 0 ? e : void 0;
}
function addEcho(src, e) {
	if (!e || e.amount <= 0) return src;
	const R = src.sampleRate, n = src.length;
	const k = R / 44100;
	const size = .6 + e.space * .8;
	const fb = .7 + e.tail * .27;
	const damp = .15 + (1 - e.tail) * .35;
	const combs = [
		1116,
		1188,
		1277,
		1356,
		1422,
		1491,
		1557,
		1617
	];
	const alls = [
		556,
		441,
		341,
		225
	];
	const pre = Math.round((.012 + e.space * .04) * R);
	const echoD = Math.round((.26 + e.space * .22) * R), echoFb = e.repeat * .55, echoMix = e.repeat * .6;
	const dryIn = [src.getChannelData(0), src.getChannelData(Math.min(1, src.numberOfChannels - 1))];
	const out = new AudioBuffer({
		length: n,
		numberOfChannels: 2,
		sampleRate: R
	});
	for (let c = 0; c < 2; c++) {
		const dry = dryIn[c];
		const spread = c ? Math.round(23 * k) : 0;
		const inp = new Float32Array(n);
		for (let i = pre; i < n; i++) inp[i] = (dryIn[0][i - pre] + dryIn[1][i - pre]) * .5 * .015;
		if (echoMix > 0) {
			const d = new Float32Array(n);
			for (let i = 0; i < n; i++) {
				const back = i >= echoD ? d[i - echoD] : 0;
				d[i] = inp[i] + back * echoFb;
				inp[i] += back * echoMix;
			}
		}
		const wet = new Float32Array(n);
		for (const len0 of combs) {
			const len = Math.max(1, Math.round((len0 * size + spread) * k));
			const buf = new Float32Array(len);
			let idx = 0, store = 0;
			for (let i = 0; i < n; i++) {
				const y = buf[idx];
				store = y * (1 - damp) + store * damp;
				buf[idx] = inp[i] + store * fb;
				wet[i] += y;
				if (++idx >= len) idx = 0;
			}
		}
		for (const len0 of alls) {
			const len = Math.max(1, Math.round((len0 + spread) * k));
			const buf = new Float32Array(len);
			let idx = 0;
			for (let i = 0; i < n; i++) {
				const b = buf[idx];
				const x = wet[i];
				buf[idx] = x + b * .5;
				wet[i] = b - x;
				if (++idx >= len) idx = 0;
			}
		}
		const res = new Float32Array(n);
		const w = e.amount * 3, d0 = 1 - e.amount * .35;
		for (let i = 0; i < n; i++) res[i] = dry[i] * d0 + wet[i] * w;
		out.copyToChannel(res, c);
	}
	return out;
}
//#endregion
//#region src/data/ambience.ts
var AMBIENCES = [
	"rain",
	"storm",
	"fire",
	"waves",
	"wind",
	"stream"
];
var validAmbience = (v) => {
	const o = v;
	if (!o || typeof o !== "object" || !AMBIENCES.includes(o.id)) return void 0;
	const vol = typeof o.vol === "number" && Number.isFinite(o.vol) ? Math.min(1, Math.max(0, Math.round(o.vol * 100) / 100)) : .5;
	return vol > 0 ? {
		id: o.id,
		vol
	} : void 0;
};
function rng(seed) {
	let x = seed >>> 0 || 1;
	return () => {
		x ^= x << 13;
		x >>>= 0;
		x ^= x >>> 17;
		x ^= x << 5;
		x >>>= 0;
		return x / 4294967296;
	};
}
/** One-pole low-pass in place. */
function lowpass(a, hz, R) {
	const k = 1 - Math.exp(-2 * Math.PI * hz / R);
	let y = 0;
	for (let i = 0; i < a.length; i++) a[i] = y += k * (a[i] - y);
}
function highpass(a, hz, R) {
	const k = 1 - Math.exp(-2 * Math.PI * hz / R);
	let y = 0;
	for (let i = 0; i < a.length; i++) {
		y += k * (a[i] - y);
		a[i] -= y;
	}
}
var white = (n, r) => {
	const a = new Float32Array(n);
	for (let i = 0; i < n; i++) a[i] = r() * 2 - 1;
	return a;
};
/** Soft random movement 0–1, changing over about `sec` seconds. */
function drift(n, R, sec, r) {
	const a = new Float32Array(n);
	const step = Math.max(1, Math.round(sec * R));
	let p0 = r(), p1 = r();
	for (let i = 0; i < n; i++) {
		const f = i % step / step;
		if (f === 0 && i) {
			p0 = p1;
			p1 = r();
		}
		const s = f * f * (3 - 2 * f);
		a[i] = p0 + (p1 - p0) * s;
	}
	return a;
}
/** Short decaying ticks (drops, crackles) added at random. */
function ticks(out, R, perSec, decayMs, gain, hz, r) {
	const n = out.length;
	const count = Math.round(n / R * perSec);
	for (let k = 0; k < count; k++) {
		const at = Math.floor(r() * n);
		const d = (decayMs[0] + r() * (decayMs[1] - decayMs[0])) / 1e3;
		const len = Math.min(n - at, Math.round(d * 5 * R));
		const g = gain * (.3 + r() * .7);
		const w = 2 * Math.PI * hz * (.6 + r() * .8) / R;
		for (let i = 0; i < len; i++) out[at + i] += g * Math.exp(-i / (d * R)) * (Math.sin(w * i) * .6 + (r() * 2 - 1) * .4);
	}
}
function generate(id, n, R) {
	const r = rng(2654435769 ^ (AMBIENCES.indexOf(id) + 1) * 2654435761);
	let a;
	switch (id) {
		case "rain":
		case "storm": {
			a = white(n, r);
			highpass(a, 400, R);
			lowpass(a, 6e3, R);
			const m = drift(n, R, 3, r);
			for (let i = 0; i < n; i++) a[i] *= .6 + .4 * m[i];
			ticks(a, R, 22, [3, 9], .9, 2500, r);
			if (id === "storm") {
				const rumble = white(n, r);
				lowpass(rumble, 120, R);
				lowpass(rumble, 120, R);
				const env = new Float32Array(n);
				for (let t = 4 + r() * 6; t < n / R; t += 12 + r() * 13) {
					const at = Math.round(t * R), att = .4 + r() * .5, dec = 3 + r() * 3, g = .6 + r() * .4;
					for (let i = at; i < Math.min(n, at + (att + dec * 3) * R); i++) {
						const x = (i - at) / R;
						env[i] = Math.max(env[i], g * (x < att ? x / att : Math.exp(-(x - att) / dec)));
					}
				}
				for (let i = 0; i < n; i++) a[i] += rumble[i] * env[i] * 18;
			}
			break;
		}
		case "fire":
			a = white(n, r);
			lowpass(a, 250, R);
			lowpass(a, 250, R);
			for (let i = 0; i < n; i++) a[i] *= 3;
			ticks(a, R, 9, [1, 4], 1.4, 3e3, r);
			ticks(a, R, 2, [8, 25], .8, 900, r);
			break;
		case "waves": {
			a = white(n, r);
			lowpass(a, 900, R);
			const period = 7.5;
			for (let i = 0; i < n; i++) {
				const ph = i / R % period / period;
				const swell = ph < .35 ? ph / .35 : Math.exp(-(ph - .35) * 4);
				a[i] *= .25 + 1.6 * swell * swell;
			}
			break;
		}
		case "wind": {
			a = white(n, r);
			lowpass(a, 500, R);
			const m = drift(n, R, 4, r);
			for (let i = 0; i < n; i++) a[i] *= .3 + 1.4 * m[i] * m[i];
			lowpass(a, 1200, R);
			break;
		}
		default: {
			a = white(n, r);
			highpass(a, 700, R);
			lowpass(a, 4e3, R);
			const m = drift(n, R, .15, r);
			for (let i = 0; i < n; i++) a[i] *= .55 + .45 * m[i];
			ticks(a, R, 30, [2, 6], .5, 1800, r);
			break;
		}
	}
	return a;
}
/** The recitation with the chosen nature sound mixed quietly underneath (fades in and out). */
function addAmbience(src, amb) {
	if (!amb || amb.vol <= 0) return src;
	const R = src.sampleRate, n = src.length;
	const L = generate(amb.id, n, R);
	const Rr = new Float32Array(n);
	const off = Math.round(1.7 * R) % Math.max(1, n);
	for (let i = 0; i < n; i++) Rr[i] = L[(i + off) % n];
	let p = 0;
	for (let i = 0; i < n; i += 4) p += L[i] * L[i];
	const rms = Math.sqrt(p / Math.max(1, n / 4)) || 1;
	const g = Math.pow(10, (-44 + 16 * amb.vol) / 20) / rms;
	const fade = Math.min(n / 2, Math.round(1.5 * R));
	const out = new AudioBuffer({
		length: n,
		numberOfChannels: 2,
		sampleRate: R
	});
	for (let c = 0; c < 2; c++) {
		const voice = src.getChannelData(Math.min(c, src.numberOfChannels - 1));
		const s = c ? Rr : L;
		const res = new Float32Array(n);
		for (let i = 0; i < n; i++) {
			const f = i < fade ? i / fade : i > n - fade ? (n - i) / fade : 1;
			const v = voice[i] + s[i] * g * f;
			res[i] = v > .98 ? .98 : v < -.98 ? -.98 : v;
		}
		out.copyToChannel(res, c);
	}
	return out;
}
//#endregion
//#region src/engine/layout.ts
var FORMATS = {
	"9:16": [1080, 1920],
	"1:1": [1080, 1080],
	"16:9": [1920, 1080]
};
var isFormat = (v) => typeof v === "string" && v in FORMATS;
var W = 1080;
var H = 1920;
var SAFE = {
	x0: W * .05,
	x1: W * .95,
	y0: H * .05,
	y1: H * .95
};
/** Text line width; capped on the wide frame so lines stay readable. */
var TEXT_W = SAFE.x1 - SAFE.x0 - 40;
function setFrame(f = "9:16") {
	const [w, h] = FORMATS[f] ?? FORMATS["9:16"];
	if (w === W && h === H) return;
	W = w;
	H = h;
	SAFE = {
		x0: W * .05,
		x1: W * .95,
		y0: H * .05,
		y1: H * .95
	};
	TEXT_W = Math.min(SAFE.x1 - SAFE.x0 - 40, 1400);
}
var FONT_AR = "\"UthmanicHafs\", \"AmiriQuran\", serif";
var FONT_NAME = "\"AmiriQuran\", serif";
var FONT_EN = "\"Noto Serif\", Georgia, \"Times New Roman\", serif";
var FONT_EN_SANS = "system-ui, \"Segoe UI\", Roboto, \"Helvetica Neue\", Arial, sans-serif";
var FONT_UI = "system-ui, \"Segoe UI\", Roboto, sans-serif";
/** Rounder translation font (kid-friendly moods); English only, never the Arabic (rule 5). */
var FONT_EN_ROUND = "Nunito, \"Varela Round\", system-ui, sans-serif";
var AR_LINE = 1.8;
var EN_LINE = 1.4;
var EN_SIZES = [
	44,
	40,
	36
];
/** Arabic sizes per text mode at Medium, largest first; 64 px is the minimum long text shrinks to. */
var AR_SIZES = {
	ayah: [
		80,
		72,
		64
	],
	line: [
		80,
		72,
		64
	],
	half: [
		88,
		80,
		72,
		64
	],
	words: [
		96,
		88,
		80,
		72,
		64
	]
};
var AR_MIN = 64;
var clampArSize = (v) => Math.min(92, Math.max(52, Math.round(v)));
/** The S / M / L closest to a slider size (kept for gifts, which only know those three). */
var nearestTextSize = (v) => v < 75 ? "s" : v > 86 ? "l" : "m";
var SIZE_SCALE = {
	s: .88,
	m: 1,
	l: 1.14
};
/**
* Sizes scaled for the chosen text size, largest first, never below the legible minimum (long text
* wraps instead); the minimum stays the last resort so whatever fits at Medium still fits.
*/
function scaled(sizes, k, min) {
	const top = Math.max(min, 2 * Math.round(sizes[0] * k / 2));
	const out = [
		...sizes.map((x) => Math.max(min, 2 * Math.round(x * k / 2))),
		...k > 1 ? sizes.filter((x) => x <= top) : [],
		min
	];
	return out.filter((x, i) => out.indexOf(x) === i).sort((x, y) => y - x);
}
var TITLE_SIZES = {
	s: {
		name: 44,
		ref: 30
	},
	m: {
		name: 56,
		ref: 36
	},
	l: {
		name: 72,
		ref: 46
	}
};
/** Height of the surah name + reference block (only the reference when the name is hidden). */
var titleBlock = (z, name = true) => Math.round(((name ? TITLE_SIZES[z].name : 0) + TITLE_SIZES[z].ref) * 1.4);
/** Everything stays inside the 5% title-safe area and nothing overlaps (rule 6). */
function frameLayout(st) {
	setFrame(st.format);
	let bottom = SAFE.y1;
	let watermark = null, credit = null, mark = null;
	let top = SAFE.y0 + 24;
	if (st.mark?.top) {
		mark = {
			y: SAFE.y0,
			h: st.mark.h
		};
		top = SAFE.y0 + st.mark.h + 24;
	} else if (st.mark) {
		mark = {
			y: bottom - st.mark.h,
			h: st.mark.h
		};
		bottom -= st.mark.h + 16;
	}
	if (st.watermark) {
		watermark = bottom - 22;
		bottom -= 50;
	}
	if (st.credit) {
		credit = bottom - 22;
		bottom -= 52;
	}
	const T = titleBlock(st.titleSize, st.surahName ?? true);
	let title;
	if (st.titlePos === "top") {
		title = top;
		top += T + 60;
	} else if (st.titlePos === "bottom") {
		title = bottom - 20 - T;
		bottom = title - 50;
	} else {
		top += 40;
		bottom -= 30;
		title = 0;
	}
	if (st.titlePos === "below") {
		title = bottom - T;
		bottom = title - 30;
	}
	const split = st.translation ? Math.round(top + (st.learn ? .5 : .62) * (bottom - top - 30)) : bottom;
	const ar = {
		top,
		bottom: split
	};
	const en = st.translation ? {
		top: split + 30,
		bottom
	} : {
		top: bottom,
		bottom
	};
	const v = st.arSize != null ? clampArSize(st.arSize) : null;
	const k = v != null ? v / 80 : SIZE_SCALE[st.textSize ?? "m"];
	const arMin = v != null ? Math.min(AR_MIN, v) : AR_MIN;
	const arSizes = {
		ayah: scaled(AR_SIZES.ayah, k, arMin),
		line: scaled(AR_SIZES.line, k, arMin),
		half: scaled(AR_SIZES.half, k, arMin),
		words: scaled(AR_SIZES.words, k, arMin)
	};
	const enFont = st.enFont === "sans" ? FONT_EN_SANS : st.enFont === "round" ? FONT_EN_ROUND : FONT_EN;
	return {
		ar,
		en,
		text: {
			top,
			bottom
		},
		title,
		credit,
		watermark,
		mark,
		arSizes,
		enSizes: st.learn ? [
			72,
			64,
			56,
			48,
			40,
			32
		] : scaled(EN_SIZES, k, 32),
		enFont
	};
}
/** Greedy line wrap: the number of words on each line (a single over-long word gets its own line). */
function wrapCounts(ctx, words, maxW) {
	const counts = [];
	let line = "", n = 0;
	for (const w of words) {
		const next = line ? `${line} ${w}` : w;
		if (line && ctx.measureText(next).width > maxW) {
			counts.push(n);
			line = w;
			n = 1;
		} else {
			line = next;
			n++;
		}
	}
	if (n) counts.push(n);
	return counts;
}
function chunk(items, n) {
	return Array.from({ length: n }, (_, i) => items.slice(Math.round(i * items.length / n), Math.round((i + 1) * items.length / n)));
}
/** Largest size at which every page wraps inside the box, or null. Long text wraps, never shrinks below the minimum. */
function fitAll(ctx, pages, sizes, font, lh, box) {
	for (const size of sizes) {
		ctx.font = `${size}px ${font}`;
		const counts = pages.map((p) => wrapCounts(ctx, p, TEXT_W));
		const wrapped = pages.map((p, k) => {
			let at = 0;
			return counts[k].map((c) => p.slice(at, at += c).join(" "));
		});
		if (wrapped.every((lines) => lines.every((l) => ctx.measureText(l).width <= TEXT_W + 1) && lines.length * size * lh <= box.bottom - box.top)) return wrapped.map((lines, k) => ({
			size,
			lines,
			counts: counts[k]
		}));
	}
	return null;
}
function fitArabic(ctx, words, sizes, box) {
	ctx.direction = "rtl";
	const f = fitAll(ctx, [words], sizes, FONT_AR, AR_LINE, box);
	if (f && f[0].lines.join(" ") !== words.join(" ")) throw new Error("Line wrapping altered the ayah text");
	return f ? f[0] : null;
}
var ranges = (counts) => {
	let at = 0;
	return counts.map((c) => [at, (at += c) - 1]);
};
/** English text in its box at the largest size that fits, or null. */
function fitEnglish(ctx, text, box, sizes = EN_SIZES, font = FONT_EN) {
	ctx.direction = "ltr";
	const f = fitAll(ctx, [text.split(/\s+/).filter(Boolean)], sizes, font, EN_LINE, box);
	return f ? f[0] : null;
}
/**
* Ayah mode: the whole ayah, or — when it cannot fit even at the minimum size — the fewest pages that
* do (split at word boundaries). The translation goes with each page: the word meanings of that
* page's words (`meanings`, synced), or the ayah translation split into as many pages (`english`).
*/
function ayahPages(ctx, words, lay, english, meanings) {
	const enWords = english ? english.split(/\s+/).filter(Boolean) : [];
	for (let n = 1; n <= words.length; n++) {
		const arChunks = chunk(words, n);
		ctx.direction = "rtl";
		const ar = fitAll(ctx, arChunks, lay.arSizes.ayah, FONT_AR, AR_LINE, lay.ar);
		if (!ar) continue;
		let en = null;
		if (meanings || english) {
			const enPages = meanings ? ranges(arChunks.map((c) => c.length)).map(([f, l]) => meanings.slice(f, l + 1).join(" ").split(/\s+/).filter(Boolean)) : chunk(enWords, n);
			ctx.direction = "ltr";
			en = fitAll(ctx, enPages, lay.enSizes, lay.enFont, EN_LINE, lay.en);
			if (!en) continue;
		}
		if (ar.flatMap((p) => p.lines).join(" ") !== words.join(" ")) throw new Error("Pagination altered the ayah text");
		return {
			units: ranges(arChunks.map((c) => c.length)),
			ar,
			en
		};
	}
	throw new Error("Ayah could not be laid out");
}
/** Line mode: the ayah wrapped at the Ayah-mode size, one screen line per unit. */
function lineUnits(ctx, words, size = AR_SIZES.line[0]) {
	ctx.direction = "rtl";
	ctx.font = `${size}px ${FONT_AR}`;
	return ranges(wrapCounts(ctx, words, TEXT_W));
}
/** Half-line mode: each screen line split at the word boundary nearest its middle. */
function halfUnits(ctx, words, size = AR_SIZES.line[0]) {
	const out = [];
	for (const [f, l] of lineUnits(ctx, words, size)) {
		if (l === f) {
			out.push([f, l]);
			continue;
		}
		const total = ctx.measureText(words.slice(f, l + 1).join(" ")).width;
		let best = f, bestD = Infinity;
		for (let k = f; k < l; k++) {
			const d = Math.abs(ctx.measureText(words.slice(f, k + 1).join(" ")).width - total / 2);
			if (d < bestD) [best, bestD] = [k, d];
		}
		out.push([f, best], [best + 1, l]);
	}
	return out;
}
/** Words mode: n words per step. */
function wordUnits(count, n) {
	const out = [];
	for (let f = 0; f < count; f += n) out.push([f, Math.min(count, f + n) - 1]);
	return out;
}
/** Translation of one ayah in the fewest pages that fit its box. */
function translationPages(ctx, english, box, sizes = EN_SIZES, font = FONT_EN) {
	const words = english.split(/\s+/).filter(Boolean);
	ctx.direction = "ltr";
	for (let n = 1; n <= Math.max(1, words.length); n++) {
		const f = fitAll(ctx, chunk(words, n), sizes, font, EN_LINE, box);
		if (f) return f;
	}
	throw new Error("Translation could not be laid out");
}
//#endregion
//#region src/engine/gpu.ts
var gpu = null;
var failed = false;
/** Off for tests and for the Device check switch (localStorage `gpuFx` = 'off'). */
var disabled = () => {
	try {
		return localStorage.getItem("gpuFx") === "off";
	} catch {
		return false;
	}
};
var VERT = `#version 300 es
in vec2 p; out vec2 uv;
void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;
var FRAG = {
	ripple: `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D src; uniform float t; uniform float amp; uniform vec2 frame; // amp in frame units
float wave(float p, float tt, float a, float b) { return sin(p * a + tt * 1.1) * 0.62 + sin(p * b - tt * 0.7 + 1.7) * 0.38; }
void main() {
  vec2 f = vec2(uv.x, 1.0 - uv.y) * frame; // frame units, y down
  float m = amp + 1.0;
  float dx = amp * wave(f.y, t, 0.021, 0.047);
  float dy = amp * 0.8 * wave(f.x, t * 0.9 + 3.0, 0.017, 0.039);
  vec2 s = vec2(m + dx, m + dy) + f * (frame - 2.0 * m) / frame;
  o = texture(src, vec2(s.x / frame.x, 1.0 - s.y / frame.y));
}`,
	caustics: `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D tile; uniform vec2 frame;
uniform vec4 l0; uniform vec4 l1; // per layer: offset x, y (frame units), scale, alpha
void main() {
  vec2 f = vec2(uv.x, 1.0 - uv.y) * frame;
  vec3 c = texture(tile, (f - l0.xy) / (256.0 * l0.z)).rgb * l0.w + texture(tile, (f - l1.xy) / (256.0 * l1.z)).rgb * l1.w;
  o = vec4(c, l0.w + l1.w);
}`,
	blur: `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D src; uniform vec2 dir; // texel step along one axis
void main() {
  o = texture(src, uv) * 0.1964825501511404
    + (texture(src, uv + dir * 1.411764705882353) + texture(src, uv - dir * 1.411764705882353)) * 0.2969069646728344
    + (texture(src, uv + dir * 3.2941176470588234) + texture(src, uv - dir * 3.2941176470588234)) * 0.09447039785044732
    + (texture(src, uv + dir * 5.176470588235294) + texture(src, uv - dir * 5.176470588235294)) * 0.010381362401148057;
}`,
	finish: `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D src; uniform sampler2D noise; uniform vec2 frame;
uniform float rAmp; uniform float rT;
uniform vec4 g0; uniform int g0m; uniform vec4 g1; uniform int g1m;
uniform float bloomA;
uniform float vigA; uniform float vigR0; uniform float vigR1;
uniform float grainA; uniform vec2 grainO;
uniform float scrimK; uniform float darkK;
float wave(float p, float tt, float a, float b) { return sin(p * a + tt * 1.1) * 0.62 + sin(p * b - tt * 0.7 + 1.7) * 0.38; }
vec3 softLight(vec3 b, vec3 s) {
  vec3 d = mix(sqrt(b), ((16.0 * b - 12.0) * b + 4.0) * b, step(b, vec3(0.25)));
  return mix(b + (2.0 * s - 1.0) * (d - b), b - (1.0 - 2.0 * s) * b * (1.0 - b), step(s, vec3(0.5)));
}
vec3 layer(vec3 c, vec4 g, int m) {
  if (m == 1) return mix(c, g.rgb, g.a);
  if (m == 2) return mix(c, softLight(c, g.rgb), g.a);
  if (m == 3) return mix(c, vec3(dot(c, vec3(0.3, 0.59, 0.11))), g.a);
  return c;
}
vec3 grade(vec3 c) { return layer(layer(c, g0, g0m), g1, g1m); }
float scrimAt(float u, float k) {
  float a0 = min(0.9, 0.45 * k), a1 = min(0.9, 0.05 * k), a2 = min(0.9, 0.25 * k), a3 = min(0.9, 0.5 * k);
  if (u < 0.16) return mix(a0, a1, u / 0.16);
  if (u < 0.3) return mix(a1, a2, (u - 0.16) / 0.14);
  if (u < 0.7) return a2;
  if (u < 0.86) return mix(a2, a1, (u - 0.7) / 0.16);
  return mix(a1, a3, (u - 0.86) / 0.14);
}
void main() {
  vec2 f = vec2(uv.x, 1.0 - uv.y) * frame; // frame units, y down
  vec2 s = uv;
  if (rAmp > 0.0) {
    float m = rAmp + 1.0;
    float dx = rAmp * wave(f.y, rT, 0.021, 0.047);
    float dy = rAmp * 0.8 * wave(f.x, rT * 0.9 + 3.0, 0.017, 0.039);
    vec2 q = vec2(m + dx, m + dy) + f * (frame - 2.0 * m) / frame;
    s = vec2(q.x / frame.x, 1.0 - q.y / frame.y);
  }
  vec3 c = grade(textureLod(src, s, 0.0).rgb);
  if (bloomA > 0.0) {
    vec3 b = grade(textureLod(src, s, 3.0).rgb);
    b = b * b * b;
    c = mix(c, c + b - c * b, bloomA);
  }
  if (vigA > 0.0) {
    float d = length(f - frame * 0.5);
    c *= 1.0 - vigA * clamp((d - vigR0) / (vigR1 - vigR0), 0.0, 1.0);
  }
  if (grainA > 0.0) {
    float n = texture(noise, (f - grainO) / 256.0).r;
    vec3 ov = mix(vec3(n) + (2.0 * c - 1.0) - vec3(n) * (2.0 * c - 1.0), 2.0 * c * n, step(c, vec3(0.5)));
    c = mix(c, ov, grainA);
  }
  if (scrimK > 0.0) c *= (1.0 - min(0.9, 0.22 * scrimK)) * (1.0 - scrimAt(f.y / frame.y, scrimK));
  c *= 1.0 - darkK;
  o = vec4(c, 1.0);
}`,
	copy: `#version 300 es
precision highp float;
in vec2 uv; out vec4 o; uniform sampler2D src;
void main() { o = texture(src, uv); }`
};
function init() {
	if (gpu) return gpu;
	if (failed || disabled()) return null;
	try {
		const canvas = typeof document !== "undefined" ? document.createElement("canvas") : new OffscreenCanvas(1, 1);
		const gl = canvas.getContext("webgl2", {
			premultipliedAlpha: true,
			alpha: true,
			antialias: false,
			depth: false,
			stencil: false,
			preserveDrawingBuffer: false
		});
		if (!gl) throw new Error("no webgl2");
		canvas.addEventListener?.("webglcontextlost", () => {
			gpu = null;
			failed = true;
		});
		const vao = gl.createVertexArray();
		gl.bindVertexArray(vao);
		const buf = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, buf);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
			-1,
			-1,
			1,
			-1,
			-1,
			1,
			1,
			1
		]), gl.STATIC_DRAW);
		gl.enableVertexAttribArray(0);
		gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
		const tex = newTex(gl);
		gpu = {
			gl,
			canvas,
			progs: /* @__PURE__ */ new Map(),
			tex,
			vao,
			fbos: []
		};
		return gpu;
	} catch {
		failed = true;
		return null;
	}
}
function newTex(gl) {
	const tex = gl.createTexture();
	gl.bindTexture(gl.TEXTURE_2D, tex);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
	return tex;
}
function prog(g, name) {
	let p = g.progs.get(name);
	if (p) return p;
	const { gl } = g;
	const sh = (type, src) => {
		const s = gl.createShader(type);
		gl.shaderSource(s, src);
		gl.compileShader(s);
		if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
		return s;
	};
	p = gl.createProgram();
	gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT));
	gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG[name]));
	gl.bindAttribLocation(p, 0, "p");
	gl.linkProgram(p);
	if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link");
	g.progs.set(name, p);
	return p;
}
/** Draws into the top-left w×h of the GPU canvas. The canvas only grows: resizing it reallocates its
*  buffers (measured: ~40 ms a frame at 4× CPU slowdown when water and water light took turns). */
function size(g, w, h) {
	const c = g.canvas;
	if (c.width < w || c.height < h) {
		c.width = Math.max(c.width, w);
		c.height = Math.max(c.height, h);
	}
	g.gl.bindFramebuffer(g.gl.FRAMEBUFFER, null);
	g.gl.viewport(0, c.height - h, w, h);
}
function upload(g, src) {
	const { gl } = g;
	gl.activeTexture(gl.TEXTURE0);
	gl.bindTexture(gl.TEXTURE_2D, g.tex);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
	gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
	gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
}
function run(g, name, uniforms) {
	const { gl } = g;
	const p = prog(g, name);
	gl.useProgram(p);
	for (const [k, v] of Object.entries(uniforms)) {
		const loc = gl.getUniformLocation(p, k);
		if (Array.isArray(v)) gl.uniform2f(loc, v[0], v[1]);
		else gl.uniform1f(loc, v);
	}
	gl.uniform1i(gl.getUniformLocation(p, "src"), 0);
	gl.bindVertexArray(g.vao);
	gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
var PICK = "gpuPick";
var use = (() => {
	try {
		const v = JSON.parse(localStorage.getItem(PICK) ?? "null");
		if (v && typeof v.gpu === "boolean" && Date.now() - v.at < 2592e6) return v.gpu;
	} catch {}
	return null;
})();
var trial = null;
/** Whether this phone has made its choice (or has no WebGL2, so there is nothing to choose). */
var gpuPicked = () => use !== null || !init();
/** During a trial: force the graphics chip on (true) or off (false); null ends it. */
function gpuTrial(on) {
	trial = on;
}
function gpuPick(gpu) {
	use = gpu;
	try {
		localStorage.setItem(PICK, JSON.stringify({
			gpu,
			at: Date.now()
		}));
	} catch {}
}
/** Wraps a GPU step: any error turns the GPU path off for this visit (the 2D fallback takes over). */
function guarded(fn) {
	if ((trial ?? use) === false) return null;
	const g = init();
	if (!g) return null;
	try {
		return fn(g);
	} catch (e) {
		console.warn("GPU effects off", e);
		failed = true;
		gpu = null;
		return null;
	}
}
/** Ripple (water) over everything drawn so far. Returns false when the caller must use its 2D version. */
function gpuRipple(ctx, t, ampUnits, frameW, frameH) {
	const c = ctx.canvas;
	return guarded((g) => {
		size(g, c.width, c.height);
		upload(g, c);
		run(g, "ripple", {
			t,
			amp: ampUnits,
			frame: [frameW, frameH]
		});
		ctx.save();
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.globalCompositeOperation = "copy";
		ctx.drawImage(g.canvas, 0, 0, c.width, c.height, 0, 0, c.width, c.height);
		ctx.restore();
		return true;
	}) ?? false;
}
/** Water light (added light only), drawn at full size (two texture reads a pixel). `layers`: per
*  layer [offset x, offset y, scale, alpha] as in the Canvas 2D version, `tile` its 256 px tile. */
function gpuCaustics(ctx, tile, layers, frameW, frameH) {
	const c = ctx.canvas;
	return guarded((g) => {
		const w = c.width, h = c.height;
		size(g, w, h);
		g.gl.activeTexture(g.gl.TEXTURE0);
		tileTex(g, tile);
		const p = prog(g, "caustics");
		g.gl.useProgram(p);
		g.gl.uniform4f(g.gl.getUniformLocation(p, "l0"), ...layers[0]);
		g.gl.uniform4f(g.gl.getUniformLocation(p, "l1"), ...layers[1]);
		g.gl.uniform1i(g.gl.getUniformLocation(p, "tile"), 0);
		run(g, "caustics", { frame: [frameW, frameH] });
		ctx.save();
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.globalCompositeOperation = "lighter";
		ctx.imageSmoothingEnabled = true;
		ctx.drawImage(g.canvas, 0, 0, w, h, 0, 0, c.width, c.height);
		ctx.restore();
		return true;
	}) ?? false;
}
/** A repeating texture made once from a small tile (water light, film grain), bound to the active unit. */
var tiles = /* @__PURE__ */ new WeakMap();
function tileTex(g, img) {
	const { gl } = g;
	let t = tiles.get(img);
	if (t) {
		gl.bindTexture(gl.TEXTURE_2D, t);
		return;
	}
	t = gl.createTexture();
	gl.bindTexture(gl.TEXTURE_2D, t);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
	gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
	gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
	tiles.set(img, t);
}
function fbo(g, i, w, h) {
	const { gl } = g;
	let f = g.fbos[i];
	if (!f) {
		const tex = newTex(gl);
		const fb = gl.createFramebuffer();
		f = g.fbos[i] = {
			tex,
			fb,
			w: 0,
			h: 0
		};
	}
	if (f.w !== w || f.h !== h) {
		gl.bindTexture(gl.TEXTURE_2D, f.tex);
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
		gl.bindFramebuffer(gl.FRAMEBUFFER, f.fb);
		gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, f.tex, 0);
		f.w = w;
		f.h = h;
	}
	return f;
}
/** A blurred copy of `src` (radius in source pixels) on the GPU canvas, or null (no WebGL2). The
*  picture is shrunk first (a blur this soft loses nothing), blurred twice each way, then returned
*  at the source size in the canvas's top-left corner (the rest is clear; the canvas may be larger)
*  for the caller to draw at once at (0, 0). */
function gpuBlurred(src, radius) {
	if (radius < .5) return src;
	return guarded((g) => {
		const { gl } = g;
		const down = Math.max(1, Math.min(8, Math.floor(radius / 3)));
		const w = Math.max(4, Math.round(src.width / down)), h = Math.max(4, Math.round(src.height / down));
		const r = radius / down;
		upload(g, src);
		const passes = Math.max(1, Math.min(4, Math.ceil(r / 5)));
		const step = Math.max(.6, r / (5 * Math.sqrt(passes)));
		let from = g.tex;
		let k = 0;
		for (let i = 0; i < passes; i++) for (const d of [[step / w, 0], [0, step / h]]) {
			const f = fbo(g, k++ % 2, w, h);
			gl.bindFramebuffer(gl.FRAMEBUFFER, f.fb);
			gl.viewport(0, 0, w, h);
			gl.activeTexture(gl.TEXTURE0);
			gl.bindTexture(gl.TEXTURE_2D, from);
			run(g, "blur", { dir: d });
			from = f.tex;
		}
		size(g, src.width, src.height);
		gl.activeTexture(gl.TEXTURE0);
		gl.bindTexture(gl.TEXTURE_2D, from);
		gl.clearColor(0, 0, 0, 0);
		gl.clear(gl.COLOR_BUFFER_BIT);
		run(g, "copy", {});
		return g.canvas;
	});
}
/** Applies `f` to everything drawn on `ctx` so far, in one shader pass. False: the caller draws it in 2D. */
function gpuFinish(ctx, f, frameW, frameH) {
	const c = ctx.canvas;
	return guarded((g) => {
		const { gl } = g;
		size(g, c.width, c.height);
		upload(g, c);
		if (f.bloom) {
			gl.generateMipmap(gl.TEXTURE_2D);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
		} else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
		if (f.grain) {
			gl.activeTexture(gl.TEXTURE1);
			tileTex(g, f.grain.tile);
			gl.activeTexture(gl.TEXTURE0);
		}
		const p = prog(g, "finish");
		gl.useProgram(p);
		const u = (k) => gl.getUniformLocation(p, k);
		gl.uniform1i(u("noise"), 1);
		gl.uniform1f(u("rAmp"), f.ripple?.amp ?? 0);
		gl.uniform1f(u("rT"), f.ripple?.t ?? 0);
		const l0 = f.grade?.[0], l1 = f.grade?.[1];
		gl.uniform4f(u("g0"), ...l0 ? [...l0.rgb, l0.a] : [
			0,
			0,
			0,
			0
		]);
		gl.uniform1i(u("g0m"), l0?.mode ?? 0);
		gl.uniform4f(u("g1"), ...l1 ? [...l1.rgb, l1.a] : [
			0,
			0,
			0,
			0
		]);
		gl.uniform1i(u("g1m"), l1?.mode ?? 0);
		gl.uniform1f(u("bloomA"), f.bloom ? .35 : 0);
		gl.uniform1f(u("vigA"), f.vignette?.a ?? 0);
		gl.uniform1f(u("vigR0"), f.vignette?.r0 ?? 0);
		gl.uniform1f(u("vigR1"), f.vignette?.r1 ?? 1);
		gl.uniform1f(u("grainA"), f.grain?.a ?? 0);
		gl.uniform2f(u("grainO"), f.grain?.ox ?? 0, f.grain?.oy ?? 0);
		gl.uniform1f(u("scrimK"), f.scrim ?? 0);
		gl.uniform1f(u("darkK"), f.dark ?? 0);
		run(g, "finish", { frame: [frameW, frameH] });
		ctx.save();
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.globalCompositeOperation = "copy";
		ctx.drawImage(g.canvas, 0, 0, c.width, c.height, 0, 0, c.width, c.height);
		ctx.restore();
		return true;
	}) ?? false;
}
//#endregion
//#region src/engine/touches.ts
var TOUCHES = [
	"ripple",
	"caustics",
	"motes",
	"bokeh",
	"bloom",
	"leak",
	"mist",
	"rain",
	"snow"
];
var validTouches = (v) => Array.isArray(v) && v.every((x) => TOUCHES.includes(x)) ? [...new Set(v)].slice(0, 4) : null;
var copy = null;
var scratch = (w, h) => {
	if (!copy || copy.width !== w || copy.height !== h) copy = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(w, h) : Object.assign(document.createElement("canvas"), {
		width: w,
		height: h
	});
	return copy;
};
/** Shift of a row (or column) at frame position p (0–1080…), in frame units, at time t. */
var wave = (p, t, a, b) => Math.sin(p * a + t * 1.1) * .62 + Math.sin(p * b - t * .7 + 1.7) * .38;
/** The background (everything drawn so far) through moving water. `amount` 0–1 fades it. */
function ripple(ctx, t, amount = 1) {
	if (amount < .02) return;
	if (gpuRipple(ctx, t, 6 * amount, W, H)) return;
	const c = ctx.canvas;
	const cw = c.width, ch = c.height;
	const k = cw / W;
	const amp = 6 * amount * k;
	const m = Math.ceil(amp) + 1;
	const s = scratch(cw, ch);
	const sx = s.getContext("2d");
	ctx.save();
	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx.imageSmoothingEnabled = true;
	sx.clearRect(0, 0, cw, ch);
	sx.drawImage(c, 0, 0);
	const rh = Math.max(2, Math.round(ch / 360));
	for (let y = 0; y < ch; y += rh) {
		const dx = amp * wave(y / k, t, .021, .047);
		ctx.drawImage(s, m + dx, y, cw - 2 * m, rh, 0, y, cw, rh);
	}
	sx.clearRect(0, 0, cw, ch);
	sx.drawImage(c, 0, 0);
	const cwid = Math.max(2, Math.round(cw / 270));
	for (let x = 0; x < cw; x += cwid) {
		const dy = amp * .8 * wave(x / k, t * .9 + 3, .017, .039);
		ctx.drawImage(s, x, m + dy, cwid, ch - 2 * m, x, 0, cwid, ch);
	}
	ctx.restore();
}
var tile = null;
function causticsTile() {
	if (tile) return tile;
	const N = 256;
	tile = document.createElement("canvas");
	tile.width = tile.height = N;
	const g = tile.getContext("2d");
	const img = g.createImageData(N, N);
	const waves = [
		[
			1,
			2,
			.3
		],
		[
			3,
			-1,
			1.9
		],
		[
			2,
			3,
			4.1
		],
		[
			-2,
			1,
			2.6
		],
		[
			4,
			1,
			5.2
		],
		[
			1,
			-4,
			.9
		]
	];
	for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
		let v = 0;
		for (const [a, b, ph] of waves) v += Math.cos(2 * Math.PI * ((a * x + b * y) / N) + ph);
		const l = Math.exp(-v * v * 2.2);
		const i = (y * N + x) * 4;
		img.data[i] = 205 * l;
		img.data[i + 1] = 238 * l;
		img.data[i + 2] = 255 * l;
		img.data[i + 3] = 255;
	}
	g.putImageData(img, 0, 0);
	return tile;
}
/** Faint water light over the frame (added light only). */
function caustics(ctx, t, amount = 1) {
	if (amount < .02) return;
	const tl = causticsTile();
	const layers = [[
		3.2,
		14,
		9,
		.06
	], [
		2.3,
		-11,
		7,
		.045
	]];
	const at = (sc, vx, vy, a) => [
		t * vx % (256 * sc),
		t * vy % (256 * sc),
		sc,
		a * amount
	];
	if (gpuCaustics(ctx, tl, layers.map(([sc, vx, vy, a]) => at(sc, vx, vy, a)), W, H)) return;
	const pat = ctx.createPattern(tl, "repeat");
	if (!pat) return;
	ctx.save();
	ctx.globalCompositeOperation = "lighter";
	for (const [scale, vx, vy, a] of layers) {
		ctx.save();
		ctx.globalAlpha = a * amount;
		const ox = t * vx % (256 * scale), oy = t * vy % (256 * scale);
		ctx.translate(ox, oy);
		ctx.scale(scale, scale);
		ctx.fillStyle = pat;
		ctx.fillRect(-ox / scale - 256, -oy / scale - 256, W / scale + 512, H / scale + 512);
		ctx.restore();
	}
	ctx.restore();
}
var mk$1 = (w, h) => Object.assign(document.createElement("canvas"), {
	width: w,
	height: h
});
/** A soft round light (white core fading out), drawn once and reused. */
var dotSprite = null;
function dot() {
	if (dotSprite) return dotSprite;
	dotSprite = mk$1(64, 64);
	const g = dotSprite.getContext("2d");
	const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
	r.addColorStop(0, "rgba(255,255,255,1)");
	r.addColorStop(.25, "rgba(255,255,255,0.55)");
	r.addColorStop(1, "rgba(255,255,255,0)");
	g.fillStyle = r;
	g.fillRect(0, 0, 64, 64);
	return dotSprite;
}
/** A soft-edged disc (out-of-focus light). */
var discSprite = null;
function disc() {
	if (discSprite) return discSprite;
	discSprite = mk$1(128, 128);
	const g = discSprite.getContext("2d");
	const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
	r.addColorStop(0, "rgba(255,255,255,0.55)");
	r.addColorStop(.75, "rgba(255,255,255,0.45)");
	r.addColorStop(.9, "rgba(255,255,255,0.6)");
	r.addColorStop(1, "rgba(255,255,255,0)");
	g.fillStyle = r;
	g.fillRect(0, 0, 128, 128);
	return discSprite;
}
/** Seeded random numbers: the same particles every frame and every export. */
function seeded(seed) {
	let x = seed;
	return () => (x = x * 16807 % 2147483647) / 2147483647;
}
var wrap = (v, n) => (v % n + n) % n;
var memo = /* @__PURE__ */ new Map();
function particles(key, n, seed, fields) {
	let list = memo.get(key);
	if (!list) {
		const r = seeded(seed);
		list = Array.from({ length: n }, () => Array.from({ length: fields }, r));
		memo.set(key, list);
	}
	return list;
}
/** Bright parts of the background glow softly (a blurred copy added on top). */
var bloomSmall = null;
function bloom(ctx) {
	const c = ctx.canvas;
	const w = Math.max(8, Math.round(c.width / 8)), h = Math.max(8, Math.round(c.height / 8));
	if (!bloomSmall || bloomSmall.width !== w || bloomSmall.height !== h) bloomSmall = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(w, h) : mk$1(w, h);
	const s = bloomSmall.getContext("2d");
	s.globalCompositeOperation = "copy";
	s.drawImage(c, 0, 0, w, h);
	s.globalCompositeOperation = "multiply";
	s.drawImage(bloomSmall, 0, 0);
	s.drawImage(bloomSmall, 0, 0);
	ctx.save();
	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx.globalCompositeOperation = "screen";
	ctx.globalAlpha = .35;
	ctx.imageSmoothingQuality = "high";
	ctx.drawImage(bloomSmall, 0, 0, c.width, c.height);
	ctx.restore();
}
/** Large soft out-of-focus lights drifting slowly upwards. */
function bokeh(ctx, t) {
	const img = disc();
	const tints = [
		"255,214,150",
		"255,240,215",
		"190,225,255"
	];
	ctx.save();
	ctx.globalCompositeOperation = "screen";
	for (const [x, y, r, sp, ph, tint] of particles("bokeh", 16, 11, 6)) {
		const size = 60 + r * 150;
		const py = wrap(y * (H + 400) - t * (6 + sp * 10), H + 400) - 200;
		const px = x * W + Math.sin(t * .2 + ph * 6) * 30;
		ctx.globalAlpha = .16 + .12 * Math.sin(t * .5 + ph * 6.3) ** 2;
		ctx.drawImage(tinted(img, tints[Math.floor(tint * tints.length) % tints.length]), px - size / 2, py - size / 2, size, size);
	}
	ctx.restore();
}
var tintCache = /* @__PURE__ */ new Map();
function tinted(src, rgb) {
	const key = `${src.width}:${rgb}`;
	let c = tintCache.get(key);
	if (!c) {
		c = mk$1(src.width, src.height);
		const g = c.getContext("2d");
		g.drawImage(src, 0, 0);
		g.globalCompositeOperation = "source-in";
		g.fillStyle = `rgb(${rgb})`;
		g.fillRect(0, 0, c.width, c.height);
		tintCache.set(key, c);
	}
	return c;
}
/** A warm light leak drifting slowly along one side. */
function leak(ctx, t) {
	const x = W * (.5 + .55 * Math.sin(t * .13));
	const y = H * (.25 + .2 * Math.sin(t * .09 + 1));
	const r = W * .9;
	const g = ctx.createRadialGradient(x, y, 0, x, y, r);
	g.addColorStop(0, "rgba(255,170,90,0.32)");
	g.addColorStop(.4, "rgba(255,120,80,0.14)");
	g.addColorStop(1, "rgba(255,120,80,0)");
	ctx.save();
	ctx.globalCompositeOperation = "screen";
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, W, H);
	ctx.restore();
}
/** Soft mist rolling slowly across the lower part of the frame. */
function mist(ctx, t) {
	ctx.save();
	ctx.globalCompositeOperation = "screen";
	for (const [x, y, r, sp] of particles("mist", 7, 23, 4)) {
		const cx = wrap(x * (W + 1200) + t * (12 + sp * 14), W + 1200) - 600;
		const cy = H * (.55 + y * .45);
		const rad = 380 + r * 420;
		const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
		g.addColorStop(0, "rgba(225,232,240,0.13)");
		g.addColorStop(1, "rgba(225,232,240,0)");
		ctx.fillStyle = g;
		ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
	}
	ctx.restore();
}
/** Fine, soft rain falling slightly slanted. */
function rain(ctx, t) {
	ctx.save();
	ctx.strokeStyle = "rgba(220,232,245,1)";
	ctx.lineCap = "round";
	for (const [x, y, sp, len, a] of particles("rain", 140, 37, 5)) {
		const v = 900 + sp * 700;
		const L = 40 + len * 70;
		const py = wrap(y * (H + 200) + t * v, H + 200) - 100;
		const px = wrap(x * (W + 100) + py * .12, W + 100) - 50;
		ctx.globalAlpha = .07 + a * .12;
		ctx.lineWidth = 1.5 + a * 1.5;
		ctx.beginPath();
		ctx.moveTo(px, py);
		ctx.lineTo(px + L * .12, py + L);
		ctx.stroke();
	}
	ctx.restore();
}
/** Small glowing specks drifting and twinkling (like dust in a sunbeam). */
function motes(ctx, t) {
	const img = tinted(dot(), "255,236,200");
	ctx.save();
	ctx.globalCompositeOperation = "lighter";
	for (const [x, y, r, sp, ph] of particles("motes", 70, 5, 5)) {
		const size = 10 + r * 26;
		const px = wrap(x * W + Math.sin(t * .3 + ph * 9) * 40 + t * (4 + sp * 6), W);
		const py = wrap(y * H - t * (8 + sp * 14), H);
		ctx.globalAlpha = (.25 + .45 * Math.sin(t * (.6 + sp) + ph * 6.3) ** 2) * (.5 + r * .5);
		ctx.drawImage(img, px - size / 2, py - size / 2, size, size);
	}
	ctx.restore();
}
/** Gentle snow, swaying as it falls. */
function snow(ctx, t) {
	const img = dot();
	ctx.save();
	for (const [x, y, r, sp, ph] of particles("snow", 110, 71, 5)) {
		const size = 8 + r * 18;
		const v = 30 + sp * 50 + r * 30;
		const py = wrap(y * (H + 60) + t * v, H + 60) - 30;
		const px = wrap(x * W + Math.sin(t * (.4 + sp * .5) + ph * 6.3) * 35, W);
		ctx.globalAlpha = .45 + r * .45;
		ctx.drawImage(img, px - size / 2, py - size / 2, size, size);
	}
	ctx.restore();
}
//#endregion
//#region src/engine/textCache.ts
var mk = (w, h) => {
	if (typeof document !== "undefined") return Object.assign(document.createElement("canvas"), {
		width: w,
		height: h
	});
	return new OffscreenCanvas(w, h);
};
var cache = /* @__PURE__ */ new Map();
var BUDGET = 1e7;
var used = 0;
var px = (s) => s.canvas.width * s.canvas.height;
function keep(key, s) {
	cache.set(key, s);
	used += px(s);
	for (const [k, v] of cache) {
		if (used <= BUDGET || cache.size <= 4) break;
		cache.delete(k);
		used -= px(v);
		v.canvas.width = v.canvas.height = 0;
	}
}
function get(key) {
	const s = cache.get(key);
	if (s) {
		cache.delete(key);
		cache.set(key, s);
	}
	return s;
}
/** Device pixels per frame unit, rounded so that tiny changes (a pinch in progress) reuse pictures. */
var roundK = (k) => Math.max(.05, Math.round(k * 50) / 50);
/**
* The picture for `key`: a band of the frame `w` units wide from y0 to y1 (paint coordinates), drawn
* by `paint` with frame units as its coordinates. Made once, then reused.
*/
function sprite(key, k, w, y0, y1, paint) {
	const full = `${key}|${k}|${w}|${y0}|${y1}`;
	const hit = get(full);
	if (hit) return hit;
	const cw = Math.max(1, Math.ceil(w * k)), ch = Math.max(1, Math.ceil((y1 - y0) * k));
	const canvas = mk(cw, ch);
	const g = canvas.getContext("2d");
	g.setTransform(k, 0, 0, k, 0, -y0 * k);
	const meta = [];
	paint(g, meta);
	const s = {
		canvas,
		k,
		y0,
		h: ch / k,
		w: cw / k,
		meta
	};
	keep(full, s);
	return s;
}
/** A blurred copy of a picture (radius in frame units): on the GPU, else with the canvas filter, else
*  by shrinking and enlarging it again (iPhone Safari has no canvas filter). Cached with it. */
function blurredSprite(key, s, radius) {
	const full = `${key}|blur${radius}|${s.k}|${s.canvas.width}x${s.canvas.height}`;
	const hit = get(full);
	if (hit) return hit;
	const r = radius * s.k;
	const canvas = mk(s.canvas.width, s.canvas.height);
	const g = canvas.getContext("2d");
	const gpu = gpuBlurred(s.canvas, r);
	if (gpu) g.drawImage(gpu, 0, 0);
	else if (canFilter(g)) {
		g.filter = `blur(${r.toFixed(2)}px)`;
		g.drawImage(s.canvas, 0, 0);
	} else {
		let cur = s.canvas;
		let f = 1;
		while (f * 2 <= Math.max(1, r / 1.5) && cur.width > 8) {
			f *= 2;
			const n = mk(Math.max(1, Math.round(s.canvas.width / f)), Math.max(1, Math.round(s.canvas.height / f)));
			const x = n.getContext("2d");
			x.imageSmoothingQuality = "high";
			x.drawImage(cur, 0, 0, n.width, n.height);
			cur = n;
		}
		g.imageSmoothingQuality = "high";
		g.drawImage(cur, 0, 0, canvas.width, canvas.height);
	}
	const b = {
		...s,
		canvas
	};
	keep(full, b);
	return b;
}
/** A blurred copy of a whole canvas for this frame only (radius in its pixels): GPU, else the canvas
*  filter, else shrink-and-enlarge. The result must be drawn at once (it is reused next call). */
var fb = null;
var chain = [];
function blurCanvas(src, r) {
	if (r < .5) return src;
	const gpu = gpuBlurred(src, r);
	if (gpu) return gpu;
	if (!fb || fb.width !== src.width || fb.height !== src.height) fb = mk(src.width, src.height);
	const g = fb.getContext("2d");
	g.setTransform(1, 0, 0, 1, 0, 0);
	g.globalCompositeOperation = "copy";
	if (canFilter(g)) {
		g.filter = `blur(${r.toFixed(2)}px)`;
		g.drawImage(src, 0, 0);
		g.filter = "none";
		return fb;
	}
	let cur = src;
	let f = 1, i = 0;
	while (f * 2 <= Math.max(1, r / 1.5) && cur.width > 8) {
		f *= 2;
		const w = Math.max(1, Math.round(src.width / f)), h = Math.max(1, Math.round(src.height / f));
		if (!chain[i] || chain[i].width !== w || chain[i].height !== h) chain[i] = mk(w, h);
		const x = chain[i].getContext("2d");
		x.globalCompositeOperation = "copy";
		x.imageSmoothingQuality = "high";
		x.drawImage(cur, 0, 0, w, h);
		cur = chain[i++];
	}
	g.imageSmoothingQuality = "high";
	g.drawImage(cur, 0, 0, src.width, src.height);
	return fb;
}
var filterOk = null;
function canFilter(g) {
	if (filterOk === null) try {
		const x = mk(9, 9).getContext("2d");
		x.filter = "blur(2px)";
		x.fillStyle = "#fff";
		x.fillRect(4, 4, 1, 1);
		filterOk = x.getImageData(1, 4, 1, 1).data[3] > 0;
	} catch {
		filterOk = false;
	}
	return filterOk && "filter" in g;
}
/** Places a picture with its paint origin at (x, y) in frame units: aligned to whole device pixels
*  when nothing scales or turns it, so resting text is never softened by resampling. `src` selects
*  a part of it (frame units, relative to the paint origin). */
function put(ctx, s, x, y, src) {
	let dx = x, dy = y + s.y0;
	const m = ctx.getTransform();
	if (m.b === 0 && m.c === 0 && Math.abs(m.a - s.k) < .001 && Math.abs(m.a - m.d) < 1e-6) {
		dx = (Math.round(m.a * dx + m.e) - m.e) / m.a;
		dy = (Math.round(m.d * dy + m.f) - m.f) / m.d;
	}
	if (!src) return ctx.drawImage(s.canvas, dx, dy, s.w, s.h);
	const sx0 = Math.max(0, src.x0), sx1 = Math.min(s.w, src.x1);
	const sy0 = Math.max(0, src.y0 - s.y0), sy1 = Math.min(s.h, src.y1 - s.y0);
	if (sx1 - sx0 <= 0 || sy1 - sy0 <= 0) return;
	ctx.drawImage(s.canvas, sx0 * s.k, sy0 * s.k, (sx1 - sx0) * s.k, (sy1 - sy0) * s.k, dx + sx0, dy + sy0, sx1 - sx0, sy1 - sy0);
}
//#endregion
//#region src/engine/effects.ts
var TEXT_EFFECTS = [
	{
		value: "rise",
		label: "Gentle rise"
	},
	{
		value: "fade",
		label: "Fade"
	},
	{
		value: "blur-in",
		label: "Soft blur-in"
	},
	{
		value: "focus",
		label: "Focus pull"
	},
	{
		value: "ink",
		label: "Ink reveal"
	},
	{
		value: "glow",
		label: "Glow breathe"
	},
	{
		value: "sweep",
		label: "Light sweep"
	},
	{
		value: "bloom",
		label: "Soft bloom"
	},
	{
		value: "dissolve",
		label: "Dissolve"
	},
	{
		value: "mist",
		label: "Mist"
	},
	{
		value: "lines",
		label: "Line by line"
	},
	{
		value: "drift",
		label: "Gentle drift"
	},
	{
		value: "settle",
		label: "Scale settle"
	},
	{
		value: "zoom",
		label: "Soft zoom"
	},
	{
		value: "push",
		label: "Slow push"
	},
	{
		value: "descend",
		label: "Descend"
	},
	{
		value: "still",
		label: "Still"
	}
];
/** Seconds to come in / go out (capped to a share of short items so text never flashes). */
var SPEC = {
	fade: [.6, .35],
	rise: [.6, .3],
	descend: [.6, .3],
	"blur-in": [.8, .35],
	focus: [.9, .35],
	mist: [1.1, .6],
	dissolve: [.7, .6],
	glow: [.7, .4],
	bloom: [.6, .4],
	sweep: [.6, .35],
	ink: [1.4, .35],
	lines: [.5, .35],
	drift: [.8, .4],
	settle: [.9, .35],
	zoom: [.9, .35],
	push: [.7, .4],
	still: [.12, .12]
};
var clamp01$1 = (x) => Math.min(1, Math.max(0, x));
var easeOut = (x) => 1 - (1 - x) ** 3;
var smooth$2 = (x) => x * x * (3 - 2 * x);
/** Device pixels per logical unit: blur and shadows ignore the canvas transform, so scale them. */
var pxScale = (ctx) => Math.hypot(ctx.getTransform().a, ctx.getTransform().b) || 1;
function rgba(hex, a) {
	const m = /^#?([0-9a-f]{6})$/i.exec(hex);
	const v = m ? parseInt(m[1], 16) : 16777215;
	return `rgba(${v >> 16},${v >> 8 & 255},${v & 255},${a})`;
}
/** Relative luminance (0 black … 1 white) of a #rrggbb colour. */
function luminance(hex) {
	const m = /^#?([0-9a-f]{6})$/i.exec(hex);
	if (!m) return 1;
	const v = parseInt(m[1], 16);
	const lin = (c) => c / 255 <= .04045 ? c / 255 / 12.92 : ((c / 255 + .055) / 1.055) ** 2.4;
	return .2126 * lin(v >> 16) + .7152 * lin(v >> 8 & 255) + .0722 * lin(v & 255);
}
/** Legibility shadow for a text colour: dark under light text, a soft light halo under dark text. */
function setTextShadow(ctx, color) {
	ctx.shadowColor = luminance(color) < .18 ? "rgba(255,255,255,0.6)" : "rgba(0,0,0,0.55)";
	ctx.shadowBlur = 14 * pxScale(ctx);
}
/** The lines of a block in paint coordinates (block top at y = 0). */
function fillLines(ctx, b, only) {
	b.lines.forEach((line, i) => {
		if (only === void 0 || only === i) ctx.fillText(line, W / 2, b.size * b.lh * (i + .5));
	});
}
var blockKey = (b) => `${b.font}|${b.size}|${b.lh}|${b.dir}|${b.color}|${W}|${b.lines.join("\n")}`;
/**
* Draw a text block for item g at time t with effect fx. The caller sets the legibility shadow
* (ctx.shadowColor / shadowBlur); it is baked into the block's picture (textCache.ts) with the text,
* so each frame only places pictures: no Arabic shaping and no shadow blur per frame.
*/
function drawText(ctx, fx, g, t, b) {
	const d = Math.max(.001, g.end - g.start);
	const [enter, exit] = SPEC[fx] ?? SPEC.fade;
	const age = t - g.start;
	const p = easeOut(clamp01$1(age / Math.min(enter, d * .4)));
	const q = smooth$2(clamp01$1((g.end - t) / Math.min(exit, d * .25)));
	const k = Math.min(1, d / 1.5);
	let alpha = Math.min(p, q), dy = 0, scale = 1, blur = 0, glow = 0;
	let ink = null, sweep = null, stagger = false;
	switch (fx) {
		case "rise":
			dy = (1 - p) * 36 * k;
			break;
		case "descend":
			dy = -(1 - p) * 30 * k;
			break;
		case "blur-in":
			blur = (1 - p) * 10;
			break;
		case "focus":
			blur = (1 - p) * 8;
			scale = 1 + .04 * (1 - p);
			break;
		case "mist":
			blur = (1 - p) * 14 + (1 - q) * 10;
			dy = (1 - p) * 16 * k;
			break;
		case "dissolve":
			blur = (1 - p) * 5 + (1 - q) * 8;
			break;
		case "glow":
			glow = .5 + .25 * Math.sin(2 * Math.PI * age / 3.4);
			break;
		case "bloom":
			glow = 1 - easeOut(clamp01$1(age / Math.min(1.8, d * .6)));
			break;
		case "sweep":
			sweep = clamp01$1((age - Math.min(enter, d * .4) * .5) / Math.min(1.8, d * .7));
			break;
		case "ink":
			ink = smooth$2(clamp01$1(age / Math.min(1.6, d * .6)));
			alpha = q;
			break;
		case "lines":
			stagger = true;
			break;
		case "drift":
			dy = 10 - 20 * clamp01$1(age / d);
			break;
		case "settle":
			scale = 1 + .06 * (1 - p);
			break;
		case "zoom":
			scale = .95 + .05 * p;
			break;
		case "push": scale = 1 + .03 * clamp01$1(age / d);
	}
	if (alpha <= .001) return;
	const K = roundK(pxScale(ctx));
	const font = `${b.size}px ${b.font}`;
	const lineH = b.size * b.lh;
	const blockH = b.lines.length * lineH;
	const pad = Math.round(b.size * .9 + 44);
	const key = blockKey(b);
	const shColor = ctx.shadowColor, shBlur = ctx.shadowBlur / (pxScale(ctx) || 1);
	const setup = (x) => {
		x.direction = b.dir;
		x.font = font;
		x.textAlign = "center";
		x.textBaseline = "middle";
		x.fillStyle = b.color;
	};
	const showTajweed = !!b.tajweed && (ink === null || ink >= 1);
	const base = sprite(`${key}|base|${shColor}|${shBlur}|${showTajweed ? JSON.stringify(b.tajweed) : ""}`, K, W, -pad, blockH + pad, (x, meta) => {
		setup(x);
		x.shadowColor = shColor;
		x.shadowBlur = shBlur * K;
		fillLines(x, b);
		for (const l of b.lines) meta.push(x.measureText(l).width);
		if (showTajweed) drawTajweed(x, b);
	});
	const widths = base.meta;
	const halo = () => sprite(`${key}|halo`, K, W, -pad, blockH + pad, (x) => {
		setup(x);
		x.shadowColor = rgba(b.color, 1);
		x.shadowBlur = 28 * K;
		fillLines(x, b);
	});
	ctx.save();
	ctx.shadowColor = "transparent";
	ctx.shadowBlur = 0;
	const A = alpha * b.opacity;
	if (scale !== 1) {
		const cy = b.top + blockH / 2;
		ctx.translate(W / 2, cy);
		ctx.scale(scale, scale);
		ctx.translate(-W / 2, -cy);
	}
	const top = b.top + dy;
	if (b.breath && b.breath > .02) {
		ctx.globalAlpha = A * Math.min(1, .55 * b.breath * 1.4);
		put(ctx, halo(), 0, top);
	}
	if (glow > .01) {
		ctx.globalAlpha = A * Math.min(1, glow);
		put(ctx, halo(), 0, top);
	}
	const band = (i) => ({
		y0: lineH * (i + .5) - b.size * 1.2,
		y1: lineH * (i + .5) + b.size * 1.2
	});
	/** Line i between d0 and d1 from its reading start (right edge for Arabic). */
	const span = (s, i, d0, d1, yOff = 0) => {
		const w = widths[i] ?? 0;
		const start = b.dir === "rtl" ? W / 2 + w / 2 : W / 2 - w / 2;
		const x0 = b.dir === "rtl" ? start - d1 : start + d0;
		put(ctx, s, 0, top + yOff, {
			x0,
			x1: x0 + Math.abs(d1 - d0),
			...band(i)
		});
	};
	if (blur > .05) {
		const lv = [
			0,
			6,
			14
		];
		const i = blur >= lv[2] ? 1 : blur >= lv[1] ? 1 : 0;
		const f = clamp01$1((blur - lv[i]) / (lv[i + 1] - lv[i]));
		const pic = (n) => lv[n] ? blurredSprite(key, base, lv[n]) : base;
		ctx.globalAlpha = A;
		mix$1(ctx, pic(i), pic(i + 1), f, top);
	} else if (stagger) {
		const step = Math.min(.35, d * .3 / b.lines.length);
		const win = Math.min(enter, d * .4);
		b.lines.forEach((_, i) => {
			const pi = easeOut(clamp01$1((age - i * step) / win));
			ctx.globalAlpha = Math.min(pi, q) * b.opacity;
			if (ctx.globalAlpha > .001) put(ctx, base, 0, top + (1 - pi) * 20 * k, {
				x0: 0,
				x1: W,
				y0: lineH * i - (i ? 0 : pad),
				y1: lineH * (i + 1) + (i === b.lines.length - 1 ? pad : 0)
			});
		});
	} else if (ink !== null && ink < 1) {
		const E = 110, N = 8;
		const total = widths.reduce((s, w) => s + w + E, 0);
		let at = ink * total;
		b.lines.forEach((_, i) => {
			const len = widths[i] + E;
			const f = Math.min(at, len);
			at -= len;
			if (f <= 0) return;
			ctx.globalAlpha = A;
			if (f - E > 0) span(base, i, -80, f - E);
			for (let s = 0; s < N; s++) {
				ctx.globalAlpha = A * (1 - (s + .5) / N);
				span(base, i, f - E + s * E / N, f - E + (s + 1) * E / N);
			}
		});
	} else {
		ctx.globalAlpha = A;
		put(ctx, base, 0, top);
	}
	if (b.hl && (ink === null || ink >= 1)) {
		const hl = b.hl;
		const bd = band(hl.line);
		const s = sprite(`${key}|hl|${hl.line}|${hl.before}|${hl.word}|${hl.color}`, K, W, bd.y0 - 30, bd.y1 + 30, (x) => {
			setup(x);
			const lineW = x.measureText(b.lines[hl.line]).width;
			const pre = hl.before ? x.measureText(`${hl.before} `).width : 0;
			const hx = b.dir === "rtl" ? W / 2 + lineW / 2 - pre : W / 2 - lineW / 2 + pre;
			x.textAlign = b.dir === "rtl" ? "right" : "left";
			x.fillStyle = hl.color;
			x.shadowColor = rgba(hl.color, .55);
			x.shadowBlur = 18 * K;
			x.fillText(hl.word, hx, lineH * (hl.line + .5));
		});
		ctx.globalAlpha = A * hl.alpha;
		put(ctx, s, 0, top);
	}
	if (sweep !== null && sweep > 0 && sweep < 1) {
		const B = 150, N = 10, OFF = 4e3;
		const light = sprite(`${key}|sweep`, K, W, -pad, blockH + pad, (x) => {
			setup(x);
			x.shadowColor = "rgba(255,248,230,0.95)";
			x.shadowBlur = 20 * K;
			x.shadowOffsetX = OFF * K;
			x.translate(-4e3, 0);
			fillLines(x, b);
		});
		b.lines.forEach((_, i) => {
			const w = widths[i];
			const c = sweep * (w + 300) - B;
			for (let s = 0; s < N; s++) {
				ctx.globalAlpha = A * Math.sin(Math.PI * ((s + .5) / N));
				span(light, i, c - B + 300 * (s / N), c - B + 300 * ((s + 1) / N));
			}
		});
	}
	ctx.restore();
}
/** Two pictures of the same block mixed: (1 − f)·a + f·b, then drawn with the current alpha. The mix is
*  made in a scratch layer with added light (exact for premultiplied pictures), so the text never
*  looks thinner half-way. */
var mixLayer = null;
function mix$1(ctx, a, b, f, top) {
	if (f <= .01) return put(ctx, a, 0, top);
	if (f >= .99) return put(ctx, b, 0, top);
	const w = a.canvas.width, h = a.canvas.height;
	if (!mixLayer || mixLayer.width !== w || mixLayer.height !== h) mixLayer = typeof document !== "undefined" ? Object.assign(document.createElement("canvas"), {
		width: w,
		height: h
	}) : new OffscreenCanvas(w, h);
	const m = mixLayer.getContext("2d");
	m.globalCompositeOperation = "copy";
	m.globalAlpha = 1 - f;
	m.drawImage(a.canvas, 0, 0);
	m.globalCompositeOperation = "lighter";
	m.globalAlpha = f;
	m.drawImage(b.canvas, 0, 0);
	put(ctx, {
		...a,
		canvas: mixLayer
	}, 0, top);
}
/** Tajweed: the same word, same place, same shapes; only the colour of its ranges changes (rules 1, 7).
*  A range's place inside the word is measured with a joiner after the prefix, so letters keep the
*  joined forms they have in the word. Paint coordinates (block top at 0). */
function drawTajweed(ctx, b) {
	ctx.save();
	ctx.textAlign = b.dir === "rtl" ? "right" : "left";
	ctx.shadowColor = "transparent";
	b.tajweed.forEach((items, li) => {
		if (!items.length) return;
		const lineW = ctx.measureText(b.lines[li]).width;
		const y = b.size * b.lh * (li + .5);
		for (const it of items) {
			const pre = it.before ? ctx.measureText(`${it.before} `).width : 0;
			const chars = [...it.word];
			const wordW = ctx.measureText(it.word).width;
			const at = (k) => k <= 0 ? 0 : k >= chars.length ? wordW : ctx.measureText(`${chars.slice(0, k).join("")}‍`).width;
			const x = b.dir === "rtl" ? W / 2 + lineW / 2 - pre : W / 2 - lineW / 2 + pre;
			for (const [s, e, color] of it.spans) {
				const a0 = at(s), a1 = Math.max(a0 + 1, at(e));
				ctx.save();
				ctx.beginPath();
				const pad = b.size;
				if (b.dir === "rtl") ctx.rect(x - a1, y - pad, a1 - a0, 2 * pad);
				else ctx.rect(x + a0, y - pad, a1 - a0, 2 * pad);
				ctx.clip();
				ctx.fillStyle = color;
				ctx.fillText(it.word, x, y);
				ctx.restore();
			}
		}
	});
	ctx.restore();
}
//#endregion
//#region src/engine/motion.ts
var IDENTITY = {
	x: 0,
	y: 0,
	s: 1
};
/** Scale limits per layer (text is also kept legible and inside the frame by the renderer). */
var SCALE = {
	text: [.5, 2],
	bg: [1, 3]
};
/** Two keyframes closer than this are the same one. */
var KEY_EPS = .05;
var smooth$1 = (x) => x * x * (3 - 2 * x);
var mix = (a, b, k) => a + (b - a) * k;
var pose = (k) => ({
	x: k.x,
	y: k.y,
	s: k.s
});
/** The pose of a layer at time t. */
function poseAt(tr, t) {
	if (!tr || !tr.keys.length) return IDENTITY;
	const ks = tr.keys;
	if (!tr.anim || ks.length === 1 || t <= ks[0].t) return pose(ks[0]);
	const last = ks[ks.length - 1];
	if (t >= last.t) return pose(last);
	let i = 1;
	while (ks[i].t < t) i++;
	const a = ks[i - 1], b = ks[i];
	const k = smooth$1((t - a.t) / Math.max(1e-6, b.t - a.t));
	return {
		x: mix(a.x, b.x, k),
		y: mix(a.y, b.y, k),
		s: a.s * Math.pow(b.s / a.s, k)
	};
}
/** The keyframe at t (within KEY_EPS), if any. */
var keyIndex = (tr, t) => tr?.anim ? tr.keys.findIndex((k) => Math.abs(k.t - t) < KEY_EPS) : -1;
var round = (p) => ({
	x: Math.round(p.x * 10) / 10,
	y: Math.round(p.y * 10) / 10,
	s: Math.round(p.s * 1e3) / 1e3
});
var sorted = (keys) => keys.sort((a, b) => a.t - b.t);
/** A layer's track after the user placed it at `p` at time t: animated tracks get (or update) a
*  keyframe there; otherwise the one pose for the whole reel changes. */
function placed(tr, t, p) {
	const q = round(p);
	if (!tr?.anim) return {
		anim: false,
		keys: [{
			t: 0,
			...q
		}]
	};
	const keys = tr.keys.map((k) => ({ ...k }));
	const i = keyIndex(tr, t);
	if (i >= 0) keys[i] = {
		t: keys[i].t,
		...q
	};
	else if (keys.length < 60) keys.push({
		t: Math.round(t * 1e3) / 1e3,
		...q
	});
	return {
		anim: true,
		keys: sorted(keys)
	};
}
/** Add a keyframe at t holding the pose shown there (turns animation on). */
function addKey(tr, t) {
	const keys = tr?.anim ? tr.keys.map((k) => ({ ...k })) : [];
	if (keyIndex(tr, t) < 0 && keys.length < 60) keys.push({
		t: Math.round(t * 1e3) / 1e3,
		...round(poseAt(tr, t))
	});
	return {
		anim: true,
		keys: sorted(keys)
	};
}
/** Remove the keyframe at t; the track stops animating when none are left. */
function removeKey(tr, t) {
	const i = keyIndex(tr, t);
	if (i < 0) return tr;
	const keys = tr.keys.filter((_, j) => j !== i);
	return keys.length ? {
		anim: true,
		keys
	} : void 0;
}
var finite$1 = (x) => typeof x === "number" && Number.isFinite(x);
/** Stored motion (drafts may be old or damaged): only valid tracks, keys sorted, scales in range. */
function validMotion(v) {
	if (!v || typeof v !== "object") return void 0;
	const out = {};
	for (const layer of ["text", "bg"]) {
		const tr = v[layer];
		if (!tr || typeof tr !== "object" || !Array.isArray(tr.keys)) continue;
		const [lo, hi] = SCALE[layer];
		const keys = tr.keys.filter((k) => k && finite$1(k.t) && finite$1(k.x) && finite$1(k.y) && finite$1(k.s) && k.t >= 0).slice(0, 60).map((k) => ({
			t: k.t,
			x: Math.max(-4e3, Math.min(4e3, k.x)),
			y: Math.max(-4e3, Math.min(4e3, k.y)),
			s: Math.max(lo, Math.min(hi, k.s))
		}));
		if (keys.length) out[layer] = {
			anim: tr.anim === true,
			keys: sorted(keys)
		};
	}
	return out.text || out.bg ? out : void 0;
}
/**
* The text pose actually drawn: scale kept between `minS` (legible minimum) and what fits the region,
* then the offset limited so the scaled box stays inside the region (title-safe text area: rule 6).
*/
function fitTextPose(p, box, region, minS) {
	const bw = Math.max(1, box.x1 - box.x0), bh = Math.max(1, box.y1 - box.y0);
	const maxS = Math.max(minS, Math.min(SCALE.text[1], (region.x1 - region.x0) / bw, (region.y1 - region.y0) / bh));
	const s = Math.min(maxS, Math.max(Math.max(SCALE.text[0], minS), p.s));
	const cx = (box.x0 + box.x1) / 2, cy = (box.y0 + box.y1) / 2;
	const hw = bw * s / 2, hh = bh * s / 2;
	const clamp = (v, lo, hi) => lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v));
	const nx = clamp(cx + p.x, region.x0 + hw, region.x1 - hw);
	const ny = clamp(cy + p.y, region.y0 + hh, region.y1 - hh);
	return {
		x: nx - cx,
		y: ny - cy,
		s
	};
}
/** The background pose actually drawn: scale ≥ 1 and moved only as far as it still covers the frame. */
function fitBgPose(p, w, h) {
	const s = Math.min(SCALE.bg[1], Math.max(1, p.s));
	const mx = (s - 1) * w / 2, my = (s - 1) * h / 2;
	return {
		x: Math.min(mx, Math.max(-mx, p.x)),
		y: Math.min(my, Math.max(-my, p.y)),
		s
	};
}
//#endregion
//#region src/engine/mark.ts
var MARK_FX = [
	"none",
	"fade",
	"scale",
	"zoom",
	"slide"
];
var MARK_FX_LEN = [.2, 3];
var MARK_KEY_S = [.3, 1];
var MARK_SIZE = [.5, 2];
var MARK_POS = [
	"tl",
	"tr",
	"bl",
	"bc",
	"br"
];
var defaultMark = () => ({
	kind: "off",
	text: "",
	pos: "br",
	size: 1,
	opacity: .8
});
var cleanMarkText = (x) => x.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);
/** Decoded logos by id (registered by the editor before the preview or the export draws them). */
var logos = /* @__PURE__ */ new Map();
var registerLogo = (id, img) => void logos.set(id, img);
var logoImage = (id) => id ? logos.get(id) ?? null : null;
/** A logo with its black background taken out, keeping the logo itself solid: the black around it
*  (and black holes inside letters) becomes clear, dark parts of the logo stay opaque. Pixels at or
*  below KNOCK_LO (JPEG noise included) are background; darkish pixels up to KNOCK_HI are background
*  only when they touch it (soft edge); the anti-aliased rim is un-mixed from black so no dark fringe
*  is left. Made once per logo. */
var KNOCK_LO = 24;
var KNOCK_HI = 64;
var knocked = /* @__PURE__ */ new Map();
function knockedLogo(id) {
	const img = logos.get(id);
	if (!img || !img.width || !img.height) return null;
	let c = knocked.get(id);
	if (c) return c;
	c = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(img.width, img.height) : document.createElement("canvas");
	c.width = img.width;
	c.height = img.height;
	const x = c.getContext("2d", { willReadFrequently: true });
	x.drawImage(img, 0, 0);
	const d = x.getImageData(0, 0, c.width, c.height);
	knockBlack(d.data, c.width, c.height);
	x.putImageData(d, 0, 0);
	knocked.set(id, c);
	return c;
}
/** In place on RGBA pixels (see knockedLogo). Exported for the checks. */
function knockBlack(px, w, h) {
	const n = w * h;
	const m = new Uint8Array(n);
	for (let i = 0; i < n; i++) m[i] = Math.round(Math.max(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]) * px[i * 4 + 3] / 255);
	const bg = new Uint8Array(n);
	const q = new Int32Array(n);
	let qn = 0;
	const seed = (i) => {
		if (!bg[i]) {
			bg[i] = 1;
			q[qn++] = i;
		}
	};
	for (let i = 0; i < n; i++) if (m[i] <= KNOCK_LO) seed(i);
	for (let xx = 0; xx < w; xx++) {
		if (m[xx] <= KNOCK_HI) seed(xx);
		if (m[n - w + xx] <= KNOCK_HI) seed(n - w + xx);
	}
	for (let yy = 0; yy < h; yy++) {
		if (m[yy * w] <= KNOCK_HI) seed(yy * w);
		if (m[yy * w + w - 1] <= KNOCK_HI) seed(yy * w + w - 1);
	}
	for (let k = 0; k < qn; k++) {
		const i = q[k], xx = i % w;
		if (xx > 0 && !bg[i - 1] && m[i - 1] <= KNOCK_HI) seed(i - 1);
		if (xx < w - 1 && !bg[i + 1] && m[i + 1] <= KNOCK_HI) seed(i + 1);
		if (i >= w && !bg[i - w] && m[i - w] <= KNOCK_HI) seed(i - w);
		if (i < n - w && !bg[i + w] && m[i + w] <= KNOCK_HI) seed(i + w);
	}
	const unmix = (i, a) => {
		const o = i * 4;
		if (a <= 0) {
			px[o + 3] = 0;
			return;
		}
		const k = px[o + 3] / 255 / a;
		px[o] = Math.min(255, px[o] * k);
		px[o + 1] = Math.min(255, px[o + 1] * k);
		px[o + 2] = Math.min(255, px[o + 2] * k);
		px[o + 3] = Math.round(a * 255);
	};
	const smooth = (v) => v * v * (3 - 2 * v);
	for (let i = 0; i < n; i++) {
		const xx = i % w;
		if (bg[i]) {
			const a = m[i] <= KNOCK_LO ? 0 : smooth((m[i] - KNOCK_LO) / 40) * (m[i] / 255);
			unmix(i, a);
			continue;
		}
		let touches = false, ref = m[i];
		for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
			const yy = Math.floor(i / w) + dy, x2 = xx + dx;
			if (yy < 0 || yy >= h || x2 < 0 || x2 >= w) continue;
			const j = yy * w + x2;
			if (bg[j]) touches = true;
			else if (m[j] > ref) ref = m[j];
		}
		if (touches && ref > 0 && m[i] < ref) unmix(i, px[i * 4 + 3] / 255 * (m[i] / ref));
	}
}
/** The mark's look at t: alpha, scale about its centre and a sideways shift (frame units), from its
*  entrance and exit effects. `end` = the reel's length (an exit with no `to` plays before it). */
function markFx(m, t, end) {
	const clamp = (v) => Math.min(1, Math.max(0, v));
	const smooth = (x) => x * x * (3 - 2 * x);
	let a = 1, s = 1, dx = 0;
	const side = m.x !== void 0 ? m.x < .5 ? -1 : 1 : m.pos === "tl" || m.pos === "bl" ? -1 : 1;
	const apply = (fx, k) => {
		if (k >= 1 || fx === "none") return;
		const e = smooth(k);
		if (fx === "fade") a *= e;
		else if (fx === "scale") {
			a *= Math.min(1, e * 2);
			s *= .4 + .6 * e;
		} else if (fx === "zoom") {
			a *= e;
			s *= 1 + .7 * (1 - e);
		} else if (fx === "slide") {
			a *= Math.min(1, e * 1.5);
			dx += side * 220 * (1 - e);
		}
	};
	if (m.fxIn) {
		const t0 = m.from ?? 0;
		apply(m.fxIn, t < t0 ? 0 : clamp((t - t0) / (m.lenIn ?? .6)));
	} else if (m.from !== void 0 && m.from > 0) apply("fade", clamp((t - m.from) / .3 + 1));
	if (m.fxOut) {
		const t1 = m.to ?? end;
		apply(m.fxOut, t > t1 ? 0 : clamp((t1 - t) / (m.lenOut ?? .6)));
	} else if (m.to !== void 0) apply("fade", clamp((m.to - t) / .3));
	return {
		a,
		s,
		dx
	};
}
/** The keyframed place and size at t (null: not animated — `x` and the size slider apply). */
function markPose(m, t) {
	return m.anim?.anim && m.anim.keys.length ? poseAt(m.anim, t) : null;
}
/** Keyframe helpers on the mark's own track (same rules as moving the text or background). */
var markKeyAt = (m, t) => keyIndex(m.anim, t);
function markAddKey(m, t) {
	if (m.anim?.anim) m.anim = addKey(m.anim, t);
	else m.anim = {
		anim: true,
		keys: [{
			t: Math.round(t * 1e3) / 1e3,
			x: m.x ?? markDefaultX(m),
			y: 0,
			s: 1
		}]
	};
}
function markRemoveKey(m, t) {
	if (!m.anim) return;
	const next = removeKey(m.anim, t);
	if (next) m.anim = next;
	else delete m.anim;
}
/** The user placed the mark at x (0–1) / size k at t: an animated mark gets a keyframe there. */
function markPlaced(m, t, p) {
	if (!m.anim?.anim) {
		if (p.x !== void 0) m.x = p.x;
		return;
	}
	const cur = poseAt(m.anim, t);
	m.anim = placed(m.anim, t, {
		x: p.x ?? cur.x,
		y: 0,
		s: p.s ?? cur.s
	});
	for (const k of m.anim.keys) k.x = Math.round(k.x * 1e3) / 1e3;
}
/** Where a mark sits across the safe width when it was never dragged. */
var markDefaultX = (m) => m.pos === "tl" || m.pos === "bl" ? .1 : m.pos === "bc" ? .5 : .9;
/** Whether a mark is drawn at all. */
var markShown = (m) => !!m && (m.kind === "text" && !!m.text || m.kind === "logo" && !!m.logo);
/** The height the layout keeps for the mark (0: none), and whether it sits at the top. */
function markStrip(m) {
	if (!markShown(m)) return null;
	return {
		h: Math.round((m.kind === "logo" ? 72 : 44.2) * m.size),
		top: m.pos === "tl" || m.pos === "tr"
	};
}
/** Stored mark (drafts and prefs may be old or damaged). */
function validMark(v) {
	if (!v || typeof v !== "object") return void 0;
	const m = v;
	if (![
		"off",
		"text",
		"logo"
	].includes(m.kind) || !MARK_POS.includes(m.pos)) return void 0;
	const num = (x, lo, hi, d) => typeof x === "number" && Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : d;
	return {
		kind: m.kind,
		text: typeof m.text === "string" ? cleanMarkText(m.text) : "",
		logo: typeof m.logo === "string" && /^[\w-]{1,40}$/.test(m.logo) ? m.logo : void 0,
		pos: m.pos,
		size: num(m.size, MARK_SIZE[0], MARK_SIZE[1], 1),
		opacity: num(m.opacity, .2, 1, .8),
		x: typeof m.x === "number" && Number.isFinite(m.x) ? num(m.x, 0, 1, .5) : void 0,
		knock: m.knock === true || void 0,
		from: typeof m.from === "number" && Number.isFinite(m.from) && m.from > 0 ? Math.min(m.from, 3600) : void 0,
		to: typeof m.to === "number" && Number.isFinite(m.to) && m.to > 0 ? Math.min(m.to, 3600) : void 0,
		fxIn: MARK_FX.includes(m.fxIn) ? m.fxIn : void 0,
		fxOut: MARK_FX.includes(m.fxOut) ? m.fxOut : void 0,
		lenIn: typeof m.lenIn === "number" && Number.isFinite(m.lenIn) ? num(m.lenIn, MARK_FX_LEN[0], MARK_FX_LEN[1], .6) : void 0,
		lenOut: typeof m.lenOut === "number" && Number.isFinite(m.lenOut) ? num(m.lenOut, MARK_FX_LEN[0], MARK_FX_LEN[1], .6) : void 0,
		anim: validTrack(m.anim)
	};
}
function validTrack(v) {
	const tr = v;
	if (!tr || typeof tr !== "object" || tr.anim !== true || !Array.isArray(tr.keys)) return void 0;
	const ok = (x) => typeof x === "number" && Number.isFinite(x);
	const keys = tr.keys.filter((k) => k && ok(k.t) && ok(k.x) && ok(k.s) && k.t >= 0).slice(0, 60).map((k) => ({
		t: Math.min(k.t, 3600),
		x: Math.min(1, Math.max(0, k.x)),
		y: 0,
		s: Math.min(MARK_KEY_S[1], Math.max(MARK_KEY_S[0], k.s))
	})).sort((a, b) => a.t - b.t);
	return keys.length ? {
		anim: true,
		keys
	} : void 0;
}
var CLIP_FITS = [
	{
		value: "loop",
		label: "Loop"
	},
	{
		value: "slow",
		label: "Slow down"
	},
	{
		value: "hold",
		label: "Freeze last frame"
	}
];
/** Slowest playback for "Slow down" (slower would look frozen); beyond it the slowed clip loops. */
var MIN_RATE = .25;
var TRANSITIONS = [
	{
		value: "crossfade",
		label: "Crossfade"
	},
	{
		value: "blur",
		label: "Blur dissolve"
	},
	{
		value: "black",
		label: "Dip to black"
	},
	{
		value: "white",
		label: "Dip to white"
	},
	{
		value: "zoom",
		label: "Soft zoom-through"
	},
	{
		value: "leak",
		label: "Light leak"
	},
	{
		value: "mist",
		label: "Mist"
	},
	{
		value: "parallax",
		label: "Slow parallax"
	},
	{
		value: "wipe",
		label: "Soft wipe"
	},
	{
		value: "iris",
		label: "Soft iris"
	},
	{
		value: "lightbloom",
		label: "Light bloom"
	},
	{
		value: "clouddrift",
		label: "Drift through clouds"
	},
	{
		value: "cut",
		label: "Cut"
	}
];
/** Cloud puffs for "Drift through clouds": [x, y offset, radius (× W), vertical squash]. */
var CLOUDS = [
	[
		.15,
		.05,
		.5,
		.55
	],
	[
		.6,
		-.08,
		.6,
		.5
	],
	[
		.95,
		.1,
		.5,
		.6
	],
	[
		.35,
		.28,
		.55,
		.5
	],
	[
		.8,
		.35,
		.45,
		.55
	],
	[
		.05,
		.45,
		.45,
		.5
	],
	[
		.5,
		.55,
		.65,
		.45
	],
	[
		.25,
		-.25,
		.5,
		.5
	],
	[
		.75,
		-.3,
		.55,
		.55
	],
	[
		.45,
		.8,
		.5,
		.5
	]
];
/** Seconds per transition (shortened to half of a short neighbouring scene). */
var DUR = {
	crossfade: 1.2,
	blur: 1.4,
	black: 1.4,
	white: 1.4,
	zoom: 1.2,
	leak: 1.6,
	mist: 1.8,
	parallax: 1.6,
	wipe: 1.4,
	iris: 1.4,
	lightbloom: 1.8,
	clouddrift: 2,
	cut: 0
};
/** Scene lengths in seconds from fractions: each at least MIN_SCENE (when the reel allows), summing to `duration`. */
function sceneSeconds(fractions, duration) {
	const n = fractions.length;
	const total = fractions.reduce((a, b) => a + Math.max(0, b), 0) || 1;
	let len = fractions.map((f) => Math.max(0, f) / total * duration);
	if (duration < n * 1) return len.map(() => duration / n);
	for (let pass = 0; pass < 4; pass++) {
		const short = len.map((l) => l < 1);
		if (!short.some(Boolean)) break;
		const need = len.reduce((a, l, i) => a + (short[i] ? 1 - l : 0), 0);
		const spare = len.reduce((a, l, i) => a + (short[i] ? 0 : l - 1), 0);
		len = len.map((l, i) => short[i] ? 1 : l - (l - 1) / spare * need);
	}
	return len;
}
/**
* Times a scene change can snap to: the middle of each pause between ayat and of each pause between
* words (≥ 0.25 s) in the recitation — never inside a word.
*/
function snapPoints(ayat) {
	const out = [];
	ayat.forEach((a, i) => {
		if (i > 0 && a.start > ayat[i - 1].last) out.push((ayat[i - 1].last + a.start) / 2);
		let reach = -Infinity;
		for (const [, st, e] of a.seq ?? []) {
			if (st - reach >= .25 && reach > -Infinity) out.push((reach + st) / 2);
			reach = Math.max(reach, e);
		}
	});
	return out.sort((x, y) => x - y);
}
/** Scene boundaries for the reel: they always add up to exactly its length. */
function planScenes(mode, entries, duration, ayat, lengths) {
	const bounds = [];
	const which = [0];
	if (mode === "custom" && entries > 1) {
		const len = sceneSeconds(lengths?.length === entries ? lengths : new Array(entries).fill(1), duration);
		let at = 0;
		for (let k = 1; k < entries; k++) {
			bounds.push(at += len[k - 1]);
			which.push(k);
		}
	} else if (mode === "ayah" && entries > 1) for (let i = 0; i + 1 < ayat.length; i++) {
		bounds.push(Math.min(ayat[i + 1].start, (ayat[i].last + ayat[i + 1].start) / 2));
		which.push((i + 1) % entries);
	}
	else if (mode === "even" && entries > 1) for (let k = 1; k < entries; k++) {
		bounds.push(duration * k / entries);
		which.push(k);
	}
	const edges = [
		0,
		...bounds,
		duration
	];
	return which.map((entry, i) => ({
		start: edges[i],
		end: edges[i + 1],
		entry
	}));
}
function sceneSpans(scenes, tr) {
	const len = (s) => s.end - s.start;
	const d = scenes.map((s, i) => i + 1 < scenes.length && tr !== "cut" ? Math.min(DUR[tr] ?? 1.2, len(s) / 2, len(scenes[i + 1]) / 2) : 0);
	return scenes.map((s, i) => ({
		...s,
		from: s.start - (i ? d[i - 1] / 2 : 0),
		to: s.end + d[i] / 2,
		tOut: d[i]
	}));
}
/** The scene at t and, during a transition, the next one with its progress 0…1. */
function scenesAt(spans, t) {
	for (let i = 0; i < spans.length; i++) {
		const s = spans[i], nx = spans[i + 1];
		if (t < s.to || !nx) return nx && s.tOut > 0 && t >= nx.from ? {
			a: s,
			b: nx,
			p: (t - nx.from) / s.tOut
		} : {
			a: s,
			b: null,
			p: 0
		};
	}
	return {
		a: spans[spans.length - 1],
		b: null,
		p: 0
	};
}
/** The usable start of a clip: within the video, leaving at least a tenth of a second. */
var clipIn = (clip, duration) => Math.min(Math.max(0, clip?.in ?? 0), Math.max(0, duration - .1));
/** Slow motion for every background video (the recitation is never slowed): 1, 0.75 or 0.5. */
var SLOWMO = [
	1,
	.75,
	.5
];
/**
* Video time of a scene's background at reel time t: it starts at the clip's in-point when the scene
* first shows; a clip shorter than the scene loops from its in-point, slows down, or holds its last frame.
* `speed` is the reel's slow motion (1 = as filmed).
*/
function videoTime(s, t, clip, duration, speed = 1) {
	const lt = Math.max(0, t - s.from) * speed;
	const start = clipIn(clip, duration);
	const avail = Math.max(.1, duration - start);
	const slot = (s.to - s.from) * speed;
	const fit = clip?.fit ?? "loop";
	if (fit === "hold" || fit === "loop" && avail >= slot) return Math.min(start + lt, duration - 1 / 60);
	return start + lt * (fit === "slow" ? Math.max(MIN_RATE / speed, Math.min(1, avail / slot)) : 1) % avail;
}
/** Make every video visible at t hold its frame (export: awaited; preview: fire and forget). */
/** Resolves true when a video's picture changed (null: no video to prepare). */
function prepareScenes(spans, t, media, clips, skipBusy = false, speed = 1) {
	const { a, b } = scenesAt(spans, t);
	const jobs = [];
	for (const s of [a, b]) {
		const v = s && media[s.entry]?.video;
		if (v && !(skipBusy && v.isBusy)) jobs.push(v.prepare(videoTime(s, t, clips[s.entry], v.duration, speed)));
	}
	return jobs.length ? Promise.all(jobs).then((r) => r.some(Boolean)) : null;
}
var clamp01 = (x) => Math.min(1, Math.max(0, x));
var smooth = (x) => x * x * (3 - 2 * x);
function cover(ctx, src, sw, sh, zoom = 1, panY = 0, dx = 0) {
	const s = Math.max(W / sw, H / sh) * zoom;
	const dw = sw * s, dh = sh * s;
	ctx.drawImage(src, (W - dw) / 2 + dx, (H - dh) / 2 + panY, dw, dh);
}
/** Fitted inside the frame (whole picture), over a soft enlarged copy of itself that fills it.
*  The soft copy is made by shrinking the picture to a few dozen pixels and stretching it back,
*  so it costs little and is the same in the preview and the export. */
var tiny = null;
function containSoft(ctx, src, sw, sh, zoom = 1, panY = 0, dx = 0) {
	if (!tiny) tiny = document.createElement("canvas");
	const tw = Math.max(8, Math.round(W / 40)), th = Math.max(8, Math.round(H / 40));
	if (tiny.width !== tw || tiny.height !== th) {
		tiny.width = tw;
		tiny.height = th;
	}
	const g = tiny.getContext("2d");
	g.imageSmoothingQuality = "medium";
	const k = Math.max(tw / sw, th / sh);
	g.drawImage(src, (tw - sw * k) / 2, (th - sh * k) / 2, sw * k, sh * k);
	ctx.save();
	ctx.imageSmoothingEnabled = true;
	ctx.drawImage(tiny, -W * .05, -H * .05, W * 1.1, H * 1.1);
	ctx.fillStyle = "rgba(0,0,0,0.25)";
	ctx.fillRect(0, 0, W, H);
	ctx.restore();
	const s = Math.min(W / sw, H / sh) * zoom;
	const dw = sw * s, dh = sh * s;
	ctx.drawImage(src, (W - dw) / 2 + dx, (H - dh) / 2 + panY, dw, dh);
}
/** One scene's background (images get a slow Ken Burns over the scene). */
function drawScene(ctx, s, t, m, o = {}, adj) {
	const blur = adj?.blur ?? 0;
	const zoom = (o.zoom ?? 1) * (blur > 0 ? 1 + blur * 24 * 3 / W : 1);
	const dx = o.dx ?? 0, dy = o.dy ?? 0;
	const b = m?.bg;
	ctx.fillStyle = b?.kind === "color" ? b.color : "#000";
	ctx.fillRect(0, 0, W, H);
	if (blur > 0 && b?.kind !== "color") return blurred(ctx, (c) => drawScene(c, s, t, m, o, {
		...adj,
		blur: 0
	}), blur * 24);
	if (b?.kind === "image" && m.image) {
		const p = clamp01((t - s.from) / Math.max(s.to - s.from, 1));
		(adj?.whole ? containSoft : cover)(ctx, m.image, m.image.width, m.image.height, (adj?.whole ? 1 + .04 * p : 1.04 + .08 * p) * zoom, (adj?.whole ? -10 : -30) * p + dy, dx);
	} else if (b?.kind === "video" && m.video) {
		const c = m.video.canvas;
		(adj?.whole ? containSoft : cover)(ctx, c, c.width, c.height, zoom, dy, dx);
	} else if (b?.kind === "color") {
		const g = ctx.createRadialGradient(W / 2, H * .45, 100, W / 2, H * .45, H * .75);
		g.addColorStop(0, "rgba(255,255,255,0.07)");
		g.addColorStop(1, "rgba(0,0,0,0.25)");
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, W, H);
	}
	const br = adj?.b ?? 0;
	if (Math.abs(br) > .005) {
		ctx.save();
		if (br < 0) ctx.fillStyle = `rgba(0,0,0,${(-br * .85).toFixed(3)})`;
		else {
			ctx.globalCompositeOperation = "screen";
			ctx.fillStyle = `rgba(255,255,255,${(br * .45).toFixed(3)})`;
		}
		ctx.fillRect(0, 0, W, H);
		ctx.restore();
	}
}
/** Draws `paint` blurred by `radius` frame units (with `alpha`): painted into a layer, then blurred
*  on the GPU (or the fallbacks in blurCanvas), so it costs the same on every phone and also blurs on
*  iPhone Safari, whose canvas has no filter. */
var blurLayers = [];
var blurDepth = 0;
function blurred(ctx, paint, radius, alpha = 1) {
	const r = radius * pxScale(ctx);
	if (r < .5) {
		ctx.save();
		ctx.globalAlpha *= alpha;
		paint(ctx);
		ctx.restore();
		return;
	}
	const cw = ctx.canvas.width, ch = ctx.canvas.height;
	const l = blurLayers[blurDepth] ??= document.createElement("canvas");
	if (l.width !== cw || l.height !== ch) {
		l.width = cw;
		l.height = ch;
	}
	const g = l.getContext("2d");
	g.setTransform(1, 0, 0, 1, 0, 0);
	g.clearRect(0, 0, cw, ch);
	g.setTransform(ctx.getTransform());
	blurDepth++;
	try {
		paint(g);
	} finally {
		blurDepth--;
	}
	const out = blurCanvas(l, r);
	ctx.save();
	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx.globalAlpha *= alpha;
	ctx.drawImage(out, 0, 0);
	ctx.restore();
}
/** Draws `paint` through a soft gradient mask (soft wipe / iris), via an offscreen layer. */
var layer = null;
function masked(ctx, paint, mask) {
	const cw = ctx.canvas.width, ch = ctx.canvas.height;
	if (!layer) layer = document.createElement("canvas");
	if (layer.width !== cw || layer.height !== ch) {
		layer.width = cw;
		layer.height = ch;
	}
	const l = layer.getContext("2d");
	l.setTransform(1, 0, 0, 1, 0, 0);
	l.globalCompositeOperation = "source-over";
	l.clearRect(0, 0, cw, ch);
	l.setTransform(ctx.getTransform());
	paint(l);
	l.globalCompositeOperation = "destination-in";
	l.fillStyle = mask(l);
	l.fillRect(0, 0, W, H);
	ctx.save();
	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx.drawImage(layer, 0, 0);
	ctx.restore();
}
/** The background for time t: the current scene, or a calm transition between two scenes. */
function drawScenes(ctx, t, spans, tr, media, clips) {
	const { a, b, p: raw } = scenesAt(spans, t);
	const A = (o) => drawScene(ctx, a, t, media[a.entry], o, clips?.[a.entry]);
	if (!b) return A();
	const B = (o) => drawScene(ctx, b, t, media[b.entry], o, clips?.[b.entry]);
	const p = smooth(clamp01(raw));
	pxScale(ctx);
	const over = (paint, alpha) => {
		ctx.save();
		ctx.globalAlpha = alpha;
		paint();
		ctx.restore();
	};
	const bump = Math.sin(Math.PI * p);
	switch (tr) {
		case "cut": return p < .5 ? A() : B();
		case "blur":
			blurred(ctx, (c) => drawScene(c, a, t, media[a.entry], {}, clips?.[a.entry]), p * 18);
			return blurred(ctx, (c) => drawScene(c, b, t, media[b.entry], {}, clips?.[b.entry]), (1 - p) * 18, p);
		case "black":
		case "white":
			if (p < .5) A();
			else B();
			ctx.fillStyle = tr === "black" ? `rgba(0,0,0,${bump.toFixed(3)})` : `rgba(246,241,231,${(.9 * bump).toFixed(3)})`;
			ctx.fillRect(0, 0, W, H);
			return;
		case "zoom":
			A({ zoom: 1 + .15 * p });
			return over(() => B({ zoom: 1.08 - .08 * p }), p);
		case "parallax":
			A({
				zoom: 1 + .08 * p,
				dy: -70 * p
			});
			return over(() => B({
				zoom: 1 + .08 * (1 - p),
				dy: 70 * (1 - p)
			}), p);
		case "wipe": {
			const F = 260, x = W + F - p * (W + 2 * F);
			A();
			return masked(ctx, (c) => drawScene(c, b, t, media[b.entry]), (c) => {
				const g = c.createLinearGradient(x - F, 0, x, 0);
				g.addColorStop(0, "rgba(0,0,0,0)");
				g.addColorStop(1, "rgba(0,0,0,1)");
				return g;
			});
		}
		case "iris": {
			const F = 260, R = p * (Math.hypot(W / 2, H / 2) + F);
			A();
			return masked(ctx, (c) => drawScene(c, b, t, media[b.entry]), (c) => {
				const g = c.createRadialGradient(W / 2, H / 2, Math.max(0, R - F), W / 2, H / 2, Math.max(1, R));
				g.addColorStop(0, "rgba(0,0,0,1)");
				g.addColorStop(1, "rgba(0,0,0,0)");
				return g;
			});
		}
		default:
			A();
			over(() => B(), p);
	}
	if (tr === "leak") {
		ctx.save();
		ctx.globalCompositeOperation = "screen";
		const cx = W * (1.15 - 1.3 * p), cy = H * .32;
		const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, H * .75);
		g.addColorStop(0, `rgba(255,190,110,${(.6 * bump).toFixed(3)})`);
		g.addColorStop(.45, `rgba(255,130,70,${(.25 * bump).toFixed(3)})`);
		g.addColorStop(1, "rgba(255,120,60,0)");
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, W, H);
		ctx.restore();
	} else if (tr === "lightbloom") {
		ctx.save();
		ctx.globalCompositeOperation = "screen";
		const g = ctx.createRadialGradient(W / 2, H * .45, 0, W / 2, H * .45, H * .8);
		g.addColorStop(0, `rgba(255,236,196,${(.75 * bump).toFixed(3)})`);
		g.addColorStop(.4, `rgba(255,200,130,${(.35 * bump).toFixed(3)})`);
		g.addColorStop(1, "rgba(255,184,92,0)");
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, W, H);
		ctx.restore();
	} else if (tr === "clouddrift") {
		ctx.save();
		for (const [x, y0, r, sy] of CLOUDS) {
			const cy = H * (y0 + .9 - 1.8 * p);
			ctx.save();
			ctx.translate(W * x, cy);
			ctx.scale(1, sy);
			const g = ctx.createRadialGradient(0, 0, 0, 0, 0, W * r);
			g.addColorStop(0, `rgba(240,234,246,${(.85 * bump).toFixed(3)})`);
			g.addColorStop(.6, `rgba(225,216,238,${(.45 * bump).toFixed(3)})`);
			g.addColorStop(1, "rgba(225,216,238,0)");
			ctx.fillStyle = g;
			ctx.fillRect(-W * r, -W * r, W * r * 2, W * r * 2);
			ctx.restore();
		}
		ctx.restore();
	} else if (tr === "mist") {
		ctx.save();
		for (const [x, y, r, v] of [
			[
				.2,
				.3,
				.55,
				1
			],
			[
				.75,
				.5,
				.6,
				-1
			],
			[
				.4,
				.75,
				.5,
				1
			],
			[
				.6,
				.15,
				.45,
				-1
			]
		]) {
			const cx = W * x + v * 120 * (p - .5), cy = H * y;
			const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, H * r);
			g.addColorStop(0, `rgba(232,236,240,${(.55 * bump).toFixed(3)})`);
			g.addColorStop(1, "rgba(232,236,240,0)");
			ctx.fillStyle = g;
			ctx.fillRect(0, 0, W, H);
		}
		ctx.restore();
	}
}
//#endregion
//#region src/engine/project.ts
/** A dedication as the user typed it, without control characters, at most DEDICATION_MAX characters. */
var DEDICATION_MAX = 60;
var cleanDedication = (x) => x.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
var validClosing = (c) => {
	const x = c;
	return !!x && typeof x.title === "string" && x.title.length <= 80 && Array.isArray(x.names) && x.names.length <= 60 && x.names.every((n) => typeof n === "string" && n.length <= 40);
};
var frameStyle = (p) => ({
	translation: p.showTranslation,
	titlePos: p.titlePos,
	titleSize: p.titleSize,
	surahName: p.surahName,
	credit: p.credit,
	watermark: p.watermark,
	mark: markStrip(p.mark),
	textSize: p.textSize,
	arSize: p.arSize,
	format: p.format,
	learn: !!p.learn && p.textMode === "words" && p.showTranslation && p.translationMode === "words",
	enFont: p.enFont
});
var INTRO = 3;
var OUTRO = 3;
var PAUSES = [
	0,
	.5,
	1,
	2
];
var TAIL_MAX = 10;
/** The reel ends on lines of its own (a dedication, a Khatm / keepsake title, "Part k of N"): they show
*  over the background during the quiet time after the last word, once the ayah has left. */
var hasEnding = (p) => !!(p.closing || p.dedication || p.series);
var secs = (x) => Math.min(10, Math.max(0, x ?? 0));
/** Pacing of the reel: quiet before the first word and after the last, silence between ayat (and per
*  ayah), text holds. No title or closing cards: the reel's own start and end are dragged instead. */
var pacing = (p) => {
	const ayat = p.from && p.to ? Array.from({ length: p.to - p.from + 1 }, (_, i) => p.from + i) : [];
	const end = secs(p.tail);
	const ending = hasEnding(p) && end > 0;
	return {
		pause: p.pause,
		hold: p.gap === "hold",
		intro: secs(p.lead),
		outro: ending ? end : 0,
		tail: ending ? 0 : end,
		gaps: ayat.map((a) => p.gaps?.[a] ?? 0),
		trims: ayat.map((a, i) => i === 0 && p.tightStart ? [Infinity, p.trims?.[a]?.[1] ?? 0] : p.trims?.[a] ?? [0, 0]),
		holds: ayat.map((a) => p.holds?.[a] ?? null)
	};
};
/** Old reels and looks with the intro / closing card on: the card's time becomes quiet start / end. */
function dropCards(p) {
	if (p.intro) p.lead = Math.max(p.lead ?? 0, 3);
	if (p.outro) p.tail = Math.max(p.tail ?? 0, 3);
	p.intro = p.outro = false;
}
/** A reel given ending lines gets time to show them. */
function giveEnding(p) {
	if ((p.tail ?? 0) < 3) p.tail = 3;
}
function newProject(surah, from, to, reciterId) {
	return {
		version: 1,
		surah,
		from,
		to,
		reciterId,
		textMode: "line",
		wordsPerStep: 2,
		showTranslation: true,
		translationMode: "words",
		titlePos: "top",
		titleSize: "m",
		surahName: true,
		scenes: ["mist"],
		clips: [],
		sceneMode: "single",
		sceneLengths: [],
		sceneSnap: true,
		gaps: {},
		trims: {},
		holds: {},
		transition: "crossfade",
		textEffect: "rise",
		colors: {
			ar: "#ffffff",
			en: "#f1ece2",
			title: "#f3e3bc",
			hl: "#f2c46b"
		},
		grade: "none",
		scrim: "normal",
		textSize: "m",
		textPos: "center",
		enFont: "serif",
		pause: 0,
		gap: "clear",
		intro: false,
		outro: false,
		credit: false,
		watermark: true,
		highlight: false,
		grain: false,
		vignette: false,
		touches: [],
		tightStart: true,
		cinema: true
	};
}
function validAmounts(v) {
	if (!v || typeof v !== "object") return void 0;
	const out = {};
	for (const k of [
		"dark",
		"grade",
		"grain",
		"vignette"
	]) {
		const x = v[k];
		if (typeof x === "number" && Number.isFinite(x)) out[k] = Math.min(1, Math.max(0, Math.round(x * 100) / 100));
	}
	return Object.keys(out).length ? out : void 0;
}
/** The look of a reel (everything but the selection and reciter), remembered for the next reel. */
var LOOK_KEYS = [
	"textMode",
	"wordsPerStep",
	"showTranslation",
	"translationMode",
	"titlePos",
	"titleSize",
	"surahName",
	"scenes",
	"clips",
	"sceneMode",
	"sceneLengths",
	"sceneSnap",
	"transition",
	"textEffect",
	"colors",
	"grade",
	"scrim",
	"textSize",
	"textPos",
	"enFont",
	"pause",
	"gap",
	"intro",
	"outro",
	"credit",
	"watermark",
	"highlight",
	"grain",
	"vignette",
	"touches",
	"amounts",
	"echo",
	"ambience"
];
var ALLOWED = {
	textMode: [
		"ayah",
		"line",
		"half",
		"words"
	],
	wordsPerStep: [
		1,
		2,
		3
	],
	translationMode: ["words", "ayah"],
	titlePos: [
		"top",
		"below",
		"bottom"
	],
	titleSize: [
		"s",
		"m",
		"l"
	],
	textEffect: TEXT_EFFECTS.map((e) => e.value),
	sceneMode: [
		"single",
		"ayah",
		"even",
		"custom"
	],
	transition: TRANSITIONS.map((e) => e.value),
	grade: [
		"none",
		"warm",
		"golden",
		"cool",
		"dusk",
		"mono"
	],
	scrim: [
		"light",
		"normal",
		"strong"
	],
	textSize: [
		"s",
		"m",
		"l"
	],
	textPos: [
		"upper",
		"center",
		"lower"
	],
	enFont: [
		"serif",
		"sans",
		"round"
	],
	pause: PAUSES,
	gap: ["hold", "clear"]
};
var HEX = /^#[0-9a-f]{6}$/i;
/** Copy the valid parts of a stored look onto the project (stored data may be old or damaged). */
function applyLook(p, look, validBackground) {
	if (!look || typeof look !== "object") return;
	const l = { ...look };
	const out = p;
	if (!("scenes" in l) && typeof l.backgroundId === "string") l.scenes = [l.backgroundId];
	let kept = null;
	for (const k of LOOK_KEYS) {
		const v = l[k];
		if (k === "colors") {
			const c = v;
			if (c && typeof c === "object") {
				for (const x of [
					"ar",
					"en",
					"title",
					"hl"
				]) if (typeof c[x] === "string" && HEX.test(c[x])) p.colors[x] = c[x].toLowerCase();
			}
		} else if (k === "scenes") {
			const idx = Array.isArray(v) ? v.map((x, i) => typeof x === "string" && validBackground(x) ? i : -1).filter((i) => i >= 0).slice(0, 10) : [];
			if (idx.length) {
				p.scenes = idx.map((i) => v[i]);
				kept = idx;
			}
		} else if (k === "clips") {
			const ok = (c) => c === null || !!c && typeof c === "object" && Number.isFinite(c.in) && c.in >= 0 && [
				"loop",
				"slow",
				"hold"
			].includes(c.fit);
			if (Array.isArray(v) && v.every(ok)) {
				const list = v;
				const adj = (x, lo) => typeof x === "number" && Number.isFinite(x) && Math.abs(x) > .005 ? Math.min(1, Math.max(lo, Math.round(x * 100) / 100)) : void 0;
				p.clips = (kept ?? list.map((_, i) => i)).slice(0, 10).map((i) => {
					const c = list[i];
					if (!c) return null;
					const out = {
						in: c.in,
						fit: c.fit
					};
					const b = adj(c.b, -1), bl = adj(c.blur, 0);
					if (b !== void 0) out.b = b;
					if (bl !== void 0) out.blur = bl;
					if (c.whole === true) out.whole = true;
					return out;
				});
			}
		} else if (k === "echo") {
			const e = validEcho(v);
			if (e) p.echo = e;
			else delete p.echo;
		} else if (k === "ambience") {
			const a = validAmbience(v);
			if (a) p.ambience = a;
			else delete p.ambience;
		} else if (k === "amounts") {
			const a = validAmounts(v);
			if (a) p.amounts = a;
			else delete p.amounts;
		} else if (k === "touches") {
			const tv = validTouches(v);
			if (tv) p.touches = tv;
		} else if (k === "sceneLengths") {
			if (Array.isArray(v) && v.every((x) => typeof x === "number" && Number.isFinite(x) && x > 0)) p.sceneLengths = v.slice(0, 10);
		} else if (ALLOWED[k] ? ALLOWED[k].includes(v) : typeof v === typeof out[k]) out[k] = v;
	}
	dropCards(p);
}
var lookOf = (p) => Object.fromEntries(LOOK_KEYS.map((k) => [k, structuredClone(p[k])]));
var isNumRecord = (v, ok) => !!v && typeof v === "object" && !Array.isArray(v) && Object.entries(v).every(([k, x]) => /^\d+$/.test(k) && ok(x));
var finite = (x) => typeof x === "number" && Number.isFinite(x);
/** Copy a saved draft onto a new project: its look, reciter and per-ayah audio edits (stored data may be old or damaged). */
function restoreProject(p, saved, validBackground, validReciter) {
	if (!saved || typeof saved !== "object") return;
	const d = saved;
	applyLook(p, d, validBackground);
	if (typeof d.reciterId === "number" && validReciter(d.reciterId)) p.reciterId = d.reciterId;
	if (isNumRecord(d.gaps, finite)) p.gaps = { ...d.gaps };
	if (isNumRecord(d.holds, finite)) p.holds = { ...d.holds };
	if (isNumRecord(d.trims, (x) => Array.isArray(x) && x.length === 2 && x.every(finite))) p.trims = structuredClone(d.trims);
	if (typeof d.translation === "string" && validTranslation(d.translation)) p.translation = d.translation;
	p.tightStart = d.tightStart === true;
	p.cinema = d.cinema === true;
	if (typeof d.arSize === "number" && Number.isFinite(d.arSize)) p.arSize = clampArSize(d.arSize);
	p.tajweed = d.tajweed === true;
	p.learn = d.learn === true;
	if (isFormat(d.format)) p.format = d.format;
	const sr = d.series;
	if (sr && Number.isInteger(sr.part) && Number.isInteger(sr.of) && sr.part >= 1 && sr.part <= sr.of && sr.of <= 200) p.series = {
		part: sr.part,
		of: sr.of
	};
	p.slowmo = SLOWMO.includes(d.slowmo) ? d.slowmo : 1;
	if (validClosing(d.closing)) p.closing = {
		title: d.closing.title,
		names: [...d.closing.names]
	};
	if (typeof d.dedication === "string") p.dedication = cleanDedication(d.dedication);
	if (typeof d.cover === "number" && Number.isFinite(d.cover) && d.cover >= 0) p.cover = Math.min(d.cover, 3600);
	if (typeof d.wmX === "number" && Number.isFinite(d.wmX)) p.wmX = Math.min(1, Math.max(0, d.wmX));
	const mk = validMark(d.mark);
	if (mk) p.mark = mk;
	p.motion = validMotion(d.motion);
	if (typeof d.tail === "number" && Number.isFinite(d.tail) && d.tail > 0) p.tail = Math.min(10, Math.round(d.tail * 10) / 10);
	else delete p.tail;
	if (typeof d.lead === "number" && Number.isFinite(d.lead) && d.lead > 0) p.lead = Math.min(10, Math.round(d.lead * 1e3) / 1e3);
	else delete p.lead;
	if (d.intro === true) p.intro = true;
	if (d.outro === true) p.outro = true;
	dropCards(p);
}
/** JSON with object keys sorted (the database may store them in another order). */
//#endregion
export { poseAt as $, arrangeAudio as $t, MARK_FX_LEN as A, FORMATS as At, markKeyAt as B, halfUnits as Bt, drawScenes as C, EN_LINE as Ct, snapPoints as D, FONT_EN_SANS as Dt, sceneSpans as E, FONT_EN_ROUND as Et, defaultMark as F, ayahPages as Ft, registerLogo as G, titleBlock as Gt, markPose as H, lineUnits as Ht, knockedLogo as I, clampArSize as It, addKey as J, AMBIENCES as Jt, validMark as K, translationPages as Kt, logoImage as L, fitArabic as Lt, MARK_POS as M, SAFE as Mt, MARK_SIZE as N, TITLE_SIZES as Nt, videoTime as O, FONT_NAME as Ot, cleanMarkText as P, W as Pt, placed as Q, addEcho as Qt, markAddKey as R, fitEnglish as Rt, clipIn as S, AR_LINE as St, prepareScenes as T, FONT_EN as Tt, markRemoveKey as U, nearestTextSize as Ut, markPlaced as V, isFormat as Vt, markShown as W, setFrame as Wt, fitTextPose as X, ECHO_PRESETS as Xt, fitBgPose as Y, addAmbience as Yt, keyIndex as Z, SAMPLE_RATE as Zt, validAmounts as _, snow as _t, PAUSES as a, put as at, SLOWMO as b, gpuPicked as bt, cleanDedication as c, TOUCHES as ct, giveEnding as d, caustics as dt, ayahAudio as en, removeKey as et, hasEnding as f, leak as ft, restoreProject as g, ripple as gt, pacing as h, rain as ht, OUTRO as i, setTextShadow as it, MARK_KEY_S as j, H as jt, MARK_FX as k, FONT_UI as kt, dropCards as l, bloom as lt, newProject as m, motes as mt, INTRO as n, polishAudio as nn, drawText as nt, TAIL_MAX as o, roundK as ot, lookOf as p, mist as pt, IDENTITY as q, wordUnits as qt, LOOK_KEYS as r, sliceAudio as rn, pxScale as rt, applyLook as s, sprite as st, DEDICATION_MAX as t, mixdown as tn, TEXT_EFFECTS as tt, frameStyle as u, bokeh as ut, CLIP_FITS as v, gpuFinish as vt, planScenes as w, FONT_AR as wt, TRANSITIONS as x, gpuTrial as xt, MIN_RATE as y, gpuPick as yt, markFx as z, frameLayout as zt };
