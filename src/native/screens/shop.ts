// The Light shop on the phone (ui/shop.ts is the web's; docs/native.md): the kit's own screen, built from the shop's
// pieces (`wares()`: what each is, its price, state, art and what owning it does). Tabs by kind instead of one long
// page; a tap opens the piece large in a kit sheet with Get / Wear / Place / Use, or how it is won. Pictures of the
// pieces are made from their own drawings a few at a time and the screen is painted again as they arrive.
import type { ShopOpts, Ware, Rar, Sec } from '../../ui/shop';
import { daysUntilSeason, figStill } from '../../ui/shop';
import type { Status } from '../../together/ranks';
import { sht, type ShopKey } from '../../i18n/shop';
import { nwt } from '../../i18n/news';
import { lwt } from '../../i18n/lampWall';
import { t as tt, timeLeft } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { rt, type RankKey } from '../../i18n/ranks';
import { colN, row, safe, sendArt, hasArt, loadKept, type N } from '../nativeUi';
import { devotedArt, devotedTag, DV_EDGE, DV_GOLD, DV_VIOLET, type DevotedArt } from './devotedTag';
let dvShopArt: DevotedArt | null = null;
import { devotedShown, isDevoted } from '../../data/devoted';
import { dvt } from '../../i18n/devoted';
import { nativeSheet } from '../kit';
import { pageOver, surface, ui, drawn, drawnLater, avImg, iconArt, img, tx, svgArt, chip, alpha, mix, type Taps, type Look, lightStarK } from './base';
import { wallet } from '../../data/garden';
import { lightOn, stats } from '../../data/journey';
import { dayKey } from '../../data/readLog';
import { lampNext, lampOf, limitedNow, weekPrize } from '../../data/shop';
import { weekPiece, WARDROBE, setShown, parse, figureSvg } from '../../ui/figure';
import { seasonNow } from '../../data/wardrobe';
import { weekEndAt } from '../../data/rankDay';
import { roomLook } from '../../data/roomItems';
import { myFigureCode } from '../../ui/actor';
import { themeId } from '../../ui/theme';
import { haptic, toast } from '../../ui/dom';
import { star } from '../../ui/lightChip';

const RAR: Record<Rar, [string, string]> = {
  common: ['#ff8c9bb0', '#ffe9eef5'], cute: ['#ffff7eb6', '#ffffe5f1'], rare: ['#ff3d8bfd', '#ffe3efff'], epic: ['#ff8b5cf6', '#ffefe8ff'],
  legendary: ['#ffe6a100', '#fffff3cf'], prize: ['#ffe6a100', '#fffff3cf'], mythic: ['#ffe0458f', '#ffffe3f1'],
};
const CATS: (Sec | 'featured')[] = ['featured', 'power', 'char', 'room', 'look', 'fx', 'won', 'season', 'icons'];
const SUB: Record<Sec, ShopKey> = { power: 'sh.powerSub', char: 'sh.charSub', room: 'sh.roomSub', look: 'sh.lookSub', fx: 'sh.fxSub', won: 'sh.wonSub', season: 'sh.seasonSub', icons: 'sh.iconsSub' };
const FEAT: Record<'week' | 'stall' | 'limited' | 'lamps' | 'season', Partial<N>> = {
  week: { bg: '#ff3b2f8f', g: { a: 135, s: [[0, '#ff7c5cff'], [0.55, '#ff3b2f8f'], [1, '#ff22195c']] } },
  stall: { bg: '#ffc2410c', g: { a: 225, s: [[0, '#ffff8a4c'], [0.55, '#ffc2410c'], [1, '#ff7c2d12']] } },
  limited: { bg: '#ff141842', g: { a: 180, s: [[0, '#ff2a2f7a'], [0.6, '#ff141842'], [1, '#ff0b0d26']] }, bd: [2, '#55ffd36b'] },
  lamps: { bg: '#ff241a52', g: { a: 225, s: [[0, '#ff6a3c7a'], [0.55, '#ff241a52'], [1, '#ff0d0f2c']] }, edge: [4, '#ff070820'] },
  season: { bg: '#ff13284a', g: { a: 225, s: [[0, '#ff2c5d73'], [0.55, '#ff13284a'], [1, '#ff0b1530']] }, edge: [4, '#ff050b1c'] },
};
const ORDER: Record<Rar, number> = { mythic: 0, legendary: 1, prize: 2, epic: 3, rare: 4, cute: 5, common: 6 };
const num = (n: number) => new Intl.NumberFormat(document.documentElement.lang || undefined).format(n);

export interface ShopCtx { o: ShopOpts; wares: () => Ware[]; load: () => Promise<void>; status: () => Status | null; week: () => string }

/** A piece whose art is one drawing (an <svg>, or an <img> such as an app icon): drawn straight onto a canvas, with the
 *  box's round corners, instead of the whole-box picture (domPicture: every style inlined, ~10× slower on a phone). */
async function fastPic(k: string, el: Node, w: number, h: number): Promise<string | null> {
  const box = el instanceof Element ? el : null;
  if (!box) return null;
  const one = box instanceof SVGSVGElement || box instanceof HTMLImageElement ? box : box.children.length === 1 ? box.children[0] : null;
  if (!one || (one !== box && one.children.length && !(one instanceof SVGSVGElement))) return null;
  let src = '';
  if (one instanceof HTMLImageElement) src = one.src;
  else if (one instanceof SVGSVGElement) {
    const svg = one.cloneNode(true) as SVGSVGElement;
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svg.setAttribute('width', String(w)); svg.setAttribute('height', String(h));
    for (const im of svg.querySelectorAll<SVGImageElement>('image[data-src]')) im.setAttribute('href', im.dataset.src!);
    src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
  }
  if (!src) return null;
  const im = new Image();
  // Never waited on for good: an Android web view's decode() of some drawings never settles, which held every slot and
  // left every tile empty (Marwan 2026-12-05).
  await new Promise<void>((ok, no) => { const t = setTimeout(() => no(new Error('slow')), 4000); im.onload = () => { clearTimeout(t); ok(); }; im.onerror = () => { clearTimeout(t); no(new Error('bad')); }; im.src = src; });
  const sc = Math.min(3, devicePixelRatio || 1), c = document.createElement('canvas');
  c.width = Math.round(w * sc); c.height = Math.round(h * sc);
  const g = c.getContext('2d')!;
  g.scale(sc, sc);
  const cl = box.classList, rad = cl.contains('disc') ? Math.min(w, h) / 2 : cl.contains('room') ? 14 : 0;
  if (rad) { g.beginPath(); g.roundRect(0, 0, w, h, rad); g.clip(); }
  // An <img> is fitted whole and centred (`contain`), as the page shows it.
  const iw = im.naturalWidth || w, ih = im.naturalHeight || h, f = one instanceof HTMLImageElement ? Math.min(w / iw, h / ih) : 1;
  const dw = one instanceof HTMLImageElement ? iw * f : w, dh = one instanceof HTMLImageElement ? ih * f : h;
  g.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh);
  return sendArt(k, c.toDataURL('image/png').split(',')[1], w, h);
}

// The pieces' pictures live for the whole session (and on the phone's disk across starts, `hasArt`): a shop opened again
// paints every tile at once and draws nothing (Marwan 2026-12-07: "takes a long time to open, then it lags as I scroll").
const pics = new Map<string, string>(), last = new Map<string, string>(), tries = new Map<string, number>();
/** A board look (avatar or frame) reaches past its disc: drawn 1.5× its box and laid over it, never cut (`avImg`). */
const isLook = (id: string) => /^(av|fr):\d+$/.test(id);

export function openShopNative(c: ShopCtx) {
  const { o } = c;
  let tab: Sec | 'featured' = o.focus ?? 'featured';
  let all = sold(c.wares());
  const queue: [string, () => Node, number, number, string][] = [];
  // What a piece's picture depends on, and only that (Marwan 2026-12-08, "the shop still lags": one sign for every piece
  // drew all ~150 again after any change of look or room): a character part shows the user's figure, a board look their
  // tier (a frame also their avatar and figure), a room piece's large card their room; the rest only the theme.
  const sig = (key: string) => {
    const s = c.status(), fig = s?.figure ?? myFigureCode() ?? '';
    const t = themeId(), id = key.split(':').slice(0, 2).join(':');
    if (id.startsWith('fg:')) return `${t}|${fig}`;
    if (id.startsWith('av:')) return `${t}|${s?.tier ?? 0}`;
    if (id.startsWith('fr:')) return `${t}|${s?.tier ?? 0}|${s?.private ? 0 : s?.avatar ?? 0}|${fig}`;
    if (id.startsWith('rm:') && /:(big|bare)$/.test(key)) return `${t}|${JSON.stringify(roomLook())}`;
    return t;
  };
  let repaint = false;
  const pic = (key: string, make: () => Node, w: number, h = w): string => {
    const look = isLook(key), W0 = look ? Math.round(w * 1.5) : w, H0 = look ? Math.round(h * 1.5) : h;
    const k = `sh:${key}:${W0}x${H0}:${sig(key)}`, base = `${key}:${W0}x${H0}`;
    const have = pics.get(k);
    if (have) return have;
    if (have === undefined && hasArt(k)) { pics.set(k, k); last.set(base, k); return k; } // kept on the phone since last time
    // A board look waits for the account's status (its tier): drawn first with none, it was drawn twice.
    if (look && !c.status()) return last.get(base) ?? '';
    if (have === undefined && open && !queue.some((q) => q[0] === k)) { queue.push([k, make, W0, H0, base]); if (!idle) idle = window.setTimeout(drain, 0); }
    // Until the new one is made (the look or the account's status changed the key), the piece keeps its last picture:
    // tiles showed, then went empty (Marwan 2026-12-05). With none before, its key goes at once and the phone shows the
    // picture the moment it arrives: the shop is never laid out again for a picture (each time the whole shop went to
    // the phone again, ~290 KB, and it stuttered while it scrolled).
    const was = last.get(base);
    if (was) { repaint = true; return was; }
    return have === '' ? '' : k;
  };
  // One at a time, each in its own task, so a tap (back, a tab) or a scroll is never waiting behind a run of pictures;
  // nothing is drawn once the shop is shut. One that failed is asked again later (twice), never kept empty for good.
  let running = 0, dirty = 0, idle = 0;
  function drain() {
    idle = 0;
    if (!open || running || !queue.length) return;
    const [k, make, w, h, base] = queue.shift()!;
    running++;
    void (async () => {
      let got = '';
      const el = make();
      if (isLook(base.slice(0, base.lastIndexOf(':')))) {
        // the piece centred in a box 1.5× its size, so a crown, laurels or clouds round the frame show whole
        const box = document.createElement('span');
        box.style.cssText = `display:flex;width:${w}px;height:${h}px;align-items:center;justify-content:center`;
        box.append(el);
        got = await drawn(k, () => box, w, h).catch(() => '');
      } else {
        const job = (async () => (await fastPic(k, el, w, h).catch(() => null)) ?? await drawn(k, () => el as HTMLElement, w, h))();
        try { got = await Promise.race([job, new Promise<string>((r) => setTimeout(() => r(''), 7000))]); } catch { got = ''; }
      }
      if (got) { pics.set(k, got); last.set(base, got); }
      else { const n = (tries.get(k) ?? 0) + 1; tries.set(k, n); if (n >= 3) pics.set(k, ''); else queue.push([k, make, w, h, base]); }
      running--;
      // Laid out again only where a tile kept an older picture meanwhile, and once the pictures waiting are all made.
      if (got && open && !dirty && repaint && !queue.length) dirty = requestAnimationFrame(() => { dirty = 0; repaint = false; scr.paint(); sheet?.update(); });
      if (open && queue.length) idle = window.setTimeout(drain, 16);
    })();
  }
  /** A piece's picture node at `w` (a look drawn bigger and laid over its box, so nothing round the frame is cut). */
  const artN = (w: Ware, size: number): N => {
    const k = pic(w.id, w.art, size);
    // the disc at 2/3 of the box, its frame's crown, laurels or clouds reaching to the box's edges (drawn 1.5× the disc)
    const d = Math.round(size * 2 / 3);
    if (isLook(w.id)) return avImg(k, d, {}) ?? colN({ w: d, h: d });
    return img(k, size) ?? colN({ w: size, h: size });
  };

  const host = document.createElement('div');
  host.className = 'screen nui-host';
  document.body.append(host);
  const uncover = pageOver(); // a full page: the tab bar, the player and the reader's bars step aside (QA 8 Dec)
  let open = true;
  const shut = () => {
    if (!open) return;
    open = false; queue.length = 0; clearTimeout(idle);
    removeEventListener('popstate', onPop);
    removeEventListener('hashchange', onHash);
    sheet?.close();
    offScroll?.remove();
    scr.gone(); host.remove(); uncover();
    o.onChange?.();
  };
  history.pushState({ ...(history.state ?? {}), shop: 1 }, '');
  const onPop = () => { if (!history.state?.shop) shut(); };
  const onHash = () => shut();
  addEventListener('popstate', onPop);
  addEventListener('hashchange', onHash);
  // Back leaves on the tap itself (Marwan 2026-12-07: "2 to 3 seconds"): the shop is gone first, the history step after.
  const close = () => { const had = !!history.state?.shop; shut(); if (had) history.back(); };

  // `.sh-foot.price`: a gold pill (the old price first on today's stall).
  const priceRow = (L: Look, w: Ware, starK: string, z = 13) => row({ gap: 4, fit: true, al: 'c', p: [3, 10, 3, 6], r: 99, bg: '#fffff3cf' },
    w.was ? tx(num(w.was), z - 2, '#996a4600', { wt: 700 }) : null, img(starK, 16), tx(num(w.price ?? 0), z, '#ff6a4600', { wt: 900 }));
  const footOf = (L: Look, w: Ware, starK: string, lockK: string): N => {
    const st = w.state();
    if (st === 'own') return tx(`✓ ${w.use?.active() ? sht(w.use.done) : sht('sh.owned')}`, 13, '#ff2f9e44', { wt: 900, ta: 'c' });
    if (st === 'buy') return priceRow(L, w, starK);
    const pr = w.progress?.();
    const when = w.when?.() ?? '';
    return colN({ gap: 4, al: 'c' },
      pr ? row({ w: 80, h: 6, r: 3, bg: alpha(L.text, 0.14), clip: true }, colN({ h: 6, r: 3, bg: '#ffff9a3c', pw: Math.max(0.04, pr[0] / pr[1]) })) : null,
      row({ gap: 3, fit: true }, img(lockK, 12), tx(when || (pr ? sht(w.count ? 'sh.of' : 'sh.days', { n: pr[0], m: pr[1] }) : w.how ?? sht('sh.locked')), 11, L.muted, { wt: 800, ln: 2, ta: 'c' })));
  };
  /** `.sh-tile`: the rarity's pale shelf on top (dark: its colour in the card), ribbon in the corner, name, price or how it is won. */
  /** A Devoted monthly look carries the Devoted tag where a piece shows its rarity (owner 2026-12-13). */
  // Devoted's monthly pieces only while Devoted can be had (devotedSale.ts).
  // A month's set only once its art passed the bar (setShown); the outfit only while Devoted can be had.
  function sold(l: Ware[]) {
    return l.filter((w) => {
      if (!w.id.startsWith('fg:')) return true;
      const id = w.id.slice(3), how = WARDROBE[id]?.how;
      if (how === 'devoted') return devotedShown() && setShown(id);
      return how !== 'month' || setShown(id) || w.state() === 'own';
    });
  }
  const dvPiece = (w: Ware) => w.id.startsWith('fg:') && WARDROBE[w.id.slice(3)]?.how === 'devoted' && dvShopArt;
  const tile = (tp: Taps, L: Look, w: Ware, starK: string, lockK: string, wide = false): N => {
    const [rc, r2l] = RAR[w.rar];
    const r2 = L.dark ? mix(rc, L.card, 0.22) : r2l;
    const st = w.state();
    const short = st === 'buy' && (w.price ?? 0) > wallet();
    const line = st === 'own' ? alpha('#ff2f9e44', 0.55) : alpha(rc, 0.45);
    const dvW = dvPiece(w);
    const rib = dvW ? devotedTag(dvW, true) : row({ p: [1, 7, 1, 7], r: 99, fit: true, bg: rc }, tx(sht(`sh.r.${w.rar}` as ShopKey).toUpperCase(), 10, '#ffffffff', { wt: 900, ls: 0.5 }));
    const art = artN(w, isLook(w.id) ? 96 : 84);
    const foot = colN({ op: short ? 0.65 : 1, al: 'c' }, footOf(L, w, starK, lockK));
    const base = { r: 18, bd: [2, line] as [number, string], edge: [5, line] as [number, string], tap: tp.on(() => openWare(w)), label: w.name, k: w.id };
    if (wide) return row({ ...base, grow: 1, p: [10, 14, 10, 8], gap: 12, al: 'c', g: { a: 90, s: [[0, r2], [0.34, r2], [0.34, L.card], [1, L.card]] }, bg: L.card },
      colN({ w: 96, al: 'c', p: [14, 0, 0, 0] }, art), colN({ grow: 1, gap: 4, al: 's' }, rib, tx(w.name, 17, L.text, { wt: 800, ln: 2 })), { ...foot, grow: 0, fit: true });
    return colN({ ...base, grow: 1, p: [8, 6, 8, 6], gap: 4, al: 'c', g: { a: 180, s: [[0, r2], [0.62, r2], [0.62, L.card], [1, L.card]] }, bg: L.card },
      // Ribbon on its own line above the piece, never over it; names on two fixed lines so every card lines up.
      row({ h: 18, pw: 1, al: 'c' }, rib),
      colN({ w: 96, h: 96, al: 'c', jc: 'c' }, art),
      colN({ h: 38, pw: 1, jc: 'c', p: [0, 2, 0, 2] }, tx(w.name, 13, L.text, { wt: 800, ta: 'c', ln: 2, lh: 17 })),
      colN({ grow: 1 }),
      foot);
  };
  const grid = (tp: Taps, L: Look, list: Ware[], starK: string, lockK: string, cols = 3): N => {
    const rows: N[] = [];
    for (let i = 0; i < list.length; i += cols) {
      const part = list.slice(i, i + cols).map((w) => tile(tp, L, w, starK, lockK, cols === 1));
      while (part.length < cols) part.push(colN({ grow: 1 }));
      rows.push(row({ gap: 10, al: 'x', k: `r${i}` }, ...part));
    }
    return colN({ gap: 10 }, ...rows);
  };
  const by = (s: Sec) => {
    const l = all.filter((w) => w.sec === s);
    if (s === 'char' || s === 'room' || s === 'fx') l.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    if (s === 'won') l.sort((a, b) => Number(b.state() === 'own') - Number(a.state() === 'own') || ORDER[a.rar] - ORDER[b.rar]);
    if (s === 'season') l.sort((a, b) => daysUntilSeason(WARDROBE[a.id.slice(3)].how) - daysUntilSeason(WARDROBE[b.id.slice(3)].how));
    return l;
  };

  // The featured cards (`.sh-feat`, shop.css): night cards whose radial glows are given as gradients from the same corner.
  const feat = (kind: 'week' | 'stall' | 'limited' | 'lamps' | 'season', o: Partial<N>, ...kids: (N | null)[]) => colN({ r: 22, p: [14, 14, 14, 14], gap: 10, ...FEAT[kind], ...o }, ...kids);
  const pill = (s: string, gold = false) => row({ p: [3, 10, 3, 10], r: 99, fit: true, bg: gold ? '#ffffe9a8' : '#29ffffff' }, tx(s, 12, gold ? '#ff6a4600' : '#ffffffff', { wt: 800 }));
  const head = (title: string, icK: string, p: N | null) => row({ gap: 8 }, row({ gap: 6, grow: 1 }, icK ? img(icK, 18) : null, tx(title, 17, '#ffffffff', { wt: 900, grow: 1 })), p);
  const sub = (s: string) => tx(s, 13, '#ffd9d1ff');
  /** `.sh-prize`: a piece in its rarity's glass with its tag under it. */
  const prize = (tp: Taps, w: Ware, tag: N | null, sm = false) => colN({ grow: 1, al: 'c', gap: 4, p: [6, 4, 8, 4], r: 16,
    bg: sm ? '#0fffffff' : alpha(RAR[w.rar][0], 0.3), bd: [2, sm ? '#1fffffff' : alpha(RAR[w.rar][0], 0.7)], op: w.state() === 'own' && !sm ? 0.7 : 1,
    tap: sm ? undefined : tp.on(() => openWare(w)), label: w.name },
    colN({ op: sm ? 0.8 : 1, w: sm ? 60 : 76, h: sm ? 60 : 76, al: 'c', jc: 'c' }, artN(w, sm ? 60 : 76)), tag);
  const tag = (s: string, deal = false) => deal ? row({ p: [2, 8, 2, 8], r: 99, fit: true, bg: '#33ffffff' }, tx(s, 12, '#ffffffff', { wt: 900 })) : tx(s, 12, '#ffffe08a', { wt: 900 });
  const three = (kids: N[], n = 3) => { while (kids.length < n) kids.push(colN({ grow: 1 })); return row({ gap: 10, al: 'x' }, ...kids); };

  const featured = (tp: Taps, starK: string, ic: Record<'trophy' | 'lamp' | 'lamp30' | 'moon', string>): N[] => {
    const wk = c.week(), left = weekEndAt().getTime() - Date.now();
    const out: N[] = [];
    const lim = all.find((w) => w.id === limitedNow(wk));
    if (lim) out.push(feat('limited', { tap: tp.on(() => openWare(lim)), label: lim.name },
      head(`✦ ${sht('sh.limTitle')}`, '', pill(sht('sh.weekEnds', { t: timeLeft(left) }), true)),
      row({ gap: 14 }, colN({ w: 104, h: 104, al: 'c', jc: 'c' }, artN(lim, 104)),
        colN({ grow: 1, gap: 4 }, tx(lim.name, 18.4, '#ffffffff', { wt: 900 }), tx(lim.state() === 'own' ? `✓ ${sht('sh.owned')}` : sht('sh.limSub'), 13, '#e6ffffff'),
          lim.state() === 'own' ? null : row({ gap: 4, p: [3, 10, 3, 6], r: 99, bg: '#fffff3cf' }, img(starK, 16), tx(num(lim.price ?? 0), 13, '#ff6a4600', { wt: 900 }))))));
    const deals = all.filter((w) => w.was);
    if (deals.length) {
      const mid = new Date(); mid.setHours(24, 0, 0, 0);
      out.push(feat('stall', {}, head(sht('sh.stallTitle'), ic.lamp, pill(sht('sh.stallEnds', { t: timeLeft(mid.getTime() - Date.now()) }))),
        three(deals.map((w) => prize(tp, w, tag(w.state() === 'own' ? `✓ ${sht('sh.owned')}` : '−30%', true)))), sub(sht('sh.stallSub'))));
    }
    const ids = [weekPrize(wk, 1), weekPrize(wk, 2), `fg:${weekPiece(wk)}`];
    const tags = [sht('sh.first'), sht('sh.top23'), sht('sh.top3')];
    const prizes = ids.map((id, i) => [all.find((w) => w.id === id), tags[i]] as const).filter((x): x is readonly [Ware, string] => !!x[0]);
    out.push(feat('week', {}, head(sht('sh.weekTitle'), ic.trophy, pill(sht('sh.weekEnds', { t: timeLeft(left) }))),
      three(prizes.map(([w, t]) => prize(tp, w, tag(t)))), sub(sht('sh.weekSub'))));
    out.push(feat('lamps', { tap: tp.on(() => void import('../../ui/lampWall').then((m) => m.openLampWall({ onChange: () => scr.paint() }))), label: lwt('lw.door') },
      row({ gap: 12 }, img(ic.lamp30, 34),
        colN({ grow: 1, gap: 4 }, tx(lwt('lw.door'), 18.4, '#ffffffff', { wt: 900 }), tx(lwt('lw.doorSub'), 13, '#ffe5d6ff')))));
    const seasonal = by('season');
    const next = Math.min(...seasonal.map((w) => daysUntilSeason(WARDROBE[w.id.slice(3)].how)).filter((n) => n >= 0));
    const on = seasonNow();
    out.push(feat('season', { clip: true, tap: tp.on(() => { tab = 'season'; rowsMax = ROWS0; scr.paint(); }), label: sht('sh.c.season') },
      img(ic.moon, 106, 102, { abs: [-22, -14, null, null], op: 0.55 }),
      head(on ? sht('sh.seasonNow') : sht('sh.seasonTitle'), '', Number.isFinite(next) && !on ? pill(sht('sh.seasonIn', { n: next }), true) : null),
      three(seasonal.slice(0, 4).map((w) => prize(tp, w, null, true)), 4)));
    return out;
  };

  let earnOpen = false;
  // Rows of pieces in the tree (`budget` above): about three screens to start with, more as the shop scrolls near its end.
  const ROWS0 = 9, STEP = 9;
  let rowsMax = ROWS0, more = false, est = 0, growing = false;
  const grow = (y: number) => {
    if (!open || !more || growing || y + innerHeight * 2.5 < est) return;
    growing = true; rowsMax += STEP; scr.paint();
  };
  let offScroll: { remove: () => void } | null = null;
  void ui().addListener('scroll', (e: { sid?: string; y?: number }) => { if (e.sid === 'shop') grow(e.y ?? 0); })
    .then((h) => { if (open) offScroll = h; else h.remove(); }).catch(() => {});
  const scr = surface('shop', host, async (tp, L) => {
    all = sold(c.wares());
    const W = Math.round(innerWidth);
    const cssC = (h: string) => `#${h.slice(3)}${h.slice(1, 3)}`;
    const MOON = '<defs><mask id="m"><rect x="-14" width="106" height="102" fill="#fff"/><circle cx="46" cy="46" r="46" fill="#000"/></mask></defs><circle cx="32" cy="56" r="46" mask="url(#m)"/>';
    const [backK, starK, star30, lockK, giftK, trophyK, lampS, lamp30, moonK, stallK] = await Promise.all([iconArt('back', 24, '#ffffffff'), lightStarK(24),
      lightStarK(30), iconArt('lock', 14, L.muted), o.giftTo ? iconArt('gift', 18, L.text) : Promise.resolve(''),
      iconArt('trophy', 18, '#ffffffff'), iconArt('lamp', 18, '#ffffffff'), iconArt('lamp', 30, '#ffffb648'), svgArt('sh-moon', MOON, 106, 102, '#ffffe7a6', '-14 0 106 102'),
      // The stall's own night sky, warm glow, lanterns and the awning's scalloped edge (`.sh-stall`), as a picture.
      drawn(`sh-stall:${W}:${L.bg}`, () => {
        const d = document.createElement('div'); d.className = 'sh-page'; d.style.cssText = `--bg:${cssC(L.bg)};width:${W}px;height:248px;overflow:hidden;background:none`;
        const st = document.createElement('header'); st.className = 'sh-stall'; st.style.cssText = 'height:248px;box-sizing:border-box';
        const ln = document.createElement('div'); ln.className = 'sh-lanterns';
        for (let i = 0; i < 5; i++) { const e = document.createElement('i'); e.style.cssText = `--i:${i};animation:none`; ln.append(e); }
        const aw = document.createElement('div'); aw.className = 'sh-awning';
        st.append(ln, aw); d.append(st); return d;
      }, W, 248)]);
    const code = myFigureCode();
    // A still picture, not a live character: a live one stayed where it was while the shop scrolled, over the chips
    // and tiles (Marwan 2026-12-05).
    const g = code ? parse(code) : null;
    const meK = g ? await drawnLater(`sh-me:${code}`, () => { const e = document.createElement('span'); e.style.cssText = 'display:block;width:104px;height:150px'; e.innerHTML = figureSvg(g, { still: true }); (e.firstElementChild as HTMLElement | null)?.setAttribute('style', 'width:100%;height:100%;display:block'); return e; }, 104, 150) : '';
    const lamp = lampOf(), nextLamp = lampNext();
    const purse = row({ gap: 8, fit: true, p: [8, 18, 8, 12], r: 99, bg: '#ffffffff', edge: [4, '#ffc98a00'], al: 'c', tap: tp.on(() => { earnOpen = !earnOpen; scr.paint(); }), label: sht('sh.purse') }, img(star30, 30), tx(num(wallet()), 30, '#ff3b2a00', { wt: 900 }));
    const stall = colN({ minH: 248, clip: true, bg: '#ff3a2a78' },
      img(stallK, W, 248, { abs: [0, 0, 0, 0] }),
      colN({ p: [Math.max(10, safe().t), 16, 30, 16], gap: 18 },
        row({ gap: 8, al: 'c' },
          colN({ w: 40, h: 40, r: 20, al: 'c', jc: 'c', bg: '#24ffffff', tap: tp.on(close), label: tt('common.close') }, img(backK, 24)),
          tx(sht('sh.title'), 22, '#ffffffff', { wt: 900, grow: 1, ta: 'c', ls: 0.4 }),
          colN({ w: 40, h: 40 })),
        row({ gap: 12, al: 'e' },
          colN({ w: 112, h: 150, al: 'c', jc: 'e' }, (meK ? img(meK, 104, 150) : null) ?? colN({ w: 70, h: 70, r: 35, bg: '#88ffe39a' })),
          colN({ grow: 1, gap: 6, p: [0, 0, 8, 0], al: 's' },
            tx(sht('sh.purse').toUpperCase(), 13, '#ffffe7b8', { wt: 800, ls: 0.5 }),
            purse,
            earnOpen ? tx(sht('sh.earned', { d: num(lightOn(dayKey())), w: num(stats('week').light), a: num(stats('all').light) }), 13, '#ffffe7b8') : null))));
    const cats = row({ id: 'hs:sh-cats', hs: true, gap: 8, p: [10, 16, 10, 16], bg: L.bg } as Partial<N>, ...CATS.map((k) => {
      const on = k === tab;
      return row({ p: [7, 14, 7, 14], r: 99, fit: true, bg: on ? '#fffff3cf' : L.card, bd: [2, on ? '#ffc98a00' : L.line], edge: [4, on ? '#ffc98a00' : L.line],
        tap: tp.on(() => { if (tab === k) return; haptic(6); tab = k; rowsMax = ROWS0; scr.paint(); }), label: sht(`sh.c.${k}` as ShopKey) },
        tx(sht(`sh.c.${k}` as ShopKey), 14, on ? '#ff6a4600' : L.text, { wt: 800 }));
    }));
    // Devoted's row (owner yes 2026-12-13): after the stall, before Featured; to the Devoted page. Its monthly set, locked
    // and tagged for everyone without Devoted, comes with the sets (data/devotedLooks.ts).
    const dvA = await devotedArt();
    dvShopArt = dvA;
    const dvRow = row({ k: 'sh-dv', p: [14, 16, 14, 16], r: 20, gap: 12, al: 'c', bg: DV_VIOLET, edge: [5, DV_EDGE], tap: tp.on(() => { haptic(6); location.hash = '#/me/devoted'; }), label: dvt('dv.title') },
      colN({ grow: 1, gap: 4 }, row({ gap: 8, al: 'c' }, devotedTag(dvA), isDevoted() ? tx('✓', 14, DV_GOLD, { wt: 900 }) : null),
        tx(dvt('dv.pLook'), 15, '#ffffffff', { wt: 900, lh: 20 })),
      tx('›', 26, '#ccffffff', { wt: 900 }));
    const lines = [
      lamp ? tx(`${rt(`rk.lamp${lamp}` as RankKey)} · ${nextLamp === null ? sht('sh.lampTop') : sht('sh.lampNext', { n: num(nextLamp) })}`, 13, L.muted, { ta: 'c', wt: 800 }) : null,
      o.giftTo ? row({ gap: 6, p: [6, 10, 6, 10], r: 12, bg: L.card, bd: [1.5, L.line] }, img(giftK, 18), tx(sht('sh.giftMode', { name: o.giftTo.name }), 13, L.text, { wt: 900 })) : null,
    ];
    // As the web's one long shop: Featured, then every section in turn; a category starts the list at its section
    // (the web scrolls there).
    const secs = (CATS.filter((k) => k !== 'featured') as Sec[]);
    const from = tab === 'featured' ? 0 : Math.max(0, secs.indexOf(tab as Sec));
    // Only the rows within a few screens are in the tree; more are added as it scrolls near them (`grow`, below). The
    // whole shop was ~290 KB for the phone to lay out at every change (Marwan 2026-12-08: "the shop still lags").
    let budget = rowsMax;
    more = false;
    est = 248 + 62 + (tab === 'featured' ? 1100 : 0);
    const kids: N[] = [
      ...(tab === 'featured' ? [...(devotedShown() ? [dvRow] : []), colN({ gap: 12 }, ...featured(tp, starK, { trophy: trophyK, lamp: lampS, lamp30, moon: moonK }))] : []),
      ...secs.slice(from).flatMap((sec) => {
        const l = by(sec), cols = sec === 'power' ? 1 : 3;
        if (!l.length) return [];
        if (budget <= 0) { more = true; return []; }
        const rows = Math.ceil(l.length / cols), take = Math.min(rows, budget);
        budget -= take;
        if (take < rows) more = true;
        est += 60 + take * (cols === 1 ? 140 : 236);
        return [colN({ gap: 2, p: [10, 0, 0, 0], k: `sec-${sec}` }, tx(sht(`sh.c.${sec}` as ShopKey), 20, L.text, { wt: 900 }), tx(sht(SUB[sec]), 13.5, L.muted)), grid(tp, L, l.slice(0, take * cols), starK, lockK, cols)];
      }),
    ];
    growing = false;
    const body = colN({ gap: 0 }, stall, cats,
      colN({ p: [4, 16, 40, 16], gap: 14 }, ...lines.filter(Boolean) as N[], ...kids, tx(sht('sh.note'), 12, L.muted, { ta: 'c' })));
    return { body, bg: L.bg };
  }, ['theme-changed', 'light-changed', 'my-look']);

  // --- one piece, large, in a sheet ---
  let sheet: ReturnType<typeof nativeSheet> | null = null;
  function openWare(w: Ware) {
    haptic();
    let without = false, justGot = false;
    sheet?.close();
    const me = nativeSheet(async (tp, L, closeSheet) => {
      // "Not enough Light" leads on to where Light is earned (the Goals tab).
      const earn = { label: sht('sh.earn'), on: () => { closeSheet(); close(); setTimeout(() => { location.hash = '#/goals'; }, 80); } };
      const st = w.state();
      if (st === 'own') without = false;
      const [rc, r2] = RAR[w.rar];
      const starK = await lightStarK(24);
      const lockK = await iconArt('lock', 18, L.muted);
      const wide = !!w.big;
      // A character part: the user's whole character wearing it (still); other pieces where they live (room, row).
      const fig = w.id.startsWith('fg:') ? w.id.slice(3) : null;
      const bigK = fig ? pic(`${w.id}:fig:${!without}`, () => figStill(fig, !without), 200, 262)
        : without && w.bare ? pic(`${w.id}:bare`, w.bare, 320, 200) : w.big ? pic(`${w.id}:big`, () => w.big!(false), 320, 200) : pic(`${w.id}:one`, w.art, 150);
      const acts: N[] = [];
      const btn = (label: string, fn: () => void, on = true, o2: Partial<N> = {}) => row({ h: 52, r: 16, jc: 'c', al: 'c', gap: 6, bg: on ? '#ff4caf2a' : L.soft, edge: [4, on ? '#ff3a8a20' : L.line], tap: tp.on(fn), label, ...o2 },
        tx(label, 17, on ? '#ffffffff' : L.text, { wt: 900 }));
      if (st === 'buy') {
        const price = w.price ?? 0, left = wallet();
        if (left >= price) acts.push(row({ h: 52, r: 16, jc: 'c', al: 'c', gap: 6, bg: '#ff4caf2a', edge: [4, '#ff3a8a20'], label: sht('sh.get'), tap: tp.on(() => {
          if (!w.doBuy?.()) { toast(sht('sh.need', { n: Math.max(0, price - wallet()) }), { action: earn }); return; }
          void import('../../ui/sfx').then((m) => { m.sfx.pop(0, w.rar === 'legendary' || w.rar === 'mythic'); m.sfx.shimmer(); });
          haptic(20);
          // got it: the note's way on is to wear it / put it in the room at once
          const u = w.use;
          toast(sht('sh.got', { name: w.name }), u && !u.active() ? { action: { label: sht(u.label), on: () => void Promise.resolve(u.run()).then(() => { haptic(12); void me.update(); scr.paint(); o.onChange?.(); }, (e) => toast((e as Error).message)) } } : undefined);
          justGot = true;
          void me.update(); scr.paint(); o.onChange?.();
        }) }, tx(sht('sh.get'), 17, '#ffffffff', { wt: 900 }), img(starK, 20), tx(num(price), 17, '#ffffffff', { wt: 900 })));
        else acts.push(tx(sht('sh.need', { n: num(price - left) }), 15, L.text, { wt: 800, ta: 'c' }),
          chip(L, `✦ ${sht('sh.earn')}`, tp.on(() => { closeSheet(); close(); setTimeout(() => { location.hash = '#/goals'; }, 80); }), false, { self: 'c' }));
      } else if (st === 'own' && w.use) {
        const u = w.use, on = u.active();
        acts.push(btn(on ? `✓ ${sht(u.done)}` : sht(u.label), () => {
          if (on) return;
          void Promise.resolve(u.run()).then(() => { haptic(12); void me.update(); scr.paint(); o.onChange?.(); }, (e) => toast((e as Error).message));
        }, !on));
      } else if (st === 'own') acts.push(tx(`✓ ${w.id === 'freeze' ? sht('sh.full') : sht('sh.owned')}`, 16, '#ff2fb344', { wt: 900, ta: 'c' }));
      const gift = o.giftTo;
      if (gift && w.store && w.price && st !== 'locked') {
        const price = w.price;
        acts.push(row({ h: 50, r: 16, jc: 'c', al: 'c', gap: 6, bg: L.soft, edge: [4, L.line], op: wallet() < price ? 0.5 : 1, label: sht('sh.giftThis', { name: gift.name }),
          tap: tp.on(async () => {
            if (wallet() < price) return;
            const { confirmGift } = await import('../../ui/giftSend');
            if (!(await confirmGift(gift.name, `${w.name} · ★ ${num(price)}`))) return;
            try {
              const { giftPiece } = await import('../../together/lightGifts');
              const now = await giftPiece(gift.pid, w.store!, price);
              haptic(20);
              toast(sht(now ? 'sh.giftSent' : 'sh.giftQueued', { name: gift.name }));
              closeSheet(); close();
            } catch (err) { if ((err as Error).message === 'need') toast(sht('sh.need', { n: price - wallet() }), { action: earn }); else toast((err as Error).message); }
          }) }, tx(`${sht('sh.giftThis', { name: gift.name })} ·`, 15, L.text, { wt: 900 }), img(starK, 18), tx(num(price), 15, L.text, { wt: 900 })));
      }
      if (st === 'locked') {
        const pr = w.progress?.(), when = w.when?.();
        acts.push(row({ gap: 6 }, img(lockK, 18), tx(w.how ?? sht('sh.locked'), 15, L.text, { wt: 800, grow: 1 })));
        if (pr) acts.push(row({ h: 10, r: 5, bg: alpha(L.text, 0.1), clip: true }, colN({ h: 10, r: 5, bg: '#ffe6a100', pw: Math.max(0.04, pr[0] / pr[1]) })),
          tx(sht(w.count ? 'sh.of' : 'sh.days', { n: pr[0], m: pr[1] }), 13, L.muted));
        if (when) acts.push(row({ p: [4, 12, 4, 12], r: 99, fit: true, bg: '#ffffd25e' }, tx(when, 12.5, '#ff4a2a00', { wt: 900 })));
      }
      const tryOn = w.bare && w.big && st !== 'own' ? row({ self: 'c', gap: 4, p: [4, 4, 4, 4], r: 99, bg: alpha(L.text, 0.08), fit: true },
        ...([false, true] as const).map((wear) => row({ p: [6, 14, 6, 14], r: 99, fit: true, bg: without !== wear ? L.card : '#00000000',
          tap: tp.on(() => { if (without === !wear) return; without = !wear; haptic(6); void me.update(); }), label: wear ? nwt('nw.tryWith') : nwt('nw.tryWithout') },
          tx(wear ? nwt('nw.tryWith') : nwt('nw.tryWithout'), 13, L.text, { wt: 900 })))) : null;
      return colN({ gap: 12 },
        colN({ al: 'c', jc: 'c', r: 22, p: [12, 0, 12, 0], g: { a: 180, s: [[0, L.dark ? alpha(rc, 0.3) : r2], [1, L.card]] }, bg: L.dark ? alpha(rc, 0.2) : r2 },
          dvPiece(w) ? devotedTag(dvPiece(w) as DevotedArt) : row({ p: [3, 10, 3, 10], r: 99, fit: true, bg: rc }, tx(sht(`sh.r.${w.rar}` as ShopKey).toUpperCase(), 11, '#ffffffff', { wt: 900 })),
          (fig ? img(bigK, 200, 262) : img(bigK, wide ? 320 : 150, wide ? 200 : 150)) ?? colN({ w: 150, h: 150 })),
        tryOn,
        tx(w.name, 22, L.text, { wt: 900, ta: 'c' }),
        tx(`${sht(w.for)}${w.when && st !== 'locked' && w.when() ? ` · ${w.when()}` : ''}`, 13, L.muted, { ta: 'c' }),
        w.why ? tx(sht(w.why), 14.5, L.text, { ta: 'c', wt: 600, lh: 21 }) : null,
        ...acts);
    }, () => { if (sheet === me) sheet = null; });
    sheet = me;
  }

  void c.load().then(() => { if (open) scr.paint(); });
}
