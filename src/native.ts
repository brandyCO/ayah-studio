// The phone apps (Capacitor, Android and iPhone): saving and sharing an exported video. In the WebView `<a download>`
// and navigator.share do nothing, so the file is written with @capacitor/filesystem (in pieces, never
// one huge string) to the public Movies folder, where the gallery shows it, and shared by its URI.
// The plugins are loaded only inside the app; the web build never downloads them.
import { Capacitor, registerPlugin } from '@capacitor/core';
import { PUBLIC_URL } from './cloud/config';
import { lang, t } from './i18n';

export const isNative = () => Capacitor.isNativePlatform();
/** The iPhone app (ios/, docs/ios.md). */
export const isIOS = () => Capacitor.getPlatform() === 'ios';
/** 'android' | 'ios' | 'web', for reports and usage counts. */
export const platform = () => Capacitor.getPlatform();
/** Whether this app build has one of our own native plugins (the iPhone has no widgets, Play font pack or
 *  Android media service; those parts hide or skip themselves). */
export const hasPlugin = (name: string) => isNative() && Capacitor.isPluginAvailable(name);
/** Screens drawn by the phone's own kit (or a bench's stand-in for it). */
export const kitOn = () => hasPlugin('NativeUi') || !!(globalThis as { __nui?: unknown }).__nui;

/** Our own small native plugin (android/…/MediaScanPlugin.java): adds a written file to the gallery now. */
const MediaScan = registerPlugin<{ scan(o: { path: string; mime: string }): Promise<void> }>('MediaScan');

const CHUNK = 3 * 1024 * 1024; // bytes per write (a multiple of 3: base64 without padding in between)

function base64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).slice(String(r.result).indexOf(',') + 1));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

export interface SavedFile {
  uri: string;
  /** Where it went, for the user ("Movies/Monaya"). */
  where: string;
}

/** Writes the video to Movies/Monaya (else Documents/Monaya, else the app's own folder). iPhone: to the
 *  app's Documents/Monaya (the Files app shows it), then copied into Photos (ios/App/App/MediaScanPlugin.swift). */
export async function saveVideo(blob: Blob, name: string, onProgress?: (f: number) => void): Promise<SavedFile> {
  const { Filesystem, Directory } = await import('@capacitor/filesystem');
  if (isIOS()) return saveVideoIOS(blob, name, onProgress);
  // Android 10 and older need the storage permission for the public folders (11+ doesn't).
  try {
    const p = await Filesystem.checkPermissions();
    if (p.publicStorage !== 'granted') await Filesystem.requestPermissions();
  } catch {
    /* the fallback below still works */
  }
  const targets = [
    { directory: Directory.ExternalStorage, path: `Movies/Monaya/${name}`, where: 'Movies/Monaya' },
    { directory: Directory.Documents, path: `Monaya/${name}`, where: 'Documents/Monaya' },
    { directory: Directory.External, path: name, where: "the app's own folder" },
  ];
  let lastErr: unknown;
  for (const t of targets) {
    try {
      for (let at = 0; at < blob.size || at === 0; at += CHUNK) {
        const data = await base64(blob.slice(at, at + CHUNK));
        if (at === 0) await Filesystem.writeFile({ directory: t.directory, path: t.path, data, recursive: true });
        else await Filesystem.appendFile({ directory: t.directory, path: t.path, data });
        onProgress?.(Math.min(1, (at + CHUNK) / blob.size));
      }
      const { uri } = await Filesystem.getUri({ directory: t.directory, path: t.path });
      if (t.directory !== Directory.External) {
        const path = decodeURIComponent(uri.replace(/^file:\/\//, ''));
        await MediaScan.scan({ path, mime: blob.type.split(';')[0] || 'video/mp4' }).catch((e) => console.warn('Media scan failed', e));
      }
      return { uri, where: t.where };
    } catch (e) {
      console.warn(`Could not save to ${t.where}`, e);
      lastErr = e;
      await Filesystem.deleteFile({ directory: t.directory, path: t.path }).catch(() => {});
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}

async function writeChunks(blob: Blob, directory: import('@capacitor/filesystem').Directory, path: string, onProgress?: (f: number) => void) {
  const { Filesystem } = await import('@capacitor/filesystem');
  for (let at = 0; at < blob.size || at === 0; at += CHUNK) {
    const data = await base64(blob.slice(at, at + CHUNK));
    if (at === 0) await Filesystem.writeFile({ directory, path, data, recursive: true });
    else await Filesystem.appendFile({ directory, path, data });
    onProgress?.(Math.min(1, (at + CHUNK) / blob.size));
  }
  return (await Filesystem.getUri({ directory, path })).uri;
}

async function saveVideoIOS(blob: Blob, name: string, onProgress?: (f: number) => void): Promise<SavedFile> {
  const { Directory } = await import('@capacitor/filesystem');
  const uri = await writeChunks(blob, Directory.Documents, `Monaya/${name}`, onProgress);
  const mime = blob.type.split(';')[0] || 'video/mp4';
  try {
    await MediaScan.scan({ path: uri, mime });
    return { uri, where: t('ios.photos') };
  } catch (e) {
    // Photos access refused: the file is still in Files → On My iPhone → Monaya, and Share works.
    console.warn('Not added to Photos', e);
    return { uri, where: t('ios.files') };
  }
}

/** Opens the Android share sheet (Instagram, TikTok, WhatsApp …) for a saved file. */
export async function shareFile(uri: string, title: string, text?: string) {
  const { Share } = await import('@capacitor/share');
  await Share.share({ files: [uri], dialogTitle: title, ...(text ? { text } : {}) });
}

/** Opens the share sheet for several saved files at once (WhatsApp Status takes them in order). */
export async function shareFiles(uris: string[], title: string, text?: string) {
  const { Share } = await import('@capacitor/share');
  await Share.share({ files: uris, dialogTitle: title, ...(text ? { text } : {}) });
}

/** Writes a text file to the app's cache and opens the share sheet for it (data export). */
export async function shareTextFile(name: string, text: string) {
  const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem');
  const { uri } = await Filesystem.writeFile({ directory: Directory.Cache, path: name, data: text, encoding: Encoding.UTF8 });
  await shareFile(uri, name);
}

/** Addresses with their own link preview (files/share.js on the public web app): an ayah or surah, a reel look,
 *  and the invites. Shared as real paths (`/s/11/90`), because link previews never see what follows a `#`. */
const PREVIEWED = /^#\/((?:s|t|rf|rc|rb|bp|relight|join)\/[^?#]+)$/;

/** A link to an app address (e.g. `#/rc/CODE`) that works for anyone. It opens the installed app on that address
 *  (iPhone Universal Links, Android App Links: `public/.well-known/`, AndroidManifest), else the store listing once
 *  `public/i/stores.json` says the app is there, else the web app (`public/i/index.html`). Addresses with a preview
 *  become `{PUBLIC_URL}s/11/90` (own banner and title; Arabic titles with `?l=ar`; files/share.js sends the visitor
 *  on through /i/), the rest `{PUBLIC_URL}i/#/…`. Always the public site, also inside the apps (https://localhost). */
export const shareableLink = (hash: string) => {
  const m = PREVIEWED.exec(hash);
  if (m) return `${PUBLIC_URL}${m[1]}${lang() === 'ar' ? '?l=ar' : ''}`;
  return `${PUBLIC_URL}i/${hash}`;
};

/** iPhone ExportServicePlugin.swift (Android dropped its background export service 2026-12-08; there exportGuard() does nothing). */
interface ExportServicePlugin {
  start(o: { title: string; cancel: string; channel: string }): Promise<void>;
  progress(o: { percent: number }): Promise<void>;
  stop(): Promise<void>;
  addListener(event: 'cancel', fn: () => void): Promise<{ remove(): Promise<void> }>;
}
const ExportService = registerPlugin<ExportServicePlugin>('ExportService');

let guards = 0;

export interface ExportGuard {
  progress(fraction: number): void;
  stop(): void;
}

/**
 * Android app: while a reel is being made, a foreground service with a progress notification keeps
 * the app running when the user leaves it or turns the screen off; Cancel there calls `onCancel`.
 * Elsewhere (web) it does nothing.
 */
export function exportGuard(title: string, cancel: string, onCancel: () => void): ExportGuard {
  if (!hasPlugin('ExportService')) return { progress() {}, stop() {} };
  let last = -1;
  let stopped = false;
  guards++;
  const listener = ExportService.addListener('cancel', onCancel).catch(() => null);
  const started = ExportService.start({ title, cancel, channel: t('notif.exportChannel') }).catch((e) => console.warn('Export service not started', e));
  return {
    progress(f) {
      const pct = Math.round(f * 100);
      if (stopped || pct === last) return;
      last = pct;
      void ExportService.progress({ percent: pct }).catch(() => {});
    },
    stop() {
      if (stopped) return;
      stopped = true;
      // One service for every guard (an export and reciter downloads may overlap): it ends with the last one.
      // Only after start() has answered, so the phone never sees a stop before its start.
      if (--guards === 0) void started.then(() => { if (guards === 0) return ExportService.stop(); }).catch(() => {});
      void listener.then((l) => l?.remove());
    },
  };
}

/** Our native media service (android/…/PlaybackService.java): keeps the Listen player alive in the background. */
interface PlaybackServicePlugin {
  show(o: { title: string; text: string; playing: boolean; labels: string[]; channel: string; album?: string;
    art?: string; color?: string; pos?: number; dur?: number; rate?: number }): Promise<void>;
  hide(): Promise<void>;
  addListener(event: 'button', fn: (e: { b: MediaButton; ms?: number }) => void): Promise<{ remove(): Promise<void> }>;
}
const PlaybackService = registerPlugin<PlaybackServicePlugin>('PlaybackService');
let playbackListener: Promise<unknown> | null = null;
export type MediaButton = 'prev' | 'toggle' | 'play' | 'pause' | 'next' | 'stop' | 'seek';
/** The media card's extras: the cover (a PNG data URL, sent only when it changed), where it is and how long (ms). */
export interface MediaCard { album?: string; art?: string; /** the card's colour (#rrggbb), the theme's */ color?: string; pos?: number; dur?: number; rate?: number }
let artSent = '';

/**
 * Android app: while the Listen player is open, a media notification (previous / play-pause / next / stop)
 * and a foreground service keep the recitation going when the user leaves the app or the screen goes off.
 * `show` again updates it; `hide` ends it. Elsewhere (web) it does nothing.
 */
export const listenGuard = {
  show(title: string, text: string, playing: boolean, labels: string[], onButton: (b: MediaButton, ms?: number) => void, card: MediaCard = {}) {
    // iPhone: the recitation keeps playing by itself (background audio, AppDelegate.swift) with the page's
    // Media Session on the lock screen, so there is no service to start.
    if (!hasPlugin('PlaybackService')) return;
    playbackListener ??= PlaybackService.addListener('button', (e) => listenGuard.onButton?.(e.b, e.ms)).catch(() => null);
    listenGuard.onButton = onButton;
    const { art, ...rest } = card;
    const newArt = art && art !== artSent ? art.replace(/^data:image\/\w+;base64,/, '') : undefined;
    if (art) artSent = art;
    void PlaybackService.show({ title, text, playing, labels, channel: t('notif.listenChannel'), ...rest, ...(newArt ? { art: newArt } : {}) })
      .catch(() => { if (newArt) artSent = ''; });
  },
  hide() {
    if (!hasPlugin('PlaybackService')) return;
    listenGuard.onButton = null;
    artSent = ''; // a new service starts without a cover
    void PlaybackService.hide().catch(() => {});
  },
  onButton: null as ((b: MediaButton, ms?: number) => void) | null,
};
