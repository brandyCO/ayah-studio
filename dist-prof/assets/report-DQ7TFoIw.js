import { _ as t } from "./i18n-BgKUMknB.js";
import { n as h, u as toast } from "./dom-DKhyu8gd.js";
import { a as SUPABASE_URL, i as SUPABASE_KEY } from "./config-CTbKjme1.js";
import { r as installId } from "./net-DhTU2aO1.js";
import { o as platform } from "./native-CXvNFce-.js";
//#region src/ui/report.ts
/** `only`: shown only when the sheet opens on it (Follow my voice's check screen). */
var KINDS = [
	{
		id: "start",
		listen: true
	},
	{
		id: "highlight",
		listen: true
	},
	{
		id: "skip",
		listen: true
	},
	{
		id: "voice",
		listen: true
	},
	{
		id: "cut",
		listen: true
	},
	{ id: "text" },
	{ id: "reel" },
	{ id: "app" },
	{ id: "other" },
	{
		id: "follow",
		only: true
	}
];
var QUEUE = "reportQueue";
var base = () => ({
	screen: location.hash.slice(0, 60) || "#/",
	build: "2026-11-30T10:03",
	app: platform(),
	ua: navigator.userAgent.replace(/^Mozilla\/5\.0 /, "").slice(0, 140),
	lang: document.documentElement.lang,
	vw: innerWidth,
	vh: innerHeight,
	at: (/* @__PURE__ */ new Date()).toISOString()
});
async function post(kind, note, context) {
	try {
		const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/send_report`, {
			method: "POST",
			headers: {
				apikey: SUPABASE_KEY,
				"Content-Type": "application/json"
			},
			body: JSON.stringify({
				kind,
				note: note || null,
				context,
				install: installId()
			})
		});
		return r.status < 500 && r.status !== 404;
	} catch {
		return false;
	}
}
var readQueue = () => {
	try {
		return JSON.parse(localStorage.getItem(QUEUE) || "[]");
	} catch {
		return [];
	}
};
var writeQueue = (q) => {
	try {
		if (q.length) localStorage.setItem(QUEUE, JSON.stringify(q.slice(-20)));
		else localStorage.removeItem(QUEUE);
	} catch {}
};
/** Reports made offline go out once the app is online again. */
async function flushReports() {
	const q = readQueue();
	if (!q.length || !navigator.onLine) return;
	const left = [];
	for (const x of q) if (!await post(x.kind, x.note, x.context)) left.push(x);
	writeQueue(left);
}
addEventListener("online", () => void flushReports());
/** The sheet: what went wrong (chips), an optional note, and what will be sent with it. */
function openReport(context = {}, opts = {}) {
	let kind = opts.kind ?? null;
	const send = h("button", {
		class: "primary brand-btn",
		disabled: !kind
	}, t("rp.send"));
	const chips = h("div", {
		class: "chips rp-kinds",
		role: "radiogroup",
		"aria-label": t("rp.what")
	}, ...KINDS.filter((k) => k.only ? opts.kind === k.id : opts.listening || !k.listen || k.id === "text").map((k) => {
		const c = h("button", {
			class: `chip${kind === k.id ? " on" : ""}`,
			role: "radio",
			"aria-checked": String(kind === k.id),
			onclick: () => {
				kind = k.id;
				for (const x of chips.querySelectorAll(".chip")) {
					x.classList.toggle("on", x === c);
					x.setAttribute("aria-checked", String(x === c));
				}
				send.disabled = false;
			}
		}, t(`rp.k.${k.id}`));
		return c;
	}));
	const note = h("textarea", {
		class: "search rp-note",
		maxlength: "500",
		rows: "3",
		placeholder: t("rp.note")
	});
	const d = h("dialog", { class: "sheet bottom report-sheet" }, h("div", { class: "sheet-head" }, h("h2", {}, t("rp.title")), h("button", {
		class: "icon-btn",
		"aria-label": t("common.close"),
		onclick: () => d.close()
	}, "✕")), h("p", { class: "muted small" }, t("rp.what")), chips, note, opts.summary ? h("p", { class: "muted small rp-sum" }, t("rp.with", { what: opts.summary })) : h("p", { class: "muted small rp-sum" }, t("rp.withApp")), h("div", { class: "row end" }, send));
	send.onclick = async () => {
		if (!kind) return;
		const all = {
			...base(),
			...context
		};
		const clean = {};
		for (const [k, v] of Object.entries(all)) if (v !== void 0) clean[k] = v;
		send.disabled = true;
		d.close();
		if (await post(kind, note.value.trim().slice(0, 500), clean)) toast(t("rp.thanks"));
		else {
			writeQueue([...readQueue(), {
				kind,
				note: note.value.trim().slice(0, 500),
				context: clean
			}]);
			toast(t("rp.later"));
		}
	};
	d.addEventListener("close", () => d.remove());
	d.addEventListener("click", (e) => {
		if (e.target === d) d.close();
	});
	document.body.append(d);
	d.showModal();
}
//#endregion
export { openReport as n, flushReports as t };
