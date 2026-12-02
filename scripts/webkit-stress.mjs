// Opens screens with characters in WebKit as an iPhone again and again (a WebKit crash was seen once on a reload,
// 2026-12-01): the first screen, Me with a character, Goals, Ranks, the Learn path's people; with the bendy player on
// and off (on WebKit the player plays on the page unless `bendy = worker`, stageHost.ts `canWorker()`). Counts crashes
// and page errors and keeps a screenshot of each. Usage: node scripts/webkit-stress.mjs URL OUT [rounds]
import { webkit, devices } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const [url, out, rounds = '4'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const log = [];
const tally = {};
const b = await webkit.launch();
const FLAGS = ['onboarded', 'tourSeen', 'mushafHint', 'mushafAsked', 'guideSeen', 'mushafKept', 'listenMoved', 'fsDone'];
const routes = [['first', '', false], ['me', '#/me', true], ['goals', '#/goals', true], ['ranks', '#/ranks', true], ['learn', '#/learn', true]];
for (const bendy of ['on', 'off']) {
  for (const [name, hash, set] of routes) {
    const key = `${name}-${bendy}`;
    tally[key] = { loads: 0, crashes: 0, errors: 0 };
    for (let r = 0; r < +rounds; r++) {
      const c = await b.newContext({ ...devices[r % 2 ? 'iPhone SE' : 'iPhone 13'], colorScheme: r % 2 ? 'dark' : 'light' });
      await c.addInitScript(([bendy, set, FLAGS]) => {
        try {
          if (bendy === 'off') localStorage.setItem('bendy', 'off');
          if (set) { for (const k of FLAGS) localStorage.setItem(k, '1'); localStorage.setItem('rankFigure', '02100043340100'); }
        } catch { /* */ }
      }, [bendy, set, FLAGS]);
      const p = await c.newPage();
      const tag = `${key}#${r}`;
      p.on('pageerror', (e) => { tally[key].errors++; log.push(`[${tag}] PAGEERROR ${e.message}`); });
      p.on('crash', () => { tally[key].crashes++; log.push(`[${tag}] CRASH`); });
      try {
        await p.goto(url + hash, { waitUntil: 'load', timeout: 60000 });
        await p.waitForTimeout(6000);
        tally[key].loads++;
        await p.screenshot({ path: `${out}/${tag}.png` });
        await p.reload({ waitUntil: 'load', timeout: 60000 });
        await p.waitForTimeout(5000);
        tally[key].loads++;
        await p.screenshot({ path: `${out}/${tag}-reload.png` });
      } catch (e) { log.push(`[${tag}] ${e.message.split('\n')[0]}`); }
      await c.close().catch(() => {});
    }
  }
}
await b.close();
const sum = Object.entries(tally).map(([k, v]) => `${k}: ${v.loads} loads, ${v.crashes} crashes, ${v.errors} page errors`).join('\n');
writeFileSync(`${out}/log.txt`, `${sum}\n\n${log.join('\n')}\n`);
console.log(sum);
console.log(log.join('\n'));
