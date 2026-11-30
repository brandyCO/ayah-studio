import { o as WebPlugin } from "./dist-5ubE-ycm.js";
import { n as __rest } from "./tslib.es6-YJE4Ou9K.js";
//#region node_modules/@capgo/capacitor-social-login/dist/esm/errors.js
var USER_CANCELLED_CODE = "USER_CANCELLED";
var CANCELLED_PATTERNS = [
	"access_denied",
	"access denied",
	"user_cancelled_authorize",
	"user_cancelled",
	"user cancelled",
	"user canceled",
	"login cancelled",
	"login canceled",
	"popup closed",
	"window was closed"
];
function createUserCancelledError(message) {
	const error = new Error(message);
	error.code = USER_CANCELLED_CODE;
	return error;
}
/**
* Detects cancellation-like messages and marks them with USER_CANCELLED.
* Falls back to a regular Error when the message doesn't look like a user cancellation.
*/
function inferUserCancelledError(message) {
	const normalized = message.toLowerCase();
	if (CANCELLED_PATTERNS.some((pattern) => normalized.includes(pattern))) return createUserCancelledError(message);
	return new Error(message);
}
//#endregion
//#region node_modules/@capgo/capacitor-social-login/dist/esm/base.js
var BaseSocialLogin = class extends WebPlugin {
	constructor() {
		super();
	}
	parseJwt(token) {
		const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
		const jsonPayload = decodeURIComponent(atob(base64).split("").map((c) => {
			return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
		}).join(""));
		return JSON.parse(jsonPayload);
	}
	async loadScript(src) {
		return new Promise((resolve, reject) => {
			const script = document.createElement("script");
			script.src = src;
			script.async = true;
			script.onload = () => {
				resolve();
			};
			script.onerror = reject;
			document.body.appendChild(script);
		});
	}
};
BaseSocialLogin.OAUTH_STATE_KEY = "social_login_oauth_pending";
//#endregion
//#region node_modules/@capgo/capacitor-social-login/dist/esm/oauth-popup-bridge.js
/**
* COOP-safe OAuth popup communication bridge.
*
* When Cross-Origin-Opener-Policy severs window.opener, postMessage and popup.closed
* checks fail. This module uses localStorage + storage events and BroadcastChannel
* as reliable fallbacks that work across same-origin popup windows.
*/
var OAUTH_STATE_KEY = "social_login_oauth_pending";
var OAUTH_POPUP_SESSION_KEY = "social_login_oauth_popup";
var OAUTH_RESULT_KEY_PREFIX = "social_login_oauth_result_";
var OAUTH_DELIVERED_KEY = "social_login_oauth_delivered";
var POPUP_WINDOW_NAMES = /* @__PURE__ */ new Set([
	"OAuth2Login",
	"XLogin",
	"Google Sign In",
	"Authorization",
	"TelegramLogin"
]);
function getOAuthResultKey(nonce) {
	return `${OAUTH_RESULT_KEY_PREFIX}${nonce}`;
}
function getBroadcastChannelName(provider, nonceOrState) {
	if (provider === "oauth2") return `oauth2_${nonceOrState}`;
	if (provider === "twitter") return `twitter_oauth_${nonceOrState}`;
	if (provider === "telegram") return `telegram_oauth_${nonceOrState}`;
	return `google_oauth_${nonceOrState}`;
}
function markOAuthPopup(nonce) {
	try {
		sessionStorage.removeItem(OAUTH_DELIVERED_KEY);
		sessionStorage.setItem(OAUTH_POPUP_SESSION_KEY, nonce);
	} catch (_a) {}
}
function clearOAuthPopupMarker() {
	try {
		sessionStorage.removeItem(OAUTH_POPUP_SESSION_KEY);
	} catch (_a) {}
}
function hasOAuthRedirectParams() {
	const search = new URLSearchParams(window.location.search);
	const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
	return search.has("code") || search.has("error") || search.has("hash") && search.has("auth_date") || hash.has("access_token") || hash.has("id_token") || hash.has("error");
}
function isOAuthPopupContext() {
	if (typeof window === "undefined") return false;
	return !!window.opener || POPUP_WINDOW_NAMES.has(window.name) || !!sessionStorage.getItem("social_login_oauth_popup");
}
function shouldAutoFinishOAuthRedirect() {
	if (!localStorage.getItem("social_login_oauth_pending")) return false;
	return isOAuthPopupContext() || hasOAuthRedirectParams();
}
/**
* Deliver OAuth result from popup to opener via all available channels.
*/
function deliverOAuthResult(provider, nonceOrState, message) {
	try {
		if (sessionStorage.getItem("social_login_oauth_delivered")) return;
		sessionStorage.setItem(OAUTH_DELIVERED_KEY, "1");
	} catch (_a) {}
	try {
		if (window.opener) window.opener.postMessage(message, window.location.origin);
	} catch (_b) {}
	if (nonceOrState) try {
		const channel = new BroadcastChannel(getBroadcastChannelName(provider, nonceOrState));
		channel.postMessage(message);
		channel.close();
	} catch (_c) {}
	if (nonceOrState) try {
		localStorage.setItem(getOAuthResultKey(nonceOrState), JSON.stringify(Object.assign(Object.assign({}, message), { _ts: Date.now() })));
	} catch (_d) {}
}
/**
* Listen for OAuth results from popup via postMessage, BroadcastChannel, and localStorage.
* Returns a cleanup function.
*/
function listenForOAuthResult(provider, nonceOrState, handlers) {
	const resultKey = getOAuthResultKey(nonceOrState);
	const channelName = getBroadcastChannelName(provider, nonceOrState);
	let broadcastChannel = null;
	try {
		broadcastChannel = new BroadcastChannel(channelName);
	} catch (_a) {}
	const processData = (data) => {
		if ((data === null || data === void 0 ? void 0 : data.source) && String(data.source).startsWith("angular")) return false;
		if ((data === null || data === void 0 ? void 0 : data.type) === "oauth-response") {
			handlers.onResponse(data);
			return true;
		}
		if ((data === null || data === void 0 ? void 0 : data.type) === "oauth-error") {
			handlers.onError(data.error || "User cancelled the OAuth flow", data.code);
			return true;
		}
		return false;
	};
	const handleMessage = (event) => {
		if (event.origin !== window.location.origin) return;
		processData(event.data);
	};
	const handleStorage = (event) => {
		if (event.key !== resultKey || !event.newValue) return;
		try {
			const data = JSON.parse(event.newValue);
			localStorage.removeItem(resultKey);
			processData(data);
		} catch (_a) {}
	};
	const handleBroadcast = (event) => {
		processData(event.data);
	};
	window.addEventListener("message", handleMessage);
	window.addEventListener("storage", handleStorage);
	if (broadcastChannel) broadcastChannel.onmessage = handleBroadcast;
	const pollInterval = window.setInterval(() => {
		try {
			const raw = localStorage.getItem(resultKey);
			if (!raw) return;
			localStorage.removeItem(resultKey);
			const data = JSON.parse(raw);
			processData(data);
		} catch (_a) {}
	}, 300);
	return () => {
		window.removeEventListener("message", handleMessage);
		window.removeEventListener("storage", handleStorage);
		clearInterval(pollInterval);
		if (broadcastChannel) broadcastChannel.close();
		try {
			localStorage.removeItem(resultKey);
		} catch (_a) {}
	};
}
//#endregion
//#region node_modules/@capgo/capacitor-social-login/dist/esm/google-provider.js
var GOOGLE_OFFLINE_REFRESH_MESSAGE = "Google refresh() is not available when using offline mode. Offline mode only returns serverAuthCode for backend token exchange. Send serverAuthCode to your backend and refresh tokens there, or switch google.mode to 'online' for client-side refresh.";
var GoogleSocialLogin = class extends BaseSocialLogin {
	constructor() {
		super(...arguments);
		this.clientId = null;
		this.loginType = "online";
		this.GOOGLE_TOKEN_REQUEST_URL = "https://www.googleapis.com/oauth2/v3/tokeninfo";
		this.GOOGLE_STATE_KEY = "capgo_social_login_google_state";
	}
	async initialize(clientId, mode, hostedDomain, redirectUrl) {
		this.clientId = clientId;
		if (mode) this.loginType = mode;
		this.hostedDomain = hostedDomain;
		this.redirectUrl = redirectUrl;
	}
	async login(options) {
		if (!this.clientId) throw new Error("Google Client ID not set. Call initialize() first.");
		let scopes = options.scopes || [];
		if (scopes.length > 0) {
			if (!scopes.includes("https://www.googleapis.com/auth/userinfo.email")) scopes.push("https://www.googleapis.com/auth/userinfo.email");
			if (!scopes.includes("https://www.googleapis.com/auth/userinfo.profile")) scopes.push("https://www.googleapis.com/auth/userinfo.profile");
			if (!scopes.includes("openid")) scopes.push("openid");
		} else scopes = [
			"https://www.googleapis.com/auth/userinfo.email",
			"https://www.googleapis.com/auth/userinfo.profile",
			"openid"
		];
		const nonce = options.nonce || Math.random().toString(36).substring(2);
		return this.traditionalOAuth({
			scopes,
			nonce,
			hostedDomain: this.hostedDomain,
			prompt: options.prompt
		});
	}
	async logout() {
		if (this.loginType === "offline") return Promise.reject("Offline login doesn't store tokens. logout is not available");
		const state = this.getGoogleState();
		if (!state) return;
		await this.rawLogoutGoogle(state.accessToken);
	}
	async isLoggedIn() {
		if (this.loginType === "offline") return Promise.reject("Offline login doesn't store tokens. isLoggedIn is not available");
		const state = this.getGoogleState();
		if (!state) return { isLoggedIn: false };
		try {
			const isValidAccessToken = await this.accessTokenIsValid(state.accessToken);
			const isValidIdToken = this.idTokenValid(state.idToken);
			if (isValidAccessToken && isValidIdToken) return { isLoggedIn: true };
			else {
				try {
					await this.rawLogoutGoogle(state.accessToken, false);
				} catch (e) {
					console.error("Access token is not valid, but cannot logout", e);
				}
				return { isLoggedIn: false };
			}
		} catch (e) {
			return Promise.reject(e);
		}
	}
	async getAuthorizationCode() {
		if (this.loginType === "offline") return Promise.reject("Offline login doesn't store tokens. getAuthorizationCode is not available");
		const state = this.getGoogleState();
		if (!state) throw new Error("No Google authorization code available");
		try {
			const isValidAccessToken = await this.accessTokenIsValid(state.accessToken);
			const isValidIdToken = this.idTokenValid(state.idToken);
			if (isValidAccessToken && isValidIdToken) return {
				accessToken: state.accessToken,
				jwt: state.idToken
			};
			else {
				try {
					await this.rawLogoutGoogle(state.accessToken, false);
				} catch (e) {
					console.error("Access token is not valid, but cannot logout", e);
				}
				throw new Error("No Google authorization code available");
			}
		} catch (e) {
			return Promise.reject(e);
		}
	}
	async refresh() {
		if (this.loginType === "offline") {
			console.warn(`[SocialLogin] ${GOOGLE_OFFLINE_REFRESH_MESSAGE}`);
			return Promise.reject(/* @__PURE__ */ new Error(GOOGLE_OFFLINE_REFRESH_MESSAGE));
		}
		return Promise.reject(/* @__PURE__ */ new Error("Google refresh is not implemented on web. Use login() again to obtain a new token."));
	}
	handleOAuthRedirect(url) {
		const paramsRaw = url.searchParams;
		const errorInParams = paramsRaw.get("error");
		if (errorInParams) {
			localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
			return { error: paramsRaw.get("error_description") || errorInParams };
		}
		const code = paramsRaw.get("code");
		if (code && paramsRaw.has("scope")) return {
			provider: "google",
			result: {
				serverAuthCode: code,
				responseType: "offline"
			}
		};
		const hash = url.hash.substring(1);
		if (!hash) return null;
		const params = new URLSearchParams(hash);
		const error = params.get("error");
		if (error) {
			localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
			return { error: params.get("error_description") || error };
		}
		const accessToken = params.get("access_token");
		const idToken = params.get("id_token");
		if (accessToken && idToken) {
			localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
			const profile = this.parseJwt(idToken);
			return {
				provider: "google",
				result: {
					accessToken: { token: accessToken },
					idToken,
					profile: {
						email: profile.email || null,
						familyName: profile.family_name || null,
						givenName: profile.given_name || null,
						id: profile.sub || null,
						name: profile.name || null,
						imageUrl: profile.picture || null
					},
					responseType: "online"
				}
			};
		}
		return null;
	}
	async accessTokenIsValid(accessToken) {
		const url = `${this.GOOGLE_TOKEN_REQUEST_URL}?access_token=${encodeURIComponent(accessToken)}`;
		try {
			const response = await fetch(url);
			if (!response.ok) {
				console.log(`Invalid response from ${this.GOOGLE_TOKEN_REQUEST_URL}. Response not successful. Status code: ${response.status}. Assuming that the token is not valid`);
				return false;
			}
			const responseBody = await response.text();
			if (!responseBody) {
				console.error(`Invalid response from ${this.GOOGLE_TOKEN_REQUEST_URL}. Response body is null`);
				throw new Error(`Invalid response from ${this.GOOGLE_TOKEN_REQUEST_URL}. Response body is null`);
			}
			let jsonObject;
			try {
				jsonObject = JSON.parse(responseBody);
			} catch (e) {
				console.error(`Invalid response from ${this.GOOGLE_TOKEN_REQUEST_URL}. Response body is not valid JSON. Error: ${e}`);
				throw new Error(`Invalid response from ${this.GOOGLE_TOKEN_REQUEST_URL}. Response body is not valid JSON. Error: ${e}`);
			}
			const expiresInStr = jsonObject["expires_in"];
			if (expiresInStr === void 0 || expiresInStr === null) {
				console.error(`Invalid response from ${this.GOOGLE_TOKEN_REQUEST_URL}. Response JSON does not include 'expires_in'.`);
				throw new Error(`Invalid response from ${this.GOOGLE_TOKEN_REQUEST_URL}. Response JSON does not include 'expires_in'.`);
			}
			let expiresInInt;
			try {
				expiresInInt = parseInt(expiresInStr, 10);
				if (isNaN(expiresInInt)) throw new Error(`'expires_in' is not a valid integer`);
			} catch (e) {
				console.error(`Invalid response from ${this.GOOGLE_TOKEN_REQUEST_URL}. 'expires_in': ${expiresInStr} is not a valid integer. Error: ${e}`);
				throw new Error(`Invalid response from ${this.GOOGLE_TOKEN_REQUEST_URL}. 'expires_in': ${expiresInStr} is not a valid integer. Error: ${e}`);
			}
			return expiresInInt > 5;
		} catch (error) {
			console.error(error);
			throw error;
		}
	}
	idTokenValid(idToken) {
		try {
			const parsed = this.parseJwt(idToken);
			const currentTime = Math.ceil(Date.now() / 1e3) + 5;
			return parsed.exp && currentTime < parsed.exp;
		} catch (e) {
			return false;
		}
	}
	async rawLogoutGoogle(accessToken, tokenValid = null) {
		if (tokenValid === null) tokenValid = await this.accessTokenIsValid(accessToken);
		if (tokenValid === true) {
			try {
				await fetch(`https://accounts.google.com/o/oauth2/revoke?token=${encodeURIComponent(accessToken)}`);
				this.clearStateGoogle();
			} catch (e) {}
			return;
		} else {
			this.clearStateGoogle();
			return;
		}
	}
	persistStateGoogle(accessToken, idToken) {
		try {
			window.localStorage.setItem(this.GOOGLE_STATE_KEY, JSON.stringify({
				accessToken,
				idToken
			}));
		} catch (e) {
			console.error("Cannot persist state google", e);
		}
	}
	clearStateGoogle() {
		try {
			window.localStorage.removeItem(this.GOOGLE_STATE_KEY);
		} catch (e) {
			console.error("Cannot clear state google", e);
		}
	}
	getGoogleState() {
		try {
			const state = window.localStorage.getItem(this.GOOGLE_STATE_KEY);
			if (!state) return null;
			const { accessToken, idToken } = JSON.parse(state);
			return {
				accessToken,
				idToken
			};
		} catch (e) {
			console.error("Cannot get state google", e);
			return null;
		}
	}
	async traditionalOAuth({ scopes, hostedDomain, nonce, prompt }) {
		var _a;
		const uniqueScopes = [.../* @__PURE__ */ new Set([...scopes || [], "openid"])];
		const params = new URLSearchParams(Object.assign(Object.assign({
			client_id: (_a = this.clientId) !== null && _a !== void 0 ? _a : "",
			redirect_uri: this.redirectUrl || window.location.origin + window.location.pathname,
			response_type: this.loginType === "offline" ? "code" : "token id_token",
			scope: uniqueScopes.join(" ")
		}, nonce && { nonce }), {
			include_granted_scopes: "true",
			state: "popup"
		}));
		if (hostedDomain !== void 0) params.append("hd", hostedDomain);
		if (prompt !== void 0) params.append("prompt", prompt);
		const url = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
		const width = 500;
		const height = 600;
		const left = window.screenX + (window.outerWidth - width) / 2;
		const top = window.screenY + (window.outerHeight - height) / 2;
		localStorage.setItem(BaseSocialLogin.OAUTH_STATE_KEY, JSON.stringify({
			provider: "google",
			loginType: this.loginType,
			nonce
		}));
		markOAuthPopup(nonce);
		const popup = window.open(url, "Google Sign In", `width=${width},height=${height},left=${left},top=${top},popup=1`);
		let popupClosedInterval;
		let timeoutHandle;
		let removeOAuthListener = null;
		return new Promise((resolve, reject) => {
			if (!popup) {
				reject(/* @__PURE__ */ new Error("Failed to open popup"));
				return;
			}
			let settled = false;
			let coopErrorDetected = false;
			const cleanup = (shouldClose = false) => {
				clearInterval(popupClosedInterval);
				clearTimeout(timeoutHandle);
				if (removeOAuthListener) {
					removeOAuthListener();
					removeOAuthListener = null;
				}
				if (shouldClose) try {
					popup.close();
				} catch (_a) {}
			};
			const settle = (shouldClose, action) => {
				if (settled) return;
				settled = true;
				cleanup(shouldClose);
				action();
			};
			const processOAuthResponse = (data) => {
				if (this.loginType === "online") {
					const { accessToken, idToken } = data;
					if (accessToken && idToken) {
						const profile = this.parseJwt(idToken);
						this.persistStateGoogle(accessToken.token, idToken);
						settle(true, () => {
							resolve({
								provider: "google",
								result: {
									accessToken: { token: accessToken.token },
									idToken,
									profile: {
										email: profile.email || null,
										familyName: profile.family_name || null,
										givenName: profile.given_name || null,
										id: profile.sub || null,
										name: profile.name || null,
										imageUrl: profile.picture || null
									},
									responseType: "online"
								}
							});
						});
					} else settle(true, () => {
						reject(/* @__PURE__ */ new Error("Invalid OAuth response: missing accessToken or idToken"));
					});
				} else {
					const { serverAuthCode } = data;
					if (!serverAuthCode) {
						settle(true, () => {
							reject(/* @__PURE__ */ new Error("Invalid OAuth response: missing serverAuthCode"));
						});
						return;
					}
					settle(true, () => {
						resolve({
							provider: "google",
							result: {
								responseType: "offline",
								serverAuthCode
							}
						});
					});
				}
			};
			removeOAuthListener = listenForOAuthResult("google", nonce, {
				onResponse: processOAuthResponse,
				onError: (errorMessage) => {
					settle(true, () => {
						reject(inferUserCancelledError(errorMessage));
					});
				}
			});
			timeoutHandle = setTimeout(() => {
				settle(true, () => {
					reject(/* @__PURE__ */ new Error("OAuth timeout"));
				});
			}, 3e5);
			popupClosedInterval = setInterval(() => {
				if (coopErrorDetected) return;
				try {
					if (popup.closed) settle(false, () => {
						reject(createUserCancelledError("Popup closed"));
					});
				} catch (_a) {
					coopErrorDetected = true;
				}
			}, 1e3);
		});
	}
};
//#endregion
//#region node_modules/@capgo/capacitor-social-login/dist/esm/oauth2-provider.js
var normalizeOAuthParamName = (value, fallback) => {
	if (typeof value !== "string") return fallback;
	const trimmed = value.trim();
	return trimmed.length > 0 ? trimmed : fallback;
};
/**
* OAuth2 Social Login Manager
* Supports multiple OAuth2 provider configurations
*/
var OAuth2SocialLogin = class extends BaseSocialLogin {
	constructor() {
		super();
		this.providers = /* @__PURE__ */ new Map();
		this.TOKENS_KEY_PREFIX = "capgo_social_login_oauth2_tokens_";
		this.STATE_PREFIX = "capgo_social_login_oauth2_state_";
		this.CONFIG_KEY_PREFIX = "capgo_social_login_oauth2_config_";
		this.restoreConfigurationsFromStorage();
	}
	normalizeScopeValue(scope) {
		if (!scope) return "";
		if (typeof scope === "string") return scope;
		if (Array.isArray(scope)) return scope.filter(Boolean).join(" ");
		return "";
	}
	normalizeConfig(providerId, config) {
		var _a, _b, _c, _d, _e, _f, _g, _h;
		const appId = (_a = config.appId) !== null && _a !== void 0 ? _a : config.clientId;
		const authorizationBaseUrl = (_b = config.authorizationBaseUrl) !== null && _b !== void 0 ? _b : config.authorizationEndpoint;
		const accessTokenEndpoint = (_c = config.accessTokenEndpoint) !== null && _c !== void 0 ? _c : config.tokenEndpoint;
		const logoutUrl = (_d = config.logoutUrl) !== null && _d !== void 0 ? _d : config.endSessionEndpoint;
		const scopeSource = (_e = config.scope) !== null && _e !== void 0 ? _e : config.scopes;
		if (!appId) throw new Error(`OAuth2 provider '${providerId}' requires appId (or clientId).`);
		if (!config.redirectUrl) throw new Error(`OAuth2 provider '${providerId}' requires redirectUrl.`);
		if (!authorizationBaseUrl && !config.issuerUrl) throw new Error(`OAuth2 provider '${providerId}' requires authorizationBaseUrl (or authorizationEndpoint) or issuerUrl.`);
		return {
			appId,
			clientSecret: config.clientSecret,
			clientIdParamName: normalizeOAuthParamName(config.clientIdParamName, "client_id"),
			clientSecretParamName: normalizeOAuthParamName(config.clientSecretParamName, "client_secret"),
			issuerUrl: config.issuerUrl,
			authorizationBaseUrl,
			accessTokenEndpoint,
			redirectUrl: config.redirectUrl,
			resourceUrl: config.resourceUrl,
			responseType: (_f = config.responseType) !== null && _f !== void 0 ? _f : "code",
			pkceEnabled: (_g = config.pkceEnabled) !== null && _g !== void 0 ? _g : true,
			scope: this.normalizeScopeValue(scopeSource),
			additionalParameters: config.additionalParameters,
			loginHint: config.loginHint,
			prompt: config.prompt,
			additionalTokenParameters: config.additionalTokenParameters,
			additionalResourceHeaders: config.additionalResourceHeaders,
			logoutUrl,
			postLogoutRedirectUrl: config.postLogoutRedirectUrl,
			additionalLogoutParameters: config.additionalLogoutParameters,
			logsEnabled: (_h = config.logsEnabled) !== null && _h !== void 0 ? _h : false
		};
	}
	async ensureDiscovered(providerId) {
		const config = this.providers.get(providerId);
		if (!(config === null || config === void 0 ? void 0 : config.issuerUrl)) return;
		if (config.authorizationBaseUrl && config.accessTokenEndpoint) return;
		const discoveryUrl = `${config.issuerUrl.replace(/\/+$/, "")}/.well-known/openid-configuration`;
		const resp = await fetch(discoveryUrl);
		if (!resp.ok) {
			const text = await resp.text().catch(() => "");
			throw new Error(`OAuth2 discovery failed (${resp.status}): ${text || discoveryUrl}`);
		}
		const payload = await resp.json();
		const authorizationEndpoint = payload["authorization_endpoint"];
		const tokenEndpoint = payload["token_endpoint"];
		const endSessionEndpoint = payload["end_session_endpoint"];
		if (!config.authorizationBaseUrl && typeof authorizationEndpoint === "string") config.authorizationBaseUrl = authorizationEndpoint;
		if (!config.accessTokenEndpoint && typeof tokenEndpoint === "string") config.accessTokenEndpoint = tokenEndpoint;
		if (!config.logoutUrl && typeof endSessionEndpoint === "string") config.logoutUrl = endSessionEndpoint;
		if (config.logsEnabled) console.log(`[OAuth2:${providerId}] Discovery resolved`, {
			authorizationBaseUrl: config.authorizationBaseUrl,
			accessTokenEndpoint: config.accessTokenEndpoint,
			logoutUrl: config.logoutUrl
		});
		this.persistConfiguration(providerId, config);
	}
	/**
	* Initialize multiple OAuth2 providers
	*/
	async initializeProviders(configs) {
		for (const [providerId, config] of Object.entries(configs)) {
			const internalConfig = this.normalizeConfig(providerId, config);
			this.providers.set(providerId, internalConfig);
			if (internalConfig.logsEnabled) console.log(`[OAuth2:${providerId}] Initialized with config:`, {
				appId: internalConfig.appId,
				issuerUrl: internalConfig.issuerUrl,
				authorizationBaseUrl: internalConfig.authorizationBaseUrl,
				redirectUrl: internalConfig.redirectUrl,
				responseType: internalConfig.responseType,
				pkceEnabled: internalConfig.pkceEnabled
			});
			await this.ensureDiscovered(providerId);
			this.persistConfiguration(providerId, internalConfig);
		}
	}
	normalizeStoredConfig(config) {
		return Object.assign(Object.assign({}, config), {
			clientIdParamName: normalizeOAuthParamName(config.clientIdParamName, "client_id"),
			clientSecretParamName: normalizeOAuthParamName(config.clientSecretParamName, "client_secret")
		});
	}
	getProvider(providerId) {
		const config = this.providers.get(providerId);
		if (!config) throw new Error(`OAuth2 provider '${providerId}' not configured. Call initialize() first.`);
		config.clientIdParamName = normalizeOAuthParamName(config.clientIdParamName, "client_id");
		config.clientSecretParamName = normalizeOAuthParamName(config.clientSecretParamName, "client_secret");
		return config;
	}
	getTokensKey(providerId) {
		return `${this.TOKENS_KEY_PREFIX}${providerId}`;
	}
	getConfigKey(providerId) {
		return `${this.CONFIG_KEY_PREFIX}${providerId}`;
	}
	persistConfiguration(providerId, config) {
		try {
			localStorage.setItem(this.getConfigKey(providerId), JSON.stringify(config));
		} catch (err) {
			console.warn(`Failed to persist OAuth2 configuration for provider '${providerId}'`, err);
		}
	}
	restoreConfigurationsFromStorage() {
		const keys = Object.keys(localStorage);
		for (const key of keys) if (key.startsWith(this.CONFIG_KEY_PREFIX)) {
			const providerId = key.substring(this.CONFIG_KEY_PREFIX.length);
			try {
				const raw = localStorage.getItem(key);
				if (raw) {
					const config = this.normalizeStoredConfig(JSON.parse(raw));
					this.providers.set(providerId, config);
				}
			} catch (err) {
				console.warn(`Failed to restore OAuth2 configuration for provider '${providerId}'`, err);
			}
		}
	}
	async login(options) {
		var _a, _b, _c, _d, _e, _f, _g, _h, _j;
		const { providerId } = options;
		const config = this.getProvider(providerId);
		await this.ensureDiscovered(providerId);
		const redirectUri = (_a = options.redirectUrl) !== null && _a !== void 0 ? _a : config.redirectUrl;
		const scope = this.normalizeScopeValue((_c = (_b = options.scope) !== null && _b !== void 0 ? _b : options.scopes) !== null && _c !== void 0 ? _c : config.scope);
		const state = (_d = options.state) !== null && _d !== void 0 ? _d : this.generateState();
		const codeVerifier = (_e = options.codeVerifier) !== null && _e !== void 0 ? _e : this.generateCodeVerifier();
		const params = new URLSearchParams({
			response_type: config.responseType,
			[config.clientIdParamName]: config.appId,
			redirect_uri: redirectUri,
			state
		});
		if (scope) params.set("scope", scope);
		const mergedAdditionalParams = Object.assign(Object.assign({}, (_f = config.additionalParameters) !== null && _f !== void 0 ? _f : {}), (_g = options.additionalParameters) !== null && _g !== void 0 ? _g : {});
		const loginHint = (_h = options.loginHint) !== null && _h !== void 0 ? _h : config.loginHint;
		const prompt = (_j = options.prompt) !== null && _j !== void 0 ? _j : config.prompt;
		if (loginHint && !("login_hint" in mergedAdditionalParams)) mergedAdditionalParams.login_hint = loginHint;
		if (prompt && !("prompt" in mergedAdditionalParams)) mergedAdditionalParams.prompt = prompt;
		if (config.responseType === "code" && config.pkceEnabled) {
			const codeChallenge = await this.generateCodeChallenge(codeVerifier);
			params.set("code_challenge", codeChallenge);
			params.set("code_challenge_method", "S256");
		}
		for (const [key, value] of Object.entries(mergedAdditionalParams)) if (value !== void 0) params.set(key, value);
		this.persistPendingLogin(state, {
			providerId,
			codeVerifier,
			redirectUri,
			scope
		});
		localStorage.setItem(BaseSocialLogin.OAUTH_STATE_KEY, JSON.stringify({
			provider: "oauth2",
			providerId,
			state
		}));
		if (!config.authorizationBaseUrl) throw new Error(`OAuth2 provider '${providerId}' is missing authorizationBaseUrl (discovery may have failed).`);
		const authUrl = `${config.authorizationBaseUrl}?${params.toString()}`;
		if (config.logsEnabled) console.log(`[OAuth2:${providerId}] Opening authorization URL:`, authUrl);
		if (options.flow === "redirect") {
			window.location.assign(authUrl);
			return new Promise(() => {});
		}
		const width = 500;
		const height = 650;
		const left = window.screenX + (window.outerWidth - width) / 2;
		const top = window.screenY + (window.outerHeight - height) / 2;
		const popup = window.open(authUrl, "OAuth2Login", `width=${width},height=${height},left=${left},top=${top},popup=1`);
		return new Promise((resolve, reject) => {
			if (!popup) {
				reject(/* @__PURE__ */ new Error("Unable to open login window. Please allow popups."));
				return;
			}
			const channelName = `oauth2_${state}`;
			let broadcastChannel = null;
			try {
				broadcastChannel = new BroadcastChannel(channelName);
			} catch (_a) {
				if (config.logsEnabled) console.log(`[OAuth2:${providerId}] BroadcastChannel not supported, using postMessage only`);
			}
			const cleanup = (messageHandler, timeoutHandle, intervalHandle) => {
				window.removeEventListener("message", messageHandler);
				clearTimeout(timeoutHandle);
				clearInterval(intervalHandle);
				if (broadcastChannel) broadcastChannel.close();
			};
			const handleOAuthMessage = (data) => {
				if ((data === null || data === void 0 ? void 0 : data.type) === "oauth-response") {
					if ((data === null || data === void 0 ? void 0 : data.provider) && data.provider !== "oauth2") return false;
					if ((data === null || data === void 0 ? void 0 : data.providerId) && data.providerId !== providerId) return false;
					cleanup(messageHandler, timeoutHandle, popupClosedInterval);
					const _a = data, { provider: _ignoredProvider, type: _ignoredType } = _a;
					resolve({
						provider: "oauth2",
						result: __rest(_a, ["provider", "type"])
					});
					return true;
				} else if ((data === null || data === void 0 ? void 0 : data.type) === "oauth-error") {
					if ((data === null || data === void 0 ? void 0 : data.provider) && data.provider !== "oauth2") return false;
					cleanup(messageHandler, timeoutHandle, popupClosedInterval);
					reject(inferUserCancelledError(data.error || "OAuth2 login was cancelled."));
					return true;
				}
				return false;
			};
			if (broadcastChannel) broadcastChannel.onmessage = (event) => {
				handleOAuthMessage(event.data);
			};
			const messageHandler = (event) => {
				if (event.origin !== window.location.origin) return;
				handleOAuthMessage(event.data);
			};
			window.addEventListener("message", messageHandler);
			const timeoutHandle = window.setTimeout(() => {
				cleanup(messageHandler, timeoutHandle, popupClosedInterval);
				try {
					popup.close();
				} catch (_a) {}
				reject(/* @__PURE__ */ new Error("OAuth2 login timed out."));
			}, 3e5);
			const popupClosedInterval = window.setInterval(() => {
				try {
					if (popup.closed) {
						cleanup(messageHandler, timeoutHandle, popupClosedInterval);
						reject(createUserCancelledError("OAuth2 login window was closed."));
					}
				} catch (_a) {
					clearInterval(popupClosedInterval);
					if (config.logsEnabled) console.log(`[OAuth2:${providerId}] Cannot check popup.closed due to cross-origin restrictions. Relying on message handlers and timeout.`);
				}
			}, 1e3);
		});
	}
	async logout(providerId) {
		await this.ensureDiscovered(providerId);
		const config = this.providers.get(providerId);
		const stored = this.getStoredTokens(providerId);
		localStorage.removeItem(this.getTokensKey(providerId));
		if (config === null || config === void 0 ? void 0 : config.logoutUrl) try {
			const url = new URL(config.logoutUrl);
			if (stored === null || stored === void 0 ? void 0 : stored.idToken) url.searchParams.set("id_token_hint", stored.idToken);
			const postLogout = config.postLogoutRedirectUrl;
			if (postLogout) url.searchParams.set("post_logout_redirect_uri", postLogout);
			if (config.additionalLogoutParameters) for (const [k, v] of Object.entries(config.additionalLogoutParameters)) url.searchParams.set(k, v);
			window.open(url.toString(), "_blank");
		} catch (_a) {
			window.open(config.logoutUrl, "_blank");
		}
	}
	async isLoggedIn(providerId) {
		const tokens = this.getStoredTokens(providerId);
		if (!tokens) return { isLoggedIn: false };
		const isValid = tokens.expiresAt > Date.now();
		if (!isValid) localStorage.removeItem(this.getTokensKey(providerId));
		return { isLoggedIn: isValid };
	}
	async getAuthorizationCode(providerId) {
		const tokens = this.getStoredTokens(providerId);
		if (!tokens) throw new Error(`OAuth2 access token is not available for provider '${providerId}'.`);
		return {
			accessToken: tokens.accessToken,
			jwt: tokens.idToken
		};
	}
	async refresh(providerId) {
		await this.refreshToken(providerId);
	}
	async refreshToken(providerId, refreshToken, additionalParameters) {
		var _a, _b, _c, _d, _e, _f;
		await this.ensureDiscovered(providerId);
		const config = this.getProvider(providerId);
		const stored = this.getStoredTokens(providerId);
		const effectiveRefreshToken = refreshToken !== null && refreshToken !== void 0 ? refreshToken : stored === null || stored === void 0 ? void 0 : stored.refreshToken;
		if (!effectiveRefreshToken) throw new Error(`No OAuth2 refresh token is available for provider '${providerId}'. Include offline_access scope to receive one.`);
		if (!config.accessTokenEndpoint) throw new Error(`No accessTokenEndpoint configured for provider '${providerId}'.`);
		const tokenResponse = await this.refreshWithRefreshToken(providerId, effectiveRefreshToken, additionalParameters);
		const expiresAt = tokenResponse.expires_in ? Date.now() + tokenResponse.expires_in * 1e3 : Date.now() + 36e5;
		const scopeArray = (_c = (_b = (_a = tokenResponse.scope) === null || _a === void 0 ? void 0 : _a.split(" ").filter(Boolean)) !== null && _b !== void 0 ? _b : stored === null || stored === void 0 ? void 0 : stored.scope) !== null && _c !== void 0 ? _c : [];
		let resourceData = null;
		if (config.resourceUrl) resourceData = await this.fetchResource(providerId, tokenResponse.access_token);
		const nextRefreshToken = (_d = tokenResponse.refresh_token) !== null && _d !== void 0 ? _d : effectiveRefreshToken;
		this.persistTokens(providerId, {
			accessToken: tokenResponse.access_token,
			refreshToken: nextRefreshToken,
			idToken: tokenResponse.id_token,
			expiresAt,
			scope: scopeArray,
			tokenType: tokenResponse.token_type
		});
		return {
			providerId,
			accessToken: {
				token: tokenResponse.access_token,
				tokenType: tokenResponse.token_type,
				expires: new Date(expiresAt).toISOString(),
				refreshToken: nextRefreshToken
			},
			idToken: (_e = tokenResponse.id_token) !== null && _e !== void 0 ? _e : null,
			refreshToken: nextRefreshToken !== null && nextRefreshToken !== void 0 ? nextRefreshToken : null,
			resourceData,
			scope: scopeArray,
			tokenType: tokenResponse.token_type,
			expiresIn: (_f = tokenResponse.expires_in) !== null && _f !== void 0 ? _f : null
		};
	}
	async handleOAuthRedirect(url, expectedState) {
		var _a, _b, _c, _d, _e;
		const params = new URLSearchParams(url.search);
		new URLSearchParams(url.hash.slice(1)).forEach((value, key) => {
			params.set(key, value);
		});
		const stateFromUrl = expectedState !== null && expectedState !== void 0 ? expectedState : params.get("state");
		if (!stateFromUrl) return null;
		const pending = this.consumePendingLogin(stateFromUrl);
		if (!pending) {
			localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
			return { error: "OAuth2 login session expired or state mismatch." };
		}
		const { providerId } = pending;
		await this.ensureDiscovered(providerId);
		const config = this.providers.get(providerId);
		if (!config) {
			localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
			return { error: `OAuth2 provider '${providerId}' configuration not found.` };
		}
		const error = params.get("error");
		if (error) {
			localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
			return { error: params.get("error_description") || error };
		}
		try {
			let tokenResponse;
			if (params.has("code")) {
				const code = params.get("code");
				if (!code) {
					localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
					return { error: "OAuth2 authorization code missing from redirect." };
				}
				tokenResponse = await this.exchangeAuthorizationCode(providerId, code, pending);
			} else if (params.has("access_token")) tokenResponse = {
				access_token: params.get("access_token"),
				token_type: params.get("token_type") || "bearer",
				expires_in: params.has("expires_in") ? parseInt(params.get("expires_in"), 10) : void 0,
				scope: params.get("scope") || void 0,
				id_token: params.get("id_token") || void 0
			};
			else {
				localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
				return { error: "No authorization code or access token in redirect." };
			}
			const expiresAt = tokenResponse.expires_in ? Date.now() + tokenResponse.expires_in * 1e3 : Date.now() + 36e5;
			const scopeArray = (_b = (_a = tokenResponse.scope) === null || _a === void 0 ? void 0 : _a.split(" ").filter(Boolean)) !== null && _b !== void 0 ? _b : [];
			let resourceData = null;
			if (config.resourceUrl) resourceData = await this.fetchResource(providerId, tokenResponse.access_token);
			this.persistTokens(providerId, {
				accessToken: tokenResponse.access_token,
				refreshToken: tokenResponse.refresh_token,
				idToken: tokenResponse.id_token,
				expiresAt,
				scope: scopeArray,
				tokenType: tokenResponse.token_type
			});
			return {
				provider: "oauth2",
				result: {
					providerId,
					accessToken: {
						token: tokenResponse.access_token,
						tokenType: tokenResponse.token_type,
						expires: new Date(expiresAt).toISOString(),
						refreshToken: tokenResponse.refresh_token
					},
					idToken: (_c = tokenResponse.id_token) !== null && _c !== void 0 ? _c : null,
					refreshToken: (_d = tokenResponse.refresh_token) !== null && _d !== void 0 ? _d : null,
					resourceData,
					scope: scopeArray,
					tokenType: tokenResponse.token_type,
					expiresIn: (_e = tokenResponse.expires_in) !== null && _e !== void 0 ? _e : null
				}
			};
		} catch (err) {
			if (err instanceof Error) return { error: err.message };
			return { error: "OAuth2 login failed unexpectedly." };
		} finally {
			localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
		}
	}
	async exchangeAuthorizationCode(providerId, code, pending) {
		const config = this.getProvider(providerId);
		if (!config.accessTokenEndpoint) throw new Error(`No accessTokenEndpoint configured for provider '${providerId}'.`);
		const params = new URLSearchParams({
			grant_type: "authorization_code",
			[config.clientIdParamName]: config.appId,
			code,
			redirect_uri: pending.redirectUri
		});
		if (config.pkceEnabled) params.set("code_verifier", pending.codeVerifier);
		if (config.clientSecret) params.set(config.clientSecretParamName, config.clientSecret);
		if (config.additionalTokenParameters) for (const [k, v] of Object.entries(config.additionalTokenParameters)) params.set(k, v);
		if (config.logsEnabled) console.log(`[OAuth2:${providerId}] Exchanging code at:`, config.accessTokenEndpoint);
		const response = await fetch(config.accessTokenEndpoint, {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded" },
			body: params.toString()
		});
		if (!response.ok) {
			const text = await response.text();
			throw new Error(`OAuth2 token exchange failed (${response.status}): ${text}`);
		}
		return await response.json();
	}
	async refreshWithRefreshToken(providerId, refreshToken, additionalParameters) {
		const config = this.getProvider(providerId);
		if (!config.accessTokenEndpoint) throw new Error(`No accessTokenEndpoint configured for provider '${providerId}'.`);
		const params = new URLSearchParams({
			grant_type: "refresh_token",
			refresh_token: refreshToken,
			[config.clientIdParamName]: config.appId
		});
		if (config.clientSecret) params.set(config.clientSecretParamName, config.clientSecret);
		if (config.additionalTokenParameters) for (const [k, v] of Object.entries(config.additionalTokenParameters)) params.set(k, v);
		if (additionalParameters) for (const [k, v] of Object.entries(additionalParameters)) params.set(k, v);
		const response = await fetch(config.accessTokenEndpoint, {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded" },
			body: params.toString()
		});
		if (!response.ok) {
			const text = await response.text();
			throw new Error(`OAuth2 refresh failed (${response.status}): ${text}`);
		}
		return await response.json();
	}
	async fetchResource(providerId, accessToken) {
		const config = this.getProvider(providerId);
		if (!config.resourceUrl) throw new Error(`No resourceUrl configured for provider '${providerId}'.`);
		const headers = { Authorization: `Bearer ${accessToken}` };
		if (config.additionalResourceHeaders) Object.assign(headers, config.additionalResourceHeaders);
		const response = await fetch(config.resourceUrl, { headers });
		if (!response.ok) {
			const text = await response.text();
			throw new Error(`Unable to fetch OAuth2 resource (${response.status}): ${text}`);
		}
		return await response.json();
	}
	persistTokens(providerId, tokens) {
		localStorage.setItem(this.getTokensKey(providerId), JSON.stringify(tokens));
	}
	getStoredTokens(providerId) {
		const raw = localStorage.getItem(this.getTokensKey(providerId));
		if (!raw) return null;
		try {
			return JSON.parse(raw);
		} catch (err) {
			console.warn(`Failed to parse stored OAuth2 tokens for provider '${providerId}'`, err);
			return null;
		}
	}
	persistPendingLogin(state, payload) {
		localStorage.setItem(`${this.STATE_PREFIX}${state}`, JSON.stringify(payload));
	}
	consumePendingLogin(state) {
		const key = `${this.STATE_PREFIX}${state}`;
		const raw = localStorage.getItem(key);
		localStorage.removeItem(key);
		if (!raw) return null;
		try {
			return JSON.parse(raw);
		} catch (err) {
			console.warn("Failed to parse pending OAuth2 login payload", err);
			return null;
		}
	}
	generateState() {
		return [...crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
	}
	generateCodeVerifier() {
		const array = /* @__PURE__ */ new Uint8Array(64);
		crypto.getRandomValues(array);
		return Array.from(array).map((b) => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-._~"[b % 66]).join("");
	}
	async generateCodeChallenge(codeVerifier) {
		const data = new TextEncoder().encode(codeVerifier);
		const digest = await crypto.subtle.digest("SHA-256", data);
		return this.base64UrlEncode(new Uint8Array(digest));
	}
	base64UrlEncode(buffer) {
		let binary = "";
		buffer.forEach((b) => binary += String.fromCharCode(b));
		return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
	}
	decodeIdToken(idToken) {
		const parts = idToken.split(".");
		if (parts.length < 2) throw new Error("Invalid JWT: missing parts");
		const normalized = parts[1].replace(/-/g, "+").replace(/_/g, "/");
		const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
		const json = atob(padded);
		return JSON.parse(json);
	}
	getAccessTokenExpirationDate(providerId) {
		const tokens = this.getStoredTokens(providerId);
		if (!(tokens === null || tokens === void 0 ? void 0 : tokens.expiresAt)) return { expirationDate: null };
		return { expirationDate: new Date(tokens.expiresAt).toISOString() };
	}
	isAccessTokenAvailable(providerId) {
		const tokens = this.getStoredTokens(providerId);
		return { isAvailable: !!(tokens === null || tokens === void 0 ? void 0 : tokens.accessToken) };
	}
	isAccessTokenExpired(providerId) {
		const tokens = this.getStoredTokens(providerId);
		if (!(tokens === null || tokens === void 0 ? void 0 : tokens.expiresAt)) return { isExpired: true };
		return { isExpired: tokens.expiresAt <= Date.now() };
	}
	isRefreshTokenAvailable(providerId) {
		const tokens = this.getStoredTokens(providerId);
		return { isAvailable: !!(tokens === null || tokens === void 0 ? void 0 : tokens.refreshToken) };
	}
};
//#endregion
//#region node_modules/@capgo/capacitor-social-login/dist/esm/telegram-provider.js
var TelegramSocialLogin = class extends BaseSocialLogin {
	constructor() {
		super(...arguments);
		this.botId = null;
		this.redirectUrl = null;
		this.origin = null;
		this.requestAccess = "write";
		this.languageCode = null;
		this.TOKENS_KEY = "capgo_social_login_telegram_session_v1";
		this.STATE_PREFIX = "capgo_social_login_telegram_state_";
		this.SESSION_TTL_MS = 864e5;
	}
	initialize(botId, requestAccess, redirectUrl, origin, languageCode) {
		this.botId = botId;
		this.requestAccess = requestAccess !== null && requestAccess !== void 0 ? requestAccess : "write";
		this.redirectUrl = redirectUrl !== null && redirectUrl !== void 0 ? redirectUrl : null;
		this.origin = origin !== null && origin !== void 0 ? origin : null;
		this.languageCode = languageCode !== null && languageCode !== void 0 ? languageCode : null;
	}
	async login(options) {
		var _a, _b, _c, _d, _e;
		if (!this.botId) throw new Error("Telegram botId is not configured. Call initialize() first.");
		const redirectUri = (_b = (_a = options.redirectUrl) !== null && _a !== void 0 ? _a : this.redirectUrl) !== null && _b !== void 0 ? _b : window.location.origin + window.location.pathname;
		const state = (_c = options.state) !== null && _c !== void 0 ? _c : this.generateState();
		const requestAccess = (_d = options.requestAccess) !== null && _d !== void 0 ? _d : this.requestAccess;
		const origin = (_e = this.origin) !== null && _e !== void 0 ? _e : this.getOriginFromRedirect(redirectUri);
		if (!this.isHttpOrigin(origin)) throw new Error("Telegram origin must be a valid http(s) URL registered with BotFather. Pass origin when redirectUrl is not http(s).");
		const returnTo = this.appendStateToRedirect(redirectUri, state);
		this.persistPendingLogin(state, {
			redirectUri,
			requestAccess
		});
		localStorage.setItem(BaseSocialLogin.OAUTH_STATE_KEY, JSON.stringify({
			provider: "telegram",
			state
		}));
		const authUrl = this.buildAuthUrl(origin, requestAccess, returnTo);
		const popup = this.openPopup(authUrl);
		return new Promise((resolve, reject) => {
			if (!popup) {
				this.clearPendingTelegramState(state);
				reject(/* @__PURE__ */ new Error("Unable to open login window. Please allow popups."));
				return;
			}
			let settled = false;
			let timeoutHandle = 0;
			let popupClosedInterval = 0;
			let removeOAuthListener = null;
			const cleanup = (shouldClose = false) => {
				clearTimeout(timeoutHandle);
				clearInterval(popupClosedInterval);
				if (removeOAuthListener) {
					removeOAuthListener();
					removeOAuthListener = null;
				}
				this.clearPendingTelegramState(state);
				if (shouldClose) try {
					popup.close();
				} catch (_a) {}
			};
			const settle = (shouldClose, action) => {
				if (settled) return;
				settled = true;
				cleanup(shouldClose);
				action();
			};
			removeOAuthListener = listenForOAuthResult("telegram", state, {
				onResponse: (data) => {
					if ((data === null || data === void 0 ? void 0 : data.provider) && data.provider !== "telegram") return;
					const _a = data, { provider: _ignoredProvider, type: _ignoredType, _ts: _ignoredTs } = _a, payload = __rest(_a, [
						"provider",
						"type",
						"_ts"
					]);
					settle(true, () => {
						resolve({
							provider: "telegram",
							result: payload
						});
					});
				},
				onError: (error, code) => {
					const message = error || "Telegram login was cancelled.";
					settle(true, () => {
						reject(code === "USER_CANCELLED" ? createUserCancelledError(message) : inferUserCancelledError(message));
					});
				}
			});
			timeoutHandle = window.setTimeout(() => {
				settle(true, () => {
					reject(/* @__PURE__ */ new Error("Telegram login timed out."));
				});
			}, 3e5);
			popupClosedInterval = window.setInterval(() => {
				try {
					if (popup.closed) settle(false, () => {
						reject(createUserCancelledError("Telegram login window was closed."));
					});
				} catch (_a) {
					clearInterval(popupClosedInterval);
				}
			}, 1e3);
		});
	}
	async logout() {
		localStorage.removeItem(this.TOKENS_KEY);
	}
	async isLoggedIn() {
		const session = this.getStoredSession();
		if (!session) return { isLoggedIn: false };
		const isValid = session.expiresAt > Date.now();
		if (!isValid) localStorage.removeItem(this.TOKENS_KEY);
		return { isLoggedIn: isValid };
	}
	async getAuthorizationCode() {
		throw new Error("getAuthorizationCode is not available for Telegram.");
	}
	async refresh() {
		throw new Error("Telegram refresh is not supported. Call login() again.");
	}
	async handleOAuthRedirect(url, expectedState) {
		var _a;
		const params = url.searchParams;
		const stateFromUrl = params.get("state");
		if (!stateFromUrl) return null;
		if (expectedState && expectedState !== stateFromUrl) return { error: "Telegram login session expired or state mismatch." };
		const pending = this.consumePendingLogin(stateFromUrl);
		if (!pending) {
			localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
			return { error: "Telegram login session expired or state mismatch." };
		}
		const error = params.get("error");
		if (error) {
			localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
			return { error: params.get("error_description") || error };
		}
		const id = params.get("id");
		const authDateRaw = params.get("auth_date");
		const hash = params.get("hash");
		if (!id || !authDateRaw || !hash) {
			localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
			return { error: "Telegram login payload is incomplete." };
		}
		const profile = {
			id,
			firstName: (_a = params.get("first_name")) !== null && _a !== void 0 ? _a : "",
			lastName: params.get("last_name"),
			username: params.get("username"),
			photoUrl: params.get("photo_url")
		};
		const authDate = Number(authDateRaw);
		if (!Number.isInteger(authDate)) {
			localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
			return { error: "Telegram auth_date is invalid." };
		}
		const result = {
			profile,
			authDate,
			hash,
			requestAccess: pending.requestAccess
		};
		this.persistSession({ expiresAt: authDate * 1e3 + this.SESSION_TTL_MS });
		localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
		return {
			provider: "telegram",
			result
		};
	}
	buildAuthUrl(origin, requestAccess, returnTo) {
		var _a;
		const params = new URLSearchParams({
			bot_id: (_a = this.botId) !== null && _a !== void 0 ? _a : "",
			origin,
			request_access: requestAccess,
			return_to: returnTo,
			embed: "1",
			mobile: "1"
		});
		if (this.languageCode) params.set("lang", this.languageCode);
		return `https://oauth.telegram.org/auth?${params.toString()}`;
	}
	openPopup(authUrl) {
		const width = 500;
		const height = 650;
		const left = window.screenX + (window.outerWidth - width) / 2;
		const top = window.screenY + (window.outerHeight - height) / 2;
		return window.open(authUrl, "TelegramLogin", `width=${width},height=${height},left=${left},top=${top},popup=1`);
	}
	appendStateToRedirect(redirectUri, state) {
		try {
			const redirect = new URL(redirectUri);
			redirect.searchParams.set("state", state);
			return redirect.toString();
		} catch (_a) {
			return redirectUri;
		}
	}
	isHttpOrigin(value) {
		if (!value) return false;
		try {
			const url = new URL(value);
			return url.protocol === "http:" || url.protocol === "https:";
		} catch (_a) {
			return false;
		}
	}
	getOriginFromRedirect(redirectUri) {
		return this.isHttpOrigin(redirectUri) ? new URL(redirectUri).origin : void 0;
	}
	persistSession(session) {
		localStorage.setItem(this.TOKENS_KEY, JSON.stringify(session));
	}
	getStoredSession() {
		const raw = localStorage.getItem(this.TOKENS_KEY);
		if (!raw) return null;
		try {
			return JSON.parse(raw);
		} catch (err) {
			console.warn("Failed to parse stored Telegram session", err);
			return null;
		}
	}
	persistPendingLogin(state, payload) {
		localStorage.setItem(`${this.STATE_PREFIX}${state}`, JSON.stringify(payload));
	}
	consumePendingLogin(state) {
		const key = `${this.STATE_PREFIX}${state}`;
		const raw = localStorage.getItem(key);
		localStorage.removeItem(key);
		if (!raw) return null;
		try {
			return JSON.parse(raw);
		} catch (err) {
			console.warn("Failed to parse pending Telegram login payload", err);
			return null;
		}
	}
	clearPendingTelegramState(state) {
		try {
			localStorage.removeItem(`${this.STATE_PREFIX}${state}`);
			const raw = localStorage.getItem(BaseSocialLogin.OAUTH_STATE_KEY);
			if (!raw) return;
			const parsed = JSON.parse(raw);
			if (parsed.provider === "telegram" && parsed.state === state) localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
		} catch (_a) {}
	}
	generateState() {
		return [...crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
	}
};
//#endregion
//#region node_modules/@capgo/capacitor-social-login/dist/esm/twitter-provider.js
var TwitterSocialLogin = class extends BaseSocialLogin {
	constructor() {
		super(...arguments);
		this.clientId = null;
		this.redirectUrl = null;
		this.defaultScopes = ["tweet.read", "users.read"];
		this.forceLogin = false;
		this.TOKENS_KEY = "capgo_social_login_twitter_tokens_v1";
		this.STATE_PREFIX = "capgo_social_login_twitter_state_";
	}
	async initialize(clientId, redirectUrl, defaultScopes, forceLogin, audience) {
		this.clientId = clientId;
		this.redirectUrl = redirectUrl !== null && redirectUrl !== void 0 ? redirectUrl : null;
		if (defaultScopes === null || defaultScopes === void 0 ? void 0 : defaultScopes.length) this.defaultScopes = defaultScopes;
		this.forceLogin = forceLogin !== null && forceLogin !== void 0 ? forceLogin : false;
		this.audience = audience !== null && audience !== void 0 ? audience : void 0;
	}
	async login(options) {
		var _a, _b, _c, _d, _e, _f;
		if (!this.clientId) throw new Error("Twitter Client ID not configured. Call initialize() first.");
		const redirectUri = (_b = (_a = options.redirectUrl) !== null && _a !== void 0 ? _a : this.redirectUrl) !== null && _b !== void 0 ? _b : window.location.origin + window.location.pathname;
		const scopes = ((_c = options.scopes) === null || _c === void 0 ? void 0 : _c.length) ? options.scopes : this.defaultScopes;
		const state = (_d = options.state) !== null && _d !== void 0 ? _d : this.generateState();
		const codeVerifier = (_e = options.codeVerifier) !== null && _e !== void 0 ? _e : this.generateCodeVerifier();
		const codeChallenge = await this.generateCodeChallenge(codeVerifier);
		this.persistPendingLogin(state, {
			clientId: this.clientId,
			codeVerifier,
			redirectUri,
			scopes
		});
		localStorage.setItem(BaseSocialLogin.OAUTH_STATE_KEY, JSON.stringify({
			provider: "twitter",
			state
		}));
		const params = new URLSearchParams({
			response_type: "code",
			client_id: this.clientId,
			redirect_uri: redirectUri,
			scope: scopes.join(" "),
			state,
			code_challenge: codeChallenge,
			code_challenge_method: "S256"
		});
		if (((_f = options.forceLogin) !== null && _f !== void 0 ? _f : this.forceLogin) === true) params.set("force_login", "true");
		if (this.audience) params.set("audience", this.audience);
		const authUrl = `https://x.com/i/oauth2/authorize?${params.toString()}`;
		const width = 500;
		const height = 650;
		const left = window.screenX + (window.outerWidth - width) / 2;
		const top = window.screenY + (window.outerHeight - height) / 2;
		const popup = window.open(authUrl, "XLogin", `width=${width},height=${height},left=${left},top=${top},popup=1`);
		return new Promise((resolve, reject) => {
			if (!popup) {
				reject(/* @__PURE__ */ new Error("Unable to open login window. Please allow popups."));
				return;
			}
			const channelName = `twitter_oauth_${state}`;
			let broadcastChannel = null;
			try {
				broadcastChannel = new BroadcastChannel(channelName);
			} catch (_a) {}
			const cleanup = (messageHandler, timeoutHandle, intervalHandle) => {
				window.removeEventListener("message", messageHandler);
				clearTimeout(timeoutHandle);
				clearInterval(intervalHandle);
				if (broadcastChannel) broadcastChannel.close();
			};
			const handleOAuthMessage = (data) => {
				if ((data === null || data === void 0 ? void 0 : data.type) === "oauth-response") {
					if ((data === null || data === void 0 ? void 0 : data.provider) && data.provider !== "twitter") return false;
					cleanup(messageHandler, timeoutHandle, popupClosedInterval);
					const _a = data, { provider: _ignoredProvider, type: _ignoredType } = _a;
					resolve({
						provider: "twitter",
						result: __rest(_a, ["provider", "type"])
					});
					return true;
				} else if ((data === null || data === void 0 ? void 0 : data.type) === "oauth-error") {
					if ((data === null || data === void 0 ? void 0 : data.provider) && data.provider !== "twitter") return false;
					cleanup(messageHandler, timeoutHandle, popupClosedInterval);
					reject(inferUserCancelledError(data.error || "Twitter login was cancelled."));
					return true;
				}
				return false;
			};
			if (broadcastChannel) broadcastChannel.onmessage = (event) => {
				handleOAuthMessage(event.data);
			};
			const messageHandler = (event) => {
				if (event.origin !== window.location.origin) return;
				handleOAuthMessage(event.data);
			};
			window.addEventListener("message", messageHandler);
			const timeoutHandle = window.setTimeout(() => {
				cleanup(messageHandler, timeoutHandle, popupClosedInterval);
				try {
					popup.close();
				} catch (_a) {}
				reject(/* @__PURE__ */ new Error("Twitter login timed out."));
			}, 3e5);
			const popupClosedInterval = window.setInterval(() => {
				try {
					if (popup.closed) {
						cleanup(messageHandler, timeoutHandle, popupClosedInterval);
						reject(createUserCancelledError("Twitter login window was closed."));
					}
				} catch (_a) {
					clearInterval(popupClosedInterval);
				}
			}, 1e3);
		});
	}
	async logout() {
		localStorage.removeItem(this.TOKENS_KEY);
	}
	async isLoggedIn() {
		const tokens = this.getStoredTokens();
		if (!tokens) return { isLoggedIn: false };
		const isValid = tokens.expiresAt > Date.now();
		if (!isValid) localStorage.removeItem(this.TOKENS_KEY);
		return { isLoggedIn: isValid };
	}
	async getAuthorizationCode() {
		const tokens = this.getStoredTokens();
		if (!tokens) throw new Error("Twitter access token is not available.");
		return { accessToken: tokens.accessToken };
	}
	async refresh() {
		const tokens = this.getStoredTokens();
		if (!(tokens === null || tokens === void 0 ? void 0 : tokens.refreshToken)) throw new Error("No Twitter refresh token is available. Include offline.access scope to receive one.");
		await this.refreshWithRefreshToken(tokens.refreshToken);
	}
	async handleOAuthRedirect(url, expectedState) {
		const params = url.searchParams;
		const stateFromUrl = expectedState !== null && expectedState !== void 0 ? expectedState : params.get("state");
		if (!stateFromUrl) return null;
		const pending = this.consumePendingLogin(stateFromUrl);
		if (!pending) {
			localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
			return { error: "Twitter login session expired or state mismatch." };
		}
		const error = params.get("error");
		if (error) {
			localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
			return { error: params.get("error_description") || error };
		}
		const code = params.get("code");
		if (!code) {
			localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
			return { error: "Twitter authorization code missing from redirect." };
		}
		try {
			const tokens = await this.exchangeAuthorizationCode(code, pending);
			const profile = await this.fetchProfile(tokens.access_token);
			const expiresAt = Date.now() + tokens.expires_in * 1e3;
			const scopeArray = tokens.scope.split(" ").filter(Boolean);
			this.persistTokens({
				accessToken: tokens.access_token,
				refreshToken: tokens.refresh_token,
				expiresAt,
				scope: scopeArray,
				tokenType: tokens.token_type,
				userId: profile.id,
				profile
			});
			return {
				provider: "twitter",
				result: {
					accessToken: {
						token: tokens.access_token,
						tokenType: tokens.token_type,
						expires: new Date(expiresAt).toISOString(),
						userId: profile.id
					},
					refreshToken: tokens.refresh_token,
					scope: scopeArray,
					tokenType: tokens.token_type,
					expiresIn: tokens.expires_in,
					profile
				}
			};
		} catch (err) {
			if (err instanceof Error) return { error: err.message };
			return { error: "Twitter login failed unexpectedly." };
		} finally {
			localStorage.removeItem(BaseSocialLogin.OAUTH_STATE_KEY);
		}
	}
	async exchangeAuthorizationCode(code, pending) {
		const params = new URLSearchParams({
			grant_type: "authorization_code",
			client_id: pending.clientId,
			code,
			redirect_uri: pending.redirectUri,
			code_verifier: pending.codeVerifier
		});
		const response = await fetch("https://api.x.com/2/oauth2/token", {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded" },
			body: params.toString()
		});
		if (!response.ok) {
			const text = await response.text();
			throw new Error(`Twitter token exchange failed (${response.status}): ${text}`);
		}
		return await response.json();
	}
	async refreshWithRefreshToken(refreshToken) {
		var _a, _b;
		const params = new URLSearchParams({
			grant_type: "refresh_token",
			refresh_token: refreshToken,
			client_id: (_a = this.clientId) !== null && _a !== void 0 ? _a : ""
		});
		const response = await fetch("https://api.x.com/2/oauth2/token", {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded" },
			body: params.toString()
		});
		if (!response.ok) {
			const text = await response.text();
			throw new Error(`Twitter refresh failed (${response.status}): ${text}`);
		}
		const tokens = await response.json();
		const profile = await this.fetchProfile(tokens.access_token);
		const expiresAt = Date.now() + tokens.expires_in * 1e3;
		const scopeArray = tokens.scope.split(" ").filter(Boolean);
		this.persistTokens({
			accessToken: tokens.access_token,
			refreshToken: (_b = tokens.refresh_token) !== null && _b !== void 0 ? _b : refreshToken,
			expiresAt,
			scope: scopeArray,
			tokenType: tokens.token_type,
			userId: profile.id,
			profile
		});
	}
	async fetchProfile(accessToken) {
		var _a, _b, _c, _d;
		const response = await fetch(`https://api.x.com/2/users/me?user.fields=${[
			"profile_image_url",
			"verified",
			"name",
			"username"
		].join(",")}`, { headers: { Authorization: `Bearer ${accessToken}` } });
		if (!response.ok) {
			const text = await response.text();
			throw new Error(`Unable to fetch Twitter profile (${response.status}): ${text}`);
		}
		const payload = await response.json();
		if (!payload.data) throw new Error("Twitter profile payload is missing data.");
		return {
			id: payload.data.id,
			username: payload.data.username,
			name: (_a = payload.data.name) !== null && _a !== void 0 ? _a : null,
			profileImageUrl: (_b = payload.data.profile_image_url) !== null && _b !== void 0 ? _b : null,
			verified: (_c = payload.data.verified) !== null && _c !== void 0 ? _c : false,
			email: (_d = payload.data.email) !== null && _d !== void 0 ? _d : null
		};
	}
	persistTokens(tokens) {
		localStorage.setItem(this.TOKENS_KEY, JSON.stringify(tokens));
	}
	getStoredTokens() {
		const raw = localStorage.getItem(this.TOKENS_KEY);
		if (!raw) return null;
		try {
			return JSON.parse(raw);
		} catch (err) {
			console.warn("Failed to parse stored Twitter tokens", err);
			return null;
		}
	}
	persistPendingLogin(state, payload) {
		localStorage.setItem(`${this.STATE_PREFIX}${state}`, JSON.stringify(payload));
	}
	consumePendingLogin(state) {
		const key = `${this.STATE_PREFIX}${state}`;
		const raw = localStorage.getItem(key);
		localStorage.removeItem(key);
		if (!raw) return null;
		try {
			return JSON.parse(raw);
		} catch (err) {
			console.warn("Failed to parse pending Twitter login payload", err);
			return null;
		}
	}
	generateState() {
		return [...crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
	}
	generateCodeVerifier() {
		const array = /* @__PURE__ */ new Uint8Array(64);
		crypto.getRandomValues(array);
		return Array.from(array).map((b) => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-._~"[b % 66]).join("");
	}
	async generateCodeChallenge(codeVerifier) {
		const data = new TextEncoder().encode(codeVerifier);
		const digest = await crypto.subtle.digest("SHA-256", data);
		return this.base64UrlEncode(new Uint8Array(digest));
	}
	base64UrlEncode(buffer) {
		let binary = "";
		buffer.forEach((b) => binary += String.fromCharCode(b));
		return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
	}
};
//#endregion
//#region node_modules/@capgo/capacitor-social-login/dist/esm/linkedin-provider.js
var LINKEDIN_PROVIDER_ID = "linkedin";
var LINKEDIN_REDIRECT_PENDING_KEY = "capgo_social_login_linkedin_redirect";
var LINKEDIN_AUTH_URL = "https://www.linkedin.com/oauth/v2/authorization";
var LINKEDIN_TOKEN_URL = "https://www.linkedin.com/oauth/v2/accessToken";
var LINKEDIN_RESOURCE_URL = "https://api.linkedin.com/v2/userinfo";
var LINKEDIN_DEFAULT_SCOPE = "openid profile email";
var normalizeScope = (scope) => {
	if (!scope) return LINKEDIN_DEFAULT_SCOPE;
	if (Array.isArray(scope)) return scope.filter(Boolean).join(" ");
	return scope;
};
var buildLinkedInOAuthConfig = (config) => {
	var _a, _b, _c, _d, _e, _f, _g, _h, _j;
	const scope = normalizeScope((_a = config.scope) !== null && _a !== void 0 ? _a : config.scopes);
	return Object.assign(Object.assign({}, config), {
		appId: (_b = config.appId) !== null && _b !== void 0 ? _b : config.clientId,
		clientSecret: config.clientSecret,
		authorizationBaseUrl: (_d = (_c = config.authorizationBaseUrl) !== null && _c !== void 0 ? _c : config.authorizationEndpoint) !== null && _d !== void 0 ? _d : LINKEDIN_AUTH_URL,
		accessTokenEndpoint: (_f = (_e = config.accessTokenEndpoint) !== null && _e !== void 0 ? _e : config.tokenEndpoint) !== null && _f !== void 0 ? _f : LINKEDIN_TOKEN_URL,
		resourceUrl: (_g = config.resourceUrl) !== null && _g !== void 0 ? _g : LINKEDIN_RESOURCE_URL,
		responseType: (_h = config.responseType) !== null && _h !== void 0 ? _h : "code",
		pkceEnabled: (_j = config.pkceEnabled) !== null && _j !== void 0 ? _j : true,
		scope
	});
};
var createOAuthState = () => [...crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
var buildLinkedInLoginOptions = (options = {}) => {
	var _a;
	const scope = (_a = options.scope) !== null && _a !== void 0 ? _a : options.scopes;
	const loginOptions = Object.assign(Object.assign(Object.assign({}, options), { providerId: LINKEDIN_PROVIDER_ID }), scope === void 0 ? {} : { scope });
	if (loginOptions.flow === "redirect" && !loginOptions.state) loginOptions.state = createOAuthState();
	return loginOptions;
};
var isLinkedInOAuthResult = (result) => result.provider === "oauth2" && result.result.providerId === "linkedin";
var asLinkedInLoginResult = (result) => ({
	provider: "linkedin",
	result: result.result
});
var markLinkedInRedirectPending = (state) => {
	try {
		sessionStorage.setItem(LINKEDIN_REDIRECT_PENDING_KEY, state);
	} catch (_a) {}
};
var consumeLinkedInRedirectPending = (state) => {
	try {
		const pending = sessionStorage.getItem(LINKEDIN_REDIRECT_PENDING_KEY);
		sessionStorage.removeItem(LINKEDIN_REDIRECT_PENDING_KEY);
		return Boolean(pending && state && pending === state);
	} catch (_a) {
		return false;
	}
};
//#endregion
//#region node_modules/@capgo/capacitor-social-login/dist/esm/tiktok-provider.js
var TIKTOK_PROVIDER_ID = "tiktok";
var TIKTOK_AUTH_URL = "https://www.tiktok.com/v2/auth/authorize/";
var TIKTOK_TOKEN_URL = "https://open.tiktokapis.com/v2/oauth/token/";
var TIKTOK_DEFAULT_SCOPE = "user.info.basic";
var serializeTikTokScope = (scope) => {
	if (scope === void 0 || scope === null || scope === "") return;
	if (Array.isArray(scope)) return scope.filter(Boolean).join(",");
	return scope;
};
var buildTikTokOAuthConfig = (config) => {
	var _a, _b, _c, _d;
	return {
		appId: config.clientKey,
		clientSecret: config.clientSecret,
		authorizationBaseUrl: TIKTOK_AUTH_URL,
		accessTokenEndpoint: TIKTOK_TOKEN_URL,
		redirectUrl: config.redirectUrl,
		responseType: "code",
		pkceEnabled: (_a = config.pkceEnabled) !== null && _a !== void 0 ? _a : true,
		scope: (_c = serializeTikTokScope((_b = config.scope) !== null && _b !== void 0 ? _b : config.scopes)) !== null && _c !== void 0 ? _c : TIKTOK_DEFAULT_SCOPE,
		clientIdParamName: "client_key",
		clientSecretParamName: "client_secret",
		logsEnabled: (_d = config.logsEnabled) !== null && _d !== void 0 ? _d : false
	};
};
var buildTikTokLoginOptions = (options = {}) => {
	var _a;
	const scope = serializeTikTokScope((_a = options.scope) !== null && _a !== void 0 ? _a : options.scopes);
	return Object.assign(Object.assign({ providerId: TIKTOK_PROVIDER_ID }, scope === void 0 ? {} : { scope }), {
		state: options.state,
		codeVerifier: options.codeVerifier,
		redirectUrl: options.redirectUrl
	});
};
var isTikTokOAuthResult = (result) => result.provider === "oauth2" && result.result.providerId === "tiktok";
var asTikTokLoginResult = (result) => ({
	provider: "tiktok",
	result: result.result
});
//#endregion
export { inferUserCancelledError as C, createUserCancelledError as S, OAUTH_STATE_KEY as _, isTikTokOAuthResult as a, shouldAutoFinishOAuthRedirect as b, buildLinkedInLoginOptions as c, isLinkedInOAuthResult as d, markLinkedInRedirectPending as f, GoogleSocialLogin as g, OAuth2SocialLogin as h, buildTikTokOAuthConfig as i, buildLinkedInOAuthConfig as l, TelegramSocialLogin as m, asTikTokLoginResult as n, LINKEDIN_PROVIDER_ID as o, TwitterSocialLogin as p, buildTikTokLoginOptions as r, asLinkedInLoginResult as s, TIKTOK_PROVIDER_ID as t, consumeLinkedInRedirectPending as u, clearOAuthPopupMarker as v, BaseSocialLogin as x, deliverOAuthResult as y };
