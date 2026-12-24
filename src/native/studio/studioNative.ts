// The Studio's own engine on the phone (owner 2026-12-24, "make the Studio native … even the backend of it"):
// StudioPlugin.java makes the MP4 (frames drawn on the GPU straight into the hardware encoder, text by the phone's
// text engine with the King Fahd Complex font, AAC by the phone). The page hands over, once per export:
//  - the reel description (reelSpec.ts),
//  - each background as a file in the plugin's cache folder (kept by id, so a second export copies nothing),
//  - the recitation as a 16-bit WAV (until the phone mixes the audio itself).
// A reel using something the phone does not draw yet (`unsupported`) is made by the web engine as before.
import { registerPlugin, type PluginListenerHandle } from '@capacitor/core';
import { hasPlugin } from '../../native';
import { feature } from '../../features';
import type { BackgroundMedia } from '../../engine/backgrounds';
import type { Project } from '../../engine/project';
import type { Timeline } from '../../engine/timeline';
import { reelSpec, unsupported, type SpecMedia } from './reelSpec';

interface StudioPlugin {
  ready(): Promise<{ ok: boolean; dir: string; v: number }>;
  export(o: { id: number; spec: string; wav?: string; out?: string; height: number; cover?: number }): Promise<{ path: string; cover: string | null; frames: number; ms: number }>;
  cancel(o: { id: number }): Promise<void>;
  drop(o: { names: string[] }): Promise<void>;
  addListener(e: 'progress', f: (e: { id: number; f: number }) => void): Promise<PluginListenerHandle>;
  previewOpen(o: Rect & { spec?: string; wav?: string; hidden?: boolean }): Promise<void>;
  previewMove(o: Rect & { hidden?: boolean }): Promise<void>;
  previewSpec(o: { spec: string; wav?: string }): Promise<void>;
  previewPlay(o: { t: number }): Promise<void>;
  previewPause(): Promise<void>;
  previewSeek(o: { t: number }): Promise<void>;
  previewClose(): Promise<void>;
  timelineOpen(o: Rect & { hidden?: boolean }): Promise<void>;
  timelineSpec(o: { spec: string }): Promise<void>;
  timelineView(o: { left: number; pps: number; vy: number }): Promise<void>;
  timelinePeaks(o: { data: string; rate: number }): Promise<void>;
  timelineThumb(o: { key: string; png: string }): Promise<void>;
  timelineClose(): Promise<void>;
  addListener(e: 'previewTime', f: (e: { t: number; playing: boolean }) => void): Promise<PluginListenerHandle>;
  addListener(e: 'previewEnded' | 'previewReady', f: () => void): Promise<PluginListenerHandle>;
  addListener(e: 'previewFail', f: (e: { error: string }) => void): Promise<PluginListenerHandle>;
}
interface Rect { x: number; y: number; w: number; h: number }
const Studio = registerPlugin<StudioPlugin>('Studio');

let readyP: Promise<{ ok: boolean; dir: string } | null> | null = null;
function ready() {
  readyP ??= hasPlugin('Studio') ? Studio.ready().catch(() => null) : Promise.resolve(null);
  return readyP;
}

/** Whether this reel can be made by the phone here (and why not, for the Device check). */
export async function nativeExportFor(project: Project, tl: Timeline): Promise<{ ok: boolean; why: string[] }> {
  if (!feature('nativeStudio')) return { ok: false, why: ['off'] };
  const r = await ready();
  if (!r?.ok) return { ok: false, why: ['phone'] };
  const why = unsupported(project, tl);
  return { ok: !why.length, why };
}

// ------------------------------------------------------------------ files in the plugin's cache folder
const b64 = (u8: Uint8Array) => {
  let s = '';
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000));
  return btoa(s);
};

async function writeFile(name: string, blob: Blob, signal?: AbortSignal) {
  const { Filesystem, Directory } = await import('@capacitor/filesystem');
  const CHUNK = 3 * 1024 * 1024;
  for (let at = 0; at < blob.size || at === 0; at += CHUNK) {
    if (signal?.aborted) throw new DOMException('Export cancelled', 'AbortError');
    const data = b64(new Uint8Array(await blob.slice(at, at + CHUNK).arrayBuffer()));
    const o = { directory: Directory.Cache, path: `studio/${name}`, data };
    if (at === 0) await Filesystem.writeFile({ ...o, recursive: true });
    else await Filesystem.appendFile(o);
    if (blob.size === 0) break;
  }
}
async function hasFile(name: string, size: number): Promise<boolean> {
  try {
    const { Filesystem, Directory } = await import('@capacitor/filesystem');
    const s = await Filesystem.stat({ directory: Directory.Cache, path: `studio/${name}` });
    return Number(s.size) === size;
  } catch { return false; }
}

const safeName = (id: string) => id.replace(/[^a-zA-Z0-9_.-]/g, '_').slice(0, 80);

async function mediaFile(m: BackgroundMedia | undefined, signal: AbortSignal): Promise<SpecMedia> {
  const b = m?.bg;
  if (!b || b.kind === 'color') return { k: 'color', c: b?.kind === 'color' ? b.color : '#000000' };
  const blob = typeof b.src === 'string' ? await (await fetch(b.src)).blob() : b.src;
  const ext = b.kind === 'video' ? (blob.type.includes('webm') ? 'webm' : 'mp4') : (blob.type.includes('png') ? 'png' : blob.type.includes('webp') ? 'webp' : 'jpg');
  const name = `m-${safeName(b.id)}.${ext}`;
  if (!(await hasFile(name, blob.size))) await writeFile(name, blob, signal);
  return b.kind === 'video' ? { k: 'video', f: name, d: m?.video?.duration ?? 0 } : { k: 'image', f: name };
}

/** The recitation as 16-bit PCM WAV (interleaved; `mono`: the channels mixed into one, for the preview). */
function wav(a: AudioBuffer, mono = false): Blob {
  const ch = mono ? 1 : a.numberOfChannels, n = a.length, rate = a.sampleRate;
  const buf = new ArrayBuffer(44 + n * ch * 2);
  const v = new DataView(buf);
  const str = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  str(0, 'RIFF'); v.setUint32(4, 36 + n * ch * 2, true); str(8, 'WAVE');
  str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * ch * 2, true); v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true);
  str(36, 'data'); v.setUint32(40, n * ch * 2, true);
  const all = [...Array(a.numberOfChannels)].map((_, c) => a.getChannelData(c));
  const data = mono && all.length > 1 ? [Float32Array.from(all[0], (x, i) => (x + all[1][i]) / 2)] : all;
  const out = new Int16Array(buf, 44);
  for (let i = 0, o = 0; i < n; i++) for (let c = 0; c < ch; c++) {
    const s = Math.max(-1, Math.min(1, data[c][i]));
    out[o++] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return new Blob([buf], { type: 'audio/wav' });
}

let nextId = 1;
let listening = false;
const progress = new Map<number, (f: number) => void>();

export interface NativeExportOptions {
  project: Project;
  timeline: Timeline;
  audio: AudioBuffer;
  media: (BackgroundMedia | undefined)[];
  height: 1920 | 1280;
  onProgress: (f: number) => void;
  onCover?: (jpeg: Blob) => void;
  signal: AbortSignal;
  range?: { from: number; to: number };
}

/** Makes the reel's MP4 on the phone; resolves the video as a Blob (read from the plugin's file). */
export async function exportVideoNative(o: NativeExportOptions): Promise<Blob> {
  const id = nextId++;
  if (!listening) {
    listening = true;
    void Studio.addListener('progress', (e) => progress.get(e.id)?.(e.f));
  }
  // Copying files counts as the first few percent.
  o.onProgress(0);
  const media: SpecMedia[] = [];
  for (const m of o.media) media.push(await mediaFile(m, o.signal));
  const wavName = `a-${id}.wav`;
  await writeFile(wavName, wav(o.audio), o.signal);
  o.onProgress(0.03);
  const spec = reelSpec(o.project, o.timeline, media, o.range);
  progress.set(id, (f) => o.onProgress(0.03 + f * 0.97));
  const abort = () => void Studio.cancel({ id });
  o.signal.addEventListener('abort', abort);
  try {
    const cover = !o.range && o.project.cover !== undefined && o.project.cover <= o.timeline.duration ? o.project.cover : -1;
    const r = await Studio.export({ id, spec: JSON.stringify(spec), wav: wavName, out: `reel-${id}.mp4`, height: o.height, cover });
    const { Capacitor } = await import('@capacitor/core');
    const blob = await (await fetch(Capacitor.convertFileSrc(r.path))).blob();
    if (r.cover && o.onCover) {
      const jpeg = await (await fetch(Capacitor.convertFileSrc(r.cover))).blob().catch(() => null);
      if (jpeg) o.onCover(jpeg);
    }
    void Studio.drop({ names: [wavName, `reel-${id}.mp4`, `reel-${id}.mp4.jpg`] });
    return new Blob([blob], { type: 'video/mp4' });
  } catch (e) {
    void Studio.drop({ names: [wavName] });
    if (o.signal.aborted) throw new DOMException('Export cancelled', 'AbortError');
    throw e;
  } finally {
    progress.delete(id);
    o.signal.removeEventListener('abort', abort);
  }
}

// ------------------------------------------------------------------ the preview drawn by the phone
/**
 * The Studio's preview by the phone (StudioPreview.java): the same renderer as the native export, over the page's
 * stage, with the recitation playing on the phone and its clock coming back here (`onTime`). The editor keeps the
 * project and the timeline; it calls `update()` after edits, and `play` / `pause` / `seek`. A reel the phone does not
 * draw yet (`unsupported`), a dialog over the stage or a selection being moved shows the web canvas instead (`show(false)`).
 */
export class NativePreview {
  private open = false;
  private hidden = true;
  private audioRef: AudioBuffer | null = null;
  private wavName = '';
  private specText = '';
  private busy: Promise<void> = Promise.resolve();
  private subs: PluginListenerHandle[] = [];
  private ac = new AbortController();
  onTime: (t: number, playing: boolean) => void = () => {};
  onEnded: () => void = () => {};
  onFail: (why: string) => void = () => {};
  /** Shown on the phone right now (else the web canvas draws). */
  get shown() { return this.open && !this.hidden; }

  static async available(): Promise<boolean> {
    if (!feature('nativeStudio')) return false;
    return !!(await ready())?.ok;
  }

  constructor(private stage: () => DOMRect) {}

  private rect(): Rect { const r = this.stage(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }

  /** Sends the reel (and the recitation when it changed); queued so edits arrive in order. */
  update(project: Project, tl: Timeline, media: (BackgroundMedia | undefined)[], audio: AudioBuffer | null) {
    this.busy = this.busy.then(async () => {
      const files: SpecMedia[] = [];
      for (const m of media) files.push(await mediaFile(m, this.ac.signal));
      let wavName: string | undefined;
      if (audio && audio !== this.audioRef) {
        const old = this.wavName;
        wavName = `p-${nextId++}.wav`;
        await writeFile(wavName, wav(audio, true), this.ac.signal);
        this.audioRef = audio; this.wavName = wavName;
        if (old) void Studio.drop({ names: [old] });
      }
      const spec = JSON.stringify(reelSpec(project, tl, files));
      if (spec === this.specText && !wavName) return;
      this.specText = spec;
      if (!this.open) {
        await this.listen();
        await Studio.previewOpen({ ...this.rect(), spec, wav: wavName ?? this.wavName, hidden: this.hidden });
        this.open = true;
      } else await Studio.previewSpec({ spec, wav: wavName });
    }).catch((e) => { if (!this.ac.signal.aborted) this.onFail(String(e)); });
    return this.busy;
  }

  private async listen() {
    if (this.subs.length) return;
    this.subs.push(
      await Studio.addListener('previewTime', (e) => this.onTime(e.t, e.playing)),
      await Studio.addListener('previewEnded', () => this.onEnded()),
      await Studio.addListener('previewFail', (e) => this.onFail(e.error)),
    );
  }

  /** Puts the preview over the stage again (after a resize) and shows or hides it. */
  place(show = !this.hidden) {
    const was = this.hidden;
    this.hidden = !show;
    if (this.open && (show || !was)) void Studio.previewMove({ ...this.rect(), hidden: this.hidden });
  }
  show(on: boolean) { if (on === this.hidden) this.place(on); }

  play(t: number) { if (this.open) void Studio.previewPlay({ t }); }
  pause() { if (this.open) void Studio.previewPause(); }
  seek(t: number) { if (this.open) void Studio.previewSeek({ t }); }

  close() {
    this.ac.abort();
    for (const s of this.subs) void s.remove();
    this.subs = [];
    if (this.open) void Studio.previewClose();
    this.open = false;
    if (this.wavName) void Studio.drop({ names: [this.wavName] });
  }
}

/** The timeline drawn by the phone (StudioTimeline.java) over the page's spine canvas, which keeps the gestures. */
export class NativeTimeline {
  private q: Promise<unknown> = Promise.resolve();
  private rect = '';
  private dead = false;
  onFail: (why: unknown) => void = () => {};
  constructor(private box: () => DOMRect, private playing: () => boolean) {}
  private run(f: () => Promise<unknown>) { this.q = this.q.then(() => (this.dead ? undefined : f())).catch((e) => { if (!this.dead) this.onFail(e); }); }
  /** Opens or moves the view where the page's canvas is (call each frame: it only talks when the place changed). */
  place(show: boolean) {
    const r = this.box(), k = `${Math.round(r.x)},${Math.round(r.y)},${Math.round(r.width)},${Math.round(r.height)},${show}`;
    if (k === this.rect) return;
    const first = !this.rect;
    this.rect = k;
    this.run(() => Studio.timelineOpen({ x: r.x, y: r.y, w: r.width, h: r.height, hidden: !show }).then(() => { if (first) this.flush(); }));
  }
  private pending: { spec?: object; view?: [number, number, number]; peaks?: [Float32Array, number] } = {};
  private flush() {
    const p = this.pending;
    this.pending = {};
    if (p.peaks) this.peaks(...p.peaks);
    if (p.spec) this.spec(p.spec);
    if (p.view) this.view(...p.view);
  }
  readonly mirror = {
    spec: (s: object) => this.spec(s),
    view: (l: number, p: number, v: number) => this.view(l, p, v),
    peaks: (p: Float32Array, rate: number) => this.peaks(p, rate),
    thumb: (key: string, img: HTMLImageElement) => this.thumb(key, img),
    follows: () => this.playing(),
  };
  spec(s: object) { if (!this.rect) { this.pending.spec = s; return; } const t = JSON.stringify(s); this.run(() => Studio.timelineSpec({ spec: t })); }
  view(l: number, p: number, v: number) {
    if (!this.rect) { this.pending.view = [l, p, v]; return; }
    void Studio.timelineView({ left: l, pps: p, vy: v }).catch(() => {}); // (not queued: the newest wins, never late)
  }
  peaks(p: Float32Array, rate: number) {
    if (!this.rect) { this.pending.peaks = [p, rate]; return; }
    const u8 = new Uint8Array(p.buffer, p.byteOffset, p.byteLength);
    let bin = '';
    for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode(...u8.subarray(i, i + 0x8000));
    const data = btoa(bin);
    this.run(() => Studio.timelinePeaks({ data, rate }));
  }
  thumb(key: string, img: HTMLImageElement) {
    const c = document.createElement('canvas'), h = 52 * 2, w = Math.max(1, Math.round((h * img.naturalWidth) / Math.max(1, img.naturalHeight)));
    c.width = w; c.height = h;
    c.getContext('2d')!.drawImage(img, 0, 0, w, h);
    let png = '';
    try { png = c.toDataURL('image/jpeg', 0.85).split(',')[1] ?? ''; } catch { return; } // (a picture from elsewhere without CORS)
    this.run(() => Studio.timelineThumb({ key, png }));
  }
  close() { this.dead = true; void Studio.timelineClose().catch(() => {}); }
}
