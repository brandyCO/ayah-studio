// Family (13 and up): reciting for each other. Choose a surah, recite it with its text on screen, listen back, send it
// when you want to (nothing goes by itself); the album everyone hears, and playing. A recitation is never judged here:
// no voice check, no marks, only the family listening (docs/family-server.md).
import { canvasMeasure, colN, lay, row, safe, type N } from '../nativeUi';
import { alpha, iconArt, img, mix, SEP, svgArt, tx, type Built, type Look, type Taps } from './base';
import { overlay } from './overlay';
import { act, box, dockOf, groupBand, INFO, lineOf, mainBtn, objArt, pickChip, plainBtn, reached, rowsBox, say, SIDE, STOP, textBtn, VIOLET, warmGroup, waveN } from './peopleParts';
import { archBack, bandBar, failed, firstName, memberOf, metaKept, needMeta, othersOf } from './familyNative';
import { ask, plainBar, plainTitle, shareChoice } from './familyFlows';
import { pickSurah } from './familyCheer';
import { famAudio, famDeleteRecording, famErrorKey, famFav, famKept, famKeptRecordings, famRecordings, famSendRecording, famWaiting, type FamRecording, type FamState } from '../../together/fam';
import { Recorder } from '../../ui/tasmi';
import { micSettings } from '../../ui/follow';
import { surahText, type SurahMeta } from '../../data/quran';
import { trees, started } from '../../data/garden';
import { quietPlayer } from '../../ui/playerHub';
import { whenQuiet } from '../../quiet';
import { FOLK } from '../../ui/pathFolk';
import { DEFAULT, encode } from '../../ui/figure';
import { myFigureCode } from '../../ui/nowArt';
import { haptic, toast } from '../../ui/dom';
import { lang, locale, surahName } from '../../i18n';
import { fyt, type FamKey } from '../../i18n/family';

const WHITE = '#ffffffff';
const mine = () => myFigureCode() ?? encode({ ...DEFAULT, hold: 0 });
/** A length in words ("40 sec", "2 min"): never 0:40, which turns round in a right-to-left line. */
export function lengthText(secs: number): string {
  const u = (n: number, unit: string) => new Intl.NumberFormat(locale(), { style: 'unit', unit, unitDisplay: lang() === 'ar' ? 'long' : 'short' }).format(n);
  return secs < 60 ? u(Math.max(1, Math.round(secs)), 'second') : u(Math.round(secs / 60), 'minute');
}
/** The same to the second ("1 min 5 sec"): while it is recorded, and when it is listened to before it goes. */
function exactText(secs: number): string {
  const n = Math.round(secs);
  if (n < 60) return lengthText(n);
  const m = lengthText(Math.floor(n / 60) * 60);
  return n % 60 ? `${m}${lang() === 'ar' ? ' و' : ' '}${lengthText(n % 60)}` : m;
}
export const recTitle = (r: Pick<FamRecording, 'surah' | 'from' | 'to'>, meta: SurahMeta[] | null) => {
  const m = meta?.[r.surah - 1];
  if (!m) return String(r.surah);
  return r.from === 1 && r.to === m.ayahs ? surahName(m) : `${surahName(m)} ${r.from === r.to ? r.from : `${r.from}-${r.to}`}`;
};

// ---------- playing (one at a time; the app's own player goes quiet, and this one stops when the family is left) ----------

let au: HTMLAudioElement | null = null, url = '', at: { id: number; st: 'load' | 'play' | 'pause'; k: number } | null = null;
const say2 = () => dispatchEvent(new Event('fam-play'));
export function stopPlay() {
  au?.pause(); au = null;
  if (url) URL.revokeObjectURL(url);
  url = '';
  if (at) { at = null; say2(); }
}
async function playBlob(id: number, get: () => Promise<Blob>) {
  if (at?.id === id && au) { if (au.paused) { at.st = 'play'; void au.play(); } else { at.st = 'pause'; au.pause(); } say2(); return; }
  stopPlay();
  quietPlayer();
  const my: NonNullable<typeof at> = { id, st: 'load', k: 0 };
  at = my;
  say2();
  try {
    const b = await get();
    if (at !== my) return;
    url = URL.createObjectURL(b);
    au = new Audio(url);
    const a = au;
    a.ontimeupdate = () => { const d = Number.isFinite(a.duration) ? a.duration : lens.get(id) ?? 0, k = d ? Math.min(1, a.currentTime / d) : 0; if (at === my && (Math.abs(k - my.k) > 0.03 || k >= 1)) { my.k = k; say2(); } };
    a.onended = () => { if (at === my) stopPlay(); };
    a.onerror = () => { if (at === my) { stopPlay(); toast(fyt('fy.e.other')); } };
    await a.play();
    if (at === my) { my.st = 'play'; say2(); }
  } catch (e) { if (at === my) { stopPlay(); toast(fyt(famErrorKey(e) as FamKey)); } }
}
/** Lengths known from the list (a recorded WebM says none of its own). */
const lens = new Map<number, number>();

/** The round play button with how far it is as a line under the row's text. */
const playBtn = async (tp: Taps, id: number, label: string, get: () => Promise<Blob>, size = 48, c = INFO): Promise<N> => {
  const on = at?.id === id, k = await iconArt(on && at!.st === 'play' ? 'pause' : 'play', Math.round(size * 0.5), WHITE);
  return colN({ k: 'pl', w: size, h: size, r: size / 2, al: 'c', jc: 'c', fit: true, bg: c[0], edge: [4, c[1]], tap: tp.on(say(() => void playBlob(id, get))), label, op: on && at!.st === 'load' ? 0.6 : 1 }, img(k, Math.round(size * 0.5)));
};
/** How far it has played, as one line (two parts by weight). */
const track = (L: Look, k: number, h = 6, c = INFO[0]): N => { const w = Math.max(1, Math.round(k * 100)); return row({ k: 'tr', h, r: h / 2, bg: L.dark ? alpha(L.text, 0.14) : L.line, clip: true, gap: 0 }, colN({ grow: w, h, r: h / 2, bg: c }), w < 100 ? colN({ grow: 100 - w, h }) : null); };

const HEART = 'M12 20.2C5.4 15.6 3 12.2 3 8.8C3 6 5.1 4 7.7 4C9.5 4 11 4.9 12 6.5C13 4.9 14.5 4 16.3 4C18.9 4 21 6 21 8.8C21 12.2 18.6 15.6 12 20.2Z';
const heartIcon = (on: boolean, L: Look) => svgArt(`fam-heart:${on ? 1 : 0}`, `<path d="${HEART}" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>`, 24, 24, on ? '#ffff4b6e' : L.muted);

/** One recitation in a list: play, whose and what, how long it stays, a heart. `own`: on a person's own page (no name). */
export async function recRow(tp: Taps, L: Look, st: FamState, r: FamRecording, meta: SurahMeta[] | null, own = false): Promise<N> {
  lens.set(r.id, r.secs);
  const m = memberOf(st, r.mid), who = m?.me ? fyt('fy.you') : firstName(m?.name ?? ''), t = recTitle(r, meta), on = at?.id === r.id;
  const days = r.expires_at ? Math.max(1, Math.ceil((Date.parse(r.expires_at) - Date.now()) / 864e5)) : 0;
  const isNew = Date.now() - Date.parse(r.at) < 2 * 864e5 && !m?.me;
  const when = new Date(r.at).toLocaleDateString(locale(), { day: 'numeric', month: 'short' });
  const heart = await heartIcon(r.fav, L);
  const fav = tp.on(say(() => void famFav(r.id, !r.fav).catch(failed)));
  return row({ k: `r${r.id}`, gap: 12, al: 'c', p: [11, 6, 11, 12], minH: 72 },
    await playBtn(tp, r.id, fyt('fy.tapPlay', { name: who }), () => famAudio(r)),
    colN({ grow: 1, gap: 3 },
      !isNew ? tx(t, 17, L.text, { wt: 900, ln: 2, lh: 21 }) : row({ gap: 7, al: 'c' }, tx(t, 17, L.text, { wt: 900, ln: 1, fit: true }), row({ p: [2, 7, 2, 7], r: 99, bg: '#ffffc800', fit: true }, tx(fyt('fy.alNew'), 12, '#ff5a3d00', { wt: 900, ln: 1 }))),
      on ? colN({ p: [5, 0, 5, 0] }, track(L, at!.k)) : tx([own ? when : who, lengthText(r.secs), r.first ? fyt('fy.alFirst') : days ? fyt('fy.alDays', { n: days }) : ''].filter(Boolean).join(SEP()), 14, L.muted, { wt: 700, ln: 2 })),
    heart ? colN({ w: 46, h: 46, r: 23, al: 'c', jc: 'c', fit: true, tap: fav, label: `${fyt('fy.alFav')}. ${t}` }, img(heart, 24)) : null);
}

/** A recitation inside a card of its own, `W` wide (the week's report): play, what it is, its sound as bars, how long. */
export async function playRow(tp: Taps, L: Look, r: FamRecording, title: string, len: string, W: number): Promise<N> {
  lens.set(r.id, r.secs);
  const on = at?.id === r.id, w = Math.min(230, W - 10 - 46 - 12 - 12);
  return row({ k: `pr${r.id}`, gap: 12, al: 'c', p: [11, 12, 12, 10], r: 14, bg: alpha(L.text, L.dark ? 0.07 : 0.045) }, await playBtn(tp, r.id, title, () => famAudio(r), 46),
    colN({ grow: 1, gap: 4 }, tx(title, 17, L.text, { wt: 900, ln: 1 }), tx([fyt('fy.newRec'), len].join(SEP()), 14, L.muted, { wt: 700, ln: 1 }), await waveN(L, w, 20, on ? at!.k : 0, { seed: r.id })));
}

// ---------- the album ----------

export function openAlbum() {
  let tab: 'all' | 'juz' | 'fav' = 'all', max = 20;
  void famRecordings(0).catch(() => {});
  const pg = overlay('fam-album', async (tp, L, close): Promise<Built> => {
    const st = famKept(), meta = await needMeta(), all = famKeptRecordings() ?? [];
    if (!st) return { body: colN({}), bg: L.bg };
    const list = all.filter((r) => (tab === 'juz' ? r.surah >= 78 : tab === 'fav' ? r.fav : true));
    const tabs = ([['all', 'fy.alAll'], ['juz', 'fy.alJuz'], ['fav', 'fy.alFav']] as const).map(([k, s]) => pickChip(L, fyt(s), tab === k, tp.on(say(() => { tab = k; max = 20; pg.paint(); }))));
    const trashK = await iconArt('trash', 20, L.muted), micK = await objArt('mic', 72);
    const rows = await Promise.all(list.slice(0, max).map(async (r) => {
      const n = await recRow(tp, L, st, r, meta), m = memberOf(st, r.mid);
      // Your own can be taken back any time.
      if (m?.me) n.kids = [...(n.kids ?? []), colN({ k: 'x', w: 42, h: 46, al: 'c', jc: 'c', fit: true, label: `${fyt('fy.alDelete')}. ${recTitle(r, meta)}`, tap: tp.on(say(() => ask({ title: fyt('fy.alDelQ', { surah: recTitle(r, meta) }), yes: fyt('fy.alDelete'), stop: true, run: async () => { if (at?.id === r.id) stopPlay(); await famDeleteRecording(r.id).catch(failed); } }))) }, img(trashK, 20))];
      return n;
    }));
    return { top: await plainTitle(tp, L, fyt('fy.album'), () => close()), bg: L.bg,
      body: colN({ p: [6, SIDE, 28, SIDE], gap: 14 }, row({ gap: 8, wrap: true }, ...tabs),
        rows.length ? rowsBox(L, 'al', rows) : colN({ p: [56, 24, 0, 24], gap: 14, al: 'c' }, img(micK, 72), tx(fyt('fy.alEmpty'), 18, L.text, { wt: 800, ta: 'c', lh: 26 })),
        list.length > max ? plainBtn(L, fyt('fy.alMore'), tp.on(say(() => { max += 30; pg.paint(); }))) : null,
        rows.length ? tx(fyt('fy.recKeep'), 14, L.muted, { wt: 700, ta: 'c', lh: 20 }) : null),
      dock: dockOf(L, mainBtn(fyt('fy.recite'), tp.on(say(() => openRecite())))) };
  }, { events: ['fam-changed', 'fam-play', 'theme-changed'], onClose: () => stopPlay() });
}

// ---------- reciting ----------

const BITS = 24_000, MAX_SECS = 15 * 60, MAX_BYTES = 4_000_000, OWN = -1;
/** How loud a recording is along its length (48 parts, 0–1), and whether nothing is in it at all (the microphone was
 *  covered or muted): said before it is sent, not after. */
async function listenTo(b: Blob): Promise<{ peaks: number[]; silent: boolean } | null> {
  try {
    const ac = new OfflineAudioContext(1, 1, 16000), d = (await ac.decodeAudioData(await b.arrayBuffer())).getChannelData(0), n = 48, step = d.length / n;
    const p = Array.from({ length: n }, (_, k) => { let m = 0; for (let i = Math.floor(k * step); i < (k + 1) * step; i += 7) { const v = Math.abs(d[i]); if (v > m) m = v; } return m; });
    const top = Math.max(...p);
    return { peaks: p.map((v) => v / Math.max(0.05, top)), silent: top < 0.012 };
  } catch { return null; }
}
/** What to offer first: the surah learned last, else Al-Fatihah. */
const suggested = () => trees().filter((t) => started(t) && t.full).sort((a, b) => Number(b.full) - Number(a.full))[0]?.s ?? 1;

export function openRecite(surah0 = 0) {
  let basmala = '', surah = surah0 || suggested(), from = 1, to = 1, len = 1, step: 'pick' | 'rec' | 'hear' | 'sent' = 'pick', note = '', busy = false, quiet = false;
  let peaks: number[] = [], live: number[] = [], recZ = 0;
  let blob: Blob | null = null, secs = 0, t0 = 0, tick = 0, ar: string[] = [], result: { first: boolean } | null = null;
  const rec = new Recorder(BITS);
  const load = async (n: number) => { void document.fonts.load('30px UthmanicHafs').catch(() => {}); const [meta, txt, first] = await Promise.all([needMeta(), surahText(n), surahText(1)]); surah = n; ar = txt; basmala = first[0].replace(/\s*\S+$/, ''); len = meta?.[n - 1]?.ayahs ?? txt.length; from = 1; to = Math.min(len, len > 40 ? 10 : len); pg.paint(); };
  const stop = async () => {
    clearInterval(tick);
    secs = (Date.now() - t0) / 1000;
    blob = await rec.stop();
    if (!blob) { step = 'pick'; note = fyt('fy.recMic'); pg.paint(); return; }
    step = 'hear'; quiet = false; peaks = []; pg.paint();
    const h = await listenTo(blob);
    if (h) { quiet = h.silent; peaks = h.silent ? [] : h.peaks; pg.paint(); }
  };
  const begin = async () => {
    if (busy) return;
    busy = true; note = '';
    stopPlay(); quietPlayer();
    try {
      const est = await navigator.storage?.estimate?.().catch(() => null);
      if (est?.quota && est.quota - (est.usage ?? 0) < 5_000_000) { note = fyt('fy.recSpace'); return; }
      const why = await rec.start();
      if (why) { note = fyt(why === 'failed' ? 'fy.e.other' : 'fy.recMic'); return; }
      haptic(14);
      step = 'rec'; recZ = 0; t0 = Date.now(); secs = 0; live = [];
      // The voice as it comes in, four bars a second; the page itself is drawn again once a second only.
      let q = 0;
      tick = window.setInterval(() => { live.push(rec.level()); if (++q % 4) return; secs = (Date.now() - t0) / 1000; if (secs >= MAX_SECS) void stop(); else pg.paint(); }, 250);
    } finally { busy = false; pg.paint(); }
  };
  const send = async () => {
    if (busy || !blob) return;
    if (blob.size > MAX_BYTES) { note = fyt('fy.e.other'); pg.paint(); return; }
    busy = true; stopPlay(); pg.paint();
    try {
      const r = await famSendRecording({ blob, surah, from, to, secs });
      result = r || null; step = 'sent'; haptic(14);
      act(pg, 'fam-rs', (a) => a.grateful(), 700);
    } catch (e) { failed(e); } finally { busy = false; pg.paint(); }
  };
  /** This recitation, to listen to before it is sent, and once it is. */
  const heard = async (tp: Taps, L: Look, b: Blob, title: string): Promise<N> => {
    lens.set(OWN, secs);
    return box(L, { k: 'hear', p: [16, 16, 16, 16] }, row({ gap: 14, al: 'c' }, await playBtn(tp, OWN, title, async () => b, 60), colN({ grow: 1, gap: 8 }, tx(title, 19, L.text, { wt: 900, ln: 1 }),
      await waveN(L, Math.min(250, innerWidth - 2 * SIDE - 36 - 60 - 14), 26, at?.id === OWN ? at!.k : 0, peaks.length ? { peaks } : { seed: 3 }), tx(exactText(secs), 14, L.muted, { wt: 700, ln: 1 }))));
  };
  const pg = overlay('fam-rec', async (tp, L, close): Promise<Built> => {
    const st = famKept(), meta = metaKept(), W = innerWidth, name = meta?.[surah - 1] ? surahName(meta[surah - 1]) : '';
    const leave = () => { if (step === 'hear' && blob) { ask({ title: fyt('fy.recLose'), yes: fyt('fy.alDelete'), stop: true, run: () => close() }); return; } close(); };
    if (!st) return { body: colN({}), bg: L.bg };
    // Not yet: said plainly, with the one thing that turns it on.
    if (!st.me.may_record) {
      const share = !st.me.share, k = await objArt(share ? 'eye' : 'lock', 88);
      return { top: await plainBar(tp, L, () => close()), bg: L.bg, body: colN({ p: [70, 28, 0, 28], gap: 18, al: 'c' }, img(k, 88), tx(fyt(share ? 'fy.recShare' : 'fy.recAdult'), 21, L.text, { wt: 900, ta: 'c', lh: 28 })),
        dock: dockOf(L, share ? mainBtn(fyt('fy.shareBtn'), tp.on(say(() => close(() => shareChoice())))) : mainBtn(fyt('fy.close'), tp.on(say(() => close())))) };
    }
    if (step === 'sent') {
      // Everyone gathers round to listen, one after another; what happens next is said plainly.
      const others = othersOf(st), H = 268, wait = !result && (await famWaiting()) > 0, alone = !others.length;
      const band = await groupBand(tp, L, [{ id: 'me', code: mine(), me: true }, ...others.map((m, n) => ({ id: m.mid, code: m.figure, name: firstName(m.name), ...(wait ? {} : { pose: 'listen' as const, ad: 0.35 + n * 0.18 }) }))], { W, H, c: VIOLET, ghost: FOLK[1][0], back: await archBack(W, H), id: 'fam-rs', pg: () => pg });
      const starK = await objArt('report', 34);
      return { top: await bandBar(tp, '', () => close()), bg: L.bg,
        body: colN({ gap: 0 }, band,
          colN({ p: [24, SIDE, 28, SIDE], gap: 20 },
            colN({ gap: 8, p: [0, 8, 0, 8] }, tx(fyt(wait ? 'fy.recQueued' : alone ? 'fy.recSaved' : 'fy.recSent'), 26, L.text, { wt: 900, ta: 'c', lh: 32 }),
              tx(fyt(wait ? 'fy.recNextOff' : alone ? 'fy.recAlone' : 'fy.recNext'), 16, L.muted, { wt: 700, ta: 'c', lh: 23 })),
            wait || alone ? null : await reached(L, others.map((m) => ({ id: m.mid, name: m.name, code: m.figure }))),
            // What was sent, to hear once more, and that it is kept when it is the first of its surah.
            colN({ gap: 12 }, blob ? await heard(tp, L, blob, name) : null,
              result?.first ? row({ k: 'first', gap: 12, al: 'c', p: [2, 8, 0, 8] }, img(starK, 34), tx(fyt('fy.recFirst', { surah: name }), 16, L.text, { wt: 800, grow: 1, lh: 22 })) : null))),
        dock: dockOf(L, mainBtn(fyt('fy.continue'), tp.on(say(() => close())))) };
    }
    // The Bismillah stands over a surah begun at its first ayah (At-Tawbah has none; in Al-Fatihah it is the first ayah).
    const textAt = (z: number) => {
      const line = (a: string, k: string, c = L.text) => tx(a, z, c, { k, f: 'q', wt: 400, lh: Math.round(z * 2.05), rtl: true, ta: 'c' });
      return colN({ k: 'txt', gap: 0, p: [2, 0, 0, 0] }, from === 1 && surah !== 1 && surah !== 9 && basmala ? line(basmala, 'bsm', L.muted) : null, ...ar.slice(from - 1, to).map((a, i) => line(a, `a${from + i}`)));
    };
    // While it is recited, as large as the whole passage still shows between the title and the buttons (both hands are free,
    // nobody should have to scroll); a longer one at its usual size, to scroll.
    if (step === 'rec' && !recZ) {
      const cx = document.createElement('canvas').getContext('2d'), room = innerHeight - safe().t - 54 - 160 - safe().b - 24;
      recZ = (cx && [40, 37, 34, 31].find((z) => lay(textAt(z), W - 40, canvasMeasure(cx), true).h <= room)) || 28;
    }
    const text = textAt(step === 'rec' ? recZ : 28);
    // A refused microphone is only allowed again in the phone's settings, so the way there stands right under the reason.
    const toSettings = note === fyt('fy.recMic') ? micSettings() : null;
    const err = note ? colN({ k: 'err', r: 14, p: [12, 14, 12, 14], gap: 10, bg: mix(STOP[0], L.card, L.dark ? 0.2 : 0.1) }, tx(note, 15, L.dark ? '#ffff9a9a' : '#ffc22626', { wt: 800, lh: 21 }),
      toSettings ? plainBtn(L, fyt('fy.recSettings'), tp.on(say(toSettings)), { k: 'set' }) : null) : null;
    if (step === 'rec') {
      return { top: await plainTitle(tp, L, name, () => { clearInterval(tick); void rec.stop(); step = 'pick'; pg.paint(); }), bg: L.bg,
        body: colN({ p: [4, 20, 40, 20], gap: 10 }, text),
        dock: dockOf(L, bars(L, live, W - 2 * SIDE), row({ k: 'live', gap: 9, al: 'c', jc: 'c' }, colN({ w: 13, h: 13, r: 7, bg: STOP[0], fit: true, anim: 'pulse' }), tx(exactText(secs), 17, L.text, { wt: 900, ln: 1, fit: true })), mainBtn(fyt('fy.recStop'), tp.on(say(() => void stop())), { c: STOP })) };
    }
    if (step === 'hear') {
      return { top: await plainTitle(tp, L, name, leave), bg: L.bg,
        body: colN({ p: [8, SIDE, 28, SIDE], gap: 16 },
          await heard(tp, L, blob!, fyt('fy.recListen')),
          quiet ? row({ k: 'qt', r: 14, p: [12, 14, 12, 14], bg: mix('#ffffc800', L.card, 0.2) }, tx(fyt('fy.recQuiet'), 15, L.text, { wt: 800, lh: 21, grow: 1 })) : null, err, text),
        dock: dockOf(L, mainBtn(busy ? fyt('fy.recSending') : fyt('fy.recSend'), tp.on(say(() => void send())), { off: busy, L }), textBtn(L, fyt('fy.recAgain'), tp.on(say(() => { stopPlay(); void begin(); })))) };
    }
    const [chevK, micK, micW] = await Promise.all([iconArt('down', 20, L.muted), objArt('mic', 56), iconArt('mic', 24, WHITE)]);
    const stepBtn = (which: 'from' | 'to', d: number) => tp.on(say(() => { if (which === 'from') { from = Math.min(len, Math.max(1, from + d)); if (to < from) to = from; } else { to = Math.min(len, Math.max(1, to + d)); if (from > to) from = to; } pg.paint(); }));
    const num = (which: 'from' | 'to', label: string, v: number): N => colN({ grow: 1, gap: 6 }, tx(label, 14, L.muted, { wt: 800, ln: 1 }), row({ h: 52, r: 14, bg: L.card, bd: [2, L.line], al: 'c', p: [0, 3, 0, 3] },
      colN({ w: 46, h: 46, al: 'c', jc: 'c', fit: true, tap: stepBtn(which, -1), label: `${label} −` }, tx('−', 24, L.text, { wt: 900, ta: 'c' })), tx(String(v), 18, L.text, { wt: 900, grow: 1, ta: 'c', ln: 1 }), colN({ w: 46, h: 46, al: 'c', jc: 'c', fit: true, tap: stepBtn(which, 1), label: `${label} +` }, tx('+', 24, L.text, { wt: 900, ta: 'c' }))));
    return { top: await plainBar(tp, L, () => close()), bg: L.bg,
      body: colN({ p: [2, SIDE, 28, SIDE], gap: 16 }, row({ gap: 14, al: 'c' }, img(micK, 56), tx(fyt('fy.recPick'), 26, L.text, { wt: 900, lh: 32, grow: 1 })),
        row({ k: 'surah', h: 58, r: 14, p: [0, 16, 0, 16], gap: 8, al: 'c', bg: L.card, bd: [2, L.line], edge: [4, L.line], tap: tp.on(say(() => void pickSurah(surah, (n) => void load(n)))), label: name }, tx(name ? `${surah}. ${name}` : '', 18, L.text, { wt: 900, grow: 1, ln: 1 }), img(chevK, 20)),
        len > 1 ? row({ k: 'range', gap: 12 }, num('from', fyt('fy.recFrom'), from), num('to', fyt('fy.recTo'), to)) : null, err,
        text, tx(fyt('fy.recKeep'), 14, L.muted, { wt: 700, ta: 'c', lh: 20 })),
      dock: dockOf(L, mainBtn(fyt('fy.recStart'), tp.on(say(() => void begin())), { icon: micW, off: !ar.length, L })) };
  }, { events: ['fam-play', 'fam-changed', 'theme-changed'], onClose: () => { clearInterval(tick); void rec.stop(); stopPlay(); } });
  void load(surah);
  // The family gathers round once it is sent: drawn while a surah is chosen and recited.
  whenQuiet(() => { const st = famKept(); if (st) warmGroup(othersOf(st).map((m) => m.figure), st.members.length, innerWidth, 'listen'); }, 800, 5000);
}
/** The voice while it is recorded: the newest at the end, as many as fit; a flat line means nothing is heard. */
function bars(L: Look, live: number[], W: number): N {
  const n = Math.floor((W + 3) / 7), at = live.slice(-n);
  return row({ k: 'bars', h: 34, gap: 3, al: 'c', jc: 'c', rtl: false }, ...at.map((v, i) => { const h = Math.max(4, Math.round(Math.min(1, v) * 32)); return colN({ k: `b${i}`, w: 4, h, r: 2, bg: v > 0.1 ? STOP[0] : lineOf(L), fit: true }); }));
}
