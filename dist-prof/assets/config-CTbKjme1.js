//#region src/cloud/config.ts
var SUPABASE_URL = "https://jposubjybzstfmnngews.supabase.co";
var SUPABASE_KEY = "sb_publishable_Su6KSbkC7LHqqLwoKbrj6w_aevj2aY9";
/** Google OAuth web client ID (public; the client secret lives only in Supabase). */
var GOOGLE_WEB_CLIENT_ID = "674921848576-e00g0tpvakre3lvp29bi25q6ip3tjl1e.apps.googleusercontent.com";
/** Google OAuth iOS client ID (public), for "Sign in with Google" in the iPhone app (docs/ios.md). Without it the
*  iPhone app offers Sign in with Apple only. Its reversed form is the app's URL scheme (set by the iOS build). */
var GOOGLE_IOS_CLIENT_ID = "674921848576-8oieva400a6iekagbkbdv8ureklp549d.apps.googleusercontent.com";
/** The public web app (Cloudflare, worker `ayah-studio`, deployed by pages.yml): links shared from the apps point here. */
var PUBLIC_URL = "https://ayah-studio.brandlift-888.workers.dev/";
//#endregion
export { SUPABASE_URL as a, SUPABASE_KEY as i, GOOGLE_WEB_CLIENT_ID as n, PUBLIC_URL as r, GOOGLE_IOS_CLIENT_ID as t };
