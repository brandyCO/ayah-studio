const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./mushaf-Be0pBPu6.js","./mushaf-yNKrwBWf.js","./dist-5ubE-ycm.js","./net-DhTU2aO1.js","./fontPack-Dkz1cOvN.js","./config-CTbKjme1.js"])))=>i.map(i=>d[i]);
import { c as intlLoc, g as surahName, l as lang } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, r as haptic } from "./dom-DKhyu8gd.js";
import { t as loadMeta } from "./quran-B448pIRj.js";
import { G as todayRec } from "./journey-DH50JNp1.js";
import { w as goals } from "./goals-BgaaXTVt.js";
import { K as surahJuz, S as hifzAt, Y as tree } from "./garden-gyDagufg.js";
import { n as hifzBadge } from "./hifzBadge-CJFELdWd.js";
import { t as lt } from "./learn-zCIuizby.js";
import { g as pathPosition, h as pathOrder, m as pathChunk, v as pathStart, y as reviewSteps } from "./pageMemory-DGn4cd_8.js";
import { n as practiceTarget } from "./practice-CdRCJzAG.js";
import { n as themeVars } from "./surahTheme-uRsZKlFb.js";
//#region src/ui/hifzToday.ts
var DAY = 864e5;
var ic = (body, size = 22) => {
	const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
	s.setAttribute("viewBox", "0 0 24 24");
	s.setAttribute("width", String(size));
	s.setAttribute("height", String(size));
	s.setAttribute("aria-hidden", "true");
	s.innerHTML = body;
	return s;
};
var BOOK = "<path d=\"M2.5 6.2c3.3-1.6 6.4-1.3 8.7.7V20c-2.3-1.7-5.4-2-8.7-.6z\" fill=\"currentColor\"/><path d=\"M21.5 6.2c-3.3-1.6-6.4-1.3-8.7.7V20c2.3-1.7 5.4-2 8.7-.6z\" fill=\"currentColor\" opacity=\".8\"/>";
var PAGE = "<rect x=\"5\" y=\"3\" width=\"14\" height=\"18\" rx=\"2.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\"/><path d=\"M8.5 8h7M8.5 12h7M8.5 16h4\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\"/>";
var MIC = "<rect x=\"9\" y=\"3\" width=\"6\" height=\"11\" rx=\"3\" fill=\"currentColor\"/><path d=\"M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\"/>";
var CHECK = "<path d=\"M5 12.5l4.5 4.5L19 7.5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>";
/** The surahs of the part the learner chose to memorise (Juz 'Amma with Al-Fatiha, one surah, or one juz). */
function scopeOf(juzOf) {
	const st = pathStart();
	if (st.kind === "surah") return {
		surahs: [st.s],
		name: (m) => surahName(m[st.s - 1])
	};
	if (st.kind === "juz") return {
		surahs: Array.from({ length: 114 }, (_, i) => i + 1).filter((s) => juzOf[s - 1] === st.j),
		name: () => lt("learn.juzN", { n: st.j })
	};
	return {
		surahs: [1, ...Array.from({ length: 37 }, (_, i) => 78 + i)],
		name: () => lt("learn.startAmma")
	};
}
/** Ayat a lesson takes at this chunk size; half a page and a page from the scope's own ayat per page. */
async function ayatPerLesson(chunk, surahs, meta) {
	if (typeof chunk === "number") return chunk;
	const { loadMushaf } = await __vitePreload(async () => {
		const { loadMushaf } = await import("./mushaf-Be0pBPu6.js");
		return { loadMushaf };
	}, __vite__mapDeps([0,1,2,3,4,5]), import.meta.url);
	const mu = await loadMushaf();
	const pages = /* @__PURE__ */ new Set();
	let ayat = 0;
	for (const s of surahs) {
		const n = meta[s - 1].ayahs;
		ayat += n;
		for (let a = 1; a <= n; a++) pages.add(mu.pageOf(s, a));
	}
	const perPage = ayat / Math.max(1, pages.size);
	return Math.max(1, chunk === "half" ? perPage / 2 : perPage);
}
/** The card. Repaints itself on journey / garden changes while connected. */
function hifzToday(opts = {}) {
	const card = h("section", {
		class: `me-card ht${opts.compact ? " compact" : ""}`,
		"aria-label": lt("learn.ht.title")
	});
	let gen = 0;
	const paint = async () => {
		const my = ++gen;
		const [meta, juzOf] = await Promise.all([loadMeta(), surahJuz()]);
		if (my !== gen) return;
		const rows = [];
		const row = (cls, pic, title, sub, href, vars = "") => h("a", {
			class: `ht-row ${cls}`,
			href,
			style: vars,
			onclick: () => haptic()
		}, h("span", { class: "ht-pic" }, pic), h("span", { class: "ht-txt" }, h("b", {}, title), h("span", {}, sub)), h("span", {
			class: "ht-go",
			"aria-hidden": "true"
		}, lt("learn.ht.go")));
		for (const tr of reviewSteps()) {
			const m = meta[tr.s - 1];
			const t = tree(tr.s) ?? tr;
			const hz = hifzAt(t);
			rows.push(row("review", hifzBadge(tr.s, hz?.tier ?? 0, 46, hz ? "due" : "locked"), lt("learn.reviewOf", { name: surahName(m) }), lt(hz ? "learn.ht.reviewSub" : "learn.ht.keepSub"), `#/learn/${tr.s}`));
		}
		const ord = pathOrder(pathStart(), juzOf);
		const pos = pathPosition(ord);
		if (pos < ord.length) {
			const s = ord[pos], m = meta[s - 1], t = tree(s);
			const learned = t?.learned ?? 0;
			if (learned >= m.ayahs) rows.push(row("new", ic(MIC, 24), lt("learn.ht.tasmi"), surahName(m), `#/learn/${s}`, themeVars(s)));
			else {
				const chunk = t?.chunk ?? pathChunk();
				const a = learned + 1, b = typeof chunk === "number" ? Math.min(m.ayahs, learned + chunk) : 0;
				const ref = b > a ? lt("learn.stepAyat", {
					a,
					b
				}) : b === a ? lt("learn.stepAyah", { a }) : lt("learn.ht.from", { a });
				rows.push(row("new", ic(BOOK, 24), lt("learn.ht.new"), `${surahName(m)} · ${ref}`, `#/learn/${s}`, themeVars(s)));
			}
		}
		const pr = practiceTarget();
		if (pr?.kind === "page") rows.push(row("page", ic(PAGE, 24), lt("learn.ht.page"), lt("learn.ht.pageSub", { p: pr.p }), pr.href));
		const target = goals().lessons, done = todayRec().ls ?? 0;
		const f = target ? Math.min(1, done / target) : 0;
		const C = 2 * Math.PI * 16;
		const ring = h("span", {
			class: `ht-ring${target && done >= target ? " met" : ""}`,
			"aria-label": target ? lt("learn.dayAria", {
				n: done,
				of: target
			}) : lt("learn.dayNoneAria", { n: done })
		});
		ring.append(ic(`<circle cx="18" cy="18" r="16" class="ht-ring-bg"/><circle cx="18" cy="18" r="16" class="ht-ring-fg" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - f)}" transform="rotate(-90 18 18)"/>`, 40), h("b", {}, target && done >= target ? ic(CHECK, 16) : target ? `${done}/${target}` : String(done)));
		ring.firstChild.setAttribute("viewBox", "0 0 36 36");
		const head = h("div", { class: "ht-head" }, ring, h("div", { class: "ht-head-t" }, h("h2", { class: "me-h" }, lt("learn.ht.title")), h("span", { class: "muted small" }, rows.length ? lt("learn.ht.reviewFirst") : lt("learn.ht.done"))), h("a", {
			class: "chip ht-path",
			href: "#/learn",
			onclick: () => haptic()
		}, lt("learn.ht.path")));
		const finish = h("p", { class: "ht-finish muted small" });
		card.replaceChildren(head, ...rows, finish);
		if (!rows.length) card.append(h("a", {
			class: "ht-row done",
			href: "#/learn"
		}, h("span", { class: "ht-pic" }, ic(CHECK, 24)), h("span", { class: "ht-txt" }, h("b", {}, lt("learn.ht.done")), h("span", {}, lt("learn.ht.doneSub")))));
		const sc = scopeOf(juzOf);
		let left = 0;
		for (const s of sc.surahs) {
			const t = tree(s);
			if (!t?.full) left += meta[s - 1].ayahs - Math.min(meta[s - 1].ayahs, t?.learned ?? 0);
		}
		if (!left) {
			finish.textContent = lt("learn.ht.held", { scope: sc.name(meta) });
			return;
		}
		const per = await ayatPerLesson(pathChunk(), sc.surahs, meta);
		if (my !== gen) return;
		const days = Math.ceil(left / (per * Math.max(1, target)));
		const date = new Intl.DateTimeFormat(intlLoc(lang()), {
			day: "numeric",
			month: "short",
			year: days > 300 ? "numeric" : void 0
		}).format(new Date(Date.now() + days * DAY));
		finish.textContent = lt("learn.ht.finish", {
			scope: sc.name(meta),
			date,
			n: Math.max(1, target)
		});
	};
	paint();
	const EVS = [
		"journey-changed",
		"garden-changed",
		"goals-changed"
	];
	let seen = false;
	const again = () => {
		if (card.isConnected) {
			seen = true;
			paint();
			return;
		}
		if (seen) for (const ev of EVS) window.removeEventListener(ev, again);
	};
	for (const ev of EVS) window.addEventListener(ev, again);
	return card;
}
//#endregion
export { hifzToday };
