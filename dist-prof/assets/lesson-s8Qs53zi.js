const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./actor-CIedst_D.js","./actor-CKGU5Uxr.js","./dom-DKhyu8gd.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./figure-DfeiMjwb.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./rig-DinEcAO4.js","./actor-GfJUNNEW.css","./mushaf-Be0pBPu6.js","./mushaf-yNKrwBWf.js","./dist-5ubE-ycm.js","./net-DhTU2aO1.js","./fontPack-Dkz1cOvN.js","./config-CTbKjme1.js","./kidsAudio-C63TPNtV.js","./kidsAudio-mcnLHdNA.js","./kids-BhSadXWQ.js","./audioCache-GWY9_ULC.js","./db-DtrGoKOh.js","./keptAudio-CKcDH_Fk.js","./qdc-DUe5GoDI.js","./qdc-DFx2Vg1n.js"])))=>i.map(i=>d[i]);
import { _ as t, g as surahName, x as uiRef } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, r as haptic, u as toast } from "./dom-DKhyu8gd.js";
import { n as suraName } from "./suraName-D2lvx9kX.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { d as reelReciter, r as lastRead } from "./prefs-Dousdwez.js";
import { a as translationInfo, t as currentTranslation } from "./translations-B1_eCan4.js";
import { c as surahWordMeanings, n as loadWordMap, o as surahText, s as surahTranslation, t as loadMeta } from "./quran-B448pIRj.js";
import { c as addFlawless, d as addMemorised, et as dayKey, g as claimGoal, l as addLesson, w as goalClaimed } from "./journey-DH50JNp1.js";
import { o as kidsOn } from "./kids-BhSadXWQ.js";
import { A as nextChunk, D as learnTo, F as reciteWhole, O as linkTo, S as hifzAt, Y as tree, d as ayahPlaces, g as ensureTree, o as HIFZ_LIGHT, q as thirsty, s as LIGHT } from "./garden-gyDagufg.js";
import { n as dimLamp, o as lamps, r as earnLamp, s as markFlawless } from "./learnLamps-N0LadlBY.js";
import { a as everyayahUrl, d as reciterPickerLabel, l as reciterCredit, o as groupRecordings, p as timedReciterById, r as TIMED_RECITERS } from "./reciters-CcksF1jw.js";
import { o as favouritesFirst } from "./reciterDownload-DJDqNRIz.js";
import { a as validSegments, n as parseSpans, s as wordTimings, t as displayWords } from "./words-hPe8uOS3.js";
import { t as fe } from "./front-BN6Y0dwF.js";
import { c as popIn, f as squash, l as reduced } from "./juice-yzn13Wje.js";
import { n as sfx } from "./sfx-Feq6cbZ7.js";
import { n as hifzBadge } from "./hifzBadge-CJFELdWd.js";
import { t as celebrate } from "./celebrate-BWXqjiGI.js";
import { i as stopSample, n as recordingChips, r as sampleButton, t as reciterSearchBox } from "./recordings-CeLF9wbD.js";
import { t as lt } from "./learn-zCIuizby.js";
import { i as helpChoice, r as helpCard, t as ClipJar } from "./harakatClips-CCr4ELHC.js";
/* empty css               */
import { a as recordPages, f as nextQuick, m as pathChunk, p as noteGrowth } from "./pageMemory-DGn4cd_8.js";
import { a as weakWords, i as markWeak, n as practiceTarget, r as markStrong, t as practiceRange } from "./practice-CdRCJzAG.js";
import { i as spentLabel, n as lampRow, r as lampsOut } from "./learnLamps-B8Aa7Csk.js";
import { a as followUse, i as followSupported, n as followChecksHarakat, o as resetFollowUse, r as followFailKey, s as startFollow } from "./follow-CdmXsGc0.js";
import { a as similarIn, i as recording, n as keepRecording, o as similarSheet, r as recKey, t as Recorder } from "./tasmi-4hFXR6HS.js";
import { a as sendFollowStat, i as reportFollow, n as followWords, r as hintsFrom, t as follow } from "./follow-hy3kveOR.js";
//#region src/ui/lessonKinds.ts
var coachMod = null;
var hasFigure = () => {
	try {
		return !!localStorage.getItem("rankFigure");
	} catch {
		return false;
	}
};
function coachFor() {
	if (!hasFigure()) return Promise.resolve(null);
	coachMod ??= __vitePreload(() => import("./actor-CIedst_D.js"), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10]), import.meta.url).catch(() => null);
	return coachMod.then((m) => m?.actor("lk-coach") ?? null);
}
var shuffle = (xs) => {
	const a = xs.slice();
	for (let i = a.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[a[i], a[j]] = [a[j], a[i]];
	}
	return a;
};
var pick = (xs) => xs[Math.floor(Math.random() * xs.length)];
var uiDir = () => document.documentElement.dir === "rtl" ? "rtl" : "ltr";
var ar = (text, cls = "") => h("span", {
	class: `lk-ar ${cls}`,
	lang: "ar",
	dir: "rtl"
}, text);
function meaningCards(c) {
	const box = h("div", {
		class: "lk lk-meaning",
		dir: uiDir()
	});
	box.append(h("p", { class: "lk-lead" }, lt("learn.meaningLead")));
	for (let a = c.range[0]; a <= c.range[1]; a++) {
		const row = h("div", {
			class: "lk-tiles",
			dir: "rtl"
		});
		c.words[a - 1].forEach((w, i) => {
			const mean = c.meaningOf(a, i);
			const tile = h("button", {
				class: "lk-tile",
				style: `--d:${Math.min(i, 14) * 40}ms`,
				"aria-label": `${w}: ${mean}`,
				onclick: () => {
					squash(tile, .12);
					c.sayWord(a, i);
				}
			}, ar(w), h("span", {
				class: "lk-gloss",
				dir: "ltr",
				lang: "en"
			}, mean || "·"));
			row.append(tile);
		});
		box.append(c.range[0] < c.range[1] ? h("p", { class: "lk-ayahref" }, c.refOf(a)) : "", row, c.trans[a - 1] ? h("p", {
			class: "lk-trans",
			lang: c.tr.lang,
			dir: c.tr.dir
		}, c.trans[a - 1]) : "");
	}
	box.append(h("p", { class: "muted small lk-credit" }, `${lt("learn.wbwCredit")} · ${c.tr.name}`));
	return box;
}
var NUM = /\u00a0[\u0660-\u0669]+$/;
var END = /[\u0660-\u0669\u06DD]/;
/** 2 other words of the surah that differ from `answer` (from the chunk first: harder to tell apart). */
function others(c, answer, shown, n = 2) {
	const near = [], far = [];
	const [f, l] = c.range;
	c.words.forEach((ws, ai) => ws.forEach((w) => {
		if (w === answer || shown.includes(w) || END.test(w) !== END.test(answer)) return;
		(ai + 1 >= f && ai + 1 <= l ? near : far).push(w);
	}));
	const out = /* @__PURE__ */ new Set();
	for (const pool of [shuffle(near), shuffle(far)]) for (const w of pool) {
		if (out.size >= n) break;
		out.add(w);
	}
	return [...out];
}
function buildCards(c) {
	const [f, l] = c.range;
	const all = [];
	for (let a = f; a <= l; a++) c.words[a - 1].forEach((_, i) => all.push([a, i]));
	const total = Math.max(3, Math.min(6, Math.round(all.length / 4)));
	const weak = weakWords(c.s, f, l).filter(([a, i]) => i < c.words[a - 1].length);
	const spot = (minI, maxBack) => {
		const ok = all.filter(([a, i]) => i >= minI && i <= c.words[a - 1].length - 1 - maxBack);
		const w = weak.filter(([a, i]) => ok.some(([x, y]) => x === a && y === i));
		return w.length ? pick(w) : ok.length ? pick(ok) : null;
	};
	const cards = [];
	const inner = all.filter(([a, i]) => i < c.words[a - 1].length - 1);
	const meant0 = all.filter(([a, i]) => c.meaningOf(a, i).trim());
	const meantIn = meant0.filter((x) => inner.includes(x));
	const meant = meantIn.length >= 3 ? meantIn : meant0;
	if (meant.length >= 3) {
		const [a, i] = pick(meant);
		const m0 = c.meaningOf(a, i).trim();
		const seen = /* @__PURE__ */ new Set([c.words[a - 1][i]]), means = /* @__PURE__ */ new Set([m0]);
		const opts = shuffle(meant).filter(([x, y]) => {
			const w = c.words[x - 1][y], mm = c.meaningOf(x, y).trim();
			if (seen.has(w) || means.has(mm)) return false;
			seen.add(w);
			means.add(mm);
			return true;
		}).slice(0, 2);
		if (opts.length === 2) cards.push({
			k: "mean",
			a,
			i,
			opts: shuffle([[a, i], ...opts])
		});
	}
	const order = orderCard(c);
	while (cards.length < total - (order ? 1 : 0)) {
		const kind = cards.length % 2 ? "fill" : "next";
		const at = spot(1, 1) ?? (kind === "next" ? spot(1, 0) : null);
		if (!at) break;
		const [a, i] = at;
		const answer = c.words[a - 1][i];
		const wrong = others(c, answer, c.words[a - 1]);
		if (wrong.length < 2) break;
		cards.push({
			k: kind,
			a,
			i,
			opts: shuffle([answer, ...wrong])
		});
		const wi = weak.findIndex(([x, y]) => x === a && y === i);
		if (wi >= 0) weak.splice(wi, 1);
	}
	if (order) cards.push(order);
	return cards;
}
/** Put in order: up to 4 consecutive ayat of the chunk, or a single long ayah's three parts. */
function orderCard(c) {
	const [f, l] = c.range;
	if (l > f) {
		const n = Math.min(4, l - f + 1);
		const start = f + Math.floor(Math.random() * (l - f + 2 - n));
		const pieces = [];
		for (let a = start; a < start + n; a++) pieces.push({
			label: "",
			text: c.words[a - 1].join(" ").replace(NUM, "")
		});
		return {
			k: "order",
			ayat: true,
			pieces
		};
	}
	const ws = c.words[f - 1];
	if (ws.length < 6) return null;
	const cut1 = Math.round(ws.length / 3), cut2 = Math.round(2 * ws.length / 3);
	return {
		k: "order",
		ayat: false,
		pieces: [
			ws.slice(0, cut1),
			ws.slice(cut1, cut2),
			ws.slice(cut2)
		].map((p) => ({
			label: "",
			text: p.join(" ").replace(NUM, "")
		}))
	};
}
/** The run of exercise cards; `done(missed)` when the last one is answered. */
function drills(c, done, lamps) {
	const cards = buildCards(c);
	const box = h("div", {
		class: "lk lk-drill",
		dir: uiDir()
	});
	const bar = h("div", {
		class: "lk-bar",
		role: "progressbar",
		"aria-valuemin": "0",
		"aria-valuemax": String(cards.length)
	}, h("span"));
	const stage = h("div", {
		class: "lk-stage",
		"aria-live": "polite"
	});
	const foot = h("div", { class: "lk-foot" });
	box.append(lamps ? h("div", { class: "lk-top" }, bar, lamps.row) : bar, stage, foot);
	if (!cards.length) {
		queueMicrotask(() => done(0));
		return box;
	}
	const queue = cards.slice();
	let right = 0, missed = 0, lit = 1;
	const retried = /* @__PURE__ */ new Set();
	const slips = [];
	const setBar = () => {
		const p = Math.min(1, right / cards.length);
		bar.firstChild.style.width = `${Math.max(4, p * 100)}%`;
		bar.setAttribute("aria-valuenow", String(right));
	};
	let coach = null, streakRight = 0;
	coachFor().then((c) => {
		coach = c;
	});
	function feedback(ok, card, answerNode) {
		foot.className = `lk-foot show ${ok ? "good" : "bad"}${coach ? " with-coach" : ""}`;
		const cont = h("button", {
			class: "primary lk-continue",
			onclick: () => next()
		}, lt("learn.continue"));
		streakRight = ok ? streakRight + 1 : 0;
		if (coach) {
			const c = coach;
			setTimeout(() => {
				if (!ok) {
					c.encourage();
					return;
				}
				if (streakRight >= 3 && streakRight % 3 === 0) {
					c.face("star", 1800);
					c.cheer(1500);
				} else c.happy();
			}, 120);
		}
		foot.replaceChildren(...coach ? [h("span", {
			class: "lk-coach-box",
			"aria-hidden": "true"
		}, coach.el)] : [], h("div", { class: "lk-verdict" }, h("strong", {}, lt(ok ? pick([
			"learn.good1",
			"learn.good2",
			"learn.good3"
		]) : "learn.notQuite")), !ok && answerNode ? h("span", { class: "lk-answer" }, ...answerNode.classList?.contains("lk-ar") ? [
			lt("learn.answerIs"),
			" ",
			answerNode
		] : [answerNode]) : ""), cont);
		if (!reduced()) popIn(foot.firstElementChild);
		setTimeout(() => cont.focus(), 30);
		if (ok) {
			right++;
			setBar();
			sfx.pop(Math.min(right, 4));
			haptic(8);
		} else {
			haptic(30);
			missed++;
			if (!retried.has(card)) {
				retried.add(card);
				queue.push(card);
			}
			if (card.k !== "order" && !slips.some(([a, i]) => a === card.a && i === card.i)) slips.push([card.a, card.i]);
			if (lamps) lit = lamps.wrong();
		}
	}
	function choice(card, label, isRight, onRight) {
		const b = h("button", { class: "lk-opt" }, label);
		b.addEventListener("click", () => {
			if (stage.classList.contains("answered")) return;
			stage.classList.add("answered");
			const a = card.a, i = card.i;
			if (isRight) {
				b.classList.add("right");
				squash(b, .15);
				markStrong(c.s, a, i);
				onRight?.();
				c.sayWord(a, i);
				feedback(true, card, null);
			} else {
				b.classList.add("wrong");
				stage.querySelector(".lk-opt.is")?.classList.add("right", "soft");
				markWeak(c.s, a, i);
				feedback(false, card, ar(c.words[a - 1][i]));
				const mean = c.meaningOf(a, i).trim();
				if (mean && card.k !== "mean") foot.querySelector(".lk-answer")?.append(h("span", {
					class: "lk-ansmean",
					dir: "ltr",
					lang: "en"
				}, `“${mean}”`));
				setTimeout(() => void c.sayWord(a, i), 350);
			}
		});
		if (isRight) b.classList.add("is");
		return b;
	}
	function show(card) {
		stage.classList.remove("answered");
		foot.className = "lk-foot";
		foot.replaceChildren();
		let body;
		if (card.k === "mean") {
			const m0 = c.meaningOf(card.a, card.i);
			body = [
				h("p", { class: "lk-q" }, lt("learn.qMeans")),
				h("p", { class: "lk-meant" }, `“${m0}”`),
				h("div", { class: "lk-opts" }, ...card.opts.map(([a, i]) => {
					return choice(card, ar(c.words[a - 1][i]), a === card.a && i === card.i);
				}))
			];
		} else if (card.k === "next" || card.k === "fill") {
			const ws = c.words[card.a - 1];
			const blank = h("span", { class: "lk-blank" }, ws[card.i]);
			const line = h("p", {
				class: "lk-line",
				lang: "ar",
				dir: "rtl"
			}, ...ws.flatMap((w, i) => i === card.i ? [blank, " "] : card.k === "next" && i > card.i ? [] : [w, " "]), card.k === "next" ? h("span", { class: "lk-more" }, "…") : "");
			const fillIn = () => {
				blank.classList.add("filled");
				if (!reduced()) popIn(blank);
			};
			body = [
				h("p", { class: "lk-q" }, lt(card.k === "next" ? "learn.qNext" : "learn.qFill")),
				h("p", { class: "lk-ayahref" }, c.refOf(card.a)),
				line,
				h("div", { class: "lk-opts" }, ...card.opts.map((w) => choice(card, ar(w), w === ws[card.i], fillIn)))
			];
		} else body = orderBody(card);
		stage.replaceChildren(h("div", { class: "lk-card" }, ...body));
		if (!reduced()) popIn(stage.firstElementChild, {
			stiffness: 260,
			damping: 22
		});
	}
	function orderBody(card) {
		const placed = [];
		let mix = shuffle(card.pieces.map((_, i) => i));
		if (mix.every((v, i) => v === i)) mix = mix.reverse();
		const slots = h("div", { class: "lk-slots" });
		const pool = h("div", { class: "lk-pool" });
		const check = h("button", {
			class: "primary lk-check",
			disabled: true
		}, lt("learn.check"));
		const piece = (i, on) => {
			const p = card.pieces[i];
			return h("button", {
				class: "lk-piece",
				onclick: on
			}, p.label ? h("span", { class: "lk-plabel" }, p.label) : "", ar(p.text));
		};
		const paint = () => {
			slots.replaceChildren(...placed.map((i, k) => piece(i, () => {
				if (stage.classList.contains("answered")) return;
				placed.splice(k, 1);
				paint();
			})));
			pool.replaceChildren(...mix.filter((i) => !placed.includes(i)).map((i) => piece(i, () => {
				placed.push(i);
				paint();
				if (!reduced()) popIn(slots.lastElementChild);
			})));
			check.disabled = placed.length !== card.pieces.length;
			slots.classList.toggle("empty", !placed.length);
		};
		check.addEventListener("click", () => {
			if (stage.classList.contains("answered")) return;
			stage.classList.add("answered");
			const ok = placed.every((v, i) => v === i);
			check.hidden = true;
			if (ok) [...slots.children].forEach((el) => el.classList.add("right"));
			else slots.replaceChildren(...card.pieces.map((_, i) => {
				const el = piece(i, () => {});
				el.classList.add(placed[i] === i ? "right" : "wrong");
				return el;
			}));
			feedback(ok, card, ok ? null : h("span", {}, lt("learn.rightOrder")));
		});
		paint();
		return [
			h("p", { class: "lk-q" }, lt(card.ayat ? "learn.qOrder" : "learn.qOrderParts")),
			slots,
			pool,
			check
		];
	}
	function next() {
		if (lamps && lit <= 0 && queue.length) {
			foot.className = "lk-foot";
			foot.replaceChildren();
			stage.replaceChildren(lamps.rest(() => {
				lit = 1;
				next();
			}));
			return;
		}
		const card = queue.shift();
		if (!card) {
			if (slips.length) lookAgain();
			else done(missed);
			return;
		}
		show(card);
	}
	/** Before reciting: each word missed once more, with its meaning; tap to hear it. */
	function lookAgain() {
		foot.className = "lk-foot";
		foot.replaceChildren();
		const go = h("button", {
			class: "primary lk-continue",
			onclick: () => done(missed)
		}, lt("learn.fixGo"));
		stage.replaceChildren(h("div", { class: "lk-card lk-fix" }, h("p", { class: "lk-q" }, lt("learn.fixTitle")), h("p", { class: "muted small" }, lt("learn.fixSub")), h("div", { class: "lk-fixlist" }, ...slips.map(([a, i], k) => {
			const mean = c.meaningOf(a, i).trim();
			const b = h("button", {
				class: "lk-fixw",
				style: `--d:${k * 70}ms`,
				onclick: () => {
					squash(b, .12);
					c.sayWord(a, i);
				}
			}, ar(c.words[a - 1][i]), h("span", {
				class: "lk-gloss",
				dir: "ltr",
				lang: "en"
			}, mean || "·"), h("span", { class: "lk-fixref" }, c.refOf(a)));
			return b;
		})), go));
		if (!reduced()) popIn(stage.firstElementChild, {
			stiffness: 260,
			damping: 22
		});
		setTimeout(() => go.focus(), 30);
	}
	setBar();
	next();
	return box;
}
//#endregion
//#region src/ui/lesson.ts
var PRACTICE_LIGHT = 10;
var TURN_EXTRA = 1.5;
function pref(key, ok, d) {
	try {
		const v = localStorage.getItem(key);
		return ok.includes(v) ? v : d;
	} catch {
		return d;
	}
}
function setPref(key, v) {
	try {
		localStorage.setItem(key, v);
	} catch {}
}
var learnReciter = () => {
	try {
		const v = Number(localStorage.getItem("learnReciter"));
		if (TIMED_RECITERS.some((r) => r.id === v)) return v;
	} catch {}
	return timedReciterById(reelReciter(7)).id;
};
/**
* `mode` 'tasmi': the whole surah from memory straight away ("Already know some?" on the path);
* 'review': what was learned so far from memory ("Practise again", and the way to earn a lamp back).
*/
async function showLesson(root, s, mode) {
	ensureTree(s, pathChunk());
	const quick = mode === "tasmi";
	let reviewOnly = mode === "review";
	const practice = mode === "practice";
	const pick = /^m(\d+)-(\d+)$/.exec(mode ?? "");
	let free = false;
	const [meta, arabic, trans, meanings, wordMap] = await Promise.all([
		loadMeta(),
		surahText(s),
		surahTranslation(s).catch(() => []),
		surahWordMeanings(s).catch(() => []),
		loadWordMap().catch(() => ({}))
	]);
	const m = meta[s - 1];
	const words = arabic.map((x) => displayWords(x));
	const tInfo = translationInfo(currentTranslation());
	const mushafMod = await __vitePreload(() => import("./mushaf-Be0pBPu6.js"), __vite__mapDeps([11,12,13,14,15,16]), import.meta.url);
	const mushaf = await mushafMod.loadMushaf();
	const places = async () => ayahPlaces(mushaf, s);
	const basmalaSvg = fetch(`./fonts/bismillah.svg`).then((r) => r.text()).catch(() => "");
	root.classList.add("learn", "lesson");
	if (document.body.classList.contains("listening-away")) window.dispatchEvent(new Event("player-quiet"));
	let step = "new";
	let range = [1, 1];
	let reviewFirst = false;
	let practising = false;
	async function plan(after) {
		const tr = tree(s);
		if (practice && !after) {
			step = "link";
			range = practiceRange(s, m.ayahs);
			return;
		}
		if (pick && !after) {
			const a = Math.max(1, Math.min(m.ayahs, Number(pick[1]))), b = Math.max(a, Math.min(m.ayahs, Number(pick[2])));
			range = [a, b];
			if (tr.full || b <= tr.learned) {
				step = "link";
				return;
			}
			step = "new";
			free = a > tr.learned + 1;
			return;
		}
		if (quick && !after && !tr.full) {
			step = "whole";
			range = [1, m.ayahs];
			return;
		}
		if (reviewOnly && !after && tr.learned > 0) {
			reviewOnly = false;
			practising = true;
			if (tr.full) {
				step = "water";
				range = [1, m.ayahs];
			} else {
				step = "link";
				range = [1, tr.learned];
			}
			return;
		}
		if (after === "new" && range[0] > 1) {
			step = "link";
			range = [1, tr.learned];
			return;
		}
		if (tr.full) {
			step = "water";
			range = [1, m.ayahs];
			return;
		}
		if (!after && thirsty(tr) && tr.learned > 0) {
			step = "link";
			range = [1, tr.learned];
			reviewFirst = true;
			practising = true;
			return;
		}
		const next = nextChunk(tr.learned, m.ayahs, tr.chunk, typeof tr.chunk === "number" ? [] : await places());
		if (next) {
			step = "new";
			range = next;
			return;
		}
		step = "whole";
		range = [1, m.ayahs];
	}
	await plan();
	const ref = h("p", {
		class: "ls-ref",
		dir: "ltr"
	});
	const stepsEl = h("ol", { class: "ls-steps" });
	const phaseEl = h("p", { class: "ls-phase" });
	const textEl = h("div", {
		class: "ls-text",
		lang: "ar",
		dir: "rtl"
	});
	const pop = h("div", {
		class: "ls-pop",
		hidden: true,
		"aria-live": "polite"
	});
	const trEl = h("div", { class: "ls-trs" });
	const status = h("p", {
		class: "ls-status",
		"aria-live": "polite"
	});
	const ring = h("span", {
		class: "ls-ring",
		"aria-hidden": "true"
	});
	const actions = h("div", { class: "ls-actions" });
	const doneEl = h("section", {
		class: "ls-done",
		hidden: true
	});
	const playBtn = h("button", {
		class: "ls-play",
		"aria-label": lt("learn.listen"),
		onclick: () => playing ? stopAll() : void listen()
	});
	const speedBtn = h("button", {
		class: "chip",
		onclick: () => {
			setPref("learnSpeed", pref("learnSpeed", ["1", "0.75"], "1") === "1" ? "0.75" : "1");
			paintChips();
		}
	});
	const repBtn = h("button", {
		class: "chip",
		onclick: () => {
			const v = pref("learnReps", [
				"1",
				"3",
				"5"
			], "3");
			setPref("learnReps", v === "1" ? "3" : v === "3" ? "5" : "1");
			paintChips();
		}
	});
	const viewBtn = h("button", {
		class: "chip",
		onclick: () => {
			setPref("lessonView", pageView() ? "ayat" : "page");
			paintChips();
			paintText();
		}
	});
	const meaningBtn = h("button", {
		class: "chip",
		onclick: () => {
			setPref("learnMeaning", showMeaning() ? "off" : "on");
			paintChips();
			paintText();
		}
	});
	const memExtras = h("div", { class: "ls-memextra" });
	const tools = h("div", { class: "ls-tools" }, memExtras, playBtn, speedBtn, repBtn);
	const moreBtn = h("button", {
		class: "icon-btn ls-more-btn",
		type: "button",
		"aria-label": lt("learn.lessonOpts"),
		onclick: () => openMore()
	}, "⋯");
	function openMore() {
		const tr = h("button", {
			class: "menu-item ls-rec-row",
			type: "button",
			onclick: () => {
				d.close();
				pickLessonReciter();
			}
		}, h("span", { class: "mi-ic" }, icon("voice", 20)), h("span", {}, lt("learn.reciter")), h("small", { class: "muted" }, reciterCredit(timedReciterById(learnReciter()))));
		const d = h("dialog", { class: "sheet bottom ls-more" }, h("div", { class: "sheet-head" }, h("h2", {}, lt("learn.lessonOpts")), h("button", {
			class: "icon-btn",
			"aria-label": t("common.close"),
			onclick: () => d.close()
		}, "✕")), h("p", { class: "pl-sec" }, lt("learn.stages")), stepsEl, h("p", { class: "pl-sec" }, lt("learn.showAs")), h("div", { class: "chips" }, viewBtn, meaningBtn), h("div", { class: "menu" }, tr));
		d.addEventListener("close", () => d.remove());
		d.addEventListener("click", (e) => {
			if (e.target === d) d.close();
		});
		document.body.append(d);
		d.showModal();
	}
	/** The app's own reciter picker: one row per reciter (recordings as chips), a voice sample, search; reciters with word timings only. */
	function pickLessonReciter() {
		const now = learnReciter();
		const choose = (r) => {
			d.close();
			if (r.id === now) return;
			setPref("learnReciter", String(r.id));
			audios = null;
			stopAll();
		};
		const list = h("div", { class: "menu" }, ...groupRecordings(favouritesFirst(TIMED_RECITERS)).map((g) => {
			const r = g.find((x) => x.id === now) ?? g[0];
			return h("div", { class: "rec-group" }, h("button", {
				class: `menu-item${g.some((x) => x.id === now) ? " on" : ""}`,
				onclick: () => choose(r)
			}, h("span", {}, g.length > 1 ? r.name : reciterPickerLabel(r)), sampleButton(r)), recordingChips(g, now, choose));
		}));
		const search = reciterSearchBox(list, t("ed.reciter-search"));
		const d = h("dialog", { class: "sheet bottom reciter-sheet" }, h("div", { class: "sheet-head" }, h("h2", {}, lt("learn.reciter")), h("button", {
			class: "icon-btn",
			"aria-label": t("common.close"),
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
	const badgeTip = lt("learn.hzTip", { name: surahName(m) });
	const art = h("button", {
		class: "ls-badge",
		type: "button",
		title: badgeTip,
		"aria-label": badgeTip,
		onclick: () => {
			haptic(6);
			toast(badgeTip);
		}
	});
	const noorBtn = h("button", {
		class: "ls-noor",
		type: "button",
		"aria-label": lt("learn.focusTools"),
		"aria-expanded": "false",
		onclick: () => peek(!root.classList.contains("peek"))
	}, h("i", { "aria-hidden": "true" }));
	const focusBtn = h("button", {
		class: "icon-btn ls-focus-btn",
		type: "button",
		onclick: () => {
			setPref("learnFocus", focusOn() ? "off" : "on");
			paintFocus();
			paintActions();
		}
	});
	root.append(h("header", { class: "ls-head" }, h("a", {
		class: "icon-btn back-btn",
		href: pick ? lastRead() : "#/learn",
		"aria-label": pick ? t("tab.read") : lt("learn.backToPath")
	}, icon("back", 22)), h("div", { class: "ls-title" }, h("h1", {}, surahName(m)), ref), noorBtn, focusBtn, moreBtn, art), phaseEl, h("main", { class: "ls-main" }, textEl, pop), trEl, h("div", { class: "ls-turn" }, ring, status), actions, tools, doneEl);
	let phase = "listen";
	let level = 0;
	const peeked = /* @__PURE__ */ new Set();
	const helped = /* @__PURE__ */ new Set();
	const shown = /* @__PURE__ */ new Set();
	const missed = /* @__PURE__ */ new Set();
	let weak = /* @__PURE__ */ new Set();
	const rec = new Recorder();
	let recUrl = "";
	const mine = new Audio();
	let simCount = 0;
	let follower = null;
	let canFollow = false;
	let harakatOn = false;
	followChecksHarakat().then((x) => {
		harakatOn = x;
	});
	followSupported().then((ok) => {
		canFollow = ok;
		if (phase === "memory") paintActions();
	});
	let fw = [];
	let fBase = 0;
	const said = /* @__PURE__ */ new Set(), skip = /* @__PURE__ */ new Set(), wrongS = /* @__PURE__ */ new Set();
	const hkS = /* @__PURE__ */ new Set();
	let hkNext = [];
	const jar = new ClipJar();
	let fwText = /* @__PURE__ */ new Map();
	let sayP = /* @__PURE__ */ new Set(), skipP = /* @__PURE__ */ new Set(), wrongP = /* @__PURE__ */ new Set();
	const unclearS = /* @__PURE__ */ new Set();
	let unclearP = /* @__PURE__ */ new Set();
	let louderAt = 0;
	const voiced = (k) => said.has(k) || sayP.has(k);
	const passed = (k) => skip.has(k) || skipP.has(k);
	const wordEls = /* @__PURE__ */ new Map();
	/** Learn on the real mushaf page (visual memory) or ayah by ayah with the translation. */
	const pageView = () => pref("lessonView", ["page", "ayat"], "page") === "page";
	/** Extra page words that show the same display word (the few ayat whose word positions differ). */
	const moreEls = [];
	const showMeaning = () => pref("learnMeaning", ["on", "off"], "on") === "on";
	const focusOn = () => pref("learnFocus", ["on", "off"], "on") === "on";
	const svgIcon = (d) => {
		const e = document.createElementNS("http://www.w3.org/2000/svg", "svg");
		e.setAttribute("viewBox", "0 0 24 24");
		e.setAttribute("width", "22");
		e.setAttribute("height", "22");
		e.setAttribute("aria-hidden", "true");
		e.innerHTML = `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
		return e;
	};
	const FOCUS_IN = "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5", FOCUS_OUT = "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5";
	let swipeY = -1;
	actions.addEventListener("pointerdown", (e) => {
		swipeY = e.clientY;
	});
	actions.addEventListener("pointermove", (e) => {
		if (swipeY >= 0 && swipeY - e.clientY > 36 && root.classList.contains("ls-focus")) {
			swipeY = -1;
			peek(true);
		}
	});
	actions.addEventListener("pointerup", () => {
		swipeY = -1;
	});
	root.addEventListener("click", (e) => {
		if (root.classList.contains("peek") && !e.target.closest(".ls-tools, .ls-trs, .ls-steps, .ls-noor")) peek(false);
	});
	new ResizeObserver(() => {
		if (root.classList.contains("ls-focus")) textEl.querySelectorAll(".ls-page").forEach(fitPage);
	}).observe(textEl.parentElement ?? textEl);
	/** Focus page is on in the page view while the page itself is the lesson (not Meaning or Exercises). */
	function paintFocus() {
		const on = focusOn() && pageView() && !kindEl && phase !== "done";
		const was = root.classList.contains("ls-focus");
		root.classList.toggle("ls-focus", on);
		if (!on) peek(false);
		focusBtn.hidden = !pageView() || !!kindEl;
		focusBtn.replaceChildren(svgIcon(on ? FOCUS_OUT : FOCUS_IN));
		focusBtn.setAttribute("aria-label", lt(on ? "learn.focusOff" : "learn.focusOn"));
		if (on !== was) requestAnimationFrame(() => textEl.querySelectorAll(".ls-page").forEach(fitPage));
	}
	function peek(on) {
		root.classList.toggle("peek", on);
		noorBtn.setAttribute("aria-expanded", String(on));
	}
	const speed = () => Number(pref("learnSpeed", ["1", "0.75"], "1"));
	const reps = () => Number(pref("learnReps", [
		"1",
		"3",
		"5"
	], "3"));
	function paintChips() {
		speedBtn.textContent = speed() === 1 ? "1×" : "0.75×";
		speedBtn.setAttribute("aria-label", lt(speed() === 1 ? "learn.speedNormal" : "learn.speedSlow"));
		repBtn.textContent = `×${reps()}`;
		repBtn.setAttribute("aria-label", lt("learn.repsAria", { n: reps() }));
		viewBtn.textContent = lt(pageView() ? "learn.viewAyat" : "learn.viewPage");
		viewBtn.setAttribute("aria-label", lt(pageView() ? "learn.viewAyatAria" : "learn.viewPageAria"));
		meaningBtn.textContent = lt("learn.meaning");
		meaningBtn.classList.toggle("on", showMeaning());
		meaningBtn.setAttribute("aria-pressed", String(showMeaning()));
	}
	function paintHead() {
		ref.textContent = range[0] === range[1] ? `${s}:${range[0]}` : `${s}:${range[0]}–${range[1]}`;
		const tr = tree(s);
		const hz = hifzAt(tr);
		art.replaceChildren(hifzBadge(s, hz?.tier ?? 0, 52, hz ? hz.due ? "due" : "" : "locked"));
		if (practice) {
			stepsEl.replaceChildren(h("li", {
				class: "on",
				"aria-current": "step"
			}, fe("pr.btn")));
			return;
		}
		const list = step === "water" ? [["water", "learn.stepWater"]] : [
			["new", "learn.stepNew"],
			["link", "learn.stepLink"],
			["whole", "learn.stepWhole"]
		];
		stepsEl.replaceChildren(...list.map(([id, k]) => h("li", {
			class: id === step ? "on" : "",
			"aria-current": id === step ? "step" : false
		}, lt(k))));
	}
	const hiddenWord = (a, i) => {
		if (phase === "check" || phase === "done") return false;
		if (peeked.has(`${a}:${i}`)) return false;
		if (phase === "memory" && (shown.has(`${a}:${i}`) || voiced(`${a}:${i}`) || passed(`${a}:${i}`))) return false;
		const lv = phase === "memory" ? 2 : phase === "listen" ? 0 : level;
		return lv === 2 || lv === 1 && i > 0;
	};
	const wordCls = (a, i) => {
		const k = `${a}:${i}`, hid = hiddenWord(a, i);
		return `${hid ? " hid" : ""}${hid && phase === "memory" && weak.has(k) ? " hint" : ""}${(phase === "memory" || phase === "check") && helped.has(k) ? " helped" : ""}${phase === "check" && missed.has(k) ? " missed" : ""}${phase === "memory" && voiced(k) ? " heard" : ""}${phase === "memory" && passed(k) ? wrongS.has(k) || wrongP.has(k) ? " wrong" : " skipped" : ""}${phase === "memory" && !passed(k) && (unclearS.has(k) || unclearP.has(k)) ? " unclear" : ""}${phase === "memory" && hkS.has(k) ? " harakah" : ""}`;
	};
	/** Display-word index for a mushaf word position (1-based), or -1 for the end-of-ayah number. */
	function displayIndex(a, pos) {
		const spans = parseSpans(wordMap[`${s}:${a}`]);
		const i = spans ? spans[pos - 1]?.[0] ?? -1 : pos - 1;
		return i >= 0 && i < words[a - 1].length ? i : -1;
	}
	/** The page(s) holding the chunk, everything outside it dimmed; the chunk's words work like the ayah view. */
	function paintPage() {
		wordEls.clear();
		moreEls.length = 0;
		const inChunk = (seg) => seg[0] === s && seg[1] >= range[0] && seg[1] <= range[1];
		const segsOf = (p) => mushaf.pages[p - 1].lines.filter((l) => l[0] !== "h" && l[0] !== "b").flat();
		const pages = [mushaf.pageOf(s, range[0])];
		while (pages.length < 3 && pages[pages.length - 1] < mushafMod.PAGE_COUNT && segsOf(pages[pages.length - 1] + 1).some(inChunk)) pages.push(pages[pages.length - 1] + 1);
		const els = [];
		for (const p of pages) {
			const el = h("div", {
				class: `mushaf-page ls-page${p <= 2 ? " opening" : ""}`,
				dir: "rtl",
				lang: "ar",
				"data-page": String(p)
			});
			el.style.fontFamily = `qcf-p${p}`;
			let headSurah = 0;
			for (const l of mushaf.pages[p - 1].lines) {
				if (l[0] === "h") {
					headSurah = Number(l[1]);
					el.append(h("div", { class: `mp-line mp-surah${headSurah === s && range[0] === 1 ? "" : " dim"}` }, h("div", { class: "surah-frame" }, suraName(Number(l[1])))));
					continue;
				}
				if (l[0] === "b") {
					const b = h("div", { class: `mp-line mp-basmala${headSurah === s && range[0] === 1 ? "" : " dim"}` });
					basmalaSvg.then((x) => {
						b.innerHTML = x;
					});
					el.append(b);
					continue;
				}
				const line = h("div", { class: "mp-line text" });
				for (const seg of l) {
					let pos = mushaf.segStart.get(seg) ?? 1;
					for (const g of seg[2].split(" ")) {
						const a = seg[1], here = inChunk(seg), i = here ? displayIndex(a, pos) : -1;
						const w = h("span", { class: `w${here ? "" : " dim"}` }, g);
						if (i >= 0) {
							w.className = `w lw${wordCls(a, i)}`;
							w.setAttribute("role", "button");
							w.tabIndex = 0;
							w.addEventListener("click", () => tapWord(a, i));
							const key = `${a}:${i}`;
							if (wordEls.has(key)) moreEls.push([key, w]);
							else wordEls.set(key, w);
						}
						line.append(w);
						pos++;
					}
				}
				el.append(line);
			}
			els.push(el);
			mushafMod.loadPageFont(p).catch(() => {}).then(() => requestAnimationFrame(() => fitPage(el)));
		}
		const trs = [];
		if (showMeaning() && (phase === "listen" || phase === "practice" || phase === "check")) {
			for (let a = range[0]; a <= range[1]; a++) if (trans[a - 1]) trs.push(h("p", {
				class: "ls-tr",
				lang: tInfo.lang,
				dir: tInfo.dir
			}, h("span", { class: "ls-n" }, `${a}. `), trans[a - 1]));
		}
		textEl.replaceChildren(h("div", { class: "ls-pages" }, ...els));
		trEl.replaceChildren(...trs);
	}
	/** Same fit as the reader: the widest line spans the page, 15 lines over the height. */
	function fitPage(el) {
		if (!el.isConnected) return;
		if (root.classList.contains("ls-focus")) {
			const main = el.closest(".ls-main");
			if (main) el.style.height = `${main.clientHeight}px`;
		} else el.style.height = "";
		const lh = Math.floor((el.clientHeight - 10) / 15);
		el.style.setProperty("--lh", `${lh}px`);
		el.style.setProperty("--f", "30px");
		el.classList.add("measuring");
		const widest = Math.max(1, ...[...el.querySelectorAll(".mp-line.text")].map((l) => l.scrollWidth));
		el.classList.remove("measuring");
		const cs = getComputedStyle(el);
		const width = (el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) * (el.classList.contains("opening") ? .8 : 1);
		el.style.setProperty("--f", `${Math.floor(Math.min(30 * width / widest, lh * .72) * 4) / 4}px`);
		const first = el.querySelector(".lw");
		if (first && el === textEl.querySelector(".ls-page:has(.lw)")) first.scrollIntoView({ block: "center" });
	}
	let kindEl = null;
	function paintText() {
		textEl.classList.toggle("ls-kind", !!kindEl);
		if (kindEl) {
			root.classList.remove("ls-pageview");
			paintFocus();
			wordEls.clear();
			moreEls.length = 0;
			trEl.replaceChildren();
			if (kindEl.parentElement !== textEl) textEl.replaceChildren(kindEl);
			return;
		}
		root.classList.toggle("ls-pageview", pageView());
		paintFocus();
		if (pageView()) {
			paintPage();
			return;
		}
		trEl.replaceChildren();
		wordEls.clear();
		moreEls.length = 0;
		const blocks = [];
		for (let a = range[0]; a <= range[1]; a++) {
			const p = h("p", { class: "ls-ayah" });
			words[a - 1].forEach((w, i) => {
				const el = h("span", {
					class: `lw${wordCls(a, i)}`,
					role: "button",
					tabindex: "0",
					onclick: () => tapWord(a, i)
				}, w);
				wordEls.set(`${a}:${i}`, el);
				p.append(i ? " " : "", el);
			});
			blocks.push(p);
			if (showMeaning() && trans[a - 1] && (phase === "listen" || phase === "practice" || phase === "check")) blocks.push(h("p", {
				class: "ls-tr",
				lang: tInfo.lang,
				dir: tInfo.dir
			}, h("span", { class: "ls-n" }, `${a}. `), trans[a - 1]));
		}
		textEl.replaceChildren(...blocks);
	}
	/** Repaints only these words (voice follow-along updates many times a second). */
	function refreshKeys(keys) {
		for (const k of keys) {
			const [a, i] = k.split(":").map(Number);
			for (const el of [wordEls.get(k), ...moreEls.filter(([x]) => x === k).map(([, e]) => e)]) {
				if (!el) continue;
				const keep = el.classList.contains("on") ? " on" : "";
				el.className = `${el.classList.contains("w") ? "w " : ""}lw${wordCls(a, i)}${keep}`;
			}
		}
	}
	function refreshHidden() {
		for (const [k, el] of [...wordEls, ...moreEls]) {
			const [a, i] = k.split(":").map(Number);
			const keep = el.classList.contains("on") ? " on" : "";
			el.className = `${el.classList.contains("w") ? "w " : ""}lw${wordCls(a, i)}${keep}`;
		}
	}
	function paintActions() {
		const b = (label, on, cls = "chip") => h("button", {
			class: cls,
			onclick: on
		}, label);
		const primary = (label, on) => b(label, on, "primary brand-btn");
		const n = range[1] - range[0] + 1;
		const phases = step === "new" ? [
			["meaning", "learn.phMeaning"],
			["listen", "learn.phListen"],
			["practice", "learn.phPractice"],
			["drill", "learn.phDrill"],
			["memory", "learn.phMemory"]
		] : [];
		const cur = phases.findIndex(([p]) => p === phase || p === "memory" && phase === "check");
		phaseEl.replaceChildren(h("span", { class: "ls-goal" }, practice ? fe("pr.goal") : lt(step === "new" && n === 1 ? "learn.goal.new1" : `learn.goal.${step}`, { n }), cur >= 0 ? h("span", { class: "ls-ph-now" }, lt(phases[cur][1])) : ""), phases.length ? h("span", {
			class: "ls-phases",
			role: "progressbar",
			"aria-valuemin": "1",
			"aria-valuemax": String(phases.length),
			"aria-valuenow": String(cur + 1),
			"aria-valuetext": cur >= 0 ? lt(phases[cur][1]) : ""
		}, ...phases.map(([p, k], i) => h("span", {
			class: i === cur ? "on" : i < cur ? "past" : "",
			title: lt(k)
		}))) : "");
		if (phase === "meaning") actions.replaceChildren(primary(lt("learn.toListen"), () => go("listen")));
		else if (phase === "drill") actions.replaceChildren(practice ? "" : b(lt("learn.skipDrill"), () => go("memory")));
		else if (phase === "listen") actions.replaceChildren(primary(playing ? lt("learn.listening") : lt("learn.listenRounds", { n: reps() }), () => void listen(true)), b(lt("learn.skipToPractice"), () => go("practice")));
		else if (phase === "practice") actions.replaceChildren(b(lt(level === 0 ? "learn.hideSome" : level === 1 ? "learn.hideAll" : "learn.showAll"), () => {
			level = (level + 1) % 3;
			peeked.clear();
			refreshHidden();
			paintActions();
		}), primary(lt("learn.toDrill"), () => go("drill")));
		else if (phase === "memory") {
			const recBtn = Recorder.supported ? h("button", {
				class: `chip ts-rec${rec.on ? " on" : ""}`,
				"aria-pressed": String(rec.on),
				onclick: () => void toggleRec()
			}, h("span", {
				class: "ts-dot",
				"aria-hidden": "true"
			}), lt(rec.on ? "learn.recording" : "learn.record")) : "";
			const slips = (/* @__PURE__ */ new Set([
				...helped,
				...skip,
				...skipP
			])).size;
			const folBtn = canFollow ? h("button", {
				class: `chip ts-follow${follower ? " live" : ""}`,
				"aria-pressed": String(!!follower),
				onclick: () => void toggleFollow()
			}, h("span", {
				class: "ts-mic",
				"aria-hidden": "true"
			}), lt(follower ? "learn.following" : "learn.follow"), h("span", { class: "beta-pill" }, lt("learn.beta"))) : "";
			const extra = [follower ? "" : recBtn, step === "new" ? b(lt("learn.practiseFirst"), () => go("practice")) : ""];
			const focus = root.classList.contains("ls-focus");
			memExtras.replaceChildren(...focus ? extra : []);
			actions.replaceChildren(h("p", { class: "ls-hint muted small" }, slips ? lt(skip.size || skipP.size ? "learn.followSkipped" : "learn.slipsSoFar", { n: slips }) : lt(follower ? "learn.followHint" : "learn.memoryHint")), folBtn, b(lt("learn.stuck"), promptNext, "chip ts-stuck"), ...focus ? [] : extra, primary(lt("learn.reveal"), () => go("check")));
		} else if (phase === "check") {
			const total = (/* @__PURE__ */ new Set([...helped, ...missed])).size;
			let all = 0;
			for (let a = range[0]; a <= range[1]; a++) all += words[a - 1].length;
			const verdict = total === 0 ? 2 : total <= Math.max(2, Math.round(all * .05)) ? 1 : 0;
			const outcome = (v) => ({
				mode: "lesson",
				ref: `${s}:${range[0]}-${range[1]}`,
				words: all,
				said,
				skipped: skip,
				wrong: wrongS,
				unclear: unclearS,
				missed,
				helped: helped.size,
				verdict: v
			});
			const pick = (k, label, on) => {
				const go = () => {
					sendFollowStat(outcome(k));
					on(el);
				};
				const el = k === verdict ? primary(label, go) : b(label, go);
				return el;
			};
			const ab = h("div", { class: "ts-ab" }, recUrl ? h("button", {
				class: "chip",
				onclick: () => playMine()
			}, "▶ ", lt("learn.playMine")) : "", h("button", {
				class: "chip",
				onclick: () => {
					mine.pause();
					listen();
				}
			}, "▶ ", lt("learn.playSheikh")), simCount ? h("button", {
				class: "chip ts-simbtn",
				onclick: () => void similarSheet(s, range[0], range[1])
			}, lt("learn.simN", { n: simCount })) : "", followUse() ? h("button", {
				class: "chip ts-misheard",
				onclick: () => reportFollow(outcome())
			}, lt("learn.followReport")) : "");
			actions.replaceChildren(h("p", { class: "ls-hint" }, lt("learn.tapMissed")), h("p", { class: "ls-hint ts-sum" }, total ? lt("learn.slipsN", { n: total }) : lt("learn.noSlips")), skip.size ? h("p", { class: "ls-hint muted small" }, lt("learn.skippedN", { n: skip.size })) : "", hkS.size ? h("p", { class: "ls-hint muted small" }, lt("learn.harakahN", { n: hkS.size })) : "", hkS.size && jar.size && helpChoice() === null && !kidsOn() ? helpCard(() => paintActions()) : "", ab, pick(0, lt("learn.notYet"), () => {
				keepWeak();
				if (step !== "new") {
					const ps = [];
					for (let x = range[0]; x <= range[1]; x++) ps.push(mushaf.pageOf(s, x));
					recordPages(ps, 0);
				}
				if (quick) {
					toast(lt("learn.quickNotYet"));
					const n = nextQuick(s);
					location.replace(n ? `#/learn/${n}/tasmi` : "#/learn");
					return;
				}
				level = Math.max(0, level - 1);
				go(step === "new" ? "practice" : "memory");
			}), pick(1, lt("learn.someSlips"), (el) => {
				keepWeak();
				pass(false, el);
			}), pick(2, lt("learn.hadIt"), (el) => {
				keepWeak();
				pass(true, el);
			}));
		} else actions.replaceChildren();
	}
	/** "Stuck? Next word": the first hidden word in reading order, shown for good; a slip. */
	function promptNext() {
		for (let a = range[0]; a <= range[1]; a++) for (let i = 0; i < words[a - 1].length; i++) {
			const k = `${a}:${i}`;
			if (!hiddenWord(a, i)) continue;
			shown.add(k);
			helped.add(k);
			refreshHidden();
			const el = wordEls.get(k);
			el?.classList.add("peek");
			el?.scrollIntoView({
				block: "center",
				behavior: "smooth"
			});
			haptic(10);
			paintActions();
			return;
		}
	}
	async function toggleFollow() {
		if (follower) {
			stopFollow();
			paintActions();
			return;
		}
		if (rec.on) await stopRec();
		if (!localStorage.getItem(harakatOn ? "followNotedS" : "followNoted")) {
			toast(lt(harakatOn ? "learn.followNoteServer" : "learn.followNote"));
			try {
				localStorage.setItem(harakatOn ? "followNotedS" : "followNoted", "1");
			} catch {}
		}
		stopAll();
		const list = [];
		for (let a = range[0]; a <= range[1]; a++) words[a - 1].forEach((text, i) => list.push({
			key: `${a}:${i}`,
			text
		}));
		fw = followWords(list);
		fwText = new Map(list.map((x) => [x.key, x.text]));
		fBase = fw.findIndex((w) => {
			const [a, i] = w.key.split(":").map(Number);
			return hiddenWord(a, i);
		});
		if (fBase < 0) fBase = fw.length;
		const f = await startFollow({
			heard: (text, final) => heard(text, final),
			hints: () => hintsFrom(fw, fBase),
			ahead: () => fw.slice(fBase).map((w) => fwText.get(w.key) ?? ""),
			checked: (r, pcm) => {
				hkNext = r.flags.map((i) => fw[fBase + i]?.key).filter((k) => !!k);
				const base = fBase;
				jar.take(pcm, r, (i) => {
					const w = fw[base + i];
					if (!w) return null;
					const a = +w.key.split(":")[0];
					return {
						key: w.key,
						s,
						a,
						text: fwText.get(w.key) ?? ""
					};
				});
			},
			ended: (why) => {
				follower = null;
				if (why === "denied") toast(lt("learn.followDenied"));
				else if (why === "limit") toast(lt("learn.followLimit"));
				else if (why === "failed") {
					const f = followFailKey();
					toast(lt(f.key, { code: f.code }));
					canFollow = false;
				} else if (why === "quiet") toast(lt("learn.followQuiet"));
				if (phase === "memory") paintActions();
			}
		});
		if (!f) {
			toast(lt("learn.followFailed"));
			return;
		}
		follower = f;
		haptic(10);
		paintActions();
	}
	function stopFollow() {
		const f = follower;
		follower = null;
		f?.stop();
		for (const k of sayP) said.add(k);
		for (const k of skipP) skip.add(k);
		for (const k of wrongP) wrongS.add(k);
		for (const k of unclearP) unclearS.add(k);
		sayP = /* @__PURE__ */ new Set();
		skipP = /* @__PURE__ */ new Set();
		wrongP = /* @__PURE__ */ new Set();
		unclearP = /* @__PURE__ */ new Set();
	}
	let lastSaid = "", lastSig = "";
	function heard(text, final) {
		if (!follower || phase !== "memory") return;
		const r = follow(fw, fBase, text);
		const touched = /* @__PURE__ */ new Set([
			...sayP,
			...skipP,
			...unclearP
		]);
		unclearP = new Set(r.unclear.map((x) => fw[x].key));
		sayP = /* @__PURE__ */ new Set([...r.said.map((x) => fw[x].key), ...unclearP]);
		wrongP = new Set(r.wrong.map((x) => fw[x].key));
		skipP = /* @__PURE__ */ new Set([...r.skipped.map((x) => fw[x].key), ...wrongP]);
		for (const x of r.again) {
			const k = fw[x].key;
			if (skip.has(k) || wrongS.has(k) || unclearS.has(k)) {
				skip.delete(k);
				wrongS.delete(k);
				unclearS.delete(k);
				said.add(k);
				touched.add(k);
			}
		}
		if (final) {
			for (const k of sayP) said.add(k);
			for (const k of skipP) skip.add(k);
			for (const k of wrongP) wrongS.add(k);
			if (unclearP.size && Date.now() - louderAt > 25e3) {
				louderAt = Date.now();
				toast(lt("learn.followLouder"));
			}
			for (const k of unclearP) unclearS.add(k);
			for (const k of hkNext) {
				said.add(k);
				skip.add(k);
				wrongS.add(k);
				hkS.add(k);
			}
			sayP = /* @__PURE__ */ new Set();
			skipP = /* @__PURE__ */ new Set();
			wrongP = /* @__PURE__ */ new Set();
			unclearP = /* @__PURE__ */ new Set();
			fBase = r.cursor;
		}
		for (const k of hkNext) touched.add(k);
		hkNext = [];
		for (const k of [
			...sayP,
			...skipP,
			...r.said.map((x) => fw[x].key),
			...r.skipped.map((x) => fw[x].key),
			...r.wrong.map((x) => fw[x].key),
			...r.unclear.map((x) => fw[x].key)
		]) touched.add(k);
		refreshKeys(touched);
		const at = r.said.length ? fw[r.said[r.said.length - 1]].key : "";
		if (at && at !== lastSaid) {
			lastSaid = at;
			const el = wordEls.get(at);
			if (el) {
				el.classList.add("pop");
				const rc = el.getBoundingClientRect(), tc = textEl.getBoundingClientRect();
				if (rc.bottom > tc.bottom - 40 || rc.top < tc.top) el.scrollIntoView({
					block: "center",
					behavior: "smooth"
				});
			}
		}
		const sig = `${skip.size + skipP.size > 0}|${(/* @__PURE__ */ new Set([
			...helped,
			...skip,
			...skipP
		])).size}`;
		if (sig !== lastSig) {
			lastSig = sig;
			paintActions();
		}
		if (r.cursor >= fw.length) {
			stopFollow();
			toast(lt("learn.followEnd"));
			haptic(20);
			window.setTimeout(() => {
				if (phase === "memory") go("check");
			}, 900);
		}
	}
	async function toggleRec() {
		if (rec.on) {
			await stopRec();
			paintActions();
			return;
		}
		const why = await rec.start();
		if (why) {
			toast(lt(why === "denied" ? "learn.followDenied" : why === "busy" ? "learn.micBusy" : "learn.noMic"));
			return;
		}
		haptic(10);
		paintActions();
	}
	async function stopRec() {
		if (!rec.on) return;
		const blob = await rec.stop();
		if (!blob) return;
		if (recUrl) URL.revokeObjectURL(recUrl);
		recUrl = URL.createObjectURL(blob);
		keepRecording(recKey(s, range[0], range[1]), blob);
	}
	function playMine() {
		stopAll();
		if (!recUrl) return;
		mine.src = recUrl;
		mine.play().catch(() => {});
	}
	/** Missed and prompted words come back with a hint; weak words recited cleanly move towards leaving. */
	function keepWeak() {
		jar.share(missed);
		const bad = /* @__PURE__ */ new Set([...helped, ...missed]);
		for (const k of bad) {
			const [a, i] = k.split(":").map(Number);
			markWeak(s, a, i);
		}
		for (const k of weak) if (!bad.has(k)) {
			const [a, i] = k.split(":").map(Number);
			markStrong(s, a, i);
		}
	}
	function go(p) {
		stopAll();
		if (follower) stopFollow();
		mine.pause();
		if (p !== "memory" && rec.on) stopRec().then(() => {
			if (phase === "check") paintActions();
		});
		if (p === "memory" && phase !== "check") {
			helped.clear();
			shown.clear();
			missed.clear();
			jar.clear();
			said.clear();
			skip.clear();
			wrongS.clear();
			hkS.clear();
			unclearS.clear();
			sayP = /* @__PURE__ */ new Set();
			skipP = /* @__PURE__ */ new Set();
			wrongP = /* @__PURE__ */ new Set();
			unclearP = /* @__PURE__ */ new Set();
			lastSaid = "";
			resetFollowUse();
			weak = new Set(weakWords(s, range[0], range[1]).map(([a, i]) => `${a}:${i}`));
			if (recUrl) {
				URL.revokeObjectURL(recUrl);
				recUrl = "";
			}
			recording(recKey(s, range[0], range[1])).then((b) => {
				if (b && !recUrl && phase !== "memory") {
					recUrl = URL.createObjectURL(b);
					paintActions();
				}
			});
		}
		if (p === "check") {
			missed.clear();
			for (const k of skip) missed.add(k);
		}
		phase = p;
		pop.hidden = true;
		peeked.clear();
		kindEl = p === "meaning" ? meaningCards(kindCtx()) : p === "drill" ? practice ? drills(kindCtx(), (n) => void practiceDone(n)) : drills(kindCtx(), (n) => {
			drillMissed = n;
			go("memory");
		}, drillLamps()) : null;
		if (root.classList.contains("ls-focus") && !reduced()) textEl.animate([{
			opacity: .25,
			filter: "blur(2px)"
		}, {
			opacity: 1,
			filter: "blur(0)"
		}], {
			duration: 420,
			easing: "ease-out"
		});
		textEl.scrollTop = 0;
		if ((p === "memory" || p === "check") && !pageView()) textEl.scrollTop = 0;
		paintText();
		paintActions();
		status.textContent = p === "memory" ? lt("learn.reciteNow") : "";
		root.classList.toggle("ls-memory", p === "memory");
		root.classList.toggle("ls-check", p === "check");
		root.classList.toggle("ls-meaning", p === "meaning");
		if (p !== "memory") memExtras.replaceChildren();
	}
	let drillMissed = -1;
	function drillLamps() {
		return {
			row: lampRow("ls-lamps"),
			wrong: dimLamp,
			rest: (resume) => lampsOut({
				surah: s,
				resume,
				recite: () => go("memory"),
				review: reviewHere
			})
		};
	}
	/** Earning a lamp back on this very surah: what was learned, from memory (then on to the new ayat again). */
	function reviewHere(x) {
		if (x !== s) {
			location.hash = `#/learn/${x}/review`;
			return;
		}
		const tr = tree(s);
		step = tr.full ? "water" : "link";
		range = tr.full ? [1, m.ayahs] : [1, tr.learned];
		reviewFirst = !tr.full;
		practising = true;
		startStep();
	}
	function rest() {
		stopAll();
		for (const el of [
			phaseEl,
			textEl.parentElement,
			actions,
			tools
		]) el.hidden = true;
		status.textContent = "";
		doneEl.hidden = false;
		paintHead();
		doneEl.replaceChildren(lampsOut({
			surah: s,
			resume: startStep,
			review: reviewHere,
			back: true
		}));
	}
	let t0 = performance.now(), away = 0, hidAt = 0;
	const spent = () => performance.now() - t0 - away - (hidAt ? performance.now() - hidAt : 0);
	function startStep() {
		if (step === "new" && lamps().n === 0) {
			rest();
			return;
		}
		doneEl.hidden = true;
		t0 = performance.now();
		away = 0;
		hidAt = document.hidden ? t0 : 0;
		drillMissed = -1;
		for (const el of [
			phaseEl,
			textEl.parentElement,
			actions,
			tools
		]) el.hidden = false;
		level = 0;
		simCount = 0;
		similarIn(s, range[0], range[1]).then((l) => {
			simCount = l.length;
			if (phase === "check") paintActions();
		});
		paintHead();
		go(practice ? "drill" : step === "new" ? "meaning" : "memory");
	}
	let audios = null;
	let blobUrl = "";
	let playing = false;
	let run = 0;
	let raf = 0;
	let turnTimer = 0;
	const audio = new Audio();
	audio.preload = "auto";
	audio.preservesPitch = true;
	async function ensureAudio() {
		if (audios) return true;
		const reciter = timedReciterById(learnReciter());
		status.textContent = t("common.loading");
		playBtn.replaceChildren(h("span", { class: "spinner" }));
		try {
			let src;
			let q;
			if (s >= 78) {
				const { kidsRecitation } = await __vitePreload(async () => {
					const { kidsRecitation } = await import("./kidsAudio-C63TPNtV.js");
					return { kidsRecitation };
				}, __vite__mapDeps([17,18,19,20,21,22,4,23]), import.meta.url);
				const r = await kidsRecitation(reciter.id, s);
				if (blobUrl) URL.revokeObjectURL(blobUrl);
				blobUrl = r.src;
				src = r.src;
				q = r.qdc;
			} else {
				const { qdcSurah } = await __vitePreload(async () => {
					const { qdcSurah } = await import("./qdc-DFx2Vg1n.js");
					return { qdcSurah };
				}, __vite__mapDeps([24,23,21,22,4]), import.meta.url);
				q = await qdcSurah(reciter.id, s);
				src = q.audioUrl;
			}
			audios = words.map((ws, i) => {
				const v = q.timings.get(`${s}:${i + 1}`);
				const fallback = {
					src: everyayahUrl(reciter, s, i + 1),
					from: 0,
					to: Infinity,
					words: null,
					heard: ws.map(() => false)
				};
				if (!v || !(v.timestamp_to > v.timestamp_from)) return fallback;
				const spans = parseSpans(wordMap[`${s}:${i + 1}`]);
				const wt = wordTimings(ws.length, v, spans);
				const heard = new Array(ws.length).fill(false);
				for (const [p] of validSegments(v.segments, spans ? spans.length : ws.length)) {
					const [f, l] = spans ? spans[p - 1] : [p - 1, p - 1];
					for (let w = f; w <= l; w++) heard[w] = true;
				}
				if (ws.length === 1 && wt) heard[0] = true;
				const to = v.timestamp_to / 1e3;
				return {
					src,
					from: v.timestamp_from / 1e3,
					to: i === words.length - 1 && wt ? Math.min(to, wt.last + .8) : to,
					words: wt,
					heard: wt ? heard : heard.fill(false)
				};
			});
			status.textContent = "";
			return true;
		} catch (e) {
			console.warn("Lesson recitation failed", e);
			status.textContent = navigator.onLine ? t("kids.playFailed") : t("kids.needsInternet");
			return false;
		} finally {
			paintPlay();
		}
	}
	function paintPlay() {
		playBtn.replaceChildren(icon(playing ? "pause" : "play", 26));
		playBtn.setAttribute("aria-label", playing ? lt("learn.pause") : lt("learn.listen"));
	}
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
		if (Math.abs(audio.currentTime - at) > .12) audio.currentTime = at;
	}
	/** Plays one span (an ayah or a word); resolves when it ends, or false when stopped. */
	function playSpan(my, x, from, to, light, wordOnly = false) {
		return new Promise((resolve) => {
			let stillT = -1, stillAt = performance.now();
			const finish = (ok) => {
				cancelAnimationFrame(raf);
				audio.removeEventListener("ended", onEnd);
				resolve(ok);
			};
			const onEnd = () => finish(my === run);
			const follow = () => {
				if (my !== run) {
					finish(false);
					return;
				}
				raf = requestAnimationFrame(follow);
				const tm = audio.currentTime;
				if (x.words && !wordOnly) {
					let w = null;
					for (const [i, a, b] of x.words.seq) if (a <= tm && tm < b) w = i;
					light(w);
				}
				const now = performance.now();
				if (tm !== stillT || audio.seeking) {
					stillT = tm;
					stillAt = now;
				}
				const lastEnd = x.words && !wordOnly ? x.words.last : to;
				const atEnd = Number.isFinite(audio.duration) && tm >= audio.duration - .05;
				if (tm >= to || atEnd || now - stillAt > 1500 && tm >= lastEnd - 1 || now - stillAt > 8e3) finish(true);
			};
			audio.addEventListener("ended", onEnd);
			(async () => {
				try {
					await seek(x.src, from);
					if (my !== run) {
						finish(false);
						return;
					}
					audio.playbackRate = speed();
					if (audio.paused) await audio.play();
					raf = requestAnimationFrame(follow);
				} catch (e) {
					if (e.name !== "AbortError") status.textContent = navigator.onLine ? t("kids.playFailed") : t("kids.needsInternet");
					finish(false);
				}
			})();
		});
	}
	let lit = null;
	const lightWord = (a) => (w) => {
		const el = w === null ? null : wordEls.get(`${a}:${w}`) ?? null;
		if (el === lit) return;
		lit?.classList.remove("on");
		lit = el;
		if (el) {
			el.classList.add("on");
			const r = el.getBoundingClientRect(), box = (pageView() ? textEl.parentElement : textEl).getBoundingClientRect();
			if (r.top < box.top + 8 || r.bottom > box.bottom - 8) el.scrollIntoView({
				block: "center",
				behavior: "smooth"
			});
		}
	};
	/** Listens to the range: `rounds` times, with a turn to repeat after each round in the Listen phase. */
	async function listen(rounds = false) {
		if (!await ensureAudio()) return;
		const my = ++run;
		playing = true;
		paintPlay();
		paintActions();
		pop.hidden = true;
		const total = rounds && phase === "listen" ? reps() : 1;
		for (let r = 1; r <= total; r++) {
			status.textContent = total > 1 ? lt("learn.round", {
				r,
				n: total
			}) : "";
			for (let a = range[0]; a <= range[1]; a++) {
				const x = audios[a - 1];
				const ok = await playSpan(my, x, x.from, x.to, lightWord(a));
				lightWord(a)(null);
				if (!ok || my !== run) return;
			}
			if (rounds && phase === "listen") {
				audio.pause();
				let len = 0;
				for (let a = range[0]; a <= range[1]; a++) {
					const x = audios[a - 1];
					len += Number.isFinite(x.to) ? x.to - x.from : 6;
				}
				len /= speed();
				status.textContent = t("kids.yourTurn");
				root.classList.add("ls-your-turn");
				ring.style.setProperty("--turn", `${len + TURN_EXTRA}s`);
				const done = await new Promise((res) => {
					turnTimer = window.setTimeout(() => res(my === run), (len + TURN_EXTRA) * 1e3);
				});
				root.classList.remove("ls-your-turn");
				if (!done || my !== run) return;
			}
		}
		audio.pause();
		playing = false;
		paintPlay();
		status.textContent = "";
		if (rounds && phase === "listen") go("practice");
		else paintActions();
	}
	function stopAll() {
		run++;
		clearTimeout(turnTimer);
		cancelAnimationFrame(raf);
		audio.pause();
		playing = false;
		root.classList.remove("ls-your-turn");
		lit?.classList.remove("on");
		lit = null;
		paintPlay();
		status.textContent = "";
	}
	/** Quran.com word meanings of the API positions inside display word i. */
	function meaningOf(a, i) {
		const list = (meanings[a - 1] ?? "").split("|");
		const spans = parseSpans(wordMap[`${s}:${a}`]);
		if (!spans) return list[i] ?? "";
		return spans.map(([f, l], p) => i >= f && i <= l ? list[p] : "").filter(Boolean).join(" ");
	}
	/** A word's own sound, where the reciter's timings cover it (rule 8). */
	async function sayWord(a, i) {
		if (!await ensureAudio()) return;
		const x = audios[a - 1];
		if (!x.words || !x.heard[i]) return;
		stopAll();
		const my = run;
		lightWord(a)(i);
		await playSpan(my, x, x.words.start[i], x.words.end[i] + .06, () => {}, true);
		if (my === run) audio.pause();
		lightWord(a)(null);
	}
	const kindCtx = () => ({
		s,
		range,
		words,
		trans,
		tr: {
			lang: tInfo.lang,
			dir: tInfo.dir,
			name: tInfo.translator
		},
		meaningOf,
		sayWord,
		refOf: (a, b) => uiRef(m, a, b ?? a)
	});
	let peekTimer = 0;
	async function tapWord(a, i) {
		const el = wordEls.get(`${a}:${i}`);
		if (!el) return;
		if (phase === "check") {
			const k = `${a}:${i}`;
			if (missed.has(k)) missed.delete(k);
			else missed.add(k);
			haptic(6);
			refreshHidden();
			paintActions();
			return;
		}
		if (el.classList.contains("hid")) {
			peeked.add(`${a}:${i}`);
			if (phase === "memory") {
				helped.add(`${a}:${i}`);
				paintActions();
			}
			el.classList.remove("hid");
			el.classList.add("peek");
			haptic(6);
			clearTimeout(peekTimer);
			peekTimer = window.setTimeout(() => {
				peeked.delete(`${a}:${i}`);
				el.classList.remove("peek");
				refreshHidden();
			}, 1800);
			return;
		}
		const mean = meaningOf(a, i);
		pop.hidden = false;
		pop.replaceChildren(h("span", {
			class: "ls-pop-ar",
			lang: "ar",
			dir: "rtl"
		}, words[a - 1][i]), h("span", { class: "ls-pop-en" }, mean || lt("learn.noMeaning")), h("span", { class: "muted small" }, `${s}:${a} · ${lt("learn.wbwCredit")}`));
		await sayWord(a, i);
	}
	async function pass(smooth, from) {
		stopAll();
		const before = tree(s);
		const today = dayKey(/* @__PURE__ */ new Date());
		const ref0 = uiRef(m, range[0], range[1]);
		let moment = null;
		const flawless = step === "new" && drillMissed === 0 && smooth && helped.size === 0 && missed.size === 0;
		const earned = (practising || step === "water" || step === "whole" && !!before.full) && earnLamp();
		practising = false;
		const stats = [{
			text: lt(step === "new" ? "learn.timeLearn" : "learn.timeMemo", { t: spentLabel(spent()) }),
			icon: "time"
		}];
		if (flawless) {
			if (!free) markFlawless(s, range[1]);
			addFlawless();
			stats.push({
				text: lt("learn.flawless", { n: 10 }),
				icon: "flawless"
			});
		}
		if (earned) stats.push({
			text: lt("learn.lampEarned"),
			icon: "lamp"
		});
		if (pick && (free || step === "link")) {
			const n = range[1] - range[0] + 1;
			if (free) {
				addMemorised(n);
				claimGoal(`gl:m:${s}:${range[0]}-${range[1]}:${today}`, LIGHT.new);
			}
			moment = celebrate({
				kind: flawless ? "star" : "lantern",
				kicker: lt(free ? flawless ? "learn.flawlessKicker" : "learn.celNew" : "learn.celReview"),
				title: ref0,
				sub: lt(free ? "learn.celNewSub" : "learn.celLinkSub"),
				stats
			}, from, free ? LIGHT.new : 0);
		} else if (step === "new") {
			const n = range[1] - before.learned;
			learnTo(s, range[1]);
			if (n > 0) addMemorised(n);
			claimGoal(`gl:n:${s}:${range[1]}`, LIGHT.new);
			moment = celebrate({
				kind: flawless ? "star" : "lantern",
				kicker: lt(flawless ? "learn.flawlessKicker" : "learn.celNew"),
				title: ref0,
				sub: lt("learn.celNewSub"),
				stats
			}, from, LIGHT.new);
		} else if (step === "link") {
			const wasDry = thirsty(before);
			const fresh = range[1] > before.linked;
			linkTo(s, range[1]);
			const light = fresh ? LIGHT.link : wasDry ? LIGHT.water : 0;
			if (light) claimGoal(fresh ? `gl:l:${s}:${range[1]}` : `gl:wa:${s}:${today}`, light);
			moment = celebrate({
				kind: "lantern",
				kicker: lt(wasDry && !fresh ? "learn.celWater" : "learn.celLink"),
				title: ref0,
				sub: lt("learn.celLinkSub"),
				stats
			}, from, light);
		} else {
			const first = !before.full;
			const wasDry = thirsty(before);
			const hz = reciteWhole(s, m.ayahs, smooth);
			const tierName = (k) => lt(`learn.hz${k}`);
			if (first) {
				claimGoal(`gl:w:${s}`, LIGHT.whole);
				noteGrowth(s, -1);
				moment = celebrate({
					kind: "hifz",
					s,
					step: 0,
					kicker: lt("learn.celHeld"),
					title: surahName(m),
					sub: lt("learn.celHeldSub"),
					stats
				}, from, LIGHT.whole);
			} else if (hz && hz.to > hz.from) {
				const light = LIGHT.water + HIFZ_LIGHT[hz.to];
				claimGoal(`gl:hz:${s}:${hz.to}:${today}`, light);
				noteGrowth(s, hz.from);
				moment = celebrate({
					kind: "hifz",
					s,
					step: hz.to,
					from: hz.from,
					kicker: lt("learn.celClimb", { tier: tierName(hz.to) }),
					title: surahName(m),
					sub: lt("learn.celClimbSub"),
					stats
				}, from, light);
			} else {
				const light = wasDry ? LIGHT.water : 0;
				if (light) claimGoal(`gl:wa:${s}:${today}`, light);
				const sub = hz && hz.to < hz.from ? lt("learn.celDropped", { tier: tierName(hz.to) }) : lt(smooth ? "learn.celReviewSub" : "learn.celWaterSlips");
				moment = celebrate({
					kind: "lantern",
					kicker: lt("learn.celReview"),
					title: surahName(m),
					sub,
					stats
				}, from, light);
			}
		}
		addLesson();
		const covered = [];
		for (let x = range[0]; x <= range[1]; x++) covered.push(mushaf.pageOf(s, x));
		recordPages(covered, smooth ? 2 : 1);
		const after = tree(s);
		await moment;
		const was = step;
		if (was === "new" && range[0] > 1 && !free) {
			await plan("new");
			startStep();
			return;
		}
		if (was === "link" && reviewFirst) {
			reviewFirst = false;
			await plan("link");
			if (step === "new") {
				startStep();
				return;
			}
		}
		if (quick && was === "whole") {
			const n = nextQuick(s);
			if (n) {
				location.replace(`#/learn/${n}/tasmi`);
				return;
			}
			location.hash = "#/learn";
			return;
		}
		showDone(after, was);
	}
	/** Practice finished: a small chest once a day, a lamp back, then what to practise next. */
	async function practiceDone(wrong) {
		stopAll();
		const today = dayKey(/* @__PURE__ */ new Date());
		const light = goalClaimed(`pr:${today}`) ? 0 : PRACTICE_LIGHT;
		if (light) claimGoal(`pr:${today}`, light);
		const earned = earnLamp();
		const stats = [{
			text: lt("learn.timeLearn", { t: spentLabel(spent()) }),
			icon: "time"
		}];
		if (earned) stats.push({
			text: lt("learn.lampEarned"),
			icon: "lamp"
		});
		await celebrate({
			kind: wrong ? "lantern" : "star",
			kicker: fe("pr.done"),
			title: uiRef(m, range[0], range[1]),
			sub: fe(wrong ? "pr.doneSub" : "pr.doneClean"),
			stats
		}, actions.firstElementChild, light);
		for (const el of [
			phaseEl,
			textEl.parentElement,
			actions,
			tools
		]) el.hidden = true;
		status.textContent = "";
		doneEl.hidden = false;
		paintHead();
		const nx = practiceTarget(s);
		doneEl.replaceChildren(h("h2", {}, fe("pr.doneTitle")), h("p", { class: "muted" }, fe("pr.doneMore")), h("div", { class: "ls-done-actions" }, h("a", {
			class: nx ? "chip" : "primary brand-btn",
			href: "#/learn"
		}, lt("learn.backToPath")), nx ? h("a", {
			class: "primary brand-btn",
			href: nx.href
		}, fe(nx.kind === "page" ? "pr.nextPage" : "pr.nextWords", nx.kind === "page" ? { p: nx.p } : { name: surahName(meta[nx.s - 1]) })) : ""));
	}
	async function showDone(tr, was) {
		for (const el of [
			phaseEl,
			textEl.parentElement,
			actions,
			tools
		]) el.hidden = true;
		status.textContent = "";
		doneEl.hidden = false;
		paintHead();
		const next = tr.full ? null : nextChunk(tr.learned, m.ayahs, tr.chunk, typeof tr.chunk === "number" ? [] : await places());
		const label = tr.full ? null : next ? lt(next[0] === next[1] ? "learn.goAyah" : "learn.goAyat", {
			a: next[0],
			b: next[1]
		}) : lt("learn.goWhole");
		doneEl.replaceChildren(hifzBadge(s, hifzAt(tr)?.tier ?? 0, 132, tr.full ? "" : "locked"), h("h2", {}, lt(tr.full ? was === "whole" ? "learn.doneHeld" : "learn.doneReviewed" : "learn.doneToday")), h("p", { class: "muted" }, tr.full ? lt("learn.doneHeldSub") : lt("learn.doneSub", {
			n: tr.learned,
			of: m.ayahs
		})), h("div", { class: "ls-done-actions" }, h("a", {
			class: label ? "chip" : "primary brand-btn",
			href: "#/learn"
		}, lt("learn.backToPath")), label ? h("button", {
			class: "primary brand-btn",
			onclick: () => void plan().then(startStep)
		}, lt("learn.moreToday", { what: label })) : ""));
	}
	const onKey = (e) => {
		if (e.key === " " && !(e.target instanceof HTMLButtonElement) && !(e.target instanceof HTMLSelectElement)) {
			e.preventDefault();
			if (playing) stopAll();
			else listen(phase === "listen");
		}
		if (e.key === "Escape") pop.hidden = true;
	};
	document.addEventListener("keydown", onKey);
	const onHide = () => {
		if (document.hidden) {
			stopAll();
			if (!hidAt) hidAt = performance.now();
		} else if (hidAt) {
			away += performance.now() - hidAt;
			hidAt = 0;
		}
	};
	document.addEventListener("visibilitychange", onHide);
	paintChips();
	paintPlay();
	startStep();
	if (tree(s).learned === 0 && step === "new") toast(lt("learn.firstLesson"));
	return () => {
		stopAll();
		if (follower) stopFollow();
		rec.stop();
		mine.pause();
		if (recUrl) URL.revokeObjectURL(recUrl);
		audio.removeAttribute("src");
		audio.load();
		if (blobUrl) URL.revokeObjectURL(blobUrl);
		document.removeEventListener("keydown", onKey);
		document.removeEventListener("visibilitychange", onHide);
	};
}
//#endregion
export { showLesson };
