import { _ as t, f as locale, g as surahName, x as uiRef } from "./i18n-BgKUMknB.js";
import { n as h, u as toast } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { a as translationInfo, t as currentTranslation } from "./translations-B1_eCan4.js";
import { s as surahTranslation } from "./quran-B448pIRj.js";
import { a as lastWritten, d as reflections, f as writeEntry, i as fold, l as reflectionAt, n as deleteReflection, o as liveEntries, r as findFolded, s as loadReflections, t as MAX_TEXT } from "./reflections-D7XloZq0.js";
import { t as account } from "./auth-DVcxtb_2.js";
import "./index-B24Khm6p.js";
//#region src/ui/reflections.ts
var dateFmt = { format: (d) => new Intl.DateTimeFormat(locale(), {
	day: "numeric",
	month: "short",
	year: "numeric"
}).format(d) };
var sameDay = (t, d = /* @__PURE__ */ new Date()) => new Date(t).toDateString() === d.toDateString();
function sheet(cls, ...content) {
	const d = h("dialog", { class: `sheet bottom ${cls}` }, ...content);
	d.addEventListener("close", () => d.remove());
	d.addEventListener("click", (e) => {
		if (e.target === d) d.close();
	});
	document.body.append(d);
	d.showModal();
	return d;
}
var head = (text, close, ic) => h("div", { class: "sheet-head" }, h("h2", {}, ic ? icon(ic, 20) : "", text), h("button", {
	class: "icon-btn",
	"aria-label": t("common.close"),
	onclick: close
}, "✕"));
/** A textarea that grows with its text and saves itself (debounced, and when the sheet closes). */
function editor(value, placeholder, save) {
	const ta = h("textarea", {
		class: "rf-input",
		rows: 3,
		maxlength: MAX_TEXT,
		placeholder,
		value
	});
	let timer = 0;
	const grow = () => {
		ta.style.height = "auto";
		ta.style.height = `${ta.scrollHeight + 2}px`;
	};
	const flush = () => {
		clearTimeout(timer);
		timer = 0;
		save(ta.value);
	};
	ta.addEventListener("input", () => {
		grow();
		clearTimeout(timer);
		timer = window.setTimeout(flush, 600);
	});
	ta.addEventListener("blur", () => {
		if (timer) flush();
	});
	requestAnimationFrame(grow);
	return {
		el: ta,
		flush: () => {
			if (timer) flush();
		}
	};
}
/** The note on s:a — read it, add today's paragraph, edit earlier ones. */
async function openReflection(meta, s, a) {
	await loadReflections();
	const ref = uiRef(meta[s - 1], a, a);
	const pending = [];
	const status = h("span", { class: "rf-status muted small" });
	const saved = () => {
		status.textContent = account() ? t("rf.savedSynced") : t("rf.savedDevice");
	};
	const paragraph = (e) => {
		const box = h("div", { class: "rf-entry" }, h("div", { class: "rf-date" }, dateFmt.format(e.at)));
		const text = h("p", {
			class: "rf-text",
			tabindex: 0,
			title: t("rf.tapEdit")
		}, e.text);
		const edit = () => {
			let id = e.id;
			const ed = editor(e.text, "", (t) => {
				id = writeEntry(s, a, id, t);
				saved();
			});
			pending.push(ed.flush);
			text.replaceWith(ed.el);
			ed.el.focus();
		};
		text.addEventListener("click", edit);
		text.addEventListener("keydown", (ev) => {
			if (ev.key === "Enter") {
				ev.preventDefault();
				edit();
			}
		});
		box.append(text);
		return box;
	};
	const note = reflectionAt(s, a);
	const entries = note ? liveEntries(note) : [];
	const todays = entries.at(-1) && sameDay(entries.at(-1).at) ? entries.at(-1) : null;
	let todayId = todays?.id ?? null;
	const today = editor(todays?.text ?? "", entries.length ? t("rf.addTo") : t("rf.prompt"), (t) => {
		todayId = writeEntry(s, a, todayId, t);
		saved();
	});
	pending.push(today.flush);
	const translation = h("p", { class: "rf-ayah muted small" });
	const info = translationInfo(currentTranslation());
	translation.lang = info.lang;
	translation.dir = info.dir;
	surahTranslation(s, info.id).then((tr) => {
		translation.textContent = `${tr[a - 1]} (${info.translator})`;
	}).catch(() => {});
	const del = h("button", {
		class: "chip danger",
		onclick: () => {
			if (del.dataset.armed) {
				pending.length = 0;
				deleteReflection(s, a);
				d.close();
				toast(t("rf.deleted"));
				return;
			}
			del.dataset.armed = "1";
			del.textContent = t("rf.tapAgainDelete");
			window.setTimeout(() => {
				delete del.dataset.armed;
				del.textContent = t("rf.delete");
			}, 3e3);
		}
	}, t("rf.delete"));
	const d = sheet("reflect-sheet", head(ref, () => d.close(), "pen"), translation, h("div", { class: "rf-body" }, ...entries.filter((e) => e !== todays).map(paragraph), h("div", { class: "rf-entry" }, h("div", { class: "rf-date" }, `${t("mushaf.today")} · ${dateFmt.format(Date.now())}`), today.el)), h("div", { class: "rf-foot" }, status, h("button", {
		class: "chip",
		title: t("rf.copyTitle"),
		onclick: () => {
			for (const f of pending) f();
			const r = reflectionAt(s, a);
			const text = r ? liveEntries(r).map((e) => e.text.trim()).join("\n\n") : "";
			if (!text) return toast(t("rf.writeFirst"));
			navigator.clipboard.writeText(`${text}\n\n— ${ref}`).then(() => toast(t("rf.copied")), () => toast(t("rf.copyFailed")));
		}
	}, t("rf.copy")), entries.length ? del : false));
	status.textContent = t("rf.private");
	d.addEventListener("close", () => {
		for (const f of pending) f();
	});
	if (!entries.length) today.el.focus();
}
/** Text around the first match (or the start), with the match marked. */
function snippet(text, q) {
	const flat = text.replace(/\s+/g, " ").trim();
	const hit = findFolded(flat, q);
	if (!hit) return [flat.length > 140 ? `${flat.slice(0, 140)}…` : flat];
	const [i, j] = hit;
	let from = Math.max(0, i - 50);
	if (from) from = Math.min(i, flat.indexOf(" ", from) + 1 || i);
	return [
		from ? "…" : "",
		flat.slice(from, i),
		h("mark", {}, flat.slice(i, j)),
		flat.slice(j, j + 90),
		j + 90 < flat.length ? "…" : ""
	];
}
/** ☰ → Reflections: every note, grouped by surah, with a search box. */
async function openReflections(meta, onGo) {
	await loadReflections();
	const input = h("input", {
		type: "search",
		class: "search",
		placeholder: t("rf.search"),
		"aria-label": t("rf.search")
	});
	const list = h("div", { class: "sheet-scroll rf-list" });
	function draw() {
		const q = fold(input.value.trim());
		const notes = reflections().sort((x, y) => x.s - y.s || x.a - y.a);
		const match = (r) => {
			if (!q) return {
				r,
				text: liveEntries(r).at(-1).text
			};
			const hit = liveEntries(r).find((e) => fold(e.text).includes(q));
			if (hit) return {
				r,
				text: hit.text
			};
			const m = meta[r.s - 1];
			return fold(`${m.en} ${m.tr} ${r.s}:${r.a}`).includes(q) ? {
				r,
				text: liveEntries(r).at(-1).text
			} : null;
		};
		const found = notes.map(match).filter((x) => !!x);
		if (!notes.length) {
			list.replaceChildren(h("p", { class: "muted" }, t("rf.none")));
			return;
		}
		if (!found.length) {
			list.replaceChildren(h("p", { class: "muted" }, t("rf.nothingFound", { q: input.value.trim() })));
			return;
		}
		const out = [];
		let surah = 0;
		for (const { r, text } of found) {
			if (r.s !== surah) {
				surah = r.s;
				out.push(h("h3", { class: "rf-group" }, `${r.s}. ${surahName(meta[r.s - 1])}`));
			}
			out.push(h("button", {
				class: "menu-item rf-row",
				onclick: () => {
					d.close();
					onGo(r.s, r.a);
				}
			}, h("span", { class: "rf-row-head" }, h("b", {}, `${r.s}:${r.a}`), h("span", { class: "muted small" }, dateFmt.format(lastWritten(r)))), h("span", { class: "rf-snip" }, ...snippet(text, q))));
		}
		list.replaceChildren(...out);
	}
	input.addEventListener("input", draw);
	draw();
	const d = sheet("reflections-sheet", head(t("rf.title"), () => d.close()), input, list, h("p", { class: "muted small" }, t("rf.privateAll")));
}
//#endregion
export { openReflection, openReflections };
