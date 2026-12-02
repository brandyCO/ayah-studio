// The course screens handed to the phone's own views (courseUi.ts): the page builds each screen as before (its logic,
// its taps, its text), and this reads what it shows — the path's units and coins, the lesson's card, choices and answer
// sheet — into the native kit's tree. The phone lays it out, draws, scrolls and presses it; a tap clicks the page's own
// element, the page changes, and the new tree goes over (the phone re-lays only what changed). No pictures of the page:
// only the art (icons, chests, lamps) goes as pictures, as an app ships its artwork.
import { lookOf, type N } from './nativeUi';
import {
  BLUE, BLUE_E, GREEN, GREEN_E, RED, RED_E, WHITE, Taps, coursesNative, alpha, arText, artN, btn, colN, css, domTree, gap, goneTree, grow, icon,
  listTop, mix, offBtn, picture, row, safe, showTree, tabRoom, theme, tx, type Theme, type Tree,
} from './courseUi';
import { art } from './nativeUi';

const clean = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();
let artN0 = 0;
/** An element's own svg as art, in the colour it is drawn in. */
async function svgArt(el: Element | null, size: number, color?: string): Promise<string> {
  const s = el instanceof SVGSVGElement ? el : el?.querySelector('svg');
  if (!s) return '';
  const c = color ?? getComputedStyle(s).color;
  const key = `svg:${s.innerHTML.length}:${hashOf(s.innerHTML)}:${c}:${size}`;
  void artN0;
  return art(key, s, size, size, c).catch(() => '');
}
function hashOf(s: string) { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }

/** A pill / chip of the page (an icon and a label) as a box in its own colours. */
async function chip(el: HTMLElement, taps: Taps): Promise<N | null> {
  if (el.hidden || !el.offsetWidth) return null;
  const lk = lookOf(el);
  const ic = el.querySelector('svg');
  const im = ic ? await svgArt(ic, Math.round(ic.getBoundingClientRect().width) || 18) : '';
  const s = clean(el.textContent);
  const cs = getComputedStyle(el);
  return row({ bg: lk.bg, edge: lk.edge ? [lk.ed ?? 3, lk.edge] : undefined, bd: lk.lw ? [lk.lw, lk.line!] : undefined, r: lk.r,
    p: [Math.max(0, (el.offsetHeight - Math.max(20, Math.round((parseFloat(cs.fontSize) || 15) * 1.35))) / 2), parseFloat(cs.paddingRight) || 0, Math.max(0, (el.offsetHeight - Math.max(20, Math.round((parseFloat(cs.fontSize) || 15) * 1.35))) / 2), parseFloat(cs.paddingLeft) || 0], gap: 6, fit: true, tap: el.matches('button, a') ? taps.on(() => el.click()) : undefined, label: el.getAttribute('aria-label') ?? s },
  im ? artN(im, Math.round(ic!.getBoundingClientRect().width) || 18, Math.round(ic!.getBoundingClientRect().height) || 18) : null,
  s ? tx(s, parseFloat(cs.fontSize) || 15, lk.c, { wt: Number(cs.fontWeight) || 800 }) : null);
}

// ---------- the course path ----------

async function pathTree(root: HTMLElement, taps: Taps, th: Theme): Promise<Tree> {
  const sf = safe();
  const topEl = root.querySelector<HTMLElement>(':scope > .lp-top');
  const tops: N[] = [];
  for (const c of topEl?.children ?? []) {
    const el = c as HTMLElement;
    if (el.classList.contains('lp-gap')) { tops.push(grow()); continue; }
    const n = await chip(el, taps);
    if (n) tops.push(n);
  }
  const top = row({ p: [sf.t + 10, 16, 10, 16], gap: 8, g: { a: 180, s: [[0, th.bg], [0.7, th.bg], [1, alpha(th.bg, 0)]] } }, ...tops);
  const list = root.querySelector<HTMLElement>(':scope > .lp-list');
  const kids: N[] = [];
  for (const c of list?.children ?? []) {
    const el = c as HTMLElement;
    if (el.classList.contains('lp-earlier')) kids.push(row({ self: 'c', minH: 40, p: [0, 16, 0, 16], r: 20, bg: th.card, bd: [2, th.line], tap: taps.on(() => el.click()) }, tx(clean(el.textContent), 14, th.muted, { wt: 800 })));
    else if (el.classList.contains('lp-end')) kids.push(tx(clean(el.textContent), 15, th.muted, { ta: 'c' }));
    else if (el.classList.contains('cp-level')) kids.push(await levelNode(el, taps, th));
    else if (el.classList.contains('lp-unit')) kids.push(await unitNode(el, taps, th));
  }
  const body = colN({ p: [8, 16, 140 + tabRoom(), 16], gap: 28 }, ...kids);
  const cont = root.querySelector<HTMLElement>(':scope > .lp-dock:not([hidden]) .lp-cont');
  let dock: N | undefined;
  if (cont) {
    const lk = lookOf(cont);
    const b = cont.querySelector('b'), sub = cont.querySelector('.lp-cont-t span');
    const star = await svgArt(cont.querySelector(':scope > svg'), 26, '#ffffff');
    dock = row({ p: [0, 16, tabRoom() + 14, 16] },
      row({ grow: 1, minH: 58, r: 18, bg: lk.bg, edge: [5, lk.edge ?? '#ff0e7d58'], p: [8, 18, 8, 18], gap: 12, tap: taps.on(() => cont.click()), label: clean(cont.textContent) },
        colN({ grow: 1, gap: 1 }, tx(clean(b?.textContent).toUpperCase(), 18, WHITE, { wt: 900, ls: 0.9 }), tx(clean(sub?.textContent), 13, alpha(WHITE, 0.92), { ln: 1 })),
        star ? artN(star, 26, 26) : null));
  }
  return { top, body, dock, bg: th.bg, sky: th.sky };
}

async function levelNode(el: HTMLElement, taps: Taps, th: Theme): Promise<N> {
  const lk = lookOf(el);
  const b = el.querySelector('b');
  const btns: N[] = [];
  for (const x of el.querySelectorAll<HTMLElement>('button')) {
    const n = await chip(x, taps);
    if (n) btns.push(n);
  }
  return row({ bg: lk.bg, edge: [3, th.line], r: 16, p: [10, 14, 10, 14], gap: 8 },
    { ...tx(clean(b?.textContent), 15, getComputedStyle(b ?? el).color ? lookOf(b ?? el).c : th.text, { wt: 800 }), grow: 1 }, ...btns);
}

async function unitNode(el: HTMLElement, taps: Taps, th: Theme): Promise<N> {
  const kids: N[] = [];
  const ban = el.querySelector<HTMLElement>(':scope > .lp-banner');
  if (ban) {
    const lk = lookOf(ban);
    const k = ban.querySelector('.lp-kicker'), t = ban.querySelector('h2'), s = ban.querySelector('.lp-banner-sub');
    const bar = ban.querySelector<HTMLElement>('.lp-banner-bar > i');
    const f = bar ? Number(/scaleX\(([\d.]+)\)/.exec(bar.style.transform)?.[1] ?? 0) : null;
    const guide = ban.querySelector<HTMLElement>('.cp-guide');
    let g: N | null = null;
    if (guide) {
      const im = await svgArt(guide.querySelector('svg'), 18, '#ffffff');
      g = colN({ al: 'c', gap: 2, p: [8, 4, 8, 4], w: 86, r: 14, bd: [2, alpha(WHITE, 0.35)], bg: alpha(WHITE, 0.12), tap: taps.on(() => guide.click()) },
        im ? artN(im, 18, 18) : null, tx(clean(guide.querySelector('span')?.textContent), 12, WHITE, { wt: 800 }));
    }
    kids.push(row({ bg: lk.bg, edge: [5, lk.edge ?? '#ff0e7d58'], r: 20, minH: 112, p: [14, 10, 14, 16], gap: 10 },
      colN({ grow: 1, gap: 2 },
        k ? tx(clean(k.textContent).toUpperCase(), 12, alpha(WHITE, 0.88), { wt: 900, ls: 1 }) : null,
        t ? tx(clean(t.textContent), 21, WHITE, { wt: 900, lh: 25 }) : null,
        s ? tx(clean(s.textContent), 13, alpha(WHITE, 0.92)) : null,
        f != null ? row({ w: 150, h: 6, r: 3, bg: '#2e000000', clip: true, al: 's' }, row({ h: 6, pw: Math.min(1, Math.max(0, f)), bg: WHITE, r: 3 })) : null),
      g));
  }
  const steps: N[] = [];
  for (const st of el.querySelectorAll<HTMLElement>(':scope > .lp-steps > .lp-step')) steps.push(await stepNode(st, taps, th));
  kids.push(colN({ al: 'c', gap: 24, p: [14, 0, 4, 0] }, ...steps));
  return colN({ gap: 10 }, ...kids);
}

async function stepNode(st: HTMLElement, taps: Taps, th: Theme): Promise<N> {
  const x = parseFloat(st.style.getPropertyValue('--x')) || 0;
  const kids: N[] = [];
  const start = st.querySelector<HTMLElement>(':scope > .lp-start');
  if (start) {
    const lk = lookOf(start);
    kids.push(row({ bg: lk.bg, bd: [2, th.line], edge: [3, th.line], r: 14, p: [7, 14, 7, 14], anim: 'bob', fit: true, k: 'start' },
      tx(clean(start.textContent), 14, lk.c, { wt: 900, ls: 0.8 })), gap(4));
  }
  const node = st.querySelector<HTMLElement>('.lp-node');
  const chestEl = st.querySelector<HTMLElement>('.lp-chest > *');
  if (node) {
    const lk = lookOf(node);
    const ring = st.querySelector<HTMLElement>('.cp-ring');
    const p = ring ? Number(ring.style.getPropertyValue('--p')) || 0 : null;
    const w = node.offsetWidth || 72, h = node.offsetHeight || 66;
    const svg = node.querySelector('svg');
    const im = await svgArt(svg, 34);
    kids.push(row({ w, h, r: h / 2 + 8, bg: lk.bg, edge: [7, lk.edge ?? th.lockedEdge], jc: 'c', tap: taps.on(() => node.click()), label: node.getAttribute('aria-label') ?? '', id: st.classList.contains('is-current') ? 'lead' : undefined },
      im ? artN(im, 34, 34) : null,
      row({ abs: [8, null, null, 14], w: 28, h: 11, r: 6, bg: alpha(WHITE, node.classList.contains('locked') ? 0.5 : 0.35) })));
    // The coin's rounds: Duolingo's ring as a short bar under it (filled a quarter a round).
    if (p != null) kids.push(gap(6), row({ w: 56, h: 8, r: 4, bg: alpha(lk.bg, 0.25), clip: true, al: 's' }, row({ h: 8, pw: Math.min(1, p), bg: lk.bg, r: 4 })));
  } else if (chestEl) {
    const key = `chest:${chestEl.className}:${clean(chestEl.textContent)}`;
    const im = await picture(key, chestEl);
    const w = chestEl.offsetWidth || 70, h = chestEl.offsetHeight || 70;
    kids.push(im ? artN(im, w, h, { tap: taps.on(() => chestEl.click()), label: chestEl.getAttribute('aria-label') ?? '' }) : gap(h));
  }
  const cap = st.querySelector<HTMLElement>(':scope > .lp-cap');
  if (cap) kids.push(gap(6), tx(clean(cap.textContent), 12, th.muted, { wt: 800, ta: 'c', w: 140 }));
  return colN({ al: 'c', w: 160, dx: x }, ...kids);
}

// ---------- list screens (Topics, the Guidebook, the picker) ----------

async function listTree(root: HTMLElement, taps: Taps, th: Theme): Promise<Tree> {
  const back = root.querySelector<HTMLElement>('.back-btn');
  const title = clean(root.querySelector('.lp-title')?.textContent);
  const top = await listTop(title, () => (back ? back.click() : history.back()), taps, th, safe().t);
  const main = root.querySelector<HTMLElement>('.cp-screen-body') ?? root;
  const kids: N[] = [];
  for (const el of main.querySelectorAll<HTMLElement>(':scope > * > *, :scope > *:not(div)')) {
    if (el.closest('[hidden]')) continue;
    if (el.classList.contains('cp-topic-q')) continue; // the search box: the list is short, the phone shows it all
    if (el.classList.contains('cp-topic-list')) { for (const t of el.querySelectorAll<HTMLElement>('.cp-topic')) kids.push(await topicRow(t, taps, th)); continue; }
    if (el.classList.contains('cp-topic')) { kids.push(await topicRow(el, taps, th)); continue; }
    if (el.classList.contains('cp-course')) { kids.push(await courseRow(el, taps, th)); continue; }
    if (el.classList.contains('cp-list')) { for (const t of el.children) kids.push(...(t.classList.contains('cp-course') ? [await courseRow(t as HTMLElement, taps, th)] : domTree([t], taps, th))); continue; }
    kids.push(...domTree([el], taps, th, !!root.closest('.hadithy')));
  }
  return { top, body: colN({ p: [12, 16, 40 + safe().b, 16], gap: 10 }, ...kids), bg: th.bg };
}
async function topicRow(t: HTMLElement, taps: Taps, th: Theme): Promise<N> {
  const n = t.querySelector('.cp-topic-n');
  const lk = n ? lookOf(n) : null;
  return row({ p: [11, 12, 11, 12], r: 12, bg: alpha(th.text, 0.05), gap: 10, op: t.classList.contains('locked') ? 0.75 : 1, tap: taps.on(() => t.click()) },
    { ...tx(clean(t.querySelector('.cp-topic-t')?.textContent), 15, th.text, { wt: 700 }), grow: 1 },
    n ? tx(clean(n.textContent), 13, lk!.c, { wt: t.matches('.on, .done') ? 900 : 700 }) : null);
}
async function courseRow(t: HTMLElement, taps: Taps, th: Theme): Promise<N> {
  const ic = t.querySelector<HTMLElement>('.cp-ic');
  const lk = ic ? lookOf(ic) : null;
  const im = ic ? await svgArt(ic.querySelector('svg'), 26, '#ffffff') : '';
  const on = t.classList.contains('on');
  const smalls = [...t.querySelectorAll('.cp-t small')];
  return row({ p: [12, 12, 12, 12], gap: 12, r: 16, bd: [2, on ? th.accent : th.line], bg: on ? mix(th.accent, th.card, 0.08) : th.card, tap: taps.on(() => t.click()) },
    lk ? row({ w: 46, h: 46, r: 14, bg: lk.bg, edge: [3, lk.edge ?? lk.bg], jc: 'c' }, im ? artN(im, 26, 26) : null) : null,
    colN({ grow: 1, gap: 2 }, tx(clean(t.querySelector('.cp-t b')?.textContent), 16, th.text, { wt: 800 }),
      ...smalls.map((s) => tx(clean(s.textContent), 13, s.classList.contains('cp-done') ? th.accent : th.muted, { wt: s.classList.contains('cp-done') ? 800 : 600 }))));
}

// ---------- a sheet of the page over the screen (the unlock / jump question) ----------

async function sheetNode(d: HTMLDialogElement, taps: Taps, th: Theme): Promise<N> {
  const head = d.querySelector('.sheet-head');
  const title = clean(head?.querySelector('h2, h3, b, strong')?.textContent ?? head?.textContent);
  const x = head?.querySelector<HTMLElement>('button');
  const body = [...d.children].filter((c) => c !== head);
  return colN({ bg: th.card, r: [22, 22, 0, 0], p: [18, 16, 18 + safe().b, 16], gap: 12, sh: [-4, 24, '#33000000'] },
    row({ gap: 8 }, { ...tx(title, 19, th.text, { wt: 900 }), grow: 1 }, x ? row({ w: 36, h: 36, r: 18, jc: 'c', tap: taps.on(() => x.click()), label: '✕' }, tx('✕', 18, th.muted)) : null),
    ...domTree(body, taps, th));
}

async function sheetScreen(d: HTMLDialogElement, taps: Taps, th: Theme): Promise<Tree> {
  const head = d.querySelector('.sheet-head');
  const x = head?.querySelector<HTMLElement>('button');
  const top = await listTop(clean(head?.querySelector('h2')?.textContent), () => (x ? x.click() : d.close()), taps, th, safe().t);
  const kids: N[] = [];
  for (const el of d.querySelectorAll<HTMLElement>('.cp-list > *')) kids.push(el.classList.contains('cp-course') ? await courseRow(el, taps, th) : tx(clean(el.textContent).toUpperCase(), 14, th.muted, { wt: 800, p: undefined }));
  return { top, body: colN({ p: [12, 16, 40 + safe().b, 16], gap: 8 }, ...kids), bg: th.bg };
}

// ---------- the lesson ----------

async function lessonTree(root: HTMLElement, taps: Taps, th: Theme): Promise<Tree> {
  const sf = safe();
  const hadith = root.classList.contains('hadithy');
  const quit = root.querySelector<HTMLElement>('.cl-x');
  const fill = root.querySelector<HTMLElement>('.cl-fill');
  const f = fill ? Number(/scaleX\(([\d.]+)\)/.exec(fill.style.transform)?.[1] ?? 0) : 0;
  const lampEls = [...root.querySelectorAll<HTMLElement>('.cl-top .lamp')];
  const lamps: N[] = [];
  for (const l of lampEls) {
    const out = l.classList.contains('out') || l.classList.contains('off') || getComputedStyle(l).opacity < '0.6';
    const im = await picture(`lamp:${out}`, l);
    if (im) lamps.push(artN(im, l.offsetWidth || 22, l.offsetHeight || 22, { op: out ? 0.35 : 1 }));
  }
  const top = row({ p: [sf.t + 12, 16, 8, 16], gap: 12, bg: th.bg },
    quit ? row({ w: 32, h: 32, jc: 'c', tap: taps.on(() => quit.click()), label: quit.getAttribute('aria-label') ?? '✕' }, tx('✕', 22, th.muted)) : null,
    row({ grow: 1, h: 16, r: 8, bg: alpha(th.text, 0.12), clip: true, al: 's' }, row({ h: 16, pw: Math.min(1, f), r: 8, g: { a: 180, s: [[0, '#ff7bdc5f'], [1, GREEN]] } })),
    lamps.length ? row({ gap: 2, fit: true }, ...lamps) : null);
  const stage = root.querySelector<HTMLElement>('.cl-stage');
  const card = stage?.firstElementChild as HTMLElement | null;
  const kids: N[] = [];
  if (card?.classList.contains('cl-card')) {
    for (const c of card.children) {
      const el = c as HTMLElement;
      if (el.classList.contains('cl-opts')) kids.push(colN({ gap: 10 }, ...[...el.children].map((o) => optNode(o as HTMLElement, taps, th))));
      else if (el.classList.contains('cl-line') || el.classList.contains('cl-bank')) {
        const line = el.classList.contains('cl-line');
        kids.push(row({ wrap: true, gap: 8, jc: line ? 's' : 'c', minH: 60, p: [8, 0, 8, 0], rtl: el.getAttribute('dir') === 'rtl' || undefined },
          ...[...el.children].map((p) => pieceNode(p as HTMLElement, taps, th))));
        if (line) kids.push(colN({ h: 2, bg: alpha(th.text, 0.15) }));
      } else if (el.classList.contains('cl-match')) {
        kids.push(row({ gap: 10, al: 's' }, ...[...el.children].map((col) => colN({ grow: 1, gap: 10 }, ...[...col.children].map((o) => optNode(o as HTMLElement, taps, th))))));
      } else kids.push(...domTree([el], taps, th, hadith));
    }
  } else if (card) kids.push(...domTree([card], taps, th, hadith)); // the lamps panel, the empty / offline note
  const body = colN({ p: [12, 16, 180 + sf.b, 16], gap: 14, k: card ? `c${cardNo(card)}` : 'none' }, ...kids);
  const foot = root.querySelector<HTMLElement>('.cl-foot');
  let dock: N | undefined;
  if (foot && foot.children.length) {
    const sheet = foot.querySelector<HTMLElement>('.cl-sheet');
    if (sheet) {
      const good = sheet.classList.contains('good');
      const ink = good ? GREEN_E : RED_E;
      const ans = sheet.querySelector<HTMLElement>('.cl-ans');
      const flag = sheet.querySelector<HTMLElement>('.cl-flag');
      const next = sheet.querySelector<HTMLElement>('.cl-btn');
      dock = colN({ p: [16, 16, 16 + sf.b, 16], gap: 10, bg: mix(good ? GREEN : RED, th.bg, good ? 0.18 : 0.15), k: good ? 'good' : 'bad' },
        row({ gap: 8 }, { ...tx(clean(sheet.querySelector('strong')?.textContent), 20, ink, { wt: 900 }), grow: 1 },
          flag ? row({ p: [6, 6, 6, 6], tap: taps.on(() => flag.click()), fit: true }, tx(clean(flag.textContent), 13, ink, { wt: 800, op: 0.8 })) : null),
        ans ? (ans.getAttribute('lang') === 'ar' ? arText(clean(ans.textContent), !hadith, 22, th.text, { ta: 's' }) : tx(clean(ans.textContent), 16, th.text)) : null,
        next ? btn(clean(next.textContent), taps.on(() => next.click()), good ? GREEN : RED, good ? GREEN_E : RED_E) : null);
    } else {
      const b = foot.querySelector<HTMLButtonElement>('.cl-btn');
      if (b) dock = colN({ p: [14, 16, 14 + sf.b, 16], bg: th.bg, bd: [0, th.line], k: 'foot' }, colN({ h: 2, bg: alpha(th.text, 0.08), abs: [0, 0, null, 0] }),
        b.disabled ? offBtn(clean(b.textContent), th) : btn(clean(b.textContent), taps.on(() => b.click()), GREEN, GREEN_E));
    }
  }
  const combo = root.querySelector<HTMLElement>('.cl-combo.show');
  if (combo && clean(combo.textContent)) body.kids!.unshift(row({ self: 'c', anim: 'pulse', fit: true, k: 'combo' }, tx(clean(combo.textContent), 30, '#ffff9600', { wt: 900 })));
  return { top, body, dock, bg: th.bg };
}
const cards = new WeakMap<Element, number>();
let cardN = 0;
const cardNo = (el: Element) => { let n = cards.get(el); if (n == null) { n = ++cardN; cards.set(el, n); } return n; };

/** A choice / a match button in its state's colours (on blue, right green, wrong red; never shaken when Arabic). */
function optNode(o: HTMLElement, taps: Taps, th: Theme): N {
  const cl = o.classList;
  const ar = cl.contains('ar') || o.getAttribute('lang') === 'ar';
  const [line, fill, ink] = cl.contains('bad') ? [RED, mix(RED, th.card, 0.12), RED_E] : cl.contains('ok') ? [GREEN, mix(GREEN, th.card, 0.14), GREEN_E]
    : cl.contains('on') ? [BLUE, mix(BLUE, th.card, 0.12), BLUE_E] : [alpha(th.text, 0.15), th.card, th.text];
  const s = clean(o.textContent);
  return colN({ p: [14, 16, 14, 16], r: 16, bd: [2, line], edge: [2, line], bg: fill, op: cl.contains('ok') ? 0.7 : 1, minH: 52, jc: 'c',
    tap: (o as HTMLButtonElement).disabled ? undefined : taps.on(() => o.click()), label: s, k: `o${s}` },
  ar ? arText(s, !o.closest('.hadithy'), 22, ink) : tx(s, 16, ink, { lh: 23 }));
}
function pieceNode(p: HTMLElement, taps: Taps, th: Theme): N {
  const ar = p.classList.contains('ar');
  const s = clean(p.textContent);
  return row({ p: [10, 14, 10, 14], r: 14, bd: [2, alpha(th.text, 0.15)], edge: [2, alpha(th.text, 0.15)], bg: th.card, fit: true, tap: taps.on(() => p.click()), label: s },
    ar ? arText(s, !p.closest('.hadithy'), 22, th.text, { ta: 'c' }) : tx(s, 16, th.text));
}

// ---------- the mirror ----------

export type Kind = 'path' | 'list' | 'lesson';

/** Hands `root` to the phone while it is on screen; returns the stop. */
export function mirror(root: HTMLElement, kind: Kind): () => void {
  const me = {};
  let hidden = false, stopped = false, queued = false, lastCard: Element | null = null, busy = false, again = false;
  const th = () => theme(root, kind === 'lesson');
  const paint = async () => {
    queued = false;
    if (stopped || hidden || !root.isConnected) return;
    if (busy) { again = true; return; }
    busy = true;
    try {
      const taps = new Taps();
      const t = th();
      // A reward moment or a page dialog that is not one of the course's own little sheets (Report with its note, the
      // lamps sheet): the phone's screen steps aside until it is gone, then comes back as it was.
      const open = [...document.querySelectorAll<HTMLDialogElement>('dialog[open]')];
      const ours = open.filter((x) => /(^|\s)cp-/.test(x.className) && !x.querySelector('input, textarea'));
      if (document.querySelector('body > :is(.cel, .gm, .ul), dialog[open] > :is(.cel, .gm, .ul)') || open.length > ours.length) { goneTree(me); return; }
      const sheet = ours[ours.length - 1];
      // A long sheet (the course picker) becomes a screen of its own; a short question rises at the bottom.
      const tree = sheet && sheet.classList.contains('cp-courses') ? await sheetScreen(sheet, taps, t)
        : kind === 'path' ? await pathTree(root, taps, t) : kind === 'list' ? await listTree(root, taps, t) : await lessonTree(root, taps, t);
      if (sheet && !sheet.classList.contains('cp-courses')) tree.dock = await sheetNode(sheet, taps, t);
      const card = root.querySelector('.cl-stage > *');
      const slide = kind === 'lesson' && lastCard && card !== lastCard ? (1 as const) : undefined;
      lastCard = card;
      if (stopped || hidden) return;
      if (kind === 'path' && first) { first = false; tree.at = centreOf(root); }
      await showTree(tree, taps, { slide, by: me });
    } catch (e) { console.error('course mirror', e); } finally {
      busy = false;
      if (again && !stopped) { again = false; queue(); }
    }
  };
  let first = true;
  const queue = () => { if (queued || stopped || hidden) return; queued = true; requestAnimationFrame(() => void paint()); };
  const mo = new MutationObserver(queue);
  mo.observe(root, { subtree: true, childList: true, attributes: true, characterData: true, attributeFilter: ['class', 'style', 'disabled', 'hidden'] });
  // Dialogs opening / closing anywhere, moments coming and going at the top of the page.
  const dmo = new MutationObserver(queue);
  dmo.observe(document.body, { childList: true });
  const omo = new MutationObserver(queue);
  omo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  const onHidden = () => { hidden = true; goneTree(me); };
  const onShown = () => { hidden = false; first = true; queue(); };
  root.addEventListener('screen-hidden', onHidden);
  root.addEventListener('screen-shown', onShown);
  queue();
  return () => {
    stopped = true;
    mo.disconnect(); dmo.disconnect(); omo.disconnect();
    root.removeEventListener('screen-hidden', onHidden);
    root.removeEventListener('screen-shown', onShown);
    goneTree(me);
  };
}
/** Where the path opens: its current step in the middle of the screen (CSS px of the body). */
function centreOf(root: HTMLElement): number | undefined {
  const st = root.querySelector<HTMLElement>('.lp-step.is-current');
  if (!st) return undefined;
  const r = st.getBoundingClientRect(), list = root.querySelector('.lp-list')!.getBoundingClientRect();
  return Math.max(0, r.top - list.top + r.height / 2 - innerHeight / 2 + 60);
}
export { BLUE, BLUE_E, RED, icon, css };

/** The screen handed to the phone when it builds the courses (a no-op elsewhere: the page shows itself). */
export function handOver(root: HTMLElement, kind: Kind): () => void {
  return coursesNative() ? mirror(root, kind) : () => {};
}
