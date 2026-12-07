// The one full emulator sweep before a build (owner 2026-12-07: "no problems found one by one": every fix checked on the
// emulator at 6x CPU, cold, warm and offline, with recordings, then ONE build). launch-check.yml mode = sweep.
// Drives the debug app through its WebView's DevTools socket (src/appCheck.ts: `__check.run`, `__check.kit` taps kit buttons
// by their words) and writes OUT/report.md: every visit with how long it took to reach the phone (measured inside the app,
// from the tap's moment to the kit / moment call), and only problems flagged: a blank first frame, a crash, a JS or kit error,
// text cut with "…", content wider than the screen, frozen frames, a screen, sheet, moment or note slower than its budget, a
// note without its way out. Screenshots: OUT/NN-label-first.png (right after it reached the phone) and -settled.png.
// Usage: node scripts/sweep.mjs OUT   (adb on the PATH, the debug app installed fresh)
import { execSync, spawn } from 'node:child_process';
import { writeFileSync, mkdirSync, appendFileSync, readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

const OUT = process.argv[2] ?? 'rec';
const PKG = 'com.brandyco.ayahstudio';
mkdirSync(OUT, { recursive: true });
const sh = (c) => execSync(c, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20 }).trim();
const shq = (c) => { try { return sh(c); } catch { return ''; } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (s) => { console.log(s); appendFileSync(`${OUT}/console.txt`, `${s}\n`); };
const T0 = Date.now(), mins = () => ((Date.now() - T0) / 60000).toFixed(1);

// —— Budgets (ms inside the app, 6x CPU on a software-GPU emulator) ——
const BUDGET = { screen: 450, step: 450, sheet: 300, note: 200, moment: 700 };

// —— PNG ——
function decode(buf) {
  let p = 8, w = 0, h = 0, ct = 6; const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; } else if (type === 'IDAT') idat.push(d); else if (type === 'IEND') break;
    p += 12 + len;
  }
  const bpp = ct === 6 ? 4 : 3, stride = w * bpp, raw = inflateSync(Buffer.concat(idat)), px = Buffer.alloc(h * stride);
  const prev = Buffer.alloc(stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], row = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)), cur = px.subarray(y * stride, (y + 1) * stride);
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? cur[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0;
      let v = row[i];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const q = a + b - c, pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      cur[i] = v & 255;
    }
    cur.copy(prev);
  }
  return { w, h, bpp, px };
}
/** How much of the screen (under the status bar, over the tab bar) is one colour: > 0.9 = blank. */
function oneColour(img) {
  const { w, h, bpp, px } = img, counts = new Map(); let n = 0;
  for (let y = Math.round(h * 0.06); y < h * 0.9; y += 6) for (let x = 0; x < w; x += 6) {
    const o = (y * w + x) * bpp, k = ((px[o] >> 3) << 10) | ((px[o + 1] >> 3) << 5) | (px[o + 2] >> 3);
    counts.set(k, (counts.get(k) ?? 0) + 1); n++;
  }
  return n ? Math.max(...counts.values()) / n : 1;
}
/** Mean difference (0–255) of two screenshots inside a box of fractions [x0, y0, x1, y1]. */
function diff(a, b, box) {
  const [x0, y0, x1, y1] = [box[0] * a.w, box[1] * a.h, box[2] * a.w, box[3] * a.h].map(Math.round);
  let s = 0, n = 0;
  for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) {
    const o = (y * a.w + x) * a.bpp, q = (y * b.w + x) * b.bpp;
    s += Math.abs(a.px[o] - b.px[q]) + Math.abs(a.px[o + 1] - b.px[q + 1]) + Math.abs(a.px[o + 2] - b.px[q + 2]); n += 3;
  }
  return n ? s / n : 0;
}
let shots = 0;
function shot(name) {
  const png = execSync('adb exec-out screencap -p', { maxBuffer: 64 << 20 });
  const file = `${String(++shots).padStart(3, '0')}-${name.replace(/[^a-z0-9]+/gi, '-')}.png`;
  writeFileSync(`${OUT}/${file}`, png);
  let img = null; try { img = decode(png); } catch { /* unreadable */ }
  return { file, img };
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
const viewTree = () => shq(`adb shell dumpsys activity top | awk '/ACTIVITY com.brandyco/{on=1} on' | sed -n '/View Hierarchy/,/Looper/p' | head -200`);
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
const net = (on) => { shq(`adb shell cmd connectivity airplane-mode ${on ? 'disable' : 'enable'}`); shq(`adb shell svc wifi ${on ? 'enable' : 'disable'}`); shq(`adb shell svc data ${on ? 'enable' : 'disable'}`); };

// —— DevTools ——
let ws, n = 0, errs = [];
const waiting = new Map();
const NOISE = /Failed to load resource|ERR_INTERNET|ERR_NAME|status of 40[13]|net::ERR|favicon|DevTools|Failed to fetch|NetworkError|offline/i;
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
    await sleep(1000);
  }
  throw new Error('no WebView DevTools socket');
}
async function open() {
  ws = new WebSocket(await connect());
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && waiting.has(d.id)) { waiting.get(d.id)(d); waiting.delete(d.id); return; }
    let line = '';
    if (d.method === 'Runtime.consoleAPICalled' && (d.params.type === 'error' || d.params.type === 'warning')) line = `[${d.params.type}] ${d.params.args.map((x) => x.value ?? x.description ?? x.type).join(' ')}`;
    else if (d.method === 'Runtime.exceptionThrown') { const e = d.params.exceptionDetails; line = `[exception] ${e.exception?.description ?? e.text}`; }
    if (!line) return;
    appendFileSync(`${OUT}/console.txt`, `${line.slice(0, 2000)}\n`);
    if ((/^\[(exception|error)/.test(line) || /native screen/.test(line)) && !NOISE.test(line)) errs.push(line.slice(0, 300));
  };
  await send('Runtime.enable');
  await send('Emulation.setCPUThrottlingRate', { rate: 6 });
}
const send = (method, params = {}) => new Promise((r) => { if (!ws || ws.readyState !== 1) return r({}); const id = ++n; waiting.set(id, r); ws.send(JSON.stringify({ id, method, params })); setTimeout(() => { if (waiting.delete(id)) r({}); }, 15000); });
const run = async (expr) => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;
// Every call the page makes to a phone plugin, with its time inside the page (performance.now) and the surface it names.
const HOOK = `(() => { const C = window.Capacitor; if (!C || C.__hooked) return 0; C.__hooked = 1; window.__calls = []; const np = C.nativePromise.bind(C);
  C.nativePromise = (p, m, o) => { window.__calls.push([p, m, performance.now(), (o && o.sid) || '']); if (window.__calls.length > 4000) window.__calls.splice(0, 2000); return np(p, m, o); }; return 1; })()`;

const FLAGS = { onboarded: '1', guideSeen: '1', tourSeen: '1', seasonTeaser: '1', mushafAsked: '1', mushafHint: '1', welcomed: '1', whyHere: '[]',
  comebackSeen: '9999-12-31', appCheck: '1', listenMoved: '1', duaNotesAsked: '1', nudgeAsked: '1', hifzGoalAsked: '1' };
let lang = 'en';
/** The app closed and started again (a cold start), its socket opened, CPU slowed 6x; `wait` ms for it to settle. */
async function launch(wait = 8000) {
  shq(`adb shell am force-stop ${PKG}`);
  shq(`adb shell monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`);
  await sleep(1500);
  try { ws?.close(); } catch { /* none */ }
  await open();
  await run(HOOK);
  await sleep(wait);
  undialog();
  for (let i = 0; i < 20 && !(await run('!!globalThis.__check')); i++) await sleep(500);
  await run(HOOK);
}
async function setFlags(extra = {}) {
  await run(`(() => { for (const [k, v] of Object.entries(${JSON.stringify({ ...FLAGS, uiLang: lang, ...extra })})) localStorage.setItem(k, v); localStorage.removeItem('obProgress'); })()`);
}

// —— One visit: act, wait for the phone, two pictures, everything checked ——
const rows = [], problems = [];
function writeReport() {
  writeFileSync(`${OUT}/report.md`, `# Full sweep (6x CPU, Android 14 emulator, software GPU)\n\nBudgets inside the app: screen ${BUDGET.screen} ms, sheet ${BUDGET.sheet} ms, note ${BUDGET.note} ms, moment ${BUDGET.moment} ms. ` +
    `Frame times on a software GPU are slower than a phone; only freezes of 150 ms or more are flagged.\n\n## Problems (${problems.length})\n\n${problems.join('\n') || 'None.'}\n\n` +
    `## Every visit\n\n| # | phase | lang | what | ms to the phone | first frame | frames | janky | p99 ms | result |\n|---|---|---|---|---|---|---|---|---|---|\n${rows.join('\n')}\n`);
}
let phase = 'cold';
/** `act` is page code; `kind` decides what counts as reaching the phone: a screen (__uiAt), a sheet (a NativeUi show / update),
 *  a note (the note card), a moment (Moment.play). `expect` = words that must be on screen after (e.g. a note's way out). */
async function visit(label, act, kind = 'screen', o = {}) {
  shq(`adb shell dumpsys gfxinfo ${PKG} reset`);
  shq('adb logcat -c');
  errs = [];
  await run('globalThis.__uiAt = 0; window.__calls = window.__calls || []; window.__calls.length = 0');
  const t = await run(`(() => { const t = performance.now(); try { ${act}; } catch (e) { console.error('sweep act', e); } return t; })()`);
  const hit = {
    screen: `(globalThis.__uiAt || 0) > ${t} ? globalThis.__uiAt : 0`,
    step: `(globalThis.__uiAt || 0) > ${t} ? globalThis.__uiAt : ((window.__calls || []).find((c) => c[0] === 'NativeUi' && (c[1] === 'show' || c[1] === 'update') && c[2] > ${t}) || [])[2] || 0`,
    sheet: `((window.__calls || []).find((c) => c[0] === 'NativeUi' && (c[1] === 'show' || c[1] === 'update') && c[2] > ${t}) || [])[2] || 0`,
    note: `((window.__calls || []).find((c) => c[0] === 'NativeUi' && c[3] === 'kit-note' && (c[1] === 'update' || c[1] === 'show') && c[2] > ${t}) || [])[2] || 0`,
    moment: `((window.__calls || []).find((c) => c[0] === 'Moment' && c[1] === 'play' && c[2] > ${t}) || [])[2] || 0`,
  }[kind];
  let at = 0;
  for (let i = 0; i < 60 && ws?.readyState === 1 && !at; i++) { at = (await run(hit)) || 0; if (!at) await sleep(150); }
  const ms = at && t != null ? Math.round(at - t) : 0;
  const first = shot(`${label}-first`);
  await sleep(o.settle ?? 2200);
  undialog();
  const settled = shot(`${label}-settled`);
  const tree = viewTree();
  const f = frames();
  const cat = shq('adb logcat -d -s NativeUiCheck:W AndroidRuntime:E DEBUG:F chromium:E');
  const issues = [];
  const alive = shq(`adb shell pidof ${PKG}`);
  if (!alive || /FATAL EXCEPTION|Fatal signal/.test(cat)) issues.push('CRASH: ' + (/(?:FATAL EXCEPTION|Fatal signal)[\s\S]{0,500}/.exec(cat)?.[0].replace(/\s+/g, ' ') ?? 'app not running'));
  const b1 = first.img ? oneColour(first.img) : 0, b2 = settled.img ? oneColour(settled.img) : 0;
  if (kind !== 'moment' && b1 > 0.9) issues.push(`first frame blank (${Math.round(b1 * 100)} % one colour)`);
  if (kind !== 'moment' && b2 > 0.9) issues.push(`blank after 2 s (${Math.round(b2 * 100)} % one colour)`);
  issues.push(...viewIssues(tree));
  for (const m of cat.matchAll(/NativeUiCheck: (cut .*)/g)) issues.push(`text ${m[1]}`);
  for (const e of [...new Set(errs)].slice(0, 5)) issues.push(`error: ${e}`);
  if (!ms) issues.push(`nothing reached the phone in 9 s (${kind})`);
  else if (ms > (o.budget ?? BUDGET[kind])) issues.push(`slow: ${ms} ms (budget ${o.budget ?? BUDGET[kind]})`);
  if (f.p99 >= 150) issues.push(`frozen frames (99th percentile ${f.p99} ms)`);
  let words = '';
  if (o.expect || o.reject) {
    words = ((await run('globalThis.__check?.kit?.texts?.()')) ?? []).join(' | ');
    if (o.expect && !new RegExp(o.expect, 'i').test(words)) issues.push(`expected "${o.expect}" on screen, saw: ${words.slice(0, 200)}`);
    if (o.reject && new RegExp(o.reject, 'i').test(words)) issues.push(`should not show "${o.reject}": ${words.slice(0, 200)}`);
  }
  rows.push(`| ${rows.length + 1} | ${phase} | ${lang} | ${label} | ${ms || '–'} | ${first.file} | ${f.total} | ${f.janky} % | ${f.p99} | ${issues.length ? '⚠ ' + issues.length : 'ok'} |`);
  if (issues.length) problems.push(`- **${phase} ${lang} ${label}** (${settled.file}): ${issues.join('; ')}`);
  log(`[${mins()} min] ${phase} ${lang} ${label}: ${ms || '–'} ms${issues.length ? ' ⚠ ' + issues.join('; ') : ''}`);
  writeReport();
  if (!alive) await launch();
  return { ms, first, settled, issues, words };
}
const go = (route) => `location.hash = ${JSON.stringify(route)}`;
const back = async () => { shq('adb shell input keyevent KEYCODE_BACK'); await sleep(900); };

// The answers a course lesson wants (the lesson's own state, as its buttons call it).
const DRIVE = `(() => { const r = globalThis.__courseRun; if (!r) return 'none'; if (r.out) return 'out'; const c = r.card;
  if (!c) return 'end';
  if (r.sheet) { r.next(); return 'next'; }
  if (c.speak && r.noSpeak) { r.noSpeak(); return 'speak'; }
  if (c.k === 'choice') { r.choose(c.use !== undefined ? 0 : c.right); r.check(); return 'choice'; }
  if (c.k === 'order') { for (let k = 0; k < c.pieces.length; k++) r.tapPiece(k); r.check(); return 'order'; }
  if (c.k === 'match') { for (let k = 0; k < c.pairs.length; k++) { r.tapMatch('l', k); r.tapMatch('r', k); } return 'match'; }
  r.continueRead(); return 'read'; })()`;
/** A course lesson from its first card to its end screen and the end screen's second page. */
async function courseLesson(label, route, o = {}) {
  await visit(`${label} open`, go(route), 'screen', o);
  const kinds = [];
  for (let i = 0; i < 45; i++) {
    const card = await run(`(() => { const r = globalThis.__courseRun; const c = r && r.card; return c ? c.k + (c.opts ? ':' + c.opts.map((x) => x.label || x.ar || '').join('/') : '') : ''; })()`);
    const did = await run(DRIVE);
    if (!did || did === 'none' || did === 'end' || did === 'out') { if (did === 'out') problems.push(`- **${phase} ${lang} ${label}**: the lamps ran out mid-lesson`); break; }
    kinds.push(did);
    await sleep(did === 'choice' || did === 'order' || did === 'match' ? 700 : 400);
    if (did === 'choice' || did === 'order' || did === 'match') { const s = shot(`${label} ${i} ${did}`); if (o.cards) o.cards(card, s); }
    if (i === 0) await sleep(800);
  }
  log(`  ${label}: cards ${kinds.join(' ')}`);
  await sleep(2500); undialog();
  const end = shot(`${label} end`);
  const words = ((await run('globalThis.__check?.kit?.texts?.()')) ?? []).join(' | ');
  appendFileSync(`${OUT}/texts.txt`, `${label} end: ${words}\n`);
  await visit(`${label} end page 2`, `globalThis.__check.kit.primary()`, 'step');
  return end;
}
/** A hifz lesson: its main button tapped step by step (meaning, listen, practise, exercises, from memory), a picture of each. */
async function hifzLesson(label, route) {
  await visit(`${label} open`, go(route), 'screen');
  let last = '';
  for (let i = 0; i < 14; i++) {
    const words = ((await run('globalThis.__check?.kit?.texts?.()')) ?? []).join(' | ');
    appendFileSync(`${OUT}/texts.txt`, `${label} step ${i}: ${words}\n`);
    if (words === last && i > 0) { // stuck on one step: an exercise wants an answer: the first choice, then Check
      await run(`globalThis.__check.kit.tap('^\\\\s*\\\\S+\\\\s*$')`); await sleep(500);
    }
    last = words;
    const r = await visit(`${label} step ${i + 1}`, `globalThis.__check.kit.primary()`, 'step', { settle: 1500 });
    if (!r.ms && i > 2) break;
  }
}

// ======================================================================================================================
// A. A fresh install: the first screen, cold, and dark whatever the phone's setting (the frame thread: "fresh install opens
//    dark; an update keeps like my phone").
phase = 'fresh install';
shq(`adb shell monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`);
await sleep(1500); await open(); await run(HOOK);
await sleep(6000);
{
  const dark = await run(`matchMedia('(prefers-color-scheme: dark)').matches`);
  const at = await run('Math.round(globalThis.__uiAt || 0)');
  const s = shot('fresh-install-first-screen');
  rows.push(`| ${rows.length + 1} | ${phase} | en | first screen (page start → phone) | ${at || '–'} | ${s.file} | | | | ${dark ? 'ok' : '⚠'} |`);
  if (!dark) problems.push('- **fresh install**: did not open dark (the phone is in light mode)');
  log(`fresh install: dark=${dark}, first screen at ${at} ms after the page started`);
}
await setFlags({ courseNow: 'arbain' });
await run('globalThis.__check?.kit?.figure?.()');
await launch(20000); // settles: kept pictures and trees written for the next starts

// B. Cold: each main screen just after a fresh start (shown from the phone's memory: no skeleton, no blank).
phase = 'cold';
const MAIN = ['#/goals', '#/learn', '#/ranks', '#/me', '#/news', '#/notifications', '#/me/settings', '#/me/room', '#/me/wardrobe', '#/me/streak',
  '#/me/stats', '#/learn/hifz', '#/learn/courses', '#/learn/c/arbain/topics'];
// first: warm them once so the phone keeps their trees and pictures
for (const r of MAIN) { await run(go(r)); await sleep(3500); }
await run(go('#/goals')); await sleep(4000);
for (const r of MAIN) {
  await launch(5000);
  await run(go(r === '#/goals' ? '#/learn' : '#/goals')); await sleep(2500);
  await visit(r, go(r));
}
await launch(1200);
await visit('#/learn right after app start', go('#/learn'));

// C. Warm: the tab switches recorded, then every screen again.
phase = 'warm';
await launch(10000);
const rec = spawn('adb', ['shell', 'screenrecord', '--time-limit', '120', '/sdcard/tabs.mp4']);
await sleep(1200);
for (let k = 0; k < 2; k++) for (const r of ['#/goals', '#/learn', '#/ranks', '#/me', '#/news']) await visit(`${r} (${k ? 'again' : 'first'})`, go(r), 'screen', { settle: 1200 });
rec.kill('SIGINT'); shq('adb shell pkill -INT screenrecord'); await sleep(2500);
shq(`adb pull /sdcard/tabs.mp4 ${OUT}/warm-tab-switches.mp4`);
const shotsOf = {};
for (const r of [...MAIN, '#/me/library', '#/me/prayer', '#/me/level', '#/me/badges', '#/learn/pages', '#/hadith', '#/season', '#/drafts', '#/search', '#/s/2']) {
  const v = await visit(r, go(r), 'screen');
  shotsOf[r] = v.settled.img;
}
// The shared top bar on Goals, Ranks, Me and the path: the counters, News and the bell are the same pixels on each.
for (const [a, b] of [['#/goals', '#/ranks'], ['#/goals', '#/me'], ['#/goals', '#/learn']]) {
  const A = shotsOf[a], B = shotsOf[b];
  if (!A || !B) continue;
  const d = diff(A, B, [0.42, 0.03, 1, 0.085]);
  log(`top bar ${a} vs ${b}: mean difference ${d.toFixed(1)}`);
  if (d > 8) problems.push(`- **top bar**: ${a} and ${b} differ on the right side (mean ${d.toFixed(1)} of 255): the shared bar should be identical`);
}

// D. The path: the pinned unit card across unit boundaries (recorded), a locked coin's note (Topics), Download offline later.
phase = 'path';
await visit('path', go('#/learn'));
const rec2 = spawn('adb', ['shell', 'screenrecord', '--time-limit', '80', '/sdcard/path.mp4']);
await sleep(1200);
for (let i = 0; i < 7; i++) { shq('adb shell input swipe 540 1900 540 1150 700'); await sleep(1500); shot(`path-down-${i + 1}`); }
for (let i = 0; i < 7; i++) { shq('adb shell input swipe 540 1100 540 1850 700'); await sleep(1500); shot(`path-up-${i + 1}`); }
rec2.kill('SIGINT'); shq('adb shell pkill -INT screenrecord'); await sleep(2500);
shq(`adb pull /sdcard/path.mp4 ${OUT}/path-scroll.mp4`);
await visit('locked coin → note with Topics', `globalThis.__check.kit.tap('· 2\\\\b')`, 'note', { expect: 'Topics' });
await visit('note: Topics → Topics screen', `globalThis.__check.kit.tap('^\\\\s*Topics\\\\s*$')`, 'step');
await visit('Guidebook', go('#/learn/c/arbain/a1/guide'));

// E. Notes, sheets and moments: each from the app as it is (warm), timed to the phone's first frame.
phase = 'popups';
await launch(10000);
await run(go('#/goals')); await sleep(3000);
await visit('note', `__check.run('note:plain')`, 'note', { expect: 'Continue' });
await back();
await visit('note with a way out', `__check.run('note:action')`, 'note', { expect: 'Earn Light' });
await visit('note way out → Goals', `globalThis.__check.kit.tap('^\\\\s*Earn Light\\\\s*$')`, 'step');
const names = (await run('globalThis.__check?.names')) ?? [];
if (!names.length) problems.push('- the app\'s check hooks did not load (moments, sheets and flows not visited)');
for (const name of names.filter((x) => !x.startsWith('note:'))) {
  await run(go('#/goals')); await sleep(2000);
  await visit(name, `__check.run(${JSON.stringify(name)})`, name.startsWith('moment:') ? 'moment' : 'sheet', { budget: name.startsWith('flow:') ? 1200 : undefined, settle: 2500 });
  await back(); await back();
  if (!shq(`adb shell pidof ${PKG}`)) await launch();
}
// Two moments back to back (the moments thread, 2026-12-07: a second chest in a session lost its words and button).
await run(go('#/goals')); await sleep(2000);
await visit('chest, first in the session', `__check.run('moment:chest')`, 'moment', { settle: 3000 });
await back(); await back(); await sleep(1500);
await visit('chest, second in the session (must show its words and button)', `__check.run('moment:chest')`, 'moment', { settle: 3000 });
await back(); await back();
await visit('lantern after two chests', `__check.run('moment:lantern')`, 'moment', { settle: 3000 });
await back(); await back();
// Cold: the gift calendar, the chest, the shop and a note, each the first thing after a fresh start.
for (const [name, kind] of [['sheet:week-gifts', 'sheet'], ['moment:chest', 'moment'], ['sheet:shop', 'sheet'], ['note:plain', 'note']]) {
  phase = 'popups cold';
  await launch(4000);
  await visit(name, `__check.run(${JSON.stringify(name)})`, kind, { settle: 2500 });
}

// F. Lessons.
phase = 'lessons';
await launch(8000);
await hifzLesson('hifz lesson Al-Ikhlas', '#/learn/112');
await run(go('#/learn/112')); await sleep(3000);
await visit('hifz badge tap → note inside the screen', `globalThis.__check.kit.tap('Hifz badge')`, 'note', { expect: 'Hifz badge' });
await back();
await hifzLesson('memorise from the reader 1:1-7', '#/learn/1/m1-7');
await visit('page memory 604', go('#/learn/page/604'));
await visit('page memory: line starts', `globalThis.__check.kit.tap('Line starts')`, 'step');
await courseLesson('Arbain lesson 1 (en)', '#/learn/c/arbain/a1/0', { cards: (card, s) => { if (/[؀-ۿ]/.test(card) && card.startsWith('choice')) problems.push(`- **Arbain lesson 1 (en)** (${s.file}): an Arabic-word option card in the English lesson: ${card.slice(0, 120)}`); } });
await courseLesson('Understand the Quran lesson 1', '#/learn/c/understand/u1/0');
await courseLesson('Quranic Arabic lesson 1', '#/learn/c/arabic/l1/0');

// G. Offline: cold starts with no connection, the lessons' and downloads' notes offer Try again.
phase = 'offline';
net(false);
for (const r of ['#/goals', '#/learn', '#/ranks', '#/me', '#/news', '#/notifications', '#/me/room']) {
  await launch(5000);
  await run(go(r === '#/goals' ? '#/learn' : '#/goals')); await sleep(2000);
  await visit(r, go(r));
}
await visit('shop offline', `__check.run('sheet:shop')`, 'sheet');
await back();
await run(go('#/learn')); await sleep(3000);
await visit('Download this level offline → Try again', `globalThis.__check.kit.tap('Download this level')`, 'note', { expect: 'Try again' });
await back();
await run(`localStorage.setItem('courseNow', 'understand')`);
await visit('Understand lesson offline (listen card → Try again)', go('#/learn/c/understand/u3/0'), 'screen');
for (let i = 0; i < 6; i++) { await run(DRIVE); await sleep(900); }
shot('understand-offline-cards');
appendFileSync(`${OUT}/texts.txt`, `understand offline: ${((await run('globalThis.__check?.kit?.texts?.()')) ?? []).join(' | ')}\n`);
await run(`localStorage.setItem('courseNow', 'arbain')`);
net(true);
await sleep(3000);

// H. Arabic: the main screens, a course lesson (Arabic options inside their boxes, harakat whole), a note.
phase = 'arabic';
lang = 'ar';
await setFlags({ courseNow: 'arbain' });
await launch(15000);
for (const r of ['#/goals', '#/learn', '#/ranks', '#/me', '#/news']) await visit(r, go(r));
await courseLesson('Arbain lesson 1 (ar)', '#/learn/c/arbain/a1/0');
await visit('note (ar)', `__check.run('note:plain')`, 'note');
await back();
await hifzLesson('hifz lesson Al-Ikhlas (ar)', '#/learn/112');

writeFileSync(`${OUT}/logcat.txt`, shq('adb logcat -d | grep -iE "AndroidRuntime|FATAL|NativeUi|Moment" | tail -400'));
writeReport();
console.log(readFileSync(`${OUT}/report.md`, 'utf8').split('## Every visit')[0]);
log(`done in ${mins()} min`);
process.exit(0);
