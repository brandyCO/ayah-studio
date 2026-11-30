import { _ as t } from "./i18n-BgKUMknB.js";
import { n as h, u as toast } from "./dom-DKhyu8gd.js";
import { t as account, u as supabase } from "./auth-DVcxtb_2.js";
import { o as kidsOn } from "./kids-BhSadXWQ.js";
import { i as uploadClip, r as removeMyClipFiles, t as CLIP_BUCKET } from "./clipFiles-OzQZNDhZ.js";
import { t as lt } from "./learn-zCIuizby.js";
//#region src/ui/harakatClips.ts
var KEY = "harakatHelp";
var helpChoice = () => {
	try {
		const v = localStorage.getItem(KEY);
		return v === "on" || v === "off" ? v : null;
	} catch {
		return null;
	}
};
var helpOn = () => helpChoice() === "on" && !kidsOn();
var setHelp = (on) => {
	try {
		localStorage.setItem(KEY, on ? "on" : "off");
	} catch {}
};
var RATE = 16e3;
var MAX_S = 3;
var PER_SESSION = 20;
/** Clips kept during one tasmi', shared when it is checked. */
var ClipJar = class {
	list = [];
	/** One part: `word(i)` is the i-th word sent with it (its key, surah, ayah and text), or null. */
	take(pcm, r, word) {
		if (!(helpOn() || helpChoice() === null && !kidsOn()) || !r.at) return;
		const at = r.at;
		const unflagged = r.said.filter((i) => !r.flags.includes(i) && at[i]);
		const pick = [...r.flags.filter((i) => at[i])];
		if (unflagged.length && Math.random() < .25) pick.push(unflagged[Math.floor(Math.random() * unflagged.length)]);
		for (const i of pick) {
			if (this.list.length >= PER_SESSION) return;
			const w = word(i);
			if (!w) continue;
			const ok = (j) => !!at[j] && word(j)?.a === w.a;
			const tries = [
				[
					i - 1,
					i,
					i + 1
				],
				[i - 1, i],
				[i, i + 1]
			].filter((g) => g.every(ok));
			let idx = [i], t0 = at[i][0] - .3, t1 = at[i][1] + .3;
			for (const g of tries) {
				const a0 = at[g[0]][0] - .08, a1 = at[g[g.length - 1]][1] + .08;
				if (a1 - a0 <= MAX_S) {
					idx = g;
					t0 = a0;
					t1 = a1;
					break;
				}
			}
			t0 = Math.max(0, t0);
			t1 = Math.min(pcm.length / RATE, t1, t0 + MAX_S);
			if (t1 - t0 < .15) continue;
			this.list.push({
				key: w.key,
				s: w.s,
				a: w.a,
				words: idx.map((j) => word(j).text),
				target: idx.indexOf(i),
				score: r.scores?.[String(i)] ?? null,
				flagged: r.flags.includes(i),
				pcm: pcm.slice(Math.floor(t0 * RATE), Math.floor(t1 * RATE))
			});
		}
	}
	/** After the check: `missed` = the words left marked as missed. */
	share(missed) {
		const list = this.list;
		this.list = [];
		if (!list.length || !helpOn()) return;
		(async () => {
			const sb = await supabase();
			for (const c of list) {
				const path = await uploadClip(sb, c.pcm);
				if (!path) return;
				const { error } = await sb.rpc("harakat_clip_add_file", {
					p_surah: c.s,
					p_ayah: c.a,
					p_words: c.words,
					p_target: c.target,
					p_score: c.score,
					p_flagged: c.flagged,
					p_learner: c.flagged ? missed.has(c.key) ? "wrong" : "right" : "none",
					p_path: path
				});
				if (error) {
					await sb.storage.from(CLIP_BUCKET).remove([path]).catch(() => {});
					return;
				}
			}
		})().catch(() => {});
	}
	clear() {
		this.list = [];
	}
	get size() {
		return this.list.length;
	}
};
/** Deletes every clip this account shared. */
async function forgetMyClips() {
	const sb = await supabase();
	await removeMyClipFiles(sb);
	const { data, error } = await sb.rpc("harakat_forget_mine");
	if (error) throw error;
	return data ?? 0;
}
/** Asked once, at the check of a tasmi' where the server flagged a word. */
function helpCard(done) {
	return h("div", { class: "ls-help" }, h("p", {}, h("b", {}, lt("learn.helpTitle")), " ", lt("learn.helpBody")), h("div", { class: "ls-help-btns" }, h("button", {
		class: "chip",
		onclick: () => {
			setHelp(true);
			done();
		}
	}, lt("learn.helpYes")), h("button", {
		class: "chip",
		onclick: () => {
			setHelp(false);
			done();
		}
	}, lt("learn.helpNo"))));
}
/** Me → ⚙ → App → Help improve the harakat check. */
function openHelpSheet() {
	const body = h("div", { class: "ls-help-sheet" });
	const paint = () => body.replaceChildren(h("p", {}, lt("learn.helpSheetBody")), kidsOn() ? h("p", { class: "muted small" }, lt("learn.helpKids")) : "", account() ? "" : h("p", { class: "muted small" }, lt("learn.helpSignIn")), h("div", { class: "menu" }, h("button", {
		class: "menu-item",
		"aria-pressed": String(helpOn()),
		disabled: kidsOn(),
		onclick: () => {
			setHelp(!helpOn());
			paint();
		}
	}, lt(helpOn() ? "learn.helpOn" : "learn.helpOff")), account() ? h("button", {
		class: "menu-item",
		onclick: () => void forgetMyClips().then((n) => toast(lt("learn.helpForgot", { n })), () => toast(lt("learn.followFailed")))
	}, lt("learn.helpForget")) : ""));
	paint();
	const d = h("dialog", { class: "sheet bottom" }, h("div", { class: "sheet-head" }, h("h2", {}, lt("learn.helpTitle")), h("button", {
		class: "icon-btn",
		"aria-label": t("common.close"),
		onclick: () => d.close()
	}, "✕")), body);
	d.addEventListener("close", () => d.remove());
	d.addEventListener("click", (e) => {
		if (e.target === d) d.close();
	});
	document.body.append(d);
	d.showModal();
}
//#endregion
export { helpOn as a, helpChoice as i, forgetMyClips as n, openHelpSheet as o, helpCard as r, setHelp as s, ClipJar as t };
