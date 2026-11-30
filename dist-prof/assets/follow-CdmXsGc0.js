import { c as registerPlugin, t as Capacitor } from "./dist-5ubE-ycm.js";
import { t as account, u as supabase } from "./auth-DVcxtb_2.js";
//#region src/ui/follow.ts
var Speech = registerPlugin("Speech");
var WebCtor = () => {
	const w = window;
	return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};
var native = () => Capacitor.isNativePlatform() && Capacitor.isPluginAvailable("Speech");
var HARAKAT = "".replace(/\/+$/, "");
var canRecord = () => !!navigator.mediaDevices?.getUserMedia && typeof AudioContext !== "undefined";
/** The signed-in learner's token when the harakat server can be used, else null. */
async function serverToken() {
	if (!HARAKAT || !canRecord()) return null;
	try {
		if (!account()) return null;
		const { data } = await (await supabase()).auth.getSession();
		return data.session?.access_token ?? null;
	} catch {
		return null;
	}
}
/** Whether the harakat are checked too (server set up and signed in). */
async function followChecksHarakat() {
	return !!await serverToken();
}
/** The last error the phone's recogniser gave before listening stopped ('failed'), for the message. */
var lastCode = 0;
/** Why Follow my voice stopped with 'failed', in words: no Arabic on the phone's recogniser, or the code. */
function followFailKey() {
	return {
		key: [
			12,
			13,
			14,
			15
		].includes(lastCode) ? "learn.followNoArabic" : "learn.followFailedCode",
		code: lastCode
	};
}
/** In the app: asks for the microphone the native way first, so a refusal is clear (Record me). */
async function askMic() {
	if (!native()) return true;
	try {
		return (await Speech.mic()).granted;
	} catch {
		return true;
	}
}
/** A phone whose recogniser failed in Arabic hides the button for 3 days (then tries again: Arabic may have
* been added since). localStorage `followBroken` = when it failed. */
var BROKEN_DAYS = 3;
var broken = () => {
	try {
		return Date.now() - Number(localStorage.getItem("followBroken") || 0) < BROKEN_DAYS * 864e5;
	} catch {
		return false;
	}
};
function markBroken(on) {
	try {
		if (on) localStorage.setItem("followBroken", String(Date.now()));
		else localStorage.removeItem("followBroken");
	} catch {}
}
var avail = null;
/** Whether this device can follow a recitation (in the app: only when its recogniser knows Arabic or might). */
function followSupported() {
	avail ??= native() ? Speech.available().then((r) => r.available && r.arabic !== "no" && !broken()).catch(() => false) : Promise.resolve(!!WebCtor() && !broken());
	return avail.then(async (ok) => ok || !!await serverToken());
}
var use = null;
var followUse = () => use;
function resetFollowUse() {
	use = null;
}
/** Nothing heard for this long: the microphone stops by itself. */
var QUIET_MS = 2e4;
/** Starts listening in Arabic; keeps listening across pauses until stop(). */
async function startFollow(on) {
	let alive = true, fails = 0, lastHeard = Date.now();
	let stopNow = () => {};
	lastCode = 0;
	let token = null;
	const runAt = Date.now();
	const u = use ??= {
		engine: "",
		way: "",
		ms: 0,
		parts: 0,
		runs: 0,
		ended: "",
		code: 0
	};
	u.runs++;
	const finish = (why) => {
		if (!alive) return;
		stopNow();
		alive = false;
		clearInterval(quiet);
		u.ms += Date.now() - runAt;
		u.ended = why;
		u.code = lastCode;
		if (why === "failed" && !heardAny && !token) {
			markBroken(true);
			avail = Promise.resolve(false);
		}
		on.ended(why);
	};
	const quiet = window.setInterval(() => {
		if (Date.now() - lastHeard > QUIET_MS) finish("quiet");
	}, 2e3);
	let heardAny = false;
	const got = (text, final) => {
		if (final && text.trim()) u.parts++;
		if (text.trim()) {
			lastHeard = Date.now();
			if (!heardAny) {
				heardAny = true;
				markBroken(false);
			}
		}
		on.heard(text, final);
	};
	token = on.ahead ? await serverToken() : null;
	if (token) {
		u.engine = "server";
		const r = await recordParts(token, on, got, finish, () => alive);
		if (!r) {
			alive = false;
			clearInterval(quiet);
			return null;
		}
		stopNow = r;
		return { stop: () => finish("stopped") };
	}
	if (native()) {
		const subs = [];
		const again = async () => {
			if (!alive) return;
			try {
				const r = await Speech.start({
					lang: "ar-SA",
					hints: on.hints?.() ?? []
				});
				u.engine = `${Capacitor.getPlatform()}${r.onDevice ? "-device" : ""}`;
				u.way = String(r.way ?? "").slice(0, 80);
			} catch (e) {
				lastCode = lastCode || -1;
				finish(String(e?.code ?? e).includes("denied") ? "denied" : "failed");
			}
		};
		subs.push(await Speech.addListener("partial", (d) => {
			if (alive && d.text) {
				fails = 0;
				got(d.text, false);
			}
		}));
		subs.push(await Speech.addListener("result", (d) => {
			if (alive) {
				if (d.text) fails = 0;
				got(d.text ?? "", true);
			}
		}));
		let wait = 60;
		subs.push(await Speech.addListener("error", (d) => {
			wait = d.code === 8 ? 400 : 60;
			if (d.code === 9) finish("denied");
			else if (d.code === 8) {
				if (++fails > 12) {
					lastCode = 8;
					finish("failed");
				}
			} else if (d.code !== 6 && d.code !== 7 && ++fails > 4) {
				lastCode = d.code;
				finish("failed");
			}
		}));
		subs.push(await Speech.addListener("end", () => {
			if (alive) window.setTimeout(() => void again(), wait);
		}));
		stopNow = () => {
			Speech.stop();
			subs.forEach((x) => void x.remove());
		};
		await again();
		return { stop: () => finish("stopped") };
	}
	const Ctor = WebCtor();
	if (!Ctor) {
		alive = false;
		clearInterval(quiet);
		return null;
	}
	u.engine = "web";
	let r;
	const open = () => {
		r = new Ctor();
		r.lang = "ar-SA";
		r.continuous = true;
		r.interimResults = true;
		r.maxAlternatives = 1;
		r.onresult = (e) => {
			for (let i = e.resultIndex; i < e.results.length; i++) got(e.results[i][0].transcript, e.results[i].isFinal);
			fails = 0;
		};
		r.onerror = (e) => {
			if (e.error === "not-allowed" || e.error === "service-not-allowed") finish("denied");
			else if (e.error !== "no-speech" && e.error !== "aborted" && ++fails > 4) finish("failed");
		};
		r.onend = () => {
			if (alive) window.setTimeout(() => {
				if (alive) try {
					open();
				} catch {
					finish("failed");
				}
			}, 60);
		};
		r.start();
	};
	stopNow = () => {
		try {
			r.abort();
		} catch {}
	};
	try {
		open();
	} catch {
		alive = false;
		clearInterval(quiet);
		return null;
	}
	return { stop: () => finish("stopped") };
}
var RATE = 16e3;
var FRAME = 320;
var PRE = 15;
var END_QUIET = 30;
var MIN_SPEECH = 40;
var MAX_FRAMES = 600;
async function recordParts(token, on, got, finish, alive) {
	let stream;
	try {
		stream = await navigator.mediaDevices.getUserMedia({ audio: {
			channelCount: 1,
			echoCancellation: true,
			noiseSuppression: true,
			autoGainControl: true
		} });
	} catch (e) {
		finish(e?.name === "NotAllowedError" ? "denied" : "failed");
		return () => {};
	}
	let ctx;
	try {
		ctx = new AudioContext({ sampleRate: RATE });
	} catch {
		ctx = new AudioContext();
	}
	const step = ctx.sampleRate / RATE;
	const src = ctx.createMediaStreamSource(stream);
	const proc = ctx.createScriptProcessor(2048, 1, 1);
	const sink = ctx.createGain();
	sink.gain.value = 0;
	src.connect(proc);
	proc.connect(sink);
	sink.connect(ctx.destination);
	const frames = [], level = [];
	let carry = /* @__PURE__ */ new Float32Array(0), pos = 0, floor = -50;
	let start = -1, quietN = 0, speechN = 0;
	const queue = [];
	let busy = false, fails = 0;
	const send = async () => {
		if (busy || !queue.length || !alive()) return;
		busy = true;
		const pcm = queue.shift();
		const words = on.ahead?.() ?? [];
		try {
			const res = await fetch(`${HARAKAT}/check`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${token}`
				},
				body: JSON.stringify({
					audio: b64(pcm),
					words: words.slice(0, 100)
				})
			});
			if (res.status === 429) {
				finish("limit");
				return;
			}
			if (!res.ok) throw new Error(String(res.status));
			const r = await res.json();
			fails = 0;
			if (alive()) {
				on.checked?.({
					said: r.said ?? [],
					flags: r.flags ?? [],
					scores: r.scores,
					at: r.at
				}, pcm);
				got(r.heard ?? "", true);
			}
		} catch {
			if (++fails > 2) {
				finish("failed");
				return;
			}
			queue.unshift(pcm);
			await new Promise((ok) => window.setTimeout(ok, 800));
		} finally {
			busy = false;
		}
		send();
	};
	const cut = (from, to) => {
		const n = (to - from) * FRAME, out = new Int16Array(n);
		let peak = 1e-6, e = 0, m = 0;
		for (let f = from; f < to; f++) {
			const fr = frames[f];
			for (let i = 0; i < FRAME; i++) peak = Math.max(peak, Math.abs(fr[i]));
			if (level[f] > floor + 12) {
				for (let i = 0; i < FRAME; i++) e += fr[i] * fr[i];
				m += FRAME;
			}
		}
		const rms = m ? Math.sqrt(e / m) : peak / 4;
		const gain = Math.max(1, Math.min(8, .1 / Math.max(rms, 1e-6), .89 / peak));
		for (let f = from; f < to; f++) {
			const fr = frames[f];
			for (let i = 0; i < FRAME; i++) out[(f - from) * FRAME + i] = Math.max(-32768, Math.min(32767, Math.round(fr[i] * gain * 32767)));
		}
		queue.push(out);
		send();
	};
	const frame = (fr) => {
		let e = 0;
		for (let i = 0; i < fr.length; i++) e += fr[i] * fr[i];
		const db = 10 * Math.log10(e / fr.length + 1e-10);
		floor = db < floor ? db : floor + .02;
		const f = frames.push(fr) - 1;
		level.push(db);
		const speech = db > floor + 12;
		if (start < 0) {
			if (speech) {
				start = Math.max(0, f - PRE);
				quietN = 0;
				speechN = 0;
			} else if (frames.length > 60) {
				frames.splice(0, frames.length - PRE);
				level.splice(0, level.length - PRE);
			}
			return;
		}
		if (speech) {
			quietN = 0;
			speechN++;
		} else quietN++;
		if (quietN >= END_QUIET && speechN >= MIN_SPEECH) {
			cut(start, f - 20);
			frames.splice(0);
			level.splice(0);
			start = -1;
		} else if (f - start >= MAX_FRAMES) {
			let q = f - 100;
			for (let i = f - 100; i <= f; i++) if (level[i] < level[q]) q = i;
			cut(start, q);
			frames.splice(0, q);
			level.splice(0, q);
			start = 0;
			quietN = 0;
			speechN = 0;
		} else if (quietN >= 90) {
			frames.splice(0);
			level.splice(0);
			start = -1;
		}
	};
	proc.onaudioprocess = (ev) => {
		if (!alive()) return;
		const inp = ev.inputBuffer.getChannelData(0);
		const take = step === 1 ? inp : Float32Array.from({ length: Math.floor((inp.length - pos) / step) }, (_, i) => inp[Math.floor(pos + i * step)]);
		if (step !== 1) pos = pos + take.length * step - inp.length;
		const all = new Float32Array(carry.length + take.length);
		all.set(carry);
		all.set(take, carry.length);
		let i = 0;
		for (; i + FRAME <= all.length; i += FRAME) frame(all.slice(i, i + FRAME));
		carry = all.slice(i);
	};
	try {
		await ctx.resume();
	} catch {}
	return () => {
		proc.onaudioprocess = null;
		stream.getTracks().forEach((t) => t.stop());
		ctx.close().catch(() => {});
		queue.length = 0;
	};
}
function b64(pcm) {
	const u = new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength);
	let s = "";
	for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
	return btoa(s);
}
//#endregion
export { followUse as a, followSupported as i, followChecksHarakat as n, resetFollowUse as o, followFailKey as r, startFollow as s, askMic as t };
