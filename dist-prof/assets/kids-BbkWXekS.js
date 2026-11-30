const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./family-COyZjJNx.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./dom-DKhyu8gd.js","./quran-B448pIRj.js","./translations-B1_eCan4.js","./prefs-Dousdwez.js","./auth-DVcxtb_2.js","./config-CTbKjme1.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./dist-5ubE-ycm.js","./kids-BhSadXWQ.js","./circles-BVRDJbsT.js","./family-CUAwtMO1.js","./project-BiaM4G74.js","./limits-Cbdo3l4-.js","./project-DP3A0QDy.js","./keptAudio-CKcDH_Fk.js","./audioCache-GWY9_ULC.js","./db-DtrGoKOh.js","./reciters-CcksF1jw.js","./moods-A3dQiS_c.js","./moods-BsV8bdyk.js","./drafts-CmmAAUTq.js","./drafts-BJH7ZU4O.js","./family-BL3t9sBX.js","./auth-Bz6Wbz7k.js"])))=>i.map(i=>d[i]);
import { _ as t, f as locale, g as surahName } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, u as toast } from "./dom-DKhyu8gd.js";
import { d as reelReciter, r as lastRead, u as reelLook } from "./prefs-Dousdwez.js";
import { t as loadMeta } from "./quran-B448pIRj.js";
import { c as kidsSettings, d as setKidsSettings, f as setLearned, i as grantPass, l as learned, n as cleanName, s as kidsSetUp, t as KIDS_SURAHS, u as setKidsOn } from "./kids-BhSadXWQ.js";
import { n as keptCount, t as keepAllOffline } from "./kidsAudio-mcnLHdNA.js";
import { c as reciterById, d as reciterPickerLabel, p as timedReciterById, r as TIMED_RECITERS } from "./reciters-CcksF1jw.js";
import { t as reducedMotion } from "./support-BsrACvQ_.js";
//#region src/data/kidsPath.ts
function kidsPathState(learned, bloomSurah) {
	const surahs = KIDS_SURAHS;
	const lit = surahs.map((n) => !!learned[n]);
	const next = lit.indexOf(false);
	const bloom = bloomSurah && learned[bloomSurah] ? surahs.indexOf(bloomSurah) : -1;
	return {
		surahs,
		lit,
		next,
		bloom,
		focus: bloom >= 0 ? bloom : next >= 0 ? next : surahs.length - 1
	};
}
/** The gentle wave of the path: stop i's sideways place, −1 … 1. */
var wave = (i) => Math.sin(i * .95);
var PATH_TOP = 64;
var pathPoint = (i) => ({
	x: 50 + 26 * wave(i),
	y: PATH_TOP + i * 112
});
var pathHeight = (count) => pathPoint(count - 1).y + 80;
/** The side away from the label (the label sits on the side with more room): −1 left, 1 right. */
var outerSide = (i) => wave(i) < 0 ? -1 : 1;
/** Remembers that a lantern was just lit, so the path can bloom it once when the child returns. */
function bloomNext(s) {
	try {
		sessionStorage.setItem("kidsBloom", String(s));
	} catch {}
}
function takeBloom() {
	try {
		const v = Number(sessionStorage.getItem("kidsBloom"));
		sessionStorage.removeItem("kidsBloom");
		return v;
	} catch {
		return 0;
	}
}
/**
* A learned surah's constellation: one star per ayah, ayah 1 in the middle and the rest spread
* outwards (a sunflower pattern, loosened), about one unit apart; each star joins the nearest star
* before it, so the lines grow outwards in ayah order like a constellation's. Same surah → same shape
* (seeded by the surah number). Units: 1 ≈ the distance between two neighbouring stars.
*/
function constellation(surah, ayahs) {
	let s = surah * 2654435761 >>> 0;
	const r = () => {
		s = s + 1831565813 >>> 0;
		let x = Math.imul(s ^ s >>> 15, 1 | s);
		x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x;
		return ((x ^ x >>> 14) >>> 0) / 4294967296;
	};
	const turn = r() * Math.PI * 2;
	const stars = [];
	const links = [];
	for (let k = 0; k < ayahs; k++) {
		const rad = .85 * Math.sqrt(k + .3), a = k * 2.39996 + turn;
		const p = {
			x: rad * Math.cos(a) + (r() - .5) * .5,
			y: rad * Math.sin(a) + (r() - .5) * .5
		};
		let best = -1, bd = Infinity;
		for (let j = 0; j < k; j++) {
			const d = (stars[j].x - p.x) ** 2 + (stars[j].y - p.y) ** 2;
			if (d < bd) {
				bd = d;
				best = j;
			}
		}
		if (best >= 0) links.push([best, k]);
		stars.push(p);
	}
	return {
		stars,
		links
	};
}
//#endregion
//#region src/ui/kidsNoor.ts
var TRAIL = 4;
var GLIDE_MS = 3200;
function kidsNoor(extra = "") {
	const core = h("span", { class: "kids-noor-core" });
	const halo = h("span", { class: "kids-noor-halo" });
	const trail = Array.from({ length: TRAIL }, (_, i) => h("span", {
		class: "kids-noor-trail",
		style: `--k:${i + 1}`
	}));
	const el = h("div", {
		class: `kids-noor m-rest${extra ? ` ${extra}` : ""}`,
		"aria-hidden": "true"
	}, ...trail, halo, core);
	let mood = "rest";
	let brightT = 0, glideT = 0, fadeT = 0;
	const set = (x, y) => {
		el.style.setProperty("--nx", x);
		el.style.setProperty("--ny", y);
	};
	return {
		el,
		/** Rest at (x, y) (CSS lengths in the parent); `glide` = travel there slowly with the trail. */
		place(x, y, glide = false) {
			clearTimeout(glideT);
			clearTimeout(fadeT);
			if (!glide) {
				el.classList.add("still");
				set(x, y);
				el.offsetWidth;
				el.classList.remove("still");
				return;
			}
			if (reducedMotion()) {
				el.classList.add("away");
				fadeT = window.setTimeout(() => {
					el.classList.add("still");
					set(x, y);
					el.offsetWidth;
					el.classList.remove("still", "away");
				}, 900);
				return;
			}
			el.classList.add("gliding");
			set(x, y);
			glideT = window.setTimeout(() => el.classList.remove("gliding"), 3800);
		},
		mood(m) {
			if (m === mood) return;
			el.classList.remove(`m-${mood}`);
			mood = m;
			el.classList.add(`m-${m}`);
		},
		/** A soft swell as a word starts (listening). */
		pulse() {
			if (reducedMotion() || typeof core.animate !== "function") return;
			core.animate([
				{
					opacity: .8,
					transform: "translate(-50%, -50%) scale(1)"
				},
				{
					opacity: 1,
					transform: "translate(-50%, -50%) scale(1.18)",
					offset: .35
				},
				{
					opacity: .8,
					transform: "translate(-50%, -50%) scale(1)"
				}
			], {
				duration: 650,
				easing: "ease-in-out"
			});
			halo.animate([
				{ opacity: .7 },
				{
					opacity: 1,
					offset: .35
				},
				{ opacity: .7 }
			], {
				duration: 650,
				easing: "ease-in-out"
			});
		},
		/** Brighter and warmer for ~2 s (a lantern lit), then it settles. */
		brighten() {
			clearTimeout(brightT);
			el.classList.add("bright");
			brightT = window.setTimeout(() => el.classList.remove("bright"), 2e3);
		},
		dispose() {
			clearTimeout(brightT);
			clearTimeout(glideT);
			clearTimeout(fadeT);
			el.remove();
		}
	};
}
var NOOR_GLIDE_MS = GLIDE_MS;
//#endregion
//#region src/ui/kidsGate.ts
var rnd = () => 11 + Math.floor(Math.random() * 9);
function parentGate(purpose = t("kids.grownUps")) {
	return new Promise((resolve) => {
		let a = rnd();
		let b = rnd();
		let ok = false;
		const q = h("p", {
			class: "gate-q",
			"aria-live": "polite",
			dir: "ltr"
		});
		const note = h("p", {
			class: "gate-note muted small",
			"aria-live": "polite"
		});
		const input = h("input", {
			class: "gate-input",
			type: "text",
			inputMode: "numeric",
			autocomplete: "off",
			"aria-label": t("gate.answer"),
			maxLength: 3
		});
		const ask = () => {
			q.textContent = `${a} + ${b} = ?`;
			input.value = "";
		};
		const d = h("dialog", { class: "sheet gate" }, h("h2", {}, purpose), h("p", { class: "muted small" }, t("gate.ask")), q, h("form", {
			class: "gate-form",
			onsubmit: (e) => {
				e.preventDefault();
				if (Number(input.value.trim()) === a + b) {
					ok = true;
					d.close();
					return;
				}
				a = rnd();
				b = rnd();
				note.textContent = t("gate.wrong");
				ask();
				input.focus();
			}
		}, input, h("button", {
			class: "primary",
			type: "submit"
		}, t("gate.continue"))), note, h("button", {
			class: "link-btn",
			onclick: () => d.close()
		}, t("common.cancel")));
		ask();
		d.addEventListener("close", () => {
			d.remove();
			resolve(ok);
		});
		document.body.append(d);
		d.showModal();
		input.focus();
	});
}
//#endregion
//#region src/ui/kids.ts
var lockIcon = () => {
	const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
	s.setAttribute("viewBox", "0 0 24 24");
	s.setAttribute("aria-hidden", "true");
	s.innerHTML = "<rect x=\"5\" y=\"11\" width=\"14\" height=\"9\" rx=\"2.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"/><path d=\"M8.5 11V8a3.5 3.5 0 0 1 7 0v3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"/>";
	return s;
};
/** The parent button in the corner of every Kids screen. */
var parentButton = () => h("button", {
	class: "kids-parent",
	"aria-label": t("kids.grownUps"),
	onclick: () => void openParent()
}, lockIcon());
/** ☰ → Kids space: the first time a short setup for the parent, then the space opens. */
function openKidsSpace() {
	document.querySelectorAll("dialog[open]").forEach((x) => x.close());
	if (kidsSetUp()) return enter();
	const name = h("input", {
		class: "kids-name-input",
		type: "text",
		maxLength: 24,
		placeholder: t("kids.nameOptional"),
		autocomplete: "off",
		"aria-label": t("kids.childName")
	});
	const d = h("dialog", { class: "sheet bottom kids-setup" }, h("div", { class: "sheet-head" }, h("h2", {}, t("menu.kids")), h("button", {
		class: "icon-btn",
		"aria-label": t("common.close"),
		onclick: () => d.close()
	}, "✕")), h("p", {}, t("kids.intro")), h("p", { class: "muted small" }, t("kids.gateNote")), h("label", { class: "kids-field" }, h("span", {}, t("kids.nameNote")), name), h("button", {
		class: "primary wide",
		onclick: () => {
			setKidsSettings({ name: name.value });
			d.close();
			enter();
		}
	}, t("kids.open")));
	d.addEventListener("close", () => d.remove());
	document.body.append(d);
	d.showModal();
}
function enter() {
	setKidsOn(true);
	location.hash = "#/kids";
}
/** The parent sheet (after the gate): name, reading options, leaving the space. */
async function openParent() {
	if (!await parentGate()) return;
	const k = kidsSettings();
	const name = h("input", {
		class: "kids-name-input",
		type: "text",
		maxLength: 24,
		value: k.name,
		autocomplete: "off",
		"aria-label": "Child's name"
	});
	const toggle = (label, on, set) => {
		const b = h("button", {
			class: `chip${on ? " on" : ""}`,
			"aria-pressed": String(on),
			onclick: () => {
				on = !on;
				b.classList.toggle("on", on);
				b.setAttribute("aria-pressed", String(on));
				set(on);
			}
		}, label);
		return b;
	};
	const current = kidsReciter();
	const order = [...TIMED_RECITERS.filter((r) => r.id === 12), ...TIMED_RECITERS.filter((r) => r.id !== 12)];
	const reciterSelect = h("select", {
		class: "kids-name-input",
		onchange: () => {
			setKidsSettings({ reciter: Number(reciterSelect.value) });
			paintOffline();
		}
	}, ...order.map((r) => h("option", {
		value: String(r.id),
		selected: r.id === current
	}, `${reciterPickerLabel(r)}${r.id === 12 ? t("kids.slowForLearning") : ""}`)));
	const offline = h("div", { class: "kids-offline" });
	const paintOffline = () => {
		const id = kidsReciter();
		const kept = keptCount(id);
		offline.replaceChildren(h("p", { class: "muted small" }, kept >= KIDS_SURAHS.length ? t("kids.keptAll", {
			n: KIDS_SURAHS.length,
			reciter: reciterById(id).short
		}) : t("kids.kept", {
			kept,
			n: KIDS_SURAHS.length,
			reciter: reciterById(id).short
		})));
		if (kept < KIDS_SURAHS.length) offline.append(h("button", {
			class: "chip",
			onclick: async (e) => {
				const b = e.currentTarget;
				b.disabled = true;
				const failed = await keepAllOffline(id, (n, total) => {
					b.textContent = t("kids.downloading", {
						n,
						total
					});
				});
				toast(failed ? t("kids.downloadFailed", { n: failed }) : t("kids.downloadDone"));
				paintOffline();
			}
		}, t("kids.keepAll")));
	};
	paintOffline();
	const meta = await loadMeta();
	const learnedList = h("div", { class: "chips" });
	const paintLearned = () => {
		const lit = learned();
		const list = KIDS_SURAHS.filter((n) => lit[n]);
		learnedList.replaceChildren(...list.length ? list.map((n) => h("button", {
			class: "chip",
			onclick: () => {
				setLearned(n, false);
				unshare(n);
				paintLearned();
				window.dispatchEvent(new HashChangeEvent("hashchange"));
			}
		}, `${surahName(meta[n - 1])} ✕`)) : [h("span", { class: "muted small" }, t("kids.noneLearned"))]);
	};
	paintLearned();
	const familyBox = h("div", {});
	__vitePreload(() => import("./family-COyZjJNx.js").then((m) => familyBox.replaceChildren(m.familyLinkSection())), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14]), import.meta.url);
	const d = h("dialog", { class: "sheet bottom kids-parent-sheet" }, h("div", { class: "sheet-head" }, h("h2", {}, t("kids.grownUps")), h("button", {
		class: "icon-btn",
		"aria-label": t("common.close"),
		onclick: () => d.close()
	}, "✕")), h("label", { class: "kids-field" }, h("span", {}, t("kids.childName")), name), h("div", { class: "kids-field" }, h("span", {}, t("kids.show")), h("div", { class: "chips" }, toggle(t("kids.translation"), k.translation, (v) => setKidsSettings({ translation: v })))), h("div", { class: "kids-field" }, h("span", {}, t("kids.learnedList")), learnedList), h("div", { class: "kids-field" }, h("span", {}, t("kids.family")), familyBox), h("label", { class: "kids-field" }, h("span", {}, t("kids.reciter")), reciterSelect), h("div", { class: "kids-field" }, h("span", {}, t("kids.offline")), offline), h("button", {
		class: "primary wide",
		onclick: () => {
			d.close();
			leave();
		}
	}, t("kids.leave")), h("p", { class: "muted small" }, t("kids.privacy")));
	d.addEventListener("close", () => {
		if (cleanName(name.value) !== k.name) setKidsSettings({ name: name.value });
		d.remove();
	});
	document.body.append(d);
	d.showModal();
}
var dateFmt = new Intl.DateTimeFormat(locale() ?? "en-GB", {
	day: "numeric",
	month: "long",
	year: "numeric"
});
/**
* "My first surah" keepsake (docs/kids.md K4), after the parent gate: an editor draft of the surah
* (up to MAX_AYAT ayat) in a calm mood, with "{name} memorised {surah}" and the date on the closing
* card (user text, drawn in the UI fonts by the closing-card code, inside the safe area).
*/
async function makeKeepsake(n) {
	if (!await parentGate(t("kids.keepsakeGate"))) return;
	const [{ newProject, applyLook, giveEnding, MAX_AYAT }, { applyMood, MOODS }, drafts, meta] = await Promise.all([
		__vitePreload(() => import("./project-BiaM4G74.js"), __vite__mapDeps([15,16,17,5,1,2,6,18,19,20,21]), import.meta.url),
		__vitePreload(() => import("./moods-A3dQiS_c.js"), __vite__mapDeps([22,23]), import.meta.url),
		__vitePreload(() => import("./drafts-CmmAAUTq.js"), __vite__mapDeps([24,25,20]), import.meta.url),
		loadMeta()
	]);
	const s = meta[n - 1];
	const p = newProject(n, 1, Math.min(s.ayahs, MAX_AYAT), kidsReciter());
	applyLook(p, reelLook(), () => true);
	applyMood(p, MOODS.find((m) => m.id === KEEPSAKE_MOOD) ?? MOODS[0]);
	p.scenes = [KEEPSAKE_BACKGROUND];
	p.clips = [];
	p.sceneMode = "single";
	p.sceneLengths = [];
	giveEnding(p);
	const name = kidsSettings().name;
	const when = learned()[n] ?? Date.now();
	p.closing = {
		title: (name ? t("kids.keepsakeTitle", {
			name,
			surah: surahName(s)
		}) : t("kids.keepsakeTitleNoName", { surah: surahName(s) })).slice(0, 80),
		names: [dateFmt.format(when)]
	};
	const id = drafts.newDraftId();
	const now = Date.now();
	await drafts.saveDraft({
		id,
		project: p,
		created: now,
		updated: now
	});
	grantPass("#/reel/");
	location.hash = drafts.draftHash(p, id);
}
var KEEPSAKE_MOOD = "pastel";
var KEEPSAKE_BACKGROUND = "kid-moon";
/** A lantern put out by the parent: also put out for the linked child in the family circle. */
function unshare(n) {
	if (!hasFamilyLink()) return;
	__vitePreload(() => import("./family-BL3t9sBX.js").then(async (f) => {
		const l = f.kidsLink();
		f.forgetPushed(n);
		if (l) await f.setChildSurah(l.child, n, "none").catch((e) => console.warn("Family not updated", e));
	}), __vite__mapDeps([26,14,7,2,8,9,10,1,11,12,13]), import.meta.url);
}
var hasFamilyLink = () => {
	try {
		return !!localStorage.getItem("kidsFamily");
	} catch {
		return false;
	}
};
/** Linked to a family circle (K6) and signed in: share lit lanterns, then show unseen du'a notes. */
function familyNotes() {
	if (!hasFamilyLink()) return;
	Promise.all([
		__vitePreload(() => import("./auth-Bz6Wbz7k.js"), __vite__mapDeps([27,7,2,8,9,10,1,11]), import.meta.url),
		__vitePreload(() => import("./family-BL3t9sBX.js"), __vite__mapDeps([26,14,7,2,8,9,10,1,11,12,13]), import.meta.url),
		__vitePreload(() => import("./family-COyZjJNx.js"), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14]), import.meta.url)
	]).then(([auth, f, ui]) => {
		const off = auth.onAccount((a) => {
			if (!a) return;
			queueMicrotask(() => off());
			const l = f.kidsLink();
			if (l) f.syncKidsFamily().then((notes) => {
				if (location.hash === "#/kids") ui.showNotes(notes, l.childName);
			});
		});
	});
}
/** The reciter of the space: the parent's pick, else the reel reciter. */
var kidsReciter = () => timedReciterById(kidsSettings().reciter ?? reelReciter(7)).id;
function leave() {
	setKidsOn(false);
	toast(t("kids.closed"));
	location.hash = lastRead();
}
var greeting = () => {
	const n = kidsSettings().name;
	return n ? t("kids.helloName", { name: n }) : t("kids.hello");
};
/** A lantern (SVG): outline when unlit; filled with a flame when lit (shape, not only colour). */
function lantern() {
	const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
	svg.setAttribute("viewBox", "0 0 48 64");
	svg.setAttribute("aria-hidden", "true");
	svg.innerHTML = "<path class=\"l-frame\" d=\"M19 9a5 5 0 0 1 10 0\"/><rect class=\"l-frame\" x=\"15\" y=\"10\" width=\"18\" height=\"5\" rx=\"2\"/><path class=\"l-body\" d=\"M14 16h20l-2.5 32h-15z\"/><rect class=\"l-frame\" x=\"14.5\" y=\"48\" width=\"19\" height=\"5\" rx=\"2\"/><ellipse class=\"l-flame\" cx=\"24\" cy=\"34\" rx=\"4.5\" ry=\"7.5\"/>";
	return svg;
}
var STAR_PX = 6;
/**
* A learned surah's constellation (one star per ayah, joined softly in ayah order) beside its
* lantern, on the side away from its name. Positioned in the stop's own box (the 72 px lantern).
*/
function constellationSvg(i, surah, ayahs) {
	const c = constellation(surah, ayahs);
	const pts = c.stars.map((p) => ({
		x: p.x * STAR_PX,
		y: p.y * STAR_PX
	}));
	const minX = Math.min(...pts.map((p) => p.x)), maxX = Math.max(...pts.map((p) => p.x));
	const minY = Math.min(...pts.map((p) => p.y)), maxY = Math.max(...pts.map((p) => p.y));
	const pad = 3, w = maxX - minX + 6, hgt = maxY - minY + 6;
	const cx = 36 + outerSide(i) * (30 + w * .3), cy = 36 - (26 + hgt * .25);
	const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
	svg.setAttribute("class", "kids-const");
	svg.setAttribute("aria-hidden", "true");
	svg.setAttribute("viewBox", `${(minX - pad).toFixed(1)} ${(minY - pad).toFixed(1)} ${w.toFixed(1)} ${hgt.toFixed(1)}`);
	svg.setAttribute("style", `left:${(cx - w / 2).toFixed(1)}px;top:${(cy - hgt / 2).toFixed(1)}px;width:${w.toFixed(1)}px;height:${hgt.toFixed(1)}px`);
	const step = Math.min(70, 2e3 / ayahs);
	const xy = (k) => `${pts[k].x.toFixed(1)} ${pts[k].y.toFixed(1)}`;
	svg.innerHTML = (c.links.length ? `<path pathLength="1" style="--d:600ms" d="${c.links.map(([a, b]) => `M${xy(a)}L${xy(b)}`).join("")}"/>` : "") + pts.map((p, k) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${k === 0 ? 1.6 : 1.15}" style="--d:${Math.round(600 + step * k)}ms"/>`).join("");
	return svg;
}
/** Home of the space: a path winding down the sky through the short surahs, one lantern each. */
async function showKids(root) {
	const meta = await loadMeta();
	const path = kidsPathState(learned(), takeBloom());
	const { lit, next, bloom } = path;
	root.classList.add("kids");
	const pts = path.surahs.map((_, i) => pathPoint(i));
	const height = pathHeight(pts.length);
	let d = `M ${pts[0].x} ${pts[0].y}`;
	for (let i = 1; i < pts.length; i++) {
		const a = pts[i - 1], b = pts[i], my = (a.y + b.y) / 2;
		d += ` C ${a.x} ${my}, ${b.x} ${my}, ${b.x} ${b.y}`;
	}
	const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
	svg.setAttribute("class", "kids-path-line");
	svg.setAttribute("viewBox", `0 0 100 ${height}`);
	svg.setAttribute("preserveAspectRatio", "none");
	svg.setAttribute("aria-hidden", "true");
	svg.innerHTML = `<path d="${d}" vector-effect="non-scaling-stroke"/>`;
	let target = null;
	const stops = path.surahs.map((n, i) => {
		const s = meta[n - 1];
		const { x, y } = pts[i];
		const right = x < 50;
		const el = h("a", {
			class: `kids-stop${lit[i] ? " lit" : ""}${i === next ? " next" : ""}${i === bloom ? " bloom" : ""}${right ? "" : " label-left"}`,
			href: `#/kids/${n}`,
			style: `left: ${x}%; top: ${y}px`,
			"aria-label": `${surahName(s)}, ${t("common.ayat", { n: s.ayahs })}${lit[i] ? t("kids.learnedAria") : ""}`
		}, h("span", { class: "kids-lantern" }, lantern()), h("span", { class: "kids-stop-label" }, h("strong", surahName(s) === s.ar ? {
			class: "kids-stop-ar",
			lang: "ar"
		} : {}, surahName(s)), surahName(s) === s.ar ? h("span", {
			class: "kids-stop-sub",
			lang: "en",
			dir: "ltr"
		}, s.en) : h("span", {
			class: "kids-stop-ar",
			lang: "ar",
			dir: "rtl"
		}, s.ar), h("span", { class: "kids-stop-sub" }, t("common.ayat", { n: s.ayahs }))));
		if (lit[i]) el.append(constellationSvg(i, n, s.ayahs));
		if (i === (bloom >= 0 ? bloom : next)) target = el;
		return el;
	});
	const noor = kidsNoor();
	const noorAt = (i, glide = false) => {
		const { x, y } = pts[i];
		const out = outerSide(i);
		noor.place(lit[i] ? `${x}%` : `calc(${x}% + ${out * 54}px)`, `${y - (lit[i] ? 58 : 30)}px`, glide);
	};
	const home = next >= 0 ? next : lit.lastIndexOf(true);
	let glideT = 0;
	if (bloom >= 0 && home >= 0 && home !== bloom) {
		noorAt(bloom);
		noor.brighten();
		glideT = window.setTimeout(() => {
			noorAt(home, true);
			glideT = window.setTimeout(() => stops[home].scrollIntoView({
				block: "nearest",
				behavior: reducedMotion() ? "auto" : "smooth"
			}), NOOR_GLIDE_MS);
		}, 1600);
	} else if (home >= 0) {
		noorAt(home);
		if (bloom >= 0) noor.brighten();
	}
	root.append(h("header", { class: "kids-top" }, h("h1", { class: "kids-hello" }, greeting()), parentButton()), h("p", { class: "kids-lead" }, t("kids.which")), h("div", {
		class: "kids-path",
		style: `height: ${height}px`
	}, svg, ...stops, noor.el));
	if (target) requestAnimationFrame(() => target.scrollIntoView({ block: "center" }));
	familyNotes();
	return () => {
		clearTimeout(glideT);
		noor.dispose();
	};
}
//#endregion
export { parentButton as a, bloomNext as c, openParent as i, makeKeepsake as n, showKids as o, openKidsSpace as r, kidsNoor as s, kidsReciter as t };
