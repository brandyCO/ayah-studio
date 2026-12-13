// Page memory's map on the phone (ui/pageMemory.ts showPageMap is the web's): a juz's pages as tiles coloured by how
// firmly each is held, a dot when one is due. Built from the page strengths (data/pageMemory.ts), drawn by the kit.
import { LIGHT_STAR } from '../../ui/lanternArt';
import '../../ui/learn.css';
import '../../ui/learnPath.css';
import { colN, row, safe, type N } from '../nativeUi';
import { alpha, iconArt, iconBtn, img, lightChipN, surface, svgArt, tx, type Look, type Taps } from './base';
import { cssBox, cssText } from '../tokens';
import { wallet } from '../../data/garden';
import { stats } from '../../data/journey';
import { mpt } from '../../i18n/mePages';
import { due, level, strength } from '../../data/pageMemory';
import { loadMeta } from '../../data/quran';
import { surahName } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { lt } from '../../i18n/learn';
import { haptic } from '../../ui/dom';
import { tabBar } from '../../ui/tabs';

type Seg = [number, number, number, number];
const LEVEL_KEY = { none: 'learn.pmNone', weak: 'learn.pmWeak', fair: 'learn.pmFair', strong: 'learn.pmStrong' } as const;
const STAR = '<path d="M12 2.5l2.8 6.1 6.7.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.7-.8z" fill="currentColor"/>';
const C = { weak: '#ffef6b5b', fair: '#fff5b133', strong: '#ff3fae2a' };

export async function mount(root: HTMLElement, juzArg?: string): Promise<() => void> {
  const mod = await import('../../data/mushaf');
  const [mushaf, meta] = await Promise.all([mod.loadMushaf(), loadMeta()]);
  root.append(tabBar('learn'));
  let juz = Math.min(30, Math.max(1, Number(juzArg) || Number(sessionStorage.getItem('pmJuz')) || 30));
  const firstSurah = (p: number) => { for (const l of mushaf.pages[p - 1].lines) { if (l[0] === 'h') return Number(l[1]); if (l[0] !== 'b') return (l as unknown as Seg[])[0][0]; } return 1; };

  const scr = surface('page-map', root, async (tp: Taps, L: Look) => {
    try { sessionStorage.setItem('pmJuz', String(juz)); } catch { /* ignore */ }
    // Every colour, size and border from the web's own classes (learn.css .pm-*), so the two match in any theme.
    const S = ['screen learn lp pm'];
    const none = cssBox('pm-bar', [...S, 'pm-grid', 'pm-tile']).bg ?? (L.dark ? '#ff3a4741' : '#ffd7dfda');
    const pages = mushaf.pages.map((pg, i) => [pg.juz, i + 1] as const).filter(([j]) => j === juz).map(([, p]) => p);
    const held = pages.filter((p) => level(p) !== 'none').length;
    const cw = Math.floor((innerWidth - 32 - 20) / 3);
    const nT = cssText('b:', [...S, 'pm-grid', 'pm-tile']), sT = cssText('span:', [...S, 'pm-grid', 'pm-tile']);
    const starT = await svgArt('pmstar', STAR, 16, 16, '#ffffc83d');
    const tile = (p: number): N => {
      const lv = level(p), st = strength(p), c = lv === 'none' ? none : C[lv];
      const b = cssBox(`pm-tile ${lv}`, [...S, 'pm-grid']);
      const name = surahName(meta[firstSurah(p) - 1]);
      return colN({ w: cw, p: b.p ?? [10, 10, 14, 10], gap: 2, r: b.r ?? 16, bg: b.bg ?? L.card, bd: b.bd ?? [2, L.line], edge: b.edge ?? [3, L.line],
        tap: tp.on(() => { haptic(6); location.hash = `#/learn/page/${p}`; }), label: `${lt('learn.pageN', { n: p })} · ${name} · ${lt(LEVEL_KEY[lv])}` },
      tx(String(p), nT.z || 20, nT.c ?? L.text, { wt: nT.wt, f: nT.f }), tx(name, sT.z || 12, sT.c ?? L.muted, { wt: sT.wt, f: sT.f, ln: 1 }),
      colN({ h: 5 }),
      colN({ abs: [null, 10, 6, 10], h: 5, r: 3, bg: none, clip: true }, st > 0 ? colN({ h: 5, r: 3, bg: c, pw: Math.max(0.04, st) }) : null),
      lv === 'strong' && !due(p) ? colN({ abs: [8, 8, null, null] }, img(starT, 16)) : null,
      due(p) ? colN({ abs: [8, 8, null, null], w: 15, h: 15, r: 8, bg: alpha(C.weak, 0.25), jc: 'c', al: 'c' }, colN({ w: 9, h: 9, r: 5, bg: C.weak })) : null);
    };
    const rows: N[] = [];
    for (let k = 0; k < pages.length; k += 3) rows.push(row({ gap: 10 }, ...pages.slice(k, k + 3).map(tile)));
    // The juz chips: the web scrolls one long row with the picked juz in the middle; the phone shows the same window of it.
    const chipW = 40, gap = 6, fit = Math.max(5, Math.floor((innerWidth - 32 + gap) / (chipW + gap)));
    const from = Math.min(Math.max(1, juz - Math.floor(fit / 2)), 31 - fit);
    const chip = (j: number): N => {
      const on = j === juz, b = cssBox(`pm-chip${on ? ' on' : ''}`, [...S, 'pm-juz']), t = cssText(`pm-chip${on ? ' on' : ''}`, [...S, 'pm-juz']);
      return colN({ w: chipW, h: 40, r: b.r ?? 12, bg: b.bg ?? L.card, bd: b.bd ?? [2, L.line], edge: b.edge ?? [2, L.line], jc: 'c', al: 'c',
        tap: on ? undefined : tp.on(() => { haptic(6); juz = j; scr.paint(); }), label: lt('learn.juzN', { n: j }) },
      tx(String(j), t.z || 15, t.c ?? L.text, { wt: t.wt, f: t.f }));
    };
    const chips = row({ gap, p: [4, 0, 8, 0] }, ...Array.from({ length: fit }, (_, k) => chip(from + k)));
    const sumB = cssBox('pm-sum', S);
    const lT = cssText('pm-lead', S), hT = cssText('pm-sub', S), kT = cssText('pm-legend', S);
    const legend = row({ gap: 12, wrap: true, p: [14, 0, 14, 0] }, ...(['none', 'weak', 'fair', 'strong'] as const).map((k) =>
      row({ gap: 5, al: 'c', fit: true }, colN({ w: 12, h: 12, r: 4, bg: k === 'none' ? none : C[k] }), tx(lt(LEVEL_KEY[k]), kT.z || 12, kT.c ?? L.muted, { wt: kT.wt, f: kT.f }))));
    const body = colN({ p: [0, 16, 120, 16], gap: 0 },
      tx(lt('learn.pmLead'), lT.z || 14, lT.c ?? L.muted, { lh: lT.lh || 20, wt: lT.wt, f: lT.f }),
      colN({ h: 10 }), chips,
      // .pm-sum: the count, then how the juz is held as one bar (strong, fair, weak, the rest empty)
      colN({ ...sumB, p: sumB.p ?? [12, 14, 14, 14], gap: 8, k: 'pm-sum' },
        tx(lt('learn.pmHeld', { n: held, of: pages.length }), hT.z || 15, hT.c ?? L.text, { wt: hT.wt, f: hT.f }),
        row({ gap: 3, h: 14 }, ...(['strong', 'fair', 'weak'] as const).map((k) => {
          const n = pages.filter((p) => level(p) === k).length;
          return n ? colN({ grow: n, h: 14, r: 7, bg: C[k] }) : null;
        }), pages.length > held ? colN({ grow: pages.length - held, h: 14, r: 7, bg: none }) : null)),
      colN({ h: 12 }),
      colN({ gap: 10 }, ...rows), legend);
    const tB = cssBox('lp-top', S), tT = cssText('lp-title', [...S, 'lp-top']);
    const starK = await svgArt('lstar16', LIGHT_STAR, 16, 16, '#ffffc83d');
    const top = row({ p: [safe().t + 10, 16, 10, 16], gap: 8, al: 'c', g: tB.g },
      iconBtn(await iconArt('back', 22, L.text), tp.on(() => { haptic(6); location.hash = '#/learn'; }), lt('learn.backToPath')),
      tx(lt('learn.pmTitle'), tT.z || 22, tT.c ?? L.text, { wt: tT.wt || 900, f: tT.f, grow: 1, ln: 1 }),
      lightChipN(starK, wallet(), wallet() > 0 || stats('all').light > 0, tp.on(() => void import('../../ui/shop').then((m) => m.openShop())), mpt('mp.toSpend')));
    return { top, body, bg: L.bg, sky: cssBox('screen lp').g?.s, dockB: 64 + safe().b };
  }, ['pages-changed', 'theme-changed', 'sync-arrived', 'journey-changed']);
  void scr.paint();
  return () => scr.gone();
}
