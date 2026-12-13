// The adhkar / du'a session on the phone (ui/adhkar.ts is the web's): one dhikr at a time with its meaning, note and
// source, a big counter (beads for the 33s) tapped for each time it is said, moving on by itself when one is said in
// full. Built from the session's data (data/adhkar.ts, data/duas.ts) and drawn by the kit; nothing here reads the page.
import { colN, row, safe, type N } from '../nativeUi';
import { alpha, chip as kitChip, coverKit, drawn, iconArt, iconBtn, img, mix, surface, svgArt, tx, type Look, type Taps } from './base';
import { cssBox, cssText } from '../tokens';
import '../../ui/adhkar.css';
import { dhikrLight, lastAt, say, saidCount, setLastAt, type SessionKey } from '../../data/adhkar';
import { bedtimeSaid, PRAYER_LIST, type Dua, type Moment, type Prayer } from '../../data/duas';
import { claimGoal, goalClaimed, markMoment, setAdhkar } from '../../data/journey';
import { goals, lightFor } from '../../data/goals';
import { surahMeta } from '../../data/quran';
import { akt, type AdhkarKey } from '../../i18n/adhkar';
import { dir, lang, locale, surahName, t } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { haptic } from '../../ui/dom';
import { chest } from '../../ui/chest';
import { sfx } from '../../ui/sfx';
import { cheerArt } from './cheer';

export interface NativeSession {
  key: SessionKey; list: Dua[]; title: string; doneTitle: string; variant: string;
  goalId?: string; moment?: Moment; prayer?: Prayer;
  /** another moment's session (the salah after the adhan, another prayer) */
  open(m: Moment, p?: Prayer): unknown;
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
  let advancing = 0, gain = '', gainT = 0, slide: 1 | -1 | undefined, howOpen = false;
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
    // The web's sky: a wide radial glow of the moment's colour from the top, gone by 65 % of 60 % of the screen.
    const D = [`dialog:adhkar ${cfg.variant}`];
    const fade = (0.39 * innerHeight) / Math.max(innerHeight, 1200);
    const sky: [number, string][] = cfg.moment === 'sleep' ? [[0, '#ff16173d'], [(0.42 * innerHeight) / Math.max(innerHeight, 1200), '#ff07081a'], [1, '#ff07081a']]
      : [[0, mix(HUE[cfg.variant] ?? L.accent, L.bg, cfg.variant === 'du-wake' ? 0.18 : cfg.variant === 'du-sleep' ? 0.24 : cfg.variant === 'ak-m' || cfg.variant === 'du-adhan' ? 0.16 : 0.14)], [fade, L.bg], [1, L.bg]];
    const sf = safe(), W = innerWidth, onAccent = cfg.moment === 'sleep' ? '#ff07081a' : '#ffffffff';
    const s = slide; slide = undefined;
    const [closeK, prevK, nextK] = await Promise.all([iconArt('close', 22, L.text),
      iconArt('back', 24, i > 0 && !finished ? L.text : L.line), iconArt(dir() === 'rtl' ? 'left' : 'right', 24, i < list.length - 1 && !finished ? L.text : L.line)]);

    // Chips, close and titles as the web's own classes (.chip, .icon-btn, .ak-title, .ak-step: adhkar.css, styles.css).
    const chipB = (label: string, on: boolean, fn: () => void, o: Partial<N> = {}) => kitChip(L, label, tp.on(fn), on, { label, ...o });
    const hT = cssText('h2:', [...D, 'ak-top', 'ak-title']), stT = cssText('span:ak-step', [...D, 'ak-top', 'ak-title']);
    const bar = list.length > 9, dW = innerWidth - 32 - (bar ? 12 : 0);
    const dot = (d: Dua, k: number): N => {
      const done = isDone(d), cur = k === i && !finished;
      if (bar) return colN({ grow: 1, h: 6, r: 3, bg: done ? L.accent : cur ? alpha(L.accent, 0.55) : alpha(L.accent, 0.16), bd: cur ? [1.5, L.accent] : undefined, tap: tp.on(() => go(k)), label: String(k + 1) });
      const z = cur ? 13.5 : 10;
      return colN({ w: z, h: z, r: z / 2, bg: done ? L.accent : undefined, bd: [1.5, done || cur ? L.accent : L.line], tap: tp.on(() => go(k)), label: String(k + 1) });
    };
    const top = colN({ p: [Math.max(10, sf.t), 16, 0, 16], gap: 8 },
      row({ gap: 8, al: 'c' },
        iconBtn(closeK, tp.on(close), t('common.close')),
        colN({ grow: 1, gap: 0, al: 'c' }, tx(title, hT.z || 18, hT.c ?? L.text, { wt: hT.wt || 900, f: hT.f, ln: 1, ta: 'c' }), finished ? null : tx(akt('ak.of', { n: i + 1, of: list.length }), stT.z || 13, stT.c ?? L.muted, { wt: stT.wt, f: stT.f, ta: 'c' })),
        row({ gap: 6, fit: true, al: 'c' },
          chipB(akt('ak.translation'), meaning, () => { meaning = !meaning; setPref('adhkarMeaning', meaning ? 1 : 0); scr.paint(); }),
          chipB('Aa', false, () => { size = (size + 1) % SIZES.length; setPref('adhkarSize', size); scr.paint(); }, { label: akt('ak.size') }))),
      cfg.prayer ? row({ gap: 6, wrap: true, jc: 'c' }, ...PRAYER_LIST.map((x) => chipB(prayerName(x), x === cfg.prayer, () => { if (x !== cfg.prayer) swap(cfg.moment!, x); }))) : null,
      bar ? row({ gap: 2, p: [4, 6, 6, 6], al: 'c' }, ...list.map(dot))
        : row({ gap: 5, wrap: true, jc: 'c', al: 'c', p: [2, 0, 4, 0], w: dW }, ...list.map(dot)));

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
      const meK = cfg.moment === 'sleep' ? '' : await cheerArt(96, 108);
      const btn = (label: string, fn: () => void, primary = false) => row({ p: [14, 18, 14, 18], r: 16, jc: 'c', bg: primary ? L.accent : L.soft, edge: primary ? [4, mix('#ff000000', L.accent, 0.25)] : undefined, bd: primary ? undefined : [1.5, L.line], tap: tp.on(fn), label },
        tx(label, 16, primary ? onAccent : L.text, { wt: 900, ta: 'c' }));
      body = colN({ p: [40, 24, 40, 24], gap: 14, al: 'c', k: 'done' },
        row({ jc: 'c', al: 'e', gap: 6 },
          // Duolingo's end screens: the user's own character celebrates beside the chest (never at bedtime: calm there).
          meK ? img(meK, 96, 108, { anim: 'bob' }) : null,
          colN({ tap: canClaim ? tp.on(() => void claim()) : undefined, label: canClaim ? t('chest.open', { n: light }) : undefined }, img(markK, canClaim ? 140 : 72))),
        tx(cfg.doneTitle, 22, L.text, { wt: 900, ta: 'c' }),
        tx(cfg.moment ? akt(`du.doneSub.${cfg.moment}` as AdhkarKey) : akt('ak.doneSub'), 15, L.muted, { ta: 'c', lh: 21 }),
        cfg.moment === 'sleep' ? tx(akt('du.dawnNext'), 13, L.muted, { ta: 'c' }) : null,
        colN({ gap: 10, self: 's' },
          cfg.moment === 'adhan' ? btn(`${akt('du.title.salah')} ›`, () => swap('salah', cfg.prayer)) : null,
          canClaim ? btn(akt('ak.claim'), () => void claim(), true) : btn(akt('ak.close'), close, true),
          btn(akt('ak.again'), () => { finished = false; i = 0; slide = -1; scr.paint(); })),
        tx(akt('ak.credit'), 12, L.muted, { ta: 'c', lh: 17 }));
    } else {
      const d = list[i];
      setLastAt(p, d.id);
      const n = saidCount(p, d.id);
      const note = noteOf(d);
      // .ak-ar (AmiriQuran, line-height 2) and .ak-ar.quran (KFGQPC, 2.1), sized as the web's clamp()s.
      const arZ = (d.quran ? Math.min(32, Math.max(24, W * 0.066)) : Math.min(30, Math.max(22, W * 0.062))) * SIZES[size];
      const arF = d.quran ? 'q' as const : 'a' as const, arLh = Math.round(arZ * (d.quran ? 2.1 : 2));
      const kT = cssText('p:ak-kicker', D), tmT = cssText('p:ak-times muted small', D), opT = cssText('p:ak-open', D), enT = cssText('p:ak-en', D),
        glT = cssText('li:', [...D, 'ul:ak-gloss']), noB = cssBox('p:ak-note', D), noT = cssText('p:ak-note', D), rfT = cssText('p:ak-ref muted small', D);
      // In "what to do", the words to say (the book's (( ))) stand on their own line in the accent; the text is unchanged.
      const arParts = d.act ? textOf(d).split(/(\(\(.+?\)\))/s).filter((x) => x.trim()).map((x, k) => tx(x.trim(), arZ, k % 2 || /^\(\(/.test(x) ? L.accent : L.text, { f: arF, wt: 400, rtl: true, ta: 'c', lh: arLh }))
        : [tx(textOf(d), arZ, L.text, { f: arF, wt: 400, rtl: true, ta: 'c', lh: arLh })];
      body = colN({ p: [6, 20, 12, 20], gap: 10, k: `d:${d.id}` },
        tx(kickerOf(d), kT.z || 13, L.accent, { wt: kT.wt, f: kT.f, ls: kT.ls, ta: 'c' }),
        d.quran && !d.act ? colN({ p: [-6, 0, 0, 0] }, tx(timesLine(d.count), tmT.z || 13, tmT.c ?? L.muted, { wt: tmT.wt, f: tmT.f, ta: 'c' })) : null,
        d.opening ? colN({ p: [4, 0, 0, 0] }, tx(d.opening, opT.z || 20, opT.c ?? L.muted, { f: 'a', wt: 400, rtl: true, ta: 'c' })) : null,
        ...arParts,
        meaning ? tx(enOf(d), enT.z || 16, enT.c ?? L.muted, { wt: enT.wt, f: enT.f, lh: enT.lh || 24, ta: 'c', rtl: false }) : null,
        meaning && d.gloss?.length ? colN({ gap: 4, op: 0.85 }, ...d.gloss.map((g) => tx(g, glT.z || 13, glT.c ?? L.muted, { wt: glT.wt, f: glT.f, ta: 'c', rtl: false }))) : null,
        d.read?.length ? row({ gap: 6, wrap: true, jc: 'c' }, ...d.read.map((sN) => chipB(akt('du.open', { name: names.get(sN) ?? String(sN) }), false, () => { close(); location.hash = `#/s/${sN}`; }))) : null,
        // a long book note folds behind "How to say it" (.ak-how), a short one is a tinted line (.ak-note)
        note && note.length > 110 ? colN({ p: [8, 12, 8, 12], r: 12, bg: alpha(L.accent, 0.07), gap: 8, tap: tp.on(() => { howOpen = !howOpen; scr.paint(); }), label: akt('ak.howSay') },
          tx(`${akt('ak.howSay')} ${howOpen ? '▴' : '▾'}`, noT.z || 13, L.accent, { wt: 800, f: 'ui', ta: 'c' }),
          howOpen ? tx(note, noT.z || 13, L.text, { wt: noT.wt, f: noT.f, lh: Math.round((noT.z || 13) * 1.55) }) : null)
        : note ? colN({ p: noB.p ?? [8, 12, 8, 12], r: noB.r ?? 12, bg: noB.bg ?? alpha(L.accent, 0.09), gap: 8, al: 'c' },
          tx(note, noT.z || 13, noT.c ?? L.text, { wt: noT.wt, f: noT.f, ta: 'c' }),
          d.note === 'lazy' && !isDone(d) ? chipB(akt('ak.lazyBtn'), false, () => { say(p, d, d.count, d.count); completed(d); }) : null) : null,
        tx(akt('ak.source', { ref: lang() === 'ar' ? d.refAr : d.ref }), rfT.z || 13, rfT.c ?? L.muted, { wt: rfT.wt, f: rfT.f, ta: 'c' }),
        n > 0 ? row({ jc: 'c' }, chipB(akt('ak.undo'), false, () => { if (saidCount(p, d.id) > 0) { say(p, d, -1, d.count); scr.paint(); } })) : null);

      // —— the counter (.ak-count): a disc lit from above, a ring (beads for the 33s) round the count ——
      const S = Math.round(Math.min(W * 0.38, 150)), R = 54, C = 2 * Math.PI * R, met = n >= d.count;
      const lineC = '#' + L.line.slice(3), dimC = '#' + alpha(L.text, 0.16).slice(3), dimA = parseInt(alpha(L.text, 0.16).slice(1, 3), 16) / 255;
      let ring = d.beads ? '' : `<circle cx="60" cy="60" r="${R}" fill="none" stroke="${lineC}" stroke-width="6"/>`;
      if (d.beads) for (let k = 0; k < d.count; k++) {
        const a = -Math.PI / 2 + (k * 2 * Math.PI) / d.count;
        ring += `<circle cx="${(60 + R * Math.cos(a)).toFixed(2)}" cy="${(60 + R * Math.sin(a)).toFixed(2)}" r="${d.count > 40 ? 2.4 : 3.4}" fill="${k < n ? 'currentColor' : dimC}" ${k < n ? '' : `fill-opacity="${dimA.toFixed(2)}"`}/>`;
      } else if (n) ring += `<circle cx="60" cy="60" r="${R}" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - n / d.count)}" transform="rotate(-90 60 60)"/>`;
      const ringK = await svgArt(`akring2:${d.beads ? 'b' : 'r'}:${d.count}:${n}:${L.line}:${L.text}`, ring, S, S, L.accent, '0 0 120 120');
      const CN = [...D, 'ak-foot', 'ak-mid', 'button:ak-count', 'span:ak-center'];
      const nmT = cssText('b:ak-num', CN), ofT = cssText('span:ak-of', CN), hiT = cssText('p:muted small ak-hint', [...D, 'ak-foot', 'ak-mid']);
      const counter = colN({ w: S, h: S, r: S / 2, al: 'c', g: { a: 180, s: [[0, mix(L.accent, L.card, 0.22)], [0.75, L.card], [1, L.card]] }, bd: [1, met ? L.accent : L.line],
        sh: met ? [8, 44, alpha(L.accent, 0.55)] : [8, 32, alpha(L.accent, 0.28)],
        tap: tp.on(tap), label: d.act ? akt('du.didIt') : akt('ak.tapAria', { n, of: d.count }) },
      colN({ abs: [0, 0, 0, 0] }, img(ringK, S)),
      d.act ? colN({ abs: [0, 0, 0, 0], jc: 'c', al: 'c' }, tx('✓', 40, alpha(L.accent, met ? 1 : 0.35), { wt: 800, ta: 'c' }))
        : row({ abs: [Math.round(S * 0.38) - Math.round((nmT.z || 42) * 0.16), 0, null, 0], jc: 'c', al: 'e', gap: 4 },
          tx(String(n), nmT.z || 42, nmT.c ?? L.text, { wt: nmT.wt || 800, f: nmT.f, lh: nmT.z || 42 }),
          tx(`/ ${d.count}`, ofT.z || 16, ofT.c ?? L.muted, { wt: ofT.wt || 600, f: ofT.f, p: [0, 0, Math.round((nmT.z || 42) * 0.08), 0] })));
      const ib = cssBox('button:icon-btn ak-nav', [...D, 'ak-foot']);
      const nav = (k: number, ic: string, label: string) => colN({ w: 48, h: 48, r: 24, jc: 'c', al: 'c', bg: ib.bg, bd: ib.bd, op: k >= 0 && k < list.length ? 1 : 0.25, tap: tp.on(() => go(k)), label }, img(ic, 24));
      dock = colN({ p: [8, 16, Math.max(12, sf.b), 16], gap: 4, bg: L.bg },
        gain ? row({ jc: 'c' }, tx(gain, 13, L.accent, { wt: 700 })) : null,
        row({ al: 'c', jc: 'b' }, nav(i - 1, prevK, akt('ak.prev')),
          colN({ al: 'c', gap: 4, fit: true }, counter, tx(d.act ? akt('du.tapDone') : akt('ak.tap'), hiT.z || 13, hiT.c ?? L.muted, { wt: hiT.wt, f: hiT.f, ta: 'c' })),
          nav(i + 1, nextK, akt('ak.next'))));
    }
    return { top, body, dock, bg: L.bg, sky, slide: s, at: 0 };
  }, ['theme-changed']);

  // The next set opens over this one first, then this one goes: no drop to Goals between them.
  let swapping = false;
  function swap(m: Moment, p?: Prayer) {
    if (swapping) return;
    swapping = true;
    void Promise.resolve(cfg.open(m, p)).finally(() => close(true));
  }
  function close(keep: unknown = false) {
    clearTimeout(advancing); clearTimeout(gainT);
    scr.gone();
    root.remove();
    if (keep !== true) coverKit(null);
    removeEventListener('hashchange', close);
    window.dispatchEvent(new Event('journey-changed'));
  }
  addEventListener('hashchange', close, { once: true });
}
