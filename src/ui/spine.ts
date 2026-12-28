// The timeline (recitation spine), CapCut-style: the white playhead is fixed in the middle and the
// ruler, scenes track and recitation audio track (one block per ayah, with its waveform) slide under
// it — swiping the timeline moves the playback position. Tap a block to select it, then:
//   - scene: drag an edge to trim (neighbours give way, min 1 s, optional snap to the reciter's
//     pauses), drag the block to reorder
//   - audio: drag an edge to trim silence from the start or end of the ayah (never a word), drag the
//     block to add a pause before it
// Swipe anywhere (ruler or an unselected block) to scrub; pinch, ctrl+wheel or −/+ to zoom — down to
// milliseconds (3000 px per second; the waveform has a peak every 2 ms; drag labels show ms).
import { backgroundById } from '../engine/backgrounds';
import type { ReelPlan } from '../engine/recitation';
import { MIN_SCENE, sceneSpans, snapPoints, type Transition } from '../engine/scenes';
import type { Timeline } from '../engine/timeline';
import { h } from './dom';

/** A block on one of the extra lanes under the recitation: the text track (read-only: its timing
 *  comes from the words, rule 8), overlays, effects. */
export type LaneId = 'text' | 'ov' | 'fx';
export interface LaneItem {
  id: string;
  from: number;
  to: number;
  label: string;
  color: string;
  thumb?: string;
  readonly?: boolean; // selectable, never moved or trimmed
}
export interface Lane {
  id: LaneId;
  items: LaneItem[];
}
export type Selection = { kind: 'scene' | 'audio'; index: number } | { kind: 'item'; lane: LaneId; id: string } | null;

/** Trim state of one ayah's audio (seconds): what is trimmed now, the most allowed, the pause before it. */
export interface AudioTrim {
  head: number;
  tail: number;
  maxHead: number;
  maxTail: number;
  gap: number;
}

export interface SpineOptions {
  timeline: () => Timeline | null;
  plan: () => ReelPlan | null;
  time: () => number;
  playing: () => boolean;
  scenes: () => string[];
  transition: () => Transition;
  snap: () => boolean;
  selection: () => Selection;
  select: (s: Selection) => void;
  onScrubStart: () => void;
  seek: (t: number) => void;
  resizeScenes: (bounds: number[]) => void;
  moveScene: (from: number, to: number) => void;
  addScene: () => void;
  audioTrim: (i: number) => AudioTrim | null;
  trimAudio: (i: number, head: number, tail: number) => void;
  setGap: (i: number, gap: number) => void;
  /** Quiet time after the last word (the reel's end, dragged from the last scene's end). */
  tail: () => number;
  setTail: (v: number) => void;
  /** Keyframes of the layer being moved (reel seconds), shown as diamonds on the ruler. */
  keys?: () => number[];
  /** Extra lanes under the recitation (text track, overlays, effects). */
  lanes?: () => Lane[];
  /** A lane block moved or trimmed (seconds, already kept inside the reel). */
  setItem?: (lane: LaneId, id: string, from: number, to: number) => void;
}

/** The timeline drawn by the phone (StudioTimeline.java): the tracks as data, the view as it moves. The page's canvas
 *  stays under it, empty, for the gestures. */
export interface SpineMirror {
  spec(s: object): void;
  view(left: number, pps: number, vy: number): void;
  peaks(p: Float32Array, rate: number): void;
  thumb(key: string, img: HTMLImageElement): void;
  /** the phone moves the view itself now (its preview plays) */
  follows(): boolean;
}

const PAD = 16; // the reel starts this far from the left edge
const RULER = 24, SCENES = 52, AUDIO = 52, GAP = 8, LANE = 30;
const Y_SC = RULER + 4, Y_AU = Y_SC + SCENES + GAP;
const TRACKS = Y_AU + AUDIO;
const HANDLE = 20; // wide grips, easy to catch with a thumb
const SNAP_PX = 8; // the playhead snaps to an ayah or word start this close
const MIN_ITEM = 0.3; // seconds
const laneY = (k: number) => TRACKS + GAP + k * (LANE + GAP);

const thumbs = new Map<string, HTMLImageElement>();

type Hit =
  | { kind: 'ruler' }
  | { kind: 'scene' | 'audio'; index: number; part: 'body' | 'start' | 'end' }
  | { kind: 'add' }
  | { kind: 'item'; lane: LaneId; id: string; part: 'body' | 'start' | 'end' }
  | { kind: 'empty' };

type Drag =
  | { kind: 'pan'; t0: number }
  | { kind: 'scene-edge'; index: number; bounds: number[] } // index: boundary between scene index and index+1
  | { kind: 'scene-move'; index: number; dt: number }
  | { kind: 'audio-head'; index: number; trim: AudioTrim; head: number }
  | { kind: 'audio-tail'; index: number; trim: AudioTrim; tail: number }
  | { kind: 'audio-move'; index: number; trim: AudioTrim; gap: number }
  | { kind: 'reel-end'; tail0: number; tail: number }
  | { kind: 'item'; lane: LaneId; id: string; part: 'body' | 'start' | 'end'; from0: number; to0: number; from: number; to: number }
  | { kind: 'vscroll'; vy0: number };

const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
/** Ruler label: "00:03", or "00:03.2" between whole seconds when zoomed in. */
const rulerLabel = (s: number, every: number) => (every >= 1 ? mmss(s) : `${mmss(s)}.${String(Math.round((s % 1) * 10) % 10)}`);
const MAX_PPS = 3000;
const ms = (x: number) => Math.round(x * 1000) / 1000;

export function createSpine(o: SpineOptions) {
  const canvas = h('canvas', { class: 'spine-canvas' });
  const zoomOut = h('button', { class: 'spine-zoom', 'aria-label': 'Zoom out', onclick: () => zoom(1 / 1.5) }, '−');
  const zoomIn = h('button', { class: 'spine-zoom', 'aria-label': 'Zoom in', onclick: () => zoom(1.5) }, '+');
  const el = h('div', { class: 'spine', dir: 'ltr', role: 'group', 'aria-label': 'Timeline' }, canvas, h('div', { class: 'spine-zooms' }, zoomOut, zoomIn));
  const screen = canvas.getContext('2d')!;
  let ctx = screen; // the drawing helpers draw here: the screen, or the cached track layer
  // The tracks are drawn once into a layer three screens wide and copied in; playing, panning and
  // scrubbing then only move the copy and the playhead (redrawn when the tracks change or the view
  // leaves the layer).
  const layer = document.createElement('canvas');
  const lctx = layer.getContext('2d')!;
  let layerLeft = 0, layerPps = 0, layerW = 0, layerDpr = 0, layerH = 0;
  let peaks: Float32Array | null = null;
  /** Max-pyramid of the peaks: level k holds the loudest of each 2^k peaks (fast when zoomed out). */
  let levels: Float32Array[] = [];
  let peakRate = 50;
  let dirty = true; // something to draw
  let tracksDirty = true; // the tracks themselves changed
  let pps = 0; // px per second (0: fit on first draw)
  let left = 0; // seconds at the left edge
  let drag: (Drag & { x0: number; y0: number; moved: boolean; lastX: number; lastT: number; v: number }) | null = null;
  const pointers = new Map<number, number>(); // pointerId → clientX (pinch)
  let pinch: { d0: number; pps0: number; mid: number } | null = null;
  let fling = 0;
  let height = TRACKS + 20;
  let vy = 0; // the tracks scrolled up by this much (the ruler and the playhead stay)
  let shownSel = ''; // the selected block last scrolled into view
  const lanes = () => o.lanes?.() ?? [];
  const contentH = () => (lanes().length ? laneY(lanes().length) + 4 : TRACKS + 12);
  const maxVy = () => Math.max(0, contentH() - height);
  /** A lane block's times with the drag in progress applied. */
  const itemSpan = (lane: LaneId, it: LaneItem) =>
    drag?.kind === 'item' && drag.lane === lane && drag.id === it.id ? { from: drag.from, to: drag.to } : { from: it.from, to: it.to };

  const Wc = () => el.clientWidth;
  const X = (s: number) => PAD + (s - left) * pps;
  const T = (x: number) => left + (x - PAD) / pps;
  const dur = () => o.timeline()?.duration ?? 0;
  /** The playhead never moves on screen: it sits in the middle and the view follows the time. */
  const follow = () => {
    if (pps) left = o.time() - (Wc() / 2 - PAD) / pps;
  };
  const clampT = (t: number) => Math.min(Math.max(0, t), dur());
  /** Slide the timeline under the playhead: the playback position follows. */
  function scrubTo(t: number, snap = true) {
    o.seek(snap ? snapScrub(clampT(t)) : clampT(t));
    follow();
    dirty = true;
  }
  function zoom(f: number) {
    pps = Math.min(MAX_PPS, Math.max(8, pps * f)); // around the playhead
    follow();
    dirty = true;
  }

  let mirror: SpineMirror | null = null;
  const sentThumbs = new Set<string>();
  let sentSpec = '', sentView = '';
  const thumb = (src: string) => {
    let img = thumbs.get(src);
    if (!img) {
      img = new Image();
      img.onload = () => (dirty = tracksDirty = true);
      img.src = src;
      thumbs.set(src, img);
    }
    return img.complete && img.naturalWidth ? img : null;
  };

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    height = Math.max(TRACKS + 12, el.clientHeight);
    canvas.width = Math.round(el.clientWidth * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.height = `${height}px`;
    dirty = true;
  }
  const ro = new ResizeObserver(resize);
  ro.observe(el);

  /** Peak level per 2 ms of the reel's audio, for the waveform (fine enough to trim to the millisecond). */
  function setAudio(buf: AudioBuffer | null) {
    peaks = null;
    levels = [];
    dirty = tracksDirty = true;
    if (!buf) return;
    const data = buf.getChannelData(0);
    const step = Math.max(1, Math.round(buf.sampleRate / 500));
    peakRate = buf.sampleRate / step;
    const out = new Float32Array(Math.ceil(data.length / step));
    for (let i = 0; i < out.length; i++) {
      let m = 0;
      const end = Math.min(data.length, (i + 1) * step);
      for (let k = i * step; k < end; k += 2) m = Math.max(m, Math.abs(data[k]));
      out[i] = m;
    }
    let top = 0;
    for (const v of out) top = Math.max(top, v);
    if (top > 0) for (let i = 0; i < out.length; i++) out[i] /= top;
    peaks = out;
    mirror?.peaks(out, peakRate);
    levels = [out];
    for (let lv = out; lv.length > 1;) {
      const up = new Float32Array(Math.ceil(lv.length / 2));
      for (let i = 0; i < up.length; i++) up[i] = Math.max(lv[2 * i], lv[2 * i + 1] ?? 0);
      levels.push(up);
      lv = up;
    }
  }
  /** The loudest peak in [k0, k1): a few reads from the pyramid instead of a scan. */
  function peakMax(k0: number, k1: number): number {
    if (!peaks) return 0;
    k0 = Math.max(0, k0);
    k1 = Math.min(k1, peaks.length);
    let v = 0, lv = 0;
    while (k0 < k1) {
      // Climb while the block at k0 is aligned and fits; read it; move on.
      while (lv + 1 < levels.length && k0 % (1 << (lv + 1)) === 0 && k0 + (1 << (lv + 1)) <= k1) lv++;
      while (lv > 0 && (k0 % (1 << lv) !== 0 || k0 + (1 << lv) > k1)) lv--;
      const x = levels[lv][k0 >> lv];
      if (x > v) v = x;
      k0 += 1 << lv;
    }
    return v;
  }

  // --- geometry (with the drag in progress applied) ---
  function sceneBounds(): number[] {
    if (drag?.kind === 'scene-edge') return drag.bounds;
    return o.timeline()!.scenes.slice(1).map((s) => s.start);
  }
  /** Audio block per ayah in reel time, and the waveform offset (reel time of the committed audio). */
  function audioBlocks(): { a: number; b: number; off: number }[] {
    const p = o.plan();
    const tl = o.timeline()!;
    const out = p?.pieces ? p.pieces.map((x) => ({ a: x.at, b: x.at + x.to - x.from, off: 0 }))
      : tl.ayat.map((x, i) => ({ a: i ? x.start - 0.2 : 0, b: i + 1 < tl.ayat.length ? tl.ayat[i + 1].start - 0.2 : tl.duration, off: 0 }));
    if (drag?.kind === 'audio-head') out[drag.index].a += drag.head - drag.trim.head;
    if (drag?.kind === 'audio-tail') out[drag.index].b -= drag.tail - drag.trim.tail;
    if (drag?.kind === 'audio-move') {
      const d = drag.gap - drag.trim.gap;
      for (let i = drag.index; i < out.length; i++) out[i] = { a: out[i].a + d, b: out[i].b + d, off: d };
    }
    return out;
  }

  function hit(x: number, y: number): Hit {
    const tl = o.timeline();
    if (!tl) return { kind: 'empty' };
    if (y < Y_SC - 2) return { kind: 'ruler' };
    y += vy;
    const t = T(x);
    const sel = o.selection();
    const near = (s: number) => Math.abs(X(s) - x) <= HANDLE + 10;
    if (y < Y_SC + SCENES + GAP / 2) {
      if (x >= X(tl.duration) + 8 && x <= X(tl.duration) + 8 + SCENES) return { kind: 'add' };
      const b = [0, ...sceneBounds(), tl.duration];
      if (sel?.kind === 'scene') {
        if (sel.index > 0 && near(b[sel.index])) return { kind: 'scene', index: sel.index, part: 'start' };
        if (near(b[sel.index + 1])) return { kind: 'scene', index: sel.index, part: 'end' }; // the last one's: the reel's end
      }
      for (let i = 0; i + 1 < b.length; i++) if (t >= b[i] && t < b[i + 1]) return { kind: 'scene', index: i, part: 'body' };
      return { kind: 'empty' };
    }
    if (y < Y_AU + AUDIO + GAP) {
      const blocks = audioBlocks();
      if (sel?.kind === 'audio' && blocks[sel.index]) {
        const bl = blocks[sel.index];
        if (Math.abs(X(bl.a) + HANDLE / 2 - x) <= HANDLE + 6) return { kind: 'audio', index: sel.index, part: 'start' };
        if (Math.abs(X(bl.b) - HANDLE / 2 - x) <= HANDLE + 6) return { kind: 'audio', index: sel.index, part: 'end' };
      }
      const i = blocks.findIndex((bl) => t >= bl.a && t < bl.b);
      return i >= 0 ? { kind: 'audio', index: i, part: 'body' } : { kind: 'empty' };
    }
    const k = Math.floor((y - TRACKS - GAP / 2) / (LANE + GAP));
    const lane = lanes()[k];
    if (lane) {
      if (sel?.kind === 'item' && sel.lane === lane.id) {
        const it = lane.items.find((x) => x.id === sel.id);
        if (it && !it.readonly) {
          const sp = itemSpan(lane.id, it);
          if (Math.abs(X(sp.from) + HANDLE / 2 - x) <= HANDLE / 2 + 8) return { kind: 'item', lane: lane.id, id: it.id, part: 'start' };
          if (Math.abs(X(sp.to) - HANDLE / 2 - x) <= HANDLE / 2 + 8) return { kind: 'item', lane: lane.id, id: it.id, part: 'end' };
        }
      }
      // The top-most (last) block under the finger.
      for (let j = lane.items.length - 1; j >= 0; j--) {
        const it = lane.items[j];
        if (t >= it.from && t < it.to) return { kind: 'item', lane: lane.id, id: it.id, part: 'body' };
      }
    }
    return { kind: 'empty' };
  }

  function round(x: number, y: number, w: number, hh: number, r: number) {
    ctx.beginPath();
    ctx.roundRect(x, y, Math.max(0, w), hh, Math.min(r, Math.max(0, w) / 2));
  }
  /** CapCut-style selection: white frame with grip handles at the ends. */
  function handles(x0: number, x1: number, y: number, hh: number, start: boolean, end: boolean) {
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    round(x0, y - 1, x1 - x0, hh + 2, 4);
    ctx.stroke();
    for (const [on, x] of [[start, x0], [end, x1 - HANDLE]] as [boolean, number][]) {
      if (!on) continue;
      ctx.fillStyle = '#fff';
      round(x, y - 1, HANDLE, hh + 2, 4);
      ctx.fill();
      ctx.fillStyle = '#222';
      ctx.fillRect(x + HANDLE / 2 - 3, y + hh / 2 - 9, 2, 18);
      ctx.fillRect(x + HANDLE / 2 + 1, y + hh / 2 - 9, 2, 18);
    }
  }

  /** The tracks (ruler, scenes, recitation) into the current target, `w` px wide from `left`. */
  function drawTracks(tl: Timeline, w: number) {
    const D = tl.duration;
    const sel = o.selection();

    // Ruler: "00:00" labels with dots between (CapCut).
    ctx.fillStyle = '#8b929b';
    ctx.font = '10px system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    const every = [0.1, 0.2, 0.5, 1, 2, 5, 10, 30].find((e) => e * pps >= 60) ?? 30;
    const dot = every / (pps * every >= 100 ? 4 : 2);
    const s0 = Math.max(0, Math.floor(T(0) / dot) * dot), s1 = Math.min(D + every, T(w));
    for (let s = s0; s <= s1 + 1e-9; s += dot) {
      const x = X(s);
      const r = Math.round(s / dot) * dot;
      if (Math.abs(r / every - Math.round(r / every)) < 1e-6) {
        ctx.textAlign = r === 0 ? 'left' : 'center';
        ctx.fillText(rulerLabel(r, every), x, RULER / 2);
      } else ctx.fillRect(x - 1, RULER / 2 - 1, 2, 2);
    }
    ctx.textAlign = 'left';

    // Background scenes: thumbnails, transition markers, and the white + to add one.
    const ids = o.scenes();
    const scenes = sceneRects(tl);
    const moving = drag?.kind === 'scene-move' ? drag : null;
    scenes.forEach((s, i) => {
      const { x0, x1 } = s;
      if (x1 < 0 || x0 > w) return;
      const bg = backgroundById(ids[s.entry] ?? '');
      ctx.save();
      if (moving?.index === i) ctx.globalAlpha = 0.85;
      round(x0, Y_SC, x1 - x0, SCENES, 4);
      ctx.clip();
      ctx.fillStyle = bg.kind === 'color' ? bg.color : '#222';
      ctx.fillRect(x0, Y_SC, x1 - x0, SCENES);
      const img = bg.kind !== 'color' ? thumb(bg.thumb) : null;
      if (img) {
        const tw = (SCENES * img.naturalWidth) / img.naturalHeight;
        for (let x = x0; x < x1; x += tw) if (x + tw > 0 && x < w) ctx.drawImage(img, x, Y_SC, tw, SCENES);
      }
      ctx.restore();
    });
    if (!moving && scenes.length > 1) {
      // Transition markers between scenes (white squares, as in CapCut).
      sceneSpans(scenes, o.transition()).forEach((sp, i) => {
        if (i === scenes.length - 1) return;
        const x = X(sp.end), y = Y_SC + SCENES / 2;
        if (x < -10 || x > w + 10) return;
        ctx.fillStyle = '#fff';
        round(x - 9, y - 9, 18, 18, 4);
        ctx.fill();
        ctx.fillStyle = '#222';
        ctx.beginPath();
        ctx.moveTo(x - 5, y - 4);
        ctx.lineTo(x, y);
        ctx.lineTo(x - 5, y + 4);
        ctx.closePath();
        ctx.moveTo(x + 5, y - 4);
        ctx.lineTo(x, y);
        ctx.lineTo(x + 5, y + 4);
        ctx.closePath();
        ctx.fill();
      });
    }
    if (sel?.kind === 'scene' && scenes[sel.index] && !moving) {
      const s = scenes[sel.index];
      handles(s.x0, s.x1, Y_SC, SCENES, sel.index > 0, true);
    }
    const ax = X(D) + 8;
    if (ax < w) {
      ctx.fillStyle = '#fff';
      round(ax, Y_SC + (SCENES - 34) / 2, 34, 34, 6);
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.fillRect(ax + 10, Y_SC + SCENES / 2 - 1, 14, 2);
      ctx.fillRect(ax + 16, Y_SC + SCENES / 2 - 7, 2, 14);
    }

    // Recitation audio: one block per ayah with its waveform.
    audioBlocks().forEach(({ a: a0, b: a1, off }, i) => {
      const x0 = X(a0) + 1, x1 = X(a1) - 1;
      if (x1 < 0 || x0 > w || x1 <= x0) return;
      ctx.save();
      ctx.fillStyle = '#1d4a40';
      round(x0, Y_AU, x1 - x0, AUDIO, 4);
      ctx.fill();
      ctx.clip();
      if (peaks) {
        ctx.fillStyle = '#62d2b6';
        const mid = Y_AU + AUDIO / 2 + 6;
        ctx.beginPath();
        for (let x = Math.max(0, Math.floor(x0)); x < Math.min(w, x1); x += 2) {
          // The loudest peak under these 2 px (many peaks when zoomed out, part of one when zoomed in).
          const k0 = Math.floor((T(x) - off) * peakRate), k1 = Math.max(k0 + 1, Math.floor((T(x + 2) - off) * peakRate));
          const v = peakMax(k0, k1);
          const hh = Math.max(1, v * (AUDIO - 18));
          ctx.rect(x, mid - hh / 2, 1.5, hh);
        }
        ctx.fill();
      }
      // Faint marks where each recited word starts (only with word timings; never guessed: rule 8).
      const seq = tl.ayat[i]?.seq;
      if (seq) {
        ctx.fillStyle = 'rgba(255,255,255,.32)';
        let lastX = -1e9;
        for (const r of seq) {
          const wx = X(r[1] + off);
          if (wx - lastX < 5 || wx < x0 || wx > x1) continue;
          ctx.fillRect(wx - 0.5, Y_AU + AUDIO - 9, 1, 6);
          lastX = wx;
        }
      }
      const ay = o.plan()?.ayat[i];
      if (ay && sel?.kind === 'audio' && sel.index === i) {
        // Where the words begin and end: trimming stops there (words are never cut).
        ctx.fillStyle = 'rgba(255, 214, 110, .9)';
        for (const at of [ay.start, ay.last]) ctx.fillRect(X(at + off) - 0.5, Y_AU + 16, 1, AUDIO - 18);
      }
      ctx.restore();
      if (sel?.kind === 'audio' && sel.index === i) handles(x0, x1, Y_AU, AUDIO, true, true);
    });

    // Extra lanes: the text track, overlays, effects (CapCut-style blocks).
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    lanes().forEach((lane, k) => {
      const y = laneY(k);
      for (const it of lane.items) {
        const sp = itemSpan(lane.id, it);
        const x0 = X(sp.from) + 1, x1 = X(sp.to) - 1;
        if (x1 < 0 || x0 > w || x1 <= x0) continue;
        ctx.save();
        round(x0, y, x1 - x0, LANE, 4);
        ctx.fillStyle = it.color;
        ctx.fill();
        ctx.clip();
        let lx = x0 + 6;
        const img = it.thumb ? thumb(it.thumb) : null;
        if (img) {
          const tw = (LANE * img.naturalWidth) / img.naturalHeight;
          ctx.drawImage(img, x0, y, tw, LANE);
          lx = x0 + tw + 5;
        }
        const chosen = sel?.kind === 'item' && sel.lane === lane.id && sel.id === it.id;
        if (chosen && !it.readonly) lx += HANDLE - 4;
        ctx.fillStyle = '#fff';
        ctx.fillText(it.label, Math.max(lx, Math.min(lx + 2, 4)), y + LANE / 2);
        ctx.restore();
        if (chosen) {
          if (it.readonly) {
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 2;
            round(x0, y - 1, x1 - x0, LANE + 2, 4);
            ctx.stroke();
          } else handles(x0, x1, y, LANE, true, true);
        }
      }
    });
  }

  /** Scene blocks in px (with a drag in progress applied). */
  function sceneRects(tl: Timeline) {
    const b = [0, ...sceneBounds(), tl.duration];
    const moving = drag?.kind === 'scene-move' ? drag : null;
    return tl.scenes.map((s, i) => {
      const dx = moving?.index === i ? moving.dt * pps : 0;
      return { ...s, start: b[i], end: b[i + 1], x0: X(b[i]) + 1 + dx, x1: X(b[i + 1]) - 1 + dx };
    });
  }

  /** What moves with the view: sticky labels, the drag readout, keyframes and the playhead. */
  function drawOverlay(tl: Timeline, w: number) {
    const sel = o.selection();
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, RULER, w, height - RULER);
    ctx.clip();
    ctx.translate(0, -vy);
    ctx.textBaseline = 'middle';
    ctx.font = '600 10px system-ui, sans-serif';
    sceneRects(tl).forEach((s, i) => {
      if (s.x1 < 0 || s.x0 > w) return;
      // More decimals as you zoom in or drag an edge (to the millisecond).
      const label = `${(s.end - s.start).toFixed(drag?.kind === 'scene-edge' || pps >= 400 ? 3 : pps >= 60 ? 2 : 1)}s`;
      const lw = ctx.measureText(label).width + 8;
      const lx = Math.max(s.x0, 0) + 4 + (sel?.kind === 'scene' && sel.index === i ? HANDLE : 0);
      if (lx + lw > s.x1) return;
      ctx.fillStyle = 'rgba(0,0,0,.5)';
      round(lx, Y_SC + 4, lw, 15, 3);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText(label, lx + 4, Y_SC + 12);
    });
    const blocks = audioBlocks();
    ctx.textBaseline = 'top';
    blocks.forEach(({ a: a0, b: a1 }, i) => {
      const x0 = X(a0) + 1, x1 = X(a1) - 1;
      if (x1 < 0 || x0 > w || x1 <= x0) return;
      const pad = sel?.kind === 'audio' && sel.index === i ? HANDLE : 0;
      const lx = Math.max(x0, 0) + 5 + pad;
      if (lx + 24 > x1) return;
      ctx.fillStyle = '#fff';
      ctx.fillText(`${tl.surah.n}:${tl.ayat[i].ayah}`, lx, Y_AU + 4);
    });
    if (drag && (drag.kind === 'audio-head' || drag.kind === 'audio-tail' || drag.kind === 'audio-move')) {
      const bl = blocks[drag.index];
      // The silence left before the first word / after the last word (or the added pause), in ms.
      const ay = o.plan()?.ayat[drag.index];
      const msg = drag.kind === 'audio-move' ? `${drag.index ? 'pause' : 'quiet before'} ${drag.gap.toFixed(3)} s`
        : drag.kind === 'audio-head' ? `silence before words ${ay ? (ay.start - bl.a).toFixed(3) : '–'} s${drag.head >= drag.trim.maxHead - 1e-3 ? ' · first word' : ''}`
          : `silence after words ${ay ? (bl.b - ay.last).toFixed(3) : '–'} s${drag.tail >= drag.trim.maxTail - 1e-3 ? ' · last word' : ''}`;
      ctx.font = '600 11px system-ui, sans-serif';
      const mw = ctx.measureText(msg).width + 12;
      const mx = Math.min(Math.max(4, X(drag.kind === 'audio-tail' ? bl.b : bl.a) - mw / 2), w - mw - 4);
      ctx.fillStyle = 'rgba(0,0,0,.75)';
      round(mx, Y_AU + AUDIO + 6, mw, 20, 4);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText(msg, mx + 6, Y_AU + AUDIO + 10);
    }
    if (drag?.kind === 'reel-end') {
      // The new end of the reel (the quiet after the last word), applied when let go.
      const x = X(tl.duration + drag.tail - drag.tail0);
      ctx.fillStyle = '#fff';
      ctx.fillRect(x - 1, Y_SC - 2, 2, TRACKS - Y_SC + 4);
      const msg = `end +${drag.tail.toFixed(1)} s after the last word`;
      ctx.font = '600 11px system-ui, sans-serif';
      const mw = ctx.measureText(msg).width + 12;
      const mx = Math.min(Math.max(4, x - mw / 2), w - mw - 4);
      ctx.fillStyle = 'rgba(0,0,0,.75)';
      round(mx, Y_AU + AUDIO + 6, mw, 20, 4);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText(msg, mx + 6, Y_AU + AUDIO + 10);
    }
    if (drag?.kind === 'item' && drag.moved) {
      // The block's times while it is moved or trimmed.
      const id = drag.id, k = lanes().findIndex((l) => l.items.some((x) => x.id === id));
      const msg = `${drag.from.toFixed(2)} – ${drag.to.toFixed(2)} s`;
      ctx.font = '600 11px system-ui, sans-serif';
      const mw = ctx.measureText(msg).width + 12;
      const mx = Math.min(Math.max(4, X(drag.part === 'end' ? drag.to : drag.from) - mw / 2), w - mw - 4);
      const my = laneY(k) - 22;
      ctx.fillStyle = 'rgba(0,0,0,.75)';
      round(mx, my, mw, 20, 4);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.textBaseline = 'middle';
      ctx.fillText(msg, mx + 6, my + 10);
    }
    ctx.restore();
    // Keyframes of the layer being moved: gold diamonds under the ruler.
    for (const k of o.keys?.() ?? []) {
      const x = X(k);
      if (x < -6 || x > w + 6) continue;
      ctx.fillStyle = '#f2c46b';
      ctx.beginPath();
      ctx.moveTo(x, RULER - 6);
      ctx.lineTo(x + 5, RULER - 1);
      ctx.lineTo(x, RULER + 4);
      ctx.lineTo(x - 5, RULER - 1);
      ctx.closePath();
      ctx.fill();
    }
    // Playhead: fixed in the middle, the tracks slide under it.
    const px = Math.round(w / 2);
    ctx.fillStyle = '#fff';
    ctx.fillRect(px - 1, 2, 2, Math.min(height, contentH() - vy) - 4);
    ctx.beginPath();
    ctx.arc(px, 4, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  /** The tracks as the phone draws them (StudioTimeline.java): seconds, colours as aarrggbb, thumbnails by key. */
  function mirrorSpec(tl: Timeline): object {
    const sel = o.selection(), ids = o.scenes(), moving = drag?.kind === 'scene-move' ? drag : null;
    const argb = (c: string) => { const m = /^#?([0-9a-f]{6})$/i.exec(c); return m ? `ff${m[1]}` : 'ff222222'; };
    const thumbKey = (src: string) => {
      const img = thumb(src);
      if (img && !sentThumbs.has(src)) { sentThumbs.add(src); mirror!.thumb(src, img); }
      return src;
    };
    const b = [0, ...sceneBounds(), tl.duration];
    const scenes = tl.scenes.map((sc, i) => {
      const bg = backgroundById(ids[sc.entry] ?? '');
      return { a: b[i], b: b[i + 1], c: bg.kind === 'color' ? argb(bg.color) : 'ff222222', ...(bg.kind !== 'color' ? { th: thumbKey(bg.thumb) } : {}), ...(moving?.index === i ? { dx: moving.dt } : {}) };
    });
    const marks = !moving && tl.scenes.length > 1 ? sceneSpans(sceneRects(tl), o.transition()).slice(0, -1).map((sp) => sp.end) : [];
    const plan = o.plan();
    const audio = audioBlocks().map((x, i) => {
      const ay = plan?.ayat[i];
      return { a: x.a, b: x.b, off: x.off, l: `${tl.surah.n}:${tl.ayat[i]?.ayah}`, ...(tl.ayat[i]?.seq ? { w: tl.ayat[i].seq!.map((r) => r[1]) } : {}),
        ...(ay && sel?.kind === 'audio' && sel.index === i ? { ws: [ay.start, ay.last] } : {}) };
    });
    const lns = lanes().map((lane) => lane.items.map((it) => {
      const sp = itemSpan(lane.id, it);
      return { a: sp.from, b: sp.to, c: argb(it.color), l: it.label, ...(it.thumb ? { th: thumbKey(it.thumb) } : {}),
        ...(sel?.kind === 'item' && sel.lane === lane.id && sel.id === it.id ? { sel: true } : {}), ...(it.readonly ? { ro: true } : {}) };
    }));
    let ro: object | undefined;
    if (drag && (drag.kind === 'audio-head' || drag.kind === 'audio-tail' || drag.kind === 'audio-move')) {
      const bl = audioBlocks()[drag.index], ay = plan?.ayat[drag.index];
      const text = drag.kind === 'audio-move' ? `${drag.index ? 'pause' : 'quiet before'} ${drag.gap.toFixed(3)} s`
        : drag.kind === 'audio-head' ? `silence before words ${ay ? (ay.start - bl.a).toFixed(3) : '–'} s${drag.head >= drag.trim.maxHead - 1e-3 ? ' · first word' : ''}`
          : `silence after words ${ay ? (bl.b - ay.last).toFixed(3) : '–'} s${drag.tail >= drag.trim.maxTail - 1e-3 ? ' · last word' : ''}`;
      ro = { text, x: drag.kind === 'audio-tail' ? bl.b : bl.a, y: Y_AU + AUDIO + 6 };
    } else if (drag?.kind === 'reel-end') {
      const at = tl.duration + drag.tail - drag.tail0;
      ro = { text: `end +${drag.tail.toFixed(1)} s after the last word`, x: at, y: Y_AU + AUDIO + 6, line: at };
    } else if (drag?.kind === 'item' && drag.moved) {
      const id = drag.id, k = lanes().findIndex((l) => l.items.some((x) => x.id === id));
      ro = { text: `${drag.from.toFixed(2)} – ${drag.to.toFixed(2)} s`, x: drag.part === 'end' ? drag.to : drag.from, y: laneY(k) - 22 };
    }
    const zs = getComputedStyle(zoomIn), hx = (c: string) => { const m = c.match(/[\d.]+/g); return m ? 'ff' + m.slice(0, 3).map((v) => Math.round(+v).toString(16).padStart(2, '0')).join('') : 'ffffffff'; };
    const zoomLook = { bg: hx(zs.backgroundColor), bd: hx(zs.borderTopColor), c: hx(zs.color), z: parseFloat(zs.fontSize) || 15 };
    return { zoom: zoomLook, dur: tl.duration, scenes, marks, audio, lanes: lns, keys: o.keys?.() ?? [], content: contentH(),
      sel: sel?.kind === 'scene' || sel?.kind === 'audio' ? { k: sel.kind, i: sel.index } : null, moving: !!moving, edge: drag?.kind === 'scene-edge', ...(ro ? { ro } : {}) };
  }

  function draw() {
    const tl = o.timeline();
    const w = Wc();
    if (mirror && tl) {
      // The phone draws: the page's canvas stays clear, under it for the gestures.
      if (!pps) pps = Math.min(90, Math.max(30, (w / 2 - PAD) / tl.duration));
      follow();
      vy = Math.min(vy, maxVy());
      if (sentSpec === 'clear') { screen.setTransform(1, 0, 0, 1, 0, 0); screen.clearRect(0, 0, canvas.width, canvas.height); }
      if (tracksDirty || drag || sentSpec === 'clear') {
        tracksDirty = false;
        const js = JSON.stringify(mirrorSpec(tl));
        if (js !== sentSpec) { sentSpec = js; mirror.spec(JSON.parse(js)); }
      }
      const v = `${left.toFixed(4)},${pps},${vy}`;
      if (v !== sentView && !(o.playing() && mirror.follows())) { sentView = v; mirror.view(left, pps, vy); }
      return;
    }
    const dpr = canvas.width / Math.max(1, w);
    screen.setTransform(dpr, 0, 0, dpr, 0, 0);
    screen.clearRect(0, 0, w, height);
    if (!tl) return;
    if (!pps) pps = Math.min(90, Math.max(30, (w / 2 - PAD) / tl.duration)); // a short reel fits right of the playhead
    follow();
    // Redraw the cached tracks only when they changed or the view left them.
    const span = w / pps;
    const inside = left >= layerLeft - 1e-9 && (left - layerLeft) * pps + w <= layerW * 3 + 0.5;
    const fullH = Math.max(height, contentH());
    vy = Math.min(vy, maxVy());
    // A block just selected (a new overlay, a tap on the preview) scrolls into view once.
    const sel = o.selection();
    const sk = sel?.kind === 'item' ? `${sel.lane}:${sel.id}` : '';
    if (sk !== shownSel) {
      shownSel = sk;
      const k = sel?.kind === 'item' ? lanes().findIndex((l) => l.id === sel.lane && l.items.some((it) => it.id === sel.id)) : -1;
      if (k >= 0) {
        const y = laneY(k);
        if (y - vy < RULER + 4) vy = Math.max(0, y - RULER - 4);
        else if (y + LANE - vy > height - 4) vy = Math.min(maxVy(), y + LANE - height + 4);
      }
    }
    if (tracksDirty || pps !== layerPps || w !== layerW || dpr !== layerDpr || fullH !== layerH || !inside) {
      tracksDirty = false;
      layerPps = pps;
      layerW = w;
      layerDpr = dpr;
      layerH = fullH;
      layerLeft = left - span;
      const lw = Math.round(w * 3 * dpr), lh = Math.round(fullH * dpr);
      if (layer.width !== lw || layer.height !== lh) { layer.width = lw; layer.height = lh; }
      lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lctx.clearRect(0, 0, w * 3, fullH);
      const keep = left;
      left = layerLeft;
      ctx = lctx;
      try { drawTracks(tl, w * 3); } finally { ctx = screen; left = keep; }
    }
    const sx = Math.round((left - layerLeft) * pps * dpr);
    screen.setTransform(1, 0, 0, 1, 0, 0);
    // The ruler stays; the tracks under it scroll up by vy.
    const rb = Math.round(RULER * dpr), oy = Math.round(vy * dpr);
    screen.drawImage(layer, sx, 0, canvas.width, rb, 0, 0, canvas.width, rb);
    const rest = Math.min(canvas.height - rb, layer.height - rb - oy);
    if (rest > 0) screen.drawImage(layer, sx, rb + oy, canvas.width, rest, 0, rb, canvas.width, rest);
    screen.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawOverlay(tl, w);
  }

  // --- snapping (CapCut-style, with a light tick on phones that vibrate) ---
  let snapped = NaN;
  const buzz = (at: number) => {
    if (at !== snapped && !Number.isNaN(at)) navigator.vibrate?.(8);
    snapped = at;
  };
  /** Scrub time snapped to the nearest ayah or word start within SNAP_PX. */
  function snapScrub(tm: number): number {
    const tl = o.timeline();
    if (!tl) return tm;
    let best = SNAP_PX / pps, to = NaN;
    const take = (x: number) => { const d = Math.abs(x - tm); if (d < best) { best = d; to = x; } };
    take(0);
    for (const a of tl.ayat) {
      take(a.start);
      // Word starts only once zoomed in enough that words are apart (else every spot would snap).
      if (pps >= 60) for (const r of a.seq ?? []) take(r[1]);
    }
    buzz(to);
    return Number.isNaN(to) ? tm : to;
  }

  // --- pointer handling ---
  const local = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  function startDrag(at: Hit): Drag {
    const tl = o.timeline()!;
    if (at.kind === 'ruler') return { kind: 'pan', t0: o.time() };
    if (at.kind === 'scene' && at.part === 'end' && at.index === tl.scenes.length - 1) return { kind: 'reel-end', tail0: o.tail(), tail: o.tail() };
    if (at.kind === 'scene' && at.part !== 'body') {
      return { kind: 'scene-edge', index: at.part === 'start' ? at.index - 1 : at.index, bounds: tl.scenes.slice(1).map((s) => s.start) };
    }
    const sel = o.selection();
    if (at.kind === 'item' && sel?.kind === 'item' && sel.lane === at.lane && sel.id === at.id) {
      const it = lanes().find((l) => l.id === at.lane)?.items.find((x) => x.id === at.id);
      if (it && !it.readonly) return { kind: 'item', lane: at.lane, id: at.id, part: at.part, from0: it.from, to0: it.to, from: it.from, to: it.to };
    }
    const selected = (at.kind === 'scene' || at.kind === 'audio') && sel?.kind === at.kind && sel.index === at.index;
    if (at.kind === 'scene' && selected && tl.scenes.length > 1) return { kind: 'scene-move', index: at.index, dt: 0 };
    if (at.kind === 'audio' && selected) {
      const trim = o.audioTrim(at.index);
      if (trim && at.part === 'start') return { kind: 'audio-head', index: at.index, trim, head: trim.head };
      if (trim && at.part === 'end') return { kind: 'audio-tail', index: at.index, trim, tail: trim.tail };
      if (trim) return { kind: 'audio-move', index: at.index, trim, gap: trim.gap }; // the first: quiet before it
    }
    return { kind: 'pan', t0: o.time() };
  }

  el.addEventListener('pointerdown', (e) => {
    if ((e.target as HTMLElement).closest('.spine-zoom')) return;
    cancelAnimationFrame(fling);
    el.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, e.clientX);
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch = { d0: Math.abs(a - b) || 1, pps0: pps, mid: (a + b) / 2 - el.getBoundingClientRect().left };
      drag = null;
      return;
    }
    if (!o.timeline()) return;
    const p = local(e);
    const d = startDrag(hit(p.x, p.y));
    drag = { ...d, x0: p.x, y0: p.y, moved: false, lastX: p.x, lastT: performance.now(), v: 0 };
  });

  el.addEventListener('pointermove', (e) => {
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, e.clientX);
    if (pinch && pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pps = Math.min(MAX_PPS, Math.max(8, pinch.pps0 * (Math.abs(a - b) / pinch.d0)));
      follow();
      dirty = true;
      return;
    }
    if (!drag) return;
    // The reel can be reloading (ayah added / removed, reciter changed): no timeline to drag on.
    if (!o.timeline()) { drag = null; return; }
    const p = local(e);
    if (drag.kind === 'vscroll') {
      vy = Math.min(maxVy(), Math.max(0, drag.vy0 - (p.y - drag.y0)));
      dirty = true;
      return;
    }
    // A mostly vertical swipe scrolls the lanes (when there are more than fit).
    if (!drag.moved && drag.kind === 'pan' && maxVy() > 0 && Math.abs(p.y - drag.y0) > 6 && Math.abs(p.y - drag.y0) > Math.abs(p.x - drag.x0)) {
      drag = { kind: 'vscroll', vy0: vy, x0: drag.x0, y0: drag.y0, moved: true, lastX: p.x, lastT: performance.now(), v: 0 };
      return;
    }
    if (!drag.moved && Math.abs(p.x - drag.x0) < 6) return;
    if (!drag.moved) {
      o.onScrubStart();
      snapped = NaN;
    }
    drag.moved = true;
    const now = performance.now();
    drag.v = (p.x - drag.lastX) / Math.max(1, now - drag.lastT);
    drag.lastX = p.x;
    drag.lastT = now;
    const tl = o.timeline()!;
    const plan = o.plan();
    const dx = (p.x - drag.x0) / pps;
    const tm = Math.min(Math.max(0, T(p.x)), tl.duration);
    switch (drag.kind) {
      case 'pan':
        // Dragging the timeline left moves forward in time, under the fixed playhead.
        scrubTo(drag.t0 - (p.x - drag.x0) / pps);
        break;
      case 'scene-edge': {
        const k = drag.index, bs = drag.bounds;
        const lo = (k ? bs[k - 1] : 0) + MIN_SCENE, hi = (k + 1 < bs.length ? bs[k + 1] : tl.duration) - MIN_SCENE;
        let v = Math.min(Math.max(tm, lo), hi);
        if (o.snap() && plan) {
          // Snap to the nearest pause in the recitation within ~14 px.
          let best = 14 / pps, snapTo = v;
          for (const s of snapPoints(plan.ayat)) if (s >= lo && s <= hi && Math.abs(s - v) < best) [best, snapTo] = [Math.abs(s - v), s];
          v = snapTo;
          buzz(best < 14 / pps ? snapTo : NaN);
        }
        bs[k] = ms(v);
        break;
      }
      case 'scene-move':
        drag.dt = dx;
        break;
      case 'audio-head':
        drag.head = ms(Math.min(Math.max(drag.trim.head + dx, 0), drag.trim.maxHead));
        break;
      case 'audio-tail':
        drag.tail = ms(Math.min(Math.max(drag.trim.tail - dx, 0), drag.trim.maxTail));
        break;
      case 'audio-move':
        drag.gap = ms(Math.min(Math.max(drag.trim.gap + dx, 0), 10));
        break;
      case 'reel-end':
        // Only the quiet after the last word can go (the recitation is never cut).
        drag.tail = Math.round(Math.min(Math.max(drag.tail0 + dx, 0), 10) * 10) / 10;
        break;
      case 'item': {
        const D = tl.duration, len = drag.to0 - drag.from0;
        // Edges snap to the playhead, ayah starts and the reel's ends (a light tick).
        const snap = (v: number) => {
          let best = SNAP_PX / pps, to = NaN;
          for (const c of [o.time(), 0, D, ...tl.ayat.map((a) => a.start)]) if (Math.abs(c - v) < best) [best, to] = [Math.abs(c - v), c];
          buzz(to);
          return Number.isNaN(to) ? v : to;
        };
        if (drag.part === 'body') {
          let f = Math.min(Math.max(drag.from0 + dx, 0), D - len);
          const sf = snap(f);
          if (sf !== f) f = sf;
          else { const st = snap(f + len) - len; if (st !== f) f = st; }
          drag.from = ms(Math.min(Math.max(f, 0), D - len));
          drag.to = ms(drag.from + len);
        } else if (drag.part === 'start') drag.from = ms(Math.min(Math.max(snap(drag.from0 + dx), 0), drag.to0 - MIN_ITEM));
        else drag.to = ms(Math.max(Math.min(snap(drag.to0 + dx), D), drag.from0 + MIN_ITEM));
        break;
      }
    }
    dirty = true;
    if (drag.kind !== 'pan') tracksDirty = true;
  });

  const end = (e: PointerEvent) => {
    pointers.delete(e.pointerId);
    if (pinch) {
      if (pointers.size < 2) pinch = null;
      return;
    }
    if (!drag) return;
    const d = drag;
    drag = null;
    dirty = tracksDirty = true;
    const tl = o.timeline();
    if (!tl) return;
    if (!d.moved) {
      // Tap: a block is selected (tapping the selected one keeps it), a tap on empty space lets go
      // of the selection; a tap on the ruler slides that moment under the playhead.
      const at = hit(d.x0, d.y0);
      if (at.kind === 'add') return o.addScene();
      if (at.kind === 'ruler') {
        o.onScrubStart();
        snapped = NaN;
        return scrubTo(T(d.x0));
      }
      if (at.kind === 'scene' || at.kind === 'audio') {
        const sel = o.selection();
        if (sel?.kind !== at.kind || sel.index !== at.index) o.select({ kind: at.kind, index: at.index });
      } else if (at.kind === 'item') {
        const sel = o.selection();
        if (sel?.kind !== 'item' || sel.lane !== at.lane || sel.id !== at.id) o.select({ kind: 'item', lane: at.lane, id: at.id });
      } else if (at.kind === 'empty') o.select(null);
      return;
    }
    switch (d.kind) {
      case 'scene-edge':
        return o.resizeScenes(d.bounds);
      case 'scene-move': {
        const mid = (tl.scenes[d.index].start + tl.scenes[d.index].end) / 2 + d.dt;
        let to = tl.scenes.findIndex((s) => mid >= s.start && mid < s.end);
        if (to < 0) to = mid < 0 ? 0 : tl.scenes.length - 1;
        if (to !== d.index) o.moveScene(d.index, to);
        return;
      }
      case 'audio-head':
        return o.trimAudio(d.index, d.head, d.trim.tail);
      case 'audio-tail':
        return o.trimAudio(d.index, d.trim.head, d.tail);
      case 'audio-move':
        return o.setGap(d.index, d.gap);
      case 'reel-end':
        return o.setTail(d.tail);
      case 'item':
        if (d.from !== d.from0 || d.to !== d.to0) o.setItem?.(d.lane, d.id, d.from, d.to);
        return;
      case 'vscroll':
        return;
      case 'pan': {
        // Fling: keep gliding, slowing down.
        let v = performance.now() - d.lastT < 80 ? d.v : 0;
        let last = performance.now();
        const stepFn = () => {
          const now = performance.now();
          v *= Math.pow(0.995, now - last);
          if (Math.abs(v) < 0.02) return;
          const t = o.time() - (v * (now - last)) / pps;
          scrubTo(t, false);
          last = now;
          if (t <= 0 || t >= dur()) return;
          fling = requestAnimationFrame(stepFn);
        };
        fling = requestAnimationFrame(stepFn);
      }
    }
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) return zoom(e.deltaY < 0 ? 1.1 : 1 / 1.1);
    if (e.shiftKey && maxVy() > 0) {
      vy = Math.min(maxVy(), Math.max(0, vy + e.deltaY));
      dirty = true;
      return;
    }
    o.onScrubStart();
    scrubTo(o.time() + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) / pps, false);
  }, { passive: false });

  let lastT = -1;
  return {
    el,
    setAudio,
    invalidate: () => (dirty = tracksDirty = true),
    /** Hand the drawing to the phone (null: the page draws again). */
    mirrorTo(m: SpineMirror | null) {
      mirror = m; sentSpec = m ? 'clear' : ''; sentView = ''; sentThumbs.clear();
      if (m && peaks) m.peaks(peaks, peakRate);
      dirty = tracksDirty = true;
    },
    /** Redraw the playhead and markers only (the tracks are unchanged). */
    refresh: () => (dirty = true),
    /** Redraw if something changed (call once per animation frame); follows the playhead while playing. */
    frame() {
      const t = o.time();
      if (t !== lastT) {
        lastT = t;
        dirty = true;
      }
      follow(); // also after a resize
      if (!dirty) return;
      dirty = false;
      draw();
    },
    /** Bring time t into view (after a seek from elsewhere). */
    reveal(_t: number) {
      dirty = true; // the view always follows the playhead
    },
    dispose: () => {
      ro.disconnect();
      cancelAnimationFrame(fling);
    },
  };
}
