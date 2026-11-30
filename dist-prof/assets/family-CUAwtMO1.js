import { t as account, u as supabase } from "./auth-DVcxtb_2.js";
import { l as learned } from "./kids-BhSadXWQ.js";
import { n as errorText } from "./circles-BVRDJbsT.js";
//#region src/together/family.ts
async function rpc(fn, args) {
	const { data, error } = await (await supabase()).rpc(fn, args);
	if (error) throw new Error(errorText(error));
	return data;
}
async function loadFamily(id) {
	const sb = await supabase();
	const { data: circle, error } = await sb.from("circles").select("*").eq("id", id).maybeSingle();
	if (error) throw new Error(errorText(error));
	if (!circle) return null;
	const [m, c, p, n] = await Promise.all([
		sb.from("circle_members").select("*").eq("circle_id", id).order("joined_at"),
		sb.from("circle_children").select("*").eq("circle_id", id).order("created_at"),
		sb.from("family_parts").select("*").eq("circle_id", id),
		sb.from("family_notes").select("*").eq("circle_id", id).order("created_at", { ascending: false })
	]);
	const err = m.error ?? c.error ?? p.error ?? n.error;
	if (err) throw new Error(errorText(err));
	return {
		circle,
		members: m.data,
		children: c.data,
		parts: p.data,
		notes: n.data
	};
}
var createFamily = (name, memberName) => rpc("create_family_circle", {
	circle_name: name,
	member_name: memberName
});
var addChild = (c, name) => rpc("add_child", {
	c,
	child_name: name
});
var renameChild = (ch, name) => rpc("rename_child", {
	ch,
	child_name: name
});
var removeChild = (ch) => rpc("remove_child", { ch });
var setChildSurah = (ch, s, state) => rpc("set_child_surah", {
	ch,
	s,
	state
});
var leaveNote = (ch, s, note) => rpc("leave_note", {
	ch,
	s,
	note
});
var deleteNote = (note) => rpc("delete_note", { note });
var markNoteSeen = (note) => rpc("mark_note_seen", { note });
/** May the signed-in user manage this child (they added them, or own the circle)? */
var canManage = (st, ch) => {
	const me = account()?.id;
	return !!me && (ch.added_by === me || st.circle.owner_id === me);
};
var LINK = "kidsFamily";
var PUSHED = "kidsFamilyPushed";
function kidsLink() {
	try {
		const v = JSON.parse(localStorage.getItem(LINK) ?? "null");
		return v && typeof v.child === "string" && typeof v.circle === "string" && v.user === account()?.id ? v : null;
	} catch {
		return null;
	}
}
function setKidsLink(l) {
	try {
		if (!l) localStorage.removeItem(LINK);
		else localStorage.setItem(LINK, JSON.stringify({
			...l,
			user: account()?.id
		}));
		localStorage.removeItem(PUSHED);
	} catch {}
}
function pushed() {
	try {
		const v = JSON.parse(localStorage.getItem(PUSHED) ?? "[]");
		return Array.isArray(v) ? v : [];
	} catch {
		return [];
	}
}
/**
* Reports this device's lit lanterns to the linked child (each once; quietly retried on the next call
* when offline) and returns the notes the child has not seen yet: notes without a surah, and notes for
* a surah once its lantern is lit. Does nothing (and loads nothing) without a link and a sign-in.
*/
async function syncKidsFamily() {
	const l = kidsLink();
	if (!l || !navigator.onLine) return [];
	const lit = learned();
	const done = new Set(pushed());
	for (const s of Object.keys(lit).map(Number)) {
		if (done.has(s)) continue;
		try {
			await setChildSurah(l.child, s, "learned");
			done.add(s);
		} catch (e) {
			console.warn("Lantern not shared with the family yet", e);
			break;
		}
	}
	try {
		localStorage.setItem(PUSHED, JSON.stringify([...done]));
	} catch {}
	const { data, error } = await (await supabase()).from("family_notes").select("*").eq("child_id", l.child).is("seen_at", null).order("created_at");
	if (error) {
		console.warn("Family notes not loaded", error);
		return [];
	}
	return data.filter((n) => n.surah === null || lit[n.surah]);
}
/** A lantern was put out on this device: let it be lit (and reported) again later. */
function forgetPushed(s) {
	try {
		localStorage.setItem(PUSHED, JSON.stringify(pushed().filter((x) => x !== s)));
	} catch {}
}
//#endregion
export { forgetPushed as a, loadFamily as c, renameChild as d, setChildSurah as f, deleteNote as i, markNoteSeen as l, syncKidsFamily as m, canManage as n, kidsLink as o, setKidsLink as p, createFamily as r, leaveNote as s, addChild as t, removeChild as u };
