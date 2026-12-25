// The reel as the phone's own renderer reads it (Android StudioRender.java, iPhone StudioRender.swift; owner
// 2026-12-24, "make the Studio native … even the backend of it"). The web engine (src/engine/render.ts) stays the
// reference: this file only gathers, once per export, what render() works out from the project and the timeline,
// so both draw the same frame:
//  - the background: scene spans, transition, each entry's media (a file on the phone) and its clip settings;
//  - the finishing layers: adjust, grade layers, vignette, grain, scrim;
//  - text items: one per stretch of time in which the same text shows at the same place (textPlaces(), shared with
//    render()), with its effect's start / end, lines, size, font, colour and the word timings for the highlight;
//  - the surah name + reference per stretch, the credit and the Monaya mark.
// What the phone does not draw yet is listed by `unsupported()`: such a reel is made by the web engine as before.
import { AR_LINE, EN_LINE, FONT_EN_ELEGANT, FONT_EN_ROUND, FONT_EN_SANS, H, SAFE, setFrame, TITLE_SIZES, W, type Fit } from '../../engine/layout';
import { GRADES, darkK, GRAIN_DEFAULT, SCRIM_STRENGTH, VIGNETTE_DEFAULT } from '../../engine/moods';
import { markShown } from '../../engine/mark';
import { enPacing, textLayout, textPlaces, wordStarts } from '../../engine/render';
import { fitBgPose, IDENTITY, poseAt, type Rect } from '../../engine/motion';
import { isGl, sceneSpans } from '../../engine/scenes';
import { touchLevel } from '../../engine/touches';
import { tajweedLines, type TajweedWord } from '../../engine/tajweed';
import { hasAdjust } from '../../engine/adjust';
import type { Project } from '../../engine/project';
import type { Timeline, TimedAyah } from '../../engine/timeline';
import { reciterCredit } from '../../data/reciters';

/** One background entry as a file the phone can open. */
export type SpecMedia = { k: 'color'; c: string } | { k: 'image'; f: string } | { k: 'video'; f: string; d: number };

export interface SpecText {
  t0: number; t1: number; // shown in [t0, t1)
  g0: number; g1: number; // the text group's own start / end (the effect's in and out)
  lines: string[];
  size: number;
  lh: number;
  top: number;
  font: 'ar' | 'serif' | 'sans' | 'round' | 'elegant';
  dir: 'rtl' | 'ltr';
  color: string;
  op: number;
  /** Word highlight (Arabic, with word timings): words of the event, words per line, [word, start, end] reel times. */
  hl?: { first: number; counts: number[]; words: string[]; seq: [number, number, number][]; color: string };
  /** 'recite': reel time each word starts (Arabic: its recitation; translation: paced along it). */
  words?: number[] | null;
  /** Tajweed colours (Arabic): per line, each coloured word with the words before it and its [from, to, colour] letter ranges. */
  tj?: TajweedWord[][] | null;
}

export interface SpecTitle { t0: number; t1: number; top: number; name: string | null; ref: string }

export interface ReelSpec {
  v: 1;
  W: number; H: number; // logical frame (1080 × 1920 for 9:16)
  safe: { x0: number; x1: number; y0: number; y1: number };
  dur: number;
  from: number; to: number; // the part exported (seconds)
  bg: {
    spans: { from: number; to: number; tOut: number; entry: number }[];
    tr: string;
    kb: boolean;
    slowmo: number;
    media: SpecMedia[];
    clips: (Record<string, unknown> | null)[];
  };
  fin: {
    adjust: { c: number; s: number; w: number } | null;
    /** Per scene entry: its own adjust / grade where set (index = entry). */
    own: ({ adjust: { c: number; s: number; w: number } | null; grade: [string, string][] | null } | null)[];
    grade: [string, string][]; // [blend op, rgba()] with the amount already in the alpha
    vignette: number | null;
    grain: number | null;
    scrim: number;
  };
  fx: string;
  text: SpecText[];
  titles: SpecTitle[];
  titleStyle: { name: number; ref: number; color: string; nameH: number };
  credit: { y: number; text: string } | null;
  wm: { y: number; x: number | null } | null;
  /** The user's moves (motion tracks), sampled at `fps` from t = 0: per sample [s, tx, ty], the affine map
   *  p' = s·p + (tx, ty) for the background, the Arabic, the translation and the name + reference. */
  poses?: { fps: number; bg?: number[]; ar?: number[]; en?: number[]; title?: number[] } | null;
}

const ADJ = (a: { c?: number; s?: number; w?: number } | null | undefined) =>
  hasAdjust(a) ? { c: a!.c ?? 0, s: a!.s ?? 0, w: a!.w ?? 0 } : null;

/** Grade layers with the amount folded into each colour's alpha (drawGrade draws them with globalAlpha = amount). */
function gradeLayers(g: string | undefined, amount: number): [string, string][] {
  if (!g || amount <= 0.001) return [];
  return (GRADES[g as Project['grade']]?.layers ?? []).map(([op, c]) => {
    const m = /rgba?\(([^)]+)\)/.exec(c);
    const v = m ? m[1].split(',').map(Number) : [0, 0, 0, 1];
    return [op, `rgba(${v[0]},${v[1]},${v[2]},${((v[3] ?? 1) * amount).toFixed(4)})`];
  });
}

/** What this reel uses that the phone does not draw yet (empty: the phone can make it). */
export function unsupported(project: Project, tl: Timeline): string[] {
  const out: string[] = [];
  if (project.cinema) out.push('cinema');
  if (project.touches?.some((x) => [0, tl.duration / 2, tl.duration].some((t) => touchLevel(project.touches, project.touchSpans, x, t) > 0) || project.touchSpans?.[x])) out.push('touches');
  if (project.overlays?.length) out.push('overlays');
  if (markShown(project.mark)) out.push('mark');
  if (tl.outro > 0 || tl.notes.length) out.push('cards');
  if (isGl(project.transition) && tl.scenes.length > 1) out.push('gl-transition'); // AGSL port to come (Android 13+)
  return out;
}

const fontOf = (f: string): SpecText['font'] => (f === FONT_EN_SANS ? 'sans' : f === FONT_EN_ROUND ? 'round' : f === FONT_EN_ELEGANT ? 'elegant' : 'serif');

/** The moments where what shows or where it sits can change. */
function edges(tl: Timeline): number[] {
  const s = new Set<number>([0, tl.duration]);
  for (const a of tl.ayat) {
    s.add(a.start); s.add(a.end); s.add(a.start - 0.15);
    for (const e of a.events) { s.add(e.start); s.add(e.end); }
    for (const p of a.enPages) { s.add(p.start); s.add(p.end); }
  }
  return [...s].filter((x) => x >= 0 && x <= tl.duration).sort((x, y) => x - y);
}

function headerAyah(tl: Timeline, t: number): TimedAyah {
  let cur = tl.ayat[0];
  for (const a of tl.ayat) if (t >= a.start - 0.15) cur = a;
  return cur;
}

export function reelSpec(project: Project, tl: Timeline, media: SpecMedia[], range?: { from: number; to: number }): ReelSpec {
  setFrame(project.format);
  const am = project.amounts;
  const lay = tl.layout;
  const cuts = edges(tl);
  const text: SpecText[] = [];
  const titles: SpecTitle[] = [];
  const same = (a: SpecText, b: SpecText) => a.g0 === b.g0 && a.g1 === b.g1 && a.top === b.top && JSON.stringify(a.tj ?? null) === JSON.stringify(b.tj ?? null) && a.font === b.font && a.lines.join('\n') === b.lines.join('\n') && (a.words ?? []).join() === (b.words ?? []).join();
  const push = (x: SpecText) => {
    const last = [...text].reverse().find((y) => y.font === x.font && y.t1 === x.t0);
    if (last && same(last, x)) last.t1 = x.t1; else text.push(x);
  };
  for (let i = 0; i + 1 < cuts.length; i++) {
    const t0 = cuts[i], t1 = cuts[i + 1];
    if (t1 - t0 < 1e-6) continue;
    const t = (t0 + t1) / 2;
    const { ayah, ev, en, arTop, enTop, titleTop } = textPlaces(t, project, tl);
    const arWords = project.textEffect === 'recite' && ev && ayah ? wordStarts(ayah, ev) : null;
    if (ev && ayah) {
      push({ words: arWords, tj: project.tajweed ? tajweedLines(ayah.words, ev.first, ev.ar.counts, ayah.tajweed) : null,
        t0, t1, g0: ev.start, g1: ev.end, lines: ev.ar.lines, size: ev.ar.size, lh: AR_LINE, top: arTop, font: 'ar', dir: 'rtl',
        color: project.colors.ar, op: 1,
        hl: project.highlight && ayah.seq && ev.ar.counts
          ? { first: ev.first, counts: ev.ar.counts, words: ayah.words, seq: ayah.seq, color: project.colors.hl ?? '#f2c46b' }
          : undefined,
      });
    }
    if (en) {
      const dir = project.translationMode === 'words' ? 'ltr' : tl.translation.dir;
      push({ t0, t1, g0: en.start, g1: en.end, lines: (en as Fit).lines, size: en.size, lh: EN_LINE, top: enTop, font: fontOf(lay.enFont), dir, color: project.colors.en, op: 0.92, words: project.textEffect === 'recite' ? enPacing((en as Fit).lines, arWords, en.start, en.end) : null });
    }
    const head = headerAyah(tl, t);
    const name = project.surahName !== false ? head.surah.ar : null;
    const last = titles[titles.length - 1];
    if (last && last.t1 === t0 && last.top === titleTop && last.ref === head.ref && last.name === name) last.t1 = t1;
    else titles.push({ t0, t1, top: titleTop, name, ref: head.ref });
  }
  const z = TITLE_SIZES[project.titleSize];
  return {
    v: 1, W, H, safe: { ...SAFE }, dur: tl.duration,
    from: range?.from ?? 0, to: range?.to ?? tl.duration,
    bg: {
      spans: sceneSpans(tl.scenes, project.transition).map((s) => ({ from: s.from, to: s.to, tOut: s.tOut, entry: s.entry })),
      tr: project.transition, kb: project.kb !== false, slowmo: project.slowmo ?? 1, media,
      clips: (project.clips ?? []).map((c) => (c ? { ...c } : null)),
    },
    fin: {
      adjust: ADJ(project.adjust),
      own: (project.clips ?? []).map((c) => {
        if (!c) return null;
        const adjust = c.c !== undefined || c.s !== undefined || c.w !== undefined ? ADJ(c) ?? { c: 0, s: 0, w: 0 } : null;
        const grade = c.grade ? gradeLayers(c.grade, c.ga ?? 1) : null;
        return adjust || grade ? { adjust, grade } : null;
      }),
      grade: gradeLayers(project.grade, am?.grade ?? 1),
      vignette: project.vignette ? am?.vignette ?? VIGNETTE_DEFAULT : null,
      grain: project.grain ? am?.grain ?? GRAIN_DEFAULT : null,
      scrim: am?.dark !== undefined ? darkK(am.dark) : SCRIM_STRENGTH[project.scrim] ?? 1,
    },
    fx: project.textEffect,
    text, titles,
    titleStyle: { name: z.name, ref: z.ref, color: project.colors.title, nameH: project.surahName !== false ? z.name * 1.4 : 0 },
    credit: lay.credit !== null ? { y: lay.credit, text: `Recited by ${reciterCredit(tl.reciter)}` } : null,
    wm: lay.watermark !== null ? { y: lay.watermark, x: project.wmX ?? null } : null,
    poses: posesOf(project, tl),
  };
}

const POSE_FPS = 30;
let measure: CanvasRenderingContext2D | null = null;

/** The user's moves as maps per frame (render()'s own geometry: textLayout() and fitBgPose()). */
function posesOf(project: Project, tl: Timeline): ReelSpec['poses'] {
  const m = project.motion;
  if (!m || !(m.text || m.bg || m.en || m.title)) return null;
  measure ??= (typeof document !== 'undefined' ? document.createElement('canvas') : new OffscreenCanvas(4, 4)).getContext('2d') as CanvasRenderingContext2D;
  const n = Math.ceil(tl.duration * POSE_FPS) + 1;
  const bg: number[] = [], ar: number[] = [], en: number[] = [], title: number[] = [];
  const r = (x: number) => Math.round(x * 1000) / 1000;
  const map = (from: Rect, to: Rect) => {
    const k = (to.x1 - to.x0) / Math.max(1, from.x1 - from.x0);
    return [k, (to.x0 + to.x1) / 2 - k * (from.x0 + from.x1) / 2, (to.y0 + to.y1) / 2 - k * (from.y0 + from.y1) / 2];
  };
  for (let i = 0; i < n; i++) {
    const t = Math.min(tl.duration, i / POSE_FPS);
    setFrame(project.format);
    const b = m.bg ? fitBgPose(poseAt(m.bg, t), W, H) : IDENTITY;
    bg.push(r(b.s), r(W / 2 + b.x - b.s * W / 2), r(H / 2 + b.y - b.s * H / 2));
    const g = textLayout(measure, t, project, tl);
    const p = g.textPose;
    const text = [p.s, g.tcx + p.x - p.s * g.tcx, g.tcy + p.y - p.s * g.tcy];
    ar.push(...text.map(r));
    en.push(...(g.enPose !== IDENTITY && g.enBox && g.enShown ? map(g.enBox, g.enShown) : text).map(r));
    title.push(...(g.titlePose !== IDENTITY ? map(g.tBase, g.tShown) : g.inBlock ? text : [1, 0, 0]).map(r));
  }
  return { fps: POSE_FPS, ...(m.bg ? { bg } : {}), ar, en, title };
}
