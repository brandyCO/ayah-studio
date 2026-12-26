// The living costumes on the phone's own screens (owner 2026-12-26: "displayed properly in the app in a way that makes
// people want to buy them or want to get them. Putting them in the wardrobe, I don't know"):
//   #/me/costume   its stage: one costume large on its own wall, playing (the phone plays its film, src/native/suit.ts),
//                  its little story in one line, how to get it (Light or a goal), every other costume as a still below
//   #/me/costumes  all of them: owned ones with a tick, the rest in full colour with how they come
// Getting one plays its moment on the same page: its wall fills the screen and the costume plays its opening.
// Only ONE costume ever plays at a time (slow phones; the player's test): everything else is its still picture.
// Wearing, trying on and what others see wait for the owner's answer on whose character wears it.
import { colN, row, type N } from '../nativeUi';
import { Taps, alpha, bar, iconArt, iconBtn, imageArt, img, lightStarK, mix, surface, tx, type Built, type Look, type Screen } from './base';
import { showSuit, type SuitShown } from '../suit';
import { stageOn } from '../stage';
import { GROUPS, canAfford, costumeById, costumeOwned, costumesShown, earnState, getCostume, stillUrl, suitUrl, type Costume, type CostumeGroup } from '../../data/costumes';
import { wallet } from '../../data/garden';
import { cst, type CostumeKey } from '../../i18n/costumes';
import { haptic } from '../../ui/dom';

const RAR: Record<Costume['rarity'], [string, string]> = { rare: ['#ff1cb0f6', '#ff1899d6'], epic: ['#ffce82ff', '#ffa568cc'], legendary: ['#ffff9600', '#ffe07800'] };
const GOLD = '#ffffc800', GOLD_EDGE = '#ffe0a800', GREEN = '#ff58cc02', GREEN_EDGE = '#ff46a302';
const argb = (hex: string) => `#ff${hex.slice(1)}`;
/** A wall dark enough for white text (the astronomer's night). */
const darkWall = (hex: string) => { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return 0.2126 * r + 0.7152 * g + 0.0722 * b < 128; };
const num = (n: number) => new Intl.NumberFormat('en').format(n);
const name = (x: Costume) => cst(`cs.n.${x.id}` as CostumeKey);
const story = (x: Costume) => cst(`cs.s.${x.id}` as CostumeKey);
const RANK: Record<Costume['rarity'], number> = { legendary: 0, epic: 1, rare: 2 };
/** Group by group, then the rarest first: the order of the collection and of the strip under the stage. */
const ordered = () => costumesShown().slice().sort((a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group) || RANK[a.rarity] - RANK[b.rarity]);
const earnText = (x: Costume) => (x.earn ? cst(`cs.e.${x.earn.fam}` as CostumeKey, { n: x.earn.n }) : '');

// The costume on the stage, kept for the session (a tap anywhere opens the stage on that costume).
const AT = 'costumeAt';
export function openCostume(id: string) { try { sessionStorage.setItem(AT, id); } catch { /* ignore */ } location.hash = '#/me/costume'; }
const current = (): Costume => { let id = ''; try { id = sessionStorage.getItem(AT) ?? ''; } catch { /* ignore */ } return costumeById(id) ?? ordered()[0]; };

const pill = (s: string, bg: string, c = '#ffffffff', o: Partial<N> = {}) => row({ p: [4, 10, 4, 10], r: 99, fit: true, bg, ...o }, tx(s, 12, c, { wt: 900, ls: 0.6 }));
const rarPill = (x: Costume, o: Partial<N> = {}) => pill(`★ ${cst(`cs.r.${x.rarity}` as CostumeKey).toUpperCase()}`, RAR[x.rarity][0], '#ffffffff', { edge: [3, RAR[x.rarity][1]], ...o });
const lightTag = (starK: string, n: number, c: string, z = 14) => row({ gap: 4, fit: true }, img(starK, z + 2), tx(num(n), z, c, { wt: 900 }));
/** Chunky button (Duolingo's: flat face, darker bottom edge). */
const btn = (label: N, tap: string | undefined, bg: string, edge: string, o: Partial<N> = {}) =>
  row({ minH: 52, r: 16, jc: 'c', p: [12, 16, 12, 16], bg, edge: [5, edge], tap, ...o }, label);

/** The page's own top: back, the title, the Light to spend (a plain chip: nothing opens over a playing costume). */
async function top(tp: Taps, L: Look, title: string): Promise<N> {
  const [backK, starK] = await Promise.all([iconArt('back', 24, L.text), lightStarK(18)]);
  return row({ p: [10, 12, 8, 12], gap: 6, bg: L.bg },
    iconBtn(backK, tp.on(() => { haptic(6); if (history.length > 1) history.back(); else location.hash = '#/me'; }), cst('cs.back')),
    tx(title, 19, L.text, { wt: 800, grow: 1, ln: 1 }),
    row({ gap: 5, p: [6, 12, 6, 10], r: 99, fit: true, bg: L.card, bd: [2, L.line] }, img(starK, 18), tx(num(wallet()), 15, '#ffffb800', { wt: 900 })));
}

// —— #/me/costumes: all of them ——
let filter: CostumeGroup | 'all' = 'all';
async function collection(tp: Taps, L: Look): Promise<Built> {
  const list = ordered(), mine = list.filter(costumeOwned).length;
  const W = Math.min(innerWidth, 560), cw = Math.floor((W - 32 - 12) / 2);
  const [head, starK, lockK, stills] = await Promise.all([top(tp, L, cst('cs.title')), lightStarK(14), iconArt('lock', 14, '#ffffffff'),
    Promise.all(list.map((x) => imageArt(stillUrl(x), cw, cw)))]);
  const pic = new Map(list.map((x, i) => [x.id, stills[i]]));
  const ring = colN({ w: 64, h: 64, al: 'c', jc: 'c', ring: [list.length ? mine / list.length : 0, 7, L.line, '#ff3dd1ad'] }, tx(String(mine), 22, L.text, { wt: 900 }));
  const summary = row({ gap: 14, p: [14, 16, 14, 16], r: 20, bg: L.card, bd: [2, L.line], edge: [4, L.line] }, ring,
    colN({ grow: 1, gap: 2 }, tx(cst('cs.count', { n: mine, m: list.length }), 18, L.text, { wt: 900 }), tx(cst('cs.forever'), 13, L.muted, { wt: 700 })));
  const chips = row({ gap: 8, hs: true, id: 'cs-chips' }, ...(['all', ...GROUPS] as const).map((g) => {
    const on = filter === g, of = g === 'all' ? list : list.filter((x) => x.group === g);
    const label = g === 'all' ? cst('cs.all') : `${cst(`cs.g.${g}` as CostumeKey)} ${of.filter(costumeOwned).length}/${of.length}`;
    return row({ k: `f-${g}`, p: [8, 14, 8, 14], r: 99, fit: true, bg: on ? mix('#ff3dd1ad', L.card, 0.2) : L.card, bd: [2, on ? '#ff3dd1ad' : L.line],
      tap: tp.on(() => { haptic(5); filter = g; scr?.paint(); }), label }, tx(label, 14, on ? mix('#ff3dd1ad', L.text, 0.35) : L.text, { wt: 800 }));
  }));
  const cardOf = (x: Costume): N => {
    const own = costumeOwned(x), e = earnState(x);
    const how: N = own ? tx(`✓ ${cst('cs.yours')}`, 12.5, GREEN, { wt: 900 })
      : e?.done ? tx(cst('cs.claim'), 12.5, GREEN, { wt: 900, ln: 2 })
      : x.light !== null ? row({ gap: 6, wrap: true }, lightTag(starK, x.light, L.dark ? '#ffffb800' : '#ffc27a00', 12.5), x.earn ? tx(cst('cs.orEarn'), 12.5, L.muted, { wt: 800 }) : null)
      : tx(earnText(x), 12.5, L.muted, { wt: 800, ln: 2 });
    return colN({ k: x.id, w: cw, r: 20, clip: true, bg: L.card, bd: [2, own ? GREEN : L.line], edge: [4, own ? GREEN_EDGE : L.line], tap: tp.on(() => { haptic(6); openCostume(x.id); }), label: name(x) },
      colN({ w: cw, h: cw, bg: argb(x.paper) }, img(pic.get(x.id) ?? '', cw, cw),
        rarPill(x, { abs: [8, null, null, 8] }),
        own ? colN({ abs: [null, 8, 8, null], w: 30, h: 30, r: 15, al: 'c', jc: 'c', bg: GREEN, bd: [3, '#ffffffff'] }, tx('✓', 16, '#ffffffff', { wt: 900 }))
          : colN({ abs: [null, 8, 8, null], w: 28, h: 28, r: 14, al: 'c', jc: 'c', bg: '#99000000' }, img(lockK, 14))),
      colN({ p: [8, 10, 10, 10], gap: 3 }, tx(name(x), 15, L.text, { wt: 900, ln: 1 }), how));
  };
  const grid = (xs: Costume[]) => {
    const rows: N[] = [];
    for (let i = 0; i < xs.length; i += 2) rows.push(row({ gap: 12, al: 's' }, cardOf(xs[i]), xs[i + 1] ? cardOf(xs[i + 1]) : colN({ w: cw })));
    return colN({ gap: 12 }, ...rows);
  };
  const groups = (filter === 'all' ? GROUPS : [filter]).map((g) => {
    const xs = list.filter((x) => x.group === g);
    if (!xs.length) return null;
    return colN({ k: `g-${g}`, gap: 10 }, row({ gap: 8 }, tx(cst(`cs.g.${g}` as CostumeKey), 19, L.text, { wt: 900, grow: 1 }),
      tx(`${xs.filter(costumeOwned).length}/${xs.length}`, 14, L.muted, { wt: 800 })), grid(xs));
  });
  return { top: head, body: colN({ gap: 16, p: [6, 16, 48, 16] }, summary, chips, ...groups) };
}

// —— #/me/costume: one on its stage ——
let moment = false, confirm = false;
async function stage(tp: Taps, L: Look): Promise<Built> {
  const x = current(), list = ordered();
  const W = Math.min(innerWidth, 560) - 32;
  if (moment) return momentView(tp, L, x, W);
  const own = costumeOwned(x), e = earnState(x), have = wallet();
  const [head, starK, starW, thumbs, stillK] = await Promise.all([top(tp, L, cst('cs.title')), lightStarK(18), lightStarK(16),
    Promise.all(list.map((y) => imageArt(stillUrl(y), 72, 72))), imageArt(stillUrl(x), W, W)]);
  const wall = argb(x.paper);
  // The wall: a strip for its rarity on top, then the square the phone plays the costume in (its own colour all round,
  // so the two read as one wall). The still is under it until the film covers it, from the same moment.
  const stageBox = colN({ k: `st-${x.id}`, r: 28, clip: true, bg: wall, edge: [6, mix(wall, '#ff000000', 0.8)], tap: tp.on(() => { haptic(6); replay(); }), label: cst('cs.tapPlay') },
    row({ h: 46, p: [12, 14, 0, 14], gap: 8 }, rarPill(x), colN({ grow: 1 }),
      own ? pill(`✓ ${cst('cs.yours')}`, GREEN, '#ffffffff', { edge: [3, GREEN_EDGE] }) : null),
    colN({ id: 'cs-stage', w: W, h: W }, img(stillK, W, W)));
  const info = colN({ gap: 4, p: [2, 4, 0, 4] },
    tx(name(x), 26, L.text, { wt: 900 }),
    tx(story(x), 15.5, L.muted, { wt: 700, lh: 21 }),
    tx(`▶ ${cst('cs.tapPlay')}`, 12.5, alpha(L.muted, 0.75), { wt: 800 }));
  // How to get it: owned, a goal met (free), its Light, or its goal's bar.
  let get: N | null = null;
  if (own) get = row({ gap: 10, p: [14, 16, 14, 16], r: 18, bg: mix(GREEN, L.card, 0.12), bd: [2, mix(GREEN, L.card, 0.45)] },
    tx('✓', 20, GREEN, { wt: 900 }), tx(cst('cs.isYoursSub'), 14.5, L.text, { wt: 800, grow: 1, lh: 20 }));
  else if (e?.done) get = btn(tx(cst('cs.claim'), 17, '#ffffffff', { wt: 900 }), tp.on(() => take(x)), GREEN, GREEN_EDGE, { label: cst('cs.claim') });
  else if (x.light !== null) {
    const ok = canAfford(x);
    get = confirm && ok
      ? colN({ gap: 10, p: [14, 14, 14, 14], r: 18, bg: L.card, bd: [2, GOLD], edge: [4, GOLD_EDGE] },
          tx(cst('cs.sure', { name: name(x), n: x.light }), 16, L.text, { wt: 900, ta: 'c' }),
          row({ gap: 10 }, btn(tx(cst('cs.notNow'), 16, L.text, { wt: 900 }), tp.on(() => { haptic(4); confirm = false; scr?.paint(); }), L.card, L.line, { grow: 1, bd: [2, L.line], label: cst('cs.notNow') }),
            btn(tx(cst('cs.yes'), 16, '#ff3b2600', { wt: 900 }), tp.on(() => take(x)), GOLD, GOLD_EDGE, { grow: 1, label: cst('cs.yes') })))
      : colN({ gap: 6 },
          btn(row({ gap: 8, fit: true }, tx(cst('cs.get'), 17, ok ? '#ff3b2600' : L.muted, { wt: 900 }), lightTag(ok ? starK : starW, x.light, ok ? '#ff3b2600' : L.muted, 17)),
            ok ? tp.on(() => { haptic(6); confirm = true; scr?.paint(); }) : undefined, ok ? GOLD : L.card, ok ? GOLD_EDGE : L.line, { label: `${cst('cs.get')} ${cst('cs.light', { n: x.light })}`, ...(ok ? {} : { bd: [2, L.line] }) }),
          ok ? null : tx(cst('cs.need', { n: have, m: x.light - have }), 13, L.muted, { wt: 700, ta: 'c' }),
          ok ? null : row({ jc: 'c', p: [4, 0, 4, 0], tap: tp.on(() => { haptic(5); location.hash = '#/goals'; }), label: cst('cs.earnLight') },
            tx(`${cst('cs.earnLight')} ${document.documentElement.dir === 'rtl' ? '‹' : '›'}`, 14, '#ff1cb0f6', { wt: 900 })));
  }
  const earn = !own && e && !e.done ? colN({ gap: 8, p: [14, 16, 14, 16], r: 18, bg: L.card, bd: [2, L.line], edge: [4, L.line] },
    tx(x.light !== null ? cst('cs.earnTitle') : cst('cs.earnTitle1'), 13, L.muted, { wt: 900, ls: 0.5 }),
    row({ gap: 10 }, tx(earnText(x), 15.5, L.text, { wt: 800, grow: 1, lh: 21 }), tx(`${num(e.have)}/${num(e.n)}`, 15, '#ffff9600', { wt: 900 })),
    bar(L, e.n ? e.have / e.n : 0, '#ffff9600', 12)) : null;
  // Every other costume, as its still: a tap puts it on the stage.
  const strip = colN({ gap: 8 },
    row({ gap: 8 }, tx(cst('cs.allTitle'), 17, L.text, { wt: 900, grow: 1 }),
      row({ p: [6, 4, 6, 4], fit: true, tap: tp.on(() => { haptic(5); location.hash = '#/me/costumes'; }), label: cst('cs.seeAll') }, tx(cst('cs.seeAll'), 14.5, '#ff1cb0f6', { wt: 900 }))),
    row({ gap: 10, hs: true, id: 'cs-strip', p: [4, 0, 8, 0] }, ...list.map((y, i) => colN({ k: y.id, w: 72, h: 72, r: 18, clip: true, bg: argb(y.paper),
      bd: y.id === x.id ? [3, '#ff1cb0f6'] : undefined, tap: tp.on(() => { if (y.id === x.id) return; haptic(5); confirm = false; restart = false; try { sessionStorage.setItem(AT, y.id); } catch { /* ignore */ } scr?.paint(); }), label: name(y) },
      img(thumbs[i], 72, 72),
      costumeOwned(y) ? colN({ abs: [null, 4, 4, null], w: 20, h: 20, r: 10, al: 'c', jc: 'c', bg: GREEN, bd: [2, '#ffffffff'] }, tx('✓', 11, '#ffffffff', { wt: 900 })) : null))));
  return { top: head, body: colN({ gap: 14, p: [6, 16, 48, 16] }, stageBox, info, get, earn, strip) };
}

/** It is yours: its wall fills the screen and it plays its opening, its name springs in under it. */
async function momentView(tp: Taps, L: Look, x: Costume, W: number): Promise<Built> {
  // As large as the phone allows: the film plays on a clear ground over the light; where no film plays its still sits
  // a little smaller on its own rounded card.
  const M = Math.round(Math.min(innerWidth - 8, innerHeight * 0.5)), still = stillOn(x), S = still ? Math.round(M * 0.86) : M, S0 = (M - S) / 2;
  const stillK = still ? await imageArt(stillUrl(x), S, S) : '';
  const wall = argb(x.paper), ink = darkWall(x.paper) ? '#ffffffff' : '#ff3b2600', soft = darkWall(x.paper) ? '#ddffffff' : '#cc3b2600';
  const sparkle = (t: number, l: number, z: number, ad: number) => tx('✦', z, '#ddffffff', { abs: [t, null, null, l], anim: 'in', ad, k: `sp${x.id}${Math.round(t)}-${Math.round(l)}` });
  return {
    bg: wall, enter: 'fade',
    body: colN({ al: 'c', jc: 'c', gap: 12, p: [32, 16, 32, 16], minH: innerHeight - 24 },
      rarPill(x, { anim: 'drop', k: `mr-${x.id}` }),
      // A soft light behind it (the phone plays its film on a clear ground over it), sparkles over it.
      colN({ w: M, h: M },
        colN({ abs: [M * 0.04, null, null, M * 0.04], w: M * 0.92, h: M * 0.92, r: M * 0.46, bg: '#33ffffff', anim: 'pulse', k: 'glow' }),
        colN({ abs: [M * 0.16, null, null, M * 0.16], w: M * 0.68, h: M * 0.68, r: M * 0.34, bg: '#38ffffff', k: 'glow2' }),
        colN({ id: 'cs-stage', abs: [S0, null, null, S0], w: S, h: S, ...(still ? { r: S * 0.2, clip: true } : {}) }, still ? img(stillK, S, S) : null),
        sparkle(M * 0.06, M * 0.1, 26, 0.3), sparkle(M * 0.12, M * 0.84, 20, 0.5), sparkle(M * 0.78, M * 0.05, 18, 0.7), sparkle(M * 0.82, M * 0.88, 24, 0.4)),
      tx(cst('cs.isYours', { name: name(x) }), 28, ink, { wt: 900, ta: 'c', anim: 'in', ad: 0.5, k: `mt-${x.id}` }),
      tx(cst('cs.isYoursSub'), 15.5, soft, { wt: 700, ta: 'c', lh: 21, anim: 'in', ad: 0.7, k: `ms-${x.id}` }),
      colN({ h: 6 }),
      colN({ w: W, anim: 'up_in', ad: 0.9, k: `mc-${x.id}` },
        btn(tx(cst('cs.continue'), 17, '#ffffffff', { wt: 900 }), tp.on(() => { haptic(6); moment = false; restart = false; scr?.paint(); }), '#ff3b2600', '#ff1f1400', { w: W, label: cst('cs.continue') }))),
  };
}

/** Takes it (free when its goal is met, else for its Light) and plays its moment. */
function take(x: Costume) {
  if (!getCostume(x)) return;
  haptic(18);
  confirm = false; moment = true; restart = true;
  window.dispatchEvent(new Event('light-changed'));
  scr?.paint();
}

// —— the one costume playing ——
let scr: Screen | null = null, page = '';
/** Where the phone plays no film (web, or this costume's file would not open): its still instead, in the moment too. */
let failed = '';
const stillOn = (x: Costume) => !stageOn() || failed === x.id;
let suit: SuitShown | null = null, suitFor = '', gen = 0, restart = false, lastLaid: Record<string, [number, number, number, number]> = {}, born = 0;
const drop = () => { gen++; suit?.hide(); suit = null; suitFor = ''; };
function replay() { restart = true; drop(); place(lastLaid); }
function place(laid: Record<string, [number, number, number, number]>) {
  lastLaid = laid;
  const r = page === 'costume' ? laid['cs-stage'] : undefined;
  const x = current();
  if (!r || r[2] <= 0 || stillOn(x)) { drop(); return; }
  const want = `${x.id}:${moment ? 'm' : 's'}:${restart ? 'r' : ''}`, rect = { x: r[0], y: r[1], w: r[2], h: r[3] };
  if (suit && suitFor === want) { suit.move(rect); return; }
  if (suitFor === want) return; // starting
  drop();
  suitFor = want;
  const my = gen, wait = Math.max(0, born + 360 - Date.now()); // after the page's push (.3 s): never placed while it slides
  const tb = laid.__top, clip = tb && !moment ? { x: 0, y: tb[1] + tb[3], w: innerWidth, h: Math.max(0, innerHeight - tb[1] - tb[3]) } : undefined;
  setTimeout(() => {
    if (my !== gen) return;
    const t0 = moment || restart ? 0 : x.still; // first shown from its still, so the film takes over without a jump
    void showSuit(suitUrl(x), rect, { paper: !moment, t0, clip }).then((s) => {
      if (my !== gen) { s?.hide(); return; }
      if (!s) { failed = x.id; suitFor = ''; scr?.paint(); return; }
      suit = s;
      const now = lastLaid['cs-stage'];
      if (s && now && (now[0] !== rect.x || now[1] !== rect.y)) s.move({ x: now[0], y: now[1], w: now[2], h: now[3] });
    });
  }, wait);
}

export function mount(root: HTMLElement, at?: string): () => void {
  page = at ?? 'costumes';
  moment = false; confirm = false; restart = false; failed = ''; born = Date.now();
  const s = surface(page === 'costume' ? 'costume' : 'costumes', root, page === 'costume' ? stage : collection, ['light-changed', 'theme-changed', 'journey-changed']);
  scr = s;
  s.onLaid(place);
  return () => { if (scr === s) scr = null; drop(); s.gone(); };
}

/** The way in, where people look for things to get (the shop's Featured, the wardrobe): three of them peeking over each
 *  other on a night card, how many, a tap to the collection. */
export async function costumeDoor(tp: Taps, L: Look, go?: () => void): Promise<N> {
  const list = ordered(), pick = ['camel', 'kurdishMan', 'nightBlanket'].map((id) => costumeById(id)).filter((x): x is Costume => !!x?.file);
  const mine = list.filter(costumeOwned).length;
  const ks = await Promise.all(pick.map((x, i) => imageArt(stillUrl(x), i === 1 ? 64 : 54, i === 1 ? 64 : 54)));
  const NIGHT = '#ff221c44';
  return row({ k: 'cs-door', p: [12, 14, 12, 12], r: 20, gap: 12, al: 'c', bg: NIGHT, edge: [5, '#ff120e28'], tap: tp.on(() => { haptic(6); if (go) go(); else location.hash = '#/me/costumes'; }), label: cst('cs.door') },
    colN({ w: 64 + 2 * 30, h: 64 }, ...[0, 2, 1].filter((i) => pick[i]).map((i) => { const z = i === 1 ? 64 : 54;
      return colN({ abs: [(64 - z) / 2, null, null, i * 30 + (64 - z) / 2], w: z, h: z, r: 16, clip: true, bg: argb(pick[i].paper), bd: [3, NIGHT] }, img(ks[i], z, z)); })),
    colN({ grow: 1, gap: 3 }, tx(cst('cs.door'), 17, '#ffffffff', { wt: 900 }),
      tx(mine ? cst('cs.count', { n: mine, m: list.length }) : cst('cs.doorSub', { n: list.length }), 13, '#ccffffff', { wt: 700, lh: 18 })),
    tx(document.documentElement.dir === 'rtl' ? '‹' : '›', 26, '#ccffffff', { wt: 900 }));
}
