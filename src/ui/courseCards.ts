// The questions of a course lesson, made from sourced items only (courseLesson.ts plays them). A question never alters
// a text: Quran and hadith words are split only at their spaces; wrong choices are real words, meanings, titles or
// lessons of other items, never invented ones. Each item has its own makers; a lesson's round decides which.
import { ACTS, scene } from './actPics';
import { sceneEl } from './courseScenes';
import { courseOpts, translit } from '../data/courseOpts';
import type { Hadith } from '../data/courses';
import { ct } from '../i18n/course';
import { h, haptic } from './dom';
import { castFor, castName, type CastId } from './courseCast';
import { chatOf } from '../data/hadithChat';
import { chatCount, chatScript } from '../data/chatItOut';
import { storyOf } from '../data/storyTime';
import { scenarioOf } from '../data/courseScenarios';
import { mythsOf } from '../data/courseMyths';
import type { Steps } from '../data/courseSteps';
import { sayChat, sayText } from '../data/courseVoice';
import { keyLine } from '../data/hadithCards';
import { lang } from '../i18n';

/** pic: a picture answer (a whole <svg>), shown as a tile; `label` is then only read out (screen readers, the answer line) */
export interface Opt { label: string; ar?: boolean; pic?: string; /** for a wrong pick: what it really is, from the same sourced data (a word = its meaning) */ note?: string }
/** What a card shows, as data: the web draws it as elements (`vDom`), the phone as its own views (native/courseLessonNative). */
export type V =
  | { t: 'box'; cls: string; kids: V[] }         // cc-hadith, cc-ayah, cc-word, cc-quote, cc-listen, '' (a plain group)
  | { t: 'kicker'; s: string }
  | { t: 'steps'; rows: { t: string; fard: boolean; src: string; note?: string }[] } // an act of worship's steps, each tagged Fard or Sunnah (spec 9)
  | { t: 'lead'; s: string }                        // a card's headline (a hadith's promise, in the source's words)
  | { t: 'coach'; s: string }                       // the user's own character saying a line (a speech bubble)
  | { t: 'scene'; id: string }                    // a living picture (courseScenes.ts: a hadith's opening / ending scene)
  | { t: 'cast'; id: string; name: string; s: string } // one of the lesson cast (courseCast.ts) saying a line, name above
  | { t: 'ar'; s: string; size?: 'block' | 'mid' | 'big' | 'huge'; quran?: boolean; gl?: (string | null)[] } // Arabic as written (never cut); gl: a meaning per word (split at spaces), tapped to show
  | { t: 'tr'; s: string; dir?: string; sm?: boolean } // sm: a meaning under the Arabic (smaller, muted)
  | { t: 'gloss'; s: string }
  | { t: 'small'; s: string }                       // a reference or a source line
  /** say it along (spec 2): tap the ring each time it is said; `n` taps here, the book's count `of` */
  | { t: 'counter'; n: number; of: number; s: string; q: boolean; play?: () => void }
  | { t: 'tiles'; items: [string, string | null][]; /** test yourself: a switch hides the meanings (and `tr`), a tap shows one */ test?: string; tr?: string; dir?: string } // Arabic word + its meaning (null: no meaning line)
  | { t: 'play'; play: () => void }
  | { t: 'h3'; s: string }                          // a section heading (Guidebook)
  | { t: 'fold'; title: string; kids: V[]; ar?: V[] }  // `ar`: the same in Arabic, behind two tiny AR / EN switches          // a section opened by a tap (Guidebook's hadiths)
  | { t: 'list'; items: string[] }                   // a bulleted list (a hadith's lessons)
  | { t: 'words'; items: [string, string, string][] } // Guidebook word cards: Arabic, meaning, small line
  | { t: 'chat'; lines: [0 | 1, string][]; ar?: boolean; /** tap the other person's bubble to hear it (Voice A) */ say?: (t: string) => void } // complete the chat: 0 the other person, 1 the learner; an empty line is the gap
  /** a hadith as the chat its own words make (Marwan 12 Dec): 0 the Prophet ﷺ, 1 the one he spoke with, 2 a speaker the
   *  source does not name (middle), 3 the narration between; an empty bubble is the one to find */
  | { t: 'hchat'; head?: string; rows: [0 | 1 | 2 | 3, string][]; ar?: boolean; /** a new hadith met one line at a time: Continue shows the next (rule 8, Marwan 22 Dec: no wall of blocks) */ step?: boolean; /** the row holding the hadith's key line (its title in the source), starred */ key?: number; /** tap a bubble to hear it again (Voice A, that bubble's words only) */ say?: (t: string) => Promise<unknown> }
  | { t: 'flips'; items: [string, string][] } // a list hadith's parts as cards: the Arabic, turned by a tap to its meaning
  /** the hadith method's pictures of a meaning: numbered steps (core meaning) or boxes joined by arrows (the hadith map) */
  | { t: 'flow'; items: string[]; arrows?: boolean; title?: string; /** the map draws itself: boxes shown so far (set by the lesson, ~1 s each); undefined = all */ drawn?: number }
/** hook: a guess before the teaching (never a mistake); why: a line shown after a wrong answer; auto: played when it shows */
export type Card = CardBase & { hook?: boolean; /** asked right after its teaching, kept in place (never shuffled away) */ inl?: boolean; why?: string; /** a Hard question (asked at the hardest round): extra Light when right */ hard?: boolean; auto?: () => void; /** played once the answer is checked (Voice A: the whole line, words in order) */ after?: () => void; /** a speaking card (read kind): the Arabic to say aloud, followed by the phone's recogniser */ speak?: string; speakQ?: boolean;
  /** a reflection: any pick is right, nothing counted */ reflect?: boolean; /** Chat it out: each reply's reaction, then the hadith's line */ chatOut?: { ar: boolean; who: string; open: string[]; re: string[][]; good: number[]; line: { ar: string; tr: string; src: string }; lang?: string; id?: string; say?: boolean }; /** a memory card's line of its hadith */ ln?: number; /** a memory card's step (how much it hides) */ lv?: number; /** its format, for the model and the pooled answers */ fmt?: string;
  /** "When will you use this?": any pick is right; it sets a reminder with this line (the item in the source's words) */ use?: string;
  /** a say-it-along card: Continue waits for this many taps */ count?: number;
  /** spot it on the real page (the phone's page view): the page, each option's word key "s:a:pos", the range's ayat, and the body to show beside the page (the text itself is the page) */ spot?: { p: number; keys: string[]; s: number; a0: number; a1: number; alt: V[] };
  /** page map (spec 19): the mushaf page's 15 rows (h header, b basmala, t text); the options are its rows */ page?: { p: number; rows: ('h' | 'b' | 't')[] };
  /** the first wrong try costs nothing (no lamp, not counted); the card comes back with its hint (spec 9: steps) */ free?: boolean;
  /** myth or fact (spec 10): the stamp and the hadith's own words that settle it, shown after any answer (`say`: its heading, default "What the hadith says") */ cite?: { myth: boolean; q: string; ar: boolean; src: string; say?: string; /** the stamp's own word (a story's: Hadith) instead of Myth / Fact */ stamp?: string };
  /** lesson sheets (Understand the Quran, Marwan 14 Dec): the why shown after a right answer too; no lamp lost on a miss;
   *  a miss on the Quran's own words shown calmly ("Here's how it goes", never red); other picks that are also right
   *  (a scenario's good answer); Try it today's line (asked about the next day); the next-day "Did you try it?" */
  /** "Did you do it?" about the plan made for this hadith (its number) */ lived?: number;
  whyAll?: boolean; noLamp?: boolean; calm?: boolean; alsoOk?: number[]; tryLine?: { en: string; ar: string }; tried?: boolean;
  /** a scenario (spec 11): the cast friend who asked, and their reaction to a right / a wrong pick */ scene?: { id: string; who: string; re: [string, string] };
  /** the hadith method: "Already know it by heart?" (its quick recall, played on yes); a card of that recall; a "when…
   *  then I will…" plan (any pick is kept as Try it today) */ know?: Card[]; kt?: boolean; plans?: boolean;
  /** Quick question: one tap to wake attention, never graded */ quick?: boolean;
  /** a due review from another unit (its id): its line is not this lesson's */ from?: string };
type CardBase =
  | { k: 'read'; key: string; view: V[]; item: number }
  | { k: 'choice'; key: string; prompt: string; body?: V[]; opts: Opt[]; right: number; item: number }
  | { k: 'order'; key: string; prompt: string; body?: V[]; pieces: string[]; ar: boolean; item: number; extra?: string[]; dir?: string } // extra: tiles that belong to no answer (a word bank)
  | { k: 'match'; key: string; prompt: string; pairs: [Opt, Opt][]; item: number }
  /** typed: what is heard (Arabic) or a meaning (the learner's language); any of `answers` counts, close spellings too */
  | { k: 'type'; key: string; prompt: string; body?: V[]; answers: string[]; ar: boolean; item: number }
  /** a letter traced with a finger over its shape */
  | { k: 'trace'; key: string; prompt: string; letter: string; item: number }
  /** this or that, swiped (spec 6 upgrade): lessons one at a time, each sent to "this hadith" or "another one"; a run of rights builds a combo */
  | { k: 'sort'; key: string; prompt: string; body?: V[]; items: { s: string; mine: boolean }[]; item: number; /** the two sides' names (default: this hadith / another one) */ sides?: [string, string] };

const box = (cls: string, ...kids: (V | null | false | '')[]): V => ({ t: 'box', cls, kids: kids.filter(Boolean) as V[] });
const ar = (s: string, size: 'block' | 'mid' | 'big' | 'huge' | undefined, quran = false): V => ({ t: 'ar', s, size, quran });
const small = (s: string): V => ({ t: 'small', s });
/** Arabic with a meaning for its words (tap one); only words that have one are marked. */
const arG = (s: string, size: 'block' | 'mid' | 'big' | 'huge' | undefined, quran: boolean, gl: (string | null | undefined)[]): V =>
  ({ t: 'ar', s, size, quran, gl: gl.some(Boolean) ? s.split(' ').map((_, k) => gl[k] || null) : undefined });

// ---------- typed answers and tracing ----------
/** Enough of a letter's shape covered by the finger (and little drawn outside it) to count. */
export const TRACE_OK = 0.55;
/** Letters only: Arabic without its marks and with alif / hamza / ya / ta marbuta folded; other scripts lower case,
 *  without accents and punctuation. */
export function fold(s: string, ar: boolean): string {
  if (ar) return s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[ؤئ]/g, 'ء').replace(/[^\u0621-\u064A]/g, '');
  return s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}
function dist(a: string, b: string): number {
  const d = Array.from({ length: b.length + 1 }, (_, k) => k);
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0]; d[0] = i;
    for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; }
  }
  return d[b.length];
}
/** A typed answer: the same letters as one of the answers (Arabic: the letters, marks never asked); in the learner's
 *  language a slip of about one letter in seven, and "the" / "a" / "to" around it, are forgiven. */
export function typedOk(v: string, answers: string[], ar: boolean): boolean {
  const STOP = /^(the|a|an|to|of)\s+|\s+(the|a|an)$/g;
  const f = (x: string) => fold(x, ar).replace(ar ? /$^/ : STOP, '').trim();
  const got = f(v);
  if (!got) return false;
  return answers.some((a) => {
    const w = f(a);
    if (!w) return false;
    if (ar) return got === w;
    return got === w || dist(got, w) <= Math.max(1, Math.floor(w.length / 7));
  });
}

// ---------- words met (Duolingo's dotted underline on a new word) ----------
const MET = 'courseWordsMet';
const bare = (w: string) => w.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[^\u0621-\u064A\u0671-\u06D3]/g, '');
let met: Set<string> | null = null;
const metSet = () => { if (!met) { try { met = new Set(JSON.parse(localStorage.getItem(MET) || '[]') as string[]); } catch { met = new Set(); } } return met; };
/** A word with a meaning not tapped or met before: drawn with a dotted line under it. */
export const isNewWord = (w: string) => !metSet().has(bare(w));
export function meetWord(w: string) {
  const m = metSet(), b = bare(w);
  if (!b || m.has(b)) return;
  m.add(b);
  try { localStorage.setItem(MET, JSON.stringify([...m].slice(-3000))); } catch { /* ignore */ }
}
/** The source's own word notes (HadeethEnc's gharib words) laid on the words of an Arabic text. */
function awGloss(text: string, aw: [string, string][] | undefined): (string | null)[] {
  const ws = text.split(' ').map(bare), out: (string | null)[] = ws.map(() => null);
  for (const [w, g] of aw ?? []) {
    const key = w.split(/\s+/).map(bare).filter(Boolean);
    if (!key.length) continue;
    for (let i = 0; i + key.length <= ws.length; i++) if (key.every((k, j) => ws[i + j] === k)) { for (let j = 0; j < key.length; j++) out[i + j] = g; break; }
  }
  return out;
}
/** A translation cut into word-bank tiles of one or two words (joined by spaces they give it back unchanged). */
function tilesOf(t: string): string[] | null {
  const ws = words(t);
  if (ws.length < 3 || ws.length > 16) return null;
  const per = ws.length <= 7 ? 1 : 2;
  const out: string[] = [];
  for (let k = 0; k < ws.length; k += per) out.push(ws.slice(k, k + per).join(' '));
  return out;
}
/** A word-bank card: the meaning built from tiles, with two tiles from another item's meaning that belong to none. */
function bankCard(key: string, item: number, t: string, others: string[], body: V[], rnd: () => number, dir?: string): Card | null {
  const pieces = tilesOf(t);
  if (!pieces || new Set(pieces).size !== pieces.length) return null;
  const pool = shuffle(others.flatMap((o) => tilesOf(o) ?? []).filter((p) => !pieces.includes(p)), rnd);
  const extra = [...new Set(pool)].slice(0, 2);
  return { k: 'order', key, item, prompt: ct('c.qBank'), body, pieces, ar: false, extra, dir };
}
/** The text of a tile of an order card (its own pieces first, then the extras). */
export const pieceText = (c: Extract<Card, { k: 'order' }>, k: number) => (k < c.pieces.length ? c.pieces[k] : c.extra?.[k - c.pieces.length] ?? '');
const play = (f: () => void): V => ({ t: 'play', play: f });
/** The slow button beside a play button (the turtle): the same sound once at 0.7 speed. */
let slowNow = false;
export const slowing = () => slowNow;
export function playSlow(f: () => void) { slowNow = true; try { f(); } finally { slowNow = false; } }
/** The first sound a card's view plays (a teaching card plays it once by itself). */
export function firstPlay(vs: V[]): (() => void) | null {
  for (const v of vs) { if (v.t === 'play') return v.play; if (v.t === 'box') { const f = firstPlay(v.kids); if (f) return f; } }
  return null;
}
/** What this screen can do: the phone's kit has no drawing surface yet, so tracing is the web's only (native sets it). */
export const cardKit = { draw: true };
/** A Quran word's own recitation (Quran.com word by word; position = its place in the ayah, from 1). */
const wordAudio = (s: number, a: number, at: number) => `https://audio.qurancdn.com/wbw/${String(s).padStart(3, '0')}_${String(a).padStart(3, '0')}_${String(at + 1).padStart(3, '0')}.mp3`;
const ODD_WORDS = new Set(['2:181', '8:6', '13:37', '15:7', '27:20', '36:22', '37:130']);
let wordEl: HTMLAudioElement | null = null;
function playUrl(url: string) { try { wordEl?.pause(); wordEl = new Audio(url); if (slowNow) { wordEl.playbackRate = 0.7; wordEl.preservesPitch = true; } void wordEl.play().catch(() => {}); } catch { /* ignore */ } }

/** A card's view as page elements (the classes course.css styles). */
export function vDom(vs: V[]): HTMLElement {
  let folds = 0;
  const one = (v: V): Node => {
    switch (v.t) {
      case 'box': return h('div', { class: v.cls || undefined }, ...v.kids.map(one));
      case 'kicker': return h('p', { class: 'cc-kicker' }, v.s);
      case 'steps': return h('ol', { class: 'cc-steps' }, ...v.rows.map((r) => h('li', { class: r.fard ? 'fard' : 'sunnah' },
        h('span', { class: 'cc-step-t' }, r.t, ' ', h('b', { class: 'cc-tag' }, ct(r.fard ? 'c.fard' : 'c.sunnah'))),
        h('small', {}, r.src), r.note ? h('small', { class: 'cc-step-note' }, r.note) : '')));
      case 'lead': return h('p', { class: 'cc-lead' }, v.s);
      case 'coach': return coachEl(v.s, false);
      case 'cast': return castEl(v.id, v.name, v.s);
      case 'scene': { // the story plays once as the card comes in, then the picture keeps its small loops
        return h('div', { class: 'cc-scene', 'aria-hidden': 'true' }, sceneEl(v.id));
      }
      case 'ar': {
        const el = h('span', { class: `cc-ar${v.size ? ` cc-ar-${v.size}` : ''}${v.quran ? ' q' : ''}`, lang: 'ar', dir: 'rtl' });
        const tl = (n: Node) => courseOpts().translit ? h('span', { class: 'cc-arw' }, n, h('small', { class: 'cc-tl', dir: 'ltr' }, translit(v.s))) : n;
        if (!v.gl) { el.textContent = v.s; return tl(el); }
        const ws = v.s.split(' ');
        ws.forEach((w, k) => {
          const g = v.gl![k];
          if (k) el.append(' ');
          if (!g) { el.append(w); return; }
          const b = h('button', { class: `cc-w${isNewWord(w) ? ' new' : ''}`, type: 'button', lang: 'ar' }, w);
          b.onclick = () => wordTip(b, w, g);
          el.append(b);
        });
        return tl(el);
      }
      case 'tr': return h('p', { class: v.sm ? 'cc-tr cc-tr-sm' : 'cc-tr', dir: v.dir }, v.s);
      case 'gloss': return h('p', { class: 'cc-gloss', lang: 'en', dir: 'ltr' }, v.s);
      case 'small': return h('p', { class: 'cc-ref muted small' }, v.s);
      case 'counter': return h('div', { class: 'cc-counter-slot' }); // the lesson draws it (it holds the taps)
      case 'tiles': {
        const tiles = h('div', { class: 'cc-tiles', dir: 'rtl' }, ...v.items.map(([w, g]) =>
          h('span', { class: 'cc-tile', onclick: (e: Event) => { const t = e.currentTarget as HTMLElement; if (t.closest('.hid')) { haptic(); t.classList.toggle('peek'); } } },
            h('span', { class: 'cc-ar', lang: 'ar', dir: 'rtl' }, w), g == null ? '' : h('small', { dir: 'ltr', lang: 'en' }, g || '·'))));
        if (!v.test) return tiles;
        // test yourself (spec: hide meaning): the meanings go blank, a tap on a word or the line shows it
        const tr = v.tr ? h('p', { class: 'cc-tr cc-tr-hide', dir: v.dir, onclick: (e: Event) => { haptic(); (e.currentTarget as HTMLElement).classList.toggle('peek'); } }, v.tr) : '';
        const wrap = h('div', { class: 'cc-test' }, tiles, tr);
        const sw = h('button', { class: 'cc-hidebtn', type: 'button', 'aria-pressed': 'false', onclick: () => { haptic(); const on = wrap.classList.toggle('hid'); sw.setAttribute('aria-pressed', String(on)); sw.textContent = ct(on ? 'c.showMean' : 'c.hideMean'); wrap.querySelectorAll('.peek').forEach((e) => e.classList.remove('peek')); } }, ct('c.hideMean'));
        return h('div', {}, sw, wrap);
      }
      case 'play': return h('span', { class: 'cc-plays' }, h('button', { class: 'cc-play', type: 'button', 'aria-label': ct('c.play'), onclick: v.play }, h('span', { 'aria-hidden': 'true' }, '▶')),
        h('button', { class: 'cc-play slow', type: 'button', 'aria-label': ct('c.playSlow'), onclick: () => playSlow(v.play) }, h('span', { 'aria-hidden': 'true' }, '🐢')));
      case 'chat': return h('div', { class: 'cc-chat' }, ...v.lines.map(([who, t]) => h('p', { class: `cc-bub${who ? ' me' : ''}${t ? '' : ' gap'}${v.say && !who && t ? ' say' : ''}`, lang: v.ar ? 'ar' : undefined, dir: v.ar ? 'rtl' : undefined,
        onclick: v.say && !who && t ? () => v.say!(t) : undefined }, t || '…')));
      case 'flips': return h('div', { class: 'cc-flips', dir: 'rtl' }, ...v.items.map(([a, m], k) => {
        const b = !m ? h('button', { class: `cc-flip gap${a === '？' ? ' blank' : ''}`, type: 'button', disabled: true }) : h('button', { class: 'cc-flip', type: 'button', 'aria-pressed': 'false', onclick: () => { haptic(); const on = b.classList.toggle('on'); b.setAttribute('aria-pressed', String(on)); } },
          h('span', { class: 'cc-flip-n' }, String(k + 1)), h('span', { class: 'cc-flip-f', lang: 'ar', dir: 'rtl' }, a), h('span', { class: 'cc-flip-b', dir: 'auto' }, m));
        if (!m) b.append(h('span', { class: 'cc-flip-n' }, String(k + 1)), h('span', { class: 'cc-flip-f', lang: 'ar', dir: 'rtl' }, a));
        return b;
      }));
      case 'hchat': {
        const out: Node[] = v.head ? [h('p', { class: 'cc-hc-head' }, v.head)] : [];
        let last = -1;
        v.rows.forEach(([w, t], li) => {
          if (w === 3) { out.push(h('p', { class: 'cc-hc-nar' }, t)); last = -1; return; }
          if (w !== last && w < 2) out.push(h('p', { class: `cc-hc-who s${w}` }, ct(w === 0 ? 'c.prophet' : 'c.asker')));
          last = w;
          const key = li === v.key && !!t;
          if (key) out.push(h('p', { class: `cc-hc-key s${w}` }, `★ ${ct('c.keyLine')}`));
          const b = h('p', { class: `cc-hc-bub s${w}${t ? '' : ' gap'}${key ? ' key' : ''}${v.say && t ? ' say' : ''}`, lang: v.ar ? 'ar' : undefined, dir: v.ar ? 'rtl' : undefined,
            onclick: v.say && t ? () => { haptic(); b.classList.add('on'); void v.say!(t).finally(() => b.classList.remove('on')); } : undefined }, t || '…');
          out.push(b);
        });
        return h('div', { class: 'cc-hchat' }, ...out);
      }
      case 'h3': return h('h3', { class: 'gb-h' }, v.s);
      case 'fold': {
        const body = h('div', { class: 'gb-fold-b' }, ...v.kids.map(one));
        let sw: HTMLElement | string = '';
        if (v.ar) {
          const mine = v.kids, ara = v.ar;
          const b = (lab: string, on: boolean, kids: V[]) => {
            const e = h('button', { class: `gb-lang${on ? ' on' : ''}`, type: 'button', lang: lab === 'AR' ? 'ar' : undefined }, lab);
            e.onclick = () => { haptic(); body.replaceChildren(...kids.map(one)); sw && (sw as HTMLElement).querySelectorAll('.gb-lang').forEach((x) => x.classList.toggle('on', x === e)); };
            return e;
          };
          sw = h('div', { class: 'gb-langs' }, b('AR', false, ara), b(uiCode(), true, mine));
        }
        return h('details', { class: 'gb-item' }, h('summary', {}, h('span', { class: 'gb-num' }, String(++folds)), h('span', { class: 'gb-sum-t' }, v.title), h('span', { class: 'gb-chev', 'aria-hidden': 'true' }, '▼')), sw, body);
      }
      case 'list': return h('ul', { class: 'gb-wis' }, ...v.items.map((w) => h('li', {}, w)));
      case 'flow': return h('div', { class: `cc-flow${v.arrows ? ' map' : ''}` }, v.title ? h('b', { class: 'cc-flow-t' }, v.title) : null,
        ...v.items.flatMap((w, k) => [k && v.arrows ? h('i', { class: 'cc-flow-a', 'aria-hidden': 'true', style: v.arrows ? `animation-delay:${k * 1000 - 300}ms` : undefined }, '↓') : null, h('div', { class: 'cc-flow-i', style: v.arrows ? `animation-delay:${k * 1000}ms` : undefined }, v.arrows ? null : h('span', {}, String(k + 1)), w)]).filter(Boolean) as HTMLElement[]);
      case 'words': return h('div', { class: 'gb-words' }, ...v.items.map(([a, m, sm]) => h('div', { class: 'gb-word' },
        h('span', { class: 'cc-ar cc-ar-big', lang: 'ar', dir: 'rtl' }, a), m ? h('span', {}, m) : '', sm ? h('small', { class: 'muted' }, sm) : '')));
    }
  };
  return vs.length === 1 && vs[0].t === 'box' ? one(vs[0]) as HTMLElement : h('div', {}, ...vs.map(one));
}
/** The user's character (or the default one) beside a speech bubble: Duolingo's way of asking. `cheer` after a right answer. */
export function coachEl(text: string, cheer: boolean): HTMLElement {
  const me = h('span', { class: 'cl-coach-me', 'aria-hidden': 'true' });
  void import('./figure').then(({ DEFAULT, figureSvg, parse }) => {
    let f = null; try { f = parse(localStorage.getItem('rankFigure')); } catch { /* ignore */ }
    me.innerHTML = figureSvg(f ?? DEFAULT, { still: true, cheer });
  });
  return h('div', { class: `cl-coach${cheer ? ' cheer' : ''}` }, me, h('p', { class: 'cl-bubble' }, text));
}
/** One of the lesson cast saying a line: the character on the other side from the learner's, its name over the bubble. */
export function castEl(id: string, name: string, text: string): HTMLElement {
  const me = h('span', { class: 'cl-coach-me', 'aria-hidden': 'true' });
  void Promise.all([import('./figure'), import('./courseCast')]).then(([{ figureSvg }, { CAST_FIG }]) => {
    const f = CAST_FIG[id as keyof typeof CAST_FIG];
    if (f) me.innerHTML = figureSvg(f, { still: true });
  });
  return h('div', { class: 'cl-coach cl-cast' }, h('div', { class: 'cl-cast-say' }, h('b', { class: 'cl-cast-name' }, name), h('p', { class: 'cl-bubble' }, text)), me);
}
/** A word's meaning in a small bubble under it (one at a time); the word is met from then on. */
function wordTip(b: HTMLElement, w: string, g: string) {
  const was = document.querySelector('.cc-wtip');
  const same = was?.parentElement === b;
  was?.remove();
  document.querySelectorAll('.cc-w.on').forEach((e) => e.classList.remove('on'));
  if (same) return;
  meetWord(w); b.classList.remove('new'); b.classList.add('on');
  const tip = h('span', { class: 'cc-wtip', role: 'status', dir: /[\u0600-\u06FF]/.test(g) ? 'rtl' : 'auto' }, g);
  b.append(tip); // under the word, over the text (the line never moves)
}
/** Each view as its own element (a list screen's rows). */
export const vNodes = (vs: V[]): HTMLElement[] => vs.map((v) => vDom([v]));

export const shuffle = <T>(xs: T[], rnd = Math.random): T[] => {
  const a = xs.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
/** A seeded random (each round of a coin asks other questions). */
export function seeded(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const words = (t: string) => t.split(/\s+/).filter(Boolean);
/** `right` among up to `n - 1` others (distinct, not equal to it), shuffled: the choice card's options and answer. */
function choice(right: string, others: string[], rnd: () => number, n = 3): { opts: string[]; right: number } | null {
  const pool = shuffle([...new Set(others.filter((o) => o && o !== right))], rnd).slice(0, n - 1);
  if (!pool.length) return null;
  const opts = shuffle([right, ...pool], rnd);
  return { opts, right: opts.indexOf(right) };
}

// ---------- Hadith ----------

/** The Arabic words of a hadith after its intro (the narrator's line), as written. */
/** The lesson's language is the app's: an English learner reads, hears about and answers in English; Arabic words are
 *  asked about only in an Arabic interface (and in the Arabic course). */
const arUi = () => document.documentElement.lang === 'ar';
/** The app language's short code for a switch (EN, FR, UR…). */
export const uiCode = () => (document.documentElement.lang || 'en').slice(0, 2).toUpperCase();
function body(x: Hadith): string[] {
  const all = words(x.a).filter((w) => !/^[٠-٩]+$/.test(w)); // ayah numbers in the adhkar's Quran are not words
  const intro = words(x.an ?? '');
  const starts = intro.length && intro.every((w, i) => all[i] === w);
  return starts ? all.slice(intro.length) : all;
}

export function hadithCard(x: Hadith): V {
  return box('cc-hadith',
    x.ti ? { t: 'kicker', s: x.ti } : null,
    arG(x.a, 'block', false, awGloss(x.a, x.aw)),
    x.t !== x.a ? { t: 'tr', s: x.t, dir: x.f ? 'ltr' : undefined } : null, // in Arabic the text is the hadith itself
    small(`${ct('c.source', { s: x.s })}${x.g ? ` · ${x.g}` : ''}${x.f ? ` · ${ct('c.english')}` : ''}`));
}

/** A long hadith's Arabic in 2 or 3 parts (at spaces, after a comma or stop where one is near), met over 2–3 lessons;
 *  the whole hadith is shown after them, and is always one tap away ("Read the full hadith"). */
export function hadithParts(x: Hadith): string[] {
  const ws = words(x.a), n = ws.length, P = n > 120 ? 3 : n > 60 ? 2 : 1;
  if (P === 1) return [x.a];
  const cuts: number[] = [];
  for (let k = 1; k < P; k++) {
    const aim = Math.round((k * n) / P);
    let best = aim;
    for (let d = 0; d <= 10; d++) { if (/[،.؛:!؟]$/.test(ws[aim + d] ?? '')) { best = aim + d + 1; break; } if (/[،.؛:!؟]$/.test(ws[aim - d] ?? '')) { best = aim - d + 1; break; } }
    cuts.push(best);
  }
  return [0, ...cuts, n].slice(0, -1).map((f, k, a) => ws.slice(f, k + 1 < a.length ? a[k + 1] : n).join(' '));
}
/** The teaching card: the promise (the source's own title), who narrated it and where it is recorded, the Arabic (one
 *  part of a long hadith, `part` 1…; 0 = whole), and the full hadith one tap away. */
export function hadithTeach(x: Hadith, part = 1): V[] {
  const parts = hadithParts(x), P = parts.length;
  const arNow = part === 0 || P === 1 ? x.a : parts[Math.min(part, P) - 1];
  const kick = part === 0 && P > 1 ? ct('c.wholeHadith') : P > 1 ? `${ct('c.newHadith')} · ${ct('c.partOf', { a: Math.min(part, P), b: P })}` : ct('c.newHadith');
  const by = [x.n ? ct('c.narrated', { n: x.n }) : '', `${ct('c.source', { s: x.s })}${x.g ? ` · ${x.g}` : ''}${x.f ? ` · ${ct('c.english')}` : ''}`].filter(Boolean).join(' · ');
  // The full hadith in the app's language, with the Arabic one tap away (Marwan 2026-12-07: two small AR / EN buttons).
  const trFull = x.t !== x.a ? { t: 'tr', s: x.t, dir: x.f ? 'ltr' : undefined } as V : null;
  const arFull = ar(x.a, 'block');
  const full: V[] = trFull ? [trFull] : P > 1 && part !== 0 ? [arFull] : [];
  return [box('cc-hadith',
    { t: 'kicker', s: kick },
    x.ti && x.ti !== x.t ? { t: 'lead', s: x.ti } : null,
    arG(arNow, 'block', false, awGloss(arNow, x.aw)),
    small(by),
    full.length ? { t: 'fold', title: ct('c.readFull'), kids: full, ar: trFull ? [arFull] : undefined } : null)];
}
/** What it means: the first sentence of the source's own explanation, and its first lesson. */
function hadithMeaning(x: Hadith): V[] | null {
  const e = (x.e ?? '').split('\n')[0];
  const first = e ? (/^(.{40,260}?[.!?؟])(\s|$)/.exec(e)?.[1] ?? (e.length <= 260 ? e : '')) : '';
  const lesson = x.h?.[0] ?? '';
  if (!first && !lesson) return null;
  return [{ t: 'kicker', s: ct('c.whatMeans') }, { t: 'coach', s: first || lesson }, first && lesson ? box('cc-virtue', { t: 'kicker', s: ct('c.lessonOf') }, { t: 'tr', s: lesson }) : null].filter(Boolean) as V[];
}
/** The guess before the teaching (Duolingo's hook): never a mistake, the teaching gives the answer. */
export function hookCard(it: { kind: string; items: unknown[]; foreign?: string[] }, i: number, rnd: () => number): Card | null {
  if (it.kind === 'hadith') {
    const items = it.items as Hadith[], x = items[i], key = `hadith:${x.id}`;
    if (x.d) {
      const c = choice(`×${x.d.c}`, COUNTS.map((n) => `×${n}`), rnd);
      return c ? { k: 'choice', key, item: i, hook: true, prompt: ct('c.hookCount'), body: dhikrId(x), opts: c.opts.map((label) => ({ label })), right: c.right } : null;
    }
    const mine = x.h?.[0];
    const c = mine ? choice(mine, it.foreign ?? [], rnd) : x.ti ? choice(x.ti, items.filter((y) => y !== x).map((y) => y.ti), rnd) : null;
    return c ? { k: 'choice', key, item: i, hook: true, prompt: ct('c.hookHadith'), opts: c.opts.map((label) => ({ label })), right: c.right } : null;
  }
  if (it.kind === 'ayah') {
    const items = it.items as Ayah[], x = items[i];
    const c = choice(x.tr, items.filter((y) => y !== x).map((y) => y.tr), rnd);
    return c ? { k: 'choice', key: `ayah:${x.s}:${x.a}`, item: i, hook: true, auto: x.play, prompt: ct('c.hookAyah'), body: [box('cc-listen', play(x.play))], opts: c.opts.map((label) => ({ label })), right: c.right } : null;
  }
  if (it.kind === 'word') {
    const items = it.items as Word[], x = items[i];
    const c = choice(x.gloss, items.filter((y) => y.gloss !== x.gloss).map((y) => y.gloss), rnd);
    return c ? { k: 'choice', key: `word:${x.ayah.s}:${x.ayah.a}:${x.at}`, item: i, hook: true, prompt: ct('c.hookWord'), body: [box('cc-quote', ar(x.w, 'big', true))], opts: c.opts.map((label) => ({ label })), right: c.right } : null;
  }
  return null;
}
/** "When will you use this?" after a hadith or dhikr is met: morning / evening / before sleep sets a gentle reminder. */
// ---------- List hadiths (Marwan 12 Dec: "list hadith flip cards"): a hadith that names its parts one after another ----------

/** The parts a hadith lists, Arabic beside its translation, cut only at the source's own commas after its colon (the
 *  Arabic at "،", the translation at ","): only when both give the same number (3 to 7); null otherwise. Never reworded. */
export function listParts(x: Hadith): [string, string][] | null {
  const q = (s: string) => { const m = /[«"“]([^»"”]+)[»"”]/.exec(s); return m ? m[1] : s; };
  const after = (s: string) => { const k = s.indexOf(':'); return k >= 0 ? s.slice(k + 1) : ''; };
  const ar = after(q(x.a)).split('،').map((p) => p.trim().replace(/[.!؟]+$/, '')).filter(Boolean);
  const tr = x.f || !x.t ? [] : after(q(x.t)).split(/,\s*(?:and\s+)?/).map((p) => p.trim().replace(/[.!?]+$/, '')).filter(Boolean);
  if (ar.length < 3 || ar.length > 7) return null;
  return ar.map((a, k) => [a, tr.length === ar.length ? tr[k] : ''] as [string, string]);
}
/** Teaching: the parts as cards to turn (front the Arabic, back its meaning; no meaning given: the Arabic alone). */
export function flipsCard(it: { kind: string; items: unknown[] }, i: number): Card | null {
  const x = it.kind === 'hadith' ? (it.items as Hadith[])[i] : null, ps = x ? listParts(x) : null;
  // Arabic readers: the parts alone, numbered (nothing to turn to); others need every part's meaning
  if (!x || !ps || (lang() !== 'ar' && ps.some(([, m]) => !m))) return null;
  return { k: 'read', key: `flips:${x.id}`, item: i, fmt: 'flips', view: [{ t: 'kicker', s: ct('c.flipsK', { n: ps.length }) }, { t: 'flips', items: ps }, ...(ps.every(([, m]) => m) ? [{ t: 'small' as const, s: ct('c.flipsTap') }] : [])] };
}
/** Recall: the parts with one left out; which one is missing? (the others to choose from are parts of the unit's other
 *  hadiths, cut the same way, so every choice is the source's own words) */
export function missingCard(it: { kind: string; items: unknown[] }, i: number, seed: number, pool: string[] = []): Card | null {
  const x = it.kind === 'hadith' ? (it.items as Hadith[])[i] : null, ps = x ? listParts(x) : null;
  if (!x || !ps) return null;
  const gone = seed % ps.length;
  const others = [...(it.items as Hadith[]).filter((y) => y !== x).map((y) => y.a), ...pool].flatMap((a) => a.split(/[،.:؛]/).map((p) => p.replace(/[«»"“”]/g, '').trim()).filter((p) => { const n = p.split(' ').length; return n >= 2 && n <= 8 && !/رضي الله|^عن |^قال|^سمعت|^حدثن/.test(p.replace(/[\u064B-\u0652\u0670]/g, '')); }));
  const wrong = shuffle(others, seeded(seed)).filter((p) => !ps.some(([a]) => a === p)).slice(0, 2);
  if (wrong.length < 2) return null;
  const opts = shuffle([ps[gone][0], ...wrong], seeded(seed + 1));
  return { k: 'choice', key: `missing:${x.id}:${gone}`, item: i, fmt: 'missing', prompt: ct('c.qMissing'),
    body: [{ t: 'flips', items: ps.map(([a, m], k) => (k === gone ? ['？', ''] : [a, m]) as [string, string]) }],
    opts: opts.map((label) => ({ label, ar: true })), right: opts.indexOf(ps[gone][0]) };
}

/** This or that (spec format 6): two of the hadith's teachings side by side, one its own lesson, one another hadith's;
 *  which does this hadith teach? (both lines are sourced lessons, never ours) */
export function totCard(it: { kind: string; items: unknown[]; foreign?: string[] }, i: number, seed: number): Card | null {
  const x = it.kind === 'hadith' ? (it.items as Hadith[])[i] : null, hs = x?.h ?? [];
  const not = (it.foreign ?? []).filter((f) => !hs.includes(f) && f.length <= 140), mine = hs.filter((h) => h.length <= 140);
  if (!x || !mine.length || !not.length) return null;
  const rnd = seeded(seed), a = mine[Math.floor(rnd() * mine.length)], b = not[Math.floor(rnd() * not.length)], first = rnd() < 0.5;
  return { k: 'choice', key: `tot:${x.id}:${hs.indexOf(a)}`, item: i, fmt: 'tot', prompt: ct('c.qTot'), body: [box('cc-quote', { t: 'tr', s: x.ti || x.t })],
    opts: (first ? [a, b] : [b, a]).map((label) => ({ label })), right: first ? 0 : 1 };
}

/** This or that, swiped: up to 3 of the hadith's own lessons and 2 from other hadiths (all sourced), one at a time. */
export function sortCard(it: { kind: string; items: unknown[]; foreign?: string[] }, i: number, seed: number): Card | null {
  const x = it.kind === 'hadith' ? (it.items as Hadith[])[i] : null, hs = x?.h ?? [];
  const rnd = seeded(seed);
  const mine = shuffle(hs.filter((h) => h.length <= 140), rnd).slice(0, 3);
  const not = shuffle([...new Set((it.foreign ?? []).filter((f) => !hs.includes(f) && f.length <= 140))], rnd).slice(0, mine.length >= 3 ? 2 : 3);
  if (!x || mine.length < 2 || not.length < 2) return null;
  const items = shuffle([...mine.map((s) => ({ s, mine: true })), ...not.map((s) => ({ s, mine: false }))], rnd);
  return { k: 'sort', key: `sort:${x.id}`, item: i, fmt: 'sort', prompt: ct('c.qSort'), body: [box('cc-quote', { t: 'tr', s: x.ti || x.t })], items };
}

// ---------- Listening (Voice A, Marwan 13 Dec): only for a line whose voice passed its check (Hadith.sayL) ----------
const bareW = (w: string) => w.replace(/[\u064B-\u0652\u0670«»"“”.,،:؛؟!]/g, '').replace(/[أإآٱ]/g, 'ا');
const sayL = (x: Hadith, li: number) => !!x.say && !!x.sayL?.[li];
/** Listen (spec 18 / gap by ear): the voice says a line; which of three lines was it? (the others: the hadith's own lines
 *  or the unit's other hadiths', so every choice is the source's words) */
export function hearCard(it: { kind: string; items: unknown[] }, i: number, li: number, seed: number): Card | null {
  const x = it.kind === 'hadith' ? (it.items as Hadith[])[i] : null;
  if (!x) return null;
  const ls = hadithLines(x).map((l) => l.join(' ')), D = drillLines(x); li = D.length ? D[li % D.length] : 0;
  if (!sayL(x, li)) return null;
  const others = [...ls.filter((_, k) => k !== li && D.includes(k)), ...(it.items as Hadith[]).filter((y) => y !== x).flatMap((y) => hadithLines(y).map((l) => l.join(' ')))];
  const wrong = shuffle(others, seeded(seed)).filter((t) => bareW(t) !== bareW(ls[li])).slice(0, 2);
  if (wrong.length < 2) return null;
  const opts = shuffle([ls[li], ...wrong], seeded(seed + 1)), say = () => void sayText(String(x.id), ls[li], slowing());
  return { k: 'choice', key: `hear:${x.id}:${li}`, item: i, ln: li, fmt: 'hear', prompt: ct('c.qListen'), auto: say,
    body: [box('cc-listen', play(say))], opts: opts.map((label) => ({ label, ar: true })), right: opts.indexOf(ls[li]) };
}
/** Radio (plan item 16, Duolingo's Radio): the whole hadith in Voice A with no text, then one line shown: what came right
 *  after it? The other choices are its own lines. Only where every line has its voice. */
export function radioCard(it: { kind: string; items: unknown[] }, i: number, seed: number): Card | null {
  const x = it.kind === 'hadith' ? (it.items as Hadith[])[i] : null;
  if (!x || !x.say) return null;
  const all = hadithLines(x).map((l) => l.join(' '));
  // the longest run of lines that have their voice, in order (a line without one would break "right after")
  let best: [number, number] = [0, 0];
  for (let a = 0; a < all.length; a++) { if (!sayL(x, a)) continue; let b = a; while (b + 1 < all.length && sayL(x, b + 1)) b++; if (b - a > best[1] - best[0]) best = [a, b]; a = b; }
  const ls = all.slice(best[0], best[1] + 1);
  if (ls.length < 4) return null;
  const rnd = seeded(seed), at = Math.floor(rnd() * (ls.length - 1)), right = ls[at + 1];
  const wrong = shuffle(ls.filter((t, k) => k !== at && k !== at + 1 && bareW(t) !== bareW(right)), rnd).slice(0, 2);
  if (wrong.length < 2) return null;
  const opts = shuffle([right, ...wrong], rnd), say = () => void sayText(String(x.id), ls.join(' '), slowing());
  return { k: 'choice', key: `radio:${x.id}:${best[0] + at}`, item: i, ln: best[0] + at + 1, fmt: 'radio', prompt: ct('c.qRadio'), auto: say,
    body: [{ t: 'kicker', s: ct('c.radioK') }, box('cc-listen', play(say)), box('cc-quote', ar(ls[at], 'mid'))], opts: opts.map((label) => ({ label, ar: true })), right: opts.indexOf(right) };
}
/** Gap by ear (spec 16): the line with one word left out, the whole line said; which word was it? */
export function gapEarCard(it: { kind: string; items: unknown[] }, i: number, li: number, seed: number): Card | null {
  const x = it.kind === 'hadith' ? (it.items as Hadith[])[i] : null;
  if (!x) return null;
  const all = hadithLines(x), D = drillLines(x); li = D.length ? D[li % D.length] : 0;
  const ws = all[li] ?? [];
  if (!sayL(x, li) || ws.length < 4) return null;
  // a word said once in the line (another of its kind on screen would give it away)
  const can = ws.map((w, k) => k).filter((k) => k > 0 && gapWorthy(ws[k]) && ws.filter((y) => bareW(y) === bareW(ws[k])).length === 1);
  if (!can.length) return null;
  const gone = can[seed % can.length], right = ws[gone].replace(/[«»"“”.,،:؛؟!]/g, '');
  const seen = new Set(ws.map(bareW)); // never a word the line itself shows
  const pool = shuffle(all.flat().concat((it.items as Hadith[]).filter((y) => y !== x).flatMap((y) => hadithLines(y).flat())), seeded(seed + 2))
    .map((w) => w.replace(/[«»"“”.,،:؛؟!]/g, '')).filter((w) => { const b = bareW(w); if (b.length < 3 || seen.has(b)) return false; seen.add(b); return true; });
  if (pool.length < 2) return null;
  const opts = shuffle([right, ...pool.slice(0, 2)], seeded(seed + 3)), say = () => void sayText(String(x.id), ws.join(' '), slowing());
  return { k: 'choice', key: `gapear:${x.id}:${li}:${gone}`, item: i, ln: li, fmt: 'gapear', prompt: ct('c.qFill'), auto: say,
    body: [box('cc-listen', play(say)), ar(ws.map((w, k) => (k === gone ? '＿＿＿' : w)).join(' '), 'mid')], opts: opts.map((label) => ({ label, ar: true })), right: opts.indexOf(right) };
}
/** Echo (spec 17): a line in growing parts, each with its speaker; say it after the voice, a little more each time. */
export function echoCard(it: { kind: string; items: unknown[] }, i: number, li: number): Card | null {
  const x = it.kind === 'hadith' ? (it.items as Hadith[])[i] : null;
  if (!x) return null;
  const all = hadithLines(x), D = drillLines(x); li = D.length ? D[li % D.length] : 0;
  const ws = all[li] ?? [];
  if (!sayL(x, li) || ws.length < 6) return null;
  const n = ws.length >= 9 ? 3 : 2;
  // each part ends where the source pauses (a comma) when one is near, else at an even share
  const cut = (k: number) => { const t = Math.round((ws.length * k) / n); if (k === n) return ws.length; for (const d of [0, 1, -1, 2, -2]) { const j = t + d; if (j >= 2 && j < ws.length && /[،,.؛:]$/.test(ws[j - 1])) return j; } return t; };
  const parts = Array.from({ length: n }, (_, k) => ws.slice(0, cut(k + 1)).join(' '));
  return { k: 'read', key: `echo:${x.id}:${li}`, item: i, fmt: 'echo',
    view: [{ t: 'kicker', s: ct('c.echoK') }, ...parts.map((p) => box('cc-echo', ar(p, 'mid'), play(() => void sayText(String(x.id), p, slowing()))))] };
}

/** Chat it out (Marwan 13 Dec): a friend's texts, the learner's reply (any is fine), then the friend's reaction and the
 *  hadith's own line with its source (`chatAnswered`). Hadith `no` (An-Nawawi's number), its `v`th chat. */
const chatSeen = (): string[] => { try { return JSON.parse(localStorage.getItem('chatSeen') || '[]'); } catch { return []; } };
export function chatOutCard(it: { kind: string; items: unknown[] }, i: number, no: number, v: number): Card | null {
  if (it.kind !== 'hadith') return null;
  const l = lang(), n = chatCount(no, l), seen = chatSeen();
  // a chat not met yet first (a redo never shows the same friend twice while another is waiting); all met: in turn
  if (n > 1) { const age = (w: number) => seen.indexOf(`${no}:${w}`); let best = v % n; for (let k = 0; k < n; k++) { const w = (v + k) % n; if (age(w) < age(best)) best = w; } v = best; }
  const x = (it.items as Hadith[])[i], cs = chatScript(no, v, l);
  if (!x || !cs) return null;
  const ar = cs.lang === 'ar', kl = keyLine(no, x, l);
  kl.ar = voweled(x.a, kl.ar);
  return { k: 'choice', key: `chatout:${no}:${v}`, item: i, reflect: true, fmt: 'chatout', prompt: ct('c.chatOutQ'), right: -1,
    body: [{ t: 'small', s: cs.s.who }, { t: 'chat', ar, lines: cs.s.open.map((s) => [0, s] as [0, string]), say: (t) => void sayChat(cs.lang, cs.s.who, [t]) },
      { t: 'play', play: () => void sayChat(cs.lang, cs.s.who, cs.s.open) }],
    opts: cs.s.picks.map((p) => ({ label: p.t })),
    chatOut: { ar, who: cs.s.who, open: cs.s.open, re: cs.s.picks.map((p) => p.re), good: cs.s.picks.flatMap((p, k) => (p.good ? [k] : [])), line: { ar: kl.ar, tr: kl.tr, src: x.s }, lang: cs.lang, id: String(x.id), say: !!x.say } };
}
/** A line given without its harakat (an encyclopedia title) found in the hadith's own voweled text and taken from there,
 *  letter for letter as the source writes it; the line as given when it is not found. */
function voweled(a: string, line: string): string {
  const MARK = /[\u064B-\u0652\u0670\u0640]/;
  const idx: number[] = []; let bare = '';
  for (let i = 0; i < a.length; i++) if (!MARK.test(a[i])) { idx.push(i); bare += a[i]; }
  const plain = [...line].filter((ch) => !MARK.test(ch)).join('');
  const at = plain.length > 3 ? bare.indexOf(plain) : -1;
  if (at < 0) return line;
  let end = idx[at + plain.length - 1] + 1;
  while (end < a.length && MARK.test(a[end])) end++;
  return a.slice(idx[at], end);
}
/** After the reply: the chat goes on (the reply, the friend's reaction), then the hadith speaks for itself. */
export function chatAnswered(card: Card, pick: number) {
  const co = card.chatOut;
  if (!co || card.k !== 'choice') return;
  try { const id = card.key.slice('chatout:'.length), seen = chatSeen().filter((k) => k !== id); seen.push(id); localStorage.setItem('chatSeen', JSON.stringify(seen.slice(-200))); } catch { /* private mode: chats just take turns */ }
  const said = card.opts[pick]?.label ?? '';
  // the friend's last message stays for context, so the reaction and the hadith fit without scrolling
  const lines: [0 | 1, string][] = [[0, co.open[co.open.length - 1]], [1, said], ...(co.re[pick] ?? []).filter((s) => s !== '…').map((s) => [0, s] as [0, string])];
  const lg = co.lang ?? 'en', re = (co.re[pick] ?? []).filter((s) => s !== '…');
  // the friend answers out loud (Voice A), then the hadith's line in its own voice when it passed the harakat check
  const hadithSay = co.say && co.id ? () => { void sayText(co.id!, co.line.ar, slowNow); } : null;
  card.body = [{ t: 'small', s: co.who }, { t: 'chat', ar: co.ar, lines, say: (t) => void sayChat(lg, co.who, [t]) },
    { t: 'box', cls: 'cc-quote', kids: [{ t: 'ar', s: co.line.ar, size: 'mid' }, ...(co.line.tr ? [{ t: 'tr', s: co.line.tr } as V] : []), ...(hadithSay ? [play(hadithSay)] : []), { t: 'small', s: ct('c.source', { s: co.line.src }) }] }];
  void sayChat(lg, co.who, re);
}
/** Scenario choice (spec 11): the lesson's friend from the cast asks what to do in an everyday moment; three choices,
 *  the one that follows the hadith is right; the friend reacts after the answer (courseScenarios.ts). */
export function scenarioCard(it: { kind: string; items: unknown[] }, i: number, no: number, v: number, cast: CastId, seed: number): Card | null {
  if (it.kind !== 'hadith') return null;
  const sc = scenarioOf(no, v, lang());
  if (!sc || !(it.items as Hadith[])[i]) return null;
  const order = shuffle([0, 1, 2], seeded(seed));
  return { k: 'choice', key: `scn:${no}:${v % 2}`, item: i, fmt: 'scenario', prompt: ct('c.scQ'), body: [castV(cast, sc.s.s)],
    opts: order.map((k) => ({ label: sc.s.opts[k] })), right: order.indexOf(0), scene: { id: cast, who: castName(cast), re: sc.s.re } };
}
/** A story to think about (plan item 15): a short story in our own words, acted by one of the cast, and a question; the
 *  answer always shows the hadith's own key line with its source. Never a lamp; a miss is amber. */
export function storyTimeCard(it: { kind: string; items: unknown[] }, i: number, no: number, v: number, seed: number): Card | null {
  if (it.kind !== 'hadith') return null;
  const x = (it.items as Hadith[])[i], st = storyOf(no, v, lang());
  if (!x || !st) return null;
  const kl = keyLine(no, x, lang()), inAr = lang() === 'ar' || !kl.tr, q = inAr ? voweled(x.a, kl.ar) : kl.tr;
  if (!q) return null;
  const order = shuffle([0, 1, 2], seeded(seed));
  return { k: 'choice', key: `story:${no}:${v}`, item: i, fmt: 'storytime', prompt: st.s.q, body: [{ t: 'kicker', s: ct('c.storyK') }, castV(st.s.cast, st.s.panels.join('\n\n'))],
    opts: order.map((k) => ({ label: st.s.opts[k] })), right: order.indexOf(0), noLamp: true, calm: true,
    cite: { myth: false, q, ar: inAr, src: ct('c.hadithNo', { n: no }), say: ct('c.storyHadith'), stamp: ct('c.storyStamp') },
    scene: { id: st.s.cast, who: castName(st.s.cast), re: st.s.re } };
}
/** Myth or fact (spec 10): a claim, judged Myth or Fact; the answer always shows the hadith's own words that settle
 *  it (courseMyths.ts). Made only when the quote is found word for word in this hadith. */
export function mythCard(it: { kind: string; items: unknown[] }, i: number, no: number, v: number): Card | null {
  if (it.kind !== 'hadith') return null;
  const x = (it.items as Hadith[])[i];
  const ms = mythsOf(no, lang()), m = ms[v % Math.max(1, ms.length)];
  if (!x || !m) return null;
  const inAr = !!x.a && x.a.includes(m.q);
  if (!inAr && !x.t.includes(m.q)) return null;
  return { k: 'choice', key: `myth:${no}:${v % ms.length}`, item: i, fmt: 'myth', prompt: ct('c.qMyth'), body: [box('cc-quote', { t: 'tr', s: m.c })],
    opts: [{ label: ct('c.myth') }, { label: ct('c.fact') }], right: m.fact ? 1 : 0, cite: { myth: !m.fact, q: m.q, ar: inAr, src: ct('c.hadithNo', { n: no }) } };
}
/** Steps (spec 9): the fard-only lesson first (round 0), then the full sunnah way: the list with its tags, Fard or
 *  Sunnah swiped, the order built, and the step out of place spotted. Big taps, the first try free, a hint after a miss. */
export function stepsCards(st: Steps, name: string, item: number, round: number, seed: number): Card[] {
  const fardOnly = round === 0, all = fardOnly ? st.steps.filter((x) => x.fard) : st.steps, rnd = seeded(seed);
  const out: Card[] = [];
  if (round <= 1) out.push({ k: 'read', key: `steps:${name}:${round}`, item, fmt: 'steps',
    view: [{ t: 'kicker', s: fardOnly ? st.fardTitle : st.title }, { t: 'steps', rows: all.map((x) => ({ t: x.t, fard: x.fard, src: x.src, note: x.note })) }] });
  if (!fardOnly) out.push({ k: 'sort', key: `steps:${name}:tag:${round}`, item, fmt: 'sort', free: true, prompt: ct('c.qFardSunnah'),
    items: shuffle(st.steps, rnd).slice(0, 6).map((x) => ({ s: x.t, mine: x.fard })), sides: [ct('c.fard'), ct('c.sunnah')] });
  // the order: all of a short list, else five steps in a row (a window that moves with the round)
  const at = all.length <= 6 ? 0 : (round * 3 + Math.floor(rnd() * 3)) % (all.length - 4), win = all.length <= 6 ? all : all.slice(at, at + 5);
  out.push({ k: 'order', key: `steps:${name}:order:${round}`, item, fmt: 'steps', free: true, prompt: ct('c.qSteps'), pieces: win.map((x) => x.t), ar: false,
    why: ct('c.stepsHint', { a: win[0].t }) });
  // spot the mistake: the steps in order with one moved two places; tap the one out of place
  const list = all.length <= 6 ? all.slice() : all.slice(at, at + 6);
  if (list.length >= 4) {
    const from = 1 + Math.floor(rnd() * (list.length - 2)), moved = list.splice(from, 1)[0], to = from + 2 <= list.length ? from + 2 : Math.max(0, from - 2);
    list.splice(to, 0, moved);
    const after = all[all.indexOf(moved) - 1];
    out.push({ k: 'choice', key: `steps:${name}:spot:${round}`, item, fmt: 'spot', free: true, prompt: ct('c.qSpot'),
      opts: list.map((x) => ({ label: x.t })), right: to, why: after ? ct('c.spotAfter', { a: moved.t, b: after.t }) : ct('c.spotFirst', { a: moved.t }) });
  }
  return out;
}
/** Page map (spec 19): the page of the Madinah mushaf holding the ayah, as its 15 rows; tap the row where the ayah
 *  starts (visual memory, as page memory does). Only when the whole layout is already on the phone. */
export function pageMapCard(x: Ayah, i: number, m: { pages: { lines: unknown[] }[]; pageOf(s: number, a: number): number }): Card | null {
  const p = m.pageOf(x.s, x.a), pg = m.pages[p - 1];
  if (!pg) return null;
  const rows = pg.lines.map((l) => (Array.isArray(l) && l[0] === 'h' ? 'h' : Array.isArray(l) && l[0] === 'b' ? 'b' : 't') as 'h' | 'b' | 't');
  // pageOf is the page with the ayah's first word, so its first row holding the ayah is where it starts
  const at = pg.lines.findIndex((l) => Array.isArray(l) && Array.isArray(l[0]) && (l as [number, number, string][]).some(([s2, a2]) => s2 === x.s && a2 === x.a));
  if (at < 0 || rows.filter((r) => r === 't').length < 4) return null;
  return { k: 'choice', key: `page:${x.s}:${x.a}`, item: i, fmt: 'pagemap', prompt: ct('c.qPage', { ref: x.ref }), body: [{ t: 'small', s: ct('c.pageN', { n: p }) }],
    opts: rows.map((r, k) => ({ label: r === 'h' ? ct('c.pageHead') : r === 'b' ? 'بسم الله' : String(k + 1) })), right: at, page: { p, rows }, why: ct('c.pageRow', { n: at + 1 }) };
}
export function useCard(it: { kind: string; items: unknown[] }, i: number): Card | null {
  if (it.kind !== 'hadith') return null;
  const x = (it.items as Hadith[])[i];
  const line = x.d ? x.ti || x.t : x.h?.[0] || x.ti;
  if (!line) return null;
  return { k: 'choice', key: `use:${x.id}`, item: i, use: line, prompt: ct('c.useQ'), right: -1,
    opts: [ct('c.useMorning'), ct('c.useEvening'), ct('c.useSleep'), ct('c.useLater')].map((label) => ({ label })) };
}
/** A reflection (never graded, "No wrong answer"): which of the hadith's own lessons (HadeethEnc's, as written) the
 *  learner wants to hold on to this week. */
export function reflectCard(it: { kind: string; items: unknown[] }, i: number): Card | null {
  if (it.kind !== 'hadith') return null;
  const x = (it.items as Hadith[])[i];
  const ls = (x.h ?? []).filter((l) => l && l.length <= 160).slice(0, 3);
  if (ls.length < 2) return null;
  return { k: 'choice', key: `reflect:${x.id}`, item: i, reflect: true, prompt: ct('c.reflectQ'), body: [{ t: 'small', s: ct('c.noWrong') }], right: -1, opts: ls.map((label) => ({ label })) };
}
/** A narrator line as the source gives it ("‘Umar ibn al-Khattāb (may Allah be pleased with him) reported that the
 *  Prophet (ﷺ) said:") cut to the name alone: the lead-in and the du'a in brackets left out, nothing reworded. */
export function narratorName(n: string): string {
  if (!n) return '';
  let s = n.trim().replace(/[:：،,]\s*$/, '');
  s = s.replace(/\s+(reported|narrated|said|relates|related)\b[\s\S]*$/i, '');
  s = s.replace(/\s*\((may Allah|Allah)[^)]*\)/gi, '').replace(/\s*رضي الله عن(ه|ها|هما|هم)\s*/g, ' ');
  s = s.replace(/^عن\s+/, '').replace(/\s+(قال|أن|أنه|أنها)(\s[\s\S]*)?$/, '');
  return s.trim().replace(/[:：،,]\s*$/, '') || n;
}
/** A line after a wrong answer (Duolingo's "Why?"): the item itself, as the source says it. */
export function whyOf(it: { kind: string; items: unknown[] }, i: number): string {
  if (it.kind === 'hadith') { const x = (it.items as Hadith[])[i]; return x.d ? `${ct('c.sayIt', { n: x.d.c })} · ${whenOf(x.d.w)}` : x.ti || x.h?.[0] || ''; }
  if (it.kind === 'ayah') { const x = (it.items as Ayah[])[i]; return `${x.ref}: ${x.tr}`; }
  if (it.kind === 'word') { const x = (it.items as Word[])[i]; return `${x.w} = ${x.gloss} · ${x.ayah.ref}`; }
  return '';
}

// ---------- Dhikr (the morning and evening adhkar) ----------

const COUNTS = [1, 3, 4, 7, 10, 100];
const whenOf = (w: string) => ct(w === 's' ? 'c.wS' : w === 'm' ? 'c.wM' : 'c.wSM');
/** What names a dhikr in a question, kept short: a Quran one by its reference (and its sound), another as it is said. */
function dhikrId(x: Hadith): V[] {
  const q = !!x.d?.q;
  return q && x.ref ? [box('cc-quote', { t: 'tr', s: x.ref }, x.play ? play(x.play) : null)] : [box('cc-quote', ar(x.a, 'mid', q))];
}
/** The read card: the hadith about it first (who said it, what it says, where it is recorded), then what to say. */
export function dhikrCard(x: Hadith): V[] {
  const d = x.d!, q = !!d.q;
  return [
    { t: 'kicker', s: ct('c.newDhikr') },
    x.v ? box('cc-virtue', { t: 'kicker', s: ct('c.aboutIt') }, { t: 'tr', s: x.v.t.length <= 420 || !x.v.ti ? x.v.t : x.v.ti, dir: x.f ? 'ltr' : undefined },
      small(`${ct('c.source', { s: x.v.s })}${x.v.g ? ` · ${x.v.g}` : ''}`)) : null,
    box('cc-say', { t: 'kicker', s: `${ct('c.sayIt', { n: d.c })} · ${whenOf(d.w)}` }, arG(x.a, 'mid', q, awGloss(x.a, x.aw)), x.play ? play(x.play) : null,
      x.t !== x.a ? { t: 'tr', s: x.t, dir: x.f ? 'ltr' : undefined, sm: true } : null, small(`${ct('c.source', { s: x.s })}${x.f ? ` · ${ct('c.english')}` : ''}`)),
  ].filter(Boolean) as V[];
}

function dhikrCards(items: Hadith[], i: number, round: number, rnd: () => number): Card[] {
  const x = items[i], d = x.d!;
  const key = `hadith:${x.id}`;
  const others = items.filter((_, k) => k !== i);
  const out: Card[] = [];
  const id = dhikrId(x);
  const bw = body(x);
  const quran = items.filter((y) => y.d?.q && y.ref);
  if (round === 0) {
    // An everyday scene (the time the book says it is said), told by one of the cast; the dhikr itself as written.
    const who = castFor(`d${x.id}`), scene = d.w === 's' ? 'c.sceneMorning' : d.w === 'm' ? 'c.sceneEvening' : d.w === 'sm' ? 'c.sceneBoth' : null;
    out.push({ k: 'read', key, item: i, view: scene ? [castV(who, ct(scene)), ...dhikrCard(x)] : dhikrCard(x) });
  }
  const makers: (() => Card | null)[] = [
    () => { const c = choice(`×${d.c}`, [...others.map((o) => o.d?.c ?? 0).filter(Boolean), ...COUNTS].map((n) => `×${n}`), rnd); return c ? { k: 'choice', key, item: i, prompt: ct('c.qCount'), body: id, opts: c.opts.map((label) => ({ label })), right: c.right } : null; },
    () => { const opts = ['s', 'm', 'sm'].map(whenOf); return { k: 'choice', key, item: i, prompt: ct('c.qWhen'), body: id, opts: opts.map((label) => ({ label })), right: ['s', 'm', 'sm'].indexOf(d.w) }; },
    () => {
      const real = rnd() < 0.5, wrong = shuffle(COUNTS.filter((n) => n !== d.c), rnd)[0];
      return { k: 'choice', key, item: i, prompt: ct('c.qTF'), body: [...id, box('cc-quote', { t: 'tr', s: ct('c.tfCount', { n: real ? d.c : wrong }) })], opts: [{ label: ct('c.true') }, { label: ct('c.false') }], right: real ? 0 : 1 };
    },
    () => { const c = x.v?.ti ? choice(x.v.ti, others.map((o) => o.v?.ti ?? ''), rnd) : null; return c ? { k: 'choice', key, item: i, prompt: ct('c.qVirtue'), body: id, opts: c.opts.map((label) => ({ label })), right: c.right } : null; },
    () => {
      if (!x.play || !x.ref || quran.length < 2) return null;
      const c = choice(x.ref, quran.filter((y) => y !== x).map((y) => y.ref!), rnd);
      return c ? { k: 'choice', key, item: i, prompt: ct('c.qListen'), body: [box('cc-listen', play(x.play))], opts: c.opts.map((label) => ({ label })), right: c.right } : null;
    },
    () => {
      if (bw.length < 5) return null;
      if (!arUi()) return null; // Arabic words to pick: only when learning in Arabic
      const at = 2 + Math.floor(rnd() * Math.min(bw.length - 3, 12));
      const c = choice(bw[at], bw.filter((_, k) => k !== at), rnd);
      return c ? { k: 'choice', key, item: i, prompt: ct('c.qNext'), body: [box('cc-quote', ar(`${bw.slice(0, at).join(' ')} …`, 'mid', !!d.q))], opts: c.opts.map((label) => ({ label, ar: true })), right: c.right } : null;
    },
    () => {
      if (bw.length < 4 || bw.length > 40) return null;
      if (!arUi()) return null; // Arabic words to pick: only when learning in Arabic
      const at = Math.floor(rnd() * bw.length);
      const c = choice(bw[at], bw.filter((_, k) => k !== at), rnd);
      return c ? { k: 'choice', key, item: i, prompt: ct('c.qFill'), body: [box('cc-quote', ar([...bw.slice(0, at), '＿＿', ...bw.slice(at + 1)].join(' '), 'mid', !!d.q))], opts: c.opts.map((label) => ({ label, ar: true })), right: c.right } : null;
    },
    () => {
      if (bw.length < 6 || bw.length > 18) return null;
      if (!arUi()) return null; // Arabic words to pick: only when learning in Arabic
      const n = bw.length <= 9 ? 3 : 4;
      const pieces = Array.from({ length: n }, (_, k) => bw.slice(Math.floor((k * bw.length) / n), Math.floor(((k + 1) * bw.length) / n)).join(' '));
      return new Set(pieces).size === n ? { k: 'order', key, item: i, prompt: ct('c.qOrder'), body: x.play ? [box('cc-listen', play(x.play))] : undefined, pieces, ar: true } : null;
    },
    () => (x.t !== x.a ? bankCard(key, i, x.t, others.map((o) => o.t), [box('cc-quote', ar(x.a, 'mid', !!d.q))], rnd, x.f ? 'ltr' : undefined) : null),
    // its meaning, in the learner's language (wrong words from this unit's adhkar only)
    () => { const g = x.t !== x.a ? gapOf(x.t, others.map((o) => o.t), rnd) : null; return g ? { k: 'choice', key, item: i, prompt: ct('c.qFill'), body: [box('cc-quote', { t: 'tr', s: g.body })], opts: g.c.opts.map((label) => ({ label })), right: g.c.right, why: x.t } : null; },
    () => { const n = x.t !== x.a ? nextOf(x.t, others.map((o) => o.t), rnd) : null; return n ? { k: 'choice', key, item: i, prompt: ct('c.qNext'), body: [box('cc-quote', { t: 'tr', s: n.body })], opts: n.c.opts.map((label) => ({ label })), right: n.c.right, why: x.t } : null; },
    () => null, // the word that does not belong: not an approved format (Marwan 14 Dec)
    () => { // 12: type the missing word of its meaning
      const g = x.t !== x.a ? gapOf(x.t, others.map((o) => o.t), rnd) : null;
      return g ? { k: 'type', key, item: i, prompt: ct('c.qTypeGap'), body: [box('cc-quote', { t: 'tr', s: g.body })], answers: [g.c.opts[g.c.right]], ar: false } : null;
    },
    () => { // 13: match each dhikr of the unit to its count
      const pick = shuffle([x, ...others].filter((y) => y.d?.c && (y.ti || '').split(/\s+/).length <= 8), rnd).slice(0, 4), cs = pick.map((y) => y.d!.c);
      return pick.length >= 3 && new Set(cs).size === pick.length ? { k: 'match', key, item: i, prompt: ct('c.qMatch'), pairs: pick.map((y) => [{ label: y.ti! }, { label: `×${y.d!.c}` }] as [Opt, Opt]) } : null;
    },
  ];
  // say it along (spec 2, repeat-along counter): from round 1, the dhikr said with taps; up to 10 here (the book's count shown)
  if (round >= 1 && round <= 2 && d.c > 1) { const n = Math.min(d.c, 10); out.push({ k: 'read', key: `count:${x.id}`, item: i, fmt: 'counter', count: n, view: [{ t: 'kicker', s: ct('c.sayIt', { n: d.c }) }, ar(x.a, 'mid', !!d.q), ...(x.play ? [play(x.play)] : []), { t: 'counter', n, of: d.c, s: '', q: !!d.q }] }); }
  const order = round === 0 ? [1, 3, 9] : round === 1 ? [0, 8, 13, 9, 2, 4, 3] : round === 2 ? [5, 12, 10, 8, 13, 2, 11, 4, 6] : [7, 12, 6, 13, 11, 8, 10, 0, 3];
  for (const m of order) {
    const c = makers[m]();
    if (c) { out.push(c); if (out.length >= (round === 0 ? 4 : 3)) break; }
  }
  return out;
}

const castV = (id: CastId, s: string): V => ({ t: 'cast', id, name: castName(id), s });
/** The hadith's own sentences (cut only between sentences, never inside one). */
const sentences = (t: string) => t.split(/(?<=[.!?؟。»”"])\s+/).map((x) => x.trim()).filter(Boolean);
/** A story (Duolingo's Stories, from the source only): one of the cast opens it with the hadith's title, then the
 *  hadith's own sentences in up to four panels, "What comes next?" once on the way, and its Arabic as written.
 *  Nothing is added to the hadith: the cast's lines are the app's own framing, never a retelling. */
// the hadith's own title when it is short and does not just repeat the text's start
function storyOpen(x: Hadith): string {
  const ti = (x.ti || '').trim(), head = ti.split(/\s+/).slice(0, 4).join(' ');
  return ti && ti.split(/\s+/).length <= 12 && !x.t.startsWith(head) ? ct('c.storyOpen', { title: ti }) : ct('c.storyOpenPlain');
}
/** A word of a translation to ask about in a gap: a word of 4+ letters, once in the piece, not a common one. */
const COMMON = new Set('that this with what will from have been were they them their there which when your into upon also each said says unto then than shall should would could about only according'.split(' '));
const plain = (w: string) => w.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '');
function gapOf(piece: string, pool: string[], rnd: () => number, not = ''): { body: string; c: { opts: string[]; right: number } } | null {
  if (!/\s/.test(piece.trim())) return null; // no spaces (Chinese, Japanese): no gap
  const ws = piece.split(/(\s+)/), lower = piece.toLowerCase();
  const cand = ws.map((w, k) => ({ w: plain(w), k })).filter(({ w }) => w.length >= 4 && /^\p{L}+$/u.test(w) && !COMMON.has(w.toLowerCase())
    && lower.split(w.toLowerCase()).length === 2 && w !== not);
  if (!cand.length) return null;
  const pick = cand[Math.floor(rnd() * cand.length)];
  // wrong ones: words of the rest of the text (or other hadiths) that are not in this piece, so only one fits
  const others = [...new Set(pool.flatMap((t) => t.split(/\s+/).map(plain)).filter((w) => w.length >= 4 && /^\p{L}+$/u.test(w) && !COMMON.has(w.toLowerCase()) && !lower.includes(w.toLowerCase())))];
  const c = choice(pick.w, others, rnd);
  if (!c) return null;
  const body = ws.map((w, k) => (k === pick.k ? w.replace(pick.w, '＿＿＿') : w)).join('');
  return { body, c };
}
/** What comes next, in the learner's language: the piece up to a word, then that word among words of the rest of the
 *  same text (never another hadith's). */
function nextOf(piece: string, pool: string[], rnd: () => number): { body: string; c: { opts: string[]; right: number } } | null {
  if (!/\s/.test(piece.trim())) return null;
  const ws = piece.split(/\s+/), lower = piece.toLowerCase();
  const cand = ws.map((w, k) => ({ w: plain(w), k })).filter(({ w, k }) => k >= 3 && k < ws.length - 1 && w.length >= 4 && /^\p{L}+$/u.test(w) && !COMMON.has(w.toLowerCase()));
  if (!cand.length) return null;
  const pick = cand[Math.floor(rnd() * cand.length)];
  const others = [...new Set(pool.flatMap((t) => t.split(/\s+/).map(plain)).filter((w) => w.length >= 4 && /^\p{L}+$/u.test(w) && !COMMON.has(w.toLowerCase()) && !lower.includes(w.toLowerCase())))];
  const c = choice(pick.w, others, rnd);
  return c ? { body: `${ws.slice(0, pick.k).join(' ')} …`, c } : null;
}
/** Spot the odd word: one sentence of the text with one word swapped for a word from another of its own sentences; the
 *  learner taps the word that does not belong. A quiz, never shown as the text: the sentence as written is the Why. */
function oddOf(key: string, item: number, t: string, rnd: () => number, also: string[] = []): Card | null {
  const ss = sentences(t);
  if (ss.length + also.length < 2 || !/\s/.test(t.trim())) return null;
  const k = Math.floor(rnd() * ss.length), sen = ss[k], ws = sen.split(/\s+/), lower = sen.toLowerCase();
  const ok = (w: string) => w.length >= 4 && /^\p{L}+$/u.test(w) && !COMMON.has(w.toLowerCase());
  const at = ws.map((w, j) => ({ w: plain(w), j })).filter(({ w, j }) => j > 0 && ok(w) && lower.split(w.toLowerCase()).length === 2);
  const swap = [...new Set([...ss.filter((_, j) => j !== k), ...also].flatMap((q) => q.split(/\s+/).map(plain)).filter((w) => ok(w) && !lower.includes(w.toLowerCase())))];
  if (ws.length < 6 || !at.length || !swap.length) return null;
  const p = at[Math.floor(rnd() * at.length)], odd = swap[Math.floor(rnd() * swap.length)];
  const shown = ws.map((w, j) => (j === p.j ? w.replace(p.w, odd) : w));
  const c = choice(odd, at.filter((a) => a.j !== p.j).map((a) => a.w), rnd);
  return c ? { k: 'choice', key, item, prompt: ct('c.qOdd'), body: [box('cc-quote', { t: 'tr', s: shown.join(' ') })], opts: c.opts.map((label) => ({ label })), right: c.right, why: sen } : null;
}
/** The story (Duolingo's rhythm): a short piece of the hadith in its own words, then straight away a question on that
 *  piece (which word goes here); nothing is asked before it was shown. */
function storyCards(x: Hadith, i: number, others: Hadith[], rnd: () => number): Card[] {
  const ss = sentences(x.t);
  if (ss.length < 2 || x.t.split(/\s+/).length > 120) return [];
  const key = `hadith:${x.id}`, who = castFor(`h${x.id}`);
  const n = Math.min(3, ss.length), per = Math.ceil(ss.length / n);
  const panels: string[][] = [];
  for (let k = 0; k < ss.length; k += per) panels.push(ss.slice(k, k + per));
  const out: Card[] = [];
  panels.forEach((p, k) => {
    const piece = p.join(' ');
    out.push({ k: 'read', key, item: i, view: [
      { t: 'kicker', s: `${ct('c.story')} · ${k + 1}/${panels.length}` },
      ...(k === 0 ? [castV(who, storyOpen(x))] : []),
      box('cc-quote', { t: 'tr', s: piece }),
    ] });
    const rest = panels.filter((_, j) => j !== k).map((q) => q.join(' '));
    // every other piece asks "what comes next" instead of a gap, so the story's checks are not all one kind
    const nx = k % 2 === 1 ? nextOf(piece, rest, rnd) : null;
    const g = nx ? null : gapOf(piece, [...rest, ...others.map((o) => o.t)], rnd);
    if (nx) out.push({ k: 'choice', key, item: i, inl: true, prompt: ct('c.qNext'), body: [box('cc-quote', { t: 'tr', s: nx.body })], opts: nx.c.opts.map((label) => ({ label })), right: nx.c.right });
    else if (g) out.push({ k: 'choice', key, item: i, inl: true, prompt: ct('c.qFill'), body: [box('cc-quote', { t: 'tr', s: g.body })], opts: g.c.opts.map((label) => ({ label })), right: g.c.right });
    // and a second on the same piece: one of its sentences back together from its tiles
    const sen = p.find((q) => { const n = q.split(/\s+/).length; return n >= 4 && n <= 16; });
    const tiles = sen ? tilesOf(sen) : null;
    if (tiles && new Set(tiles).size === tiles.length) out.push({ k: 'order', key, item: i, inl: true, prompt: ct('c.qOrder'), pieces: tiles, ar: false, dir: x.f ? 'ltr' : undefined });
    else if (g) { // no sentence short enough for tiles: what comes next in the same piece
      const n2 = nextOf(piece, rest, rnd);
      if (n2) out.push({ k: 'choice', key, item: i, inl: true, prompt: ct('c.qNext'), body: [box('cc-quote', { t: 'tr', s: n2.body })], opts: n2.c.opts.map((label) => ({ label })), right: n2.c.right });
    }

  });
  // the source under the last piece; the Arabic original (and questions on it) only for a learner in Arabic
  const lastR = [...out].reverse().find((y) => y.k === 'read');
  if (lastR && lastR.k === 'read' && x.s) lastR.view.push(small(x.s));
  if (x.a && x.a !== x.t && arUi()) {
    out.push({ k: 'read', key, item: i, view: [{ t: 'kicker', s: ct('c.storyArabic') }, box('cc-quote', ar(x.a, 'block')), small(x.s)] });
    const bw = body(x);
    if (bw.length >= 4 && arUi()) {
      const at = Math.floor(rnd() * Math.min(bw.length, 12));
      const c = choice(bw[at], bw.filter((w) => w !== bw[at]), rnd);
      if (c) out.push({ k: 'choice', key, item: i, inl: true, prompt: ct('c.qFill'), body: [box('cc-quote', ar([...bw.slice(0, at), '＿＿', ...bw.slice(at + 1)].join(' '), 'block'))], opts: c.opts.map((label) => ({ label, ar: true })), right: c.right });
    }
  }
  return out;
}
// ---------- Complete the chat ----------
// Only exchanges in a hadith's own words (decided 8 Dec): each line is the hadith's text exactly as HadeethEnc gives it,
// checked again against the item when the card is made (a line not found in the text: no card). The learner's line is
// the gap; the wrong options are this hadith's other lines. Arabic in the Arabic interface, English in English.
type ChatLine = [0 | 1, string, string]; // who (1 the learner), Arabic, English
const CHATS: Record<number, { lines: ChatLine[]; also?: [string, string][] }[]> = {
  3433: [ // the sneeze
    { lines: [[0, 'الحَمْدُ للهِ', 'alhamdu-lillāh'], [1, 'يَرْحَمُكَ الله', 'yarhamuk Allah'], [0, 'يَهْدِيكُم الله ويُصْلِحُ بَالَكُم', 'yahdīkum Allah wa yuslih bālakum']] },
    { lines: [[1, 'الحَمْدُ للهِ', 'alhamdu-lillāh'], [0, 'يَرْحَمُكَ الله', 'yarhamuk Allah'], [1, 'يَهْدِيكُم الله ويُصْلِحُ بَالَكُم', 'yahdīkum Allah wa yuslih bālakum']] },
  ],
  3556: [ // the greeting of salam
    { lines: [[0, 'السلام عليكم', 'As-Salāmu ‘alaykum'], [1, 'السلام عليك ورحمة الله', 'As-Salāmu ‘alayk wa rahmatullāh']] },
  ],
  6032: [ // congratulating the newly married
    { lines: [[0, 'تزوجت امرأة', 'I married a woman'], [1, 'بارك الله لك', 'May Allah grant you blessing']], also: [['وَزْنُ نواة من ذهب', 'A date seed weight of gold'], ['ما أصدقتها؟', 'How much did you give her as dowry?']] },
  ],
};
function chatCard(x: { id: number; a: string; t: string }, key: string, item: number, round: number, rnd: () => number): Card | null {
  const all = CHATS[x.id];
  if (!all) return null;
  const lang = document.documentElement.lang, isAr = lang === 'ar';
  if (!isAr && !lang.startsWith('en')) return null; // only where the lines were checked against the text
  const c = all[round % all.length];
  const say = (l: [string, string] | ChatLine) => (l.length === 3 ? (isAr ? l[1] : l[2]) : (isAr ? l[0] : l[1]));
  const src = isAr ? x.a : x.t;
  const lines = c.lines.map(say), extra = (c.also ?? []).map(say);
  if (![...lines, ...extra].every((l) => src.includes(l))) return null;
  // the learner's last line is the gap
  let at = -1; c.lines.forEach((l, k) => { if (l[0] === 1) at = k; });
  if (at < 0) return null;
  const ch = choice(lines[at], [...lines.filter((_, k) => k !== at), ...extra], rnd);
  if (!ch) return null;
  return { k: 'choice', key, item, prompt: ct('c.qChat'), body: [{ t: 'chat', ar: isAr, lines: c.lines.map((l, k) => [l[0], k === at ? '' : lines[k]] as [0 | 1, string]).slice(0, at + 1) }],
    opts: ch.opts.map((label) => ({ label, ar: isAr || undefined })), right: ch.right };
}

// Choose the picture (Marwan 2026-12-08): hadiths that teach an action we can show, with our own characters
// (src/ui/actPics.ts). The right picture is the action as taught; a near-miss (the left hand, drinking standing) and
// other actions are the wrong ones. Only hadiths whose own words teach the action are listed.
const PIC_ASK: Record<number, { ask: Parameters<typeof ct>[0]; act: string; miss?: string }> = {
  3372: { ask: 'c.pEat', act: 'eat-right', miss: 'eat-left' }, 58120: { ask: 'c.pEat', act: 'eat-right', miss: 'eat-left' },
  58122: { ask: 'c.pEat', act: 'eat-right', miss: 'eat-left' },
  5349: { ask: 'c.pDrink', act: 'drink-sit', miss: 'drink-stand' }, 5450: { ask: 'c.pDrink', act: 'drink-sit', miss: 'drink-stand' },
  3444: { ask: 'c.pWudu', act: 'wudu' }, 8381: { ask: 'c.pWudu', act: 'wudu' }, 3368: { ask: 'c.pWudu', act: 'wudu' },
  3361: { ask: 'c.pSalam', act: 'salam' }, 2944: { ask: 'c.pSalam', act: 'salam' }, 3556: { ask: 'c.pSalam', act: 'salam' },
  3174: { ask: 'c.pDua', act: 'dua' },
  3063: { ask: 'c.pSiwak', act: 'siwak' }, 3456: { ask: 'c.pSiwak', act: 'siwak' }, 3572: { ask: 'c.pSiwak', act: 'siwak' },
  8374: { ask: 'c.pSiwak', act: 'siwak' }, 3758: { ask: 'c.pSiwak', act: 'siwak' },
  4813: { ask: 'c.pRoad', act: 'road' }, 3276: { ask: 'c.pRoad', act: 'road' }, 6468: { ask: 'c.pRoad', act: 'road' },
  66527: { ask: 'c.pRoad', act: 'road' }, 4568: { ask: 'c.pRoad', act: 'road' },
  6103: { ask: 'c.pSick', act: 'sick' }, 3706: { ask: 'c.pSick', act: 'sick' }, 6009: { ask: 'c.pSick', act: 'sick' },
  5542: { ask: 'c.pSick', act: 'sick' }, 6270: { ask: 'c.pSick', act: 'sick' },
  3507: { ask: 'c.pEat', act: 'eat-right', miss: 'eat-left' },
  4298: { ask: 'c.pEat', act: 'eat-right', miss: 'eat-left' },
  58121: { ask: 'c.pEat', act: 'eat-right', miss: 'eat-left' },
  58119: { ask: 'c.pEat', act: 'eat-right', miss: 'eat-left' },
  3552: { ask: 'c.pSalam', act: 'salam' },
  3585: { ask: 'c.pSalam', act: 'salam' },
  4243: { ask: 'c.pSalam', act: 'salam' },
  5352: { ask: 'c.pSalam', act: 'salam' },
  5659: { ask: 'c.pSalam', act: 'salam' },
  5384: { ask: 'c.pSalam', act: 'salam' },
  5343: { ask: 'c.pSalam', act: 'salam' },
  3463: { ask: 'c.pSalam', act: 'salam' },
  3317: { ask: 'c.pCover', act: 'cover', miss: 'cover-not' },
  5280: { ask: 'c.pCover', act: 'cover', miss: 'cover-not' },
  10884: { ask: 'c.pCover', act: 'cover', miss: 'cover-not' },
  4252: { ask: 'c.pGive', act: 'charity' },
  5512: { ask: 'c.pGive', act: 'charity' },
  5823: { ask: 'c.pGive', act: 'charity' },
  5813: { ask: 'c.pGive', act: 'charity' },
  10011: { ask: 'c.pGive', act: 'charity' },
  6271: { ask: 'c.pFeed', act: 'feed' },
  5520: { ask: 'c.pFeed', act: 'feed' },
  3042: { ask: 'c.pFeed', act: 'feed' },
  5336: { ask: 'c.pNeighbour', act: 'neighbour' },
  4250: { ask: 'c.pNeighbour', act: 'neighbour' },
  4965: { ask: 'c.pNeighbour', act: 'neighbour' },
  3260: { ask: 'c.pParents', act: 'parents' },
  3365: { ask: 'c.pParents', act: 'parents' },
  3718: { ask: 'c.pParents', act: 'parents' },
  10100: { ask: 'c.pAnimal', act: 'animal' },
  58193: { ask: 'c.pAnimal', act: 'animal' },
  8842: { ask: 'c.pAnimal', act: 'animal' },
  5935: { ask: 'c.pAnimal', act: 'animal' },
  6326: { ask: 'c.pAnimal', act: 'animal' },
  10851: { ask: 'c.pQuran', act: 'quran' },
  5383: { ask: 'c.pQuran', act: 'quran' },
  6258: { ask: 'c.pQuran', act: 'quran' },
  10113: { ask: 'c.pQuran', act: 'quran' },
  65055: { ask: 'c.pQuran', act: 'quran' },
  6276: { ask: 'c.pQuran', act: 'quran' },
  5357: { ask: 'c.pShoes', act: 'shoes-right', miss: 'shoes-left' },
  3018: { ask: 'c.pShoes', act: 'shoes-right', miss: 'shoes-left' },
  3504: { ask: 'c.pLeave', act: 'leave-home' }, 3037: { ask: 'c.pHome', act: 'enter-home' },
  65092: { ask: 'c.pMasjid', act: 'masjid-in' }, 65091: { ask: 'c.pMasjid', act: 'masjid-in' },
  6335: { ask: 'c.pSleep', act: 'sleep-right', miss: 'sleep-left' }, 11258: { ask: 'c.pSleep', act: 'sleep-right', miss: 'sleep-left' },
  2935: { ask: 'c.pLick', act: 'lick' }, 10103: { ask: 'c.pLick', act: 'lick' },
  58123: { ask: 'c.pDrink', act: 'drink-breath', miss: 'drink-blow' }, 5453: { ask: 'c.pDrink', act: 'drink-breath', miss: 'drink-blow' },
  4225: { ask: 'c.pDrink', act: 'drink-breath', miss: 'drink-blow' },
  5369: { ask: 'c.pWalkShoes', act: 'shoes-both', miss: 'shoes-one' },
};
export function picCard(x: { id: number }, key: string, item: number, rnd: () => number): Card | null {
  const p = PIC_ASK[x.id];
  if (!p) return null;
  const n = (id: string) => ACTS.find((a) => a.id === id)?.n ?? 1;
  const one = (id: string) => scene(id, Math.floor(rnd() * n(id)));
  const others = shuffle(ACTS.map((a) => a.id).filter((id) => id !== p.act && id !== p.miss && !id.startsWith(p.act.split('-')[0])), rnd);
  const wrong = [...(p.miss ? [p.miss, p.miss] : []), ...others].slice(0, 3);
  const pics = shuffle([p.act, ...wrong], rnd);
  return { k: 'choice', key, item, prompt: ct(p.ask), opts: pics.map((id, k) => ({ label: String(k + 1), pic: one(id) })), right: pics.indexOf(p.act) };
}

// ---------- memorising the Arabic (spec: fade-out, first letters, spelling, puzzle order) ----------

/** The hadith's Arabic in short lines (6–14 words, cut after a comma or stop where one falls), for memorising a line at a time. */
export function hadithLines(x: Hadith): string[][] {
  const bw = body(x), out: string[][] = [];
  let cur: string[] = [];
  for (const w of bw) {
    cur.push(w);
    if ((cur.length >= 6 && /[،.؛:!؟,]$/.test(w)) || cur.length >= 14) { out.push(cur); cur = []; }
  }
  if (cur.length) { if (cur.length < 4 && out.length) out[out.length - 1].push(...cur); else out.push(cur); }
  return out;
}
const firstLetter = (w: string) => bare(w).charAt(0);
/** The lines worth drilling (Marwan 14 Dec: "it trains the user on 'Umar said'"): never the chain or the narrator's
 *  "he said: I heard the Messenger of Allah ﷺ say:", only the words that teach. Where the source quotes words (« »), the
 *  lines that are mostly quoted words; else the lines after the narrator's opening "…قال:". Indices into hadithLines(). */
export function drillLines(x: Hadith): number[] {
  const lines = hadithLines(x), all = lines.map((_, k) => k);
  if (lines.length <= 1) return all;
  let q = false;
  const inQ = lines.map((l) => l.map((w) => { const open = w.includes('«'), close = w.includes('»'); const r = q || open; if (open) q = true; if (close) q = false; return r; }));
  const quoted = all.filter((k) => inQ[k].filter(Boolean).length * 2 >= lines[k].length);
  if (quoted.length) return quoted;
  // no quote marks: from the first "…he said:" within the opening words on (the chain and its verb left out)
  const flat = lines.flat(), lim = Math.min(25, flat.length >> 1);
  const s = flat.findIndex((w, k) => k < lim && /:$/.test(w));
  if (s < 0) return all;
  let n = 0; const from = lines.findIndex((l) => (n += l.length) > s + 1);
  const rest = all.filter((k) => k >= Math.max(0, from));
  return rest.length ? rest : all;
}
/** Words never asked as a gap: the blessings' words and tiny particles (a gap on them teaches nothing). */
const NOGAP = new Set(['صلى', 'الله', 'عليه', 'وسلم', 'رضي', 'عنه', 'عنهما', 'عنها', 'قال', 'يقول', 'في', 'من', 'على', 'عن', 'ما', 'لا', 'ان', 'او', 'ثم', 'كان', 'كانت', 'الى', 'له', 'لها', 'هو', 'هي', 'ذلك', 'هذا', 'يا']);
export const gapWorthy = (w: string) => { const b = bare(w).replace(/[«»"“”.,،:؛؟!]/g, '').replace(/[أإآٱ]/g, 'ا'); return b.length >= 3 && !NOGAP.has(b) && !NOGAP.has(b.replace(/^و/, '')); };

export type MemoryKind = 'fade' | 'letters' | 'spell' | 'pieces';
/** One memorising card on line `li` of the hadith. `level` 0–3 hides more each time (fade: a quarter of the words up to
 *  all of them). Every answer is the hadith's own words in order; nothing is reworded or cut out of the text shown. */
/** A tap on a hadith's bubble plays its words in Voice A (only when the hadith has a voice; a part without one stays quiet). */
const sayOf = (x: Hadith) => (x.say ? (t: string) => sayText(String(x.id), t) : undefined);
/** The whole hadith once more, word for word (the unit's last lesson and its Boss end on it complete). */
export function wholeCard(x: Hadith, i: number): Card {
  const cv = convo(x); // a conversation closes as its chat once more, under the Arabic
  return { k: 'read', key: `hadith:${x.id}`, item: i, view: [{ t: 'kicker', s: ct('c.hadith') }, box('cc-quote', ar(x.a, 'block'), cv ? null : { t: 'tr', s: x.t }), cv ? { t: 'hchat', head: cv.head, rows: cv.rows, ar: cv.ar, key: cv.key, say: sayOf(x) } : null].filter(Boolean) as V[] };
}

/** Legendary (Marwan 13 Dec: "I hold the whole hadith"): every line of the hadith in order, never a part of it, with no
 *  faint lines and no hints: the first half from first letters, the rest from nothing (with words that don't belong). */
export function legendCards(x: Hadith, i: number, rnd: () => number): Card[] {
  const n = drillLines(x).length, half = Math.ceil(n / 2);
  return Array.from({ length: n }, (_, k) => memoryCard(x, i, k < half ? 'letters' : 'fade', k, 3, rnd, true)).filter((y): y is Card => !!y).map((y) => ({ ...y, hard: true }));
}

export function memoryCard(x: Hadith, i: number, kind: MemoryKind, li: number, level: number, rnd: () => number, plain = false): Card | null {
  const D = drillLines(x), at = D.length ? D[((li % D.length) + D.length) % D.length] : 0;
  const m = memoryCard0(x, i, kind, at, level, rnd, plain, D);
  return m && D.length ? { ...m, ln: at, fmt: kind, lv: level } : m;
}
function memoryCard0(x: Hadith, i: number, kind: MemoryKind, at: number, level: number, rnd: () => number, plain: boolean, D: number[]): Card | null {
  const lines = hadithLines(x);
  if (!lines.length || !lines[at]) return null;
  const line = lines[at], pos = Math.max(0, D.indexOf(at));
  const key = `hadith:${x.id}`, n = line.length;
  // The line in its place (Marwan 13 Dec: a long hadith practised line by line must never lose its context): which line
  // of how many, and the lines either side of it, faint (they never give the answer away: only this line is asked).
  const near = (k: number) => (k >= 0 && k < lines.length ? box('cc-ctx', ar(lines[k].join(' '), 'mid')) : null);
  const ctx = (main: V | null): V[] => (lines.length > 1
    ? [{ t: 'kicker', s: ct('c.lineOf', { k: pos + 1, n: D.length }) }, plain ? null : near(at - 1), main, plain ? null : near(at + 1)].filter(Boolean) as V[]
    : main ? [main] : []);
  if (kind === 'fade') {
    const share = [0.25, 0.5, 0.75, 1][Math.max(0, Math.min(3, level))];
    const want = Math.max(1, Math.round(n * share));
    // the words that teach go first (never a blessing's words or a tiny particle while others are left)
    const worth = line.map((_, k) => k).filter((k) => gapWorthy(line[k])), restW = line.map((_, k) => k).filter((k) => !worth.includes(k));
    const idx = [...shuffle(worth, rnd), ...shuffle(restW, rnd)].slice(0, want).sort((a, b) => a - b);
    const shown = line.map((w, k) => (idx.includes(k) ? '＿＿' : w)).join(' ');
    const extra = shuffle(body(x).filter((w) => !line.includes(w)), rnd).slice(0, level >= 2 ? 2 : 0);
    return { k: 'order', key, item: i, prompt: ct('c.qFade'), body: ctx(box('cc-quote', ar(shown, 'block'))), pieces: idx.map((k) => line[k]), ar: true, extra: extra.length ? extra : undefined };
  }
  if (kind === 'letters') {
    const hint = line.map((w) => `${firstLetter(w)}ـ`).join(' ');
    return { k: 'order', key, item: i, prompt: ct('c.qLetters'), body: ctx(box('cc-quote', ar(hint, 'big'))), pieces: line, ar: true };
  }
  if (kind === 'pieces') {
    const m = n <= 8 ? 3 : 4;
    const pieces = Array.from({ length: m }, (_, k) => line.slice(Math.floor((k * n) / m), Math.floor(((k + 1) * n) / m)).join(' '));
    return new Set(pieces).size === m ? { k: 'order', key, item: i, prompt: ct('c.qOrder'), body: lines.length > 1 ? ctx(null) : undefined, pieces, ar: true } : null;
  }
  // spell: one word of the line, gapped, rebuilt from its letters (4–7 letters; its harakat stay on the line shown after)
  const cand = line.map((w, k) => ({ w, k, b: bare(w) })).filter((c) => c.b.length >= 4 && c.b.length <= 7 && gapWorthy(c.w));
  if (!cand.length) return null;
  const c = cand[Math.floor(rnd() * cand.length)];
  const shown = line.map((w, k) => (k === c.k ? '＿＿' : w)).join(' ');
  return { k: 'order', key, item: i, prompt: ct('c.qSpell'), body: ctx(box('cc-quote', ar(shown, 'block'))), pieces: [...c.b], ar: true, why: line.join(' ') };
}

/** The long English honorific shown as ﷺ (display only; the stored text is unchanged). */
const honor = (s: string) => s.replace(/\s*\((?:may\s+)?(?:allah'?s?\s+)?(?:peace and blessings|blessings and peace)[^)]*\)/gi, ' ﷺ');
type Rows = [0 | 1 | 2 | 3, string][];
/** A hadith that is a conversation (two or more things said, Marwan 13 Dec: chat only where the text has speakers):
 *  its chat rows, each bubble a piece of the source's own words, in order; else null. */
export function convo(x: Hadith): { head: string; rows: Rows; ar: boolean; key?: number } | null {
  if (x.d || !x.t || x.f) return null;
  const c = chatOf(x.t, x.n);
  // every hadith with something said in it is met as a chat (Marwan 14 Dec: the chat for every hadith, never the paragraph)
  if (!c.parts.some((p) => p.k === 'say')) return null;
  const rows: Rows = [];
  for (const p of c.parts) {
    if (p.k === 'nar') { rows.push([3, honor(p.s)]); continue; }
    if (p.lead) rows.push([3, honor(p.lead)]);
    for (const b of p.s) rows.push([p.side === null ? 2 : p.side, honor(b)]);
  }
  // the key line: the bubble sharing most words with the hadith's title (the source's own summary line), at least 4
  const wordsOf = (t: string) => t.toLowerCase().replace(/\p{M}/gu, '').split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2);
  const tw = new Set(wordsOf(x.ti ?? ''));
  let key: number | undefined, best = 3;
  rows.forEach(([w, t], k) => { if (w === 3) return; const n = wordsOf(t).filter((y) => tw.has(y)).length; if (n > best) { best = n; key = k; } });
  // the tag sits where the key passage starts (a key line split over bubbles: the first of them)
  while (key !== undefined && key > 0 && rows[key - 1][0] === rows[key][0] && wordsOf(rows[key - 1][1]).filter((y) => tw.has(y)).length >= 2) key--;
  return { head: honor(c.head), rows, ar: /[\u0600-\u06ff]/.test(x.t), key };
}
/** The hadith met as its chat (lesson 1 of its unit, and again as the unit closes). */
export function meetChat(x: Hadith, i: number): Card | null {
  const c = convo(x);
  return c ? { k: 'read', key: `hadith:${x.id}`, item: i, view: [{ t: 'kicker', s: ct('c.newHadith') }, { t: 'hchat', head: c.head, rows: c.rows, ar: c.ar, key: c.key, say: sayOf(x), step: c.rows.filter((r) => r[0] < 3).length > 1 }, small(ct('c.source', { s: x.s }))] } : null;
}
/** The translation's taught words: the quoted words where the source quotes them, else what follows the narrator's
 *  opening "…said:" (never the chain, never "may Allah be pleased with him" as a gap or a choice). */
export function taughtText(t: string): string {
  const qs = [...t.matchAll(/["“«]\s?([^"”»]{12,}?)\s?["”»]/g)].map((m) => m[1].trim());
  if (qs.length && qs.join(' ').length >= t.length * 0.3) return qs.join(' ');
  const c = t.indexOf(':');
  return c > 0 && c < t.length * 0.4 ? t.slice(c + 1).trim() : t;
}
export function hadithCards(items: Hadith[], i: number, round: number, rnd: () => number, foreign: string[]): Card[] {
  if (items[i].d) return dhikrCards(items, i, round, rnd);
  const x = items[i];
  const key = `hadith:${x.id}`;
  const others = items.filter((_, k) => k !== i);
  const out: Card[] = [];
  const text = [box('cc-quote', { t: 'tr', s: x.t })];
  const arText = [box('cc-quote', ar(x.a, 'block'))];
  const short = [box('cc-quote', { t: 'tr', s: x.ti || x.t })]; // who / where: the hadith's title, not a wall of text
  const bw = body(x);
  const ex = x.e ? sentences(x.e).filter((q) => q.split(/\s+/).length >= 5).slice(0, 8) : [];
  // Round 0 meets the hadith; later rounds ask about it, harder each time.
  if (round === 0) {
    const st = storyCards(x, i, others, rnd), cc = meetChat(x, i);
    if (cc) out.push(cc); // a conversation is met as its chat first, then its Arabic
    if (cc) { /* the chat replaces the paragraph and the part-by-part story (Marwan 14 Dec) */ }
    else if (st.length) out.push(...st);
    else out.push({ k: 'read', key, item: i, view: hadithTeach(x, 1) }); // the chat replaces the paragraph
    const m = hadithMeaning(x);
    if (m) out.push({ k: 'read', key, item: i, view: m });
    // then straight away: which of these is the lesson just shown (the others are other hadiths' lessons)
    const les = x.h?.[0];
    const lc = m && les ? choice(les, foreign.filter((f) => !(x.h ?? []).includes(f)), rnd) : null;
    if (lc) out.push({ k: 'choice', key, item: i, inl: true, prompt: ct('c.qLesson'), why: '', opts: lc.opts.map((label) => ({ label })), right: lc.right });
  } else {
    // a long hadith: its next part in the lessons after, then the whole of it once
    const P = hadithParts(x).length;
    if (P > 1 && round <= P) out.push({ k: 'read', key, item: i, view: hadithTeach(x, round < P ? round + 1 : 0) });
  }
  const makers: (() => Card | null)[] = [
    () => { const c = choice(x.ti, others.map((o) => o.ti), rnd); return c && x.ti ? { k: 'choice', key, item: i, prompt: ct('c.qTitle'), body: text, opts: c.opts.map((label) => ({ label })), right: c.right } : null; },
    () => {
      const mine = x.h?.length ? x.h[Math.floor(rnd() * x.h.length)] : '';
      const c = mine ? choice(mine, foreign, rnd) : null;
      return c ? { k: 'choice', key, item: i, prompt: ct('c.qLesson'), why: '', body: text, opts: c.opts.map((label) => ({ label })), right: c.right } : null;
    },
    () => {
      // the narrator's name alone (Marwan 2026-12-07), and Why? names who reported it and where
      const me = narratorName(x.n), c = me ? choice(me, others.map((o) => narratorName(o.n)), rnd) : null;
      return c ? { k: 'choice', key, item: i, prompt: ct('c.qWho'), body: short, opts: c.opts.map((label) => ({ label })), right: c.right, why: ct('c.whoWhy', { n: me, s: x.s }) } : null;
    },
    () => { const c = choice(x.s, others.map((o) => o.s), rnd); return c ? { k: 'choice', key, item: i, prompt: ct('c.qWhere'), body: short, opts: c.opts.map((label) => ({ label })), right: c.right } : null; },
    () => {
      if (x.f === undefined && document.documentElement.lang === 'ar') return null; // the meaning is the text itself
      if (!arUi()) return null; // an Arabic text to read: only when learning in Arabic
      const c = choice(x.t, others.map((o) => o.t).filter((t) => t.length < x.t.length * 2.2), rnd);
      return c && bw.length <= 40 ? { k: 'choice', key, item: i, prompt: ct('c.qMeaning'), body: arText, opts: c.opts.map((label) => ({ label })), right: c.right } : null;
    },
    () => {
      if (bw.length < 5) return null;
      const at = 2 + Math.floor(rnd() * Math.min(bw.length - 3, 12));
      const c = choice(bw[at], bw.filter((_, k) => k !== at), rnd);
      return c ? { k: 'choice', key, item: i, prompt: ct('c.qNext'), body: [box('cc-quote', ar(`${bw.slice(0, at).join(' ')} …`, 'block'))], opts: c.opts.map((label) => ({ label, ar: true })), right: c.right } : null;
    },
    () => {
      if (bw.length < 4 || bw.length > 40) return null;
      const at = Math.floor(rnd() * bw.length);
      const c = choice(bw[at], bw.filter((_, k) => k !== at), rnd);
      return c ? { k: 'choice', key, item: i, prompt: ct('c.qFill'), body: [box('cc-quote', ar([...bw.slice(0, at), '＿＿', ...bw.slice(at + 1)].join(' '), 'block'))], opts: c.opts.map((label) => ({ label, ar: true })), right: c.right } : null;
    },
    () => {
      if (bw.length < 6 || bw.length > 18) return null;
      const n = bw.length <= 9 ? 3 : 4;
      const pieces = Array.from({ length: n }, (_, k) => bw.slice(Math.floor((k * bw.length) / n), Math.floor(((k + 1) * bw.length) / n)).join(' '));
      return new Set(pieces).size === n ? { k: 'order', key, item: i, prompt: ct('c.qOrder'), body: text, pieces, ar: true } : null;
    },
    () => {
      const w = x.aw ?? [];
      if (document.documentElement.lang !== 'ar' || w.length < 3) return null;
      return { k: 'match', key, item: i, prompt: ct('c.qMatch'), pairs: shuffle(w, rnd).slice(0, 4).map(([a, b]) => [{ label: a, ar: true }, { label: b, ar: true }]) };
    },
    () => (x.t !== x.a && bw.length <= 40 ? bankCard(key, i, x.t, others.map((o) => o.t), arText, rnd, x.f ? 'ltr' : undefined) : null),
    // In the learner's language, from this hadith's own sentences only (plan "How our courses teach", 8 Dec):
    // A one-sentence hadith takes its wrong options from its own explanation (still this hadith, HadeethEnc's words).
    () => { // 10: what comes next
      const ss = sentences(taughtText(x.t)), k = Math.floor(rnd() * ss.length), pool = ss.length > 1 ? ss.filter((_, j) => j !== k) : ex, n = pool.length ? nextOf(ss[k], pool, rnd) : null;
      return n ? { k: 'choice', key, item: i, prompt: ct('c.qNext'), body: [box('cc-quote', { t: 'tr', s: n.body })], opts: n.c.opts.map((label) => ({ label })), right: n.c.right, why: ss[k] } : null;
    },
    () => { // 11: the missing word
      const ss = sentences(taughtText(x.t)), k = Math.floor(rnd() * ss.length), pool = ss.length > 1 ? ss.filter((_, j) => j !== k) : ex, g = pool.length ? gapOf(ss[k], pool, rnd) : null;
      return g ? { k: 'choice', key, item: i, prompt: ct('c.qFill'), body: [box('cc-quote', { t: 'tr', s: g.body })], opts: g.c.opts.map((label) => ({ label })), right: g.c.right, why: ss[k] } : null;
    },
    () => { // 12: its sentences in order (a long hadith: three of them that follow each other)
      const ss = sentences(taughtText(x.t)), k = ss.length > 4 ? Math.floor(rnd() * (ss.length - 2)) : 0, w = ss.length > 4 ? ss.slice(k, k + 3) : ss;
      return w.length >= 3 && w.every((q) => q.split(/\s+/).length <= 30) && new Set(w).size === w.length
        ? { k: 'order', key, item: i, prompt: ct('c.qOrderLines'), pieces: w, ar: false, dir: x.f ? 'ltr' : undefined } : null;
    },
    () => null, // 13: (the word that does not belong: not an approved format, Marwan 14 Dec; never made)
    () => { // 14: build one of its sentences (the Prophet's words ﷺ, its title, where short enough) from tiles
      const fit = (q: string) => { const n = q.split(/\s+/).length; return n >= 4 && n <= 14; };
      const ss = [x.ti, ...sentences(taughtText(x.t))].filter((q, j, a) => q && q !== x.t && a.indexOf(q) === j && fit(q));
      const q = ss.length ? (ss[0] === x.ti && rnd() < 0.5 ? ss[0] : ss[Math.floor(rnd() * ss.length)]) : '';
      return q ? bankCard(key, i, q, [...sentences(taughtText(x.t)).filter((o) => o !== q), ...others.map((o) => o.ti)], [], rnd, x.f ? 'ltr' : undefined) : null;
    },
    () => { // 15: a lesson it teaches (its own benefits; the others are other hadiths' lessons)
      const hs = x.h ?? [], les = hs[Math.floor(rnd() * hs.length)];
      const c = les ? choice(les, foreign.filter((f) => !hs.includes(f)), rnd) : null;
      return c ? { k: 'choice', key, item: i, prompt: ct('c.qLesson'), body: short, opts: c.opts.map((label) => ({ label })), right: c.right } : null;
    },
    () => chatCard(x, key, i, round, rnd), // 16: complete the chat (its own words only)
    () => picCard(x, key, i, rnd), // 17: choose the picture
    () => { // 18: match the halves of its own sentences (the hadith's words and its explanation's, never another's)
      const fit = (q: string) => { const n = q.split(/\s+/).length; return n >= 6 && n <= 22; };
      const ss = shuffle([...new Set([...sentences(taughtText(x.t)), ...ex])].filter(fit), rnd).slice(0, 4);
      const pairs = ss.map((q) => { const w = q.split(/\s+/), m = Math.ceil(w.length / 2); return [{ label: w.slice(0, m).join(' ') }, { label: w.slice(m).join(' ') }] as [Opt, Opt]; });
      return pairs.length >= 3 && new Set(pairs.flatMap((p) => [p[0].label, p[1].label])).size === pairs.length * 2 ? { k: 'match', key, item: i, prompt: ct('c.qMatch'), pairs } : null;
    },
    () => { // 19: true or false: one of its own lessons, or another hadith's
      const hs = x.h ?? [], mine = hs[Math.floor(rnd() * hs.length)], not = foreign.filter((f) => !hs.includes(f));
      if (!mine) return null;
      const real = !not.length || rnd() < 0.5, l = real ? mine : not[Math.floor(rnd() * not.length)];
      return { k: 'choice', key, item: i, prompt: ct('c.qTFLesson'), body: [...short, box('cc-quote', { t: 'tr', s: l })], opts: [{ label: ct('c.true') }, { label: ct('c.false') }], right: real ? 0 : 1, why: real ? '' : mine };
    },
    () => { // 20: type the missing word of one of its sentences
      const ss = sentences(taughtText(x.t)), k = Math.floor(rnd() * ss.length), pool = ss.length > 1 ? ss.filter((_, j) => j !== k) : ex, g = pool.length ? gapOf(ss[k], pool, rnd) : null;
      return g ? { k: 'type', key, item: i, prompt: ct('c.qTypeGap'), body: [box('cc-quote', { t: 'tr', s: g.body })], answers: [g.c.opts[g.c.right]], ar: false } : null;
    },
    () => { // 21: retired (Marwan 22 Dec): its blank sat under the cut; the wording is recalled by formats that show all they ask
      const cv = convo(x); if (!cv) return null;
      const bs = cv.rows.map((r, k) => (r[0] < 3 && r[1].split(' ').length >= 3 ? k : -1)).filter((k) => k >= 0);
      if (bs.length < 3) return null;
      const at = bs[1 + Math.floor(rnd() * (bs.length - 1))], c = choice(cv.rows[at][1], bs.filter((k) => k !== at).map((k) => cv.rows[k][1]), rnd);
      return c ? { k: 'choice', key, item: i, fmt: 'chat', prompt: ct('c.qBubble'), body: [{ t: 'hchat', rows: cv.rows.slice(Math.max(0, at - 3), at + 1).map((r, k, a) => (k === a.length - 1 ? [r[0], ''] : r)), ar: cv.ar, say: sayOf(x) }], opts: c.opts.map((label) => ({ label })), right: c.right } : null;
    },
    () => { // 22: put three messages of the chat back in order
      const cv = convo(x); if (!cv) return null;
      const bs = cv.rows.filter((r) => r[0] < 3).map((r) => r[1]);
      if (bs.length < 3 || new Set(bs).size !== bs.length) return null;
      const st = Math.floor(rnd() * (bs.length - 2));
      return { k: 'order', key, item: i, fmt: 'chat', prompt: ct('c.qBubbles'), pieces: bs.slice(st, st + 3), ar: cv.ar };
    },
    () => { // 23: who said this (only when the source names both speakers: never guessed)
      const cv = convo(x); if (!cv) return null;
      const bs = cv.rows.filter((r) => r[0] < 2);
      if (!bs.some((r) => r[0] === 0) || !bs.some((r) => r[0] === 1)) return null;
      const b = bs[Math.floor(rnd() * bs.length)];
      return { k: 'choice', key, item: i, fmt: 'chat', prompt: ct('c.qWhoSaid'), body: [box('cc-quote', { t: 'tr', s: b[1] })], opts: [{ label: ct('c.prophet') }, { label: ct('c.asker') }], right: b[0] };
    },
  ];
  // Easier makers first in early rounds (title, lesson, who); the Arabic ones later.
  // a conversation's chat questions take one place each round (21 missing message, 22 order, 23 who said it)
  // never who narrated it or which book (Marwan 14 Dec: drill what it teaches, not the chain): makers 2 and 3 are left out
  const order = round <= 1 ? [17, 23, 0, 16, 19, 1, 11, 18, 15, 9, 10, 14, 4, 5] : round === 2 ? [10, 22, 17, 16, 18, 20, 5, 9, 19, 13, 15, 6, 1, 14, 12, 7, 4, 8, 0] : [12, 23, 20, 16, 17, 18, 13, 19, 14, 7, 6, 9, 11, 15, 5, 8, 1, 4];
  for (const m of order) {
    const c = makers[m]();
    if (c) { out.push(c); if (out.filter((y) => y.k !== 'read' && !y.inl).length >= 4) break; }
  }
  return out;
}

// ---------- Quran (Understand and Arabic) ----------

/** One ayah with what a lesson needs: its words, their meanings, its translation, a way to hear it. */
export interface Ayah { s: number; a: number; ref: string; words: string[]; glosses: string[]; tr: string; trDir: string; play: () => void }

/** The ayah's words without its ayah-number glyph (the number is not a word of the ayah). */
export const ayahWords = (ws: string[]) => ws.map((w) => w.replace(/\s*[٠-٩]+$/, ''));

export function ayahCard(x: Ayah, kicker = ct('c.newAyah')): V {
  return box('cc-ayah',
    { t: 'kicker', s: `${kicker} · ${x.ref}` },
    { t: 'tiles', items: ayahWords(x.words).map((w, k) => [w, x.glosses[k] || '']), test: `ayah:${x.s}:${x.a}`, tr: x.tr, dir: x.trDir },
    play(x.play));
}

export function ayahCards(items: Ayah[], i: number, round: number, rnd: () => number): Card[] {
  const x = items[i];
  const key = `ayah:${x.s}:${x.a}`;
  const ws = ayahWords(x.words);
  const out: Card[] = [];
  const quote = (): V => box('cc-quote', arG(ws.join(' '), 'block', true, x.glosses), small(x.ref));
  if (round === 0) out.push({ k: 'read', key, item: i, view: [ayahCard(x)] });
  const others = items.filter((_, k) => k !== i);
  const wordAt = () => { const k = Math.floor(rnd() * ws.length); return { k, w: ws[k], g: x.glosses[k] }; };
  const makers: (() => Card | null)[] = [
    () => { const c = choice(x.tr, others.map((o) => o.tr), rnd); return c ? { k: 'choice', key, item: i, prompt: ct('c.qMeaning'), body: [quote(), play(x.play)], opts: c.opts.map((label) => ({ label })), right: c.right } : null; },
    () => { const { w, g } = wordAt(); const c = g ? choice(w, ws.filter((y, k) => y !== w && x.glosses[k] !== g), rnd) : null; return c ? { k: 'choice', key, item: i, prompt: ct('c.qWhichWord', { m: g }), opts: c.opts.map((label) => ({ label, ar: true })), right: c.right } : null; },
    () => { const { w, g } = wordAt(); const c = g ? choice(g, x.glosses.filter((y) => y !== g), rnd) : null; return c ? { k: 'choice', key, item: i, prompt: ct('c.qWordMeans'), body: [box('cc-quote', ar(w, 'big', true))], opts: c.opts.map((label) => ({ label })), right: c.right } : null; },
    () => {
      if (ws.length < 4) return null;
      const at = 1 + Math.floor(rnd() * (ws.length - 1));
      const c = choice(ws[at], [...ws.filter((_, k) => k !== at), ...others.flatMap((o) => ayahWords(o.words))], rnd);
      return c ? { k: 'choice', key, item: i, prompt: ct('c.qNext'), body: [box('cc-quote', ar(`${ws.slice(0, at).join(' ')} …`, 'block', true), small(x.ref))], opts: c.opts.map((label) => ({ label, ar: true })), right: c.right } : null;
    },
    () => {
      if (ws.length < 3) return null;
      const at = Math.floor(rnd() * ws.length);
      const c = choice(ws[at], others.flatMap((o) => ayahWords(o.words)), rnd);
      return c ? { k: 'choice', key, item: i, prompt: ct('c.qFill'), body: [box('cc-quote', ar([...ws.slice(0, at), '＿＿', ...ws.slice(at + 1)].join(' '), 'block', true), small(x.ref))], opts: c.opts.map((label) => ({ label, ar: true })), right: c.right } : null;
    },
    () => {
      const c = choice(ws.join(' '), others.map((o) => ayahWords(o.words).join(' ')), rnd);
      return c ? { k: 'choice', key, item: i, prompt: ct('c.qListen'), body: [box('cc-listen', play(x.play))], opts: c.opts.map((label) => ({ label, ar: true })), right: c.right } : null;
    },
    () => {
      if (ws.length < 4 || ws.length > 24) return null;
      const n = ws.length <= 8 ? 3 : 4;
      const pieces = Array.from({ length: n }, (_, k) => ws.slice(Math.floor((k * ws.length) / n), Math.floor(((k + 1) * ws.length) / n)).join(' '));
      return new Set(pieces).size === n ? { k: 'order', key, item: i, prompt: ct('c.qOrder'), body: [box('cc-quote', { t: 'tr', s: x.tr, dir: x.trDir }, small(x.ref))], pieces, ar: true } : null;
    },
    () => {
      if (ws.length < 2 || ws.length > 8 || x.glosses.some((g) => !g)) return null;
      return new Set(x.glosses).size === ws.length ? { k: 'order', key, item: i, prompt: ct('c.qBuild'), body: [quote()], pieces: x.glosses.slice(0, ws.length), ar: false } : null;
    },
    () => {
      const pairs = shuffle(ws.map((w, k) => [w, x.glosses[k]] as [string, string]).filter(([, g]) => g), rnd);
      const seenW = new Set<string>(), seenG = new Set<string>();
      const uniq = pairs.filter(([w, g]) => !seenW.has(w) && !seenG.has(g) && seenW.add(w) && seenG.add(g)).slice(0, 4);
      return uniq.length >= 3 ? { k: 'match', key, item: i, prompt: ct('c.qMatch'), pairs: uniq.map(([w, g]) => [{ label: w, ar: true }, { label: g }]) } : null;
    },
    () => bankCard(key, i, x.tr, others.map((o) => o.tr), [quote()], rnd, x.trDir),
    () => { // 10: listening comprehension: hear it (no text), pick what it means
      const c = choice(x.tr, others.map((o) => o.tr), rnd);
      return c ? { k: 'choice', key, item: i, prompt: ct('c.qHearMeans'), body: [box('cc-listen', play(x.play))], opts: c.opts.map((label) => ({ label })), right: c.right } : null;
    },
    () => { // 11: tap what you hear: its words from tiles, two of them from the other ayat
      if (ws.length < 3 || ws.length > 10) return null;
      const extra = shuffle(others.flatMap((o) => ayahWords(o.words)).filter((w) => !ws.includes(w)), rnd).slice(0, 2);
      return new Set(ws).size === ws.length ? { k: 'order', key, item: i, prompt: ct('c.qListen'), body: [box('cc-listen', play(x.play))], pieces: ws, ar: true, extra } : null;
    },
    () => { // 12: translate by typing: a word of it, its meaning typed (close spelling accepted)
      const cand = ws.map((w, k) => ({ w, g: x.glosses[k] })).filter(({ g }) => g && g.split(/\s+/).length <= 3 && !/[()\[\]]/.test(g));
      const p = cand[Math.floor(rnd() * cand.length)];
      return p ? { k: 'type', key, item: i, prompt: ct('c.qTypeMeaning'), body: [box('cc-quote', ar(p.w, 'big', true))], answers: [p.g], ar: false } : null;
    },
    () => { // 13: true or false: this ayah's own translation, or another ayah's of the unit
      const o = others.filter((y) => y.tr !== x.tr), real = !o.length || rnd() < 0.5, tr = real ? x.tr : o[Math.floor(rnd() * o.length)].tr;
      return { k: 'choice', key, item: i, prompt: ct('c.qTF'), body: [quote(), box('cc-quote', { t: 'tr', s: tr })], opts: [{ label: ct('c.true') }, { label: ct('c.false') }], right: real ? 0 : 1, why: real ? '' : x.tr };
    },
  ];
  const order = round <= 1 ? [0, 10, 13, 2, 1, 9, 5, 8, 3] : round === 2 ? [11, 3, 13, 9, 4, 8, 10, 7, 5, 0] : [12, 6, 11, 13, 9, 4, 3, 7, 1, 2];
  for (const m of order) {
    const c = makers[m]();
    if (c) { out.push(c); if (out.length >= (round === 0 ? 5 : 4)) break; }
  }
  return out;
}

// ---------- Arabic: words and letters ----------

/** A frequent Quran word, with its meaning where it first appears and that ayah. */
export interface Word { w: string; gloss: string; ayah: Ayah; at: number; count: number }

export function wordCards(items: Word[], i: number, round: number, rnd: () => number): Card[] {
  const x = items[i];
  const key = `word:${x.ayah.s}:${x.ayah.a}:${x.at}`;
  const others = items.filter((_, k) => k !== i && items[k].gloss !== x.gloss);
  // a wrong pick says what it really is (that word and its own Quran.com meaning)
  const noteBy = (label: string, by: 'w' | 'gloss') => { const o = others.find((y) => y[by] === label); return o ? `${o.w} = ${o.gloss}` : undefined; };
  const out: Card[] = [];
  if (round === 0) out.push({ k: 'read', key, item: i, view: [box('cc-word',
    { t: 'kicker', s: ct('c.newWord') }, ar(x.w, 'big', true), { t: 'gloss', s: x.gloss },
    box('cc-quote', arG(ayahWords(x.ayah.words).join(' '), 'block', true, x.ayah.glosses), small(x.ayah.ref)), play(x.ayah.play))] });
  const ws = ayahWords(x.ayah.words);
  const makers: (() => Card | null)[] = [
    () => { const c = choice(x.gloss, others.map((o) => o.gloss), rnd); return c ? { k: 'choice', key, item: i, prompt: ct('c.qWordMeans'), body: [box('cc-quote', ar(x.w, 'big', true))], opts: c.opts.map((label) => ({ label, note: noteBy(label, 'gloss') })), right: c.right } : null; },
    () => { const c = choice(x.w, others.map((o) => o.w), rnd); return c ? { k: 'choice', key, item: i, prompt: ct('c.qWhichWord', { m: x.gloss }), opts: c.opts.map((label) => ({ label, ar: true, note: noteBy(label, 'w') })), right: c.right } : null; },
    () => {
      const c = choice(ws[x.at], others.map((o) => o.w), rnd);
      return c ? { k: 'choice', key, item: i, prompt: ct('c.qFill'), body: [box('cc-quote', ar([...ws.slice(0, x.at), '＿＿', ...ws.slice(x.at + 1)].join(' '), 'block', true), small(x.ayah.ref))], opts: c.opts.map((label) => ({ label, ar: true })), right: c.right } : null;
    },
    () => {
      const pick = shuffle([x, ...others], rnd).slice(0, 4);
      const g = new Set(pick.map((p) => p.gloss));
      return g.size === pick.length && pick.length >= 3 ? { k: 'match', key, item: i, prompt: ct('c.qMatch'), pairs: pick.map((p) => [{ label: p.w, ar: true }, { label: p.gloss }]) } : null;
    },
    () => { // 4: type what you hear (from level 3: wordLevel); the word's own recitation from Quran.com
      if (round < 2 || ODD_WORDS.has(`${x.ayah.s}:${x.ayah.a}`)) return null; // where Quran.com's word places differ from ours: never a wrong sound
      const url = wordAudio(x.ayah.s, x.ayah.a, x.at);
      return { k: 'type', key, item: i, prompt: ct('c.qTypeHear'), body: [box('cc-listen', play(() => playUrl(url)))], answers: [x.w], ar: true };
    },
    () => { // 5: translate by typing: the word shown, its meaning typed
      if (round < 2 || x.gloss.split(/\s+/).length > 3) return null;
      return { k: 'type', key, item: i, prompt: ct('c.qTypeMeaning'), body: [box('cc-quote', ar(x.w, 'big', true))], answers: x.gloss.split(/\s*[/;,]\s*/).flatMap((g) => [g, g.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim()]).filter(Boolean), ar: false };
    },
    () => { // 6: hear the word alone, pick what it means
      if (ODD_WORDS.has(`${x.ayah.s}:${x.ayah.a}`)) return null;
      const url = wordAudio(x.ayah.s, x.ayah.a, x.at), c = choice(x.gloss, others.map((o) => o.gloss), rnd);
      return c ? { k: 'choice', key, item: i, prompt: ct('c.qHearMeans'), body: [box('cc-listen', play(() => playUrl(url)))], opts: c.opts.map((label) => ({ label })), right: c.right } : null;
    },
    () => { // 7: hear the word alone, pick it (the Arabic words of the unit as options)
      if (ODD_WORDS.has(`${x.ayah.s}:${x.ayah.a}`)) return null;
      const url = wordAudio(x.ayah.s, x.ayah.a, x.at), c = choice(x.w, others.map((o) => o.w), rnd);
      return c ? { k: 'choice', key, item: i, prompt: ct('c.qListen'), body: [box('cc-listen', play(() => playUrl(url)))], opts: c.opts.map((label) => ({ label, ar: true })), right: c.right } : null;
    },
    () => { // 8: true or false: the word and its meaning, or another word's meaning
      const real = !others.length || rnd() < 0.5, g = real ? x.gloss : others[Math.floor(rnd() * others.length)].gloss;
      return { k: 'choice', key, item: i, prompt: ct('c.qTF'), body: [box('cc-word', ar(x.w, 'big', true), { t: 'gloss', s: g })], opts: [{ label: ct('c.true') }, { label: ct('c.false') }], right: real ? 0 : 1, why: real ? '' : x.gloss };
    },
  ];
  const order = round <= 1 ? [0, 7, 1, 6, 8, 3, 2] : round === 2 ? [2, 6, 8, 3, 7, 5, 1, 0] : [4, 1, 6, 8, 3, 7, 2, 5, 0];
  for (const m of order) {
    const c = makers[m]();
    if (c) { out.push(c); if (out.length >= (round === 0 ? 4 : 3)) break; }
  }
  return out;
}

/** A letter, with Quran words that hold it and words that do not (from the unit's ayat). */
const LETTERS = 'ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي'.split(' ');
export interface Letter { l: string; has: string[]; starts: string[]; not: string[] }

export function letterCards(items: Letter[], i: number, round: number, rnd: () => number): Card[] {
  const x = items[i];
  const key = `letter:${x.l}`;
  const out: Card[] = [];
  if (round === 0) out.push({ k: 'read', key, item: i, view: [box('cc-word',
    { t: 'kicker', s: ct('c.newLetter') }, ar(x.l, 'huge'),
    { t: 'tiles', items: x.starts.slice(0, 3).map((w) => [w, null]) })] });
  const makers: (() => Card | null)[] = [
    () => { const r = x.starts[Math.floor(rnd() * x.starts.length)]; const c = r ? choice(r, x.not, rnd) : null; return c ? { k: 'choice', key, item: i, prompt: ct('c.qStarts', { l: x.l }), opts: c.opts.map((label) => ({ label, ar: true })), right: c.right } : null; },
    () => { const r = x.has[Math.floor(rnd() * x.has.length)]; const c = r ? choice(r, x.not, rnd, 4) : null; return c ? { k: 'choice', key, item: i, prompt: ct('c.qLetter', { l: x.l }), opts: c.opts.map((label) => ({ label, ar: true })), right: c.right } : null; },
    () => {
      const others = items.filter((_, k) => k !== i);
      const pairs = shuffle([x, ...others], rnd).slice(0, 4).map((y) => [{ label: y.l, ar: true }, { label: y.starts[0] ?? y.has[0], ar: true }] as [Opt, Opt]);
      return pairs.length >= 3 && pairs.every((p) => p[1].label) && new Set(pairs.map((p) => p[1].label)).size === pairs.length ? { k: 'match', key, item: i, prompt: ct('c.qMatch'), pairs } : null;
    },
    // the word shown, which letter it starts with (the other letters of this unit as options)
    () => {
      const w = x.starts[Math.floor(rnd() * x.starts.length)];
      const others = [...items.filter((_, k) => k !== i).map((y) => y.l), ...LETTERS.filter((l) => l !== x.l)];
      const c = w ? choice(x.l, others.filter((l, k, a) => a.indexOf(l) === k), rnd) : null;
      return c ? { k: 'choice', key, item: i, prompt: ct('c.qFirst'), body: [box('cc-quote', ar(w, 'big'))], opts: c.opts.map((label) => ({ label, ar: true })), right: c.right } : null;
    },
    // the odd one out: the one word without the letter
    () => { const r = x.not[Math.floor(rnd() * x.not.length)]; const c = r && x.has.length >= 2 ? choice(r, x.has, rnd) : null; return c ? { k: 'choice', key, item: i, prompt: ct('c.qNoLetter', { l: x.l }), opts: c.opts.map((label) => ({ label, ar: true })), right: c.right } : null; },
    // 5: trace it with a finger (where the screen can draw: `cardKit.draw`)
    () => (cardKit.draw ? { k: 'trace', key, item: i, prompt: ct('c.qTrace', { l: x.l }), letter: x.l } : null),
  ];
  const order = round === 0 ? [5, 0, 3, 1, 4, 2] : round === 1 ? [0, 3, 5, 1, 4, 2] : [1, 5, 4, 2, 3, 0];
  for (const m of order) {
    const c = makers[m]();
    if (c) { out.push(c); if (out.length >= (round === 0 ? 5 : 4)) break; }
  }
  return out;
}

/** A bottom sheet for the course screens (course picker, guidebook, report). */
export function csheet(cls: string, title: string, ...body: (Node | string)[]): HTMLDialogElement {
  const d = h('dialog', { class: `sheet bottom ${cls}` },
    h('div', { class: 'sheet-head' }, h('h2', {}, title), h('button', { class: 'icon-btn', type: 'button', 'aria-label': '✕', onclick: () => d.close() }, '✕')),
    ...body);
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  window.addEventListener('hashchange', () => d.close(), { once: true });
  document.body.append(d);
  d.showModal();
  return d;
}
