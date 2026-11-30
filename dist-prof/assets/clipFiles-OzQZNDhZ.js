//#region src/cloud/clipFiles.ts
var CLIP_BUCKET = "harakat-clips";
var uid = async (sb) => (await sb.auth.getSession()).data.session?.user.id ?? null;
/** Uploads one clip; its path, or null (signed out, offline, today's limit). */
async function uploadClip(sb, pcm) {
	const me = await uid(sb);
	if (!me) return null;
	const path = `${me}/${crypto.randomUUID().replace(/-/g, "")}.pcm`;
	const body = new Blob([pcm.slice().buffer], { type: "application/octet-stream" });
	const { error } = await sb.storage.from(CLIP_BUCKET).upload(path, body, {
		contentType: "application/octet-stream",
		upsert: false
	});
	return error ? null : path;
}
/** Deletes every clip file in this account's folder (before forgetting the clips or the account). */
async function removeMyClipFiles(sb) {
	const me = await uid(sb);
	if (!me) return;
	const bucket = sb.storage.from(CLIP_BUCKET);
	for (let round = 0; round < 20; round++) {
		const { data, error } = await bucket.list(me, { limit: 1e3 });
		if (error) throw error;
		if (!data?.length) return;
		const { error: e2 } = await bucket.remove(data.map((f) => `${me}/${f.name}`));
		if (e2) throw e2;
	}
}
/** A clip's sound for a teacher: the file, or (clips shared before files) the base64 kept in the table. */
async function clipPcm(sb, c) {
	if (c.path) {
		const { data, error } = await sb.storage.from(CLIP_BUCKET).download(c.path);
		return error || !data ? null : new Uint8Array(await data.arrayBuffer());
	}
	if (c.audio) return Uint8Array.from(atob(c.audio.replace(/\s/g, "")), (ch) => ch.charCodeAt(0));
	return null;
}
//#endregion
export { uploadClip as i, clipPcm as n, removeMyClipFiles as r, CLIP_BUCKET as t };
