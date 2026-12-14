// Voice A (Marwan 13 Dec): the course's computer voice (VoxCPM2), one clip per line of a hadith, Arabic and English.
// Every Arabic clip passed the harakat check word by word when it was made (a failed line has no clip: "audio coming");
// its words carry their times, so any phrase or single word of a line can be played. One shared speaker for every
// format (Marwan 13 Dec): before an answer it is only ever asked for what is on screen, after it the whole line.
// Never plays over a recitation (Media Session playing), nor with "Can't listen now" on.
import { Capacitor } from '@capacitor/core';
import { FILES } from '../net';
import { PUBLIC_URL } from '../cloud/config';
import { file } from './courses';
import { courseOpts, listenOff } from './courseOpts';

export interface VoiceLine { f: string; t: string; /** each word's [start, end] in s (Arabic) */ w?: ([number, number] | null)[] }
export interface Voice { ar: (VoiceLine | null)[]; en: (VoiceLine | null)[] }

const COURSE = 'arbain';
const got = new Map<string, Promise<Voice | null>>();
/** A hadith's voice, or null when it has none yet (offline before a first look, or not made). */
export function voiceOf(id: string): Promise<Voice | null> {
  if (!got.has(id)) got.set(id, file<Voice>(`data/courses/${COURSE}/voice/${id}.json`).catch(() => { got.delete(id); return null; }));
  return got.get(id)!;
}
/** Where a clip is: in the app first (the first units ship with it, scripts/late-files.sh), else the files host. */
const url = (id: string, f: string): string[] => {
  const p = `data/courses/${COURSE}/voice/${id}/${f}`;
  if (!Capacitor.isNativePlatform()) return [`./${p}`];
  return [`./${p}`, FILES ? `${FILES}/${p}` : PUBLIC_URL + p];
};
/** clips the app does not hold, so later lines go straight to the files host */
const away = new Set<string>();
const bare = (s: string) => s.replace(/[ً-ٰٟۖ-ۭ«»"“”.,،:؛؟!?()]/g, '').replace(/[أإآٱ]/g, 'ا').trim();

let el: HTMLAudioElement | null = null, stopAt = 0, timer = 0, queue: (() => void)[] = [];
export const voiceBusy = () => !!el && !el.paused;
export function stopVoice() { queue = []; clearTimeout(timer); delete document.documentElement.dataset.voicing; if (el) { el.pause(); } }
const canPlay = () => !listenOff() && navigator.mediaSession?.playbackState !== 'playing';
function playSpan(srcs: string[], from = 0, to = 0, rate = 1): Promise<void> {
  const local = srcs[0], rest = srcs.slice(1);
  const dir = local.slice(0, local.lastIndexOf('/'));
  const src = rest.length && away.has(dir) ? rest[0] : local;
  return new Promise((done) => {
    clearTimeout(timer);
    el ??= new Audio();
    if (courseOpts().slow) rate = Math.min(rate, 0.75);
    const a = el; a.src = src; a.playbackRate = rate; (a as { preservesPitch?: boolean }).preservesPitch = true;
    // while the voice speaks no answer sound plays over it (sfx.ts reads this mark)
    const end = () => { a.onended = null; delete document.documentElement.dataset.voicing; done(); };
    document.documentElement.dataset.voicing = '1';
    a.onended = end;
    // not in the app (a later unit): the files host, and later lines of that hadith go there first
    a.onerror = () => { if (src === local && rest.length) { away.add(dir); a.onended = null; clearTimeout(timer); void playSpan(rest, from, to, rate).then(done); } else end(); };
    a.currentTime = from; stopAt = to;
    void a.play().catch((e: unknown) => { if (src === local && rest.length && (e as Error)?.name === 'NotSupportedError') return; end(); }); // a missing file: onerror moves on
    if (to > from) timer = window.setTimeout(() => { a.pause(); end(); }, ((to - from) / rate) * 1000 + 60);
  });
}

/** Play a hadith's lines in order (lang: 'ar' or the reader's 'en'), from line `from` to `to` (inclusive). */
export async function sayLines(id: string, lang: 'ar' | 'en', from = 0, to = 99, slow = false): Promise<boolean> {
  const v = await voiceOf(id), ls = v?.[lang];
  if (!ls || !canPlay()) return false;
  stopVoice();
  const mine = queue = [];
  for (const l of ls.slice(from, to + 1)) { if (queue !== mine) break; if (l) await playSpan(url(id, l.f), 0, 0, slow ? 0.75 : 1); }
  return true;
}
/** Where `text` (a phrase of the hadith as written: words matched without their marks, even across lines) is in the
 *  voice: the spans to play, or null (not there, or on a line that failed its check). */
function spansOf(v: Voice, text: string): [VoiceLine, number, number][] | null {
  const want = text.split(/\s+/).map(bare).filter(Boolean);
  if (!want.length) return null;
  for (const lang of ['ar', 'en'] as const) {
    const flat: { l: VoiceLine | null; k: number; n: number }[] = [];
    for (const l of v[lang]) { if (!l) { flat.push({ l: null, k: -1, n: 0 }); continue; } const ws = l.t.split(/\s+/); ws.forEach((_, k) => flat.push({ l, k, n: ws.length })); }
    const ws = flat.map((x) => (x.l ? bare(x.l.t.split(/\s+/)[x.k]) : '\u0000'));
    for (let i = 0; i + want.length <= ws.length; i++) {
      if (!want.every((w, j) => ws[i + j] === w)) continue;
      const lines = [...new Set(flat.slice(i, i + want.length).map((x) => x.l!))];
      const first = flat[i], last = flat[i + want.length - 1];
      const spans: [VoiceLine, number, number][] = [];
      for (const l of lines) {
        const s0 = l === first.l && first.k > 0 ? l.w?.[first.k]?.[0] : 0, e0 = l === last.l && last.k < last.n - 1 ? l.w?.[last.k]?.[1] : 0;
        if (s0 === undefined || e0 === undefined) return null; // a part of a line needs its words' times (Arabic only)
        spans.push([l, Math.max(0, s0 - (s0 ? 0.05 : 0)), e0 ? e0 + 0.08 : 0]);
      }
      return spans;
    }
  }
  return null;
}
/** Which of these phrases can be played (asked ahead, so a listening card is only made for a line with a voice). */
export async function voicedOf(id: string, texts: string[]): Promise<boolean[]> {
  const v = await voiceOf(id);
  return texts.map((t) => !!v && !!spansOf(v, t));
}
/** Play exactly `text` (a phrase of the hadith as written). */
export async function sayText(id: string, text: string, slow = false): Promise<boolean> {
  const v = await voiceOf(id);
  if (!v || !canPlay()) return false;
  const spans = spansOf(v, text);
  if (!spans) return false;
  stopVoice();
  const mine = queue = [];
  for (const [l, f, t] of spans) { if (queue !== mine) break; await playSpan(url(id, l.f), f, t, slow ? 0.75 : 1); }
  return true;
}

// ---------- Chat it out: each friend's own voice (made from the scripts, keyed by who + the line as written) ----------
let chatMap: Promise<Record<string, Record<string, string>> | null> | null = null;
const chatVoices = () => (chatMap ??= file<Record<string, Record<string, string>>>(`data/courses/${COURSE}/voice/chat.json`).catch(() => { chatMap = null; return null; }));
/** Is there a voice for this friend's line? (asked ahead so the bubble can show it is tappable) */
export async function chatHas(lang: string, who: string, t: string) { return !!(await chatVoices())?.[lang]?.[`${who}|${t}`]; }
/** Say a friend's lines one after another (a tap on a bubble: that one line). */
export async function sayChat(lang: string, who: string, lines: string[]): Promise<boolean> {
  const m = (await chatVoices())?.[lang];
  if (!m || !canPlay()) return false;
  stopVoice();
  const mine = queue = [];
  for (const t of lines) { if (queue !== mine) break; const f = m[`${who}|${t}`]; if (f) await playSpan(url('chat', f)); }
  return true;
}
