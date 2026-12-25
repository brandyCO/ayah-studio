// The Studio's bars in the phone's own code (Marwan 2026-12-24: "native for launch"; rules in docs/native.md): the top
// bar (close, other ayat, drafts, quality, Export), the transport (time, back to the start, play, undo, redo, full
// screen) and the tool bar (the tools, a tool's options or a selected block's actions). Each is a tree of the one native
// screen kit built from a plain model the editor hands over and the theme's own CSS (tokens.ts), placed where the page's
// bar holds its place (that bar is kept, unseen, so the grid stays as it is). A tap runs the model's function. The
// preview (StudioPreview.java) and the timeline sit between them; panels still open from the page, and the tool bar
// steps aside under them. Where the phone has no kit, or refuses, the page's bars come back.
import { nativeBar, ic, type Act, type NativeBar } from '../readerBars';
import { row, colN, txt, art, artN, safe, type N } from '../nativeUi';
import { cssBox, cssText, cssWH } from '../tokens';

export interface Btn extends Act { off?: boolean; sel?: boolean; pic?: () => Node }
export interface TopModel { close: Btn; ayah: Btn; drafts: Btn; quality: Btn; exp: Btn }
export interface TransportModel { time: string; restart: Btn; play: Btn; undo: Btn; redo: Btn; full: Btn }
export interface ToolModel { back: Btn | null; items: Btn[]; key: string }

type Tap = (f: () => void) => string;
const S = ['studio'];

/** A round .ctl as the CSS draws it (an icon in the text colour), dimmed when off. */
async function ctl(b: Btn, tap: Tap, cls = '<button> ctl', isz = 22): Promise<N> {
  const [w] = cssWH(cls, S), t = cssText(cls, S), c = t.c ?? '#ffffffff', size = w || 40;
  return row({ tap: b.off ? undefined : tap(b.on), label: b.label, w: size, h: size, r: size / 2, jc: 'c', op: b.off ? 0.3 : undefined },
    await ic(b.icon ?? 'close', isz, c));
}

let picN = 0;
const picKeys = new WeakMap<() => Node, string>();
/** A tool's own picture (a colour dot) sent once as art; else its icon. */
async function toolIcon(b: Btn, c: string): Promise<N> {
  if (b.pic) {
    let key = picKeys.get(b.pic);
    if (!key) picKeys.set(b.pic, key = `stp:${++picN}`);
    const el = b.pic(); const k = el instanceof Element ? await art(key, el, 26, 26).catch(() => '') : '';
    if (k) return artN(key, 26, 26);
  }
  return ic(b.icon ?? 'more', 26, c);
}

let mcx: CanvasRenderingContext2D | null = null;
function textW(text: string, font: string): number {
  mcx ??= document.createElement('canvas').getContext('2d');
  if (!mcx) return text.length * 9;
  mcx.font = font;
  return mcx.measureText(text).width;
}
/** The ayah chip gets what the row leaves: at most 46 % of the width (the web's .top-ayat), and never more than the room
 *  left beside ✕, drafts and the right side (1080P + Export). On a 360 px phone it used to push drafts over "1080P" (run 475). */
function chipW(text: string, right: number): { fit?: boolean; w?: number; clip?: boolean } {
  const need = textW(text, '800 13px Nunito') + 20 + 4 + 14;
  const room = innerWidth - 20 - 8 - right - 40 * 2 - 6 * 2;
  const max = Math.max(60, Math.floor(Math.min(innerWidth * 0.46, room)));
  return need > max ? { w: max, clip: true } : { fit: true };
}

async function topTree(m: TopModel, tap: Tap): Promise<N> {
  const box = cssBox('<header> studio-top', S);
  const chip = cssBox('<button> chip top-ayat', ['studio', 'studio-top']), ct = cssText('<button> chip top-ayat', ['studio', 'studio-top']);
  const q = cssText('<button> quality', ['studio', 'studio-top']);
  const ex = cssBox('<button> primary brand-btn export-open', ['studio', 'studio-top']), et = cssText('<button> primary brand-btn export-open', ['studio', 'studio-top']);
  const p = box.p ?? [8, 10, 8, 10];
  // Room the right side takes (measured with a margin, as Arabic labels use another face): quality (text + 16 icon +
  // gap 2 + padding 16), gap 10, Export (text + padding 26).
  const qz = q.z ?? 15, ez = et.z ?? 13;
  const right = textW(m.quality.text ?? '', `650 ${qz}px Nunito`) * 1.15 + 34 + 10 + textW(m.exp.text ?? m.exp.label, `700 ${ez}px Nunito`) * 1.15 + 26 + 8;
  return row({ ...box, p: [p[0] + safe().t, p[1], p[2], p[3]], jc: 'b', gap: 8 },
    row({ gap: 6, grow: 1 },
      await ctl(m.close, tap),
      row({ ...chip, ...chipW(m.ayah.text ?? '', right), tap: tap(m.ayah.on), label: m.ayah.label, h: 32, minH: undefined, gap: 4, jc: 'c' },
        txt(m.ayah.text ?? '', { ...ct, z: 13, wt: 800, f: undefined, ln: 1 }), await ic('down', 14, ct.c ?? '#ff1f2a37')),
      await ctl(m.drafts, tap)),
    row({ gap: 10, fit: true },
      row({ fit: true, tap: tap(m.quality.on), label: m.quality.label, p: [6, 8, 6, 8], gap: 2 },
        txt(m.quality.text ?? '', { ...q, ln: 1 }), await ic('down', 16, q.c ?? '#ffffffff')),
      row({ ...ex, fit: true, tap: m.exp.off ? undefined : tap(m.exp.on), label: m.exp.label, op: m.exp.off ? 0.4 : undefined, jc: 'c' },
        txt(m.exp.text ?? m.exp.label, { ...et, ln: 1 }))));
}

async function transportTree(m: TransportModel, tap: Tap): Promise<N> {
  const t = cssText('<span> time', ['studio', 'transport']);
  return row({ p: [2, 6, 2, 14], jc: 'b' },
    row({ grow: 1 }, txt(m.time, { ...t, op: 0.85, ln: 1 })),
    row({ gap: 4, fit: true }, await ctl(m.restart, tap), await ctl(m.play, tap, '<button> ctl play', 28)),
    row({ grow: 1, jc: 'e', gap: 2 }, await ctl(m.undo, tap), await ctl(m.redo, tap), await ctl(m.full, tap)));
}

async function toolTree(m: ToolModel, tap: Tap): Promise<N> {
  const box = cssBox('<nav> toolbar', S), within = ['studio', 'toolbar'];
  const t = cssText('<button> tool', within), on = cssText('<button> tool on', within).c ?? t.c, back = cssText('<button> tool back', within);
  const one = async (b: Btn, isBack = false): Promise<N> => {
    const c = isBack ? back.c ?? t.c! : b.sel ? on! : t.c!;
    return colN({ k: b.label, tap: b.off ? undefined : tap(b.on), label: b.label, al: 'c', jc: 'c', gap: 5, p: [6, 6, 6, 6], w: isBack ? 58 : 72, op: b.off ? 0.3 : undefined },
      isBack ? await ic('back', 26, c) : await toolIcon(b, c),
      txt(b.text ?? b.label, { ...t, c, ln: 1 }));
  };
  const kids = [...(m.back ? [await one(m.back, true)] : []), ...(await Promise.all(m.items.map((b) => one(b))))];
  return row({ ...box, p: [8, 6, 10 + safe().b, 6] }, row({ hs: true, id: `st-tools:${m.key}`, gap: 2, grow: 1, jc: 'c' }, ...kids));
}

/** Benches: the three trees as the phone would get them. */
export async function studioTrees(t: TopModel, r: TransportModel, b: ToolModel): Promise<N[]> {
  const tap: Tap = () => 'x';
  return [await topTree(t, tap), await transportTree(r, tap), await toolTree(b, tap)];
}

export interface StudioBars { top(m: TopModel): void; transport(m: TransportModel): void; tools(m: ToolModel): void; place(): void; stop(): void }

/** The three bars, or null where the phone has no kit. `where` gives each page bar's box (its place on screen), `up`
 *  says whether it shows now (a panel over the tool bar, full screen, the export page, a dialog). */
export function studioBars(where: (k: 'top' | 'transport' | 'tools') => DOMRect | null, up: (k: 'top' | 'transport' | 'tools') => boolean,
  fail: (why: unknown) => void): StudioBars | null {
  const from = (k: 'transport' | 'tools') => () => { const r = where(k); return r ? Math.max(0, innerHeight - r.bottom) : 0; };
  const top = nativeBar<TopModel>({ sid: 'st-top', side: 'top', own: true, z: 22, draw: topTree, up: () => up('top'), fail });
  const trn = nativeBar<TransportModel>({ sid: 'st-trn', side: 'bottom', own: true, full: true, z: 22, draw: transportTree, bottom: from('transport'), up: () => up('transport'), fail });
  const tls = nativeBar<ToolModel>({ sid: 'st-tools', side: 'bottom', own: true, full: true, z: 22, draw: toolTree, bottom: from('tools'), up: () => up('tools'), fail });
  if (!top || !trn || !tls) { for (const b of [top, trn, tls]) b?.stop(); return null; }
  const all: NativeBar<unknown>[] = [top, trn, tls] as NativeBar<unknown>[];
  return {
    top: (m) => top.set(m), transport: (m) => trn.set(m), tools: (m) => tls.set(m),
    place: () => { for (const b of all) b.place(); },
    stop: () => { for (const b of all) b.stop(); },
  };
}
