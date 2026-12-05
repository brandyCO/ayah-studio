// One download for listening and keeping (owner decision 2026-12-05): a surah's recitation is fetched once, played
// from that same download as it arrives (MediaSource, so the first ayah starts at once) and, once the whole file is
// in, kept in Cache Storage `listen-audio` for offline listening (listenCache.ts). A seek outside what has arrived
// plays from the address itself for that play; the download carries on and is still kept.
import { keepDownloaded } from './listenCache';

type MS = typeof MediaSource;
const MSE = (): MS | null => {
  const M = ((globalThis as { ManagedMediaSource?: MS }).ManagedMediaSource ?? globalThis.MediaSource) as MS | undefined;
  try { return M && M.isTypeSupported('audio/mpeg') ? M : null; } catch { return null; }
};

export interface Streamed { src: string; /** this play's audio holds `sec` already */ has(sec: number): boolean; stop(): void }

const AHEAD = 90, BEHIND = 30; // seconds held in the player's buffer ahead of / behind the playhead

/** Play `url` from one download that is also kept. Null where the phone cannot (the address is then played as is). */
export function streamAndKeep(url: string, audio: HTMLAudioElement, tag?: string): Streamed | null {
  const M = MSE();
  if (!M || !url.startsWith('http')) return null;
  const ms = new M();
  const src = URL.createObjectURL(ms);
  if ('disableRemotePlayback' in audio) audio.disableRemotePlayback = true; // the iPhone's managed source asks for it
  const chunks: Uint8Array[] = [], ctl = new AbortController();
  let fed = 0, done = false, stopped = false, sb: SourceBuffer | null = null, wake: (() => void) | null = null;
  const nudge = () => { const w = wake; wake = null; w?.(); };
  const ended = () => sb ? (sb.buffered.length ? sb.buffered.end(sb.buffered.length - 1) : 0) : 0;
  const idle = () => new Promise<void>((ok) => { if (!sb?.updating) ok(); else sb.addEventListener('updateend', () => ok(), { once: true }); });

  async function feed() {
    while (!stopped) {
      if (fed >= chunks.length) {
        if (done) { await idle(); if (!stopped && ms.readyState === 'open') try { ms.endOfStream(); } catch { /* closed */ } return; }
        await new Promise<void>((ok) => { wake = ok; });
        continue;
      }
      if (!sb) return;
      if (ended() - audio.currentTime > AHEAD) { // far enough ahead: wait for the playhead
        await new Promise<void>((ok) => { const f = () => { audio.removeEventListener('timeupdate', f); ok(); }; audio.addEventListener('timeupdate', f); wake = f; });
        continue;
      }
      try {
        await idle();
        if (audio.currentTime > BEHIND && sb.buffered.length && sb.buffered.start(0) < audio.currentTime - BEHIND) {
          sb.remove(0, audio.currentTime - BEHIND);
          await idle();
        }
        sb.appendBuffer(chunks[fed] as BufferSource);
        await idle();
        fed++;
      } catch (e) {
        if ((e as DOMException)?.name === 'QuotaExceededError') { await new Promise((ok) => setTimeout(ok, 1000)); continue; }
        return; // the player gave this source up
      }
    }
  }

  ms.addEventListener('sourceopen', () => {
    try { sb = ms.addSourceBuffer('audio/mpeg'); } catch { return; }
    void feed();
  }, { once: true });

  void (async () => {
    try {
      const res = await fetch(url, { signal: ctl.signal });
      if (!res.ok || !res.body) throw new Error(String(res.status));
      // mp3quran sends a surah a reciter lacks from another reciter's folder: played, never kept.
      const keep = url.includes('archive.org/') || !res.url || res.url.slice(0, res.url.lastIndexOf('/')) === url.slice(0, url.lastIndexOf('/'));
      const rd = res.body.getReader();
      for (;;) {
        const { value, done: end } = await rd.read();
        if (end) break;
        if (value?.length) { chunks.push(value); nudge(); }
      }
      done = true; nudge();
      if (keep) await keepDownloaded(url, new Blob(chunks as BlobPart[], { type: 'audio/mpeg' }), tag);
    } catch {
      done = true; nudge(); // offline or refused: what came plays; nothing kept
    }
  })();

  return {
    src,
    has(sec) {
      if (!sb) return sec < 1;
      const b = sb.buffered;
      for (let i = 0; i < b.length; i++) if (sec >= b.start(i) && sec <= b.end(i) - 0.3) return true;
      return false;
    },
    stop() { stopped = true; if (!done) ctl.abort(); /* another surah: its download gives way */ nudge(); setTimeout(() => URL.revokeObjectURL(src), 1000); },
  };
}
