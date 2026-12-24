// News must never break on a milestone kind this build cannot draw (Sentry AYAH-STUDIO-1W: an older build threw
// "reading 'replace'" in News once the server sent 'unit' / 'month' feats). Checks that the feeds filter by
// FEAT_KINDS, that FEAT_KINDS matches the newest rank_feats_kind_check, and that each kind has its English label.
import { readFileSync, readdirSync } from 'node:fs';

let bad = 0;
const fail = (m) => { console.error(m); bad++; };
const ranks = readFileSync('src/together/ranks.ts', 'utf8');
for (const fn of ['featsFeed', 'featsNear']) {
  const line = ranks.slice(ranks.indexOf(`export const ${fn} =`)).split(';')[0];
  if (!line.includes('knownFeats')) fail(`${fn} does not filter with knownFeats()`);
}
const kinds = [...(ranks.match(/FEAT_KINDS: readonly FeatKind\[\] = \[([^\]]*)\]/)?.[1] ?? '').matchAll(/'(\w+)'/g)].map((m) => m[1]);
if (!kinds.length) fail('FEAT_KINDS not found');
const migs = readdirSync('supabase/migrations').sort();
let server = null;
for (const f of migs) {
  const m = readFileSync(`supabase/migrations/${f}`, 'utf8').match(/rank_feats_kind_check\s*check \(kind in \(([^)]*)\)\)/);
  if (m) server = [...m[1].matchAll(/'(\w+)'/g)].map((x) => x[1]);
}
if (server && server.sort().join() !== [...kinds].sort().join()) fail(`FEAT_KINDS (${kinds}) differs from the server's (${server})`);
const fr = readFileSync('src/i18n/friends.ts', 'utf8');
const special = { unit: 'fn.unitAny', month: 'fn.month' };
for (const k of kinds) if (!fr.includes(`'${special[k] ?? `fn.${k}`}':`)) fail(`no English label for feat kind ${k}`);
if (!/en\[key\] \?\? ''/.test(fr)) fail("ft() must fall back to '' for an unknown key");
// AYAH-STUDIO-22/23: rank_my_friends can answer null; myFriends() must always hand back a whole Friends.
if (!/myFriends = \(fresh = false\) => cached\('friends'[^\n]*\.then\(friendsOf\)/.test(readFileSync('src/together/ranks.ts', 'utf8'))) fail('myFriends() must pass its answer through friendsOf()');
if (bad) process.exit(1);
console.log(`Feed kinds OK: ${kinds.join(', ')}`);
