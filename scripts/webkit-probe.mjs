// Why a screen with several bendy characters can crash WebKit (2026-12-01: Ranks crashed 2 of 4 times with the bendy
// player on, never with it off). The same screen in variants made from outside the app (init scripts, no app change):
// base (load, reload), stay (no reload, 20 s), keep (every handed-over canvas kept referenced), max1 (only the first
// canvas handed to the worker), off (bendy off). Logs the step each crash happened in.
// Usage: node scripts/webkit-probe.mjs URL OUT [rounds] [hash]
import { webkit, devices } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const [url, out, rounds = '4', hash = '#/ranks'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const FLAGS = ['onboarded', 'tourSeen', 'mushafHint', 'mushafAsked', 'guideSeen', 'mushafKept', 'listenMoved', 'fsDone'];
const VARIANTS = {
  // Since 2026-12-01 WebKit plays the characters on the page (stageHost.ts `canWorker()`): `bendy = worker` hands the
  // canvases to the worker as before, to see whether a newer WebKit still crashes with it.
  force: { reload: true, init: `localStorage.setItem('bendy','worker');` },
  base: { reload: true, init: '' },
  stay: { reload: false, init: '' },
  keep: { reload: true, init: `window.__keep=[];const t=HTMLCanvasElement.prototype.transferControlToOffscreen;HTMLCanvasElement.prototype.transferControlToOffscreen=function(){window.__keep.push(this);return t.call(this);};` },
  max1: { reload: true, init: `let n=0;const t=HTMLCanvasElement.prototype.transferControlToOffscreen;HTMLCanvasElement.prototype.transferControlToOffscreen=function(){if(this.classList.contains('fg-bc')&&++n>1)throw new Error('probe');return t.call(this);};` },
  off: { reload: true, init: `localStorage.setItem('bendy','off');` },
  // Without screenshots (Playwright's screenshot reads the page back, OffscreenCanvas placeholders included), the
  // second with the page scrolled up and down meanwhile.
  noshot: { reload: true, init: '', shot: false },
  scroll: { reload: true, init: '', shot: false, scroll: true },
};
const ONLY = process.env.ONLY ? new RegExp(`^(${process.env.ONLY})$`) : null;
const log = [], tally = {};
const b = await webkit.launch();
for (const [name, v] of Object.entries(VARIANTS)) {
  if (ONLY && !ONLY.test(name)) continue;
  tally[name] = { rounds: 0, crashes: 0, steps: [] };
  for (let r = 0; r < +rounds; r++) {
    const c = await b.newContext({ ...devices[r % 2 ? 'iPhone SE' : 'iPhone 13'], colorScheme: r % 2 ? 'dark' : 'light' });
    await c.addInitScript(`try{${FLAGS.map((k) => `localStorage.setItem('${k}','1');`).join('')}localStorage.setItem('rankFigure','02100043340100');${v.init}}catch(e){}`);
    const p = await c.newPage();
    let step = 'start';
    const t0 = Date.now();
    let crashed = false;
    p.on('crash', () => { crashed = true; tally[name].crashes++; tally[name].steps.push(`${step}@${((Date.now() - t0) / 1000).toFixed(1)}s`); });
    p.on('pageerror', (e) => log.push(`[${name}#${r}] PAGEERROR ${e.message}`));
    const wait = async (ms) => {
      const end = Date.now() + ms;
      let k = 0;
      while (!crashed && Date.now() < end) {
        await new Promise((res) => setTimeout(res, 250));
        if (v.scroll && !crashed) await p.mouse.wheel(0, ++k % 8 < 4 ? 300 : -300).catch(() => {});
      }
    };
    const shot = async (file) => { if (v.shot !== false && !crashed) await p.screenshot({ path: file, timeout: 15000 }); };
    try {
      step = 'load'; await p.goto(url + hash, { waitUntil: 'load', timeout: 60000 });
      step = 'wait1'; await wait(6000);
      if (!crashed) { step = 'shot1'; await shot(`${out}/${name}-${r}-a.png`); }
      if (v.reload && !crashed) {
        step = 'reload'; await p.reload({ waitUntil: 'load', timeout: 60000 });
        step = 'wait2'; await wait(6000);
        if (!crashed) { step = 'shot2'; await shot(`${out}/${name}-${r}-b.png`); }
      } else if (!crashed) {
        step = 'wait2'; await wait(14000);
        if (!crashed) { step = 'shot2'; await shot(`${out}/${name}-${r}-b.png`); }
      }
      if (!crashed) { const n = await p.evaluate(() => document.querySelectorAll('canvas.fg-bc').length).catch(() => -1); log.push(`[${name}#${r}] ok, ${n} bendy canvases`); }
    } catch (e) { log.push(`[${name}#${r}] ${step}: ${e.message.split('\n')[0]}`); }
    tally[name].rounds++;
    await c.close().catch(() => {});
  }
}
await b.close();
const sum = Object.entries(tally).map(([k, v]) => `${k}: ${v.crashes} crashes in ${v.rounds} rounds ${v.steps.join(' ')}`).join('\n');
writeFileSync(`${out}/log.txt`, `${sum}\n\n${log.join('\n')}\n`);
console.log(sum);
console.log(log.join('\n'));
