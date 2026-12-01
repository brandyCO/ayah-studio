// The character player's worker (folkPlay.ts): it draws the path's people on canvases the page handed over, so a busy page
// never makes them stutter. Their parts come from the drawing worker (folkBuild.ts) through a channel of their own.
import { player, type Msg, type Req } from './folkPlay';
const g = self as unknown as { requestAnimationFrame?: (f: (t: number) => void) => number };
let port: MessagePort | null = null;
const waiting: Req[] = [];
const handle = player((f) => (g.requestAnimationFrame ? g.requestAnimationFrame(f) : setTimeout(() => f(performance.now()), 16)),
  (o) => self.postMessage(o), (r) => (port ? port.postMessage(r) : waiting.push(r)));
self.onmessage = (e: MessageEvent<Msg | { t: 'port'; port: MessagePort }>) => {
  const d = e.data;
  if (d.t === 'port') {
    port = d.port;
    port.onmessage = (m: MessageEvent<Msg>) => handle(m.data);
    for (const r of waiting.splice(0)) port.postMessage(r);
  } else handle(d);
};
