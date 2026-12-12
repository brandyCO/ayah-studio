// Kids space, one surah (docs/kids.md K2): listen & repeat, and tap a word to hear it.
// One ayah at a time in large Arabic (the bundled text in the KFGQPC font, split only at its spaces),
// its reference (rule 2) and, if the parent left it on, its Sahih International translation.
// - Listen: the reciter reads the ayah (0.75× or 1×, pitch preserved) and the word being recited
//   lights up (QDC word timings through the reels' engine, `wordTimings()`); then "Your turn": a soft
//   ring breathes for the ayah's length + 1.5 s while the child repeats. ×3 = three rounds per ayah.
// - Tap a word: just that word's slice of the recording, with its Quran.com English meaning below.
//   Only words with a real timing segment can be heard (rule 8: never guess sync).
// No sound effects: the end of a turn and of the surah are shown, never heard (rule 3).
import { isKidsSurah, kidsSettings, learned, setKidsSettings, setLearned } from '../data/kids';
import { kidsRecitation } from '../data/kidsAudio';
import { currentTranslation, translationInfo } from '../data/translations';
import { loadMeta, loadWordMap, surahText, surahTranslation, surahWordMeanings } from '../data/quran';
import { everyayahUrl, reciterById } from '../data/reciters';
import { displayWords, parseSpans, validSegments, wordTimings, type WordTiming } from '../engine/words';
import { h } from './dom';
import { icon } from './icons';
import { bloomNext } from '../data/kidsPath';
import { kidsReciter, makeKeepsake, parentButton } from './kids';
import { kidsNoor } from './kidsNoor';
import { dir, surahName, t, uiRef } from '../i18n';
import '../i18n/late'; // the English strings outside the first page

/** Where an ayah's recitation is: a span of the surah recording, or its own everyayah file (no word timings). */
interface AyahAudio {
  src: string;
  from: number; // seconds
  to: number; // seconds (Infinity: the file's end)
  words: WordTiming | null;
  heard: boolean[]; // per display word: has a real timing segment (can be played alone)
}

type State = 'idle' | 'loading' | 'playing' | 'turn' | 'word' | 'done';
/** What the phone's own screen draws (src/native/screens/kids.ts): the same state the web page shows. */
export interface KidsSurahModel {
  surah: number; title: string; state: State; ayah: number; ayahs: number; words: string[]; heard: boolean[]; lit: number | null;
  ref: string; en: string; enOn: boolean; enDir: 'ltr' | 'rtl'; meaning: { ar: string; m: string } | null; status: string;
  speed: number; repeats: number; learned: boolean; done: { title: string; text: string; isLit: boolean } | null; noor: 'rest' | 'listen' | 'turn';
}
export interface KidsSurahApi {
  model(): KidsSurahModel;
  play(): void; prev(): void; next(): void; tapWord(i: number): void; speed(): void; repeats(): void;
  again(): void; learnedIt(): void; keepsake(): void;
}
const TURN_EXTRA = 1.5; // seconds added to the ayah's length for the child's turn

export async function showKidsSurah(root: HTMLElement, n: number, hook?: (api: KidsSurahApi) => { changed: () => void; dispose: () => void }): Promise<() => void> {
  if (!isKidsSurah(n)) {
    location.replace('#/kids');
    return () => {};
  }
  const [meta, arabic, english, meanings, wordMap] = await Promise.all([
    loadMeta(), surahText(n), surahTranslation(n), surahWordMeanings(n).catch(() => [] as string[]), loadWordMap().catch(() => ({} as Record<string, string>)),
  ]);
  const s = meta[n - 1];
  const reciter = reciterById(kidsReciter());
  if (!hook) root.classList.add('kids', 'kids-surah');
  let changed = () => {};
  let litWord: number | null = null, doneM: KidsSurahModel['done'] = null;

  const words = arabic.map((t) => displayWords(t));
  let ayah = 1;
  let round = 1;
  let state: State = 'idle';
  let audios: AyahAudio[] | null = null;
  let blobUrl = '';
  let loadErr = '';
  let raf = 0;
  let timer = 0;
  let stopAt = Infinity;
  let alive = true;
  let litT = 0;
  let stillT = -1, stillAt = 0; // the playhead's last position and when it last moved

  const audio = new Audio();
  audio.preload = 'auto';
  (audio as HTMLAudioElement & { preservesPitch: boolean }).preservesPitch = true;

  // --- screen ---
  // Arrows follow the interface direction (previous points back: left in English, right in Arabic).
  const back = dir() === 'rtl' ? 'right' : 'left';
  const fwd = dir() === 'rtl' ? 'left' : 'right';
  const wordEls: HTMLElement[] = [];
  const ar = h('p', { class: 'kids-ar', lang: 'ar', dir: 'rtl' });
  // The user's chosen translation, in its own language and direction.
  const tInfo = translationInfo(currentTranslation());
  const en = h('p', { class: 'kids-en', lang: tInfo.lang, dir: tInfo.dir });
  const ref = h('p', { class: 'kids-ref', dir: 'ltr' });
  const meaning = h('p', { class: 'kids-meaning', 'aria-live': 'polite' });
  const status = h('p', { class: 'kids-status', 'aria-live': 'polite' });
  const stage = h('main', { class: 'kids-stage' }, h('div', { class: 'kids-ayah' }, ar), ref, meaning, en, status);
  const playBtn = h('button', { class: 'kids-btn main', 'aria-label': t('kids.listen'), onclick: () => (state === 'idle' || state === 'done' || state === 'word' ? start() : stop()) });
  const prev = h('button', { class: 'kids-btn', 'aria-label': t('kids.prevAyah'), onclick: () => goAyah(ayah - 1) }, icon(back, 28));
  const next = h('button', { class: 'kids-btn', 'aria-label': t('kids.nextAyah'), onclick: () => goAyah(ayah + 1) }, icon(fwd, 28));
  const speedBtn = h('button', { class: 'kids-chip', onclick: () => { setKidsSettings({ speed: kidsSettings().speed === 1 ? 0.75 : 1 }); paintChips(); } });
  const repBtn = h('button', { class: 'kids-chip', onclick: () => { setKidsSettings({ repeats: kidsSettings().repeats === 1 ? 3 : 1 }); paintChips(); } });
  const done = h('section', { class: 'kids-done', hidden: true });
  // Noor in the corner of the controls, away from the Arabic: flickers with the words, warmer on
  // the child's turn, brighter when a lantern is lit.
  const noor = kidsNoor('kids-noor-corner');
  let lastWord: number | null = null;
  let meaningM: KidsSurahModel['meaning'] = null;

  function paintChips() {
    const k = kidsSettings();
    // F32: a drawn icon and a small label say what each button sets (speed · normal, repeat · once).
    speedBtn.replaceChildren(icon('clock', 22), h('span', { class: 'kc-t' }, h('small', {}, t('kids.speedK')), h('b', {}, k.speed === 1 ? t('kids.normal') : t('kids.slow'))));
    speedBtn.setAttribute('aria-label', k.speed === 1 ? t('kids.speedNormalAria') : t('kids.speedSlowAria'));
    repBtn.replaceChildren(icon('restart', 22), h('span', { class: 'kc-t' }, h('small', {}, t('kids.repeatK')), h('b', {}, k.repeats === 1 ? t('kids.once') : t('kids.thrice'))));
    repBtn.setAttribute('aria-label', k.repeats === 1 ? t('kids.onceAria') : t('kids.thriceAria'));
  }

  function paint() {
    playBtn.replaceChildren(state === 'loading' ? h('span', { class: 'spinner' })
      : icon(state === 'playing' || state === 'turn' ? 'pause' : 'play', 34));
    playBtn.setAttribute('aria-label', state === 'playing' || state === 'turn' ? t('kids.pause') : t('kids.listen'));
    stage.classList.toggle('turn', state === 'turn');
    noor.mood(state === 'playing' || state === 'word' ? 'listen' : state === 'turn' ? 'turn' : 'rest');
    const reps = kidsSettings().repeats;
    status.textContent = state === 'turn' ? t('kids.yourTurn') : state === 'playing' && reps > 1 ? t('kids.listenRound', { round, reps }) : state === 'playing' ? t('kids.listen') : loadErr;
    prev.disabled = ayah === 1;
    next.disabled = ayah === s.ayahs;
    changed();
  }

  function showAyah(a: number) {
    ayah = Math.min(s.ayahs, Math.max(1, a));
    wordEls.length = 0;
    const heard = audios?.[ayah - 1]?.heard;
    ar.replaceChildren(...words[ayah - 1].flatMap((w, i) => {
      const el = h('span', { class: `kids-word${heard?.[i] ? ' tap' : ''}`, onclick: () => tapWord(i) }, w);
      if (heard?.[i]) {
        el.setAttribute('role', 'button');
        el.setAttribute('aria-label', `${t('kids.hearWord')}${meaningOf(ayah, i) ? `: ${meaningOf(ayah, i)}` : ''}`);
      }
      wordEls.push(el);
      return [i ? ' ' : '', el];
    }));
    ref.textContent = uiRef(s, ayah);
    en.textContent = english[ayah - 1];
    en.hidden = !kidsSettings().translation;
    meaning.textContent = '';
    meaningM = null;
    paint();
  }

  /** Quran.com word meanings of the API positions inside display word i ("a|b|…" per position). */
  function meaningOf(a: number, i: number): string {
    const list = (meanings[a - 1] ?? '').split('|');
    const spans = parseSpans(wordMap[`${n}:${a}`]);
    if (!spans) return list[i] ?? '';
    return spans.map(([f, l], p) => (i >= f && i <= l ? list[p] : '')).filter(Boolean).join(' ');
  }

  function lightWord(i: number | null) {
    wordEls.forEach((el, k) => el.classList.toggle('on', k === i));
    if (litWord !== i) { litWord = i; changed(); }
  }

  // --- recitation ---
  async function ensureAudio(): Promise<boolean> {
    if (audios) return true;
    state = 'loading';
    loadErr = '';
    paint();
    try {
      const r = await kidsRecitation(reciter.id, n);
      if (!alive) return false;
      blobUrl = r.src;
      audios = words.map((ws, i) => {
        const v = r.qdc.timings.get(`${n}:${i + 1}`);
        if (!v || !(v.timestamp_to > v.timestamp_from)) return everyayah(i + 1);
        const spans = parseSpans(wordMap[`${n}:${i + 1}`]);
        const wt = wordTimings(ws.length, v, spans);
        const heard = new Array(ws.length).fill(false);
        for (const [p] of validSegments(v.segments, spans ? spans.length : ws.length)) {
          const [f, l] = spans ? spans[p - 1] : [p - 1, p - 1];
          for (let w = f; w <= l; w++) heard[w] = true;
        }
        if (ws.length === 1 && wt) heard[0] = true; // one-word ayah: the ayah's own timing
        // The surah's last timing often runs past the end of the recording: stop a moment after its
        // last word instead of waiting for the file to end.
        const to = v.timestamp_to / 1000;
        return { src: blobUrl, from: v.timestamp_from / 1000, to: i === words.length - 1 && wt ? Math.min(to, wt.last + 0.8) : to, words: wt, heard: wt ? heard : heard.fill(false) };
      });
    } catch (e) {
      console.warn('Kids recitation (QDC) failed, using per-ayah files', e);
      if (!alive) return false;
      if (!navigator.onLine) {
        loadErr = t('kids.needsInternet');
        state = 'idle';
        paint();
        return false;
      }
      audios = words.map((_, i) => everyayah(i + 1));
    }
    state = 'idle';
    showAyah(ayah); // tappable words now known
    return true;
  }
  const everyayah = (a: number): AyahAudio => ({ src: everyayahUrl(reciter, n, a), from: 0, to: Infinity, words: null, heard: words[a - 1].map(() => false) });

  async function seek(src: string, at: number) {
    if (audio.src !== src) {
      audio.src = src;
      await new Promise<void>((resolve, reject) => {
        const ok = () => { off(); resolve(); };
        const bad = () => { off(); reject(new Error(t('kids.loadFailed'))); };
        const off = () => { audio.removeEventListener('loadedmetadata', ok); audio.removeEventListener('error', bad); };
        audio.addEventListener('loadedmetadata', ok);
        audio.addEventListener('error', bad);
      });
    }
    audio.currentTime = at;
  }

  async function playSpan(x: AyahAudio, from: number, to: number, rate: number) {
    await seek(x.src, from);
    audio.playbackRate = rate;
    stopAt = to;
    stillT = -1;
    stillAt = performance.now();
    await audio.play();
  }

  function cancel() {
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    stopAt = Infinity;
    audio.pause();
    lightWord(null);
  }

  async function start() {
    doneM = null;
    done.hidden = true;
    stage.hidden = false;
    if (!(await ensureAudio())) return;
    if (state === 'done') goAyah(1, true);
    round = 1;
    void playAyah();
  }

  function stop() {
    cancel();
    state = 'idle';
    paint();
  }

  async function playAyah() {
    const x = audios![ayah - 1];
    cancel();
    state = 'playing';
    meaning.textContent = '';
    meaningM = null;
    paint();
    try {
      await playSpan(x, x.from, x.to, kidsSettings().speed);
    } catch (e) {
      if ((e as Error).name === 'AbortError') return;
      loadErr = navigator.onLine ? t('kids.playFailed') : t('kids.needsInternet');
      state = 'idle';
      paint();
      return;
    }
    raf = requestAnimationFrame(follow);
  }

  /** Follows the recitation: lights the word being recited; at the ayah's end, the child's turn. */
  function follow() {
    raf = requestAnimationFrame(follow);
    const x = audios![ayah - 1];
    const t = audio.currentTime;
    if (state === 'playing' && x.words) {
      let w: number | null = null;
      for (const [i, a, b] of x.words.seq) if (a <= t && t < b) w = i;
      if (w !== null && w !== lastWord) noor.pulse();
      lastWord = w;
      if (w !== null) lightWord(w);
    }
    // The end of the span, or of the recording. The last ayah's timing can run past the end of the
    // file (An-Nas: 40.91 s of a 40.0 s recording), and some phones stop there without an `ended`
    // event, so a playhead that stops moving after the last word (or for 4 s anywhere in
    // the kept recording, which never buffers) also ends it.
    const now = performance.now();
    if (t !== stillT || audio.seeking) {
      stillT = t;
      stillAt = now;
    }
    const lastEnd = state === 'playing' && x.words ? x.words.last : stopAt;
    const still = now - stillAt;
    const atEnd = Number.isFinite(audio.duration) && t >= audio.duration - 0.05;
    if (t >= stopAt || audio.ended || atEnd || (still > 1200 && t >= lastEnd - 1) || (still > 4000 && audio.src.startsWith('blob:'))) ended();
  }

  function ended() {
    cancelAnimationFrame(raf);
    audio.pause();
    stopAt = Infinity;
    if (state === 'word') {
      state = 'idle';
      lightWordSoon();
      paint();
      return;
    }
    if (state !== 'playing') return;
    lightWord(null);
    const x = audios![ayah - 1];
    const len = (Number.isFinite(x.to) ? x.to - x.from : audio.duration || 4) / kidsSettings().speed;
    state = 'turn';
    paint();
    timer = window.setTimeout(afterTurn, (len + TURN_EXTRA) * 1000);
  }
  let fade = 0;
  function lightWordSoon() {
    clearTimeout(fade);
    fade = window.setTimeout(() => { if (state === 'idle') lightWord(null); }, 900);
  }

  function afterTurn() {
    if (round < kidsSettings().repeats) {
      round++;
      void playAyah();
    } else if (ayah < s.ayahs) {
      round = 1;
      goAyah(ayah + 1, true);
      void playAyah();
    } else finish();
  }
  audio.addEventListener('ended', () => { if (state === 'playing' || state === 'word') ended(); });

  function goAyah(a: number, keepPlaying = false) {
    if (!keepPlaying) {
      cancel();
      if (state !== 'loading') state = 'idle';
    }
    showAyah(a);
  }

  async function tapWord(i: number) {
    if (!(await ensureAudio())) return;
    const x = audios![ayah - 1];
    const m = meaningOf(ayah, i);
    cancel();
    meaning.replaceChildren(...(m ? [h('span', { class: 'kids-meaning-ar', lang: 'ar', dir: 'rtl' }, words[ayah - 1][i]), ' ', h('span', {}, m)] : []));
    meaningM = m ? { ar: words[ayah - 1][i], m } : null;
    if (!x.words || !x.heard[i]) {
      state = 'idle';
      paint();
      return; // rule 8: no timing of its own → its meaning only
    }
    state = 'word';
    paint();
    lightWord(i);
    try {
      await playSpan(x, x.words.start[i], x.words.end[i] + 0.06, kidsSettings().speed);
      raf = requestAnimationFrame(follow);
    } catch {
      state = 'idle';
      paint();
    }
  }

  // --- the end of the surah ---
  function finish() {
    cancel();
    state = 'done';
    paint();
    const isLit = !!learned()[n];
    doneM = { title: t('kids.wellDone'), text: isLit ? t('kids.listenedAgain', { surah: surahName(s) }) : t('kids.listenedAll', { surah: surahName(s) }), isLit };
    done.replaceChildren(
      h('div', { class: 'kids-done-glow', 'aria-hidden': 'true' }),
      h('h2', {}, t('kids.wellDone')),
      h('p', {}, isLit ? t('kids.listenedAgain', { surah: surahName(s) }) : t('kids.listenedAll', { surah: surahName(s) })),
      h('div', { class: 'kids-done-actions' },
        h('button', { class: 'kids-btn', onclick: () => start() }, t('kids.listenAgain')),
        !isLit && h('button', { class: 'kids-btn lamp', onclick: (e: Event) => {
          (e.currentTarget as HTMLButtonElement).disabled = true;
          learnedIt();
        } }, t('kids.weLearned'))));
    done.hidden = false;
    stage.hidden = true;
    noor.brighten();
    changed();
  }

  /** The lantern is lit: Noor brightens for a moment, then the path blooms it. */
  function learnedIt() {
    if (learned()[n]) return;
    setLearned(n, true);
    bloomNext(n);
    noor.brighten();
    litT = window.setTimeout(() => { if (alive) location.hash = '#/kids'; }, 1400);
  }

  paintChips();
  showAyah(1);
  let unhook = () => {};
  if (hook) {
    const k = () => kidsSettings();
    const api: KidsSurahApi = {
      model: () => ({
        surah: n, title: surahName(s), state, ayah, ayahs: s.ayahs, words: words[ayah - 1], heard: audios?.[ayah - 1]?.heard ?? words[ayah - 1].map(() => false), lit: litWord,
        ref: uiRef(s, ayah), en: english[ayah - 1], enOn: k().translation, enDir: tInfo.dir === 'rtl' ? 'rtl' : 'ltr', meaning: meaningM, status: status.textContent ?? '',
        speed: k().speed, repeats: k().repeats, learned: !!learned()[n], done: state === 'done' ? doneM : null,
        noor: state === 'playing' || state === 'word' ? 'listen' : state === 'turn' ? 'turn' : 'rest',
      }),
      play: () => void (state === 'idle' || state === 'done' || state === 'word' ? start() : stop()),
      prev: () => goAyah(ayah - 1), next: () => goAyah(ayah + 1), tapWord: (i) => void tapWord(i),
      speed: () => { setKidsSettings({ speed: kidsSettings().speed === 1 ? 0.75 : 1 }); paintChips(); changed(); },
      repeats: () => { setKidsSettings({ repeats: kidsSettings().repeats === 1 ? 3 : 1 }); paintChips(); changed(); },
      again: () => void start(), learnedIt, keepsake: () => void makeKeepsake(n),
    };
    const v = hook(api);
    unhook = v.dispose;
    changed = v.changed;
  }
  if (!hook) root.append(
    h('header', { class: 'kids-top' },
      h('a', { class: 'kids-back', href: '#/kids', 'aria-label': t('mushaf.allSurahs') }, icon(back, 26)),
      h('h1', { class: 'kids-title' }, surahName(s)),
      parentButton()),
    stage, done,
    h('div', { class: 'kids-chips' }, speedBtn, repBtn,
      learned()[n] ? h('button', { class: 'kids-chip', 'aria-label': t('kids.keepsakeAria'), onclick: () => void makeKeepsake(n) }, t('kids.keepsake')) : null),
    h('nav', { class: 'kids-controls' }, prev, playBtn, next, noor.el),
    h('p', { class: 'kids-hint' }, t('kids.tapWord')));

  return () => {
    alive = false;
    unhook();
    cancel();
    clearTimeout(litT);
    noor.dispose();
    clearTimeout(fade);
    audio.removeAttribute('src');
    audio.load();
    if (blobUrl) URL.revokeObjectURL(blobUrl);
  };
}
