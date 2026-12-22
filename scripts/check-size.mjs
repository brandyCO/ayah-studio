// Speed budget: what a first visit downloads before anything shows — the entry script, the modules it
// preloads and the stylesheet (gzip, as served). Fails the build when it grows past the budget, so the
// app does not get slower one feature at a time. Raise BUDGET on purpose, never by accident.
// Usage: node scripts/check-size.mjs (after `npm run build`)
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

// 2026-11-09: raised from 135 (the extra recordings and the shared player took first load to 136.4 KB, and
// the Pages deploy had stopped on it since #134).
// 2026-11-11: raised to 141 for the Listen player's repeat / juz playback and its background service (140.1 KB;
// the favourite sheets were moved out of first load to keep it there).
// 2026-11-11: raised to 142 for Arabic in every notification and message (141.2 KB: error messages in Arabic,
// localised references, channel names; the media picker strings and the server-message table load lazily).
// 2026-11-12: raised to 143 for friend challenges + weekly rivals (142.2 KB: challenge / duel calls and the Challenges tab
// on Me; their screens, strings and styles load on first use).
// 2026-11-13: raised to 144.5 for one week everywhere (F9; 143.9 KB): the weekly goals count Islamic days and end at
// Friday Maghrib, so the Maghrib / Islamic-day module (rankDay.ts, 1.5 KB) now loads with the goals instead of with Ranks.
// 2026-11-14: raised to 130 for 30 interface languages (128.3 KB): the language system in i18n (+0.9 KB) and the
// translation list with 14 more editions, so the default translation follows the interface language (+0.7 KB).
// 2026-11-16: raised to 132 for 59 more recordings (131.6 KB: their entries in the reciter list, which the player and
// the reciter pickers need at once).
// 2026-11-16: raised to 134 for 49 more (batch 3, 133.0 KB).
// 2026-11-19: raised to 135 for the speed pass (requests that give up on a weak connection, early errors kept until
// Sentry loads 8 s in instead of with the first screen: ~140 KB less on a first open). 134.3 KB.
// 2026-11-19: raised to 136 for instant tabs (kept tab screens, built ahead while idle; main.ts route()). 135.1 KB.
// 2026-11-19: 137 for speed pass 4 (neighbour pages from their own small files, the whole layout read in one fast pass
// while idle): 136.1 KB. A first visit on slow 3G also no longer fetches Nunito (38 KB) before the mushaf page.
// 2026-11-24: Ayah of the day + My ayah (lazy; ~0.15 KB in the entry's preload map).
// 2026-11-24: the player (with the reciter list), the surah list, popular, claims + goals and copy load when wanted: 106.2 KB.
// 2026-11-24: shared links opening the app (src/appLinks.ts, lazy) add ~23 bytes of loader.
// 2026-12-22: 117.5 for boost hours (117.1 KB): the journey marks pages, listening, lessons and reels done inside one
// (journey.ts boostIf); the prayer clock itself loads with Ranks and hands itself over (prayerClock.ts).
// 2026-12-22: 118.5 for the 22 Dec batch (118.1 KB): boost hours + combo XP + reminder lines in the journey and the lazy
// loaders of the reminder bank, month badges and the prayer clock; the screens themselves stay lazy.
const BUDGET_KB = 118.5; // raised 14 Dec 2026 on purpose: +1 KB for the Devoted routes in the first page (its screens stay lazy), +1 KB for the reader's solid paper for old WebViews (styles.css)
const html = readFileSync('dist/index.html', 'utf8');
const files = [...html.matchAll(/(?:src|href)="\.\/(assets\/[^"]+\.(?:js|css))"/g)].map((m) => m[1]);
let total = 0;
const rows = files.map((f) => {
  const kb = gzipSync(readFileSync(`dist/${f}`)).length / 1024;
  total += kb;
  return [f, kb];
}).sort((a, b) => b[1] - a[1]);
for (const [f, kb] of rows) console.log(`${kb.toFixed(1).padStart(7)} KB  ${f}`);
console.log(`${total.toFixed(1).padStart(7)} KB  first load (budget ${BUDGET_KB} KB)`);
if (total > BUDGET_KB) {
  console.error(`First-load JS + CSS is ${total.toFixed(1)} KB gzip, over the ${BUDGET_KB} KB budget. Lazy-load the new code (import()) or raise the budget on purpose.`);
  process.exit(1);
}
