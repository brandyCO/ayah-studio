// The character player's drawing worker: draws each person's parts from their vector shapes (folkDraw.ts) and hands the
// pictures to the player's worker (folkWorker.ts) through their channel, so neither the page nor the moving people wait
// for it. Resting looks are drawn before the rest (a happy face, a wave).
import { bitmaps, pieces, type Pose } from './folkDraw';
import { key, type Req } from './folkPlay';
import type { Xp } from './figure';
let port: MessagePort | null = null;
const queue: Req[] = [];
let busy = false;
async function run() {
  if (busy || !port) return;
  busy = true;
  while (queue.length) {
    const r = queue.shift()!;
    const ps = await pieces(r.code, r.pose as Pose, (r.face || null) as Xp | null, r.want, r.px).catch(() => ({}) as Awaited<ReturnType<typeof pieces>>);
    const list = [...r.want].map((k) => ({ key: key(r.code, k, r.pose, r.face, r.px), p: ps[k] ? ps[k].p : null }));
    port.postMessage({ t: 'pieces', list }, bitmaps(ps));
  }
  busy = false;
}
self.onmessage = (e: MessageEvent<{ port: MessagePort }>) => {
  port = e.data.port;
  port.onmessage = (m: MessageEvent<Req>) => {
    const r = m.data;
    if (r.base) { const i = queue.findIndex((q) => !q.base); queue.splice(i < 0 ? queue.length : i, 0, r); } else queue.push(r);
    void run();
  };
};
