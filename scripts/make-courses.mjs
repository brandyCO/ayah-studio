// Builds the levelled courses (owner request 2026-12-02, thread "Plan levelled Quran and Hadith courses") from the
// sources the app already holds. Nothing here is written by us: a lesson is only ever a way of asking about a
// sourced item. Usage: node scripts/make-courses.mjs RAW_DIR   (RAW_DIR = the hadith-raw branch, as make-hadith.mjs)
//
//   public/data/courses/{course}/{lang}.json   the course's map: { levels: [{ units: [Unit] }] }
//   public/data/courses/{course}/{lang}/{unit}.json   hadith-based courses only: { items: { id: Hadith } }, only the
//       hadiths translated into that language (Arabic: all, with the Arabic intro and word meanings)
//
// Courses
//   hadith      HadeethEnc topics "Virtues and manners", "Da'wah", "Hadith sciences", "The Quran and its sciences"
//   deen        HadeethEnc topics "Creed", "Jurisprudence", "Seerah and history"
//   understand  ayat with their meanings, the whole Quran: Al-Fatiha, then An-Nas back to Al-Baqarah (the app's own text)
//   arabic      the Arabic letters, then the Quran's most frequent words (the app's own text and word meanings)
// A unit is a topic (or a part of one) with 7 coins; the app splits a unit's items across its coins and plays each
// coin 4 times with fresh questions. Levels (5 a course) go from the shortest texts to the longest.
// Rules: only hadiths whose Arabic grade is صحيح / متفق عليه (as make-hadith.mjs), with a human English translation;
// a language without its own translation of a hadith shows the English one, marked. Texts copied as given.
// The map files list each unit's hadith ids, so a unit's order and coins are the same in every language.
import { arbainSplit } from './courses/arbain-split.mjs';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join } from 'node:path';

const RAW = process.argv[2];
if (!RAW || !existsSync(join(RAW, 'ar.json.gz'))) { console.error('usage: node scripts/make-courses.mjs RAW_DIR'); process.exit(2); }
const OUT = 'public/data/courses';
const LEVELS = 5;
const MIN = 8, MAX = 20; // items a unit holds
const GRADES = new Set(['صحيح', 'متفق عليه']);
const LANGS = ['en', 'ar', 'ur', 'id', 'bn', 'tr', 'fa', 'fr', 'ms', 'hi', 'ru', 'es', 'de', 'pt', 'sw', 'ha', 'so', 'ps', 'uz', 'az',
  'bs', 'sq', 'ckb', 'ta', 'ml', 'zh', 'it', 'nl', 'ja', 'ko'];
const theirs = (l) => (l === 'ckb' ? 'ku' : l);

// Opening scenes (the lesson rulebook's Hook, Marwan 2026-12-12: "our own short scenes", style approved 12 Dec): one everyday
// moment per hadith in our own words, English and Arabic only, kept in scripts/courses/hooks/*.txt (a line each: id | English | Arabic). It sets a
// scene and never explains, promises or rewords the hadith. A hadith without one simply opens on its text.
import { readdirSync } from 'node:fs';
const HOOKDIR = new URL('./courses/hooks/', import.meta.url);
const HOOKS = {};
for (const f of readdirSync(HOOKDIR).filter((x) => x.endsWith('.txt')).sort()) {
  for (const line of readFileSync(new URL(f, HOOKDIR), 'utf8').split('\n')) {
    const [id, en, ar] = line.split('|').map((x) => x.trim());
    if (!/^\d+$/.test(id ?? '')) continue;
    if (!en || !ar || HOOKS[id]) throw new Error(`hooks/${f}: ${HOOKS[id] ? 'twice' : 'missing a language'}: ${id}`);
    HOOKS[id] = { en, ar };
  }
}
const read = (f) => (existsSync(join(RAW, f)) ? JSON.parse(gunzipSync(readFileSync(join(RAW, f))).toString('utf8')) : null);
const clean = (s) => (typeof s === 'string' ? s.replace(/\r\n?/g, '\n').replace(/[ \t]+\n/g, '\n').trim() : '');
const list = (v) => (Array.isArray(v) ? v.map(clean).filter(Boolean) : []);
const write = (path, data) => { mkdirSync(path.replace(/\/[^/]+$/, ''), { recursive: true }); writeFileSync(path, JSON.stringify(data)); };

rmSync(OUT, { recursive: true, force: true });

// ---------- Hadith-based courses ----------
const arRaw = read('ar.json.gz');
const ar = arRaw.hadiths;
const enRaw = read('en.json.gz');
const ok = (id) => GRADES.has(clean(ar[id]?.grade_ar || ar[id]?.grade)) && clean(enRaw.hadiths[id]?.hadeeth);
const cats = arRaw.cats;
const kids = new Map();
for (const c of cats) { const p = c.parent_id ?? 'root'; if (!kids.has(p)) kids.set(p, []); kids.get(p).push(c); }
const direct = new Map(); // category → hadith ids filed directly under it (its first category, as the encyclopedia lists)
for (const id of Object.keys(ar)) {
  if (!ok(id)) continue;
  const c = String(list(ar[id].categories)[0] ?? '');
  if (!c) continue;
  if (!direct.has(c)) direct.set(c, []);
  direct.get(c).push(id);
}
const raws = Object.fromEntries(LANGS.map((l) => [l, l === 'ar' ? arRaw : l === 'en' ? enRaw : read(`${theirs(l)}.json.gz`)]));
// extra.json.gz (fetch-hadith.mjs with IDS=…, branch hadith-extra): chosen hadiths of any grade in every language,
// e.g. the hasan ones of An-Nawawi's Forty. Added to each language's set; only the courses that name them use them.
const extraRaw = read('extra.json.gz') ?? {};
for (const [l, hs] of Object.entries(extraRaw)) {
  const ours = l === 'ku' ? 'ckb' : l;
  if (!raws[ours] && ours !== 'ar') continue;
  const into = ours === 'ar' ? ar : (raws[ours].hadiths ??= {});
  for (const [id, h] of Object.entries(hs)) if (!into[id]) into[id] = h;
}
const catTitle = new Map(LANGS.map((l) => [l, new Map((raws[l]?.cats ?? []).map((c) => [c.id, clean(c.title)]))]));
const arLen = (id) => clean(ar[id].hadeeth).length;

/** Units of a course: depth first; a category's own hadiths make a unit (split when long); a few roll up into its parent's. */
function unitsOf(tops) {
  const units = [];
  const walk = (c, root = false) => {
    let pool = [...(direct.get(c.id) ?? [])];
    for (const k of kids.get(c.id) ?? []) pool.push(...walk(k));
    if (pool.length < MIN && !root) return pool; // too few: they go up to the parent topic
    pool.sort((a, b) => arLen(a) - arLen(b));
    const parts = Math.ceil(pool.length / MAX);
    for (let p = 0; p < parts; p++) {
      const ids = pool.slice(Math.floor((p * pool.length) / parts), Math.floor(((p + 1) * pool.length) / parts));
      units.push({ cat: c.id, part: parts > 1 ? p + 1 : 0, ids });
    }
    return [];
  };
  for (const t of tops) walk(cats.find((c) => c.id === t), true);
  return units;
}

/** A hadith's fields in one language: the Arabic file holds the Arabic text, its intro and word meanings; the other
 *  languages only what the encyclopedia translated (the app falls back to English, then Arabic, per hadith). */
function itemOf(id, l) {
  const a = ar[id];
  const h = l === 'ar' ? a : raws[l]?.hadiths?.[id];
  if (!h || !clean(h.hadeeth)) return null;
  const it = { t: clean(h.hadeeth), s: clean(h.attribution), ti: clean(h.title), n: clean(h.hadeeth_intro) };
  // Not graded sahih (An-Nawawi's hasan ones): the grade goes with it, as the encyclopedia words it in this language.
  if (!/صحيح|متفق/.test(clean(a.grade_ar || a.grade))) it.g = clean(h.grade) || clean(a.grade);
  const e = clean(h.explanation); if (e) it.e = e;
  const hs = list(h.hints); if (hs.length) it.h = hs;
  if (l === 'ar') { const w = (a.words_meanings ?? []).map((x) => [clean(x.word), clean(x.meaning)]).filter((x) => x[0] && x[1]); if (w.length) it.w = w; }
  return it;
}

/** One topic course: its units (from categories, plus named units first), levels by length, files per language. */
function hadithCourse(name, tops, extra = []) {
  const units = unitsOf(tops);
  const all = [...extra.map((x) => ({ ...x, named: true })), ...units];
  const LV = Math.max(1, Math.min(LEVELS, Math.round(all.length / 3)));
  // Levels: shortest texts first; named units keep their own order and level.
  const median = (u) => { const v = u.ids.map(arLen).sort((x, y) => x - y); return v[v.length >> 1]; };
  const byEase = units.map((u, i) => ({ i, m: median(u) })).sort((x, y) => x.m - y.m);
  byEase.forEach((x, r) => { units[x.i].level = Math.floor((r * LV) / Math.max(1, units.length)); });
  all.forEach((u, i) => { if (!u.named) u.id = `u${i + 1}`; if (u.named) u.level = Math.min(u.level ?? 0, LV - 1); });
  for (const l of LANGS) {
    const levels = Array.from({ length: LV }, () => ({ units: [] }));
    for (const u of all) {
      const t = u.named ? u.title(l) : catTitle.get(l).get(u.cat) || catTitle.get('en').get(u.cat) || catTitle.get('ar').get(u.cat);
      levels[u.level].units.push({ id: u.id, t, p: (u.named ? u.p : u.part) || undefined, ids: u.ids.map(Number) });
      const items = {};
      for (const id of u.ids) { const it = (u.item ?? itemOf)(id, l); if (it) { const k = HOOKS[id]?.[l]; items[id] = k ? { ...it, k } : it; } }
      if (Object.keys(items).length) write(`${OUT}/${name}/${l}/${u.id}.json`, { items });
    }
    write(`${OUT}/${name}/${l}.json`, { levels: levels.filter((x) => x.units.length), src: 'HadeethEnc.com' });
  }
  console.log(name, 'units', all.length, 'hadiths', all.reduce((n, u) => n + u.ids.length, 0), 'levels', LV);
  return all.length;
}

// Names the encyclopedia has no category for (one per interface language).
const NAMES = JSON.parse(readFileSync('scripts/courses/names.json', 'utf8'));
const named = (k, l) => NAMES[k][l] ?? NAMES[k].en;

// An-Nawawi's Forty (scripts/courses/arbain.json; the hasan ones once their translations are in extra.json.gz), in his
// order, two a unit or a long one alone (scripts/courses/arbain-split.mjs); p = the first hadith's number.
const arbainList = JSON.parse(readFileSync('scripts/courses/arbain.json', 'utf8')).map
  .filter(([, id]) => clean(ar[id]?.hadeeth) && clean(enRaw.hadiths[id]?.hadeeth) && /صحيح|متفق|حسن/.test(clean(ar[id].grade_ar || ar[id].grade)));
const arbainUnits = arbainSplit(arbainList, (id) => clean(ar[id]?.hadeeth)).map((u) => ({
  ...u, p: u.n[0],
  title: (l) => named('arbain', l), // shown as "Hadith n" (unitTitle in courseRun.ts)
}));
// Morning and evening adhkar: Hisn al-Muslim's chapter as the app holds it (public/data/adhkar.json), Arabic + English
// only (other languages show the English, marked). Ids 900001… so they never meet a HadeethEnc id.
const adhkar = JSON.parse(readFileSync('public/data/adhkar.json', 'utf8')).items;
// The encyclopedia's hadith about a dhikr, where it has one (checked by hand: the hadith names this very dhikr; for Ayat
// al-Kursi its hadith after the prayers, as Al-Hakim's morning one is not in it), then scripts/courses/adhkar-virtues.json
// (sunnah.com's, sahih / hasan only). Al-Hakim's, Ahmad's and At-Tabarani's are in neither: those show their reference only.
const VIRTUE_MORE = JSON.parse(readFileSync('scripts/courses/adhkar-virtues.json', 'utf8'));
const VIRTUE = { kursi: 10950, baqarah: 6274, ikhlas: 6082, falaq: 6082, nas: 6082, h3: 3008, h5: 5503, h10: 5485, h11: 3006, h12: 6093, h13: 65906, h17: 5516, h18: 5517, h19: 65905, h20: 5508, h22: 4809 };
const adhkarItem = (id, l) => {
  const x = adhkar[id - 900001];
  const d = { c: x.count, w: x.when, ...(x.quran ? { q: [x.quran.s, x.quran.a, x.quran.b] } : {}) };
  const h = VIRTUE[x.id] ? itemOf(VIRTUE[x.id], l) : VIRTUE_MORE[x.id]?.[l] && { ti: '', ...VIRTUE_MORE[x.id][l] };
  const v = h ? { t: h.t, s: h.s, ti: h.ti, ...(h.g ? { g: h.g } : {}) } : undefined;
  if (l === 'ar') return { t: x.ar, s: x.refAr || x.ref, ti: '', n: '', d, ...(v ? { v } : {}) };
  return l === 'en' ? { t: x.en, s: x.ref, ti: '', n: '', d, ...(v ? { v } : {}) } : null;
};
// Owner 2026-12-12: only sahih and hasan hadiths in any course. These four Abu Dawud adhkar are graded weak by
// sunnah.com (Al-Albani: 5069, 5073, 5084 da'if, 5081 mawdu'), so the course leaves them out. Ids keep their place.
const WEAK_ADHKAR = new Set(['h6', 'h7', 'h9', 'h15']);
const adhkarIds = adhkar.map((_, k) => 900001 + k).filter((id) => !WEAK_ADHKAR.has(adhkar[id - 900001].id));
const adhkarUnits = [0, 1].map((k) => ({
  id: `m${k + 1}`, level: 0, p: k + 1, ids: adhkarIds.slice(Math.floor((k * adhkarIds.length) / 2), Math.floor(((k + 1) * adhkarIds.length) / 2)),
  title: (l) => named('adhkarUnit', l), item: adhkarItem,
}));

// The topic courses (owner 2026-12-02: a course per topic, each with its own locked path). `cats` = HadeethEnc
// categories; the name is the first category's title in each language (or NAMES), the rest make the subtitle.
const TOPICS = [
  { id: 'arbain', fam: 'hadith', cats: [], extra: arbainUnits, name: 'arbain' },
  { id: 'adhkar', fam: 'hadith', cats: ['268'], extra: adhkarUnits, name: 'adhkar' },
  { id: 'adab', fam: 'hadith', cats: ['267', '266'] },
  { id: 'heart', fam: 'hadith', cats: ['269'] },
  { id: 'virtues', fam: 'hadith', cats: ['265', '1', '2'] },
  { id: 'dawah', fam: 'hadith', cats: ['6'] },
  { id: 'aqidah', fam: 'deen', cats: ['3'] },
  { id: 'taharah', fam: 'deen', cats: ['133'] },
  { id: 'salah', fam: 'deen', cats: ['134'] },
  { id: 'siyam', fam: 'deen', cats: ['137'] },
  { id: 'zakah', fam: 'deen', cats: ['136', '138', '135'] },
  { id: 'family', fam: 'deen', cats: ['124', '126', '125'] },
  { id: 'muamalat', fam: 'deen', cats: ['122', '123', '127', '128', '129', '132', '139'] },
  { id: 'seerah', fam: 'deen', cats: ['7'] },
];
const index = Object.fromEntries(LANGS.map((l) => [l, []]));
for (const tp of TOPICS) {
  const n = hadithCourse(tp.id, tp.cats, tp.extra ?? []);
  for (const l of LANGS) {
    const titles = tp.cats.map((c) => catTitle.get(l).get(c) || catTitle.get('en').get(c));
    const name = tp.name ? named(tp.name, l) : titles[0];
    const sub = (tp.name ? titles : titles.slice(1)).join(' · ');
    index[l].push({ id: tp.id, fam: tp.fam, name, sub, units: n });
  }
}
for (const l of LANGS) write(`${OUT}/index/${l}.json`, { courses: index[l] });

// ---------- Quran-based courses (the app's own text: nothing to download but the map) ----------
const meta = JSON.parse(readFileSync('public/data/meta.json', 'utf8'));
const quran = JSON.parse(readFileSync('public/data/quran-uthmani.json', 'utf8')).surahs;
/** Display words of an ayah (as src/engine/words.ts), without the ayah-number glyph. */
const wordsOf = (text) => text.split(' ').filter(Boolean).filter((w) => !/^[٠-٩]+$/.test(w));

// Understand: the whole Quran, Al-Fatiha first, then from An-Nas back to Al-Baqarah (short surahs first, as hifz).
{
  const order = [1, ...Array.from({ length: 113 }, (_, k) => 114 - k)];
  const units = [];
  let cur = null;
  for (const s of order) {
    const n = meta[s - 1].ayahs;
    if (n > 21) { // a long surah in parts of about 15 ayat
      if (cur) { units.push(cur); cur = null; }
      const parts = Math.ceil(n / 15);
      for (let p = 0; p < parts; p++) units.push({ r: [[s, Math.floor((p * n) / parts) + 1, Math.floor(((p + 1) * n) / parts)]] });
      continue;
    }
    if (cur && cur.size + n > 21) { units.push(cur); cur = null; }
    cur ??= { r: [], size: 0 };
    cur.r.push([s, 1, n]); cur.size += n;
    // Al-Fatiha is a unit of its own: its lessons come from its lesson sheet (src/data/quranSheets.ts, Marwan 14 Dec)
    if (cur.size >= 10 || s === 1) { units.push(cur); cur = null; }
  }
  if (cur) units.push(cur);
  const per = Math.ceil(units.length / LEVELS);
  const levels = Array.from({ length: LEVELS }, (_, k) => ({ units: units.slice(k * per, (k + 1) * per).map((u, i) => ({ id: `u${k * per + i + 1}`, r: u.r.map((x) => x) })) }));
  write(`${OUT}/understand/map.json`, { levels, src: 'quran' });
  console.log('understand units', units.length);
}

// Arabic: level 1 the letters (7 units of 4), levels 2–5 the 1,500 most frequent words of the Quran (exact forms), 15 a unit.
{
  const letters = 'ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي'.split(' ');
  const l1 = Array.from({ length: 7 }, (_, k) => ({ id: `u${k + 1}`, l: letters.slice(k * 4, k * 4 + 4) }));
  const freq = new Map();
  quran.forEach((ayat, si) => ayat.forEach((text, ai) => wordsOf(text).forEach((w, wi) => {
    const f = freq.get(w); if (f) f.c++; else freq.set(w, { c: 1, r: [si + 1, ai + 1, wi] });
  })));
  // Words of one or two letters are mostly particles joined to others; the start of the list is the commonest words.
  const top = [...freq.entries()].filter(([w]) => w.replace(/[^ء-يٱ]/g, '').length >= 2).sort((a, b) => b[1].c - a[1].c).slice(0, 1500);
  const vocab = Array.from({ length: 100 }, (_, k) => ({ id: `u${8 + k}`, w: top.slice(k * 15, k * 15 + 15).map(([w, f]) => [w, ...f.r, f.c]) }));
  const levels = [{ units: l1 }, ...Array.from({ length: 4 }, (_, k) => ({ units: vocab.slice(k * 25, k * 25 + 25) }))];
  write(`${OUT}/arabic/map.json`, { levels, src: 'quran' });
  console.log('arabic units', l1.length + vocab.length, 'top word', top[0][0], top[0][1].c);
}
