import { _ as t } from "./i18n-BgKUMknB.js";
import { n as h } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { f as recordingLabel } from "./reciters-CcksF1jw.js";
import { r as mp3quranSample } from "./mp3quran-BOK-wKiq.js";
//#region src/ui/voiceSample.ts
var MAX_MS = 9e3;
var audio = null;
var current = null;
function stopSample() {
	if (!current) return;
	clearTimeout(current.timer);
	current.btn.classList.remove("playing", "loading");
	current.btn.replaceChildren(icon("play", 16));
	current = null;
	audio?.pause();
}
function play(r, btn) {
	const again = current?.btn === btn;
	stopSample();
	if (again || !r.everyayah && !r.mp3quran) return;
	audio ??= new Audio();
	audio.preload = "auto";
	btn.classList.add("loading");
	btn.replaceChildren(icon("pause", 16));
	const me = {
		btn,
		timer: window.setTimeout(stopSample, 17e3)
	};
	current = me;
	const a = audio;
	const start = (url) => {
		if (current !== me) return;
		if (!url) {
			stopSample();
			return;
		}
		a.src = url;
		a.play().catch(() => {
			if (current === me) stopSample();
		});
	};
	if (r.everyayah) start(`https://everyayah.com/data/${r.everyayah}/001001.mp3`);
	else mp3quranSample(r).then(start, () => start(null));
	audio.onplaying = () => {
		if (current !== me) return;
		btn.classList.remove("loading");
		btn.classList.add("playing");
		clearTimeout(me.timer);
		me.timer = window.setTimeout(stopSample, MAX_MS);
	};
	audio.onended = audio.onerror = () => {
		if (current === me) stopSample();
	};
}
/** A small ▶ that plays a sample of `r`. Sits inside a row
*  that is itself a button, so it is a span with button semantics and never selects the row. */
function sampleButton(r) {
	if (!r.everyayah && !r.mp3quran) return null;
	const btn = h("span", {
		class: "voice-sample",
		role: "button",
		tabindex: "0",
		"aria-label": t("voice.sample", { name: r.short }),
		title: t("voice.sample", { name: r.short }),
		onclick: (e) => {
			e.stopPropagation();
			e.preventDefault();
			play(r, btn);
		},
		onkeydown: (e) => {
			if (e.key === "Enter" || e.key === " ") {
				e.preventDefault();
				e.stopPropagation();
				play(r, btn);
			}
		}
	}, icon("play", 16));
	return btn;
}
//#endregion
//#region src/ui/recordings.ts
function recordingChips(group, current, pick) {
	if (group.length < 2) return null;
	return h("div", {
		class: "chips rec-chips",
		role: "group",
		"aria-label": "Recording"
	}, ...group.map((r) => h("button", {
		class: `chip${r.id === current ? " on" : ""}`,
		"aria-pressed": String(r.id === current),
		onclick: (e) => {
			e.stopPropagation();
			pick(r);
		}
	}, recordingLabel(r))));
}
/** Letters only, lower case: "Al-Nufais" and "alnufais", "Sa'ud" and "saud" match. */
var fold = (s) => s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "");
/** A search box that filters the `.rec-group` rows of `list` by name (a recording chip's label counts too). */
function reciterSearchBox(list, placeholder) {
	const input = h("input", {
		class: "search",
		type: "search",
		placeholder,
		"aria-label": placeholder
	});
	input.addEventListener("input", () => {
		const q = fold(input.value);
		list.querySelectorAll(":scope > .rec-group").forEach((b) => {
			b.hidden = !!q && !fold(b.textContent ?? "").includes(q);
		});
	});
	return input;
}
//#endregion
export { stopSample as i, recordingChips as n, sampleButton as r, reciterSearchBox as t };
