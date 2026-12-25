// "Follow my voice" in a tasmi': the phone's speech recognition, listening while the learner recites, so the
// hidden words appear as they are said (matching: src/engine/follow.ts). In the Android app: the system
// recogniser through SpeechPlugin.java (on the device where Android has the Arabic pack); in a browser: the
// Web Speech API where it exists (Chrome sends the sound to Google to turn it into text). Only text comes
// back, nothing is kept. A recogniser stops after each pause, so the next utterance starts at once.
// With our harakat server set up (VITE_HARAKAT_URL, server/harakat) and the learner signed in, the phone's
// recogniser is not used: the app records the recitation itself, cuts it at each pause and sends each part
// to the server, which hears it, finds the words said (the same matching) and checks their harakat. The
// audio is checked in memory there and never kept.
import { Cutter, FRAME_MS } from '../engine/cutter';
import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import { account } from '../cloud/auth';
import { supabase } from '../cloud/supabase';
import type { PartResult } from './harakatClips';
import { VOICE_CHECK } from '../voiceCheck';

interface SpeechNative {
  available(): Promise<{ available: boolean; onDevice: boolean; arabic?: 'yes' | 'no' | 'unknown' }>;
  start(o: { lang: string; hints?: string[]; record?: boolean }): Promise<{ onDevice: boolean; way?: string; recording?: boolean; ms?: number }>;
  mic(): Promise<{ granted: boolean }>;
  micSettings(): Promise<void>;
  stop(): Promise<void>;
  clip(o: { from: number; to: number; pcm?: boolean }): Promise<{ audio: string; ms: number }>;
  addListener(e: 'partial' | 'result', f: (d: { text: string; ms?: number }) => void): Promise<PluginListenerHandle>;
  addListener(e: 'end', f: () => void): Promise<PluginListenerHandle>;
  addListener(e: 'error', f: (d: { code: number }) => void): Promise<PluginListenerHandle>;
}
const Speech = registerPlugin<SpeechNative>('Speech');

type WebRec = {
  lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number;
  start(): void; stop(): void; abort(): void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
};
const WebCtor = (): (new () => WebRec) | null => {
  const w = window as unknown as { SpeechRecognition?: new () => WebRec; webkitSpeechRecognition?: new () => WebRec };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};
const native = () => Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('Speech');

// our Cloud Run server (16 Dec 2026); the repo variable HARAKAT_URL overrides it
const HARAKAT = ((import.meta.env.VITE_HARAKAT_URL as string | undefined) || 'https://harakat-674921848576.europe-west1.run.app').replace(/\/+$/, '');
const canRecord = () => !!navigator.mediaDevices?.getUserMedia && typeof AudioContext !== 'undefined';
/** The signed-in learner's token when the harakat server can be used, else null. */
async function serverToken(): Promise<string | null> {
  if (!HARAKAT || !canRecord()) return null;
  try {
    if (!account()) return null;
    const { data } = await (await supabase()).auth.getSession();
    return data.session?.access_token ?? null;
  } catch { return null; }
}
/** Lessons' Follow my voice through the server instead of the phone's recogniser: off for now (owner 16 Dec: the glow
 *  stays on the phone; Recite asks the server per ayah, see cloudCheck). localStorage followServer = 1 turns it on. */
const serverFollow = () => { try { return localStorage.getItem('followServer') === '1'; } catch { return false; } };
/** Whether the harakat are checked too (server set up and signed in). */
export async function followChecksHarakat(): Promise<boolean> { return VOICE_CHECK && serverFollow() && !!(await serverToken()); }

/** The last error the phone's recogniser gave before listening stopped ('failed'), for the message. */
let lastCode = 0;
/** Why Follow my voice stopped with 'failed', in words: no Arabic on the phone's recogniser, or the code. */
export function followFailKey(): { key: 'learn.followNoArabic' | 'learn.followFailedCode'; code: number } {
  return { key: [12, 13, 14, 15].includes(lastCode) ? 'learn.followNoArabic' : 'learn.followFailedCode', code: lastCode };
}
/** In the app: asks for the microphone the native way first, so a refusal is clear (Record me). */
export async function askMic(): Promise<boolean> {
  if (!native()) return true;
  try { return (await Speech.mic()).granted; } catch { return true; }
}

/** Opens the app's page in the phone's settings, where a refused microphone is allowed again (null in a browser). */
export const micSettings = (): (() => void) | null => (native() ? () => void Speech.micSettings().catch(() => {}) : null);

/** A phone whose recogniser failed in Arabic hides the button for 3 days (then tries again: Arabic may have
 * been added since). localStorage `followBroken` = when it failed. */
const BROKEN_DAYS = 3;
const broken = () => { try { return Date.now() - Number(localStorage.getItem('followBroken') || 0) < BROKEN_DAYS * 864e5; } catch { return false; } };
function markBroken(on: boolean) { try { if (on) localStorage.setItem('followBroken', String(Date.now())); else localStorage.removeItem('followBroken'); } catch { /* blocked */ } }

let avail: Promise<boolean> | null = null;
/** Whether the phone's own recogniser can listen to the app's recording (Android: our microphone piped to it). Elsewhere
 *  Recite follows through our server alone, like Tarteel. */
export const phoneRecords = () => native() && Capacitor.getPlatform() === 'android';
/** Whether this phone's recogniser knows Arabic (Recite works without it through the server). */
export function phoneFollows(): Promise<boolean> {
  if (!VOICE_CHECK) return Promise.resolve(false);
  avail ??= native() ? Speech.available().then((r) => r.available && r.arabic !== 'no' && !broken()).catch(() => false) : Promise.resolve(!!WebCtor() && !broken());
  return avail;
}
/** Whether this device can follow a recitation (in the app: only when its recogniser knows Arabic or might). */
export function followSupported(): Promise<boolean> {
  if (!VOICE_CHECK) return Promise.resolve(false); // not in public builds yet (src/voiceCheck.ts)
  avail ??= native() ? Speech.available().then((r) => r.available && r.arabic !== 'no' && !broken()).catch(() => false) : Promise.resolve(!!WebCtor() && !broken());
  return avail.then(async (ok) => ok || (serverFollow() && !!(await serverToken())));
}

export interface FollowHandlers {
  /** The current utterance as heard so far (`final`: the recogniser is done with it). */
  heard(text: string, final: boolean): void;
  /** Listening stopped for good: 'denied' (no microphone), 'failed' (no recogniser), 'quiet' (nothing heard
   * for a while, to spare the battery) or 'stopped'. */
  ended(why: Why): void;
  /** Phrases to expect next (the coming words of the text), given to the recogniser when it can use them. */
  hints?(): string[];
  /** The text from where the reciter is now (words as written): the harakat server matches parts to it. */
  ahead?(): string[];
  /** Where the last ahead() began in the text (Recite's word index): the live connection says which words it read with. */
  base?(): number;
  /** Server only, just before heard(…, true) for the same part: what the server found (indices into the
   * ahead() sent with it; `flags` = said with another haraka) and the part's audio. */
  checked?(r: PartResult, pcm: Int16Array): void;
  /** Recite's cloud follow, just before heard(…, true): when the part was said (performance.now()) and where each word
   *  of the ahead() sent with it lies in it (s). */
  part?(p: { t0: number; t1: number; at: Record<string, [number, number]>; pause: boolean; u0: number; base?: number }): void;
  /** The reciter paused after words already given (the part that tells it holds no new word). */
  paused?(): void;
  /** The phone's recogniser cannot share the microphone with the app's own recording (Android 12 or older, or a
   *  recogniser that ignores it): no audio for the cloud check. Recite then follows through the cloud instead. */
  noShare?(): void;
}
type Why = 'denied' | 'failed' | 'quiet' | 'stopped' | 'limit';
export interface Follower { stop(): void }
/** What listening was like since resetFollowUse() (beta stats, src/ui/followBeta.ts): no audio, no text. */
export interface FollowUse { engine: string; way: string; ms: number; parts: number; runs: number; ended: string; code: number }
let use: FollowUse | null = null;
export const followUse = (): FollowUse | null => use;
export function resetFollowUse() { use = null; }
// Android 13+: the app keeps its own microphone on and pipes it to the recogniser (SpeechPlugin / ClipRecorder), so
// the mic never goes off and on at a pause and Recite can keep whole-ayah clips. The recorder's clock (ms) arrives
// with each event; `recBase` turns performance.now() into it.
let recBase: number | null = null;
const clock = (ms: number | undefined) => { if (typeof ms === 'number' && ms >= 0) recBase = ms - performance.now(); };
/** True while the phone records the recitation itself (clips can be cut): the app's microphone under the recogniser,
 *  or the page's own recording in cloud follow. */
export const recording = () => recBase !== null || ring !== null;
/** A clip between two performance.now() times (≤ 20 s), as base64 Ogg Opus; null when it cannot. */
export async function takeClip(fromPerf: number, toPerf: number): Promise<{ audio: string; ms: number } | null> {
  if (recBase === null || !native()) return null;
  const from = Math.max(0, Math.round(fromPerf + recBase)), to = Math.round(toPerf + recBase);
  if (to - from < 300) return null;
  try { return await Speech.clip({ from, to: Math.min(to, from + 20_000) }); } catch { return null; }
}

// —— Recite mode's cloud check (phase 2): the phone's recogniser keeps the glow; at each ayah's end the ayah's own
// recording (the app's microphone, ClipRecorder) goes to our harakat server, which checks every said word against its
// written form and each one-mark change (server/harakat/kinds.py). Signed in only; nothing is kept on the server.
export interface CloudKind { type: string; heard: string | null; margin: number; conf: number }
/** One mistake the cloud decided (both models joined on the server): `i` into the words sent. */
export interface CloudMistake { i: number; type: string; letter?: number; rule?: string; conf?: number; heard?: string; expect?: string; exp?: number; got?: number }
export interface CloudResult {
  said: number[]; skipped: number[]; kinds: Record<string, CloudKind>; at: Record<string, [number, number]>; ms: number; seconds: number;
  /** with `of` sent: the mistakes and the words this part judged (their older marks are replaced) */
  mistakes?: CloudMistake[]; checked?: number[];
}
/** Where the words sent sit in their ayah: `from` its first word's index, `of` the ayah's word count; `cut`: the audio may
 *  start mid-word (the first word is not judged); `final`: the reciter has left the ayah (its last word is judged). */
/** pe / ns: where the ayah before ended / the next ayah began (s from the window's start), when the server placed them:
 *  the server measures the time left between them for a first / last word left out */
export interface CloudPart { s: number; a: number; from: number; of: number; cut: boolean; final: boolean; pe?: number; ns?: number }
let warmAt = 0;
/** How the last cloud check went, for the Recite bar's honest line: 'ok', or why the ayat are not being checked. */
export type CloudState = 'ok' | 'norec' | 'offline' | 'auth' | 'limit' | 'error';
let cloudState: CloudState = 'ok';
export const cloudStatus = (): CloudState => cloudState;
const failed = (status: number): CloudState => (status === 401 || status === 403 ? 'auth' : status === 429 ? 'limit' : !navigator.onLine ? 'offline' : 'error');
/** Whether Recite can ask the cloud (server set, signed in, the app can record: the phone's microphone or the page's). */
export async function cloudReady(): Promise<boolean> { return VOICE_CHECK && !!HARAKAT && (native() || canRecord()) && !!(await serverToken()); }
/** Wakes the server (Cloud Run scales to zero) when Recite opens, so the first ayah's check does not wait for it. */
export function warmCloud() { void cloudHealth(); }
let healthy: Promise<boolean> | null = null;
/** The server takes the live connection (/live): a server from before it is asked the old way, part by part. */
let liveCap = false;
/** An ayah's check over the live connection while it is open (null: ask with a POST). */
let viaLive: ((pcm: Int16Array, q: Record<string, unknown>) => Promise<Record<string, unknown> | null>) | null = null;
/** The server answers (a cold start takes ~8 s): asked once a minute at most, a failed answer asked again next time. */
export function cloudHealth(): Promise<boolean> {
  if (!HARAKAT) return Promise.resolve(false);
  if (healthy && Date.now() - warmAt < 60_000) return healthy;
  warmAt = Date.now();
  const h = fetch(`${HARAKAT}/health`, { cache: 'no-store', signal: AbortSignal.timeout?.(20_000) })
    .then(async (r) => { if (r.ok) liveCap = !!(await r.json().catch(() => ({})) as { live?: boolean }).live; return r.ok; }).catch(() => false);
  healthy = h;
  void h.then((ok) => { if (!ok && healthy === h) { healthy = null; warmAt = 0; } });
  return h;
}
/** Recite's cloud follow: 'connecting' until the server first answered, then 'on'; `late`: how long the oldest part
 *  still waiting for its answer has waited (ms), so the bar can say "Checking…" when the network is slow. */
let phase: 'off' | 'connecting' | 'on' = 'off';
let oldestAt = 0;
export const cloudPhase = () => phase;
export const cloudLate = () => (oldestAt ? performance.now() - oldestAt : 0);
/** The recitation between two performance.now() times (≤ 30 s), checked against `words` (as written, from the first
 *  word said in that time). Null when it cannot be asked (offline, signed out, limit, too short). */
export async function cloudCheck(fromPerf: number, toPerf: number, words: string[], level: string, part?: CloudPart): Promise<CloudResult | null> {
  if (!HARAKAT) return null;
  const phone = recBase !== null && native();
  if (!phone && !ring) { cloudState = 'norec'; return null; }
  if (toPerf - fromPerf < 600) return null;
  const token = await serverToken();
  if (!token) { cloudState = 'auth'; return null; }
  try {
    let audio: string;
    if (phone) {
      const from = Math.max(0, Math.round(fromPerf + recBase!)), to = Math.min(Math.round(toPerf + recBase!), from + 30_000);
      ({ audio } = await Speech.clip({ from, to, pcm: true }));
    } else {
      const pcm = ringSlice(fromPerf, Math.min(toPerf, fromPerf + 30_000));
      if (!pcm || pcm.length < RATE * 0.6) return null;
      // over the live connection while it is open (the server brings the level up itself)
      const v = viaLive && await viaLive(pcm, { words: words.slice(0, 120), level, ...part });
      if (v) {
        if (v.error) { cloudState = 'error'; return null; }
        const r = v as Partial<CloudResult>;
        cloudState = 'ok';
        return { said: r.said ?? [], skipped: r.skipped ?? [], kinds: r.kinds ?? {}, at: r.at ?? {}, ms: r.ms ?? 0, seconds: r.seconds ?? 0, mistakes: r.mistakes, checked: r.checked };
      }
      audio = b64(louder(pcm));
    }
    warmAt = Date.now();
    const res = await fetch(`${HARAKAT}/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ audio, words: words.slice(0, 120), level, ...part }),
      signal: AbortSignal.timeout?.(40_000), // a cold start is ~8 s; past this the ayah just goes unchecked
    });
    if (!res.ok) { cloudState = failed(res.status); return null; }
    const r = await res.json() as Partial<CloudResult>;
    cloudState = 'ok';
    return { said: r.said ?? [], skipped: r.skipped ?? [], kinds: r.kinds ?? {}, at: r.at ?? {}, ms: r.ms ?? 0, seconds: r.seconds ?? 0, mistakes: r.mistakes, checked: r.checked };
  } catch { cloudState = navigator.onLine ? 'error' : 'offline'; return null; }
}

// —— Recite's cloud follow (owner 22 Dec: on many phones the recogniser will not share the microphone, so no ayah was
// ever checked, "as if I'm reciting to no one"): the page records the recitation itself, cuts it at each short pause (or
// every few seconds) and the server hears each part (our model's own reading, the same one the check uses); its words go
// through the same matching as the phone's recogniser. The last minute stays in memory for the ayah checks. ——
const RING_S = 120;
/** The longest a word held back at a part's end is carried into the next part (ms). */
const HOLD_MAX = 6000;
/** A live part's longest (frames): 0.6 s, so a word lights about a second after it is said (parts waiting behind a slow
 *  answer go together, so shorter parts cost no more server time). */
const PART_MAX = 30;
let cutNow: Cutter | null = null;
let queued = () => 0;
/** Parts of the recording waiting for (or at) the server: the cloud follow is behind the voice by them. */
export const cloudQueue = () => queued();
/** How much voice (ms) the page's recording holds between two performance.now() times; null when it is not recording. */
export function voicedMs(fromPerf: number, toPerf: number): number | null {
  const g = ring, c = cutNow;
  if (!g || !c || toPerf <= fromPerf) return g && c ? 0 : null;
  return c.voiced((fromPerf - g.t0) / FRAME_MS, (toPerf - g.t0) / FRAME_MS) * FRAME_MS;
}
let ring: { pcm: Int16Array; n: number; t0: number } | null = null;
/** The page's recording between two performance.now() times, or null when it no longer holds them. */
function ringSlice(fromPerf: number, toPerf: number): Int16Array | null {
  const g = ring;
  if (!g) return null;
  const size = g.pcm.length;
  let i0 = Math.round((fromPerf - g.t0) * RATE / 1000), i1 = Math.round((toPerf - g.t0) * RATE / 1000);
  if (i0 < Math.max(0, g.n - size - RATE / 10)) return null; // no longer held: a part cut short would read as words skipped
  i0 = Math.max(i0, g.n - size, 0); i1 = Math.min(i1, g.n);
  if (i1 <= i0) return null;
  const out = new Int16Array(i1 - i0);
  for (let i = i0; i < i1; i++) out[i - i0] = g.pcm[i % size];
  return out;
}
/** The reciter's own voice between two performance.now() times (the phone's recording or the page's), brought to a
 *  steady level, for "Hear myself" on a mistake card; null when it is no longer held. */
export async function myVoice(fromPerf: number, toPerf: number): Promise<Int16Array | null> {
  if (toPerf - fromPerf < 200) return null;
  try {
    if (recBase !== null && native()) {
      const from = Math.max(0, Math.round(fromPerf + recBase)), to = Math.min(Math.round(toPerf + recBase), from + 8000);
      const { audio } = await Speech.clip({ from, to, pcm: true });
      const bin = atob(audio), b = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
      return b.length >= 2 ? louder(new Int16Array(b.buffer, 0, b.length >> 1)) : null;
    }
    const pcm = ringSlice(fromPerf, Math.min(toPerf, fromPerf + 8000));
    return pcm && pcm.length > RATE / 10 ? louder(pcm) : null;
  } catch { return null; }
}
/** A soft voice brought up to a steady level (≈ −20 dBFS speech, ≤ 8×, peaks under −1 dBFS), as the model hears best. */
function louder(pcm: Int16Array): Int16Array {
  let peak = 1, e = 0, m = 0;
  for (let i = 0; i < pcm.length; i++) { const v = Math.abs(pcm[i]); if (v > peak) peak = v; }
  const gate = peak / 8;
  for (let i = 0; i < pcm.length; i++) { const v = pcm[i]; if (Math.abs(v) > gate) { e += v * v; m++; } }
  const rms = m ? Math.sqrt(e / m) : peak / 4;
  const gain = Math.max(1, Math.min(8, 3277 / Math.max(rms, 1), 29_164 / peak));
  if (gain === 1) return pcm;
  const out = new Int16Array(pcm.length);
  for (let i = 0; i < pcm.length; i++) out[i] = Math.max(-32768, Math.min(32767, Math.round(pcm[i] * gain)));
  return out;
}
/** Loudness of the last stretch of the phone's own recording (dBFS of its loudest quarter), null when it cannot tell:
 *  speech there while the recogniser hears nothing means the recogniser is not getting the sound. */
async function recentLevel(ms: number): Promise<number | null> {
  if (recBase === null || !native()) return null;
  try {
    const to = Math.round(performance.now() + recBase), { audio } = await Speech.clip({ from: Math.max(0, to - ms), to, pcm: true });
    const bin = atob(audio), n = bin.length >> 1, fr: number[] = [];
    for (let f = 0; f + FRAME <= n; f += FRAME) {
      let e = 0;
      for (let i = f; i < f + FRAME; i++) { const v = ((bin.charCodeAt(2 * i + 1) << 8) | bin.charCodeAt(2 * i)) << 16 >> 16; e += v * v; }
      fr.push(10 * Math.log10(e / FRAME / 1_073_741_824 + 1e-10));
    }
    if (fr.length < 10) return null;
    fr.sort((a, b) => b - a);
    return fr[Math.floor(fr.length / 4)];
  } catch { return null; }
}

/** Starts Recite's cloud follow: the page records, each part is heard by the server. Null when it cannot start.
 *  Parts wait in order while the server wakes or the network drops and are sent again (1, 2, 4… 8 s apart) until the
 *  recording no longer holds them (2 min); a refusal for the account (401) or today's limit (429) ends it. */
export async function startCloudFollow(on: FollowHandlers): Promise<Follower | null> {
  if (!VOICE_CHECK) return null;
  const token = await serverToken();
  if (!token || !HARAKAT) return null;
  let alive = true, lastHeard = Date.now();
  const u = (use ??= { engine: '', way: '', ms: 0, parts: 0, runs: 0, ended: '', code: 0 });
  u.runs++; u.engine = 'cloud';
  // the live connection (below): declared first, as finish() and the quiet check use them
  let live: WebSocket | null = null, liveOk = false, liveFails = 0, seq = 0, sentEnd = -1, ids = 0;
  const sent: { seq: number; t0: number; t1: number; pause: boolean; at: number }[] = [];
  const asks = new Map<number, (r: Record<string, unknown> | null) => void>();

  let stopRec = () => {};
  const finish = (why: Why) => {
    if (!alive) return;
    alive = false; clearInterval(quiet); clearTimeout(retry); clearTimeout(rest); stopRec(); ring = null; cutNow = null; queued = () => 0; phase = 'off'; oldestAt = 0;
    closeLive();
    on.ended(why);
  };
  // quiet = nothing new said (voice in the recording) for a while, not answers late on a slow network
  const quiet = window.setInterval(() => {
    if (Date.now() - lastHeard > QUIET_MS) finish('quiet');
    else if (live && sent.length && performance.now() - sent[0].at > 20_000) live.close(); // stuck: the old way takes over
  }, 2000);
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  } catch (e) { clearInterval(quiet); alive = false; on.ended((e as DOMException)?.name === 'NotAllowedError' ? 'denied' : 'failed'); return null; }
  let ctx: AudioContext;
  try { ctx = new AudioContext({ sampleRate: RATE }); } catch { ctx = new AudioContext(); }
  const step = ctx.sampleRate / RATE;
  const src = ctx.createMediaStreamSource(stream), proc = ctx.createScriptProcessor(2048, 1, 1), sink = ctx.createGain();
  sink.gain.value = 0; src.connect(proc); proc.connect(sink); sink.connect(ctx.destination);
  const g = (ring = { pcm: new Int16Array(RATE * RING_S), n: 0, t0: 0 });
  stopRec = () => { proc.onaudioprocess = null; stream.getTracks().forEach((t) => t.stop()); void ctx.close().catch(() => {}); };
  phase = 'connecting';
  let up = false;
  // cutting (engine/cutter.ts): parts follow on from each other, each ending at a short pause or after PART_MAX
  const cutter = (cutNow = new Cutter(PART_MAX, true));
  const parts: { t0: number; t1: number; pause: boolean }[] = [];
  let busy = false, backoff = 0, retry = 0, utter = '', u0 = 0, lastT1 = 0, rest = 0;
  // where the next part's audio starts when the server held back a word cut at the last part's end (it reads it whole
  // with the next part); null = at the next part's own start
  let held: number | null = null;
  // —— the live connection (owner 23 Dec, "near instant"): each part goes once, as soon as it is cut, and the server reads
  // all that came in each time it is free; the old way (a POST per part, a held word sent again) when it cannot open ——
  const enc = new TextEncoder();
  const frameOf = (head: Record<string, unknown>, pcm: Int16Array) => {
    const h = enc.encode(JSON.stringify(head)), b = new Uint8Array(4 + h.length + pcm.byteLength);
    new DataView(b.buffer).setUint32(0, h.length, true);
    b.set(h, 4); b.set(new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength), 4 + h.length);
    return b;
  };
  function closeLive() {
    viaLive = null;
    const w = live; live = null; liveOk = false;
    for (const f of asks.values()) f(null);
    asks.clear();
    try { w?.close(); } catch { /* gone */ }
  }
  const pumpLive = () => {
    const w = live;
    if (!w || !liveOk || busy) return;
    while (parts.length) {
      const p = parts.shift()!;
      // the audio follows on from the last part sent (a gap under 0.4 s goes with it: the server holds the word being said);
      // the first part after the old way starts at its held word, which the server never got whole
      const from = sentEnd >= 0 ? (p.t0 - sentEnd < 400 ? sentEnd : p.t0)
        : held !== null && held < p.t0 && p.t1 - held <= HOLD_MAX ? held : p.t0;
      const pcm = ringSlice(from, p.t1);
      held = null;
      if (!pcm) continue; // the recording no longer holds it
      const head = { t: 'a', seq, t0: from, t1: p.t1, pause: p.pause, new: from !== sentEnd, words: (on.ahead?.() ?? []).slice(0, 80), base: on.base?.() ?? 0 };
      try { w.send(frameOf(head, pcm)); } catch { parts.unshift(p); return; }
      sent.push({ seq: seq++, t0: p.t0, t1: p.t1, pause: p.pause, at: performance.now() });
      sentEnd = p.t1;
    }
  };
  const openLive = () => {
    if (!alive || live || !liveCap || typeof WebSocket === 'undefined') return;
    let w: WebSocket;
    try { w = new WebSocket(`${HARAKAT.replace(/^http/, 'ws')}/live`); } catch { return; }
    w.binaryType = 'arraybuffer';
    live = w;
    const slow = window.setTimeout(() => { if (!liveOk) w.close(); }, 8000);
    w.onopen = () => w.send(JSON.stringify({ t: 'hello', token }));
    w.onmessage = (ev) => {
      if (typeof ev.data !== 'string' || live !== w) return;
      let r: Record<string, any>;
      try { r = JSON.parse(ev.data); } catch { return; }
      if (r.t === 'ready') {
        clearTimeout(slow); liveOk = true; liveFails = 0; sentEnd = -1;
        viaLive = (pcm, q) => new Promise((ok) => {
          const id = ids++, t = window.setTimeout(() => { asks.delete(id); ok(null); }, 40_000);
          asks.set(id, (x) => { clearTimeout(t); ok(x); });
          try { w.send(frameOf({ t: 'c', id, ...q }, pcm)); } catch { asks.delete(id); clearTimeout(t); ok(null); }
        });
        pumpLive();
      } else if (r.t === 'p') {
        while (sent.length && sent[0].seq <= r.seq) sent.shift();
        oldestAt = sent[0]?.t1 ?? parts[0]?.t1 ?? 0;
        backoff = 0; cloudState = 'ok';
        // where the server's held word begins, should the old way take over
        held = typeof r.upto === 'number' ? Math.min(r.t1, r.t0 + r.upto * 1000) : null;
        took(r, r.t0, { t0: r.p0, t1: r.t1, pause: !!r.pause }, r.base);
      } else if (r.t === 'c') {
        const f = asks.get(r.id); asks.delete(r.id); f?.(r);
      } else if (r.t === 'limit') { cloudState = 'limit'; finish('limit'); }
      else if (r.t === 'auth') w.close();
    };
    w.onclose = () => {
      clearTimeout(slow);
      if (live !== w) return;
      closeLive();
      // what it had not answered goes the old way, from the held word on
      parts.unshift(...sent.splice(0).map(({ t0, t1, pause }) => ({ t0, t1, pause })));
      sentEnd = -1;
      if (alive) { liveFails++; window.setTimeout(openLive, Math.min(60_000, 2000 * 2 ** liveFails)); void send(); }
    };
  };
  /** One answer (a part read, the old way or live): the utterance grows, the words light. */
  const took = (r: { heard?: string; at?: Record<string, [number, number]>; said?: number[]; open?: string | null }, t0: number, p: { t0: number; t1: number; pause: boolean }, base?: number) => {
    const text = (r.heard ?? '').trim();
    if (!alive) return;
    // the parts of one breath are one utterance, as the phone's recogniser gives them (growing, final once the voice
    // rested ~0.7 s): a part of one or two words alone often could not be placed (owner 22 Dec: the highlight
    // stopped, then the words after read as passed over)
    clearTimeout(rest);
    if (utter && p.t0 - lastT1 >= 400) { on.heard(utter, true); utter = ''; }
    lastT1 = p.t1;
    // the word still being said (held back) is shown at once as a guess, as a recogniser's partial: it lights the
    // word while it is said, and the next part reads it whole (owner 22 Dec: "not near instant")
    const open = (r.open ?? '').trim();
    if (text || open) {
      if (text) u.parts++;
      if (!utter) u0 = t0;
      // only the words this part heard say where they are: a word it could not hear (unclear, passed over) still gets
      // a place from the aligner, a guess that once moved an ayah's first word onto the next one (its check then
      // opened after the word and read it as wrong)
      const at = r.at && r.said ? Object.fromEntries(Object.entries(r.at).filter(([i]) => r.said!.includes(Number(i)))) : r.at ?? {};
      on.part?.({ t0, t1: p.t1, at, pause: p.pause, u0, base });
      if (text) utter = utter ? `${utter} ${text}` : text;
      const fin = utter.split(' ').length >= 30;
      on.heard(fin || !open ? utter : utter ? `${utter} ${open}` : open, fin);
      if (fin) utter = '';
    } else if (p.pause) on.paused?.();
    // the breath ended once nothing more comes: no part waiting and none being cut (the voice still going on would
    // otherwise end the utterance between two parts and leave each part alone again)
    const settle = () => {
      if (!alive || !utter) return;
      if (parts.length || sent.length || cutter.speaking) { rest = window.setTimeout(settle, 300); return; }
      on.heard(utter, true); utter = '';
    };
    if (utter) rest = window.setTimeout(settle, 1500);
  };
  const send = async () => {
    if (liveOk) { pumpLive(); return; }
    if (busy || !parts.length || !alive || !up) return;
    // parts that waited behind a slow answer go together (one breath, ≤ HOLD_MAX), so on a slow network the
    // highlight never falls further behind
    let n = 1;
    const start = held !== null && held < parts[0].t0 ? held : parts[0].t0;
    while (n < parts.length && parts[n].t0 - parts[n - 1].t1 < 400 && parts[n].t1 - start <= HOLD_MAX) n++;
    const p = { t0: parts[0].t0, t1: parts[n - 1].t1, pause: parts[n - 1].pause };
    // a held word is sent again with this part, unless the voice went on without a word ending for HOLD_MAX
    const t0 = held !== null && held < p.t0 && p.t1 - held <= HOLD_MAX ? held : p.t0, pcm = ringSlice(t0, p.t1);
    if (!pcm) { parts.splice(0, n); held = null; oldestAt = parts[0]?.t1 ?? 0; void send(); return; } // the recording no longer holds it
    busy = true;
    let again = false;
    try {
      const res = await fetch(`${HARAKAT}/check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ audio: b64(louder(pcm)), words: (on.ahead?.() ?? []).slice(0, 80), hold: !p.pause && p.t1 - t0 < HOLD_MAX }),
        signal: AbortSignal.timeout?.(20_000),
      });
      if (!res.ok) {
        cloudState = failed(res.status);
        if (res.status === 429) { finish('limit'); return; }
        if (res.status === 401 || res.status === 403) { finish('failed'); return; }
        if (res.status === 400 || res.status === 413) { parts.splice(0, n); return; } // these parts only: the next ones go on
        again = true; return;
      }
      const r = await res.json() as { heard?: string; at?: Record<string, [number, number]>; upto?: number | null; open?: string | null };
      backoff = 0; cloudState = 'ok';
      parts.splice(0, n);
      // a server from before held words (no `upto` at all): long parts cut at a quiet moment, as then
      if (!('upto' in r)) cutter.mode(150, false);
      held = typeof r.upto === 'number' ? Math.min(p.t1, t0 + r.upto * 1000) : null;
      took(r, t0, p);
    } catch {
      cloudState = navigator.onLine ? 'error' : 'offline';
      again = true;
    } finally {
      busy = false;
      oldestAt = parts[0]?.t1 ?? 0;
      if (alive) {
        if (again) { backoff = Math.min(backoff ? backoff * 2 : 1000, 8000); retry = window.setTimeout(() => void send(), backoff); }
        else window.setTimeout(() => void send(), 0);
      }
    }
  };
  const frame = (db: number) => {
    const c = cutter.push(db);
    if (!c) return;
    const t0 = g.t0 + c.from * FRAME_MS, t1 = g.t0 + c.to * FRAME_MS;
    parts.push({ t0, t1, pause: c.pause }); lastHeard = Date.now();
    if (!oldestAt) oldestAt = t1;
    if (liveOk) pumpLive(); else if (!backoff) void send();
  };
  void (async () => {
    for (let wait = 1000; alive && !up; wait = Math.min(wait * 2, 8000)) {
      if (await cloudHealth()) { up = true; phase = 'on'; openLive(); void send(); return; }
      cloudState = navigator.onLine ? 'error' : 'offline';
      await new Promise((ok) => setTimeout(ok, wait));
    }
  })();

  let acc = 0, accN = 0, pos = 0;
  queued = () => parts.length + sent.length;
  proc.onaudioprocess = (ev) => {
    if (!alive) return;
    const inp = ev.inputBuffer.getChannelData(0);
    if (!g.n) g.t0 = performance.now() - (inp.length / ctx.sampleRate) * 1000;
    for (let i = pos; i < inp.length; i += step) {
      const v = Math.max(-1, Math.min(1, inp[Math.floor(i)]));
      g.pcm[g.n % g.pcm.length] = Math.round(v * 32767); g.n++;
      acc += v * v;
      if (++accN === FRAME) { frame(10 * Math.log10(acc / FRAME + 1e-10)); acc = 0; accN = 0; }
    }
    pos = (pos + Math.ceil((inp.length - pos) / step) * step) - inp.length;
  };
  try { await ctx.resume(); } catch { /* starts on its own */ }
  return { stop: () => finish('stopped') };
}

const QUIET_MS = 20_000;

/** Starts listening in Arabic; keeps listening across pauses until stop(). */
export async function startFollow(on: FollowHandlers): Promise<Follower | null> {
  if (!VOICE_CHECK) return null;
  let alive = true, fails = 0, lastHeard = Date.now();
  let stopNow = () => {};
  lastCode = 0;
  let token: string | null = null;
  const runAt = Date.now();
  const u = (use ??= { engine: '', way: '', ms: 0, parts: 0, runs: 0, ended: '', code: 0 });
  u.runs++;
  const finish = (why: Why) => {
    if (!alive) return;
    stopNow(); alive = false; clearInterval(quiet);
    u.ms += Date.now() - runAt; u.ended = why; u.code = lastCode;
    // the phone's recogniser cannot do it: hide the button on this phone (not when it was the server)
    if (why === 'failed' && !heardAny && !token) { markBroken(true); avail = Promise.resolve(false); }
    on.ended(why);
  };
  const quiet = window.setInterval(() => { if (Date.now() - lastHeard > QUIET_MS) finish('quiet'); }, 2000);
  let heardAny = false;
  const got = (text: string, final: boolean) => { if (final && text.trim()) u.parts++; if (text.trim()) { lastHeard = Date.now(); if (!heardAny) { heardAny = true; markBroken(false); } } on.heard(text, final); };
  token = on.ahead && serverFollow() ? await serverToken() : null;
  if (token) {
    u.engine = 'server';
    const r = await recordParts(token, on, got, finish, () => alive);
    if (!r) { alive = false; clearInterval(quiet); return null; }
    stopNow = r;
    return { stop: () => finish('stopped') };
  }
  if (native()) {
    const subs: PluginListenerHandle[] = [];
    let shareTold = false;
    const again = async () => {
      if (!alive) return;
      try {
        const r = await Speech.start({ lang: 'ar-SA', hints: on.hints?.() ?? [], record: true });
        if (r.recording) clock(r.ms); else { recBase = null; if (on.noShare && !shareTold) { shareTold = true; on.noShare(); } }
        u.engine = `${Capacitor.getPlatform()}${r.onDevice ? '-device' : ''}`; u.way = String(r.way ?? '').slice(0, 80);
      }
      catch (e) { lastCode = lastCode || -1; finish(String((e as { code?: string })?.code ?? e).includes('denied') ? 'denied' : 'failed'); }
    };
    subs.push(await Speech.addListener('partial', (d) => { clock(d.ms); if (alive && d.text) { fails = 0; got(d.text, false); } }));
    subs.push(await Speech.addListener('result', (d) => { clock(d.ms); if (alive) { if (d.text) fails = 0; got(d.text ?? '', true); } }));
    // 7 no match, 6 silence: just listen again; 8 busy: again a little later; 9 no permission; others a few
    // times, then give up (the plugin has already tried every recogniser on the phone for 12/13)
    let wait = 60;
    subs.push(await Speech.addListener('error', (d) => {
      wait = d.code === 8 ? 400 : 60;
      if (d.code === 9) finish('denied');
      else if (d.code === 8) { if (++fails > 12) { lastCode = 8; finish('failed'); } }
      else if (d.code !== 6 && d.code !== 7 && ++fails > 4) { lastCode = d.code; finish('failed'); }
    }));
    subs.push(await Speech.addListener('end', () => { if (alive) window.setTimeout(() => void again(), wait); }));
    // The app's microphone is piped to the recogniser; one that ignores the pipe hears silence and says nothing while
    // the recording plainly holds a voice: two such looks in a row (~5 s of reciting unheard) and Recite moves on.
    let loud = 0;
    const watch = on.noShare ? window.setInterval(() => {
      if (!alive || heardAny || shareTold || recBase === null) { if (heardAny || shareTold || !alive) clearInterval(watch); return; }
      void recentLevel(2500).then((db) => {
        if (db === null || heardAny || shareTold || !alive) return;
        loud = db > -38 ? loud + 1 : 0;
        if (loud >= 2) { shareTold = true; clearInterval(watch); on.noShare?.(); }
      });
    }, 2500) : 0;
    stopNow = () => { recBase = null; clearInterval(watch); void Speech.stop(); subs.forEach((x) => void x.remove()); };
    await again();
    return { stop: () => finish('stopped') };
  }
  const Ctor = WebCtor();
  if (!Ctor) { alive = false; clearInterval(quiet); return null; }
  u.engine = 'web';
  let r: WebRec;
  const open = () => {
    r = new Ctor();
    r.lang = 'ar-SA';
    r.continuous = true;
    r.interimResults = true;
    r.maxAlternatives = 1;
    // a continuous session gives one result per pause; each is followed on its own from where the last ended
    r.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) got(e.results[i][0].transcript, e.results[i].isFinal);
      fails = 0;
    };
    r.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') finish('denied');
      else if (e.error !== 'no-speech' && e.error !== 'aborted' && ++fails > 4) finish('failed');
    };
    r.onend = () => { if (alive) window.setTimeout(() => { if (alive) try { open(); } catch { finish('failed'); } }, 60); };
    r.start();
  };
  stopNow = () => { try { r.abort(); } catch { /* already stopped */ } };
  try { open(); } catch { alive = false; clearInterval(quiet); return null; }
  return { stop: () => finish('stopped') };
}

// --- the harakat server: record, cut at pauses, check each part in turn ---
const RATE = 16000, FRAME = 320; // 20 ms
const PRE = 15, END_QUIET = 30, MIN_SPEECH = 40, MAX_FRAMES = 600; // 0.3 s before, 0.6 s pause, 0.8 s, 12 s

async function recordParts(token: string, on: FollowHandlers, got: (t: string, f: boolean) => void,
  finish: (why: Why) => void, alive: () => boolean): Promise<(() => void) | null> {
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  } catch (e) {
    finish((e as DOMException)?.name === 'NotAllowedError' ? 'denied' : 'failed');
    return () => {};
  }
  let ctx: AudioContext;
  try { ctx = new AudioContext({ sampleRate: RATE }); } catch { ctx = new AudioContext(); }
  const step = ctx.sampleRate / RATE; // the browser may not record at 16 kHz: take every step-th sample
  const src = ctx.createMediaStreamSource(stream);
  const proc = ctx.createScriptProcessor(2048, 1, 1);
  const sink = ctx.createGain(); sink.gain.value = 0;
  src.connect(proc); proc.connect(sink); sink.connect(ctx.destination);

  const frames: Float32Array[] = [], level: number[] = [];
  let carry = new Float32Array(0), pos = 0, floor = -50;
  let start = -1, quietN = 0, speechN = 0;
  const queue: Int16Array[] = [];
  let busy = false, fails = 0;

  const send = async () => {
    if (busy || !queue.length || !alive()) return;
    busy = true;
    const pcm = queue.shift()!;
    const words = on.ahead?.() ?? [];
    try {
      const res = await fetch(`${HARAKAT}/check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ audio: b64(pcm), words: words.slice(0, 100) }),
      });
      if (res.status === 429) { finish('limit'); return; }
      if (!res.ok) throw new Error(String(res.status));
      const r = await res.json() as PartResult & { heard: string };
      fails = 0;
      if (alive()) { on.checked?.({ said: r.said ?? [], flags: r.flags ?? [], scores: r.scores, at: r.at }, pcm); got(r.heard ?? '', true); }
    } catch {
      if (++fails > 2) { finish('failed'); return; }
      queue.unshift(pcm);
      await new Promise((ok) => window.setTimeout(ok, 800));
    } finally { busy = false; }
    void send();
  };
  const cut = (from: number, to: number) => {
    const n = (to - from) * FRAME, out = new Int16Array(n);
    // a soft voice is brought up to a steady level (≈ −20 dBFS speech, ≤ 8×, peaks kept under −1 dBFS),
    // so quiet words reach the model as clearly as loud ones
    let peak = 1e-6, e = 0, m = 0;
    for (let f = from; f < to; f++) {
      const fr = frames[f];
      for (let i = 0; i < FRAME; i++) peak = Math.max(peak, Math.abs(fr[i]));
      if (level[f] > floor + 12) { for (let i = 0; i < FRAME; i++) e += fr[i] * fr[i]; m += FRAME; }
    }
    const rms = m ? Math.sqrt(e / m) : peak / 4;
    const gain = Math.max(1, Math.min(8, 0.1 / Math.max(rms, 1e-6), 0.89 / peak));
    for (let f = from; f < to; f++) {
      const fr = frames[f];
      for (let i = 0; i < FRAME; i++) out[(f - from) * FRAME + i] = Math.max(-32768, Math.min(32767, Math.round(fr[i] * gain * 32767)));
    }
    queue.push(out);
    void send();
  };
  const frame = (fr: Float32Array) => {
    let e = 0; for (let i = 0; i < fr.length; i++) e += fr[i] * fr[i];
    const db = 10 * Math.log10(e / fr.length + 1e-10);
    // the room's noise floor: follows quiet moments down at once, louder ones up slowly
    floor = db < floor ? db : floor + 0.02;
    const f = frames.push(fr) - 1; level.push(db);
    const speech = db > floor + 12;
    if (start < 0) {
      if (speech) { start = Math.max(0, f - PRE); quietN = 0; speechN = 0; }
      else if (frames.length > PRE * 4) { frames.splice(0, frames.length - PRE); level.splice(0, level.length - PRE); }
      return;
    }
    if (speech) { quietN = 0; speechN++; } else quietN++;
    if (quietN >= END_QUIET && speechN >= MIN_SPEECH) {
      cut(start, f - 20);
      frames.splice(0); level.splice(0); start = -1;
    } else if (f - start >= MAX_FRAMES) {
      // a long breath: cut at the quietest moment of its last 2 s
      let q = f - 100;
      for (let i = f - 100; i <= f; i++) if (level[i] < level[q]) q = i;
      cut(start, q);
      frames.splice(0, q); level.splice(0, q); start = 0; quietN = 0; speechN = 0;
    } else if (quietN >= END_QUIET * 3) { frames.splice(0); level.splice(0); start = -1; } // a cough or a click
  };
  proc.onaudioprocess = (ev) => {
    if (!alive()) return;
    const inp = ev.inputBuffer.getChannelData(0);
    const take = step === 1 ? inp : Float32Array.from({ length: Math.floor((inp.length - pos) / step) }, (_, i) => inp[Math.floor(pos + i * step)]);
    if (step !== 1) pos = (pos + take.length * step) - inp.length;
    const all = new Float32Array(carry.length + take.length); all.set(carry); all.set(take, carry.length);
    let i = 0;
    for (; i + FRAME <= all.length; i += FRAME) frame(all.slice(i, i + FRAME));
    carry = all.slice(i);
  };
  try { await ctx.resume(); } catch { /* starts on its own */ }
  return () => {
    proc.onaudioprocess = null;
    stream.getTracks().forEach((t) => t.stop());
    void ctx.close().catch(() => {});
    queue.length = 0;
  };
}

function b64(pcm: Int16Array): string {
  const u = new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength);
  let s = '';
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
  return btoa(s);
}
