// A player's look on their profile as a shop window (Ranks selling design, Marwan 24 Dec "Okay"): what they wear, their
// frame and what stands in their room, each in its rarity's colour. A tap shows the piece on them and on you (still
// pictures: the Stage stands under the sheets) with how it comes, then tries it on in your wardrobe, shows it in the shop
// or puts it in your room tried on. Nothing is sold here that the shop does not already sell; nothing random.
import { colN, row, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { SEP, drawn, drawnLater, img, mix, tx, type Look, type Taps } from './base';
import { bigBtn } from './dialogs';
import { peekKept, type Profile, type Status } from '../../together/ranks';
import { ft } from '../../i18n/friends';
import { rt, type RankKey } from '../../i18n/ranks';
import { sht } from '../../i18n/shop';
import { lang, locale } from '../../i18n';
import { myFigureCode } from '../../ui/actor';
import { haptic } from '../../ui/dom';

const RARC: Record<string, string> = { common: '#ff8c9bb0', cute: '#ffff7eb6', rare: '#ff3d8bfd', epic: '#ff8b5cf6', legendary: '#ffe6a100', mythic: '#ffe0458f' };
const ORDER = ['mythic', 'legendary', 'epic', 'rare', 'cute', 'common'];
const WIN_RAR: Record<string, string> = { sun: 'epic', p1: 'legendary', p2: 'epic', p3: 'epic', w1: 'epic', w3: 'epic', w5: 'legendary', w10: 'mythic', week: 'legendary', friday: 'mythic' };
const priceRar = (p: number) => (p >= 3000 ? 'mythic' : p >= 1500 ? 'legendary' : p >= 150 ? 'epic' : p >= 100 ? 'rare' : 'common');
/** The rarity's colour as ink on the card (readable on light and dark). */
const ink = (L: Look, c: string) => mix(c, L.text, L.dark ? 0.15 : 0.4);

interface Piece { kind: 'fig' | 'frame' | 'room'; id: string; r: string; name: string; how: string; own: boolean; slot?: string; ref?: number; shop?: 'look' | 'won' }

/** The sections for the profile (empty when there is nothing notable to show). `label` / `section` are the profile's own. */
export async function lookKids(tp: Taps, L: Look, p: Profile, code: string, o: { mine: boolean; name: string; paint: () => void },
  label: (L: Look, s: string, more?: string) => N, section: (k: string, ...kids: (N | null)[]) => N): Promise<N[]> {
  const [{ WARDROBE, PRICE, PRIZE, parse, figureSvg, wearing, DEFAULT }, { howText }, { ownsPiece }, { ITEMS, owns }, { lookName, avatar },
    roomData, { pieceArts }] = await Promise.all([import('../../ui/figure'), import('../../ui/howText'), import('../../data/wardrobe'),
    import('../../data/shop'), import('../../ui/rankAvatars'), import('../../data/roomItems'), import('./pieceArt')]);
  const f = parse(code);
  if (!f) return [];
  const fr = f as unknown as Record<string, number>;
  const ar = lang() === 'ar';
  const status = peekKept<Status>('status');
  const wins = { bestTier: status?.bestTier ?? 0, bestPlace: status?.bestPlace ?? null, wins: status?.wins ?? 0 };

  // —— what they wear: the earned and Light pieces (never the everyday choices every body has) ——
  const wear: Piece[] = [];
  for (const id of new Set([...Object.keys(WARDROBE), ...Object.keys(PRICE), PRIZE])) {
    const [sl, v] = id.split(':');
    if (fr[sl] !== Number(v)) continue;
    const w = WARDROBE[id], price = PRICE[id];
    wear.push({ kind: 'fig', id, slot: sl, name: rt(`fb.${sl}.${v}` as RankKey),
      r: w?.r ?? (id === PRIZE ? 'legendary' : priceRar(price ?? 0)),
      how: w ? howText(id === PRIZE ? 'week' : w.how, id) : id === PRIZE ? howText('week', id) : `${sht('sh.get')} ✦ ${(price ?? 0).toLocaleString(locale())}`,
      own: ownsPiece(id) });
  }
  // their frame, as it shows on the boards
  const frame = p.frame ?? 0;
  const fit = frame ? ITEMS.find((it) => it.kind === 'frame' && it.ref === frame) : undefined;
  if (fit) {
    const how = fit.limited ? sht('sh.limHow') : fit.price ? `${sht('sh.get')} ✦ ${fit.price.toLocaleString(locale())}`
      : fit.win === 'friday' ? (await import('../../i18n/front')).fe('wg.jmHow') : fit.win === 'week' ? `${sht('sh.top23')}${SEP()}${rt('rk.win.week')}` : fit.win ? rt(`rk.win.${fit.win}` as RankKey) : '';
    wear.push({ kind: 'frame', id: fit.id, ref: frame, name: lookName('frame', frame, ar) ?? rt('rk.frameN', { n: frame }),
      r: fit.limited ? ((fit.price ?? 0) >= 1000 ? 'mythic' : 'legendary') : fit.win ? WIN_RAR[fit.win] ?? 'epic' : priceRar(fit.price ?? 0),
      how, own: owns('frame', frame, wins), shop: fit.win ? 'won' : 'look' });
  }
  wear.sort((a, b) => ORDER.indexOf(a.r) - ORDER.indexOf(b.r));

  // —— what stands in their room: pieces bought, won or limited (never the starter sprout and kilim) ——
  const kept: Piece[] = [];
  const rc = o.mine ? null : roomData.readRoomCode(p.room ?? null);
  for (const [slot, id] of Object.entries(rc?.look ?? {})) {
    const it = id ? roomData.roomItem(id) : null;
    if (!it || roomData.STARTER[it.slot] === it.id || (!it.price && !it.win && !it.limited)) continue;
    kept.push({ kind: 'room', id: it.id, slot, name: rt(`rs.i.${it.id}` as RankKey),
      r: it.win ? (it.win === 1 ? 'legendary' : 'epic') : it.r === 'legendary' && (it.price ?? 0) >= 2000 ? 'mythic' : it.r,
      how: it.win ? rt(`rs.win${it.win}` as RankKey) : it.limited ? sht('sh.limHow') : `${sht('sh.get')} ✦ ${(it.price ?? 0).toLocaleString(locale())}`,
      own: roomData.ownsRoom(it) });
  }
  kept.sort((a, b) => ORDER.indexOf(a.r) - ORDER.indexOf(b.r));
  if (!wear.length && !kept.length) return [];

  const A = 72, CW = 104;
  const drawPiece = await pieceArts();
  const { tilePic } = await import('./room');
  const pic = async (pc: Piece, who: string, size: number): Promise<string> => {
    if (pc.kind === 'room') return tilePic(pc.slot as never, pc.id, size);
    if (pc.kind === 'frame') return drawnLater(`pflf:${p.avatar ?? 0}:${pc.ref}:${p.tier ?? 0}:${who}:${size}`, () => avatar(p.avatar ?? 0, p.tier ?? 0, Math.round(size * 0.78), pc.ref!, who), size, size);
    const g = parse(who) ?? f;
    return drawnLater(`pfl:${who}:${pc.id}:${size}:${L.dark ? 1 : 0}`, () => drawPiece(g, pc.id, size, { dark: L.dark }), size, size);
  };

  const card = async (pc: Piece, i: number): Promise<N> => {
    const c = RARC[pc.r] ?? L.accent;
    const k = await pic(pc, code, A);
    return colN({ k: `lk${i}`, w: CW, al: 'c', gap: 5, p: [10, 6, 10, 6], r: 18, bg: mix(c, L.card, L.dark ? 0.14 : 0.08),
      bd: [1.5, mix(c, L.card, 0.5)], edge: [4, mix(c, L.card, 0.6)], tap: tp.on(() => { haptic(6); open(pc); }), label: `${pc.name}, ${rt(`fb.r.${pc.r === 'common' ? 'cute' : pc.r}` as RankKey)}` },
      colN({ w: A, h: A }, img(k, A, A) ?? colN({ w: A, h: A })),
      tx(pc.name, 12.5, L.text, { wt: 900, ta: 'c', ln: 2, lh: 15 }),
      tx(rarName(pc.r).toLocaleUpperCase(locale()), 10, ink(L, c), { wt: 900, ls: 0.5, ta: 'c', ln: 1 }));
  };
  const rarName = (r: string) => (r === 'common' ? rt('rs.r.common' as RankKey) : rt(`fb.r.${r}` as RankKey));
  const strip = (id: string, cards: N[]) => row({ id, hs: true, w: Math.round(innerWidth), dx: -16, p: [2, 16, 8, 16], gap: 10, jc: 's', al: 's' } as Partial<N>, ...cards);

  // —— the piece, large: on them and on you, how it comes, and one way to have it ——
  const open = (pc: Piece) => {
    if (o.mine) { // your own: straight to where it lives
      if (pc.kind === 'fig') void import('../../ui/figureBuilder').then((b) => b.openBuilder({ figure: code, wins: 0 }, o.paint, 'wardrobe', pc.id));
      else if (pc.kind === 'room') location.hash = '#/me/room';
      else void import('../../ui/shop').then((m) => m.openShop({ focus: pc.shop }));
      return;
    }
    const mineCode = myFigureCode() || null;
    void nativeSheet(async (st, L2, close) => {
      const c = RARC[pc.r] ?? L2.accent;
      const S = 132;
      const myF = parse(mineCode) ?? DEFAULT;
      const big = async (who: 'them' | 'you'): Promise<string> => {
        if (pc.kind === 'room') return pic(pc, code, S);
        if (pc.kind === 'frame') return pic(pc, who === 'them' ? code : mineCode ?? code, S);
        const g = who === 'them' ? f : wearing(myF, pc.id);
        const gc = who === 'them' ? code : `${mineCode ?? 'def'}+${pc.id}`;
        return drawn(`pfb:${gc}:${pc.id}:${S}`, () => {
          const e = document.createElement('span');
          e.style.cssText = `display:block;width:${S}px;height:${S}px`;
          e.innerHTML = figureSvg(g, { still: true });
          const s = e.firstElementChild as SVGElement | null;
          s?.setAttribute('style', 'display:block;width:100%;height:100%');
          s?.setAttribute('preserveAspectRatio', 'xMidYMax meet');
          return e;
        }, S, S, true);
      };
      const [kThem, kYou] = await Promise.all([big('them'), pc.kind === 'room' ? Promise.resolve('') : big('you')]);
      const side = (k: string, cap: string) => colN({ grow: 1, al: 'c', gap: 6, p: [12, 8, 12, 8], r: 18, bg: mix(c, L2.card, L2.dark ? 0.12 : 0.07), bd: [1.5, mix(c, L2.card, 0.55)] },
        img(k, S, S) ?? colN({ w: S, h: S }), tx(cap, 13, L2.muted, { wt: 800, ta: 'c', ln: 1 }));
      const go = () => {
        haptic(8); close();
        if (pc.kind === 'fig') void import('../../ui/figureBuilder').then((b) => b.openBuilder({ figure: mineCode, wins: 0 }, () => {}, 'wardrobe', pc.id));
        else if (pc.kind === 'room') void import('./room').then((m) => m.openRoomTrying(pc.slot as never, pc.id));
        else void import('../../ui/shop').then((m) => m.openShop({ focus: pc.shop }));
      };
      const act = pc.kind === 'frame' ? ft('fr.inShop') : pc.kind === 'room' ? (pc.own ? sht('sh.place') : ft('fr.tryRoom')) : pc.own ? sht('sh.wear') : ft('fr.tryWear');
      return colN({ p: [6, 18, 18, 18], gap: 14 },
        colN({ al: 'c', gap: 6 },
          row({ p: [3, 10, 3, 10], r: 99, fit: true, bg: c }, tx(rarName(pc.r).toLocaleUpperCase(locale()), 11, '#ffffffff', { wt: 900, ls: 0.5, ln: 1 })),
          tx(pc.name, 22, L2.text, { wt: 900, ta: 'c', ln: 2 })),
        pc.kind === 'room' ? row({ jc: 'c' }, side(kThem, ft('fr.inRoom'))) : row({ gap: 10, al: 's' }, side(kThem, ft('fr.onThem', { name: o.name })), side(kYou, ft('fr.onYou'))),
        pc.own ? tx(`✓ ${ft('fr.haveIt')}`, 15, L2.dark ? '#ff7ff0c8' : '#ff0e6b58', { wt: 900, ta: 'c' })
          : tx(pc.how, 15, L2.text, { wt: 700, ta: 'c', ln: 3, lh: 20 }),
        bigBtn(L2, act, st.on(go)));
    });
  };

  const out: N[] = [];
  // a look changed in the last 7 days: "New this week" beside the label (rank_face.fresh)
  const newPill = p.fresh ? row({ p: [3, 9, 3, 9], r: 99, fit: true, bg: '#ff58cc02', edge: [2, '#ff3f9a00'] }, tx(ft('fr.newLook'), 11, '#ffffffff', { wt: 900, ln: 1 })) : null;
  if (wear.length) out.push(section('look', newPill ? row({ al: 'c', gap: 8 }, colN({ grow: 1 }, label(L, ft('fr.wearing'))), newPill) : label(L, ft('fr.wearing')),
    strip('hs:pf-look', await Promise.all(wear.map(card)))));
  if (kept.length) out.push(section('rlook', label(L, ft('fr.inRoom')), strip('hs:pf-rlook', await Promise.all(kept.map((pc, i) => card(pc, i + 50))))));
  if (out.length && !o.mine) out.push(tx(ft('fr.tapPiece'), 13, L.muted, { wt: 700, ta: 'c', p: [8, 0, 0, 0] }));
  return out;
}
