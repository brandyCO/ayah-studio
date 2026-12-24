// A costume's drawing and film for a phone's own player: `rig.bin` (src/ui/rig/pack.ts says what is in it) and its pictures
// `0.webp`, `1.webp`… beside it. The dev server must run on 5199.
//   node scripts/rig-export.mjs OUT [pixels a unit = 3] [query for bench/rig.html]
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const [out, k = '3', query = ''] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.error(e.message));
await page.goto(`http://127.0.0.1:5199/bench/rig.html?k=1&${query}`);
await page.waitForFunction('window.__ready', null, { timeout: 90000 });
const { file, pics } = await page.evaluate(async (k) => {
  const base64 = (bytes) => { let s = ''; for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b); return btoa(s); };
  const { file, pics } = window.__pack(), done = [];
  for (const { svg, box: [x, y, w, h] } of pics) {
    const im = new Image(), W = Math.ceil(w * k), H = Math.ceil(h * k);
    im.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="none">${svg}</svg>`)}`;
    await im.decode();
    const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(im, 0, 0);
    done.push({ data: c.toDataURL('image/webp', 0.94).split(',')[1], W, H });
  }
  return { file: base64(file), pics: done };
}, +k);
writeFileSync(`${out}/rig.bin`, Buffer.from(file, 'base64'));
let bytes = 0, pixels = 0;
pics.forEach((p, i) => { const b = Buffer.from(p.data, 'base64'); bytes += b.length; pixels += p.W * p.H; writeFileSync(`${out}/${i}.webp`, b); });
console.log(JSON.stringify({ pictures: pics.length, pictureKB: Math.round(bytes / 1024), megapixels: +(pixels / 1e6).toFixed(2), rigKB: Math.round((file.length * 0.75) / 1024) }));
await browser.close();
