import { a as SUPABASE_URL, i as SUPABASE_KEY } from "./config-CTbKjme1.js";
import { r as installId } from "./net-DhTU2aO1.js";
import { i as isNative, o as platform } from "./native-CXvNFce-.js";
import { a as followUse, o as resetFollowUse } from "./follow-CdmXsGc0.js";
import { n as openReport } from "./report-DQ7TFoIw.js";
//#region src/ui/followBeta.ts
var osOf = () => {
	const m = /Android ([\d.]+)(?:; ([^;)]+))?/.exec(navigator.userAgent);
	if (m) return `android ${m[1]}${m[2] && m[2] !== "K" ? ` · ${m[2].trim()}` : ""}`.slice(0, 60);
	if (/iPhone|iPad/.test(navigator.userAgent)) return "ios";
	return /Windows/.test(navigator.userAgent) ? "windows" : /Mac OS/.test(navigator.userAgent) ? "mac" : "other";
};
var browserOf = () => /Edg\//.test(navigator.userAgent) ? "edge" : /SamsungBrowser/.test(navigator.userAgent) ? "samsung" : /Chrome\//.test(navigator.userAgent) ? "chrome" : /Safari\//.test(navigator.userAgent) ? "safari" : "other";
function counts(o, u) {
	let untapped = 0, added = 0;
	for (const k of o.skipped) if (!o.missed.has(k)) untapped++;
	for (const k of o.missed) if (o.said.has(k)) added++;
	return {
		v: 1,
		mode: o.mode,
		ref: o.ref.slice(0, 20),
		engine: u.engine || "?",
		way: u.way,
		app: platform(),
		os: osOf(),
		browser: isNative() ? void 0 : browserOf(),
		build: "2026-11-30T10:03",
		lang: document.documentElement.lang,
		words: o.words,
		said: o.said.size,
		skipped: o.skipped.size,
		wrong: o.wrong.size,
		unclear: o.unclear.size,
		missed: o.missed.size,
		untapped,
		added,
		helped: o.helped,
		verdict: o.verdict,
		secs: Math.round(u.ms / 1e3),
		parts: u.parts,
		runs: u.runs,
		ended: u.ended,
		code: u.code || void 0
	};
}
/** Sends the counts once a recitation followed by voice is checked (fire and forget). */
function sendFollowStat(o) {
	const u = followUse();
	if (!u || !o.words) return;
	const stat = counts(o, u);
	resetFollowUse();
	fetch(`${SUPABASE_URL}/rest/v1/rpc/follow_stat`, {
		method: "POST",
		keepalive: true,
		headers: {
			apikey: SUPABASE_KEY,
			"Content-Type": "application/json"
		},
		body: JSON.stringify({
			stat,
			install: installId()
		})
	}).catch(() => {});
}
var keys = (s) => [...s].slice(0, 20).join(" ");
/** "The voice heard me wrong": the report sheet with what the phone marked. */
function reportFollow(o) {
	const u = followUse();
	const c = u ? counts(o, u) : {
		ref: o.ref,
		words: o.words
	};
	const ctx = {
		...Object.fromEntries(Object.entries(c).filter(([, v]) => v !== void 0)),
		skippedK: keys(o.skipped),
		wrongK: keys(o.wrong),
		unclearK: keys(o.unclear),
		missedK: keys(o.missed)
	};
	openReport(ctx, {
		kind: "follow",
		summary: `${o.ref} · ${u?.engine ?? ""}`
	});
}
//#endregion
//#region src/engine/follow.ts
/** The two bare-letter forms of a word: dagger alif dropped (العلمين) and written out (العالمين). */
function letterForms(w) {
	const base = (d) => w.replace(/ٰ/g, d).replace(/[ٱأإآٲٳ]/g, "ا").replace(/[ىیۍ]/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ک/g, "ك").normalize("NFD").replace(/[^ء-ي]/g, "").replace(/ء/g, "");
	const a = base(""), b = base("ا");
	return a === b ? [a] : [a, b];
}
function lev(a, b) {
	if (a === b) return 0;
	const row = Array.from({ length: b.length + 1 }, (_, j) => j);
	for (let i = 1; i <= a.length; i++) {
		let prev = row[0];
		row[0] = i;
		for (let j = 1; j <= b.length; j++) {
			const cur = row[j];
			row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
			prev = cur;
		}
	}
	return row[b.length];
}
/** 0..1: how alike two bare-letter words are. */
function likeness(forms, heard) {
	let best = 0;
	for (const f of forms) {
		if (!f.length || !heard.length) continue;
		best = Math.max(best, 1 - lev(f, heard) / Math.max(f.length, heard.length));
	}
	return best;
}
/** The words to follow, in reading order (words without letters are left out). */
function followWords(list) {
	return list.map(({ key, text }) => ({
		key,
		forms: letterForms(text),
		plain: usual(text.replace(/ٰ/g, "ا").replace(/ٱ/g, "ا").normalize("NFD").replace(/[^ء-ي]/g, "").normalize("NFC"))
	})).filter((w) => w.forms[0].length > 0);
}
var USUAL = [
	[/ذالك/, "ذلك"],
	[/هاذا/, "هذا"],
	[/هاذه/, "هذه"],
	[/هاذان/, "هذان"],
	[/لاكن/, "لكن"],
	[/الرحمان/, "الرحمن"],
	[/^(.?)الاه/, "$1اله"],
	[/^(.?)إلاه/, "$1إله"],
	[/أولائك/, "أولئك"],
	[/هاؤلاء/, "هؤلاء"],
	[/هاكذا/, "هكذا"],
	[/طاها/, "طه"]
];
var usual = (w) => USUAL.reduce((x, [re, to]) => x.replace(re, to), w);
/** The coming words as plain phrases of 4 (and 2), for a recogniser that can be told what to expect. */
function hintsFrom(words, from, n = 24) {
	const next = words.slice(from, from + n).map((w) => w.plain);
	const out = [];
	for (let i = 0; i < next.length; i += 2) out.push(next.slice(i, i + 4).join(" "));
	for (let i = 0; i < Math.min(next.length, 8); i++) out.push(next[i]);
	return out;
}
var LOOK = 5;
/** How far back a repeat may start (a reciter out of breath goes back a few words, often to the ayah's start). */
var BACK = 12;
/** Below this a word that was matched is taken as heard only partly (short words are too noisy to judge). */
var CLEAR = .75;
var need = (off, len) => off === 0 ? len <= 2 ? .5 : .6 : len < 3 ? 2 : .8;
var fits = (w, h) => likeness(w.forms, h) >= need(0, w.forms[0].length);
/** A word said again is said clearly: a short word exactly, a longer one closely (near-rhymes are not repeats). */
var again1 = (w, h) => likeness(w.forms, h) >= (w.forms[0].length <= 2 ? 1 : CLEAR);
/**
* Follows the words heard (one utterance, as the recogniser has it so far) from `start`.
* Returns where the reciter is now, the words said and the words passed over. Going back to say words
* again (out of breath, to start the phrase afresh) keeps the place: nothing is skipped or counted.
* Only a clearly different word in a word's place is "wrong"; a word heard partly, or a single word the
* phone did not catch between two it did, is "unclear".
*/
function follow(words, start, heardText) {
	const heard = heardText.split(/\s+/).map((x) => letterForms(x)[0]).filter((x) => x.length > 0);
	const said = [], skipped = [], wrong = [], unclear = [], again = [];
	let c = start, j = 0;
	let junk = [];
	let near = false;
	while (j < heard.length && c < words.length) {
		let best = null;
		for (let off = 0; off < LOOK && c + off < words.length; off++) {
			const w = words[c + off];
			const len = w.forms[0].length;
			for (const take of [1, 2]) {
				if (j + take > heard.length) continue;
				const sim = likeness(w.forms, heard.slice(j, j + take).join(""));
				if (off === 0 && sim >= need(0, len)) near = true;
				if (sim >= need(off, len) && (take === 1 || off === 0 || sim >= .9)) {
					const score = sim - off * .08 - (take - 1) * .03;
					if (!best || score > best.score) best = {
						off,
						take,
						span: 1,
						score,
						sim
					};
				}
			}
			if (c + off + 1 < words.length) {
				const sim = likeness(words[c + off].forms.flatMap((a) => words[c + off + 1].forms.map((b) => a + b)), heard[j]);
				if (sim >= need(off, 6) && sim > .75) {
					const score = sim - off * .08 - .03;
					if (!best || score > best.score) best = {
						off,
						take: 1,
						span: 2,
						score,
						sim
					};
				}
			}
		}
		let back = null;
		for (let k = 1; k <= Math.min(BACK, c); k++) {
			let m = 0;
			while (m < k && j + m < heard.length && again1(words[c - k + m], heard[j + m])) m++;
			const cont = m === k && j + m < heard.length && again1(words[c], heard[j + m]);
			if ((m >= 2 || m === 1 && (cont || words[c - k].forms[0].length >= 3 && (k === 1 || j + 1 === heard.length))) && (!back || (cont ? 100 : 0) + m > (back.cont ? 100 : 0) + back.m)) back = {
				k,
				m,
				cont
			};
		}
		if (back) {
			let mf = 0;
			if (best) {
				mf = 1;
				while (j + best.take + mf - 1 < heard.length && c + best.off + best.span + mf - 1 < words.length && mf < BACK && fits(words[c + best.off + best.span + mf - 1], heard[j + best.take + mf - 1])) mf++;
			}
			if (!best || (back.cont ? !(best.off === 0 && best.take === 1 && mf > back.m + 1) : best.off === 0 ? back.m > mf : back.m >= mf)) {
				for (let i = 0; i < back.m; i++) again.push(c - back.k + i);
				j += back.m;
				junk = [];
				near = false;
				continue;
			}
		}
		if (!best) {
			junk.push(heard[j]);
			j++;
			continue;
		}
		const left = [], pool = [...junk];
		for (let k = 0; k < best.off; k++) {
			const i = pool.findIndex((x) => fits(words[c + k], x));
			if (i >= 0) {
				said.push(c + k);
				pool.splice(i, 1);
			} else left.push(k);
		}
		left.forEach((k, n) => {
			const inPlace = n < pool.length ? pool[pool.length - Math.min(pool.length, left.length) + n] : void 0;
			if (inPlace !== void 0) (inPlace.length >= 3 && likeness(words[c + k].forms, inPlace) < .5 ? wrong : unclear).push(c + k);
			else if (k === 0 && near || left.length === 1 && !pool.length) unclear.push(c + k);
			else skipped.push(c + k);
		});
		const part = words[c + best.off].forms[0].length > 2 && best.sim < CLEAR;
		for (let k = 0; k < best.span; k++) (part ? unclear : said).push(c + best.off + k);
		junk = [];
		near = false;
		c += best.off + best.span;
		j += best.take;
	}
	return {
		cursor: c,
		said,
		skipped,
		wrong,
		unclear,
		again
	};
}
//#endregion
export { sendFollowStat as a, reportFollow as i, followWords as n, hintsFrom as r, follow as t };
