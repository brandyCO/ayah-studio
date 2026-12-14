// The character's personality (owner approval 2026-12-01, "personalities yes"): a builder choice that changes how the
// user's own character acts its feelings. Calm (default) is gentle with a slow nod and a hand on the heart; Cheerful
// moves bigger, up on its toes with a fist pump; Thoughtful nods once and points at the answer; Playful winks with a
// thumbs up. Kept as the synced setting `figPersona` (kv.ts mirrors every key), not in the figure code: that code
// travels to the server, whose format stays as it is, so everyone else's character acts Calm on this phone.
//
// Devoted adds eight more (owner approval 2026-12-13, Claude Doc "Devoted: monthly outfits and extra personalities"): each
// acts its own way in every moment (rig.ts REACT), shown locked with the Devoted tag to everyone else. A Devoted
// personality picked while Devoted was on is kept as the choice; while Devoted is off the character acts Calm, and the
// choice comes back when it is on again.
import { isDevoted } from './devoted';

export type FreePersona = 'calm' | 'cheerful' | 'thoughtful' | 'playful';
export type DevotedPersona = 'gentle' | 'brave' | 'wise' | 'joyful' | 'curious' | 'determined' | 'generous' | 'grateful';
export type Persona = FreePersona | DevotedPersona;
export const FREE_PERSONAS: FreePersona[] = ['calm', 'cheerful', 'thoughtful', 'playful'];
export const DEVOTED_PERSONAS: DevotedPersona[] = ['gentle', 'brave', 'wise', 'joyful', 'curious', 'determined', 'generous', 'grateful'];
export const PERSONAS: Persona[] = [...FREE_PERSONAS, ...DEVOTED_PERSONAS];
export const isDevotedPersona = (p: string): p is DevotedPersona => (DEVOTED_PERSONAS as string[]).includes(p);
const KEY = 'figPersona';

/** The personality picked, whether or not it can be acted now. */
export function pickedPersona(): Persona {
  try {
    const v = localStorage.getItem(KEY) as Persona | null;
    return v && PERSONAS.includes(v) ? v : 'calm';
  } catch { return 'calm'; }
}
/** The personality the user's character acts: a Devoted one only while Devoted is on. */
export function persona(): Persona {
  const p = pickedPersona();
  return isDevotedPersona(p) && !isDevoted() ? 'calm' : p;
}

export function setPersona(p: Persona) {
  try { localStorage.setItem(KEY, p); } catch { /* private mode: this session only */ }
  // Friends see it on the boards: Ranks sends it (an event, not an import: the character's drawing workers load this
  // file, and a worker must not reach the modules that start those workers).
  try { window.dispatchEvent(new Event('persona-set')); } catch { /* in a worker: nothing to send */ }
}

/** Whether a personality was picked in the builder (someone who never picked keeps the plain character). */
export function chosen(): boolean {
  try { const v = localStorage.getItem(KEY); return !!v && PERSONAS.includes(v as Persona) && (!isDevotedPersona(v) || isDevoted()); } catch { return false; }
}

/** The face each personality wears at rest, so the choice shows on the character everywhere, still or moving
 *  (Marwan 2026-12-07: "it didn't show on the character in the room, the path…"). Calm: soft lids and a quiet smile. */
export const REST_FACE: Record<Persona, string> = { calm: 'calm', cheerful: 'happy', thoughtful: 'think', playful: 'wink',
  gentle: 'kind', brave: 'proud', wise: 'calm', joyful: 'laugh', curious: 'aside', determined: 'set', generous: 'happy', grateful: 'thanks' };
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

// Other players' personalities, as the boards give them (rank_face `persona`; a Devoted one already Calm there once
// that player's Devoted has ended): their characters act it wherever they show.
const OTHERS = new Map<string, Persona>();
/** Notes the personality of every player face in a board answer (rows with a figure and a persona, one level deep). */
export function notePersonas(data: unknown) {
  const see = (o: unknown) => {
    if (!o || typeof o !== 'object') return;
    const r = o as { figure?: unknown; persona?: unknown };
    if (typeof r.figure === 'string' && typeof r.persona === 'string' && PERSONAS.includes(r.persona as Persona)) {
      if (OTHERS.size > 400) OTHERS.clear();
      OTHERS.set(r.figure, r.persona as Persona);
    }
  };
  if (Array.isArray(data)) data.forEach(see);
  else if (data && typeof data === 'object') { see(data); for (const v of Object.values(data)) if (Array.isArray(v)) v.forEach(see); else see(v); }
}
/** The personality another player's character acts (Calm until a board has told us). */
export const personaOf = (code: string | null | undefined): Persona => (code && OTHERS.get(code)) || 'calm';
