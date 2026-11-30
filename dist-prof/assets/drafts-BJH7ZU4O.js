import { r as tx } from "./db-DtrGoKOh.js";
//#region src/data/drafts.ts
var newDraftId = () => (crypto.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`).replace(/-/g, "").slice(0, 12);
var listDrafts = () => tx("drafts", "readonly", (s) => s.getAll()).then((d) => d.sort((a, b) => b.updated - a.updated));
var getDraft = (id) => tx("drafts", "readonly", (s) => s.get(id));
var changed = () => window.dispatchEvent(new Event("drafts-changed"));
var saveDraft = (d) => tx("drafts", "readwrite", (s) => s.put(d)).then(changed);
var deleteDraft = (id) => {
	markDraftDeleted(id);
	return tx("drafts", "readwrite", (s) => s.delete(id)).then(changed);
};
function deletedDrafts() {
	try {
		const v = JSON.parse(localStorage.getItem("draftsDeleted") ?? "{}");
		return v && typeof v === "object" ? v : {};
	} catch {
		return {};
	}
}
function markDraftDeleted(id) {
	const old = Date.now() - 10368e6;
	const list = Object.fromEntries(Object.entries(deletedDrafts()).filter(([, at]) => at > old));
	try {
		localStorage.setItem("draftsDeleted", JSON.stringify({
			...list,
			[id]: Date.now()
		}));
	} catch {}
}
/** The editor's address for a draft. */
var draftHash = (p, id) => `#/reel/${p.surah}/${p.from}${p.to > p.from ? `-${p.to}` : ""}/${id}`;
//#endregion
export { listDrafts as a, getDraft as i, deletedDrafts as n, newDraftId as o, draftHash as r, saveDraft as s, deleteDraft as t };
