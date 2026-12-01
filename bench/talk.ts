// Talking mouth PREVIEW (cute redesign, 2026-12-01). Not part of the app: the owner turned the talking mouth off on
// 2026-11-30 and wants to see it first. The app's own actor draws each character; this page swaps only the mouth of
// the face as built (`.fg-x0` in the head layer) for nine v5-style mouth shapes, timed to the words of a short line.
// scripts/talk-video.mjs renders it frame by frame through window.__frame(t) at 60 fps.
//
//   bench/talk.html           the video's stage (?t=1.2 holds one moment)
//   bench/talk.html?sheet=1   the nine shapes on every character, still (for the up-close check)
//
// Rules kept: the mouth sits to one side like the v5 smile; an 'o' inside a beard reads as a clown nose, so a beard's
// O and U are open mouths instead; no star eyes or blush on men (the faces are the actor's own).
import { actor, type Actor } from '../src/ui/actor';
import { DEFAULT, encode, normalize, type Fig } from '../src/ui/figure';

// ---------- the nine mouth shapes (head units, like figure.ts) ----------
/** a half width · curve: how much the lip line dips in the middle · top / bot: opening above / below the line ·
 *  e: 1 pointed corners … .5 round · tT / tB: upper / lower teeth · tg: tongue · up: tongue tip raised · lip: closed
 *  line thickness · dy: the line raised (−) or lowered. */
type MP = { a: number; curve: number; top: number; bot: number; e: number; tT: number; tB: number; tg: number; up: number; lip: number; dy: number };
type Vis = 'rest' | 'MBP' | 'AH' | 'EE' | 'OH' | 'OO' | 'FV' | 'L' | 'S';
const P = (a: number, curve: number, top: number, bot: number, e: number, tT = 0, tB = 0, tg = 0, up = 0, lip = 6, dy = 0): MP => ({ a, curve, top, bot, e, tT, tB, tg, up, lip, dy });
const VIS: Record<Vis, MP> = {
  rest: P(17, 8, 0, 0, 1),                          // the v5 side smile, closed
  MBP: P(13, 3, 0, 0, 1, 0, 0, 0, 0, 7.5, 1),        // m b p: lips pressed
  AH: P(16, 5, 1.5, 15, .58, 4, 0, 1, 0, 6, -3),      // a: wide open, upper teeth, tongue
  EE: P(19, 6, 1, 7, .85, 4.2, 2.6, .3, 0, 6, -3),     // e i y: wide, teeth top and bottom
  OH: P(10.5, 2, 5, 10, .5, 1.5, 0, .6, 0, 6, -1),    // o: rounded
  OO: P(8, 1, 3.5, 6, .5, 0, 0, .3, 0, 6, 0),        // u w r: small and round
  FV: P(13, 3, .6, 4.2, .9, 6, 0, 0, 0, 6, -2),      // f v: upper teeth resting on the lower lip (drawn as a lip line)
  L: P(15, 5, 1.5, 9, .7, 3.5, 0, 1, 1, 6, -3),       // l t d n th: tongue tip up behind the teeth
  S: P(17, 5, 1, 6.4, .9, 3, 2.6, 0, 0, 6, -3),       // s z k g ch: teeth nearly together, a dark slit between
};
/** A beard: round O and U read as a clown nose, so they open like a small smile instead. */
const BEARD: Partial<Record<Vis, MP>> = {
  OH: P(13, 4, 1.5, 11, .62, 3.5, 0, .8, 0, 6, -3),
  OO: P(10.5, 3, 1, 6, .7, 2.6, 0, .4, 0, 6, -2),
};
const KEYS = Object.keys(VIS.rest) as (keyof MP)[];
const mix = (p: MP, q: MP, k: number): MP => Object.fromEntries(KEYS.map((key) => [key, p[key] + (q[key] - p[key]) * k])) as MP;
const shapeOf = (v: Vis, beard: boolean) => (beard && BEARD[v]) || VIS[v];

const MOUTH = '#B03A3A', TONGUE = '#F15A5A';
const n2 = (v: number) => v.toFixed(2);
let uid = 0;
/** One mouth at (mx, my) (the v5 smile's place), `sd` its side, `line` the lips' colour (skin on a beard). */
function mouthSvg(m: MP, mx: number, my: number, sd: number, line: string, beard: boolean): string {
  const N = 48;
  const us = Array.from({ length: N + 1 }, (_, i) => -Math.cos((Math.PI * i) / N));
  const mid = (u: number) => my - 5 + m.dy + m.curve * (1 - u * u) - 2 * sd * u;
  const g = (u: number) => Math.pow(Math.max(0, 1 - u * u), m.e);
  const X = (u: number) => mx + m.a * u;
  const topY = (u: number) => mid(u) - m.top * g(u), botY = (u: number) => mid(u) + m.bot * g(u);
  const pts = (f: (u: number) => number, list: number[]) => list.map((u) => `${n2(X(u))},${n2(f(u))}`).join(' L');
  const open = m.top + m.bot;
  let s = '';
  if (open > .6) {
    const id = `tk${++uid}`;
    const d = `M${pts(topY, us)} L${pts(botY, [...us].reverse())} Z`;
    const vis = Math.min(1, (open - .6) / 2.2);
    s += `<g opacity="${n2(vis)}"><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${MOUTH}"/><g clip-path="url(#${id})">`;
    // The tongue first, the teeth over it.
    if (m.tg > .05) {
      const ry = (3 + 4 * m.tg) * (1 - .25 * m.up), rx = m.a * (.62 - .2 * m.up);
      const cy = botY(0) + 2 - m.up * m.bot * .42;
      s += `<ellipse cx="${n2(mx + 2 * sd)}" cy="${n2(cy)}" rx="${n2(rx)}" ry="${n2(ry)}" fill="${TONGUE}"/>`;
    }
    if (m.tT > .1) s += `<path d="M${pts((u) => topY(u) - 3, us)} L${pts((u) => topY(u) + m.tT * Math.sqrt(g(u)), [...us].reverse())} Z" fill="#fff"/>`;
    if (m.tB > .1) s += `<path d="M${pts((u) => botY(u) - m.tB * Math.sqrt(g(u)), us)} L${pts((u) => botY(u) + 3, [...us].reverse())} Z" fill="#fff"/>`;
    s += '</g>';
    // f / v: the lower lip tucked up under the teeth, a soft line along the bottom of the opening.
    if (m.tT > 5) s += `<path d="M${pts((u) => botY(u) + 1, us.slice(6, N - 5))}" fill="none" stroke="${line}" stroke-width="${n2(4 * Math.min(1, (m.tT - 5) * 2))}" stroke-linecap="round"/>`;
    // On a beard a thin rim of skin keeps the opening clear of the dark hair.
    if (beard) s += `<path d="${d}" fill="none" stroke="${line}" stroke-width="2.6" stroke-linejoin="round"/>`;
    s += '</g>';
  }
  // The closed lips: the smile's line, fading out as the mouth opens.
  const lineK = Math.max(0, Math.min(1, (3.2 - open) / 2.6));
  // It thins rather than fades: a half-transparent line over a dark beard turned muddy brown.
  if (lineK > .08) s += `<path d="M${pts(mid, us)}" fill="none" stroke="${line}" stroke-width="${n2(m.lip * Math.sqrt(lineK))}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return s;
}

// ---------- the line and its timing ----------
/** "Assalamu alaykum. Let's read together." as mouth shapes, ms each (a calm adult pace). */
const LINE: { w: string; v: [Vis, number][] }[] = [
  { w: 'Assalamu', v: [['AH', 120], ['S', 95], ['AH', 85], ['L', 70], ['AH', 90], ['MBP', 85], ['OO', 120]] },
  { w: 'alaykum.', v: [['AH', 90], ['L', 70], ['AH', 85], ['EE', 95], ['S', 70], ['OO', 95], ['MBP', 130]] },
  { w: '', v: [['rest', 260]] },
  { w: "Let's", v: [['L', 75], ['EE', 110], ['S', 60], ['S', 90]] },
  { w: 'read', v: [['OO', 85], ['EE', 150], ['L', 80]] },
  { w: 'together.', v: [['L', 65], ['OO', 85], ['S', 70], ['EE', 105], ['L', 75], ['AH', 120], ['OO', 90]] },
];
type Seg = { v: Vis; t0: number; t1: number; word: number };
function plan(rate: number): { segs: Seg[]; words: { w: string; t0: number; t1: number }[]; end: number } {
  const segs: Seg[] = [], words: { w: string; t0: number; t1: number }[] = [];
  let t = 0;
  LINE.forEach((wd, i) => {
    const w0 = t;
    for (const [v, ms] of wd.v) { const d = ms / 1000 / rate; segs.push({ v, t0: t, t1: t + d, word: i }); t += d; }
    if (wd.w) words.push({ w: wd.w, t0: w0, t1: t });
  });
  return { segs, words, end: t };
}
const smooth = (x: number) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
/** The mouth at `t` seconds into the line: each shape blends into the next over its boundary (coarticulation). */
function mouthAt(segs: Seg[], t: number, beard: boolean): MP {
  const rest = shapeOf('rest', beard);
  if (t <= 0 || !segs.length) return rest;
  const all: Seg[] = [{ v: 'rest', t0: -1, t1: 0, word: -1 }, ...segs, { v: 'rest', t0: segs[segs.length - 1].t1, t1: 1e9, word: -1 }];
  let i = all.findIndex((s) => t >= s.t0 && t < s.t1);
  if (i < 0) i = all.length - 1;
  const cur = all[i];
  let m = shapeOf(cur.v, beard);
  // Into this shape from the one before (first half of the blend) and on towards the next (second half).
  const blend = (a: Seg, b: Seg) => Math.min(.075, .8 * Math.min(a.t1 - a.t0, b.t1 - b.t0));
  if (i > 0) { const pr = all[i - 1], h = blend(pr, cur) / 2; if (t < cur.t0 + h) m = mix(shapeOf(pr.v, beard), m, smooth(.5 + (t - cur.t0) / (2 * h))); }
  if (i < all.length - 1) { const nx = all[i + 1], h = blend(cur, nx) / 2; if (t > cur.t1 - h) m = mix(m, shapeOf(nx.v, beard), smooth((t - (cur.t1 - h)) / (2 * h))); }
  return m;
}

// ---------- the cast ----------
const q = new URLSearchParams(location.search);
const CAST: { name: string; fig: Partial<Fig>; rate: number }[] = [
  { name: 'Man', fig: { hold: 0 }, rate: 1 },
  { name: 'Woman', fig: { body: 1, head: 4, headC: 2, hold: 0 }, rate: 1.02 },
  { name: 'Boy', fig: { body: 2, head: 0, hair: 6, hold: 0 }, rate: 1.1 },
  { name: 'Girl', fig: { body: 3, head: 4, headC: 5, hold: 0 }, rate: 1.12 },
];

type Who = { a: Actor; f: Fig; beard: boolean; mouths: { host: SVGGElement; orig: Element; g: SVGGElement; mx: number; my: number; sd: number; line: string }[] };
/** Takes over the mouth of the face as built in every drawing of `a` that shows one. */
function rigMouth(a: Actor, f: Fig): Who {
  const beard = f.body === 0 && f.beard > 0;
  const mouths: Who['mouths'] = [];
  for (const host of a.el.querySelectorAll<SVGGElement>('.fg-x0')) {
    const orig = [...host.children].find((c) => c.tagName === 'path' && c.getAttribute('stroke-width') === '6' && !c.hasAttribute('transform'));
    if (!orig) continue;
    const m = orig.getAttribute('d')!.match(/^M(-?[\d.]+),(-?[\d.]+) Q(-?[\d.]+),(-?[\d.]+) (-?[\d.]+),(-?[\d.]+)$/);
    if (!m) continue;
    const x0 = +m[1], y0 = +m[2], x2 = +m[5];
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'talk-mouth');
    host.insertBefore(g, host.lastElementChild);   // under the nose, where the smile was
    (orig as SVGElement).style.display = 'none';
    mouths.push({ host, orig, g, mx: (x0 + x2) / 2, my: y0 + 3, sd: Math.sign(x2 - x0) || 1, line: orig.getAttribute('stroke')! });
  }
  return { a, f, beard, mouths };
}
function setMouth(w: Who, m: MP) { for (const x of w.mouths) x.g.innerHTML = mouthSvg(m, x.mx, x.my, x.sd, x.line, w.beard); }

function make(c: typeof CAST[number], width: number): Who {
  const f = normalize({ ...DEFAULT, ...c.fig } as Fig);
  const a = actor('talk-actor', encode(f))!;
  a.el.style.cssText = `position:absolute;left:0;top:0;width:${width}px;display:block`;
  a.el.style.setProperty('--dart', '-3s');
  return rigMouth(a, f);
}

// ---------- the sheet: nine shapes × four characters (?sheet=1) ----------
if (q.get('sheet')) {
  document.body.style.cssText = 'margin:0;background:#5b3fbf;font:800 15px Nunito,sans-serif;color:#fff';
  const names: Vis[] = ['rest', 'MBP', 'AH', 'EE', 'OH', 'OO', 'FV', 'L', 'S'];
  const label: Record<Vis, string> = { rest: 'rest', MBP: 'm b p', AH: 'a', EE: 'e i', OH: 'o', OO: 'u w r', FV: 'f v', L: 'l t d n', S: 's k g' };
  const grid = document.createElement('div');
  grid.id = 'sheet';
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(9,170px);gap:8px;padding:14px;width:max-content';
  document.body.append(grid);
  for (const n of names) { const h = document.createElement('div'); h.textContent = label[n]; h.style.cssText = 'text-align:center'; grid.append(h); }
  for (const c of CAST) {
    for (const n of names) {
      const cell = document.createElement('div');
      cell.style.cssText = 'position:relative;width:170px;height:190px;overflow:hidden;border-radius:14px;background:#6a50cc';
      const w = make(c, 300);
      setMouth(w, shapeOf(n, w.beard));
      cell.append(w.a.el);
      grid.append(cell);
      requestAnimationFrame(() => {
        const hd = w.a.el.querySelector('.fg-hn .fg-head') ?? w.a.el.querySelector('.fg-head');
        const r = hd!.getBoundingClientRect(), cr = cell.getBoundingClientRect();
        w.a.el.style.left = `${85 - (r.left - cr.left + r.width / 2)}px`;
        w.a.el.style.top = `${92 - (r.top - cr.top + r.height * .5)}px`;
      });
    }
  }
  document.getAnimations().forEach((an) => an.pause());
  (window as unknown as { __ready: boolean }).__ready = true;
} else {
  // ---------- the video ----------
  const W = 540, H = 960;
  const stage = document.createElement('div');
  stage.id = 'stage';
  stage.style.cssText = `position:relative;overflow:hidden;width:${W}px;height:${H}px;background:#5b3fbf;font-family:Nunito,sans-serif`;
  document.body.append(stage);
  const title = document.createElement('div');
  title.style.cssText = 'position:absolute;left:0;right:0;top:34px;text-align:center;color:#fff;font:900 30px Nunito;letter-spacing:-.3px';
  title.textContent = 'Talking mouth · preview';
  const sub = document.createElement('div');
  sub.style.cssText = 'position:absolute;left:0;right:0;bottom:0;min-height:96px;text-align:center;color:#fff;font:900 32px/1.25 Nunito;padding:20px 22px 44px;border-radius:28px 28px 0 0;background:#261668';
  const tag = document.createElement('div');
  tag.style.cssText = 'position:absolute;left:0;right:0;top:78px;text-align:center;color:#d9cffc;font:800 20px Nunito';

  // Grid: four at once, each speaking in turn. Close-ups: one head each, near enough to read every shape.
  const gridL = document.createElement('div'), closeL = document.createElement('div');
  for (const l of [gridL, closeL]) { l.style.cssText = 'position:absolute;inset:0'; stage.append(l); }
  stage.append(title, tag, sub);
  const GW = 236;
  const spot = document.createElement('div');
  spot.style.cssText = 'position:absolute;width:256px;height:316px;border-radius:28px;background:rgba(255,255,255,.12);opacity:0';
  gridL.append(spot);
  const gridW = CAST.map((c, i) => {
    const w = make(c, GW);
    const box = document.createElement('div');
    box.style.cssText = `position:absolute;left:${i % 2 ? 282 : 22}px;top:${i < 2 ? 150 : 470}px;width:${GW}px;height:300px`;
    box.append(w.a.el);
    gridL.append(box);
    return w;
  });
  const CW = 1000;
  const closeW = CAST.map((c) => {
    const w = make(c, CW);
    const box = document.createElement('div');
    box.style.cssText = 'position:absolute;inset:0;opacity:0';
    box.append(w.a.el);
    closeL.append(box);
    return w;
  });

  // The timeline.
  const plans = CAST.map((c) => plan(c.rate));
  const LEAD = .5, GAP = .45, XF = 1 / 120, CLOSE_LEAD = .55, CLOSE_TAIL = .7;
  const turns: { who: number; close: boolean; t0: number }[] = [];
  let t = LEAD;
  CAST.forEach((_, i) => { turns.push({ who: i, close: false, t0: t }); t += plans[i].end + GAP; });
  t += .35;
  const closeAt: number[] = [];
  CAST.forEach((_, i) => { closeAt.push(t); turns.push({ who: i, close: true, t0: t + CLOSE_LEAD }); t += CLOSE_LEAD + plans[i].end + CLOSE_TAIL; });
  const END = t + .2;
  const gridEnd = closeAt[0];

  let placed = false;
  function place() {
    // Each close-up centres its head (measured once, at rest) a little above the middle of the frame.
    closeW.forEach((w) => {
      const hd = w.a.el.querySelector('.fg-hn .fg-head') ?? w.a.el.querySelector('.fg-head');
      const r = hd!.getBoundingClientRect(), sr = stage.getBoundingClientRect();
      w.a.el.style.left = `${W / 2 - (r.left - sr.left + r.width / 2)}px`;
      w.a.el.style.top = `${430 - (r.top - sr.top + r.height * .5)}px`;
    });
    placed = true;
  }
  const offs = new Map<Element, number>();
  [...gridW, ...closeW].forEach((w, i) => offs.set(w.a.el, [0, 2.7, 5.1, 1.3][i % 4]));
  const ownerOf = (an: Animation) => { const tg = (an.effect as KeyframeEffect | null)?.target; for (const [el, o] of offs) if (tg && el.contains(tg)) return o; return 0; };

  async function frame(t: number) {
    if (!placed) { await document.fonts.load('900 30px Nunito', 'Talking'); await document.fonts.ready; place(); }
    for (const an of document.getAnimations()) { an.pause(); an.currentTime = (t + ownerOf(an)) * 1000; }
    const inClose = t >= gridEnd;
    // Straight cuts: grid → first close-up, then close-up → close-up (a fade showed one drawing through the other).
    const k = smooth((t - gridEnd) / XF);
    gridL.style.opacity = `${1 - k}`;
    closeW.forEach((w, i) => {
      const a0 = closeAt[i], a1 = closeAt[i + 1] ?? 1e9;
      const o = Math.min(smooth((t - a0) / XF), 1 - smooth((t - a1) / XF));
      (w.a.el.parentElement as HTMLElement).style.opacity = `${Math.max(0, o)}`;
    });
    // Mouths and a small nod with the words.
    let spoken: { words: { w: string; t0: number; t1: number }[]; lt: number; who: number } | null = null;
    [gridW, closeW].forEach((set, close) => set.forEach((w, i) => {
      const tr = turns.find((x) => x.who === i && x.close === !!close)!;
      const lt = t - tr.t0;
      setMouth(w, mouthAt(plans[i].segs, lt, w.beard));
      const hn = w.a.el.querySelector<HTMLElement>('.fg-hn');
      const talking = lt > 0 && lt < plans[i].end;
      const wave = talking ? Math.sin(lt * Math.PI * 2 / 1.25) * smooth(lt / .3) * smooth((plans[i].end - lt) / .3) : 0;
      if (hn) hn.style.transform = `rotate(${(wave * 1.6).toFixed(3)}deg) translateY(${(-Math.abs(wave) * .6).toFixed(2)}%)`;
      if (lt > -.4 && lt < plans[i].end + .5 && !!close === inClose) spoken = { words: plans[i].words, lt, who: i };
    }));
    // The line, with the word being said lit.
    const sp = spoken as { words: { w: string; t0: number; t1: number }[]; lt: number; who: number } | null;
    if (sp && !inClose) { spot.style.left = `${(sp.who % 2 ? 282 : 22) - 10}px`; spot.style.top = `${(sp.who < 2 ? 150 : 470) - 8}px`; spot.style.opacity = `${smooth((sp.lt + .4) / .3) * smooth((plans[sp.who].end + .5 - sp.lt) / .3)}`; } else spot.style.opacity = '0';
    if (sp) {
      sub.innerHTML = sp.words.map((x) => `<span style="opacity:${sp.lt >= x.t0 - .02 ? 1 : .45};color:${sp.lt >= x.t0 - .02 && sp.lt < x.t1 ? '#FFD84A' : '#fff'}">${x.w}</span>`).join(' ');
      tag.textContent = CAST[sp.who].name;
    }
    // The bar stays; the words fade between turns.
    if (sp) sub.style.setProperty('--k', `${smooth((sp.lt + .4) / .25) * smooth((plans[sp.who].end + .5 - sp.lt) / .25)}`);
    if (!sp) sub.innerHTML = '&nbsp;';
    else for (const el of sub.children) (el as HTMLElement).style.opacity = `${+(el as HTMLElement).style.opacity * +sub.style.getPropertyValue('--k')}`;
    if (inClose) { let c = 0; closeAt.forEach((a0, i) => { if (t >= a0 + XF / 2) c = i; }); tag.textContent = CAST[c].name; }
    else if (!sp) tag.textContent = '';
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  }
  Object.assign(window, { __frame: frame, __end: END });
  if (q.get('t')) frame(+q.get('t')!);
}
