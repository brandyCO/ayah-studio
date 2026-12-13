// Voice A (Marwan 13 Dec): the course's computer voice (VoxCPM2), one clip per line of a hadith, Arabic and English.
// Every Arabic clip passed the harakat check word by word when it was made (a failed line has no clip: "audio coming");
// its words carry their times, so any phrase or single word of a line can be played. One shared speaker for every
// format (Marwan 13 Dec): before an answer it is only ever asked for what is on screen, after it the whole line.
// Never plays over a recitation (Media Session playing), nor with "Can't listen now" on.
import { Capacitor } from '@capacitor/core';
import { FILES } from '../net';
import { PUBLIC_URL } from '../cloud/config';
import { file } from './courses';
import { listenOff } from './courseOpts';

export interface VoiceLine { f: string; t: string; /** each word's [start, end] in s (Arabic) */ w?: ([number, number] | null)[] }
export interface Voice { ar: (VoiceLine | null)[]; en: (VoiceLine | null)[] }

const COURSE = 'arbain';
const got = new Map<string, Promise<Voice | null>>();
/** A hadith's voice, or null when it has none yet (offline before a first look, or not made). */
export function voiceOf(id: string): Promise<Voice | null> {
  if (!got.has(id)) got.set(id, file<Voice>(`data/courses/${COURSE}/voice/${id}.json`).catch(() => { got.delete(id); return null; }));
  return got.get(id)!;
}
const url = (id: string, f: string) => {
  const p = `data/courses/${COURSE}/voice/${id}/${f}`;
  return Capacitor.isNativePlatform() && FILES ? `${FILES}/${p}` : Capacitor.isNativePlatform() ? PUBLIC_URL + p : `./${p}`;
};
const bare = (s: string) => s.replace(/[ً-ٰٟۖ-ۭ«»"“”.,،:؛؟!?()]/g, '').replace(/[أإآٱ]/g, 'ا').trim();

let el: HTMLAudioElement | null = null, stopAt = 0, timer = 0, queue: (() => void)[] = [];
export const voiceBusy = () => !!el && !el.paused;
export function stopVoice() { queue = []; clearTimeout(timer); if (el) { el.pause(); } }
const canPlay = () => !listenOff() && navigator.mediaSession?.playbackState !== 'playing';
function playSpan(src: string, from = 0, to = 0, rate = 1): Promise<void> {
  return new Promise((done) => {
    clearTimeout(timer);
    el ??= new Audio();
    const a = el; a.src = src; a.playbackRate = rate; (a as { preservesPitch?: boolean }).preservesPitch = true;
    const end = () => { a.onended = null; done(); };
    a.onended = end; a.onerror = end;
    a.currentTime = from; stopAt = to;
    void a.play().catch(end);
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
/** Play exactly `text` (a phrase of one line, as written: words matched without their marks) if a clip holds it. */
export async function sayText(id: string, text: string, slow = false): Promise<boolean> {
  const v = await voiceOf(id);
  if (!v || !canPlay()) return false;
  const want = text.split(/\s+/).map(bare).filter(Boolean);
  if (!want.length) return false;
  for (const lang of ['ar', 'en'] as const) for (const l of v[lang]) {
    if (!l) continue;
    const ws = l.t.split(/\s+/).map(bare);
    for (let k = 0; k + want.length <= ws.length; k++) {
      if (!want.every((w, j) => ws[k + j] === w)) continue;
      const whole = k === 0 && want.length === ws.length;
      if (whole) { stopVoice(); await playSpan(url(id, l.f), 0, 0, slow ? 0.75 : 1); return true; }
      const a = l.w?.[k], b = l.w?.[k + want.length - 1];
      if (!a || !b) return false; // a part of a line needs the words' times (Arabic only)
      stopVoice(); await playSpan(url(id, l.f), Math.max(0, a[0] - 0.05), b[1] + 0.08, slow ? 0.75 : 1); return true;
    }
  }
  return false;
}
