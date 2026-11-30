const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./web-CVmw4nvU.js","./dist-5ubE-ycm.js","./tiktok-provider-OpWeuQOy.js","./tslib.es6-YJE4Ou9K.js"])))=>i.map(i=>d[i]);
import { t as __vitePreload } from "./preload-helper-pLTTlFDv.js";
import { c as registerPlugin } from "./dist-5ubE-ycm.js";
import { n as __rest } from "./tslib.es6-YJE4Ou9K.js";
import { C as inferUserCancelledError, _ as OAUTH_STATE_KEY, a as isTikTokOAuthResult, b as shouldAutoFinishOAuthRedirect, c as buildLinkedInLoginOptions, f as markLinkedInRedirectPending, g as GoogleSocialLogin, h as OAuth2SocialLogin, i as buildTikTokOAuthConfig, l as buildLinkedInOAuthConfig, m as TelegramSocialLogin, n as asTikTokLoginResult, o as LINKEDIN_PROVIDER_ID, p as TwitterSocialLogin, r as buildTikTokLoginOptions, s as asLinkedInLoginResult, t as TIKTOK_PROVIDER_ID, v as clearOAuthPopupMarker, y as deliverOAuthResult } from "./tiktok-provider-OpWeuQOy.js";
//#region node_modules/@capgo/capacitor-social-login/dist/esm/oauth-popup-redirect.js
async function parseRedirectResult() {
	var _a;
	const url = new URL(window.location.href);
	const stateRaw = localStorage.getItem(OAUTH_STATE_KEY);
	let provider = null;
	let state;
	let nonce;
	if (stateRaw) try {
		const parsed = JSON.parse(stateRaw);
		provider = (_a = parsed.provider) !== null && _a !== void 0 ? _a : null;
		state = parsed.state;
		nonce = parsed.nonce;
	} catch (_b) {
		provider = stateRaw === "true" ? "google" : null;
	}
	const googleProvider = new GoogleSocialLogin();
	const oauth2Provider = new OAuth2SocialLogin();
	const twitterProvider = new TwitterSocialLogin();
	const telegramProvider = new TelegramSocialLogin();
	let result = null;
	switch (provider) {
		case "twitter":
			result = await twitterProvider.handleOAuthRedirect(url, state);
			break;
		case "telegram":
			result = await telegramProvider.handleOAuthRedirect(url, state);
			break;
		case "oauth2":
			result = await oauth2Provider.handleOAuthRedirect(url, state);
			break;
		default: result = googleProvider.handleOAuthRedirect(url);
	}
	return {
		provider,
		state,
		nonce,
		result
	};
}
function buildOAuthMessage(parsed) {
	const { result } = parsed;
	if (!result) return null;
	if ("error" in result) {
		const error = inferUserCancelledError(result.error);
		return Object.assign({
			type: "oauth-error",
			provider: parsed.provider,
			error: error.message
		}, error.code ? { code: error.code } : null);
	}
	return Object.assign({
		type: "oauth-response",
		provider: result.provider
	}, result.result);
}
async function finishOAuthRedirectInPopup() {
	var _a, _b, _c, _d, _e;
	const parsed = await parseRedirectResult();
	const nonceOrState = (_a = parsed.nonce) !== null && _a !== void 0 ? _a : parsed.state;
	const message = buildOAuthMessage(parsed);
	if (!message) {
		if (shouldAutoFinishOAuthRedirect()) {
			await new Promise((resolve) => setTimeout(resolve, 100));
			const retryParsed = await parseRedirectResult();
			const retryMessage = buildOAuthMessage(retryParsed);
			if (retryMessage) deliverOAuthResult((_b = retryParsed.provider) !== null && _b !== void 0 ? _b : "google", (_c = retryParsed.nonce) !== null && _c !== void 0 ? _c : retryParsed.state, retryMessage);
			else deliverOAuthResult((_d = parsed.provider) !== null && _d !== void 0 ? _d : "google", nonceOrState, {
				type: "oauth-error",
				provider: parsed.provider,
				error: "OAuth redirect did not contain expected parameters."
			});
		}
	} else deliverOAuthResult((_e = parsed.provider) !== null && _e !== void 0 ? _e : "google", nonceOrState, message);
	clearOAuthPopupMarker();
	try {
		window.close();
	} catch (_f) {}
}
function onHashChange() {
	if (!shouldAutoFinishOAuthRedirect()) return;
	finishOAuthRedirectInPopup();
}
function initOAuthPopupRedirectHandler() {
	if (typeof window === "undefined") return;
	if (shouldAutoFinishOAuthRedirect()) finishOAuthRedirectInPopup();
	window.addEventListener("hashchange", onHashChange);
}
initOAuthPopupRedirectHandler();
//#endregion
//#region node_modules/@capgo/capacitor-social-login/dist/esm/social-login.js
var GOOGLE_OFFLINE_REFRESH_MESSAGE = "Google refresh() is not available when using offline mode. Offline mode only returns serverAuthCode for backend token exchange. Send serverAuthCode to your backend and refresh tokens there, or switch google.mode to 'online' for client-side refresh.";
var rawSocialLogin = registerPlugin("SocialLogin", { web: () => __vitePreload(() => import("./web-CVmw4nvU.js").then((m) => new m.SocialLoginWeb()), __vite__mapDeps([0,1,2,3]), import.meta.url) });
var SocialLoginClient = class {
	normalizeInitializeOptions(options) {
		var _a, _b;
		let next = options;
		if (next.linkedin) {
			const { linkedin, oauth2 } = next, rest = __rest(next, ["linkedin", "oauth2"]);
			next = Object.assign(Object.assign({}, rest), {
				linkedin,
				oauth2: Object.assign(Object.assign({}, oauth2 !== null && oauth2 !== void 0 ? oauth2 : {}), { [LINKEDIN_PROVIDER_ID]: (_a = oauth2 === null || oauth2 === void 0 ? void 0 : oauth2["linkedin"]) !== null && _a !== void 0 ? _a : buildLinkedInOAuthConfig(linkedin) })
			});
		}
		if (next.tiktok) {
			if (!next.tiktok.clientKey || !next.tiktok.redirectUrl) throw new Error("tiktok.clientKey and tiktok.redirectUrl are required");
			const { tiktok, oauth2 } = next, rest = __rest(next, ["tiktok", "oauth2"]);
			next = Object.assign(Object.assign({}, rest), {
				tiktok,
				oauth2: Object.assign(Object.assign({}, oauth2 !== null && oauth2 !== void 0 ? oauth2 : {}), { [TIKTOK_PROVIDER_ID]: (_b = oauth2 === null || oauth2 === void 0 ? void 0 : oauth2["tiktok"]) !== null && _b !== void 0 ? _b : buildTikTokOAuthConfig(tiktok) })
			});
		}
		return next;
	}
	constructor() {
		this.initialize = this.initialize.bind(this);
		this.refresh = this.refresh.bind(this);
	}
	async initialize(options) {
		const normalized = this.normalizeInitializeOptions(options);
		await rawSocialLogin.initialize(normalized);
		this.initializeOptions = normalized;
	}
	async login(options) {
		var _a;
		if (options.provider === "linkedin") {
			const linkedInOptions = (_a = options.options) !== null && _a !== void 0 ? _a : {};
			const oauthOptions = buildLinkedInLoginOptions(linkedInOptions);
			if (oauthOptions.flow === "redirect" && oauthOptions.state) markLinkedInRedirectPending(oauthOptions.state);
			const response = await rawSocialLogin.login({
				provider: "oauth2",
				options: oauthOptions
			});
			return asLinkedInLoginResult(response);
		}
		if (options.provider === "tiktok") {
			const response = await rawSocialLogin.login({
				provider: "oauth2",
				options: buildTikTokLoginOptions(options.options)
			});
			return asTikTokLoginResult(response);
		}
		return rawSocialLogin.login(options);
	}
	async logout(options) {
		if (options.provider === "linkedin") return rawSocialLogin.logout({
			provider: "oauth2",
			providerId: LINKEDIN_PROVIDER_ID
		});
		if (options.provider === "tiktok") return rawSocialLogin.logout({
			provider: "oauth2",
			providerId: TIKTOK_PROVIDER_ID
		});
		return rawSocialLogin.logout(options);
	}
	async isLoggedIn(options) {
		if (options.provider === "linkedin") return rawSocialLogin.isLoggedIn({
			provider: "oauth2",
			providerId: LINKEDIN_PROVIDER_ID
		});
		if (options.provider === "tiktok") return rawSocialLogin.isLoggedIn({
			provider: "oauth2",
			providerId: TIKTOK_PROVIDER_ID
		});
		return rawSocialLogin.isLoggedIn(options);
	}
	async getAuthorizationCode(options) {
		if (options.provider === "linkedin") return rawSocialLogin.getAuthorizationCode({
			provider: "oauth2",
			providerId: LINKEDIN_PROVIDER_ID
		});
		if (options.provider === "tiktok") return rawSocialLogin.getAuthorizationCode({
			provider: "oauth2",
			providerId: TIKTOK_PROVIDER_ID
		});
		return rawSocialLogin.getAuthorizationCode(options);
	}
	async refresh(options) {
		var _a, _b, _c;
		if (options.provider === "google" && ((_b = (_a = this.initializeOptions) === null || _a === void 0 ? void 0 : _a.google) === null || _b === void 0 ? void 0 : _b.mode) === "offline") console.warn(`[SocialLogin] ${GOOGLE_OFFLINE_REFRESH_MESSAGE}`);
		if (options.provider === "linkedin") return rawSocialLogin.refresh({
			provider: "oauth2",
			options: buildLinkedInLoginOptions((_c = options.options) !== null && _c !== void 0 ? _c : {})
		});
		if (options.provider === "tiktok") return rawSocialLogin.refresh({
			provider: "oauth2",
			options: buildTikTokLoginOptions(options.options)
		});
		return rawSocialLogin.refresh(options);
	}
	async refreshToken(options) {
		if (options.provider === "linkedin") return rawSocialLogin.refreshToken({
			provider: "oauth2",
			providerId: LINKEDIN_PROVIDER_ID,
			refreshToken: options.refreshToken,
			additionalParameters: options.additionalParameters
		});
		if (options.provider === "tiktok") return rawSocialLogin.refreshToken({
			provider: "oauth2",
			providerId: TIKTOK_PROVIDER_ID,
			refreshToken: options.refreshToken,
			additionalParameters: options.additionalParameters
		});
		return rawSocialLogin.refreshToken(options);
	}
	async handleRedirectCallback() {
		const result = await rawSocialLogin.handleRedirectCallback();
		if (result && isTikTokOAuthResult(result)) return asTikTokLoginResult(result);
		return result;
	}
	async decodeIdToken(options) {
		return rawSocialLogin.decodeIdToken(options);
	}
	async getAccessTokenExpirationDate(options) {
		return rawSocialLogin.getAccessTokenExpirationDate(options);
	}
	async isAccessTokenAvailable(options) {
		return rawSocialLogin.isAccessTokenAvailable(options);
	}
	async isAccessTokenExpired(options) {
		return rawSocialLogin.isAccessTokenExpired(options);
	}
	async isRefreshTokenAvailable(options) {
		return rawSocialLogin.isRefreshTokenAvailable(options);
	}
	async providerSpecificCall(options) {
		return rawSocialLogin.providerSpecificCall(options);
	}
	async getPluginVersion() {
		return rawSocialLogin.getPluginVersion();
	}
	async openSecureWindow(options) {
		return rawSocialLogin.openSecureWindow(options);
	}
};
var SocialLogin = new SocialLoginClient();
//#endregion
export { SocialLogin };
