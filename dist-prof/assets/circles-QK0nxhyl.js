const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./family-COyZjJNx.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./dom-DKhyu8gd.js","./quran-B448pIRj.js","./translations-B1_eCan4.js","./prefs-Dousdwez.js","./auth-DVcxtb_2.js","./config-CTbKjme1.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./dist-5ubE-ycm.js","./kids-BhSadXWQ.js","./circles-BVRDJbsT.js","./family-CUAwtMO1.js"])))=>i.map(i=>d[i]);
import { _ as t } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, u as toast } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { r as lastRead } from "./prefs-Dousdwez.js";
import { o as onAccount, t as account } from "./auth-DVcxtb_2.js";
import { i as joinCircle, n as errorText, o as loadCircles, s as previewCircle } from "./circles-BVRDJbsT.js";
import { n as openAccount } from "./account-eEMAHJtF.js";
//#region src/ui/circles.ts
var members = (n) => t(n === 1 ? "circ.member1" : "circ.members", { n });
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
var head = (text, close) => h("div", { class: "sheet-head" }, h("h2", {}, text), h("button", {
	class: "icon-btn",
	"aria-label": t("common.close"),
	onclick: close
}, "✕"));
var firstName = () => (account()?.name ?? "").split(" ")[0].slice(0, 40);
/** Circles need an account: offers sign-in (everything else in the app works without). */
function needAccount(body, why) {
	if (account()) return false;
	body.replaceChildren(h("p", {}, why), h("p", { class: "muted small" }, t("circ.noAccountNote")), h("button", {
		class: "primary",
		onclick: () => openAccount()
	}, t("circ.signIn")));
	return true;
}
/** ☰ → Family circles. */
function openCircles() {
	const body = h("div", { class: "circles" });
	const d = sheet("circles-sheet", head(t("menu.circles"), () => d.close()), body);
	const off = onAccount(() => void draw());
	d.addEventListener("close", off);
	async function draw() {
		if (needAccount(body, t("circ.why"))) return;
		body.replaceChildren(h("p", { class: "muted" }, h("span", { class: "spinner" }), " Loading your circles…"));
		let list;
		try {
			list = await loadCircles();
		} catch (e) {
			body.replaceChildren(h("p", { class: "muted" }, navigator.onLine ? t("circ.loadAllFailed", { msg: errorText(e) }) : t("circ.offline")));
			return;
		}
		list = list.filter((st) => st.circle.kind === "family");
		body.replaceChildren(...list.map((st) => h("button", {
			class: "menu-item circle-row",
			onclick: () => {
				d.close();
				__vitePreload(() => import("./family-COyZjJNx.js").then((m) => m.openFamily(st.circle.id)), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14]), import.meta.url);
			}
		}, h("span", {
			class: "fam-row-icon",
			"aria-hidden": "true"
		}, icon("lamp", 22)), h("span", { class: "circle-row-text" }, h("b", {}, st.circle.name), h("span", { class: "muted small" }, t("fam.rowSub", { n: st.members.length }))))), ...list.length ? [] : [h("p", { class: "muted" }, t("circ.none"))], h("div", { class: "row" }, h("button", {
			class: "primary",
			onclick: () => void __vitePreload(() => import("./family-COyZjJNx.js").then((m) => m.createFamilyForm((id) => {
				d.close();
				m.openFamily(id);
			})), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14]), import.meta.url)
		}, t("fam.familyChip")), h("button", {
			class: "chip",
			onclick: () => joinForm()
		}, t("circ.joinCode"))));
	}
	function joinForm() {
		const code = h("input", {
			class: "search",
			maxlength: 60,
			placeholder: t("circ.codePh"),
			"aria-label": t("circ.codePh")
		});
		body.replaceChildren(h("form", {
			class: "circle-form",
			onsubmit: (e) => {
				e.preventDefault();
				const c = code.value.trim().split(/[?#]/)[0].replace(/\/+$/, "").split("/").pop().toUpperCase();
				if (!/^[A-HJ-NP-Z2-9]{8}$/.test(c)) return toast(t("circ.badCode"));
				d.close();
				location.hash = `#/join/${c}`;
			}
		}, h("label", {}, t("circ.codeLabel"), code), h("div", { class: "row" }, h("button", {
			class: "chip",
			type: "button",
			onclick: () => void draw()
		}, t("common.back")), h("button", {
			class: "primary",
			type: "submit"
		}, t("gate.continue")))));
		code.focus();
	}
	draw();
}
/** Opens a circle the user is in (after joining from an invite link). */
async function openCircle(id) {
	if ((await loadCircles().catch(() => [])).find((x) => x.circle.id === id)?.circle.kind === "family") return void __vitePreload(() => import("./family-COyZjJNx.js").then((m) => m.openFamily(id)), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14]), import.meta.url);
	openCircles();
}
var PENDING = "pendingJoin";
/** After a web sign-in (which returns to the app's address without the hash), resume the join. */
function resumePendingJoin() {
	let code = null;
	try {
		code = sessionStorage.getItem(PENDING);
	} catch {}
	if (!code) return;
	onAccount((a) => {
		if (!a) return;
		try {
			sessionStorage.removeItem(PENDING);
		} catch {}
		if (!location.hash.startsWith("#/join/")) location.hash = `#/join/${code}`;
	});
}
async function showJoin(root, code) {
	code = code.toUpperCase();
	const body = h("div", { class: "join" });
	root.append(h("header", { class: "topbar" }, h("a", {
		class: "icon-btn back-btn",
		href: "#/",
		"aria-label": t("circ.home")
	}, icon("back", 22)), h("div", { class: "brand" }, h("h1", {}, t("circ.one")), h("p", { class: "muted" }, t("circ.invitation")))), body);
	async function draw() {
		if (!account()) {
			try {
				sessionStorage.setItem(PENDING, code);
			} catch {}
			needAccount(body, t("circ.invitedWhy"));
			return;
		}
		body.replaceChildren(h("p", { class: "muted" }, h("span", { class: "spinner" }), " Loading…"));
		let info;
		try {
			info = await previewCircle(code);
		} catch (e) {
			body.replaceChildren(h("p", {}, navigator.onLine ? t("circ.inviteFailed", { msg: errorText(e) }) : t("circ.inviteOffline")));
			return;
		}
		if (!info) {
			body.replaceChildren(h("p", {}, t("circ.inviteInvalid")), h("a", {
				class: "chip",
				href: "#/"
			}, t("circ.goToApp")));
			return;
		}
		const name = h("input", {
			class: "search",
			maxlength: 40,
			value: firstName(),
			"aria-label": t("fam.meAria")
		});
		const btn = h("button", {
			class: "primary",
			type: "submit"
		}, t("circ.join"));
		body.replaceChildren(h("div", { class: "join-card" }, h("h2", {}, info.name), h("p", { class: "muted" }, members(info.members))), h("form", {
			class: "circle-form",
			onsubmit: async (e) => {
				e.preventDefault();
				if (!name.value.trim()) return toast(t("circ.writeName"));
				btn.disabled = true;
				try {
					const id = await joinCircle(code, name.value);
					try {
						sessionStorage.setItem("openCircle", id);
					} catch {}
					location.hash = lastRead();
				} catch (err) {
					toast(errorText(err));
					btn.disabled = false;
				}
			}
		}, h("label", {}, t("circ.yourName"), name), btn));
	}
	const off = onAccount(() => void draw());
	return () => off();
}
//#endregion
export { openCircle, openCircles, resumePendingJoin, showJoin };
