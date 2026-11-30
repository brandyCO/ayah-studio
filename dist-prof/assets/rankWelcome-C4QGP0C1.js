import { n as h } from "./dom-DKhyu8gd.js";
import { t as rt } from "./ranks-BuLb7hfF.js";
import { d as springValues, p as stagger, r as drop, s as own, u as rise } from "./juice-yzn13Wje.js";
import { n as sfx } from "./sfx-Feq6cbZ7.js";
import { o as myFigureCode, t as actor } from "./actor-CKGU5Uxr.js";
import { n as tierEmblem } from "./rankMoment-Crb86dc-.js";
//#region src/ui/rankWelcome.ts
var F = 1e3 / 60;
var play = (el, frames, delay = 0) => {
	own(el);
	return el.animate(frames, {
		duration: (frames.length - 1) * F,
		delay,
		fill: "both",
		easing: "linear"
	});
};
/** A pop: scale from `s0` to 1 with an overshoot, squashing a little as it lands. */
var pop = (s0, k = 420, c = 12) => springValues({
	from: s0,
	to: 1,
	stiffness: k,
	damping: c
}).map((v) => ({ transform: `scale(${(v + (v - 1) * .35).toFixed(3)}, ${(v - (v - 1) * .35).toFixed(3)})` }));
var tierKey = [
	"lantern",
	"star",
	"moon",
	"dawn",
	"sun"
];
var vibrate = (p) => {
	try {
		navigator.vibrate?.(p);
	} catch {}
};
var READY_MIN = 1500;
var READY_MAX = 6e3;
function welcomeReveal(done, tier) {
	const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
	let sel = Math.max(0, Math.min(4, tier() ?? 0));
	const em = h("span", { class: "rw-em" }, tierEmblem(sel));
	const me = still || !myFigureCode() ? null : actor("rw-actor");
	const title = h("h2", {}, rt("rk.leagueTitle", { tier: rt(`rk.tier.${tierKey[sel]}`) }));
	const label = h("span", { class: "rw-label" }, rt("rk.continue"));
	const fill = h("i", { class: "rw-fill" });
	const btn = h("button", {
		class: "rw-btn",
		disabled: true,
		"aria-label": rt("rk.continue")
	}, fill, label);
	const wait = h("p", { class: "rw-wait" }, rt("rk.joinSub"));
	const el = h("div", {
		class: `rw${still ? " still" : ""}`,
		role: "dialog",
		"aria-modal": "true",
		"aria-label": rt("rk.joinTitle")
	}, h("div", { class: "rw-stage" }, h("span", {
		class: "rw-rays",
		"aria-hidden": "true"
	}), h("span", { class: "rw-spark s1" }), h("span", { class: "rw-spark s2" }), h("span", { class: "rw-spark s3" }), em, me ? h("span", { class: "rw-me" }, me.el) : ""), h("div", { class: "rw-text" }, h("p", { class: "rw-kick" }, rt("rk.welcomeKicker")), title, h("p", { class: "rw-line" }, rt("rk.welcomeLine"))), h("div", { class: "rw-foot" }, btn, wait));
	document.body.append(el);
	const t0 = performance.now();
	if (!still) {
		requestAnimationFrame(() => requestAnimationFrame(() => {
			el.classList.add("go");
			drop(em.firstElementChild, {
				height: 240,
				delay: 60
			});
			rise(el.querySelector(".rw-text"), 28, {
				delay: 520,
				feel: "bouncy"
			});
			rise(el.querySelector(".rw-foot"), 36, {
				delay: 680,
				feel: "bouncy"
			});
		}));
		setTimeout(() => {
			sfx.pop(2);
			vibrate(12);
		}, 360);
		setTimeout(() => {
			me?.wave(1400);
		}, 650);
	}
	let ready = false;
	const setReady = () => {
		if (ready) return;
		ready = true;
		const n = tier();
		if (n !== null && n !== sel) {
			sel = Math.max(0, Math.min(4, n));
			em.replaceChildren(tierEmblem(sel));
			title.textContent = rt("rk.leagueTitle", { tier: rt(`rk.tier.${tierKey[sel]}`) });
		}
		btn.disabled = false;
		el.classList.add("ready");
		if (!still) {
			play(btn, pop(.86));
			play(em.firstElementChild, pop(.92, 360, 10));
			sfx.shimmer();
			vibrate(8);
			me?.hop(.8);
			setTimeout(() => me?.cheer(1200), 380);
		}
		btn.focus({ preventScroll: true });
	};
	let loaded = false;
	done.then(() => {
		loaded = true;
	}, () => {
		loaded = true;
	});
	const check = () => {
		const t = performance.now() - t0;
		if (loaded && t >= READY_MIN || t >= READY_MAX) setReady();
		else setTimeout(check, 60);
	};
	check();
	return new Promise((resolve) => {
		btn.addEventListener("click", () => {
			if (!ready || el.classList.contains("out")) return;
			sfx.whoosh();
			const to = document.querySelector(".rk-hero-em")?.getBoundingClientRect();
			const from = em.getBoundingClientRect();
			if (!still && to && to.width) {
				const k = to.width / from.width;
				em.style.setProperty("--fly", `translate(${to.left + to.width / 2 - (from.left + from.width / 2)}px, ${to.top + to.height / 2 - (from.top + from.height / 2)}px) scale(${k})`);
				el.classList.add("fly");
			}
			el.classList.add("out");
			const rows = [...document.querySelectorAll(".rk-list .rk-row")].filter((r) => {
				const b = r.getBoundingClientRect();
				return b.bottom > 0 && b.top < innerHeight;
			});
			if (!still) stagger(rows, (r, delay) => {
				const mine = r.classList.contains("me");
				rise(r, mine ? 44 : 34, {
					delay,
					feel: mine ? "bouncy" : "gentle",
					scale0: mine ? .92 : 1
				});
			}, 55, 120);
			setTimeout(() => {
				el.remove();
				resolve();
			}, still ? 0 : 520);
		});
	});
}
//#endregion
export { welcomeReveal };
