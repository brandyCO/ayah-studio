// Per-device UI preferences (best effort: storage can be unavailable). The ones in SYNCED_PREFS
// follow the user's account across devices (src/cloud/sync.ts): each change records when it was made,
// and the newest change wins.
export const SYNCED_PREFS = ['readerMode', 'reelReciter', 'reelLook', 'timeTint', 'lastRead', 'translation', 'brandTheme', 'journeyPlan', 'pageSeconds'] as const;
type SyncedPref = (typeof SYNCED_PREFS)[number];

function prefTimes(): Record<string, number> {
  try {
    const v: unknown = JSON.parse(localStorage.getItem('prefsAt') ?? '{}');
    return v && typeof v === 'object' ? (v as Record<string, number>) : {};
  } catch {
    return {};
  }
}

/** Records that a synced preference changed now. */
export function touchPref(key: SyncedPref) {
  try {
    localStorage.setItem('prefsAt', JSON.stringify({ ...prefTimes(), [key]: Date.now() }));
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent('prefs-changed', { detail: key }));
}

/** Gives a synced preference set before it was synced a change time (only when it has none). */
export function seedPrefTime(key: SyncedPref, at: number) {
  const times = prefTimes();
  if (times[key] || !(at > 0)) return;
  try {
    localStorage.setItem('prefsAt', JSON.stringify({ ...times, [key]: at }));
  } catch {
    /* ignore */
  }
}

/** Synced preferences with their change times (for syncing). */
export function prefRecords(): Record<string, { v: string | null; at: number }> {
  const at = prefTimes();
  const out: Record<string, { v: string | null; at: number }> = {};
  for (const k of SYNCED_PREFS) {
    try {
      out[k] = { v: localStorage.getItem(k), at: at[k] ?? 0 };
    } catch {
      /* ignore */
    }
  }
  return out;
}

/** True when this device holds a newer choice than `remote` for any of `keys` (default: all synced
 *  preferences), so the document has to be sent again. */
export function prefsBehind(remote: unknown, keys: readonly string[] = SYNCED_PREFS): boolean {
  const times = prefTimes();
  const r = remote && typeof remote === 'object' ? (remote as Record<string, { at?: unknown }>) : {};
  return keys.some((k) => (times[k] ?? 0) > (typeof r[k]?.at === 'number' ? (r[k].at as number) : 0));
}

/** Takes the newer value of each preference from another device. Returns true if any changed. */
export function mergePrefs(remote: unknown): boolean {
  if (!remote || typeof remote !== 'object') return false;
  const times = prefTimes();
  let changed = false;
  for (const k of SYNCED_PREFS) {
    const r = (remote as Record<string, { v?: unknown; at?: unknown }>)[k];
    if (!r || typeof r.at !== 'number' || r.at <= (times[k] ?? 0)) continue;
    if (r.v !== null && typeof r.v !== 'string') continue;
    if (typeof r.v === 'string' && r.v.length > 20000) continue;
    try {
      if (r.v === null) localStorage.removeItem(k);
      else localStorage.setItem(k, r.v);
      times[k] = r.at;
      changed = true;
    } catch {
      /* ignore */
    }
  }
  if (changed) {
    try {
      localStorage.setItem('prefsAt', JSON.stringify(times));
    } catch {
      /* ignore */
    }
  }
  return changed;
}
export type ReaderMode = 'mushaf' | 'translation';

export function readerMode(): ReaderMode {
  try {
    return localStorage.getItem('readerMode') === 'translation' ? 'translation' : 'mushaf';
  } catch {
    return 'mushaf';
  }
}

export function setReaderMode(m: ReaderMode) {
  try {
    localStorage.setItem('readerMode', m);
  } catch {
    /* ignore */
  }
  touchPref('readerMode');
}

/** Last reciter picked in the editor (QDC id); also used for the length estimate while selecting. */
export function reelReciter(fallback: number): number {
  try {
    const v = Number(localStorage.getItem('reelReciter'));
    return Number.isInteger(v) && v > 0 ? v : fallback;
  } catch {
    return fallback;
  }
}

export function setReelReciter(id: number) {
  try {
    localStorage.setItem('reelReciter', String(id));
  } catch {
    /* ignore */
  }
  touchPref('reelReciter');
}

/** The look of the last reel (text mode, mood settings, colours, pacing…), applied to the next one. */
export function reelLook(): unknown {
  try {
    const look = JSON.parse(localStorage.getItem('reelLook') ?? 'null');
    // Owner decision 2026-10-29: looks no longer add a pause between ayat (the recitation plays as
    // recorded). A look remembered from before loses its added pause once; a pause chosen later stays.
    if (look && typeof look === 'object' && !localStorage.getItem('pauseReset')) {
      localStorage.setItem('pauseReset', '1');
      if ((look as { pause?: number }).pause) {
        (look as { pause?: number }).pause = 0;
        localStorage.setItem('reelLook', JSON.stringify(look));
      }
    }
    // Owner decision 2026-10-31: the small Ayah Studio mark is on by default. It was off before, so a look
    // remembered from then turns it on once; turning it off afterwards stays off.
    if (look && typeof look === 'object' && !localStorage.getItem('markDefault')) {
      localStorage.setItem('markDefault', '1');
      if ((look as { watermark?: boolean }).watermark === false) {
        (look as { watermark?: boolean }).watermark = true;
        localStorage.setItem('reelLook', JSON.stringify(look));
      }
    }
    return look;
  } catch {
    return null;
  }
}

export function setReelLook(look: unknown) {
  try {
    localStorage.setItem('reelLook', JSON.stringify(look));
  } catch {
    /* ignore */
  }
  touchPref('reelLook');
}

/** Where the user was reading (`#/s/{surah}/{ayah}`): the app reopens there; Al-Fatiha the first time. */
const READ = /^#\/s\/\d{1,3}(\/\d{1,3})?$/;
/** Journey mode (owner decision 2026-11-30): the first tab is "My path" and opens the Learn path instead of the
 *  mushaf, for people who like to memorise step by step. Off by default; synced with the account (cloud/kv.ts). */
export function pathMode(): boolean {
  return false; // the path has its own Learn tab now (Marwan 2026-12-05): the mushaf never turns into a path
}
export function setPathMode(on: boolean) {
  try { localStorage.setItem('learnPathMode', on ? 'on' : 'off'); } catch { /* ignore */ }
  window.dispatchEvent(new Event('path-mode'));
}

export function lastRead(): string {
  try {
    const h = localStorage.getItem('lastRead');
    if (h && READ.test(h)) return h;
  } catch {
    /* ignore */
  }
  return '#/s/1';
}

export function setLastRead(hash: string) {
  if (!READ.test(hash)) return;
  try {
    if (localStorage.getItem('lastRead') === hash) return;
    localStorage.setItem('lastRead', hash);
  } catch {
    /* ignore */
  }
  touchPref('lastRead');
}

/** The first-run tour (src/ui/tour.ts) was shown or skipped on this device. */
export function tourSeen(): boolean {
  try {
    return !!localStorage.getItem('tourSeen');
  } catch {
    return true; // no storage: never nag
  }
}
/** The onboarding conversation was finished on this device (owner 2026-12-01: required for everyone who is not signed
 *  in, also people who used the app before it existed). Signed-in people skip it (they chose "I already have an account"). */
export function onboarded(): boolean {
  try { return !!localStorage.getItem('onboarded'); } catch { return true; }
}
export function markOnboarded() {
  try { localStorage.setItem('onboarded', '1'); } catch { /* ignore */ }
}
export function markTourSeen() {
  try {
    localStorage.setItem('tourSeen', '1');
  } catch {
    /* ignore */
  }
}

/** Export size last picked in the studio (1080P / 720P), this device only. */
export function exportQuality(): 1920 | 1280 {
  try {
    return localStorage.getItem('exportQuality') === '1280' ? 1280 : 1920;
  } catch {
    return 1920;
  }
}
export function setExportQuality(q: 1920 | 1280) {
  try {
    localStorage.setItem('exportQuality', String(q));
  } catch {
    /* ignore */
  }
}
