const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./onboard-BCxC_6rE.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./dom-DKhyu8gd.js","./icons-YSrudWjy.js","./prefs-Dousdwez.js","./auth-DVcxtb_2.js","./config-CTbKjme1.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./dist-5ubE-ycm.js","./journey-DH50JNp1.js","./goals-BgaaXTVt.js","./adhkar-B2NQLVw5.js","./rankDay-DEGU64ki.js","./figure-DfeiMjwb.js","./reveal-DWLB120N.js","./front-BN6Y0dwF.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./actor-CKGU5Uxr.js","./rig-DinEcAO4.js","./actor-GfJUNNEW.css","./flame-KPLhSS4M.js","./theme-k6MlSVrf.js","./offscreen-DBRBPcqs.js","./flatFireCore-GQkK2sUz.js","./coverPage-DLRFVHm9.js","./goalName-Bwbr9vSu.js","./firstSteps-DfFyJCQY.js","./weekGifts-Cvy2UaSG.js","./sync-Xh4JtjJP.js","./ranks-BuLb7hfF.js","./flat-G2nwEkfk.js","./chest-BTJAliGK.js","./roomHQ-aNJMU2Yd.js","./chest-Bj_KfdK1.css","./flare-CURCBox0.js","./rankAvatars-CpXZPCtb.js","./deco-Tz15L_CX.js","./deco-1QrA-KBl.css","./wardrobeCard-DqWnvUZs.js","./wardrobe-s-Wc8i5V.js","./ramadan-CWNyozOs.js","./garden-gyDagufg.js","./season-CBBvTCD8.js","./weekGift-qhbVHZz1.js","./roomShop-7D5roOev.js","./limited-DsSdRRjf.js","./roomItems-CBf4goP3.js","./news-CXknTKyw.js","./room-Cowg4oez.js","./badges-z1i7X8Bw.js","./badge-vC6k9b-a.js","./hifzBadge-CJFELdWd.js","./room-CZ4IlNq1.css","./weekGifts-dtSHHaFX.css","./onboard-m2DiAUYr.css","./sync-BC8vo4Et.js","./coming-DH7tM8xj.js","./xp-BAT43tP9.js","./unlock-DnNWwcW0.js","./unlock-Dy0agp_9.css","./coming-COXYc_2c.css"])))=>i.map(i=>d[i]);
import { _ as t, i as errMsg, l as lang, m as setLang } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, r as haptic, u as toast } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { c as signInAvailable, i as googleSignInAvailable, n as appleSignInAvailable, o as onAccount, s as signIn, t as account } from "./auth-DVcxtb_2.js";
import { W as streak } from "./journey-DH50JNp1.js";
import { n as DEFAULT, p as encode, v as normalize } from "./figure-DfeiMjwb.js";
import { t as fe } from "./front-BN6Y0dwF.js";
import { c as popIn, f as squash, l as reduced, o as noor, p as stagger, u as rise } from "./juice-yzn13Wje.js";
import { n as sfx } from "./sfx-Feq6cbZ7.js";
import { t as actor } from "./actor-CKGU5Uxr.js";
import { t as flame } from "./flame-KPLhSS4M.js";
import { t as appleLogo } from "./appleLogo-BQ3g8FxH.js";
import { t as coverWhileOpen } from "./coverPage-DLRFVHm9.js";
import { t as LANGS } from "./langs-Bm28ittb.js";
//#region src/ui/wordmark.ts
var WORD_VIEW = "-280 -78 560 98";
var WORD_PATH = "M-257.5 1.1Q-263.2 1.1 -267.5 -1Q-271.9 -3.1 -274.3 -6.8Q-276.8 -10.4 -276.8 -15.1Q-276.8 -20.5 -274 -23.6Q-271.2 -26.7 -265 -28.1Q-258.7 -29.4 -248.4 -29.4H-242.9V-21H-248.5Q-252.4 -21 -254.9 -20.5Q-257.4 -19.9 -258.6 -18.8Q-259.8 -17.6 -259.8 -15.8Q-259.8 -13.5 -258.2 -12Q-256.5 -10.5 -253.4 -10.5Q-250.9 -10.5 -249 -11.6Q-247 -12.7 -245.9 -14.6Q-244.7 -16.6 -244.7 -19.2V-30.8Q-244.7 -34.4 -246.5 -35.9Q-248.3 -37.4 -252.8 -37.4Q-255.3 -37.4 -258.2 -36.8Q-261.2 -36.3 -265 -34.9Q-267.6 -33.9 -269.6 -34.6Q-271.5 -35.3 -272.5 -37Q-273.5 -38.7 -273.5 -40.7Q-273.5 -42.7 -272.2 -44.5Q-271 -46.3 -268.3 -47.3Q-263.6 -49.1 -259.5 -49.7Q-255.4 -50.3 -252 -50.3Q-243.8 -50.3 -238.5 -48Q-233.2 -45.6 -230.5 -40.8Q-227.9 -35.9 -227.9 -28.3V-8.1Q-227.9 -3.7 -230 -1.4Q-232.1 0.9 -236.1 0.9Q-240.1 0.9 -242.3 -1.4Q-244.4 -3.7 -244.4 -8.1V-10.7L-243.8 -9.3Q-244.3 -6.1 -246.1 -3.8Q-248 -1.5 -250.8 -0.2Q-253.7 1.1 -257.5 1.1ZM-203.5 18.9Q-206.5 18.9 -208.4 17.3Q-210.4 15.7 -210.8 13.1Q-211.3 10.5 -209.9 7.6L-203.3 -6.9V0.3L-220.4 -38.8Q-221.7 -41.8 -221.2 -44.4Q-220.7 -47 -218.5 -48.6Q-216.4 -50.1 -212.6 -50.1Q-209.4 -50.1 -207.4 -48.7Q-205.5 -47.2 -203.9 -43L-193.8 -17H-197.2L-186.7 -43.1Q-185.1 -47.2 -183 -48.7Q-180.9 -50.1 -177.4 -50.1Q-174.5 -50.1 -172.7 -48.6Q-170.9 -47 -170.4 -44.4Q-170 -41.8 -171.4 -38.8L-194.1 12.2Q-195.8 16.2 -198 17.5Q-200.2 18.9 -203.5 18.9ZM-146.6 1.1Q-152.3 1.1 -156.6 -1Q-161 -3.1 -163.4 -6.8Q-165.9 -10.4 -165.9 -15.1Q-165.9 -20.5 -163.1 -23.6Q-160.3 -26.7 -154.1 -28.1Q-147.8 -29.4 -137.5 -29.4H-132V-21H-137.6Q-141.5 -21 -144 -20.5Q-146.5 -19.9 -147.7 -18.8Q-148.9 -17.6 -148.9 -15.8Q-148.9 -13.5 -147.3 -12Q-145.6 -10.5 -142.5 -10.5Q-140 -10.5 -138.1 -11.6Q-136.1 -12.7 -135 -14.6Q-133.8 -16.6 -133.8 -19.2V-30.8Q-133.8 -34.4 -135.6 -35.9Q-137.4 -37.4 -141.9 -37.4Q-144.4 -37.4 -147.3 -36.8Q-150.3 -36.3 -154.1 -34.9Q-156.7 -33.9 -158.7 -34.6Q-160.6 -35.3 -161.6 -37Q-162.6 -38.7 -162.6 -40.7Q-162.6 -42.7 -161.3 -44.5Q-160.1 -46.3 -157.4 -47.3Q-152.7 -49.1 -148.6 -49.7Q-144.5 -50.3 -141.1 -50.3Q-132.9 -50.3 -127.6 -48Q-122.3 -45.6 -119.6 -40.8Q-117 -35.9 -117 -28.3V-8.1Q-117 -3.7 -119.1 -1.4Q-121.2 0.9 -125.2 0.9Q-129.2 0.9 -131.4 -1.4Q-133.5 -3.7 -133.5 -8.1V-10.7L-132.9 -9.3Q-133.4 -6.1 -135.2 -3.8Q-137.1 -1.5 -139.9 -0.2Q-142.8 1.1 -146.6 1.1ZM-98 0.9Q-102.3 0.9 -104.6 -1.4Q-106.9 -3.7 -106.9 -8.1V-62.4Q-106.9 -66.8 -104.6 -69.1Q-102.3 -71.4 -98 -71.4Q-93.7 -71.4 -91.4 -69.1Q-89.1 -66.8 -89.1 -62.4V-40.6H-90.6Q-88.2 -45.3 -83.8 -47.8Q-79.3 -50.3 -73.7 -50.3Q-67.8 -50.3 -64 -48.1Q-60.2 -45.8 -58.3 -41Q-56.4 -36.3 -56.4 -29.1V-8.1Q-56.4 -3.7 -58.7 -1.4Q-61 0.9 -65.2 0.9Q-69.5 0.9 -71.8 -1.4Q-74.2 -3.7 -74.2 -8.1V-28.4Q-74.2 -32.9 -75.7 -34.8Q-77.3 -36.7 -80.3 -36.7Q-84.3 -36.7 -86.7 -34.2Q-89.1 -31.6 -89.1 -27.3V-8.1Q-89.1 0.9 -98 0.9ZM2 1.1Q-2.5 1.1 -7 0.5Q-11.5 -0.2 -15.3 -1.9Q-17.7 -2.9 -18.8 -4.6Q-19.9 -6.3 -19.8 -8.2Q-19.8 -10.1 -18.7 -11.6Q-17.7 -13.2 -15.9 -13.8Q-14.2 -14.5 -11.9 -13.7Q-7.8 -12.2 -4.4 -11.5Q-1 -10.9 2 -10.9Q5.7 -10.9 7.4 -11.9Q9 -13 9 -14.7Q9 -16.2 7.9 -17Q6.8 -17.8 5 -18.1L-6.1 -19.9Q-12.3 -21 -15.7 -24.4Q-19.2 -27.9 -19.2 -33.5Q-19.2 -38.7 -16.2 -42.5Q-13.3 -46.2 -8.1 -48.3Q-2.9 -50.3 3.8 -50.3Q8.3 -50.3 12 -49.7Q15.7 -49 19.2 -47.3Q21.3 -46.4 22.2 -44.7Q23.1 -43 22.9 -41.2Q22.7 -39.3 21.7 -37.7Q20.6 -36.2 18.8 -35.6Q17 -35.1 14.7 -35.9Q11.4 -37.2 8.8 -37.8Q6.3 -38.4 4 -38.4Q-0.1 -38.4 -1.8 -37.3Q-3.4 -36.2 -3.4 -34.5Q-3.4 -33.2 -2.5 -32.4Q-1.6 -31.5 0.3 -31.2L11.4 -29.3Q17.8 -28.3 21.2 -24.9Q24.7 -21.6 24.7 -15.9Q24.7 -7.8 18.5 -3.3Q12.3 1.1 2 1.1ZM57.8 1.1Q50.3 1.1 45.4 -1.2Q40.5 -3.5 38.1 -8.2Q35.7 -12.8 35.7 -19.8V-36.1H32.4Q29.2 -36.1 27.4 -37.8Q25.6 -39.5 25.6 -42.7Q25.6 -45.9 27.4 -47.5Q29.2 -49.2 32.4 -49.2H35.7V-55.4Q35.7 -59.8 38.1 -62.1Q40.4 -64.4 44.7 -64.4Q48.9 -64.4 51.2 -62.1Q53.5 -59.8 53.5 -55.4V-49.2H61.7Q65 -49.2 66.8 -47.5Q68.5 -45.9 68.5 -42.7Q68.5 -39.5 66.8 -37.8Q65 -36.1 61.7 -36.1H53.5V-20.4Q53.5 -16.7 55.3 -15Q57 -13.2 60.8 -13.2Q62.2 -13.2 63.5 -13.5Q64.8 -13.8 66 -13.8Q67.5 -13.9 68.6 -12.9Q69.6 -11.8 69.6 -8.1Q69.6 -5.1 68.7 -3.1Q67.8 -1 65.4 -0.1Q64 0.4 61.6 0.8Q59.2 1.1 57.8 1.1ZM92.9 1.1Q86.6 1.1 82.4 -1.2Q78.3 -3.6 76.3 -8.3Q74.3 -13 74.3 -20.2V-41.2Q74.3 -45.6 76.6 -47.9Q78.9 -50.1 83.2 -50.1Q87.4 -50.1 89.8 -47.9Q92.1 -45.6 92.1 -41.2V-19.7Q92.1 -16.1 93.6 -14.3Q95.1 -12.5 98.3 -12.5Q101.9 -12.5 104.2 -15.1Q106.5 -17.7 106.5 -22V-41.2Q106.5 -45.6 108.8 -47.9Q111.1 -50.1 115.3 -50.1Q119.6 -50.1 121.9 -47.9Q124.3 -45.6 124.3 -41.2V-8.1Q124.3 0.9 115.6 0.9Q111.4 0.9 109.2 -1.4Q106.9 -3.7 106.9 -8.1V-13.9L108.5 -9Q106.3 -4.1 102.3 -1.5Q98.4 1.1 92.9 1.1ZM153.9 1.1Q147.6 1.1 142.7 -2Q137.8 -5.1 135.1 -10.9Q132.4 -16.7 132.4 -24.6Q132.4 -32.7 135.1 -38.4Q137.8 -44.1 142.7 -47.2Q147.5 -50.3 153.9 -50.3Q159.4 -50.3 163.8 -47.7Q168.2 -45.1 169.7 -41H168.5V-62.4Q168.5 -66.8 170.8 -69.1Q173.1 -71.4 177.4 -71.4Q181.7 -71.4 184 -69.1Q186.3 -66.8 186.3 -62.4V-8.1Q186.3 -3.7 184.1 -1.4Q181.9 0.9 177.6 0.9Q173.3 0.9 171 -1.4Q168.8 -3.7 168.8 -8.1V-13.8L169.9 -8.9Q168.5 -4.4 164 -1.7Q159.5 1.1 153.9 1.1ZM159.5 -12Q162.3 -12 164.3 -13.3Q166.4 -14.7 167.6 -17.4Q168.8 -20.2 168.8 -24.6Q168.8 -31.3 166.2 -34.2Q163.6 -37.2 159.5 -37.2Q156.8 -37.2 154.8 -35.9Q152.7 -34.6 151.5 -31.8Q150.3 -29.1 150.3 -24.6Q150.3 -18 152.9 -15Q155.5 -12 159.5 -12ZM205.5 0.9Q201.2 0.9 198.9 -1.6Q196.6 -4.1 196.6 -8.8V-40.4Q196.6 -45.1 198.9 -47.6Q201.2 -50.1 205.5 -50.1Q209.8 -50.1 212.1 -47.6Q214.4 -45.1 214.4 -40.4V-8.8Q214.4 -4.1 212.1 -1.6Q209.9 0.9 205.5 0.9ZM205.5 -57.2Q200.7 -57.2 198.2 -59.4Q195.6 -61.6 195.6 -65.8Q195.6 -69.9 198.2 -72.1Q200.7 -74.3 205.5 -74.3Q210.3 -74.3 212.8 -72.1Q215.4 -69.9 215.4 -65.8Q215.4 -61.6 212.8 -59.4Q210.3 -57.2 205.5 -57.2ZM249.6 1.1Q241.5 1.1 235.3 -2Q229.2 -5.1 225.8 -10.9Q222.5 -16.7 222.5 -24.6Q222.5 -30.6 224.4 -35.3Q226.3 -40.1 229.9 -43.5Q233.5 -46.8 238.5 -48.6Q243.5 -50.3 249.6 -50.3Q257.9 -50.3 263.9 -47.2Q270 -44.1 273.4 -38.4Q276.8 -32.6 276.8 -24.6Q276.8 -18.7 274.9 -13.9Q273 -9.1 269.4 -5.8Q265.8 -2.4 260.8 -0.6Q255.8 1.1 249.6 1.1ZM249.6 -12Q252.4 -12 254.4 -13.3Q256.5 -14.7 257.7 -17.4Q258.9 -20.2 258.9 -24.6Q258.9 -31.3 256.3 -34.2Q253.7 -37.2 249.6 -37.2Q246.9 -37.2 244.9 -35.9Q242.8 -34.6 241.6 -31.8Q240.4 -29.1 240.4 -24.6Q240.4 -18 243 -15Q245.6 -12 249.6 -12Z";
//#endregion
//#region src/ui/firstScreen.ts
var FLAG = "fsSignIn";
var get = (k) => {
	try {
		return localStorage.getItem(k);
	} catch {
		return null;
	}
};
var set = (k, v) => {
	try {
		if (v === null) localStorage.removeItem(k);
		else localStorage.setItem(k, v);
	} catch {}
};
var dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** A sign-in from the first screen left for Google (web) and has not been welcomed back yet. */
var signInPending = () => get(FLAG) === "1";
/** The first screen. `done` runs once the person goes on (new or signed in): the mushaf marks its first visit. */
function openFirstScreen(done) {
	if (document.querySelector("dialog.fs1")) return;
	const code = encode(normalize({
		...DEFAULT,
		face: 1
	}));
	const who = actor("fs1-actor", code);
	const stage = h("div", {
		class: "fs1-stage",
		"aria-hidden": "true"
	}, hero(who?.el ?? noor("fs1-noor").el));
	const cur = LANGS.find((l) => l.id === lang());
	const langBtn = h("button", {
		class: "fs1-lang",
		"aria-label": fe("fw.lang")
	}, icon("globe", 18), h("span", { lang: cur?.id }, cur?.name ?? "English"), icon("down", 14));
	const word = h("h1", {
		class: "fs1-word",
		"aria-label": "ayah studio"
	});
	word.innerHTML = `<svg viewBox="${WORD_VIEW}" aria-hidden="true"><path d="${WORD_PATH}" fill="currentColor"/></svg>`;
	const tag = h("p", { class: "fs1-tag" }, fe("fw.tagline"));
	const startBtn = h("button", { class: "fs1-btn fs1-start" }, fe("fw.start"));
	const haveBtn = signInAvailable() ? h("button", { class: "fs1-btn fs1-have" }, fe("fw.have")) : "";
	const foot = h("div", { class: "fs1-foot" }, startBtn, haveBtn);
	const d = h("dialog", {
		class: "fs1",
		"aria-label": "Ayah Studio"
	}, h("div", {
		class: "fs1-sky",
		"aria-hidden": "true"
	}, h("i"), h("i"), h("i"), h("i"), h("i")), h("header", { class: "fs1-top" }, langBtn), stage, h("div", {
		class: "fs1-mid",
		tabindex: "-1",
		autofocus: true
	}, word, tag), foot);
	let ended = false;
	const close = (then) => {
		if (ended) return;
		ended = true;
		d.classList.add("out");
		setTimeout(() => {
			d.close();
			then?.();
		}, reduced() ? 0 : 280);
	};
	startBtn.onclick = () => {
		haptic(12);
		sfx.tick();
		done();
		close(() => void __vitePreload(() => import("./onboard-BCxC_6rE.js").then((m) => m.openOnboarding()), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58]), import.meta.url));
	};
	if (haveBtn) haveBtn.onclick = () => {
		haptic(10);
		sfx.tick();
		showSignIn();
	};
	langBtn.onclick = () => {
		haptic(8);
		pickLanguage(d);
	};
	/** The two buttons give way to the sign-in buttons (Apple first in the iPhone app, then Google). */
	function showSignIn() {
		const btn = (how) => h("button", {
			class: `fs1-btn fs1-sign ${how}`,
			onclick: async (e) => {
				const b = e.currentTarget;
				b.disabled = true;
				set(FLAG, "1");
				try {
					await signIn(how);
					if (account()) {
						done();
						close(() => void welcomeBack());
					}
				} catch (err) {
					set(FLAG, null);
					const msg = err instanceof Error ? err.message : String(err);
					if (!/cancel|1001/i.test(msg)) toast(t("acc.signInFailed", { msg: errMsg(err) }));
				} finally {
					b.disabled = false;
				}
			}
		}, how === "apple" ? appleLogo() : googleG(), t(how === "apple" ? "acc.apple" : "acc.google"));
		const back = h("button", {
			class: "fs1-link",
			onclick: () => {
				haptic(8);
				swap(foot, [startBtn, haveBtn]);
				tag.textContent = fe("fw.tagline");
			}
		}, t("common.back"));
		tag.textContent = fe("fw.signText");
		swap(foot, [
			appleSignInAvailable() ? btn("apple") : "",
			googleSignInAvailable() ? btn("google") : "",
			back
		]);
		who?.wave(1600);
	}
	function swap(box, kids) {
		box.replaceChildren(...kids);
		if (!reduced()) stagger(box.querySelectorAll("button"), (el, delay) => rise(el, 16, {
			delay,
			feel: "bouncy"
		}), 60);
	}
	d.addEventListener("cancel", (e) => {
		e.preventDefault();
		if (foot.querySelector(".fs1-sign")) foot.querySelector(".fs1-link")?.click();
	});
	d.addEventListener("close", () => d.remove());
	document.body.append(d);
	d.showModal();
	coverWhileOpen(d);
	if (reduced()) {
		d.classList.add("up");
		return;
	}
	requestAnimationFrame(() => d.classList.add("up"));
	if (who) {
		popIn(who.el, {
			stiffness: 210,
			damping: 15,
			delay: 60
		});
		setTimeout(() => {
			who.wave(2e3);
			who.face("happy", 2600);
		}, 420);
	}
	rise(word, 22, {
		delay: 220,
		feel: "bouncy"
	});
	rise(tag, 18, { delay: 300 });
	stagger([startBtn, ...haveBtn ? [haveBtn] : []], (el, delay) => rise(el, 24, {
		delay,
		feel: "bouncy"
	}), 80, 380);
}
/** The app icon come to life: the white ayah marker with the gold Light star, the character standing in front. */
function hero(body) {
	const box = h("span", { class: "fs1-hero" });
	const rose = (r, c = 256) => {
		const R1 = r, R2 = r / Math.SQRT2 / Math.cos(Math.PI / 8);
		return "M" + Array.from({ length: 16 }, (_, i) => {
			const a = (-90 + i * 22.5) * Math.PI / 180, rr = i % 2 ? R2 : R1;
			return `${(c + rr * Math.cos(a)).toFixed(1)},${(c + rr * Math.sin(a)).toFixed(1)}`;
		}).join(" L") + "Z";
	};
	const star = (x, y, r, fill, dy = 0) => `<g transform="translate(${x} ${y + dy}) scale(${(r / 10.5).toFixed(3)}) translate(-12 -12)"><path d="M12 1.5c.9 5 2.6 7.6 9.5 10.5-6.9 2.9-8.6 5.5-9.5 10.5-.9-5-2.6-7.6-9.5-10.5C9.4 9.1 11.1 6.5 12 1.5z" fill="${fill}" stroke="${fill}" stroke-width="1.6" stroke-linejoin="round"/></g>`;
	const mark = h("span", { class: "fs1-mark" });
	mark.innerHTML = `<svg viewBox="0 0 512 512"><defs><linearGradient id="fs1g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe680"/><stop offset=".55" stop-color="#ffc22e"/><stop offset="1" stop-color="#ff9f1a"/></linearGradient><radialGradient id="fs1f" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e9e2ff"/></radialGradient></defs><path d="${rose(190)}" fill="#3a2591" stroke="#3a2591" stroke-width="34" stroke-linejoin="round" transform="translate(0 14)"/><path d="${rose(190)}" fill="#fff" stroke="#fff" stroke-width="34" stroke-linejoin="round"/><path d="${rose(156)}" fill="url(#fs1f)" stroke="#d9cffc" stroke-width="6" stroke-linejoin="round"/></svg>`;
	const lit = h("span", { class: "fs1-star" });
	lit.innerHTML = `<svg viewBox="0 0 512 512">${star(420, 92, 34, "#e07a00", 7)}${star(420, 92, 34, "url(#fs1g)")}${star(86, 120, 14, "#fff")}${star(446, 330, 10, "#fff")}</svg>`;
	box.append(h("span", { class: "fs1-glow" }), mark, body, lit);
	return box;
}
/** Google's "G", as its sign-in guidelines ask for on the button. */
function googleG() {
	const g = h("span", {
		class: "fs1-g",
		"aria-hidden": "true"
	});
	g.innerHTML = "<svg viewBox=\"0 0 48 48\"><path fill=\"#EA4335\" d=\"M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z\"/><path fill=\"#4285F4\" d=\"M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z\"/><path fill=\"#FBBC05\" d=\"M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z\"/><path fill=\"#34A853\" d=\"M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z\"/></svg>";
	return g;
}
/** The small language switch: every interface language in its own words; another one reloads the app in it. */
function pickLanguage(host) {
	const now = lang();
	const list = [...LANGS].sort((x, y) => Number(y.id === now) - Number(x.id === now));
	const close = () => s.close();
	const s = h("dialog", {
		class: "sheet bottom fs1-langs",
		"aria-label": fe("fw.lang")
	}, h("div", { class: "sheet-head" }, h("h2", {}, fe("fw.lang")), h("button", {
		class: "icon-btn",
		"aria-label": t("common.close"),
		onclick: close
	}, icon("close", 20))), h("div", { class: "fs1-langlist" }, ...list.map((l) => h("button", {
		class: `fs1-lopt${l.id === now ? " on" : ""}`,
		"aria-pressed": String(l.id === now),
		onclick: () => {
			haptic(8);
			if (l.id === now) close();
			else setLang(l.id);
		}
	}, h("b", {
		lang: l.id,
		dir: l.dir
	}, l.name), l.id === "en" ? "" : h("small", { lang: "en" }, l.en), l.id === now ? icon("check", 16) : ""))));
	s.addEventListener("click", (e) => {
		if (e.target === s) close();
	});
	s.addEventListener("close", () => s.remove());
	host.append(s);
	s.showModal();
}
/** Back on the first screen's sign-in (web: after Google sent the page back): wait for the account, then welcome. */
function resumeSignIn(done, fallback) {
	if (account()) {
		done();
		welcomeBack();
		return;
	}
	let off = () => {};
	const timer = setTimeout(() => {
		off();
		set(FLAG, null);
		fallback();
	}, 9e3);
	off = onAccount((a) => {
		if (!a) return;
		clearTimeout(timer);
		queueMicrotask(() => off());
		done();
		welcomeBack();
	});
}
/** A quick welcome back after signing in on this phone: their character, streak and the next thing to unlock, once
*  their progress has arrived ("Bringing your progress…" until then, at most ~10 s; offline it shows what is here). */
async function welcomeBack() {
	set("obProgress", null);
	set(FLAG, null);
	set("comebackSeen", dayKey(/* @__PURE__ */ new Date()));
	if (document.querySelector("dialog.fs1-wb")) return;
	const sync = await __vitePreload(() => import("./sync-BC8vo4Et.js"), __vite__mapDeps([59,32,2,8,6,7,9,1,10,11,5]), import.meta.url);
	const name = (account()?.name ?? "").trim().split(/\s+/)[0]?.slice(0, 24) ?? "";
	const title = h("h2", { class: "fs1-wb-title" }, name ? fe("fw.wb", { name }) : fe("fw.wbNo"));
	const stage = h("div", {
		class: "fs1-stage",
		"aria-hidden": "true"
	});
	const info = h("div", { class: "fs1-wb-info" }, h("p", { class: "fs1-wb-wait" }, h("span", {
		class: "spinner",
		"aria-hidden": "true"
	}), fe("fw.bringing")));
	const go = h("button", {
		class: "fs1-btn fs1-start",
		onclick: () => {
			haptic(12);
			sfx.tick();
			close();
		}
	}, fe("why.go"));
	const d = h("dialog", {
		class: "fs1 fs1-wb up",
		"aria-label": fe("fw.wbNo")
	}, h("div", {
		class: "fs1-sky",
		"aria-hidden": "true"
	}, h("i"), h("i"), h("i"), h("i"), h("i")), stage, h("div", {
		class: "fs1-mid",
		tabindex: "-1",
		autofocus: true
	}, title, info), h("div", { class: "fs1-foot" }, go));
	const close = () => {
		d.classList.add("out");
		setTimeout(() => d.close(), reduced() ? 0 : 280);
	};
	d.addEventListener("close", () => {
		off();
		d.remove();
	});
	window.addEventListener("hashchange", () => d.open && d.close(), { once: true });
	document.body.append(d);
	d.showModal();
	if (!reduced()) {
		rise(title, 20, { feel: "bouncy" });
		rise(go, 20, {
			delay: 160,
			feel: "bouncy"
		});
	}
	let filled = false;
	const fill = async () => {
		if (filled || !d.isConnected) return;
		filled = true;
		off();
		const who = actor("fs1-actor");
		const light = who ? null : noor("fs1-noor");
		stage.append(hero(who?.el ?? light.el));
		const st = streak();
		const rows = [];
		if (st.days > 0) rows.push(h("div", { class: "fs1-wb-row k-streak" }, h("span", { class: "fs1-wb-ic" }, flame(st.days >= 7 ? 2 : 1, 52)), h("b", {}, fe("fw.streak", { n: st.days }))));
		const co = await __vitePreload(() => import("./coming-DH7tM8xj.js"), __vite__mapDeps([60,3,1,2,4,11,5,7,15,61,16,6,8,9,10,17,18,19,21,20,22,23,24,25,26,27,62,36,34,38,63,64]), import.meta.url);
		const next = co.steps().find((s) => !s.reached);
		if (next) rows.push(h("div", { class: "fs1-wb-row k-next" }, h("span", { class: "fs1-wb-ic art" }, co.art(next)), h("span", {}, h("small", {}, fe("fw.next")), h("b", {}, co.stepTitle(next.id)))));
		info.replaceChildren(...rows);
		if (reduced()) return;
		if (who) {
			popIn(who.el, {
				stiffness: 200,
				damping: 15
			});
			setTimeout(() => {
				squash(who.el, .18);
				who.wave(1800);
				who.face("happy", 2400);
				sfx.shimmer();
			}, 360);
		} else {
			light.hop(1);
			sfx.shimmer();
		}
		stagger(rows, (el, delay) => popIn(el, { delay }), 110, 200);
	};
	let off = () => {};
	const ready = () => !sync.firstSyncPending() || sync.syncStatus().state === "offline" || sync.syncStatus().state === "error";
	if (ready()) fill();
	else {
		off = sync.onSyncStatus(() => {
			if (ready()) setTimeout(() => void fill(), 200);
		});
		setTimeout(() => void fill(), 1e4);
	}
}
//#endregion
export { openFirstScreen, resumeSignIn, signInPending };
