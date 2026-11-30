const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./ranks-DN_udw2X.js","./ranks-LCPRA48y.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./dist-5ubE-ycm.js","./config-CTbKjme1.js","./auth-DVcxtb_2.js","./journey-DH50JNp1.js","./prefs-Dousdwez.js","./rankDay-DEGU64ki.js","./garden-gyDagufg.js","./fireDays-D506bqjm.js","./xp-BAT43tP9.js"])))=>i.map(i=>d[i]);
import { _ as t } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, r as haptic, u as toast } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { W as streak } from "./journey-DH50JNp1.js";
import { $ as wallet } from "./garden-gyDagufg.js";
import { a as seasonNow } from "./wardrobe-s-Wc8i5V.js";
import { n as limitedNow, r as thisWeek, t as limitedIn } from "./limited-DsSdRRjf.js";
import { d as roomLookShown, f as roomTrying, i as buyRoom, m as setRoomTry, n as SLOTS, o as ownsRoom, p as setRoomLook, t as ROOM_ITEMS, u as roomLook } from "./roomItems-CBf4goP3.js";
import { t as rt } from "./ranks-BuLb7hfF.js";
import { l as reduced } from "./juice-yzn13Wje.js";
import { n as sfx } from "./sfx-Feq6cbZ7.js";
import { t as actor } from "./actor-CKGU5Uxr.js";
import { t as nwt } from "./news-CXknTKyw.js";
import { c as itemArt, l as rugTop, o as specialNow, s as SLOT_BOX, t as backSvg } from "./room-Cowg4oez.js";
//#region src/ui/roomShop.ts
var GLOW = "<defs><radialGradient id=\"rmglow\" cx=\".5\" cy=\".5\" r=\".5\"><stop offset=\"0\" stop-color=\"#ffd27a\" stop-opacity=\".55\"/><stop offset=\"1\" stop-color=\"#ffd27a\" stop-opacity=\"0\"/></radialGradient><clipPath id=\"rmglass\"><path d=\"M33 98V54Q33 33 64 33Q95 33 95 54V98Z\"/></clipPath></defs>";
function tileArt(slot, id) {
	if (slot === "rug") return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="100" height="100" fill="#c99a6a"/>${[
		20,
		40,
		60,
		80
	].map((y) => `<path d="M0 ${y}H100" stroke="#b8885a" stroke-width="1"/>`).join("")}${rugTop(id ?? void 0)}</svg>`;
	const [x, y, w, hh] = SLOT_BOX[slot];
	return `<svg viewBox="${x} ${y} ${w} ${hh}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${GLOW}${`<rect x="${x - 200}" y="${y - 200}" width="${w + 400}" height="${346 - y}" fill="#f3e2c7"/><rect x="${x - 200}" y="146" width="${w + 400}" height="260" fill="#c99a6a"/>`}${slot === "curtain" || slot === "view" ? "<path d=\"M26 104V52Q26 26 64 26Q102 26 102 52V104Z\" fill=\"#c08a52\"/><path d=\"M33 98V54Q33 33 64 33Q95 33 95 54V98Z\" fill=\"#9fd8ff\"/>" : ""}${id ? itemArt(id, slot, false, true) : ""}</svg>`;
}
var name = (id) => rt(`rs.i.${id}`);
function openRoomShop(onChange, sit = null, opt = {}) {
	let slot = opt.slot ?? "plant";
	const close = () => d.close();
	const hr = (/* @__PURE__ */ new Date()).getHours();
	const sky = hr >= 5 && hr < 8 ? "dawn" : hr >= 8 && hr < 16 ? "day" : hr >= 16 && hr < 19 ? "dusk" : "night";
	const view = h("div", { class: "rs-view" });
	const purse = h("span", { class: "rs-purse" });
	const tabs = h("div", {
		class: "rs-tabs",
		role: "tablist"
	});
	const tryBar = h("div", {
		class: "rs-try",
		hidden: true
	});
	const grid = h("div", { class: "rs-grid" });
	const season = seasonNow();
	const d = h("dialog", { class: `sheet bottom rs-sheet${opt.inRoom ? " in-room" : ""}` }, h("div", { class: "sheet-head" }, h("h2", {}, rt("rs.title")), purse, h("button", {
		class: "icon-btn",
		"aria-label": t("common.close"),
		onclick: close
	}, "✕")), opt.inRoom ? "" : view, season ? h("p", { class: "small rs-season" }, rt("rs.season", { name: rt(`rs.s.${season}`) })) : "", tryBar, tabs, grid, h("p", { class: "muted small rs-sub" }, nwt("nw.tryHint"), " ", rt("rs.sub")));
	const full = opt.inRoom ? document.querySelector(".rm-full") : null;
	full?.classList.add("decorating");
	d.addEventListener("close", () => {
		d.remove();
		full?.classList.remove("decorating");
		if (roomTrying()) {
			setRoomTry(null);
			onChange();
		}
	});
	d.addEventListener("click", (e) => {
		if (e.target === d) close();
	});
	window.addEventListener("hashchange", close, { once: true });
	const paint = () => {
		const look = roomLookShown();
		const svg = backSvg(sky, Math.max(streak().best, streak().days), false, look, season, reduced(), {
			days: streak().days,
			special: specialNow()
		});
		const old = view.querySelector(".rm-back");
		if (opt.inRoom) {} else if (old) old.outerHTML = svg;
		else {
			view.innerHTML = svg;
			const a = actor("rm-actor", sit);
			if (a) view.append(h("span", {
				class: "rm-cushion",
				"aria-hidden": "true"
			}), a.el);
		}
		purse.textContent = `✦ ${wallet()}`;
		tabs.replaceChildren(...SLOTS.map((s) => h("button", {
			class: `chip${s === slot ? " on" : ""}`,
			role: "tab",
			"aria-selected": String(s === slot),
			onclick: () => {
				slot = s;
				paint();
			}
		}, rt(`rs.${s}`))));
		const items = ROOM_ITEMS.filter((i) => i.slot === slot);
		const cur = roomLook()[slot] ?? null;
		const tr = roomTrying();
		paintTry();
		const none = h("button", {
			class: `rs-tile${cur ? "" : " on"}`,
			type: "button",
			onclick: () => put(null)
		}, h("span", { class: "rs-art" }), h("span", { class: "rs-name" }, slot === "rug" || slot === "wall" || slot === "floor" || slot === "view" ? rt("rs.default") : rt("rs.none")));
		none.querySelector(".rs-art").innerHTML = tileArt(slot, null);
		grid.replaceChildren(none, ...items.map((it) => tile(it, cur === it.id, tr?.slot === slot && tr.id === it.id)));
	};
	let sendT = 0;
	const share = () => {
		clearTimeout(sendT);
		sendT = window.setTimeout(() => void __vitePreload(() => import("./ranks-DN_udw2X.js").then((m) => m.sendRoom()), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14]), import.meta.url), 3e3);
	};
	const put = (id) => {
		setRoomTry(null);
		setRoomLook(slot, id);
		haptic(6);
		sfx.tick();
		paint();
		onChange();
		share();
	};
	const tryOn = (it) => {
		const tr = roomTrying();
		if (tr && tr.slot === it.slot && tr.id === it.id) setRoomTry(null);
		else {
			slot = it.slot;
			setRoomTry(it.slot, it.id);
		}
		haptic(6);
		sfx.tick();
		paint();
		onChange();
	};
	function paintTry() {
		const tr = roomTrying();
		const it = tr?.id ? ROOM_ITEMS.find((r) => r.id === tr.id) : null;
		tryBar.hidden = !it;
		if (!it) {
			tryBar.replaceChildren();
			return;
		}
		const away = !!it.limited && limitedNow(thisWeek()) !== `rm:${it.id}`;
		const n = it.limited ? limitedIn(`rm:${it.id}`, thisWeek()) : -1;
		tryBar.replaceChildren(h("span", { class: "rs-try-t" }, nwt("nw.trying", { name: name(it.id) })), it.win ? h("span", { class: "rs-how" }, rt(`rs.win${it.win}`)) : away ? h("span", { class: "rs-how" }, n === 1 ? rt("rs.limNext") : rt("rs.limBack", { n })) : h("button", {
			class: "primary brand-btn rs-try-get",
			type: "button",
			onclick: () => void ask(it)
		}, nwt("nw.tryGet"), ` · ✦ ${it.price}`), h("button", {
			class: "chip",
			type: "button",
			onclick: () => {
				setRoomTry(null);
				haptic(6);
				paint();
				onChange();
			}
		}, nwt("nw.tryOff")));
	}
	const tile = (it, on, trying = false) => {
		const own = ownsRoom(it);
		const away = !!it.limited && limitedNow(thisWeek()) !== `rm:${it.id}`;
		const n = it.limited ? limitedIn(`rm:${it.id}`, thisWeek()) : -1;
		const back = n === 1 ? rt("rs.limNext") : rt("rs.limBack", { n });
		const el = h("button", {
			class: `rs-tile r-${it.r}${on ? " on" : ""}${own ? "" : " locked"}${trying ? " trying" : ""}`,
			type: "button",
			"aria-pressed": String(on || trying),
			onclick: () => own ? put(it.id) : tryOn(it)
		}, h("span", { class: "rs-rar" }, rt(`rs.r.${it.r}`)), h("span", { class: "rs-art" }), h("span", { class: "rs-name" }, name(it.id)), own ? "" : it.win ? h("span", { class: "rs-how" }, rt(`rs.win${it.win}`)) : away ? h("span", { class: "rs-how" }, icon("lock", 18), back) : h("span", { class: "rs-price" }, `✦ ${it.price}`, it.limited ? h("small", {}, ` · ${rt("rs.limNow")}`) : ""));
		el.querySelector(".rs-art").innerHTML = tileArt(it.slot, it.id);
		return el;
	};
	const ask = async (it) => {
		const left = wallet();
		if (left < (it.price ?? 0)) {
			toast(rt("rs.short", { n: (it.price ?? 0) - left }));
			return;
		}
		const q = h("dialog", { class: "sheet rs-ask" }, h("div", { class: "rs-art big" }), h("p", {}, rt("rs.buy", {
			name: name(it.id),
			n: it.price ?? 0
		})), h("div", { class: "chips" }, h("button", {
			class: "chip",
			onclick: () => q.close()
		}, t("common.cancel")), h("button", {
			class: "primary brand-btn",
			onclick: () => {
				q.close();
				if (!buyRoom(it)) return;
				setRoomTry(null);
				sfx.pop();
				haptic(14);
				toast(rt("rs.got", { name: name(it.id) }));
				slot = it.slot;
				paint();
				onChange();
				share();
				(opt.inRoom ? document.querySelector(".rm-full .rm-back") : view.querySelector("svg"))?.animate([{
					transform: "scale(1.03)",
					filter: "brightness(1.15)"
				}, {
					transform: "none",
					filter: "none"
				}], {
					duration: 500,
					easing: "ease-out"
				});
			}
		}, rt("rs.buyGo"))));
		q.querySelector(".rs-art").innerHTML = tileArt(it.slot, it.id);
		q.addEventListener("close", () => q.remove());
		document.body.append(q);
		q.showModal();
	};
	document.body.append(d);
	paint();
	d.showModal();
}
//#endregion
export { tileArt as n, openRoomShop as t };
