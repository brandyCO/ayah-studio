import { _ as t, i as errMsg } from "./i18n-BgKUMknB.js";
import { n as h, r as haptic } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { o as onAccount, t as account } from "./auth-DVcxtb_2.js";
import { i as relightPreview, n as giveRelight } from "./relight-CBSa0wyk.js";
import { t as flame } from "./flame-KPLhSS4M.js";
import { n as openAccount } from "./account-eEMAHJtF.js";
//#region src/ui/relight.ts
var PENDING = "pendingRelight";
/** After a web sign-in (which returns without the address), come back to the relight. */
function resumePendingRelight() {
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
		if (!location.hash.startsWith("#/relight/")) location.hash = `#/relight/${code}`;
	});
}
async function showRelight(root, code) {
	const art = h("div", { class: "rl-flame" });
	const title = h("h1", {}, "");
	const sub = h("p", { class: "rl-sub" }, "");
	const act = h("div", { class: "rl-act" });
	root.append(h("div", { class: "relight" }, art, title, sub, act, h("a", {
		class: "chip rl-home",
		href: "#/me"
	}, t("rl.toApp"))));
	let p = null;
	const draw = () => {
		if (!p) {
			art.replaceChildren(flame(0, 160));
			title.textContent = t("rl.invalid");
			sub.textContent = "";
			act.replaceChildren();
			return;
		}
		const lit = p.state === "relit";
		art.replaceChildren(flame(lit ? 2 : 0, 160));
		title.textContent = lit ? t("rl.relitTitle", { name: p.name }) : t("rl.outTitle", {
			name: p.name,
			n: p.streak
		});
		sub.textContent = lit ? p.helper ? t("rl.relitByLine", { name: p.helper }) : "" : p.state === "expired" ? t("rl.expired") : t("rl.ask", { name: p.name });
		act.replaceChildren();
		if (p.state !== "open") return;
		if (p.mine) {
			act.append(h("p", { class: "muted" }, t("rl.yours")));
			return;
		}
		if (!account()) {
			act.append(h("p", { class: "muted small" }, t("rl.signInWhy")), h("button", {
				class: "primary brand-btn",
				onclick: () => {
					try {
						sessionStorage.setItem(PENDING, code);
					} catch {}
					openAccount();
				}
			}, t("rl.signIn")));
			return;
		}
		const btn = h("button", {
			class: "primary brand-btn rl-btn",
			onclick: async () => {
				btn.disabled = true;
				try {
					await giveRelight(code);
					haptic(60);
					p = {
						...p,
						state: "relit",
						helper: account()?.name.split(/\s+/)[0] ?? null
					};
					art.classList.add("catch");
					draw();
				} catch (e) {
					btn.disabled = false;
					sub.textContent = errMsg(e);
				}
			}
		}, icon("flame", 18), t("rl.relight"));
		act.append(btn);
	};
	const load = async () => {
		try {
			p = await relightPreview(code);
		} catch {
			p = null;
		}
		draw();
	};
	await load();
	return onAccount(() => void load());
}
//#endregion
export { resumePendingRelight, showRelight };
