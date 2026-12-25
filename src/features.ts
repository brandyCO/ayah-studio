// Feature flags for things that wait on an owner decision (docs/grow.md §0). Off unless turned on
// here or, for testing on one device, in Device check.
const DEFAULTS = {
  /** Tafsir beside the translation (G4): on since 2026-11-24 (owner: "do what Tarteel does"). */
  tafsir: true,
  /** Characters and moments drawn by Android itself (src/native/stage.ts; owner test 2026-12-01). Android only. */
  nativeAnim: true,
  /** The Studio drawn and exported by the phone (src/native/studio/studioNative.ts; owner 2026-12-24: "include the native
   *  studio in the test link"). On only in the Android test APK (android.yml input native_studio sets VITE_NATIVE_STUDIO=1);
   *  Play, App Store and the website leave it off. Android 12+ only; any part that fails hands over to today's Studio. */
  nativeStudio: import.meta.env.VITE_NATIVE_STUDIO === '1',
};
export type Feature = keyof typeof DEFAULTS;

export function feature(f: Feature): boolean {
  try {
    const v = localStorage.getItem(`flag:${f}`);
    return v === null ? DEFAULTS[f] : v === '1';
  } catch {
    return DEFAULTS[f];
  }
}

export function setFeature(f: Feature, on: boolean) {
  try {
    localStorage.setItem(`flag:${f}`, on ? '1' : '0');
  } catch {
    /* ignore */
  }
}
