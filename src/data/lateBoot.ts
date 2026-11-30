// The lighter apps (lateFiles.ts): what downloads after the install, in the order the reader meets it. From the first
// screen (onboarding included): the mushaf pages nearest to where the reader is (mushafDownload.ts, three at a time in
// idle moments), the chosen translation and the hadith list in the reader's language, then the rest of the mushaf.
// The guided tour asks for what its next stop needs (`readyFor()`), so it never lands on something still loading.
import { dropOldData, keepFile, LATE_FILES } from './lateFiles';
import { keepWholeMushaf } from './mushafDownload';
import { currentTranslation, DEFAULT_TRANSLATION, translationFile } from './translations';

function lastPage(): number {
  try {
    const v: unknown = JSON.parse(localStorage.getItem('lastPage') ?? 'null');
    if (Array.isArray(v) && Number.isInteger(v[1])) return v[1] as number;
  } catch { /* ignore */ }
  return 1;
}

const quiet = (ms: number) => new Promise<void>((r) => setTimeout(() => ('requestIdleCallback' in window
  ? requestIdleCallback(() => r(), { timeout: 3000 }) : r()), ms));

/** The chosen translation and the hadith list of the reader's language (each one file; nothing when inside the app). */
async function readerFiles() {
  const tr = currentTranslation();
  if (tr !== DEFAULT_TRANSLATION) await keepFile(`data/${translationFile(tr)}`).catch(() => {});
  const { hadithLang, BUNDLED_HADITH } = await import('./hadith');
  const code = await hadithLang().catch(() => 'en');
  if (!BUNDLED_HADITH.includes(code)) await keepFile(`data/hadith/${code}.json`).catch(() => {});
}

let started = false;
export function startLate() {
  if (!LATE_FILES || started) return;
  started = true;
  void dropOldData();
  keepWholeMushaf(lastPage); // the mushaf view takes over `near` once it opens
  void quiet(1500).then(readerFiles);
  // A new choice (a translation picked; a language change restarts the app) downloads its file at once.
  window.addEventListener('translation-changed', () => void readerFiles());
  window.addEventListener('online', () => void readerFiles());
}

/** Resolves once what the screen behind `route` needs is on the phone (or after `ms`): used by the guided tour. */
export async function readyFor(route: string, ms = 4000): Promise<void> {
  if (!LATE_FILES) return;
  const need: Promise<unknown>[] = [];
  if (route.startsWith('#/s/') || route === '#/' || route === '') need.push(readerFiles());
  await Promise.race([Promise.all(need), new Promise((r) => setTimeout(r, ms))]);
}
