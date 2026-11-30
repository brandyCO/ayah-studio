//#region src/engine/words.ts
/** Our ayah text split into display words; `words.join(' ') === text`. */
function displayWords(text) {
	const words = text.split(" ").filter((w) => w.length > 0);
	for (let i = words.length - 1; i > 0; i--) if (/^[٠-٩]+$/.test(words[i])) words.splice(i - 1, 2, `${words[i - 1]} ${words[i]}`);
	if (words.join(" ") !== text) throw new Error("Word split altered the ayah text");
	return words;
}
/** Parse a word-map entry ("0 1 2-3 4 4 …") into [firstWord, lastWord] per API word position. */
function parseSpans(entry) {
	if (!entry) return null;
	return entry.split(" ").map((x) => {
		const [a, b] = x.split("-").map(Number);
		return [a, b ?? a];
	});
}
/** Valid segments only: [index, start, end] with finite numbers, an index in range and end > start. */
function validSegments(segments, apiWords = Infinity) {
	const out = [];
	for (const s of segments ?? []) {
		if (!Array.isArray(s) || s.length < 3) continue;
		const [i, a, b] = s;
		if (!Number.isInteger(i) || i < 1 || i > apiWords || !Number.isFinite(a) || !Number.isFinite(b) || b <= a) continue;
		out.push([
			i,
			a,
			b
		]);
	}
	return out;
}
/**
* Word timings for one ayah, or null when the segments give no usable timing (never guess sync).
*
* - Malformed segments are ignored; words without a valid segment are interpolated between their
*   timed neighbours, so no word is ever dropped.
* - Repetitions: `start` is each word's first recitation in reading order; `seq` keeps every
*   recitation, so words the reciter goes back to are shown again.
*/
function wordTimings(nWords, v, spans) {
	const apiWords = spans ? spans.length : nWords;
	const all = validSegments(v.segments, apiWords);
	const segs = [];
	let ahead = 0;
	for (let k = 0; k < all.length; k++) {
		const runEnd = (test, max) => {
			let m = k;
			while (m < all.length && m - k < max && test(all[m][0])) m++;
			return m;
		};
		if (all[k][0] > ahead + 2) {
			const m = runEnd((i) => i > ahead + 2, 3);
			if (m < all.length && all[m][0] <= ahead + 2) {
				k = m - 1;
				continue;
			}
		} else if (all[k][0] < ahead - 1) {
			const m = runEnd((i) => i < ahead - 1, 2);
			if (m < all.length && all[m][0] > all[m - 1][0] + 2) {
				k = m - 1;
				continue;
			}
		}
		segs.push(all[k]);
		ahead = Math.max(ahead, all[k][0]);
	}
	const from = v.timestamp_from / 1e3, to = v.timestamp_to / 1e3;
	if (nWords === 1 && !segs.length && to > from) return {
		start: [from],
		end: [to],
		seq: [[
			0,
			from,
			to
		]],
		last: to,
		stats: {
			valid: 0,
			malformed: v.segments?.length ?? 0,
			repeats: 0,
			interpolated: 0
		}
	};
	if (!segs.length) return null;
	const span = (i) => spans ? spans[i - 1] : [i - 1, i - 1];
	const occ = Array.from({ length: nWords }, () => []);
	const seq = [];
	let prevI = 0;
	let reached = -1, repeats = 0, last = 0;
	for (const [i, a, b] of segs) {
		const [f, l] = span(i);
		if (f < reached) repeats++;
		reached = Math.max(reached, l);
		last = Math.max(last, b / 1e3);
		const joined = prevI === i - 1 && prevI >= 1 && span(prevI)[1] === f && occ[f].length > 0;
		for (let w = f; w <= l; w++) if (w === f && joined) {
			occ[w][occ[w].length - 1][1] = b / 1e3;
			for (let k = seq.length - 1; k >= 0; k--) if (seq[k][0] === w) {
				seq[k][2] = b / 1e3;
				break;
			}
		} else {
			occ[w].push([a / 1e3, b / 1e3]);
			seq.push([
				w,
				a / 1e3,
				b / 1e3
			]);
		}
		prevI = i;
	}
	const start = new Array(nWords).fill(NaN);
	const end = new Array(nWords).fill(NaN);
	let floor = -Infinity;
	for (let w = 0; w < nWords; w++) {
		const o = occ[w].find(([a]) => a >= floor);
		if (o) {
			start[w] = o[0];
			end[w] = o[1];
			floor = o[0];
		}
	}
	let interpolated = 0;
	for (let w = 0; w < nWords; w++) {
		if (!Number.isNaN(start[w])) continue;
		let k = w;
		while (k < nWords && Number.isNaN(start[k])) k++;
		const m = k - w;
		const lo = w > 0 ? end[w - 1] : Math.min(start[k], Math.max(from, start[k] - .4 * m));
		const hi = Math.max(lo, k < nWords ? start[k] : Math.max(last, Math.min(to, lo + .4 * m)));
		for (let j = 0; j < m; j++) {
			start[w + j] = lo + (hi - lo) * j / m;
			end[w + j] = lo + (hi - lo) * (j + 1) / m;
			seq.push([
				w + j,
				start[w + j],
				end[w + j]
			]);
		}
		interpolated += m;
		w = k - 1;
	}
	for (let w = 1; w < nWords; w++) if (start[w] < start[w - 1]) start[w] = start[w - 1];
	for (let w = 0; w < nWords; w++) end[w] = Math.max(end[w], start[w]);
	last = Math.max(last, end[nWords - 1]);
	seq.sort((x, y) => x[1] - y[1]);
	return {
		start,
		end,
		seq,
		last,
		stats: {
			valid: segs.length,
			malformed: (v.segments?.length ?? 0) - segs.length,
			repeats,
			interpolated
		}
	};
}
/** Earliest valid word start and latest valid word end of an ayah (seconds), or null. */
function recitedSpan(v) {
	const segs = validSegments(v.segments);
	if (!segs.length) return v.timestamp_to > v.timestamp_from ? [v.timestamp_from / 1e3, v.timestamp_to / 1e3] : null;
	let a = Infinity, b = -Infinity;
	for (const [, s, e] of segs) {
		a = Math.min(a, s);
		b = Math.max(b, e);
	}
	return [a / 1e3, b / 1e3];
}
var MIN_GROUP = .6;
/**
* Text on screen over time. `units` split the words into groups (a line, half line, N words or a
* page); each recited word shows its group, so when the reciter goes back the earlier group shows
* again. An event lasts until the next one starts (the last until `end`). Events shorter than
* MIN_GROUP merge with a neighbour whose words join them into one run, when `canMerge` allows it.
*/
function timeEvents(units, seq, end, canMerge = () => true, minDur = MIN_GROUP) {
	const unitOf = [];
	let expect = 0;
	units.forEach(([f, l], u) => {
		if (f !== expect || l < f) throw new Error("Text groups must cover every word once, in order");
		for (let w = f; w <= l; w++) unitOf[w] = u;
		expect = l + 1;
	});
	const ev = [];
	for (const [w, start] of seq) {
		const [first, last] = units[unitOf[w]];
		const prev = ev[ev.length - 1];
		if (prev && prev.first === first && prev.last === last) continue;
		ev.push({
			first,
			last,
			start,
			end: 0
		});
	}
	ev.forEach((e, i) => e.end = i + 1 < ev.length ? ev[i + 1].start : Math.max(end, e.start));
	const join = (a, b) => a.first <= b.last + 1 && b.first <= a.last + 1 && canMerge(Math.min(a.first, b.first), Math.max(a.last, b.last));
	const merged = (a, b) => ({
		first: Math.min(a.first, b.first),
		last: Math.max(a.last, b.last),
		start: a.start,
		end: b.end
	});
	for (let i = 0; i < ev.length;) {
		const short = ev[i].end - ev[i].start < minDur;
		if (short && i + 1 < ev.length && join(ev[i], ev[i + 1])) ev.splice(i, 2, merged(ev[i], ev[i + 1]));
		else if (short && i > 0 && join(ev[i - 1], ev[i])) {
			ev.splice(i - 1, 2, merged(ev[i - 1], ev[i]));
			i--;
		} else i++;
	}
	for (let i = ev.length - 1; i > 0; i--) if (ev[i].first === ev[i - 1].first && ev[i].last === ev[i - 1].last) ev.splice(i - 1, 2, {
		...ev[i - 1],
		end: ev[i].end
	});
	const seen = new Array(expect).fill(false);
	for (const e of ev) for (let w = e.first; w <= e.last; w++) seen[w] = true;
	if (seen.some((x) => !x)) throw new Error("A word would never be shown");
	return ev;
}
/** English meaning per display word: Quran.com word meanings ("a|b|…" per API word) placed on the word holding each API word's first letter. */
function wordMeanings(entry, spans, nWords) {
	const parts = entry.split("|");
	const out = Array.from({ length: nWords }, () => []);
	parts.forEach((m, i) => out[spans ? spans[i][0] : i]?.push(m));
	if (parts.length !== (spans ? spans.length : nWords)) throw new Error("Word meanings do not match the ayah");
	return out.map((m) => m.join(" "));
}
//#endregion
export { validSegments as a, timeEvents as i, parseSpans as n, wordMeanings as o, recitedSpan as r, wordTimings as s, displayWords as t };
