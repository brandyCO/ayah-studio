// The adhkar / du'a session on the phone (ui/adhkar.ts is the web's): one dhikr at a time with its meaning, note and
// source, a big counter (beads for the 33s) tapped for each time it is said, moving on by itself when one is said in
// full. Built from the session's data (data/adhkar.ts, data/duas.ts) and drawn by the kit; nothing here reads the page.
import { colN, row, safe, type N } from '../nativeUi';
import { alpha, coverKit, drawn, iconArt, img, mix, surface, svgArt, tx, type Look, type Taps } from './base';
import { dhikrLight, lastAt, say, saidCount, setLastAt, type SessionKey } from '../../data/adhkar';
import { bedtimeSaid, PRAYER_LIST, type Dua, type Moment, type Prayer } from '../../data/duas';
import { claimGoal, goalClaimed, markMoment, setAdhkar } from '../../data/journey';
import { goals, lightFor } from '../../data/goals';
import { surahMeta } from '../../data/quran';
import { akt, type AdhkarKey } from '../../i18n/adhkar';
import { dir, lang, locale, surahName, t } from '../../i18n';
import { haptic } from '../../ui/dom';
import { chest } from '../../ui/chest';
import { sfx } from '../../ui/sfx';

export interface NativeSession {
  key: SessionKey; list: Dua[]; title: string; doneTitle: string; variant: string;
  goalId?: string; moment?: Moment; prayer?: Prayer;
  /** another moment's session (the salah after the adhan, another prayer) */
  open(m: Moment, p?: Prayer): void;
}

const SIZES = [0.85, 1, 1.18, 1.38];
const HUE: Record<string, string> = { 'ak-m': '#ff6a5acd', 'du-wake': '#fff4a259', 'du-adhan': '#ff12a594', 'du-salah': '#ff4caf2a', 'du-sleep': '#ff3b3a8f' };
const pref = (k: string, d: number) => { try { const v = localStorage.getItem(k); return v !== null && Number.isFinite(Number(v)) ? Number(v) : d; } catch { return d; } };
const setPref = (k: string, v: number) => { try { localStorage.setItem(k, String(v)); } catch { /* ignore */ } };

export async function runNativeSession(cfg: NativeSession) {
  const { key: p, list, title, goalId } = cfg;
  if (!list.length) return;
  const names = new Map<number, string>();
  await Promise.all([...new Set(list.flatMap((x) => [...(x.quran ? [x.quran.s] : []), ...(x.read ?? [])]))].map(async (s) => {
    try { names.set(s, surahName(await surahMeta(s))); } catch { /* reference only */ }
  }));
  const isDone = (d: Dua) => saidCount(p, d.id) >= d.count;
  const firstOpen = () => list.findIndex((d) => !isDone(d));
  let i = Math.max(0, list.findIndex((d) => d.id === lastAt(p)));
  if (isDone(list[i]) && firstOpen() >= 0) i = firstOpen();
  let finished = list.every(isDone);
  let size = Math.min(SIZES.length - 1, Math.max(0, pref('adhkarSize', 1)));
  let meaning = pref('adhkarMeaning', lang() === 'ar' ? 0 : 1) === 1;
  let advancing = 0, gain = '', gainT = 0, slide: 1 | -1 | undefined;
  const quiet = cfg.moment === 'sleep';

  const root = document.createElement('div');
  root.style.cssText = 'position:fixed;inset:0;pointer-events:none';
  document.body.append(root);

  const textOf = (d: Dua) => (p === 'm' && d.arM ? d.arM : d.ar);
  const enOf = (d: Dua) => (p === 'm' && d.enM ? d.enM : d.en);
  const timesLine = (n: number) => (n === 1 ? akt('ak.once') : akt(n > 10 ? 'ak.timesMany' : 'ak.times', { n }));
  const noteOf = (d: Dua) => {
    if (d.note === 'night') return akt('ak.noteNight');
    if (d.note === 'lazy') return akt('ak.noteLazy');
    if (d.note === 'day') return akt('ak.noteDay');
    const book = lang() === 'ar' ? d.arNote : d.enNote;
    return book ?? (d.note ? akt(`du.note.${d.note}` as AdhkarKey) : '');
  };
  const prayerName = (x: Prayer) => akt(`du.p.${x}` as AdhkarKey);
  const kickerOf = (d: Dua) => {
    if (d.act) return akt('du.sunnah');
    const q = d.quran, ref = q ? `${q.s}:${q.a}${q.b > q.a ? `–${q.b}` : ''}` : '';
    const base = q ? akt('ak.quran', { name: names.get(q.s) ?? '', ref }) : timesLine(d.count);
    if (!(d.prayers && d.prayers.length < PRAYER_LIST.length)) return base;
    const ps = d.prayers.map(prayerName);
    const joined = lang() === 'ar' ? ps.join(' و') : lang() === 'en' ? ps.join(' & ') : new Intl.ListFormat(locale(), { type: 'conjunction' }).format(ps);
    return `${base} · ${akt('du.only', { list: joined })}`;
  };

  /** A dhikr said in full: Light, then on to the next one still to say. */
  const completed = (d: Dua) => {
    const light = dhikrLight(d.count), id = `ak:${p}:${d.id}`;
    const fresh = !goalClaimed(id);
    claimGoal(id, light);
    haptic(60);
    if (fresh) { gain = akt('ak.light', { n: light }); clearTimeout(gainT); gainT = window.setTimeout(() => { gain = ''; scr.paint(); }, 1400); }
    const all = list.every(isDone);
    if (all && (p === 's' || p === 'm')) setAdhkar(true, p);
    if (all && cfg.moment === 'sleep') { bedtimeSaid(); void import('../../together/pacts').then((m) => m.markTonight()); }
    if (all && cfg.moment) markMoment(p);
    if (all) { try { sessionStorage.setItem('duaSaid', String(Date.now())); } catch { /* private mode */ } }
    clearTimeout(advancing);
    advancing = window.setTimeout(() => {
      advancing = 0;
      if (all) { finished = true; slide = 1; scr.paint(); return; }
      const k = list.findIndex((x, j) => j > i && !isDone(x));
      go(k >= 0 ? k : firstOpen());
    }, 750);
    scr.paint();
  };
  const tap = () => {
    if (finished || advancing) return;
    const d = list[i];
    if (isDone(d)) { go(i + 1); return; }
    const n = say(p, d, 1, d.count);
    if (d.beads && !quiet) sfx.tick();
    if (n >= d.count) { if (!quiet) sfx.shimmer(); completed(d); }
    else { haptic(12); scr.paint(); }
  };
  const go = (k: number) => {
    if (k < 0 || k >= list.length) return;
    clearTimeout(advancing); advancing = 0;
    slide = k > i ? 1 : k < i ? -1 : undefined;
    finished = false; i = k;
    scr.paint();
  };

  const lookOf = (L: Look): Look => (cfg.moment === 'sleep'
    ? { ...L, dark: true, bg: '#ff07081a', card: '#ff12132e', text: '#ffd9d3c0', muted: '#ff9b96a8', line: '#ff26284a', accent: '#ffc9b98a', soft: '#ff16173a', ink: '#ff07081a' }
    : L);

  coverKit('adhkar');
  const scr = surface('adhkar', root, async (tp: Taps, L0: Look) => {
    const L = lookOf(L0);
    const hue = HUE[cfg.variant] ?? L.accent;
    const sky: [number, string][] = [[0, mix(hue, L.bg, cfg.moment === 'sleep' ? 0.24 : 0.16)], [0.4, L.bg], [1, L.bg]];
    const sf = safe(), W = innerWidth, onAccent = cfg.moment === 'sleep' ? '#ff07081a' : '#ffffffff';
    const s = slide; slide = undefined;
    const [closeK, prevK, nextK] = await Promise.all([iconArt('close', 22, L.text),
      iconArt(dir() === 'rtl' ? 'right' : 'back', 24, i > 0 && !finished ? L.text : L.line), iconArt(dir() === 'rtl' ? 'back' : 'right', 24, i < list.length - 1 && !finished ? L.text : L.line)]);

    const chipB = (label: string, on: boolean, fn: () => void, o: Partial<N> = {}) => row({ p: [7, 12, 7, 12], r: 99, fit: true, bg: on ? alpha(L.accent, 0.22) : L.soft, bd: [1.5, on ? L.accent : L.line],
      tap: tp.on(fn), label, ...o }, tx(label, 13.5, on ? L.text : L.muted, { wt: 800 }));
    const top = colN({ p: [sf.t + 8, 12, 6, 12], gap: 8 },
      row({ gap: 8, al: 'c' },
        colN({ w: 42, h: 42, r: 21, tap: tp.on(close), label: t('common.close') }, img(closeK, 22)),
        colN({ grow: 1, gap: 0 }, tx(title, 18, L.text, { wt: 900, ln: 1 }), finished ? null : tx(akt('ak.of', { n: i + 1, of: list.length }), 12.5, L.muted, { wt: 800 })),
        chipB(akt('ak.translation'), meaning, () => { meaning = !meaning; setPref('adhkarMeaning', meaning ? 1 : 0); scr.paint(); }),
        chipB('Aa', false, () => { size = (size + 1) % SIZES.length; setPref('adhkarSize', size); scr.paint(); }, { label: akt('ak.size') })),
      cfg.prayer ? row({ gap: 6, wrap: true, jc: 'c' }, ...PRAYER_LIST.map((x) => chipB(prayerName(x), x === cfg.prayer, () => { if (x !== cfg.prayer) { close(); cfg.open(cfg.moment!, x); } }))) : null,
      row({ gap: 4, h: 8 }, ...list.map((d, k) => colN({ grow: 1, h: k === i && !finished ? 8 : 6, r: 3,
        bg: isDone(d) ? L.accent : k === i && !finished ? alpha(L.accent, 0.55) : alpha(L.accent, 0.16), tap: tp.on(() => go(k)), label: String(k + 1) }))));

    let body: N, dock: N | undefined;
    if (finished) {
      const goalOn = goalId ? goals().adhkar : false;
      const canClaim = !!goalId && goalOn && !goalClaimed(goalId);
      const light = lightFor({ kind: 'adhkar', target: list.length });
      const claim = async () => {
        const m = await import('../../ui/celebrate');
        close();
        await m.celebrate({ kind: 'chest', title, sub: akt('ak.doneSub') }, null, light);
        claimGoal(goalId!, light);
      };
      const markK = canClaim ? await drawn(`akchest:${light}`, () => chest(light, 'ready', '', () => {}), 140, 140)
        : await svgArt(cfg.moment === 'sleep' ? 'ak-moon' : 'ak-tick', cfg.moment === 'sleep' ? '<path d="M15 3a9 9 0 1 0 6 15.5A8 8 0 0 1 15 3z" fill="currentColor"/>' : '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>', 72, 72, L.accent);
      const btn = (label: string, fn: () => void, primary = false) => row({ p: [14, 18, 14, 18], r: 16, jc: 'c', bg: primary ? L.accent : L.soft, edge: primary ? [4, mix('#ff000000', L.accent, 0.25)] : undefined, bd: primary ? undefined : [1.5, L.line], tap: tp.on(fn), label },
        tx(label, 16, primary ? onAccent : L.text, { wt: 900, ta: 'c' }));
      body = colN({ p: [40, 24, 40, 24], gap: 14, al: 'c', k: 'done' },
        colN({ tap: canClaim ? tp.on(() => void claim()) : undefined, label: canClaim ? t('chest.open', { n: light }) : undefined }, img(markK, canClaim ? 140 : 72)),
        tx(cfg.doneTitle, 22, L.text, { wt: 900, ta: 'c' }),
        tx(cfg.moment ? akt(`du.doneSub.${cfg.moment}` as AdhkarKey) : akt('ak.doneSub'), 15, L.muted, { ta: 'c', lh: 21 }),
        cfg.moment === 'sleep' ? tx(akt('du.dawnNext'), 13, L.muted, { ta: 'c' }) : null,
        colN({ gap: 10, self: 's' },
          cfg.moment === 'adhan' ? btn(`${akt('du.title.salah')} ›`, () => { close(); cfg.open('salah', cfg.prayer); }) : null,
          canClaim ? btn(akt('ak.claim'), () => void claim(), true) : btn(akt('ak.close'), close, true),
          btn(akt('ak.again'), () => { finished = false; i = 0; slide = -1; scr.paint(); })),
        tx(akt('ak.credit'), 12, L.muted, { ta: 'c', lh: 17 }));
    } else {
      const d = list[i];
      setLastAt(p, d.id);
      const n = saidCount(p, d.id);
      const note = noteOf(d);
      const arZ = Math.min(30, Math.max(22, W * 0.062)) * SIZES[size] * (d.quran ? 1.07 : 1);
      // In "what to do", the words to say (the book's (( ))) stand on their own line in the accent; the text is unchanged.
      const arParts = d.act ? textOf(d).split(/(\(\(.+?\)\))/s).filter((x) => x.trim()).map((x, k) => tx(x.trim(), arZ, k % 2 || /^\(\(/.test(x) ? L.accent : L.text, { f: 'q', wt: 400, rtl: true, ta: 'c', lh: Math.round(arZ * 2) }))
        : [tx(textOf(d), arZ, L.text, { f: 'q', wt: 400, rtl: true, ta: 'c', lh: Math.round(arZ * 2) })];
      body = colN({ p: [10, 20, 20, 20], gap: 10, k: `d:${d.id}` },
        tx(kickerOf(d), 13, L.accent, { wt: 900, ta: 'c' }),
        d.quran && !d.act ? tx(timesLine(d.count), 12.5, L.muted, { ta: 'c' }) : null,
        d.opening ? tx(d.opening, arZ * 0.8, L.muted, { f: 'q', wt: 400, rtl: true, ta: 'c' }) : null,
        ...arParts,
        meaning ? tx(enOf(d), 15, L.text, { lh: 22, ta: 'c', rtl: false }) : null,
        meaning && d.gloss?.length ? colN({ gap: 4 }, ...d.gloss.map((g) => tx(`• ${g}`, 13, L.muted, { lh: 18, rtl: false }))) : null,
        d.read?.length ? row({ gap: 6, wrap: true, jc: 'c' }, ...d.read.map((sN) => chipB(akt('du.open', { name: names.get(sN) ?? String(sN) }), false, () => { close(); location.hash = `#/s/${sN}`; }))) : null,
        note ? colN({ p: [8, 12, 8, 12], r: 12, bg: alpha(L.accent, 0.09), gap: 8 },
          note.length > 110 ? tx(akt('ak.howSay'), 13.5, L.text, { wt: 900 }) : null,
          tx(note, 13.5, L.muted, { lh: 19 }),
          d.note === 'lazy' && !isDone(d) ? chipB(akt('ak.lazyBtn'), false, () => { say(p, d, d.count, d.count); completed(d); }) : null) : null,
        tx(akt('ak.source', { ref: lang() === 'ar' ? d.refAr : d.ref }), 12, L.muted, { ta: 'c', lh: 17 }),
        n > 0 ? row({ jc: 'c' }, chipB(akt('ak.undo'), false, () => { if (saidCount(p, d.id) > 0) { say(p, d, -1, d.count); scr.paint(); } })) : null);

      // —— the counter: a ring (beads for the 33s) round the count ——
      const S = 132, R = 54, C = 2 * Math.PI * R, met = n >= d.count;
      let ring = `<circle cx="60" cy="60" r="${R}" fill="none" stroke="${'#' + L.line.slice(3)}" stroke-width="${d.beads ? 1.5 : 7}"/>`;
      if (d.beads) for (let k = 0; k < d.count; k++) {
        const a = -Math.PI / 2 + (k * 2 * Math.PI) / d.count;
        ring += `<circle cx="${(60 + R * Math.cos(a)).toFixed(2)}" cy="${(60 + R * Math.sin(a)).toFixed(2)}" r="${d.count > 40 ? (k < n ? 2.6 : 2.2) : (k < n ? 3.6 : 3.1)}" fill="${k < n ? 'currentColor' : '#' + L.line.slice(3)}"/>`;
      } else if (n) ring += `<circle cx="60" cy="60" r="${R}" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - n / d.count)}" transform="rotate(-90 60 60)"/>`;
      const ringK = await svgArt(`akring:${d.beads ? 'b' : 'r'}:${d.count}:${n}:${L.line}`, ring, S, S, L.accent, '0 0 120 120');
      const counter = colN({ w: S, h: S, r: S / 2, jc: 'c', al: 'c', bg: met ? mix(L.accent, L.card, 0.18) : L.card, sh: met ? [0, 26, alpha(L.accent, 0.45)] : undefined,
        tap: tp.on(tap), label: d.act ? akt('du.didIt') : akt('ak.tapAria', { n, of: d.count }) },
      colN({ abs: [0, 0, 0, 0] }, img(ringK, S)),
      d.act ? tx(met ? '✓' : akt('du.didIt'), met ? 30 : 13, L.text, { wt: 900, ta: 'c' }) : tx(String(n), 38, L.text, { wt: 900, ta: 'c' }),
      d.act ? null : tx(`/ ${d.count}`, 13, L.muted, { wt: 800, ta: 'c' }));
      const nav = (k: number, ic: string, label: string) => colN({ w: 52, h: 52, r: 26, bg: L.soft, op: k >= 0 && k < list.length ? 1 : 0.4, tap: tp.on(() => go(k)), label }, img(ic, 24));
      dock = colN({ p: [8, 16, 12 + sf.b, 16], gap: 6, al: 'c', bg: L.bg, bd: [1, L.line] },
        gain ? row({ p: [4, 12, 4, 12], r: 99, fit: true, bg: alpha(L.accent, 0.18) }, tx(gain, 13, L.accent, { wt: 900 })) : null,
        row({ gap: 18, al: 'c', jc: 'c' }, nav(i - 1, prevK, akt('ak.prev')), counter, nav(i + 1, nextK, akt('ak.next'))),
        tx(d.act ? akt('du.tapDone') : akt('ak.tap'), 12.5, L.muted, { ta: 'c' }));
    }
    return { top, body, dock, bg: L.bg, sky, slide: s, at: 0 };
  }, ['theme-changed']);

  function close() {
    clearTimeout(advancing); clearTimeout(gainT);
    scr.gone();
    root.remove();
    coverKit(null);
    removeEventListener('hashchange', close);
    window.dispatchEvent(new Event('journey-changed'));
  }
  addEventListener('hashchange', close, { once: true });
}
