import { a as syncNow, o as syncStatus, r as onSyncStatus } from "./sync-Xh4JtjJP.js";
import { _ as t, f as locale, i as errMsg } from "./i18n-BgKUMknB.js";
import { n as h, u as toast } from "./dom-DKhyu8gd.js";
import { t as bookmarkRecords } from "./bookmarks-DzGder6D.js";
import { t as icon } from "./icons-YSrudWjy.js";
import { a as listDrafts } from "./drafts-BJH7ZU4O.js";
import { s as prefRecords } from "./prefs-Dousdwez.js";
import { i as isNative, u as shareTextFile } from "./native-CXvNFce-.js";
import { d as reflections, s as loadReflections } from "./reflections-D7XloZq0.js";
import { c as signInAvailable, i as googleSignInAvailable, l as signOut, n as appleSignInAvailable, o as onAccount, r as deleteAccount, s as signIn, t as account, u as supabase } from "./auth-DVcxtb_2.js";
import { t as appleLogo } from "./appleLogo-BQ3g8FxH.js";
//#region src/ui/account.ts
/** The menu line for the account ("Sign in to sync" or the user's name). */
var accountLabel = () => {
	const a = account();
	return [icon("user", 18), a ? t("acc.synced", { name: a.name }) : t("acc.signInToSync")];
};
var ago = (at) => {
	const s = Math.round((Date.now() - at) / 1e3);
	if (s < 60) return t("acc.justNow");
	if (s < 3600) return t("acc.minAgo", { n: Math.round(s / 60) });
	if (s < 86400) return t("acc.hAgo", { n: Math.round(s / 3600) });
	return new Date(at).toLocaleDateString(locale());
};
var statusText = (s) => s.state === "syncing" ? t("acc.syncing") : s.state === "ok" && s.at ? t("acc.syncedAgo", { ago: ago(s.at) }) : s.state === "offline" ? t("acc.offline") : s.state === "error" ? t("acc.syncFailed", { error: s.error ?? "?" }) : "";
function openAccount() {
	const body = h("div", { class: "account" });
	const close = () => d.close();
	const d = h("dialog", { class: "sheet bottom" }, h("div", { class: "sheet-head" }, h("h2", {}, t("acc.title")), h("button", {
		class: "icon-btn",
		"aria-label": t("common.close"),
		onclick: close
	}, "✕")), body);
	d.addEventListener("click", (e) => {
		if (e.target === d) close();
	});
	let statusLine = null;
	/** Apple's button (iPhone app, first) or Google's. On the web the page goes to Google and comes back. */
	function signInButton(how) {
		return h("button", {
			class: how === "apple" ? "apple-btn" : "primary google-btn",
			type: "button",
			onclick: async (e) => {
				const btn = e.currentTarget;
				btn.disabled = true;
				try {
					await signIn(how);
				} catch (err) {
					const msg = err instanceof Error ? err.message : String(err);
					if (!/cancel|1001/i.test(msg)) toast(t("acc.signInFailed", { msg: errMsg(err) }));
				} finally {
					btn.disabled = false;
				}
			}
		}, how === "apple" ? appleLogo() : "", t(how === "apple" ? "acc.apple" : "acc.google"));
	}
	function draw() {
		const a = account();
		if (!a) {
			statusLine = null;
			body.replaceChildren(h("p", {}, t("acc.why")), h("p", { class: "muted small" }, t("acc.without")), signInAvailable() ? h("div", { class: "signin-btns" }, appleSignInAvailable() ? signInButton("apple") : "", googleSignInAvailable() ? signInButton("google") : "") : h("p", { class: "muted small" }, t("acc.soon")), h("p", { class: "muted small" }, h("a", {
				href: `./privacy.html`,
				target: "_blank",
				rel: "noopener"
			}, t("acc.privacy"))));
			return;
		}
		statusLine = h("p", { class: "muted small sync-status" });
		body.replaceChildren(h("div", { class: "acc-who" }, a.avatar ? h("img", {
			class: "acc-avatar",
			src: a.avatar,
			alt: "",
			referrerpolicy: "no-referrer"
		}) : h("span", { class: "acc-avatar" }, a.name.slice(0, 1)), h("div", {}, h("b", {}, a.name), h("div", { class: "muted small" }, a.email))), statusLine, h("div", { class: "menu" }, h("button", {
			class: "menu-item",
			onclick: () => void syncNow()
		}, icon("sync", 18), t("acc.syncNow")), h("button", {
			class: "menu-item",
			onclick: () => void exportData().catch((e) => toast(t("acc.exportFailed", { msg: e instanceof Error ? e.message : String(e) })))
		}, icon("download", 18), t("acc.export")), h("button", {
			class: "menu-item",
			onclick: () => void signOut().then(() => toast(t("acc.signedOut")))
		}, icon("reply", 18), t("acc.signOut")), h("button", {
			class: "menu-item danger",
			onclick: () => confirmDelete()
		}, `✕  ${t("acc.deleteMenu")}`)), h("p", { class: "muted small" }, h("a", {
			href: `./privacy.html`,
			target: "_blank",
			rel: "noopener"
		}, t("acc.privacy"))));
		statusLine.textContent = statusText(syncStatus());
	}
	function confirmDelete() {
		body.replaceChildren(h("p", {}, t("acc.deleteAsk")), h("div", { class: "row" }, h("button", {
			class: "chip",
			onclick: () => draw()
		}, t("common.cancel")), h("button", {
			class: "primary danger",
			onclick: async () => {
				try {
					await deleteAccount();
					toast(t("acc.deleted"));
				} catch (e) {
					toast(t("acc.deleteFailed", { msg: e instanceof Error ? e.message : String(e) }));
					draw();
				}
			}
		}, t("acc.delete"))));
	}
	const offAccount = onAccount(() => draw());
	const offStatus = onSyncStatus((st) => {
		if (statusLine) statusLine.textContent = statusText(st);
	});
	d.addEventListener("close", () => {
		offAccount();
		offStatus();
		d.remove();
	});
	document.body.append(d);
	d.showModal();
}
/** A value this device stored as JSON (fallback when missing or unreadable). */
function stored(key, fallback) {
	try {
		return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
	} catch {
		return fallback;
	}
}
/** "Export my data": everything synced to the account, as a JSON file. */
async function exportData() {
	const a = account();
	if (!a) return;
	const sb = await supabase();
	const { data: docs, error } = await sb.from("user_docs").select("kind,id,data,deleted,updated_at");
	if (error) throw error;
	const { data: profile } = await sb.from("profiles").select("name,created_at").maybeSingle();
	await loadReflections();
	const { data: circles } = await sb.from("circle_members").select("name,joined_at,circles(name)");
	const { data: children } = await sb.from("circle_children").select("name,created_at,circles(name),family_parts(surah,status,at)").eq("added_by", a.id);
	const { data: notes } = await sb.from("family_notes").select("child_id,surah,from_name,body,created_at,seen_at").eq("from_id", a.id);
	const { data: harakatClips } = await sb.rpc("harakat_my_clips");
	const file = {
		exported: (/* @__PURE__ */ new Date()).toISOString(),
		account: {
			name: a.name,
			email: a.email,
			created: profile?.created_at ?? null
		},
		synced: docs,
		circles: { memberships: circles ?? [] },
		family: {
			childrenYouAdded: children ?? [],
			notesYouWrote: notes ?? []
		},
		harakatClips: harakatClips ?? [],
		thisDevice: {
			bookmarks: bookmarkRecords(),
			reflections: reflections().map((r) => ({
				ayah: `${r.s}:${r.a}`,
				paragraphs: r.entries.filter((e) => !e.deleted).map((e) => ({
					date: new Date(e.at).toISOString(),
					text: e.text
				}))
			})),
			settings: prefRecords(),
			learnGarden: stored("garden", {}),
			giftsReceived: stored("giftsReceived", []),
			revisionLamps: stored("lamps", {}),
			drafts: (await listDrafts()).map((x) => ({
				id: x.id,
				project: x.project,
				updated: x.updated
			}))
		}
	};
	const text = JSON.stringify(file, null, 2);
	const name = `ayah-studio-data-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`;
	if (isNative()) return shareTextFile(name, text);
	const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
	h("a", {
		href: url,
		download: name
	}).click();
	setTimeout(() => URL.revokeObjectURL(url), 1e4);
}
//#endregion
export { openAccount as n, accountLabel as t };
