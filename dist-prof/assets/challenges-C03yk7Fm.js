const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./celebrate-LPPESpMk.js","./celebrate-BWXqjiGI.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./dom-DKhyu8gd.js","./theme-k6MlSVrf.js","./dist-5ubE-ycm.js","./prefs-Dousdwez.js","./badges-z1i7X8Bw.js","./auth-DVcxtb_2.js","./config-CTbKjme1.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./journey-DH50JNp1.js","./badges-1NrKG80W.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./rig-DinEcAO4.js","./actor-CKGU5Uxr.js","./figure-DfeiMjwb.js","./actor-GfJUNNEW.css","./flat-G2nwEkfk.js","./roomHQ-aNJMU2Yd.js","./chest-BTJAliGK.js","./chest-Bj_KfdK1.css","./badge-vC6k9b-a.js","./offscreen-DBRBPcqs.js","./hifzBadge-CJFELdWd.js","./flame-KPLhSS4M.js","./flatFireCore-GQkK2sUz.js","./sparks-DhqDqWPz.js","./flare-CURCBox0.js","./moments-C6Di4vpj.js","./fps-CSlqGfIj.js","./celebrate-CH1BvB1y.css","./cel-DOWREmse.css","./tasbih-DOrwLLGl.js","./goals-BgaaXTVt.js","./adhkar-B2NQLVw5.js","./rankDay-DEGU64ki.js","./dayLanterns-CizzF_Ej.js","./icons-YSrudWjy.js","./duas-CpfHGyv3.js","./adhkar-BOP7zSGM.js","./tabs-DS6k9DWr.js","./tabs-C8ZWIKu0.js","./daily-GYgda20i.js","./playerHub-CXBNGFz8.js","./actor-CIedst_D.js","./goals-C6E3COJQ.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, r as haptic, u as toast } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { t as account } from "./auth-DVcxtb_2.js";
import { d as lampOf } from "./shop-RfHrp5M9.js";
import { t as clt } from "./challenges-CIyLwvG0.js";
import { C as claimDuel, Gt as staleFirst, Jt as teamWithFriend, S as claimChallenge, Ut as socialPulse, _ as cancelChallenge, et as myChallenges, l as answerChallenge, nt as myDuel, o as StaleMiss, t as CHALLENGE_KINDS, v as challengeFriend } from "./ranks-LCPRA48y.js";
import { n as chestArt, r as chestTier } from "./chest-BTJAliGK.js";
/* empty css                    */
import { i as avatar } from "./rankAvatars-CpXZPCtb.js";
import { t as lampPill } from "./lampPill-B5CiAqZJ.js";
//#region src/ui/challenges.ts
var num = (n) => n.toLocaleString();
var ICON = {
	read: "sparkle",
	pages: "book",
	listen: "listen",
	lessons: "sprout",
	adhkar: "sun",
	dhikr: "beads"
};
var myFig = () => {
	try {
		return localStorage.getItem("rankFigure") || null;
	} catch {
		return null;
	}
};
var meDisc = (size) => avatar(0, 0, size, 0, myFig());
var theirDisc = (r, size) => avatar(r?.private ? null : r?.avatar ?? 0, r?.tier ?? 0, size, r?.frame ?? 0, r?.private ? null : r?.figure);
var kindOf = (c) => c.kind ?? "read";
function sheet(title, ...body) {
	const close = () => d.close();
	const d = h("dialog", { class: "sheet bottom" }, h("div", { class: "sheet-head" }, h("h2", {}, title), h("button", {
		class: "icon-btn",
		"aria-label": "✕",
		onclick: close
	}, "✕")), ...body);
	d.addEventListener("close", () => d.remove());
	d.addEventListener("click", (e) => {
		if (e.target === d) close();
	});
	window.addEventListener("hashchange", close, { once: true });
	document.body.append(d);
	d.showModal();
	return d;
}
/** The shared goal of a team quest, for two friends over 7 days. */
var TEAM_GOAL = {
	read: 1400,
	pages: 70,
	listen: 210,
	lessons: 14,
	adhkar: 14,
	dhikr: 2e3
};
/** "Challenge Yusuf": a race or a team quest, then the good deed; it is sent straight to them. */
function openChallengePicker(friend, after) {
	let team = false;
	const sub = h("p", { class: "muted small" });
	const kinds = h("div", { class: "cl-kinds" });
	const mode = (on, label) => h("button", {
		class: "chip",
		type: "button",
		role: "radio",
		onclick: () => {
			team = on;
			haptic(6);
			paint();
		}
	}, label);
	const race = mode(false, clt("tq.race")), together = mode(true, clt("tq.team"));
	const title = h("h2", {});
	function paint() {
		for (const [b, on] of [[race, !team], [together, team]]) {
			b.classList.toggle("on", on);
			b.setAttribute("aria-checked", String(on));
		}
		title.textContent = team ? clt("tq.pickTitle", { name: friend.name }) : clt("cl.pickTitle", { name: friend.name });
		sub.textContent = team ? clt("tq.pickSub") : clt("cl.pickSub");
		kinds.replaceChildren(...CHALLENGE_KINDS.map((k) => h("button", {
			class: `cl-kind${team ? " team" : ""}`,
			onclick: async () => {
				haptic(10);
				d.close();
				try {
					if (team) await teamWithFriend(friend.pid, k, TEAM_GOAL[k]);
					else await challengeFriend(friend.pid, k);
					toast(clt(team ? "tq.sent" : "cl.sent", { name: friend.name }));
					after?.();
				} catch (e) {
					toast(e.message);
				}
			}
		}, h("span", {
			class: "cl-kind-ic",
			"aria-hidden": "true"
		}, icon(ICON[k], 22)), h("b", {}, clt(`cl.k.${k}`)), h("small", {}, team ? clt("tq.goal", {
			n: num(TEAM_GOAL[k]),
			u: unit(k)
		}) : clt(`cl.d.${k}`)))));
	}
	const d = sheet(clt("cl.pickTitle", { name: friend.name }), h("div", { class: "sheet-scroll" }, h("div", {
		class: "chips cl-mode",
		role: "radiogroup"
	}, race, together), sub, kinds, h("p", { class: "muted small" }, clt("cl.trust"))));
	d.querySelector(".sheet-head h2")?.replaceWith(title);
	paint();
}
var unit = (k) => clt(`cl.u.${k}`);
var bars = (me, them, friend, k) => {
	const top = Math.max(1, me, them);
	const row = (n, mine, face) => h("div", { class: `cl-row${mine ? " me" : ""}` }, face, h("div", { class: "cl-bar" }, h("span", { style: `width:${Math.max(3, Math.round(n / top * 100))}%` })), h("b", {}, `${num(n)} `, h("small", {}, unit(k))));
	return [row(me, true, meDisc(30)), row(them, false, theirDisc(friend, 30))];
};
async function openChest(title, claim, who, el, goal = 0) {
	try {
		const r = await claim();
		if (!r) return;
		const { celebrate } = await __vitePreload(async () => {
			const { celebrate } = await import("./celebrate-LPPESpMk.js");
			return { celebrate };
		}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36]), import.meta.url);
		await celebrate({
			kind: "chest",
			kicker: title,
			title: r.result === "reached" ? clt("tq.reached") : r.result === "short" ? clt("tq.title") : r.result === "won" ? clt("cl.won", { name: who }) : r.result === "tie" ? clt("cl.tie") : clt("cl.lost", { name: who }),
			sub: clt("cl.chestSub"),
			loot: [{
				kind: "light",
				n: r.light
			}]
		}, el, r.light);
	} catch (e) {
		toast(e.message);
	}
}
/** One challenge as a card: an answer to give, a wait, the race, or a chest to open. */
function card(c, repaint) {
	const k = kindOf(c);
	const who = c.friend?.private ? "…" : c.friend?.name ?? "…";
	const head = h("div", { class: "cl-head" }, h("span", {
		class: "cl-kind-ic sm",
		"aria-hidden": "true"
	}, icon(ICON[k], 22)), h("b", {}, clt(`cl.k.${k}`)), h("span", { class: "muted small" }, c.over ? clt("cl.over") : c.start ? clt("cl.day", { d: c.day ?? 1 }) : ""));
	if (c.goal && !c.incoming && !c.asked && !c.waiting) return teamCard(c, k, who, repaint);
	if (c.incoming) {
		const act = (yes) => async () => {
			haptic(10);
			try {
				await answerChallenge(c.id, yes);
			} catch (e) {
				toast(e.message);
			}
			repaint();
		};
		return h("div", { class: "cl-card in" }, head, h("div", { class: "cl-who" }, theirDisc(c.friend, 40), h("p", {}, h("b", {}, clt(c.goal ? "tq.incoming" : "cl.incoming", { name: who })), h("br"), h("small", { class: "muted" }, c.goal ? clt("tq.goal", {
			n: num(c.goal),
			u: unit(k)
		}) : clt(`cl.d.${k}`)))), h("div", { class: "chips" }, h("button", {
			class: "primary brand-btn",
			onclick: act(true)
		}, clt("cl.yes")), h("button", {
			class: "chip",
			onclick: act(false)
		}, clt("cl.no"))));
	}
	if (c.waiting) return null;
	if (c.asked) return h("div", { class: "cl-card wait" }, head, h("div", { class: "cl-who" }, theirDisc(c.friend, 40), h("p", { class: "small" }, clt("cl.asked", { name: who }))), h("button", {
		class: "chip",
		onclick: async () => {
			try {
				await cancelChallenge(c.id);
			} catch (e) {
				toast(e.message);
			}
			repaint();
		}
	}, clt("cl.takeBack")));
	const me = c.me ?? 0, them = c.them ?? 0;
	const line = c.over ? me > them ? clt("cl.won", { name: who }) : me === them ? clt("cl.tie") : clt("cl.lost", { name: who }) : me > them ? clt("cl.ahead", { n: num(me - them) }) : me === them ? clt("cl.even") : clt("cl.behind", {
		name: who,
		n: num(them - me)
	});
	const claim = c.over && !c.claimed ? h("button", { class: "primary brand-btn cl-claim" }, chestArt(chestTier(me > them ? 100 : me === them ? 60 : 30)), ` ${clt("cl.open")}`) : null;
	claim?.addEventListener("click", () => void openChest(clt(`cl.k.${k}`), () => claimChallenge(c), who, claim).then(repaint));
	return h("div", { class: `cl-card${c.over ? " over" : ""}` }, head, ...bars(me, them, c.friend, k), h("p", { class: "small cl-line" }, line), claim ?? "");
}
/** A team quest: one bar to the shared goal, each friend's part in their own shade. */
function teamCard(c, k, who, repaint) {
	const goal = c.goal ?? 1, me = c.me ?? 0, them = c.them ?? 0, sum = me + them;
	const pct = (n) => `${Math.min(100, n / goal * 100).toFixed(1)}%`;
	const head = h("div", { class: "cl-head" }, h("span", {
		class: "cl-kind-ic sm team",
		"aria-hidden": "true"
	}, icon(ICON[k], 22)), h("b", {}, `${clt("tq.title")} · ${clt(`cl.k.${k}`)}`), h("span", { class: "muted small" }, c.over ? clt("cl.over") : clt("cl.day", { d: c.day ?? 1 })));
	const bar = h("div", {
		class: "tq-bar",
		role: "progressbar",
		"aria-valuemin": "0",
		"aria-valuemax": String(goal),
		"aria-valuenow": String(sum)
	}, h("span", {
		class: "tq-me",
		style: `width:${pct(me)}`
	}), h("span", {
		class: "tq-them",
		style: `width:${pct(Math.min(them, Math.max(0, goal - me)))}`
	}));
	const faces = h("div", { class: "tq-faces" }, h("span", {}, meDisc(26), clt("tq.you", { n: num(me) })), h("span", {}, theirDisc(c.friend, 26), clt("tq.them", {
		name: who,
		n: num(them)
	})), h("b", { class: "tq-goal" }, `${num(sum)} / ${num(goal)} ${unit(k)}`));
	const line = sum >= goal ? clt("tq.reached") : c.over ? clt("tq.short", {
		n: num(sum),
		goal: num(goal)
	}) : clt("tq.left", {
		n: num(goal - sum),
		u: unit(k)
	});
	const claim = c.over && !c.claimed ? h("button", { class: "primary brand-btn cl-claim" }, chestArt(chestTier(sum >= goal ? 100 : 30)), ` ${clt("cl.open")}`) : null;
	claim?.addEventListener("click", () => void openChest(clt("tq.title"), () => claimChallenge(c), who, claim, goal).then(repaint));
	return h("div", { class: `cl-card team${c.over ? " over" : ""}${sum >= goal ? " reached" : ""}` }, head, bar, faces, h("p", { class: "small cl-line" }, line), claim ?? "");
}
/** Me → goals → Challenges: friend challenges only (the weekly rival is on Ranks, with a small pill here). */
async function challengesPanel(repaint, fresh = false, kept = false) {
	if (!account()) return h("p", { class: "muted" }, clt("cl.signIn"));
	const get = () => Promise.all([myChallenges(fresh).catch((e) => {
		if (kept && e instanceof StaleMiss) throw e;
		return [];
	}), myDuel(fresh).catch(() => null)]);
	let got;
	try {
		got = kept ? await staleFirst(get) : await get();
	} catch (e) {
		if (e instanceof StaleMiss) return null;
		throw e;
	}
	const [list, duel] = got;
	const cards = list.filter((c) => !(c.expired && !c.incoming) && !(c.over && c.claimed)).map((c) => card(c, repaint)).filter((x) => !!x);
	const find = h("button", {
		class: "chip cl-find",
		onclick: () => {
			try {
				sessionStorage.setItem("rankView", "friends");
			} catch {}
			location.hash = "#/ranks";
		}
	}, `＋ ${clt("cl.find")}`);
	const d = duel?.duel;
	const pill = d ? h("button", {
		class: "chip cl-duel-pill",
		onclick: () => {
			try {
				sessionStorage.setItem("rankView", "league");
			} catch {}
			location.hash = "#/ranks";
		}
	}, icon("swords", 16), clt("cl.duelPill", {
		name: d.rival.private ? "…" : d.rival.name ?? "…",
		me: num(d.me),
		them: num(d.them)
	})) : "";
	return h("div", { class: "cl-panel" }, pill, cards.length ? h("div", { class: "cl-list" }, ...cards) : h("p", { class: "muted small" }, clt("cl.none")), find);
}
/** Something waits on the Challenges tab (an answer to give or a chest), from the answers kept on this device. */
var challengesWaiting = (list) => list.some((c) => c.incoming || c.over && !c.claimed && c.start);
var questText = (q) => clt(q.kind === "adhkar" && q.target > 1 ? "du.q.adhkar2" : `du.q.${q.kind}`, { n: q.target });
var QUEST_IC = {
	pages: "book",
	listen: "listen",
	lessons: "sprout",
	adhkar: "sun",
	dhikr: "beads"
};
/** Where each duel quest is done: the mushaf, listening, Learn, the adhkar of this time of day, the tasbih. */
function goDo(kind) {
	if (kind === "lessons") {
		location.hash = "#/learn";
		return;
	}
	if (kind === "dhikr") {
		__vitePreload(() => import("./tasbih-DOrwLLGl.js").then((m) => m.openTasbih()), __vite__mapDeps([37,2,3,4,13,7,10,38,39,40]), import.meta.url);
		return;
	}
	if (kind === "adhkar") {
		__vitePreload(() => import("./dayLanterns-CizzF_Ej.js").then((m) => m.openNextMoment()), __vite__mapDeps([41,3,4,2,42,13,7,10,39,43,15,16,44]), import.meta.url);
		return;
	}
	__vitePreload(() => import("./tabs-DS6k9DWr.js").then((m) => m.goMushaf(kind === "listen" ? "listen" : void 0)), __vite__mapDeps([45,46,2,3,4,42,7,47,48,9,10,11,12,6]), import.meta.url);
}
var clock = (ms, days = false) => {
	const s = Math.max(0, Math.floor(ms / 1e3));
	const d = Math.floor(s / 86400), hh = Math.floor(s % 86400 / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60;
	const c = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
	return days && d ? `${d}d ${c}` : c;
};
/** The small "VS" badge on the league card: your rival's face once you have one, else crossed swords. */
/** The VS badge on Ranks' league card. `filled` waits for the duel, so a repaint can swap a finished badge in place of
*  the one on screen (owner 2026-11-16: the badge used to blank and come back, a flicker, on every repaint). */
async function duelBadge(filled = false) {
	const label = h("span", { class: "du-badge-t" }, clt("du.offTitle"));
	const b = h("span", {
		class: "du-badge",
		"aria-hidden": "true"
	}, h("span", { class: "du-badge-ic" }, icon("swords", 22)), label);
	const fill = myDuel().then((st) => {
		const d = st.duel;
		let was = "";
		try {
			was = localStorage.getItem("duSearching") ?? "";
		} catch {}
		if (!d) {
			b.classList.add("searching");
			label.textContent = clt("du.finding");
			try {
				localStorage.setItem("duSearching", "1");
			} catch {}
		} else if (was) {
			try {
				localStorage.removeItem("duSearching");
			} catch {}
			if (!d.rival.private && d.rival.name) toast(clt("du.paired", { name: d.rival.name }));
		}
		if (d) {
			b.firstElementChild?.replaceWith(theirDisc(d.rival, 26));
			label.textContent = "";
			label.append(h("b", { class: "du-badge-x" }, clt("du.vs").toUpperCase()), ` ${d.rival.private ? "…" : d.rival.name ?? "…"} · ${num(d.me)}–${num(d.them)}`);
		}
		if (st.last) b.classList.add("ready");
	}).catch(() => {});
	if (filled) await fill;
	return b;
}
/** The weekly rival, full screen (owner 2026-11-12): both characters walk in and face off in a burst of light,
*  settle, then the scores, today's two duel quests (each opens where it is done) and the countdowns with seconds. */
async function openDuel(onChange) {
	const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const { actor } = await __vitePreload(async () => {
		const { actor } = await import("./actor-CIedst_D.js");
		return { actor };
	}, __vite__mapDeps([49,19,4,2,3,20,15,16,17,18,21]), import.meta.url);
	const page = h("dialog", {
		class: `du-page${still ? " still" : ""}`,
		"aria-label": clt("du.title")
	});
	const close = () => {
		if (page.open) page.close();
	};
	const shut = h("button", {
		class: "icon-btn du-close",
		"aria-label": "✕",
		onclick: close
	}, "✕");
	const stage = h("div", { class: "du-stage" });
	const info = h("div", { class: "du-info" });
	page.append(shut, h("p", { class: "du-kick" }, clt("du.title")), stage, info);
	page.addEventListener("close", () => {
		clearInterval(tick);
		clearInterval(watch);
		page.remove();
		onChange?.();
	});
	window.addEventListener("hashchange", close, { once: true });
	document.body.append(page);
	page.showModal();
	let tick = 0, watch = 0, seen = null, fullAt = Date.now();
	const follow = () => {
		if (watch) return;
		watch = window.setInterval(async () => {
			if (document.hidden || !page.open) return;
			const p = await socialPulse("rival").catch(() => null);
			if (p !== null && p === seen && Date.now() - fullAt < 6e4) return;
			seen = p;
			fullAt = Date.now();
			await paint(true, false).catch(() => {});
		}, 1e4);
	};
	const paint = async (fresh, first) => {
		let st;
		try {
			st = await myDuel(fresh);
		} catch (e) {
			info.replaceChildren(h("p", {}, e.message));
			return;
		}
		const d = st.duel;
		const mine = actor("du-fig mine"), theirs = d && !d.rival.private ? actor("du-fig theirs", d.rival.figure ?? null) : null;
		if (first || !stage.childElementCount || d && stage.querySelector(".empty")) {
			const side = (a, disc, cls, lamp = 0) => h("div", { class: `du-hero ${cls}` }, h("i", { class: "du-glow" }), a ? a.el : disc, lamp ? h("span", { class: "du-lamp" }, lampPill(lamp, true)) : "");
			stage.replaceChildren(side(mine, meDisc(110), "l", lampOf()), h("div", {
				class: "du-clash",
				"aria-hidden": "true"
			}, h("i", { class: "du-ring" }), h("i", { class: "du-ring r2" }), h("b", {}, clt("du.vs").toUpperCase())), d ? side(theirs, theirDisc(d.rival, 110), "r", d.rival.private ? 0 : d.rival.lamp ?? 0) : h("div", { class: "du-hero r empty" }, h("span", { class: "du-q-mark" }, "?")));
			if (!still) {
				setTimeout(() => {
					mine?.hop();
					theirs?.hop();
				}, 650);
				setTimeout(() => {
					if (!d) return;
					(d.me >= d.them ? mine : theirs)?.cheer(1600);
					setTimeout(() => (d.me >= d.them ? theirs : mine)?.wave(1400), 400);
				}, 1350);
			}
		}
		const lastBtn = st.last ? (() => {
			const l = st.last;
			const who = l.rival.private ? "…" : l.rival.name ?? "…";
			const b = h("button", { class: "primary brand-btn cl-claim" }, chestArt(chestTier(l.me > l.them ? 100 : l.me === l.them ? 60 : 30)), ` ${clt("du.last")} · ${num(l.me)}–${num(l.them)}`);
			b.addEventListener("click", () => void openChest(clt("du.title"), () => claimDuel(l.id), who, b).then(() => paint(true, false)));
			return b;
		})() : "";
		if (!d) {
			info.replaceChildren(h("div", {
				class: "du-search",
				"aria-hidden": "true"
			}, h("i", {}), h("i", {}), h("i", {})), h("p", { class: "du-line" }, clt("du.waiting")), h("p", { class: "small muted du-how" }, clt("du.waitSub")), lastBtn);
			clearInterval(tick);
			tick = window.setInterval(() => {
				if (!document.hidden) paint(true, false);
			}, 3e4);
			return;
		}
		const who = d ? d.rival.private ? "…" : d.rival.name ?? "…" : "";
		const day = h("b", { class: "du-clock" }), week = h("b", { class: "du-clock" });
		const tickNow = async () => {
			const { resetsAt } = await __vitePreload(async () => {
				const { resetsAt } = await import("./goals-C6E3COJQ.js");
				return { resetsAt };
			}, __vite__mapDeps([50,38,13,7,10,39,3,40]), import.meta.url);
			const r = resetsAt();
			day.textContent = clock(r.day.getTime() - Date.now());
			week.textContent = clock(r.week.getTime() - Date.now(), true);
		};
		tickNow();
		clearInterval(tick);
		tick = window.setInterval(() => {
			if (!document.hidden) tickNow();
		}, 1e3);
		follow();
		const quest = (q) => h("button", {
			class: `du-quest${q.done ? " done" : ""}`,
			onclick: () => {
				haptic(8);
				close();
				goDo(q.kind);
			}
		}, h("span", {
			class: "du-quest-ic",
			"aria-hidden": "true"
		}, icon(q.done ? "check" : QUEST_IC[q.kind], 20)), h("span", { class: "du-quest-t" }, questText(q), h("small", {}, "+30")), h("span", {
			class: "du-quest-go",
			"aria-hidden": "true"
		}, "›"));
		info.replaceChildren(d ? h("div", { class: "du-score" }, h("b", { class: "me" }, num(d.me)), h("span", {}, "–"), h("b", {}, num(d.them))) : "", d ? h("p", { class: "du-line" }, d.me > d.them ? clt("cl.ahead", { n: num(d.me - d.them) }) : d.me === d.them ? clt("cl.even") : clt("cl.behind", {
			name: who,
			n: num(d.them - d.me)
		})) : h("p", { class: "du-line muted" }, clt("du.waiting")), lastBtn, h("div", { class: "du-clocks" }, h("div", {}, h("small", {}, clt("du.today")), day), h("div", {}, h("small", {}, clt("du.week")), week)), h("h3", { class: "du-qh" }, clt("du.quests")), h("div", { class: "du-quests" }, ...(st.quests ?? []).map(quest)), h("p", { class: "small muted du-how" }, clt("du.how")));
	};
	await paint(false, true).catch(() => {});
	paint(true, false);
}
//#endregion
export { TEAM_GOAL, card, challengesPanel, challengesWaiting, duelBadge, openChallengePicker, openDuel, teamCard };
