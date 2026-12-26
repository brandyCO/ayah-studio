// Plays a film of flat shapes (cel.ts). What he looks like is worked out on a thread of its own, moments ahead: sixty of them a second on
// a quick phone, thirty or twenty on a slow one. The page only hands what was laid to the screen and lets the graphics chip put every
// corner on its way between two moments, so he goes as smoothly as the screen does and nothing else in the app waits for him.
import { CelPainter, fine, Layout, type Cel, type Order, type Sizes } from './cel';

export interface Figure { /** How long it goes round (seconds). */ long: number; /** What is seen at a moment. */ at(t: number): Cel; /** Its place in the canvas then: how much larger or smaller, about which place of it. */ zoom?(t: number): number; about?: [number, number] }
export interface Place { /** Pixels a unit. */ k: number; /** Where its origin is, in pixels. */ x: number; y: number }
/** A moment (in sixtieths of a second) as it was laid, and how long that took (ms). */
interface Laid { i: number; xy: Int16Array<ArrayBuffer>; col: Uint32Array<ArrayBuffer>; order?: Pick<Order, 'ix' | 'n' | 'runs'>; zoom: number; took: number }
interface Ask { i: number; back?: [ArrayBuffer, ArrayBuffer] }
interface Hello { size: Sizes; about: [number, number] }

interface Start { /** Half a pixel, in units. */ half: number; /** So many times slower than this machine is (only to measure). */ slow: number }

/** The thread's side: a worker calls this with its figure, at once: it may still be on its way. */
export function serve(coming: Promise<Figure>, port: { postMessage(m: Laid | Hello, give?: Transferable[]): void; onmessage: ((e: MessageEvent) => void) | null }) {
  let figure: Figure, l: Layout, slow = 1, turn = -1;
  port.onmessage = async ({ data }: MessageEvent<Ask | Start>) => {
    if ('half' in data) { figure = await coming; l = new Layout([figure.at(0)], data.half); slow = data.slow; port.postMessage({ size: l.size, about: figure.about ?? [0, 0] }); return; }
    const from = performance.now(), { i, back } = data, o = l.set(figure.at(i / 60)), xy = back ? new Int16Array(back[0]) : new Int16Array(l.xy.length), col = back ? new Uint32Array(back[1]) : new Uint32Array(l.col.length), order = o.turn !== turn ? { ix: o.ix.slice(0, o.n), n: o.n, runs: o.runs } : undefined; fine(l.xy, xy); col.set(l.col); turn = o.turn;
    const zoom = figure.zoom?.(i / 60) ?? 1; let took = performance.now() - from; if (slow > 1) { took *= slow; while (performance.now() < from + took); }
    port.postMessage({ i, xy, col, order, zoom, took }, [xy.buffer, col.buffer, ...(order ? [order.ix.buffer] : [])]);
  };
}

export class CelPlay {
  /** How many sixtieths of a second lie between two moments, by how long one takes. */ each = 2; /** How long one took lately (ms). */ took = 0;
  private paint?: CelPainter; private about: [number, number] = [0, 0]; private a?: Laid; private b?: Laid; private next?: Laid; private asked = true; private back: [ArrayBuffer, ArrayBuffer][] = [];
  constructor(private gl: WebGLRenderingContext, private worker: Worker, readonly place: Place, slow = 1) {
    worker.postMessage({ half: 0.5 / place.k, slow } satisfies Start);
    worker.onmessage = ({ data }: MessageEvent<Laid | Hello>) => { this.asked = false; if ('size' in data) { this.paint = new CelPainter(this.gl, data.size); this.about = data.about; return; } this.next = data; this.took = this.took ? this.took + (data.took - this.took) * 0.1 : data.took; this.each = Math.max(1, Math.min(4, Math.ceil(this.took / 13))); };
  }
  private ask(i: number) { this.asked = true; const back = this.back.pop(); this.worker.postMessage({ i, back } satisfies Ask, back ?? []); }
  /** The picture at `t` seconds (counted on, not going back at the end of a round). Is he there yet? */
  show(t: number): boolean {
    const p = this.paint, x = t * 60; if (!p) return false;
    if (this.next && (!this.b || x >= this.b.i - 0.01)) { const n = this.next; p.take(n.xy, n.col, n.order); this.back.push([n.xy.buffer, n.col.buffer]); this.a = this.b ?? n; this.b = n; this.next = undefined; }
    // (the next one: a step on from the last, or, when it came too late, where he is by then)
    if (!this.asked && !this.next) this.ask(Math.max((this.b?.i ?? -9) + this.each, Math.ceil(x + (this.b ? this.each * 0.5 : 0))));
    if (!this.a || !this.b) return false;
    const { a, b } = this, u = b.i > a.i ? Math.max(0, Math.min(1, (x - a.i) / (b.i - a.i))) : 1, z = a.zoom + (b.zoom - a.zoom) * u, { k, x: X, y: Y } = this.place, [m, n] = this.about; p.draw(k * z, X + m * k * (1 - z), Y + n * k * (1 - z), u); return true;
  }
  stop() { this.worker.terminate(); }
}
