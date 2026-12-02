// Drives the debug APK's web view over the DevTools protocol on the emulator (.github/workflows/course-check.yml):
// skips the first-run screens, opens Learn, taps the course chip as the phone's kit would (a click on the element the
// native tap lands on), and grabs the screen + the console after each step. Usage: node scripts/course-check.mjs OUTDIR
import { chromium } from 'playwright-core';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
const out = process.argv[2] ?? 'rec';
fs.mkdirSync(out, { recursive: true });
const sh = (c) => execSync(c, { encoding: 'utf8' });
const sock = sh("adb shell cat /proc/net/unix | grep -o 'webview_devtools_remote_[0-9]*' | head -1").trim();
if (!sock) throw new Error('no web view socket');
sh(`adb forward tcp:9222 localabstract:${sock}`);
const b = await chromium.connectOverCDP('http://127.0.0.1:9222');
const pg = b.contexts()[0].pages()[0];
const log = [];
pg.on('console', (m) => log.push(`${m.type()}: ${m.text().slice(0, 600)}`));
pg.on('pageerror', (e) => log.push(`pageerror: ${e.stack || e}`));
let n = 0;
const shot = async (name) => {
  await pg.waitForTimeout(400);
  fs.writeFileSync(`${out}/${String(++n).padStart(2, '0')}-${name}.png`, execSync('adb exec-out screencap -p'));
  log.push(`--- ${name}: hash ${await pg.evaluate(() => location.hash)} · surfaces ${await pg.evaluate(() => JSON.stringify(window.__nuiShown ?? null))}`);
};
const step = async (name, fn, wait = 6000) => { log.push(`=== ${name}`); try { await fn(); } catch (e) { log.push(`step error: ${e}`); } await pg.waitForTimeout(wait); await shot(name); };
await step('start', async () => {}, 1000);
await step('skip first screens', () => pg.evaluate(() => {
  for (const [k, v] of [['onboarded', '1'], ['guideSeen', '1'], ['tourSeen', '1'], ['seasonTeaser', '1'], ['courseNow', 'memorise'], ['mushafAsked', '1']]) localStorage.setItem(k, v);
  location.hash = '#/learn'; location.reload();
}), 15000);
await step('learn memorise', () => pg.evaluate(() => { location.hash = '#/learn'; }), 8000);
await step('tap course chip', () => pg.evaluate(() => {
  const c = document.querySelector('.cp-chip');
  console.log('chip found', !!c, c?.isConnected);
  c?.click();
}), 8000);
await step('picker by address', () => pg.evaluate(() => { location.hash = '#/learn/courses'; }), 8000);
await step('pick understand', () => pg.evaluate(() => { localStorage.setItem('courseNow', 'understand'); location.hash = '#/learn'; }), 10000);
await step('course path chip', () => pg.evaluate(() => { location.hash = '#/learn/courses'; }), 8000);
fs.writeFileSync(`${out}/console.txt`, log.join('\n'));
sh(`adb logcat -d | grep -iE "Capacitor|NativeUi|chromium|AndroidRuntime|FATAL|Exception" | tail -400 > ${out}/logcat.txt || true`);
await b.close().catch(() => {});
