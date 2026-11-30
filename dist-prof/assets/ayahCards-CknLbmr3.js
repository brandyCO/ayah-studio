const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./ranks-BGMGKFIt.js","./lampPill-B5CiAqZJ.js","./dom-DKhyu8gd.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./ranks-BuLb7hfF.js","./lampPill-pO19dKTp.css","./ranks-BmRJCvjt.js","./sync-Xh4JtjJP.js","./net-DhTU2aO1.js","./auth-DVcxtb_2.js","./config-CTbKjme1.js","./native-CXvNFce-.js","./dist-5ubE-ycm.js","./journey-DH50JNp1.js","./prefs-Dousdwez.js","./icons-YSrudWjy.js","./tabs-C8ZWIKu0.js","./daily-GYgda20i.js","./playerHub-CXBNGFz8.js","./rankDay-DEGU64ki.js","./garden-gyDagufg.js","./figure-DfeiMjwb.js","./wardrobe-s-Wc8i5V.js","./ramadan-CWNyozOs.js","./season-CBBvTCD8.js","./xp-BAT43tP9.js","./shop-RfHrp5M9.js","./limited-DsSdRRjf.js","./ranks-LCPRA48y.js","./fireDays-D506bqjm.js","./juice-yzn13Wje.js","./juice-Br4QCZNv.css","./sfx-Feq6cbZ7.js","./actor-CKGU5Uxr.js","./rig-DinEcAO4.js","./actor-GfJUNNEW.css","./flat-G2nwEkfk.js","./roomHQ-aNJMU2Yd.js","./chest-BTJAliGK.js","./theme-k6MlSVrf.js","./chest-Bj_KfdK1.css","./rankAvatars-CpXZPCtb.js","./deco-Tz15L_CX.js","./deco-1QrA-KBl.css","./account-eEMAHJtF.js","./bookmarks-DzGder6D.js","./drafts-BJH7ZU4O.js","./db-DtrGoKOh.js","./reflections-D7XloZq0.js","./appleLogo-BQ3g8FxH.js","./figureBuilder-CJDKfQKt.js","./news-CXknTKyw.js","./inbox-BUNBcd5V.js","./notifs-B88q7nrc.js","./claims-D9n5EOuS.js","./goals-BgaaXTVt.js","./adhkar-B2NQLVw5.js","./notifs-UWCEVi_n.js","./lightChip-BAcUgTUI.css","./lightChip-CstGjd--.js","./wardrobeCard-DqWnvUZs.js","./rankMoment-Crb86dc-.js","./sparks-DhqDqWPz.js","./flare-CURCBox0.js","./fps-CSlqGfIj.js","./rankMoment-eNWRs91R.css","./cel-DOWREmse.css","./levelLook-B_GWwOBZ.js","./levelLook-BZFZ2FDk.css","./svgPicture-BhCCttkh.js"])))=>i.map(i=>d[i]);
import { _ as t, g as surahName, x as uiRef } from "./i18n-BgKUMknB.js";
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { n as h, r as haptic } from "./dom-DKhyu8gd.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { a as translationInfo, t as currentTranslation } from "./translations-B1_eCan4.js";
import { o as surahText, s as surahTranslation, t as loadMeta } from "./quran-B448pIRj.js";
import { i as todaysAyah } from "./daily-GYgda20i.js";
import { d as shareableLink } from "./native-CXvNFce-.js";
import { t as myAyah } from "./myAyah-BCOaVZ6u.js";
import { t as dyt } from "./daily-BS6rJpT2.js";
//#region src/ui/ayahCards.ts
var PREF = "ayahSide";
var side = () => {
	try {
		return localStorage.getItem(PREF) === "mine" ? "mine" : "today";
	} catch {
		return "today";
	}
};
var setSide = (s) => {
	try {
		localStorage.setItem(PREF, s);
	} catch {}
};
async function shown(meta, s, from, to, kicker) {
	const id = currentTranslation();
	const [ar, tr] = await Promise.all([surahText(s), surahTranslation(s, id)]);
	const info = translationInfo(id);
	const span = (list) => list.slice(from - 1, to).join(" ");
	return {
		s,
		from,
		to,
		ar: span(ar),
		tr: span(tr),
		ref: uiRef(meta[s - 1], from, to),
		kicker,
		credit: info.translator,
		trDir: info.dir
	};
}
var whyLine = (meta, m) => dyt(`dy.why.${m.why}`, { surah: surahName(meta[m.s - 1]) });
async function share(x) {
	const link = shareableLink(`#/s/${x.s}/${x.from}`);
	const text = `${x.ar}\n\n${x.tr}\n\n— ${x.ref} · ${x.credit}\n\n${dyt("dy.shareInvite")}`;
	const { share: send } = await __vitePreload(async () => {
		const { share: send } = await import("./ranks-BGMGKFIt.js");
		return { share: send };
	}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70]), import.meta.url);
	await send(dyt("dy.shareTitle"), text, link);
}
/** The card, filled in when the ayat are ready (empty and hidden until then). */
function ayahCard() {
	const card = h("section", {
		class: "me-card ayc",
		hidden: true,
		"aria-label": dyt("dy.title")
	});
	(async () => {
		const [meta, today] = await Promise.all([loadMeta(), todaysAyah()]);
		const mine = await myAyah(/* @__PURE__ */ new Date(), today);
		const sides = {
			today: await shown(meta, today.s, today.from, today.to, dyt("dy.todaySub")),
			mine: await shown(meta, mine.s, mine.a, mine.a, whyLine(meta, mine))
		};
		let cur = side();
		const body = h("div", { class: "ayc-body" });
		const tabs = ["today", "mine"].map((k) => h("button", {
			class: "ayc-tab",
			role: "tab",
			type: "button",
			onclick: () => {
				if (cur === k) return;
				haptic();
				cur = k;
				setSide(k);
				paint(true);
			}
		}, dyt(k === "today" ? "dy.today" : "dy.mine")));
		const paint = (move = false) => {
			tabs.forEach((b, i) => {
				const on = i === 0 === (cur === "today");
				b.classList.toggle("on", on);
				b.setAttribute("aria-selected", String(on));
			});
			card.classList.toggle("mine", cur === "mine");
			const x = sides[cur];
			body.replaceChildren(h("p", { class: "ayc-kicker" }, icon(cur === "today" ? "sparkle" : "book", 16), h("span", {}, x.kicker)), h("p", {
				class: "ayc-ar",
				lang: "ar",
				dir: "rtl"
			}, x.ar), h("p", {
				class: "ayc-tr",
				dir: x.trDir
			}, x.tr), h("p", { class: "ayc-ref" }, h("b", {}, x.ref), h("span", {}, ` · ${x.credit}`)), h("div", { class: "ayc-acts" }, h("button", {
				class: "ayc-act",
				type: "button",
				onclick: () => {
					haptic();
					try {
						sessionStorage.setItem("tabIntent", `play:${x.s}:${x.from}`);
					} catch {}
					location.hash = `#/s/${x.s}/${x.from}`;
				}
			}, icon("play", 18), dyt("dy.listen")), h("a", {
				class: "ayc-act",
				href: `#/s/${x.s}/${x.from}`
			}, icon("book", 18), dyt("dy.read")), h("a", {
				class: "ayc-act",
				href: `#/reel/${x.s}/${x.from}-${x.to}`
			}, icon("film", 18), dyt("dy.reel")), h("button", {
				class: "ayc-act",
				type: "button",
				onclick: () => {
					haptic();
					share(x);
				}
			}, icon("share", 18), dyt("dy.share"))));
			if (move && !matchMedia("(prefers-reduced-motion: reduce)").matches) body.animate([{
				opacity: 0,
				translate: `${cur === "mine" ? 14 : -14}px 0`
			}, {
				opacity: 1,
				translate: "0 0"
			}], {
				duration: 260,
				easing: "cubic-bezier(.2,.9,.3,1.1)"
			});
		};
		card.replaceChildren(h("div", { class: "ayc-head" }, h("h2", { class: "me-h" }, dyt("dy.title")), h("div", {
			class: "ayc-tabs",
			role: "tablist"
		}, ...tabs)), body);
		paint();
		card.hidden = false;
	})().catch((e) => console.warn("Ayah of the day", e));
	return card;
}
/** News (#/news): today's shared ayah, the one everyone reads today, with Share. */
function todayAyahCard() {
	const card = h("section", {
		class: "me-card ayc ayc-news",
		hidden: true
	});
	(async () => {
		const [meta, d] = await Promise.all([loadMeta(), todaysAyah()]);
		const x = await shown(meta, d.s, d.from, d.to, dyt("dy.todaySub"));
		card.replaceChildren(h("p", { class: "ayc-kicker" }, icon("sparkle", 16), h("span", {}, dyt("dy.newsHead"))), h("p", {
			class: "ayc-ar",
			lang: "ar",
			dir: "rtl"
		}, x.ar), h("p", {
			class: "ayc-tr",
			dir: x.trDir
		}, x.tr), h("div", { class: "ayc-foot" }, h("p", { class: "ayc-ref" }, h("b", {}, x.ref)), h("button", {
			class: "ayc-share",
			type: "button",
			onclick: () => {
				haptic();
				share(x);
			}
		}, icon("share", 18), dyt("dy.share"))));
		card.hidden = false;
	})().catch((e) => console.warn("Today's ayah", e));
	return card;
}
/** The Read bar's Today line for My ayah (mushaf.ts registers it; kept here so first load stays small). */
async function myAyahToday(listen) {
	const [meta, d] = await Promise.all([loadMeta(), todaysAyah()]);
	const m = await myAyah(/* @__PURE__ */ new Date(), d);
	return [{
		icon: "book",
		text: `${dyt("dy.mine")} · ${uiRef(meta[m.s - 1], m.a)}`,
		href: `#/s/${m.s}/${m.a}`,
		inline: true,
		actions: [{
			label: t("today.listen"),
			icon: "play",
			onClick: () => listen(m.s, m.a)
		}]
	}];
}
//#endregion
export { ayahCard, myAyahToday, todayAyahCard, whyLine };
