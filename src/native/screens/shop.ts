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
import { rt, type RankKey } from '../../i18n/ranks';
import { colN, row, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { surface, drawn, iconArt, img, tx, card, chip, alpha, mix, type Taps, type Look } from './base';
import { wallet } from '../../data/garden';
import { lightOn, stats } from '../../data/journey';
import { dayKey } from '../../data/readLog';
import { lampNext, lampOf, limitedNow, weekPrize } from '../../data/shop';
import { weekPiece, WARDROBE } from '../../ui/figure';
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
const ORDER: Record<Rar, number> = { mythic: 0, legendary: 1, prize: 2, epic: 3, rare: 4, cute: 5, common: 6 };
const num = (n: number) => new Intl.NumberFormat(document.documentElement.lang || undefined).format(n);

export interface ShopCtx { o: ShopOpts; wares: () => Ware[]; load: () => Promise<void>; status: () => Status | null; week: () => string }

export function openShopNative(c: ShopCtx) {
  const { o } = c;
  let tab: Sec | 'featured' = o.focus ?? 'featured';
  let all = c.wares();
  // The pieces' pictures: made from their drawings, a few at a time, keyed by what changes how they look.
  const pics = new Map<string, string>();
  const queue: [string, () => Node, number, number][] = [];
  let making = false;
  const sig = () => { const s = c.status(); return `${themeId()}|${s?.avatar ?? 0}|${s?.frame ?? 0}|${s?.figure ?? myFigureCode() ?? ''}|${s?.tier ?? 0}|${JSON.stringify(roomLook())}`; };
  const pic = (key: string, make: () => Node, w: number, h = w): string => {
    const k = `sh:${key}:${w}x${h}:${sig()}`;
    const have = pics.get(k);
    if (have !== undefined) return have;
    if (!queue.some((q) => q[0] === k)) queue.push([k, make, w, h]);
    void drain();
    return '';
  };
  async function drain() {
    if (making) return;
    making = true;
    let n = 0;
    while (queue.length) {
      const [k, make, w, h] = queue.shift()!;
      pics.set(k, await drawn(k, () => make() as HTMLElement, w, h).catch(() => ''));
      if (++n % 6 === 0) { scr.paint(); sheet?.update(); }
    }
    making = false;
    scr.paint(); sheet?.update();
  }

  const host = document.createElement('div');
  host.className = 'screen nui-host';
  document.body.append(host);
  let open = true;
  const shut = () => {
    if (!open) return;
    open = false;
    removeEventListener('popstate', onPop);
    removeEventListener('hashchange', onHash);
    sheet?.close();
    scr.gone(); host.remove();
    o.onChange?.();
  };
  history.pushState({ ...(history.state ?? {}), shop: 1 }, '');
  const onPop = () => { if (!history.state?.shop) shut(); };
  const onHash = () => shut();
  addEventListener('popstate', onPop);
  addEventListener('hashchange', onHash);
  const close = () => { if (history.state?.shop) history.back(); else shut(); };

  const priceRow = (L: Look, w: Ware, starK: string, z = 14) => row({ gap: 4, fit: true },
    w.was ? tx(num(w.was), z - 2, L.muted, { wt: 700, op: 0.7 }) : null, img(starK, z + 2), tx(num(w.price ?? 0), z, L.text, { wt: 900 }));
  const footOf = (L: Look, w: Ware, starK: string, lockK: string): N => {
    const st = w.state();
    if (st === 'own') return tx(`✓ ${w.use?.active() ? sht(w.use.done) : sht('sh.owned')}`, 12, '#ff2fb344', { wt: 900, ta: 'c' });
    if (st === 'buy') return priceRow(L, w, starK, 14);
    const pr = w.progress?.();
    const when = w.when?.() ?? '';
    return colN({ gap: 4, al: 'c' },
      pr ? row({ w: 70, h: 6, r: 3, bg: alpha(L.text, 0.1), clip: true }, colN({ h: 6, r: 3, bg: '#ffe6a100', pw: Math.max(0.04, pr[0] / pr[1]) })) : null,
      row({ gap: 3, fit: true }, img(lockK, 12), tx(when || (pr ? sht(w.count ? 'sh.of' : 'sh.days', { n: pr[0], m: pr[1] }) : w.how ?? sht('sh.locked')), 11, L.muted, { wt: 800, ln: 2, ta: 'c' })));
  };
  const tile = (tp: Taps, L: Look, w: Ware, starK: string, lockK: string): N => {
    const [rc, r2] = RAR[w.rar];
    const st = w.state();
    const short = st === 'buy' && (w.price ?? 0) > wallet();
    return colN({ grow: 1, bg: L.card, r: 18, p: [8, 6, 10, 6], gap: 6, al: 'c', bd: [2, w.rar === 'common' ? L.line : rc], edge: [4, w.rar === 'common' ? L.line : mix('#ff000000', rc, 0.2)],
      tap: tp.on(() => openWare(w)), label: w.name, k: w.id },
      row({ p: [2, 8, 2, 8], r: 99, fit: true, bg: rc }, tx(sht(`sh.r.${w.rar}` as ShopKey).toUpperCase(), 9.5, '#ffffffff', { wt: 900 })),
      colN({ w: 76, h: 76, r: 38, al: 'c', jc: 'c', bg: L.dark ? alpha(rc, 0.18) : r2, op: st === 'locked' ? 0.6 : 1 }, img(pic(w.id, w.art, 72), 72) ?? colN({ w: 72, h: 72 })),
      tx(w.name, 12.5, L.text, { wt: 900, ta: 'c', ln: 2 }),
      colN({ op: short ? 0.55 : 1, al: 'c' }, footOf(L, w, starK, lockK)));
  };
  const grid = (tp: Taps, L: Look, list: Ware[], starK: string, lockK: string, cols = 3): N => {
    const rows: N[] = [];
    for (let i = 0; i < list.length; i += cols) {
      const part = list.slice(i, i + cols).map((w) => tile(tp, L, w, starK, lockK));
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

  const featured = (tp: Taps, L: Look, starK: string, lockK: string): N[] => {
    const wk = c.week(), left = weekEndAt().getTime() - Date.now();
    const out: N[] = [];
    const pill = (s: string, gold = false) => row({ p: [3, 10, 3, 10], r: 99, fit: true, bg: gold ? '#ffffd25e' : alpha(L.text, 0.08) }, tx(s, 11.5, gold ? '#ff4a2a00' : L.text, { wt: 900 }));
    const head = (title: string, p: N | null) => row({ gap: 8 }, tx(title, 17, L.text, { wt: 900, grow: 1 }), p);
    const mini = (w: Ware, tag: string, deal = false) => colN({ grow: 1, al: 'c', gap: 4, p: [8, 4, 8, 4], r: 16, bg: L.dark ? alpha(RAR[w.rar][0], 0.16) : RAR[w.rar][1], bd: [2, RAR[w.rar][0]],
      tap: tp.on(() => openWare(w)), label: w.name },
      img(pic(w.id, w.art, 64), 64) ?? colN({ w: 64, h: 64 }),
      row({ p: [2, 8, 2, 8], r: 99, fit: true, bg: deal ? '#ffe5484d' : RAR[w.rar][0] }, tx(tag, 11, '#ffffffff', { wt: 900 })));
    const lim = all.find((w) => w.id === limitedNow(wk));
    if (lim) out.push(card(L, { tap: tp.on(() => openWare(lim)), label: lim.name, bd: [2, RAR[lim.rar][0]] },
      head(`✦ ${sht('sh.limTitle')}`, pill(sht('sh.weekEnds', { t: timeLeft(left) }), true)),
      row({ gap: 12 }, img(pic(lim.id, lim.art, 96), 96) ?? colN({ w: 96, h: 96 }),
        colN({ grow: 1, gap: 4 }, tx(lim.name, 16, L.text, { wt: 900 }), tx(lim.state() === 'own' ? `✓ ${sht('sh.owned')}` : sht('sh.limSub'), 13, L.muted),
          lim.state() === 'own' ? null : priceRow(L, lim, starK, 15)))));
    const deals = all.filter((w) => w.was);
    if (deals.length) {
      const mid = new Date(); mid.setHours(24, 0, 0, 0);
      out.push(card(L, {}, head(sht('sh.stallTitle'), pill(sht('sh.stallEnds', { t: timeLeft(mid.getTime() - Date.now()) }))),
        row({ gap: 8, al: 'x' }, ...deals.map((w) => mini(w, w.state() === 'own' ? `✓ ${sht('sh.owned')}` : '−30%', w.state() !== 'own'))),
        tx(sht('sh.stallSub'), 12.5, L.muted)));
    }
    const ids = [weekPrize(wk, 1), weekPrize(wk, 2), `fg:${weekPiece(wk)}`];
    const tags = [sht('sh.first'), sht('sh.top23'), sht('sh.top3')];
    const prizes = ids.map((id, i) => [all.find((w) => w.id === id), tags[i]] as const).filter((x): x is readonly [Ware, string] => !!x[0]);
    out.push(card(L, {}, head(sht('sh.weekTitle'), pill(sht('sh.weekEnds', { t: timeLeft(left) }))),
      row({ gap: 8, al: 'x' }, ...prizes.map(([w, tag]) => mini(w, tag))), tx(sht('sh.weekSub'), 12.5, L.muted)));
    out.push(card(L, { tap: tp.on(() => void import('../../ui/lampWall').then((m) => m.openLampWall({ onChange: () => scr.paint() }))), label: lwt('lw.door') },
      row({ gap: 12 }, colN({ w: 44, h: 44, r: 22, al: 'c', jc: 'c', bg: '#ff2a2050' }, img(lampK, 24)),
        colN({ grow: 1, gap: 2 }, tx(lwt('lw.door'), 16, L.text, { wt: 900 }), tx(lwt('lw.doorSub'), 13, L.muted)))));
    const seasonal = by('season');
    const next = Math.min(...seasonal.map((w) => daysUntilSeason(WARDROBE[w.id.slice(3)].how)).filter((n) => n >= 0));
    const on = seasonNow();
    out.push(colN({ r: 20, p: [14, 14, 14, 14], gap: 10, g: { a: 180, s: [[0, '#ff1c2257'], [1, '#ff3a2a78']] }, bg: '#ff1c2257', edge: [4, '#ff121640'],
      tap: tp.on(() => { tab = 'season'; scr.paint(); }), label: sht('sh.c.season') },
      row({ gap: 8 }, tx(`☾ ${on ? sht('sh.seasonNow') : sht('sh.seasonTitle')}`, 17, '#ffffffff', { wt: 900, grow: 1 }),
        Number.isFinite(next) && !on ? row({ p: [3, 10, 3, 10], r: 99, fit: true, bg: '#ffffd25e' }, tx(sht('sh.seasonIn', { n: next }), 11.5, '#ff4a2a00', { wt: 900 })) : null),
      row({ gap: 8 }, ...seasonal.slice(0, 4).map((w) => colN({ grow: 1, al: 'c', p: [6, 0, 6, 0], r: 14, bg: '#1fffffff' }, img(pic(w.id, w.art, 56), 56) ?? colN({ w: 56, h: 56 }))))));
    return out;
  };

  let lampK = '';
  const scr = surface('shop', host, async (tp, L) => {
    all = c.wares();
    const [backK, starK, lockK, lk, giftK] = await Promise.all([iconArt('back', 24, '#ffffffff'), drawn('sh-star', () => star(), 24, 24),
      iconArt('lock', 14, L.muted), iconArt('lamp', 24, '#ffffcf55'), o.giftTo ? iconArt('gift', 18, L.text) : Promise.resolve('')]);
    lampK = lk;
    const code = myFigureCode();
    const lamp = lampOf(), nextLamp = lampNext();
    const purse = row({ gap: 5, fit: true, p: [5, 12, 5, 8], r: 99, bg: '#33000000' }, img(starK, 20), tx(num(wallet()), 18, '#ffffffff', { wt: 900 }));
    const top = colN({ g: { a: 180, s: [[0, '#ff1c2257'], [1, '#ff3a2a78']] }, bg: '#ff1c2257', p: [8, 12, 10, 12], gap: 8 },
      row({ gap: 8 },
        colN({ w: 42, h: 42, r: 21, al: 'c', jc: 'c', tap: tp.on(close), label: tt('common.close') }, img(backK, 24)),
        tx(sht('sh.title'), 22, '#ffffffff', { wt: 900, grow: 1 }),
        purse),
      row({ wrap: true, gap: 6 }, ...CATS.map((k) => row({ p: [5, 11, 5, 11], r: 99, fit: true, bg: k === tab ? '#ffffffff' : '#26ffffff',
        tap: tp.on(() => { if (tab === k) return; haptic(6); tab = k; scr.paint(); }), label: sht(`sh.c.${k}` as ShopKey) },
        tx(sht(`sh.c.${k}` as ShopKey), 12.5, k === tab ? '#ff3a2a78' : '#ffffffff', { wt: 900 })))));
    // The stall: the user at the counter with the Light to spend (on Featured).
    const hero = colN({ r: 22, p: [14, 14, 14, 14], g: { a: 180, s: [[0, '#ff3a2a78'], [1, '#ff8a3f7c']] }, bg: '#ff3a2a78', edge: [4, '#ff2a1d5c'] },
      row({ gap: 12 },
        code ? tp.actor('sh-me', code, 84, 104) : colN({ w: 64, h: 64, r: 32, bg: '#33ffcf55' }),
        colN({ grow: 1, gap: 4 },
          tx(sht('sh.purse'), 12, alpha('#ffffffff', 0.8), { wt: 800 }),
          row({ gap: 6, fit: true }, img(starK, 26), tx(num(wallet()), 28, '#ffffffff', { wt: 900 })),
          tx(sht('sh.earned', { d: num(lightOn(dayKey())), w: num(stats('week').light), a: num(stats('all').light) }), 11.5, alpha('#ffffffff', 0.78)),
          lamp ? tx(`${rt(`rk.lamp${lamp}` as RankKey)} · ${nextLamp === null ? sht('sh.lampTop') : sht('sh.lampNext', { n: num(nextLamp) })}`, 11.5, '#ffffd25e', { wt: 800 }) : null)),
      o.giftTo ? row({ gap: 6, p: [6, 10, 6, 10], r: 12, bg: '#ffffffff' }, img(giftK, 18), tx(sht('sh.giftMode', { name: o.giftTo.name }), 13, '#ff2c2250', { wt: 900 })) : null);
    const kids: N[] = tab === 'featured' ? [hero, ...featured(tp, L, starK, lockK)]
      : [tx(sht(`sh.c.${tab}` as ShopKey), 22, L.text, { wt: 900 }), tx(sht(SUB[tab]), 13.5, L.muted), grid(tp, L, by(tab), starK, lockK, tab === 'power' ? 1 : 3)];
    const body = colN({ p: [14, 14, 40, 14], gap: 14 }, ...kids, tx(sht('sh.note'), 12, L.muted, { ta: 'c' }));
    return { top, body };
  }, ['theme-changed', 'light-changed', 'my-look']);

  // --- one piece, large, in a sheet ---
  let sheet: ReturnType<typeof nativeSheet> | null = null;
  function openWare(w: Ware) {
    haptic();
    let without = false, justGot = false;
    sheet?.close();
    const me = nativeSheet(async (tp, L, closeSheet) => {
      const st = w.state();
      if (st === 'own') without = false;
      const [rc, r2] = RAR[w.rar];
      const starK = await drawn('sh-star', () => star(), 24, 24);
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
          if (!w.doBuy?.()) { toast(sht('sh.need', { n: Math.max(0, price - wallet()) })); return; }
          void import('../../ui/sfx').then((m) => { m.sfx.pop(0, w.rar === 'legendary' || w.rar === 'mythic'); m.sfx.shimmer(); });
          haptic(20);
          toast(sht('sh.got', { name: w.name }));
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
            } catch (err) { toast((err as Error).message === 'need' ? sht('sh.need', { n: price - wallet() }) : (err as Error).message); }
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
          row({ p: [3, 10, 3, 10], r: 99, fit: true, bg: rc }, tx(sht(`sh.r.${w.rar}` as ShopKey).toUpperCase(), 11, '#ffffffff', { wt: 900 })),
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
