// The Studio's panels in the phone's own code (Marwan 2026-12-24: "the studio native and ready"; rules in docs/native.md).
// Each panel helper in the editor (chips, rows, notes, sections, on/off, sliders, tabs, tiles) hands over a plain model
// of what it shows and what a tap does (`tag()`), built from the project at the same moment as the page's own control;
// the phone lays the sheet out with the one native screen kit and the theme's CSS (tokens.ts). A panel holding anything
// without a model (a search box, the colour grid, the media library) stays the page's own until it gets one. Sliders are
// kit pads: a tap or a drag along the track sets the value when the finger lifts (the preview follows then).
import { nativeBar, ic, type NativeBar } from '../readerBars';
import { row, colN, txt, art, artN, Ui, hex, type N } from '../nativeUi';
import { cssBox, cssText } from '../tokens';

import type { PM } from './panelModel';
export type { PM };

export interface PanelModel { title: string; resetLabel: string; doneLabel: string; reset: (() => void) | null; done: () => void; scrub: { v: number; max: number; set(t: number): void } | null; body: PM[]; h: number; key: string }

type Tap = (f: () => void) => string;
const S = ['studio', 'sheet'];
let artN0 = 0;
const artKeys = new WeakMap<Element, string>();
/** pads (sliders) by id → what a finished stroke sets */
const pads = new Map<string, (v: number) => void>();
let padSeq = 0;

async function slider(label: string, show: string, v: number, set: (v: number) => void, t: ReturnType<typeof cssText>, muted: ReturnType<typeof cssText>, accent: string, track: string): Promise<N> {
  const id = `stp${++padSeq}`;
  pads.set(id, set);
  const p = Math.min(1, Math.max(0, v));
  return colN({ gap: 2 },
    label || show ? row({ jc: 'b' }, txt(label, { ...muted, ln: 1, grow: 1 }), txt(show, { ...t, z: 13, wt: 700, ln: 1 })) : null,
    // The pad takes the finger (tap or drag); ink is clear, the track below shows the value.
    colN({ tr: id, c: '#00000000', z: 1, h: 30, jc: 'c', label },
      row({ h: 18 },
        row({ pw: p, h: 4, r: 2, bg: accent }),
        row({ w: 18, h: 18, r: 9, bg: '#ffffffff', sh: [0, 2, '#40000000'] }),
        row({ grow: 1, h: 4, r: 2, bg: track }))));
}

async function draw(m: PanelModel, tap: Tap): Promise<N> {
  pads.clear();
  const box = cssBox('<section> sheet', ['studio']);
  const title = cssText('<h2>', ['studio', 'sheet', 'sheet-head']), t = cssText('<span> sub-row', ['studio', 'sheet', 'panel']);
  const muted = cssText('<span> muted small', ['studio', 'sheet', 'panel']), note = cssText('<p> muted small', ['studio', 'sheet', 'panel']);
  const sec = cssText('<p> panel-section', ['studio', 'sheet', 'panel']);
  const chip = cssBox('<button> chip', ['studio', 'sheet', 'panel', 'chips']), chipT = cssText('<button> chip', ['studio', 'sheet', 'panel', 'chips']);
  const chipOn = cssBox('<button> chip on', ['studio', 'sheet', 'panel', 'chips']), chipOnT = cssText('<button> chip on', ['studio', 'sheet', 'panel', 'chips']);
  const tab = cssText('<button> tab', ['studio', 'sheet', 'panel', 'tabs']), tabOn = cssText('<button> tab on', ['studio', 'sheet', 'panel', 'tabs']);
  const tileB = cssBox('<button> tile', ['studio', 'sheet', 'panel', 'tiles']), tileOn = cssBox('<button> tile on', ['studio', 'sheet', 'panel', 'tiles']);
  const tileT = cssText('<span> tile-label', ['studio', 'sheet', 'panel', 'tiles', 'tile']);
  const tileArt = cssBox('<span> tile-art', ['studio', 'sheet', 'panel', 'tiles', 'tile']);
  const accent = chipOn.bg ?? '#ff3dd1ad', textC = t.c ?? '#ffffffff', track = '#40ffffff';
  const chipsN = (x: Extract<PM, { k: 'chips' }>) => row({ hs: true, id: `stc:${m.key}:${x.items.map((i) => i.label).join('|').slice(0, 40)}`, gap: 8 },
    ...x.items.map((it, i) => row({ ...(it.on ? chipOn : chip), fit: true, k: it.label, tap: it.off || it.on ? undefined : tap(() => x.pick(i)), label: it.label, op: it.off ? 0.4 : undefined, jc: 'c' },
      txt(it.label, { ...(it.on ? chipOnT : chipT), ln: 1 }))));
  const tileN = async (x: Extract<PM, { k: 'tile' }>, w: number): Promise<N> => {
    let pic: N | null = null;
    if (x.art) {
      let key = artKeys.get(x.art);
      if (!key) artKeys.set(x.art, key = `stt:${++artN0}`);
      const k = await art(key, x.art, w - 8, w - 8).catch(() => '');
      if (k) pic = artN(k, w - 8, w - 8, { r: 8 });
    }
    void tileB; void tileOn;
    return colN({ k: x.label, w, al: 'c', gap: 4, tap: x.on ? undefined : tap(x.pick), label: x.label },
      row({ bg: tileArt.bg ?? '#ff252a33', r: tileArt.r ?? 12, w, h: w, jc: 'c', bd: x.on ? [2, accent] : undefined }, pic),
      txt(x.label, { ...tileT, ln: 2, ta: 'c' }));
  };
  const one = async (x: PM): Promise<N | null> => {
    switch (x.k) {
      case 'chips': return chipsN(x);
      case 'note': return txt(x.text, { ...note, wt: note.wt ?? 400 });
      case 'sec': return txt(x.text, { ...sec, ln: 1 });
      case 'row': if (x.kids.length === 1 && x.kids[0].k === 'val') return row({ jc: 'b' }, txt(x.label, { ...muted, ln: 1, grow: 1 }), await one(x.kids[0]) ?? row({}));
        // the web's .sub-row: the label, then its controls on the same line
        if (x.label && x.kids.every((k) => k.k === 'chips' || k.k === 'val')) return row({ gap: 10 }, txt(x.label, { ...muted, ln: 1 }), row({ grow: 1, gap: 8 }, ...((await Promise.all(x.kids.map(one))).filter(Boolean) as N[])));
        return colN({ gap: 6 }, x.label ? txt(x.label, { ...muted, ln: 1 }) : null, ...(await Promise.all(x.kids.map(one))));
      case 'slider': return slider(x.label, x.show, x.v, x.set, t, muted, accent, track);
      case 'tabs': return row({ hs: true, id: `stb:${m.key}`, gap: 4 }, ...x.items.map((it, i) =>
        row({ fit: true, k: it.label, p: [7, 12, 7, 12], gap: 6, tap: it.on ? undefined : tap(() => x.pick(i)), label: it.label, ...(it.on ? { bg: chipOn.bg, g: chipOn.g } : {}), r: 18 },
          it.dot ? row({ w: 10, h: 10, r: 5, bg: it.dot }) : null, txt(it.label, { ...(it.on ? tabOn : tab), ln: 1 }))));
      case 'tile': return tileN(x, 84);
      case 'tiles': {
        const w = x.compact ? 68 : 84;
        return row({ wrap: true, gap: 8, jc: 's' }, ...(await Promise.all(x.items.map((it) => tileN(it, w)))));
      }
      case 'val': return txt(x.text, { ...t, z: 13, ln: 1 });
      case 'legend': return row({ wrap: true, gap: 10 }, ...x.items.map((it) => row({ fit: true, gap: 6, k: it.label }, row({ w: 12, h: 12, r: 3, bg: hex(it.c) }), txt(it.label, { ...note, ln: 1 }))));
      case 'swatches': return row({ wrap: true, gap: 8 }, ...(await Promise.all(x.items.map(async (it, i) =>
        row({ w: 36, h: 36, r: 18, jc: 'c', k: `${i}`, bg: it.c ? hex(it.c) : track, bd: it.on ? [3, accent] : [1, '#33ffffff'], tap: tap(() => x.pick(i)), label: it.label },
          it.icon ? await ic(it.icon, 18, textC) : null)))));
      case 'btn': return row({ ...chip, fit: true, tap: tap(x.on), label: x.label, gap: 6, jc: 'c' }, x.icon ? await ic(x.icon, 16, chipT.c ?? textC) : null, txt(x.label, { ...chipT, ln: 1 }));
      default: return null;
    }
  };
  const head = row({ jc: 'b', gap: 8, p: [0, 0, 2, 0] },
    txt(m.title, { ...title, c: textC, wt: 800, f: undefined, ln: 1, grow: 1 }),
    m.reset ? row({ ...chip, fit: true, tap: tap(m.reset), label: m.resetLabel, jc: 'c' }, txt(m.resetLabel, { ...chipT, ln: 1 })) : null,
    row({ w: 40, h: 40, r: 20, jc: 'c', tap: tap(m.done), label: m.doneLabel }, await ic('check', 22, textC)));
  const scrub = m.scrub ? await slider('', '', m.scrub.max ? m.scrub.v / m.scrub.max : 0, (v) => m.scrub!.set(v * m.scrub!.max), t, muted, accent, track) : null;
  const body = (await Promise.all(m.body.map(one))).filter(Boolean) as N[];
  const p = box.p ?? [10, 14, 10, 14];
  return colN({ ...box, h: m.h, p, gap: 4 }, scrub, head, colN({ vs: m.h - p[0] - p[2] - 80, id: `stv:${m.key}`, gap: 10, grow: 1 }, ...body));
}

/** Benches: the tree the phone would get. */
export const panelTree = (m: PanelModel) => draw(m, () => 'x');

let listening: Promise<unknown> | null = null;
function listen() {
  listening ??= (Ui as unknown as { addListener(e: string, f: (e: { sid: string; tr: string; pts: number[] }) => void): Promise<unknown> })
    .addListener('trace', (e) => {
      if (e.sid !== 'st-panel') return;
      const f = pads.get(e.tr), pts = e.pts ?? [];
      if (!f || pts.length < 2) return;
      const x = pts[pts.length - 2];
      const rtl = document.documentElement.dir === 'rtl';
      f(Math.min(1, Math.max(0, rtl ? 1 - x : x)));
    }).catch(() => null);
}

export interface NativePanel { set(m: PanelModel | null): void; place(): void; stop(): void }

/** The panel sheet, or null where the phone has no kit. `bottom` = room under it (the page's sheet bottom). */
export function nativePanel(bottom: () => number, up: () => boolean, fail: (why: unknown) => void): NativePanel | null {
  const bar: NativeBar<PanelModel> | null = nativeBar<PanelModel>({ sid: 'st-panel', side: 'bottom', full: true, own: true, z: 24, draw, bottom, up, fail });
  if (!bar) return null;
  listen();
  return { set: (m) => bar.set(m), place: () => bar.place(), stop: () => bar.stop() };
}
