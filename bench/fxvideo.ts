// Frames of one reel with a text effect, for review videos (driven by a Playwright script).
// /bench/fxvideo.html?fx=recite&s=112&from=1&to=4&r=1007&dur=3.48,3.19,3.59,4.55&bg=night&w=720
import { render } from '../src/engine/render';
import { buildTimeline } from '../src/engine/timeline';
import { newProject, frameStyle, pacing, type Project } from '../src/engine/project';
import { planClipReel, arrangeReel } from '../src/engine/recitation';
import { loadBackground, backgroundById } from '../src/engine/backgrounds';
import { reciterById } from '../src/data/reciters';
import { loadMeta, surahText, surahTranslation } from '../src/data/quran';
import type { TextEffect } from '../src/engine/effects';
import { W } from '../src/engine/layout';
import { reelSpec, unsupported } from '../src/native/studio/reelSpec';
import { createSpine } from '../src/ui/spine';

const q = new URLSearchParams(location.search);
const width = Number(q.get('w') ?? 720);
const S = Number(q.get('s') ?? 112), from = Number(q.get('from') ?? 1), to = Number(q.get('to') ?? 4);
const rid = Number(q.get('r') ?? 1007);
const durs = (q.get('dur') ?? '').split(',').map(Number);

async function main() {
  await document.fonts.load('80px UthmanicHafs'); await document.fonts.load('60px AmiriQuran'); await document.fonts.load('600 40px "Cormorant Garamond"', 'Aa');
  const meta = await loadMeta();
  const ar = (await surahText(S)).slice(from - 1, to);
  const en = (await surahTranslation(S, 'en.sahih')).slice(from - 1, to);
  const wj = await (await fetch(`/data/words/${rid}/${String(S).padStart(3, '0')}.json`)).json() as { a: Record<string, unknown[]> };
  const c = document.getElementById('c') as HTMLCanvasElement;
  c.width = width; c.height = Math.round(width * 16 / 9);
  const ctx = c.getContext('2d')!;
  const p: Project = newProject(S, from, to, rid);
  p.textMode = (q.get('mode') ?? 'ayah') as Project['textMode']; p.translationMode = 'ayah';
  p.textEffect = (q.get('fx') ?? 'recite') as TextEffect;
  p.scenes = (q.get('bg') ?? 'night').split(',');
  p.sceneMode = (q.get('sm') ?? (p.scenes.length > 1 ? 'ayah' : 'single')) as Project['sceneMode'];
  if (q.get('tr')) p.transition = q.get('tr') as Project['transition'];
  if (q.get('grade')) p.grade = q.get('grade') as Project['grade'];
  if (q.get('scrim')) p.scrim = q.get('scrim') as Project['scrim'];
  if (q.get('gap')) p.gap = q.get('gap') as Project['gap'];
  if (q.get('hl')) p.highlight = true;
  if (q.get('size')) p.arSize = Number(q.get('size'));
  if (q.get('font')) p.enFont = q.get('font') as Project['enFont'];
  if (q.get('kb')) p.kb = true;
  if (q.get('look')) { p.kb = true; p.cinema = true; p.gap = 'hold'; }
  if (q.get('motion')) p.motion = JSON.parse(q.get('motion')!) as Project['motion']; // e.g. {"text":{"anim":true,"keys":[{"t":0,"x":0,"y":0,"s":1},{"t":3,"x":0,"y":-300,"s":1.3}]}}
  p.tightStart = false;
  const plan0 = planClipReel(from, durs, { texts: ar, segments: ar.map((_, i) => wj.a[String(from + i)] as unknown[]) });
  const plan = arrangeReel(plan0, pacing(p));
  const tl = buildTimeline(ctx, {
    surah: meta[S - 1], reciter: reciterById(rid), plan, arabic: ar, english: en,
    meanings: ar.map(() => []), mode: p.textMode, wordsPerStep: p.wordsPerStep, translationMode: 'ayah', style: frameStyle(p),
    sceneMode: p.sceneMode, sceneCount: p.scenes.length, sceneLengths: [],
  });
  const bgOf = (id: string) => id.startsWith('photo:') ? { id, label: id, kind: 'image' as const, src: `/backgrounds/tasbih/${id.slice(6)}.webp`, thumb: '' } : backgroundById(id)!;
  const media = await Promise.all(p.scenes.map((id) => loadBackground(bgOf(id))));
  const specMedia = p.scenes.map((id, i) => { const b = bgOf(id); return b.kind === 'color' ? { k: 'color' as const, c: (b as { color?: string }).color ?? '#000' } : { k: 'image' as const, f: `bg${i}.img` }; });
  const k = c.width / W;
  const frame = (t: number) => { ctx.setTransform(k, 0, 0, k, 0, 0); render(ctx, t, p, tl, media); };
  for (let i = 0; i < 3; i++) { frame(1); await new Promise((r) => setTimeout(r, 50)); }
  if (q.get('spine')) {
    // The timeline as the page draws it, beside what it hands the phone (android/parity: StudioTimeline).
    const sel = q.get('sel');
    const sp = createSpine({ timeline: () => tl, plan: () => plan, time: () => Number(q.get('t') ?? 2), playing: () => false, scenes: () => p.scenes,
      transition: () => p.transition, snap: () => false, selection: () => (sel === 'audio' ? { kind: 'audio', index: 1 } : sel === 'scene' ? { kind: 'scene', index: 0 } : null), select: () => {},
      onScrubStart: () => {}, seek: () => {}, resizeScenes: () => {}, moveScene: () => {}, addScene: () => {}, audioTrim: () => null, trimAudio: () => {}, setGap: () => {},
      tail: () => 0, setTail: () => {}, keys: () => [1.5], lanes: () => [{ id: 'text', label: 'Text', items: tl.ayat.map((a, i) => ({ id: String(i), from: a.start, to: a.end, label: `Ayah ${a.ayah}`, color: '#5b4a9e', readonly: true })) }] } as Parameters<typeof createSpine>[0]);
    sp.el.style.cssText = 'position:fixed;left:0;top:0;width:390px;height:200px;background:#000';
    document.body.append(sp.el);
    const ac = new OfflineAudioContext(1, 44100 * Math.ceil(tl.duration), 44100), buf = ac.createBuffer(1, 44100 * Math.ceil(tl.duration), 44100), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.sin(i / 7) * Math.abs(Math.sin(i / 9000)) * (0.3 + 0.7 * Math.abs(Math.sin(i / 50000)));
    sp.setAudio(buf);
    await new Promise((r) => setTimeout(r, 300));
    sp.frame(); await new Promise((r) => requestAnimationFrame(r)); sp.invalidate(); sp.frame();
    const dump: Record<string, unknown> = {};
    sp.mirrorTo({ spec: (x) => (dump.spec = x), view: (l, pp, v) => (dump.view = [l, pp, v]), follows: () => false, thumb: () => {},
      peaks: (pk, rate) => { const u8 = new Uint8Array(pk.buffer.slice(0)); let bin = ''; for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode(...u8.subarray(i, i + 0x8000)); dump.peaks = btoa(bin); dump.rate = rate; } });
    sp.frame();
    Object.assign(window, { spineDump: dump });
    sp.mirrorTo(null); sp.frame();
  }
  Object.assign(window, {
    dbg: () => tl.ayat.map((a) => ({ seq: a.seq, words: a.words, ev: a.events.map((e) => ({ first: e.first, last: e.last, start: e.start, counts: e.ar.counts, lines: e.ar.lines })) })),
    fxReady: { duration: tl.duration, offsets: plan.offsets, offsets0: plan0.offsets },
    spec: () => JSON.stringify({ unsupported: unsupported(p, tl), spec: reelSpec(p, tl, specMedia) }),
    bgSrc: () => p.scenes.map((id) => bgOf(id).src ?? ''),
    frameAt: (t: number) => { frame(t); return c.toDataURL('image/jpeg', 0.92); },
  });
}
main().catch((e) => { document.getElementById('o')!.textContent = 'ERR ' + (e?.stack ?? e); Object.assign(window, { fxReady: String(e) }); });
