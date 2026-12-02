// Drives the app on the emulator through its WebView's DevTools socket (debug builds only) and grabs each main screen:
// a screenshot from the phone (what the user sees: native surfaces and the WebView together) plus every console
// message and page error, so a blank screen comes with its reason. Used by launch-check.yml (mode = screens).
// Usage: node scripts/screen-check.mjs OUTDIR   (adb on the PATH, the app installed)
import { execSync } from 'node:child_process';
import { writeFileSync, mkdirSync, appendFileSync } from 'node:fs';

const OUT = process.argv[2] ?? 'rec';
const PKG = 'com.brandyco.ayahstudio';
mkdirSync(OUT, { recursive: true });
const sh = (c) => execSync(c, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (s) => { console.log(s); appendFileSync(`${OUT}/console.txt`, `${s}\n`); };
// The slow emulator's own "Pixel Launcher isn't responding" dialog sits over everything: tap Wait.
function undialog() {
  for (let k = 0; k < 3; k++) {
    let xml = '';
    try { sh('adb shell uiautomator dump /sdcard/u.xml'); xml = sh('adb shell cat /sdcard/u.xml'); } catch { return; }
    const m = /text="(?:Wait|Close app)"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/.exec(xml.replace(/text="Close app"/, 'text="x"'));
    if (!m) return;
    sh(`adb shell input tap ${(+m[1] + +m[3]) >> 1} ${(+m[2] + +m[4]) >> 1}`);
  }
}
// What lies over the page: the app's views (kit surfaces, the stage, the opening's cover) with their visibility.
const views = (name) => { try { writeFileSync(`${OUT}/${name}-views.txt`, sh(`adb shell dumpsys activity top | awk '/ACTIVITY com.brandyco/{on=1} on' | sed -n '/View Hierarchy/,/Looper/p' | head -80`)); } catch { /* none */ } };
const shot = (name) => { undialog(); writeFileSync(`${OUT}/${name}.png`, execSync('adb exec-out screencap -p')); views(name); };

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

let ws, n = 0;
const waiting = new Map();
async function open() {
  const url = await connect();
  ws = new WebSocket(url);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && waiting.has(d.id)) { waiting.get(d.id)(d); waiting.delete(d.id); return; }
    if (d.method === 'Runtime.consoleAPICalled') {
      const a = d.params.args.map((x) => x.value ?? x.description ?? x.type).join(' ');
      log(`[${d.params.type}] ${a}`.slice(0, 2000));
    } else if (d.method === 'Runtime.exceptionThrown') {
      const e = d.params.exceptionDetails;
      log(`[exception] ${e.exception?.description ?? e.text}`.slice(0, 3000));
    } else if (d.method === 'Log.entryAdded') log(`[log ${d.params.entry.level}] ${d.params.entry.text} ${d.params.entry.url ?? ''}`.slice(0, 1000));
  };
  await send('Runtime.enable'); await send('Log.enable');
}
const send = (method, params = {}) => new Promise((r) => { const id = ++n; waiting.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const run = async (expr) => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;

const launch = async () => {
  sh(`adb shell am force-stop ${PKG}`);
  sh(`adb shell monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`);
  await sleep(3000);
  await open();
};

await launch();
await sleep(30000);
shot('00-first-open');
log('--- skip the first screen, onboarding and tour; reload');
await run(`(() => { for (const [k, v] of Object.entries({ tourSeen: '1', onboarded: '1', guideSeen: '1', mushafHint: '1', whyHere: '[]' })) localStorage.setItem(k, v); localStorage.removeItem('obProgress'); return 1; })()`);
await launch();
await sleep(30000);
shot('01-read');
const screens = ['goals', 'learn', 'ranks', 'me', 'news', 'notifications', 'me/settings', 'me/streak', 'ranks', 'me'];
let i = 2;
for (const s of screens) {
  log(`--- #/${s}`);
  await run(`location.hash = '#/${s}'`);
  await sleep(8000);
  const info = await run(`JSON.stringify({ hash: location.hash, app: document.getElementById('app')?.children.length, shown: document.querySelector('#app > .screen:not(.screen-kept)')?.className, html: document.querySelector('#app > .screen:not(.screen-kept)')?.innerHTML.length, kit: !!(window.Capacitor?.isPluginAvailable?.('NativeUi')) })`);
  log(`state ${info}`);
  shot(`${String(i++).padStart(2, '0')}-${s.replace('/', '-')}`);
}
try { writeFileSync(`${OUT}/logcat.txt`, sh(`adb logcat -d | grep -E "AyahOpening|Stage|NativeUi|AndroidRuntime|FATAL|Exception|chromium" | grep -v "Capacitor/Console\\|Capacitor/Plugin\\|Capacitor:" | tail -400`)); } catch { /* none */ }
process.exit(0);
