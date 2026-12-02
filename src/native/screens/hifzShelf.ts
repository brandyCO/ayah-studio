// The Hifz shelf on the phone (ui/learnPath.ts showHifzShelf is the web's): the surahs held from memory with their Hifz
// badges by juz, the ones being learnt, the juz gates. Built from the garden's own data and drawn by the kit.
import { colN, row, safe, type N } from '../nativeUi';
import { alpha, drawn, iconArt, iconBtn, img, surface, tx, type Look, type Taps } from './base';
import { hifzAll, juzGates, started, surahJuz, trees } from '../../data/garden';
import { loadMeta, type SurahMeta } from '../../data/quran';
import { surahName } from '../../i18n';
import { lt, type LearnKey } from '../../i18n/learn';
import { hifzBadge, juzGateArt } from '../../ui/hifzBadge';
import { haptic } from '../../ui/dom';
import { tabBar } from '../../ui/tabs';

const TIER = ['#ffc77b3f', '#ff9aa6b2', '#ffe0a21a', '#ff8a6bd8', '#ff3a8fe0'];

export async function mount(root: HTMLElement): Promise<() => void> {
  const [meta, juzOf] = await Promise.all([loadMeta(), surahJuz()]);
  root.append(tabBar('learn'));
  const go = (h: string) => { haptic(6); location.hash = h; };

  const scr = surface('hifz-shelf', root, async (tp: Taps, L: Look) => {
    const held = hifzAll();
    const growing = trees().filter((t) => started(t) && !t.full).sort((a, b) => a.s - b.s);
    const tiers = [0, 0, 0, 0, 0];
    for (const x of held) tiers[x.tier]++;
    const cardN = async (m: SurahMeta, tier: number, state: '' | 'due' | 'locked', sub: string, subC: string): Promise<N> => {
      const k = await drawn(`hzs:${m.n}:${tier}:${state}`, () => hifzBadge(m.n, tier, 76, state), 80, 80);
      return colN({ w: cw, p: [10, 6, 10, 6], gap: 4, al: 'c', r: 18, bg: L.card, bd: [1.5, L.line], edge: [3, L.line], tap: tp.on(() => go(`#/learn/${m.n}`)), label: surahName(m) },
        img(k, 76), tx(surahName(m), 13, L.text, { wt: 900, ta: 'c', ln: 2 }), tx(sub, 11.5, subC, { wt: 800, ta: 'c', ln: 1 }));
    };
    const cw = Math.floor((innerWidth - 32 - 20) / 3);
    const grid = (kids: N[]) => row({ gap: 10, wrap: true }, ...kids);
    const head = (t: string, side = '') => row({ al: 'c', p: [6, 2, 0, 2] }, tx(t, 17, L.text, { wt: 900, grow: 1 }), side ? tx(side, 13, L.muted, { wt: 800 }) : null);

    const kids: N[] = [];
    kids.push(colN({ p: [16, 16, 16, 16], gap: 8, r: 22, bg: L.card, bd: [1.5, L.line], edge: [4, L.line] },
      tx(lt(held.length === 1 ? 'learn.heart1' : 'learn.heartN', { n: held.length }), 20, L.text, { wt: 900 }),
      row({ gap: 6, wrap: true }, ...[4, 3, 2, 1, 0].filter((k) => tiers[k]).map((k) =>
        row({ p: [4, 10, 4, 10], r: 99, fit: true, bg: alpha(TIER[k], 0.16) }, tx(`${tiers[k]} ${lt(`learn.hz${k}` as LearnKey)}`, 12.5, TIER[k], { wt: 900 })))),
      tx(lt('learn.hzRule'), 13, L.muted, { lh: 18 })));
    if (held.length) {
      const byJuz = new Map<number, typeof held>();
      for (const x of held) { const j = juzOf[x.s - 1]; byJuz.set(j, [...(byJuz.get(j) ?? []), x]); }
      for (const [j, list] of [...byJuz.entries()].sort((a, b) => b[0] - a[0])) {
        const cards = await Promise.all(list.map((x) => cardN(meta[x.s - 1], x.tier, x.due ? 'due' : '', x.due ? lt('learn.hzDueShort') : lt(`learn.hz${x.tier}` as LearnKey), x.due ? '#ff2f9be8' : TIER[x.tier])));
        kids.push(head(lt('learn.juzN', { n: j }), lt('learn.heldOf', { n: list.length, of: meta.filter((m) => juzOf[m.n - 1] === j).length })), grid(cards));
      }
    } else kids.push(tx(lt('learn.hifzEmpty'), 15, L.muted, { ta: 'c', p: [10, 10, 10, 10] } as Partial<N>));
    if (growing.length) {
      const cards = await Promise.all(growing.map((t) => cardN(meta[t.s - 1], 0, 'locked', lt('learn.ayatOf', { n: t.learned, of: meta[t.s - 1].ayahs }), L.muted)));
      kids.push(head(lt('learn.hzLearning')), grid(cards));
    }
    const gates = juzGates();
    if (gates.length) {
      const cards = await Promise.all([...gates].reverse().map(async (j) => {
        const k = await drawn(`hzg:${j}`, () => juzGateArt(j, 'done', 76), 80, 80);
        return colN({ w: cw, p: [10, 6, 10, 6], gap: 4, al: 'c', r: 18, bg: L.card, bd: [1.5, L.line], edge: [3, L.line] }, img(k, 76), tx(lt('learn.gateTitle', { n: j }), 13, L.text, { wt: 900, ta: 'c' }));
      }));
      kids.push(head(lt('learn.gatesTitle')), grid(cards));
    }

    const top = row({ p: [safe().t + 8, 12, 8, 12], gap: 6, al: 'c', bg: L.bg },
      iconBtn(await iconArt('back', 24, L.text), tp.on(() => go('#/learn')), lt('learn.backToPath')),
      tx(lt('learn.hifzShelf'), 22, L.text, { wt: 900, grow: 1, ln: 1 }));
    return { top, body: colN({ p: [6, 16, 120, 16], gap: 12 }, ...kids), bg: L.bg, dockB: 64 + safe().b };
  }, ['journey-changed', 'sync-arrived', 'theme-changed', 'garden-changed']);
  void scr.paint();
  return () => scr.gone();
}
