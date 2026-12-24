// Frames of one reel with a text effect, for review videos (driven by a Playwright script).
// /bench/fxvideo.html?fx=recite&s=112&from=1&to=4&r=1007&dur=3.48,3.19,3.59,4.55&bg=night&w=720
import { render } from '../src/engine/render';
import { buildTimeline } from '../src/engine/timeline';
import { newProject, frameStyle, type Project } from '../src/engine/project';
import { planClipReel } from '../src/engine/recitation';
import { loadBackground, backgroundById } from '../src/engine/backgrounds';
import { reciterById } from '../src/data/reciters';
import { loadMeta, surahText, surahTranslation } from '../src/data/quran';
import type { TextEffect } from '../src/engine/effects';
import { W } from '../src/engine/layout';

const q = new URLSearchParams(location.search);
const width = Number(q.get('w') ?? 720);
const S = Number(q.get('s') ?? 112), from = Number(q.get('from') ?? 1), to = Number(q.get('to') ?? 4);
const rid = Number(q.get('r') ?? 1007);
const durs = (q.get('dur') ?? '').split(',').map(Number);

async function main() {
  await document.fonts.load('80px UthmanicHafs'); await document.fonts.load('60px AmiriQuran');
  const meta = await loadMeta();
  const ar = (await surahText(S)).slice(from - 1, to);
  const en = (await surahTranslation(S, 'en.sahih')).slice(from - 1, to);
  const wj = await (await fetch(`/data/words/${rid}/${String(S).padStart(3, '0')}.json`)).json() as { a: Record<string, unknown[]> };
  const c = document.getElementById('c') as HTMLCanvasElement;
  c.width = width; c.height = Math.round(width * 16 / 9);
  const ctx = c.getContext('2d')!;
  const p: Project = newProject(S, from, to, rid);
  p.textMode = 'ayah'; p.translationMode = 'ayah';
  p.textEffect = (q.get('fx') ?? 'recite') as TextEffect;
  p.scenes = [q.get('bg') ?? 'night'];
  if (q.get('hl')) p.highlight = true;
  if (q.get('size')) p.arSize = Number(q.get('size'));
  const plan = planClipReel(from, durs, { texts: ar, segments: ar.map((_, i) => wj.a[String(from + i)] as unknown[]) });
  const tl = buildTimeline(ctx, {
    surah: meta[S - 1], reciter: reciterById(rid), plan, arabic: ar, english: en,
    meanings: ar.map(() => []), mode: 'ayah', wordsPerStep: 2, translationMode: 'ayah', style: frameStyle(p),
    sceneMode: 'single', sceneCount: 1, sceneLengths: [],
  });
  const media = [await loadBackground(backgroundById(p.scenes[0])!)];
  const k = c.width / W;
  const frame = (t: number) => { ctx.setTransform(k, 0, 0, k, 0, 0); render(ctx, t, p, tl, media); };
  for (let i = 0; i < 3; i++) { frame(1); await new Promise((r) => setTimeout(r, 50)); }
  Object.assign(window, {
    dbg: () => tl.ayat.map((a) => ({ seq: a.seq, words: a.words, ev: a.events.map((e) => ({ first: e.first, last: e.last, start: e.start, counts: e.ar.counts, lines: e.ar.lines })) })),
    fxReady: { duration: tl.duration, offsets: plan.offsets },
    frameAt: (t: number) => { frame(t); return c.toDataURL('image/jpeg', 0.92); },
  });
}
main().catch((e) => { document.getElementById('o')!.textContent = 'ERR ' + (e?.stack ?? e); Object.assign(window, { fxReady: String(e) }); });
