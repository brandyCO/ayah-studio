// Page memory's map on the phone (ui/pageMemory.ts showPageMap is the web's): a juz's pages as tiles coloured by how
// firmly each is held, a dot when one is due. Built from the page strengths (data/pageMemory.ts), drawn by the kit.
import { colN, row, safe, type N } from '../nativeUi';
import { alpha, iconArt, mix, iconBtn, img, surface, tx, type Look, type Taps } from './base';
import { due, level, strength } from '../../data/pageMemory';
import { loadMeta } from '../../data/quran';
import { surahName } from '../../i18n';
import { lt } from '../../i18n/learn';
import { haptic } from '../../ui/dom';
import { tabBar } from '../../ui/tabs';

type Seg = [number, number, number, number];
const LEVEL_KEY = { none: 'learn.pmNone', weak: 'learn.pmWeak', fair: 'learn.pmFair', strong: 'learn.pmStrong' } as const;
const C = { weak: '#ffef6b5b', fair: '#fff5b133', strong: '#ff3fae2a' };

export async function mount(root: HTMLElement, juzArg?: string): Promise<() => void> {
  const mod = await import('../../data/mushaf');
  const [mushaf, meta] = await Promise.all([mod.loadMushaf(), loadMeta()]);
  root.append(tabBar('learn'));
  let juz = Math.min(30, Math.max(1, Number(juzArg) || Number(sessionStorage.getItem('pmJuz')) || 30));
  const firstSurah = (p: number) => { for (const l of mushaf.pages[p - 1].lines) { if (l[0] === 'h') return Number(l[1]); if (l[0] !== 'b') return (l as unknown as Seg[])[0][0]; } return 1; };

  const scr = surface('page-map', root, async (tp: Taps, L: Look) => {
    try { sessionStorage.setItem('pmJuz', String(juz)); } catch { /* ignore */ }
    const none = L.dark ? '#ff3a4741' : '#ffd7dfda';
    const pages = mushaf.pages.map((pg, i) => [pg.juz, i + 1] as const).filter(([j]) => j === juz).map(([, p]) => p);
    const held = pages.filter((p) => level(p) !== 'none').length;
    const cw = Math.floor((innerWidth - 32 - 20) / 3);
    const tile = (p: number): N => {
      const lv = level(p), st = strength(p), c = lv === 'none' ? none : C[lv];
      const name = surahName(meta[firstSurah(p) - 1]);
      return colN({ w: cw, p: [10, 10, 16, 10], gap: 2, r: 16, bg: lv === 'strong' ? mix(C.strong, L.card, 0.09) : L.card,
        bd: [2, lv === 'none' ? L.line : alpha(c, 0.55)], edge: [3, lv === 'none' ? L.line : alpha(c, 0.55)],
        tap: tp.on(() => { haptic(6); location.hash = `#/learn/page/${p}`; }), label: `${lt('learn.pageN', { n: p })} · ${name} · ${lt(LEVEL_KEY[lv])}` },
      tx(String(p), 20, L.text, { wt: 900 }), tx(name, 12, L.muted, { wt: 700, ln: 1 }),
      colN({ abs: [null, 10, 6, 10], h: 5, r: 3, bg: none, clip: true }, st > 0 ? colN({ h: 5, r: 3, bg: c, pw: Math.max(0.04, st) }) : null),
      due(p) ? colN({ abs: [8, 8, null, null], w: 9, h: 9, r: 5, bg: C.weak }) : null);
    };
    const rows: N[] = [];
    for (let k = 0; k < pages.length; k += 3) rows.push(row({ gap: 10 }, ...pages.slice(k, k + 3).map(tile)));
    const [prevK, nextK] = await Promise.all([iconArt('back', 22, juz > 1 ? L.text : L.line), iconArt('right', 22, juz < 30 ? L.text : L.line)]);
    const step = (d: number) => { const j = juz + d; if (j < 1 || j > 30) return; haptic(6); juz = j; scr.paint(); };
    const legend = row({ gap: 12, wrap: true, p: [6, 0, 0, 0] }, ...(['none', 'weak', 'fair', 'strong'] as const).map((k) =>
      row({ gap: 5, al: 'c', fit: true }, colN({ w: 12, h: 12, r: 4, bg: k === 'none' ? none : C[k] }), tx(lt(LEVEL_KEY[k]), 12, L.muted, { wt: 700 }))));
    const body = colN({ p: [6, 16, 120, 16], gap: 10 },
      tx(lt('learn.pmLead'), 14, L.muted, { lh: 20 }),
      row({ al: 'c', gap: 8, p: [4, 0, 4, 0] },
        colN({ w: 44, h: 44, r: 22, bg: L.soft, tap: juz > 1 ? tp.on(() => step(-1)) : undefined, label: '‹' }, img(prevK, 22)),
        colN({ grow: 1, al: 'c', gap: 2 }, tx(lt('learn.juzN', { n: juz }), 18, L.text, { wt: 900, ta: 'c' }), tx(lt('learn.pmHeld', { n: held, of: pages.length }), 13, L.muted, { wt: 800, ta: 'c' })),
        colN({ w: 44, h: 44, r: 22, bg: L.soft, tap: juz < 30 ? tp.on(() => step(1)) : undefined, label: '›' }, img(nextK, 22))),
      ...rows, legend);
    const top = row({ p: [safe().t + 8, 12, 8, 12], gap: 6, al: 'c', bg: L.bg },
      iconBtn(await iconArt('back', 24, L.text), tp.on(() => { haptic(6); location.hash = '#/learn'; }), lt('learn.backToPath')),
      tx(lt('learn.pmTitle'), 22, L.text, { wt: 900, grow: 1, ln: 1 }));
    return { top, body, bg: L.bg, dockB: 64 + safe().b };
  }, ['pages-changed', 'theme-changed', 'sync-arrived']);
  void scr.paint();
  return () => scr.gone();
}
