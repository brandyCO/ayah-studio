// The living costumes on the phone's own screens (owner 2026-12-26: "displayed properly in the app in a way that makes
// people want to buy them or want to get them. Putting them in the wardrobe, I don't know"):
//   #/me/costume   its stage: one costume large on its own wall, playing (the phone plays its film, src/native/suit.ts),
//                  its little story in one line, how to get it (Light or a goal), every other costume as a still below
//   #/me/costumes  all of them: owned ones with a tick, the rest in full colour with how they come
// Getting one plays its moment on the same page: its wall fills the screen and the costume plays its opening.
// Only ONE costume ever plays at a time (slow phones; the player's test): everything else is its still picture.
// Wearing, trying on and what others see wait for the owner's answer on whose character wears it.
import { colN, row, safe, type N } from '../nativeUi';
import { Taps, alpha, bar, iconArt, iconBtn, imageArt, img, lightStarK, mix, surface, svgArt, tx, type Built, type Look, type Screen } from './base';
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
const aspect = (x: Costume) => x.frame[3] / x.frame[2];
/** Its frame laid in a box `bw` × `bh`: the frame's size there (px), where it sits, and px a unit of its film's view. */
const fit = (x: Costume, bw: number, bh: number) => { const [, , fw, fh] = x.frame, K = Math.min(bw / fw, bh / fh); return { K, w: fw * K, h: fh * K, l: (bw - fw * K) / 2, t: (bh - fh * K) / 2 }; };
/** Its still (a clear picture of exactly its frame) fitted in a box on its own wall. */
const stillIn = (x: Costume, k: string | null, bw: number, bh: number, o: Partial<N> = {}) => {
  const f = fit(x, bw, bh);
  return colN({ w: bw, h: bh, bg: argb(x.paper), ...o }, colN({ abs: [f.t, null, null, f.l], w: f.w, h: f.h }, ...(k ? [img(k, f.w, f.h)] : [])));
};
/** The get-it moment's drawing area (the screen above its name): the character as large as where its film is busy allows
 *  across the screen (what it draws for less than a tenth of the film may pass the screen's side, at most 6 % each side)
 *  and its whole film allows in height, its busy part centred, the room left over mostly above it (it stands near its name).
 *  Its view's top left (`x`, `y`) and size (`K`) inside the area, and where its frame (its still) lands. */
const momentFit = (x: Costume, aw: number, ah: number) => {
  const [fx, fy, fw, fh] = x.frame, [bx, bw, ww] = x.busy;
  const K = Math.min(aw / bw, (aw * 1.12) / ww, (ah - 16) / fh), X = aw / 2 - (bx + bw / 2) * K, Y = 8 + (ah - 16 - fh * K) * 0.8 - fy * K;
  return { K, x: X, y: Y, fl: X + fx * K, ft: Y + fy * K, fw: fw * K, fh: fh * K };
};
/** The moment's area height: the screen less its rarity, name, words and button below it (lines guessed from their length,
 *  so the button never leaves the screen and nothing is left empty at its foot). */
const momentH = (title: string, sub: string) => {
  const lines = (t: string, px: number) => Math.max(1, Math.ceil((t.length * px) / (innerWidth - 34)));
  return Math.max(260, innerHeight - safe().t - safe().b - (168 + lines(title, 14.6) * 36 + lines(sub, 7.2) * 21));
};
/** The Light star on a small dark coin, for a gold face (gold on gold vanished; an edge alone read as an empty outline). */
const lightStarEdge = (size: number) => import('../../ui/lanternArt').then((m) =>
  svgArt(`lstarE${size}`, `<circle cx="12" cy="12" r="12" fill="#5a3a00"/><g transform="translate(12 12.6) scale(.7) translate(-12 -12)">${m.LIGHT_STAR}</g>`, size, size, '#ffffc83d'));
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
/** A collection card's picture box, and its still at that size: the stage's strip shows the same picture smaller, so coming
 *  from the collection nothing new is made for it (QA run 513: twenty strip pictures of their own kept a slow phone busy). */
const tileBox = () => { const W = Math.min(innerWidth, 560), cw = Math.floor((W - 32 - 12) / 2); return { cw, ch: Math.round(cw * 0.9) }; };
const tileStill = (x: Costume) => { const { cw, ch } = tileBox(), f = fit(x, cw, ch); return imageArt(stillUrl(x), Math.round(f.w), Math.round(f.h)); };
let filter: CostumeGroup | 'all' = 'all';
async function collection(tp: Taps, L: Look): Promise<Built> {
  const list = ordered(), mine = list.filter(costumeOwned).length;
  const { cw, ch } = tileBox();
  const [head, starK, lockK, stills] = await Promise.all([top(tp, L, cst('cs.title')), lightStarK(14), iconArt('lock', 14, '#ffffffff'),
    Promise.all(list.map(tileStill))]);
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
      colN({ w: cw, h: ch }, stillIn(x, pic.get(x.id) ?? '', cw, ch),
        rarPill(x, { abs: [8, null, null, 8] }),
        own ? colN({ abs: [null, 8, 8, null], w: 30, h: 30, r: 15, al: 'c', jc: 'c', bg: GREEN, bd: [3, '#ffffffff'] }, tx('✓', 16, '#ffffffff', { wt: 900 }))
          : colN({ abs: [null, 8, 8, null], w: 28, h: 28, r: 14, al: 'c', jc: 'c', bg: '#99000000' }, img(lockK, 14))),
      colN({ p: [8, 10, 10, 10], gap: 3 }, tx(name(x), 15, L.text, { wt: 900, ln: 1 }), how,
        // How close a goal is (what brings people back): a thin bar under it.
        !own && e && !e.done ? colN({ p: [3, 0, 0, 0] }, bar(L, e.n ? e.have / e.n : 0, '#ffff9600', 6)) : null));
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
let moment = false, confirm = false, momentAt = 0;
async function stage(tp: Taps, L: Look): Promise<Built> {
  const x = current(), list = ordered();
  const W = Math.min(innerWidth, 560) - 32;
  if (moment) return momentView(tp, L, x, W);
  const own = costumeOwned(x), e = earnState(x), have = wallet();
  // The stage stays on screen (pinned with the top) while its story, how to get it and the others scroll under it: as
  // large as its frame allows, never more than 40 % of the screen's height.
  const SH = Math.min(Math.round(W * aspect(x)), Math.round(innerHeight * 0.4)), fs = fit(x, W, SH);
  // (its own still asked first: pictures are made in the order asked)
  const stillP = imageArt(stillUrl(x), Math.round(fs.w), Math.round(fs.h));
  const [head, starE, starW, thumbs, stillK] = await Promise.all([top(tp, L, cst('cs.title')), lightStarEdge(18), lightStarK(16),
    Promise.all(list.map(tileStill)), stillP]);
  const wall = argb(x.paper), ink = darkWall(x.paper) ? '#ffffffff' : '#ff3b2600';
  // The wall: a strip for its rarity on top (nothing may sit on the film itself: the phone draws it over the page), then
  // the box the phone plays the costume in, its own colour all round. Its still is under it until the film covers it.
  const stageBox = colN({ k: `st-${x.id}`, r: 28, clip: true, bg: wall, edge: [6, mix(wall, '#ff000000', 0.8)], tap: tp.on(() => { haptic(6); replay(); }), label: cst('cs.tapPlay') },
    row({ h: 40, p: [10, 12, 0, 12], gap: 8 }, rarPill(x), colN({ grow: 1 }),
      own ? pill(`✓ ${cst('cs.yours')}`, GREEN, '#ffffffff', { edge: [3, GREEN_EDGE] }) : null,
      colN({ w: 26, h: 26, r: 13, al: 'c', jc: 'c', bg: alpha(ink, 0.14) }, tx('▶', 11, ink, { wt: 900 }))),
    stillIn(x, filmOn === x.id ? null : stillK, W, SH, { id: 'cs-stage' }));
  const info = colN({ gap: 3, p: [0, 4, 0, 4] },
    tx(name(x), 25, L.text, { wt: 900 }),
    tx(story(x), 15, L.muted, { wt: 700, lh: 20 }));
  // How to get it: owned, a goal met (free), its Light, or its goal's bar.
  let get: N | null = null;
  if (own) get = row({ gap: 10, p: [12, 16, 12, 16], r: 18, bg: mix(GREEN, L.card, 0.12), bd: [2, mix(GREEN, L.card, 0.45)] },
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
          // On the gold face the star keeps a dark edge (gold on gold vanished).
          btn(row({ gap: 8, fit: true }, tx(cst('cs.get'), 17, ok ? '#ff3b2600' : L.muted, { wt: 900 }), lightTag(ok ? starE : starW, x.light, ok ? '#ff3b2600' : L.muted, 17)),
            ok ? tp.on(() => { haptic(6); confirm = true; scr?.paint(); }) : undefined, ok ? GOLD : L.card, ok ? GOLD_EDGE : L.line, { label: `${cst('cs.get')} ${cst('cs.light', { n: x.light })}`, ...(ok ? {} : { bd: [2, L.line] }) }),
          ok ? null : tx(cst('cs.need', { n: have, m: x.light - have }), 13, L.muted, { wt: 700, ta: 'c' }),
          ok ? null : row({ jc: 'c', p: [2, 0, 2, 0], tap: tp.on(() => { haptic(5); location.hash = '#/goals'; }), label: cst('cs.earnLight') },
            tx(`${cst('cs.earnLight')} ${document.documentElement.dir === 'rtl' ? '‹' : '›'}`, 14, '#ff1cb0f6', { wt: 900 })));
  }
  const earn = !own && e && !e.done ? colN({ gap: 6, p: [12, 14, 12, 14], r: 18, bg: L.card, bd: [2, L.line], edge: [4, L.line] },
    tx(x.light !== null ? cst('cs.earnTitle') : cst('cs.earnTitle1'), 12.5, L.muted, { wt: 900, ls: 0.5 }),
    row({ gap: 10 }, tx(earnText(x), 15, L.text, { wt: 800, grow: 1, lh: 20 }), tx(`${num(e.have)}/${num(e.n)}`, 15, '#ffff9600', { wt: 900 })),
    bar(L, e.n ? e.have / e.n : 0, '#ffff9600', 10)) : null;
  // Every other costume, as its still: a tap puts it on the stage.
  const strip = colN({ gap: 6 },
    row({ gap: 8 }, tx(cst('cs.allTitle'), 17, L.text, { wt: 900, grow: 1 }),
      row({ p: [4, 4, 4, 4], fit: true, tap: tp.on(() => { haptic(5); location.hash = '#/me/costumes'; }), label: cst('cs.seeAll') }, tx(cst('cs.seeAll'), 14.5, '#ff1cb0f6', { wt: 900 }))),
    row({ gap: 10, hs: true, id: 'cs-strip', p: [2, 0, 6, 0] }, ...list.map((y, i) => colN({ k: y.id, w: 72, h: 64, r: 18, clip: true,
      bd: y.id === x.id ? [3, '#ff1cb0f6'] : undefined, tap: tp.on(() => { if (y.id === x.id) return; haptic(5); confirm = false; restart = false; try { sessionStorage.setItem(AT, y.id); } catch { /* ignore */ } scr?.paint(); }), label: name(y) },
      stillIn(y, thumbs[i], 72, 64),
      costumeOwned(y) ? colN({ abs: [null, 4, 4, null], w: 20, h: 20, r: 10, al: 'c', jc: 'c', bg: GREEN, bd: [2, '#ffffffff'] }, tx('✓', 11, '#ffffffff', { wt: 900 })) : null))));
  return { top: colN({ bg: L.bg }, head, colN({ p: [0, 16, 10, 16] }, stageBox)), body: colN({ gap: 12, p: [2, 16, 40, 16] }, info, get, earn, strip) };
}

/** Soft rays behind the costume in its moment: a still picture (nothing on the page moves every frame while it plays). */
const raysArt = (z: number) => {
  let w = '';
  for (let i = 0; i < 14; i++) {
    const t = (i / 14) * Math.PI * 2, d = 0.11, p = (a: number) => `${(100 + 100 * Math.cos(a)).toFixed(1)} ${(100 + 100 * Math.sin(a)).toFixed(1)}`;
    w += `<path d="M100 100L${p(t - d)}L${p(t + d)}Z"/>`;
  }
  return svgArt('csrays', `<defs><radialGradient id="r" cx="100" cy="100" r="100" gradientUnits="userSpaceOnUse"><stop offset=".12" stop-color="#fff" stop-opacity="0"/><stop offset=".38" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><g fill="url(#r)">${w}</g>`, z, z, '#ffffffff', '0 0 200 200');
};

/** It is yours, in beats: its wall fills the screen, the rays come up, the costume jumps in, its name, then the button. */
async function momentView(tp: Taps, L: Look, x: Costume, W: number): Promise<Built> {
  // No card round it here: the drawing has the whole screen above its name (the area), the character as large as its film
  // allows, and the phone's film (clear ground) takes over from the still that jumps in.
  const title = cst('cs.isYours', { name: name(x) }), sub = cst('cs.isYoursSub');
  const AW = innerWidth, AH = momentH(title, sub), m = momentFit(x, AW, AH), cy = m.ft + m.fh / 2, R = Math.round(Math.max(AW, m.fh) * 1.15);
  const [stillK, raysK] = await Promise.all([imageArt(stillUrl(x), Math.round(m.fw), Math.round(m.fh)), raysArt(R)]);
  const wall = argb(x.paper), ink = darkWall(x.paper) ? '#ffffffff' : '#ff3b2600', soft = darkWall(x.paper) ? '#ddffffff' : '#cc3b2600';
  const sparkle = (fx: number, fy: number, z: number, ad: number) => {
    const l = Math.max(6, Math.min(AW - z - 6, m.fl + m.fw * fx)), t = Math.max(6, Math.min(AH - z - 6, m.ft + m.fh * fy));
    return tx('✦', z, '#ddffffff', { abs: [t, null, null, l], anim: 'in', ad, k: `sp${x.id}${Math.round(t)}-${Math.round(l)}` });
  };
  // All of it in the pinned top, painted with its wall to the screen's foot: on a repaint of the same screen the phone
  // keeps a top left out and the page's own colour (the stage page showed above a dark moment on Android), and the film's
  // box is laid in the screen's own coordinates there.
  return {
    bg: wall, enter: 'fade', body: colN({ h: 1, bg: wall }),
    top: colN({ bg: wall, minH: innerHeight, p: [safe().t, 0, 0, 0] },
      colN({ id: 'cs-stage', w: AW, h: AH, clip: true },
        colN({ abs: [cy - R / 2, null, null, AW / 2 - R / 2], w: R, h: R, anim: 'fade', ad: 0.1, k: `ry-${x.id}` }, img(raysK, R, R)),
        // Gone once the film plays over it (the film has no paper, so the still would show through as it moves).
        colN({ abs: [m.ft, null, null, m.fl], w: m.fw, h: m.fh, anim: 'tipu', ad: 0.3, k: `mj-${x.id}` }, ...(filmOn === x.id ? [] : [img(stillK, m.fw, m.fh)])),
        sparkle(0.02, 0.1, 24, 0.75), sparkle(0.9, 0.16, 18, 0.9), sparkle(-0.02, 0.78, 16, 1.05), sparkle(0.94, 0.82, 22, 0.85)),
      colN({ al: 'c', gap: 12, p: [2, 16, 28 + safe().b, 16] },
        rarPill(x, { anim: 'drop', ad: 0.6, k: `mr-${x.id}` }),
        tx(title, 28, ink, { wt: 900, ta: 'c', anim: 'in', ad: 0.85, k: `mt-${x.id}` }),
        tx(sub, 15.5, soft, { wt: 700, ta: 'c', lh: 21, anim: 'in', ad: 1.0, k: `ms-${x.id}` }),
        colN({ h: 4 }),
        colN({ w: W, anim: 'up_in', ad: 1.3, k: `mc-${x.id}` },
          btn(tx(cst('cs.continue'), 17, '#ffffffff', { wt: 900 }), tp.on(() => { haptic(6); moment = false; restart = false; drop(); scr?.paint(); }), '#ff3b2600', '#ff1f1400', { w: W, label: cst('cs.continue') })))),
  };
}

/** Takes it (free when its goal is met, else for its Light) and plays its moment. */
function take(x: Costume) {
  if (!getCostume(x)) return;
  haptic(18);
  confirm = false; moment = true; restart = false; momentAt = Date.now(); drop();
  window.dispatchEvent(new Event('light-changed'));
  scr?.paint();
}

// —— the one costume playing ——
let scr: Screen | null = null, page = '';
/** Where the phone plays no film (web, or this costume's file would not open): its still instead, in the moment too. */
let failed = '';
const stillOn = (x: Costume) => !stageOn() || failed === x.id;
let suit: SuitShown | null = null, suitFor = '', gen = 0, restart = false, lastLaid: Record<string, [number, number, number, number]> = {}, born = 0;
/** The costume whose film plays in the moment (its still under it is left out). */
let filmOn = '';
const drop = () => { gen++; suit?.hide(); suit = null; suitFor = ''; filmOn = ''; };
function replay() { restart = true; drop(); scr?.paint(); place(lastLaid); }
/** Where its view goes for a laid box: on the stage its frame fills the box (as its still does); in the moment the area's fit. */
function rectFor(x: Costume, r: [number, number, number, number]) {
  if (moment) { const m = momentFit(x, r[2], r[3]); return { x: r[0] + m.x, y: r[1] + m.y, w: m.K, h: m.K }; }
  const f = fit(x, r[2], r[3]); return { x: r[0] + f.l - x.frame[0] * f.K, y: r[1] + f.t - x.frame[1] * f.K, w: f.K, h: f.K };
}
function place(laid: Record<string, [number, number, number, number]>) {
  lastLaid = laid;
  const r = page === 'costume' ? laid['cs-stage'] : undefined;
  const x = current();
  if (!r || r[2] <= 0 || stillOn(x)) { drop(); return; }
  // Drawn only inside its box: on the stage the box sits in the pinned top, so it never scrolls, and the film has no paper,
  // so the card's own rounded wall shows round it; in the moment the box is the whole screen above the name.
  const rect = rectFor(x, r), clip = { x: r[0], y: r[1], w: r[2], h: r[3] };
  const want = `${x.id}:${moment ? 'm' : 's'}:${restart ? 'r' : ''}`;
  if (suit && suitFor === want) { suit.move(rect); return; }
  if (suitFor === want) return; // starting
  drop();
  suitFor = want;
  // After the page's push (.3 s): never placed while it slides; in the moment once its still has jumped in.
  const my = gen, wait = Math.max(0, born + 360 - Date.now(), moment ? momentAt + 900 - Date.now() : 0);
  setTimeout(() => {
    if (my !== gen) return;
    // From its still (the film takes over without a jump), or from the start when asked again.
    const t0 = restart && !moment ? 0 : x.still;
    void showSuit(suitUrl(x), rect, { paper: false, t0, clip }).then((s) => {
      if (my !== gen) { s?.hide(); return; }
      if (!s) { failed = x.id; suitFor = ''; scr?.paint(); return; }
      suit = s;
      setTimeout(() => { if (my === gen) { filmOn = x.id; scr?.paint(); } }, 150);
      // For the emulator check: what the playing costume costs (its own work per frame, its memory).
      (globalThis as Record<string, unknown>).__costume = { id: x.id, info: s.info, stat: () => s.stat() };
      const now = lastLaid['cs-stage'];
      if (now && (now[0] !== r[0] || now[1] !== r[1])) s.move(rectFor(x, now));
    });
  }, wait);
}

export function mount(root: HTMLElement, at?: string): () => void {
  page = at ?? 'costumes';
  moment = false; confirm = false; restart = false; failed = ''; filmOn = ''; born = Date.now();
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
  const ks = await Promise.all(pick.map((x, i) => { const z = i === 1 ? 64 : 54, f = fit(x, z, z); return imageArt(stillUrl(x), Math.round(f.w), Math.round(f.h)); }));
  const NIGHT = '#ff221c44';
  return row({ k: 'cs-door', p: [12, 14, 12, 12], r: 20, gap: 12, al: 'c', bg: NIGHT, edge: [5, '#ff120e28'], tap: tp.on(() => { haptic(6); if (go) go(); else location.hash = '#/me/costumes'; }), label: cst('cs.door') },
    colN({ w: 64 + 2 * 30, h: 64 }, ...[0, 2, 1].filter((i) => pick[i]).map((i) => { const z = i === 1 ? 64 : 54;
      return colN({ abs: [(64 - z) / 2, null, null, i * 30 + (64 - z) / 2], w: z, h: z, r: 16, clip: true, bd: [3, NIGHT] }, stillIn(pick[i], ks[i], z, z)); })),
    colN({ grow: 1, gap: 3 }, tx(cst('cs.door'), 17, '#ffffffff', { wt: 900 }),
      tx(mine ? cst('cs.count', { n: mine, m: list.length }) : cst('cs.doorSub', { n: list.length }), 13, '#ccffffff', { wt: 700, lh: 18 })),
    tx(document.documentElement.dir === 'rtl' ? '‹' : '›', 26, '#ccffffff', { wt: 900 }));
}
