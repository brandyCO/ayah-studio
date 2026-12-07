// The full-app emulator check (launch-check.yml, mode = screens; owner 2026-12-02: "check reports for every detail").
// Drives the debug app through its WebView's DevTools socket and visits every main screen, sheet, moment and flow, in
// English and in Arabic. Each visit: a screenshot from the phone (native surfaces and the WebView together), the app's
// view tree, its frame times (dumpsys gfxinfo), its console and the kit's own notes in logcat. Only problems are flagged:
// a blank or 0-px screen, JS / native errors, a crash, text cut with "…", content wider than the screen, a screen slow
// to reach the phone, long frozen frames. They go to OUT/report.md (read that, then only the screenshots it names).
// Usage: node scripts/screen-check.mjs OUTDIR   (adb on the PATH, the debug app installed; src/appCheck.ts loads with localStorage appCheck = 1)
import { execSync } from 'node:child_process';
import { writeFileSync, readFileSync, mkdirSync, appendFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

const OUT = process.argv[2] ?? 'rec';
const PKG = 'com.brandyco.ayahstudio';
mkdirSync(OUT, { recursive: true });
const sh = (c) => execSync(c, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20 }).trim();
const shq = (c) => { try { return sh(c); } catch { return ''; } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (s) => { appendFileSync(`${OUT}/console.txt`, `${s}\n`); };

// —— What is visited ——
const ROUTES = ['s/2', '', 'goals', 'learn', 'ranks', 'me', 'news', 'notifications', 'me/settings', 'me/streak', 'me/stats', 'me/library',
  'me/prayer', 'me/room', 'me/level', 'me/badges', 'me/wardrobe', 'learn/hifz', 'learn/pages', 'drafts', 'search', 'season', 'hadith'];
// (the moments, sheets and flows come from the app itself: src/appCheck.ts `names`)

// —— PNG → how much of the screen is one colour (no dependencies: 8-bit RGB / RGBA, as screencap writes) ——
function oneColour(buf) {
  let p = 8, w = 0, h = 0, ct = 6; const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; } else if (type === 'IDAT') idat.push(d); else if (type === 'IEND') break;
    p += 12 + len;
  }
  const bpp = ct === 6 ? 4 : 3, stride = w * bpp, raw = inflateSync(Buffer.concat(idat));
  const cur = Buffer.alloc(stride), prev = Buffer.alloc(stride), counts = new Map();
  let n = 0;
  const y0 = Math.round(h * 0.06), y1 = Math.round(h * 0.9); // under the status bar, over the tab bar
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], row = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? cur[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0;
      let v = row[i];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      cur[i] = v & 255;
    }
    if (y >= y0 && y < y1 && y % 6 === 0) for (let x = 0; x < w; x += 6) {
      const k = ((cur[x * bpp] >> 3) << 10) | ((cur[x * bpp + 1] >> 3) << 5) | (cur[x * bpp + 2] >> 3);
      counts.set(k, (counts.get(k) ?? 0) + 1); n++;
    }
    cur.copy(prev);
  }
  return n ? Math.max(...counts.values()) / n : 1;
}

// —— The phone ——
function undialog() { // the slow emulator's own "isn't responding" dialog: tap Wait
  for (let k = 0; k < 3; k++) {
    const xml = shq('adb shell uiautomator dump /sdcard/u.xml >/dev/null && adb shell cat /sdcard/u.xml');
    const m = /text="Wait"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/.exec(xml);
    if (!m) return;
    shq(`adb shell input tap ${(+m[1] + +m[3]) >> 1} ${(+m[2] + +m[4]) >> 1}`);
  }
}
const viewTree = () => shq(`adb shell dumpsys activity top | awk '/ACTIVITY com.brandyco/{on=1} on' | sed -n '/View Hierarchy/,/Looper/p' | head -160`);
function viewIssues(tree) {
  const out = [], lines = tree.split('\n'), box = (l) => /(-?\d+),(-?\d+)-(-?\d+),(-?\d+)/.exec(l.split('}')[0]);
  for (let i = 1; i < lines.length; i++) {
    const l = lines[i], b = box(l), vis = / V[.F]/.test(l.replace(/\{\S+ /, ' '));
    if (!b) continue;
    if (/ScrollView/.test(l) && / V/.test(lines[i - 1]) && /FrameLayout/.test(lines[i - 1]) && +b[2] === +b[4] && vis) out.push('native screen 0 px tall');
    if (/KitView/.test(l) && vis && (+b[3] > 1082 || +b[1] < -2)) out.push(`native content wider than the screen (${b[1]}..${b[3]})`);
  }
  return [...new Set(out)];
}
function frames() {
  const g = shq(`adb shell dumpsys gfxinfo ${PKG}`);
  const num = (re) => { const m = re.exec(g); return m ? +m[1] : 0; };
  return { total: num(/Total frames rendered: (\d+)/), janky: num(/Janky frames: \d+ \(([\d.]+)%\)/), p90: num(/90th percentile: (\d+)ms/), p99: num(/99th percentile: (\d+)ms/) };
}

let ws, n = 0, errs = [];
const waiting = new Map();
async function connect() {
  for (let i = 0; i < 40; i++) {
    try {
      const pid = sh(`adb shell pidof ${PKG}`);
      if (pid) {
        shq('adb forward --remove tcp:9222');
        sh(`adb forward tcp:9222 localabstract:webview_devtools_remote_${pid}`);
        const page = (await (await fetch('http://127.0.0.1:9222/json')).json()).find((p) => p.type === 'page' && p.webSocketDebuggerUrl);
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch { /* not up yet */ }
    await sleep(1500);
  }
  throw new Error('no WebView DevTools socket');
}
const NOISE = /Failed to load resource|ERR_INTERNET|status of 40[13]|net::ERR|favicon|DevTools/;
async function open() {
  ws = new WebSocket(await connect());
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && waiting.has(d.id)) { waiting.get(d.id)(d); waiting.delete(d.id); return; }
    let line = '';
    if (d.method === 'Runtime.consoleAPICalled' && (d.params.type === 'error' || d.params.type === 'warning')) line = `[${d.params.type}] ${d.params.args.map((x) => x.value ?? x.description ?? x.type).join(' ')}`;
    else if (d.method === 'Runtime.exceptionThrown') { const e = d.params.exceptionDetails; line = `[exception] ${e.exception?.description ?? e.text}`; }
    else if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') line = `[log] ${d.params.entry.text} ${d.params.entry.url ?? ''}`;
    if (!line) return;
    log(line.slice(0, 2000));
    if ((/^\[(exception|error)/.test(line) || /native screen/.test(line)) && !NOISE.test(line)) errs.push(line.slice(0, 300));
  };
  await send('Runtime.enable'); await send('Log.enable');
}
const send = (method, params = {}) => new Promise((r) => { if (!ws || ws.readyState !== 1) return r({}); const id = ++n; waiting.set(id, r); ws.send(JSON.stringify({ id, method, params })); setTimeout(() => { if (waiting.delete(id)) r({}); }, 8000); });
const run = async (expr) => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;

const FLAGS = { tourSeen: '1', onboarded: '1', guideSeen: '1', mushafHint: '1', whyHere: '[]', appCheck: '1', welcomed: '1', comebackSeen: '9999-12-31' };
async function launch(lang) {
  shq(`adb shell am force-stop ${PKG}`);
  shq(`adb shell monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`);
  await sleep(3000);
  try { ws?.close(); } catch { /* none */ }
  await open();
  const set = await run(`(() => { const want = ${JSON.stringify({ ...FLAGS, uiLang: lang })}; let changed = 0; for (const [k, v] of Object.entries(want)) if (localStorage.getItem(k) !== v) { localStorage.setItem(k, v); changed++; } localStorage.removeItem('obProgress'); return changed; })()`);
  if (set) return launch(lang); // started again so the flags count from the first screen
  await sleep(25000);
  for (let i = 0; i < 20 && !(await run('!!globalThis.__check')); i++) await sleep(1000);
}

function writeReport() {
  const report = `# Full-app emulator check\n\nAndroid 14 emulator (software GPU: frame times are slower than a real phone; only freezes ≥ 150 ms are flagged).\n\n` +
  `## Problems (${problems.length})\n\n${problems.join('\n') || 'None.'}\n\n## Every visit\n\n| lang | what | ready ms | frames | janky | p90 ms | result |\n|---|---|---|---|---|---|---|\n${rows.join('\n')}\n`;
writeFileSync(`${OUT}/report.md`, report);
}
// —— One visit ——
const rows = [], problems = [];
async function visit(lang, label, act) {
  shq(`adb shell dumpsys gfxinfo ${PKG} reset`);
  shq('adb logcat -c');
  errs = [];
  await run('globalThis.__uiAt = 0');
  const t0 = Date.now();
  await Promise.race([act(), sleep(8000)]);
  let ready = 0;
  for (let i = 0; i < 40 && ws?.readyState === 1; i++) { await sleep(250); if (await run('globalThis.__uiAt || 0')) { ready = Date.now() - t0; break; } }
  await sleep(2500);
  undialog();
  const file = `${lang}-${label.replace(/[^a-z0-9]+/gi, '-')}`;
  const png = execSync('adb exec-out screencap -p', { maxBuffer: 64 << 20 });
  writeFileSync(`${OUT}/${file}.png`, png);
  const tree = viewTree();
  writeFileSync(`${OUT}/${file}-views.txt`, tree);
  const f = frames();
  const cat = shq(`adb logcat -d -s NativeUiCheck:W AndroidRuntime:E DEBUG:F chromium:E`);
  const issues = [];
  const alive = shq(`adb shell pidof ${PKG}`);
  if (!alive || /FATAL EXCEPTION|Fatal signal/.test(cat)) issues.push('CRASH: ' + (/(?:FATAL EXCEPTION|Fatal signal)[\s\S]{0,400}/.exec(cat)?.[0].replace(/\s+/g, ' ') ?? 'app not running'));
  let one = 0; try { one = oneColour(png); } catch { /* unreadable */ }
  if (one > 0.9) issues.push(`blank screen (${Math.round(one * 100)} % one colour)`);
  issues.push(...viewIssues(tree));
  for (const m of cat.matchAll(/NativeUiCheck: (cut .*)/g)) issues.push(`text ${m[1]}`);
  for (const e of [...new Set(errs)].slice(0, 5)) issues.push(`error: ${e}`);
  if (!label.startsWith('moment:') && !label.startsWith('flow:') && !label.startsWith('s/') && (!ready || ready > 3000)) issues.push(ready ? `slow to show (${ready} ms)` : 'no native screen reached the phone in 10 s');
  if (f.p99 >= 150) issues.push(`frozen frames (99th percentile ${f.p99} ms)`);
  rows.push(`| ${lang} | ${label || 'surah list'} | ${ready || '–'} | ${f.total} | ${f.janky} % | ${f.p90} | ${issues.length ? '⚠ ' + issues.length : 'ok'} |`);
  if (issues.length) problems.push(`- **${lang} ${label || 'surah list'}** (${file}.png): ${issues.join('; ')}`);
  console.log(lang, label, ready, issues.length);
  writeReport();
  if (!alive) await launch(lang);
}

// —— FOCUS=1: only the sideways rows (recent pages, swiped and flung, English and Arabic) and the power-up's frames ——
if (process.env.FOCUS) {
  const shot = (name) => writeFileSync(`${OUT}/${name}.png`, execSync('adb exec-out screencap -p', { maxBuffer: 64 << 20 }));
  const pages = Array.from({ length: 12 }, (_, i) => ({ page: 10 + i * 37, s: 2 + i, a: 1, at: Date.now() - i * 60000 }));
  for (const lang of ['en', 'ar']) {
    await launch(lang);
    await run(`localStorage.setItem('recentPages', ${JSON.stringify(JSON.stringify(pages))}); location.hash = '#/x'; setTimeout(() => { location.hash = '#/'; }, 300)`);
    await sleep(5000); undialog();
    shot(`${lang}-hs-0`);
    const sw = lang === 'ar' ? [200, 900] : [900, 200];
    for (const y of [560, 640, 720, 800]) { // the row's place, from the top bar, the search box and the heading
      shq(`adb shell input swipe ${sw[0]} ${y} ${sw[1]} ${y} 400`); await sleep(1500);
      shot(`${lang}-hs-drag-${y}`);
      shq(`adb shell input swipe ${sw[0]} ${y} ${sw[1]} ${y} 60`); await sleep(300);
      shot(`${lang}-hs-fling-${y}-a`); await sleep(1500);
      shot(`${lang}-hs-fling-${y}-b`);
    }
    if (!shq(`adb shell pidof ${PKG}`)) problems.push(`- **${lang}**: the app closed while swiping the recent pages`);
    const cat = shq(`adb logcat -d -s AndroidRuntime:E DEBUG:F`);
    if (/FATAL EXCEPTION|Fatal signal/.test(cat)) problems.push(`- **${lang}** crash: ${(/(?:FATAL EXCEPTION|Fatal signal)[\s\S]{0,600}/.exec(cat)?.[0] ?? '').replace(/\s+/g, ' ')}`);
  }
  // The power-up: the character lit by the flame and its feet inside it.
  await launch('en');
  await run(`location.hash = '#/me'`); await sleep(2500);
  shq('adb logcat -c');
  await run(`globalThis.__check.run('moment:powerup')`);
  for (let i = 0; i < 8; i++) { shot(`powerup-${i}`); await sleep(600); }
  const cat = shq(`adb logcat -d -s AndroidRuntime:E DEBUG:F`);
  if (/FATAL EXCEPTION|Fatal signal/.test(cat) || !shq(`adb shell pidof ${PKG}`)) problems.push(`- power-up crash: ${(/(?:FATAL EXCEPTION|Fatal signal)[\s\S]{0,600}/.exec(cat)?.[0] ?? 'app not running').replace(/\s+/g, ' ')}`);
  for (const e of [...new Set(errs)].slice(0, 8)) problems.push(`- error: ${e}`);
  writeReport();
  console.log(readFileSync(`${OUT}/report.md`, 'utf8').split('## Every visit')[0]);
  process.exit(0);
}

for (const lang of ['en', 'ar']) {
  await launch(lang);
  for (const r of ROUTES) await visit(lang, r, () => run(`location.hash = '#/${r}'`));
  const names = (await run('globalThis.__check?.names')) ?? [];
  if (!names.length) problems.push(`- **${lang}**: the app's check hooks did not load (moments, sheets and flows not visited)`);
  for (const name of names) {
    await run(`location.hash = '#/me'`); await sleep(2500);
    await visit(lang, name, () => run(`globalThis.__check.run(${JSON.stringify(name)})`));
    shq('adb shell input keyevent KEYCODE_BACK'); await sleep(600);
    if (!shq(`adb shell pidof ${PKG}`)) await launch(lang);
  }
}

writeReport();
const report = readFileSync(`${OUT}/report.md`, 'utf8');
console.log(report.split('## Every visit')[0]);
process.exit(0);
