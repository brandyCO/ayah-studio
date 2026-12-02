// The native frame moves (src/native/shellMove.ts, ShellPlugin.java / .swift) played back in a browser: `freeze` copies
// the page into a still layer (a DOM copy, where the phone takes a picture of the glass), `play` moves it and the page
// as the phones do. Calls and their times land in `__shellLog` for the checks (scripts/shell-bench.mjs).
type J = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const log: J[] = ((globalThis as J).__shellLog = []);
let pic: HTMLElement | null = null;
const EASE = 'cubic-bezier(.2,.85,.25,1)';
function end() {
  pic?.remove(); pic = null;
  document.getElementById('app')!.style.transform = '';
  for (const d of document.querySelectorAll<HTMLElement>('dialog[open]')) d.style.transform = '';
}
(globalThis as J).__shell = async (k: string, o: J) => {
  log.push({ k, o, t: performance.now() });
  if (k === 'freeze') {
    end();
    const app = document.getElementById('app')!;
    pic = document.createElement('div');
    pic.style.cssText = `position:fixed;inset:0;overflow:hidden;z-index:2147483600;background:var(--bg,#000);pointer-events:auto`;
    const c = app.cloneNode(true) as HTMLElement;
    c.removeAttribute('id');
    c.style.cssText = `position:absolute;left:0;top:${-scrollY}px;width:100%`;
    pic.append(c);
    document.body.append(pic);
    return;
  }
  if (k === 'thaw') { end(); return; }
  if (k === 'stat') return { frames: 0, slow: 0, worst: 0, ms: 0 };
  if (k !== 'play' || !pic) return;
  const W = innerWidth, dir = o.rtl ? -1 : 1, ms = o.kind === 'fade' ? Math.min(o.ms, 220) : o.ms;
  const app = document.getElementById('app')!, p = pic;
  let a: Animation;
  if (o.kind === 'push') {
    p.style.zIndex = '-1'; app.style.position = 'relative'; app.style.zIndex = '1';
    a = app.animate([{ transform: `translateX(${dir * W}px)` }, { transform: 'none' }], { duration: ms, easing: EASE });
    p.animate([{ transform: 'none' }, { transform: `translateX(${-dir * W * 0.28}px)` }], { duration: ms, easing: EASE, fill: 'forwards' });
  } else if (o.kind === 'pop') {
    a = p.animate([{ transform: 'none' }, { transform: `translateX(${dir * W}px)` }], { duration: ms, easing: EASE, fill: 'forwards' });
    app.animate([{ transform: `translateX(${-dir * W * 0.28}px)` }, { transform: 'none' }], { duration: ms, easing: EASE });
  } else if (o.kind === 'up') {
    const d = [...document.querySelectorAll<HTMLElement>('dialog[open]')].pop();
    p.remove(); pic = null;
    a = d ? d.animate([{ transform: `translateY(${innerHeight - o.top}px)` }, { transform: 'none' }], { duration: ms, easing: EASE }) : app.animate([], 1);
  } else a = p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: 'forwards' });
  await a.finished.catch(() => {});
  log.push({ k: 'ended', t: performance.now() });
  end();
};
