// Favourite reciters' recitations kept on this device for good (owner request 2026-10-31): one Cache
// Storage cache per reciter (`kept-reciter-{id}`, never trimmed; removed only by the user), filled by
// src/data/reciterDownload.ts. Every audio read checks it first, so a kept surah plays and makes reels
// without the network: the Range slices for reels (audioCache.ts), whole everyayah files, the Listen tab.
export const keptCache = (id: number) => `kept-reciter-${id}`;

// In the apps the favourites' audio is downloaded by the phone itself (BgDownload: on with the app closed too) into the
// app's files folder, `kept/{reciter}/{file name from the address}` (reciterDownload.ts).
export const keptName = (url: string) => url.replace(/^https?:\/\//, '').replace(/[^A-Za-z0-9._-]/g, '_');
let files: Promise<Map<string, string>> | null = null; // file name → local URL the web view can load
function phoneFiles(): Promise<Map<string, string>> {
  files ??= (async () => {
    const out = new Map<string, string>();
    const { Capacitor } = await import('@capacitor/core');
    if (!Capacitor.isNativePlatform() || !Capacitor.isPluginAvailable('BgDownload')) return out;
    const { Filesystem, Directory } = await import('@capacitor/filesystem');
    let ids: string[] = [];
    try { ids = Object.keys(JSON.parse(localStorage.getItem('favKept') ?? '{}')); } catch { /* none */ }
    for (const id of ids) {
      const r = await Filesystem.readdir({ directory: Directory.Data, path: `kept/${id}` }).catch(() => ({ files: [] }));
      if (!r.files.length) continue;
      const { uri } = await Filesystem.getUri({ directory: Directory.Data, path: `kept/${id}` });
      const base = Capacitor.convertFileSrc(uri).replace(/\/+$/, '');
      for (const f of r.files) { const n = typeof f === 'string' ? f : f.name; if (!n.endsWith('.part')) out.set(n, `${base}/${n}`); }
    }
    return out;
  })().catch(() => new Map());
  return files;
}
/** The phone's own kept file for `url` (a URL the web view loads), or null. */
async function phoneFile(url: string): Promise<string | null> {
  if (!anyKept()) return null;
  return (await phoneFiles()).get(keptName(url)) ?? null;
}

const blobs = new Map<string, Blob>();

/** The kept copy of a recitation file, or null. */
export async function keptBlob(url: string): Promise<Blob | null> {
  const hit = blobs.get(url);
  if (hit) return hit;
  const local = await phoneFile(url);
  if (local) {
    try { const b = await (await fetch(local)).blob(); blobs.set(url, b); return b; } catch { /* gone: the caches below */ }
  }
  if (typeof caches === 'undefined' || (!anyKept() && !anyListened())) return null;
  try {
    const res = await caches.match(url);
    if (!res?.ok || !/audio|mpeg|octet/.test(res.headers.get('Content-Type') ?? 'audio')) return null;
    const b = await res.blob();
    if (anyListened()) void import('./listenCache').then((m) => m.touchListened(url)).catch(() => {});
    if (blobs.size >= 24) blobs.delete(blobs.keys().next().value!);
    blobs.set(url, b);
    return b;
  } catch {
    return null;
  }
}

/** Whether anything was kept from listening (listenCache.ts). */
const anyListened = () => {
  try { return (localStorage.getItem('listenKept') ?? '{}') !== '{}'; } catch { return false; }
};

/** Whether any reciter has files kept (skips the cache lookups for everyone else). */
const anyKept = () => {
  try { return (localStorage.getItem('favKept') ?? '{}') !== '{}'; } catch { return false; }
};

export function forgetKept() {
  blobs.clear();
  files = null;
  for (const u of urls.values()) URL.revokeObjectURL(u);
  urls.clear();
}

const urls = new Map<string, string>();
/** What an <audio> element should load: a local object URL for a kept file, else the URL itself. */
export async function playableUrl(url: string): Promise<string> {
  const have = urls.get(url);
  if (have) return have;
  const local = await phoneFile(url); // played from the file itself
  if (local) return local;
  const b = await keptBlob(url);
  if (!b) return url;
  const u = URL.createObjectURL(b.type ? b : b.slice(0, b.size, 'audio/mpeg'));
  urls.set(url, u);
  if (urls.size > 8) {
    const [k, v] = urls.entries().next().value!;
    urls.delete(k);
    URL.revokeObjectURL(v);
  }
  return u;
}
