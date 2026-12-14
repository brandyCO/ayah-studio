// The Learn path's living pictures played by the phone (going native; owner 2026-12-02: "they must also play on slow
// phones natively"). The page draws each part of a picture (livingPics.ts) once, at the phone's pixel size, and hands
// the phone those pictures and the loops; the phone (StageLiving.java / StagePlugin.swift) plays the loops on its own
// clock at the picture's place in the page, so every phone sees them move at 60 fps, slow ones included, and the page
// does no work for them at all. Masks and gradients cost nothing there: they are already in the pictures.
//
// Placing, the band and covering are remoteFolk.ts's (the same as the path's people): while something lies over a
// picture, the page shows its own copy again.
import { call, dpr } from './stage';
import { addLiving, livingShown } from './remoteFolk';
import { LIVING, livingStill, sleep, wake, type Key, type Loop, type Part } from '../ui/livingPics';

/** A part as the phone reads it: picture id, its box (units), pivot, opacity, parent, round window, loops. */
interface NPart { i: number; b: number[]; o?: number[]; op?: number; p?: number; rd?: number[]; a?: { d: number; dl?: number; tr: { p: number; t: number[]; v: number[]; e: (number[] | null)[] }[] }[] }

const EASE: Record<string, number[] | null> = {
  linear: null, ease: [0.25, 0.1, 0.25, 1], 'ease-in': [0.42, 0, 1, 1], 'ease-out': [0, 0, 0.58, 1], 'ease-in-out': [0.42, 0, 0.58, 1],
};
const ease = (e?: string): number[] | null => {
  if (!e) return null;
  if (e in EASE) return EASE[e];
  const m = /cubic-bezier\(([^)]+)\)/.exec(e);
  const v = m?.[1].split(',').map(Number);
  return v && v.length === 4 && v.every((x) => isFinite(x)) ? v : null;
};

// x, y, rotate, scale x, scale y, opacity: as livingPics.ts `frame()` gives them to Web Animations (translate and scale
// are set whole, so a key holding one axis holds the other at rest).
const PROPS: [number, (q: Key) => number | undefined][] = [
  [0, (q) => (q.x !== undefined || q.y !== undefined ? q.x ?? 0 : undefined)],
  [1, (q) => (q.x !== undefined || q.y !== undefined ? q.y ?? 0 : undefined)],
  [2, (q) => q.r],
  [3, (q) => (q.s !== undefined || q.sx !== undefined || q.sy !== undefined ? q.sx ?? q.s ?? 1 : undefined)],
  [4, (q) => (q.s !== undefined || q.sx !== undefined || q.sy !== undefined ? q.sy ?? q.s ?? 1 : undefined)],
  [5, (q) => q.op],
];
export function loopOut(a: Loop) {
  const tr = [];
  for (const [p, get] of PROPS) {
    const ks = a.k.filter((q) => get(q) !== undefined);
    if (ks.length) tr.push({ p, t: ks.map((q) => q.t), v: ks.map((q) => get(q)!), e: ks.map((q) => ease(q.e)) });
  }
  return { d: a.d, dl: a.delay ?? 0, tr };
}

/** The picture's parts, parents before their children (the order the page stacks them). */
export function flat(parts: Part[]): { p: Part; up: number }[] {
  const out: { p: Part; up: number }[] = [];
  const add = (p: Part, up: number) => { const i = out.length; out.push({ p, up }); for (const c of p.kids ?? []) add(c, i); };
  for (const p of parts) add(p, -1);
  return out;
}

// What the page draws outside the box (masks reach 20 units past it): the pictures cover −20 … 220.
const PAD = 20, SPAN = 200 + 2 * PAD;
let nextImg = 2_000_000, nextId = 3_000_000;
const made = new Map<string, Promise<string | null>>();

/** One part's drawing as a picture cropped to what it holds; null when it draws nothing. Light on slow phones: what
 *  it covers is found on a quarter-size copy, only that piece is drawn full size, and the PNG is made off the page's
 *  thread (toBlob). */
export async function raster(svg: string, scale: number): Promise<{ png: string; b: number[] } | null> {
  const px = Math.ceil(SPAN * scale);
  const src = svg.replace(/viewBox="0 0 200 200"/, `viewBox="${-PAD} ${-PAD} ${SPAN} ${SPAN}" width="${px}" height="${px}"`);
  const im = new Image();
  im.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(src)}`;
  await im.decode();
  const q = 4, sp = Math.ceil(px / q);
  const sc = document.createElement('canvas');
  sc.width = sp; sc.height = sp;
  const sg = sc.getContext('2d', { willReadFrequently: true })!;
  sg.drawImage(im, 0, 0, sp, sp);
  const d = sg.getImageData(0, 0, sp, sp).data;
  let x0 = sp, y0 = sp, x1 = -1, y1 = -1;
  for (let y = 0; y < sp; y++) for (let x = 0, i = y * sp * 4 + 3; x < sp; x++, i += 4) {
    if (d[i]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  if (x1 < 0) return null;
  // Back to full size, a small cell of margin round it (a faint edge the small copy rounded away).
  const X0 = Math.max(0, (x0 - 1) * q), Y0 = Math.max(0, (y0 - 1) * q);
  const X1 = Math.min(px, (x1 + 2) * q), Y1 = Math.min(px, (y1 + 2) * q), w = X1 - X0, h = Y1 - Y0;
  const o = document.createElement('canvas');
  o.width = w; o.height = h;
  o.getContext('2d', { willReadFrequently: true })!.drawImage(im, X0, Y0, w, h, 0, 0, w, h);
  const blob = await new Promise<Blob | null>((ok) => o.toBlob(ok, 'image/png'));
  if (!blob) return null;
  const png = await new Promise<string>((ok, no) => {
    const r = new FileReader();
    r.onload = () => { const u = String(r.result); ok(u.slice(u.indexOf(',') + 1)); };
    r.onerror = no;
    r.readAsDataURL(blob);
  });
  return { png, b: [X0 / scale - PAD, Y0 / scale - PAD, w / scale, h / scale] };
}

const idle = () => new Promise<void>((ok) => ('requestIdleCallback' in window ? requestIdleCallback(() => ok(), { timeout: 600 }) : setTimeout(ok, 30)));

/** The picture's parts drawn and handed to the phone once per size: its JSON (pictures already on the phone). */
function build(id: string, px: number): Promise<string | null> {
  const key = `${id}|${px}`;
  let p = made.get(key);
  if (!p) {
    p = (async () => {
      const pic = LIVING[id];
      if (!pic) return null;
      const scale = px / 200, out: NPart[] = [];
      for (const { p: part, up } of flat(pic.parts)) {
        await idle(); // one part a quiet moment: the path keeps scrolling smoothly while pictures are made
        const r = part.svg ? await raster(part.svg, scale).catch(() => null) : null;
        let i = -1;
        if (r) { i = nextImg++; await call('remoteImg', { i, d: r.png }); }
        const n: NPart = { i, b: r?.b ?? [0, 0, 0, 0] };
        if (part.o) n.o = part.o;
        if (part.op !== undefined) n.op = part.op;
        if (up >= 0) n.p = up;
        if (part.round) n.rd = part.round;
        if (part.a?.length) n.a = part.a.map(loopOut);
        out.push(n);
      }
      return JSON.stringify({ parts: out });
    })().catch(() => null);
    made.set(key, p);
  }
  return p;
}

let io: IntersectionObserver | null = null;
interface W { id: number; state: 0 | 1 | 2 | 3; fallback: () => void } // 0 new, 1 making, 2 on the phone, 3 the page's
const regs = new WeakMap<Element, W>();

/** Hands the picture at `root` (livingPics.ts `livingEl`) to the phone when it first comes near the screen; `fallback`
 *  lets the page play it if the phone cannot. False when it is no picture of the set. */
export function watchNative(root: HTMLElement, fallback: () => void): boolean {
  const pic = root.dataset.lv;
  if (!pic || !LIVING[pic]) return false;
  regs.set(root, { id: nextId++, state: 0, fallback });
  io ??= new IntersectionObserver((es) => {
    for (const e of es) {
      const el = e.target as HTMLElement, r = regs.get(el);
      if (!r) continue;
      if (!el.isConnected) { io!.unobserve(el); continue; }
      if (r.state === 0 && e.isIntersecting) start(el, r, e.boundingClientRect.width);
      else if (r.state === 2) livingShown(r.id, e.isIntersecting);
    }
  }, { rootMargin: '60% 0px' }); // well ahead: a screen the phone scrolls (screenNative.ts) tells the page its place only every 100 ms
  io.observe(root);
  return true;
}

function start(root: HTMLElement, r: W, w: number) {
  const pic = root.dataset.lv!;
  r.state = 1;
  const give = () => { r.state = 3; io?.unobserve(root); r.fallback(); };
  if (!w) { give(); return; }
  const px = Math.min(1200, Math.round(w * Math.min(3, dpr())));
  void build(pic, px).then(async (json) => {
    if (!root.isConnected) return;
    if (!json) { give(); return; }
    await call('remoteLiving', { id: r.id, data: json });
    addLiving(r.id, root, (phone) => {
      // While the phone plays it the page's copy is there but unseen (it still answers "what is here" for covering).
      root.style.opacity = phone ? '0' : '';
      if (phone || livingStill()) sleep(root); else wake(root);
    });
    r.state = 2;
    // Shown now if it still is: the observer reports again on the next change only.
    const q = root.getBoundingClientRect();
    livingShown(r.id, q.bottom > -120 && q.top < innerHeight + 120);
  }).catch(give);
}
