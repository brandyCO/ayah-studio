// A course lesson's surface on the phone (native/screens/courseLesson.ts builds its trees from the lesson's state; the
// path, picker, Topics and Guidebook use screens/base.ts). Also whether the phone builds the courses at all.
//
// Text goes over as it is: Quran and hadith text unchanged (split only where the page splits it, at spaces), never cut
// (no `ln` on it), the Quran in KFGQPC Uthmanic Hafs (`f: 'q'`). Rule 7: nothing on the Arabic shakes.
import { Ui, gap, grow, row, colN, txt, uiFont, uiOn, artN, placeFields, type FieldSpec, type N, type Surface } from './nativeUi';
import { dpr } from './stage';
import { stageActor, type StageActor } from './stageActor';
import { dir } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { alpha, type Look } from './screens/base';

export const SID = 'course';

/** The phone's kit, or a bench's stand-in for it (bench/nui-mock.ts). */
const plug = () => ((globalThis as { __nui?: typeof Ui }).__nui ?? Ui) as typeof Ui;
const mocked = () => !!(globalThis as { __nui?: unknown }).__nui;
/** Whether the phone builds the courses here. */
export function coursesNative(): boolean {
  if (mocked()) return true;
  if (!uiOn()) return false;
  try { return localStorage.getItem('courseNative') !== 'off'; } catch { return true; }
}

export const GREEN = '#ff58cc02', GREEN_E = '#ff58a700', RED = '#ffff4b4b', RED_E = '#ffea2b2b', BLUE = '#ff1cb0f6', BLUE_E = '#ff1899d6', WHITE = '#ffffffff';
export { alpha, mix, look, type Look } from './screens/base';

// ---------- taps ----------

/** The taps of one tree: each a string the phone sends back. */
export class Taps {
  private n = 0;
  readonly fns = new Map<string, () => void>();
  /** A text field's edits (`fields` of the tree). */
  field?: (fid: string, value: string, submit: boolean) => void;
  on(fn: () => void): string { const id = `t${this.n++}`; this.fns.set(id, fn); return id; }
  /** Living characters (the Stage's, base.ts `Taps.actor`): a box the phone lays out, the character standing in it. */
  readonly actors = new Map<string, string>();
  /** the ones in the fixed top (not moved with the card's scroll) */
  readonly fixed = new Set<string>();
  actor(id: string, code: string, w: number, h: number, o: Partial<N> = {}, fixed = false): N { this.actors.set(id, code); if (fixed) this.fixed.add(id); return { t: 'a', code, w, h, id, k: `${id}:${code}`, ...o } as N; }
}

// ---------- living characters (Marwan 22 Dec: big, alive, like Duolingo's) ----------
const actors = new Map<string, StageActor & { code?: string }>();
let actorSig = '';
function placeActors(laid: Record<string, [number, number, number, number]>, taps: Taps) {
  const sig = JSON.stringify([laid, [...taps.actors]]);
  if (sig === actorSig) return;
  actorSig = sig;
  for (const [id, a] of actors) if (!taps.actors.has(id) || !laid[id]) { a.hide(); actors.delete(id); }
  const tb = laid.lhead;
  for (const [id, code] of taps.actors) {
    const at = laid[id];
    if (!at) continue;
    let a = actors.get(id);
    const had = !!a && a.code === code;
    if (!a || a.code !== code) {
      a?.hide();
      a = stageActor('nui-course', code, at[2]) ?? undefined;
      if (!a) continue;
      a.code = code;
      actors.set(id, a);
    }
    if (taps.fixed.has(id)) a.pin(false, null); else a.pin(true, tb ? { x: 0, y: tb[1] + tb[3], w: innerWidth, h: Math.max(0, innerHeight - tb[1] - tb[3]) } : null);
    a.place({ x: at[0], y: at[1], w: at[2], h: at[3] }, had ? 180 : 0, taps.fixed.has(id));
  }
}
/** The character standing in `taps.actor(id)`'s place, to play its feelings. */
export const courseActor = (id: string): StageActor | undefined => actors.get(id);
/** Every character off the stage (a moment over the lesson, the lesson gone). */
export function hideCourseActors() { actors.forEach((a) => a.hide()); actors.clear(); actorSig = ''; }
let current: Taps | null = null;
let listening = false;
function listen() {
  if (listening) return;
  listening = true;
  const f = (e: { sid: string; a?: string; tap?: string; i?: string | number }) => {
    if (e.sid !== SID || !current) return;
    current.fns.get(String(e.tap ?? e.i ?? e.a))?.();
  };
  void plug().addListener('tap', f).catch(() => { listening = false; });
  void plug().addListener('field', (e) => { if (e.sid === SID) current?.field?.(e.fid, e.value, e.submit); }).catch(() => {});
}

// ---------- showing ----------

/** A lesson opened from its path step: the path stays drawn (base.ts `holdLeave`) until the lesson's first card is up,
 *  so the lesson shows no loading page of its own then. */
export const pathHold = { on: false };
/** Opens a lesson from the path: the path holds until the lesson says it is up ('kit-lesson-up'). */
export function lessonFromPath(go: () => void, hold: (up: Promise<unknown>, cover: Promise<unknown>) => void) {
  pathHold.on = true;
  const ev = (n: string) => new Promise((ok) => addEventListener(n, ok, { once: true }));
  hold(ev('kit-lesson-up'), ev('kit-lesson-show'));
  go();
}
let shown = false, wanted = 0, owner: object | null = null;
/** A first show on its way: a second paint waits for it and updates (two first shows each flashed the lesson in). */
let opening: Promise<void> | null = null;
let fonts: Promise<void> | null = null;
export type { N };
export interface Tree { top?: N; body: N; dock?: N; bg: string; sky?: [number, string][]; at?: number; /** real text fields over the nodes with these ids */ fields?: (FieldSpec & { id: string; pad?: number })[] }
let hadFields = false;

/** The course surface with this tree (a first show, or an update keeping its scroll; `slide` for a lesson's next card). */
export async function showTree(t: Tree, taps: Taps, o: { slide?: 1 | -1; fresh?: boolean; by?: object } = {}): Promise<Record<string, [number, number, number, number]> | null> {
  listen();
  const me = ++wanted;
  fonts ??= mocked() ? Promise.resolve() : uiFont().catch(() => { fonts = null; });
  await fonts;
  if (!shown && opening) await opening;
  if (me !== wanted) return null;
  const s: Surface = {
    sid: SID, x: 0, y: 0, w: innerWidth, h: 0, scroll: true, bg: t.bg,
    grad: t.sky ? { y0: 0, y1: Math.max(innerHeight, 1600), stops: t.sky } : undefined,
    top: t.top, body: t.body, dock: t.dock, dockB: 0, at: t.at,
  };
  current = taps;
  owner = o.by ?? null;
  const first = !shown;
  let opened = () => {};
  if (first) opening = new Promise<void>((ok) => { opened = ok; });
  try {
    // A lesson rises in like the web's full-screen lesson (.screen sheet-up: 24 px and a fade, .26 s): shown see-through
    // first, so no frame of it shows before the rise (QA run 153: the lesson flashed in, then went, then came again).
    const rise = first && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const r = shown && !o.fresh ? await plug().update({ ...s, slide: o.slide }) : await plug().show({ ...s, op: rise ? 0 : 1, dpr: dpr(), rtl: dir() === 'rtl' });
    shown = true;
    if (t.fields?.length || hadFields) { placeFields(SID, r.laid ?? {}, t.fields ?? []); hadFields = !!t.fields?.length; }
    if (rise) {
      await plug().move({ sid: SID, y: 24, op: 0, ms: 0 }).catch(() => {});
      void plug().move({ sid: SID, y: 0, op: 1, ms: 260 }).catch(() => {});
    }
    toastHook(true);
    if (r.laid) placeActors(r.laid, taps);
    return r.laid;
  } catch { return null; } finally { if (first) { opening = null; opened(); } }
}
/** Gone (the page's own screen, a moment or a dialog shows). */
export function goneTree(by?: object) {
  if (by && owner && by !== owner) return;
  wanted++;
  if (!shown) return;
  shown = false; current = null;
  hideCourseActors();
  if (hadFields) { placeFields(SID, {}, []); hadFields = false; }
  toastHook(false);
  void plug().gone({ sid: SID }).catch(() => {});
}
/** The page's toasts show on the phone's surface while it is up (the page's own sit under it). A small pill in the dock
 *  would move the screen, so the phone's own toast is used: `Ui` has none yet, so the page's toast is lifted over it. */
function toastHook(on: boolean) {
  document.documentElement.classList.toggle('native-course', on);
}

// ---------- pieces ----------

export const tx = (s: string, z: number, c: string, o: Partial<N> = {}) => txt(s, { z, c, wt: 700, lh: Math.round(z * 1.35), ...o });
/** A chunky button (Duolingo's): its fill, its darker bottom edge, pressed down by the phone. */
export function btn(label: string, tap: string | undefined, bg: string, edge: string, c = WHITE, o: Partial<N> = {}): N {
  return row({ bg, edge: [4, edge], r: 16, minH: 52, jc: 'c', p: [12, 16, 12, 16], tap, label, ...o },
    tx(label.toUpperCase(), 17, c, { wt: 900, ls: 0.8, ta: 'c' }));
}
export const offBtn = (label: string, th: Look) => btn(label, undefined, alpha(th.text, 0.12), alpha(th.text, 0), th.muted);
export { gap, grow, row, colN, artN, txt };

/** Arabic as one block: never cut or split here, the Quran in its own font. */
export const arText = (s: string, quran: boolean, z: number, c: string, o: Partial<N> = {}) =>
  txt(s, { z, c, wt: 400, f: quran ? 'q' : 's', lh: Math.round(z * (quran ? 2 : 1.7)), ta: 'c', rtl: true, ...o }); // a hadith's Arabic: the system's (Noto Naskh on Android), as the web

export { safe } from './nativeUi';
