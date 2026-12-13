// Mockup: a hadith told as a chat (Marwan 12 Dec). bench/hchat.html?auto=1 plays two hadiths by itself (for the video).
import { actor } from '../src/ui/actor';
import { DEFAULT, encode, normalize, type Fig } from '../src/ui/figure';
import { initI18n } from '../src/i18n';
import { chatOf, type ChatPart, type Speakers } from '../src/data/hadithChat';

await initI18n();
const qs = new URLSearchParams(location.search), auto = qs.get('auto') === '1', one = qs.get('one') === '1';
const H = (tag: string, cls = '', html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
// display only: the long English honorific as its standard sign
const show = (s: string) => s.replace(/\s*\(may Allah's peace and blessings be upon him\)/g, ' ﷺ').replace(/\(ﷺ\)/g, 'ﷺ');

const app = H('div', 'app');
const top = H('div', 'top', '<span class="x">✕</span><div class="bar"><i></i></div>');
const chat = H('div', 'chat'), scroll = H('div', 'scroll');
chat.append(scroll);
const foot = H('div', 'foot'), me = H('div', 'me'), btn = H('div', 'btn', 'CONTINUE');
foot.append(me, btn);
const q = H('div', 'q'), panel = H('div', 'panel');
const ripple = H('div', 'tap');
app.append(top, chat, foot, q, panel, ripple);
document.body.append(app);
const who = actor('', encode(normalize({ ...DEFAULT } as Fig)));
if (who) me.append(who.el);
const bar = top.querySelector('i') as HTMLElement;

let next: (() => void) | null = null;
const waitTap = () => new Promise<void>((r) => { next = r; });
const tapAt = async (el: HTMLElement) => {
  const b = el.getBoundingClientRect();
  ripple.style.left = `${b.left + b.width / 2}px`; ripple.style.top = `${b.top + b.height / 2}px`;
  ripple.classList.remove('go'); void ripple.offsetWidth; ripple.classList.add('go');
  el.classList.add('press'); await sleep(110); el.classList.remove('press');
};
btn.addEventListener('click', () => { const n = next; next = null; n?.(); });
const cont = async (ms: number) => { if (auto) { await sleep(ms); await tapAt(btn); const n = next; next = null; n?.(); } else { btn.classList.add('pulse'); await waitTap(); btn.classList.remove('pulse'); } };
const clickOn = (el: HTMLElement) => new Promise<void>((r) => el.addEventListener('click', () => r(), { once: true }));
// Smooth scroll with no jump: the column grows at the bottom, then glides up from where it was (FLIP, transform only)
let glide: Animation | null = null;
function grow(fn: () => void) {
  const was = glide ? Number(getComputedStyle(scroll).transform.split(',')[5]?.replace(')', '') || 0) : 0;
  glide?.cancel();
  const h0 = scroll.offsetHeight; fn(); const d = scroll.offsetHeight - h0 + was;
  if (Math.abs(d) < 1) return;
  glide = scroll.animate([{ transform: `translateY(${d}px)` }, { transform: 'translateY(0)' }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
}
// spring in: from small at its own corner, a little past full size, settles
const SPRING = [{ transform: 'scale(.55)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: .55 }, { transform: 'scale(.98)', offset: .78 }, { transform: 'scale(1)' }];
const spring = (el: HTMLElement, ms = 440) => el.animate(SPRING, { duration: ms, easing: 'cubic-bezier(.3,.7,.4,1)' });
const add = (el: HTMLElement) => { grow(() => scroll.append(el)); spring(el); return el; };

async function typing(row: HTMLElement) {
  const t = H('div', 'b typing', '<i></i><i></i><i></i>');
  grow(() => row.append(t)); spring(t, 320); await sleep(700);
  return t;
}

type Q = { after: number; ask: string; line: string; opts: string[]; right: number };
async function quiz(x: Q) {
  q.innerHTML = '';
  q.append(H('h3', '', x.ask), H('div', 'line', x.line.replace('___', '<span class="gap">&nbsp;</span>')));
  const opts = H('div', 'opts');
  const els = x.opts.map((o) => { const e = H('div', 'opt', o); opts.append(e); return e; });
  const check = H('div', 'btn off', 'CHECK');
  q.append(opts, check);
  q.classList.add('on');
  grow(() => { scroll.style.paddingBottom = `${q.offsetHeight - foot.offsetHeight + 18}px`; });
  who?.think();
  await sleep(auto ? 1500 : 0);
  if (auto) { await tapAt(els[x.right]); }
  else await new Promise<void>((r) => els.forEach((e, i) => e.addEventListener('click', () => { if (i === x.right) r(); else { e.classList.add('bad'); e.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 300 }); setTimeout(() => e.classList.remove('bad'), 700); } })));
  spring(els[x.right], 300);
  els[x.right].classList.add('sel');
  (q.querySelector('.gap') as HTMLElement).textContent = x.opts[x.right];
  check.classList.remove('off');
  if (auto) { await sleep(600); await tapAt(check); } else await clickOn(check);
  els[x.right].classList.replace('sel', 'ok');
  panel.innerHTML = '';
  const go = H('div', 'btn', 'CONTINUE');
  panel.append(H('h3', '', '✓ Nice!'), go);
  panel.classList.add('on');
  who?.happy();
  if (auto) { await sleep(1300); await tapAt(go); } else await clickOn(go);
  panel.classList.remove('on'); q.classList.remove('on');
  grow(() => { scroll.style.paddingBottom = ''; });
  await sleep(350);
}

async function play(o: { title: string; t: string; n: string; s: string; hook?: string; sp?: Speakers; quiz?: Q; done: number }) {
  scroll.innerHTML = ''; bar.style.width = '6%';
  if (!one) { const ti = H('div', 'title', o.title); app.append(ti);
  await sleep(1500); ti.style.opacity = '0'; await sleep(400); ti.remove(); }
  if (o.hook && !one) { add(H('div', 'scene', `<b>IMAGINE</b>${o.hook}`)); who?.glance(1); await sleep(400); await cont(2600); }
  const c = chatOf(o.t, o.n, o.sp);
  who?.listen();
  add(H('div', 'chip', `📜 ${show(c.head)}`));
  await sleep(700);
  const total = c.parts.reduce((n, p) => n + (p.k === 'say' ? p.s.length : 1), 0);
  let shown = 0, said = 0;
  for (const p of c.parts as ChatPart[]) {
    if (p.k === 'nar') {
      add(H('div', 'nar', show(p.s))); shown++;
      bar.style.width = `${8 + (o.done - 8) * shown / total}%`;
      await cont(900 + 70 * p.s.split(' ').length);
      continue;
    }
    const row = H('div', `row ${p.side === 0 ? 'r' : p.side === 1 ? 'l' : 'm'}`);
    grow(() => scroll.append(row));
    const name = p.side === 0 ? 'The Prophet ﷺ' : p.side === 1 ? o.sp?.who ?? '' : '';
    grow(() => { if (name) row.append(H('div', 'who', name)); if (p.lead) row.append(H('div', 'lead', show(p.lead))); });
    for (const s of p.s) {
      const t = await typing(row);
      const bub = H('div', 'b', show(s));
      grow(() => t.replaceWith(bub)); spring(bub);
      shown++; said++;
      bar.style.width = `${8 + (o.done - 8) * shown / total}%`;
      if (p.side === 0) who?.nod(); else who?.glance();
      if (o.quiz && said === o.quiz.after) { await sleep(1100); await quiz(o.quiz); continue; }
      await cont(1000 + 75 * s.split(' ').length);
    }
  }
  add(H('div', 'chip src', `📖 ${o.s}`));
  who?.cheer(1200);
  bar.style.width = `${o.done}%`;
  await cont(2200);
}

const get = async (path: string, id: string) => (await (await fetch(path)).json()).items[id];
const a = await get('./data/courses/arbain/en/a2.json', '4709');
const b = await get('./data/courses/arbain/en/a1.json', '66511');
const hooks = (await (await fetch(import.meta.env.DEV ? '/@fs/home/user/ayah-studio/scripts/courses/hooks/arbain.txt' : './data/arbain-hooks.txt')).text()).split('\n');
const hook = (id: string) => hooks.find((l) => l.startsWith(id + ' '))?.split('|')[1].trim();
const run = async () => {
  await play({ title: 'A dialogue hadith<small>Arba\'in · Do not get angry</small>', t: a.t, n: a.n, s: a.s, hook: hook('4709'), sp: { who: 'A man', sides: [1, 0, 0] }, done: 45,
    quiz: { after: 2, ask: 'Fill in what he said', line: '“Do not get ___.”', opts: ['advise', 'angry', 'repeat'], right: 1 } });
  if (one) { (window as unknown as { __done: boolean }).__done = true; return; }
  await play({ title: 'A short hadith<small>Arba\'in · Intentions</small>', t: b.t, n: b.n, s: b.s, hook: hook('66511'), done: 90,
    quiz: { after: 2, ask: 'What comes next?', line: '“Verily, the reward of deeds depends on ___”', opts: ['emigration', 'intentions', 'marriage'], right: 1 } });
  (window as unknown as { __done: boolean }).__done = true;
  if (!auto) { const e = H('div', 'demoend', '<a href="./index.html?k=chat">Next: chat upgrades ›</a><a href="./index.html">All formats</a>'); app.append(e); }
};
if (auto) run(); else void run();
