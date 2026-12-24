// Reel editor, laid out like CapCut: ✕ / quality / Export on top; the preview; a control row (time,
// play, undo, redo, fullscreen); then a fixed bottom area with the timeline and the tool bar, where a
// tool's panel slides up in place (the preview never changes size). A tool opens its options, an
// option opens a panel, and a block selected in the timeline shows its own actions. Every edit is
// live in the preview, even while playing, and can be undone.
import { feature, setFeature } from '../features';
import { hasPlugin } from '../native';
import { tag, panelModels, whyNot } from '../native/studio/panelModel';
import { mark } from '../usage';
import { starButton } from './favStar';
import { favouritesFirst } from '../data/reciterDownload';
import { addEcho, arrangeAudio, ECHO_PRESETS, polishAudio, type Echo } from '../data/audio';
import { addAmbience, AMBIENCES, type Ambience, type AmbienceId } from '../data/ambience';
import { loadWordMap, surahMeta, surahTajweed, surahText, surahTranslation, surahWordMeanings } from '../data/quran';
import { covers, DEFAULT_RECITER, groupRecordings, hasAlignedWords, RECITERS, reciterById, reciterCredit, reciterFor, reciterPickerLabel, type Reciter } from '../data/reciters';
import { mp3quranRange, mp3quranSurah, UncheckedRange } from '../data/mp3quran';
import { draftHash, getDraft, newDraftId, saveDraft } from '../data/drafts';
import { loadLibrary, smallImage } from '../data/library';
import { BACKGROUNDS, backgroundById, isBackground, libraryBackgrounds, disposeMedia, loadBackground, type BackgroundMedia, type Credit } from '../engine/backgrounds';
import { capabilities, describePath, knownPath } from '../engine/capabilities';
import { TEXT_EFFECTS } from '../engine/effects';
import { exportVideo } from '../engine/export';
import { STATUS_LIMIT, statusParts } from '../engine/status';
import { FORMATS, H, isFormat, setFrame, W, type Format } from '../engine/layout';
import { FONT_EN, FONT_EN_ELEGANT, FONT_EN_ROUND, FONT_EN_SANS, AR_SIZE_MAX, AR_SIZE_MEDIUM, AR_SIZE_MIN, clampArSize, nearestTextSize, type EnFont, type TitlePos, type TitleSize } from '../engine/layout';
import { applyMood, COLOURS, currentMood, darkOf, GRADES, GRAIN_DEFAULT, MOODS, SCRIM_STRENGTH, VIGNETTE_DEFAULT } from '../engine/moods';
import {
  applyLook, cleanDedication, DEDICATION_MAX, giveEnding, OUTRO, TAIL_MAX, type Look, frameStyle, lookOf, MAX_AYAT, newProject, pacing, PAUSES, restoreProject,
  type GapText, type Grade, type Project, type Scrim, type TextColors, type TextEffect, type TextMode, type TextPos, type TranslationMode,
} from '../engine/project';
import { arrangeReel, audioSpans, breathJoins, trimLimits, voiceOnset, voiceStart, type ReelPlan } from '../engine/recitation';
import { render, type RenderInfo } from '../engine/render';
import { IDENTITY, keyIndex, addKey, removeKey, placed, poseAt, type Layer } from '../engine/motion';
import { loadOverlayMedia, MAX_OVERLAYS, MIN_OVERLAY, overlayId, prepareOverlays, TEXT_MAX, type Overlay } from '../engine/overlays';
import { loadLogo } from '../data/logos';
import { markPanel, saveMark, savedMark } from './markPanel';
import { bloom, bokeh, caustics, leak, MAX_TOUCHES, MIN_SPAN, mist, motes, rain, ripple, snow, TOUCHES, type Touch } from '../engine/touches';
import { markKeyAt, markPlaced } from '../engine/mark';
import { attachTouch, drawGuides, drawSelection, type TouchLayer } from './studioTouch';
import { breathOf, knownBreath, OPEN } from '../engine/cinema';
import { parseTajweed, TAJWEED_LEGEND, type AyahTajweed } from '../engine/tajweed';
import { applyStyle, applyVibe, currentStyle, currentVibe, recommendVibe, STYLES, VIBES } from '../engine/styles';
import { takeStarter, waitStarter } from '../data/starter';
import { gpuPick, gpuPicked, gpuTrial } from '../engine/gpu';
import { recordReel, popularReciters } from '../data/popular';
import { addShare, reelMade } from '../data/journey';
import {
  CLIP_FITS, clipIn, MAX_SCENES, MIN_RATE, MIN_SCENE, prepareScenes, sceneSpans, SLOWMO, TRANSITIONS, videoTime,
  type Clip, type ClipFit, type SceneMode, type Transition,
} from '../engine/scenes';
import { buildTimeline, type Timeline } from '../engine/timeline';
import { displayWords, parseSpans, recitedSpan, wordMeanings } from '../engine/words';
import { ayahLength, planSeries } from '../engine/series';
import { qdcSurah } from '../data/qdc';
import { liteMode } from '../lite';
import { perfRecord, perfStart } from '../perf';
import { exportGuard, isIOS, isNative, saveVideo, shareableLink, shareFile, shareFiles, type SavedFile } from '../native';
import { openDebugPanel } from './debug';
import { h, studioLoader, toast } from './dom';
import { lanternProgress } from './lanternProgress';
import { icon } from './icons';
import { createMediaPicker } from './mediaPicker';
import { sampleButton } from './voiceSample';
import { exportQuality, reelLook, reelReciter, setExportQuality, setReelLook, setReelReciter } from './prefs';
import { loadReel, type Reel } from './reelSource';
import { createSpine, type Lane, type LaneItem, type Selection } from './spine';
import { currentTranslation, setTranslation, translationInfo } from '../data/translations';
import { errMsg, t as ui, tOr, uiRef } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import { translationList } from './translationPicker';
import { recordingChips, reciterSearchBox } from './recordings';
import { loadStudioStrings } from '../i18n';
import { scheduleInexact } from '../inexactNotes';
// The studio's own English strings (src/i18n/enStudio.ts) are in place before anything here draws.
await loadStudioStrings();

const MODES: { value: TextMode; label: string }[] = [
  { value: 'ayah', label: ui('ed.ayah') },
  { value: 'line', label: ui('ed.line') },
  { value: 'half', label: ui('ed.half-line') },
  { value: 'words', label: ui('ed.words') },
];

/** Text effects by kind, for the effect picker. */
const EFFECT_GROUPS: { label: string; items: TextEffect[] }[] = [
  { label: ui('ed.fx.recited'), items: ['recite', 'cascade', 'goldline'] }, // word by word, on the reciter's timings
  { label: ui('ed.fx.motion'), items: ['fade', 'rise', 'descend', 'drift', 'still'] },
  { label: ui('ed.fx.focus'), items: ['blur-in', 'focus', 'mist', 'dissolve'] },
  { label: ui('ed.fx.light'), items: ['glow', 'sweep', 'bloom'] },
  { label: ui('ed.fx.reveal'), items: ['ink', 'lines'] },
  { label: ui('ed.fx.scale'), items: ['settle', 'zoom', 'push'] },
];
const TRANSITION_ICONS: Record<Transition, string> = {
  crossfade: '◐', blur: '◍', black: '●', white: '○', zoom: '⊕', leak: '☀', mist: '☁', parallax: '⇅', wipe: '⇠', iris: '◎', lightbloom: '✺', clouddrift: '☁', cut: '│',
  girih: '✵', lanterns: '❂', ink: '✒', watercolor: '❦', sweep: '⟋', flare: '✧', bloom: '❋', bokeh: '⁘', clouds: '☁', smoke: '≋', ripple: '◉', rain: '⁖', golden: '◒', nightfall: '☾', film: '▤', intolight: '✦',
};

/** An entry of a bar: opens a panel, flips a setting, or runs an action. */
interface Opt {
  id: string;
  icon: string | (() => Node);
  label: string;
  panel?: () => Node[];
  toggle?: { get: () => boolean; set: (v: boolean) => void };
  action?: () => void;
  disabled?: () => boolean;
}
interface Tool {
  id: string;
  icon: string;
  label: string;
  options: Opt[];
}

const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** `draftId`: reopen a saved draft (its ayat range comes from the address, which may have changed). */
export async function showEditor(root: HTMLElement, n: number, from: number, to: number, draftId?: string): Promise<() => void> {
  const perfEditor = perfStart('Open studio → preview ready');
  // The reel's fonts start downloading now, alongside the text (on a slow connection they used to
  // wait for it: ~90 KB more after the data).
  void Promise.all([document.fonts.load('80px "UthmanicHafs"'), document.fonts.load('40px Nunito', 'Aa'), document.fonts.load('600 40px "Cormorant Garamond"', 'Aa')]).catch(() => {});
  const [s, allAr, allEn, allWbw, wordMap, , draft] = await Promise.all([surahMeta(n), surahText(n), surahTranslation(n, currentTranslation()), surahWordMeanings(n), loadWordMap(), loadLibrary(),
    draftId ? getDraft(draftId).catch(() => undefined) : undefined]);
  from = Math.max(1, Math.min(from || 1, s.ayahs));
  to = Math.max(from, Math.min(to || from, s.ayahs, from + MAX_AYAT - 1));
  // A template link (`#/t/…`, from a shared reel's caption): its reciter and look for this new reel.
  let template: { reciter: number; look: string } | null = null;
  if (!draftId) try {
    const v = JSON.parse(sessionStorage.getItem('reelTemplate') ?? 'null');
    sessionStorage.removeItem('reelTemplate');
    if (v && typeof v.reciter === 'number' && typeof v.look === 'string') template = v;
  } catch { /* private window */ }
  const tplReciter = template && RECITERS.find((r) => r.id === template!.reciter && covers(r, n));
  const project = newProject(n, from, to, tplReciter ? tplReciter.id : reciterFor(reelReciter(DEFAULT_RECITER), n).id);
  // Plain start (owner 2026-12-08): a new reel carries no effect the user did not pick. The last
  // reel's look comes back only for "Make another like this" (reelKeepLook) or from a draft.
  let keepLookPeek = false;
  try { keepLookPeek = sessionStorage.getItem('reelKeepLook') === '1'; } catch { /* private window */ }
  if (keepLookPeek) applyLook(project, reelLook(), isBackground);
  if (draft) restoreProject(project, draft.project, isBackground, (id) => RECITERS.some((r) => r.id === id && covers(r, n)));
  else try {
    project.mark = savedMark(); // the user's own watermark, as set up last time
    project.tightStart = localStorage.getItem('tightStart') !== '0';
    project.cinema = keepLookPeek && localStorage.getItem('cinema') === '1';
    project.tajweed = localStorage.getItem('tajweed') === '1';
    const fm = localStorage.getItem('format');
    if (isFormat(fm) && fm !== '9:16') project.format = fm;
    const az = Number(localStorage.getItem('arSize'));
    if (az) project.arSize = clampArSize(az);
    const sm = Number(localStorage.getItem('slowmo'));
    project.slowmo = keepLookPeek && (SLOWMO as readonly number[]).includes(sm) ? sm : 1;
  } catch { /* private window: on */ }
  // Autosave: a reel becomes a draft at its first edit and is saved after every edit.
  const draftKey = draft?.id ?? draftId ?? newDraftId();
  const created = draft?.created ?? Date.now();
  let saveTimer = 0;
  const arabic = allAr.slice(from - 1, to);
  // The whole-ayah translation: the draft's own, else the one chosen in the reader.
  project.translation ??= currentTranslation();
  const englishBy = new Map<string, string[]>([[currentTranslation(), allEn.slice(from - 1, to)]]);
  let english = englishBy.get(project.translation) ?? englishBy.get(currentTranslation())!;
  // English meaning of each Arabic word on screen (synced translation).
  const meanings = arabic.map((text, i) =>
    wordMeanings(allWbw[from - 1 + i], parseSpans(wordMap[`${n}:${from + i}`]), displayWords(text).length));

  let alive = true;
  let tl: Timeline | null = null;
  let parked = false;
  let parkedAt: number | null = null;
  let audio: AudioBuffer | null = null;
  /** The recitation alone (before a nature sound), for the waveform and Cinematic breath. */
  let voice: AudioBuffer | null = null;
  let plan: ReelPlan | null = null;
  let base: Reel | null = null; // the recitation before edits (trims, pauses, cards)
  const measure = document.createElement('canvas').getContext('2d')!;
  let media: BackgroundMedia[] = []; // decoded background of each entry in project.scenes
  let mediaReady = false;
  let mediaVersion = 0; // bumped whenever the decoded scenes change
  let previewScale = 1; // preview resolution now (lowered only while playing on a slow device)
  // Learned on this phone (kept for the next visit): the next Play starts at it. Old phones start lower.
  let playScale = (() => { try { const v = Number(localStorage.getItem('studioPlayScale')); if (v === 0.5 || v === 0.75) return v; } catch { /* ignore */ } return liteMode() ? 0.75 : 1; })();
  let frameGap = 0, gapCount = 0, lastFrameAt = 0, lastDrawAt = 0, cap30 = false;
  let exporting: AbortController | null = null;
  let ac: AudioContext | null = null;
  let src: AudioBufferSourceNode | null = null;
  let playing = false;
  const nat = { sync: () => {}, bars: () => {}, panel: (_c: Node[] | null) => false }; // the phone's preview gets each edit, its bars each state (set once they are there)
  let stopAt = 0; // reel time where a short listen (playAround) pauses; 0: play on
  let t = 0;
  let startCtx = 0;
  let startT = 0;
  let dirty = true;
  /** Work that can wait until the studio has opened and is idle. */
  const idle = (f: () => void) => { if (typeof requestIdleCallback === 'function') requestIdleCallback(f, { timeout: 1500 }); else setTimeout(f, 300); };
  // The user's logo is decoded now, so the preview shows it from the first frame (not only once the
  // watermark panel or an export has loaded it).
  void loadLogo(project.mark?.logo).then(() => (dirty = true));
  let syncText = ui('ed.loadingTimings');
  let quality: 1920 | 1280 = exportQuality(); // remembered per device
  let picking: keyof TextColors | null = null; // eyedropper: the next tap on the preview takes a colour
  let colourKey: keyof TextColors = 'ar'; // Style → Colours: which text's colour the panel sets
  let layerSel: Layer | null = null; // moved / scaled by touch on the preview: its actions are in the bar
  let ovVersion = 0; // bumped when an overlay's picture or video has been decoded
  const drawn: RenderInfo = { text: null, textPose: IDENTITY, bgPose: IDENTITY, fitText: (p) => p, fitBg: (p) => p }; // the preview's last frame

  // --- DOM: preview and control row ---
  const canvas = h('canvas', { class: 'preview', width: 540, height: 960 });
  const pctx = canvas.getContext('2d', { alpha: false, willReadFrequently: false })!;
  const status = h('div', { class: 'stage-status' });
  // Until the first frame is drawn: the clip's still under the loading light (studioLoader), then both fade.
  const stage = h('div', { class: 'stage loading' }, canvas, studioLoader(), status);
  const showPoster = () => {
    if (!stage.classList.contains('loading')) return;
    const b = backgroundById(project.scenes[0] ?? '');
    const th = b && (b.kind === 'image' || b.kind === 'video') ? b.thumb : '';
    stage.style.backgroundImage = th ? `url("${th}")` : '';
  };
  const firstFrameShown = () => {
    if (!stage.classList.contains('loading')) return;
    stage.classList.remove('loading');
    stage.removeAttribute('aria-busy');
    window.setTimeout(() => { stage.querySelector('.studio-load')?.remove(); stage.style.backgroundImage = ''; }, 500);
  };
  let shownFormat = ''; // the format the stage is shaped for (fitStage)
  const playBtn = h('button', { class: 'ctl play', 'aria-label': ui('ed.play'), onclick: () => (playing ? pause() : void play()) }, icon('play', 26)); // plays in place, like CapCut
  const restartBtn = h('button', { class: 'ctl', 'aria-label': ui('ed.restart'), title: ui('ed.restart'), onclick: () => restart() }, icon('restart'));
  const timeLabel = h('span', { class: 'time', dir: 'ltr' }, '00:00 / 00:00');
  const undoBtn = h('button', { class: 'ctl', 'aria-label': ui('ed.undo'), disabled: true, onclick: () => undo() }, icon('undo'));
  const redoBtn = h('button', { class: 'ctl', 'aria-label': ui('ed.redo'), disabled: true, onclick: () => redo() }, icon('redo'));
  const fullBtn = h('button', { class: 'ctl', 'aria-label': ui('ed.fullScreen'), onclick: () => setFull(!studio.classList.contains('full')) }, icon('full'));
  const setPlayIcon = () => {
    if (!playing) watch(false);
    playBtn.replaceChildren(icon(playing ? 'pause' : 'play', 26));
    playBtn.setAttribute('aria-label', ui(playing ? 'ed.pause' : 'ed.play'));
    nat.bars();
  };
  // Watching (the premiere before an export only): the tools fade away and the preview fills the
  // screen; a tap on the preview, Esc or the end of the reel brings them back (and pauses). Play while
  // editing stays in place (owner request 2026-10-29).
  let wasFull = false;
  let built = false; // the studio exists (pause() can run while the reel is still loading)
  function watch(on: boolean) {
    if (!built || on === studio.classList.contains('watching')) return;
    if (on) { wasFull = studio.classList.contains('full'); setFull(true); }
    studio.classList.toggle('watching', on);
    if (!on) setFull(wasFull);
  }
  stage.addEventListener('click', () => { if (studio.classList.contains('watching')) pause(); });
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && studio.classList.contains('watching')) pause(); };
  document.addEventListener('keydown', onKey);
  function setFull(on: boolean) {
    studio.classList.toggle('full', on);
    fullBtn.replaceChildren(icon(on ? 'unfull' : 'full'));
    nat.bars();
  }

  // --- undo / redo: snapshots of the project, a change committed once edits pause briefly ---
  const history: string[] = [JSON.stringify(project)];
  let hIndex = 0;
  let commitTimer = 0;
  const updateUndo = () => {
    undoBtn.disabled = hIndex === 0 && JSON.stringify(project) === history[0];
    redoBtn.disabled = hIndex >= history.length - 1;
    nat.bars();
  };
  function commit() {
    clearTimeout(commitTimer);
    commitTimer = 0;
    const json = JSON.stringify(project);
    if (json !== history[hIndex]) {
      history.splice(hIndex + 1);
      history.push(json);
      if (history.length > 80) history.shift();
      hIndex = history.length - 1;
    }
    updateUndo();
  }
  // --- drafts ---
  /** A small picture of the preview for the drafts list. */
  function previewThumb(): Promise<Blob | undefined> {
    const c = document.createElement('canvas');
    c.width = 135;
    c.height = 240;
    // Other formats: the middle of the frame, cropped to the drafts list's 9:16 tile.
    const sw = Math.min(canvas.width, (canvas.height * 9) / 16), sh = Math.min(canvas.height, (canvas.width * 16) / 9);
    c.getContext('2d')!.drawImage(canvas, (canvas.width - sw) / 2, (canvas.height - sh) / 2, sw, sh, 0, 0, c.width, c.height);
    return smallImage(c, 0.75).then((b) => b, () => undefined);
  }
  function scheduleSave() {
    clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => void saveNow(), 800);
  }
  async function saveNow() {
    clearTimeout(saveTimer);
    saveTimer = 0;
    try {
      const thumb = await previewThumb().catch(() => undefined);
      await saveDraft({ id: draftKey, project: structuredClone(project), created, updated: Date.now(), thumb });
      // Reloading (or coming back) reopens this draft.
      if (alive && location.hash.startsWith(`#/reel/${n}/`) && !location.hash.endsWith(`/${draftKey}`)) window.history.replaceState(null, '', draftHash(project, draftKey));
    } catch (e) {
      console.warn('Draft not saved', e);
    }
  }

  function restore(json: string) {
    const prev = project;
    const before = { reciter: prev.reciterId, scenes: JSON.stringify(prev.scenes) };
    const snap = JSON.parse(json) as Project;
    // Keys the snapshot lacks were unset then (JSON drops undefined): unset them again.
    for (const k of Object.keys(project) as (keyof Project)[]) if (!(k in snap)) delete project[k];
    Object.assign(project, snap);
    selection = null;
    layerSel = null;
    void loadLogo(project.mark?.logo).then(() => (dirty = true));
    option = null;
    setReelLook(lookOf(project));
    if (project.reciterId !== before.reciter) {
      setReelReciter(project.reciterId);
      void loadAudio();
    } else arrange();
    if (JSON.stringify(project.scenes) !== before.scenes) void loadScenes();
    overlaysChanged();
    refreshUI();
    updateUndo();
    scheduleSave();
    dirty = true;
  }
  function undo() {
    if (exporting) return;
    commit();
    if (hIndex === 0) return;
    hIndex--;
    restore(history[hIndex]);
  }
  function redo() {
    if (exporting || hIndex >= history.length - 1) return;
    hIndex++;
    restore(history[hIndex]);
  }

  /** After any change: remember the look, record it for undo, redraw the bar/panel and the preview. */
  const changed = (rerender = true) => {
    setReelLook(lookOf(project));
    clearTimeout(commitTimer);
    commitTimer = window.setTimeout(commit, 400);
    undoBtn.disabled = false;
    if (rerender) refreshUI();
    spine.invalidate();
    scheduleSave();
    dirty = true;
    nat.sync();
  };
  const chips = <T extends string>(items: { value: T; label: string; style?: string }[], get: () => T | null, set: (v: T) => void, enabled: (v: T) => boolean = () => true) => {
    const pick = (v: T) => { if (get() !== v && !exporting) { set(v); changed(); } };
    return tag(h('div', { class: 'chips' }, ...items.map((it) =>
      h('button', {
        class: `chip${get() === it.value ? ' on' : ''}`, style: it.style,
        disabled: !enabled(it.value),
        onclick: () => pick(it.value),
      }, it.label))),
    { k: 'chips', items: items.map((it) => ({ label: it.label, on: get() === it.value, off: !enabled(it.value) })), pick: (i) => pick(items[i].value) });
  };
  /** Kids without a model of their own (a value read out beside the label) make the whole row page-only. */
  // Page controls that keep their own handlers, with the model the phone's panel draws (studioPanel.ts).
  /** A value read out beside a row's label. */
  const valSpan = (a: Record<string, unknown>, text = '') => { const el = h('span', a, text); return tag(el, { k: 'val', get text() { return el.textContent ?? ''; } }); };
  /** A range slider: the phone's pad sets its value and fires its own input + change. */
  const rng = (a: Record<string, unknown>) => {
    const el = h('input', a) as HTMLInputElement;
    const lo = () => Number(el.min || 0), hi = () => Number(el.max || 1), st = () => Number(el.step || 0);
    return tag(el, { k: 'slider', label: '', show: '', get v() { return hi() > lo() ? (Number(el.value) - lo()) / (hi() - lo()) : 0; },
      set(v) { let x = lo() + v * (hi() - lo()); if (st()) x = lo() + Math.round((x - lo()) / st()) * st(); el.value = String(x); el.dispatchEvent(new Event('input')); el.dispatchEvent(new Event('change')); refreshUI(); } });
  };
  /** A row of action chips (page buttons): the phone's chips press them. */
  const chipBox = (a: Record<string, unknown>, ...kids: (Node | null | false | undefined)[]) => {
    const el = h('div', a, ...(kids.filter(Boolean) as Node[]));
    const bs = [...el.children] as HTMLButtonElement[];
    return tag(el, { k: 'chips', items: bs.map((b) => ({ label: b.textContent ?? '', on: b.classList.contains('on') && bs.length > 1, off: b.disabled })), pick: (i) => { bs[i]?.click(); refreshUI(); } });
  };
  const tabBox = (a: Record<string, unknown>, ...kids: Node[]) => {
    const el = h('div', a, ...kids);
    const bs = [...el.children] as HTMLButtonElement[];
    return tag(el, { k: 'tabs', items: bs.map((b) => ({ label: b.textContent ?? '', on: b.classList.contains('on') })), pick: (i) => bs[i]?.click() });
  };
  const gridBox = (a: Record<string, unknown>, ...kids: Node[]) => {
    const el = h('div', a, ...kids);
    const bs = [...el.children] as HTMLButtonElement[];
    return tag(el, { k: 'swatches', items: bs.map((b) => ({ c: b.style.background || undefined, icon: b.classList.contains('eyedropper') ? 'eyedropper' : undefined, label: b.getAttribute('aria-label') ?? '', on: b.classList.contains('on') })), pick: (i) => bs[i]?.click() });
  };
  const row = (label: string, ...kids: Node[]) => {
    const el = h('div', { class: 'sub-row' }, h('span', { class: 'muted small' }, label), ...kids);
    const ms = panelModels(kids);
    return ms ? tag(el, { k: 'row', label, kids: ms }) : el;
  };
  const note = (text: string) => tag(h('p', { class: 'muted small' }, text), { k: 'note', text });
  /** In place of options that need word timings (rule 8): one line and the way to a reciter who has them. */
  const untimed = () => {
    const go = () => {
      const audioTool = TOOLS.find((x) => x.id === 'audio')!;
      tool = audioTool; selection = null; layerSel = null;
      option = audioTool.options.find((o) => o.id === 'reciter') ?? null;
      refreshUI();
    };
    return tag(h('div', { class: 'untimed' }, h('p', { class: 'muted small' }, ui('ed.untimed')),
      h('button', { class: 'chip', onclick: go }, icon('mic', 16), ui('ed.pickTimed'))),
    { k: 'row', label: '', kids: [{ k: 'note', text: ui('ed.untimed') }, { k: 'btn', label: ui('ed.pickTimed'), icon: 'mic', on: go }] });
  };
  const tile = (o: { on: boolean; label: string; art: Node; onclick: () => void; title?: string }) => {
    const artEl = h('span', { class: 'tile-art' }, o.art);
    return tag(h('button', { class: `tile${o.on ? ' on' : ''}`, title: o.title ?? o.label, onclick: () => { if (!exporting) o.onclick(); } },
      artEl, h('span', { class: 'tile-label' }, o.label)),
    { k: 'tile', label: o.label, on: o.on, art: artEl, pick: () => { if (!exporting) o.onclick(); } });
  };
  const dot = (c: string) => h('span', { class: 'dot', style: `background:${c}` });

  // Text modes other than Ayah need word timings (rule 8: never guess sync).
  const wordTimed = () => !!plan?.wordTimed;
  const mode = (): TextMode => (wordTimed() ? project.textMode : 'ayah');

  // --- scenes: every structural edit works on an explicit list (Custom) with one entry per scene ---
  const scenesChanged = () => { rebuild(); void loadScenes(); };
  /** A starter nature clip becomes the reel's one scene (slow motion as the user last chose). */
  const useStarter = (id: string) => {
    project.scenes = [id];
    project.clips = [];
    project.sceneMode = 'single';
    project.sceneLengths = [];
    fitClips();
  };
  /** Each scene entry's video settings (`clips`) follow it through every edit: one per entry. */
  const fitClips = () => {
    // In place, so a reference taken earlier in the same statement stays the project's list.
    const c = (project.clips ??= []);
    while (c.length < project.scenes.length) c.push(null);
    c.length = project.scenes.length;
    for (let i = 0; i < c.length; i++) c[i] ??= null;
    return c;
  };
  function toCustom() {
    if (!tl || project.sceneMode === 'custom') return;
    const clips = fitClips();
    project.clips = tl.scenes.map((x) => clips[x.entry] ?? null);
    project.scenes = tl.scenes.map((x) => project.scenes[x.entry]);
    project.sceneLengths = tl.scenes.map((x) => x.end - x.start);
    project.sceneMode = project.scenes.length > 1 ? 'custom' : 'single';
  }
  function addScene(id: string) {
    if (project.scenes.length >= MAX_SCENES && project.sceneMode !== 'single') return toast(ui('ed.maxScenes', { n: MAX_SCENES }));
    toCustom();
    const lens = project.sceneMode === 'custom' ? project.sceneLengths : [tl?.duration ?? 1];
    const sum = lens.reduce((a, b) => a + b, 0);
    fitClips().push(null);
    project.scenes.push(id);
    project.sceneLengths = [...lens, sum / lens.length]; // the new scene gets an equal share; the others shrink in proportion
    project.sceneMode = 'custom';
    selection = { kind: 'scene', index: project.scenes.length - 1 };
    tool = null;
    option = null;
    scenesChanged();
    changed();
  }
  function removeScene(i: number) {
    toCustom();
    if (project.scenes.length < 2) return;
    fitClips().splice(i, 1);
    project.scenes.splice(i, 1);
    project.sceneLengths.splice(i, 1);
    if (project.scenes.length === 1) project.sceneMode = 'single';
    selection = null;
    scenesChanged();
    changed();
  }
  function moveScene(i: number, j: number) {
    toCustom();
    if (j < 0 || j >= project.scenes.length || i === j) return;
    const [id] = project.scenes.splice(i, 1);
    const [len] = project.sceneLengths.splice(i, 1);
    const [clip] = fitClips().splice(i, 1);
    project.clips.splice(j, 0, clip);
    project.scenes.splice(j, 0, id);
    project.sceneLengths.splice(j, 0, len);
    selection = { kind: 'scene', index: j };
    scenesChanged();
    changed();
  }
  /** Split scene i at the playhead into two scenes of the same background (CapCut "Split"). */
  function splitScene(i: number) {
    if (!tl) return;
    const sc = tl.scenes[i];
    if (!sc || t - sc.start < MIN_SCENE || sc.end - t < MIN_SCENE) return toast(ui('ed.splitWhere', { s: MIN_SCENE }));
    if (project.scenes.length >= MAX_SCENES) return toast(ui('ed.maxScenes', { n: MAX_SCENES }));
    // The second part continues the video from the frame at the playhead.
    const v = media[sc.entry]?.video;
    const clip = fitClips()[sc.entry];
    const second: Clip | null = v ? { in: videoTime(sceneSpans(tl.scenes, project.transition)[i], t, clip, v.duration, project.slowmo ?? 1), fit: clip?.fit ?? 'loop' } : clip;
    toCustom();
    if (project.sceneMode === 'single') {
      project.sceneLengths = [tl.duration];
    }
    fitClips().splice(i + 1, 0, second);
    project.scenes.splice(i + 1, 0, project.scenes[i]);
    project.sceneLengths.splice(i, 1, t - sc.start, sc.end - t);
    project.sceneMode = 'custom';
    selection = { kind: 'scene', index: i + 1 };
    scenesChanged();
    changed();
  }
  const sceneAtPlayhead = () => Math.max(0, tl?.scenes.findIndex((x) => t >= x.start && t < x.end) ?? 0);
  /** Background picker (presets, the device's library, Pixabay / Pexels): add a new scene (replace = null), or replace scene `replace`. */
  const picker = createMediaPicker({
    busy: () => !!exporting,
    libraryChanged: () => { void loadScenes(); spine.invalidate(); },
  });
  function bgPicker(replace: number | null): Node[] {
    return picker.panel({
      intro: replace !== null ? ui('ed.pickFor', { n: replace + 1 }) : ui('ed.pickAdd'),
      current: replace !== null ? project.scenes[tl?.scenes[replace]?.entry ?? replace] ?? null : null,
      multiple: replace === null,
      pick: (id) => {
        if (exporting || !alive) return;
        if (replace === null) return addScene(id);
        if (project.sceneMode === 'ayah' && project.scenes.length < (tl?.scenes.length ?? 0)) toCustom();
        const k = project.sceneMode === 'custom' || project.sceneMode === 'single' ? replace : tl?.scenes[replace]?.entry ?? replace;
        if (k >= project.scenes.length) return;
        project.scenes[k] = id;
        fitClips()[k] = null; // new media starts from its beginning
        scenesChanged();
        changed();
      },
    });
  }

  // --- fine-tune to the millisecond (silences around an ayah, a scene's length) ---
  /** A value in seconds with −100/−10/+10/+100 ms steps (hold to repeat) and a box to type it exactly.
   *  The nodes stay while the panel redraws, so a held button keeps repeating and the keyboard stays open. */
  function stepper(get: () => number, set: (v: number) => void, label: string) {
    const input = h('input', { class: 'tune-input', type: 'number', inputMode: 'decimal', step: '0.001', min: '0', 'aria-label': `${label} in seconds` });
    input.addEventListener('change', () => {
      const v = Number(input.value.replace(',', '.'));
      if (Number.isFinite(v) && !exporting) set(v);
      update();
    });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') input.blur(); });
    const btn = (d: number, text: string) => {
      const b = h('button', { class: 'chip tune-step', type: 'button', 'aria-label': `${d > 0 ? 'Longer' : 'Shorter'} by ${Math.abs(d * 1000)} ms` }, text);
      let timer = 0;
      const stop = () => { clearTimeout(timer); timer = 0; };
      const step = () => { if (!exporting) set(get() + d); };
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        stop();
        let delay = 450;
        const go = () => { step(); timer = window.setTimeout(go, delay); delay = Math.max(50, delay * 0.75); };
        go();
      });
      for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, stop);
      b.addEventListener('click', (e) => { if ((e as MouseEvent).detail === 0) step(); }); // keyboard
      return b;
    };
    const update = () => { if (document.activeElement !== input) input.value = get().toFixed(3); };
    update();
    const node = h('div', { class: 'tune-row' }, btn(-0.1, '−100'), btn(-0.01, '−10'),
      h('label', { class: 'tune-value' }, input, h('span', {}, 's')), btn(0.01, '+10'), btn(0.1, '+100'));
    return { node, update };
  }
  let tuneCache: { key: string; nodes: Node[]; update: () => void } | null = null;
  function cachedTune(key: string, make: () => { nodes: Node[]; update: () => void }): Node[] {
    if (tuneCache?.key !== key) tuneCache = { key, ...make() };
    tuneCache.update();
    return tuneCache.nodes;
  }
  const listenBtn = (around: () => [number, number] | null) =>
    h('button', { class: 'chip', type: 'button', onclick: () => { const r = around(); if (r) playAround(r[0], r[1]); } }, '▶ Listen');

  /** Selected ayah → the silence before it and after it, to the millisecond. */
  function audioTune(i: number): Node[] {
    const count = base?.plan.ayat.length ?? 0;
    if (!base || i >= count) return [note(ui('ed.loading-the-recitation'))];
    const ref = (k: number) => `${n}:${ayahNo(k)}`;
    return cachedTune(`audio:${i}:${from}-${to}:${count}`, () => {
      const parts: { node: Node; update: () => void }[] = [];
      const section = (title: string, get: () => number, set: (v: number) => void, range: () => [number, number], around: () => [number, number] | null) => {
        const st = stepper(get, set, title);
        const hint = h('p', { class: 'muted small tune-hint' });
        parts.push({
          node: h('div', { class: 'tune' }, h('div', { class: 'tune-head' }, h('b', {}, title), listenBtn(around)), st.node, hint),
          update: () => {
            st.update();
            const [lo, hi] = range();
            hint.textContent = hi < 29 ? `From ${lo.toFixed(3)} s to ${hi.toFixed(3)} s.` : `At least ${lo.toFixed(3)} s, so no word is cut.`;
          },
        });
      };
      // The silence between the words of two ayat, in the edited reel's time.
      const gapAt = (k: number): [number, number] | null => (plan ? [plan.ayat[k - 1].last, plan.ayat[k].start] : null);
      if (i === 0) section(ui('ed.silence-at-the-start'), () => silenceBefore(0), (v) => setSilenceBefore(0, v), () => silenceBeforeRange(0), () => (plan ? [0, plan.ayat[0].start] : null));
      else section(ui('ed.silenceBetween', { a: ref(i - 1), b: ref(i) }), () => silenceBefore(i), (v) => setSilenceBefore(i, v), () => silenceBeforeRange(i), () => gapAt(i));
      if (i < count - 1) section(ui('ed.silenceBetween', { a: ref(i), b: ref(i + 1) }), () => silenceBefore(i + 1), (v) => setSilenceBefore(i + 1, v), () => silenceBeforeRange(i + 1), () => gapAt(i + 1));
      else section(ui('ed.silence-at-the-end'), silenceEnd, setSilenceEnd, silenceEndRange, () => (plan ? [plan.ayat[count - 1].last, plan.duration - (plan.outro ?? 0)] : null));
      return {
        nodes: [note(ui('ed.set-each-silence-to-the-millisecond-tap-')),
          ...parts.map((x) => x.node)],
        update: () => parts.forEach((x) => x.update()),
      };
    });
  }

  /** Selected scene → its exact length (the neighbour after it — or before the last one — gives way). */
  function sceneTune(i: number): Node[] {
    if (!tl || tl.scenes.length < 2) return [note(ui('ed.add-another-scene-to-change-lengths'))];
    return cachedTune(`scene:${i}:${tl.scenes.length}`, () => {
      const k = () => (i < (tl?.scenes.length ?? 0) - 1 ? i : i - 1); // the boundary that moves
      const len = () => { const sc = tl!.scenes[i]; return sc ? sc.end - sc.start : 0; };
      const set = (v: number) => {
        if (!tl) return;
        const bounds = tl.scenes.slice(1).map((x) => x.start);
        const b = k(), lo = (b ? bounds[b - 1] : 0) + MIN_SCENE, hi = (b + 1 < bounds.length ? bounds[b + 1] : tl.duration) - MIN_SCENE;
        const sc = tl.scenes[i];
        // Lengthen/shorten from the end (or, for the last scene, from its start).
        const at = b === i ? sc.start + v : sc.end - v;
        bounds[b] = ms(Math.min(Math.max(at, lo), hi));
        resizeScenes(bounds);
      };
      const st = stepper(len, set, ui('ed.scene-length'));
      const where = h('p', { class: 'muted small tune-hint' });
      return {
        nodes: [
          h('div', { class: 'tune' }, h('div', { class: 'tune-head' }, h('b', {}, ui('ed.sceneNLength', { n: i + 1 })),
            listenBtn(() => { const sc = tl?.scenes[k()]; return sc ? [sc.end, sc.end] : null; })), st.node, where),
          note(ui('ed.sceneMin', { s: MIN_SCENE })),
        ],
        update: () => {
          st.update();
          const sc = tl?.scenes[k()];
          where.textContent = sc ? `${i < (tl?.scenes.length ?? 0) - 1 ? 'Changes to the next scene' : 'Starts'} at ${sc.end.toFixed(3)} s.` : '';
        },
      };
    });
  }

  /** A scene's video: where it starts, and how a clip shorter than the scene fills it. */
  const secs = (x: number) => `${Math.floor(x / 60)}:${(x % 60).toFixed(1).padStart(4, '0')}`;
  function videoPanel(i: number): Node[] {
    const sc = tl?.scenes[i];
    const v = sc && media[sc.entry]?.video;
    if (!tl || !sc || !v) return [note(ui('ed.this-scene-is-a-photo-or-a-colour-photos'))];
    const span = sceneSpans(tl.scenes, project.transition)[i];
    const D = v.duration, slot = span.to - span.from;
    const clip = (): Clip => fitClips()[sc.entry] ?? { in: 0, fit: 'loop' };
    const start = () => clipIn(clip(), D);
    const label = valSpan({ class: 'clip-time' });
    const info = h('p', { class: 'muted small' });
    const show = () => {
      const avail = D - start();
      label.textContent = `${secs(start())} / ${secs(D)}`;
      info.textContent = avail >= slot
        ? `The scene uses ${slot.toFixed(1)} s of the clip, from ${secs(start())}.`
        : `From here the clip lasts ${avail.toFixed(1)} s, shorter than the scene (${slot.toFixed(1)} s): ` +
          (clip().fit === 'loop' ? 'it plays again from the start point.'
            : clip().fit === 'slow' ? `it plays at ${Math.round(Math.max(MIN_RATE, avail / slot) * 100)}% speed${avail / slot < MIN_RATE ? ', then loops' : ''}.`
              : 'it stops on its last frame.');
    };
    const slider = rng({ class: 'clip-slider', type: 'range', min: '0', max: String(Math.max(0, D - 0.1).toFixed(1)), step: '0.1', value: String(start()) });
    slider.addEventListener('input', () => {
      if (exporting) return;
      pause();
      fitClips()[sc.entry] = { ...clip(), in: Number(slider.value) };
      t = Math.min(sc.end - 0.05, 2 * sc.start - span.from); // the scene, fully in view
      spine.reveal(t);
      show();
      changed(false); // keep the slider while dragging
    });
    slider.addEventListener('change', () => changed());
    show();
    const short = D - start() < slot;
    return [
      row(ui('ed.start-from'), label),
      slider,
      short ? row(ui('ed.clip-too-short'), chips<ClipFit>(CLIP_FITS.map((c) => ({ ...c, label: tOr(`clip.${c.value}`, c.label) })), () => clip().fit, (f) => { fitClips()[sc.entry] = { ...clip(), fit: f }; })) : null,
      info,
      project.sceneMode === 'ayah' && project.scenes.length < tl.scenes.length ? note(ui('ed.this-video-repeats-in-other-scenes-they-')) : null,
      note(ui('ed.background-videos-play-without-their-own')),
    ].filter(Boolean) as Node[];
  }

  function resizeScenes(bounds: number[]) {
    if (!tl || exporting) return;
    toCustom();
    const edges = [0, ...bounds, tl.duration];
    project.sceneLengths = edges.slice(1).map((e, i) => e - edges[i]);
    project.sceneMode = 'custom';
    rebuild();
    changed();
  }

  // --- audio: trims (silence only), pauses, whole ayat at the ends ---
  const ayahNo = (i: number) => from + i;
  function audioTrim(i: number) {
    if (!base) return null;
    const [maxHead, maxTail] = trimLimits(base.plan, i);
    const [head, tail] = project.trims[ayahNo(i)] ?? [0, 0];
    return {
      head: i === 0 && project.tightStart ? maxHead : Math.min(head, maxHead), tail: Math.min(tail, maxTail), maxHead, maxTail,
      gap: i > 0 ? Math.max(0, project.pause + (project.gaps[ayahNo(i)] ?? 0)) : project.lead ?? 0, // the first: quiet before it
    };
  }
  const ms = (x: number) => Math.round(x * 1000) / 1000; // edits are kept to the millisecond
  function trimAudio(i: number, head: number, tail: number) {
    if (i === 0 && project.tightStart && Math.abs(head - audioTrim(0)!.maxHead) > 0.0005) setTightStart(false); // set by hand from now on
    project.trims[ayahNo(i)] = [ms(head), ms(tail)];
    arrange();
    changed();
  }
  function setGap(i: number, gap: number) {
    if (i === 0) return setLead(gap);
    project.gaps[ayahNo(i)] = ms(gap - project.pause);
    arrange();
    changed();
  }

  // Silences to the millisecond. The silence between two ayat = what is left after the previous
  // ayah's last word + the pause added between them + what is left before this ayah's first word.
  /** The recording's own silence around ayah i's words (before any trim): [before, after]. */
  function natural(i: number): [number, number] {
    const [a, b] = audioSpans(base!.plan)[i];
    const A = base!.plan.ayat[i];
    return [(i === 0 ? voiceStart(base!.plan) : A.start) - a, b - A.last];
  }
  /** Silence before ayah i's first word (from the previous ayah's last word; for the first ayah, from the start). */
  function silenceBefore(i: number) {
    const tr = audioTrim(i)!;
    if (i === 0) return natural(0)[0] - tr.head;
    return natural(i - 1)[1] - audioTrim(i - 1)!.tail + tr.gap + natural(i)[0] - tr.head;
  }
  const silenceEnd = () => { const k = base!.plan.ayat.length - 1; return natural(k)[1] - audioTrim(k)!.tail; };
  /** The shortest silence before ayah i (every word kept whole) and the longest. */
  function silenceBeforeRange(i: number): [number, number] {
    const tr = audioTrim(i)!;
    if (i === 0) return [natural(0)[0] - tr.maxHead, natural(0)[0]];
    return [natural(i - 1)[1] - audioTrim(i - 1)!.maxTail + natural(i)[0] - tr.maxHead, 30];
  }
  const silenceEndRange = (): [number, number] => { const k = base!.plan.ayat.length - 1; return [natural(k)[1] - audioTrim(k)!.maxTail, natural(k)[1]]; };
  /** Make the silence before ayah i exactly `v` seconds: trim the recording's silence (evenly from both
   *  sides of the cut) when shorter than it, add a pause when longer. */
  function setSilenceBefore(i: number, v: number) {
    const [lo, hi] = silenceBeforeRange(i);
    v = ms(Math.min(Math.max(v, lo), hi));
    const tr = audioTrim(i)!;
    if (i === 0) {
      setTightStart(false);
      project.trims[ayahNo(0)] = [ms(natural(0)[0] - v), ms(tr.tail)];
    } else {
      const prev = audioTrim(i - 1)!;
      const own = natural(i - 1)[1] + natural(i)[0];
      let head = 0, tail = 0;
      const cut = Math.max(0, own - v);
      tail = Math.min(prev.maxTail, cut / 2);
      head = Math.min(tr.maxHead, cut - tail);
      tail = Math.min(prev.maxTail, cut - head);
      project.trims[ayahNo(i - 1)] = [ms(prev.head), ms(tail)];
      project.trims[ayahNo(i)] = [ms(head), ms(tr.tail)];
      project.gaps[ayahNo(i)] = ms(Math.max(0, v - own) - project.pause);
    }
    arrange();
    changed();
  }
  function setSilenceEnd(v: number) {
    const k = base!.plan.ayat.length - 1;
    const [lo, hi] = silenceEndRange();
    project.trims[ayahNo(k)] = [ms(audioTrim(k)!.head), ms(natural(k)[1] - Math.min(Math.max(v, lo), hi))];
    arrange();
    changed();
  }
  /** Trim every silence to the minimum (start, end and between ayat), CapCut's "remove silences". */
  function removeSilences(only?: number) {
    if (!base) return;
    for (let i = 0; i < base.plan.ayat.length; i++) {
      if (only !== undefined && i !== only) continue;
      const [mh, mt] = trimLimits(base.plan, i);
      project.trims[ayahNo(i)] = [ms(mh), ms(mt)];
      if (only === undefined && i > 0) project.gaps[ayahNo(i)] = -project.pause;
    }
    if (only === undefined) project.pause = 0;
    arrange();
    changed();
    toast(ui('ed.silencesTrimmed'));
  }
  /** Start on the first word (only the reel's start); remembered on this device for the next reel. */
  function setTightStart(on: boolean) {
    project.tightStart = on;
    try { localStorage.setItem('tightStart', on ? '1' : '0'); } catch { /* private window */ }
  }
  /** Cinematic touches; remembered on this device for the next reel. */
  function setCinema(on: boolean) {
    project.cinema = on;
    try { localStorage.setItem('cinema', on ? '1' : '0'); } catch { /* private window */ }
  }
  /** Tajweed colours on the Arabic; remembered on this device for the next reel. */
  function setTajweed(on: boolean) {
    project.tajweed = on;
    try { localStorage.setItem('tajweed', on ? '1' : '0'); } catch { /* private window */ }
    rebuild();
    changed();
    if (on) previewText();
  }
  const tajweedRow = () => row(ui('ed.tajweed'), chips<'on' | 'off'>([{ value: 'off', label: ui('ed.off') }, { value: 'on', label: ui('qr.on') }],
    () => (project.tajweed ? 'on' : 'off'), (v) => setTajweed(v === 'on')));
  /** Learning reel: one word at a time with its meaning large under it (needs word timings, rule 8). */
  function setLearn(on: boolean) {
    project.learn = on;
    if (on) {
      project.textMode = 'words';
      project.wordsPerStep = 1;
      project.showTranslation = true;
      project.translationMode = 'words';
    }
    rebuild();
    changed();
    if (on) previewText();
  }
  const learning = () => !!project.learn && frameStyle(project).learn === true;
  const learnRow = () => !wordTimed() ? [] : [
    row(ui('ed.learn'), chips<'on' | 'off'>([{ value: 'off', label: ui('ed.off') }, { value: 'on', label: ui('qr.on') }],
      () => (learning() ? 'on' : 'off'), (v) => { setLearn(v === 'on'); }, (v) => v === 'off' || wordTimed())),
    note(ui(wordTimed() ? 'ed.learn-note' : 'ed.learn-needs-timings')),
  ];
  const tajweedLegend = () => tag(h('div', { class: 'tajweed-legend' }, ...TAJWEED_LEGEND.map((x) =>
    h('span', {}, h('i', { style: `background:${x.color}` }), ui(`tj.${x.group}` as 'tj.madd2')))),
  { k: 'legend', items: TAJWEED_LEGEND.map((x) => ({ c: x.color, label: ui(`tj.${x.group}` as 'tj.madd2') })) });
  /** Slow motion for the background videos (never the recitation); remembered on this device. */
  function setSlowmo(v: number) {
    project.slowmo = v;
    try { localStorage.setItem('slowmo', String(v)); } catch { /* private window */ }
    changed();
  }
  /** Arabic text size: a slider from the smallest readable size to the largest (0–100 %). */
  const sizePct = (v: number) => Math.round(((v - AR_SIZE_MIN) / (AR_SIZE_MAX - AR_SIZE_MIN)) * 100);
  const sizeSlider = (): Node[] => {
    const cur = () => project.arSize ?? ({ s: 70, m: AR_SIZE_MEDIUM, l: 92 } as const)[project.textSize];
    const label = valSpan({ class: 'clip-time' }, `${sizePct(cur())} %`);
    const slider = rng({ class: 'clip-slider', type: 'range', min: String(AR_SIZE_MIN), max: String(AR_SIZE_MAX), step: '1', value: String(cur()), 'aria-label': ui('ed.text-size') });
    let raf = 0;
    const set = (save: boolean) => {
      if (exporting) return;
      const v = clampArSize(Number(slider.value));
      project.arSize = v;
      project.textSize = nearestTextSize(v); // what gifts (S / M / L only) get
      label.textContent = `${sizePct(v)} %`;
      if (save) try { localStorage.setItem('arSize', String(v)); } catch { /* private window */ }
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { rebuild(); previewText(); });
      changed(false); // keep the slider while dragging
    };
    slider.addEventListener('input', () => set(false));
    slider.addEventListener('change', () => set(true));
    return [row(ui('ed.text-size'), label), slider, note(ui('ed.text-size-note', { m: sizePct(AR_SIZE_MEDIUM) }))];
  };
  /** Quiet time before the first word and after the last (silent, rule 3: the background, the reference
   *  and the marks go on). Also dragged on the timeline: the first audio block and the end of the reel. */
  function setLead(v: number) {
    if (v > 0) project.lead = ms(Math.min(TAIL_MAX, v)); else delete project.lead;
    arrange();
    changed(false);
  }
  function setTail(v: number) {
    v = Math.min(TAIL_MAX, Math.round(v * 10) / 10);
    if (v > 0) project.tail = v; else delete project.tail;
    arrange();
    changed(false);
  }
  const tailPanel = (): Node[] => {
    const fmt = (v: number) => (v ? `+${v.toFixed(1)} s` : ui('ed.off'));
    const slider = (get: () => number, set: (v: number) => void, label: string, show: () => number) => {
      const out = valSpan({ class: 'clip-time' }, fmt(get()));
      const el = rng({ class: 'clip-slider', type: 'range', min: '0', max: String(TAIL_MAX), step: '0.5', value: String(get()), 'aria-label': label });
      el.addEventListener('input', () => { out.textContent = fmt(Number(el.value)); });
      el.addEventListener('change', () => {
        if (exporting) return;
        set(Number(el.value));
        if (tl) { pause(); t = Math.max(0, Math.min(tl.duration, show())); dirty = true; } // show the new start / ending
      });
      return [row(label, out), el];
    };
    return [
      ...slider(() => project.lead ?? 0, setLead, ui('ed.lead-before'), () => 0),
      ...slider(() => project.tail ?? 0, setTail, ui('ed.tail-after'), () => tl!.duration - Math.min(tl!.duration, (project.tail ?? 0) + 1.5)),
      note(ui('ed.tail-note'))];
  };
  /** Video format: 9:16 (default), square or 16:9; remembered on this device for the next reel. */
  function setFormat(f: Format) {
    project.format = f === '9:16' ? undefined : f;
    try { localStorage.setItem('format', f); } catch { /* private window */ }
    rebuild();
    changed();
    previewText();
  }
  const formatRow = () => [
    row(ui('ed.format'), chips<Format>([{ value: '9:16', label: ui('ed.format-916') }, { value: '1:1', label: ui('ed.format-11') }, { value: '16:9', label: ui('ed.format-169') }],
      () => project.format ?? '9:16', setFormat)),
    note(ui('ed.format-note')),
  ];
  const slowmoRow = () => row(ui('ed.slowmo'), chips<string>(SLOWMO.map((v) => ({ value: String(v), label: v === 1 ? ui('ed.off') : ui(v === 0.75 ? 'ed.slowmo-slow' : 'ed.slowmo-very') })),
    () => String(project.slowmo ?? 1), (v) => setSlowmo(Number(v))));
  const resetAudio = () => { project.gaps = {}; project.trims = {}; project.holds = {}; arrange(); changed(); };
  const hasAudioEdits = () => [project.gaps, project.trims, project.holds].some((x) => Object.keys(x).length > 0);
  /** Whole ayat only (rule 1): change the selection at either end; the look is kept. */
  const goRange = (a: number, b: number) => {
    // The draft follows to the new range (its edits and look are kept).
    project.from = a;
    project.to = b;
    void saveNow().finally(() => { location.hash = draftHash(project, draftKey); });
  };

  // --- panels ---
  const pickReciter = (r: Reciter) => {
    if (exporting || r.id === project.reciterId) return;
    project.reciterId = r.id;
    setReelReciter(r.id);
    changed();
    void loadAudio();
  };
  const reciterButton = (r: Reciter, tag?: string, grouped = false) =>
    h('button', {
      class: `list-item${r.id === project.reciterId ? ' on' : ''}`,
      onclick: () => pickReciter(r),
    }, h('span', {}, grouped ? r.name : reciterPickerLabel(r), tag ? h('span', { class: 'pill' }, tag) : null,
      r.qdc === false && !hasAlignedWords(r, n) ? h('span', { class: 'muted small block' }, ui('ed.reciter-ayah-only')) : null),
    starButton(r, n, () => { if (option?.id === 'reciter') refreshUI(); }), // ★ favourite + download
    sampleButton(r), // hear the voice before choosing
    r.id === project.reciterId ? icon('check', 18) : null);
  /** mp3quran reciters whose recording is not verified for this reel's ayat (filled when the picker opens). */
  const unchecked = new Set<number>();
  let rangesChecked = false;
  const offered = (r: Reciter) => covers(r, n) && !unchecked.has(r.id);
  const checkRanges = () => {
    if (rangesChecked) return;
    rangesChecked = true;
    for (const r of RECITERS) if (r.mp3quran && covers(r, n)) {
      void mp3quranRange(r, n, from, to).then((ok) => {
        if (ok || unchecked.has(r.id)) return;
        unchecked.add(r.id);
        if (option?.id === 'reciter') refreshUI();
      }, () => {});
    }
  };
  let popular: { id: number; trending: boolean }[] = [];
  void popularReciters().then((p) => { popular = p; if (option?.id === 'reciter') refreshUI(); }, () => {});
  const reciterPanel = () => {
    checkRanges();
    const top = popular.map((p) => ({ r: RECITERS.find((x) => x.id === p.id && offered(x)), trending: p.trending })).filter((x) => x.r).slice(0, 3);
    // One row per reciter; several recordings of one reciter are chips under the name.
    const list = h('div', { class: 'list reciter-list' }, ...groupRecordings(favouritesFirst(RECITERS.filter(offered))).map((g) => {
      const r = g.find((x) => x.id === project.reciterId) ?? g[0];
      return h('div', { class: 'rec-group' }, reciterButton(r, undefined, g.length > 1), recordingChips(g, project.reciterId, pickReciter));
    }));
    const search = reciterSearchBox(list, ui('ed.reciter-search'));
    return [
      top.length ? h('p', { class: 'muted small' }, ui('ed.popular')) : null,
      top.length ? h('div', { class: 'list' }, ...top.map((x) => reciterButton(x.r!, x.trending ? ui('ed.trending') : undefined))) : null,
      top.length ? h('p', { class: 'muted small' }, ui('ed.all-reciters')) : null,
      search, list,
    ].filter(Boolean) as Node[];
  };

  /** One-tap styles: a finished look (background, mood, text mode, highlight, finishing touches). */
  // My styles: the user's own looks, saved on this device and reapplied in one tap.
  // Besides the look, a style keeps the finishing settings that are otherwise per device.
  type StyleExtra = { cinema?: boolean; tajweed?: boolean; arSize?: number; slowmo?: number };
  type MyStyle = { id: string; name: string; look: Look; extra?: StyleExtra };
  const extraOf = (): StyleExtra => ({ cinema: !!project.cinema, tajweed: !!project.tajweed, arSize: project.arSize, slowmo: project.slowmo ?? 1 });
  function applyExtra(x: StyleExtra | undefined) {
    if (!x || typeof x !== 'object') return;
    if (typeof x.cinema === 'boolean') project.cinema = x.cinema;
    if (typeof x.tajweed === 'boolean') project.tajweed = x.tajweed;
    if (typeof x.arSize === 'number' && Number.isFinite(x.arSize)) { project.arSize = clampArSize(x.arSize); project.textSize = nearestTextSize(project.arSize); }
    if ((SLOWMO as readonly number[]).includes(x.slowmo as number)) project.slowmo = x.slowmo;
  }
  const renameStyle = (id: string, label: HTMLElement) => {
    const st = myStyles().find((x) => x.id === id);
    if (!st) return;
    const input = h('input', { class: 'search my-style-name', type: 'text', maxlength: '24', value: st.name, 'aria-label': ui('ed.my-style-rename') });
    const done = () => {
      const v = input.value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 24);
      if (v && v !== st.name) saveMyStyles(myStyles().map((x) => (x.id === id ? { ...x, name: v } : x)));
      refreshUI();
    };
    input.addEventListener('change', done);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') input.blur(); if (e.key === 'Escape') refreshUI(); });
    input.addEventListener('blur', done, { once: true });
    label.replaceWith(input);
    input.focus();
    input.select();
  };
  const myStyles = (): MyStyle[] => { try { const v = JSON.parse(readPref('myStyles') ?? '[]'); return Array.isArray(v) ? v.filter((x) => x && typeof x.id === 'string' && x.look) : []; } catch { return []; } };
  const saveMyStyles = (list: MyStyle[]) => savePref('myStyles', JSON.stringify(list.slice(0, 8)));
  function myStylesRow(): Node {
    const list = myStyles();
    const mine = JSON.stringify(lookOf(project));
    return h('div', { class: 'tiles compact my-styles' },
      ...list.map((st) => {
        const b = backgroundById(st.look.scenes?.[0] ?? '');
        const bgCss = 'thumb' in b ? `background-image:url(${b.thumb})` : b.kind === 'color' ? `background:${b.color}` : '';
        return h('div', { class: 'my-style' },
          tile({
            on: JSON.stringify(st.look) === mine && (!st.extra || JSON.stringify(st.extra) === JSON.stringify(extraOf())), label: st.name,
            art: h('span', { class: 'style-art', style: bgCss }, h('span', { class: `style-words${st.look.highlight ? ' lit' : ''}`, style: `--hl:${st.look.colors?.hl ?? '#f2c46b'}` }, h('i', {}), h('i', {}), h('i', {}))),
            onclick: () => {
              applyLook(project, structuredClone(st.look), isBackground);
              applyExtra(st.extra);
              rebuild();
              fitClips();
              arrange();
              void loadScenes();
              changed();
              previewText();
            },
          }),
          h('button', { class: 'mark-logo-x', 'aria-label': ui('ed.my-style-delete'), onclick: () => { saveMyStyles(myStyles().filter((x) => x.id !== st.id)); refreshUI(); } }, '✕'),
          h('button', { class: 'mark-logo-x my-style-edit', 'aria-label': ui('ed.my-style-rename'), onclick: (e: Event) => {
            const label = (e.currentTarget as HTMLElement).parentElement?.querySelector<HTMLElement>('.tile');
            if (label) renameStyle(st.id, label);
          } }, '✎'));
      }),
      list.length < 8 ? tile({
        on: false, label: ui('ed.my-style-save'), art: h('span', { class: 'glyph' }, '+'),
        onclick: () => {
          const all = myStyles();
          saveMyStyles([...all, { id: `s${Date.now().toString(36)}`, name: ui('ed.my-style-name', { n: all.length + 1 }), look: lookOf(project), extra: extraOf() }]);
          toast(ui('ed.my-style-saved'));
          refreshUI();
        },
      }) : h('span', {}));
  }
  const stylePanel = () => [
    row(ui('ed.my-styles'), h('span', {})),
    myStylesRow(),
    row(ui('ed.styles'), h('span', {})),
    h('div', { class: 'tiles compact' }, ...STYLES.map((st) => {
      const b = backgroundById(st.scene);
      const bgCss = 'thumb' in b ? `background-image:url(${b.thumb})` : b.kind === 'color' ? `background:${b.color}` : '';
      return tile({
        on: currentStyle(project) === st.id, label: tOr(`style.${st.id}`, st.label),
        art: h('span', { class: `style-art${st.grain ? ' grain' : ''}${st.vignette ? ' vignette' : ''}`, style: bgCss },
          h('span', { class: `style-words${st.highlight ? ' lit' : ''}`, style: `--hl:${st.hl}` }, h('i', {}), h('i', {}), h('i', {}))),
        onclick: () => {
          // Video footage picked for this reel (a Pixabay clip or the user's own) stays: a style
          // changes the look around it, never the footage (owner request 2026-11-19).
          const own = project.scenes.every((id) => !BACKGROUNDS.some((b) => b.id === id))
            ? { scenes: project.scenes, clips: project.clips, sceneMode: project.sceneMode, sceneLengths: project.sceneLengths } : null;
          applyStyle(project, st);
          if (own) Object.assign(project, own);
          fitClips();
          arrange();
          void loadScenes();
          changed();
          previewText();
        },
      });
    })),
    note(ui('ed.styles-note')),
  ];

  const readPref = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
  const savePref = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private window */ } };

  /** Layout → Watermark: Monaya mark, the user's own text or logo, or none at all. */
  let markRaf = 0;
  function watermarkPanel(): Node[] {
    return markPanel({
      project,
      busy: () => !!exporting,
      duration: () => tl?.duration ?? 0,
      time: () => t,
      seek: (x) => { pause(); t = x; spine.reveal(x); dirty = true; refreshUI(); },
      playAround: (a, b) => playAround(a, b),
      refresh: () => refreshUI(),
      changed: (live) => {
        void loadLogo(project.mark?.logo).then(() => (dirty = true));
        cancelAnimationFrame(markRaf);
        markRaf = requestAnimationFrame(() => rebuild()); // the mark's strip moves the text area
        changed(!live);
      },
    });
  }
  function openWatermark() {
    tool = TOOLS.find((x) => x.id === 'layout')!;
    selection = null;
    layerSel = null;
    option = tool.options.find((o) => o.id === 'watermark')!;
    refreshUI();
  }

  /** Touches: calm finishing effects (water, light, weather) plus Cinematic, grain and vignette.
   *  Each tile plays the effect itself over a small dark scene while the panel is open. */
  function touchTile(draw: (c: CanvasRenderingContext2D, t: number) => void): HTMLCanvasElement {
    const c = h('canvas', { class: 'touch-art', width: '108', height: '108' }) as HTMLCanvasElement;
    const g = c.getContext('2d')!;
    const frame = (now: number) => {
      if (c.dataset.started && !c.isConnected) return; // the panel closed
      c.dataset.started = '1';
      const t = now / 1000;
      g.setTransform(108 / 1080, 0, 0, 108 / 1080, 0, 0);
      const bg = g.createLinearGradient(0, 0, 0, 1080);
      bg.addColorStop(0, '#2b4a63'); bg.addColorStop(0.55, '#173041'); bg.addColorStop(1, '#0b1720');
      g.fillStyle = bg; g.fillRect(0, 0, 1080, 1080);
      g.fillStyle = 'rgba(255,236,190,0.9)'; g.beginPath(); g.arc(760, 300, 110, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.22)'; for (let y = 620; y < 1080; y += 70) g.fillRect(0, y, 1080, 22);
      draw(g, t);
      if (!reducedMotion()) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    return c;
  }
  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function touchesPanel(): Node[] {
    const list = () => project.touches ?? [];
    const toggle = (x: Touch) => {
      if (exporting) return;
      const cur = list();
      if (cur.includes(x)) { project.touches = cur.filter((y) => y !== x); dropSpan(x); }
      else if (cur.length >= MAX_TOUCHES) return toast(ui('ed.touches-max', { n: MAX_TOUCHES }));
      else project.touches = [...cur, x];
      changed();
      if (!playing && project.touches.includes(x)) previewText();
    };
    const fns: Record<Touch, (c: CanvasRenderingContext2D, t: number) => void> = {
      ripple: (c, t) => ripple(c, t, 6), caustics: (c, t) => caustics(c, t, 2.5), motes: (c, t) => motes(c, t), bokeh: (c, t) => bokeh(c, t), bloom: (c) => bloom(c),
      leak: (c, t) => leak(c, t * 3), mist: (c, t) => { mist(c, t * 4); mist(c, t * 4 + 30); }, rain: (c, t) => rain(c, t), snow: (c, t) => snow(c, t),
    };
    const art = (_id: string, f: (c: CanvasRenderingContext2D, t: number) => void) => touchTile(f);
    const flags: { id: string; label: string; on: () => boolean; set: (v: boolean) => void; draw: (c: CanvasRenderingContext2D, t: number) => void }[] = [
      { id: 'cinema', label: ui('ed.cinema'), on: () => !!project.cinema, set: (v) => setCinema(v), draw: (c, t) => { c.fillStyle = `rgba(0,0,0,${0.25 + 0.25 * Math.sin(t)})`; c.fillRect(0, 0, 1080, 1080); } },
      { id: 'grain', label: ui('ed.grain'), on: () => project.grain, set: (v) => { project.grain = v; }, draw: (c, t) => { const k = Math.floor(t * 12); for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(255,255,255,${((i * 7919 + k * 31) % 97) / 700})`; c.fillRect((i * 7919 + k * 131) % 1080, (i * 104729 + k * 57) % 1080, 6, 6); } } },
      { id: 'vignette', label: ui('ed.vignette'), on: () => project.vignette, set: (v) => { project.vignette = v; }, draw: (c) => { const g = c.createRadialGradient(540, 540, 200, 540, 540, 780); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.85)'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1080); } },
    ];
    return [
      h('div', { class: 'tiles compact' },
        ...TOUCHES.map((x) => tile({ on: list().includes(x), label: ui(`touch.${x}` as 'touch.ripple'), art: art(x, fns[x]), onclick: () => toggle(x) })),
        ...flags.map((f) => tile({ on: f.on(), label: f.label, art: art(f.id, f.draw), onclick: () => { if (exporting) return; f.set(!f.on()); changed(); refreshUI(); } }))),
      ...(project.grain ? amountSlider(ui('ed.grain'), () => project.amounts?.grain ?? GRAIN_DEFAULT, (v) => setAmount('grain', v)) : []),
      ...(project.vignette ? amountSlider(ui('ed.vignette'), () => project.amounts?.vignette ?? VIGNETTE_DEFAULT, (v) => setAmount('vignette', v)) : []),
      note(ui('ed.touches-note', { n: MAX_TOUCHES })),
    ];
  }

  /** Cover: the frame at the playhead becomes the video's cover (MP4 cover art + an image to upload). */
  function coverPanel(): Node[] {
    const has = project.cover !== undefined;
    const at = has ? clock(project.cover!) : '';
    return [
      row(ui('ed.cover'), valSpan({ class: 'clip-time' }, has ? at : ui('ed.cover-none'))),
      chipBox({ class: 'chips' },
        h('button', { class: 'chip on', onclick: () => {
          if (exporting) return;
          project.cover = ms(t);
          changed();
          toast(ui('ed.cover-set', { t: clock(t) }));
        } }, ui('ed.cover-here')),
        has && h('button', { class: 'chip', onclick: () => { pause(); t = project.cover!; spine.reveal(t); dirty = true; } }, ui('ed.cover-go')),
        has && h('button', { class: 'chip', onclick: () => { if (exporting) return; delete project.cover; changed(); } }, ui('ed.cover-clear'))),
      note(ui('ed.cover-note')),
    ];
  }

  /** A dedication in the user's own words on the closing card (which it turns on). */
  function dedicationField(): Node[] {
    const input = h('input', { class: 'search', type: 'text', maxlength: String(DEDICATION_MAX), placeholder: ui('ed.dedication-ph'), value: project.dedication ?? '', 'aria-label': ui('ed.dedication') });
    input.addEventListener('change', () => {
      if (exporting) return;
      const v = cleanDedication(input.value);
      input.value = v;
      if ((project.dedication ?? '') === v) return;
      project.dedication = v || undefined;
      if (v && (project.tail ?? 0) < OUTRO) { giveEnding(project); arrange(); }
      changed(false);
      if (v && tl) { pause(); t = Math.max(0, tl.duration - 2); dirty = true; } // show it at the end
    });
    return [row(ui('ed.dedication'), h('span', {})), input, note(ui('ed.dedication-note'))];
  }

  /** Series mode: the passage from this reel's first ayah to a later one, split into reels of about the
   *  same length (never inside an ayah), saved as drafts "Part 1 of N"… with this reel's look. */
  const series = { until: 0, target: 60 }; // kept while the panel redraws
  function seriesField(): Node[] {
    const max = Math.min(s.ayahs, from + 199);
    series.until ||= Math.min(max, Math.max(to, from + 19));
    const until = h('input', { class: 'search series-until', type: 'number', min: String(from), max: String(max), value: String(series.until), 'aria-label': ui('ed.series-until') });
    let parts: [number, number][] = [];
    const info = h('p', { class: 'muted small' }, '…');
    const make = h('button', { class: 'chip', disabled: true, onclick: () => void makeSeries() }, ui('ed.series-make', { n: 0 }));
    const targetChips = h('div', { class: 'chips' });
    let seq = 0;
    async function plan() {
      const b = Math.max(from, Math.min(max, Math.round(Number(until.value)) || from));
      series.until = b;
      const my = ++seq;
      const r = reciterById(project.reciterId);
      const timings = await (r.mp3quran ? mp3quranSurah(r, n) : r.qdc === false ? Promise.reject() : qdcSurah(r.id, n)).then((x) => x.timings, () => null);
      if (my !== seq || !alive) return;
      const lengths: number[] = [];
      for (let a = from; a <= b; a++) {
        const v = timings?.get(`${n}:${a}`);
        lengths.push(ayahLength(v ? recitedSpan(v) : null, displayWords(allAr[a - 1]).length) + project.pause);
      }
      const card = (project.lead ?? 0) + Math.max(project.tail ?? 0, OUTRO); // each part ends on its "Part k of N"
      parts = planSeries(from, lengths, Math.max(10, series.target - card), MAX_AYAT);
      const big = parts.length > 30;
      info.textContent = big ? ui('ed.series-too-many') : ui('ed.series-info', { n: parts.length, list: parts.slice(0, 4).map(([x, y]) => (x === y ? `${x}` : `${x}–${y}`)).join(', ') + (parts.length > 4 ? ', …' : '') });
      make.textContent = ui('ed.series-make', { n: parts.length });
      make.disabled = big || parts.length < 2;
    }
    const drawTargets = () => targetChips.replaceChildren(...['30', '60', '90'].map((v) => h('button', {
      class: `chip${String(series.target) === v ? ' on' : ''}`,
      onclick: () => { series.target = Number(v); drawTargets(); void plan(); },
    }, `~${v} s`)));
    drawTargets();
    until.addEventListener('change', () => void plan());
    void plan();
    async function makeSeries() {
      if (exporting || parts.length < 2) return;
      make.disabled = true;
      const thumb = await previewThumb().catch(() => undefined);
      const now = Date.now();
      const of = parts.length;
      try {
        for (let k = 0; k < of; k++) {
          const p = structuredClone(project);
          [p.from, p.to] = parts[k];
          p.series = { part: k + 1, of };
          giveEnding(p);
          p.trims = {};
          p.gaps = {};
          p.holds = {};
          if (k === 0) Object.assign(project, structuredClone(p)); // this reel becomes part 1 (saved on leaving too)
          // Earlier parts first in the drafts list (newest first).
          await saveDraft({ id: k === 0 ? draftKey : newDraftId(), project: p, created: now, updated: now - k, thumb });
        }
      } catch (e) {
        console.warn('Series not saved', e);
        toast(ui('ed.series-failed'));
        make.disabled = false;
        return;
      }
      toast(ui('ed.series-made', { n: of }));
      location.hash = '#/drafts';
    }
    return [row(ui('ed.series'), h('span', {})), note(ui('ed.series-note')), row(ui('ed.series-until'), until), row(ui('ed.series-length'), targetChips), info, make];
  }

  const HL_COLOURS = ['#f2c46b', '#e8c77a', '#f2c98a', '#f8e7b9', '#ffffff', '#a9d6bd', '#7fbf9d', '#a7bde0', '#e9c3c9', '#c7a6d6', '#d9a0ab', '#c9a24a'];
  const highlightPanel = () => !wordTimed() ? [untimed()] : [
    chips<'on' | 'off'>([{ value: 'on', label: ui('ed.highlight-on') }, { value: 'off', label: ui('ed.off') }],
      () => (project.highlight ? 'on' : 'off'), (v) => { project.highlight = v === 'on'; if (project.highlight) previewText(); }, (v) => v === 'off' || wordTimed()),
    gridBox({ class: 'colour-grid' }, ...HL_COLOURS.map((c) =>
      h('button', {
        class: `swatch${project.colors.hl === c ? ' on' : ''}`, style: `background:${c}`, 'aria-label': `${ui('ed.highlight')}: ${c}`,
        onclick: () => { if (!exporting) { project.colors.hl = c; project.highlight = true; changed(); previewText(); } },
      }))),
    note(ui('ed.highlight-note')),
  ];

  const moodPanel = () => [
    h('div', { class: 'tiles compact' }, ...MOODS.map((m) => tile({
      on: currentMood(project) === m.id, label: tOr(`mood.${m.id}`, m.label),
      art: h('span', { class: `mood-art grade-${m.set.grade}` }, dot(m.set.colors.ar), dot(m.set.colors.en), dot(m.set.colors.title)),
      onclick: () => { applyMood(project, m); arrange(); changed(); previewText(); },
    }))),
    note(ui('ed.a-mood-sets-the-text-effect-transition-c')),
  ];

  let fxGroup = -1; // the effect tab picked while the panel is open (-1: the tab of the effect in use)
  const effectPanel = () => {
    const group = fxGroup >= 0 ? fxGroup : Math.max(0, EFFECT_GROUPS.findIndex((g) => g.items.includes(project.textEffect)));
    return [
      tabBox({ class: 'tabs' }, ...EFFECT_GROUPS.map((g, i) =>
        h('button', { class: `tab${i === group ? ' on' : ''}`, onclick: () => { fxGroup = i; refreshUI(); } }, g.label))),
      h('div', { class: 'tiles' }, ...EFFECT_GROUPS[group].items.map((fx) => tile({
        on: project.textEffect === fx, label: tOr(`fx.${fx}`, TEXT_EFFECTS.find((e) => e.value === fx)!.label),
        art: h('span', { class: `fx-sample fx-${fx}` }, 'آية'),
        onclick: () => { project.textEffect = fx; changed(false); refreshUI(); previewText(); },
      }))),
      note(ui('ed.calm-effects-only-ink-reveal-and-light-s'))];
  };

  const transitionPanel = () => [
    (tl?.scenes.length ?? 1) < 2 ? note(ui('ed.transitions-play-between-scenes-add-a-se')) : null,
    h('div', { class: 'tiles' }, ...TRANSITIONS.map((tr) => tile({
      on: project.transition === tr.value, label: tOr(`tr.${tr.value}`, tr.label), art: h('span', { class: 'glyph' }, TRANSITION_ICONS[tr.value]),
      onclick: () => { project.transition = tr.value; changed(); previewTransition(); },
    }))),
  ].filter(Boolean) as Node[];

  /** Colour grid (no hue/saturation picker) + eyedropper to take a colour from the video. */
  const colourPanel = (key: keyof TextColors, label: string) => () => [
    gridBox({ class: 'colour-grid' },
      h('button', {
        class: `swatch eyedropper${picking === key ? ' on' : ''}`, 'aria-label': `${label}: ${ui('ed.pickFromVideo')}`, title: ui('ed.pickFromVideo'),
        onclick: () => { picking = picking === key ? null : key; refreshUI(); if (picking) toast(ui('ed.tapVideo')); },
      }, icon('eyedropper', 20)),
      ...COLOURS.map((c) => h('button', {
        class: `swatch${project.colors[key] === c ? ' on' : ''}`, style: `background:${c}`, 'aria-label': `${label}: ${c}`,
        onclick: () => { if (!exporting) { project.colors[key] = c; picking = null; changed(); } },
      }))),
    note(ui('ed.a-soft-shadow-keeps-the-text-readable-on')),
  ];

  const sceneLayoutPanel = () => {
    const k = project.scenes.length, na = to - from + 1;
    return [
      chips<SceneMode>([{ value: 'single', label: ui('ed.single') }, { value: 'ayah', label: ui('ed.per-ayah') }, { value: 'even', label: ui('ed.even-split') }, { value: 'custom', label: ui('ed.custom') }],
        () => project.sceneMode, (v) => {
          if (v !== 'single' && project.scenes.length < 2) {
            const i = BACKGROUNDS.findIndex((b) => b.id === project.scenes[0]);
            project.scenes.push(BACKGROUNDS[(i + 1) % BACKGROUNDS.length].id);
            fitClips();
          }
          if (v === 'custom' && project.sceneLengths.length !== project.scenes.length) project.sceneLengths = project.scenes.map(() => 1);
          project.sceneMode = v;
          scenesChanged();
        }),
      note(project.sceneMode === 'ayah'
        ? (na < 2 ? ui('ed.sc.oneAyah') : ui(k < na ? 'ed.sc.perAyahRepeat' : 'ed.sc.perAyah'))
        : project.sceneMode === 'even' ? ui('ed.sc.even')
          : project.sceneMode === 'custom' ? ui('ed.sc.custom')
            : ui('ed.sc.single')),
    ];
  };

  // --- shared panel pieces ---
  const onOff = (get: () => boolean, set: (v: boolean) => void, enabled?: (v: 'on' | 'off') => boolean) =>
    chips<'on' | 'off'>([{ value: 'off', label: ui('ed.off') }, { value: 'on', label: ui('qr.on') }], () => (get() ? 'on' : 'off'), (v) => set(v === 'on'), enabled);
  /** A 0–100 % slider for a fine amount; the preview follows while dragging. */
  const amountSlider = (label: string, get: () => number, set: (v: number) => void, pct = (v: number) => `${Math.round(v * 100)} %`): Node[] => {
    const out = valSpan({ class: 'clip-time' }, pct(get()));
    const el = rng({ class: 'clip-slider', type: 'range', min: '0', max: '1', step: '0.01', value: String(get()), 'aria-label': label });
    const apply = (done: boolean) => { if (exporting) return; const v = Number(el.value); out.textContent = pct(v); set(v); dirty = true; if (done) changed(false); };
    el.addEventListener('input', () => apply(false));
    el.addEventListener('change', () => apply(true));
    const r = h('div', { class: 'sub-row' }, h('span', { class: 'muted small' }, label), out);
    return [tag(r, { k: 'skip' }), tag(el, { k: 'slider', label, v: get(), show: pct(get()), set: (v) => { if (exporting) return; set(Math.round(v * 100) / 100); dirty = true; changed(false); refreshUI(); } })];
  };
  const setAmount = (k: keyof NonNullable<Project['amounts']>, v: number) => { project.amounts = { ...project.amounts, [k]: Math.round(v * 100) / 100 }; };
  const section = (label: string) => tag(h('p', { class: 'panel-section' }, label), { k: 'sec', text: label });

  /** Look → Looks: My styles, the styles and the moods in one place (tabs). */
  let lookTab: 'mine' | 'styles' | 'moods' = 'styles';
  const looksPanel = (): Node[] => {
    const tabs: [typeof lookTab, string][] = [['mine', ui('ed.my-styles')], ['styles', ui('ed.styles')], ['moods', ui('ed.mood')]];
    const body = lookTab === 'mine' ? [myStylesRow()] : lookTab === 'moods' ? moodPanel() : stylePanel().slice(3);
    return [tabBox({ class: 'tabs' }, ...tabs.map(([k, label]) => h('button', { class: `tab${k === lookTab ? ' on' : ''}`, onclick: () => { lookTab = k; refreshUI(); } }, label))), ...body];
  };

  /** Text → Mode: how the text steps along, words per step and the learning reel. */
  const modePanel = (): Node[] => !wordTimed() ? [untimed()] : [
    chips(MODES, mode, (v) => { if (v !== 'words') project.learn = false; project.textMode = v; rebuild(); }),
    mode() === 'words' ? row(ui('ed.per-step'), chips<'1' | '2' | '3'>([{ value: '1', label: ui('ed.1-word') }, { value: '2', label: ui('ed.2-words') }, { value: '3', label: ui('ed.3-words') }],
      () => String(project.wordsPerStep) as '1' | '2' | '3', (v) => { project.wordsPerStep = Number(v) as 1 | 2 | 3; rebuild(); })) : null,
    note(syncText),
    ...learnRow(),
  ].filter(Boolean) as Node[];

  /** Text → Size & place: the Arabic size, where the block sits, and moving it by hand. */
  const placePanel = (): Node[] => [
    ...sizeSlider(),
    row(ui('ed.position'), chips<TextPos>([{ value: 'upper', label: ui('ed.higher') }, { value: 'center', label: ui('ed.centre') }, { value: 'lower', label: ui('ed.lower') }],
      () => project.textPos, (v) => { project.textPos = v; })),
    chipBox({ class: 'chips' }, h('button', { class: 'chip', onclick: () => selectLayer('text') }, icon('move', 16), ui('ed.move-text'))),
  ];

  /** Text → Translation: on/off, synced or whole ayah, the font and which translation, in one panel. */
  const translationPanel = (): Node[] => {
    const on = project.showTranslation;
    const nodes: Node[] = [row(ui('ed.translation'), onOff(() => project.showTranslation, (v) => { project.showTranslation = v; rebuild(); changed(); }))];
    if (!on) return nodes;
    nodes.push(
      row(ui('ed.sync'), chips<TranslationMode>([{ value: 'words', label: ui('ed.synced-to-the-words') }, { value: 'ayah', label: ui('ed.whole-ayah') }],
        () => project.translationMode, (v) => { project.translationMode = v; rebuild(); })),
      note(`Synced: word-by-word meanings (Quran.com, English) of the Arabic on screen. Whole ayah: ${translationInfo(project.translation).translator}.`),
      row(ui('ed.font'), chips<EnFont>([ // each name drawn in its own font: a live preview
        { value: 'serif', label: ui('ed.serif'), style: `font-family:${FONT_EN}` },
        { value: 'sans', label: ui('ed.sans'), style: `font-family:${FONT_EN_SANS}` },
        { value: 'round', label: ui('ed.round'), style: `font-family:${FONT_EN_ROUND};font-weight:600` },
        { value: 'elegant', label: ui('ed.elegant'), style: `font-family:${FONT_EN_ELEGANT};font-weight:600` }], () => project.enFont, (v) => { project.enFont = v; rebuild(); })),
      section(ui('tr.which')),
      translationList(() => project.translation ?? currentTranslation(), (id) => {
        project.translation = id;
        if (project.translationMode === 'words') project.translationMode = 'ayah'; // the user wants this translation on screen
        setTranslation(id); // the reader follows, and the next reel starts with it
        rebuild();
        changed();
      }),
    );
    return nodes;
  };

  /** Scenes → Arrange: how scenes share the reel, snapping, slow motion and moving the background. */
  const arrangePanel = (): Node[] => [
    ...sceneLayoutPanel(),
    row(ui('ed.snap'), onOff(() => project.sceneSnap, (v) => { project.sceneSnap = v; changed(); })),
    slowmoRow(),
    row(ui('adj.motion'), onOff(() => project.kb !== false, (v) => { project.kb = v; const c = fitClips(); c.forEach((x) => { if (x) delete x.kb; }); })),
    note(ui('adj.motion-note')),
    // Landscape footage: cropped to fill the frame, or shown whole over a soft copy of itself.
    row(ui('ed.frame'), chips<string>([{ value: 'fill', label: ui('ed.frame-fill') }, { value: 'whole', label: ui('ed.frame-whole') }],
      () => { const c = fitClips(); return project.scenes.length && project.scenes.every((_, k) => c[k]?.whole) ? 'whole' : 'fill'; },
      (v) => { const c = fitClips(); project.scenes.forEach((_, k) => setWhole(c, k, v === 'whole')); scenesChanged(); changed(); })),
    note(ui('ed.frame-note')),
    chipBox({ class: 'chips' }, h('button', { class: 'chip', onclick: () => selectLayer('bg') }, icon('move', 16), ui('ed.move-bg'))),
  ];
  /** Shows scene k whole (fitted) or cropped to fill the frame. */
  function setWhole(c: (Clip | null)[], k: number, on: boolean) {
    if (on) (c[k] ??= { in: 0, fit: 'loop' }).whole = true;
    else if (c[k]) delete c[k]!.whole;
  }

  /** Scenes → Adjust: how dark the background gets behind the text, and the colour grade with its strength. */
  /** A −1 … +1 slider (0 in the middle); the preview follows while dragging. */
  const signedSlider = (label: string, get: () => number, set: (v: number) => void): Node[] => {
    const fmt = (v: number) => (Math.abs(v) < 0.005 ? '0' : `${v > 0 ? '+' : '−'}${Math.round(Math.abs(v) * 100)}`);
    const out = valSpan({ class: 'clip-time' }, fmt(get()));
    const el = rng({ class: 'clip-slider', type: 'range', min: '-1', max: '1', step: '0.01', value: String(get()), 'aria-label': label });
    const apply = (done: boolean) => { if (exporting) return; const v = Number(el.value); out.textContent = fmt(v); set(v); dirty = true; if (done) changed(false); };
    el.addEventListener('input', () => apply(false));
    el.addEventListener('change', () => apply(true));
    el.addEventListener('dblclick', () => { el.value = '0'; apply(true); }); // double tap: back to 0
    return [row(label, out), el];
  };
  const putAdjust = (k: 'c' | 's' | 'w', v: number) => {
    const a = { ...project.adjust };
    if (Math.abs(v) < 0.005) delete a[k]; else a[k] = Math.round(v * 100) / 100;
    project.adjust = Object.keys(a).length ? a : undefined;
  };
  const adjustPanel = (): Node[] => [
    ...amountSlider(ui('ed.darken'), () => project.amounts?.dark ?? darkOf(SCRIM_STRENGTH[project.scrim] ?? 1), (v) => setAmount('dark', v)),
    note(ui('ed.darken-note')),
    ...signedSlider(ui('adj.contrast'), () => project.adjust?.c ?? 0, (v) => putAdjust('c', v)),
    ...signedSlider(ui('adj.saturation'), () => project.adjust?.s ?? 0, (v) => putAdjust('s', v)),
    ...signedSlider(ui('adj.warmth'), () => project.adjust?.w ?? 0, (v) => putAdjust('w', v)),
    note(ui('adj.note')),
  ];
  /** Filters: the colour grade with its strength, None first. */
  const filterPanel = (): Node[] => [
    h('div', { class: 'tiles compact' }, ...(Object.keys(GRADES) as Grade[]).map((g) => tile({
      on: project.grade === g, label: tOr(`grade.${g}`, GRADES[g].label), art: h('span', { class: `mood-art grade-${g}` }),
      onclick: () => { project.grade = g; changed(); },
    }))),
    ...(project.grade !== 'none' ? amountSlider(ui('ed.grade-amount'), () => project.amounts?.grade ?? 1, (v) => setAmount('grade', v)) : []),
  ];
  /** Effects → On this reel: everything applied beyond the plain reel, each with Off, and Remove all. */
  const appliedPanel = (): Node[] => {
    const items: { label: string; off: () => void }[] = [];
    if (project.cinema) items.push({ label: ui('ed.cinema'), off: () => setCinema(false) });
    for (const x of project.touches) items.push({ label: ui(`touch.${x}` as 'touch.ripple'), off: () => { project.touches = project.touches.filter((y) => y !== x); dropSpan(x); } });
    if (project.grain) items.push({ label: ui('ed.grain'), off: () => { project.grain = false; } });
    if (project.vignette) items.push({ label: ui('ed.vignette'), off: () => { project.vignette = false; } });
    if (project.grade !== 'none') items.push({ label: `${ui('ed.grade')} · ${tOr(`grade.${project.grade}`, GRADES[project.grade].label)}`, off: () => { project.grade = 'none'; } });
    if (project.textEffect !== 'still') items.push({ label: `${ui('ed.text-effect')} · ${tOr(`fx.${project.textEffect}`, TEXT_EFFECTS.find((e) => e.value === project.textEffect)!.label)}`, off: () => { project.textEffect = 'still'; } });
    if (project.transition !== 'cut' && project.scenes.length > 1) items.push({ label: `${ui('ed.transition')} · ${tOr(`tr.${project.transition}`, project.transition)}`, off: () => { project.transition = 'cut'; } });
    if (project.highlight) items.push({ label: ui('ed.highlight'), off: () => { project.highlight = false; } });
    if (project.tajweed) items.push({ label: ui('ed.tajweed'), off: () => { project.tajweed = false; } });
    if ((project.slowmo ?? 1) !== 1) items.push({ label: ui('ed.slowmo'), off: () => setSlowmo(1) });
    if (project.echo) items.push({ label: ui('ed.echo'), off: () => { project.echo = undefined; arrange(); } });
    if (project.ambience) items.push({ label: ui('ed.nature'), off: () => { project.ambience = undefined; arrange(); } });
    const offAll = () => { if (exporting) return; for (const i of items) i.off(); rebuild(); changed(); refreshUI(); };
    if (!items.length) return [note(ui('ed.applied-none'))];
    return [
      ...items.map((i) => row(i.label, h('button', { class: 'chip', onclick: () => { if (exporting) return; i.off(); rebuild(); changed(); refreshUI(); } }, ui('ed.off')))),
      chipBox({ class: 'chips' }, h('button', { class: 'chip', onclick: offAll }, icon('reset', 16), ui('ed.applied-clear'))),
    ];
  };

  /** Audio → Echo: presets and four sliders; the reel's audio is remade when you let go. */
  let echoTimer = 0;
  const echoPanel = (): Node[] => {
    const e = (): Echo => project.echo ?? { amount: 0, space: 0.5, tail: 0.5, repeat: 0 };
    const apply = (next: Echo | undefined, live: boolean) => {
      if (exporting) return;
      project.echo = next && next.amount > 0 ? next : undefined;
      clearTimeout(echoTimer);
      if (live) echoTimer = window.setTimeout(() => arrange(), 350);
      else { arrange(); changed(false); }
    };
    const names: [keyof typeof ECHO_PRESETS | 'off', string][] = [['off', ui('ed.off')], ['room', ui('ed.echo-room')], ['hall', ui('ed.echo-hall')], ['masjid', ui('ed.echo-masjid')], ['mountain', ui('ed.echo-mountain')]];
    const curPreset = () => !project.echo ? 'off' : (Object.keys(ECHO_PRESETS) as (keyof typeof ECHO_PRESETS)[]).find((k) => JSON.stringify(ECHO_PRESETS[k]) === JSON.stringify(project.echo)) ?? null;
    const slider = (key: keyof Echo, label: string): Node[] => {
      const pct = (v: number) => `${Math.round(v * 100)} %`;
      const out = valSpan({ class: 'clip-time' }, pct(e()[key]));
      const el = rng({ class: 'clip-slider', type: 'range', min: '0', max: '1', step: '0.01', value: String(e()[key]), 'aria-label': label });
      el.addEventListener('input', () => { out.textContent = pct(Number(el.value)); apply({ ...e(), [key]: Number(el.value), ...(key !== 'amount' && !project.echo ? { amount: 0.3 } : {}) }, true); });
      el.addEventListener('change', () => apply({ ...e(), [key]: Number(el.value) }, false));
      return [row(label, out), el];
    };
    return [
      chips<string>(names.map(([v, label]) => ({ value: v, label })), curPreset, (v) => { apply(v === 'off' ? undefined : { ...ECHO_PRESETS[v as keyof typeof ECHO_PRESETS] }, false); refreshUI(); if (v !== 'off') previewText(); }),
      ...slider('amount', ui('ed.echo-amount')),
      ...slider('space', ui('ed.echo-space')),
      ...slider('tail', ui('ed.echo-tail')),
      ...slider('repeat', ui('ed.echo-repeat')),
      note(ui('ed.echo-note')),
    ];
  };

  /** Audio → Sound → Nature: one calm nature sound quietly under the recitation (owner decision
   *  2026-10-29), with a level capped far under the voice. */
  const naturePanel = (): Node[] => {
    const apply = (next: Ambience | undefined, live: boolean) => {
      if (exporting) return;
      project.ambience = next && next.vol > 0 ? next : undefined;
      clearTimeout(echoTimer);
      if (live) echoTimer = window.setTimeout(() => arrange(), 350);
      else { arrange(); changed(false); }
    };
    const names: [AmbienceId | 'off', string][] = [['off', ui('ed.off')], ...AMBIENCES.map((id) => [id, ui(`amb.${id}`)] as [AmbienceId, string])];
    const vol = () => project.ambience?.vol ?? 0.4;
    const out = valSpan({ class: 'clip-time' }, `${Math.round(vol() * 100)} %`);
    const el = rng({ class: 'clip-slider', type: 'range', min: '0.05', max: '1', step: '0.01', value: String(vol()), 'aria-label': ui('ed.nature-vol') });
    el.addEventListener('input', () => { out.textContent = `${Math.round(Number(el.value) * 100)} %`; if (project.ambience) apply({ ...project.ambience, vol: Number(el.value) }, true); });
    el.addEventListener('change', () => { if (project.ambience) apply({ ...project.ambience, vol: Number(el.value) }, false); });
    return [
      chips<string>(names.map(([v, label]) => ({ value: v, label })), () => project.ambience?.id ?? 'off', (v) => {
        apply(v === 'off' ? undefined : { id: v as AmbienceId, vol: vol() }, false); refreshUI(); if (v !== 'off') previewText();
      }),
      ...(project.ambience ? [row(ui('ed.nature-vol'), out), el] : []),
      note(ui('ed.nature-note')),
    ];
  };
  let soundTab: 'echo' | 'nature' = 'echo';
  const soundPanel = (): Node[] => {
    const tabs: [typeof soundTab, string][] = [['echo', ui('ed.echo')], ['nature', ui('ed.nature')]];
    return [tabBox({ class: 'tabs' }, ...tabs.map(([k, label]) => h('button', { class: `tab${k === soundTab ? ' on' : ''}`, onclick: () => { soundTab = k; refreshUI(); } }, label))),
      ...(soundTab === 'echo' ? echoPanel() : naturePanel())];
  };

  // --- tools (bottom bar) ---
  // CapCut's main bar (owner 2026-12-08): Media, Text, Audio, Effects, Filters, Adjust, Format; one level of
  // sub-tools each, the most used first. Looks are optional (Media → Looks) and never applied by themselves.
  const TOOLS: Tool[] = [
    { id: 'media', icon: 'scenes', label: ui('ed.media'), options: [
      { id: 'add', icon: 'plus', label: ui('ed.add'), panel: () => bgPicker(null) },
      { id: 'change', icon: 'replace', label: ui('ed.change'), panel: () => bgPicker(sceneAtPlayhead()) },
      { id: 'overlay', icon: 'layers', label: ui('ov.overlay'), panel: () => ovPicker(null) },
      { id: 'layout', icon: 'layout', label: ui('ed.arrange'), panel: arrangePanel },
      { id: 'transition', icon: 'transition', label: ui('ed.transition'), panel: transitionPanel },
      { id: 'styles', icon: 'mood', label: ui('ed.looks'), panel: looksPanel },
    ] },
    { id: 'text', icon: 'text', label: ui('ed.text'), options: [
      { id: 'add-text', icon: 'plus', label: ui('ov.add-text'), panel: () => ovTextPanel(null) },
      { id: 'mode', icon: 'mode', label: ui('ed.text-mode'), panel: modePanel },
      { id: 'text-effect', icon: 'effects', label: ui('ed.text-effect'), panel: effectPanel },
      { id: 'colours', icon: 'colours', label: ui('ed.colours'), panel: () => {
        const parts: [keyof TextColors, string, string][] = [['ar', ui('ed.ayah'), 'Ayah'], ['en', ui('ed.translation'), 'Translation'], ['title', ui('ed.surah-name'), 'Surah name']];
        const cur = parts.find((x) => x[0] === colourKey)!;
        return [
          tag(h('div', { class: 'tabs' }, ...parts.map(([k, label]) => h('button', { class: `tab${k === colourKey ? ' on' : ''}`, onclick: () => { colourKey = k; picking = null; refreshUI(); } },
            h('span', { class: 'dot', style: `background:${project.colors[k]};margin-inline-end:6px;vertical-align:-3px` }), label))),
          { k: 'tabs', items: parts.map(([k, label]) => ({ label, on: k === colourKey, dot: project.colors[k] })), pick: (i) => { colourKey = parts[i][0]; picking = null; refreshUI(); } }),
          ...colourPanel(cur[0], cur[2])(),
        ];
      } },
      { id: 'highlight', icon: 'highlight', label: ui('ed.highlight'), panel: highlightPanel },
      { id: 'tajweed', icon: 'colours', label: ui('ed.tajweed'), panel: () => [tajweedRow(), tajweedLegend(), note(ui('ed.tajweed-note'))] },
      { id: 'size', icon: 'size', label: ui('ed.size-place'), panel: placePanel },
      { id: 'translation', icon: 'translation', label: ui('ed.translation'), panel: translationPanel },
    ] },
    { id: 'audio', icon: 'audio', label: ui('ed.audio'), options: [
      { id: 'reciter', icon: 'mic', label: ui('ed.reciter'), panel: reciterPanel },
      { id: 'silences', icon: 'silence', label: ui('ed.remove-silences'), action: () => removeSilences() },
      { id: 'pause', icon: 'gap', label: ui('ed.pauses'), panel: () => [
        row(ui('ed.between-all-ayat'), chips<string>(PAUSES.map((x) => ({ value: String(x), label: x ? `+${x} s` : ui('ed.natural') })), () => String(project.pause), (v) => { project.pause = Number(v); arrange(); })),
        note(ui('ed.for-one-ayah-tap-its-audio-in-the-timeli')),
        row(ui('ed.between-ayat'), chips<GapText>([{ value: 'hold', label: ui('ed.keep-the-ayah') }, { value: 'clear', label: ui('ed.clear') }], () => project.gap, (v) => { project.gap = v; arrange(); })),
        note(ui('ed.what-the-text-does-in-the-pause-between-'))] },
      { id: 'tail', icon: 'gap', label: ui('ed.tail'), panel: () => [
        row(ui('ed.tight-bar'), onOff(() => !!project.tightStart, (v) => { setTightStart(v); arrange(); changed(); })),
        ...tailPanel()] },
      { id: 'echo', icon: 'audio', label: ui('ed.sound'), panel: soundPanel },
      { id: 'reset', icon: 'reset', label: ui('ed.reset-audio'), disabled: () => !hasAudioEdits(), action: resetAudio },
    ] },
    { id: 'effects', icon: 'sparkle', label: ui('ed.effects'), options: [
      { id: 'applied', icon: 'effects', label: ui('ed.applied'), panel: appliedPanel },
      { id: 'touches', icon: 'sparkle', label: ui('ed.add'), panel: touchesPanel },
    ] },
    { id: 'filters', icon: 'colours', label: ui('ed.filters'), options: [
      { id: 'grade', icon: 'colours', label: ui('ed.grade'), panel: filterPanel },
    ] },
    { id: 'adjust', icon: 'darken', label: ui('ed.adjust'), options: [
      { id: 'darken', icon: 'darken', label: ui('ed.darken'), panel: adjustPanel },
    ] },
    { id: 'layout', icon: 'layout', label: ui('ed.format'), options: [
      { id: 'format', icon: 'full', label: ui('ed.format'), panel: formatRow },
      { id: 'title', icon: 'text', label: ui('ed.names'), panel: () => [
        row(ui('ed.place'), chips<TitlePos>([{ value: 'top', label: ui('ed.top') }, { value: 'below', label: ui('ed.below-the-ayah') }, { value: 'bottom', label: ui('ed.bottom') }],
          () => project.titlePos, (v) => { project.titlePos = v; rebuild(); })),
        row(ui('ed.size'), chips<TitleSize>([{ value: 's', label: ui('ed.small') }, { value: 'm', label: ui('ed.medium') }, { value: 'l', label: ui('ed.large') }],
          () => project.titleSize, (v) => { project.titleSize = v; rebuild(); })),
        row(ui('ed.surah-name'), chips<'show' | 'hide'>([{ value: 'show', label: ui('ed.show') }, { value: 'hide', label: ui('ed.hide') }],
          () => (project.surahName ? 'show' : 'hide'), (v) => { project.surahName = v === 'show'; rebuild(); })),
        note(ui('ed.the-reference-e-g-al-fatiha-1-1-always-s')),
        row(ui('ed.reciter-name'), onOff(() => project.credit, (v) => { project.credit = v; rebuild(); changed(); }))] },
      { id: 'watermark', icon: 'watermark', label: ui('ed.watermark'), panel: watermarkPanel },
      { id: 'cover', icon: 'card', label: ui('ed.cover'), panel: coverPanel },
      { id: 'dedication', icon: 'card', label: ui('ed.dedication'), panel: dedicationField },
      { id: 'series', icon: 'scenes', label: ui('ed.series'), panel: seriesField },
    ] },
  ];

  // --- moved by touch: the selected layer's actions (keyframes) ---
  function selectLayer(l: Layer | null) {
    layerSel = l;
    selection = null;
    tool = null;
    option = null;
    if (l && !moveHinted) { moveHinted = true; toast(ui('mv.hint')); }
    refreshUI();
    dirty = true;
  }
  const keyTimes = (l: Layer) => (project.motion?.[l]?.anim ? project.motion[l]!.keys.map((k) => k.t) : []);
  function layerOptions(l: Layer): Opt[] {
    const tr = project.motion?.[l];
    const on = keyIndex(tr, t) >= 0;
    const ks = keyTimes(l);
    const seek = (x: number | undefined) => { if (x === undefined) return; pause(); t = x; spine.reveal(x); dirty = true; refreshUI(); };
    const setTrack = (next: typeof tr) => {
      const m = { ...project.motion, [l]: next };
      if (!next) delete m[l];
      project.motion = Object.keys(m).length ? m : undefined;
      changed();
    };
    return [
      { id: 'key', icon: 'keyframe', label: ui(on ? 'mv.key-remove' : 'mv.key-add'), action: () => setTrack(on && tr ? removeKey(tr, t) : addKey(tr, t)) },
      { id: 'key-prev', icon: 'prev', label: ui('mv.key-prev'), disabled: () => !ks.some((x) => x < t - 0.05), action: () => seek([...ks].reverse().find((x) => x < t - 0.05)) },
      { id: 'key-next', icon: 'next', label: ui('mv.key-next'), disabled: () => !ks.some((x) => x > t + 0.05), action: () => seek(ks.find((x) => x > t + 0.05)) },
      { id: 'mv-reset', icon: 'reset', label: ui('ed.reset'), disabled: () => !tr, action: () => setTrack(undefined) },
    ];
  }
  let shownOnKey = false; // the keyframe button follows the playhead

  // --- overlays (CapCut's Overlay / Text): the user's own pictures, videos and words on their own track ---
  const overlayById = (id: string) => project.overlays?.find((o) => o.id === id) ?? null;
  const selectedOverlay = () => (selection?.kind === 'item' && selection.lane === 'ov' ? overlayById(selection.id) : null);
  function overlaysChanged() {
    void loadOverlayMedia(project.overlays).then(() => { if (!alive) return; ovVersion++; dirty = true; spine.invalidate(); });
  }
  function shiftKeys(o: Overlay, d: number) {
    if (o.track?.anim && d) o.track = { anim: true, keys: o.track.keys.map((k) => ({ ...k, t: Math.max(0, Math.round((k.t + d) * 1000) / 1000) })) };
  }
  /** A new overlay at the playhead (3 s, or to the reel's end), selected so it can be placed at once. */
  function addOverlay(o: Omit<Overlay, 'id' | 'from' | 'to'>) {
    if (!tl || exporting) return;
    const list = project.overlays ?? [];
    if (list.length >= MAX_OVERLAYS) { toast(ui('ov.full', { n: MAX_OVERLAYS })); return; }
    const from = Math.min(t, Math.max(0, tl.duration - MIN_OVERLAY));
    const ov: Overlay = { ...o, id: overlayId(), from, to: Math.min(tl.duration, from + 3) };
    project.overlays = [...list, ov];
    overlaysChanged();
    select({ kind: 'item', lane: 'ov', id: ov.id });
    changed();
  }
  function ovPicker(replace: Overlay | null): Node[] {
    return picker.panel({
      intro: ui(replace ? 'ov.replace-intro' : 'ov.pick-intro'),
      current: replace?.media ?? null,
      multiple: false,
      pick: (id) => {
        if (exporting || !alive) return;
        if (!replace) return addOverlay({ kind: 'media', media: id });
        replace.media = id; delete replace.in;
        overlaysChanged(); changed();
      },
    });
  }
  /** The user's own words: one line, ≤ TEXT_MAX letters, drawn in the interface font (never the Quran's). */
  function ovTextPanel(edit: Overlay | null): Node[] {
    const input = h('input', { class: 'text-input', type: 'text', maxLength: TEXT_MAX, value: edit?.text ?? '', placeholder: ui('ov.text-ph'), 'aria-label': ui('ov.text') }) as HTMLInputElement;
    const go = () => {
      const v = input.value.replace(/\s+/g, ' ').trim().slice(0, TEXT_MAX);
      if (!v || exporting) return;
      if (edit) { edit.text = v; changed(); openOption(null); } else { option = null; addOverlay({ kind: 'text', text: v, box: true }); }
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    setTimeout(() => input.focus(), 60);
    return [input, chipBox({ class: 'chips' }, h('button', { class: 'chip on', onclick: go }, ui(edit ? 'common.done' : 'ov.add-text'))), note(ui('ov.text-note'))];
  }
  function overlayOptions(id: string): Opt[] {
    const o = overlayById(id);
    if (!o) return [];
    const on = keyIndex(o.track, t) >= 0;
    const ks = o.track?.anim ? o.track.keys.map((k) => k.t) : [];
    const seek = (x: number | undefined) => { if (x === undefined) return; pause(); t = x; spine.reveal(x); dirty = true; refreshUI(); };
    const list = () => project.overlays ?? [];
    const remove = () => { project.overlays = list().filter((x) => x !== o); if (!project.overlays.length) project.overlays = undefined; overlaysChanged(); select(null); changed(); };
    const opts: Opt[] = [];
    if (o.kind === 'text') {
      opts.push({ id: 'ov-edit', icon: 'text', label: ui('ov.edit'), panel: () => ovTextPanel(o) });
      opts.push({ id: 'ov-style', icon: 'colours', label: ui('ed.colours'), panel: () => [
        h('div', { class: 'swatches' }, ...COLOURS.map((c) => h('button', { class: `swatch${(o.color ?? '#ffffff').toLowerCase() === c.toLowerCase() ? ' on' : ''}`, style: `background:${c}`, 'aria-label': c,
          onclick: () => { o.color = c; changed(); } }))),
        row(ui('ov.plate'), onOff(() => !!o.box, (v) => { if (v) o.box = true; else delete o.box; })),
      ] });
    } else {
      opts.push({ id: 'ov-replace', icon: 'replace', label: ui('ed.replace'), panel: () => ovPicker(o) });
    }
    opts.push(
      { id: 'ov-look', icon: 'darken', label: ui('ov.look'), panel: () => [
        ...amountSlider(ui('ov.opacity'), () => o.op ?? 1, (v) => { o.op = Math.max(0.1, Math.round(v * 100) / 100); }),
        ...amountSlider(ui('ov.fade'), () => (o.fade ?? 0) / 2, (v) => { o.fade = Math.round(v * 200) / 100; }, (v) => `${(v * 2).toFixed(1)} s`),
      ] },
      { id: 'key', icon: 'keyframe', label: ui(on ? 'mv.key-remove' : 'mv.key-add'), disabled: () => t < o.from || t > o.to,
        action: () => { o.track = on && o.track ? removeKey(o.track, t) : addKey(o.track, t); changed(); } },
      { id: 'key-prev', icon: 'prev', label: ui('mv.key-prev'), disabled: () => !ks.some((x) => x < t - 0.05), action: () => seek([...ks].reverse().find((x) => x < t - 0.05)) },
      { id: 'key-next', icon: 'next', label: ui('mv.key-next'), disabled: () => !ks.some((x) => x > t + 0.05), action: () => seek(ks.find((x) => x > t + 0.05)) },
      { id: 'ov-split', icon: 'split', label: ui('ed.split'), disabled: () => t < o.from + MIN_OVERLAY || t > o.to - MIN_OVERLAY || list().length >= MAX_OVERLAYS, action: () => {
        const b: Overlay = { ...o, id: overlayId(), from: t, track: o.track ? { anim: o.track.anim, keys: o.track.keys.map((k) => ({ ...k })) } : undefined };
        if (o.kind === 'media') b.in = (o.in ?? 0) + (t - o.from); // the clip carries on from the frame at the playhead
        o.to = t;
        const l = list(); l.splice(l.indexOf(o) + 1, 0, b);
        overlaysChanged(); changed();
      } },
      { id: 'ov-copy', icon: 'copy', label: ui('ov.duplicate'), disabled: () => list().length >= MAX_OVERLAYS, action: () => {
        const len = o.to - o.from;
        const from = Math.min(o.to, Math.max(0, (tl?.duration ?? o.to) - len));
        const c: Overlay = { ...o, id: overlayId(), from, to: from + len, track: o.track ? { anim: o.track.anim, keys: o.track.keys.map((k) => ({ ...k })) } : undefined };
        shiftKeys(c, from - o.from);
        project.overlays = [...list(), c];
        overlaysChanged(); select({ kind: 'item', lane: 'ov', id: c.id }); changed();
      } },
      { id: 'ov-order', icon: 'right', label: ui('ed.order'), disabled: () => list().length < 2, panel: () => {
        const l = list(), i = l.indexOf(o);
        const move = (j: number) => { l.splice(i, 1); l.splice(j, 0, o); changed(); };
        return [chipBox({ class: 'chips' },
          h('button', { class: 'chip', disabled: i >= l.length - 1, onclick: () => move(l.length - 1) }, ui('ov.front')),
          h('button', { class: 'chip', disabled: i === 0, onclick: () => move(0) }, ui('ov.back'))),
          note(ui('ov.order-note'))];
      } },
      ...styleOpts(o.kind === 'text' ? 'ovText' : 'ovMedia', () => ({ ...pickKeys(o, OV_STYLE), s: o.track ? poseAt(o.track, Math.min(o.to, Math.max(o.from, t))).s : 1 }),
        (v) => {
          const { s: sc, ...rest } = v as Partial<Overlay> & { s?: number };
          for (const k of OV_STYLE) delete o[k];
          Object.assign(o, rest);
          if (typeof sc === 'number') { const p = poseAt(o.track, t); o.track = placed(o.track, t, { ...p, s: sc }); }
        }),
      { id: 'ov-delete', icon: 'trash', label: ui('ed.delete'), action: remove },
    );
    return opts;
  }
  /** The timeline's extra tracks: the Quran text (timing from the words, never moved: rule 8) and the overlays,
   *  in rows so two never overlap. */
  /** A label the interface font can draw: the letters of the words (the Quran's marks and the ayah number
   *  glyph left out; only a label on the timeline, the reel itself draws the text untouched, rule 1). */
  const plainLabel = (x: string) => x.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\uE000-\uF8FF\u06F0-\u06F9\u0660-\u0669]/g, '').replace(/\s+/g, ' ').trim();
  function dropSpan(x: Touch) {
    if (!project.touchSpans?.[x]) return;
    delete project.touchSpans[x];
    if (!Object.keys(project.touchSpans).length) project.touchSpans = undefined;
  }
  /** An effect's time; covering the whole reel = no span of its own. */
  function setSpan(x: Touch, a: number, b: number) {
    const d = tl?.duration ?? b;
    a = Math.max(0, a); b = Math.min(d, Math.max(a + MIN_SPAN, b));
    if (a < 0.05 && b > d - 0.05) return dropSpan(x);
    project.touchSpans = { ...project.touchSpans, [x]: [Math.round(a * 1000) / 1000, Math.round(b * 1000) / 1000] };
  }
  function effectOptions(x: Touch): Opt[] {
    const sp = () => project.touchSpans?.[x];
    return [
      { id: 'fx-here', icon: 'split', label: ui('efx.from-here'), disabled: () => !tl || t > (sp()?.[1] ?? tl.duration) - MIN_SPAN,
        action: () => { setSpan(x, t, sp()?.[1] ?? tl!.duration); changed(); } },
      { id: 'fx-until', icon: 'split', label: ui('efx.until-here'), disabled: () => !tl || t < (sp()?.[0] ?? 0) + MIN_SPAN,
        action: () => { setSpan(x, sp()?.[0] ?? 0, t); changed(); } },
      { id: 'fx-whole', icon: 'full', label: ui('efx.whole'), disabled: () => !sp(), action: () => { dropSpan(x); changed(); } },
      { id: 'fx-delete', icon: 'trash', label: ui('ed.delete'), action: () => { project.touches = project.touches.filter((y) => y !== x); dropSpan(x); select(null); changed(); } },
    ];
  }
  // --- Copy style / Paste style (CapCut): a scene's look onto another scene, a text's look onto another
  //     text; kept on this device, so it also pastes into another reel. Never timing or content. ---
  const SCENE_STYLE = ['b', 'blur', 'c', 's', 'w', 'kb', 'grade', 'ga', 'whole'] as const;
  const OV_STYLE = ['color', 'box', 'op', 'fade'] as const;
  type StyleKind = 'scene' | 'ovText' | 'ovMedia';
  function pickKeys<T extends object, K extends keyof T>(o: T, keys: readonly K[]): Partial<T> {
    const out: Partial<T> = {};
    for (const k of keys) if (o[k] !== undefined) out[k] = o[k];
    return out;
  }
  const copied = (): { k: StyleKind; v: Record<string, unknown> } | null => {
    try { const x = JSON.parse(localStorage.getItem('studioStyle') ?? 'null'); return x && typeof x.k === 'string' && x.v && typeof x.v === 'object' ? x : null; } catch { return null; }
  };
  function styleOpts(k: StyleKind, get: () => Record<string, unknown>, put: (v: Record<string, unknown>) => void): Opt[] {
    return [
      { id: 'style-copy', icon: 'copy', label: ui('cs.copy'), action: () => {
        try { localStorage.setItem('studioStyle', JSON.stringify({ k, v: get() })); } catch { /* storage full: nothing kept */ }
        toast(ui('cs.copied'));
      } },
      { id: 'style-paste', icon: 'colours', label: ui('cs.paste'), disabled: () => copied()?.k !== k, action: () => {
        const c = copied();
        if (!c || c.k !== k || exporting) return;
        put(sanitizeStyle(k, c.v));
        if (k === 'scene') scenesChanged();
        changed();
      } },
    ];
  }
  /** What is pasted is checked again like a stored draft (it came from storage). */
  function sanitizeStyle(k: StyleKind, v: Record<string, unknown>): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    const num = (x: unknown, lo: number, hi: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : undefined);
    if (k === 'scene') {
      for (const key of ['b', 'c', 's', 'w'] as const) { const x = num(v[key], -1, 1); if (x !== undefined) out[key] = x; }
      for (const key of ['blur', 'ga'] as const) { const x = num(v[key], 0, 1); if (x !== undefined) out[key] = x; }
      if (typeof v.kb === 'boolean') out.kb = v.kb;
      if (v.whole === true) out.whole = true;
      if (typeof v.grade === 'string' && v.grade in GRADES) out.grade = v.grade;
    } else {
      if (k === 'ovText' && typeof v.color === 'string' && /^#[0-9a-f]{6}$/i.test(v.color)) out.color = v.color;
      if (k === 'ovText' && v.box === true) out.box = true;
      const op = num(v.op, 0.1, 1), fade = num(v.fade, 0, 2), sc = num(v.s, k === 'ovText' ? 0.35 : 0.15, k === 'ovText' ? 3 : 2.2);
      if (op !== undefined) out.op = op;
      if (fade !== undefined) out.fade = fade;
      if (sc !== undefined) out.s = sc;
    }
    return out;
  }
  const ovThumb = (id: string) => { const b = backgroundById(id); return 'thumb' in b ? b.thumb : undefined; };
  function lanes(): Lane[] {
    if (!tl) return [];
    const out: Lane[] = [{ id: 'text', items: tl.ayat.flatMap((a, ai) => a.events.filter((e) => e.end > e.start).map((e, ei) => ({
      id: `${ai}:${ei}`, from: e.start, to: e.end, label: plainLabel(a.words.slice(e.first, e.last + 1).join(' ')), color: '#3b4a63', readonly: true,
    }))) }];
    const rows: LaneItem[][] = [];
    for (const o of project.overlays ?? []) {
      const it: LaneItem = o.kind === 'media'
        ? { id: o.id, from: o.from, to: o.to, label: backgroundById(o.media!).label || ui('ov.overlay'), color: '#a06a2c', thumb: ovThumb(o.media!) }
        : { id: o.id, from: o.from, to: o.to, label: o.text ?? '', color: '#8a6d1f' };
      const r = rows.find((x) => x.every((y) => y.to <= it.from + 1e-3 || y.from >= it.to - 1e-3));
      if (r) r.push(it); else rows.push([it]);
    }
    for (const r of rows) out.push({ id: 'ov', items: r });
    // Effects as blocks (CapCut's effect track): one row each, the whole reel unless trimmed.
    for (const x of project.touches ?? []) {
      const sp = project.touchSpans?.[x] ?? [0, tl.duration];
      out.push({ id: 'fx', items: [{ id: x, from: sp[0], to: Math.min(sp[1], tl.duration), label: ui(`touch.${x}` as 'touch.ripple'), color: '#5b4a9e' }] });
    }
    return out;
  }
  let moveHinted = false; // the how-to toast, once per visit

  /** A selected scene's brightness and blur, and for a video its start and fit (one panel). */
  function sceneAdjust(i: number): Node[] {
    const entry = tl?.scenes[i]?.entry ?? i;
    const clipOf = () => { const c = fitClips(); return (c[entry] ??= { in: 0, fit: 'loop' }); };
    const cur = project.clips?.[entry];
    const slider = (label: string, min: number, get: () => number, put: (v: number) => void, fmt: (v: number) => string): Node[] => {
      const out = valSpan({ class: 'clip-time' }, fmt(get()));
      const el = rng({ class: 'clip-slider', type: 'range', min: String(min), max: '1', step: '0.01', value: String(get()), 'aria-label': label });
      const apply = (done: boolean) => { if (exporting) return; const v = Number(el.value); out.textContent = fmt(v); put(v); dirty = true; if (done) changed(false); };
      el.addEventListener('input', () => apply(false));
      el.addEventListener('change', () => apply(true));
      return [row(label, out), el];
    };
    const signed = (v: number) => (Math.abs(v) < 0.005 ? '0' : `${v > 0 ? '+' : '−'}${Math.round(Math.abs(v) * 100)}`);
    const nodes: Node[] = [
      row(ui('ed.frame'), chips<string>([{ value: 'fill', label: ui('ed.frame-fill') }, { value: 'whole', label: ui('ed.frame-whole') }],
        () => (project.clips?.[entry]?.whole ? 'whole' : 'fill'),
        (v) => { if (exporting) return; setWhole(fitClips(), entry, v === 'whole'); dirty = true; changed(); })),
      ...slider(ui('ed.brightness'), -1, () => cur?.b ?? 0, (v) => { const c = clipOf(); if (Math.abs(v) < 0.005) delete c.b; else c.b = Math.round(v * 100) / 100; }, signed),
      ...slider(ui('ed.blur'), 0, () => cur?.blur ?? 0, (v) => { const c = clipOf(); if (v < 0.005) delete c.blur; else c.blur = Math.round(v * 100) / 100; }, (v) => `${Math.round(v * 100)} %`),
      ...(['c', 's', 'w'] as const).flatMap((k) => slider(ui(({ c: 'adj.contrast', s: 'adj.saturation', w: 'adj.warmth' } as const)[k]), -1,
        () => cur?.[k] ?? project.adjust?.[k] ?? 0, (v) => { const c = clipOf(); if (Math.abs(v) < 0.005) delete c[k]; else c[k] = Math.round(v * 100) / 100; }, signed)),
      ...(backgroundById(project.scenes[entry] ?? '').kind === 'image' ? [row(ui('adj.motion'), onOff(() => (cur?.kb ?? project.kb) !== false, (v) => { clipOf().kb = v; dirty = true; }))] : []),
      note(ui('ed.scene-adjust-note')),
      applyAll(() => { const c = project.clips?.[entry]; return { b: c?.b, blur: c?.blur, c: c?.c, s: c?.s, w: c?.w, kb: c?.kb }; }),
    ];
    if (media[entry]?.video) nodes.push(section(ui('ed.video')), ...videoPanel(i));
    return nodes;
  }

  /** Apply to all (CapCut): copies these settings of the selected scene onto every scene. */
  function applyAll(pick: () => Partial<Clip>): Node {
    return chipBox({ class: 'chips' }, h('button', { class: 'chip', onclick: () => {
      if (exporting) return;
      const v = pick(), c = fitClips();
      project.scenes.forEach((_, k) => {
        const x = (c[k] ??= { in: 0, fit: 'loop' });
        for (const [key, val] of Object.entries(v) as [keyof Clip, unknown][]) {
          if (val === undefined) delete x[key]; else (x as unknown as Record<string, unknown>)[key] = val;
        }
      });
      dirty = true; changed(); toast(ui('ed.applied-all'));
    } }, icon('check', 16), ui('ed.apply-all')));
  }
  /** A selected scene's own filter: Same as the reel first, then the grades, its strength, Apply to all. */
  function sceneFilter(i: number): Node[] {
    const entry = tl?.scenes[i]?.entry ?? i;
    const cur = () => project.clips?.[entry];
    const setG = (g: string | undefined) => {
      if (exporting) return;
      const c = fitClips(), x = (c[entry] ??= { in: 0, fit: 'loop' });
      if (g === undefined) { delete x.grade; delete x.ga; } else x.grade = g;
      dirty = true; changed();
    };
    return [
      h('div', { class: 'tiles compact' },
        tile({ on: !cur()?.grade, label: ui('ed.reel-filter'), art: h('span', { class: `mood-art grade-${project.grade}` }), onclick: () => setG(undefined) }),
        ...(Object.keys(GRADES) as Grade[]).map((g) => tile({
          on: cur()?.grade === g, label: tOr(`grade.${g}`, GRADES[g].label), art: h('span', { class: `mood-art grade-${g}` }), onclick: () => setG(g),
        }))),
      ...(cur()?.grade && cur()!.grade !== 'none' ? amountSlider(ui('ed.grade-amount'), () => cur()?.ga ?? 1, (v) => { const x = fitClips()[entry]; if (x) x.ga = Math.round(v * 100) / 100; dirty = true; }) : []),
      applyAll(() => ({ grade: cur()?.grade, ga: cur()?.ga })),
    ];
  }

  // --- block actions (when a block is selected in the timeline) ---
  function selectionOptions(sel: NonNullable<Selection>): Opt[] {
    if (sel.kind === 'item') return sel.lane === 'ov' ? overlayOptions(sel.id) : sel.lane === 'fx' ? effectOptions(sel.id as Touch) : TOOLS.find((x) => x.id === 'text')!.options;
    const i = sel.index;
    if (sel.kind === 'scene') {
      const count = tl?.scenes.length ?? 1;
      return [
        { id: 'split', icon: 'split', label: ui('ed.split'), action: () => splitScene(i) },
        { id: 'length', icon: 'gap', label: ui('ed.length'), disabled: () => count < 2, panel: () => sceneTune(i) },
        { id: 'replace', icon: 'replace', label: ui('ed.replace'), panel: () => bgPicker(i) },
        { id: 'adjust', icon: 'darken', label: ui('ed.adjust'), panel: () => sceneAdjust(i) },
        { id: 'scene-filter', icon: 'colours', label: ui('ed.filters'), panel: () => sceneFilter(i) },
        ...styleOpts('scene', () => { const c = project.clips?.[tl?.scenes[i]?.entry ?? i]; return c ? pickKeys(c, SCENE_STYLE) : {}; },
          (v) => { const e = tl?.scenes[i]?.entry ?? i, c = fitClips(), x = (c[e] ??= { in: 0, fit: 'loop' }); for (const k of SCENE_STYLE) delete x[k]; Object.assign(x, v); }),
        { id: 'order', icon: 'right', label: ui('ed.order'), disabled: () => count < 2, panel: () => [
          chipBox({ class: 'chips' },
            h('button', { class: 'chip', disabled: i === 0, onclick: () => moveScene(i, i - 1) }, icon('left', 16), ui('ed.move-left')),
            h('button', { class: 'chip', disabled: i >= count - 1, onclick: () => moveScene(i, i + 1) }, ui('ed.move-right'), icon('right', 16))),
          note(ui('ed.order-note'))] },
        { id: 'delete', icon: 'trash', label: ui('ed.delete'), disabled: () => count < 2, action: () => removeScene(i) },
      ];
    }
    const out: Opt[] = [
      { id: 'tune', icon: 'gap', label: ui('ed.fine-tune'), disabled: () => !base, panel: () => audioTune(i) },
      { id: 'silence', icon: 'silence', label: ui('ed.trim-silence'), action: () => removeSilences(i) },
    ];
    out.push({ id: 'audio-reset', icon: 'reset', label: ui('ed.reset'), disabled: () => project.gaps[ayahNo(i)] === undefined && project.trims[ayahNo(i)] === undefined,
      action: () => { delete project.gaps[ayahNo(i)]; delete project.trims[ayahNo(i)]; arrange(); changed(); } });
    const last = i === (tl?.ayat.length ?? 1) - 1;
    if (i === 0 && from > 1 && to - from + 1 < MAX_AYAT) out.push({ id: 'add-prev', icon: 'plus', label: ui('ed.addAyah', { ref: `${n}:${from - 1}` }), action: () => goRange(from - 1, to) });
    if (last && to < s.ayahs && to - from + 1 < MAX_AYAT) out.push({ id: 'add-next', icon: 'plus', label: ui('ed.addAyah', { ref: `${n}:${to + 1}` }), action: () => goRange(from, to + 1) });
    if ((i === 0 || last) && to > from) out.push({ id: 'remove', icon: 'trash', label: ui('ed.removeAyah', { ref: `${n}:${ayahNo(i)}` }), action: () => (i === 0 ? goRange(from + 1, to) : goRange(from, to - 1)) });
    return out;
  }

  // --- bars and panels ---
  let tool: Tool | null = null; // its options are in the bottom bar
  let option: Opt | null = null; // its panel is open
  let selection: Selection = null;
  const panelTitle = h('h2', {});
  // Reset (CapCut-style): every panel can put its own settings back to the plain reel's.
  const RESETS: Record<string, () => void> = (() => {
    const D = newProject(project.surah, project.from, project.to, project.reciterId);
    const amt = (k: 'dark' | 'grade' | 'grain' | 'vignette') => { if (project.amounts) delete project.amounts[k]; };
    return {
      mode: () => { project.textMode = D.textMode; project.wordsPerStep = D.wordsPerStep; project.learn = false; },
      'text-effect': () => { project.textEffect = D.textEffect; },
      colours: () => { project.colors = { ...D.colors }; },
      highlight: () => { project.highlight = false; project.colors.hl = D.colors.hl; },
      tajweed: () => { project.tajweed = false; },
      size: () => { project.arSize = undefined; project.textSize = D.textSize; project.textPos = D.textPos; if (project.motion) delete project.motion.text; },
      translation: () => { project.showTranslation = D.showTranslation; project.translationMode = D.translationMode; project.enFont = D.enFont; if (project.motion) delete project.motion.en; },
      layout: () => { project.sceneMode = D.sceneMode; project.sceneSnap = D.sceneSnap; setSlowmo(1); if (project.motion) delete project.motion.bg; },
      transition: () => { project.transition = D.transition; },
      touches: () => { project.touches = []; project.touchSpans = undefined; project.grain = false; project.vignette = false; amt('grain'); amt('vignette'); setCinema(false); },
      grade: () => { project.grade = 'none'; amt('grade'); },
      darken: () => { project.scrim = D.scrim; amt('dark'); project.adjust = undefined; },
      format: () => setFormat('9:16'),
      title: () => { project.titlePos = D.titlePos; project.titleSize = D.titleSize; project.surahName = true; project.credit = false; if (project.motion) delete project.motion.title; },
    };
  })();
  const panelReset = h('button', { class: 'chip sheet-reset', hidden: true, onclick: () => {
    if (exporting || !option || !RESETS[option.id]) return;
    RESETS[option.id]();
    rebuild(); changed(); refreshUI();
  } }, ui('ed.reset'));
  const panelBody = h('div', { class: 'sheet-body panel' });
  // While a panel covers the timeline, a thin scrubber above it still moves the playhead, so a change
  // can be checked at any moment of the reel without closing the panel.
  const panelScrub = h('input', { class: 'panel-scrub', type: 'range', min: '0', max: '1', step: '0.01', value: '0', 'aria-label': ui('ed.scrub') });
  panelScrub.addEventListener('input', () => {
    if (!tl || exporting) return;
    if (playing) pause();
    t = Math.min(tl.duration, Math.max(0, Number(panelScrub.value)));
    spine.reveal(t);
    dirty = true;
  });
  const panel = h('section', { class: 'sheet', hidden: true },
    panelScrub,
    h('div', { class: 'sheet-head' }, panelTitle, panelReset,
      h('button', { class: 'icon-btn sheet-close', 'aria-label': ui('common.done'), onclick: () => { picking = null; openOption(null); } }, icon('check'))),
    panelBody);
  const bar = h('nav', { class: 'toolbar', 'aria-label': ui('ed.tools') });

  const iconOf = (o: Opt) => (typeof o.icon === 'function' ? o.icon() : icon(o.icon));
  /** What the tool bar shows now, for the page's bar and the phone's (studioBars.ts). */
  type BarItem = { label: string; icon?: string; pic?: () => Node; sel?: boolean; off?: boolean; on(): void };
  let barNow: { back: BarItem | null; items: BarItem[]; key: string } = { back: null, items: [], key: '' };
  const itemOf = (o: Opt): BarItem => ({ label: o.label, icon: typeof o.icon === 'function' ? undefined : o.icon, pic: typeof o.icon === 'function' ? o.icon : undefined,
    sel: o.toggle ? o.toggle.get() : option?.id === o.id, off: o.disabled?.() ?? false, on: () => runOption(o) });
  function barButton(o: Opt, onclick: () => void) {
    const on = o.toggle ? o.toggle.get() : option?.id === o.id;
    return h('button', {
      class: `tool${on ? ' on' : ''}${o.toggle ? ' toggle-tool' : ''}`, disabled: o.disabled?.() ?? false, onclick,
      'aria-pressed': o.toggle ? String(on) : undefined,
    }, h('span', { class: 'tool-icon' }, iconOf(o)), h('span', {}, o.label));
  }
  function runOption(o: Opt) {
    if (exporting) return;
    if (o.toggle) {
      o.toggle.set(!o.toggle.get());
      changed();
    } else if (o.action) {
      o.action();
      refreshUI();
    } else openOption(o);
  }
  function openTool(x: Tool | null) {
    tool = x;
    if (x) savePref('lastTool', x.id); // a draft reopens on the tool used last
    selection = null;
    layerSel = null;
    option = null;
    // A tool with a single panel opens it straight away (Reciter, Mood).
    if (x && x.options.length === 1 && x.options[0].panel) option = x.options[0];
    refreshUI();
  }
  function openOption(o: Opt | null) {
    option = o;
    if (!o && tool && tool.options.length === 1) tool = null;
    refreshUI();
  }
  function select(sel: Selection) {
    selection = sel;
    layerSel = null;
    tool = null;
    option = null;
    refreshUI();
  }
  const back = (label: string, onclick: () => void) =>
    h('button', { class: 'tool back', 'aria-label': ui('common.back'), onclick }, h('span', { class: 'tool-icon' }, icon('back')), h('span', {}, label));
  function refreshUI() {
    // Bottom bar: a moved layer's or a selected block's actions, a tool's options, or the tools.
    if (layerSel) {
      shownOnKey = keyIndex(project.motion?.[layerSel], t) >= 0;
      const label = ui(({ text: 'mv.text', en: 'ed.translation', title: 'ed.surah-name', bg: 'mv.bg' } as const)[layerSel]), opts = layerOptions(layerSel);
      barNow = { back: { label, on: () => selectLayer(null) }, items: opts.map(itemOf), key: `l:${layerSel}` };
      bar.replaceChildren(back(label, () => selectLayer(null)), ...opts.map((o) => barButton(o, () => runOption(o))));
    } else if (selection) {
      const ov = selection.kind === 'item' && selection.lane === 'ov' ? overlayById(selection.id) : null;
      if (ov) shownOnKey = keyIndex(ov.track, t) >= 0;
      const label = selection.kind === 'scene' ? ui('ed.scene') : selection.kind === 'audio' ? ui('ed.audio') : ov ? ui(ov.kind === 'text' ? 'ov.text' : 'ov.overlay')
        : selection.kind === 'item' && selection.lane === 'fx' ? ui(`touch.${selection.id}` as 'touch.ripple') : ui('ed.text');
      const opts = selectionOptions(selection);
      barNow = { back: { label, on: () => select(null) }, items: opts.map(itemOf), key: `s:${selection.kind}` };
      bar.replaceChildren(back(label, () => select(null)), ...opts.map((o) => barButton(o, () => runOption(o))));
    } else if (tool) {
      const x = tool;
      barNow = { back: { label: x.label, on: () => openTool(null) }, items: x.options.map(itemOf), key: `t:${x.id}` };
      bar.replaceChildren(back(tool.label, () => openTool(null)), ...tool.options.map((o) => barButton(o, () => runOption(o))));
    } else {
      barNow = { back: null, items: TOOLS.map((x) => ({ label: x.label, icon: x.icon, on: () => openTool(x) })), key: 'tools' };
      bar.replaceChildren(...TOOLS.map((x) => h('button', { class: 'tool', onclick: () => openTool(x) },
        h('span', { class: 'tool-icon' }, icon(x.icon)), h('span', {}, x.label))));
    }
    // Panel: slides up over the timeline and bar (the preview keeps its size).
    const content = option?.panel?.();
    panel.hidden = !content;
    if (content && tl) { panelScrub.max = String(tl.duration); panelScrub.value = String(t); }
    studio.classList.toggle('panel-open', !!content);
    panelReset.hidden = !option || !RESETS[option.id];
    panelTitle.textContent = option ? (option.id.startsWith('c-') ? ui('ed.colourOf', { what: option.label }) : option.label) : '';
    // Keep the same nodes in place (a focused search box would lose the phone keyboard).
    const next = content ?? [];
    studio.classList.toggle('npanel', nat.panel(content ?? null));
    if (import.meta.env.DEV && option) ((globalThis as { __stPanel?: Record<string, string> }).__stPanel ??= {})[option.id] = content ? whyNot(content) || 'ok' : 'none';
    if (import.meta.env.DEV) (globalThis as { __stPanelModel?: unknown }).__stPanelModel = content && panelNow(content);
    if (next.length !== panelBody.childNodes.length || next.some((x, i) => panelBody.childNodes[i] !== x)) panelBody.replaceChildren(...next);
    canvas.classList.toggle('picking', !!picking);
    spine.invalidate();
    nat.bars();
  }

  /** Show an effect: play from the start of the text on screen (or the first). */
  function previewText() {
    if (!tl || playing) return;
    const evs = tl.ayat.flatMap((a) => a.events.filter((e) => e.start < a.end));
    const ev = evs.find((e) => t >= e.start && t < e.end) ?? evs.find((e) => e.start >= t) ?? evs[0];
    if (!ev) return;
    t = Math.max(0, ev.start - 0.05);
    spine.reveal(t);
    void play();
  }
  /** Show a transition: play across the nearest scene change. */
  function previewTransition() {
    if (!tl || playing || tl.scenes.length < 2) return;
    const cuts = tl.scenes.slice(1).map((x) => x.start);
    const c = cuts.reduce((a, b) => (Math.abs(b - t) < Math.abs(a - t) ? b : a));
    t = Math.max(0, c - 1.5);
    spine.reveal(t);
    void play();
  }

  const spine = createSpine({
    timeline: () => tl,
    plan: () => plan,
    time: () => t,
    playing: () => playing,
    scenes: () => project.scenes,
    transition: () => project.transition,
    snap: () => project.sceneSnap,
    selection: () => selection,
    select: (sel) => { if (!exporting) select(sel); },
    onScrubStart: () => pause(),
    seek: (x) => { t = x; dirty = true; },
    resizeScenes,
    moveScene: (a, b) => { if (!exporting) moveScene(a, b); },
    addScene: () => { if (!exporting) { tool = TOOLS.find((x) => x.id === 'media')!; selection = null; option = tool.options.find((o) => o.id === 'add')!; refreshUI(); } },
    audioTrim,
    trimAudio: (i, hd, tlv) => { if (!exporting) trimAudio(i, hd, tlv); },
    setGap: (i, g) => { if (!exporting) setGap(i, g); },
    tail: () => project.tail ?? 0,
    setTail: (v) => { if (!exporting) setTail(v); },
    keys: () => (layerSel ? keyTimes(layerSel) : selectedOverlay()?.track?.anim ? selectedOverlay()!.track!.keys.map((k) => k.t)
      : option?.id === 'watermark' ? project.mark?.anim?.keys.map((k) => k.t) ?? [] : []),
    lanes: () => lanes(),
    setItem: (lane, id, a, b) => {
      if (lane === 'fx' && !exporting && tl) { setSpan(id as Touch, a, b); changed(); return; }
      const o = lane === 'ov' && !exporting ? overlayById(id) : null;
      if (!o) return;
      if (Math.abs((b - a) - (o.to - o.from)) < 1e-3) shiftKeys(o, a - o.from); // moved whole: its keyframes go with it
      o.from = Math.max(0, a); o.to = Math.max(o.from + MIN_OVERLAY, b);
      changed();
    },
  });

  // Move and scale by touch on the preview (text block or background), keyframed when the layer has keys.
  const touch = attachTouch({
    canvas,
    project: () => project,
    time: () => t,
    info: () => drawn,
    enabled: () => !!tl && !exporting && !picking && !studio.classList.contains('watching') && !studio.classList.contains('premiere'),
    layer: (): TouchLayer | null => layerSel ?? (selectedOverlay() ? `ov:${selectedOverlay()!.id}` : null),
    select: (l) => { if (l?.startsWith('ov:')) select({ kind: 'item', lane: 'ov', id: l.slice(3) }); else selectLayer(l as Layer | null); },
    overlayPlaced: (id, p) => { const o = overlayById(id); if (o) o.track = placed(o.track, t, p); },
    onStart: () => { if (playing) pause(); },
    live: () => { dirty = true; spine.refresh(); },
    done: () => changed(),
    hint: () => toast(ui('mv.bg-zoom')),
    markMove: (x, top, live) => {
      const m = project.mark;
      if (!m || exporting) return;
      const wasTop = m.pos === 'tl' || m.pos === 'tr';
      markPlaced(m, t, { x: Math.round(x * 1000) / 1000 }); // an animated mark gets a keyframe here
      m.pos = top ? (x < 0.5 ? 'tl' : 'tr') : x < 0.34 ? 'bl' : x > 0.66 ? 'br' : 'bc';
      saveMark(m);
      if (top !== wasTop) rebuild(); // the mark's strip moved: the text area changes
      dirty = true;
      if (!live) changed(option?.id === 'watermark'); // refresh the panel's place chips
    },
    wmMove: (x, live) => {
      if (exporting) return;
      if (Math.abs(x - 0.5) < 0.02) delete project.wmX; else project.wmX = Math.round(x * 1000) / 1000;
      dirty = true;
      if (!live) changed();
    },
  });

  // Eyedropper: a tap on the preview takes the colour under the finger.
  canvas.addEventListener('pointerdown', (e) => {
    if (!picking) return;
    const r = canvas.getBoundingClientRect();
    const x = Math.round(((e.clientX - r.left) / r.width) * canvas.width), y = Math.round(((e.clientY - r.top) / r.height) * canvas.height);
    const [R, G, B] = pctx.getImageData(x, y, 1, 1).data;
    project.colors[picking] = `#${[R, G, B].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
    picking = null;
    changed();
  });

  // Quality menu (top bar) and export page.
  const qualityLabel = h('span', {}, quality === 1280 ? '720P' : '1080P');
  const qualityMenu = h('div', { class: 'quality-menu', hidden: true });
  const drawQualityMenu = () => qualityMenu.replaceChildren(
    ...([[1920, '1080P', ui('ed.q1080')], [1280, '720P', ui('ed.q720')]] as const).map(([q, l, d]) =>
      h('button', { class: `menu-item${quality === q ? ' on' : ''}`, onclick: () => { quality = q; setExportQuality(q); qualityLabel.textContent = l; qualityMenu.hidden = true; nat.bars(); } },
        h('b', {}, l), h('span', { class: 'muted small' }, d))),
    h('button', { class: 'menu-item', onclick: () => { qualityMenu.hidden = true; openDebugPanel(); } }, h('b', {}, ui('list.deviceCheck')), h('span', { class: 'muted small' }, ui('ed.deviceCheckSub'))),
    // The new Studio drawn by the phone, or back to the classic one (test builds: if the native one misbehaves).
    ...(hasPlugin('Studio') ? [h('button', { class: 'menu-item', onclick: () => { setFeature('nativeStudio', !feature('nativeStudio')); location.reload(); } },
      h('b', {}, ui(feature('nativeStudio') ? 'ed.useClassic' : 'ed.useNative')), h('span', { class: 'muted small' }, ui('ed.studioSwitchSub')))] : []));
  const qualityBtn = h('button', { class: 'quality', onclick: () => { drawQualityMenu(); qualityMenu.hidden = !qualityMenu.hidden; } }, qualityLabel, icon('down', 16));
  const exportBtn = h('button', { class: 'primary brand-btn export-open', onclick: () => exportTapped() }, ui('ed.export'));
  // Premiere: the first Export of a version plays the whole reel full screen from the start, then
  // Export renders it (or Keep editing goes back). Once seen unchanged, Export goes straight on.
  let premiered = '';
  const premiereTitle = h('p', { class: 'premiere-title' }, ui('ed.premiere'));
  const premiereBar = h('div', { class: 'premiere-bar' },
    premiereTitle,
    h('div', { class: 'premiere-actions' },
      h('button', { class: 'chip', onclick: () => endPremiere() }, ui('ed.keep-editing')),
      h('button', { class: 'primary brand-btn', onclick: () => { premiered = JSON.stringify(project); endPremiere(); void doExport(); } }, ui('ed.export'))));
  function exportTapped() {
    if (exportBtn.disabled) return;
    if (premiered === JSON.stringify(project)) return void doExport();
    void startPremiere(ui('ed.premiere'));
  }
  async function startPremiere(title: string) {
    if (!audio || !tl || !mediaReady) return toast(ui('ed.stillLoading'));
    pause();
    t = 0;
    premiereTitle.textContent = title;
    studio.classList.add('premiere');
    await play();
    if (!playing || ac?.state !== 'running') { pause(); return; } // no sound allowed yet: the bar stays, Play starts it
    watch(true);
  }
  function endPremiere() {
    studio.classList.remove('premiere');
    pause();
  }
  const exportPathLabel = h('p', { class: 'muted small' });
  const progressBar = lanternProgress(); // a lantern filling with light (docs/light.md, L5)
  const progressText = h('div', { class: 'export-pct' }, '0%');
  const cancelBtn = h('button', { class: 'chip', onclick: () => exporting?.abort() }, ui('common.cancel'));
  const progressRow = h('div', { class: 'export-progress' }, progressBar.el, progressText, note(ui('ed.keep-this-screen-open-while-the-video-is')), exportPathLabel, cancelBtn);
  const result = h('div', { class: 'export-result', hidden: true });
  const shareExtras = h('div', { class: 'share-extras' }); // trust line + caption, ready while the video is made
  const overlay = h('div', { class: 'export-overlay', hidden: true }, progressRow, result, shareExtras);

  const topAyat = h('button', { class: 'chip top-ayat', 'aria-label': ui('create.pick'), onclick: () => {
    if (exporting) return;
    setReelLook(lookOf(project));
    void import('./ayahPicker').then((m) => m.openAyahPicker(n, true, from, to));
  } }, uiRef(s, from, to), icon('down', 14));
  const studio = h('div', { class: 'studio' },
    h('header', { class: 'studio-top' },
      h('div', { class: 'top-left' },
        h('a', { class: 'ctl', href: `#/s/${n}/${from}`, 'aria-label': ui('ed.close') }, icon('close')),
        // Other ayat (this look and footage kept) and the drafts: what the Create sheet used to offer.
        topAyat,
        h('a', { class: 'ctl', href: '#/drafts', 'aria-label': ui('create.drafts'), title: ui('create.drafts') }, icon('film'))),
      h('div', { class: 'top-right' }, qualityBtn, exportBtn, qualityMenu)),
    h('div', { class: 'studio-stage' }, stage),
    h('div', { class: 'transport' }, timeLabel, h('div', { class: 'play-group' }, restartBtn, playBtn), h('div', { class: 'ctl-group' }, undoBtn, redoBtn, fullBtn)),
    h('div', { class: 'studio-bottom' }, spine.el, bar, panel),
    premiereBar,
    overlay);
  root.querySelector(':scope > .studio-shell')?.remove(); // the frame main.ts showed while loading
  root.append(studio);
  built = true;
  // A new reel opens as the full studio, ready to play (owner request 2026-11-19, no quick-reel step):
  // the ayah, its recitation and a nature video from Pixabay already in place (src/data/starter.ts).
  let firstReel = false; // the first reel on this device: it plays by itself once ready
  let starterWanted = false; // this reel gets a fresh nature clip
  if (draft) tool = TOOLS.find((x) => x.id === readPref('lastTool')) ?? null;
  else {
    let keepLook = false;
    try { keepLook = sessionStorage.getItem('reelKeepLook') === '1'; sessionStorage.removeItem('reelKeepLook'); } catch { /* private window */ }
    try { sessionStorage.removeItem('reelFresh'); } catch { /* private window */ }
    const tplVibe = template?.look.startsWith('vibe:') ? VIBES.find((v) => `vibe:${v.id}` === template!.look) : undefined;
    const tplStyle = template?.look.startsWith('style:') ? STYLES.find((x) => `style:${x.id}` === template!.look) : undefined;
    if (template) {
      // Opened from a shared reel: its look (when it was one of ours).
      savePref('studioSeen', '1');
      if (tplVibe) applyVibe(project, tplVibe);
      else if (tplStyle) applyStyle(project, tplStyle);
      fitClips();
    } else if (!keepLook) { // "Make another like this" / other ayat keep the look and footage as they were
      if (!readPref('studioSeen')) {
        savePref('studioSeen', '1');
        firstReel = true;
      }
      // Plain start (owner 2026-12-08): no vibe and no downloaded clip by itself; the user adds media.
    }
  }
  if (starterWanted) {
    const id = await takeStarter().catch(() => null);
    if (id) useStarter(id);
    else {
      // None ready yet (first use, or offline): the look's own background shows meanwhile, and the
      // clip takes its place when it arrives, unless the scenes were changed in the meantime.
      const was = JSON.stringify(project.scenes);
      void waitStarter().then((x) => {
        if (!x || !alive || JSON.stringify(project.scenes) !== was) return;
        useStarter(x);
        showPoster();
        void loadScenes();
        rebuild();
        if (hIndex === 0) history[0] = JSON.stringify(project);
      });
    }
  }
  history[0] = JSON.stringify(project);
  showPoster();
  refreshUI();

  // The encoder check can hold the page for a second on a phone, so it runs only at Export; a device
  // already known to have no export path shows it at once.
  if (knownPath() === null) {
    exportBtn.disabled = true;
    exportBtn.title = ui('ed.noExport');
  }

  // --- preview sizing ---
  // One canvas pixel per screen pixel (phones are often 2.6–3.5×), so the text is as sharp as the
  // screen allows; never more than the 1080 px of the export.
  // A page pinch-zoomed by the browser magnifies the canvas too: count that zoom in.
  const resize = () => {
    const zoom = Math.max(1, window.visualViewport?.scale ?? 1);
    setFrame(project.format);
    const w = Math.min(W, Math.round(canvas.getBoundingClientRect().width * (devicePixelRatio || 1) * zoom * previewScale)) || 540;
    canvas.width = w;
    canvas.height = Math.round((w * H) / W);
    pctx.setTransform(w / W, 0, 0, w / W, 0, 0);
    dirty = true;
  };

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  fitStage();

  // --- the preview drawn by the phone (Android 12+, feature nativeStudio): the native export's own renderer over
  // the stage, the recitation playing on the phone. The web canvas still draws whenever the phone cannot (a feature
  // not ported yet: `unsupported`), and while a layer is being moved or a dialog covers the stage.
  /** A native Studio part that failed (today's Studio takes over): to the crash reports, so the first phone runs show it. */
  const reportNative = (part: string, why: unknown) => {
    console.warn(`native studio ${part}`, why);
    void import('../errors').then((m) => m.sentry()).then((S) => S?.captureMessage(`native studio ${part}: ${String(why)}`, { level: 'warning', tags: { studio: part } })).catch(() => {});
  };
  let nprev: import('../native/studio/studioNative').NativePreview | null = null;
  let ntl: import('../native/studio/studioNative').NativeTimeline | null = null;
  let nativeOk = false, nativePlaying = false, nAnchorT = 0, nAnchorAt = 0, nSyncTimer = 0, nSeekT = -1, nRect = '';
  void import('../native/studio/studioNative').then(async ({ NativePreview }) => {
    if (!(await NativePreview.available()) || !alive) return;
    nprev = new NativePreview(() => canvas.getBoundingClientRect());
    nprev.onTime = (x, on) => { if (nativePlaying) { nAnchorT = x; nAnchorAt = performance.now(); if (!on) nativePlaying = false; } };
    nprev.onEnded = () => { if (nativePlaying) { nAnchorT = tl?.duration ?? nAnchorT; pause(); } };
    nprev.onFail = (why) => { nativeOk = false; nprev?.show(false); reportNative('preview', why); };
    nat.sync = syncNative;
    syncNative();
    // The timeline too (StudioTimeline.java): drawn by the phone, moving on the preview's clock while it plays.
    const { NativeTimeline } = await import('../native/studio/studioNative');
    if (!alive) return;
    ntl = new NativeTimeline(() => (spine.el.querySelector('canvas') ?? spine.el).getBoundingClientRect(), () => nativePlaying);
    ntl.onFail = (why) => { reportNative('timeline', why); ntl?.close(); ntl = null; spine.mirrorTo(null); };
    spine.mirrorTo(ntl.mirror);
  });
  function syncNative() {
    if (!nprev) return;
    clearTimeout(nSyncTimer);
    nSyncTimer = window.setTimeout(() => {
      if (!nprev || !alive || !tl || !mediaReady || !audio || exporting) return;
      void import('../native/studio/reelSpec').then(({ unsupported }) => {
        if (!nprev || !tl || !audio) return;
        if (unsupported(project, tl).length) { nativeOk = false; nprev.show(false); return; }
        void nprev.update(project, tl, media, audio).then(() => { nativeOk = true; nSeekT = -1; dirty = true; });
      });
    }, 120);
  }
  /** Whether the phone shows the picture this frame (else the web canvas draws it). */
  /** A dialog the user sees over the Studio (a kept screen's dialog, hidden with its screen, does not count: emulator
   *  run 428, the phone's bars and timeline never showed). */
  function dialogOver() {
    return [...document.querySelectorAll('dialog[open]')].some((d) => !d.closest('.screen-kept, [hidden]') && (d.checkVisibility?.() ?? true));
  }
  function nativeShows() {
    return !!nprev && nativeOk && !exporting && overlay.hidden && !layerSel && !selectedOverlay() && !touch.guides()
      && !dialogOver() && !studio.classList.contains('premiere');
  }
  /** The open panel as the phone draws it (studioPanel.ts), or null when a part of it has no model yet. */
  function panelNow(content: Node[]): import('../native/studio/studioPanel').PanelModel | null {
    const body = panelModels(content);
    if (!body || !option) return null;
    const o = option;
    return {
      key: o.id, title: panelTitle.textContent ?? '', h: Math.round(panel.getBoundingClientRect().height) || 320,
      resetLabel: ui('ed.reset'), doneLabel: ui('common.done'),
      reset: RESETS[o.id] ? () => { if (exporting || !RESETS[o.id]) return; RESETS[o.id](); rebuild(); changed(); refreshUI(); } : null,
      done: () => { picking = null; openOption(null); },
      scrub: tl ? { v: t, max: tl.duration, set: (x) => { if (!tl || exporting) return; if (playing) pause(); t = Math.min(tl.duration, Math.max(0, x)); spine.reveal(t); dirty = true; refreshUI(); } } : null,
      body,
    };
  }
  // --- the bars drawn by the phone (same switch as the preview): top bar, transport and tool bar as kit trees from the
  // editor's state (src/native/studio/studioBars.ts). The page's bars keep their place unseen; panels, the quality
  // menu and the export page are still the page's, and the phone's tool bar steps aside under them.
  let nbars: import('../native/studio/studioBars').StudioBars | null = null;
  let barsWatch: MutationObserver | null = null;
  if (feature('nativeStudio')) void import('../native/studio/studioBars').then(({ studioBars }) => {
    if (!alive) return;
    const box = (k: 'top' | 'transport' | 'tools') => studio.querySelector(k === 'top' ? '.studio-top' : k === 'transport' ? '.transport' : '.toolbar')?.getBoundingClientRect() ?? null;
    const up = (k: 'top' | 'transport' | 'tools') => {
      if (!overlay.hidden || studio.classList.contains('premiere') || studio.classList.contains('watching') || dialogOver()) return false;
      if (k === 'transport') return true;
      return !studio.classList.contains('full') && (k === 'top' || !studio.classList.contains('panel-open'));
    };
    nbars = studioBars(box, up, (why) => {
      reportNative('bars', why);
      nbars?.stop(); nbars = null; barsWatch?.disconnect();
      studio.classList.remove('nbars');
    });
    if (!nbars) return;
    studio.classList.add('nbars');
    barsWatch = new MutationObserver(() => nbars?.place());
    barsWatch.observe(studio, { attributes: true, attributeFilter: ['class'] });
    for (const el of [overlay]) barsWatch.observe(el, { attributes: true, attributeFilter: ['hidden'] });
    let queued = false;
    nat.bars = () => {
      if (queued || !nbars) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        if (!nbars) return;
        nbars.top({
          close: { label: ui('ed.close'), icon: 'close', on: () => { location.hash = `#/s/${n}/${from}`; } },
          ayah: { label: ui('create.pick'), text: uiRef(s, from, to), on: () => topAyat.click() },
          drafts: { label: ui('create.drafts'), icon: 'film', on: () => { location.hash = '#/drafts'; } },
          quality: { label: qualityLabel.textContent ?? '', text: qualityLabel.textContent ?? '', on: () => qualityBtn.click() },
          exp: { label: ui('ed.export'), text: ui('ed.export'), off: exportBtn.disabled, on: () => exportTapped() },
        });
        nbars.transport({
          time: timeLabel.textContent ?? '',
          restart: { label: ui('ed.restart'), icon: 'restart', on: () => restart() },
          play: { label: ui(playing ? 'ed.pause' : 'ed.play'), icon: playing ? 'pause' : 'play', on: () => (playing ? pause() : void play()) },
          undo: { label: ui('ed.undo'), icon: 'undo', off: undoBtn.disabled, on: () => undo() },
          redo: { label: ui('ed.redo'), icon: 'redo', off: redoBtn.disabled, on: () => redo() },
          full: { label: ui('ed.fullScreen'), icon: studio.classList.contains('full') ? 'unfull' : 'full', on: () => setFull(!studio.classList.contains('full')) },
        });
        nbars.tools(barNow);
      });
    };
    nat.bars();
    // Panels: drawn by the phone when every part of the open panel has a model (studioPanel.ts); else the page's sheet.
    void import('../native/studio/studioPanel').then(({ nativePanel }) => {
      if (!alive || !nbars) return;
      const sheetBox = () => panel.getBoundingClientRect();
      const np = nativePanel(() => Math.max(0, innerHeight - sheetBox().bottom), () => !panel.hidden && overlay.hidden && !studio.classList.contains('premiere') && !studio.classList.contains('full'), (why) => {
        reportNative('panel', why);
        np?.stop(); nat.panel = () => false; studio.classList.remove('npanel');
      });
      if (!np) return;
      barsWatch?.observe(panel, { attributes: true, attributeFilter: ['hidden'] });
      nat.panel = (content) => {
        const m = content ? panelNow(content) : null;
        np.set(m);
        return !!m;
      };
      refreshUI();
    });
  });
  window.visualViewport?.addEventListener('resize', resize);

  // --- loading ---
  const setStatus = (msg: string) => {
    status.textContent = msg;
    status.hidden = !msg;
  };

  /** Apply the pacing (pause between ayat, cards) to the loaded recitation, then rebuild the text. */
  function arrange() {
    if (!base) return;
    const pc = pacing(project); // includes this reel's own pauses (gaps) and text holds
    const was = playing; // keep watching while editing
    pause();
    plan = arrangeReel(base.plan, pc);
    // Steady loudness + soft edges, the same for preview and export (polishAudio).
    // Echo (the reciter's own voice in a room; nothing added, rule 3) before the polish.
    // Then a nature sound, if picked, quietly underneath (after the polish, so the voice sets the level).
    voice = polishAudio(addEcho(plan.pieces!.some((x) => x.from !== x.at) || pc.pause || pc.intro || pc.outro || pc.tail || pc.gaps.some(Boolean) ? arrangeAudio(base.audio, plan.pieces!, plan.duration) : base.audio, project.echo));
    audio = addAmbience(voice, project.ambience);
    spine.setAudio(voice); // the waveform shows the recitation, not the nature sound
    rebuild();
    if (was) void play();
  }

  /** The preview takes the reel's format (also after undo / redo). */
  function fitStage() {
    const f = project.format ?? '9:16';
    if (f === shownFormat) return;
    shownFormat = f;
    const [fw, fh] = FORMATS[f];
    stage.style.setProperty('--fr', String(fh / fw));
    stage.style.aspectRatio = `${fw} / ${fh}`;
    resize();
  }
  function rebuild() {
    fitStage();
    nat.sync();
    if (!plan) return;
    const trId = project.translation ?? currentTranslation();
    if (englishBy.has(trId)) english = englishBy.get(trId)!;
    else {
      // Another translation (picked, or restored by undo): load it, then lay the text out again.
      void surahTranslation(n, trId).then((all) => { englishBy.set(trId, all.slice(from - 1, to)); if (alive) rebuild(); }, () => toast(ui('tr.failed')));
    }
    const info = translationInfo(trId);
    tl = buildTimeline(measure, {
      translation: { credit: info.translator, dir: info.dir },
      surah: s, reciter: reciterById(project.reciterId), plan, arabic, english,
      meanings, mode: mode(), wordsPerStep: project.wordsPerStep, translationMode: project.translationMode,
      style: frameStyle(project), sceneMode: project.sceneMode, sceneCount: project.scenes.length, sceneLengths: project.sceneLengths,
    });
    const src = voice ?? audio;
    if (src) {
      // Only Cinematic uses the breath; a new recitation is measured once the studio is idle, not while it opens.
      const known = knownBreath(src);
      if (known) tl.breath = known;
      else if (project.cinema) idle(() => { if (!alive || (voice ?? audio) !== src) return; const b = breathOf(src); if (tl) tl.breath = b; dirty = true; });
    }
    if (project.tajweed) {
      if (tajweedData) tl.ayat.forEach((a, i) => { a.tajweed = tajweedData![i]; });
      else ensureTajweed();
    }
    spine.invalidate();
    if (t > tl.duration) t = 0;
    // A reel opens showing itself (front-end review G3): at 0 s the Cinematic opening is still black and the ayah
    // has not come in yet, so the paused playhead is parked once just after the first words appear.
    if (!parked && t === 0) {
      parked = true;
      const ev = tl.ayat[0]?.events[0];
      if (ev) { t = Math.min(Math.max(ev.start + 0.9, OPEN + 0.2), Math.max(ev.start, ev.end - 0.05), tl.duration); spine.reveal(t); parkedAt = t; }
    }
    if (selection?.kind === 'scene' && selection.index >= tl.scenes.length) selection = null;
    dirty = true;
  }

  // Tajweed colours: the ranges for these ayat, loaded the first time they are switched on.
  let tajweedData: (AyahTajweed | null)[] | null = null;
  let tajweedLoading = false;
  function ensureTajweed() {
    if (tajweedData || tajweedLoading) return;
    tajweedLoading = true;
    surahTajweed(n).then((all) => {
      tajweedData = all.slice(from - 1, to).map(parseTajweed);
      if (alive) rebuild();
    }, () => { tajweedLoading = false; toast(ui('ed.tajweed-failed')); });
  }

  // Recitation per reciter (kept while the editor is open, so switching back is instant).
  const reels = new Map<number, Promise<Reel>>();
  /** Ayat the reciter joins in one breath are never cut apart (owner request 2026-11-02): a selection that
   *  ends inside one breath takes in the next ayah, once per range — taking it out again is kept. */
  function keepBreath(plan: ReelPlan): boolean {
    const j = plan.joins;
    if (!j || exporting) return false;
    const key = `joinKept:${n}:${from}-${to}`;
    try { if (sessionStorage.getItem(key)) return false; } catch { return false; }
    if (!j[j.length - 1] || to >= s.ayahs || to - from + 1 >= MAX_AYAT) return false;
    try { sessionStorage.setItem(key, '1'); } catch { /* private window */ }
    toast(ui('ed.joined', { ref: `${n}:${to + 1}` }));
    goRange(from, to + 1);
    return true;
  }

  let audioReq = 0;
  let retried = false, audioFailed = false;
  const retryAudio = () => { if (audioFailed && alive) { audioFailed = false; retried = false; void loadAudio(); } };
  window.addEventListener('online', retryAudio);
  async function loadAudio() {
    const req = ++audioReq;
    audioFailed = false;
    pause();
    const r = reciterById(project.reciterId);
    // Drop the previous reel so its audio can never go out under this reciter's credit.
    plan = null;
    audio = null;
    voice = null;
    spine.setAudio(null);
    base = null;
    tl = null;
    setStatus(ui('ed.loadingRecitation'));
    syncText = ui('ed.loadingTimings');
    try {
      if (!reels.has(r.id)) {
        const p = loadReel(r, n, from, arabic, wordMap, (msg) => { if (req === audioReq) setStatus(msg); });
        p.catch(() => reels.delete(r.id));
        reels.set(r.id, p);
        // Decoded audio is large: keep only the two most recent reciters.
        while (reels.size > 2) reels.delete(reels.keys().next().value!);
      }
      const reel = await reels.get(r.id)!;
      if (req !== audioReq || !alive) return;
      // Where the voice really starts (the start can be trimmed to MIN_LEAD before it).
      if (reel.plan.onset === undefined) reel.plan.onset = voiceOnset(reel.audio.getChannelData(0), reel.audio.sampleRate, reel.plan.ayat[0].start);
      if (!reel.plan.joins) reel.plan.joins = breathJoins(reel.plan, reel.audio.getChannelData(0), reel.audio.sampleRate, s.ayahs);
      base = reel;
      if (keepBreath(reel.plan)) return;
      syncText = base.plan.wordTimed
        ? ui('ed.wordSynced')
        : ui(base.plan.source === 'everyayah' ? 'ed.noTimingsEveryayah' : base.plan.source === 'mp3quran' ? 'ed.noTimingsMp3quran' : 'ed.noTimings');
      arrange();
      refreshUI();
      setStatus(mediaReady ? '' : ui('ed.loadingBackground'));
    } catch (e) {
      if (req !== audioReq) return;
      if (e instanceof UncheckedRange) {
        // This reciter's recording is not verified for these ayat (joined or unchecked): use the default.
        unchecked.add(r.id);
        project.reciterId = DEFAULT_RECITER;
        toast(ui('ed.reciter-unchecked', { name: r.short }));
        changed();
        return loadAudio();
      }
      // A stalled connection often answers a fresh request at once (owner report 2026-12-08: leaving and reopening
      // the Studio loaded it): try once more by itself, then again whenever the phone comes back online.
      if (!retried) { retried = true; return loadAudio(); }
      setStatus(navigator.onLine
        ? ui('ed.audioFailed', { msg: errMsg(e) })
        // Reels opened before keep their recitation on the device; this one was not downloaded yet.
        : ui('ed.offlineAudio'));
      audioFailed = true;
    }
  }

  // Decoded media per scene entry; an entry keeps its media when the list changes around it.
  let bgReq = 0;
  async function loadScenes() {
    const req = ++bgReq;
    const pool = [...media];
    const next = await Promise.all(project.scenes.map((id) => {
      const b = backgroundById(id); // a deleted library item resolves to a plain colour
      const k = pool.findIndex((m) => m.bg === b);
      if (k >= 0) return pool.splice(k, 1)[0];
      return loadBackground(b).catch((e) => {
        toast(ui('ed.bgFailed', { msg: e instanceof Error ? e.message : String(e) }));
        return { bg: backgroundById('charcoal') } as BackgroundMedia;
      });
    }));
    if (req !== bgReq || !alive) {
      for (const m of next) if (!media.includes(m)) disposeMedia(m);
      return;
    }
    for (const m of media) if (!next.includes(m)) disposeMedia(m);
    media = next;
    mediaVersion++;
    mediaReady = true;
    if (tl) setStatus('');
    dirty = true;
    nat.sync();
  }

  // Fonts must be ready before text is measured for layout (never waited on for long: the recitation must not wait).
  await Promise.race([new Promise((ok) => setTimeout(ok, 4000)), Promise.all([
    document.fonts.load('80px "UthmanicHafs"', arabic[0]),
    document.fonts.load('54px "AmiriQuran"', s.ar),
    document.fonts.load('40px Nunito', 'Aa'),
    document.fonts.load('600 40px "Cormorant Garamond"', 'Aa'),
  ])]).catch(() => {});
  void loadAudio();
  void loadScenes();
  overlaysChanged();

  // --- playback (preview clock = audio clock) ---

  async function play() {
    if (!audio || !tl || !mediaReady || exporting) return;
    if (t >= tl.duration - 0.05) t = 0;
    // Still on the opening frame it was parked on (G3): the first play starts the reel from its beginning.
    if (parkedAt !== null && t === parkedAt) t = 0;
    parkedAt = null;
    // The phone's player needs no AudioContext: a tap on the phone's Play is no gesture for the page, so resume() waited
    // for ever and Play did nothing (emulator runs 451/459).
    if (nprev && nativeOk) {
      // The phone plays the recitation and moves the picture; its clock comes back (onTime).
      nprev.play(t);
      nativePlaying = true; nAnchorT = t; nAnchorAt = performance.now();
      playing = true;
      setPlayIcon();
      return;
    }
    ac ??= new AudioContext();
    await ac.resume();
    src = ac.createBufferSource();
    src.buffer = audio;
    src.connect(ac.destination);
    src.start(0, t);
    startCtx = ac.currentTime;
    startT = t;
    playing = true;
    setPlayIcon();
  }

  /** Back to the first frame (keeps playing if it was). */
  function restart() {
    const was = playing;
    pause();
    t = 0;
    spine.reveal(0);
    dirty = true;
    if (was) void play();
  }

  /** Play a moment around reel time a..b (e.g. a silence just edited), then stop. */
  function playAround(a: number, b: number) {
    if (!tl) return;
    pause();
    t = Math.max(0, a - 1.2);
    stopAt = Math.min(tl.duration, b + 1.2);
    void play();
  }

  function pause() {
    stopAt = 0;
    if (nativePlaying) {
      nativePlaying = false;
      t = Math.min(tl?.duration ?? Infinity, nAnchorT + (performance.now() - nAnchorAt) / 1000);
      nprev?.pause();
      nprev?.seek(t);
    }
    if (src) {
      src.onended = null;
      try { src.stop(); } catch { /* already stopped */ }
      src.disconnect();
      src = null;
    }
    if (playing && ac && src) t = startT + ac.currentTime - startCtx;
    playing = false;
    setPlayIcon();
    dirty = true;
  }


  let raf = 0;
  let preparedKey = '';
  // Slow phones: while playing, the preview drops to a lower resolution when frames come too slowly
  // (≥ 22 ms apart on average, i.e. under ~45 fps; target 60); paused, it is sharp again. The export is never affected.
  function setPreviewScale(k: number) {
    if (k === previewScale) return;
    previewScale = k;
    trialReset(); trialMean[0] = trialMean[1] = 0;
    resize();
  }
  // The first plays on a phone try the graphics chip and Canvas 2D in turn (each for 40 frames or 1.5 s,
  // the first 3 frames left out) and keep the smoother way for this phone (gpu.ts). The picture is the
  // same either way. A change of preview size starts the trial again (it would skew the comparison).
  let trialSide = 0, trialFrom = 0, trialFrames = 0, trialLast = 0;
  const trialMean = [0, 0];
  function trialReset() { trialSide = 0; trialFrom = 0; trialFrames = 0; trialLast = 0; }
  function gpuTrialStep(now: number) {
    if (gpuPicked()) return;
    if (!playing) { gpuTrial(null); trialReset(); return; }
    gpuTrial(trialSide === 0); // 0: graphics chip, 1: Canvas 2D
    if (!trialFrom) trialFrom = now;
    if (trialLast && ++trialFrames > 3) trialMean[trialSide] += now - trialLast;
    trialLast = now;
    const counted = trialFrames - 3;
    if (counted >= 37 || (counted >= 5 && now - trialFrom > 1500)) {
      trialMean[trialSide] /= counted;
      if (trialSide === 1) {
        gpuTrial(null);
        gpuPick(!(trialMean[1] < trialMean[0] * 0.92)); // the graphics chip unless Canvas 2D is clearly smoother here
      }
      trialSide++; trialFrom = 0; trialFrames = 0; trialLast = 0;
    }
  }
  function pacePlayback(now: number) {
    gpuTrialStep(now);
    if (!playing) { lastFrameAt = 0; gapCount = 0; frameGap = 0; if (previewScale !== 1) setPreviewScale(1); return; }
    if (previewScale !== playScale && gapCount === 0) setPreviewScale(playScale);
    if (lastFrameAt) {
      frameGap = frameGap ? frameGap * 0.92 + (now - lastFrameAt) * 0.08 : now - lastFrameAt;
      // Under ~45 fps over 30 frames, or clearly slow (< 12 fps) after 5: a smaller picture (60 fps target).
      // Counting frames alone took 15 s to react on a very slow phone.
      if (((++gapCount > 30 && frameGap > 22) || (gapCount > 5 && frameGap > 80)) && playScale > 0.5) {
        playScale = playScale > 0.75 ? 0.75 : 0.5;
        try { localStorage.setItem('studioPlayScale', String(playScale)); } catch { /* ignore */ }
        setPreviewScale(playScale);
        gapCount = 1;
        frameGap = 0;
      } else if (!cap30 && playScale <= 0.5 && gapCount > 30 && frameGap > 22) {
        cap30 = true; // already at the smallest preview and still under ~45 fps: a steady 30 (this visit)
      } else if (!cap30 && gapCount > 120 && frameGap < 15 && playScale < 1) { // smooth with room to spare: sharper again
        playScale = playScale < 0.75 ? 0.75 : 1;
        try { localStorage.setItem('studioPlayScale', String(playScale)); } catch { /* ignore */ }
        setPreviewScale(playScale);
        gapCount = 1;
        frameGap = 0;
      }
    } else gapCount = 0;
    lastFrameAt = now;
  }
  function frame(now = performance.now()) {
    raf = requestAnimationFrame(frame);
    if (exporting || !tl || !mediaReady) return;
    pacePlayback(now);
    if (firstReel && audio) { firstReel = false; void startPremiere(ui('ed.first-reel')); }
    if (playing && nativePlaying) {
      t = Math.min(tl.duration, nAnchorT + (now - nAnchorAt) / 1000);
      if (stopAt && t >= stopAt) pause();
      dirty = true;
    } else if (playing && ac) {
      t = startT + ac.currentTime - startCtx;
      if (t >= tl.duration) {
        pause();
        t = tl.duration;
      } else if (stopAt && t >= stopAt) pause();
      dirty = true;
    }
    // Fetch the video frames for t (two during a transition); they are drawn on the next tick.
    // Only when the picture can change: a paused preview stays idle (no redraw every frame).
    const key = `${t}|${mediaVersion}|${JSON.stringify(tl.scenes.map((x) => [x.start, x.entry]))}|${JSON.stringify(project.clips)}|${project.slowmo}|${ovVersion}`;
    if (playing || (key !== preparedKey && !media.some((m) => m.video?.isBusy))) {
      preparedKey = key;
      void prepareScenes(sceneSpans(tl.scenes, project.transition), t, media, project.clips, true, project.slowmo ?? 1)?.then((ch) => { if (ch) dirty = true; });
      void prepareOverlays(project.overlays, t, true)?.then((ch) => { if (ch) dirty = true; });
    }
    spine.frame();
    if (ntl) ntl.place(!studio.classList.contains('panel-open') && !studio.classList.contains('full') && overlay.hidden && !studio.classList.contains('premiere') && !dialogOver());
    // The phone's preview steps aside at once under the export page or a dialog (run 428: it stayed over the result page).
    if (nprev && !nativeShows()) nprev.show(false);
    if (!dirty) return;
    // A phone that cannot keep 60 fps even at the smallest preview plays a steady 30 instead of an
    // uneven 35–50 (each frame the same length looks smoother than more frames at uneven times).
    if (playing && cap30 && now - lastDrawAt < 30) return;
    lastDrawAt = now;
    dirty = false;
    const onPhone = nativeShows();
    if (nprev) {
      const r = canvas.getBoundingClientRect(), key = `${r.left}|${r.top}|${r.width}|${r.height}`;
      if (key !== nRect) { nRect = key; nprev.place(onPhone); } else nprev.show(onPhone);
      if (onPhone && !nativePlaying && t !== nSeekT) { nSeekT = t; nprev.seek(t); }
    }
    if (!onPhone) render(pctx, t, project, tl, media, drawn);
    firstFrameShown();
    if (mediaReady && audio) perfEditor();
    const guides = touch.guides();
    if (guides) drawGuides(pctx, guides.centred);
    if (layerSel && !studio.classList.contains('watching')) drawSelection(pctx, layerSel, drawn);
    if (layerSel && (keyIndex(project.motion?.[layerSel], t) >= 0) !== shownOnKey) refreshUI();
    const sov = selectedOverlay();
    if (sov && !studio.classList.contains('watching')) {
      if (t >= sov.from && t <= sov.to) drawSelection(pctx, `ov:${sov.id}`, drawn);
      if ((keyIndex(sov.track, t) >= 0) !== shownOnKey) refreshUI();
    }
    if (option?.id === 'watermark' && project.mark) { // the watermark's keyframe button follows the playhead
      const kb = studio.querySelector<HTMLElement>('.mk-key'), on = markKeyAt(project.mark, t) >= 0;
      if (kb && kb.classList.contains('on') !== on) { kb.classList.toggle('on', on); kb.textContent = ui(on ? 'mv.key-remove' : 'mv.key-add'); }
    }
    const tt = `${clock(t)} / ${clock(tl.duration)}`;
    if (timeLabel.textContent !== tt) { timeLabel.textContent = tt; nat.bars(); }
    if (!panel.hidden) {
      panelScrub.max = String(tl.duration);
      if (document.activeElement !== panelScrub) panelScrub.value = String(t);
    }
  }
  raf = requestAnimationFrame(frame);

  // --- export ---
  let resultUrl = '';
  /** Creators of the stock media in this reel (Pixabay, Pexels), ready to paste into the post's caption. */
  function creditsBlock(): Node | null {
    const seen = new Map<string, Credit>();
    for (const id of project.scenes) {
      const b = backgroundById(id);
      if ((b.kind === 'image' || b.kind === 'video') && b.credit) seen.set(b.credit.url, b.credit);
    }
    if (!seen.size) return null;
    const list = [...seen.values()];
    const text = `Background${list.length > 1 ? 's' : ''}: ${list.map((c) => `${c.author} on ${c.source}`).join(', ')}`;
    return h('div', { class: 'export-credits' },
      h('p', { class: 'small' }, 'Background', list.length > 1 ? 's' : '', ' by ', ...list.flatMap((c, i) => [
        i ? ', ' : '', h('a', { href: c.url, target: '_blank', rel: 'noopener' }, c.author), ` on ${c.source}`])),
      h('button', { class: 'chip', onclick: () => navigator.clipboard?.writeText(text).then(() => toast(ui('ed.creditsCopied')), () => toast(text)) }, ui('ed.copyCredits')));
  }
  /** What the reel promises: the exact text, and timing from the reciter's own words (or none guessed). */
  function trustLine(): Node {
    const r = reciterById(project.reciterId);
    return h('p', { class: 'trust-line' }, icon('check', 16),
      ui(wordTimed() ? 'ed.trust-timed' : 'ed.trust-ayah', { r: reciterCredit(r) }));
  }
  type CaptionLang = 'ar' | 'en' | 'both';
  /** The caption's languages and whether it carries the ayat: remembered on this device. */
  const captionLang = (): CaptionLang => {
    try { const v = localStorage.getItem('captionLang'); if (v === 'ar' || v === 'en' || v === 'both') return v; } catch { /* private window */ }
    return 'both';
  };
  const captionAyat = (): boolean => { try { return localStorage.getItem('captionAyat') !== 'off'; } catch { return true; } };
  const setPref = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private window */ } };
  const CAP_EN = { part: (k: number, of: number) => `Part ${k} of ${of}` };
  /** A caption ready to paste, in Arabic, English or both (the caption's own language, whatever the app's
   *  language): dedication, reference, the ayat themselves (the Arabic exactly as in the reel and/or the
   *  whole-ayah translation; each only when it fits whole: never cut, rule 1), reciter, background
   *  credits, a few calm hashtags and the link. Editable before copying. */
  function captionText(lang: CaptionLang = captionLang(), withAyat = captionAyat()): string {
    const r = reciterById(project.reciterId);
    const range = `${n}:${from}${to > from ? `–${to}` : ''}`;
    const ar = lang !== 'en', en = lang !== 'ar';
    const part = project.series ? { k: project.series.part, n: project.series.of } : null;
    const lines: string[] = [];
    if (project.dedication) lines.push(project.dedication, '');
    if (ar) lines.push(`${s.ar} · ${range}${part ? ` · الجزء ${part.k} من ${part.n}` : ''}`);
    if (en) lines.push(`${s.en} · ${range}${part ? ` · ${CAP_EN.part(part.k, part.n)}` : ''}`);
    if (withAyat) {
      const arText = arabic.join(' ');
      if (ar && arText.length <= 1400) lines.push('', arText);
      const tr = english.map((x, i) => `${x} (${n}:${from + i})`).join('\n');
      const by = translationInfo(project.translation ?? currentTranslation()).translator;
      if (en && tr.length <= 1400) lines.push('', tr, `— ${by}`);
    }
    lines.push('');
    if (ar) lines.push(`بتلاوة ${reciterCredit(r)}`);
    if (en) lines.push(`Recited by ${reciterCredit(r)}`);
    const credits = new Map<string, Credit>();
    for (const id of project.scenes) {
      const b = backgroundById(id);
      if ((b.kind === 'image' || b.kind === 'video') && b.credit) credits.set(b.credit.url, b.credit);
    }
    if (credits.size) {
      const list = [...credits.values()].map((c) => `${c.author} (${c.source})`).join(', ');
      lines.push(`${ar && !en ? 'الخلفية' : 'Background'}: ${list}`);
    }
    const tag = (x: string) => '#' + x.normalize('NFKD').replace(/[^A-Za-z0-9]/g, '');
    // A hashtag of the surah's name (the name only, not Quran text): marks dropped, spaces joined.
    const arTag = (x: string) => '#' + x.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '').replace(/ٱ/g, 'ا').trim().replace(/\s+/g, '_');
    const tags = [
      ...(ar ? ['#القرآن_الكريم', '#تلاوة', arTag(s.ar)] : []),
      ...(en ? ['#Quran', '#QuranRecitation', tag(s.en)] : []),
      tag(r.short ?? r.name),
    ].filter((x) => x.length > 2);
    lines.push('', tags.join(' '), '');
    const link = templateLink();
    if (ar) lines.push(`اصنع هذا المقطع بنفسك في Monaya: ${link}`);
    else lines.push(`Make this reel yourself in Monaya: ${link}`);
    return lines.join('\n');
  }
  /** A link that opens this reel (ayat, reciter, and the look when it is one of our styles or vibes)
   *  as a new reel in Monaya: anyone who sees the post can make their own. */
  function templateLink(): string {
    const vibe = currentVibe(project);
    const style = vibe ? null : currentStyle(project);
    const look = vibe ? `vibe:${vibe}` : style ? `style:${style}` : '';
    const range = project.to > project.from ? `${project.from}-${project.to}` : String(project.from);
    return shareableLink(`#/t/${n}/${range}/${project.reciterId}${look ? `/${look}` : ''}`);
  }
  let captionEl: HTMLTextAreaElement | null = null;
  function captionBlock(): Node {
    const box = h('textarea', { class: 'caption-text', rows: '7', 'aria-label': ui('ed.caption') });
    captionEl = box as HTMLTextAreaElement;
    box.value = captionText();
    const opts = h('div', { class: 'caption-opts' });
    const paint = () => opts.replaceChildren(
      chipBox({ class: 'chips' }, ...(['ar', 'en', 'both'] as CaptionLang[]).map((v) =>
        h('button', { class: `chip${captionLang() === v ? ' on' : ''}`, onclick: () => { setPref('captionLang', v); box.value = captionText(); paint(); } },
          ui(`ed.cap-lang-${v}`)))),
      chipBox({ class: 'chips' },
        h('button', { class: `chip${captionAyat() ? ' on' : ''}`, onclick: () => { setPref('captionAyat', captionAyat() ? 'off' : 'on'); box.value = captionText(); paint(); } },
          ui('ed.cap-ayat'))));
    paint();
    return h('div', { class: 'caption-box' },
      h('p', { class: 'small muted' }, ui('ed.caption-note')),
      opts,
      box,
      h('button', { class: 'chip', onclick: () => navigator.clipboard?.writeText(box.value).then(() => toast(ui('ed.caption-copied')), () => { box.select(); }) }, ui('ed.caption-copy')));
  }
  /** The same look on the next ayat (or ayat picked in the reader). */
  function makeAnother(): Node {
    const len = to - from;
    const a = to + 1, b = Math.min(s.ayahs, to + 1 + len);
    const go = (hash: string) => { try { sessionStorage.setItem('reelKeepLook', '1'); } catch { /* private window */ } location.hash = hash; };
    return h('div', { class: 'make-another' },
      h('p', { class: 'small' }, ui('ed.another')),
      chipBox({ class: 'chips' },
        a <= s.ayahs ? h('button', { class: 'chip on', onclick: () => go(`#/reel/${n}/${a}-${b}`) }, ui('ed.another-next', { ref: `${n}:${a}${b > a ? `–${b}` : ''}` })) : null,
        h('button', { class: 'chip', onclick: () => go(`#/s/${n}/${Math.min(s.ayahs, to + 1)}`) }, ui('ed.another-pick'))));
  }
  /** Android: a notification when the reel is ready while the app is in the background. */
  async function askToNotify() {
    if (!isNative()) return;
    try {
      const { LocalNotifications } = await import('@capacitor/local-notifications');
      const p = await LocalNotifications.checkPermissions();
      if (p.display === 'prompt' || p.display === 'prompt-with-rationale') await LocalNotifications.requestPermissions();
    } catch { /* no plugin: fine */ }
  }
  async function notifyReady() {
    if (!isNative()) return;
    try {
      const { LocalNotifications } = await import('@capacitor/local-notifications');
      if ((await LocalNotifications.checkPermissions()).display !== 'granted') return;
      await scheduleInexact(LocalNotifications, { notifications: [{ id: 7300, title: ui('ed.ready-title'), body: uiRef(s, from, to), smallIcon: 'ic_stat_crescent' }] });
    } catch { /* fine */ }
  }
  /** Save / Share in the Android app: the file is written once, then shared by its URI. */
  function nativeActions(blob: Blob, name: string) {
    let saving: Promise<SavedFile> | null = null;
    const saveBtn = h('button', { class: 'primary' }, icon('save', 18), ui('ed.save'));
    const label = saveBtn.lastChild as Text;
    const save = () => {
      saving ??= saveVideo(blob, name, (f) => { label.data = ui('ed.saving', { p: Math.round(f * 100) }); }).then((r) => {
        label.data = ui('ed.saved');
        toast(ui('ed.savedTo', { where: r.where }));
        return r;
      }, (e) => {
        saving = null;
        label.data = ui('ed.save');
        throw e;
      });
      return saving;
    };
    const fail = (what: string) => (e: unknown) => toast(`${what}: ${errMsg(e)}`);
    saveBtn.onclick = () => void save().catch(fail(ui('ed.saveFailed')));
    return h('div', { class: 'export-actions' }, saveBtn,
      h('button', {
        class: 'primary alt',
        onclick: () => void save().then((r) => {
          // The caption goes along (WhatsApp, YouTube keep it) and onto the clipboard for apps that drop it.
          const text = captionEl?.value ?? captionText();
          void navigator.clipboard?.writeText(text).then(() => toast(ui('ed.caption-shared')), () => {});
          addShare();
          return shareFile(r.uri, ui('ed.shareTitle'), text).catch((e) => {
            if (!/cancel/i.test(String((e as Error)?.message ?? e))) fail(ui('ed.shareFailed'))(e);
          });
        }, fail(ui('ed.saveFailed'))),
      }, icon('share', 18), ui('ed.share')));
  }
  async function doExport() {
    const { path } = await capabilities();
    if (!path || !tl || !audio || !mediaReady) {
      toast(path ? ui('ed.stillLoading') : ui('ed.exportUnsupported'));
      return;
    }
    pause();
    commit();
    exportPathLabel.textContent = describePath(path);
    if (project.cinema && (voice ?? audio)) tl.breath = breathOf((voice ?? audio)!); // in case the idle measure has not run yet
    await loadLogo(project.mark?.logo); // the user's logo is decoded before the first frame
    exporting = new AbortController();
    overlay.hidden = false;
    progressRow.hidden = false;
    result.hidden = true;
    shareExtras.replaceChildren(trustLine(), isIOS() ? h('p', { class: 'muted small' }, ui('ios.keepOpen')) : isNative() ? h('p', { class: 'muted small' }, ui('ed.stayOpen')) : '', captionBlock());
    void askToNotify();
    const ctrl = exporting;
    // iPhone only: Android has no background export service (owner 2026-12-08, like CapCut: stay on the screen).
    const guard = exportGuard(ui('ed.exporting-title'), ui('ed.exporting-cancel'), () => ctrl.abort());
    const setProgress = (f: number) => {
      progressBar.set(f);
      progressText.textContent = `${Math.round(f * 100)}%`;
      guard.progress(f);
    };
    setProgress(0);
    const started = performance.now();
    mark('ev:export-start');
    try {
      const signal = exporting.signal;
      let coverJpeg: Blob | null = null;
      // The phone's own engine when it can make this reel (Android 12+, flag nativeStudio); else the web engine.
      const { nativeExportFor, exportVideoNative } = await import('../native/studio/studioNative');
      let native = (await nativeExportFor(project, tl!)).ok;
      if (native) exportPathLabel.textContent = 'MP4 · H.264 · AAC'; // made by the phone's own encoder (run 428 said WebM)
      const run = (p: typeof path) => native
        ? exportVideoNative({ project: structuredClone(project), timeline: tl!, audio: audio!, media: [...media], height: quality, signal, onProgress: setProgress, onCover: (b) => { coverJpeg = b; } })
          .catch((e) => {
            if (signal.aborted) throw e;
            reportNative('export', e);
            native = false; // (the web engine's container, mp4 or webm)
            return exportVideo({ project: structuredClone(project), timeline: tl!, audio: audio!, media: [...media], path: p, height: quality, signal, onProgress: setProgress, onCover: (b) => { coverJpeg = b; } });
          })
        : exportVideo({
        project: structuredClone(project), timeline: tl!, audio: audio!, media: [...media], path: p, height: quality, signal,
        onProgress: setProgress, onCover: (b) => { coverJpeg = b; },
        });
      // Some hardware encoders reject a config they claimed to support: retry once in software.
      const blob = await run(path).catch((e) => {
        if (!path.hardware || signal.aborted) throw e;
        console.warn('Hardware encode failed, retrying in software', e);
        return run({ ...path, hardware: false });
      });
      const ext = native ? 'mp4' : path.container;
      const name = `ayah-studio-${n}-${from}${to > from ? `-${to}` : ''}.${ext}`;
      URL.revokeObjectURL(resultUrl);
      resultUrl = URL.createObjectURL(blob);
      const file = new File([blob], name, { type: blob.type });
      const canShare = !!navigator.canShare?.({ files: [file] });
      const secs = ((performance.now() - started) / 1000).toFixed(1);
      perfRecord(`Make video (${quality === 1920 ? '1080P' : '720P'}, ${Math.round(tl!.duration)} s reel)`, performance.now() - started);
      progressRow.hidden = true;
      if (document.hidden) void notifyReady();
      void recordReel(project.reciterId, n, from, to);
      reelMade();
      result.replaceChildren(
        h('video', { src: resultUrl, controls: true, playsInline: true, class: 'result-video', style: `aspect-ratio: ${W} / ${H}${W >= H ? '; width: min(360px, 86vw)' : ''}` }),
        h('p', { class: 'small' }, `✓ ${ui('ed.made', { s: secs, mb: (blob.size / 1e6).toFixed(1), q: quality === 1920 ? '1080P' : '720P' })}`),
        creditsBlock() ?? '',
        isNative() ? nativeActions(blob, name) : h('div', { class: 'export-actions' },
          h('a', { class: 'primary', href: resultUrl, download: name }, icon('save', 18), ui('ed.save')),
          canShare && h('button', { class: 'primary alt', onclick: () => navigator.share({ files: [file] }).then(() => addShare()).catch(() => {}) }, icon('share', 18), ui('ed.share'))),
        statusBlock(name),
        coverJpeg ? coverButton(coverJpeg, name.replace(/\.\w+$/, '-cover.jpg')) : '',
        makeAnother(),
        h('button', { class: 'chip done', onclick: () => { overlay.hidden = true; } }, ui('ed.backToEditing')),
      );
      result.hidden = false;
    } catch (e) {
      overlay.hidden = true;
      if ((e as Error).name !== 'AbortError' && !exporting.signal.aborted) {
        toast(ui('ed.exportFailed', { msg: e instanceof Error ? e.message : String(e) }));
        console.error(e);
      } else toast(ui('ed.exportCancelled'));
    } finally {
      guard.stop();
      exporting = null;
      dirty = true;
    }
  }

  /** Result page: the reel again for WhatsApp Status at 720P — whole when it fits a Status (90 s), else
   *  as few similar pieces as possible, cut in the reciter's pauses (between ayat when possible, never
   *  mid-word) — then shared together. */
  function statusBlock(name: string): Node | string {
    if (!tl || !audio) return '';
    const parts = statusParts(tl);
    const label = () => (parts.length > 1 ? ui('st.button', { n: parts.length }) : ui('st.buttonOne'));
    const btn = h('button', { class: 'chip status-btn' }, icon('share', 16), label()) as HTMLButtonElement;
    const links = h('div', { class: 'status-links' });
    let made: { blob: Blob; name: string }[] | null = null;
    const send = async () => {
      const text = captionEl?.value ?? captionText();
      void navigator.clipboard?.writeText(text).catch(() => {});
      if (isNative()) {
        const saved: string[] = [];
        for (const m of made!) saved.push((await saveVideo(m.blob, m.name)).uri);
        addShare();
        await shareFiles(saved, ui('st.title'), text);
        return;
      }
      const files = made!.map((m) => new File([m.blob], m.name, { type: m.blob.type }));
      if (navigator.canShare?.({ files })) { await navigator.share({ files, text }).then(() => addShare()).catch(() => {}); return; }
      links.replaceChildren(...made!.map((m, i) => {
        const url = URL.createObjectURL(m.blob);
        coverUrls.push(url);
        return h('a', { class: 'chip', href: url, download: m.name }, ui('st.part', { k: i + 1, n: made!.length }));
      }));
    };
    btn.onclick = async () => {
      if (made) return void send().catch((e) => toast(ui('ed.exportFailed', { msg: e instanceof Error ? e.message : String(e) })));
      btn.disabled = true;
      try {
        const { path } = await capabilities();
        if (!path) throw new Error(ui('ed.exportUnsupported'));
        const out: { blob: Blob; name: string }[] = [];
        for (const [k, r] of parts.entries()) {
          const blob = await exportVideo({
            project: structuredClone(project), timeline: tl!, audio: audio!, media: [...media], path: { ...path }, height: 1280,
            signal: new AbortController().signal, range: r,
            onProgress: (f) => { btn.lastChild!.textContent = ui('st.making', { k: k + 1, n: parts.length, p: Math.round(f * 100) }); },
          });
          out.push({ blob, name: name.replace(/\.(\w+)$/, parts.length > 1 ? `-status-${k + 1}.$1` : '-status.$1') });
        }
        made = out;
        btn.lastChild!.textContent = ui('st.ready', { n: out.length });
        await send();
      } catch (e) {
        btn.lastChild!.textContent = label();
        toast(ui('ed.exportFailed', { msg: e instanceof Error ? e.message : String(e) }));
      } finally {
        btn.disabled = false;
      }
    };
    return h('div', { class: 'status-box' },
      btn,
      h('p', { class: 'muted small' }, ui(parts.length > 1 ? 'st.help' : 'st.helpOne', { s: STATUS_LIMIT })),
      links);
  }

  /** Result page: the cover frame as an image, for apps that ask for a cover on upload. */
  function coverButton(jpeg: Blob, name: string): Node {
    if (isNative()) return h('button', { class: 'chip', onclick: () => {
      void saveVideo(jpeg, name).then((f) => toast(ui('ed.cover-saved', { where: f.where })), () => toast(ui('ed.exportFailed', { msg: 'cover' })));
    } }, ui('ed.cover-save'));
    const url = URL.createObjectURL(jpeg);
    coverUrls.push(url);
    return h('a', { class: 'chip', href: url, download: name }, ui('ed.cover-save'));
  }
  const coverUrls: string[] = [];

  return () => {
    for (const u of coverUrls) URL.revokeObjectURL(u);
    if (saveTimer) void saveNow(); // an edit not yet saved
    alive = false;
    window.removeEventListener('online', retryAudio);
    document.removeEventListener('keydown', onKey);
    cancelAnimationFrame(raf);
    ro.disconnect();
    window.visualViewport?.removeEventListener('resize', resize);
    spine.dispose();
    exporting?.abort();
    pause();
    clearTimeout(nSyncTimer);
    nprev?.close(); ntl?.close(); nbars?.stop(); barsWatch?.disconnect();
    void ac?.close();
    for (const m of media) disposeMedia(m);
    URL.revokeObjectURL(resultUrl);
  };
}
