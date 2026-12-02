// Every other reward moment played by the phone (moment.ts): the badge moments of each tier (Bronze's coin toss, Silver's
// khatam lock, Gold's sunburst and laurels, Platinum's petals and pillar, Diamond's beams and orbiting diamonds, the
// Khatm's halo), a tier-up's old badge cracking and shattering, the lantern and star of a goal, a Hifz badge, a won
// app icon, a streak badge's flame. Rather than writing each again, the web moment itself is handed over: celebrate.ts
// builds it as always, it is laid out unseen with its animations running once, and every animation the page would play
// (its CSS keyframes and the illustrated flare's) is read with its timing and turned into the phone's moves on a layer
// per moving part, each drawn once as a picture with what moves on its own left out. What is not CSS (the seed of light,
// the old badge breaking, the counted numbers, the combo) is written here; the page answers the beats with sounds,
// sparks and the character. The web moment stays the fallback.
import { flare, type Rarity } from '../ui/flare';
import { holdPage, popIn } from '../ui/juice';
import type { Sparks } from '../ui/sparks';
import { sfx } from '../ui/sfx';
import { sheet, partAt, type Shot } from './domPicture';
import { Scene, argb, drawCanvas, easeOf, play, ready, want, type MomentEvent, type Played } from './moment';
import './moment.css';

export interface OldParts { wrap: HTMLElement; shardLayer: HTMLElement; ks: HTMLElement[]; shards: { el: HTMLElement; dx: number; dy: number; rot: number }[]; step: number }
export interface CelCtx {
  el: HTMLElement; stage: HTMLElement; ok: HTMLElement; comboPill: HTMLElement;
  /** The counted Light in its pill and the counted days of a streak badge (drawn by the phone from glyphs). */
  lightNum: HTMLElement | null; light: number; count: HTMLElement | null; days: number;
  /** A tier-up: the old badge (cracks, shards) and the new tier's parts, which come in when it breaks. */
  old: OldParts | null; newParts: Node[];
  from: DOMRect | undefined; FLY: number; GATHER: number; T: number;
  /** The illustrated flare's rarity (-1 none), its size; `up`: when the old badge broke (0 without one). */
  rar: Rarity | -1; flareSize: number; flareHold: number; up: number;
  /** When the combo pill pops and the Light counts (ms after the burst). */
  beat: number; epic: boolean;
  /** Left out of the pictures (the character, drawn by the native stage; the sparks' canvas). */
  skip: Element[];
  /** The page's own beats (ms after the burst): sounds, sparks, the character. */
  beats: [number, () => void][];
  makeSparks(): Sparks; mount(gone: () => void): void; onClose(): void;
}

const vars = (el: Element) => {
  const cs = getComputedStyle(el);
  return (k: string, d: string) => cs.getPropertyValue(k).trim() || d;
};
const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

/** Plays a celebration natively. False when it could not start (the caller plays the web moment). */
export async function nativeCelebrate(c: CelCtx): Promise<boolean> {
  const SC = Math.min(3, window.devicePixelRatio || 1);
  const el = c.el;
  const kids = [...c.stage.childNodes];
  if (c.old) c.stage.prepend(...c.newParts);
  el.classList.add('cel-probe');
  const hold = { close: () => { /* set once it plays */ } };
  c.mount(() => hold.close());
  let ok = false;
  const undo: (() => void)[] = [];
  try {
    ok = await build(c, SC, hold, undo);
  } catch (e) { console.warn('[w] native celebrate', e); ok = false; }
  if (!ok) {
    for (const f of undo) f();
    el.classList.remove('cel-probe', 'cel-measure', 'go', 'epic');
    c.stage.replaceChildren(...kids);
    el.remove();
  }
  return ok;
}

// ---------- reading the page's animations
interface Run { kfs: ComputedKeyframe[]; d: number; dl: number; it: number; dir: string; fill: string; easing: string }
type Kind = 'html' | 'svg' | 'img' | 'num';
interface Part {
  el: Element; kind: Kind; runs: Run[]; owner: SVGSVGElement | null;
  r: DOMRect; G: number; px: [number, number]; k: number; base: { x: number; y: number; r: number; sx: number; sy: number; op: number };
  parent: number; layer: number; pic: number; big: boolean;
}

/** x, y, rotation, scale x / y of a computed transform plus the individual properties. */
function poseOf(cs: CSSStyleDeclaration) {
  let x = 0, y = 0, r = 0, sx = 1, sy = 1;
  const m = /matrix\(([^)]+)\)/.exec(cs.transform);
  if (m) {
    const [a, b, cc, d, e, f] = m[1].split(',').map(Number);
    x += e; y += f; sx = Math.hypot(a, b); r = (Math.atan2(b, a) * 180) / Math.PI; sy = sx ? (a * d - b * cc) / sx : 1;
  }
  if (cs.translate && cs.translate !== 'none') { const t = cs.translate.split(/\s+/); x += parseFloat(t[0]) || 0; y += parseFloat(t[1] ?? '0') || 0; }
  if (cs.rotate && cs.rotate !== 'none' && !/^[xyz]\s/.test(cs.rotate)) r += parseFloat(cs.rotate.replace(/^z\s+/, '')) || 0;
  if (cs.scale && cs.scale !== 'none') { const s = cs.scale.split(/\s+/).map(Number); sx *= s[0]; sy *= s[1] ?? s[0]; }
  return { x, y, r, sx, sy, op: Number(cs.opacity) };
}

// ---------- keyframes as the phone takes them
type KF = Keyframe & { translate?: string; rotate?: string; scale?: string };
const pxOf = (s: string, size: number) => (s.endsWith('%') ? (parseFloat(s) / 100) * size : parseFloat(s) || 0);
/** Lengths resolved against the element's own box (the layer's box is padded), SVG user units scaled to CSS px. */
function normKf(k: ComputedKeyframe, w: number, h: number, unit: number): KF & { ry?: number } {
  const o: KF & { ry?: number } = { offset: k.offset ?? undefined, easing: k.easing };
  const v = k as unknown as Record<string, string>;
  if (v.opacity !== undefined) o.opacity = Number(v.opacity);
  else if (v.strokeDashoffset !== undefined) o.opacity = Math.max(0, Math.min(1, 1 - Math.abs(parseFloat(v.strokeDashoffset) || 0)));
  if (v.translate !== undefined) {
    const t = v.translate === 'none' ? ['0px', '0px'] : v.translate.split(/\s+/);
    o.translate = `${pxOf(t[0] ?? '0', w) * unit}px ${pxOf(t[1] ?? '0', h) * unit}px`;
  }
  if (v.scale !== undefined) o.scale = v.scale === 'none' ? '1' : v.scale;
  if (v.rotate !== undefined) {
    const r = v.rotate === 'none' ? '0deg' : v.rotate;
    const m = /^([xyz])\s+(.+)$/.exec(r);
    if (m && m[1] === 'y') o.ry = parseFloat(m[2]) || 0;
    else if (!m || m[1] === 'z') o.rotate = m ? m[2] : r;
  }
  if (v.transform !== undefined) {
    o.transform = v.transform === 'none' ? 'none' : v.transform.replace(/(translate[XY]?)\(([^)]*)\)/g, (_, fn: string, args: string) => {
      const a = args.split(',').map((x) => x.trim());
      if (fn === 'translateX') return `translateX(${pxOf(a[0], w) * unit}px)`;
      if (fn === 'translateY') return `translateY(${pxOf(a[0], h) * unit}px)`;
      return `translate(${pxOf(a[0], w) * unit}px, ${pxOf(a[1] ?? '0', h) * unit}px)`;
    });
  }
  return o;
}

function bez(e: number[] | null, p: number) {
  if (!e) return p;
  const [x1, y1, x2, y2] = e;
  const f = (t: number, a: number, b: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  let lo = 0, hi = 1, t = p;
  for (let i = 0; i < 24; i++) { t = (lo + hi) / 2; if (f(t, x1, x2) < p) lo = t; else hi = t; }
  return f(t, y1, y2);
}
/** A turn about the vertical axis (a coin tossed, a gem spun) as the width it leaves: sampled densely. */
export function resampleFlip(kfs: (KF & { ry?: number })[]): KF[] {
  const n = kfs.length;
  const off = kfs.map((k, i) => (typeof k.offset === 'number' ? k.offset : n > 1 ? i / (n - 1) : 1));
  const track = (get: (k: KF & { ry?: number }) => number | undefined, d: number) => {
    const pts = kfs.map((k, i) => [off[i], get(k), easeOf(k.easing as string)] as const).filter((x) => x[1] !== undefined) as [number, number, number[] | null][];
    if (!pts.length) return () => d;
    if (pts[0][0] > 0) pts.unshift([0, d, null]);
    if (pts[pts.length - 1][0] < 1) pts.push([1, d, null]);
    return (t: number) => {
      let i = 0;
      while (i < pts.length - 2 && t > pts[i + 1][0]) i++;
      const [t0, v0, e] = pts[i], [t1, v1] = pts[i + 1];
      const p = t1 > t0 ? Math.max(0, Math.min(1, (t - t0) / (t1 - t0))) : 1;
      return v0 + (v1 - v0) * bez(e, p);
    };
  };
  const tr = (i: number) => (k: KF) => (k.translate === undefined ? undefined : parseFloat(String(k.translate).split(/\s+/)[i] ?? '0'));
  const sc = (i: number) => (k: KF) => { if (k.scale === undefined) return undefined; const a = String(k.scale).split(/\s+/).map(Number); return a[i] ?? a[0]; };
  const fx = track(tr(0), 0), fy = track(tr(1), 0), fsx = track(sc(0), 1), fsy = track(sc(1), 1);
  const fry = track((k) => k.ry, 0), fr = track((k) => (k.rotate === undefined ? undefined : parseFloat(String(k.rotate))), 0);
  const fop = track((k) => (k.opacity === undefined ? undefined : Number(k.opacity)), 1);
  const hasOp = kfs.some((k) => k.opacity !== undefined);
  const N = 36;
  return Array.from({ length: N + 1 }, (_, j) => {
    const t = j / N;
    const k: KF = { offset: t, translate: `${fx(t)}px ${fy(t)}px`, rotate: `${fr(t)}deg`, scale: `${fsx(t) * Math.cos((fry(t) * Math.PI) / 180)} ${fsy(t)}` };
    if (hasOp) k.opacity = fop(t);
    return k;
  });
}
/** CSS directions: `reverse` mirrored, `alternate` played there and back in one doubled pass. */
function directed(kfs: KF[], dir: string): { kfs: KF[]; twice: boolean } {
  const n = kfs.length;
  const off = kfs.map((k, i) => (typeof k.offset === 'number' ? k.offset : n > 1 ? i / (n - 1) : 1));
  const rev = () => kfs.map((k, i) => ({ ...k, offset: 1 - off[i] })).reverse();
  if (dir === 'reverse') return { kfs: rev(), twice: false };
  if (dir === 'alternate' || dir === 'alternate-reverse') {
    const a = dir === 'alternate' ? kfs.map((k, i) => ({ ...k, offset: off[i] })) : rev();
    const b = (dir === 'alternate' ? rev() : kfs.map((k, i) => ({ ...k, offset: off[i] })));
    return { kfs: [...a.map((k) => ({ ...k, offset: (k.offset as number) / 2 })), ...b.slice(1).map((k) => ({ ...k, offset: 0.5 + (k.offset as number) / 2 }))], twice: true };
  }
  return { kfs, twice: false };
}

async function build(c: CelCtx, SC: number, hold: { close: () => void }, undo: (() => void)[]): Promise<boolean> {
  const el = c.el;
  const W = innerWidth, H = innerHeight;
  const BURST = c.FLY + c.GATHER;
  const inNew = (t: Element) => c.newParts.some((p) => p.contains(t));
  const skipped = (t: Element) => t === c.el || c.skip.some((x) => x.contains(t)) || !!t.closest('.bd-shine, .cel-seed');

  // 1. Every animation the moment would play, with when it starts (the moment's open, the burst, the old badge's break).
  const grabbed: { a: Animation; off: number }[] = [];
  const seen = new Set<Animation>();
  const grab = (off: (t: Element) => number) => {
    for (const a of el.getAnimations({ subtree: true })) {
      if (seen.has(a)) continue;
      seen.add(a);
      const t = (a.effect as KeyframeEffect | null)?.target;
      if (t && !(a.effect as KeyframeEffect).pseudoElement) grabbed.push({ a, off: off(t) });
    }
  };
  grab(() => 0);
  el.classList.add('go');
  if (c.epic) el.classList.add('epic');
  grab((t) => BURST + (inNew(t) ? c.up : 0));
  if (c.rar >= 0) {
    flare(c.stage, c.rar as Rarity, { size: c.flareSize, under: true, hold: c.flareHold });
    grab(() => BURST + c.up);
    await frame(); await frame();
    grab(() => BURST + c.up);
  }
  const runs = new Map<Element, Run[]>();
  for (const { a, off } of grabbed) {
    const ef = a.effect as KeyframeEffect;
    const t = ef.target!;
    if (skipped(t)) continue;
    const tm = ef.getTiming();
    const cur = Number(a.currentTime ?? 0) || 0;
    const r: Run = { kfs: ef.getKeyframes(), d: Number(tm.duration) || 0, dl: off + Number(tm.delay ?? 0) - cur, it: tm.iterations === Infinity ? 0 : Math.max(1, Math.round(Number(tm.iterations ?? 1))),
      dir: String(tm.direction ?? 'normal'), fill: String(tm.fill ?? 'auto'), easing: String(tm.easing ?? 'linear') };
    if (r.d > 0) { if (!runs.has(t)) runs.set(t, []); runs.get(t)!.push(r); }
  }
  for (const { a } of grabbed) if (!(a instanceof CSSAnimation)) a.cancel();
  el.classList.remove('cel-probe');
  el.classList.add('cel-measure');

  // 2. The parts: what moves, plus what comes in at a moment of its own (the stage, the new tier, the old badge's pieces)
  //    and the counted numbers.
  const forced: Element[] = [c.stage, ...c.newParts.filter((x): x is Element => x instanceof Element), c.comboPill];
  // Pictures inside the moment (an app icon…): a foreignObject shot cannot load their URL, so each is drawn on its own.
  forced.push(...Array.from(c.el.querySelectorAll('img')));
  if (c.old) forced.push(c.old.wrap, ...c.old.ks, ...c.old.shards.map((x) => x.el));
  const nums = [c.lightNum, c.count].filter((x): x is HTMLElement => !!x);
  const set = new Set<Element>([...runs.keys(), ...forced, ...nums].filter((x) => x.isConnected && !skipped(x)));
  const order = [...set].sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  // The numbers keep their final width (the pill is laid out round the whole count).
  if (c.lightNum) c.lightNum.textContent = `+${c.light}`;
  if (c.count) c.count.textContent = String(c.days);
  const bases = new Map<Element, Part['base']>();
  for (const e of order) {
    bases.set(e, poseOf(getComputedStyle(e)));
    const st = (e as HTMLElement).style;
    const was = e.getAttribute('style');
    undo.push(() => { if (was === null) e.removeAttribute('style'); else e.setAttribute('style', was); e.removeAttribute('data-nl'); });
    const svgKid = e instanceof SVGElement && !(e instanceof SVGSVGElement);
    if (!(svgKid && e.hasAttribute('transform'))) { st.transform = 'none'; st.translate = 'none'; st.rotate = 'none'; st.scale = 'none'; }
    e.setAttribute('data-nl', '');
  }
  undo.push(() => { for (const x of el.querySelectorAll('[data-nlt]')) x.removeAttribute('data-nlt'); });
  for (const x of c.skip) if (el.contains(x)) { x.setAttribute('data-nl', ''); undo.push(() => x.removeAttribute('data-nl')); }
  const parts: Part[] = [];
  const idx = new Map<Element, number>();
  for (const e of order) {
    const kind: Kind = nums.includes(e as HTMLElement) ? 'num' : e instanceof HTMLImageElement || e instanceof HTMLCanvasElement ? 'img'
      : e instanceof SVGElement && !(e instanceof SVGSVGElement) ? 'svg' : 'html';
    const owner = kind === 'svg' ? (e as SVGElement).ownerSVGElement : null;
    if (kind === 'svg' && !owner) continue;
    const r = (owner ?? e).getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    const cs = getComputedStyle(e);
    const big = r.width * r.height > 0.3 * W * H;
    const G = kind === 'img' || kind === 'num' || big ? 0 : Math.round(Math.max(12, Math.min(64, Math.max(r.width, r.height) * 0.32)));
    let px: [number, number] = [r.width / 2, r.height / 2], k = 1;
    const to = cs.transformOrigin.split(/\s+/).map((x) => parseFloat(x) || 0);
    if (kind === 'svg') {
      const g = e as SVGGraphicsElement;
      const root = owner!.getScreenCTM(), local = g.getScreenCTM();
      if (root && local) {
        k = Math.hypot(local.a, local.b);
        let pt: DOMPoint;
        if (cs.transformBox === 'fill-box') { const b = g.getBBox(); pt = new DOMPoint(b.x + to[0], b.y + to[1]).matrixTransform(local); }
        else { const vb = owner!.viewBox.baseVal; pt = new DOMPoint((vb?.x ?? 0) + to[0], (vb?.y ?? 0) + to[1]).matrixTransform(root); }
        px = [pt.x - r.left, pt.y - r.top];
      }
    } else px = [to[0] ?? r.width / 2, to[1] ?? r.height / 2];
    let parent = -1;
    for (let p = e.parentElement as Element | null; p && p !== el; p = p.parentElement) if (idx.has(p)) { parent = idx.get(p)!; break; }
    idx.set(e, parts.length);
    parts.push({ el: e, kind, runs: runs.get(e) ?? [], owner, r, G, px, k, base: bases.get(e)!, parent, layer: -1, pic: 0, big });
  }

  // 3. The pictures: each part with its moving children left out; the big soft ones (flash, sweep) at one px per CSS px.
  const shotOf = (p: Part): Shot => {
    const box = p.owner ?? p.el;
    const root: Partial<CSSStyleDeclaration> = { position: 'relative', inset: 'auto', left: '0', top: '0', margin: '0', marginLeft: `${p.G}px`, marginTop: `${p.G}px`,
      width: `${p.r.width}px`, height: `${p.r.height}px`, boxSizing: 'border-box', opacity: '1', transform: 'none', translate: 'none', rotate: 'none', scale: 'none', visibility: 'visible' };
    return {
      el: box as HTMLElement, w: p.r.width + 2 * p.G, h: p.r.height + 2 * p.G, root,
      before: p.kind === 'svg' ? () => { for (const x of el.querySelectorAll('[data-nlt]')) x.removeAttribute('data-nlt'); p.el.setAttribute('data-nlt', ''); } : undefined,
      fix: (clone) => {
        clone.style.marginTop = `${p.G}px`;
        const self = p.kind === 'svg' ? clone.querySelector('[data-nlt]') : clone;
        if (!self) return;
        if (p.kind === 'svg') {
          for (const x of clone.querySelectorAll<SVGElement>('*')) {
            if (x === self || x.contains(self) || self.contains(x) || x.closest('defs')) continue;
            x.style.opacity = '0';
          }
          (self as SVGElement).style.opacity = '1';
        }
        for (const x of self.querySelectorAll<HTMLElement>('[data-nl]')) if (x !== self) x.style.opacity = '0';
      },
    };
  };
  const shotParts = parts.filter((p) => p.kind === 'html' || p.kind === 'svg');
  const small = shotParts.filter((p) => !p.big), large = shotParts.filter((p) => p.big);
  const cut = (sh: Awaited<ReturnType<typeof sheet>>, i: number, p: Part, scale: number) => {
    const at = partAt(sh, sh.at[i]);
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round((p.r.width + 2 * p.G) * scale)); cv.height = Math.max(1, Math.round((p.r.height + 2 * p.G) * scale));
    cv.getContext('2d')!.drawImage(at.canvas, 0, Math.round(at.y * scale), cv.width, cv.height, 0, 0, cv.width, cv.height);
    return cv;
  };
  const sheetS = small.length ? sheet(small.map(shotOf), SC) : null;
  const sheetL = (sheetS ? sheetS.catch(() => null) : Promise.resolve(null)).then(() => (large.length ? sheet(large.map(shotOf), 1) : null));
  const tag = Math.random().toString(36).slice(2);
  small.forEach((p, i) => { p.pic = want(`cel|${tag}|s${i}`, async () => { const sh = await sheetS!; return cut(sh, i, p, SC); }); });
  large.forEach((p, i) => { p.pic = want(`cel|${tag}|l${i}`, async () => { const sh = await sheetL; return sh ? cut(sh, i, p, 1) : null; }); });
  for (const p of parts) if (p.kind === 'img') {
    const cv = drawCanvas(p.r.width, p.r.height, SC, (g) => { try { g.drawImage(p.el as CanvasImageSource, 0, 0, p.r.width, p.r.height); } catch { /* not loaded */ } });
    p.pic = want(`cel|${tag}|i${parts.indexOf(p)}`, () => cv);
  }
  // Glyphs of a counted number, in its own font.
  const glyphOf = (e: HTMLElement, r: DOMRect) => {
    const cs = getComputedStyle(e);
    const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const mg = document.createElement('canvas').getContext('2d')!;
    mg.font = font;
    const gw = mg.measureText('0').width;
    // Text filled by its background (a gradient clipped to the letters): fill with that gradient, top to bottom.
    const clip = (cs.backgroundClip || (cs as unknown as Record<string, string>).webkitBackgroundClip || '').includes('text');
    const stops = clip ? cs.backgroundImage.match(/rgba?\([^)]*\)|#[0-9a-f]{3,8}/gi) ?? [] : [];
    const ink = stops.length ? stops.join(',') : cs.color;
    const i = want(`glyphs|${font}|${ink}|${SC}|${Math.round(r.height)}`, () => drawCanvas(gw * 11, r.height, SC, (g) => {
      let fill: string | CanvasGradient = cs.color;
      if (stops.length) {
        const gr = g.createLinearGradient(0, 0, 0, r.height);
        stops.forEach((c, k) => gr.addColorStop(stops.length > 1 ? k / (stops.length - 1) : 0, c));
        fill = gr;
      }
      g.font = font; g.fillStyle = fill; g.textAlign = 'center'; g.textBaseline = 'middle';
      '0123456789+'.split('').forEach((ch, j) => g.fillText(ch, gw * j + gw / 2, r.height / 2 + 1));
    }));
    return { i, gw, rtl: cs.direction === 'rtl', align: cs.textAlign };
  };

  // 4. The scene.
  const v = vars(el);
  const night = v('--rw-night', '#0d1f2a'), night3 = v('--rw-night3', '#030809');
  const s = new Scene(W, H);
  s.own.push(...parts.map((p) => p.pic).filter(Boolean));
  const rootL = s.layer({ k: 1, c: argb(night3), x: 0, y: 0, w: W, h: H, op: 0 });
  s.layer({ k: 3, st: [[0, argb(night)], [1, argb(night3)]], cx: 0.5, cy: 0.4, rx: 0.9, ry: 0.6, x: 0, y: 0, w: W, h: H, p: rootL });
  const boxOf = (p: Part) => ({ x: p.r.left - p.G, y: p.r.top - p.G });
  const shines: number[] = [];
  for (const p of parts) {
    const b = boxOf(p);
    const par = p.parent >= 0 ? parts[p.parent] : null;
    const pb = par ? boxOf(par) : { x: 0, y: 0 };
    const w = p.r.width + 2 * p.G, h = p.r.height + 2 * p.G;
    const common = { x: b.x - pb.x, y: b.y - pb.y, w, h, ox: (p.G + p.px[0]) / w, oy: (p.G + p.px[1]) / h, p: par ? par.layer : rootL, op: p.base.op };
    if (p.kind === 'num') {
      const g = glyphOf(p.el as HTMLElement, p.r);
      p.layer = s.layer({ k: 2, i: g.i, gw: g.gw, al: 1, pre: p.el === c.lightNum ? 1 : 0, v: 0, ...common });
    } else if (p.pic) p.layer = s.layer({ i: p.pic, ...common });
    else p.layer = s.layer({ k: 1, c: '#00000000', ...common });
  }
  // The badges' shine: a soft band sweeping across, kept to the badge's own shape (its mask picture).
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) for (const sl of el.querySelectorAll<HTMLElement>('.bd-shine-l')) {
    let host: Part | null = null;
    for (let q: Element | null = sl.parentElement; q && q !== el; q = q.parentElement) if (idx.has(q)) { host = parts[idx.get(q)!]; break; }
    const url = /url\("(data:[^"]+)"\)/.exec(sl.style.cssText)?.[1];
    if (!host || host.layer < 0 || !url) continue;
    const r = sl.getBoundingClientRect(), hb = boxOf(host);
    const im = new Image();
    im.src = url;
    try { await im.decode(); } catch { continue; }
    const mask = s.layer({ i: want(`shine|${url.length}|${Math.round(r.width)}|${SC}`, () => drawCanvas(r.width, r.height, SC, (g) => g.drawImage(im, 0, 0, r.width, r.height))),
      x: r.left - hb.x, y: r.top - hb.y, w: r.width, h: r.height, p: host.layer, op: 0 });
    const bw = r.width * 0.4, bh = r.height * 1.2;
    shines.push(s.layer({ k: 4, an: 90, st: [[0, '#00ffffff'], [0.5, '#8cffffff'], [1, '#00ffffff']], x: r.left - hb.x - r.width * 0.6, y: r.top - hb.y - r.height * 0.1,
      w: bw, h: bh, ox: 1.5, oy: 1 / 12, p: host.layer, mk: mask, op: 1 }), bw * 4.464, bh * 0.5417);
  }
  const stageR = c.stage.getBoundingClientRect();
  const SEED = 160;
  const cx = stageR.left + stageR.width / 2, cy = stageR.top + stageR.height / 2;
  const n2 = v('--rw-n2', '#ffb84a'), n3 = v('--rw-n3', '#ffd36b'), hi = v('--rw-hi', '#ffe9a8');
  const seed = s.layer({ k: 1, c: '#00000000', x: cx - SEED / 2, y: cy - SEED / 2, w: SEED, h: SEED, op: 0 });
  s.layer({ k: 3, st: [[0, argb(n3, 0.55)], [0.35, argb(n3, 0.3)], [1, argb(n3, 0)]], cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5, x: 0, y: 0, w: SEED, h: SEED, p: seed });
  s.layer({ k: 3, st: [[0, '#ffffffff'], [0.18, '#ffffffff'], [0.4, argb(hi)], [0.7, argb(n2)], [1, argb(n2, 0)]], cx: 0.5, cy: 0.485, rx: 0.15, ry: 0.15, x: 0, y: 0, w: SEED, h: SEED, p: seed });

  const L = (e: Element | null | undefined) => (e && idx.has(e) ? parts[idx.get(e)!].layer : -1);
  const okR = c.ok.getBoundingClientRect();
  const skipRegion = s.region(null, ['skip'], 'skip', false);
  const closeRegion = s.region(null, [], 'ok', false, true);
  const okBtn = s.region([okR.left - 8, okR.top - 8, okR.width + 16, okR.height + 16], [], 'ok', true, true);
  const has = !!(c.from && c.from.width);
  const stageL = L(c.stage);

  const moves = (p: Part) => {
    const w = p.r.width, h = p.r.height;
    for (const r of p.runs) {
      let kfs: KF[] = r.kfs.map((k) => normKf(k, w, h, p.kind === 'svg' ? p.k : 1));
      if (kfs.some((k) => (k as { ry?: number }).ry !== undefined)) kfs = resampleFlip(kfs as (KF & { ry?: number })[]);
      const dd = directed(kfs, r.dir);
      s.anim(p.layer, dd.kfs, { d: r.d * (dd.twice ? 2 : 1), dl: Math.max(0, r.dl), it: dd.twice && r.it ? Math.ceil(r.it / 2) : r.it, easing: r.easing, fill: r.fill === 'both' || r.fill === 'backwards' ? 'both' : 'forwards' });
      // An animation without a forward fill leaves its part as it was at rest.
      if (r.it && (r.fill === 'none' || r.fill === 'backwards' || r.fill === 'auto')) s.set(p.layer, p.base, Math.max(0, r.dl) + r.d * r.it);
    }
  };
  s.cue('in', () => {
    s.anim(rootL, [{ opacity: 0 }, { opacity: 1 }], { d: 300, easing: 'ease-out' });
    for (const p of parts) {
      const b = p.base;
      if (b.x || b.y || b.r || b.sx !== 1 || b.sy !== 1) s.set(p.layer, { x: b.x, y: b.y, r: b.r, sx: b.sx, sy: b.sy });
    }
    // Nothing of the stage before the burst; the new tier only once the old badge broke.
    if (stageL >= 0) { s.set(stageL, { op: 0 }); s.set(stageL, { op: parts[idx.get(c.stage)!].base.op }, BURST); }
    for (const n of c.newParts) { const l = L(n as Element); if (l >= 0) { s.set(l, { op: 0 }); s.set(l, { op: parts[idx.get(n as Element)!].base.op }, BURST + c.up); } }
    for (const p of parts) moves(p);
    for (let i = 0; i < shines.length; i += 3) {
      const [l, dx, dy] = [shines[i], shines[i + 1], shines[i + 2]];
      s.anim(l, [{ transform: 'translate(0px, 0px) rotate(20deg)', offset: 0 }, { transform: 'translate(0px, 0px) rotate(20deg)', offset: 0.62, easing: 'ease-in-out' },
        { transform: `translate(${dx}px, ${dy}px) rotate(20deg)`, offset: 1 }], { d: 5000, dl: BURST + 600, it: 0, fill: 'both' });
    }
    // The seed: from the Claim button to the middle, gathers, bursts.
    const T = c.T;
    const dx = has ? c.from!.left + c.from!.width / 2 - cx : 0, dy = has ? c.from!.top + c.from!.height / 2 - cy : 40;
    const k0 = has ? Math.max(0.2, Math.min(3, c.from!.width / 48)) : 0.2, k1 = has ? Math.max(0.2, Math.min(3, c.from!.height / 48)) : 0.2;
    s.anim(seed, [
      { transform: `translate(${dx}px, ${dy}px) scale(${k0}, ${k1})`, opacity: 0.9, offset: 0 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - (has ? 70 : 0)}px) scale(.8)`, opacity: 1, offset: (c.FLY * 0.55) / T },
      { transform: 'translate(0px, 0px) scale(1)', offset: c.FLY / T },
      { transform: 'translate(0px, 0px) scale(.62)', offset: BURST / T },
      { transform: 'translate(0px, 0px) scale(2.6)', opacity: 0, offset: 1 },
    ], { d: T, easing: 'cubic-bezier(.3, 0, .2, 1)', fill: 'both' });
    s.hap(0, [8]);
    s.at(BURST, () => {
      s.ev(0, 'burst');
      s.tap(0, skipRegion, true);
      // A tier-up: the old badge comes out of the burst, shudders while the cracks run through it, and breaks.
      const o = c.old;
      if (o) {
        const wl = L(o.wrap);
        if (wl >= 0) {
          s.anim(wl, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.1)', offset: 0.6 }, { opacity: 1, transform: 'scale(1)' }], { d: 380, easing: 'cubic-bezier(.2,1,.4,1)', fill: 'both' });
          [430, 560, 680, 780].forEach((ms, i) => s.at(ms, () => {
            const kl = L(o.ks[i]);
            if (kl >= 0) s.anim(kl, [{ opacity: 0 }, { opacity: 0.95 }], { d: 90 });
            s.anim(wl, [{ transform: 'rotate(0deg)' }, { transform: `rotate(${i % 2 ? 7 : -7}deg) scale(${1 - i * 0.015})` }, { transform: 'rotate(0deg)' }], { d: 110, easing: 'ease-out' });
            s.ev(0, `crack:${i}`);
            s.hap(0, [6 + i * 3]);
          }));
          s.at(880, () => {
            s.anim(wl, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.18)' }], { d: 160, easing: 'ease-in' });
            for (const k of o.ks) { const kl = L(k); if (kl >= 0) s.anim(kl, [{ opacity: 0 }], { d: 160 }); }
            for (const x of o.shards) {
              const sl = L(x.el);
              if (sl >= 0) s.anim(sl, [
                { opacity: 1, transform: 'translate(0px,0px) rotate(0deg) scale(1)' },
                { opacity: 1, transform: `translate(${x.dx * 0.7}px,${x.dy * 0.7 - 30}px) rotate(${x.rot * 0.7}deg) scale(.9)`, offset: 0.55 },
                { opacity: 0, transform: `translate(${x.dx}px,${x.dy + 40}px) rotate(${x.rot}deg) scale(.5)` },
              ], { d: 720, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'both' });
            }
            s.ev(0, 'break');
            s.hap(0, [18, 30, 10]);
          });
        }
      }
      // The combo pill, the counted Light, the counted days.
      s.at(c.beat, () => { const cl = L(c.comboPill); if (cl >= 0 && c.comboPill.textContent) popIn(s.rec(cl), { delay: 120 }); });
      const ln = L(c.lightNum);
      if (ln >= 0) { s.count(ln, 0, c.light, 900, c.beat + 150); s.ev(c.beat + 150, 'n'); }
      const cn = L(c.count);
      if (cn >= 0) s.count(cn, 0, c.days, 1000, 350);
      c.beats.forEach(([ms], i) => s.ev(ms, `p:${i}`));
      s.tap(2000 - BURST, skipRegion, false);
      s.tap(2000 - BURST, closeRegion, true);
    });
  });
  // A tap during the opening shows the end at once; the next closes.
  s.cue('skip', () => {
    s.tap(0, skipRegion, false);
    s.tap(0, closeRegion, true);
    const ln = L(c.lightNum), cn = L(c.count);
    if (ln >= 0) s.count(ln, c.light, c.light, 1);
    if (cn >= 0) s.count(cn, c.days, c.days, 1);
    if (stageL >= 0) s.set(stageL, { op: 1 });
    for (const n of c.newParts) { const l = L(n as Element); if (l >= 0) s.set(l, { op: 1 }); }
    if (c.old) { const wl = L(c.old.wrap); if (wl >= 0) s.set(wl, { op: 0 }); for (const k of c.old.ks) { const kl = L(k); if (kl >= 0) s.set(kl, { op: 0 }); } for (const x of c.old.shards) { const sl = L(x.el); if (sl >= 0) s.set(sl, { op: 0 }); } }
  }, { fin: true });
  s.data.start = 'in';

  // 5. Played; the page answers the beats.
  const fx = c.makeSparks();
  let played: Played | null = null;
  let closed = false;
  let resolveDone!: () => void;
  const done = new Promise<void>((r) => { resolveDone = r; });
  const timers: number[] = [];
  const close = () => {
    if (closed) return;
    closed = true;
    timers.forEach(clearTimeout);
    window.removeEventListener('hashchange', close);
    document.removeEventListener('keydown', onKey);
    fx.stop();
    holdPage(false);
    c.onClose();
    void (played?.end(260) ?? Promise.resolve()).then(() => { el.remove(); resolveDone(); });
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
  const on = (e: MomentEvent) => {
    const [n, arg] = e.n.split(':');
    const i = Number(arg);
    if (n === 'p') c.beats[i]?.[1]();
    else if (n === 'crack' && c.old) sfx.tap(0.35 + i * 0.15, Math.min(4, c.old.step + 1));
    else if (n === 'break') { fx.burst(cx, cy, 70, 1.05); sfx.pop(2); }
    else if (n === 'n') { for (let k = 0; k < 8; k++) timers.push(window.setTimeout(() => sfx.tick(), 70 + k * 105)); }
    else if (n === 'skip') { /* shown at once on the phone */ }
    else if (n === 'ok') close();
  };
  const first = parts.filter((p) => p.pic && (p.el === c.stage || c.stage.contains(p.el))).map((p) => p.pic).slice(0, 12);
  await ready(first, 1500);
  try {
    played = await play(s, on);
  } catch { return false; }
  hold.close = close;
  window.addEventListener('hashchange', close);
  document.addEventListener('keydown', onKey);
  holdPage(true);
  await done;
  return true;
}
