// Files that come after the install (owner decision 2026-11-30, "make the install lighter"): the Android APK and the
// iPhone app leave out the big files that only some readers need right away — mushaf page fonts 4–604 (~95 MB), the
// translations other than English, the hadith lists other than English and Arabic. The app downloads them quietly
// in the background from the moment it opens (nearest to what the reader is doing first) and keeps them in its own
// data folder (Directory.Data: never cleared by the system, kept across updates). A file is written as `.part` and
// renamed when whole, so a download cut by the app closing or the connection dropping simply starts that file again
// next time; finished files are never fetched twice.
//
// Builds with VITE_LATE_FILES=1 only (android.yml, ios.yml, release.yml). The web build and older test builds keep
// every file where it always was.

import { afterMoment } from '../quiet';
import { Capacitor } from '@capacitor/core';
import { PUBLIC_URL } from '../cloud/config';
import { FILES, timedFetch } from '../net';

export const LATE_FILES = import.meta.env.VITE_LATE_FILES === '1' && Capacitor.isNativePlatform();

const ROOT = 'late';
/** Data files change with the data version; fonts never do. Kept data files sit under their version. */
const DATA_DIR = `data-${__DATA_VERSION__}`;
const keptPath = (path: string) => `${ROOT}/${path.startsWith('data/') ? DATA_DIR + path.slice(4) : path}`;

type FS = typeof import('@capacitor/filesystem');
let fsP: Promise<FS> | null = null;
const fs = () => (fsP ??= import('@capacitor/filesystem'));

let baseP: Promise<string> | null = null;
/** The kept folder as a URL the web view can load (fonts, fetch). */
function base(): Promise<string> {
  baseP ??= fs().then(async ({ Filesystem, Directory }) => {
    await Filesystem.mkdir({ directory: Directory.Data, path: ROOT, recursive: true }).catch(() => {});
    const { uri } = await Filesystem.getUri({ directory: Directory.Data, path: ROOT });
    return Capacitor.convertFileSrc(uri).replace(/\/+$/, '');
  });
  baseP.catch(() => (baseP = null));
  return baseP;
}
const localUrl = async (path: string) => `${await base()}/${keptPath(path).slice(ROOT.length + 1)}`;

/** Per folder: the names of the whole files kept there (read once, then kept up to date). Read again when the app comes
 *  back: the phone's own download (FontDownloadWorker.java) adds fonts while the app is away. */
const lists = new Map<string, Promise<Set<string>>>();
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') lists.clear(); });
function listOf(dir: string): Promise<Set<string>> {
  if (!lists.has(dir)) {
    const p = fs().then(async ({ Filesystem, Directory }) => {
      const r = await Filesystem.readdir({ directory: Directory.Data, path: dir }).catch(() => ({ files: [] }));
      return new Set(r.files.map((f) => (typeof f === 'string' ? f : f.name)).filter((n) => !n.endsWith('.part')));
    });
    lists.set(dir, p);
  }
  return lists.get(dir)!;
}
const split = (path: string) => {
  const k = keptPath(path);
  const i = k.lastIndexOf('/');
  return { dir: k.slice(0, i), name: k.slice(i + 1) };
};

/** Whether `path` (e.g. "fonts/qcf-v2/p5.woff2", "data/tr/ur.jalandhry.json") is on the phone. */
export async function isKept(path: string): Promise<boolean> {
  const { dir, name } = split(path);
  return (await listOf(dir)).has(name);
}
/** The names kept in a folder of the site ("fonts/qcf-v2"). */
export const keptIn = (dir: string) => listOf(keptPath(`${dir}/x`).replace(/\/x$/, ''));

function base64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).replace(/^data:[^,]*,/, ''));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

const inFlight = new Map<string, Promise<void>>();
/** Download `path` from Cloudflare (or the site when Cloudflare does not answer) and keep it. */
export function keepFile(path: string, ms = 20000): Promise<void> {
  if (!inFlight.has(path)) {
    const p = (async () => {
      if (await isKept(path)) return;
      const v = path.startsWith('data/') ? `?v=${__DATA_VERSION__}` : '';
      const urls = [FILES && `${FILES}/${path}${v}`, `${PUBLIC_URL}${path}${v}`].filter(Boolean) as string[];
      let res: Response | null = null;
      for (const u of urls) {
        res = await timedFetch(u, { priority: 'low' } as RequestInit, ms).catch(() => null);
        if (res?.ok) break;
      }
      if (!res?.ok) throw new Error(`${path}: ${res ? `HTTP ${res.status}` : 'no connection'}`);
      // Through the native bridge: never while a reward moment plays (quiet.ts).
      await afterMoment();
      const data = await base64(await res.blob());
      const { Filesystem, Directory } = await fs();
      const { dir, name } = split(path);
      const part = `${dir}/${name}.part`;
      await Filesystem.writeFile({ directory: Directory.Data, path: part, data, recursive: true });
      await Filesystem.rename({ directory: Directory.Data, from: part, to: `${dir}/${name}`, toDirectory: Directory.Data });
      (await listOf(dir)).add(name);
    })();
    inFlight.set(path, p);
    void p.catch(() => {}).finally(() => inFlight.delete(path));
  }
  return inFlight.get(path)!;
}

/** A URL for a kept file (null when it is not on the phone yet). */
export async function keptUrl(path: string): Promise<string | null> {
  return (await isKept(path)) ? localUrl(path) : null;
}

/** The file: from the phone when kept, else downloaded (and kept) now. Fails offline when it was never kept. */
export async function fetchLate(path: string, ms = 15000): Promise<Response> {
  let url = await keptUrl(path);
  if (!url) { await keepFile(path, ms); url = await localUrl(path); }
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`);
  return r;
}

/** Data files kept for an older data version are dropped once after an update (their new versions download again). */
export async function dropOldData() {
  if (!LATE_FILES) return;
  try {
    if (localStorage.getItem('lateData') === DATA_DIR) return;
    const { Filesystem, Directory } = await fs();
    const r = await Filesystem.readdir({ directory: Directory.Data, path: ROOT }).catch(() => ({ files: [] }));
    for (const f of r.files) {
      const n = typeof f === 'string' ? f : f.name;
      if (n.startsWith('data-') && n !== DATA_DIR) await Filesystem.rmdir({ directory: Directory.Data, path: `${ROOT}/${n}`, recursive: true }).catch(() => {});
    }
    localStorage.setItem('lateData', DATA_DIR);
  } catch { /* next start */ }
}
