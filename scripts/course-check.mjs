// Drives the debug APK's web view over the DevTools protocol on the emulator (launch-check.yml on its own branch):
// skips the first-run screens, opens Learn, taps the course chip as the phone's kit would (a click on the element the
// native tap lands on), opens the picker, and grabs the screen + console after each step. Usage: node scripts/course-check.mjs OUT
import { execSync } from 'node:child_process';
import fs from 'node:fs';
const OUT = process.argv[2] ?? 'rec';
const PKG = 'com.brandyco.ayahstudio';
fs.mkdirSync(OUT, { recursive: true });
const sh = (c) => execSync(c, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (s) => { console.log(s); fs.appendFileSync(`${OUT}/console.txt`, `${s}\n`); };
let n = 0;
const shot = (name) => fs.writeFileSync(`${OUT}/${String(++n).padStart(2, '0')}-${name}.png`, execSync('adb exec-out screencap -p'));
async function connect() {
  for (let i = 0; i < 40; i++) {
    try {
      const pid = sh(`adb shell pidof ${PKG}`);
      if (pid) {
        try { sh('adb forward --remove tcp:9222'); } catch { /* none */ }
        sh(`adb forward tcp:9222 localabstract:webview_devtools_remote_${pid}`);
        const list = await (await fetch('http://127.0.0.1:9222/json')).json();
        const page = list.find((p) => p.type === 'page' && p.webSocketDebuggerUrl);
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch { /* not up yet */ }
    await sleep(1500);
  }
  throw new Error('no WebView DevTools socket');
}
let ws, id = 0;
const waiting = new Map();
async function open() {
  ws = new WebSocket(await connect());
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && waiting.has(d.id)) { waiting.get(d.id)(d); waiting.delete(d.id); return; }
    if (d.method === 'Runtime.consoleAPICalled') log(`  ${d.params.type}: ${d.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 800)}`);
    if (d.method === 'Runtime.exceptionThrown') log(`  EXCEPTION: ${d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text}`);
  };
  await send('Runtime.enable');
}
const send = (method, params = {}) => new Promise((r) => { const i = ++id; waiting.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); setTimeout(() => { if (waiting.has(i)) { waiting.delete(i); r({ timeout: true }); } }, 15000); });
const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); return r.result?.result?.value ?? r.result?.exceptionDetails?.exception?.description ?? r; };
const HOOK = `(() => { const C = window.Capacitor; if (!C || C.__hooked) return 'no'; C.__hooked = 1; window.__calls = []; const np = C.nativePromise.bind(C);
  C.nativePromise = (p, m, o) => { if (p === 'NativeUi' && /^(show|hide|gone)$/.test(m)) window.__calls.push(m + ':' + (o && o.sid)); return np(p, m, o); }; return 'hooked'; })()`;
async function step(name, expr, wait) {
  log(`=== ${name}`);
  try { if (expr) log(`  -> ${JSON.stringify(await ev(expr))}`); } catch (e) { log(`  step error: ${e}`); }
  await sleep(wait);
  try { log(`  hash ${await ev('location.hash')} · plugins NativeUi=${await ev("!!window.Capacitor?.isPluginAvailable?.('NativeUi')")}`); } catch (e) { log(`  ${e}`); }
  try { log(`  calls ${await ev('JSON.stringify((window.__calls||[]).splice(0))')} · dialogs ${await ev("[...document.querySelectorAll('dialog[open]')].map(d=>d.className).join('|')")} · screens ${await ev("[...document.querySelectorAll('#app > *')].map(e=>e.className).join('|')")}`); } catch (e) { log(`  ${e}`); }
  shot(name.replace(/\W+/g, '-'));
}
await open();
await step('start', '', 1000);
await ev(`(() => { for (const [k, v] of [['onboarded','1'],['guideSeen','1'],['tourSeen','1'],['seasonTeaser','1'],['courseNow','memorise'],['mushafAsked','1'],['comebackSeen','1']]) localStorage.setItem(k, v); location.hash = '#/learn'; location.reload(); return 'reload'; })()`);
await sleep(15000);
await open();
log(`  ${await ev(HOOK)}`);
await step('learn memorise', "location.hash = '#/learn'", 8000);
await step('tap course chip', "(() => { const c = document.querySelector('.cp-chip'); if (c) c.click(); return 'chip ' + !!c; })()", 8000);
await step('back', 'history.back()', 6000);
await step('picker by address', "location.hash = '#/learn/courses'", 8000);
await step('pick understand', "(() => { localStorage.setItem('courseNow','understand'); dispatchEvent(new Event('course-changed')); location.hash = '#/learn'; })()", 10000);
await step('picker from course path', "location.hash = '#/learn/courses'", 8000);
await step('me', "location.hash = '#/me'", 8000);
await step('ranks', "location.hash = '#/ranks'", 8000);
await step('goals', "location.hash = '#/goals'", 8000);
try { fs.writeFileSync(`${OUT}/logcat.txt`, sh('adb logcat -d | grep -iE "Capacitor|NativeUi|chromium|AndroidRuntime|FATAL|Exception" | tail -600')); } catch { /* none */ }
process.exit(0);
