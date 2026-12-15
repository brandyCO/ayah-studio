// #/season laid out by the phone from the season's data (docs/native.md), as the web's season screen (src/ui/season.ts +
// season.css): the night-sky hero with its fanous garland, crescent and live countdown (or the day of Ramadan, or Eid),
// the four new characters standing on their discs (the Stage's own characters), the last ten nights with tonight's
// quest and its chest, the Khatm ring with the plans, and the seasonal rewards. Plus the first-day teaser as a kit sheet.
import { colN, row, type N } from '../nativeUi';
import { cssB, cssT, drawn, drawnReady, iconArt, img, surface, svgArt, tx, type Built, type Taps } from './base';
import { nativeSheet } from '../kit';
import {
  BADGE_ICON, CAST, CRESCENT, LANTERN, LOCK, TASK_GO, garland, khatmRing, remindOn,
} from '../../ui/season';
import { countdown, juzFill, juzStart, lastTen, nightClaimId, QADR_NIGHTS, seasonBadges, seasonState, type NightState, type SeasonState } from '../../data/season';
import { PAGES, planPages, ramadanData, setPlan, type Plan } from '../../data/ramadan';
import { BG, bgDeco, encode, figureSvg, WARDROBE } from '../../ui/figure';
import { claimGoal } from '../../data/journey';
import { ownsPiece } from '../../data/wardrobe';
import { haptic, toast } from '../../ui/dom';
import { isNative } from '../../native';
import { locale, t as tr } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { rt, type RankKey } from '../../i18n/ranks';
import { snt, type SeasonKey } from '../../i18n/season';

const S = ['sn'], HERO = ['sn', 'sn-hero'], SEC = ['sn', 'sn-sec'];
const up = (s: string) => s.toLocaleUpperCase(locale());
/** An element of the season's own drawing, inside the screen's palette (its CSS variables live on `.sn`). */
const inSn = (el: Element) => { const w = document.createElement('div'); w.className = 'sn'; w.style.cssText = 'min-height:0;padding:0;background:none;display:flex;align-items:center;justify-content:center;width:100%;height:100%'; w.append(el); return w; };
/** The svg's numbers with their CSS written onto them (a picture of the svg alone keeps no stylesheet). */
const svgText = <T extends Element>(el: T, z: number, wt: number, fill: string): T => {
  el.querySelectorAll('text').forEach((t) => { t.setAttribute('font-size', String(z)); t.setAttribute('font-weight', String(wt)); t.setAttribute('text-anchor', 'middle'); t.setAttribute('font-family', 'Nunito, sans-serif'); if (!t.getAttribute('fill')) t.setAttribute('fill', fill); });
  return el;
};
// Pictures drawn from the app's own elements (garland, characters, lanterns, chests, room) take a while each: the screen
// is laid out at once without the ones not ready yet and painted again as they come (Marwan 2026-12-05, "took a long time").
const ready = new Map<string, string>();
const painters = new Set<() => void>();
let paintSoon = 0;
function later(key: string, make: () => HTMLElement | SVGElement, w: number, h: number): Promise<string> {
  if (ready.has(key)) return Promise.resolve(ready.get(key)!);
  void drawn(key, make, w, h).then((k) => {
    if (!k || ready.has(key)) return;
    ready.set(key, k);
    clearTimeout(paintSoon);
    paintSoon = window.setTimeout(() => painters.forEach((f) => f()), 60);
  });
  return Promise.resolve('');
}
const html = (s: string, cls: string) => { const e = document.createElement('span'); e.className = cls; e.innerHTML = s; return e; };

// The hero's sky: the web's eight radial dots (.sn-stars), at their places in a box of the hero's width.
const STARS: [number, number, number, number][] = [[12, 30, 1.6, 1], [22, 52, 1.2, 0.8], [84, 40, 1.8, 1], [70, 60, 1.1, 0.6], [40, 22, 1.3, 0.73], [92, 70, 1.2, 0.6], [6, 74, 1.4, 0.67], [58, 46, 1, 0.53]];
// Kept in the sky above the countdown (y × 0.6): the bottom ones fell on the date line (Marwan 2026-12-05).
const starSvg = (w: number, h: number) => STARS.map(([x, y, r, o]) => `<circle cx="${(x * w) / 100}" cy="${(y * 0.6 * h) / 100}" r="${r}" fill="#fff" opacity="${o}"/>`).join('');

async function lockPill(text: string, inHead: boolean): Promise<N> {
  const k = await svgArt('sn-lock', LOCK.replace(/^<svg[^>]*>|<\/svg>$/g, ''), 15, 15, '#ffffd25e');
  const b = cssB('sn-lock', inHead ? [...SEC, 'sn-sec-h'] : HERO);
  return row({ ...b, gap: 6, fit: true, self: inHead ? undefined : 'c' }, img(k, 15), cssT(text, 'sn-lock', inHead ? [...SEC, 'sn-sec-h'] : HERO, { ln: 2 }));
}
let BTN_W = 320;
const btn = (label: string, tap: string | undefined, kind = '', o: Partial<N> = {}) =>
  colN({ ...cssB(`sn-btn${kind}`, S), w: BTN_W, al: 'c', label, tap, ...o }, cssT(label, `<button> sn-btn${kind}`, S, { ta: 'c' }));

/** The night-sky hero. */
async function hero(tp: Taps, st: SeasonState, W: number, compact = false): Promise<N> {
  const box = cssB(`sn-hero${compact ? ' compact' : ''}`, S);
  const [gar, moon, stars] = await Promise.all([
    later(`sn-gar:${compact ? 5 : 7}:${W}`, () => inSn(garland(compact ? 5 : 7)), W, 112),
    svgArt('sn-moon', CRESCENT.replace(/^<svg[^>]*>|<\/svg>$/g, ''), 74, 74, '#ffffffff', '0 0 100 100'),
    svgArt(`sn-stars2:${W}`, starSvg(W, 320), W, 320, '#ffffffff', `0 0 ${W} 320`)]);
  const mz = compact ? 58 : 74, rtl = document.documentElement.dir === 'rtl';
  const kids: (N | null)[] = [
    img(stars, W, 320, { abs: [0, null, null, 0] }),
    img(gar, W, 112, { abs: [0, null, null, 0] }),
    img(moon, mz, mz, { abs: [compact ? 40 : 58, rtl ? null : 14, null, rtl ? 14 : null], anim: 'bob' }),
  ];
  if (st.phase === 'soon') {
    if (!compact) kids.push(row({ ...cssB('sn-kicker', HERO), fit: true, self: 'c' }, cssT(up(snt('sn.kicker')), 'sn-kicker', HERO)),
      cssT(snt('sn.head', { year: st.year || '' }), '<h1> sn-h', HERO, { ta: 'c', p: [8, 0, 12, 0] }));
    if (st.start) {
      const c = countdown(st.start);
      const keys: SeasonKey[] = ['sn.days', 'sn.hours', 'sn.mins', 'sn.secs'];
      kids.push(row({ gap: 8, self: 's', jc: 'c' }, ...[c.d, c.h, c.m, c.s].map((v, i) => {
        const first = i === 0, tb = cssB(first ? 'sn-cd-t' : 'sn-cd-t ~ sn-cd-t', [...HERO, 'sn-cd']);
        return colN({ ...tb, grow: 1, al: 'c', gap: 2, k: `cd${i}` },
          tx(first ? String(v) : String(v).padStart(2, '0'), compact ? 24 : 30, first ? '#ff5a3400' : '#ff2a1a5e', { wt: 900, k: `v${v}`, lh: compact ? 26 : 32 }),
          tx(up(snt(keys[i])), 10, first ? '#ff8a5a10' : '#ff7a6aa8', { wt: 800, ls: 0.4 }));
      })));
      const date = st.start.toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      kids.push(cssT(snt('sn.expected', { date }), '<p> sn-date', HERO, { ta: 'c', p: [10, 0, 0, 0] }));
    }
    if (!compact) kids.push(colN({ p: [14, 0, 0, 0], al: 'c' }, await lockPill(snt('sn.locked'), false)));
  } else if (st.phase === 'open') {
    kids.push(row({ ...cssB('sn-kicker open', HERO), fit: true, self: 'c' }, cssT(up(snt('sn.open')), 'sn-kicker open', HERO)),
      cssT(snt('sn.head', { year: st.year }), '<h1> sn-h', HERO, { ta: 'c', p: [8, 0, 12, 0] }),
      cssT(snt('sn.dayOf', { day: st.now.day ?? 1, n: st.now.length }) + (st.now.lastTen ? ` · ${snt('sn.lastTen')}` : ''), '<p> sn-day', HERO, { ta: 'c' }),
      cssT(snt('sn.liveSub'), '<p> sn-date', HERO, { ta: 'c', p: [10, 0, 0, 0] }));
  } else {
    kids.push(cssT(snt('sn.eid'), '<h1> sn-h', HERO, { ta: 'c', p: [8, 0, 12, 0] }), cssT(snt('sn.eidSub'), '<p> sn-date', HERO, { ta: 'c' }),
      btn(snt('sn.recap'), tp.on(() => void import('../../ui/ramadan').then((m) => m.openRecap()))));
  }
  return colN({ ...box, al: 'c', clip: true, sh: undefined }, ...kids);
}

/** One of the cast on its disc: the character is the Stage's own; a tap makes it hop and says who it is. */
async function castCard(tp: Taps, c: (typeof CAST)[number], open: boolean, colW: number, hopIt: (id: string) => void, small = false): Promise<N> {
  const within = [...SEC, `sn-cast${small ? ' small' : ''}`];
  const fw = Math.min(small ? 70 : 128, colW - (small ? 4 : 16)), fh = Math.round((fw * 262) / 200);
  const [g1, g2] = BG[c.fig.bg];
  const dw = Math.round(fw * 0.96);
  const disc = await svgArt(`sn-disc:${c.id}`, `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${g1}"/><stop offset="1" stop-color="${g2}"/></linearGradient></defs><circle cx="50" cy="50" r="48" fill="url(#g)"/>${bgDeco(c.fig.bg, 50, 50, 48)}<circle cx="36" cy="30" r="30" fill="#fff" opacity=".1"/>`, dw, dw, '#ffffffff', '0 0 100 100');
  const id = `sn-${c.id}${small ? '-s' : ''}`;
  const pc = WARDROBE[c.piece];
  const pieceName = rt(`fb.${c.piece.replace(':', '.')}` as RankKey);
  const lockK = open ? '' : await svgArt('sn-pl', LOCK.replace(/^<svg[^>]*>|<\/svg>$/g, ''), 12, 12, '#ffffd25e');
  const name = snt(`sn.c.${c.id}` as SeasonKey);
  return colN({ ...cssB(`sn-char${open ? ' open' : ''}${small ? ' small' : ''}`, within), grow: 1, al: 'c', gap: 2, label: name,
    tap: tp.on(() => { hopIt(id); haptic(10); if (!small) toast(snt(`sn.c.${c.id}Line` as SeasonKey)); }) },
  colN({ w: fw, h: fh },
    img(disc, dw, dw, { abs: [Math.round(fh * 0.1), null, null, Math.round(fw * 0.02)], op: 0.9 }),
    // On a sheet the characters stand still (the Stage plays over screens, not over sheets).
    small ? img(await later(`sn-fig:${c.id}:${fw}`, () => html(figureSvg(c.fig, { still: true }), 'sn-fig'), fw, fh), fw, fh, { abs: [0, null, null, 0] })
      : tp.actor(id, encode(c.fig), fw, fh, { abs: [0, null, null, 0] })),
  cssT(name, '<b>', [...within, `sn-char${small ? ' small' : ''}`], { ta: 'c' }),
  small ? null : cssT(snt(`sn.c.${c.id}Role` as SeasonKey), 'sn-role', [...within, 'sn-char'], { ta: 'c' }),
  small ? null : row({ ...cssB(`sn-piece r-${pc?.r ?? 'rare'}`, [...within, 'sn-char']), gap: 4, fit: true, p: [4, 9, 4, 9], r: 99 },
    lockK ? img(lockK, 12) : null, cssT(snt('sn.piece', { piece: pieceName }), `sn-piece r-${pc?.r ?? 'rare'}`, [...within, 'sn-char'], { ta: 'c', ln: 2 })));
}

const secHead = async (title: string, lock: string | null) => row({ jc: 'b', gap: 8, wrap: true },
  cssT(title, '<h2>', SEC), lock ? await lockPill(lock, true) : null);

async function castSection(tp: Taps, open: boolean, SW: number, hopIt: (id: string) => void): Promise<N> {
  const colW = (SW - 10) / 2;
  const cards = await Promise.all(CAST.map((c) => castCard(tp, c, open, colW, hopIt)));
  return colN({ ...cssB('sn-sec', S) },
    await secHead(snt('sn.cast'), null),
    cssT(open ? snt('sn.castLive') : snt('sn.castSub'), '<p> sn-sub', SEC, { p: [6, 0, 14, 0] }),
    colN({ gap: 10 }, row({ gap: 10, al: 's' }, cards[0], cards[1]), row({ gap: 10, al: 's' }, cards[2], cards[3])),
    open ? btn(snt('sn.dress'), tp.on(() => { location.hash = '#/me/room'; }), ' ghost', { abs: undefined }) : null);
}

// —— the last ten nights ——
async function lantern(n: number, odd: boolean, state: string, w: number): Promise<string> {
  const h = Math.round((w * 64) / 40);
  return later(`sn-ln:${n}:${odd ? 1 : 0}:${state}:${w}`, () => inSn(svgText(html(LANTERN(n, odd), `sn-ln ${state}${odd ? ' odd' : ''}`), 9, 900, state === 'kept' || state === 'now' ? '#fff' : odd ? '#ffd25e' : '#c9bfe8')), w, h);
}
async function questCard(tp: Taps, night: NightState, year: number, repaint: () => void): Promise<N> {
  const ready = night.done && !night.claimed;
  const state = night.claimed ? 'open' : ready ? 'ready' : 'locked';
  const { chest, chestTier } = await import('../../ui/chest');
  const chK = await later(`chest:${chestTier(night.light)}:${state}:${night.light}`, () => chest(night.light, state, ''), 56, 56);
  const W2 = [...SEC, 'sn-ten', `sn-quest${night.odd ? ' odd' : ''}`];
  const claim = async () => {
    haptic();
    try {
      const c = await import('../../ui/celebrate');
      await c.celebrate({ kind: 'chest', kicker: snt('sn.ten'), title: snt('sn.chestT', { n: night.n }), sub: snt('sn.chestSub') }, null, night.light);
    } finally { claimGoal(nightClaimId(year, night.n), night.light); repaint(); }
  };
  const parts = await Promise.all(night.parts.map(async (p) => {
    const met = p.have >= p.need;
    const t = snt(`sn.q.${p.k}` as SeasonKey, { n: p.need });
    const tick = colN({ w: 22, h: 22, r: 11, al: 'c', jc: 'c', bg: met ? '#ff3cc98a' : '#14ffffff' }, met ? tx('✓', 13, '#ff1b1440', { wt: 900 }) : null);
    const label = row({ gap: 8, grow: 1 }, tick, cssT(t, '<span> sn-pt', [...W2, 'sn-parts', met ? 'met' : 'x'], { grow: 1, ln: 2 }));
    const go = met ? null : row({ ...cssB('<button> sn-go', [...W2, 'sn-parts']), fit: true, label: snt('sn.go'), tap: tp.on(() => { haptic(10); TASK_GO[p.k](); }) },
      cssT(snt('sn.go'), '<button> sn-go', [...W2, 'sn-parts']));
    if (p.need <= 1) return row({ gap: 10 }, label, go);
    return colN({ gap: 6 }, label, row({ gap: 10 },
      colN({ grow: 1, h: 10, r: 99, bg: '#14ffffff', clip: true }, p.have <= 0 ? null : colN({ h: 10, r: 99, pw: Math.min(1, p.have / p.need), g: met ? { a: 90, s: [[0, '#ff3cc98a'], [1, '#ff3cc98a']] } : { a: 90, s: [[0, '#ffffb627'], [1, '#ffffd25e']] } })),
      tx(`${p.have}/${p.need}`, 12, '#ffc9bfe8', { wt: 800 }), go));
  }));
  return colN({ ...cssB(`sn-quest${night.odd ? ' odd' : ''}`, [...SEC, 'sn-ten']), gap: 12 },
    row({ jc: 'b', al: 's', gap: 10 },
      colN({ gap: 6, grow: 1 },
        row({ ...cssB('sn-kicker', W2), fit: true }, cssT(up(snt('sn.tonight')), 'sn-kicker', W2)),
        row({ gap: 8, wrap: true }, cssT(snt('sn.night', { n: night.n }), '<b>', [...W2, 'sn-quest-h']),
          night.odd ? row({ ...cssB('sn-odd', [...W2, 'sn-quest-h']), fit: true }, cssT(`★ ${snt('sn.odd')}`, 'sn-odd', [...W2, 'sn-quest-h'])) : null),
        cssT(night.odd ? snt('sn.xp2') : snt('sn.xp15'), 'sn-xp', [...W2, 'sn-quest-h'])),
      colN({ w: 56, h: 56, anim: ready ? 'pulse' : undefined, label: night.claimed ? snt('sn.kept') : snt('sn.chestT', { n: night.n }), tap: ready ? tp.on(() => void claim()) : undefined }, img(chK, 56))),
    ...parts);
}
async function lastTenSection(tp: Taps, st: SeasonState, SW: number, repaint: () => void): Promise<N> {
  const t10 = lastTen();
  const soon = st.phase === 'soon' || (st.phase === 'open' && !t10.tonight);
  const nights = t10.nights.filter((x) => x.n <= t10.length);
  const tonight = nights.find((x) => x.when === 'now');
  const lw = Math.min(46, Math.floor((SW - 24) / 5)), lh = Math.round((lw * 64) / 40);
  const pics = await Promise.all(nights.map((x) => lantern(x.n, x.odd, x.done ? 'kept' : x.when === 'now' ? 'now' : x.when === 'past' ? 'gone' : 'soon', lw)));
  const cell = (i: number) => {
    const x = nights[i];
    if (!x) return colN({ grow: 1 });
    const state = x.done ? 'kept' : x.when === 'now' ? 'now' : x.when === 'past' ? 'gone' : 'soon';
    return colN({ grow: 1, al: 'c', op: state === 'gone' ? 0.45 : soon ? 0.7 : 1, label: [snt('sn.night', { n: x.n }), x.odd ? snt('sn.odd') : ''].filter(Boolean).join(' · ') },
      img(pics[i], lw, lh, state === 'now' ? { anim: 'bob' } : {}));
  };
  const qadr = ownsPiece('bg:12');
  return colN({ ...cssB('sn-sec', S) },
    await secHead(snt('sn.ten'), soon ? snt('sn.tenSoon') : null),
    cssT(snt('sn.tenSub'), '<p> sn-sub', SEC, { p: [6, 0, 14, 0] }),
    colN({ gap: 10, p: [4, 0, 14, 0] }, row({ gap: 6, al: 's' }, ...[0, 1, 2, 3, 4].map(cell)), row({ gap: 6, al: 's' }, ...[5, 6, 7, 8, 9].map(cell))),
    tonight ? await questCard(tp, tonight, t10.year, repaint) : null,
    cssT(soon ? snt('sn.qadrGoal', { n: QADR_NIGHTS }) : `${snt('sn.keptN', { n: t10.kept })} · ${qadr ? snt('sn.qadrHave') : snt('sn.qadrGoal', { n: QADR_NIGHTS })}`,
      '<p> sn-note', SEC, { ta: 'c', p: [10, 0, 0, 0] }));
}

// —— the Khatm tracker ——
async function khatmSection(tp: Taps, st: SeasonState, SW: number, repaint: () => void): Promise<N> {
  const d = ramadanData(st.now);
  const open = st.phase !== 'soon';
  const total = planPages(d.plan);
  const done = d.khatms * PAGES + d.read.length;
  const fill = open ? juzFill(d.read) : Array(30).fill(0);
  const nextJuz = fill.findIndex((f) => f < 1) + 1;
  const planned = !!d.plan && d.plan !== 'company';
  const RZ = Math.min(260, Math.round(innerWidth * 0.76));
  const ring = await later(`sn-ring2:${fill.map((f) => Math.round(f * 20)).join('.')}:${RZ}`, () => {
    const r = khatmRing(fill, !open, '', '');
    r.querySelector('.sn-k-mid')?.remove();
    r.querySelectorAll<SVGElement>('.sn-k-fill').forEach((p) => { p.style.animation = 'none'; });
    r.style.width = `${RZ}px`;
    svgText(r, 9, 800, '#c9bfe8');
    return inSn(r);
  }, RZ + 24, RZ + 24);
  const lockK = open ? '' : await svgArt('sn-k-lock', LOCK.replace(/^<svg[^>]*>|<\/svg>$/g, ''), 30, 30, '#ffffd25e');
  const MID = [...SEC, 'sn-khatm', 'sn-k-ring', 'sn-k-mid'];
  const plans: { v: Plan; k: string }[] = [{ v: 'one', k: 'ram.one' }, { v: 'two', k: 'ram.two' }, { v: 'company', k: 'ram.company' }];
  const note = d.plan === 'company' ? snt('sn.khatmCompany') : !d.plan ? snt('sn.khatmNone') : !open ? snt('sn.khatmEarly') : '';
  let portion = '';
  if (st.phase === 'open' && planned) portion = (await import('../../ui/ramadan').then((m) => m.portionLabel()).catch(() => null))?.text ?? '';
  const line = (s: string) => cssT(s, '<p> sn-k-line', [...SEC, 'sn-khatm'], { ta: 'c', p: [4, 0, 0, 0] });
  return colN({ ...cssB(`sn-sec`, S) },
    await secHead(snt('sn.khatm'), open ? null : snt('sn.locked')),
    cssT(snt('sn.khatmSub'), '<p> sn-sub', SEC, { p: [6, 0, 14, 0] }),
    colN({ w: RZ, h: RZ, self: 'c', al: 'c', jc: 'c', gap: 2 },
      img(ring, RZ + 24, RZ + 24, { abs: [-12, null, null, -12] }), // the juz numbers stand outside the ring
      lockK ? img(lockK, 30, 30) : null,
      cssT(planned ? `${done}` : '—', '<b>', MID, { ta: 'c' }),
      planned ? cssT(snt('sn.ofPages', { total }), '<span>', MID, { ta: 'c', w: 140, ln: 2 }) : null),
    open && planned ? line([d.khatms ? snt('sn.khatms', { n: d.khatms }) : '', nextJuz ? snt('sn.juz', { n: nextJuz }) + ` · p. ${juzStart(nextJuz)}` : ''].filter(Boolean).join(' · ')) : null,
    row({ gap: 8, jc: 'c', wrap: true, p: [10, 0, 0, 0] }, ...plans.map((p) => {
      const on = d.plan === p.v, b = cssB(`<button> sn-plan${on ? ' on' : ''}`, [...SEC, 'sn-plans']);
      return row({ ...b, fit: true, label: tr(p.k as never), tap: tp.on(() => {
        setPlan(on ? null : p.v);
        haptic(10);
        if (!open && !on) toast(snt('sn.planSet'));
        void import('../../ui/ramadan').then((m) => m.scheduleReminders());
        repaint();
      }) }, cssT(tr(p.k as never), `<button> sn-plan${on ? ' on' : ''}`, [...SEC, 'sn-plans']));
    })),
    note ? cssT(note, '<p> sn-note', SEC, { ta: 'c', p: [10, 0, 0, 0] }) : null,
    portion ? line(snt('sn.today', { text: portion })) : null,
    st.phase === 'open' && planned ? btn(snt('sn.read'), tp.on(() => { location.hash = '#/ramadan'; })) : null);
}

// —— the seasonal rewards ——
async function rewardsSection(st: SeasonState, SW: number): Promise<N> {
  const open = st.phase !== 'soon';
  const colW = Math.floor((SW - 10) / 2), ch = Math.round((colW * 11) / 16);
  const [{ backSvg }, { flame }, { badgeArt }] = await Promise.all([import('../../ui/room'), import('../../ui/flame'), import('../../ui/badge')]);
  const [room, card] = await Promise.all([
    later(`sn-room:${colW}:${open}`, () => { const e = html(backSvg('night', 7, false, {}, 'ramadan', true), 'sn-room'); e.style.cssText = `width:${colW}px;display:block`; if (!open) e.style.filter = 'saturate(.75) brightness(.85)'; return inSn(e); }, colW, ch),
    later(`sn-streak:${colW}:${open}`, () => {
      const c = document.createElement('div'); c.className = 'sn-streak'; c.style.width = `${colW}px`; if (!open) c.style.filter = 'saturate(.75) brightness(.85)';
      const b = document.createElement('b'); b.textContent = '7';
      c.append(garland(4), html(CRESCENT, 'sn-streak-moon'), flame(2, 58, true), b);
      return inSn(c);
    }, colW, ch)]);
  const badges = seasonBadges(ramadanData(st.now));
  const bw = Math.floor((SW - 18) / 4);
  const bPics = await Promise.all(badges.map((b) => later(`sn-bd:${b.id}:${b.earned}`, () => badgeArt('gold', BADGE_ICON[b.id], b.earned, 64), 64, 64)));
  const RW = [...SEC, 'sn-rw', 'sn-rw-c'];
  const tile = (pic: string, title: string, sub: string) => colN({ w: colW, gap: 3 },
    colN({ w: colW, h: ch, r: 16, clip: true, edge: [4, '#ff0a0722'] }, img(pic, colW, ch)),
    cssT(title, '<b>', RW, { p: [6, 0, 0, 0] }), cssT(sub, '<span>', RW, { ln: 3 }));
  const BW = [...SEC, 'sn-badges'];
  return colN({ ...cssB('sn-sec', S) },
    await secHead(snt('sn.rewards'), open ? null : snt('sn.locked')),
    row({ gap: 10, al: 's', p: [12, 0, 0, 0] }, tile(room, snt('sn.sky'), snt('sn.skySub')), tile(card, snt('sn.streak'), snt('sn.streakSub'))),
    cssT(snt('sn.badges'), '<h3> sn-h3', SEC, { p: [18, 0, 10, 0] }),
    row({ gap: 6, al: 's' }, ...badges.map((b, i) => colN({ w: bw, al: 'c', gap: 2 },
      img(bPics[i], 64, 64),
      cssT(snt(`sn.b.${b.id}` as SeasonKey), '<b>', [...BW, 'sn-badge'], { ta: 'c', ln: 2 }),
      cssT(b.earned ? snt('sn.earned') : open ? `${snt(`sn.b.${b.id}Goal` as SeasonKey)} · ${b.have}/${b.need}` : snt(`sn.b.${b.id}Goal` as SeasonKey),
        '<span>', [...BW, `sn-badge${b.earned ? ' earned' : ''}`], { ta: 'c', ln: 4 })))));
}

export function mount(root: HTMLElement): () => void {
  let tick = 0;
  const hopIt = (id: string) => scr.actor(id)?.hop(0.6);
  const scr = surface('season', root, async (tp) => {
    const st = seasonState();
    const W = Math.min(innerWidth, 640) - 32, SW = W - 32;
    BTN_W = Math.min(420, SW);
    clearInterval(tick);
    if (st.phase === 'soon' && st.start) {
      const start = st.start;
      tick = window.setInterval(() => {
        if (countdown(start).ms <= 0) { clearInterval(tick); setTimeout(() => window.dispatchEvent(new Event('ramadan-changed')), 1500); }
        if (!document.hidden) scr.paint(); // nothing sent to the phone while the app is in the background (AYAH-STUDIO-1T)
      }, 1000);
    }
    const backK = await iconArt('back', 22, '#ffffffff');
    const tb = cssB('sn-top', S);
    const top = row({ ...tb, gap: 8, p: [10, 16, 6, 16], bg: '#ff160f45', g: undefined },
      colN({ ...cssB('<button> icon-btn sn-back back-btn', S), w: 40, h: 40, r: 20, al: 'c', jc: 'c', label: snt('sn.back'), tap: tp.on(back) }, img(backK, 22)),
      cssT(snt('sn.title'), 'sn-top', S));
    const open = st.phase !== 'soon';
    const remind = isNative() && st.phase === 'soon'
      ? btn(remindOn() ? snt('sn.reminded') : snt('sn.remind'), remindOn() ? undefined : tp.on(async () => {
        const { scheduleSeasonReminders } = await import('../../ui/seasonCard');
        try { localStorage.setItem('seasonRemind', '1'); } catch { /* ignore */ }
        await scheduleSeasonReminders();
        toast(snt('sn.remindSet'));
        scr.paint();
      }), remindOn() ? ' done' : '') : null;
    const [h, cast, ten, khatm, rw] = await Promise.all([hero(tp, st, W), castSection(tp, open, SW, hopIt),
      lastTenSection(tp, st, SW, scr.paint), khatmSection(tp, st, SW, scr.paint), rewardsSection(st, SW)]);
    return {
      top, bg: '#ff0f0a2c',
      sky: [[0, '#ff160f45'], [0.4, '#ff0f0a2c'], [1, '#ff0b0822']],
      body: colN({ p: [6, 16, 120, 16], gap: 16 }, h, remind, cast, ten, khatm, rw),
    } satisfies Built;
  }, ['ramadan-changed', 'journey-changed', 'readlog-changed', 'theme-changed']);
  function back() { if (history.length > 1) history.back(); else location.hash = '#/me'; }
  const rp = () => scr.paint();
  painters.add(rp);
  return () => { clearInterval(tick); painters.delete(rp); scr.gone(); };
}

/** The first-day teaser as the kit's sheet: the sky with the countdown, the four new characters, and a way in. */
/** The teaser's four characters drawn on the phone, ahead of the sheet: true once all four are there (`wait` ms at most).
 *  seasonCard waits for it before offering the teaser at all (QA 2026-12-08: at 6× two were still empty circles after 3 s). */
export async function warmTeaser(wait = 60_000): Promise<boolean> {
  const W = Math.min(innerWidth - 32, 420), colW = (W - 36 - 12) / 4;
  const fw = Math.min(70, colW - 4), fh = Math.round((fw * 262) / 200);
  // `drawn` answers with the key at once and pictures in the background, two at a time: these go to the front.
  const keys = await Promise.all(CAST.map(async (c) => {
    const key = `sn-fig:${c.id}:${fw}`;
    const k = ready.get(key) || await drawn(key, () => html(figureSvg(c.fig, { still: true }), 'sn-fig'), fw, fh, true).catch(() => '');
    if (k) ready.set(key, k);
    return k;
  }));
  const until = performance.now() + wait;
  let again = performance.now() + 6000;
  for (;;) {
    if (keys.every((k) => k && drawnReady(k))) return true;
    if (performance.now() > until) return false;
    // A picture that failed is let go of by `drawn`: ask for it again now and then.
    if (performance.now() > again) {
      again = performance.now() + 6000;
      for (let i = 0; i < CAST.length; i++) if (!keys[i] || !drawnReady(keys[i])) {
        const c = CAST[i], key = `sn-fig:${c.id}:${fw}`;
        keys[i] = await drawn(key, () => html(figureSvg(c.fig, { still: true }), 'sn-fig'), fw, fh, true).catch(() => '');
        if (keys[i]) ready.set(key, keys[i]);
      }
    }
    await new Promise((r) => setTimeout(r, 100));
  }
}
export async function openTeaser(): Promise<void> {
  let tick = 0;
  const hopIt = (_id: string) => {};
  const st = seasonState();
  document.body.dataset.popup = 'season'; // held from now: the week's gifts wait (weekGifts.ts)
  await warmTeaser(3000);
  const sh = nativeSheet(async (tp, _L, close) => {
    const W = Math.min(innerWidth - 32, 420);
    const colW = (W - 36 - 12) / 4;
    BTN_W = Math.min(420, W - 36);
    const cards = await Promise.all(CAST.map((c) => castCard(tp, c, st.phase !== 'soon', colW, hopIt, true)));
    const TB = ['sn-tease', 'sn-tease-body'];
    return colN({ bg: '#ff1d1650', r: [28, 28, 0, 0], clip: true },
      await hero(tp, { ...st }, W, true),
      colN({ p: [14, 18, 18, 18], al: 'c', gap: 6 },
        row({ ...cssB('sn-kicker', TB), fit: true }, cssT(up(snt('sn.teaseKicker')), 'sn-kicker', TB)),
        cssT(snt('sn.teaseTitle'), '<h2>', TB, { ta: 'c' }),
        cssT(snt('sn.teaseSub'), '<p>', TB, { ta: 'c' }),
        row({ gap: 4, al: 's' }, ...cards),
        btn(snt('sn.see'), tp.on(() => { close(); location.hash = '#/season'; })),
        colN({ p: [8, 16, 8, 16], self: 'c', tap: tp.on(close), label: snt('sn.later') }, cssT(snt('sn.later'), '<button> sn-later', ['sn-tease']))));
  }, () => { clearInterval(tick); painters.delete(up2); delete document.body.dataset.popup; }, false, true);
  const up2 = () => void sh.update();
  painters.add(up2);
  if (st.phase === 'soon' && st.start) tick = window.setInterval(() => { if (!document.hidden) void sh.update(); }, 1000);
}
