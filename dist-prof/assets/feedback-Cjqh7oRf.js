import { _ as t } from "./i18n-BgKUMknB.js";
import { n as h, r as haptic, u as toast } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { o as platform } from "./native-CXvNFce-.js";
import { r as sentry } from "./errors-AU4yzIgH.js";
import { t as fe } from "./front-BN6Y0dwF.js";
//#region src/ui/feedback.ts
var KINDS = [
	{
		id: "idea",
		ic: "sparkle"
	},
	{
		id: "problem",
		ic: "flag"
	},
	{
		id: "love",
		ic: "star"
	},
	{
		id: "other",
		ic: "pen"
	}
];
/** English names for the owner's inbox (the message reads "Idea: …" whatever the app's language). */
var LABEL = {
	idea: "Idea",
	problem: "Problem",
	love: "Love",
	other: "Other"
};
var QUEUE = "feedbackQueue";
var MAX = 2e3;
/** A screenshot shrunk to ≤ 1600 px on its long side, as JPEG (a phone screenshot is ~150–400 KB then). */
async function shrink(file) {
	try {
		const bmp = await createImageBitmap(file);
		const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
		const c = document.createElement("canvas");
		c.width = Math.round(bmp.width * k);
		c.height = Math.round(bmp.height * k);
		c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
		bmp.close();
		const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", .82));
		if (!blob) return null;
		return {
			data: new Uint8Array(await blob.arrayBuffer()),
			type: "image/jpeg",
			name: "screenshot.jpg"
		};
	} catch {
		return null;
	}
}
var toB64 = (u) => {
	let s = "";
	for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
	return btoa(s);
};
var fromB64 = (b) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
async function post(x, shot) {
	if (!navigator.onLine) return false;
	const S = await sentry();
	if (!S) return false;
	S.captureFeedback({
		message: `${LABEL[x.kind]}: ${x.text}`,
		email: x.email || void 0,
		url: x.screen,
		source: "app",
		tags: {
			kind: x.kind,
			platform: platform(),
			lang: document.documentElement.lang || "en",
			build: String("2026-11-30T10:03"),
			screen: x.screen,
			viewport: `${innerWidth}x${innerHeight}`,
			written: x.at,
			device: navigator.userAgent.replace(/^Mozilla\/5\.0 /, "").slice(0, 190)
		}
	}, shot ? { attachments: [{
		filename: shot.name,
		data: shot.data,
		contentType: shot.type
	}] } : {});
	return S.flush(1e4);
}
var readQueue = () => {
	try {
		return JSON.parse(localStorage.getItem(QUEUE) || "[]");
	} catch {
		return [];
	}
};
function writeQueue(q) {
	try {
		if (!q.length) {
			localStorage.removeItem(QUEUE);
			return;
		}
		localStorage.setItem(QUEUE, JSON.stringify(q.slice(-10)));
	} catch {
		try {
			localStorage.setItem(QUEUE, JSON.stringify(q.slice(-10).map(({ shot: _s, ...x }) => x)));
		} catch {}
	}
}
/** Feedback written offline goes out once the app is online again. */
async function flushFeedback() {
	const q = readQueue();
	if (!q.length || !navigator.onLine) return;
	const left = [];
	for (const x of q) if (!await post(x, x.shot ? {
		data: fromB64(x.shot),
		type: "image/jpeg",
		name: "screenshot.jpg"
	} : null)) left.push(x);
	writeQueue(left);
}
addEventListener("online", () => void flushFeedback());
/** The sheet. */
function openFeedback(from = location.hash) {
	const screen = from.replace(/#\/([a-z]+(?:\/[a-z]+)?).*/, "#/$1").slice(0, 40) || "#/";
	let kind = null;
	let shot = null;
	let shotUrl = "";
	const send = h("button", {
		class: "primary brand-btn fb-send",
		disabled: true
	}, fe("fb.send"));
	const text = h("textarea", {
		class: "search fb-text",
		maxlength: String(MAX),
		rows: "5",
		placeholder: fe("fb.ph"),
		"aria-label": fe("fb.ph")
	});
	const count = h("span", {
		class: "muted small fb-count",
		"aria-hidden": "true"
	}, `0 / ${MAX}`);
	const ready = () => {
		send.disabled = !kind || !text.value.trim();
	};
	text.addEventListener("input", () => {
		count.textContent = `${text.value.length} / ${MAX}`;
		ready();
	});
	const chips = h("div", {
		class: "fb-kinds",
		role: "radiogroup",
		"aria-label": fe("fb.what")
	}, ...KINDS.map((k) => {
		const c = h("button", {
			class: `fb-kind k-${k.id}`,
			role: "radio",
			"aria-checked": "false",
			onclick: () => {
				kind = k.id;
				haptic();
				for (const x of chips.querySelectorAll(".fb-kind")) {
					x.classList.toggle("on", x === c);
					x.setAttribute("aria-checked", String(x === c));
				}
				ready();
				if (!text.value) text.focus();
			}
		}, h("span", {
			class: "fb-kind-ic",
			"aria-hidden": "true"
		}, icon(k.ic, 20)), h("span", {}, fe(`fb.k.${k.id}`)));
		return c;
	}));
	const pick = h("input", {
		type: "file",
		accept: "image/*",
		hidden: true
	});
	const shotBox = h("div", { class: "fb-shot" });
	const paintShot = () => {
		if (!shot) {
			shotBox.replaceChildren(h("button", {
				class: "fb-add",
				onclick: () => pick.click()
			}, h("span", {
				class: "fb-add-ic",
				"aria-hidden": "true"
			}, icon("plus", 18)), fe("fb.shot")));
			return;
		}
		shotBox.replaceChildren(h("img", {
			class: "fb-thumb",
			src: shotUrl,
			alt: fe("fb.shot")
		}), h("div", { class: "fb-shot-acts" }, h("button", {
			class: "chip",
			onclick: () => pick.click()
		}, fe("fb.shotChange")), h("button", {
			class: "chip",
			onclick: () => {
				URL.revokeObjectURL(shotUrl);
				shot = null;
				shotUrl = "";
				paintShot();
			}
		}, fe("fb.shotRemove"))));
	};
	pick.addEventListener("change", async () => {
		const f = pick.files?.[0];
		pick.value = "";
		if (!f) return;
		const s = await shrink(f);
		if (!s) {
			toast(fe("fb.badPic"));
			return;
		}
		if (shotUrl) URL.revokeObjectURL(shotUrl);
		shot = s;
		shotUrl = URL.createObjectURL(new Blob([s.data], { type: s.type }));
		paintShot();
	});
	paintShot();
	const email = h("input", {
		class: "search fb-email",
		type: "email",
		inputmode: "email",
		autocomplete: "email",
		maxlength: "120",
		placeholder: fe("fb.email"),
		"aria-label": fe("fb.email")
	});
	const d = h("dialog", { class: "sheet bottom fb-sheet" }, h("div", { class: "sheet-head" }, h("h2", {}, fe("fb.title")), h("button", {
		class: "icon-btn",
		"aria-label": t("common.close"),
		onclick: () => d.close()
	}, "✕")), h("p", { class: "muted fb-intro" }, fe("fb.intro")), chips, h("div", { class: "fb-write" }, text, count), shotBox, pick, email, h("p", { class: "muted small fb-with" }, fe("fb.with")), h("div", { class: "row end" }, send));
	send.onclick = async () => {
		if (!kind || !text.value.trim()) return;
		const mail = email.value.trim();
		if (mail && !email.checkValidity()) {
			email.focus();
			toast(fe("fb.badMail"));
			return;
		}
		const item = {
			kind,
			text: text.value.trim().slice(0, MAX),
			email: mail,
			screen,
			at: (/* @__PURE__ */ new Date()).toISOString()
		};
		send.disabled = true;
		send.textContent = fe("fb.sending");
		if (await post(item, shot)) {
			d.close();
			haptic(14);
			toast(fe("fb.thanks"));
			return;
		}
		if (!navigator.onLine) {
			writeQueue([...readQueue(), {
				...item,
				...shot ? { shot: toB64(shot.data) } : {}
			}]);
			d.close();
			toast(fe("fb.later"));
			return;
		}
		send.disabled = false;
		send.textContent = fe("fb.send");
		toast(fe("fb.fail"));
	};
	d.addEventListener("close", () => {
		if (shotUrl) URL.revokeObjectURL(shotUrl);
		d.remove();
	});
	d.addEventListener("click", (e) => {
		if (e.target === d) d.close();
	});
	document.body.append(d);
	d.showModal();
	sentry();
}
//#endregion
export { flushFeedback, openFeedback };
