const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./sfx-DY6WIuX1.js","./sfx-Feq6cbZ7.js"])))=>i.map(i=>d[i]);
import { _ as t, d as localMsg, l as lang } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, r as haptic, u as toast } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { t as account, u as supabase } from "./auth-DVcxtb_2.js";
import { $ as wallet, z as shopAdd } from "./garden-gyDagufg.js";
import { l as reduced } from "./juice-yzn13Wje.js";
import { n as star } from "./lightChip-CstGjd--.js";
import { n as lwt, t as DUAS } from "./lampWall-CpJ8bO2t.js";
//#region src/together/lampWall.ts
async function rpc(fn, args = {}) {
	const { data, error } = await (await supabase()).rpc(fn, args);
	if (error) throw new Error(localMsg(error.message));
	return data;
}
var LAMP_SIZES = [
	50,
	100,
	250
];
var KEY = "lampWall";
/** The wall as last seen on this device (shown at once, then refreshed). */
function keptWall() {
	try {
		const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
		return v && Array.isArray(v.lamps) ? v : null;
	} catch {
		return null;
	}
}
async function lampWall() {
	const w = await rpc("rank_lamp_wall", { lim: 80 });
	try {
		localStorage.setItem(KEY, JSON.stringify(w));
	} catch {}
	return w;
}
/** Lights a lamp; throws 'need' without enough Light. */
async function lightLamp(name, he, dua, light, showName) {
	if (wallet() < light) throw new Error("need");
	const id = await rpc("rank_lamp_light", {
		for_name: name,
		he,
		dua,
		amount: light,
		show_name: showName
	});
	shopAdd(`lw:${id}`, light);
	return id;
}
var sayAmeen = (id) => rpc("rank_lamp_ameen", { lamp: id });
var reportLamp = (id) => rpc("rank_lamp_report", { lamp: id });
var removeLamp = (id) => rpc("rank_lamp_remove", { lamp: id });
//#endregion
//#region src/ui/lampWall.ts
var num = (n) => n.toLocaleString();
var sfx = (fn) => void __vitePreload(() => import("./sfx-DY6WIuX1.js").then((m) => fn(m.sfx)), __vite__mapDeps([0,1]), import.meta.url).catch(() => {});
/** A hanging lamp: chain, cap, glass with a flame, the name under it. */
function lampEl(l, i, onTap, fresh = false) {
	const size = l.light >= 250 ? "l" : l.light >= 100 ? "m" : "s";
	const seed = [...l.id].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7);
	const style = `--drop:${12 + seed % 46}px;--fl:${(2.4 + seed % 17 / 10).toFixed(2)}s;--dl:${-((seed >> 4) % 30) / 10}s;--hue:${(seed >> 7) % 3}`;
	return h("button", {
		class: `lw-lamp z-${size}${l.me ? " me" : ""}${l.said ? " said" : ""}${fresh ? " new" : ""}`,
		type: "button",
		style,
		"aria-label": lwt("lw.forName", { name: l.for }),
		onclick: () => onTap(l),
		"data-i": String(i)
	}, h("span", {
		class: "lw-chain",
		"aria-hidden": "true"
	}), h("span", {
		class: "lw-body",
		"aria-hidden": "true"
	}, h("span", { class: "lw-glow" }), h("span", { class: "lw-cap" }), h("span", { class: "lw-glass" }, h("span", { class: "lw-flame" })), h("span", { class: "lw-base" })), h("span", { class: "lw-name" }, l.for), l.ameen ? h("span", { class: "lw-amn" }, icon("hands", 18), num(l.ameen)) : "");
}
function openLampWall(o = {}) {
	const back = h("button", {
		class: "icon-btn lw-back back-btn",
		"aria-label": t("common.close")
	}, icon("back", 22));
	const counts = h("p", { class: "lw-counts small" });
	const wallEl = h("div", { class: "lw-wall" });
	const lightBtn = h("button", { class: "primary brand-btn lw-go" }, icon("lamp", 18), lwt("lw.light"));
	const top = h("header", { class: "lw-top" }, back, h("h1", {}, lwt("lw.title")), h("span", { class: "lw-gap" }));
	const d = h("dialog", {
		class: `lw-page${reduced() ? " still" : ""}`,
		"aria-label": lwt("lw.title")
	}, h("div", {
		class: "lw-sky",
		"aria-hidden": "true"
	}), top, h("div", { class: "lw-head" }, h("p", { class: "lw-sub" }, lwt("lw.sub")), counts), wallEl, h("div", { class: "lw-foot" }, lightBtn, h("p", { class: "small lw-note" }, lwt("lw.note"))));
	let pushed = false;
	try {
		history.pushState({ lampWall: 1 }, "");
		pushed = true;
	} catch {}
	const onPop = () => {
		pushed = false;
		d.close();
	};
	window.addEventListener("popstate", onPop);
	const close = () => {
		if (pushed) history.back();
		else d.close();
	};
	back.onclick = close;
	d.addEventListener("cancel", (e) => {
		e.preventDefault();
		close();
	});
	d.addEventListener("close", () => {
		window.removeEventListener("popstate", onPop);
		d.remove();
		o.onChange?.();
	});
	window.addEventListener("hashchange", () => {
		pushed = false;
		d.close();
	}, { once: true });
	let wall = account() ? keptWall() : null;
	let freshId = "";
	const paint = () => {
		if (!account()) {
			counts.textContent = "";
			lightBtn.hidden = true;
			wallEl.replaceChildren(h("div", { class: "lw-empty" }, h("p", {}, lwt("lw.signIn")), h("button", {
				class: "chip",
				onclick: () => {
					d.close();
					location.hash = "#/ranks";
				}
			}, lwt("lw.toRanks"))));
			return;
		}
		if (!wall) {
			wallEl.replaceChildren(h("p", { class: "lw-empty" }, lwt("lw.loading")));
			return;
		}
		counts.textContent = lwt("lw.counts", {
			w: num(wall.week),
			n: num(wall.total)
		}) + (wall.mine ? ` · ${lwt("lw.mine", { n: num(wall.mine) })}` : "");
		wallEl.replaceChildren(...wall.lamps.length ? [h("div", {
			class: "lw-rail",
			"aria-hidden": "true"
		}), ...wall.lamps.map((l, i) => lampEl(l, i, openLamp, l.id === freshId))] : [h("p", { class: "lw-empty" }, lwt("lw.empty"))]);
	};
	const refresh = async () => {
		if (!account()) return;
		try {
			wall = await lampWall();
			if (d.isConnected) paint();
		} catch (e) {
			if (!wall && d.isConnected) wallEl.replaceChildren(h("p", { class: "lw-empty" }, navigator.onLine ? e.message : lwt("lw.offline")));
		}
	};
	function openLamp(l) {
		haptic(6);
		const du = DUAS[l.dua] ?? DUAS[0];
		const g = l.he ? 0 : 1;
		const s = h("dialog", { class: "sheet bottom lw-sheet" });
		const amen = h("button", {
			class: `primary brand-btn lw-amen${l.said ? " done" : ""}`,
			disabled: l.said || l.me
		}, ...l.said ? [icon("check", 18), lwt("lw.said")] : [icon("hands", 18), lwt("lw.ameen")]);
		const amenN = h("p", { class: "muted small" }, l.ameen ? lwt("lw.ameenN", { n: num(l.ameen) }) : "");
		amen.onclick = async () => {
			amen.disabled = true;
			l.said = true;
			l.ameen += 1;
			amen.textContent = `✓ ${lwt("lw.said")}`;
			amen.classList.add("done");
			amenN.textContent = lwt("lw.ameenN", { n: num(l.ameen) });
			haptic(14);
			sfx((x) => x.shimmer());
			try {
				l.ameen = await sayAmeen(l.id);
				amenN.textContent = lwt("lw.ameenN", { n: num(l.ameen) });
				paint();
			} catch (e) {
				toast(e.message);
			}
		};
		const act = l.me ? h("button", {
			class: "chip lw-rm",
			onclick: async () => {
				if (!confirm(lwt("lw.removeAsk"))) return;
				try {
					await removeLamp(l.id);
					s.close();
					if (wall) {
						wall.lamps = wall.lamps.filter((x) => x.id !== l.id);
						wall.total--;
					}
					paint();
				} catch (e) {
					toast(e.message);
				}
			}
		}, lwt("lw.remove")) : h("button", {
			class: "chip lw-rep",
			onclick: async () => {
				if (!confirm(lwt("lw.reportAsk"))) return;
				try {
					await reportLamp(l.id);
					toast(lwt("lw.reported"));
					s.close();
				} catch (e) {
					toast(e.message);
				}
			}
		}, lwt("lw.report"));
		s.append(h("div", { class: "sheet-head" }, h("h2", {}, lwt("lw.forName", { name: l.for })), h("button", {
			class: "icon-btn",
			"aria-label": t("common.close"),
			onclick: () => s.close()
		}, "✕")), h("div", {
			class: "lw-big",
			"aria-hidden": "true"
		}, lampEl({
			...l,
			ameen: 0
		}, 0, () => {})), h("p", {
			class: "lw-dua-ar",
			dir: "rtl",
			lang: "ar"
		}, du.ar[g]), lang() === "ar" ? "" : h("p", { class: "lw-dua-en" }, du.en[g]), h("p", { class: "muted small" }, lwt("lw.src", { n: du.src }), " · ", l.me ? lwt("lw.yours") : l.by ? lwt("lw.by", { name: l.by }) : lwt("lw.byHidden")), amen, amenN, act);
		s.addEventListener("close", () => s.remove());
		s.addEventListener("click", (e) => {
			if (e.target === s) s.close();
		});
		document.body.append(s);
		s.showModal();
	}
	lightBtn.onclick = () => {
		let he = true, dua = 0, size = LAMP_SIZES[1], showMe = false;
		const s = h("dialog", { class: "sheet bottom lw-sheet lw-form" });
		const name = h("input", {
			class: "lw-in",
			type: "text",
			maxlength: "24",
			placeholder: lwt("lw.namePh"),
			autocomplete: "off",
			"aria-label": lwt("lw.name")
		});
		const go = h("button", { class: "primary brand-btn lw-light" });
		const body = h("div", { class: "lw-form-body" });
		const chip = (on, label, fn, cls = "") => h("button", {
			class: `chip${on ? " on" : ""}${cls}`,
			type: "button",
			"aria-pressed": String(on),
			onclick: () => {
				fn();
				haptic(4);
				paintForm();
			}
		}, label);
		const paintForm = () => {
			const g = he ? 0 : 1;
			const left = wallet();
			const nm = name.value.trim();
			body.replaceChildren(h("label", { class: "lw-lab" }, lwt("lw.name")), name, h("div", { class: "chips" }, chip(he, lwt("lw.him"), () => {
				he = true;
			}), chip(!he, lwt("lw.her"), () => {
				he = false;
			})), h("label", { class: "lw-lab" }, lwt("lw.dua")), h("div", { class: "lw-duas" }, ...DUAS.map((du, i) => h("button", {
				class: `lw-dua${dua === i ? " on" : ""}`,
				type: "button",
				"aria-pressed": String(dua === i),
				onclick: () => {
					dua = i;
					haptic(4);
					paintForm();
				}
			}, h("span", {
				class: "lw-dua-ar",
				dir: "rtl",
				lang: "ar"
			}, du.ar[g]), lang() === "ar" ? "" : h("span", { class: "lw-dua-en small" }, du.en[g])))), h("label", { class: "lw-lab" }, lwt("lw.size")), h("div", { class: "lw-sizes" }, ...LAMP_SIZES.map((n) => h("button", {
				class: `lw-size${size === n ? " on" : ""}`,
				type: "button",
				"aria-pressed": String(size === n),
				onclick: () => {
					size = n;
					haptic(4);
					paintForm();
				}
			}, h("span", {
				class: "lw-mini",
				"aria-hidden": "true"
			}, lampEl({
				id: String(n),
				for: "",
				he,
				dua,
				light: n,
				at: "",
				me: false,
				by: null,
				ameen: 0,
				said: false
			}, 0, () => {})), h("b", {}, lwt(`lw.s${n}`)), h("span", { class: "small" }, star(), ` ${n}`)))), h("div", { class: "chips" }, chip(showMe, lwt("lw.showMe"), () => {
				showMe = !showMe;
			})), go);
			go.disabled = !nm || left < size;
			go.replaceChildren(left < size ? lwt("lw.need", { n: num(size - left) }) : lwt("lw.go", { n: "" }), left < size ? "" : star(), left < size ? "" : ` ${size}`);
			name.focus({ preventScroll: true });
		};
		name.addEventListener("input", () => {
			go.disabled = !name.value.trim() || wallet() < size;
		});
		go.onclick = async () => {
			go.disabled = true;
			try {
				const id = await lightLamp(name.value, he, dua, size, showMe);
				freshId = id;
				haptic(24);
				sfx((x) => {
					x.pop(0, true);
					x.shimmer();
				});
				toast(lwt("lw.lit"));
				s.close();
				const mine = {
					id,
					for: name.value.trim().replace(/\s+/g, " "),
					he,
					dua,
					light: size,
					at: (/* @__PURE__ */ new Date()).toISOString(),
					me: true,
					by: null,
					ameen: 0,
					said: false
				};
				if (wall) {
					wall.lamps.unshift(mine);
					wall.total++;
					wall.week++;
					wall.mine++;
				} else wall = {
					total: 1,
					week: 1,
					mine: 1,
					lamps: [mine]
				};
				paint();
				wallEl.scrollIntoView({
					block: "start",
					behavior: reduced() ? "auto" : "smooth"
				});
				refresh();
			} catch (e) {
				toast(e.message === "need" ? lwt("lw.need", { n: num(size - wallet()) }) : e.message);
				go.disabled = false;
			}
		};
		s.append(h("div", { class: "sheet-head" }, h("h2", {}, icon("lamp", 18), lwt("lw.light")), h("button", {
			class: "icon-btn",
			"aria-label": t("common.close"),
			onclick: () => s.close()
		}, "✕")), h("p", { class: "muted small" }, star(), ` ${num(wallet())}`), body);
		paintForm();
		s.addEventListener("close", () => s.remove());
		s.addEventListener("click", (e) => {
			if (e.target === s) s.close();
		});
		document.body.append(s);
		s.showModal();
	};
	paint();
	document.body.append(d);
	d.showModal();
	refresh();
}
//#endregion
export { openLampWall };
