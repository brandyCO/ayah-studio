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

/** Whether a personality was picked in the builder (someone who never picked keeps the plain character). */
export function chosen(): boolean {
  try { const v = localStorage.getItem(KEY); return !!v && PERSONAS.includes(v as Persona); } catch { return false; }
}

/** The face each personality wears at rest, so the choice shows on the character everywhere, still or moving
 *  (Marwan 2026-12-07: "it didn't show on the character in the room, the path…"). Calm: soft lids and a quiet smile. */
export const REST_FACE: Record<Persona, string> = { calm: 'calm', cheerful: 'happy', thoughtful: 'think', playful: 'wink' };
/** The rest face of the user's own character ('' until a personality was picked). */
export function restFace(): string { return chosen() ? REST_FACE[persona()] : ''; }

/** The user's own character doing its personality's own move again now and then, so the choice stays with it (Marwan
 *  2026-12-07: "I wanted it to stay the same forever until the user changes it to another personality"): every 14–22 s
 *  while `can()` (on screen, not reciting, nothing else just played). `play` is called with nothing; returns a stop. */
export function keepHabit(play: () => void, can: () => boolean, alive: () => boolean): () => void {
  let t = 0, off = false;
  const next = (ms: number) => { t = window.setTimeout(() => { if (off || !alive()) return; if (!document.hidden && can()) play(); next(14000 + Math.random() * 8000); }, ms); };
  if (chosen()) next(5000 + Math.random() * 4000);
  return () => { off = true; window.clearTimeout(t); };
}
