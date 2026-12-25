// Family (13 and up): a cheer or a du'a for one person (both from fixed lists: nothing to moderate, nothing to word), the
// cheers waiting for you, and a small goal for someone. Du'a are whole ayat from the bundled Quran with their translation
// (rule 1: never typed, never cut), always as a card of their own, never as a character's words in a bubble.
import { colN, row, type N } from '../nativeUi';
import { iconArt, img, mix, svgArt, tx, type Built, type Look, type Taps } from './base';
import { overlay } from './overlay';
import { fieldStyle } from './dialogs';
import { nativeSheet } from '../kit';
import { act, box, choice, disc, dockOf, duoBand, give, INFO, mainBtn, objArt, part, pickChip, posePic, say, SIDE, standing, textBtn, tickArt, VIOLET, weekPills } from './peopleParts';
import type { StageActor } from '../stageActor';
import { archBack, bandBar, dayName, failed, firstName, goalText, memberOf, metaKept, needMeta, weekNames } from './familyNative';
import { plainBar } from './familyFlows';
import { CHEERS, DUAS, famBack, famCheer, famGoalOffer, famGoalSet, famKept, famSeen, type FamCheer, type FamGoal, type FamMember } from '../../together/fam';
import { surahText, surahTranslation, loadMeta, type SurahMeta } from '../../data/quran';
import { rankDay, weekEndAt } from '../../data/rankDay';
import { dayKey } from '../../data/readLog';
import { DEFAULT, encode, parse, type PoseName } from '../../ui/figure';
import { starPath } from '../../ui/flat';
import { myFigureCode } from '../../ui/nowArt';
import { haptic } from '../../ui/dom';
import { lang, locale, surahName, uiRef } from '../../i18n';
import { fyt, type FamKey } from '../../i18n/family';

const mine = () => myFigureCode() ?? encode({ ...DEFAULT, hold: 0 });
const cheerText = (i: number) => fyt(`fy.c${i}` as FamKey);
/** The user's character with its hands raised in du'a (their own look; what it holds is put down). */
const duaCode = (code: string) => { const f = parse(code); return f ? encode({ ...f, hold: 4 }) : code; };

interface Dua { ar: string; tr: string; ref: string }
let duas: Dua[] | null = null;
async function loadDuas(): Promise<Dua[]> {
  if (duas) return duas;
  const meta = await loadMeta();
  return (duas = await Promise.all(DUAS.map(async ([s, a]) => { const [ar, tr] = await Promise.all([surahText(s), lang() === 'ar' ? [] as string[] : surahTranslation(s).catch(() => [] as string[])]); return { ar: ar[a - 1], tr: tr[a - 1] ?? '', ref: uiRef(meta[s - 1], a) }; })));
}
const rtlText = (s: string) => /[\u0590-\u08ff]/.test(s);
/** A du'a from the Quran, whole: the ayah, where it is (right under it, never below the fold), its translation (none in Arabic). */
const duaCard = (L: Look, d: Dua, z = 25): N[] => [tx(d.ar, z, L.text, { f: 'q', wt: 400, lh: Math.round(z * 1.95), rtl: true, ta: 'c' }),
  tx(d.ref, 13, L.muted, { wt: 800, ta: 'c' }), ...(d.tr ? [tx(d.tr, 15, L.muted, { wt: 600, ta: 'c', lh: 22, rtl: rtlText(d.tr) })] : [])];

// ---------- the two of you ----------

/** How each cheer looks when the character says it (the picture on its tile, and the move it makes at the top). */
const CHEER_POSE: PoseName[] = ['cheer', 'heart', 'thumb', 'offer', 'grateful', 'pump', 'salam', 'dua'];
const MOVE: ((a: StageActor) => void)[] = [(a) => a.cheer(1100), (a) => a.move('heart'), (a) => a.move('thumb'), (a) => a.move('offer'), (a) => a.grateful(), (a) => a.move('pump'), (a) => a.salam(), (a) => a.dua()];
/** The band, and how tall they stand in it: room over them for two lines of words. */
const BAND = 270, TALL = 156;
const theirCode = (m: FamMember | undefined) => m?.figure ?? null;
const star4 = (size: number) => svgArt(`fam-star:${size}`, `<circle cx="24" cy="24" r="22" fill="#ffe89a" opacity=".35"/><path d="${starPath(24, 24, 21, 8.4, 4)}" fill="#ffc800"/><path d="${starPath(24, 24, 11, 4.6, 4)}" fill="#fff3c4"/>`, size, size, '#ffffffff', '0 0 48 48');
/** What goes from one to the other: a heart, or the light of a du'a. */
const giftArt = (kind: 'cheer' | 'dua') => (kind === 'dua' ? star4(52) : objArt('heart', 52));
/** Someone's week, once there is something kind to show in it. */
const weekBox = async (L: Look, title: string, days: number) => { const tick = await tickArt(20); return part(L, 'week', title, null, colN({ r: 16, bg: L.card, bd: [2, L.line], p: [14, 12, 12, 12] }, weekPills(L, days, weekNames(), tick))); };
const daysOf = (mask: number) => [...mask.toString(2)].filter((x) => x === '1').length;

// ---------- sending ----------

/** One page from the choice to its arrival: the two of you stay at the top, your character says what you pick, and once it
 *  is sent the heart goes across to them. */
export function openCheer(mid: string, tab: 'cheer' | 'dua' = 'cheer') {
  let which: 'cheer' | 'dua' = tab, line = 0, step: 'pick' | 'sending' | 'sent' = 'pick', later = false, there = false;
  void loadDuas().then(() => pg.paint()).catch(() => {});
  const perform = (late = 0) => { if (which === 'cheer') act(pg, 'fam-say-a', MOVE[line], late); };
  const pg = overlay('fam-cheer', async (tp, L, close): Promise<Built> => {
    const m = memberOf(famKept(), mid), name = firstName(m?.name ?? ''), W = innerWidth, dua = which === 'dua';
    const send = async () => {
      if (step !== 'pick' || !m) return;
      step = 'sending'; perform(); pg.paint();
      try { later = !(await famCheer(mid, which, line)); } catch (e) { failed(e); step = 'pick'; pg.paint(); return; }
      step = 'sent'; pg.paint();
      if (later) return; // nothing flies while it still waits for a connection
      setTimeout(() => {
        give(pg.sid, 'g-a', 'g-b'); there = true; pg.paint();
        setTimeout(() => haptic(14), 480);
        act(pg, 'fam-say-b', (a) => (dua ? a.grateful() : a.excited()), 520);
      }, 620);
    };
    const [gift, back, heartK, duaK] = await Promise.all([giftArt(which), archBack(W, BAND), objArt('heart', 26), objArt('dua', 26)]);
    const band = await duoBand(tp, L, { id: 'me', code: dua ? duaCode(mine()) : mine(), me: true }, { id: mid, code: theirCode(m), name }, { W, H: BAND, h: TALL, c: VIOLET, back, id: 'fam-say', pg: () => pg,
      say: dua ? null : { text: cheerText(line), at: 'a', id: 'say' }, gift: step === 'sent' ? { img: gift, at: there ? 'b' : 'a', k: which, id: there ? 'g-b' : 'g-a' } : null });
    const done = step === 'sent';
    const top = await bandBar(tp, done ? '' : fyt(dua ? 'fy.duaForThem' : 'fy.cheerFor', { name }), () => close());
    if (done) {
      const d = dua ? duas?.[line] : null, others = dua ? [] : (famKept()?.members ?? []).filter((x) => !x.me && x.mid !== mid);
      return { top, bg: L.bg, body: colN({ gap: 0, p: [0, 0, 28, 0] }, band,
        colN({ k: 'done', p: [24, 24, 0, 24], gap: 8, anim: 'fade' }, tx(fyt(later ? 'fy.sending' : 'fy.sentTo', { name }), 26, L.text, { wt: 900, ta: 'c', lh: 32 }),
          later ? null : tx(fyt('fy.sentNext', { name }), 16, L.muted, { wt: 700, ta: 'c', lh: 23 }),
          d ? colN({ k: 'd', p: [16, 0, 0, 0], gap: 8 }, ...duaCard(L, d)) : null),
        !dua && m?.share && m.days ? await weekBox(L, fyt('fy.weekOf', { name }), m.days) : null,
        others.length ? part(L, 'next', fyt('fy.cheerNext'), null, row({ gap: 8, al: 's' }, ...await Promise.all(others.map(async (x) => colN({ k: `n:${x.mid}`, w: 72, gap: 5, al: 'c', fit: true, label: fyt('fy.cheerFor', { name: firstName(x.name) }), tap: tp.on(say(() => close(() => openCheer(x.mid)))) },
          await disc({ id: x.mid, name: x.name, code: x.figure }, 56), tx(firstName(x.name), 14, L.text, { wt: 800, ta: 'c', ln: 1 })))))) : null),
      dock: dockOf(L, mainBtn(fyt('fy.continue'), tp.on(say(() => close())))) };
    }
    const tint = (on: boolean) => ({ bg: on ? mix(INFO[0], L.card, L.dark ? 0.2 : 0.13) : L.card, bd: [2, on ? mix(INFO[0], L.card, 0.6) : L.line] as [number, string], edge: [4, on ? mix(INFO[0], L.card, 0.6) : L.line] as [number, string] });
    const blue = L.dark ? '#ff7fd3ff' : '#ff0f7fb5';
    const seg = (k: 'cheer' | 'dua', ic: string, text: string) => { const on = which === k; return row({ k: `t:${k}`, grow: 1, h: 48, r: 14, gap: 8, al: 'c', jc: 'c', label: text, tap: tp.on(say(() => { if (which !== k && step === 'pick') { which = k; line = 0; pg.paint(); } })), ...tint(on) }, img(ic, 26), tx(text, 16, on ? blue : L.text, { wt: 900, ln: 1 })); };
    // Each cheer with the user's own character saying it: its upper half, in that cheer's own pose.
    const pw = 50, ph = Math.round(pw * 1.31), poses = dua ? [] : await Promise.all(CHEER_POSE.map((p) => posePic(mine(), pw, p)));
    const tile = (i: number) => { const on = line === i; return row({ k: `c${i}`, grow: 1, minH: 74, r: 16, al: 'x', p: [6, 2, 6, 6], label: cheerText(i), tap: tp.on(say(() => { if (step !== 'pick') return; line = i; pg.paint(); perform(); })), ...tint(on) },
      colN({ w: pw, jc: 'e', r: 11, clip: true, bg: mix(VIOLET[0], L.card, L.dark ? 0.3 : 0.2) }, colN({ w: pw, h: 60, fit: true, clip: true }, { ...img(poses[i], pw, ph)!, abs: [4, null, null, 0] })), colN({ grow: 1, jc: 'c', p: [0, 0, 0, 7] }, tx(cheerText(i), cheerText(i).length > 22 ? 13 : 14, on ? blue : L.text, { wt: 800, lh: cheerText(i).length > 22 ? 17 : 18 }))); };
    const list: N[] = dua ? (duas ?? []).map((d, i) => colN({ k: `d${i}`, r: 16, gap: 8, p: [14, 16, 14, 16], label: `${d.ref}. ${d.tr}`, tap: tp.on(say(() => { if (step !== 'pick') return; line = i; pg.paint(); })), ...tint(line === i) }, ...duaCard(L, d)))
      : Array.from({ length: Math.ceil(CHEERS / 2) }, (_, r) => row({ k: `r${r}`, gap: 10, al: 'x' }, tile(r * 2), r * 2 + 1 < CHEERS ? tile(r * 2 + 1) : colN({ grow: 1 })));
    return { top, bg: L.bg, body: colN({ gap: 0 }, band, colN({ p: [16, SIDE, 24, SIDE], gap: 14 },
      row({ gap: 10 }, seg('cheer', heartK, fyt('fy.cheer')), seg('dua', duaK, fyt('fy.dua'))),
      colN({ k: `l:${which}`, gap: 10 }, ...list))),
    dock: dockOf(L, mainBtn(fyt('fy.send'), tp.on(say(() => void send())), { off: step !== 'pick' || !m || (dua && !duas), L })) };
  }, { events: ['theme-changed'] });
  perform(700);
}

// ---------- cheers waiting for you ----------

let showing = false;
/** The cheers not seen yet, one page each, the newest first: whoever sent it stands facing you and says it, and what they
 *  sent comes across. Each can be answered once (a heart, or Ameen), which goes back the same way. */
export async function showWaiting(only?: number) {
  const all = (famKept()?.cheers ?? []).filter((c) => (only ? c.id === only : !c.seen)).sort((a, b) => b.id - a.id);
  if (showing || !all.length) return;
  showing = true;
  let i = 0, at: 'a' | 'b' = 'b', answered = false, timer = 0;
  if (all.some((c) => c.kind === 'dua')) await loadDuas().catch(() => {});
  const pg = overlay('fam-got', async (tp, L, close): Promise<Built> => {
    const c: FamCheer = all[i], st = famKept(), from = memberOf(st, c.from), name = firstName(from?.name ?? ''), left = all.length - i - 1, dua = c.kind === 'dua', days = memberOf(st, st?.me.mid ?? '')?.days ?? 0;
    const on = () => { clearTimeout(timer); famSeen([c.id]); if (i < all.length - 1) { i++; answered = false; at = 'b'; pg.paint(); void arrive(); } else close(); };
    const back = () => {
      if (answered) return;
      clearTimeout(timer); answered = true;
      void famBack(c.id).catch(failed);
      act(pg, 'fam-gt-a', (a) => (dua ? a.dua() : a.move('heart')));
      give(pg.sid, 'g-a', 'g-b'); at = 'b'; pg.paint();
      setTimeout(() => haptic(14), 480);
      act(pg, 'fam-gt-b', (a) => (dua ? a.grateful() : a.excited()), 520);
      timer = window.setTimeout(on, 1900);
    };
    const W = innerWidth, H = c.kind === 'dua' ? BAND - 26 : Math.max(BAND, Math.min(322, Math.round(innerHeight * 0.4))), code = theirCode(from), d = dua ? duas?.[c.line] : null;
    const [gift, bk] = await Promise.all([giftArt(c.kind), archBack(W, H)]);
    return { top: await bandBar(tp, '', () => { clearTimeout(timer); famSeen(all.map((x) => x.id)); close(); }), bg: L.bg, enter: 'up',
      body: colN({ gap: 0, p: [0, 0, 28, 0] }, await duoBand(tp, L, { id: 'me', code: mine(), me: true }, { id: `f${c.id}`, code: code && dua && !answered ? duaCode(code) : code, name }, { W, H, h: H - (BAND - TALL), c: VIOLET, back: bk, id: 'fam-gt', pg: () => pg,
        say: dua || answered ? null : { text: cheerText(c.line), at: 'b', id: 'say' }, gift: { img: gift, at, k: `${c.id}:${answered}`, id: `g-${at}` } }),
      colN({ k: `c${c.id}:${answered}`, p: [24, 24, 0, 24], gap: 8 },
        tx(answered ? fyt(dua ? 'fy.ameenSent' : 'fy.backSent', { name }) : fyt(dua ? 'fy.duaFor' : 'fy.n.cheer', { name }), W < 380 ? 24 : 26, L.text, { wt: 900, ta: 'c', lh: 31 }),
        !dua && days ? tx(fyt('fy.gotDays', { n: daysOf(days) }), 16, L.muted, { wt: 700, ta: 'c', lh: 23 }) : null,
        d ? colN({ k: 'd', p: [14, 0, 0, 0], gap: 8 }, ...duaCard(L, d, 27)) : null),
      !dua && days ? await weekBox(L, fyt('fy.thisWeek'), days) : null),
      dock: dockOf(L, answered ? mainBtn(fyt('fy.continue'), tp.on(say(on))) : c.back ? mainBtn(fyt('fy.close'), tp.on(say(on))) : mainBtn(dua ? fyt('fy.ameen') : fyt('fy.heart'), tp.on(say(back))),
        answered ? null : left ? textBtn(L, fyt('fy.more', { n: left }), tp.on(say(on))) : c.back ? null : textBtn(L, fyt('fy.close'), tp.on(say(on)))) };
  }, { events: ['theme-changed'], onClose: () => { showing = false; clearTimeout(timer); } });
  /** They say it, then what they sent comes to you. */
  async function arrive() {
    const c = all[i], n = i;
    await standing(pg, theirCode(memberOf(famKept(), c.from)) ? ['fam-gt-a', 'fam-gt-b'] : ['fam-gt-a']);
    if (!showing || i !== n || answered) return;
    act(pg, 'fam-gt-b', c.kind === 'dua' ? (a) => a.nod() : MOVE[c.line] ?? ((a) => a.cheer(1100)), 500);
    timer = window.setTimeout(() => {
      give(pg.sid, 'g-b', 'g-a'); at = 'a'; pg.paint();
      setTimeout(() => haptic(14), 480);
      act(pg, 'fam-gt-a', (a) => (c.kind === 'dua' ? a.grateful() : a.excited()), 520);
    }, 1500);
  }
  void arrive();
}

// ---------- a small goal ----------

/** The goal itself: what, by when, and the promise. */
const goalBox = async (L: Look, g: Pick<FamGoal, 'kind' | 'target' | 'due' | 'promise'>, meta: SurahMeta[] | null): Promise<N> => box(L, {}, row({ gap: 12, al: 'c' }, img(await objArt('goal', 44), 44),
  colN({ grow: 1, gap: 2 }, tx(goalText(g, meta), 18, L.text, { wt: 900 }), tx(fyt('fy.byDay', { day: dayName(g.due) }), 15, L.muted, { wt: 700 }), g.promise ? tx(fyt('fy.promised', { text: g.promise }), 15, L.muted, { wt: 700 }) : null)));

/** A goal someone set for you, waiting for your yes: whoever set it hands it over, and it is yours to take or leave. */
export function openOffer(id: number) {
  const g = famKept()?.goals.find((x) => x.id === id && x.state === 'offered');
  if (!g) return;
  let yes = false, busy = false, gone = false, at: 'a' | 'b' = 'b';
  const pg = overlay('fam-offer', async (tp, L, close): Promise<Built> => {
    const by = memberOf(famKept(), g.set_by), name = firstName(by?.name ?? ''), W = innerWidth, meta = await needMeta();
    const set = async (s: 'accepted' | 'declined') => {
      if (busy) return;
      busy = true; pg.paint();
      try { await famGoalSet(g.id, s); } catch (e) { failed(e); busy = false; pg.paint(); return; }
      if (s === 'declined') { close(); return; }
      yes = true; busy = false; haptic(14); pg.paint();
      act(pg, 'fam-of-a', (a) => a.cheer(1100)); act(pg, 'fam-of-b', (a) => a.excited(), 350);
    };
    return { top: await bandBar(tp, '', () => close()), bg: L.bg, enter: 'up', body: colN({ gap: 0, p: [0, 0, 28, 0] },
      await duoBand(tp, L, { id: 'me', code: mine(), me: true }, { id: g.set_by, code: theirCode(by), name }, { W, H: BAND, h: TALL, c: VIOLET, back: await archBack(W, BAND), id: 'fam-of', pg: () => pg, gift: { img: await objArt('goal', 52), at, k: 'goal', id: `g-${at}` } }),
      colN({ k: yes ? 'on' : 'ask', p: [24, 24, 0, 24], ...(yes ? { anim: 'fade' as const } : {}) }, tx(yes ? fyt('fy.goalOn') : fyt('fy.goalFrom', { name }), W < 380 ? 24 : 26, L.text, { wt: 900, ta: 'c', lh: 31 })),
      colN({ k: 'what', p: [18, SIDE, 0, SIDE] }, await goalBox(L, g, meta))),
    dock: yes ? dockOf(L, mainBtn(fyt('fy.continue'), tp.on(say(() => close())))) : dockOf(L, mainBtn(fyt('fy.accept'), tp.on(say(() => void set('accepted'))), { off: busy, L }), textBtn(L, fyt('fy.decline'), tp.on(say(() => void set('declined'))))) };
  }, { events: ['theme-changed'], onClose: () => { gone = true; } });
  // It comes across once they both stand there.
  void standing(pg, theirCode(memberOf(famKept(), g.set_by)) ? ['fam-of-a', 'fam-of-b'] : ['fam-of-a']).then(() => {
    setTimeout(() => { if (gone || at === 'a') return; give(pg.sid, 'g-b', 'g-a'); at = 'a'; pg.paint(); setTimeout(() => haptic(14), 480); act(pg, 'fam-of-a', (a) => a.excited(), 520); }, 700);
  });
}

const DAYS = [3, 5, 7], PAGES = [5, 10, 20];
/** Can `n` days still be learned in this week (their days so far, where they share them, and the days left)? On a Thursday
 *  five days would be a goal nobody can reach, and one already reached is no goal: those are for the next week. */
const fitsWeek = (n: number, m: FamMember | undefined, friday: string) => {
  const left = Math.round((Date.parse(`${friday}T12:00:00Z`) - Date.parse(`${rankDay()}T12:00:00Z`)) / 864e5) + (m?.today ? 0 : 1), done = daysOf(m?.days ?? 0);
  return done < n && n <= done + left;
};
export function openGoal(mid: string) {
  let kind: FamGoal['kind'] = 'days', surah = 112, days = 5, pages = 5, promise = '', due = 0, busy = false, step: 'pick' | 'sent' = 'pick', there = false;
  const fri = weekEndAt(), dues = [0, 7, 21].map((d) => { const x = new Date(fri); x.setDate(x.getDate() + d); return dayKey(x); });
  void needMeta().then(() => pg.paint());
  const pg = overlay('fam-goal', async (tp, L, close): Promise<Built> => {
    const st = famKept(), m = memberOf(st, mid), name = firstName(m?.name ?? ''), meta = metaKept(), W = innerWidth;
    const target = kind === 'surah' ? surah : kind === 'days' ? days : pages, weekOf = fitsWeek(days, m, dues[0]) ? dues[0] : dues[1], by = kind === 'days' ? weekOf : dues[due];
    const send = async () => {
      if (busy) return;
      busy = true; pg.paint();
      try { await famGoalOffer(mid, kind, target, by, promise); } catch (e) { failed(e); busy = false; pg.paint(); return; }
      step = 'sent'; pg.paint();
      setTimeout(() => { give(pg.sid, 'g-a', 'g-b'); there = true; pg.paint(); setTimeout(() => haptic(14), 480); act(pg, 'fam-go-b', (a) => a.excited(), 520); }, 620);
    };
    // Sent: it goes across to them, like a cheer does, with what was asked and by when.
    if (step === 'sent') {
      return { top: await bandBar(tp, '', () => close()), bg: L.bg, body: colN({ gap: 0, p: [0, 0, 28, 0] },
        await duoBand(tp, L, { id: 'me', code: mine(), me: true }, { id: mid, code: theirCode(m), name }, { W, H: BAND, h: TALL, c: VIOLET, back: await archBack(W, BAND), id: 'fam-go', pg: () => pg, gift: { img: await objArt('goal', 52), at: there ? 'b' : 'a', k: 'goal', id: there ? 'g-b' : 'g-a' } }),
        colN({ k: 'done', p: [24, 24, 0, 24], gap: 8, anim: 'fade' }, tx(fyt('fy.sentTo', { name }), 26, L.text, { wt: 900, ta: 'c', lh: 32 }), tx(fyt('fy.sentNext', { name }), 16, L.muted, { wt: 700, ta: 'c', lh: 23 })),
        colN({ k: 'what', p: [20, SIDE, 0, SIDE] }, await goalBox(L, { kind, target, due: by, promise: promise.trim() || null }, meta))),
      dock: dockOf(L, mainBtn(fyt('fy.continue'), tp.on(say(() => close())))) };
    }
    const set = (k: FamGoal['kind']) => tp.on(say(() => { kind = k; pg.paint(); }));
    const chevK = await iconArt('down', 20, L.muted), goalK = await objArt('goal', 64);
    const nums = (list: number[], v: number, f: (n: number) => void) => row({ k: 'nums', gap: 10, p: [0, 0, 4, 0] }, ...list.map((n) => pickChip(L, String(n), v === n, tp.on(say(() => { f(n); pg.paint(); })))));
    const pickS = tp.on(say(() => pickSurah(surah, (n) => { surah = n; pg.paint(); })));
    const date = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' });
    return { top: await plainBar(tp, L, () => close()), bg: L.bg,
      body: colN({ p: [4, 0, 28, 0], gap: 0 },
        row({ p: [0, SIDE, 0, SIDE], gap: 14, al: 'c' }, img(goalK, 64), tx(fyt('fy.goalTitle', { name }), 26, L.text, { wt: 900, lh: 32, grow: 1 })),
        colN({ p: [20, SIDE, 0, SIDE], gap: 10 },
          choice(L, 'days', goalText({ kind: 'days', target: days, due: weekOf }, meta), kind === 'days', set('days')), kind === 'days' ? nums(DAYS, days, (n) => { days = n; }) : null,
          choice(L, 'surah', fyt('fy.gSurah', { surah: meta ? surahName(meta[surah - 1]) : '' }), kind === 'surah', set('surah')),
          kind === 'surah' ? row({ k: 'ps', h: 50, r: 14, p: [0, 14, 0, 14], gap: 8, al: 'c', bg: L.card, bd: [2, L.line], tap: pickS, label: meta ? surahName(meta[surah - 1]) : '' }, tx(meta ? `${surah}. ${surahName(meta[surah - 1])}` : '', 16, L.text, { wt: 800, grow: 1, ln: 1 }), img(chevK, 20)) : null,
          choice(L, 'pages', fyt('fy.gPages', { n: pages }), kind === 'pages', set('pages')), kind === 'pages' ? nums(PAGES, pages, (n) => { pages = n; }) : null),
        kind === 'days' ? null : part(L, 'due', fyt('fy.byWhen'), null, row({ gap: 10, wrap: true }, ...dues.map((d, i) => pickChip(L, date(d), due === i, tp.on(say(() => { due = i; pg.paint(); })))))),
        part(L, 'pr', fyt('fy.promise'), null, colN({ id: 'f:prom', h: 54, r: 14, bg: L.card, bd: [2, L.line] }))),
      dock: dockOf(L, mainBtn(fyt('fy.sendGoal'), tp.on(say(() => void send())), { off: busy || !m, L })),
      fields: [{ id: 'f:prom', ...fieldStyle(L), z: 17, hint: fyt('fy.promisePh'), enter: 'done' }] };
  }, { events: ['theme-changed'], onField: (_f, v) => { promise = v.slice(0, 80); } });
}

/** The 114 surahs to pick from, the shortest of Juz 'Amma first (where people start), then in order. */
export async function pickSurah(now: number, then: (n: number) => void) {
  const meta = await needMeta();
  if (!meta) return;
  const order = [1, ...Array.from({ length: 37 }, (_, i) => 114 - i), ...Array.from({ length: 76 }, (_, i) => i + 2)];
  nativeSheet(async (tp, L, close) => {
    const tick = await tickArt(20, L.dark ? '#ff7fd3ff' : '#ff0f7fb5');
    return colN({ p: [10, 8, 24, 8], gap: 0 }, ...order.map((n) => row({ k: `s${n}`, gap: 12, al: 'c', p: [0, 12, 0, 12], h: 52, r: 12, tap: tp.on(say(() => { close(); then(n); })), label: surahName(meta[n - 1]) },
      tx(String(n), 15, L.muted, { wt: 800, w: 34, ln: 1 }), tx(surahName(meta[n - 1]), 17, L.text, { wt: n === now ? 900 : 700, grow: 1, ln: 1 }), n === now ? img(tick, 20) : null)));
  }, undefined, true);
}
