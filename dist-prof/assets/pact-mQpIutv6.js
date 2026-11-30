const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./esm-BLNUsuAl.js","./preload-helper-pLTTlFDv.js","./dist-5ubE-ycm.js","./celebrate-LPPESpMk.js","./celebrate-BWXqjiGI.js","./i18n-BgKUMknB.js","./dom-DKhyu8gd.js","./theme-k6MlSVrf.js","./prefs-Dousdwez.js","./badges-z1i7X8Bw.js","./auth-DVcxtb_2.js","./config-CTbKjme1.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./journey-DH50JNp1.js","./badges-1NrKG80W.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./rig-DinEcAO4.js","./actor-CKGU5Uxr.js","./figure-DfeiMjwb.js","./actor-GfJUNNEW.css","./flat-G2nwEkfk.js","./roomHQ-aNJMU2Yd.js","./chest-BTJAliGK.js","./chest-Bj_KfdK1.css","./badge-vC6k9b-a.js","./offscreen-DBRBPcqs.js","./hifzBadge-CJFELdWd.js","./flame-KPLhSS4M.js","./flatFireCore-GQkK2sUz.js","./sparks-DhqDqWPz.js","./flare-CURCBox0.js","./moments-C6Di4vpj.js","./fps-CSlqGfIj.js","./celebrate-CH1BvB1y.css","./cel-DOWREmse.css"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, r as haptic, u as toast } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { i as isNative } from "./native-CXvNFce-.js";
import { t as account } from "./auth-DVcxtb_2.js";
import { a as tabBar } from "./tabs-C8ZWIKu0.js";
import { t as rt } from "./ranks-BuLb7hfF.js";
import { a as leavePact, c as pactLink, i as joinPact, l as pactPreview, n as createPact, r as flushPactMark, s as myPacts, t as claimPact } from "./pacts-CQENAbWk.js";
import { t as akt } from "./adhkar-BOP7zSGM.js";
import { t as chest } from "./chest-BTJAliGK.js";
import { i as avatar } from "./rankAvatars-CpXZPCtb.js";
import { n as openAccount } from "./account-eEMAHJtF.js";
//#region src/ui/pact.ts
var PENDING = "pendingPact";
async function share(code) {
	const url = pactLink(code);
	const text = akt("bp.shareText");
	try {
		if (isNative()) {
			const { Share } = await __vitePreload(async () => {
				const { Share } = await import("./esm-BLNUsuAl.js");
				return { Share };
			}, __vite__mapDeps([0,1,2]), import.meta.url);
			await Share.share({
				title: akt("bp.title"),
				text,
				url
			});
			return;
		}
		if (navigator.share) {
			await navigator.share({
				title: akt("bp.title"),
				text,
				url
			});
			return;
		}
	} catch (e) {
		if (e.name === "AbortError") return;
	}
	try {
		await navigator.clipboard.writeText(`${text}\n${url}`);
		toast(akt("bp.copied"));
	} catch {
		toast(url);
	}
}
var moons = (nights, tonight, over) => h("span", {
	class: "bp-moons",
	"aria-label": akt("bp.kept", { n: nights.length })
}, ...Array.from({ length: 7 }, (_, k) => h("i", { class: `bp-moon${nights.includes(k + 1) ? " on" : ""}${!over && k + 1 === tonight ? " now" : ""}` })));
function pactCard(p, repaint) {
	const mine = p.members.find((m) => m.face.me)?.nights.length ?? 0;
	const everyone = p.members.length >= 2 && p.members.every((m) => m.nights.length >= 7);
	const light = mine * 5 + (everyone ? 50 : 0);
	const open = async (el) => {
		const r = await claimPact(p).catch((e) => {
			toast(e.message);
			return null;
		});
		if (!r) {
			repaint();
			return;
		}
		await (await __vitePreload(() => import("./celebrate-LPPESpMk.js"), __vite__mapDeps([3,4,5,1,6,7,2,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37]), import.meta.url)).celebrate({
			kind: "chest",
			title: akt("bp.title"),
			sub: r.everyone ? akt("bp.everyone") : akt("bp.kept", { n: r.kept })
		}, el, r.light);
		repaint();
	};
	return h("div", { class: "bp-card" }, h("div", { class: "me-row" }, h("b", {}, icon("moon", 18), akt("bp.title")), h("span", { class: "muted small" }, p.over ? akt("bp.over") : akt("bp.night", { n: Math.min(7, p.night) }))), h("div", { class: "bp-members" }, ...p.members.map((m) => h("div", { class: "bp-row" }, avatar(m.face.private ? null : m.face.avatar ?? 0, m.face.tier ?? 0, 28, m.face.frame ?? 0, m.face.figure), h("span", { class: "bp-name" }, m.face.me ? akt("bp.you") : m.face.name ?? rt("rk.private")), moons(m.nights, p.night, p.over)))), p.code ? h("button", {
		class: "chip",
		onclick: () => {
			haptic();
			share(p.code);
		}
	}, `＋ ${akt("bp.invite")}`) : "", p.over && !p.claimed ? chest(light, "ready", akt("bp.open"), (el) => void open(el)) : "", p.members.length === 1 && !p.code ? h("button", {
		class: "chip",
		onclick: async () => {
			await leavePact(p.id).catch(() => {});
			repaint();
		}
	}, akt("bp.leave")) : "");
}
/** Fills the pact part of Me's du'a card. */
async function paintPacts(slot) {
	const repaint = () => void paintPacts(slot);
	const start = h("button", {
		class: "chip bp-start",
		onclick: async () => {
			haptic();
			if (!account()) {
				openAccount();
				return;
			}
			try {
				await share((await createPact()).code);
			} catch (e) {
				toast(e.message);
			}
			repaint();
		}
	}, icon("moon", 18), akt("bp.start"));
	start.title = akt("bp.help");
	if (!account()) {
		slot.replaceChildren(start);
		return;
	}
	flushPactMark();
	resumePendingPact();
	let list = [];
	try {
		list = await myPacts();
	} catch {
		slot.replaceChildren();
		return;
	}
	const running = list.filter((p) => !p.over || !p.claimed);
	slot.replaceChildren(...running.map((p) => pactCard(p, repaint)), running.some((p) => !p.over) ? "" : start);
}
/** #/bp/{code}: the invite. */
async function showPactInvite(root, code) {
	const box = h("div", { class: "rk-invite me-card bp-invite" }, h("p", { class: "muted" }, akt("bp.loading")));
	root.append(h("header", { class: "topbar" }, h("div", { class: "brand" }, h("h1", {}, akt("bp.title")))), box, tabBar("me"));
	const p = await pactPreview(code).catch(() => null);
	if (!p) {
		box.replaceChildren(h("p", {}, akt("bp.bad")));
		return () => {};
	}
	const done = () => {
		location.hash = "#/goals";
	};
	const go = async () => {
		try {
			await joinPact(code);
		} catch (e) {
			toast(e.message);
			return;
		}
		done();
	};
	const who = p.from.name ?? rt("rk.private");
	box.replaceChildren(h("div", {
		class: "bp-invite-art",
		"aria-hidden": "true"
	}, ...Array.from({ length: 7 }, () => h("i", { class: "bp-moon on" }))), h("h2", {}, akt("bp.inviteTitle", { name: who })), h("p", { class: "muted" }, p.open || p.joined ? akt("bp.inviteSub") : akt("bp.closed")), p.joined ? h("button", {
		class: "primary brand-btn",
		onclick: done
	}, akt("bp.see")) : !p.open ? h("a", {
		class: "chip",
		href: "#/goals"
	}, akt("bp.see")) : account() ? h("button", {
		class: "primary brand-btn",
		onclick: go
	}, akt("bp.join")) : h("button", {
		class: "primary brand-btn",
		onclick: () => {
			try {
				sessionStorage.setItem(PENDING, code);
			} catch {}
			openAccount();
		}
	}, akt("bp.signIn")));
	return () => {};
}
/** A pact invite opened before signing in: joined once the account is there. */
async function resumePendingPact() {
	let code = null;
	try {
		code = sessionStorage.getItem(PENDING);
	} catch {}
	if (!code || !account()) return;
	try {
		sessionStorage.removeItem(PENDING);
		await joinPact(code);
		location.hash = "#/goals";
	} catch (e) {
		toast(e.message);
	}
}
//#endregion
export { paintPacts, showPactInvite };
