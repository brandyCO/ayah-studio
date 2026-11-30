// Turns the raw HadeethEnc download (scripts/fetch-hadith.mjs → branch hadith-raw) into the app's hadith data
// (src/data/hadith.ts). Usage: node scripts/make-hadith.mjs RAW_DIR
//   public/data/hadith/index.json        { langs: { ourCode: count }, src: { ourCode: theirCode }, grades, built }
//   public/data/hadith/{code}.json       { n: [[id, text, source], …] }  short enough to show whole in a notification
//   public/data/hadith/{code}/d{k}.json  { id: { t, a, s, g, e?, h?, ti? } }, k = id % 32: every authentic hadith
// Rules: only hadiths whose Arabic grade is exactly authentic (GRADES below), text copied as given (only line ends and
// outer spaces normalised; never cut, never reworded). A translation is used only for a hadith the Arabic record grades
// authentic. A notification hadith fits whole: ≤ NOTE_MAX characters of text (CJK ≤ NOTE_MAX_CJK).
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join } from 'node:path';

const RAW = process.argv[2];
if (!RAW || !existsSync(join(RAW, 'ar.json.gz'))) { console.error('usage: node scripts/make-hadith.mjs RAW_DIR (with ar.json.gz)'); process.exit(2); }
const OUT = 'public/data/hadith';
const CHUNKS = 32;
const NOTE_MAX = 300;
const NOTE_MAX_CJK = 130;
/** Arabic grades taken as authentic (صحيح). Graded "hasan" or weaker are left out. */
const GRADES = new Set(['صحيح', 'متفق عليه']);
const OURS = new Set(['en', 'ar', 'ur', 'id', 'bn', 'tr', 'fa', 'fr', 'ms', 'hi', 'ru', 'es', 'de', 'pt', 'sw', 'ha', 'so', 'ps',
  'uz', 'az', 'bs', 'sq', 'ckb', 'ta', 'ml', 'zh', 'it', 'nl', 'ja', 'ko']);

const read = (f) => JSON.parse(gunzipSync(readFileSync(join(RAW, f))).toString('utf8'));
const clean = (s) => (typeof s === 'string' ? s.replace(/\r\n?/g, '\n').replace(/[ \t]+\n/g, '\n').trim() : '');
const list = (v) => (Array.isArray(v) ? v.map(clean).filter(Boolean) : []);
const gradeOf = (h) => clean(h.grade_ar || h.grade);

const ar = read('ar.json.gz').hadiths;
const grades = {};
for (const h of Object.values(ar)) { const g = gradeOf(h); grades[g] = (grades[g] || 0) + 1; }
const ok = new Set(Object.keys(ar).filter((id) => GRADES.has(gradeOf(ar[id]))));
console.log('arabic', Object.keys(ar).length, 'authentic', ok.size, JSON.stringify(grades));

// Their language codes → ours (Kurdish: Sorani in Arabic script = ckb).
const langsRaw = JSON.parse(readFileSync(join(RAW, 'languages.json'), 'utf8'));
const ourCode = (c) => (OURS.has(c) ? c : c.startsWith('ku') ? 'ckb' : null);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const index = { langs: {}, src: {}, grades: [...GRADES], built: new Date().toISOString().slice(0, 10) };
const files = readdirSync(RAW).filter((f) => f.endsWith('.json.gz'));
for (const f of files) {
  const theirs = f.replace('.json.gz', '');
  const code = ourCode(theirs);
  if (!code || (index.src[code] && code !== theirs)) continue;
  const recs = theirs === 'ar' ? ar : read(f).hadiths;
  const cjk = ['zh', 'ja', 'ko'].includes(code);
  const notes = [];
  const chunks = Array.from({ length: CHUNKS }, () => ({}));
  for (const id of Object.keys(recs).sort((a, b) => a - b)) {
    if (!ok.has(id)) continue;
    const h = recs[id];
    const t = clean(h.hadeeth);
    const a = clean(ar[id].hadeeth);
    const s = clean(h.attribution);
    if (!t || !s) continue;
    const rec = { t, a: theirs === 'ar' ? undefined : a, s, g: clean(h.grade) };
    const e = clean(h.explanation);
    if (e) rec.e = e;
    const hs = list(h.hints);
    if (hs.length) rec.h = hs;
    const ti = clean(h.title);
    if (ti) rec.ti = ti;
    chunks[Number(id) % CHUNKS][id] = rec;
    if (t.length <= (cjk ? NOTE_MAX_CJK : NOTE_MAX) && !t.includes('\n')) notes.push([Number(id), t, s]);
  }
  const total = chunks.reduce((n, c) => n + Object.keys(c).length, 0);
  if (!total) continue;
  mkdirSync(join(OUT, code), { recursive: true });
  chunks.forEach((c, k) => writeFileSync(join(OUT, code, `d${k}.json`), JSON.stringify(c)));
  writeFileSync(join(OUT, `${code}.json`), JSON.stringify({ n: notes }));
  index.langs[code] = notes.length;
  index.src[code] = theirs;
  console.log(code, `(${theirs})`, 'authentic', total, 'in notifications', notes.length,
    langsRaw.find?.((l) => l.code === theirs)?.native ?? '');
}
writeFileSync(join(OUT, 'index.json'), JSON.stringify(index));
const missing = [...OURS].filter((c) => !index.langs[c]);
console.log('languages', Object.keys(index.langs).length, 'missing', missing.join(' ') || 'none');
