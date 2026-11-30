const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./effects-BGmckezo.js","./effects-Cnm1uFcm.js","./deco-Tz15L_CX.js","./deco-1QrA-KBl.css","./room-5Skz2Nbn.js","./room-Cowg4oez.js","./preload-helper-pLTTlFDv.js","./dom-DKhyu8gd.js","./i18n-BgKUMknB.js","./journey-DH50JNp1.js","./prefs-Dousdwez.js","./config-CTbKjme1.js","./badges-z1i7X8Bw.js","./auth-DVcxtb_2.js","./net-DhTU2aO1.js","./native-CXvNFce-.js","./dist-5ubE-ycm.js","./garden-gyDagufg.js","./figure-DfeiMjwb.js","./wardrobe-s-Wc8i5V.js","./ramadan-CWNyozOs.js","./season-CBBvTCD8.js","./roomItems-CBf4goP3.js","./limited-DsSdRRjf.js","./rankDay-DEGU64ki.js","./ranks-BuLb7hfF.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./actor-CKGU5Uxr.js","./rig-DinEcAO4.js","./actor-GfJUNNEW.css","./flat-G2nwEkfk.js","./roomHQ-aNJMU2Yd.js","./badge-vC6k9b-a.js","./offscreen-DBRBPcqs.js","./hifzBadge-CJFELdWd.js","./rankAvatars-CpXZPCtb.js","./room-CZ4IlNq1.css","./sfx-DY6WIuX1.js","./giftSend-gR2iTMpo.js","./icons-YSrudWjy.js","./lightGifts-MySt_jeg.js","./news-CXknTKyw.js","./lightChip-CstGjd--.js","./lightChip-BAcUgTUI.css","./shop-B7JwQ5LI.js","./news-BkjyOWTO.css","./ranks-DN_udw2X.js","./ranks-LCPRA48y.js","./fireDays-D506bqjm.js","./xp-BAT43tP9.js","./challenges-Cp50rgu5.js","./challenges-BUgWVQWK.css","./challenges-BDYjWFlc.js","./challenges-CIyLwvG0.js","./challenges-C03yk7Fm.js","./shop-RfHrp5M9.js","./chest-BTJAliGK.js","./theme-k6MlSVrf.js","./chest-Bj_KfdK1.css","./lampPill-B5CiAqZJ.js","./lampPill-pO19dKTp.css"])))=>i.map(i=>d[i]);
import { _ as t, g as surahName } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, o as skeletonRows, r as haptic, u as toast } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { t as loadMeta } from "./quran-B448pIRj.js";
import { t as account } from "./auth-DVcxtb_2.js";
import { et as dayKey } from "./journey-DH50JNp1.js";
import { a as tabBar } from "./tabs-C8ZWIKu0.js";
import { t as BADGES } from "./badges-z1i7X8Bw.js";
import { tt as isOffline } from "./garden-gyDagufg.js";
import { i as levelProgress, n as levelLabel, r as levelOf, s as myXp } from "./xp-BAT43tP9.js";
import { t as ft } from "./friends-B2R3D3ha.js";
import { t as rt } from "./ranks-BuLb7hfF.js";
import { A as featsFeed, Ct as rankProfile, Dt as removeFriend, F as friendInvite, H as joinFriend, I as friendInviteLink, L as friendInvitePreview, M as followList, N as followPlayer, Pt as sendProfile, Q as myBlocks, R as friendMilestoneDue, W as keptSince, Wt as socialUnchanged, X as markFollowersSeen, Xt as unblockPlayer, Z as markSocialSeen, Zt as unfollowPlayer, a as SHOW, at as myFlag, ct as myInvites, d as askFriend, dt as myShow, f as blockPlayer, ft as newFollowers, gt as profileAt, ht as preloadProfiles, j as featsNear, k as dropFollower, kt as reportPlayer, mt as peekProfile, ot as myFollows, rt as myEffect, st as myFriends, u as answerFriend, w as claimInvite, x as cheerFeat, zt as setFlag } from "./ranks-LCPRA48y.js";
import { o as myFigureCode, t as actor } from "./actor-CKGU5Uxr.js";
import { n as badgePic, t as badgeArt } from "./badge-vC6k9b-a.js";
import { a as parseHifz, n as hifzBadge } from "./hifzBadge-CJFELdWd.js";
import { t as flame } from "./flame-KPLhSS4M.js";
import { i as avatar, o as trophy, r as TIER_RING } from "./rankAvatars-CpXZPCtb.js";
import { t as lampPill } from "./lampPill-B5CiAqZJ.js";
import { n as openAccount } from "./account-eEMAHJtF.js";
import { t as coverWhileOpen } from "./coverPage-DLRFVHm9.js";
import { a as share, d as countryName, f as flagImg, m as updatedNote, o as sheet, p as pickFlag, r as ptsIcon, u as tierBadge } from "./ranks-BmRJCvjt.js";
import { i as powerUp, n as blazingPair, r as powerLevel } from "./powerUp-essM6lrM.js";
import { t as nwt } from "./news-CXknTKyw.js";
import { t as withLevel } from "./levelLook-B_GWwOBZ.js";
import { n as richIcon, t as levelIcon } from "./richIcon-Cio4fg3v.js";
/* empty css              */
//#region src/ui/friends.ts
var num = (n) => n.toLocaleString();
var PENDING = "pendingFriend";
/** Two people side by side: characters (on fire together when `on`), else their avatar discs. */
function pair(me, them, on, streak, disc = 72) {
	const a = actor("fr-fig", me);
	const b = them.private ? null : actor("fr-fig", them.figure ?? null);
	if (a && b) {
		withLevel(a.el, levelOf(myXp()));
		if (them.xp != null) withLevel(b.el, levelOf(them.xp));
		const box = h("span", { class: "fr-pair" }, blazingPair(powerLevel(Math.max(1, streak)), a.el, b.el, on));
		setTimeout(() => {
			if (on) {
				a.cheer(1600);
				b.cheer(1600);
			} else {
				a.wave(1400);
				b.hop(.4);
			}
		}, 380);
		return box;
	}
	const one = (fig, r) => avatar(r?.private ? null : r?.avatar ?? 0, r?.tier ?? 0, disc, r?.frame ?? 0, fig);
	return h("span", { class: `fr-pair discs${on ? " on" : ""}` }, one(me), one(them.private ? null : them.figure ?? null, them));
}
var streakLine = (f, name) => h("div", { class: `fr-streak${f.meToday && f.themToday ? " on" : ""}` }, h("span", { class: "fr-flame" }, flame(f.meToday && f.themToday ? 2 : f.streak ? 1 : 0, 26, true)), h("span", {}, h("b", {}, f.streak ? ft("fr.streak", { n: f.streak }) : ft("fr.streak0")), h("small", {}, f.meToday && f.themToday ? ft("fr.both") : f.themToday ? ft("fr.you") : f.meToday ? ft("fr.them", { name }) : ft("fr.neither"))));
/** A profile from a board row, while the full one is not kept yet (no loading text: the page fills in place). */
function fromRow(row) {
	const fr = friendsNow()?.friends.find((f) => f.pid === row.pid);
	return {
		name: row.name,
		pid: row.pid,
		figure: row.figure,
		avatar: row.avatar,
		frame: row.frame ?? 0,
		tier: row.tier,
		xp: row.xp,
		private: row.private,
		room: row.room,
		fx: row.fx,
		me: row.me,
		relation: row.me ? "me" : fr ? "friend" : "none",
		show: 0,
		bestTier: row.tier ?? 0,
		friend: fr ? {
			streak: fr.streak,
			meToday: fr.meToday,
			themToday: fr.themToday
		} : void 0
	};
}
var friendsKept = null;
var friendsNow = () => friendsKept;
var flats = /* @__PURE__ */ new Map();
function flat(key, make, size) {
	let src = flats.get(key);
	if (!src) {
		const el = make();
		src = svgSrc(el.querySelector("svg") ?? el, size);
		if (flats.size > 200) flats.clear();
		flats.set(key, src);
	}
	return h("img", {
		src,
		width: String(size),
		height: String(size),
		alt: "",
		"aria-hidden": "true",
		draggable: "false"
	});
}
function svgSrc(svg, size) {
	svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
	if (size) {
		svg.setAttribute("width", String(size));
		svg.setAttribute("height", String(size));
	}
	return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
}
function svgImg(svg, size) {
	return h("img", {
		src: svgSrc(svg, size),
		width: String(size),
		height: String(size),
		alt: "",
		"aria-hidden": "true",
		draggable: "false"
	});
}
function stillRoom(scene) {
	const back = scene.querySelector("svg.rm-back");
	if (back) {
		back.querySelectorAll("animate, animateTransform, animateMotion, set").forEach((x) => x.remove());
		back.replaceWith(h("img", {
			class: "rm-back",
			src: svgSrc(back),
			alt: "",
			"aria-hidden": "true",
			draggable: "false",
			style: "object-fit:cover"
		}));
	}
	scene.querySelectorAll(".rm-shelf .badge-art, .rm-shelf .hz-badge, .rm-cup > *").forEach((b) => {
		const svg = b.tagName.toLowerCase() === "svg" ? b : b.querySelector("svg");
		if (svg) b.replaceWith(svgImg(svg, 30));
	});
}
async function openProfile(row, onChange = () => {}, mineMore, inl) {
	const pid = row.pid;
	if (!pid) return;
	const kept = peekProfile(pid);
	let prof = kept === void 0 ? fromRow(row) : kept;
	let known = kept !== void 0;
	const title = h("h2", {}, row.me ? ft("fr.mine") : row.name ?? rt("rk.private"));
	const ago = updatedNote(() => profileAt(pid), 12e4, { offlineAlone: true });
	const back = h("button", {
		class: "icon-btn fr-back back-btn",
		"aria-label": t("common.close")
	}, icon("back", 22));
	const stage = h("div", { class: "fr-stage" });
	const info = h("div", { class: "fr-info" });
	const heroBox = h("div", { class: "fr-herobox" });
	const more = h("button", {
		class: "icon-btn fr-more",
		"aria-label": ft("fr.more"),
		hidden: row.me && !mineMore ? true : void 0
	}, "⋯");
	const fxBox = h("div", {
		class: "fr-fx",
		"aria-hidden": "true"
	});
	if (inl) back.hidden = true;
	const d = h(inl ? "div" : "dialog", { class: `fr-page fr-dc${inl ? " fr-inline" : ""}` }, h("header", { class: "fr-page-top" }, back, title, more, ...inl?.extra ?? []), h("div", { class: "fr-page-body" }, heroBox, ago, info), fxBox);
	let fxShown = 0;
	const showFx = (n) => {
		if (n === fxShown) return;
		fxShown = n;
		if (!n) {
			fxBox.replaceChildren();
			return;
		}
		__vitePreload(() => import("./effects-BGmckezo.js").then((m) => {
			if (fxShown !== n || !d.isConnected) return;
			const w = Math.min(520, d.clientWidth || innerWidth);
			fxBox.replaceChildren(m.effectLayer(n, w, true) ?? "");
		}), __vite__mapDeps([0,1,2,3]), import.meta.url).catch(() => {});
	};
	let pushed = false;
	if (!inl) try {
		history.pushState({ frPage: pid }, "");
		pushed = true;
	} catch {}
	const leave = () => {
		if (!d.open || d.classList.contains("leaving")) return;
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
			d.close();
			return;
		}
		d.classList.add("leaving");
		const out = document.documentElement.dir === "rtl" ? "-100%" : "100%";
		d.animate([{ translate: "0 0" }, { translate: `${out} 0` }], {
			duration: 220,
			easing: "cubic-bezier(.4, 0, 1, 1)",
			fill: "forwards"
		}).finished.then(() => d.close(), () => d.close());
	};
	const onPop = () => {
		pushed = false;
		leave();
	};
	if (!inl) window.addEventListener("popstate", onPop);
	const close = () => {
		if (pushed) history.back();
		else leave();
	};
	back.onclick = close;
	d.addEventListener("cancel", (e) => {
		e.preventDefault();
		close();
	});
	const body = d.querySelector(".fr-page-body");
	if (inl) addEventListener("scroll", () => {
		if (d.isConnected) d.classList.toggle("scrolled", scrollY > 110);
	}, { passive: true });
	else body.addEventListener("scroll", () => d.classList.toggle("scrolled", body.scrollTop > 110), { passive: true });
	d.addEventListener("close", () => {
		window.removeEventListener("popstate", onPop);
		d.remove();
	});
	if (!inl) window.addEventListener("hashchange", () => {
		pushed = false;
		d.close();
	}, { once: true });
	let unfriend = null;
	more.onclick = () => row.me ? mineMore?.() : playerMenu(unfriend, pid, prof?.blocked ? null : prof?.name ?? row.name ?? null, !!prof?.blocked, () => {
		onChange();
		prof = {
			...prof ?? fromRow(row),
			blocked: true,
			name: null,
			figure: null
		};
		paint();
		refresh();
	}, () => {
		onChange();
		refresh();
	});
	let pairSig = "", paints = 0;
	const paint = () => {
		if (prof?.blocked) {
			pairSig = "";
			showFx(0);
			title.textContent = ft("fr.blockedName");
			stage.replaceChildren(pairSolo({
				...fromRow(row),
				private: true,
				figure: null
			}));
			heroBox.replaceChildren();
			info.replaceChildren(stage, h("p", { class: "muted" }, ft("fr.blocked")), h("button", {
				class: "chip",
				onclick: () => void unblockPlayer(pid).then(() => {
					toast(ft("fr.unblocked"));
					onChange();
					return refresh();
				}).catch((e) => toast(e.message))
			}, ft("fr.unblock")));
			return;
		}
		if (!prof) {
			stage.replaceChildren(pairSolo({
				...fromRow(row),
				private: true
			}));
			heroBox.replaceChildren();
			info.replaceChildren(stage, h("p", { class: "muted" }, ft("fr.private")));
			return;
		}
		const p = prof;
		showFx(p.private ? 0 : p.relation === "me" ? myEffect() || (p.fx ?? 0) : p.fx ?? 0);
		const name = p.name ?? rt("rk.private");
		const f = p.friend;
		const mineP = p.relation === "me";
		const sig = JSON.stringify([
			mineP,
			p.figure,
			mineP ? myFigureCode() : "",
			p.room ?? null,
			p.badges?.top ?? [],
			p.xp ?? null
		]);
		if (sig !== pairSig) {
			pairSig = sig;
			const solo = () => stage.replaceChildren(h("div", { class: "fr-solo" }, pairSolo(p)));
			if (!(mineP ? myFigureCode() : p.figure) || p.private) solo();
			else new Promise((r) => setTimeout(r, paints ? 0 : 360)).then(() => __vitePreload(() => import("./room-5Skz2Nbn.js"), __vite__mapDeps([4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,2,3,38]), import.meta.url)).then((m) => {
				if (pairSig !== sig || !d.isConnected) return;
				const scene = m.roomStage(mineP ? void 0 : {
					figure: p.figure ?? null,
					room: p.room ?? null,
					badges: p.badges?.top,
					best: p.streak
				});
				if (!scene) {
					solo();
					return;
				}
				stillRoom(scene);
				const room = h("button", {
					class: "fr-room",
					"aria-label": ft("fr.visit"),
					onclick: () => {
						if (mineP) {
							close();
							location.hash = "#/me/room";
						} else m.openVisit({
							name: p.name,
							figure: p.figure ?? null,
							room: p.room ?? null,
							badges: p.badges?.top
						});
					}
				}, scene);
				stage.replaceChildren(room);
			}).catch(() => {
				if (pairSig === sig) solo();
			});
		}
		title.textContent = mineP ? ft("fr.mine") : name;
		const stat = (k, label, v, icon = "") => v === void 0 ? "" : h("span", { class: `fr-stat s-${k}` }, h("b", {}, icon, num(v)), h("small", {}, label));
		const total = p.xp != null ? h("span", { class: "fr-stat s-total" }, h("b", {}, ptsIcon(), num(p.xp)), h("small", {}, ft("fr.total"))) : "";
		const stats = h("div", { class: "fr-stats" }, total, stat("week", ft("fr.week"), p.week, ptsIcon()), stat("streak", ft("fr.flame"), p.streak, h("span", { class: "fr-mini-flame" }, flame(1, 16, true))), stat("trophies", ft("fr.trophies"), p.trophies, icon("trophy", 16)), stat("pages", ft("fr.pages"), p.pages), stat("listen", ft("fr.listen"), p.listen));
		const act = (next, fn, after) => {
			const was = p.relation;
			prof = {
				...p,
				relation: next,
				friend: next === "friend" ? p.friend : void 0
			};
			haptic(10);
			paint();
			fn().then((r) => {
				after?.(r);
				onChange();
				return refresh();
			}).catch((e) => {
				toast(e.message);
				prof = {
					...p,
					relation: was
				};
				paint();
			});
		};
		const fw = p.follow;
		const follow = (on) => {
			if (!fw) return;
			haptic(on ? 14 : 8);
			const was = p;
			prof = {
				...p,
				follow: {
					...fw,
					on,
					followers: Math.max(0, fw.followers + (on ? 1 : -1))
				}
			};
			paint();
			if (on) __vitePreload(() => import("./sfx-DY6WIuX1.js").then((m) => m.sfx.pop?.()), __vite__mapDeps([39,28]), import.meta.url).catch(() => {});
			(on ? followPlayer(pid) : unfollowPlayer(pid)).then(() => {
				onChange();
				return refresh();
			}).catch((e) => {
				toast(e.message);
				prof = was;
				paint();
			});
		};
		const followBtn = !known || mineP || !fw ? "" : fw.on ? h("button", {
			class: "chip fr-following",
			"aria-pressed": "true",
			onclick: () => follow(false)
		}, `✓ ${ft("fr.followingBtn")}`) : h("button", {
			class: "primary brand-btn fr-follow",
			"aria-pressed": "false",
			onclick: () => follow(true)
		}, fw.back ? ft("fr.followBack") : `＋ ${ft("fr.follow")}`);
		const friendBtns = !known ? [h("span", {
			class: "fr-acts-wait",
			"aria-hidden": "true"
		})] : p.relation === "none" ? [h("button", {
			class: "chip fr-add",
			onclick: () => act("sent", () => askFriend(pid), (r) => toast(r === "friend" ? ft("fr.joined") : ft("fr.sent")))
		}, icon("heart", 16), ft("fr.add"))] : p.relation === "sent" ? [h("button", {
			class: "chip",
			onclick: () => act("none", () => removeFriend(pid))
		}, `${ft("fr.sent")} · ${ft("fr.cancel")}`)] : p.relation === "asked" ? [h("button", {
			class: "primary brand-btn",
			onclick: () => act("friend", () => answerFriend(pid, true), () => toast(ft("fr.joined")))
		}, ft("fr.accept")), h("button", {
			class: "chip",
			onclick: () => act("none", () => answerFriend(pid, false))
		}, ft("fr.decline"))] : p.relation === "friend" ? [
			h("span", { class: "fr-badge" }, `✓ ${ft("fr.friends")}`),
			h("button", {
				class: "chip fr-ch",
				onclick: () => challenge(pid, name, onChange)
			}, icon("swords", 18), chLabel),
			h("button", {
				class: "chip fr-gift",
				onclick: () => void __vitePreload(() => import("./giftSend-gR2iTMpo.js").then((m) => m.openGiftSheet(pid, name)), __vite__mapDeps([40,8,6,7,41,17,13,11,14,15,16,9,10,42,43,44,45,46,47]), import.meta.url)
			}, icon("gift", 18), ft("fr.gift"))
		] : [];
		const actions = mineP ? "" : h("div", { class: "fr-acts" }, followBtn, ...friendBtns);
		unfriend = known && p.relation === "friend" ? () => {
			if (confirm(ft("fr.removeAsk", { name }))) act("none", () => removeFriend(pid));
		} : null;
		const counts = fw ? h("div", { class: "fr-counts" }, h("button", {
			class: "fr-count",
			onclick: () => openFollowList(pid, "followers", name, onChange)
		}, h("b", {}, num(fw.followers)), h("small", {}, ft("fr.followers"))), h("button", {
			class: "fr-count",
			onclick: () => openFollowList(pid, "following", name, onChange)
		}, h("b", {}, num(fw.following)), h("small", {}, ft("fr.followingN"))), !mineP && fw.back ? h("span", { class: "fr-back-pill" }, ft("fr.followsYou")) : "") : "";
		const defs = (p.badges?.top ?? []).map((id) => BADGES.find((x) => x.id === id)).filter((x) => !!x);
		const badges = () => defs.length || mineP && p.badges ? h("section", { class: "fr-shelf s-badges" }, h("h3", {}, ft("fr.badges"), p.badges && p.badges.n > defs.length ? h("small", {}, ` · ${ft("fr.badgesN", { n: p.badges.n })}`) : ""), defs.length ? h("div", { class: "fr-shelf-row" }, ...defs.map((x) => badgeArt(x.tier, x.icon, true, 48, true))) : h("p", { class: "muted small" }, ft("fr.badgesNone"))) : "";
		const hz = parseHifz(p.badges?.top);
		const hifz = () => hz.count ? h("section", { class: "fr-shelf s-hifz" }, h("h3", {}, ft(mineP ? hz.count === 1 ? "fr.myHeart1" : "fr.myHeartN" : hz.count === 1 ? "fr.heart1" : "fr.heartN", { n: hz.count })), h("div", { class: "fr-shelf-row" }, ...hz.list.map((x) => hifzBadge(x.s, x.tier, 52)))) : "";
		const cups = () => p.cups?.length ? h("section", { class: "fr-shelf" }, h("h3", {}, ft("fr.trophies")), h("div", { class: "fr-shelf-row" }, ...p.cups.map((place) => h("span", {
			class: `fr-cup p${place}`,
			title: `#${place}`
		}, trophy(place, 34))))) : "";
		const mine = mineP ? (() => {
			let bits = myShow();
			const keys = [
				["week", ft("fr.weekXp")],
				["streak", ft("fr.flame")],
				["trophies", ft("fr.trophies")],
				["pages", ft("fr.pages")],
				["listen", ft("fr.listen")],
				["badges", ft("fr.badges")]
			];
			const code = p.flag ?? myFlag();
			const flagBtn = h("button", {
				class: "chip fr-flag-btn",
				onclick: () => pickFlag(code ?? "", {
					title: ft("fr.flagPick"),
					sub: ft("fr.flagSub"),
					none: ft("fr.flagNone"),
					search: ft("fr.flagSearch")
				}, async (c) => {
					await setFlag(c);
					prof = {
						...p,
						flag: c || null
					};
					paint();
					onChange();
				})
			}, code ? flagImg(code, 16) : icon("flag", 16), code ? countryName(code) : ft("fr.flagAdd"));
			return h("div", { class: "fr-mine" }, h("h3", {}, ft("fr.edit")), h("div", { class: "chips" }, flagBtn), h("p", { class: "muted small" }, ft("fr.mineSub")), h("div", { class: "chips" }, ...keys.map(([k, label]) => {
				const b = h("button", {
					class: `chip${bits & SHOW[k] ? " on" : ""}`,
					"aria-pressed": String(!!(bits & SHOW[k])),
					onclick: () => {
						bits ^= SHOW[k];
						b.classList.toggle("on", !!(bits & SHOW[k]));
						b.setAttribute("aria-pressed", String(!!(bits & SHOW[k])));
						stats.querySelector(`.s-${k}`)?.classList.toggle("off", !(bits & SHOW[k]));
						info.querySelector(`.s-${k}`)?.classList.toggle("off", !(bits & SHOW[k]));
						haptic(6);
						sendProfile(bits, true);
					}
				}, label);
				return b;
			})));
		})() : "";
		const tier = p.tier ?? 0;
		const fig = p.private ? null : mineP ? myFigureCode() : p.figure;
		const motes = Array.from({ length: 9 }, (_, i) => h("i", { style: `--x:${(i * 37 + 11) % 100}%;--d:${i * .7 % 5}s;--s:${.6 + i % 3 * .3}` }));
		const strip = [
			...hz.list.slice(0, 1).map((x) => flat(`h${x.s}:${x.tier}`, () => hifzBadge(x.s, x.tier, 26), 26)),
			...defs.slice(0, 4).map((x) => h("span", {
				class: "fr-bpic",
				"aria-hidden": "true"
			}, h("img", {
				src: badgePic(x.tier, x.icon),
				alt: "",
				draggable: "false"
			}))),
			...(p.cups ?? []).slice(0, 2).map((place) => flat(`t${place}`, () => trophy(place, 24), 24))
		];
		d.style.setProperty("--tc", TIER_RING[tier] ?? TIER_RING[0]);
		heroBox.replaceChildren(h("div", {
			class: `fr-hero t${tier}`,
			style: `--tc:${TIER_RING[tier] ?? TIER_RING[0]}`
		}, h("div", {
			class: "fr-banner",
			"aria-hidden": "true"
		}, h("span", { class: "fr-khatam" }), h("span", { class: "fr-motes" }, ...motes)), h("div", { class: "fr-avrow" }, h("span", { class: "fr-av" }, avatar(p.private ? null : p.avatar ?? 0, tier, 112, p.frame ?? 0, fig, true)), strip.length ? h("span", { class: "fr-strip" }, ...strip) : "")));
		const box = (cls, ...kids) => h("section", { class: `fr-box ${cls}` }, ...kids);
		const roomCard = p.private ? "" : box("fr-roombox", h("h3", {}, ft("fr.visit")), stage);
		info.replaceChildren(box("fr-main", h("div", { class: "fr-who" }, h("h3", {}, mineP ? `${name} · ${ft("fr.you2")}` : name, p.private ? "" : flagImg(p.flag, 20)), h("div", { class: "fr-tags" }, p.tier !== void 0 ? tierBadge(p.tier) : "", p.private ? "" : lampPill(p.lamp, true))), counts, p.xp != null ? levelLine(p.xp) : "", actions), f ? box("fr-streakbox", streakLine(f, name)) : "", stats.childElementCount ? box("fr-statbox", stats) : "", roomCard);
		const rest = () => {
			info.append(...[
				hifz(),
				badges(),
				cups(),
				mine ? box("fr-minebox", mine) : "",
				f ? h("p", { class: "muted small fr-help" }, ft("fr.help")) : !mineP && known ? h("p", { class: "muted small fr-help" }, ft("fr.friendHint")) : ""
			].filter((x) => x));
			if (mineP) {
				const bits = myShow();
				for (const [k, v] of Object.entries(SHOW)) info.querySelector(`.s-${k}`)?.classList.toggle("off", !(bits & v));
			}
		};
		const n = ++paints;
		if (n > 1 || matchMedia("(prefers-reduced-motion: reduce)").matches) rest();
		else setTimeout(() => {
			if (paints === n && d.isConnected) rest();
		}, 340);
	};
	const refresh = async () => {
		try {
			const v = await rankProfile(pid, true);
			if (!d.isConnected) return;
			ago.update();
			if (known && JSON.stringify(v) === JSON.stringify(prof)) return;
			prof = v;
			known = true;
			paint();
		} catch (e) {
			ago.update();
			if (isOffline(e)) {
				if (d.isConnected) addEventListener("online", () => {
					if (d.isConnected) refresh();
				}, { once: true });
				return;
			}
			if (!known && d.isConnected) toast(e.message);
		}
	};
	paint();
	if (inl) {
		inl.host.replaceChildren(d);
		refresh();
		return;
	}
	document.body.append(d);
	d.showModal();
	coverWhileOpen(d);
	refresh();
}
/** Followers or Following of a player: a sheet of rows (tap → that profile), with Follow / Remove on your own. */
function openFollowList(pid, kind, name, onChange) {
	const box = h("div", { class: "fr-follow-list" }, skeletonRows(4, true));
	const d = sheet(kind === "followers" ? ft("fr.followers") : ft("fr.followingN"), box);
	followList(pid, kind).then((rows) => {
		if (!d.isConnected) return;
		if (!rows.length) {
			box.replaceChildren(h("p", { class: "muted" }, kind === "followers" ? ft("fr.noFollowers", { name }) : ft("fr.noFollowing", { name })));
			return;
		}
		const mineList = peekProfile(pid)?.relation === "me";
		box.replaceChildren(...rows.map((r) => {
			const btn = r.me || !r.pid ? "" : r.on ? h("button", {
				class: "chip",
				onclick: (e) => {
					const b = e.currentTarget;
					b.disabled = true;
					unfollowPlayer(r.pid).then(() => {
						r.on = false;
						b.replaceWith(h("span", { class: "muted small" }, ""));
						onChange();
					}, (er) => {
						b.disabled = false;
						toast(er.message);
					});
				}
			}, `✓ ${ft("fr.followingBtn")}`) : h("button", {
				class: "chip on",
				onclick: (e) => {
					const b = e.currentTarget;
					b.disabled = true;
					haptic(12);
					followPlayer(r.pid).then(() => {
						b.textContent = `✓ ${ft("fr.followingBtn")}`;
						b.classList.remove("on");
						onChange();
					}, (er) => {
						b.disabled = false;
						toast(er.message);
					});
				}
			}, kind === "followers" && mineList ? ft("fr.followBack") : ft("fr.follow"));
			const drop = mineList && kind === "followers" && r.pid ? h("button", {
				class: "icon-btn fr-drop",
				"aria-label": ft("fr.removeFollower"),
				title: ft("fr.removeFollower"),
				onclick: (e) => {
					const row = e.currentTarget.closest(".fr-follow-row");
					dropFollower(r.pid).then(() => {
						row?.remove();
						onChange();
					}, (er) => toast(er.message));
				}
			}, "✕") : "";
			return h("div", { class: "fr-follow-row" }, h("button", {
				class: "fr-follow-who",
				onclick: () => {
					d.close();
					openProfile({
						...r,
						score: 0
					}, onChange);
				}
			}, avatar(r.avatar ?? 0, r.tier ?? 0, 40, r.frame ?? 0, r.figure), h("b", {}, flagImg(r.flag, 13), r.name ?? rt("rk.private"))), btn, drop);
		}));
	}, (e) => box.replaceChildren(h("p", { class: "muted" }, e.message)));
}
/** ⋯ on a profile: report the player, block (or unblock) them. */
function playerMenu(unfriend, pid, name, blocked, onBlocked, onUnblocked) {
	const who = name ?? ft("fr.thisPlayer");
	const d = sheet(who, h("div", { class: "menu" }, unfriend ? h("button", {
		class: "menu-item",
		onclick: () => {
			d.close();
			unfriend();
		}
	}, icon("close", 18), ft("fr.remove")) : "", h("button", {
		class: "menu-item",
		onclick: () => {
			d.close();
			openReport(pid, name, onBlocked);
		}
	}, icon("flag", 18), ft("fr.report")), blocked ? h("button", {
		class: "menu-item",
		onclick: () => {
			d.close();
			unblockPlayer(pid).then(() => {
				toast(ft("fr.unblocked"));
				onUnblocked();
			}).catch((e) => toast(e.message));
		}
	}, icon("lock", 18), ft("fr.unblock")) : h("button", {
		class: "menu-item fr-block",
		onclick: () => {
			d.close();
			askBlock(pid, who, onBlocked);
		}
	}, icon("lock", 18), ft("fr.block"))));
}
function askBlock(pid, who, onBlocked) {
	const go = h("button", { class: "primary fr-block-go" }, icon("lock", 18), ft("fr.block"));
	const d = sheet(ft("fr.block"), h("p", { class: "muted" }, ft("fr.blockAsk", { name: who })), h("div", { class: "fr-acts" }, h("button", {
		class: "chip",
		onclick: () => d.close()
	}, t("common.cancel")), go));
	go.onclick = () => {
		go.disabled = true;
		haptic(10);
		blockPlayer(pid).then(() => {
			d.close();
			toast(ft("fr.blockedToast"));
			onBlocked();
		}).catch((e) => {
			go.disabled = false;
			toast(e.message);
		});
	};
}
/** Report a player: a reason from four, a note if wanted; then the choice to block them too. */
function openReport(pid, name, onBlocked) {
	let why = null;
	const reasons = [
		"name",
		"character",
		"spam",
		"other"
	];
	const send = h("button", {
		class: "primary brand-btn",
		disabled: true
	}, ft("fr.reportSend"));
	const chips = reasons.map((r) => {
		const b = h("button", {
			class: "chip",
			"aria-pressed": "false",
			onclick: () => {
				why = r;
				for (const c of chips) {
					c.classList.toggle("on", c === b);
					c.setAttribute("aria-pressed", String(c === b));
				}
				send.disabled = false;
			}
		}, ft(`fr.why.${r}`));
		return b;
	});
	const note = h("textarea", {
		class: "fr-report-note",
		maxlength: 500,
		rows: 3,
		placeholder: ft("fr.reportNote")
	});
	const d = sheet(ft("fr.reportTitle"), h("p", { class: "muted small" }, ft("fr.reportSub")), h("div", { class: "chips fr-why" }, ...chips), note, send);
	send.onclick = () => {
		if (!why) return;
		send.disabled = true;
		reportPlayer(pid, why, note.value).then(() => {
			d.replaceChildren(h("div", { class: "sheet-head" }, h("h2", {}, ft("fr.reportThanks"))), h("p", { class: "muted" }, ft("fr.reportNext")), h("div", { class: "fr-acts" }, h("button", {
				class: "chip fr-block",
				onclick: () => {
					d.close();
					askBlock(pid, name ?? ft("fr.thisPlayer"), onBlocked);
				}
			}, icon("lock", 18), ft("fr.alsoBlock")), h("button", {
				class: "primary brand-btn",
				onclick: () => d.close()
			}, t("common.close"))));
		}).catch((e) => {
			send.disabled = false;
			toast(e.message);
		});
	};
}
/** Me → Settings → App → Blocked players: everyone you blocked, each with Unblock. */
/** Your own profile page, from anywhere (Me's character). False when there is none to show (signed out, not ranked). */
/** The Me tab: your own profile drawn in `host`. False when there is none yet (signed out, or not in Ranks yet). */
async function mountMyProfile(host, extra = []) {
	const { myRankRow } = await __vitePreload(async () => {
		const { myRankRow } = await import("./ranks-DN_udw2X.js");
		return { myRankRow };
	}, __vite__mapDeps([48,49,8,6,14,15,16,11,13,9,10,24,17,50,51]), import.meta.url);
	const row = await myRankRow().catch(() => null);
	if (!row) return false;
	await openProfile(row, () => {}, void 0, {
		host,
		extra
	});
	return true;
}
async function openMyProfile() {
	const { myRankRow } = await __vitePreload(async () => {
		const { myRankRow } = await import("./ranks-DN_udw2X.js");
		return { myRankRow };
	}, __vite__mapDeps([48,49,8,6,14,15,16,11,13,9,10,24,17,50,51]), import.meta.url);
	const row = await myRankRow();
	if (!row) return false;
	await openProfile(row);
	return true;
}
async function openBlocked() {
	const box = h("div", { class: "fr-blocked-list" }, skeletonRows(3, true));
	sheet(ft("fr.blockedList"), box);
	const fill = async () => {
		let rows;
		try {
			rows = account() ? await myBlocks() : [];
		} catch (e) {
			box.replaceChildren(h("p", { class: "muted" }, e.message));
			return;
		}
		box.replaceChildren(...rows.length ? rows.map((r) => h("div", { class: "fr-blocked-row" }, h("span", {}, r.name ?? ft("fr.thisPlayer")), h("button", {
			class: "chip",
			onclick: () => void unblockPlayer(r.pid).then(() => {
				toast(ft("fr.unblocked"));
				return fill();
			}).catch((e) => toast(e.message))
		}, ft("fr.unblock")))) : [h("p", { class: "muted" }, ft("fr.blockedNone"))]);
	};
	await fill();
}
/** "Level 12" with a bar to the next level. */
function levelLine(xp) {
	const { level, p, need } = levelProgress(xp);
	return h("div", { class: "fr-level" }, h("span", { class: `lv-pill${level >= 50 ? " gold" : ""}` }, levelLabel(level)), h("span", {
		class: "fr-level-bar",
		role: "progressbar",
		"aria-valuemin": "0",
		"aria-valuemax": "100",
		"aria-valuenow": String(Math.round(p * 100))
	}, h("i", { style: `width:${Math.round(p * 100)}%` })), h("small", { class: "muted" }, level >= 50 ? "" : ft("fr.levelNext", { n: num(need) })));
}
function pairSolo(p) {
	const a = actor("fr-fig", p.figure ?? null);
	return a ? withLevel(a.el, levelOf(p.xp ?? myXp())) : avatar(p.avatar ?? 0, p.tier ?? 0, 116, p.frame ?? 0, p.figure);
}
/** A friend streak milestone reached (the server counts the days you both earned XP, through today once both have):
*  both characters power up together, each milestone once per device. */
var playing = false;
async function friendMilestone(list) {
	const route = location.hash;
	if (playing || document.hidden || document.querySelector("dialog[open], .cel") || /^#\/(reel|kids|t\/)/.test(route)) return;
	if (!myFigureCode()) return;
	const f = friendMilestoneDue(list);
	if (!f) return;
	try {
		localStorage.setItem(`frMs:${f.pid}:${f.streak}`, "1");
	} catch {
		return;
	}
	playing = true;
	try {
		await powerUp(f.streak, { friend: {
			code: f.private ? null : f.figure ?? null,
			name: f.name ?? "",
			lamp: f.private ? "" : lampPill(f.lamp, true)
		} });
	} finally {
		playing = false;
	}
}
/** The daily friend streak moment (owner 2026-11-12: "the same flame … animated, the character inside the flame"):
*  the power-up with both characters inside the smooth flame, for the friend with the longest streak kept today
*  (the others are marked seen with it). Once a day per friend. Without a character: a small card with the discs. */
async function friendDayMoment(list) {
	const route = location.hash;
	if (playing || document.hidden || document.querySelector("dialog[open], .cel, .fd-moment") || /^#\/(reel|kids|t\/)/.test(route)) return;
	const today = dayKey();
	try {
		for (const f of list) localStorage.setItem(`frUp:${today}:${f.pid}`, "1");
	} catch {
		return;
	}
	const me = myFigureCode();
	if (me) {
		const top = [...list].sort((x, y) => y.streak - x.streak)[0];
		playing = true;
		try {
			const p = powerUp(Math.max(1, top.streak), { friend: {
				code: top.private ? null : top.figure ?? null,
				name: top.private ? rt("rk.private") : top.name ?? "",
				lamp: top.private ? "" : lampPill(top.lamp, true)
			} });
			if (p) {
				await p;
				return;
			}
		} finally {
			playing = false;
		}
	}
	await __vitePreload(() => import("./challenges-Cp50rgu5.js"), __vite__mapDeps([52,53]), import.meta.url);
	const rows = list.slice(0, 4).map((f) => {
		const name = f.private ? rt("rk.private") : f.name ?? rt("rk.private");
		return h("div", { class: "fd-row" }, h("span", { class: "fd-pair" }, avatar(0, 0, 40, 0, me), avatar(f.private ? null : f.avatar ?? 0, f.tier ?? 0, 40, f.frame ?? 0, f.private ? null : f.figure)), h("b", {}, name, f.private ? "" : lampPill(f.lamp)), h("span", { class: "fd-n" }, flame(2, 22, true), String(f.streak)));
	});
	const ok = h("button", { class: "primary brand-btn" }, ft("fr.keepGoing"));
	const box = h("div", {
		class: "fd-moment",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": ft("fr.keptTitle")
	}, h("div", { class: "fd-card" }, h("h2", {}, ft("fr.keptTitle")), h("p", { class: "muted" }, ft("fr.keptSub")), h("div", { class: "fd-list" }, ...rows), ok));
	document.body.append(box);
	haptic(14);
	__vitePreload(() => import("./sfx-DY6WIuX1.js").then((m) => m.sfx.pop?.()), __vite__mapDeps([39,28]), import.meta.url).catch(() => {});
	await new Promise((res) => {
		const close = () => {
			box.remove();
			res();
		};
		ok.addEventListener("click", close);
		box.addEventListener("click", (e) => {
			if (e.target === box) close();
		});
		window.addEventListener("hashchange", close, { once: true });
	});
}
/** Challenge a friend in a good deed (src/ui/challenges.ts). */
var chLabel = "Challenge";
__vitePreload(() => import("./challenges-BDYjWFlc.js").then((m) => {
	chLabel = m.clt("cl.challenge");
}), __vite__mapDeps([54,55,8,6]), import.meta.url);
function challenge(pid, name, after) {
	if (!pid) return;
	haptic(8);
	__vitePreload(() => import("./challenges-C03yk7Fm.js").then((m) => m.openChallengePicker({
		pid,
		name
	}, after)), __vite__mapDeps([56,6,7,8,41,13,11,14,15,16,57,9,10,17,23,24,55,49,50,51,58,59,32,33,60,37,18,2,3,61,25,62,53]), import.meta.url);
}
/** Ranks → Friends (owner request 2026-11-23: "only for friends challenges"): answers to give, the challenges running
*  (`box`, drawn by ranks.ts), and your friends in a row, a tap each to challenge them. */
async function challengesTab(fresh, onChange, box, hidden = false) {
	const [data, chs, cm] = await Promise.all([
		myFriends(fresh).catch(() => null),
		__vitePreload(() => import("./ranks-DN_udw2X.js").then((r) => r.myChallenges(fresh)), __vite__mapDeps([48,49,8,6,14,15,16,11,13,9,10,24,17,50,51]), import.meta.url).catch(() => []),
		__vitePreload(() => import("./challenges-C03yk7Fm.js"), __vite__mapDeps([56,6,7,8,41,13,11,14,15,16,57,9,10,17,23,24,55,49,50,51,58,59,32,33,60,37,18,2,3,61,25,62,53]), import.meta.url)
	]);
	if (data) friendsKept = data;
	const asks = chs.filter((c) => c.incoming || c.asked).map((c) => cm.card(c, onChange)).filter((x) => !!x);
	const friends = data?.friends ?? [];
	const pick = friends.length ? h("section", { class: "fr-pick" }, h("h2", { class: "me-h" }, nwt("nw.chFriend")), h("div", { class: "fr-pick-row" }, ...friends.map((f) => {
		const name = f.name ?? rt("rk.private");
		return h("button", {
			class: "fr-pick-one",
			"aria-label": `${chLabel} ${name}`,
			onclick: () => challenge(f.pid, name, onChange)
		}, h("span", { class: "fr-pick-av" }, avatar(f.private ? null : f.avatar ?? 0, f.tier ?? 0, 52, f.frame ?? 0, f.figure), h("span", {
			class: "fr-pick-sw",
			"aria-hidden": "true"
		}, icon("swords", 14))), h("span", { class: "fr-pick-name" }, name), f.streak ? h("span", { class: "fr-pick-streak" }, h("span", { class: "fr-mini-flame" }, flame(f.meToday && f.themToday ? 2 : 1, 12, true)), String(f.streak)) : "");
	}))) : h("div", { class: "fr-pick-empty me-card" }, h("p", {}, nwt("nw.chNoFriends")), h("button", {
		class: "primary brand-btn",
		onclick: () => {
			location.hash = "#/news";
		}
	}, icon("news", 18), " ", nwt("nw.findFriends")));
	if (!hidden && data) setTimeout(() => void friendMilestone(data.friends), 900);
	return h("div", { class: "fr-tab fr-ch-tab" }, updatedNote(() => keptSince("challenges")), asks.length ? h("div", { class: "cl-list" }, ...asks) : "", pick, box, h("button", {
		class: "chip fr-to-news",
		onclick: () => {
			location.hash = "#/news";
		}
	}, icon("news", 18), nwt("nw.seeNews"), h("span", { "aria-hidden": "true" }, " ›")));
}
/** The News page (#/news, owner request 2026-11-23): asks waiting, your friends with their streaks, the news of friends,
*  people you follow and readers near you, and an invite link. */
/** The Friends tab came on screen (it was built ahead): its new followers count as seen, a friend moment may play. */
function friendsShown() {
	myFollows().then(markFollowersSeen, () => {});
	if (friendsKept) setTimeout(() => void friendMilestone(friendsKept.friends), 600);
}
/** `hidden`: built ahead beside another tab, so nothing is marked seen and no moment plays yet. */
async function friendsTab(fresh, onChange, hidden = false) {
	const [data, inv, feats, meta, follows, near] = await Promise.all([
		myFriends(fresh),
		myInvites(fresh).catch(() => null),
		featsFeed(fresh).catch(() => null),
		loadMeta().catch(() => null),
		myFollows(fresh).catch(() => null),
		featsNear(fresh).catch(() => null)
	]);
	friendsKept = data;
	preloadProfiles(data.friends.map((f) => f.pid));
	const invite = h("button", {
		class: "fr-invite",
		onclick: async () => {
			try {
				const code = await friendInvite();
				await share(ft("fr.invite"), ft("fr.inviteText"), friendInviteLink(code));
			} catch (e) {
				toast(e.message);
			}
		}
	}, h("span", {
		class: "fr-invite-ic",
		"aria-hidden": "true"
	}, "＋"), h("span", {}, h("b", {}, ft("fr.invite")), h("small", {}, ft("fr.inviteSub"))));
	const answer = (e, pid, ok) => {
		const row = e.currentTarget.closest(".fr-ask");
		row?.classList.add("gone");
		haptic(10);
		if (ok) toast(ft("fr.joined"));
		answerFriend(pid, ok).then(onChange, (err) => {
			row?.classList.remove("gone");
			toast(err.message);
		});
	};
	const asks = data.asks.length ? h("section", { class: "fr-asks" }, h("h3", {}, ft("fr.asks")), ...data.asks.map((a) => h("div", { class: "fr-ask" }, avatar(a.private ? null : a.avatar ?? 0, a.tier ?? 0, 40, a.frame ?? 0, a.figure), h("span", { class: "fr-ask-name" }, ft("fr.asked", { name: a.name ?? rt("rk.private") })), h("button", {
		class: "chip on",
		onclick: (e) => answer(e, a.pid, true)
	}, ft("fr.accept")), h("button", {
		class: "chip",
		onclick: (e) => answer(e, a.pid, false)
	}, "✕")))) : "";
	const me = myFigureCode();
	const cards = data.friends.map((f) => {
		const on = f.meToday && f.themToday;
		const name = f.name ?? rt("rk.private");
		const ch = h("button", {
			class: "chip fr-ch-btn",
			"aria-label": `${chLabel} ${name}`,
			onclick: () => challenge(f.pid, name, onChange)
		}, icon("swords", 18), chLabel);
		return h("div", { class: "fr-card-wrap" }, ch, h("button", {
			class: `fr-card${on ? " on" : ""}`,
			onclick: () => void openProfile({
				...f,
				score: f.week
			}, onChange)
		}, h("span", { class: "fr-card-pair" }, pair(me, f, on, f.streak, 44)), h("span", { class: "fr-card-txt" }, h("b", {}, f.private ? "" : flagImg(f.flag, 13), name, f.private ? "" : lampPill(f.lamp)), f.live ? h("span", { class: "fr-live" }, h("i", { "aria-hidden": "true" }), ft(f.live === "listen" ? "fn.listening" : "fn.reading")) : "", h("span", { class: "fr-card-streak" }, h("span", { class: "fr-mini-flame" }, flame(on ? 2 : f.streak ? 1 : 0, 16, true)), f.streak ? ft("fr.streak", { n: f.streak }) : ft("fr.streak0")), h("small", {}, on ? ft("fr.both") : f.themToday ? ft("fr.you") : f.meToday ? ft("fr.them", { name }) : ft("fr.neither")))));
	});
	if (!hidden) setTimeout(() => void friendMilestone(data.friends), 900);
	const fresh2 = newFollowers(follows);
	if (!hidden) markFollowersSeen(follows);
	return h("div", { class: "fr-tab" }, updatedNote(() => keptSince("friends")), asks, newFollowersSection(fresh2, onChange), cards.length ? h("section", { class: "nw-friends" }, h("h2", { class: "me-h" }, nwt("nw.friends")), h("div", { class: "fr-cards" }, ...cards)) : h("p", { class: "muted fr-empty" }, ft("fr.empty")), news(feats, meta, near), followingSection(follows, onChange), inviteRewards(inv, onChange), invite, h("p", { class: "muted small" }, ft("fr.help")));
}
/** Who followed you lately (not followed back yet), each with Follow back. */
function newFollowersSection(list, onChange) {
	if (!list.length) return "";
	return h("section", { class: "fr-asks fr-new-followers" }, h("h3", {}, ft("fr.newFollowers")), ...list.slice(0, 6).map((f) => {
		const btn = h("button", { class: "chip on" }, ft("fr.followBack"));
		btn.onclick = () => {
			haptic(10);
			btn.disabled = true;
			btn.classList.remove("on");
			btn.textContent = ft("fr.followingBtn");
			followPlayer(f.pid).then(onChange, (e) => {
				btn.disabled = false;
				btn.classList.add("on");
				btn.textContent = ft("fr.followBack");
				toast(e.message);
			});
		};
		const name = f.name ?? rt("rk.private");
		return h("div", { class: "fr-ask" }, h("button", {
			class: "fr-follow-who",
			onclick: () => void openProfile({
				...f,
				score: 0
			}, onChange)
		}, avatar(f.private ? null : f.avatar ?? 0, f.tier ?? 0, 40, f.frame ?? 0, f.figure), h("span", { class: "fr-ask-name" }, f.private ? "" : flagImg(f.flag, 13), ft("fr.followedYou", { name }))), btn);
	}));
}
/** People you follow who are not your friends: this week's XP and whether they are reading now. */
function followingSection(f, onChange) {
	const list = (f?.following ?? []).filter((x) => !x.friend);
	if (!list.length) return "";
	return h("section", { class: "fr-following" }, h("h3", {}, ft("fr.followingTitle")), ...list.slice(0, 30).map((x) => {
		const name = x.name ?? rt("rk.private");
		return h("button", {
			class: "fr-follow-row",
			onclick: () => void openProfile({
				...x,
				score: x.week
			}, onChange)
		}, avatar(x.private ? null : x.avatar ?? 0, x.tier ?? 0, 40, x.frame ?? 0, x.figure), h("span", { class: "fr-follow-txt" }, h("b", {}, x.private ? "" : flagImg(x.flag, 13), name), x.live ? h("span", { class: "fr-live" }, h("i", { "aria-hidden": "true" }), ft(x.live === "listen" ? "fn.listening" : "fn.reading")) : ""), h("span", { class: "fr-follow-xp" }, `${x.week} ${rt("rk.ptsShort")}`));
	}));
}
/** A milestone in a few words ("30-day streak", "Finished Al-Mulk"). */
function featLabel(f, meta) {
	if (f.kind === "surah") {
		const m = meta?.[f.n - 1];
		return ft("fn.surah", { name: m ? surahName(m) : String(f.n) });
	}
	return ft(`fn.${f.kind}`, { n: f.n });
}
var FEAT_IC = {
	streak: "flame",
	level: "star",
	surah: "book",
	juz: "book",
	khatm: "trophy"
};
/** A milestone's premium icon: the theme's own streak flame, a level shield with its number, the mushaf, a trophy. */
var featArt = (f, size) => f.kind === "level" ? levelIcon(f.n, size) : f.kind === "khatm" ? h("span", { class: "rich-ic" }, trophy(1, size)) : richIcon(FEAT_IC[f.kind], size);
function ago(at) {
	const s = Math.max(0, (Date.now() - Date.parse(at)) / 1e3);
	return s < 60 ? ft("fn.now") : s < 3600 ? ft("fn.min", { n: Math.floor(s / 60) }) : s < 86400 ? ft("fn.h", { n: Math.floor(s / 3600) }) : ft("fn.d", { n: Math.floor(s / 86400) });
}
var feedFilter = "all";
function news(feats, meta, near) {
	const all = [...(feats?.friends ?? []).map((f) => ({
		...f,
		scope: "friend"
	})), ...near ?? []].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
	const flag = myFlag();
	const row = (f) => {
		const btn = h("button", {
			class: `chip fn-cheer${f.cheered ? " on" : ""}`,
			disabled: !!f.cheered,
			"aria-pressed": String(!!f.cheered)
		}, f.cheered ? ft("fn.cheered", { n: f.cheers ?? 1 }) : ft("fn.cheer"));
		btn.onclick = () => {
			haptic(14);
			btn.disabled = true;
			btn.classList.add("on", "pop");
			btn.textContent = ft("fn.cheered", { n: (f.cheers ?? 0) + 1 });
			__vitePreload(() => import("./sfx-DY6WIuX1.js").then((m) => m.sfx.pop?.()), __vite__mapDeps([39,28]), import.meta.url).catch(() => {});
			cheerFeat(f.id).then((n) => {
				f.cheered = true;
				f.cheers = n;
				btn.textContent = ft("fn.cheered", { n });
			}, (e) => {
				btn.disabled = false;
				btn.classList.remove("on", "pop");
				btn.textContent = ft("fn.cheer");
				toast(e.message);
			});
		};
		const tag = f.scope === "friend" ? nwt("nw.tagFriend") : f.scope === "follow" ? nwt("nw.tagFollow") : nwt("nw.tagNear");
		return h("div", { class: `fn-row nw-card k-${f.kind} s-${f.scope}` }, h("button", {
			class: "nw-who",
			"aria-label": f.name ?? rt("rk.private"),
			onclick: () => {
				if (f.pid) openProfile({
					...f,
					score: 0
				});
			}
		}, avatar(f.private ? null : f.avatar ?? 0, f.tier ?? 0, 44, f.frame ?? 0, f.figure)), h("span", { class: "fn-txt" }, h("b", {}, f.private ? "" : flagImg(f.flag, 12), f.name ?? rt("rk.private"), h("span", { class: `nw-tag s-${f.scope}` }, tag)), h("span", { class: "fn-what" }, h("span", {
			class: "fn-ic",
			"aria-hidden": "true"
		}, featArt(f, 22)), featLabel(f, meta), h("small", {}, ` · ${ago(f.at)}`))), btn);
	};
	const list = h("div", { class: "nw-list" });
	const chips = h("div", {
		class: "chips nw-filter",
		role: "tablist"
	});
	const paint = () => {
		const shown = all.filter((f) => feedFilter === "all" || f.scope === feedFilter).slice(0, 30);
		chips.replaceChildren(...[
			"all",
			"friend",
			"follow",
			"near"
		].map((k) => h("button", {
			class: `chip${feedFilter === k ? " on" : ""}`,
			role: "tab",
			"aria-selected": String(feedFilter === k),
			onclick: () => {
				if (feedFilter === k) return;
				haptic(6);
				feedFilter = k;
				paint();
			}
		}, k === "all" ? nwt("nw.fAll") : k === "friend" ? nwt("nw.fFriends") : k === "follow" ? nwt("nw.fFollowing") : nwt("nw.fNear"))));
		list.replaceChildren(...shown.length ? shown.map(row) : [h("p", { class: "muted small nw-none" }, feedFilter === "near" ? flag ? nwt("nw.noneNear", { place: countryName(flag) }) : nwt("nw.noneNearNoFlag") : nwt("nw.none"))]);
		if (feedFilter === "near" && !flag) list.append(h("button", {
			class: "chip",
			onclick: () => pickFlag("", {
				title: ft("fr.flagPick"),
				sub: ft("fr.flagSub"),
				none: ft("fr.flagNone"),
				search: ft("fr.flagSearch")
			}, async (c) => {
				await setFlag(c);
				toast(nwt("nw.flagSet"));
				window.dispatchEvent(new Event("news-refresh"));
			})
		}, icon("flag", 18), nwt("nw.setFlag")));
	};
	paint();
	const mine = (feats?.mine ?? []).slice(0, 3).map((f) => {
		const by = (f.by ?? []).map((n) => n || ft("fn.someone"));
		return h("div", { class: "fn-row fn-mine" }, h("span", {
			class: "fn-ic big",
			"aria-hidden": "true"
		}, featArt(f, 40)), h("span", { class: "fn-txt" }, h("b", {}, featLabel(f, meta)), h("span", { class: "fn-what" }, by.length > 1 ? ft("fn.by2", {
			name: by[by.length - 1],
			n: by.length - 1
		}) : ft("fn.by1", { name: by[0] ?? ft("fn.someone") }))));
	});
	return h("section", { class: "fn-news" }, h("h2", { class: "me-h" }, ft("fn.title")), chips, list, mine.length ? h("h3", {}, ft("fn.mine")) : "", ...mine);
}
/** App open / return: friends who said MashaAllah since last time, as one toast. */
async function cheersArrived() {
	const pulse = await socialUnchanged("cheers", "own");
	if (pulse.same) return;
	let feats;
	try {
		feats = await featsFeed(true);
	} catch {
		return;
	}
	if (!feats?.mine) return;
	markSocialSeen("cheers", pulse.p);
	let seen = {};
	let first = true;
	try {
		const raw = localStorage.getItem("featCheersSeen");
		first = raw === null;
		seen = JSON.parse(raw ?? "{}") ?? {};
	} catch {}
	const fresh = feats.mine.filter((f) => (f.by?.length ?? 0) > (seen[f.id] ?? 0));
	const next = {};
	for (const f of feats.mine) next[f.id] = f.by?.length ?? 0;
	try {
		localStorage.setItem("featCheersSeen", JSON.stringify(next));
	} catch {}
	if (first || !fresh.length || document.querySelector(".cel, dialog[open]")) return;
	const f = fresh[0];
	const meta = await loadMeta().catch(() => null);
	const by = (f.by ?? []).slice(seen[f.id] ?? 0).map((n) => n || ft("fn.someone"));
	haptic(12);
	toast(by.length > 1 ? ft("fn.toastN", {
		n: by.length,
		what: featLabel(f, meta)
	}) : ft("fn.toast1", {
		name: by[0] ?? ft("fn.someone"),
		what: featLabel(f, meta)
	}));
}
/** Invite rewards waiting or on their way (each row once, until claimed). */
function inviteRewards(inv, onChange) {
	if (!inv) return "";
	const row = (label, days, pid) => {
		const btn = days >= inv.days ? h("button", {
			class: "chip on",
			onclick: async (e) => {
				const b = e.currentTarget;
				b.disabled = true;
				try {
					const n = await claimInvite(pid);
					if (n) {
						haptic(20);
						toast(ft("fr.ivDone", { n }));
					}
					onChange();
				} catch (err) {
					b.disabled = false;
					toast(err.message);
				}
			}
		}, ft("fr.ivClaim", { n: inv.light })) : "";
		return h("div", { class: "fr-ask" }, h("span", { class: "fr-ask-name" }, label), btn);
	};
	const rows = [];
	const by = inv.invitedBy;
	if (by && !by.claimed) rows.push(row(ft("fr.ivBy", {
		name: by.name ?? ft("fr.ivSomeone"),
		n: by.days
	}), by.days, null));
	if (inv.rewarded < inv.cap) {
		for (const f of inv.friends) if (!f.claimed) rows.push(row(ft("fr.ivFriend", {
			name: f.name ?? ft("fr.ivSomeone"),
			n: f.days
		}), f.days, f.pid));
	}
	return rows.length ? h("section", { class: "fr-asks" }, h("h3", {}, ft("fr.ivTitle")), ...rows) : "";
}
/** #/rf/{code}: a friend's invite. Signed in → become friends and open Friends; else who sent it and a sign-in. */
async function showFriendInvite(root, code) {
	const box = h("div", { class: "rk-invite me-card" }, h("p", { class: "muted" }, rt("rk.loading")));
	root.append(h("header", { class: "topbar" }, h("div", { class: "brand" }, h("h1", {}, rt("rk.title")))), box, tabBar("ranks"));
	const p = await friendInvitePreview(code).catch(() => null);
	if (!p) {
		box.replaceChildren(h("p", {}, ft("fr.linkBad")));
		return () => {};
	}
	const open = () => {
		location.hash = "#/news";
	};
	const go = async () => {
		try {
			await joinFriend(code);
			toast(ft("fr.joined"));
		} catch (e) {
			toast(e.message);
			return;
		}
		open();
	};
	const a = actor("fr-fig", p.figure);
	box.replaceChildren(h("div", { class: "fr-inv-fig" }, a ? a.el : avatar(p.avatar, p.tier, 88, p.frame, p.figure)), h("h2", {}, ft("fr.linkTitle", { name: p.name })), h("p", { class: "muted" }, p.mine ? ft("fr.yours") : p.friend ? ft("fr.already") : ft("fr.linkSub")), p.mine || p.friend ? h("button", {
		class: "primary brand-btn",
		onclick: open
	}, ft("fr.open")) : account() ? h("button", {
		class: "primary brand-btn",
		onclick: go
	}, ft("fr.linkJoin")) : h("button", {
		class: "primary brand-btn",
		onclick: () => {
			try {
				sessionStorage.setItem(PENDING, code);
			} catch {}
			openAccount();
		}
	}, ft("fr.linkSignIn")));
	if (a) setTimeout(() => a.wave(2e3), 500);
	return () => {};
}
/** A friend link opened before signing in: become friends now (called when Ranks opens). */
async function takePendingFriend() {
	let code = null;
	try {
		code = sessionStorage.getItem(PENDING);
	} catch {}
	if (!code || !account()) return false;
	try {
		sessionStorage.removeItem(PENDING);
	} catch {}
	try {
		await joinFriend(code);
		toast(ft("fr.joined"));
		return true;
	} catch (e) {
		toast(e.message);
		return false;
	}
}
/** Called while the league shows: the Friends tab and the profiles a tap may open are fetched ahead. */
function warmFriends(leaguePids) {
	preloadProfiles(leaguePids);
	myFriends().then((f) => {
		friendsKept = f;
		preloadProfiles(f.friends.map((x) => x.pid));
	}).catch(() => {});
	myFollows().catch(() => {});
}
//#endregion
export { challengesTab, cheersArrived, featLabel, friendDayMoment, friendMilestone, friendsShown, friendsTab, mountMyProfile, openBlocked, openMyProfile, openProfile, showFriendInvite, takePendingFriend, warmFriends };
