// How old is the learner (owner 2026-12-22, hadith method doc "For every age: one path for everyone"): one path for
// every age, no separate Kids space. A neutral number picker in the onboarding; only the band is kept, never the number
// or a birth date, and a parent changes it in Settings. Lessons read `learnerLook()` for their text size, voice and
// stories (data/courseOpts.ts turns the band into the lesson's own options: Kids style, Arabic size, slow voice), so one
// app fits every age. Kept on this phone and synced with the rest
// of the app's settings (cloud/kv.ts mirrors localStorage), never sent anywhere on its own.

export const AGES = ['kids', 'child', 'teen', 'adult', 'older'] as const;
export type Age = (typeof AGES)[number];

const KEY = 'learnerAge';

/** The band of an age in years: under 8, 8 to 12, 13 to 17, 18 to 59, 60 and over. */
export function bandOf(n: number): Age { return n < 8 ? 'kids' : n < 13 ? 'child' : n < 18 ? 'teen' : n < 60 ? 'adult' : 'older'; }

export function learnerAge(): Age | null {
  try { const v = localStorage.getItem(KEY); return (AGES as readonly string[]).includes(v ?? '') ? (v as Age) : null; } catch { return null; }
}

export function setLearnerAge(a: Age | null) {
  try { if (a) localStorage.setItem(KEY, a); else localStorage.removeItem(KEY); } catch { /* private mode */ }
  dispatchEvent(new CustomEvent('learner-changed', { detail: a }));
}

export interface LearnerLook {
  /** Lesson text times this (on top of the phone's own font size). */
  textScale: number;
  /** The voice plays by itself on every card (under 13), or when tapped. */
  voiceAuto: boolean;
  /** The voice starts slower (under 8; a slower option for everyone in the lesson's ⋯). */
  slowVoice: boolean;
  /** More picture answers wherever the meaning can be drawn. */
  morePictures: boolean;
  /** How long a lesson aims to be, in minutes: fewer cards in one sitting, never less of the hadith. */
  minutes: [number, number];
  /** Which life the lesson stories come from. */
  stories: 'home' | 'school' | 'friends' | 'work' | 'neighbours';
  /** The Go deeper layers (scholars' names, roots, benefits). */
  deeper: 'hidden' | 'folded' | 'open';
}

// The doc's table ("For every age: one path for everyone"): age changes settings, never what is taught, and nothing is
// timed for any age. Skill, not age, sets the difficulty (the adaptive model).
const LOOKS: Record<Age | 'none', LearnerLook> = {
  kids: { textScale: 1.4, voiceAuto: true, slowVoice: true, morePictures: true, minutes: [2, 2], stories: 'home', deeper: 'hidden' },
  child: { textScale: 1.2, voiceAuto: true, slowVoice: false, morePictures: false, minutes: [2, 3], stories: 'school', deeper: 'folded' },
  teen: { textScale: 1, voiceAuto: false, slowVoice: false, morePictures: false, minutes: [3, 4], stories: 'friends', deeper: 'folded' },
  adult: { textScale: 1, voiceAuto: false, slowVoice: false, morePictures: false, minutes: [3, 4], stories: 'work', deeper: 'open' },
  older: { textScale: 1.2, voiceAuto: false, slowVoice: false, morePictures: false, minutes: [3, 4], stories: 'neighbours', deeper: 'open' },
  none: { textScale: 1, voiceAuto: true, slowVoice: false, morePictures: false, minutes: [2, 4], stories: 'work', deeper: 'folded' },
};

/** What lessons change for the learner's age band (the defaults when none was given). */
export function learnerLook(a: Age | null = learnerAge()): LearnerLook {
  return LOOKS[a ?? 'none'];
}
