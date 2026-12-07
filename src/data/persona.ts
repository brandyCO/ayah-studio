// The character's personality (owner approval 2026-12-01, "personalities yes"): a builder choice that changes how the
// user's own character acts its feelings. Calm (default) is gentle with a slow nod and a hand on the heart; Cheerful
// moves bigger, up on its toes with a fist pump; Thoughtful nods once and points at the answer; Playful winks with a
// thumbs up. Kept as the synced setting `figPersona` (kv.ts mirrors every key), not in the figure code: that code
// travels to the server, whose format stays as it is, so everyone else's character acts Calm on this phone.
export type Persona = 'calm' | 'cheerful' | 'thoughtful' | 'playful';
export const PERSONAS: Persona[] = ['calm', 'cheerful', 'thoughtful', 'playful'];
const KEY = 'figPersona';

export function persona(): Persona {
  try {
    const v = localStorage.getItem(KEY) as Persona | null;
    return v && PERSONAS.includes(v) ? v : 'calm';
  } catch { return 'calm'; }
}

export function setPersona(p: Persona) {
  try { localStorage.setItem(KEY, p); } catch { /* private mode: this session only */ }
}

/** The face each personality wears at rest, so the choice shows on the character everywhere, still or moving
 *  (Marwan 2026-12-07: "it didn't show on the character in the room, the path…"). Calm keeps the default smile. */
export const REST_FACE: Record<Persona, string> = { calm: '', cheerful: 'happy', thoughtful: 'think', playful: 'wink' };
/** The rest face for the user's own figure code ('' for anyone else). */
export function restFaceFor(code: string | null | undefined): string {
  if (!code) return '';
  try { return localStorage.getItem('rankFigure') === code ? REST_FACE[persona()] : ''; } catch { return ''; }
}
