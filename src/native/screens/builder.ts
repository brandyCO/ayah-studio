// The character builder on the phone (ui/figureBuilder.ts is the web's; docs/native.md): the kit's own screen built
// from the figure's parts. The user's character large on top (stood by the Stage, so it lives and breathes), Face on /
// off, the part tabs, tiles drawn with each part on (made from the figure's own drawing, a few at a time), colour
// swatches, the wardrobe of earned pieces, personalities, Surprise me and Wear it. Light parts are bought on Wear it.
import { art, colN, row, type N, safe } from '../nativeUi';
import { coverBelow, pageOver, surface, img, tx, iconArt, mix, type Taps, type Look } from './base';
import { cssBox, cssText } from '../tokens';
import { rt, type RankKey } from '../../i18n/ranks';
import { t as tt } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { bt, type BadgeKey } from '../../i18n/badges';
import { shopAdd, wallet } from '../../data/garden';
import { setFigure, type Status } from '../../together/ranks';
import { DEFAULT, PRICE, PRIZE, SWATCH, WARDROBE, DEVOTED_SETS, setShown, bustMarkup, wearing as wearPiece, encode, faced, figureSvg, type Xp, hairHidden, normalize, options, parse, random, type Fig, type Slot } from '../../ui/figure';
import { COLOUR, FACE, RARITY, SEASON_NAME, SIGN, TABS, WHOLE, key, label, owned, personaHow, personaName, piece, poseLabel, shopId, type Tab } from '../../ui/figureBuilder';
import { hijriDate } from '../../data/hijri';
import { askDevoted, devotedArt, devotedLock, devotedTag, DV_EDGE, DV_VIOLET } from './devotedTag';
import { devotedShown, isDevoted } from '../../data/devoted';
import { dvt } from '../../i18n/devoted';
import { howText } from '../../ui/howText';
import { ownsPiece, pieceYears } from '../../data/wardrobe';
import { PERSONAS, isDevotedPersona, persona, restFace, setPersona, type Persona } from '../../data/persona';
import { haptic, toast } from '../../ui/dom';

const RAR: Record<string, string> = { cute: '#ffff7eb6', rare: '#ff3d8bfd', epic: '#ff8b5cf6', legendary: '#ffe6a100', mythic: '#ffe0458f' };
// The web's `dialog.fb` colours: a dark room of its own whatever the theme.
const BG = '#ff0e1420', CARD = '#ff172033', CARD2 = '#ff1d2940', EDGE = '#ff0a0f19', FG = '#ffeef2fa', MUTED = '#ff9aa6bd', GOLD = '#ffffc533', GOLDE = '#ffb8860b';
const RAR2: Record<string, string> = { cute: '#ffc25a86', rare: '#ff2a6cc4', epic: '#ff6d3fd0', legendary: '#ffc4860f', mythic: '#ff8a3fd6' };
/** `.fb .chip` / `.chip.on`: dark chips, the one picked gold with its edge. */
const fbChip = (tp: Taps, label: string, tap: () => void, on: boolean, pre: string | null = null): N => {
  return colN({ p: [8, 13, 8, 13], r: 99, fit: true, minH: 36, al: 'c', jc: 'c', bg: on ? GOLD : CARD2, edge: [3, on ? GOLDE : EDGE], tap: tp.on(tap), label },
    row({ gap: 6, al: 'c', fit: true }, pre ? img(pre, 18) : null, tx(label, cssText('button.chip').z ?? 14, on ? '#ff2a1c00' : FG, { wt: 800 })));
};
type Pose = NonNullable<Parameters<typeof figureSvg>[1]>['pose'];
const alpha8 = (c: string, a: number) => `#${Math.round(a * 255).toString(16).padStart(2, '0')}${c.slice(3)}`;
const argb = (c: string) => (c.startsWith('#') && c.length === 7 ? `#ff${c.slice(1)}` : c);

export function openBuilderNative(s: Pick<Status, 'figure' | 'wins'>, done: () => void, first: Tab = 'body', tryOn?: string) {
  let f: Fig = parse(s.figure) ?? { ...DEFAULT };
  if (tryOn) f = wearPiece(f, tryOn);
  let tab: Tab = first;
  /** A locked Devoted personality being tried on the big character (never kept). */
  let tryP: Persona | null = null;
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
    queueMicrotask(drain);
    return '';
  };
  // Each tile's drawing goes straight onto a canvas (no whole-box picture), three at a time; one that failed is asked again.
  const svgEl = (html: string) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild as SVGSVGElement; };
  const tries = new Map<string, number>();
  let running = 0, dirty = 0;
  function drain() {
    while (running < 3 && queue.length) {
      const [k, html, w, h] = queue.shift()!;
      running++;
      void art(k, svgEl(html), w, h, '#ff000000').catch(() => '').then((got) => {
        if (got) pics.set(k, got);
        else { const n = (tries.get(k) ?? 0) + 1; tries.set(k, n); if (n >= 3) pics.set(k, ''); }
        running--;
        if (++dirty % 6 === 0 || (!queue.length && !running)) scr.paint();
        drain();
      });
    }
  }
  /** The big character: the look exactly as it will be worn (pet, mount and the personality's own move included), drawn
   *  at once. A live Stage actor had to be rebuilt for every pick (seconds on a slow phone, the old one left behind). */
  let lastPrev = '';
  // Previews kept by look: a pick shows its own at once when it was drawn before (or ahead, below); otherwise the tile's
  // picture of that look stands in for the moment it takes (Marwan 2026-12-07: outfits must snap like Duolingo).
  const prevs = new Map<string, string>(), making2 = new Set<string>();
  const prevKey = (g: Fig, pose: Pose, w: number, h: number) => `fb:prev:${encode(g)}:${pose ?? restFace()}:${w}x${h}`;
  const drawPrev = (g: Fig, pose: Pose, w: number, h: number, after?: () => void) => {
    const k = prevKey(g, pose, w, h);
    if (prevs.has(k) || making2.has(k)) return;
    making2.add(k);
    void art(k, svgEl(figureSvg(g, { still: true, ride: true, plain: true, ...(pose !== undefined ? { pose } : restFace() ? { xp: restFace() as Xp } : {}) })), w, h, '#ff000000').catch(() => '').then((got) => {
      making2.delete(k);
      if (got) prevs.set(k, got);
      after?.();
    });
  };
  const preview = (g: Fig, pose: Pose, w: number, h: number): string => {
    const k = prevKey(g, pose, w, h);
    const have = prevs.get(k);
    if (have) return have;
    drawPrev(g, pose, w, h, () => { if (open) scr.paint(); });
    return '';
  };
  // While the builder rests, the looks one tap away on this tab are drawn ahead, one at a time.
  let ahead: (Fig | [Fig, Pose])[] = [], aheadOn = false;
  const drawAhead = (w: number, h: number) => {
    if (aheadOn || !open) return;
    if (queue.length || running) { aheadOn = true; setTimeout(() => { aheadOn = false; drawAhead(w, h); }, 250); return; }
    const x = ahead.shift();
    if (!x) return;
    const [g, pose] = Array.isArray(x) ? x : [x, undefined];
    aheadOn = true;
    setTimeout(() => drawPrev(g, pose, w, h, () => { aheadOn = false; drawAhead(w, h); }), 120);
  };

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
  const uncover = coverBelow(), barBack = pageOver();
  let open = true;
  const shut = () => {
    if (!open) return;
    open = false;
    removeEventListener('popstate', onPop);
    removeEventListener('hashchange', shut);
    scr.gone(); host.remove(); uncover(); barBack();
  };
  history.pushState({ ...(history.state ?? {}), builder: 1 }, '');
  const onPop = () => { if (!history.state?.builder) shut(); };
  addEventListener('popstate', onPop);
  addEventListener('hashchange', shut);
  const close = () => { if (history.state?.builder) history.back(); else shut(); };

  let lockK = '';
  let dvArt: Awaited<ReturnType<typeof devotedArt>> | null = null;
  const tile = (tp: Taps, L: Look, slot: Slot, v: number): N => {
    const g = normalize({ ...f, [slot]: v });
    const on = f[slot] === v;
    const price = PRICE[key(slot, v)];
    const pc = WARDROBE[key(slot, v)];
    const locked = (key(slot, v) === PRIZE && !champion) || (!!piece(slot, v) && !owned(slot, v));
    const whole = WHOLE.has(slot as Tab);
    const code = encode(g);
    const k = pic(`fb:${whole ? 'w' : 'b'}:${FACE.has(slot as Tab) ? 'f' : ''}:${code}`, () => (whole ? figureSvg(g, { still: true, ride: true, plain: true })
      : `<svg viewBox="2 2 36 36" xmlns="http://www.w3.org/2000/svg">${bustMarkup(g, 18, FACE.has(slot as Tab))}</svg>`), 72, 76);
    const how = pc ? howText(key(slot, v) === PRIZE ? 'week' : pc.how, key(slot, v)) : '';
    const name = slot === 'bg' ? (v >= 8 ? label(slot, v) : rt('fb.tab.bg')) : slot === 'pose' ? poseLabel(f, v) : label(slot, v);
    const rc = pc ? RAR[pc.r] ?? L.line : L.line;
    // A Devoted monthly look: the Devoted tag instead of the rarity, a violet card, and a tap on a locked one tries it on
    // and then asks (owner 2026-12-13: shown in full colour, locked, tagged Devoted).
    const dv = pc?.how === 'devoted' && dvArt;
    const yr = !locked && pc && years[key(slot, v)] && SEASON_NAME[pc.how] ? `${bt(`ic.${SEASON_NAME[pc.how]}` as BadgeKey)} ${years[key(slot, v)]}` : '';
    // `.fb-tile`: a dark card with its edge, rarity-tinted when it is a piece; the one worn ringed in gold.
    const top0 = dv ? mix(DV_VIOLET, CARD2, 0.3) : pc ? mix(rc, CARD2, 0.22) : CARD2;
    return colN({ grow: 1, al: 'c', gap: 4, p: [8, 6, 8, 6], r: 18, bg: CARD, g: { a: 180, s: [[0, top0], [1, CARD]] }, edge: [4, pc ? mix(RAR2[pc.r] ?? EDGE, EDGE, 0.55) : EDGE],
      bd: on ? [3, GOLD] : pc ? [2, alpha8(rc, 0.45)] : undefined, op: 1,
      tap: tp.on(() => { set(slot, v); if (dv && locked && !isDevoted()) window.setTimeout(() => askDevoted(name, { k, w: 72, h: 76 }), 1100); }), label: name }, // how to earn a locked piece is on its card
      // The rarity on its own line above the picture; what it costs or needs under the name, inside the card (Marwan
      // 2026-12-07: prices stuck out past the card's edge): ✦ price to buy, a lock and how to earn it, ✓ Yours once owned.
      row({ h: 18, jc: 'c', al: 'c', gap: 4 },
        dv ? devotedTag(dv, true) : pc ? row({ p: [1, 7, 1, 7], r: 99, fit: true, bg: rc, edge: [2, RAR2[pc.r] ?? EDGE] }, tx(rt(`fb.r.${pc.r}` as RankKey), 10, '#ff1d1230', { wt: 900, ln: 1 })) : null,
        key(slot, v) === PRIZE ? row({ p: [1, 6, 1, 6], r: 99, fit: true, bg: '#fff2c14e' }, tx('🏆', 11, '#ff2a1c00', { wt: 900, ln: 1 })) : null),
      colN({ w: 72, h: 76, op: locked && !dv ? (pc ? 0.88 : 0.55) : 1 }, img(k, 72, 76),
        locked && dv && !isDevoted() ? devotedLock(dv) : locked ? colN({ abs: [null, -2, 0, null], w: 26, h: 26, r: 13, bg: '#ff1d2433', bd: [2, alpha8(pc ? rc : MUTED, 0.9)], al: 'c', jc: 'c' }, img(lockK, 14)) : null),
      colN({ h: 32, pw: 1, jc: 'c' }, tx(name, 13, on ? FG : MUTED, { wt: 800, ta: 'c', ln: 2, lh: 15.6 })),
      price && !owned(slot, v) && !locked
        ? row({ p: [3, 10, 3, 10], r: 99, fit: true, bg: '#33ffc83d', bd: [1.5, '#99ffc83d'] }, tx(`✦ ${price}`, 12.5, GOLD, { wt: 900, ln: 1 }))
        : (price || pc) && !locked ? tx(`✓ ${rt('rk.owned')}`, 11.5, '#ff58cc02', { wt: 900, ta: 'c', ln: 1 }) : null,
      locked && piece(slot, v) ? tx(how, 10.5, pc ? rc : MUTED, { wt: 800, ta: 'c', ln: 2 }) : null,
      yr ? row({ p: [1, 6, 1, 6], r: 6, fit: true, bg: '#fffff3cf', bd: [1.5, '#ffe0b44a'] }, tx(yr, 10.5, '#ff8a6414', { wt: 900 })) : null);
  };
  const grid = (cells: N[], cols = 3) => {
    const rows: N[] = [];
    for (let i = 0; i < cells.length; i += cols) {
      const part = cells.slice(i, i + cols);
      while (part.length < cols) part.push(colN({ grow: 1 }));
      rows.push(row({ gap: 10, al: 'x', k: `g${i}` }, ...part));
    }
    return colN({ gap: 10 }, ...rows);
  };
  const swatches = (tp: Taps, _L: Look, slot: 'skin' | 'hairC' | 'headC' | 'outC' | 'bg') => row({ wrap: true, gap: 10 },
    ...options(slot, f).filter((v) => !piece(slot, v) || owned(slot, v)).map((v) => {
      const [a, b] = SWATCH[slot][v];
      const price = PRICE[key(slot, v)];
      const on = f[slot] === v;
      // `.fb-sw`: two colours split on the diagonal, gold ring when picked, the price as a gold pill.
      return colN({ w: on ? 54 : 44, h: on ? 54 : 44, r: 27, p: on ? [2, 2, 2, 2] : [0, 0, 0, 0], bd: on ? [3, GOLD] : undefined, al: 'c', jc: 'c', tap: tp.on(() => set(slot, v)), label: `${rt('fb.colour')} ${v + 1}` },
        colN({ w: 44, h: 44, r: 22, edge: [3, EDGE], bd: [2, '#1fffffff'], g: { a: 135, s: [[0, argb(a)], [0.55, argb(a)], [0.56, argb(b)], [1, argb(b)]] }, bg: argb(a) }),
        price && !owned(slot, v) ? row({ abs: [-6, -10, null, null], p: [1, 6, 1, 6], r: 99, fit: true, bg: GOLD }, tx(String(price), 11, '#ff2a1c00', { wt: 900 })) : null);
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
    const diceK = await iconArt('dice', 18, FG);
    lockK = await iconArt('lock', 14, '#ffffffff');
    const code = encode(f);
    const bg = SWATCH.bg[f.bg];
    const c = cost(), un = unearned();
    const wearLabel = prizeOn() && !champion ? rt('fb.prize') : un ? rt('fb.earn') : c ? rt('fb.buy', { n: c }) : rt('fb.wear');
    const can = !(prizeOn() && !champion) && !un;
    const stH = Math.min(Math.round(innerHeight * 0.36), 300);
    const pw = Math.min(innerWidth - 40, Math.round((stH - 10) * 0.77 * (f.pose === 1 ? 1.35 : 1)));
    const pose = tab === 'persona' ? SIGN[tryP ?? persona()] : undefined;
    const dvA = await devotedArt();
    dvArt = dvA;
    const own = preview(f, pose, pw, stH - 10);
    // Not drawn yet: the tile's own picture of this look (whole-figure tabs), else the look before, until it comes.
    const stand = own || pics.get(`fb:w::${code}`) || lastPrev;
    const prevK = stand;
    if (tab === 'wardrobe') {
      // Every wardrobe piece one tap away is drawn ahead too, so trying them on snaps (Marwan 2026-12-07).
      ahead = Object.keys(WARDROBE).map((k) => k.split(':')).filter(([sl, v]) => options(sl as Slot, f).includes(Number(v)) && f[sl as Slot] !== Number(v))
        .map(([sl, v]) => normalize({ ...f, [sl]: Number(v) }));
      queueMicrotask(() => drawAhead(pw, stH - 10));
    } else if (tab !== 'persona') {
      let opts: number[] = [];
      try { opts = options(tab as Slot, f); } catch { /* a tab without options */ }
      ahead = opts.filter((v) => v !== f[tab as Slot]).slice(0, 16).map((v) => normalize({ ...f, [tab]: v }));
      queueMicrotask(() => drawAhead(pw, stH - 10));
    } else {
      ahead = PERSONAS.filter((p) => p !== persona()).map((p) => [f, SIGN[p]] as [Fig, Pose]);
      queueMicrotask(() => drawAhead(pw, stH - 10));
    }
    const top = colN({ bg: BG, gap: 0, p: [0, 0, 0, 0] },
      row({ gap: 8, p: [8, 12, 8, 12] },
        colN({ w: 44, h: 44, r: 22, al: 'c', jc: 'c', tap: tp.on(close), label: tt('common.close') }, tx('✕', 20, FG, { wt: 400 })),
        tx(rt('fb.title'), 19, FG, { wt: 900, grow: 1 }),
        row({ p: [6, 12, 6, 12], r: 99, fit: true, bg: '#1fffc533' }, tx(`✦ ${wallet().toLocaleString()}`, 15, GOLD, { wt: 900 }))),
      // `.fb-stage`: the character on its background, a radial light from the top left, a dark edge under it.
      colN({ p: [0, 16, 6, 16] }, colN({ h: stH, r: 26, al: 'c', jc: 'e', g: { a: 160, s: [[0, argb(bg[0])], [1, argb(bg[1])]] }, bg: argb(bg[0]), edge: [6, EDGE], clip: true } as Partial<N>,
        colN({ abs: [null, 0, 0, 0], h: 6, bg: '#2e000000' }),
        // Each new look lands with a hop (squash, jump, wobble from the feet) and a pop (Marwan 2026-12-05: try-ons
        // like Duolingo, not a colour swap).
        prevK ? colN({ k: `try:${code}:${pose ?? ''}`, anim: 'tryon', w: pw, h: stH - 10 }, img(prevK, pw, stH - 10, { anim: 'bob' })) : colN({ w: pw, h: stH - 10 }))));
    if (own) lastPrev = own;
    const kids: N[] = [
      row({ gap: 8, jc: 'c', p: [12, 0, 0, 0] }, ...[0, 2].map((v) => fbChip(tp, rt(v === 0 ? 'fb.faceOn' : 'fb.faceOff'), () => {
        if (f.face === v) return; f = { ...f, face: v }; if (v === 0) tab = 'eyes'; haptic(6); scr.paint();
      }, f.face === v))),
      // `.fb-tabs`: one row scrolling sideways.
      row({ id: 'hs:fb-tabs', hs: true, gap: 6, p: [12, 0, 6, 0] } as Partial<N>, ...TABS.filter(visible).map((x) => fbChip(tp, rt(`fb.tab.${x}` as RankKey), () => {
        if (tab === x) return; tab = x; haptic(4); scr.paint();
      }, x === tab)))];
    if (tab === 'wardrobe') {
      const all = Object.entries(WARDROBE).map(([k, p]) => { const [sl, v] = k.split(':'); return { slot: sl as Slot, v: Number(v), p }; })
        .filter((x) => options(x.slot, f).includes(x.v) && (x.p.how === 'devoted' ? devotedShown() && setShown(`${x.slot}:${x.v}`) : x.p.how !== 'month' || setShown(`${x.slot}:${x.v}`) || owned(x.slot, x.v)))
        .sort((a, b) => RARITY.indexOf(a.p.r) - RARITY.indexOf(b.p.r) || Number(owned(b.slot, b.v)) - Number(owned(a.slot, a.v)));
      // This month's Devoted look first, under its own heading with the tag (owner 2026-12-13).
      const month = DEVOTED_SETS[hijriDate(new Date())?.month ?? 0] ?? [];
      const now = all.filter((x) => month.includes(`${x.slot}:${x.v}`));
      if (now.length && dvArt) kids.push(row({ gap: 8, al: 'c' }, devotedTag(dvArt), tx(dvt('dv.monthNow'), 15, FG, { wt: 900 })), grid(now.map((x) => tile(tp, L, x.slot, x.v))));
      kids.push(tx(rt('fb.wardrobeSub'), 14, MUTED, { wt: 400 }), grid(all.filter((x) => !now.includes(x)).map((x) => tile(tp, L, x.slot, x.v))));
    } else if (tab === 'persona') {
      const mine = persona(), dv = isDevoted();
      const ptile = (p: Persona) => {
        const k = pic(`fb:p:${p}:${code}`, () => figureSvg(f, { still: true, pose: SIGN[p] }), 72, 76);
        const isDv = isDevotedPersona(p), locked = isDv && !dv;
        return colN({ grow: 1, al: 'c', gap: 4, p: [8, 6, 8, 6], r: 18, bg: CARD, g: { a: 180, s: [[0, isDv ? mix(DV_VIOLET, CARD2, 0.25) : CARD2], [1, CARD]] }, edge: [4, isDv ? mix(DV_EDGE, EDGE, 0.5) : EDGE],
          bd: p === mine ? [3, GOLD] : isDv ? [2, alpha8(DV_VIOLET, 0.55)] : undefined,
          tap: tp.on(() => {
            if (locked) {
              // Tried on the big character (its move, its face), then the way to Devoted; nothing is kept.
              tryP = p; haptic(8); scr.paint();
              window.setTimeout(() => askDevoted(personaName(p), k ? { k, w: 96, h: 101 } : undefined, () => { tryP = null; if (open) scr.paint(); }), 1100);
              return;
            }
            if (p === persona()) return;
            // Set at once, everywhere the character acts; said with a chime, a tick and the preview acting it out.
            setPersona(p); tryP = null; try { sessionStorage.setItem('personaShow', p); } catch { /* ignore */ }
            // No note pop-up (Marwan 2026-12-07: it dimmed the builder and held its scrolling until a tap): the gold
            // tick, the chime and the preview acting it out say it.
            haptic(12); void import('../../ui/sfx').then((m) => m.sfx.shimmer());
            scr.paint();
          }), label: `${personaName(p)}${isDv ? ` · ${dvt('dv.tag')}` : ''}` },
          p === mine ? row({ abs: [6, 6, null, null], w: 24, h: 24, r: 12, bg: GOLD, edge: [2, GOLDE], al: 'c', jc: 'c' }, tx('✓', 14, '#ff2a1c00', { wt: 900, ln: 1 })) : null,
          isDv ? row({ h: 18, jc: 'c', al: 'c' }, devotedTag(dvA, true)) : null,
          colN({ w: 72, h: 76 }, img(k, 72, 76), locked ? devotedLock(dvA) : null),
          tx(personaName(p), 13, p === mine ? FG : MUTED, { wt: 800, ta: 'c' }),
          tx(personaHow(p), 12, MUTED, { wt: 700, ta: 'c', ln: 3 }));
      };
      kids.push(tx(rt('fb.personaNote'), 14, MUTED, { wt: 400 }), grid(PERSONAS.filter((p) => !isDevotedPersona(p)).map(ptile), 2),
        ...(devotedShown() ? [tx(dvt('dv.personaNote'), 14, MUTED, { wt: 400 }), grid(PERSONAS.filter(isDevotedPersona).map(ptile), 2)] : []));
    } else if (tab === 'skin' || tab === 'bg') kids.push(swatches(tp, L, tab));
    else {
      const col = COLOUR[tab];
      if (col && (tab !== 'head' || (f.head !== 0 && f.head < 8)) && (tab !== 'beard' || f.beard !== 0)) kids.push(swatches(tp, L, col));
      kids.push(grid(options(tab, f).filter((v) => !piece(tab as Slot, v) || owned(tab as Slot, v)).map((v) => tile(tp, L, tab as Slot, v))));
      if (tab === 'hold' && f.hold === 3) kids.push(tx(rt('fb.standNote'), 14, MUTED, { wt: 400 }));
    }
    if (s.figure) kids.push(colN({ self: 'c', p: [10, 0, 0, 0], tap: tp.on(async () => { try { await setFigure(null); close(); done(); } catch (e) { toast((e as Error).message); } }) },
      tx(rt('fb.classic'), 13, MUTED, { wt: 400 })));
    const bB = cssBox('button:primary brand-btn'), bT = cssText('button:primary brand-btn');
    const dock = row({ gap: 10, p: [8, 16, 12 + safe().b, 16], bg: BG },
      fbChip(tp, rt('fb.random'), surprise, false, diceK),
      colN({ grow: 1, minH: 48, p: [10, 14, 10, 14], r: 16, jc: 'c', al: 'c', ...bB, op: can ? 1 : 0.6, tap: tp.on(() => void wear()), label: wearLabel },
        tx(wearLabel, bT.z ?? 16, bT.c ?? '#ffffffff', { wt: 900, f: bT.f })));
    return { top, body: colN({ p: [0, 16, 12, 16], gap: 12 }, ...kids), dock, bg: BG };
  }, ['theme-changed']);
}
