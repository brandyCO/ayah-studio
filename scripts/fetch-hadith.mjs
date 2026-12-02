// Downloads HadeethEnc (the Encyclopedia of Translated Prophetic Hadiths, hadeethenc.com) for the app's languages:
// every hadith in Arabic (with its grade), then, for the hadiths graded authentic there, each translation in our
// interface languages (text, attribution, grade, explanation, lessons). Raw, unchanged: one gzipped JSON per
// language in OUT (default hadith-raw/), plus the site's own terms pages, for scripts/make-hadith.mjs.
// Run on GitHub (align.yml, scan = hadith): the cloud build container cannot reach the site.
import { mkdirSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const API = 'https://hadeethenc.com/api/v1';
const OUT = process.env.OUT || 'hadith-raw';
const OURS = ['en', 'ar', 'ur', 'id', 'bn', 'tr', 'fa', 'fr', 'ms', 'hi', 'ru', 'es', 'de', 'pt', 'sw', 'ha', 'so', 'ps',
  'uz', 'az', 'bs', 'sq', 'ku', 'ckb', 'ta', 'ml', 'zh', 'it', 'nl', 'ja', 'ko'];
mkdirSync(OUT, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(path, text = false) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(path.startsWith('http') ? path : API + path, { headers: { 'user-agent': 'ayah-studio-data' } });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error(`${r.status} ${path}`);
      return text ? await r.text() : await r.json();
    } catch (e) {
      if (i >= 5) { console.log('give up', path, e.message); return null; }
      await sleep(1000 * 2 ** i);
    }
  }
}
async function pool(items, n, fn) {
  let k = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (k < items.length) { const i = k++; await fn(items[i], i); } }));
}

// Every hadith id a language has, through its categories (the list endpoint only returns translated ones).
async function idsOf(lang) {
  const cats = (await get(`/categories/list/?language=${lang}`)) || [];
  const ids = new Set();
  await pool(cats, 4, async (c) => {
    for (let page = 1; ; page++) {
      const r = await get(`/hadeeths/list/?language=${lang}&category_id=${c.id}&page=${page}&per_page=100`);
      for (const h of r?.data || []) ids.add(String(h.id));
      const last = Number(r?.meta?.last_page || 1);
      if (!r || page >= last) break;
    }
  });
  return { cats, ids: [...ids] };
}

// IDS=1,2,3: only these hadiths, in Arabic and every one of our languages that has them, whatever their grade
// (the hasan ones of the Arba'in an-Nawawi course), into OUT/extra.json.gz = {lang: {id: hadith}}.
if (process.env.IDS) {
  const ids = process.env.IDS.split(',').map((x) => x.trim()).filter(Boolean);
  const all = (await get('/languages')) || [];
  const codes = all.map((l) => l.code).filter((c) => c === 'ar' || OURS.includes(c) || c.startsWith('ku'));
  const out = {};
  for (const lang of codes) {
    out[lang] = {};
    await pool(ids, 4, async (id) => { const h = await get(`/hadeeths/one/?language=${lang}&id=${id}`); if (h?.hadeeth || h?.title) out[lang][id] = h; });
    console.log(lang, Object.keys(out[lang]).length, 'of', ids.length);
  }
  writeFileSync(`${OUT}/extra.json.gz`, gzipSync(JSON.stringify(out)));
  process.exit(0);
}

const langs = (await get('/languages')) || [];
writeFileSync(`${OUT}/languages.json`, JSON.stringify(langs, null, 1));
console.log('languages:', langs.map((l) => l.code).join(' '));
const codes = langs.map((l) => l.code).filter((c) => OURS.includes(c) || c.startsWith('ku'));
if (!codes.includes('ar')) codes.unshift('ar');

// Arabic first: every hadith with its grade.
const ar = await idsOf('ar');
const arabic = {};
await pool(ar.ids, 8, async (id) => { const h = await get(`/hadeeths/one/?language=ar&id=${id}`); if (h) arabic[id] = h; });
writeFileSync(`${OUT}/ar.json.gz`, gzipSync(JSON.stringify({ cats: ar.cats, hadiths: arabic })));
const grades = {};
for (const h of Object.values(arabic)) grades[h.grade] = (grades[h.grade] || 0) + 1;
console.log('arabic', Object.keys(arabic).length, 'grades', JSON.stringify(grades));
const authentic = new Set(Object.keys(arabic).filter((id) => /صحيح/.test(arabic[id].grade || '')));
console.log('authentic', authentic.size);

const counts = { ar: Object.keys(arabic).length };
for (const lang of codes.filter((c) => c !== 'ar')) {
  const l = await idsOf(lang);
  const want = l.ids.filter((id) => authentic.has(id));
  const out = {};
  await pool(want, 8, async (id) => { const h = await get(`/hadeeths/one/?language=${lang}&id=${id}`); if (h) out[id] = h; });
  writeFileSync(`${OUT}/${lang}.json.gz`, gzipSync(JSON.stringify({ cats: l.cats, all: l.ids.length, hadiths: out })));
  counts[lang] = Object.keys(out).length;
  console.log(lang, 'translated', l.ids.length, 'authentic fetched', counts[lang]);
}
writeFileSync(`${OUT}/counts.json`, JSON.stringify(counts, null, 1));

// The site's own words on using its content (read before shipping).
for (const [name, url] of [['about-en', 'https://hadeethenc.com/en/home/about'], ['about-ar', 'https://hadeethenc.com/ar/home/about'],
  ['terms-en', 'https://hadeethenc.com/en/home/terms'], ['home-en', 'https://hadeethenc.com/en/home'],
  ['api-docs', 'https://hadeethenc.com/api/v1/'], ['api-home', 'https://hadeethenc.com/en/home/api']]) {
  const t = await get(url, true);
  if (t) writeFileSync(`${OUT}/site-${name}.html`, t);
}
