// The character builder on the phone (ui/figureBuilder.ts is the web's; docs/native.md): the kit's own screen built
// from the figure's parts. The user's character large on top (stood by the Stage, so it lives and breathes), Face on /
// off, the part tabs, tiles drawn with each part on (made from the figure's own drawing, a few at a time), colour
// swatches, the wardrobe of earned pieces, personalities, Surprise me and Wear it. Light parts are bought on Wear it.
import { colN, row, type N } from '../nativeUi';
import { surface, drawn, img, tx, chip, alpha, type Taps, type Look } from './base';
import { rt, type RankKey } from '../../i18n/ranks';
import { t as tt } from '../../i18n';
import { bt, type BadgeKey } from '../../i18n/badges';
import { shopAdd, wallet } from '../../data/garden';
import { setFigure, type Status } from '../../together/ranks';
import { DEFAULT, PRICE, PRIZE, SWATCH, WARDROBE, bustMarkup, encode, faced, figureSvg, hairHidden, normalize, options, parse, random, type Fig, type Slot } from '../../ui/figure';
import { COLOUR, FACE, RARITY, SEASON_NAME, SIGN, TABS, WHOLE, key, label, owned, piece, poseLabel, shopId, type Tab } from '../../ui/figureBuilder';
import { howText } from '../../ui/howText';
import { ownsPiece, pieceYears } from '../../data/wardrobe';
import { PERSONAS, persona, setPersona } from '../../data/persona';
import { haptic, toast } from '../../ui/dom';

const RAR: Record<string, string> = { cute: '#ffff7eb6', rare: '#ff3d8bfd', epic: '#ff8b5cf6', legendary: '#ffe6a100', mythic: '#ffe0458f' };
const argb = (c: string) => (c.startsWith('#') && c.length === 7 ? `#ff${c.slice(1)}` : c);

export function openBuilderNative(s: Pick<Status, 'figure' | 'wins'>, done: () => void, first: Tab = 'body') {
  let f: Fig = parse(s.figure) ?? { ...DEFAULT };
  let tab: Tab = first;
  const champion = (s.wins ?? 0) > 0;
  const years = pieceYears();
  void ownsPiece;

  // Tile pictures: made from the figure's drawing, a few at a time, the screen painted again as they come.
  const pics = new Map<string, string>();
  const queue: [string, string, number, number][] = [];
  let making = false;
  const pic = (k: string, markup: () => string, w: number, h: number): string => {
    const have = pics.get(k);
    if (have !== undefined) return have;
    if (!queue.some((q) => q[0] === k)) queue.push([k, markup(), w, h]);
    void drain();
    return '';
  };
  async function drain() {
    if (making) return;
    making = true;
    let n = 0;
    while (queue.length) {
      const [k, html, w, h] = queue.shift()!;
      pics.set(k, await drawn(k, () => {
        const e = document.createElement('span');
        e.style.cssText = `display:flex;align-items:flex-end;justify-content:center;width:${w}px;height:${h}px;overflow:hidden`;
        e.innerHTML = html;
        const sv = e.firstElementChild as SVGElement | null;
        sv?.setAttribute('width', String(w)); sv?.setAttribute('height', String(h));
        return e;
      }, w, h).catch(() => ''));
      if (++n % 8 === 0) scr.paint();
    }
    making = false;
    scr.paint();
  }

  const cost = () => Object.entries(PRICE).filter(([k]) => { const [sl, v] = k.split(':'); return f[sl as Slot] === Number(v) && !owned(sl as Slot, Number(v)); }).reduce((a, [, p]) => a + p, 0);
  const prizeOn = () => key('outfit', f.outfit) === PRIZE;
  const unearned = () => (['outfit', 'hold', 'glasses', 'bg'] as Slot[]).find((sl) => piece(sl, f[sl]) && !owned(sl, f[sl]));
  const visible = (x: Tab) => x === 'wardrobe' || x === 'persona' || (FACE.has(x) ? faced(f) : x === 'hair' ? options('hair', f).length > 0 && !hairHidden(f) : options(x, f).length > 1);
  const set = (slot: Slot, v: number) => {
    if (f[slot] === v) return;
    f = normalize({ ...f, [slot]: v });
    haptic(6);
    void import('../../ui/sfx').then((m) => m.sfx.pop(Math.floor(Math.random() * 3)));
    scr.paint();
  };

  const host = document.createElement('div');
  host.className = 'screen nui-host';
  document.body.append(host);
  let open = true;
  const shut = () => {
    if (!open) return;
    open = false;
    removeEventListener('popstate', onPop);
    removeEventListener('hashchange', shut);
    scr.gone(); host.remove();
  };
  history.pushState({ ...(history.state ?? {}), builder: 1 }, '');
  const onPop = () => { if (!history.state?.builder) shut(); };
  addEventListener('popstate', onPop);
  addEventListener('hashchange', shut);
  const close = () => { if (history.state?.builder) history.back(); else shut(); };

  const tile = (tp: Taps, L: Look, slot: Slot, v: number): N => {
    const g = normalize({ ...f, [slot]: v });
    const on = f[slot] === v;
    const price = PRICE[key(slot, v)];
    const pc = WARDROBE[key(slot, v)];
    const locked = (key(slot, v) === PRIZE && !champion) || (!!piece(slot, v) && !owned(slot, v));
    const whole = WHOLE.has(slot as Tab);
    const code = encode(g);
    const k = pic(`fb:${whole ? 'w' : 'b'}:${FACE.has(slot as Tab) ? 'f' : ''}:${code}`, () => (whole ? figureSvg(g, { still: true, ride: true })
      : `<svg viewBox="2 2 36 36" xmlns="http://www.w3.org/2000/svg">${bustMarkup(g, 18, FACE.has(slot as Tab))}</svg>`), 72, 76);
    const how = pc ? howText(key(slot, v) === PRIZE ? 'week' : pc.how) : '';
    const name = slot === 'bg' ? (v >= 8 ? label(slot, v) : rt('fb.tab.bg')) : slot === 'pose' ? poseLabel(f, v) : label(slot, v);
    const rc = pc ? RAR[pc.r] ?? L.line : L.line;
    const yr = !locked && pc && years[key(slot, v)] && SEASON_NAME[pc.how] ? `${bt(`ic.${SEASON_NAME[pc.how]}` as BadgeKey)} ${years[key(slot, v)]}` : '';
    return colN({ grow: 1, al: 'c', gap: 3, p: [6, 4, 8, 4], r: 16, bg: on ? alpha(L.accent, 0.12) : L.card, bd: [on ? 2.5 : 1.5, on ? L.accent : pc ? rc : L.line], edge: [3, L.line],
      tap: tp.on(() => { set(slot, v); if (locked && piece(slot, v)) toast(rt('fb.tryOn', { how })); }), label: name },
      pc ? row({ p: [1, 7, 1, 7], r: 99, fit: true, bg: rc }, tx(rt(`fb.r.${pc.r}` as RankKey).toUpperCase(), 9, '#ffffffff', { wt: 900 })) : null,
      colN({ w: 72, h: 76, op: locked ? 0.6 : 1 }, img(k, 72, 76)),
      tx(name, 11.5, L.text, { wt: 800, ta: 'c', ln: 2 }),
      locked && piece(slot, v) ? tx(how, 10, L.muted, { wt: 700, ta: 'c', ln: 2 }) : null,
      yr ? tx(yr, 10, '#ffb8860b', { wt: 800, ta: 'c' }) : null,
      price && !owned(slot, v) ? tx(`✦ ${price}`, 11.5, L.text, { wt: 900 }) : null,
      key(slot, v) === PRIZE ? tx('🏆 #1', 11.5, '#ffb8860b', { wt: 900 }) : null);
  };
  const grid = (cells: N[]) => {
    const rows: N[] = [];
    for (let i = 0; i < cells.length; i += 4) {
      const part = cells.slice(i, i + 4);
      while (part.length < 4) part.push(colN({ grow: 1 }));
      rows.push(row({ gap: 8, al: 'x', k: `g${i}` }, ...part));
    }
    return colN({ gap: 8 }, ...rows);
  };
  const swatches = (tp: Taps, L: Look, slot: 'skin' | 'hairC' | 'headC' | 'outC' | 'bg') => row({ wrap: true, gap: 8, jc: 'c' },
    ...options(slot, f).filter((v) => !piece(slot, v) || owned(slot, v)).map((v) => {
      const [a, b] = SWATCH[slot][v];
      const price = PRICE[key(slot, v)];
      const on = f[slot] === v;
      return colN({ w: 40, h: 40, r: 20, al: 'c', jc: 'c', g: { a: 160, s: [[0, argb(a)], [1, argb(b)]] }, bg: argb(a), bd: [on ? 3 : 1.5, on ? L.accent : L.line],
        tap: tp.on(() => set(slot, v)), label: `${rt('fb.colour')} ${v + 1}` },
        price && !owned(slot, v) ? tx(`✦${price}`, 9.5, '#ffffffff', { wt: 900 }) : null);
    }));

  let rolling = false;
  const surprise = () => {
    if (rolling) return;
    rolling = true;
    [0, 90, 190, 300].forEach((ms, i, all) => setTimeout(() => {
      f = random(f.face);
      void import('../../ui/sfx').then((m) => m.sfx.tick());
      scr.paint();
      if (i === all.length - 1) rolling = false;
    }, ms));
  };
  let wearing = false;
  const wear = async () => {
    if (wearing) return;
    if (prizeOn() && !champion) { toast(rt('fb.prize')); return; }
    if (unearned()) return;
    const c = cost();
    if (c > wallet()) { toast(rt('fb.noLight', { n: c - wallet() })); return; }
    wearing = true;
    try {
      await setFigure(encode(f));
      for (const [k, p] of Object.entries(PRICE)) {
        const [sl, v] = k.split(':');
        if (f[sl as Slot] === Number(v) && !owned(sl as Slot, Number(v))) shopAdd(shopId(sl as Slot, Number(v)), p);
      }
      void import('../../ui/sfx').then((m) => m.sfx.shimmer());
      haptic(20);
      close();
      done();
    } catch (e) { toast((e as Error).message); } finally { wearing = false; }
  };

  const scr = surface('builder', host, async (tp, L) => {
    if (!visible(tab)) tab = 'body';
    const code = encode(f);
    const bg = SWATCH.bg[f.bg];
    const c = cost(), un = unearned();
    const wearLabel = prizeOn() && !champion ? rt('fb.prize') : un ? rt('fb.earn') : c ? rt('fb.buy', { n: c }) : rt('fb.wear');
    const can = !(prizeOn() && !champion) && !un;
    const top = colN({ bg: L.bg, gap: 8, p: [8, 12, 8, 12] },
      row({ gap: 8 },
        colN({ w: 42, h: 42, r: 21, al: 'c', jc: 'c', tap: tp.on(close), label: tt('common.close') }, tx('✕', 20, L.text, { wt: 900 })),
        tx(rt('fb.title'), 20, L.text, { wt: 900, grow: 1, ta: 'c' }),
        row({ p: [6, 12, 6, 12], r: 99, fit: true, bg: L.soft, bd: [1.5, L.line] }, tx(`✦ ${wallet().toLocaleString()}`, 14, L.text, { wt: 900 }))),
      colN({ h: 180, r: 24, al: 'c', jc: 'e', g: { a: 180, s: [[0, argb(bg[0])], [1, argb(bg[1])]] }, bg: argb(bg[0]), clip: true },
        tp.actor('fb-me', code, 138, 180)));
    const kids: N[] = [
      row({ gap: 6, jc: 'c' }, ...[0, 2].map((v) => chip(L, rt(v === 0 ? 'fb.faceOn' : 'fb.faceOff'), tp.on(() => {
        if (f.face === v) return; f = { ...f, face: v }; if (v === 0) tab = 'eyes'; haptic(6); scr.paint();
      }), f.face === v))),
      row({ wrap: true, gap: 6 }, ...TABS.filter(visible).map((x) => row({ p: [5, 11, 5, 11], r: 99, fit: true, bg: x === tab ? L.accent : L.soft, bd: [1.5, x === tab ? L.accent : L.line],
        tap: tp.on(() => { if (tab === x) return; tab = x; haptic(4); scr.paint(); }), label: rt(`fb.tab.${x}` as RankKey) },
        tx(rt(`fb.tab.${x}` as RankKey), 12.5, x === tab ? L.ink : L.text, { wt: 900 }))))];
    if (tab === 'wardrobe') {
      const all = Object.entries(WARDROBE).map(([k, p]) => { const [sl, v] = k.split(':'); return { slot: sl as Slot, v: Number(v), p }; })
        .filter((x) => options(x.slot, f).includes(x.v))
        .sort((a, b) => RARITY.indexOf(a.p.r) - RARITY.indexOf(b.p.r) || Number(owned(b.slot, b.v)) - Number(owned(a.slot, a.v)));
      kids.push(tx(rt('fb.wardrobeSub'), 13, L.muted), grid(all.map((x) => tile(tp, L, x.slot, x.v))));
    } else if (tab === 'persona') {
      const mine = persona();
      kids.push(tx(rt('fb.personaNote'), 13, L.muted), grid(PERSONAS.map((p) => {
        const k = pic(`fb:p:${p}:${code}`, () => figureSvg(f, { still: true, pose: SIGN[p] }), 72, 76);
        return colN({ grow: 1, al: 'c', gap: 3, p: [6, 4, 8, 4], r: 16, bg: p === mine ? alpha(L.accent, 0.12) : L.card, bd: [p === mine ? 2.5 : 1.5, p === mine ? L.accent : L.line], edge: [3, L.line],
          tap: tp.on(() => { setPersona(p); haptic(); scr.paint(); }), label: rt(`fb.persona.${p}` as RankKey) },
          img(k, 72, 76) ?? colN({ w: 72, h: 76 }),
          tx(rt(`fb.persona.${p}` as RankKey), 12, L.text, { wt: 900, ta: 'c' }),
          tx(rt(`fb.personaHow.${p}` as RankKey), 10.5, L.muted, { ta: 'c', ln: 3 }));
      })));
    } else if (tab === 'skin' || tab === 'bg') kids.push(swatches(tp, L, tab));
    else {
      const col = COLOUR[tab];
      if (col && (tab !== 'head' || (f.head !== 0 && f.head < 8)) && (tab !== 'beard' || f.beard !== 0)) kids.push(swatches(tp, L, col));
      kids.push(grid(options(tab, f).filter((v) => !piece(tab as Slot, v) || owned(tab as Slot, v)).map((v) => tile(tp, L, tab as Slot, v))));
      if (tab === 'hold' && f.hold === 3) kids.push(tx(rt('fb.standNote'), 13, L.muted));
    }
    if (s.figure) kids.push(colN({ self: 'c', p: [10, 0, 0, 0], tap: tp.on(async () => { try { await setFigure(null); close(); done(); } catch (e) { toast((e as Error).message); } }) },
      tx(rt('fb.classic'), 13, L.muted, { wt: 800 })));
    const dock = row({ gap: 10, p: [10, 14, 14, 14], bg: L.bg },
      chip(L, `🎲 ${rt('fb.random')}`, tp.on(surprise)),
      row({ grow: 1, h: 50, r: 16, jc: 'c', al: 'c', bg: can ? '#ff4caf2a' : L.soft, edge: [4, can ? '#ff3a8a20' : L.line], op: can ? 1 : 0.6, tap: tp.on(() => void wear()), label: wearLabel },
        tx(wearLabel, 16, can ? '#ffffffff' : L.text, { wt: 900 })));
    return { top, body: colN({ p: [6, 12, 20, 12], gap: 12 }, ...kids), dock };
  }, ['theme-changed']);
}
