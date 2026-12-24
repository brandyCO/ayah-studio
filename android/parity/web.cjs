const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const [out, q, times] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage();
  await pg.goto(`http://localhost:5199/bench/fxvideo.html?w=720&dur=3.48225,3.194938,3.586813,4.553313&${q}`);
  await pg.waitForFunction(() => window.fxReady, null, { timeout: 60000 });
  const s = JSON.parse(await pg.evaluate(() => window.spec()));
  console.log('unsupported', s.unsupported);
  fs.writeFileSync(`${out}/spec.json`, JSON.stringify(s.spec));
  const srcs = await pg.evaluate(() => window.bgSrc());
  for (let i = 0; i < srcs.length; i++) if (srcs[i]) { const r = await pg.request.get('http://localhost:5199' + srcs[i].replace(/^\./, '')); fs.writeFileSync(`${out}/bg${i}.img`, await r.body()); }
  for (const t of times.split(',')) { const d = await pg.evaluate((t) => window.frameAt(t), Number(t));
    fs.writeFileSync(`${out}/web_${t}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
  await b.close(); })();
