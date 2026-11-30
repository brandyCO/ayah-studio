const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./dist-DOYWaLEN.js","./tslib.es6-YJE4Ou9K.js","./dom-3Ypec3D-.js","./dom-DKhyu8gd.js","./i18n-BgKUMknB.js","./preload-helper-pLTTlFDv.js","./i18n-57SfBpbE.js","./esm-BYKdvvo8.js","./dist-5ubE-ycm.js","./tiktok-provider-OpWeuQOy.js","./clipFiles-C8gwFCCL.js","./clipFiles-OzQZNDhZ.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { a as SUPABASE_URL, i as SUPABASE_KEY, n as GOOGLE_WEB_CLIENT_ID, t as GOOGLE_IOS_CLIENT_ID } from "./config-CTbKjme1.js";
import { o as timedFetch } from "./net-DhTU2aO1.js";
import { i as isNative, r as isIOS } from "./native-CXvNFce-.js";
//#region src/cloud/supabase.ts
var giveUp = (input) => String(input instanceof Request ? input.url : input).includes("/storage/v1/") ? 12e4 : 2e4;
var patientFetch = (input, init) => timedFetch(input, init, giveUp(input));
var client = null;
function supabase() {
	client ??= __vitePreload(async () => {
		const { createClient } = await import("./dist-DOYWaLEN.js");
		return { createClient };
	}, __vite__mapDeps([0,1]), import.meta.url).then(({ createClient }) => createClient(SUPABASE_URL, SUPABASE_KEY, {
		auth: {
			flowType: "pkce",
			persistSession: true,
			autoRefreshToken: true,
			detectSessionInUrl: true
		},
		global: { fetch: patientFetch }
	}));
	client.catch(() => client = null);
	return client;
}
/** A session is stored on this device (supabase-js keeps it as `sb-<project>-auth-token`). */
function hasStoredSession() {
	try {
		return Object.keys(localStorage).some((k) => k.startsWith("sb-") && k.endsWith("-auth-token"));
	} catch {
		return false;
	}
}
/** The user of the session stored on this device (read without loading the client), or null. */
function storedUser() {
	try {
		for (const k of Object.keys(localStorage)) {
			if (!k.startsWith("sb-") || !k.endsWith("-auth-token")) continue;
			const v = JSON.parse(localStorage.getItem(k) ?? "null");
			if (v?.user?.id) return v.user;
		}
	} catch {}
	return null;
}
/** Google's sign-in page sent the user back here with a one-time code (web). */
var returningFromSignIn = () => new URLSearchParams(location.search).has("code");
//#endregion
//#region src/cloud/auth.ts
var current = null;
var cameBack = returningFromSignIn();
var attached = null;
var listeners = /* @__PURE__ */ new Set();
var account = () => current;
var signInAvailable = () => true;
/** Sign in with Apple: the iPhone app. */
var appleSignInAvailable = () => isIOS();
/** Sign in with Google: the web and Android; the iPhone once its iOS client id is set. */
var googleSignInAvailable = () => !isIOS() || true;
/** Calls `fn` now and whenever the signed-in account changes; returns an unsubscribe function. */
function onAccount(fn) {
	listeners.add(fn);
	fn(current);
	return () => listeners.delete(fn);
}
function toAccount(u) {
	if (!u || u.is_anonymous) return null;
	const m = u.user_metadata ?? {};
	const str = (v) => typeof v === "string" ? v : "";
	return {
		id: u.id,
		name: str(m.full_name) || str(m.name) || str(u.email).split("@")[0] || "You",
		email: str(u.email),
		avatar: str(m.avatar_url) || str(m.picture) || null,
		created: str(u.created_at) || void 0
	};
}
current = toAccount(storedUser());
function set(a) {
	if (a?.id === current?.id && a?.name === current?.name) return;
	if (a && !current && cameBack) Promise.all([__vitePreload(() => import("./dom-3Ypec3D-.js"), __vite__mapDeps([2,3,4,5]), import.meta.url), __vitePreload(() => import("./i18n-57SfBpbE.js"), __vite__mapDeps([6,4,5]), import.meta.url)]).then(([{ toast }, { t }]) => toast(t("notif.signedIn", { name: a.name })));
	current = a;
	for (const fn of listeners) fn(a);
}
/** Connects to the auth session (loads the client). */
function attach() {
	attached ??= supabase().then(async (sb) => {
		sb.auth.onAuthStateChange((event, session) => {
			if (session?.user) set(toAccount(session.user));
			else set(event === "SIGNED_OUT" ? null : toAccount(storedUser()));
		});
		const { data } = await sb.auth.getSession();
		set(toAccount(data.session?.user ?? storedUser()));
	});
	attached.catch(() => attached = null);
	return attached;
}
/** At startup: restores the session if there is one (or finishes a web sign-in). */
async function initAuth() {
	if (!hasStoredSession() && !returningFromSignIn()) return;
	try {
		await attach();
	} catch (e) {
		console.warn("Sign-in could not be restored (offline?)", e);
	}
}
var randomNonce = () => Array.from(crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(24)), (b) => b.toString(16).padStart(2, "0")).join("");
async function sha256Hex(text) {
	const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
	return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, "0")).join("");
}
var lastWith = "google";
/** Google (or, in the iPhone app, Apple) sign-in. On the web the page leaves for Google and comes back signed in. */
async function signIn(how = "google") {
	if (how === "apple" ? !appleSignInAvailable() : !googleSignInAvailable()) throw new Error("Sign-in is not set up yet");
	const sb = await supabase();
	await attach();
	lastWith = how;
	if (how === "apple") {
		const { SocialLogin } = await __vitePreload(async () => {
			const { SocialLogin } = await import("./esm-BYKdvvo8.js");
			return { SocialLogin };
		}, __vite__mapDeps([7,5,8,1,9]), import.meta.url);
		await SocialLogin.initialize({ apple: {} });
		const nonce = randomNonce();
		const r = (await SocialLogin.login({
			provider: "apple",
			options: {
				scopes: ["name", "email"],
				nonce: await sha256Hex(nonce)
			}
		})).result;
		if (!r.idToken) throw new Error("Apple did not return a sign-in token");
		const { data, error } = await sb.auth.signInWithIdToken({
			provider: "apple",
			token: r.idToken,
			nonce
		});
		if (error) throw error;
		const full = [r.profile?.givenName, r.profile?.familyName].filter(Boolean).join(" ").trim();
		if (full && !data.user?.user_metadata?.full_name) await sb.auth.updateUser({ data: { full_name: full } }).catch(() => {});
		return;
	}
	if (isNative()) {
		const { SocialLogin } = await __vitePreload(async () => {
			const { SocialLogin } = await import("./esm-BYKdvvo8.js");
			return { SocialLogin };
		}, __vite__mapDeps([7,5,8,1,9]), import.meta.url);
		await SocialLogin.initialize({ google: isIOS() ? {
			iOSClientId: GOOGLE_IOS_CLIENT_ID,
			iOSServerClientId: GOOGLE_WEB_CLIENT_ID,
			mode: "online"
		} : {
			webClientId: GOOGLE_WEB_CLIENT_ID,
			mode: "online"
		} });
		const nonce = randomNonce();
		const idToken = (await SocialLogin.login({
			provider: "google",
			options: { nonce: await sha256Hex(nonce) }
		})).result.idToken;
		if (!idToken) throw new Error("Google did not return a sign-in token");
		const { error } = await sb.auth.signInWithIdToken({
			provider: "google",
			token: idToken,
			nonce
		});
		if (error) throw error;
	} else {
		const { error } = await sb.auth.signInWithOAuth({
			provider: "google",
			options: {
				redirectTo: location.origin + location.pathname,
				queryParams: { prompt: "select_account" }
			}
		});
		if (error) throw error;
	}
}
async function signOut() {
	await (await supabase()).auth.signOut({ scope: "local" });
	if (isNative()) {
		const { SocialLogin } = await __vitePreload(async () => {
			const { SocialLogin } = await import("./esm-BYKdvvo8.js");
			return { SocialLogin };
		}, __vite__mapDeps([7,5,8,1,9]), import.meta.url);
		await SocialLogin.logout({ provider: lastWith }).catch(() => {});
	}
	set(null);
}
/** Deletes the account and everything synced to it. This device keeps its own copy. */
async function deleteAccount() {
	const sb = await supabase();
	await __vitePreload(() => import("./clipFiles-C8gwFCCL.js").then((m) => m.removeMyClipFiles(sb)), __vite__mapDeps([10,11]), import.meta.url).catch(() => {});
	const { error } = await sb.rpc("delete_my_account");
	if (error) throw error;
	await signOut();
}
//#endregion
export { initAuth as a, signInAvailable as c, googleSignInAvailable as i, signOut as l, appleSignInAvailable as n, onAccount as o, deleteAccount as r, signIn as s, account as t, supabase as u };
