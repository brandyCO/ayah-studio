// Play Store pictures from the emulator's raw screenshots (QA rig phase `store`, 1080 × 2400):
// each shot under one caption (one benefit, readable at phone size) on the brand violet, 1080 × 1920 (Play: ≤ 2:1);
// plus the 1024 × 500 feature graphic and the 512 px icon.
// Usage: node scripts/store-frame.mjs RAW_DIR   (RAW_DIR/{en,ar}/{name}.png) → store/{en,ar}/NN-name.png, store/*.png
import { mkdir, readFile, copyFile, access } from 'node:fs/promises';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const raw = process.argv[2];
if (!raw) throw new Error('usage: node scripts/store-frame.mjs RAW_DIR');
const out = new URL('../store/', import.meta.url).pathname;
const fonts = new URL('../public/fonts/', import.meta.url).pathname;
const b64 = async (p) => (await readFile(p)).toString('base64');

// Order = the order in the listing. Raw name, caption EN, caption AR.
const SHOTS = [
  ['learn', 'Learn the Quran and hadith step by step', 'تعلّم القرآن والحديث خطوة بخطوة'],
  ['mushaf-bars', 'Read and listen to the mushaf', 'اقرأ المصحف واستمع إليه'],
  ['hadith', 'An authentic hadith with every prayer', 'حديث صحيح مع كل صلاة'],
  ['tasbih', 'Count your dhikr and watch it bloom', 'سبّح وشاهد الصورة تكتمل'],
  ['ranks', 'Keep going together in weekly leagues', 'استمرّ مع غيرك في دوريات أسبوعية'],
  ['me', 'Your own character and journey', 'شخصيتك ورحلتك أنت'],
];

const css = async () => `
@font-face { font-family: N; src: url(data:font/woff2;base64,${await b64(fonts + 'Nunito-latin.woff2')}); font-weight: 200 1000; }
@font-face { font-family: A; src: url(data:font/woff2;base64,${await b64(fonts + 'NotoSansArabic-Bold.woff2')}); font-weight: 700; }
* { margin: 0; box-sizing: border-box; }
body { width: var(--w); height: var(--h); overflow: hidden; background: #5B3FBF; position: relative; font-family: N, A, sans-serif; }
.glow { position: absolute; inset: 0; background: radial-gradient(circle at 50% 78%, rgba(255,255,255,.16), transparent 58%); }
`;

const shotHtml = async (img, cap, rtl) => `<!doctype html><html dir="${rtl ? 'rtl' : 'ltr'}"><style>${await css()}
:root { --w: 1080px; --h: 1920px; }
h1 { position: absolute; top: 96px; left: 80px; right: 80px; color: #fff; text-align: center; font-weight: 900;
     font-size: ${rtl ? 80 : 84}px; line-height: 1.18; letter-spacing: ${rtl ? 0 : -0.5}px; }
.phone { position: absolute; left: 50%; top: 420px; width: 820px; transform: translateX(-50%); border-radius: 64px;
         border: 16px solid #1b1238; overflow: hidden; box-shadow: 0 40px 90px rgba(20,8,60,.45); background: #000; }
.phone img { display: block; width: 100%; }
</style><div class="glow"></div><h1>${cap}</h1>
<div class="phone"><img src="data:image/png;base64,${img}"></div></html>`;

const featureHtml = async (icon, rtl) => `<!doctype html><html dir="${rtl ? 'rtl' : 'ltr'}"><style>${await css()}
:root { --w: 1024px; --h: 500px; }
.row { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 56px; }
img { width: 280px; height: 280px; border-radius: 64px; box-shadow: 0 24px 60px rgba(20,8,60,.45); }
.t { color: #fff; }
.n { font-family: N; font-weight: 900; font-size: 120px; line-height: 1; letter-spacing: -2px; }
.l { margin-top: 18px; font-weight: 800; font-size: ${rtl ? 40 : 38}px; opacity: .92; max-width: 520px; line-height: 1.3; }
</style><div class="glow"></div><div class="row"><img src="data:image/png;base64,${icon}">
<div class="t"><div class="n">Monaya</div><div class="l">${rtl ? 'القرآن والذكر كل يوم' : 'Quran and dhikr, every day'}</div></div></div></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
const missing = [];
for (const lang of ['en', 'ar']) {
  await mkdir(`${out}${lang}`, { recursive: true });
  let n = 0;
  for (const [name, en, ar] of SHOTS) {
    const file = `${raw}/${lang}/${name}.png`;
    try { await access(file); } catch { missing.push(file); continue; }
    n += 1;
    // Drop the status bar (top 128 px of the 1080 × 2400 emulator) so the app fills the frame.
    const crop = await (async () => {
      const p = await browser.newPage({ viewport: { width: 1080, height: 2272 } });
      await p.setContent(`<body style="margin:0;overflow:hidden"><img style="display:block;margin-top:-128px" src="data:image/png;base64,${await b64(file)}">`);
      const b = (await p.screenshot({ type: 'png' })).toString('base64');
      await p.close();
      return b;
    })();
    await page.setViewportSize({ width: 1080, height: 1920 });
    await page.setContent(await shotHtml(crop, lang === 'ar' ? ar : en, lang === 'ar'));
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `${out}${lang}/${String(n).padStart(2, '0')}-${name}.png` });
  }
  await page.setViewportSize({ width: 1024, height: 500 });
  await page.setContent(await featureHtml(await b64(new URL('../public/icon-a-512.png', import.meta.url).pathname), lang === 'ar'));
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${out}feature-${lang}.png` });
}
await copyFile(new URL('../public/icon-a-512.png', import.meta.url).pathname, `${out}icon-512.png`);
await browser.close();
if (missing.length) console.log('missing:', missing.join(' '));
