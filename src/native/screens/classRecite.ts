// Monaya Class: a student of 13 and up records a portion for their teacher (docs/class.md). From memory, the text only when
// asked for; they listen first, and nothing goes before "Send". The phone never judges the recitation: the teacher does.
import { colN, row, type N } from '../nativeUi';
import { alpha, iconArt, img, mix, tx, type Built, type Look, type Taps } from './base';
import { overlay } from './overlay';
import { STOP, act } from './peopleParts';
import { GO, ask, btn, cap, green, head, link, noticeOffer, orange, upper, what } from './classParts';
import { WHITE, foot, person, portionCard } from './classLook';
import { playerRow } from './classRecs';
import { classErrorKey, classKept, type Portion } from '../../together/cls';
import { REC_BITS, REC_MAX_BYTES, REC_MAX_SECS, sendRec, stopPlay } from '../../together/clsRec';
import { cl, type ClassKey } from '../../i18n/classroom';
import { dir } from '../../i18n';
import { surahText } from '../../data/quran';
import { myFigureCode } from '../../ui/actor';
import { Recorder } from '../../ui/tasmi';
import { micSettings } from '../../ui/follow';
import { quietPlayer } from '../../ui/playerHub';
import type { Attitude } from '../../ui/attitudes';
import { haptic } from '../../ui/dom';

const OWN = -1, clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
/** How loud it is along its length (0–1), and whether hardly anything is in it: said before it is sent, not after. */
async function hear(b: Blob): Promise<{ peaks: number[]; silent: boolean } | null> {
  try {
    const d = (await new OfflineAudioContext(1, 1, 16000).decodeAudioData(await b.arrayBuffer())).getChannelData(0), n = 48, step = d.length / n;
    const p = Array.from({ length: n }, (_, k) => { let m = 0; for (let i = Math.floor(k * step); i < (k + 1) * step; i += 7) m = Math.max(m, Math.abs(d[i])); return m; });
    const top = Math.max(...p);
    return { peaks: p.map((v) => v / Math.max(0.05, top)), silent: top < 0.012 };
  } catch { return null; }
}

export function openRecord(p: Portion) {
  let step: 'ready' | 'rec' | 'hear' | 'sent' = 'ready', show = false, why: ClassKey | '' = '', busy = false, quiet = false, gone = true;
  let ayat: string[] = [], basmala = '', blob: Blob | null = null, peaks: number[] = [], live: number[] = [], secs = 0, t0 = 0, tick = 0, open = true;
  const rec = new Recorder(REC_BITS), name = what(p);
  void Promise.all([surahText(p.s), surahText(1)]).then(([x, f]) => { ayat = x.slice(p.a - 1, p.b); basmala = p.a === 1 && p.s !== 1 && p.s !== 9 ? f[0].replace(/\s*\S+$/, '') : ''; pg.paint(); });

  const stop = async () => {
    clearInterval(tick);
    secs = (Date.now() - t0) / 1000;
    blob = await rec.stop();
    if (!open) return;
    if (!blob || secs < 1) { step = 'ready'; pg.paint(); return; }
    haptic(10);
    step = 'hear'; quiet = false; peaks = []; pg.paint();
    const h = await hear(blob);
    if (h) { quiet = h.silent; peaks = h.silent ? [] : h.peaks; pg.paint(); }
  };
  const begin = async () => {
    if (busy) return;
    busy = true; why = '';
    stopPlay(); quietPlayer();
    try {
      const e = await navigator.storage?.estimate?.().catch(() => null);
      if (e?.quota && e.quota - (e.usage ?? 0) < 8_000_000) { why = 'cl.rc.space'; return; }
      const no = await rec.start();
      if (!open) { void rec.stop(); return; }
      if (no) { why = no === 'busy' ? 'cl.rc.busy' : no === 'failed' ? 'cl.e.other' : 'cl.rc.mic'; haptic(8); return; }
      haptic(14);
      step = 'rec'; t0 = Date.now(); secs = 0; live = [];
      // Four bars a second as the voice comes in; the page is drawn again twice a second.
      let q = 0;
      tick = window.setInterval(() => { live.push(rec.level()); if (++q % 2) return; secs = (Date.now() - t0) / 1000; if (secs >= REC_MAX_SECS) void stop(); else pg.paint(); }, 250);
    } finally { busy = false; if (open) pg.paint(); }
  };
  const send = async () => {
    if (busy || !blob) return;
    if (blob.size > REC_MAX_BYTES) { why = 'cl.e.other'; pg.paint(); return; }
    busy = true; why = ''; stopPlay(); pg.paint();
    try {
      gone = await sendRec({ blob, s: p.s, a: p.a, b: p.b, secs, por: p.id });
      step = 'sent'; haptic(14);
      act(pg, 'cr-me', (a) => a.grateful(), 700);
    } catch (e) {
      const day = classKept()?.study?.recordings.filter((r) => Date.now() - Date.parse(r.at) < 864e5).length ?? 0;
      why = /policy|security/i.test((e as Error)?.message ?? '') && day >= 8 ? 'cl.rc.many' : classErrorKey(e) as ClassKey;
      haptic(8);
    } finally { busy = false; if (open) pg.paint(); }
  };

  // Back never throws a recitation away by itself: while recording it stops and is there to hear, then it asks.
  const cut = () => { if (Date.now() - t0 >= 3000) { void stop(); return; } clearInterval(tick); void rec.stop(); step = 'ready'; pg.paint(); };
  const leave = () => void ask(cl('cl.rc.lose'), cl('cl.rc.loseSub'), cl('cl.delRec')).then((y) => { if (y) pg.close(); });

  const pg = overlay('class-rec', async (tp: Taps, L: Look, close): Promise<Built> => {
    const st = classKept()?.study, teacher = st?.teacher ?? '', W = innerWidth, O = orange(L), fig = myFigureCode();
    if (step === 'sent') {
      const ck = await iconArt('check', 30, WHITE), H = Math.round(Math.min(340, Math.max(200, innerHeight * 0.4)));
      return { top: await head(tp, L, cl('cl.record'), teacher, () => close()),
        body: colN({ p: [Math.max(20, Math.round((innerHeight - H - 330) / 2)), 24, 24, 24], gap: 16, al: 'c' }, fig ? tp.actor('cr-me', fig, Math.round(H * 0.8), H) : colN({ w: 72, h: 72, r: 36, fit: true, al: 'c', jc: 'c', bg: GO[0], anim: 'pop' }, img(ck, 30)),
          tx(cl(gone ? 'cl.sent' : 'cl.rc.kept'), 26, L.text, { wt: 900, ta: 'c' }), tx(cl(gone ? 'cl.rc.sentSub' : 'cl.rc.keptSub', { teacher }), 17, L.muted, { wt: 600, ta: 'c' }), await noticeOffer(tp, L, cl('cl.nt.tell', { teacher }), () => pg.paint())),
        dock: foot({ p: [12, 16, 16, 16], bg: L.bg }, btn(L, cl('cl.done'), tp.on(() => { haptic(8); close(); }))) };
    }
    // The text, larger when there is little of it, so it reads at arm's length.
    const n = ayat.reduce((x, a) => x + a.length, 0), z = n < 170 ? 36 : n < 420 ? 32 : 28;
    const line = (a: string, k: string, c = L.text) => tx(a, z, c, { k, f: 'q', wt: 400, lh: Math.round(z * 2.05), rtl: true, ta: 'c' });
    const text = colN({ k: 'txt', gap: 0 }, basmala ? line(basmala, 'bsm', L.muted) : null, ...ayat.map((a, i) => line(a, `a${i}`)));
    const flip = row({ k: 'show', gap: 12, al: 'c', minH: 52, p: [4, 14, 4, 16], r: 16, bg: L.card, bd: [2, L.line], label: cl('cl.rc.show'), tap: tp.on(() => { show = !show; haptic(6); pg.paint(); }) }, tx(cl('cl.rc.show'), 17, L.text, { wt: 800, grow: 1 }),
      row({ w: 52, h: 32, r: 16, p: [4, 4, 4, 4], jc: show ? 'e' : 's', fit: true, bg: show ? GO[0] : L.outline }, colN({ w: 24, h: 24, r: 12, bg: WHITE })));
    const out = why === 'cl.rc.mic' ? micSettings() : null;
    const err = why ? colN({ k: 'err', gap: 4, p: [12, 14, 12, 14], r: 16, bg: mix(O, L.card, L.dark ? 0.16 : 0.1) }, tx(cl(why), 16, L.text, { wt: 800 }), out ? link(L, cl('cl.rc.settings'), tp.on(() => { haptic(6); out(); }), green(L)) : null) : null;

    // One page from the first look to Send: the portion, one line for what this step needs (the text or not, the voice as it
    // comes in, the recording to hear), and the student large above the button, in the same place while they get ready and
    // recite by heart with their eyes closed. With the text open it takes their place.
    const H = Math.round(Math.max(130, Math.min(430, innerHeight - (step === 'hear' ? (quiet ? 680 : 590) : 400))));
    const por = await portionCard(L, 'por', { s: p.s, kicker: cl(p.kind === 'new' ? 'cl.capNew' : 'cl.capReview'), title: name, line: step === 'hear' ? '' : cl('cl.rc.how') });
    const me = async (way: Attitude) => { const s = show ? null : await person(fig, way, Math.round(H / 1.31)); return s && colN({ k: 'me', al: 'c' }, s); };

    if (step === 'rec') {
      // The voice as it comes in: where the switch was, or over Stop while the text is open and may be scrolled.
      const many = Math.floor((Math.min(W - 32, 420) - 118) / 7), at = live.slice(-many);
      const voice = row({ k: 'live', gap: 9, al: 'c', minH: 52, p: [2, 16, 2, 16], r: 16, bg: L.card, bd: [2, L.line], rtl: false }, colN({ w: 13, h: 13, r: 7, fit: true, bg: STOP[0], anim: 'pulse' }), tx(clock(secs), 19, L.text, { wt: 900, ln: 1, w: 56 }),
        row({ k: 'bars', h: 40, gap: 3, al: 'c', jc: 'e', grow: 1, rtl: false }, ...at.map((v, i) => colN({ k: `b${i}`, w: 4, h: Math.max(4, Math.round(Math.min(1, v) * 38)), r: 2, fit: true, bg: v > 0.1 ? STOP[0] : alpha(L.text, 0.2) }))));
      return { top: await head(tp, L, cl('cl.record'), teacher, cut),
        body: colN({ p: [16, 16, 24, 16], gap: 16 }, por, show ? text : voice, show ? null : await me('listening')),
        dock: foot({ p: [12, 16, 16, 16], gap: 10, bg: L.bg }, show ? voice : null,
          row({ k: 'stop', minH: 52, r: 16, p: [12, 14, 12, 14], al: 'c', jc: 'c', bg: STOP[0], edge: [4, STOP[1]], label: cl('cl.rc.stop'), tap: tp.on(() => void stop()) }, tx(upper(cl('cl.rc.stop')), 16, WHITE, { wt: 900, ta: 'c', ls: dir() === 'rtl' ? 0 : 0.5 }))) };
    }
    if (step === 'hear') {
      const b = blob!, send1 = tp.on(() => void send()), again = tp.on(() => { haptic(6); stopPlay(); void begin(); });
      return { top: await head(tp, L, cl('cl.record'), teacher, leave),
        // (the one who says thank you once it is sent gets ready out of sight)
        body: colN({ p: [16, 16, 24, 16], gap: 14 }, fig ? tp.actor('cr-me', fig, 176, 220, { abs: [-900, null, null, 0] }) : null, por,
          colN({ k: 'pl', r: 20, p: [16, 16, 18, 16], gap: 14, bg: L.card, bd: [2, L.line], edge: [4, L.line] }, cap(L, cl('cl.rc.listen')), await playerRow(tp, L, { id: OWN, secs, name, get: async () => b }, clock(secs), W - 68, peaks)),
          quiet ? colN({ k: 'qt', p: [12, 14, 12, 14], r: 16, bg: mix(O, L.card, L.dark ? 0.16 : 0.1) }, tx(cl('cl.rc.quiet'), 16, L.text, { wt: 800 })) : null, err, flip, show ? text : await me('curious')),
        // With almost nothing heard, recording again is the button and sending it as it is the quiet word.
        dock: foot({ p: [10, 16, 12, 16], gap: 6, bg: L.bg }, quiet && !busy ? btn(L, cl('cl.rc.again'), again, 'go') : btn(L, busy ? cl('cl.rc.sending') : cl('cl.rc.send', { teacher }), send1, 'go', { op: busy ? 0.6 : 1 }),
          row({ jc: 'c' }, quiet && !busy ? link(L, cl('cl.rc.send', { teacher }), send1) : link(L, cl('cl.rc.again'), again))) };
    }
    const mic = await iconArt('mic', 24, WHITE);
    return { top: await head(tp, L, cl('cl.record'), teacher, () => close()),
      body: colN({ p: [16, 16, 24, 16], gap: 16 }, por, err, flip, show ? text : await me('kind')),
      dock: foot({ p: [12, 16, 16, 16], bg: L.bg }, btn(L, cl('cl.rc.start'), tp.on(() => void begin()), 'go', { op: busy ? 0.6 : 1 }, img(mic, 24))) };
  }, { events: ['class-play', 'theme-changed'],
    stay: () => (step === 'rec' ? cut : step === 'hear' ? () => { if (!busy) leave(); } : null), onClose: () => { open = false; clearInterval(tick); void rec.stop(); stopPlay(); } });
}
