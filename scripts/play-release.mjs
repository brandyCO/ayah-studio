// Google Play releases from GitHub Actions, no extra packages: upload a bundle to a track, and stage a production rollout.
//   node scripts/play-release.mjs upload  AAB TRACK [PERCENT]   internal | alpha (closed test) | production
//   node scripts/play-release.mjs rollout PERCENT              raise the production release in progress (10 → 25 → 50 …)
//   node scripts/play-release.mjs complete                     everyone gets it (100 %)
//   node scripts/play-release.mjs halt                         stop the rollout (people who have it keep it)
//   node scripts/play-release.mjs status                       print every track
// Needs PLAY_SERVICE_ACCOUNT_JSON (a Google Cloud service account with access to the app in Play Console → Users and
// permissions: "Release apps to testing tracks" + "Release to production"). Steps: docs/play-release.md.
// A production upload with PERCENT < 100 starts a staged rollout; Play refuses a percentage on the very first production
// release of an app, which then goes to everyone once reviewed.
import { createSign } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';

const PKG = process.env.PLAY_PACKAGE || 'com.brandyco.ayahstudio';
const API = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${PKG}`;
const UPLOAD = `https://androidpublisher.googleapis.com/upload/androidpublisher/v3/applications/${PKG}`;

const b64u = (b) => Buffer.from(b).toString('base64url');
async function token() {
  const raw = process.env.PLAY_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error('PLAY_SERVICE_ACCOUNT_JSON is not set (docs/play-release.md)');
  const sa = JSON.parse(raw);
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = b64u(JSON.stringify({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/androidpublisher', aud: sa.token_uri || 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3000 }));
  const sig = createSign('RSA-SHA256').update(`${head}.${claim}`).sign(sa.private_key, 'base64url');
  const r = await fetch(sa.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${head}.${claim}.${sig}` }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`Google sign-in failed: ${j.error_description || j.error || r.status}`);
  return j.access_token;
}

let auth = '';
async function call(method, url, body, type = 'application/json') {
  const r = await fetch(url, { method, headers: { Authorization: `Bearer ${auth}`, ...(body ? { 'Content-Type': type } : {}) }, body: type === 'application/json' && body ? JSON.stringify(body) : body });
  const t = await r.text();
  if (!r.ok) throw new Error(`${method} ${url.replace(API, '').replace(UPLOAD, '')}: ${r.status} ${t.slice(0, 400)}`);
  return t ? JSON.parse(t) : {};
}

const fraction = (p) => {
  const n = Number(p);
  if (!(n > 0 && n <= 100)) throw new Error(`Not a percentage: ${p}`);
  return n;
};

async function withEdit(fn) {
  const { id } = await call('POST', `${API}/edits`, {});
  const out = await fn(`${API}/edits/${id}`, `${UPLOAD}/edits/${id}`);
  await call('POST', `${API}/edits/${id}:commit`);
  return out;
}

const live = (track) => (track.releases || []).find((r) => r.status === 'inProgress' || r.status === 'halted');

async function main() {
  const [cmd, ...args] = process.argv.slice(2);
  auth = await token();
  if (cmd === 'upload') {
    const [aab, track = 'alpha', pct = '100'] = args;
    const n = fraction(pct);
    const size = statSync(aab).size;
    await withEdit(async (edit, up) => {
      const b = await call('POST', `${up}/bundles?uploadType=media`, readFileSync(aab), 'application/octet-stream');
      const release = { versionCodes: [String(b.versionCode)], status: n < 100 ? 'inProgress' : 'completed', ...(n < 100 ? { userFraction: n / 100 } : {}) };
      const notes = process.env.RELEASE_NOTES ? [{ language: 'en-US', text: process.env.RELEASE_NOTES.slice(0, 500) }] : undefined;
      if (notes) release.releaseNotes = notes;
      await call('PUT', `${edit}/tracks/${track}`, { track, releases: [release] });
      console.log(`Uploaded ${b.versionCode} (${Math.round(size / 1048576)} MB) to ${track} at ${n} %`);
    });
  } else if (cmd === 'rollout' || cmd === 'complete' || cmd === 'halt') {
    await withEdit(async (edit) => {
      const t = await call('GET', `${edit}/tracks/production`);
      const r = live(t);
      if (!r) throw new Error('No production release is rolling out (nothing in progress or halted).');
      if (cmd === 'complete') { r.status = 'completed'; delete r.userFraction; }
      else if (cmd === 'halt') r.status = 'halted';
      else {
        const n = fraction(args[0]);
        if (n >= 100) { r.status = 'completed'; delete r.userFraction; }
        else {
          if (r.userFraction && n / 100 < r.userFraction) throw new Error(`Play cannot lower a rollout (${r.userFraction * 100} % now): halt it instead.`);
          r.status = 'inProgress'; r.userFraction = n / 100;
        }
      }
      await call('PUT', `${edit}/tracks/production`, { track: 'production', releases: t.releases });
      console.log(`Production ${r.versionCodes.join(', ')}: ${r.status}${r.userFraction ? ` at ${Math.round(r.userFraction * 100)} %` : ''}`);
    });
  } else if (cmd === 'status') {
    const { id } = await call('POST', `${API}/edits`, {});
    const { tracks = [] } = await call('GET', `${API}/edits/${id}/tracks`);
    for (const t of tracks) for (const r of t.releases || []) console.log(`${t.track}: ${(r.versionCodes || []).join(', ')} ${r.status}${r.userFraction ? ` ${Math.round(r.userFraction * 100)} %` : ''}`);
    await call('DELETE', `${API}/edits/${id}`);
  } else {
    throw new Error('Use: upload AAB TRACK [PERCENT] | rollout PERCENT | complete | halt | status');
  }
}

main().catch((e) => { console.error(`::error::${e.message}`); process.exit(1); });
