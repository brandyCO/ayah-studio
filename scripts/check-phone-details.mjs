// Crash reports name the phone (owner 2026-12-24): errors.ts tags every report with the phone, OS version and app build,
// Android asks ExitsPlugin.device() for the real model, and nothing personal goes along.
import { readFileSync } from 'node:fs';
const e = readFileSync('src/errors.ts', 'utf8'), pd = readFileSync('src/phoneDetails.ts', 'utf8'), j = readFileSync('android/app/src/main/java/com/brandyco/ayahstudio/ExitsPlugin.java', 'utf8');
const fail = (m) => { console.error('Phone details: ' + m); process.exit(1); };
if (!/Sentry\.setTags\(d\.tags\)/.test(e) || !/phoneDetails\(\)/.test(e)) fail('sentry() must set phoneDetails() tags');
if (/from '\.\/phoneDetails'/.test(e)) fail('phoneDetails must stay lazy (import() in sentry()), out of the first load');
for (const t of ['phone:', 'os_version:', 'app_build:', 'tz']) if (!pd.includes(t)) fail(`missing tag ${t}`);
if (!/public void device\(PluginCall/.test(j)) fail('ExitsPlugin.device() missing');
const body = pd.slice(pd.indexOf('export async function phoneDetails'));
if (/installId|email|setUser|account/.test(body.replace(/\/\*\*[\s\S]*?\*\//, ''))) fail('phone details must not carry ids or account data');
console.log('Phone details OK');
