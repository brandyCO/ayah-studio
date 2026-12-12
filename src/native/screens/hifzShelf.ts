// The Hifz shelf on the phone (ui/learnPath.ts showHifzShelf is the web's): the surahs held from memory with their Hifz
// badges by juz, the ones being learnt, the juz gates. Built from the garden's own data and drawn by the kit.
import { colN, row, safe, type N } from '../nativeUi';
import { drawn, iconArt, iconBtn, img, surface, tx, type Look, type Taps } from './base';
import { hifzAll, juzGates, started, surahJuz, trees } from '../../data/garden';
import { loadMeta, type SurahMeta } from '../../data/quran';
import { surahName } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { lt, type LearnKey } from '../../i18n/learn';
import { hifzBadge, juzGateArt } from '../../ui/hifzBadge';
import { haptic } from '../../ui/dom';
import { tabBar } from '../../ui/tabs';
import { cssBox, cssSize, cssText } from '../tokens';
import '../../ui/learnPath.css';

// The look, read from the web's own rules (learnPath.css: .lp-hz-sum, .lp-gh, .lp-gcard), never typed here (docs/native.md).
const LP = ['screen learn lp'], GS = [...LP, 'lp-gsections'];

export async function mount(root: HTMLElement): Promise<() => void> {
  const [meta, juzOf] = await Promise.all([loadMeta(), surahJuz()]);
  root.append(tabBar('learn'));
  const go = (h: string) => { haptic(6); location.hash = h; };

  const scr = surface('hifz-shelf', root, async (tp: Taps, L: Look) => {
    const held = hifzAll();
    const growing = trees().filter((t) => started(t) && !t.full).sort((a, b) => a.s - b.s);
    const tiers = [0, 0, 0, 0, 0];
    for (const x of held) tiers[x.tier]++;
    const gc = (dry: boolean) => ({ b: cssBox(`a:lp-gcard${dry ? ' dry' : ''}`, [...GS, 'lp-ggrid']), t: cssText('b:', [...GS, 'lp-ggrid', 'a:lp-gcard']), s: cssText(`span:${dry ? 'dry' : ''}`, [...GS, 'lp-ggrid', 'a:lp-gcard']) });
    const W = innerWidth - 32, gg = cssSize('lp-ggrid', GS).gap || 10, cols = Math.max(1, Math.floor((W + gg) / (104 + gg))), cw = Math.floor((W - gg * (cols - 1)) / cols);
    const cardN = async (m: SurahMeta, tier: number, state: '' | 'due' | 'locked', sub: string): Promise<N> => {
      const k = await drawn(`hzs:${m.n}:${tier}:${state}`, () => hifzBadge(m.n, tier, 76, state), 80, 80);
      const g = gc(state === 'due');
      return colN({ ...g.b, w: cw, al: 'c', tap: tp.on(() => go(`#/learn/${m.n}`)), label: surahName(m) },
        img(k, 76), tx(surahName(m), g.t.z!, g.t.c ?? L.text, { wt: g.t.wt, ta: 'c', ln: 2 }), tx(sub, g.s.z!, g.s.c ?? L.muted, { wt: g.s.wt, ta: 'c', ln: 1 }));
    };
    const grid = (kids: N[]) => row({ gap: gg, wrap: true }, ...kids);
    const ghT = cssText('h2:lp-gh', GS), ghS = cssText('span:', [...GS, 'h2:lp-gh']);
    const head = (t: string, side = '') => row({ al: 'c', p: [14, 2, 2, 2] }, tx(t, ghT.z!, ghT.c ?? L.text, { wt: ghT.wt, grow: 1 }), side ? tx(side, ghS.z!, ghS.c ?? L.muted, { wt: ghS.wt }) : null);

    const kids: N[] = [];
    const SU = [...LP, 'lp-hz-sum'], suB = cssBox('lp-hz-sum', LP), suT = cssText('b:', SU), ruT = cssText('p:muted small', SU);
    kids.push(colN({ ...suB, al: 'c', gap: 6 },
      tx(lt(held.length === 1 ? 'learn.heart1' : 'learn.heartN', { n: held.length }), suT.z!, suT.c ?? L.text, { wt: suT.wt, ta: 'c' }),
      // the five tiers as a ladder (.lp-hz-ladder): each badge holding how many surahs sit at it, grey while none do
      row({ gap: 4, jc: 'c', w: innerWidth - 32 - (suB.p?.[1] ?? 14) * 2 }, ...await Promise.all([0, 1, 2, 3, 4].map(async (k) => {
        const none = !tiers[k], R = [...SU, 'lp-hz-ladder', `lp-hz-rung${none ? ' none' : ''}`];
        const bk = await drawn(`hzl:${tiers[k]}:${k}:${none}`, () => hifzBadge(tiers[k], k, 46, none ? 'locked' : ''), 46, 48);
        const b = cssBox(`i:t${k}`, R), t = cssText(`i:t${k}`, R);
        return colN({ grow: 1, al: 'c', gap: 3 }, img(bk, 46, 48), row({ ...b, fit: true }, tx(lt(`learn.hz${k}` as LearnKey), t.z!, t.c ?? L.text, { wt: t.wt, ln: 1 })));
      }))),
      // a <p> on the web: its 1em margins
      colN({ p: [ruT.z!, 0, ruT.z!, 0] }, tx(lt('learn.hzRule'), ruT.z!, ruT.c ?? L.muted, { lh: ruT.lh, ta: 'c', wt: ruT.wt, f: ruT.f }))));
    if (held.length) {
      const byJuz = new Map<number, typeof held>();
      for (const x of held) { const j = juzOf[x.s - 1]; byJuz.set(j, [...(byJuz.get(j) ?? []), x]); }
      for (const [j, list] of [...byJuz.entries()].sort((a, b) => b[0] - a[0])) {
        const cards = await Promise.all(list.map((x) => cardN(meta[x.s - 1], x.tier, x.due ? 'due' : '', x.due ? lt('learn.hzDueShort') : lt(`learn.hz${x.tier}` as LearnKey))));
        kids.push(head(lt('learn.juzN', { n: j }), lt('learn.heldOf', { n: list.length, of: meta.filter((m) => juzOf[m.n - 1] === j).length })), grid(cards));
      }
    } else {
      // .lp-hz-empty: a grey first badge, the line, and the way back to the path
      const E = [...LP, 'lp-hz-empty'], e = cssText('p:lp-end', E), gB = cssBox('a:lp-btn lp-go hue-green', E), gT = cssText('a:lp-btn lp-go hue-green', E);
      const bk = await drawn('hzl:empty', () => hifzBadge(1, 0, 96, 'locked'), 96, 100);
      kids.push(colN({ al: 'c', gap: 4, p: [18, 16, 8, 16] }, img(bk, 96, 100),
        colN({ p: [6, 10, 10, 10] }, tx(lt('learn.hifzEmpty'), e.z!, e.c ?? L.muted, { ta: 'c', wt: e.wt, f: e.f, lh: e.lh })),
        row({ ...gB, w: Math.min(320, innerWidth - 64), minH: 48, jc: 'c', al: 'c', tap: tp.on(() => go('#/learn')), label: lt('learn.continue') },
          tx(lt('learn.continue').toUpperCase(), gT.z ?? 16, gT.c ?? '#ffffffff', { wt: gT.wt ?? 900, ls: gT.ls }))));
    }
    if (growing.length) {
      const cards = await Promise.all(growing.map((t) => cardN(meta[t.s - 1], 0, 'locked', lt('learn.ayatOf', { n: t.learned, of: meta[t.s - 1].ayahs }))));
      kids.push(head(lt('learn.hzLearning')), grid(cards));
    }
    const gates = juzGates();
    if (gates.length) {
      const g = gc(false);
      const cards = await Promise.all([...gates].reverse().map(async (j) => {
        const k = await drawn(`hzg:${j}`, () => juzGateArt(j, 'done', 76), 80, 80);
        return colN({ ...g.b, w: cw, al: 'c' }, img(k, 76), tx(lt('learn.gateTitle', { n: j }), g.t.z!, g.t.c ?? L.text, { wt: g.t.wt, ta: 'c' }));
      }));
      kids.push(head(lt('learn.gatesTitle')), grid(cards));
    }

    const ttl = cssText('h1:lp-title', [...LP, 'lp-top']);
    const top = row({ p: [safe().t + 10, 16, 10, 16], gap: 8, al: 'c' },
      iconBtn(await iconArt('back', 22, L.text), tp.on(() => go('#/learn')), lt('learn.backToPath')),
      tx(lt('learn.hifzShelf'), ttl.z!, ttl.c ?? L.text, { wt: ttl.wt, grow: 1, ln: 1 }));
    return { top, body: colN({ p: [6, 16, 120, 16], gap: 10 }, ...kids), bg: L.bg, sky: cssBox('screen lp').g?.s, dockB: 64 + safe().b };
  }, ['journey-changed', 'sync-arrived', 'theme-changed', 'garden-changed']);
  void scr.paint();
  return () => scr.gone();
}
