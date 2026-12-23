// Motion report: a character move measured against the standard for character moments (bench/motion.ts).
// node scripts/motion-report.mjs MOVE [v=0] [target=seconds] [persona=calm] [json=out.json]
// Needs the dev server on 5199 (npx vite --port 5199). Prints each check with its value, the standard and PASS / MISS,
// then the held poses (for the timing bar under a video).
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const [move, ...rest] = process.argv.slice(2);
if (!move) { console.log('node scripts/motion-report.mjs MOVE [v=0] [target=2.4] [persona=calm] [json=out.json]'); process.exit(1); }
const arg = Object.fromEntries(rest.map((a) => a.split('=')));
const o = { v: Number(arg.v ?? 0), target: arg.target ? Number(arg.target) : undefined, persona: arg.persona ?? 'calm' };
const b = await chromium.launch();
const p = await b.newPage();
p.on('pageerror', (e) => console.log('page error:', e.message));
await p.goto(`http://localhost:${process.env.PORT ?? 5199}/bench/motion.html`);
await p.waitForFunction(() => window.__ready, null, { timeout: 60000 });
const r = await p.evaluate(([g, o]) => window.__report(g, o), [move, o]);
await b.close();
console.log(`${r.move} v${r.v} · ${r.length} s · ${r.pass} of ${r.of} checks pass`);
const w = Math.max(...r.checks.map((c) => c.name.length));
for (const c of r.checks) console.log(`  ${c.ok ? 'PASS' : 'MISS'}  ${c.name.padEnd(w)}  ${String(c.value).padEnd(28)}  standard ${c.want}`);
console.log('  holds:', r.holds.map((h) => `${h.from}-${h.to} s`).join(', ') || 'none');
console.log('  bounce past the pose:', JSON.stringify(r.bounce), '· leads (frames):', r.leads.join(' ') || '—');
if (arg.json) (await import('node:fs')).writeFileSync(arg.json, JSON.stringify(r, null, 1));
