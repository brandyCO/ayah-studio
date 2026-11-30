import { _ as t, g as surahName, x as uiRef } from "./i18n-BgKUMknB.js";
import { n as h } from "./dom-DKhyu8gd.js";
import { r as tx } from "./db-DtrGoKOh.js";
import { o as surahText, t as loadMeta } from "./quran-B448pIRj.js";
import { t as displayWords } from "./words-hPe8uOS3.js";
import { t as lt } from "./learn-zCIuizby.js";
import { t as askMic } from "./follow-CdmXsGc0.js";
//#region src/ui/tasmi.ts
var Recorder = class {
	mr = null;
	chunks = [];
	stream = null;
	get on() {
		return !!this.mr && this.mr.state === "recording";
	}
	static get supported() {
		return typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
	}
	/** Starts recording: '' when it did, else why not ('denied', 'busy' or 'failed'). */
	async start() {
		if (this.on) return "";
		if (!await askMic()) return "denied";
		try {
			this.stream = await navigator.mediaDevices.getUserMedia({ audio: {
				echoCancellation: true,
				noiseSuppression: true
			} });
			this.chunks = [];
			const type = [
				"audio/webm;codecs=opus",
				"audio/webm",
				"audio/mp4",
				"audio/aac"
			].find((t) => MediaRecorder.isTypeSupported?.(t));
			this.mr = type ? new MediaRecorder(this.stream, { mimeType: type }) : new MediaRecorder(this.stream);
			this.mr.ondataavailable = (e) => {
				if (e.data.size) this.chunks.push(e.data);
			};
			this.mr.start(1e3);
			return "";
		} catch (e) {
			this.release();
			const n = e?.name;
			return n === "NotAllowedError" || n === "SecurityError" ? "denied" : n === "NotReadableError" || n === "AbortError" ? "busy" : "failed";
		}
	}
	/** Stops and returns what was recorded (null when nothing was). */
	stop() {
		const mr = this.mr;
		if (!mr || mr.state === "inactive") {
			this.release();
			return Promise.resolve(null);
		}
		return new Promise((resolve) => {
			mr.onstop = () => {
				const b = this.chunks.length ? new Blob(this.chunks, { type: mr.mimeType || "audio/webm" }) : null;
				this.release();
				resolve(b && b.size > 600 ? b : null);
			};
			mr.stop();
		});
	}
	release() {
		this.stream?.getTracks().forEach((x) => x.stop());
		this.stream = null;
		this.mr = null;
	}
};
var recKey = (s, a, b) => `tasmi:${s}:${a}-${b}`;
async function keepRecording(id, blob) {
	try {
		await tx("recordings", "readwrite", (st) => st.put({
			id,
			ref: id,
			blob,
			type: blob.type,
			at: Date.now()
		}));
	} catch {}
}
async function recording(id) {
	try {
		return (await tx("recordings", "readonly", (st) => st.get(id)))?.blob ?? null;
	} catch {
		return null;
	}
}
var similarP = null;
function similar() {
	similarP ??= fetch(`./data/similar.json`).then((r) => r.ok ? r.json() : {}).catch(() => {
		similarP = null;
		return {};
	});
	return similarP;
}
/** The ayat in a..b of surah s that have similar ayat elsewhere. */
async function similarIn(s, a, b) {
	const d = await similar();
	const out = [];
	for (let x = a; x <= b; x++) if (d[`${s}:${x}`]) out.push([x, d[`${s}:${x}`]]);
	return out;
}
var MARKS = /[ؐ-ًؚ-ٰٟۖ-ۭـ ٠-٩]/g;
var fold = (w) => w.replace(MARKS, "").replace(/[ٱأإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[ۥۦ]/g, "");
/** For each word of `a`, whether it is part of the longest common word sequence with `b`. */
function shared(a, b) {
	const fa = a.map(fold), fb = b.map(fold);
	const L = Array.from({ length: fa.length + 1 }, () => new Array(fb.length + 1).fill(0));
	for (let i = fa.length - 1; i >= 0; i--) for (let j = fb.length - 1; j >= 0; j--) L[i][j] = fa[i] === fb[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
	const out = new Array(fa.length).fill(false);
	let i = 0, j = 0;
	while (i < fa.length && j < fb.length) if (fa[i] === fb[j]) {
		out[i] = true;
		i++;
		j++;
	} else if (L[i + 1][j] >= L[i][j + 1]) i++;
	else j++;
	return out;
}
var marked = (ws, same) => h("p", {
	class: "ts-ayah",
	lang: "ar",
	dir: "rtl"
}, ...ws.flatMap((w, i) => [same[i] ? w : h("mark", { class: "ts-diff" }, w), " "]));
/** A sheet: each ayah of the range with its similar ayat, the differing words marked. */
async function similarSheet(s, a, b, opts) {
	const list = await similarIn(s, a, b);
	const meta = await loadMeta();
	const body = h("div", { class: "ts-sim" }, h("p", { class: "muted small" }, lt("learn.simLead")));
	const d = h("dialog", { class: "sheet bottom learn-sheet ts-simsheet" }, h("div", { class: "sheet-head" }, h("h2", {}, lt("learn.simTitle")), h("button", {
		class: "icon-btn",
		"aria-label": t("common.close"),
		onclick: () => d.close()
	}, "✕")), body);
	d.addEventListener("close", () => d.remove());
	document.body.append(d);
	d.showModal();
	if (opts) d.append(h("div", { class: "learn-sheet-foot ts-simfoot" }, h("button", {
		class: "primary brand-btn",
		type: "button",
		onclick: () => {
			opts.onDone();
			d.close();
		}
	}, opts.done)));
	const mine = await surahText(s);
	for (const [x, others] of list) {
		const ws = displayWords(mine[x - 1]);
		const group = h("section", { class: "ts-group" });
		for (const o of others) {
			const [s2, a2] = o.split(":").map(Number);
			const ws2 = displayWords((await surahText(s2))[a2 - 1]);
			group.append(h("div", { class: "ts-pair" }, h("div", { class: "ts-side here" }, h("span", { class: "ts-ref" }, uiRef(meta[s - 1], x)), marked(ws, shared(ws, ws2))), h("div", { class: "ts-side" }, h("span", { class: "ts-ref" }, `${surahName(meta[s2 - 1])} · ${o}`), marked(ws2, shared(ws2, ws)))));
		}
		body.append(group);
	}
}
//#endregion
export { similarIn as a, recording as i, keepRecording as n, similarSheet as o, recKey as r, Recorder as t };
