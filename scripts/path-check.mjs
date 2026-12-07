// Learn path on the emulator (launch-check.yml, mode = path; owner report 2026-12-07): with the WebView's CPU slowed 6x,
// times how long the course path takes to reach the screen (first open, again after a fresh app start), then records the
// screen while the path is swiped down across unit boundaries and back up, grabbing a picture after each swipe so the pinned
// unit card can be checked. Usage: node scripts/path-check.mjs OUT [course]
import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
const OUT = process.argv[2] ?? 'rec', COURSE = process.argv[3] ?? 'arbain';
const PKG = 'com.brandyco.ayahstudio';
fs.mkdirSync(OUT, { recursive: true });
const sh = (c) => { try { return execSync(c, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); } catch { return ''; } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (s) => { console.log(s); fs.appendFileSync(`${OUT}/report.txt`, `${s}\n`); };
let n = 0;
const shot = (name) => fs.writeFileSync(`${OUT}/${String(++n).padStart(2, '0')}-${name}.png`, execSync('adb exec-out screencap -p', { maxBuffer: 64 << 20 }));
let ws, id = 0; const waiting = new Map();
async function open() {
  for (let i = 0; i < 60; i++) {
    const pid = sh(`adb shell pidof ${PKG}`);
    if (pid) {
      sh('adb forward --remove tcp:9222'); sh(`adb forward tcp:9222 localabstract:webview_devtools_remote_${pid}`);
      try {
        const page = (await (await fetch('http://127.0.0.1:9222/json')).json()).find((p) => p.type === 'page' && p.webSocketDebuggerUrl);
        if (page) { ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; }); break; }
      } catch { /* not yet */ }
    }
    await sleep(1000);
  }
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && waiting.has(d.id)) { waiting.get(d.id)(d); waiting.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') log(`  EXCEPTION ${d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text}`); };
  await send('Runtime.enable');
  await send('Emulation.setCPUThrottlingRate', { rate: 6 });
}
const send = (method, params = {}) => new Promise((r) => { if (!ws || ws.readyState !== 1) return r({}); const i = ++id; waiting.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); setTimeout(() => { if (waiting.delete(i)) r({}); }, 20000); });
const run = async (e) => (await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value;
async function start() {
  sh(`adb shell am force-stop ${PKG}`);
  sh(`adb shell monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`);
  await sleep(2500);
  await open();
}
// The time from the tab's address to the path's screen being handed to the phone (NativeUi show / __uiAt).
async function openPath(label, to = '#/learn', from = '#/goals') {
  await run(`location.hash = '${from}'`); await sleep(6000);
  await run('globalThis.__uiAt = 0');
  const t0 = Date.now();
  await run(`location.hash = '${to}'`);
  let ms = 0;
  for (let i = 0; i < 80; i++) { await sleep(100); if (await run('globalThis.__uiAt || 0')) { ms = Date.now() - t0; break; } }
  log(`${label}: ${to} on screen in ${ms || '> 8000'} ms (6x CPU)`);
  await sleep(1500); shot(label.replace(/\W+/g, '-'));
}
await start();
await run(`(() => { for (const [k, v] of Object.entries({ onboarded: '1', guideSeen: '1', tourSeen: '1', seasonTeaser: '1', mushafAsked: '1', mushafHint: '1', welcomed: '1', whyHere: '[]', comebackSeen: '9999-12-31', appCheck: '1', courseNow: '${COURSE}' })) localStorage.setItem(k, v); localStorage.removeItem('obProgress'); })()`);
await start(); await sleep(20000);
await openPath('first open');
// The pinned unit card across unit boundaries, recorded.
const rec = spawn('adb', ['shell', 'screenrecord', '--time-limit', '90', '/sdcard/path.mp4']);
await sleep(1500);
for (let i = 0; i < 8; i++) { sh('adb shell input swipe 540 1900 540 1150 700'); await sleep(1600); shot(`down-${i + 1}`); }
for (let i = 0; i < 8; i++) { sh('adb shell input swipe 540 1100 540 1850 700'); await sleep(1600); shot(`up-${i + 1}`); }
rec.kill('SIGINT'); sh('adb shell pkill -INT screenrecord'); await sleep(3000);
sh(`adb pull /sdcard/path.mp4 ${OUT}/path-scroll.mp4`);
// Closed and opened again, then the Learn tab.
await start(); await sleep(12000);
await openPath('after app restart');
await start(); await sleep(4000);
await openPath('right after app start');
// Every main tab, cold (just after a fresh start) and warm (opened again).
for (const tab of ['#/goals', '#/ranks', '#/me', '#/news']) {
  await start(); await sleep(4000);
  await openPath(`cold ${tab}`, tab, '#/learn');
  await openPath(`warm ${tab}`, tab, '#/learn');
}
// Sheets and moments (src/appCheck.ts): from the call to the first thing handed to the phone (a kit screen shown or a
// moment's scene played), the gift calendar and the chest among them.
const HOOK = `(() => { const C = window.Capacitor; if (!C || C.__hooked) return; C.__hooked = 1; window.__calls = []; const np = C.nativePromise.bind(C);
  C.nativePromise = (p, m, o) => { window.__calls.push([p, m, performance.now()]); return np(p, m, o); }; })()`;
await start(); await sleep(12000);
await run(HOOK);
for (const name of ['sheet:week-gifts', 'moment:chest', 'moment:streak', 'moment:unlock-shop', 'sheet:shop', 'sheet:tasbih']) {
  for (let i = 0; i < 20 && !(await run('!!globalThis.__check')); i++) await sleep(500);
  await run('window.__calls = []');
  const t = await run(`(() => { const t = performance.now(); __check.run(${JSON.stringify(name)}); return t; })()`);
  let ms = 0;
  for (let i = 0; i < 100 && !ms; i++) {
    await sleep(100);
    const hit = await run(`(window.__calls || []).find((c) => (c[0] === 'NativeUi' && c[1] === 'show') || (c[0] === 'Moment' && c[1] === 'play'))`);
    if (hit) ms = Math.round(hit[2] - t);
  }
  log(`${name}: first frame handed to the phone in ${ms || '> 10000'} ms (6x CPU)`);
  await sleep(900); shot(`${name.replace(/\W+/g, '-')}-1s`);
  await sleep(2500); shot(`${name.replace(/\W+/g, '-')}-3s`);
  if (!sh(`adb shell pidof ${PKG}`)) log(`  ${name}: the app closed`);
  await start(); await sleep(12000); await run(HOOK); // each one from a freshly started app
}
fs.writeFileSync(`${OUT}/logcat.txt`, sh('adb logcat -d | grep -iE "AndroidRuntime|FATAL|NativeUi" | tail -300'));
process.exit(0);
