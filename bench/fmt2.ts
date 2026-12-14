// Mockups round 2 (Marwan 12 Dec, "sophisticated, creative, all ages, detail-rich characters and scenes"):
// the six format upgrades, new formats for information and for memorising, the daily review and the boss challenge.
// bench/fmt2.html?k=<name> (auto-plays for the video; sets window.__done). Only sourced text: Quran (KFGQPC, Quran.com word
// meanings, Saheeh International), HadeethEnc hadiths word for word. Never people from a story; only our own cast.
import { actor } from '../src/ui/actor';
import { DEFAULT, encode, figureSvg, normalize, type Fig, type Xp } from '../src/ui/figure';
import { scene } from '../src/ui/actPics';
import { initI18n } from '../src/i18n';
import { chatOf, type ChatPart } from '../src/data/hadithChat';

await initI18n();
const QS = new URLSearchParams(location.search);
const PLAY = QS.has('play') || location.pathname.endsWith('/') || location.pathname.endsWith('index.html');
const k = QS.get('k') ?? (PLAY ? '' : 'chat');
const H = (tag: string, cls = '', html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const show = (s: string) => s.replace(/\s*\(may Allah's peace and blessings be upon him\)/g, ' ﷺ');
const SPRING = [{ transform: 'scale(.55)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: .55 }, { transform: 'scale(.98)', offset: .78 }, { transform: 'scale(1)' }];
const spring = (el: Element, ms = 440) => el.animate(SPRING, { duration: ms, easing: 'cubic-bezier(.3,.7,.4,1)' });
const rise = (el: Element, d = 0) => el.animate([{ transform: 'translateY(18px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: d, easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'backwards' });
const shake = (el: Element) => el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }], { duration: 360 });

const app = H('div', 'app');
const top = H('div', 'top', '<span class="x">✕</span><div class="bar"><i></i></div>');
const body = H('div', 'chat'); body.style.overflow = 'visible';
const foot = H('div', 'foot'), meBox = H('div', 'me'), btn = H('div', 'btn', 'CONTINUE');
foot.append(meBox, btn);
const ripple = H('div', 'tap');
app.append(top, body, foot, ripple);
document.body.append(app);
const bar = top.querySelector('i') as HTMLElement;
const setBar = (p: number) => { bar.style.width = `${p}%`; };
const ME: Fig = normalize({ ...DEFAULT, hold: 0 } as Fig);
const FRIEND: Fig = normalize({ ...DEFAULT, body: 2, hair: 6, hairC: 1, beard: 0, head: 0, outfit: 2, outC: 5, hold: 0, skin: 4 } as Fig);
const coach = actor('', encode(ME));
if (coach) meBox.append(coach.el);
/** Demo mode: wait for the real tap on the element (a pulsing ring shows where). */
const waitTap = (el: Element) => new Promise<void>((res) => {
  const ring = H('div', 'hint'); const b = el.getBoundingClientRect();
  ring.style.left = `${b.left + b.width / 2}px`; ring.style.top = `${b.top + b.height / 2}px`; app.append(ring);
  const go = (e: Event) => { const r = el.getBoundingClientRect(), pe = e as PointerEvent, pad = 14; if (pe.clientX < r.left - pad || pe.clientX > r.right + pad || pe.clientY < r.top - pad || pe.clientY > r.bottom + pad) return; document.removeEventListener('pointerdown', go, true); ring.remove(); navigator.vibrate?.(12); res(); };
  document.addEventListener('pointerdown', go, true);
});
const tapAt = async (el: Element, hold = 0) => {
  if (PLAY) await waitTap(el);
  const b = el.getBoundingClientRect();
  ripple.style.left = `${b.left + b.width / 2}px`; ripple.style.top = `${b.top + b.height / 2}px`;
  ripple.classList.remove('go', 'hold'); void ripple.offsetWidth; ripple.classList.add(hold ? 'hold' : 'go');
  el.classList.add('press'); await sleep(hold || 110); el.classList.remove('press'); ripple.classList.remove('hold');
};
const cont = async (ms: number) => { await sleep(ms); await tapAt(btn); };
async function title(t: string, small: string) {
  const ti = H('div', 'title', `${t}<small>${small}</small>`); app.append(ti);
  await sleep(1700); ti.style.opacity = '0'; await sleep(400); ti.remove();
}
const done = () => {
  (window as unknown as { __done: boolean }).__done = true;
  if (!PLAY) return;
  const i = ORDER.indexOf(k), nx = ORDER[i + 1];
  const end = H('div', 'demoend', `<a href="?k=${k}">↻ Again</a><a href="?">All formats</a>${nx ? `<a class="nx" href="?k=${nx}">Next: ${NAMES[nx]} ›</a>` : ''}`);
  app.append(end); rise(end);
};
const NAMES: Record<string, string> = { lesson: '★ A full lesson: Do not get angry', chat: '1. Hadith as chat', ayah: '2. Ayah word glow', dhikr: '3. Dhikr counter', flips: '4. Flip cards', choice: '5. Story + your choice', swipe: '6. This or that', timeline: '7. Timeline', map: '8. Map', steps: '9. Wudu steps', myth: '10. Myth or fact', scenario: '11. Scenario', roots: '12. Root builder', fade: '13. Fade-out', letters: '14. First letters', puzzle: '15. Puzzle', gapear: '16. Gap by ear', echo: '17. Echo', recite: '18. Recite to me', page: '19. Page map', review: '20. Daily review', boss: '21. Boss challenge' };
const ORDER = Object.keys(NAMES);
const get = async (c: string, u: string, id: string, lang = 'en') => (await (await fetch(`./data/courses/${c}/${lang}/${u}.json`)).json()).items[id];
const quran = async () => (await (await fetch('./data/quran-uthmani.json')).json()).surahs as string[][];
const wbw = async () => (await (await fetch('./data/en-wbw.json')).json()).surahs as string[][];
const words = (ay: string) => ay.replace(/\s\S+$/, '').split(' ');
async function tell(el: HTMLElement, s: string, ms = 85) {
  el.innerHTML += (el.querySelector('span') ? ' ' : '') + s.trim().split(' ').map((w) => `<span>${w}</span>`).join(' ');
  for (const sp of el.querySelectorAll('span:not(.on)')) { sp.classList.add('on'); await sleep(ms); }
}
const still = (f: Fig, xp: Xp) => figureSvg(f, { xp, still: true });
/** a sound wave that plays while "audio" is heard */
function waveEl(color = 'var(--me)') {
  const w = H('div', 'wave', '<i></i>'.repeat(18)); (w.querySelectorAll('i') as NodeListOf<HTMLElement>).forEach((i) => { i.style.background = color; });
  let run: Animation[] = [];
  return { el: w, play() { run = [...w.children].map((b, j) => b.animate([{ height: '8px' }, { height: `${14 + ((j * 7) % 22)}px` }, { height: '8px' }], { duration: 480 + (j % 5) * 60, iterations: Infinity })); }, stop() { run.forEach((a) => a.cancel()); } };
}
function confetti(host: HTMLElement, n = 26, colors = ['#FFC800', '#58CC02', '#1CB0F6', '#CE82FF', '#FF9600']) {
  for (let i = 0; i < n; i++) {
    const c = H('i', 'cf'); c.style.background = colors[i % colors.length]; c.style.left = `${10 + Math.random() * 80}%`; host.append(c);
    c.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${(Math.random() - .5) * 160}px, ${220 + Math.random() * 160}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }], { duration: 1500 + Math.random() * 700, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' });
  }
}

// =============================== upgrades to the six formats ===============================

// Chat: hold a bubble → each word's meaning; the last bubble leaves a "key line" sticker for the sticker book.
async function chat() {
  await title('Chat: hold a bubble for its words', 'then keep the key line as a sticker');
  const ar = (await get('arbain', 'u2', '4709', 'ar').catch(() => null))?.t as string | undefined;
  const scroll = H('div', 'scroll'); body.append(scroll);
  const nar = H('div', 'nar', 'Abu Hurayrah reported: A man came to the Prophet ﷺ and said: “Advise me.”'); scroll.append(nar); rise(nar);
  await sleep(900);
  const row = H('div', 'row m'), who = H('div', 'who', 'THE PROPHET ﷺ');
  const gl: [string, string][] = [['لَا', 'do not'], ['تَغْضَبْ', 'get angry']];
  if (ar && !ar.includes('لَا تَغْضَبْ')) throw new Error('text changed');
  const b = H('div', 'b arb', gl.map(([a, m]) => `<span class="hw"><span class="ha">${a}</span><span class="gl">${m}</span></span>`).join(''));
  const en = H('div', 'b', '“Do not get angry.”');
  row.append(who, b, en); scroll.append(row); spring(b); spring(en, 520);
  setBar(30); await sleep(1300);
  const hint = H('div', 'chip', 'HOLD A BUBBLE'); scroll.append(hint); rise(hint);
  await sleep(700);
  if (PLAY) await tapAt(b, 1400); else void tapAt(b, 1400);
  b.classList.add('held'); coach?.think();
  b.querySelectorAll('.gl').forEach((g, i) => (g as HTMLElement).style.transitionDelay = `${i * 260}ms`);
  await sleep(2600); b.classList.remove('held'); hint.remove();
  const nar2 = H('div', 'nar', 'He repeated that several times, and every time, he would say:'); scroll.append(nar2); rise(nar2);
  await sleep(1100);
  const row2 = H('div', 'row m'); const k2 = H('div', 'b key', '“Do not get angry.”'); row2.append(k2); scroll.append(row2); spring(k2);
  setBar(60); await sleep(1100);
  k2.classList.add('shine'); await sleep(900);
  // the key line peels off as a sticker with the character, and flies into the sticker book
  const stk = H('div', 'stk', `<div class="sf">${still(ME, 'peace')}</div><b>Do not get angry.</b><small>Arba'in · 16</small>`);
  const kb = k2.getBoundingClientRect();
  stk.style.left = `${kb.left + kb.width / 2 - 80}px`; stk.style.top = `${kb.top - 40}px`; app.append(stk);
  stk.animate([{ transform: 'scale(.3) rotate(0)', opacity: 0 }, { transform: 'scale(1.15) rotate(-6deg)', opacity: 1, offset: .5 }, { transform: 'scale(1) rotate(-4deg)' }], { duration: 600, easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'forwards' });
  coach?.excited(); await sleep(1500);
  const book = H('div', 'sbook', `<div class="sbt">MY STICKERS</div><div class="slots">${'<i></i>'.repeat(8)}</div>`); app.append(book); rise(book);
  for (const [i, s] of [...book.querySelectorAll('.slots i')].entries()) if (i < 3) s.innerHTML = `<div class="mini" style="background:${['#58CC02', '#1CB0F6', '#CE82FF'][i]}"></div>`;
  await sleep(600);
  const slot = book.querySelectorAll('.slots i')[3] as HTMLElement, sb = slot.getBoundingClientRect(), s0 = stk.getBoundingClientRect();
  stk.animate([{ transform: 'scale(1) rotate(-4deg)' }, { transform: `translate(${sb.left + sb.width / 2 - (s0.left + s0.width / 2)}px, ${sb.top + sb.height / 2 - (s0.top + s0.height / 2)}px) scale(.36) rotate(8deg)` }], { duration: 750, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
  await sleep(760); slot.classList.add('got'); spring(slot, 380); confetti(book, 18); setBar(100);
  await cont(1800); done();
}

// Ayah: tap any word to hear it again; "hide the meaning" to test yourself.
async function ayah() {
  await title('Ayat: tap a word to hear it again', 'and hide the meanings to test yourself');
  const [q, w] = await Promise.all([quran(), wbw()]);
  const ws = words(q[111][1]), ms = w[111][1].split('|');
  const v = H('div', 'verse');
  const els = ws.map((x, j) => { const e = H('div', 'w done', `<div class="a">${x}</div><div class="m">${ms[j]}</div>`); v.append(e); return e; });
  const tg = H('div', 'tgl', '<span>Hide the meanings</span><i><b></b></i>');
  const wv = waveEl();
  body.append(v, H('div', 'ref', 'Al-Ikhlas · 112:2'), wv.el, tg); rise(v); setBar(20);
  await sleep(1200);
  for (const j of [1, 0]) {
    await tapAt(els[j]); els[j].classList.replace('done', 'on'); wv.play(); coach?.listen();
    await sleep(1300); wv.stop(); els[j].classList.replace('on', 'done');
    await sleep(500);
  }
  setBar(50); await tapAt(tg); tg.classList.add('on'); v.classList.add('hidem'); coach?.think();
  await sleep(1500);
  for (const [i, e] of els.entries()) { await tapAt(e); e.classList.add('peek'); spring(e.querySelector('.m')!, 320); if (i === 0) coach?.happy(); else coach?.nod(); setBar(70 + i * 15); await sleep(1100); }
  await cont(1600); done();
}

// Dhikr: a gentle tap rhythm, a new colour each round, and "say it aloud" counting.
async function dhikr() {
  await title('Dhikr: a rhythm, a colour for each round', 'say it aloud and the app counts along');
  const d = (await (await fetch('./data/adhkar.json')).json()).items.find((x: { id: string }) => x.id === 'h12');
  const card = H('div', 'dk', `<div class="ar">${d.ar}</div><div class="en">${d.en}</div>`);
  const C = 2 * Math.PI * 70, COL = ['#FFC800', '#2EC4B6', '#CE82FF'];
  const ring = H('div', 'ring', `<svg viewBox="0 0 170 170"><circle cx="85" cy="85" r="70" fill="none" stroke="#37464f" stroke-width="14"/><circle class="arc" cx="85" cy="85" r="70" fill="none" stroke="${COL[0]}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" style="transition:stroke-dashoffset .5s cubic-bezier(.3,1.4,.5,1), stroke .4s"/></svg><div class="n"><div>0<small>of 3</small></div></div><div class="pulse"></div>`);
  const mic = H('div', 'micpill', '<span class="dot"></span> Listening… say it aloud');
  body.append(card, ring, mic); rise(card); rise(ring, 150); rise(mic, 260);
  btn.textContent = 'TAP WITH EACH ONE';
  const arc = ring.querySelector('.arc') as SVGElement, pulse = ring.querySelector('.pulse') as HTMLElement;
  for (let r = 1; r <= 3; r++) {
    arc.style.stroke = COL[r - 1]; pulse.style.borderColor = COL[r - 1];
    // the beat: three soft pulses lead the rhythm, then the voice is heard
    for (let b = 0; b < 3; b++) { pulse.animate([{ transform: 'scale(.9)', opacity: .8 }, { transform: 'scale(1.35)', opacity: 0 }], { duration: 520 }); await sleep(380); }
    mic.classList.add('hear'); await sleep(900); mic.classList.remove('hear');
    arc.style.strokeDashoffset = String(C * (1 - r / 3));
    ring.querySelector('.n div')!.innerHTML = `${r}<small>of 3</small>`; spring(ring.querySelector('.n div')!, 380);
    card.style.borderBottomColor = COL[r - 1];
    if (r < 3) coach?.nod(); else { coach?.cheer(1500); confetti(ring, 20, COL); }
    setBar(r * 33); await sleep(800);
  }
  btn.textContent = 'CONTINUE'; await cont(1800); done();
}

// Flip cards: shuffled on review, then "which card is missing?"
async function flips() {
  await title('Flip cards: shuffled, then one goes missing', 'Dealings · three deeds that go on');
  const x = await get('muamalat', 'u6', '65566');
  const m = /"([^"]+?three things:)\s*([^"]+)"/.exec(x.t)!;
  const items = m[2].replace(/\.$/, '').split(/,\s*(?=or |[a-z])/).map((s) => s.trim());
  const cards = H('div', 'cards');
  const fcs = items.map((s) => { const c = H('div', 'fc flip', `<div class="f">?</div><div class="b2"><span>${s}</span></div>`); cards.append(c); return c; });
  body.append(H('div', 'ask', 'Shuffling for review…'), cards); setBar(15);
  await sleep(900);
  // shuffle: the cards lift, cross and land in a new order
  const order = [2, 0, 1];
  fcs.forEach((c, i) => c.animate([{ transform: 'rotateX(180deg) translateY(0)' }, { transform: `rotateX(180deg) translateY(${(order.indexOf(i) - i) * -58}px) translateX(${i % 2 ? 40 : -40}px)`, offset: .5 }, { transform: `rotateX(180deg) translateY(${(order.indexOf(i) - i) * -116}px)` }], { duration: 900, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }));
  await sleep(950); fcs.forEach((c) => c.getAnimations().forEach((a) => a.cancel())); order.forEach((i) => cards.append(fcs[i]));
  coach?.think(); await sleep(1300);
  // one card empties: which is missing?
  const gone = fcs[1]; gone.classList.add('gone'); gone.querySelector('.b2')!.innerHTML = '<span class="qm">Which card is missing?</span>';
  spring(gone, 420); body.querySelector('.ask')!.textContent = 'Which card is missing?'; setBar(50);
  const opts = H('div', 'mopts');
  const choices = [items[1], 'fasting on Mondays', 'a kind word'];
  const oe = [choices[2], choices[0], choices[1]].map((s) => { const o = H('div', 'opt2', s); opts.append(o); return o; });
  body.append(opts); rise(opts);
  await sleep(1800);
  const right = oe[1]; await tapAt(right); right.classList.add('ok');
  gone.classList.remove('gone'); gone.querySelector('.b2')!.innerHTML = `<span>${items[1]}</span>`; spring(gone, 420);
  coach?.happy(); setBar(100);
  body.append(Object.assign(H('div', 'ref'), { textContent: x.s }));
  await cont(1800); done();
}

// Story panels: "What would you do?" at the key moment, then the hadith tells what happened.
const SKY = '<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB86B"/><stop offset="1" stop-color="#FFE3A3"/></linearGradient></defs><rect width="360" height="330" fill="url(#sk)"/>';
const SAND = '<path d="M0 230Q90 210 180 226T360 220V330H0Z" fill="#E9B872"/><path d="M0 262Q120 244 240 258T360 252V330H0Z" fill="#D9A25A"/><g fill="#C68C4A" opacity=".5"><circle cx="40" cy="280" r="2"/><circle cx="120" cy="300" r="1.6"/><circle cx="260" cy="290" r="2"/><circle cx="320" cy="310" r="1.4"/></g>';
const WELL = '<g transform="translate(150 170)"><ellipse cx="40" cy="102" rx="52" ry="8" fill="#000" opacity=".12"/><rect x="0" y="40" width="80" height="60" rx="8" fill="#B07A4A"/><path d="M0 52h80M0 70h80M0 88h80" stroke="#8D5C33" stroke-width="3"/><path d="M14 52v18M40 70v18M62 52v18" stroke="#8D5C33" stroke-width="3"/><rect x="6" y="0" width="8" height="44" fill="#8D5C33"/><rect x="66" y="0" width="8" height="44" fill="#8D5C33"/><rect x="0" y="-6" width="80" height="10" rx="4" fill="#6F4526"/><path d="M40 4v26" stroke="#5a3a20" stroke-width="2"/><rect x="33" y="28" width="14" height="12" rx="3" fill="#7d8e97"/></g>';
const DOG = (x: number, y: number) => `<g transform="translate(${x} ${y})"><ellipse cx="40" cy="62" rx="40" ry="6" fill="#000" opacity=".12"/><rect x="8" y="26" width="58" height="26" rx="13" fill="#C9935B"/><rect x="12" y="44" width="8" height="18" rx="4" fill="#B47E46"/><rect x="52" y="44" width="8" height="18" rx="4" fill="#B47E46"/><g class="dh"><circle cx="70" cy="24" r="14" fill="#C9935B"/><path d="M62 14q-6 12 2 16" fill="#9B6A38"/><circle cx="74" cy="21" r="2.4" fill="#2b2b2b"/><ellipse cx="84" cy="27" rx="4" ry="3" fill="#2b2b2b"/><path class="tongue" d="M78 33q2 10 6 0" fill="#FF7A8A"/></g><path class="tail" d="M8 32q-10-8-4-18" stroke="#C9935B" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
const SHOE = '<g><path d="M0 18q0-12 12-14l14-2q8 0 10 8l2 12q0 6-6 6H6q-6 0-6-6z" fill="#7A4B2A"/><path d="M6 6q14-4 28 2" stroke="#5a3a20" stroke-width="3" fill="none"/><ellipse cx="20" cy="8" rx="12" ry="3.5" fill="#6FC3F7"/></g>';
async function choice() {
  await title('Stories: what would you do?', 'a choice at the key moment, then the hadith');
  const x = await get('aqidah', 'u6', '10100');
  const q = x.t.slice(x.t.indexOf('"') + 1);
  const s1 = 'When he came out, there was a dog panting and eating moist earth out of thirst.';
  const s2 = 'So, he went down into the well, filled his shoe with water and held it in his mouth until he climbed out.';
  const s3 = 'Then, he gave the dog water to drink. Allah accepted his deed and, thus, forgave him.';
  if (![s1, s2, s3].every((s) => q.includes(s))) throw new Error('story text changed');
  const art = H('div', 'stage', `<svg viewBox="0 0 360 330" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%">${SKY}<circle cx="300" cy="60" r="26" fill="#FFF1B8"/>${SAND}${WELL}${DOG(36, 196)}</svg>`);
  const cap = H('div', 'cap');
  body.append(art, cap); rise(art); setBar(30);
  art.querySelector('.tongue')!.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(3px)' }, { transform: 'translateY(0)' }], { duration: 380, iterations: Infinity });
  art.querySelector('.dh')!.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(2px)' }, { transform: 'translateY(0)' }], { duration: 760, iterations: Infinity });
  await tell(cap, `“…${s1}`, 70);
  await sleep(700);
  const ask = H('div', 'choose', '<b>WHAT WOULD YOU DO?</b>');
  const A = H('div', 'opt2 pic2', `<svg viewBox="0 0 80 60"><path d="M6 50h68" stroke="#8fa3ad" stroke-width="4" stroke-linecap="round"/><path d="M48 22l16 14-16 14" stroke="#8fa3ad" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>Walk on`);
  const B = H('div', 'opt2 pic2', `<svg viewBox="0 0 80 60"><path d="M28 10c8 12 14 18 14 26a14 14 0 0 1-28 0c0-8 6-14 14-26z" fill="#6FC3F7"/><path d="M56 30q8 0 8 8v10H48V38q0-8 8-8z" fill="#7A4B2A"/></svg>Give it water`);
  ask.append(A, B); body.append(ask); rise(ask); coach?.think();
  await sleep(1900); await tapAt(B); B.classList.add('sel'); coach?.happy();
  await sleep(700); ask.remove(); cap.innerHTML = '<b>THE HADITH TELLS US</b>';
  const svg = art.querySelector('svg')!;
  svg.insertAdjacentHTML('beforeend', `<g class="up">${SHOE}</g>`);
  svg.querySelector('.up')!.animate([{ transform: 'translate(172px,210px)' }, { transform: 'translate(172px,140px)' }, { transform: 'translate(96px,232px)' }], { duration: 2600, easing: 'cubic-bezier(.3,1.1,.5,1)', fill: 'forwards' });
  setBar(60); await tell(cap, s2, 60);
  await tell(cap, s3 + '”', 60);
  svg.insertAdjacentHTML('afterbegin', '<g class="rays" fill="#fff" opacity=".4"><path d="M180 0l-30 330h60z"/><path d="M60 0l40 330h40z"/><path d="M300 0l-60 330h40z"/></g>');
  svg.querySelector('.rays')!.animate([{ opacity: .1 }, { opacity: .55 }, { opacity: .25 }], { duration: 1800, fill: 'forwards' });
  svg.querySelector('.tail')!.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-18deg)' }, { transform: 'rotate(0)' }], { duration: 300, iterations: Infinity });
  cap.append(H('div', 'ref', x.s)); coach?.dua(); setBar(100);
  await cont(2200); done();
}

// This or that: swipe right (taught) or left (not), fast, with a combo.
async function swipe() {
  await title('This or that: swipe it', 'fast, like a game, with a combo');
  const x = await get('adab', 'u5', '58120');
  for (const s of ['eat with your right hand', 'eat from what is nearer to you', 'my hand used to wander all over the platter']) if (!x.t.includes(s)) throw new Error('text changed');
  const lanes = H('div', 'lanes', '<div class="ln no">✕ NOT TAUGHT</div><div class="ln yes">TAUGHT ✓</div>');
  const deck = H('div', 'deck'), combo = H('div', 'combo', '');
  body.append(H('div', 'ask', 'Swipe: did he teach it?'), lanes, deck, combo); setBar(10);
  const cards: [string, string, boolean][] = [['eat-right', 'eat with your right hand', true], ['text', 'my hand used to wander all over the platter', false], ['text', 'eat from what is nearer to you', true], ['eat-left', 'eat with the left hand', false]];
  const els = cards.map(([pic, s], i) => { const c = H('div', 'sc', pic === 'text' ? `<div class="sct">“${s}”</div>` : `<div class="scp">${scene(pic, 0)}</div><div class="sct small">${s}</div>`); c.style.zIndex = String(10 - i); c.style.transform = `translateY(${i * 8}px) scale(${1 - i * .04})`; deck.append(c); return c; });
  await sleep(1200);
  for (const [i, c] of els.entries()) {
    const yes = cards[i][2];
    c.animate([{ transform: 'none' }, { transform: `translateX(${yes ? 30 : -30}px) rotate(${yes ? 4 : -4}deg)`, offset: .3 }, { transform: `translateX(${yes ? 460 : -460}px) rotate(${yes ? 24 : -24}deg)`, opacity: .4 }], { duration: 520, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'forwards' });
    lanes.querySelector(yes ? '.yes' : '.no')!.animate([{ background: yes ? '#58CC02' : '#FF4B4B', color: '#fff' }, { background: 'transparent' }], { duration: 600 });
    els.slice(i + 1).forEach((n, j) => n.animate([{ transform: `translateY(${(j + 1) * 8}px) scale(${1 - (j + 1) * .04})` }, { transform: `translateY(${j * 8}px) scale(${1 - j * .04})` }], { duration: 300, delay: 150, fill: 'forwards' }));
    combo.innerHTML = `<b>${i + 1}</b> IN A ROW${i >= 2 ? ' 🔥' : ''}`; spring(combo, 360);
    if (i === 3) coach?.cheer(1300); else coach?.happy();
    setBar(25 + i * 25); await sleep(i < 2 ? 900 : 650);
  }
  body.append(Object.assign(H('div', 'ref'), { textContent: x.s }));
  await cont(1600); done();
}

// =============================== new formats for information ===============================

// Timeline: drag the events into order.
const TL_ICONS: Record<string, string> = {
  elephant: '<svg viewBox="0 0 60 60"><rect width="60" height="60" rx="16" fill="#8E7CC3"/><path d="M14 40V28q0-10 12-12h10q12 2 12 14v10h-6v-6h-4v6h-6v-6h-4v6zM14 30q-6 2-6 10" stroke="#fff" stroke-width="0" fill="#fff"/><path d="M14 30q-6 4-4 14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="22" cy="24" r="2" fill="#8E7CC3"/></svg>',
  cave: '<svg viewBox="0 0 60 60"><rect width="60" height="60" rx="16" fill="#3F5B8C"/><circle cx="44" cy="14" r="4" fill="#FFE27A"/><path d="M4 52L24 18l10 12 6-8 16 30z" fill="#A57B52"/><path d="M26 52q0-12 8-12t8 12z" fill="#2b2b2b"/><path d="M34 40l-2-10M34 40l6-9M34 40l-8-6" stroke="#FFE27A" stroke-width="2" stroke-linecap="round"/></svg>',
  hijrah: '<svg viewBox="0 0 60 60"><rect width="60" height="60" rx="16" fill="#E9A23B"/><path d="M8 46q22-14 44 0" stroke="#fff" stroke-width="3" stroke-dasharray="4 4" fill="none"/><path d="M46 46V30M46 30q-8-4-10 2M46 30q8-4 10 2M46 30q-6-8-12-6M46 30q6-8 12-6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="6" y="36" width="10" height="10" fill="#fff"/></svg>',
  badr: '<svg viewBox="0 0 60 60"><rect width="60" height="60" rx="16" fill="#C0504D"/><ellipse cx="22" cy="38" rx="10" ry="5" fill="#fff"/><ellipse cx="22" cy="36" rx="6" ry="2.4" fill="#6FC3F7"/><ellipse cx="40" cy="30" rx="8" ry="4" fill="#fff"/><ellipse cx="40" cy="28.5" rx="5" ry="2" fill="#6FC3F7"/><path d="M8 50h44" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
  makkah: '<svg viewBox="0 0 60 60"><rect width="60" height="60" rx="16" fill="#2E7D5B"/><rect x="18" y="20" width="24" height="26" fill="#1c1c1c"/><rect x="18" y="25" width="24" height="3" fill="#D4AF37"/><path d="M8 48h44" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
};
async function timeline() {
  await title('Timeline: put the Seerah in order', 'drag each event to its place');
  const ev: [string, string, string][] = [['elephant', 'The Year of the Elephant', '570 CE'], ['cave', 'First revelation', '610 CE'], ['hijrah', 'The Hijrah to Madinah', '1 AH · 622'], ['badr', 'Badr', '2 AH · 624'], ['makkah', 'Makkah opened', '8 AH · 630']];
  const tl = H('div', 'tl'), pool = H('div', 'pool');
  const slots = ev.map(([, , y]) => { const s = H('div', 'slot', `<span class="yr">${y}</span><div class="drop"></div>`); tl.append(s); return s; });
  const mix = [3, 0, 4, 1, 2];
  const chips = mix.map((i) => { const c = H('div', 'evc', `${TL_ICONS[ev[i][0]]}<span>${ev[i][1]}</span>`); c.dataset.i = String(i); pool.append(c); return c; });
  body.append(H('div', 'ask', 'Drag each event to its year'), tl, pool); rise(tl); chips.forEach((c, j) => rise(c, 200 + j * 70)); setBar(10);
  await sleep(1500);
  for (let n = 0; n < ev.length; n++) {
    const c = chips.find((x) => Number(x.dataset.i) === n)!, d = slots[n].querySelector('.drop') as HTMLElement;
    const a = c.getBoundingClientRect(), b = d.getBoundingClientRect();
    await tapAt(c, 160); c.classList.add('lift');
    const mv = c.animate([{ transform: 'scale(1.06) rotate(-2deg)' }, { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(1) rotate(0)` }], { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
    await mv.finished; mv.cancel(); c.classList.remove('lift'); d.append(c); spring(c, 340);
    slots[n].classList.add('fill'); if (n === 2) coach?.nod(); setBar(20 + n * 16);
    await sleep(250);
  }
  tl.classList.add('lit'); coach?.cheer(1300); confetti(tl, 18);
  await cont(1800); done();
}

// Map: Hajj on an illustrated map, tap a place to explore.
async function map() {
  await title('Map: tap the places of Hajj', 'an illustrated map to explore');
  const places: [string, number, number, string, string][] = [
    ['Makkah', 70, 250, '8th–13th Dhul Hijjah', 'The Ka\'bah: tawaf to begin and to end.'],
    ['Mina', 170, 210, '8th Dhul Hijjah', 'A valley of white tents.'],
    ['Arafah', 300, 110, '9th Dhul Hijjah', 'The day of du\'a, until sunset.'],
    ['Muzdalifah', 230, 160, 'the night of the 10th', 'Under the stars, pebbles are gathered.'],
  ];
  const svg = `<svg viewBox="0 0 360 330" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%">
  <defs><radialGradient id="mg" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#F6D9A6"/><stop offset="1" stop-color="#D9AF72"/></radialGradient></defs>
  <rect width="360" height="330" fill="url(#mg)"/>
  <g fill="#C79A5C" opacity=".7"><path d="M0 80q60-40 120-10t90-20 150 10V0H0z"/><path d="M220 330q40-60 140-50v50z"/></g>
  <g fill="#B88A50"><path d="M250 150l30-46 26 40z"/><path d="M286 132l22-34 22 36z"/><path d="M20 120l26-40 24 34z"/></g>
  <path id="route" d="M70 250Q120 230 170 210T300 110Q270 140 230 160T170 210Q120 240 70 250" fill="none" stroke="#7A4B2A" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/>
  <g transform="translate(52 228)"><rect x="6" y="6" width="26" height="28" fill="#1c1c1c"/><rect x="6" y="12" width="26" height="3" fill="#D4AF37"/></g>
  <g transform="translate(146 192)" fill="#fff" stroke="#C9C1B4" stroke-width="1.5"><path d="M0 18l9-12 9 12z"/><path d="M16 22l9-12 9 12z"/><path d="M32 18l9-12 9 12z"/><path d="M8 30l9-12 9 12z"/><path d="M26 32l9-12 9 12z"/></g>
  <g transform="translate(290 92)"><path d="M-10 18q10-26 20 0z" fill="#A57B52"/><path d="M0 -8v14" stroke="#fff" stroke-width="2"/></g>
  <g class="stars" fill="#fff"><circle cx="222" cy="140" r="1.6"/><circle cx="240" cy="134" r="1.2"/><circle cx="214" cy="150" r="1"/><circle cx="246" cy="148" r="1.4"/></g>
  <g transform="translate(222 158)" fill="#8B7764"><circle r="2.4"/><circle cx="6" cy="2" r="2"/><circle cx="12" r="2.2"/></g>
  <g class="sun"><circle cx="330" cy="40" r="16" fill="#FFE27A"/></g></svg>`;
  const st = H('div', 'stage mapst', svg);
  const pins = places.map(([n, x, y]) => { const p = H('div', 'pin', `<i></i><span>${n}</span>`); p.style.left = `${(x / 360) * 100}%`; p.style.top = `${(y / 330) * 100}%`; st.append(p); return p; });
  const tok = H('div', 'tok', still(ME, 'happy')); st.append(tok);
  const info = H('div', 'cap');
  body.append(st, info); rise(st); pins.forEach((p, i) => rise(p, 300 + i * 120)); setBar(10);
  const route = st.querySelector('#route') as SVGPathElement;
  route.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -44 }], { duration: 1400, iterations: Infinity });
  st.querySelector('.stars')!.animate([{ opacity: .3 }, { opacity: 1 }, { opacity: .3 }], { duration: 1600, iterations: Infinity });
  const order = [0, 1, 2, 3];
  for (const [n, i] of order.entries()) {
    const [name, x, y, when, what] = places[i];
    await sleep(900); await tapAt(pins[i]); pins[i].classList.add('on'); spring(pins[i].querySelector('i')!, 360);
    tok.animate([{}, { left: `${(x / 360) * 100}%`, top: `${(y / 330) * 100}%` }], { duration: 900, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
    info.innerHTML = `<b>${name.toUpperCase()} · ${when}</b>`; await tell(info, what, 60);
    if (n === 2) coach?.dua(); else coach?.nod();
    setBar(25 + n * 25);
  }
  await cont(1800); done();
}

// Steps: wudu, from the ayah; order the steps, then spot the mistake.
const WU = ['face', 'arms', 'head', 'feet'];
const WU_ICON: Record<string, string> = {
  face: '<svg viewBox="0 0 60 60"><rect width="60" height="60" rx="16" fill="#1CB0F6"/><circle cx="30" cy="30" r="15" fill="#fff"/><circle cx="25" cy="28" r="2" fill="#1CB0F6"/><circle cx="35" cy="28" r="2" fill="#1CB0F6"/><path d="M25 35q5 4 10 0" stroke="#1CB0F6" stroke-width="2" fill="none"/><path d="M14 14q2 4 0 6M46 12q2 4 0 6" stroke="#bfe9ff" stroke-width="3" stroke-linecap="round"/></svg>',
  arms: '<svg viewBox="0 0 60 60"><rect width="60" height="60" rx="16" fill="#2EC4B6"/><path d="M10 40l26-14q6-3 9 2t-2 9L18 48z" fill="#fff"/><circle cx="45" cy="30" r="5" fill="#fff"/><path d="M14 18q2 4 0 6M24 14q2 4 0 6" stroke="#cdf6f1" stroke-width="3" stroke-linecap="round"/></svg>',
  head: '<svg viewBox="0 0 60 60"><rect width="60" height="60" rx="16" fill="#CE82FF"/><circle cx="30" cy="36" r="14" fill="#fff"/><path d="M18 20q12-10 24 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M40 16l4-4" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
  feet: '<svg viewBox="0 0 60 60"><rect width="60" height="60" rx="16" fill="#FF9600"/><path d="M18 46q-8 0-6-10l4-14q2-6 8-4t4 8l-2 14q-1 6-8 6z" fill="#fff"/><path d="M38 46q-8 0-6-10l4-14q2-6 8-4t4 8l-2 14q-1 6-8 6z" fill="#fff"/></svg>',
};
const WU_NAME: Record<string, string> = { face: 'Wash the face', arms: 'Forearms to the elbows', head: 'Wipe over the head', feet: 'Feet to the ankles' };
async function steps() {
  await title('Steps: wudu, in order', 'from Al-Ma\'idah 5:6, then spot the mistake');
  const e = (await (await fetch('./data/en-sahih.json')).json()).surahs[4][5] as string;
  const line = 'wash your faces and your forearms to the elbows and wipe over your heads and wash your feet to the ankles';
  if (!e.includes(line)) throw new Error('ayah text changed');
  const ay = H('div', 'lead2', `<small>Al-Ma'idah · 5:6</small>“…${line}…”`);
  const pic = H('div', 'wpic', scene('wudu', 0));
  body.append(ay, pic); rise(ay); rise(pic, 150); setBar(15);
  await sleep(2600);
  ay.remove(); pic.remove();
  const row = H('div', 'srow'); const tiles = ['feet', 'face', 'head', 'arms'].map((k2) => { const t = H('div', 'stile', `${WU_ICON[k2]}<span>${WU_NAME[k2]}</span>`); t.dataset.k = k2; row.append(t); return t; });
  const slots = H('div', 'sslots', WU.map((_, i) => `<div class="ss"><b>${i + 1}</b></div>`).join(''));
  body.append(H('div', 'ask', 'Put the steps in order'), slots, row); rise(slots); setBar(30);
  await sleep(1200);
  for (const [i, k2] of WU.entries()) {
    const t = tiles.find((x) => x.dataset.k === k2)!; await tapAt(t);
    const s = slots.children[i] as HTMLElement; s.append(t); s.classList.add('fill'); spring(t, 320);
    if (i === 3) coach?.happy(); setBar(35 + i * 10); await sleep(450);
  }
  await sleep(900); body.innerHTML = '';
  // spot the mistake: the character does wudu with one step out of place
  const seq = ['face', 'feet', 'arms', 'head'];
  const strip = H('div', 'mstrip', seq.map((k2) => `<div class="mt" data-k="${k2}">${WU_ICON[k2]}<span>${WU_NAME[k2]}</span></div>`).join(''));
  const who = H('div', 'mwho', still(FRIEND, 'happy'));
  body.append(H('div', 'ask', 'Spot the mistake'), who, strip); rise(strip); rise(who, 100);
  const mts = [...strip.children] as HTMLElement[];
  for (const m of mts) { m.classList.add('play'); await sleep(520); m.classList.remove('play'); }
  coach?.think(); await sleep(900);
  const bad = mts[1]; await tapAt(bad); bad.classList.add('bad'); shake(bad);
  await sleep(700);
  const b0 = bad.getBoundingClientRect(), t0 = mts[3].getBoundingClientRect();
  bad.animate([{ transform: 'none' }, { transform: `translate(0,-70px)` , offset: .3 }, { transform: `translate(${t0.left - b0.left}px,-70px)`, offset: .7 }, { transform: `translate(${t0.left - b0.left}px,0)` }], { duration: 1100, easing: 'cubic-bezier(.4,0,.2,1)' });
  mts.slice(2).forEach((m) => m.animate([{ transform: 'none' }, { transform: `translateX(${b0.left - t0.left + (t0.left - mts[2].getBoundingClientRect().left)}px)` }], { duration: 700, delay: 350, easing: 'cubic-bezier(.4,0,.2,1)' }));
  await sleep(1150); strip.append(bad); bad.classList.replace('bad', 'good'); coach?.cheer(1300); setBar(100);
  who.innerHTML = still(FRIEND, 'thanks');
  await cont(1800); done();
}

// Myth or fact: a quick true or false, each answer with its source.
async function myth() {
  await title('Myth or fact?', 'quick true or false, each with its source');
  const a = await get('adab', 'u10', '3433'), b = await get('adab', 'u9', '3317');
  const rounds: [string, boolean, string, string][] = [
    ['When you sneeze, say “alhamdu-lillāh”.', true, '“When one of you sneezes, he should say \'alhamdu-lillāh\' (praise be to Allah)…”', a.s],
    ['When your brother sneezes, it is better to stay quiet.', false, '“…his brother or companion should say to him: \'yarhamuk Allah\' (may Allah have mercy on you).”', a.s],
    ['He ﷺ covered his mouth when he sneezed.', true, '“…he would put his hand—or his garment—over his mouth and lower—or drop—his voice therewith.”', b.s],
  ];
  for (const [, , q] of rounds) { const src = q.replace(/^“…?|…?”$/g, ''); if (!a.t.includes(src) && !b.t.includes(src)) throw new Error(`changed: ${src}`); }
  for (const [i, [st, yes, q, s]] of rounds.entries()) {
    const card = H('div', 'mf', `<div class="mfq">${st}</div>`);
    const btns = H('div', 'mfb', '<div class="tf f">MYTH</div><div class="tf t">FACT</div>');
    body.append(card, btns); rise(card); rise(btns, 120); coach?.think(); setBar(10 + i * 30);
    await sleep(1700);
    const pick = btns.querySelector(yes ? '.t' : '.f') as HTMLElement; await tapAt(pick); pick.classList.add('on');
    const stamp = H('div', `stamp ${yes ? 'y' : 'n'}`, yes ? 'FACT' : 'MYTH'); card.append(stamp);
    stamp.animate([{ transform: 'scale(2.4) rotate(-14deg)', opacity: 0 }, { transform: 'scale(.92) rotate(-10deg)', opacity: 1, offset: .7 }, { transform: 'scale(1) rotate(-10deg)' }], { duration: 420, easing: 'cubic-bezier(.3,1.2,.5,1)', fill: 'forwards' });
    card.animate([{ transform: 'none' }, { transform: 'translateY(3px)' }, { transform: 'none' }], { duration: 160, delay: 290 });
    await sleep(500);
    const ev = H('div', 'mfe', `${q}<div class="ref">${s}</div>`); card.append(ev); rise(ev);
    coach?.happy(); await cont(2600); card.remove(); btns.remove();
  }
  const end = H('div', 'cap', '<b>3 OF 3</b>Every answer comes with its source.'); body.append(end); rise(end);
  setBar(100); coach?.cheer(1200); await sleep(1600); done();
}

// Scenario: your friend is ill — choose, and the characters react.
const BEDROOM = `<svg viewBox="0 0 360 330" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%">
<defs><radialGradient id="lamp" cx=".2" cy=".45" r=".5"><stop offset="0" stop-color="#FFD48A" stop-opacity=".55"/><stop offset="1" stop-color="#FFD48A" stop-opacity="0"/></radialGradient>
<linearGradient id="win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FD3FF"/><stop offset="1" stop-color="#D8F1FF"/></linearGradient></defs>
<rect width="360" height="330" fill="#3E4F7A"/><path d="M0 0h360v14H0z" fill="#33426A"/>
<g opacity=".18" stroke="#fff" stroke-width="1"><path d="M0 60h360M0 120h360M0 180h360"/></g>
<rect x="232" y="40" width="96" height="110" rx="10" fill="url(#win)"/><circle cx="300" cy="72" r="12" fill="#FFF3B0"/><path d="M244 120q20-14 40 0t40 0v30h-80z" fill="#9AD7A0"/>
<path d="M280 40v110M232 95h96" stroke="#E6EEF2" stroke-width="5"/>
<path d="M222 34q14 50 0 124h-10V34z" fill="#C25E6A"/><path d="M338 34q-14 50 0 124h10V34z" fill="#C25E6A"/><rect x="214" y="28" width="134" height="8" rx="4" fill="#8D5C33"/>
<rect y="250" width="360" height="80" fill="#5B4A7A"/><ellipse cx="200" cy="292" rx="120" ry="18" fill="#C9A24E" opacity=".7"/>
<g transform="translate(150 160)"><rect x="0" y="30" width="200" height="70" rx="12" fill="#8D5C33"/><rect x="0" y="0" width="20" height="100" rx="8" fill="#6F4526"/><rect x="18" y="24" width="60" height="26" rx="13" fill="#F1F7FB"/></g>
<g transform="translate(30 196)"><rect x="0" y="20" width="70" height="56" rx="8" fill="#A86E3F"/><rect x="6" y="40" width="58" height="4" fill="#8D5C33"/>
<rect x="10" y="4" width="14" height="18" rx="3" fill="#E8F6FF" opacity=".9"/><rect x="12" y="10" width="10" height="11" rx="2" fill="#6FC3F7" opacity=".8"/>
<rect x="34" y="12" width="26" height="4" rx="2" fill="#fff"/><rect x="34" y="12" width="8" height="4" rx="2" fill="#FF6B6B"/></g>
<rect width="360" height="330" fill="url(#lamp)"/></svg>`;
async function scenario() {
  await title('Scenario: what would you do?', 'choose, and the characters react');
  const x = await get('adab', 'u1', '3706');
  if (!x.t.includes('visiting the sick')) throw new Error('changed');
  const st = H('div', 'stage', BEDROOM);
  const fr = H('div', 'bedf', still(FRIEND, 'sleepy'));
  const blanket = H('div', 'blanket');
  const zz = H('div', 'zz', '<i>z</i><i>z</i><i>z</i>');
  const meA = H('div', 'act'); meA.style.left = '-130px';
  st.append(fr, blanket, zz, meA);
  const cap = H('div', 'cap', '<b>IMAGINE</b>');
  body.append(st, cap); rise(st); rise(cap, 120); setBar(10);
  fr.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(2px)' }, { transform: 'translateY(0)' }], { duration: 2400, iterations: Infinity });
  zz.querySelectorAll('i').forEach((z, i) => z.animate([{ transform: 'translate(0,0) scale(.6)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'translate(16px,-30px) scale(1.1)', opacity: 0 }], { duration: 2000, delay: i * 600, iterations: Infinity }));
  await tell(cap, 'Your friend Yusuf has been ill at home all week.', 75);
  await sleep(500);
  const ask = H('div', 'choose', '<b>WHAT DO YOU DO?</b>');
  const A = H('div', 'opt2', 'Send a message later'), B = H('div', 'opt2', 'Visit him with soup');
  ask.append(A, B); body.append(ask); rise(ask); coach?.think();
  await sleep(1800); await tapAt(B); B.classList.add('sel'); setBar(40);
  await sleep(500); ask.remove();
  const me = actor('', encode(ME)); if (me) meA.append(me.el);
  const soup = H('div', 'soup', '<svg viewBox="0 0 44 34"><path d="M2 12h40q0 20-20 20T2 12z" fill="#F1F7FB"/><ellipse cx="22" cy="12" rx="20" ry="5" fill="#F2B04A"/><g class="stm" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"><path d="M14 6q-4-4 0-8"/><path d="M22 6q-4-4 0-8"/><path d="M30 6q-4-4 0-8"/></g></svg>');
  soup.style.left = '-24px'; st.append(soup);
  soup.querySelectorAll('.stm path').forEach((p, i) => p.animate([{ transform: 'translateY(0)', opacity: .9 }, { transform: 'translateY(-10px)', opacity: 0 }], { duration: 1000, delay: i * 250, iterations: Infinity }));
  for (const el of [meA, soup]) el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(150px)' }], { duration: 1500, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' });
  me?.hop(); await sleep(1600);
  me?.salam(); cap.innerHTML = '<b>SALAM, YUSUF</b>';
  await sleep(800);
  zz.remove(); fr.innerHTML = still(FRIEND, 'wow'); spring(fr, 360); await sleep(700);
  fr.innerHTML = still(FRIEND, 'happy'); fr.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-14px)' }, { transform: 'translateY(0)' }], { duration: 500, easing: 'cubic-bezier(.3,1.6,.5,1)' });
  for (let i = 0; i < 5; i++) { const h = H('i', 'heart', '♥'); h.style.left = `${200 + i * 14}px`; st.append(h); h.animate([{ transform: 'translateY(0) scale(.5)', opacity: 0 }, { opacity: 1, offset: .25 }, { transform: `translate(${(i - 2) * 10}px,-90px) scale(1.1)`, opacity: 0 }], { duration: 1600, delay: i * 140, fill: 'forwards' }); }
  me?.happy(); coach?.happy(); setBar(70);
  await sleep(1300);
  cap.innerHTML = `<b>THE PROPHET ﷺ SAID</b>`;
  await tell(cap, '"A Muslim owes another Muslim five rights: … visiting the sick …"', 60);
  cap.append(H('div', 'ref', x.s)); setBar(100);
  await cont(2200); done();
}

// Word builder: from a root to words in the Quran.
async function roots() {
  await title('Word builder: one root, many words', 'Quranic Arabic · ك ت ب');
  const [q, w] = await Promise.all([quran(), wbw()]);
  const find = (s: number, a: number, pick: (x: string) => boolean) => { const ws = q[s - 1][a - 1].split(' '); const i = ws.findIndex(pick); return { a: ws[i], m: w[s - 1][a - 1].split('|')[i] }; };
  const forms = [
    { ...find(2, 2, (x) => x.includes('كِتَٰب')), ref: '2:2', pat: 'a book' },
    { ...find(2, 282, (x) => x === 'كَاتِبٌ'), ref: '2:282', pat: 'one who writes' },
    { ...find(7, 157, (x) => x.includes('مَكۡتُوب')), ref: '7:157', pat: 'written' },
  ];
  forms[1].m = 'a scribe';
  const rt = H('div', 'roots', ['ب', 'ت', 'ك'].map((l) => `<div class="rl">${l}</div>`).join(''));
  const hint = H('div', 'ref', 'the root: writing');
  const out = H('div', 'forms');
  body.append(H('div', 'ask', 'Three letters, one meaning'), rt, hint, out); [...rt.children].forEach((c, i) => rise(c, i * 140)); setBar(10);
  [...rt.children].forEach((c, i) => c.animate([{ boxShadow: '0 0 0 rgba(255,200,0,0)' }, { boxShadow: '0 0 26px rgba(255,200,0,.8)' }, { boxShadow: '0 0 0 rgba(255,200,0,0)' }], { duration: 1600, delay: 400 + i * 200, iterations: 2 }));
  coach?.think(); await sleep(1800);
  for (const [i, f] of forms.entries()) {
    const root = /[كتب]/g;
    const colored = f.a.replace(/([كتب])/g, '<em>$1</em>');
    void root;
    const card = H('div', 'form', `<div class="fa">${colored}</div><div class="fm"><b>${f.m}</b><small>${f.pat} · ${f.ref}</small></div>`);
    out.append(card);
    // the three letters fly down into the new word
    const rb = rt.getBoundingClientRect(); const cb = card.getBoundingClientRect();
    [...rt.children].forEach((c, j) => { const g = H('div', 'rl fly', c.textContent!); const b = (c as HTMLElement).getBoundingClientRect(); g.style.left = `${b.left}px`; g.style.top = `${b.top}px`; app.append(g); g.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${cb.right - 90 - b.left - j * 20}px, ${cb.top + 10 - b.top}px) scale(.5)`, opacity: 0 }], { duration: 650, delay: j * 70, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }).finished.then(() => g.remove()); });
    void rb;
    await sleep(720); spring(card, 420); card.classList.add('in'); coach?.nod(); setBar(30 + i * 23);
    await sleep(1200);
  }
  coach?.excited(); await cont(1800); done();
}

// =============================== new formats for memorising ===============================

async function ayahRow(s: number, a: number) {
  const [q, w] = await Promise.all([quran(), wbw()]);
  return { ws: words(q[s - 1][a - 1]), ms: w[s - 1][a - 1].split('|') };
}
function verseEl(ws: string[], cls = 'w done') {
  const v = H('div', 'verse');
  const els = ws.map((x) => { const e = H('div', cls, `<div class="a">${x}</div>`); v.append(e); return e; });
  return { v, els };
}
function micBox(label = 'Say it from memory') { return H('div', 'micpill big', `<span class="dot"></span> ${label}`); }

// Fade-out: the ayah shows whole, then words vanish one by one until it is said from memory.
async function fade() {
  await title('Fade-out: words disappear one by one', 'until you say the ayah from memory');
  const { ws } = await ayahRow(112, 1);
  const { v, els } = verseEl(ws);
  const mic = micBox('Say it…');
  body.append(v, H('div', 'ref', 'Al-Ikhlas · 112:1'), mic); rise(v); setBar(10);
  await sleep(1200);
  const order = [3, 1, 2, 0];
  for (const [n, i] of order.entries()) {
    mic.classList.add('hear'); await sleep(900); mic.classList.remove('hear');
    els[i].classList.add('gone'); els[i].animate([{ opacity: 1, filter: 'blur(0)' }, { opacity: 1, filter: 'blur(3px)', offset: .5 }, { opacity: 1, filter: 'blur(0)' }], { duration: 600 });
    setBar(20 + n * 18); coach?.nod(); await sleep(600);
  }
  mic.innerHTML = '<span class="dot"></span> All from memory now';
  await sleep(500); mic.classList.add('hear');
  for (const e of els.slice().reverse()) { e.classList.remove('gone'); e.classList.add('said'); spring(e, 300); await sleep(420); }
  mic.classList.remove('hear'); coach?.cheer(1300); setBar(100); confetti(v, 16);
  await cont(1600); done();
}

// First letters: only each word's first letter shows.
async function letters() {
  await title('First letters', 'only the first letter of each word stays');
  const { ws } = await ayahRow(112, 3);
  const first = (x: string) => (/^\S[ً-ٰٟۖ-ۭ]*/u.exec(x.replace(/^ٱ/, 'ا'))?.[0] ?? x[0]);
  const v = H('div', 'verse fl');
  const els = ws.map((x) => { const e = H('div', 'w fl', `<div class="a"><span class="f1">${first(x)}</span><span class="full">${x}</span></div>`); v.append(e); return e; });
  body.append(v, H('div', 'ref', 'Al-Ikhlas · 112:3'), micBox()); rise(v); setBar(10);
  await sleep(1500); coach?.think();
  for (const [i, e] of els.entries()) { await sleep(700); if (i === 2) { await tapAt(e); } e.classList.add('show'); spring(e, 340); setBar(20 + i * 18); }
  coach?.happy(); await cont(1600); done();
}

// Puzzle order: drag the scrambled pieces of the ayah into place.
async function puzzle() {
  await title('Puzzle: put the ayah back together', 'drag the pieces into place');
  const { ws } = await ayahRow(112, 4);
  const parts = [ws.slice(0, 2).join(' '), ws.slice(2, 4).join(' '), ws.slice(4).join(' ')];
  const slots = H('div', 'pslots', parts.map(() => '<div class="ps"></div>').join(''));
  const pool = H('div', 'ppool');
  const mix = [2, 0, 1];
  const pcs = mix.map((i) => { const p = H('div', 'pc', parts[i]); p.dataset.i = String(i); pool.append(p); return p; });
  body.append(H('div', 'ask', 'Build the ayah'), slots, pool, H('div', 'ref', 'Al-Ikhlas · 112:4')); rise(slots); pcs.forEach((p, j) => rise(p, 200 + j * 90)); setBar(10);
  await sleep(1300);
  for (let n = 0; n < 3; n++) {
    // first try puts piece 3 in the first place: it bounces back
    if (n === 0) {
      const wrong = pcs[0]; await tapAt(wrong, 140); const a = wrong.getBoundingClientRect(), b = slots.children[0].getBoundingClientRect();
      await wrong.animate([{ transform: 'none' }, { transform: `translate(${b.left - a.left}px,${b.top - a.top}px)`, offset: .55 }, { transform: `translate(${b.left - a.left - 10}px,${b.top - a.top}px)`, offset: .7 }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.4,0,.2,1)' }).finished;
      shake(wrong); coach?.encourage(); await sleep(500);
    }
    const p = pcs.find((x) => Number(x.dataset.i) === n)!, s = slots.children[n] as HTMLElement;
    await tapAt(p, 140); const a = p.getBoundingClientRect(), b = s.getBoundingClientRect();
    await p.animate([{ transform: 'scale(1.05)' }, { transform: `translate(${b.left - a.left}px,${b.top - a.top}px)` }], { duration: 560, easing: 'cubic-bezier(.4,0,.2,1)' }).finished;
    s.append(p); s.classList.add('fill'); spring(p, 300); setBar(30 + n * 23); await sleep(300);
  }
  slots.classList.add('lit'); coach?.cheer(1200); await cont(1700); done();
}

// Gap by ear: hear the ayah with one word missing, pick it.
async function gapear() {
  await title('Fill the gap by ear', 'hear it, then pick the missing word');
  const { ws } = await ayahRow(112, 2);
  const [q] = await Promise.all([quran()]);
  const other = words(q[111][0])[2];
  const v = H('div', 'verse');
  const els = ws.map((x, i) => { const e = H('div', `w done${i === 1 ? ' gap' : ''}`, `<div class="a">${i === 1 ? '<span class="gp">؟</span>' : x}</div>`); v.append(e); return e; });
  const wv = waveEl();
  const play = H('div', 'playb', '<svg viewBox="0 0 40 40"><path d="M14 10l16 10-16 10z" fill="#fff"/></svg>');
  const opts = H('div', 'mopts ar3');
  const o = [other, ws[1], 'ٱلۡفَلَقِ'].map((x) => { const e = H('div', 'opt2 arw', x); opts.append(e); return e; });
  body.append(play, wv.el, v, H('div', 'ref', 'Al-Ikhlas · 112:2'), opts); rise(play); rise(v, 150); rise(opts, 300); setBar(10);
  await sleep(1000); await tapAt(play); wv.play(); coach?.listen();
  els[0].classList.replace('done', 'on'); await sleep(800); els[0].classList.replace('on', 'done');
  els[1].classList.add('hum'); await sleep(900); els[1].classList.remove('hum');
  wv.stop(); setBar(40); coach?.think(); await sleep(900);
  await tapAt(o[1]); o[1].classList.add('ok');
  els[1].querySelector('.a')!.innerHTML = ws[1]; els[1].classList.replace('done', 'on'); spring(els[1], 360);
  coach?.happy(); setBar(100); await cont(1700); done();
}

// Echo: the reciter reads a part, you repeat; the parts grow.
async function echo() {
  await title('Echo: listen, repeat, grow', 'the parts get longer step by step');
  const { ws } = await ayahRow(112, 1);
  const steps2 = [2, 3, 4];
  const v = H('div', 'verse'); const els = ws.map((x) => { const e = H('div', 'w', `<div class="a">${x}</div>`); v.append(e); return e; });
  const lanes = H('div', 'echo', '<div class="el r"><span>RECITER</span><div class="eb"></div></div><div class="el y"><span>YOU</span><div class="eb"></div></div>');
  body.append(v, H('div', 'ref', 'Al-Ikhlas · 112:1'), lanes); rise(v); rise(lanes, 150); setBar(10);
  const [rb, yb] = [...lanes.querySelectorAll('.eb')] as HTMLElement[];
  for (const [n, len] of steps2.entries()) {
    els.forEach((e, i) => e.classList.toggle('dim', i >= len));
    rb.style.width = '0%'; yb.style.width = '0%';
    rb.animate([{ width: '0%' }, { width: `${(len / 4) * 100}%` }], { duration: 400 * len, fill: 'forwards' }); coach?.listen();
    for (let i = 0; i < len; i++) { els[i].classList.add('on'); await sleep(400); els[i].classList.remove('on'); }
    yb.animate([{ width: '0%' }, { width: `${(len / 4) * 100}%` }], { duration: 400 * len, fill: 'forwards' });
    for (let i = 0; i < len; i++) { els[i].classList.add('me'); await sleep(400); els[i].classList.remove('me'); }
    els.slice(0, len).forEach((e) => e.classList.add('said')); coach?.nod(); setBar(30 + n * 25); await sleep(500);
  }
  coach?.cheer(1200); await cont(1500); done();
}

// Recite to me: the voice check marks a slip and sends the word to review.
async function recite() {
  await title('Recite to me', 'a slip goes back for review');
  const { ws } = await ayahRow(112, 4);
  const v = H('div', 'verse hide'); const els = ws.map((x) => { const e = H('div', 'w', `<div class="a">${x}</div>`); v.append(e); return e; });
  const mic = micBox('Listening…');
  const box = H('div', 'rbox', '<b>REVIEW</b><div class="rw"></div>');
  body.append(mic, v, H('div', 'ref', 'Al-Ikhlas · 112:4'), box); rise(mic); rise(v, 120); setBar(10); mic.classList.add('hear'); coach?.listen();
  for (const [i, e] of els.entries()) {
    await sleep(650);
    if (i === 2) { e.classList.add('slip'); spring(e, 320); coach?.encourage(); await sleep(900); }
    else { e.classList.add('said'); }
    setBar(15 + i * 13);
  }
  mic.classList.remove('hear'); mic.innerHTML = '<span class="dot"></span> 5 of 6 words clean';
  await sleep(900);
  const s = els[2], c = H('div', 'chipw', ws[2]); const a = s.getBoundingClientRect(); c.style.left = `${a.left}px`; c.style.top = `${a.top}px`; app.append(c);
  const t = box.querySelector('.rw')!.getBoundingClientRect();
  await c.animate([{ transform: 'none' }, { transform: `translate(${t.left - a.left}px,${t.top - a.top}px) scale(.8)` }], { duration: 800, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }).finished;
  box.querySelector('.rw')!.append(Object.assign(H('span', 'wk'), { textContent: ws[2] })); c.remove(); spring(box, 360);
  box.append(H('small', '', 'comes back tomorrow')); coach?.happy(); setBar(100);
  await cont(1800); done();
}

// Page map: the ayah on the real mushaf page.
async function page() {
  await title('Page map: see where it sits', 'the real mushaf page, for visual memory');
  const pgs = (await (await fetch('./data/mushaf.json')).json()).pages; const p = (Array.isArray(pgs) ? pgs[603] : pgs['604']) as { lines: unknown[] };
  const q = await quran();
  const bas = words(q[0][0]).join(' ');
  const pg = H('div', 'mp');
  const lines = p.lines.map((l) => {
    const L = l as [string, number] | [number, number, string][];
    if (L[0] === 'h') return `<div class="ml h"><span>سورة ${['الإخلاص', 'الفلق', 'الناس'][(L[1] as number) - 112]}</span></div>`;
    if (L[0] === 'b') return `<div class="ml b">${bas}</div>`;
    const segs = L as [number, number, string][];
    return `<div class="ml t${segs[0][0] === 112 ? ' ik' : ''}">${segs.map((s) => s[2]).join(' ')}</div>`;
  }).join('');
  pg.innerHTML = `<div class="pgin">${lines}</div><div class="pno">604</div>`;
  body.append(H('div', 'ask', 'Where is Al-Ikhlas?'), pg); rise(pg); setBar(15);
  await document.fonts.load('20px p604');
  await sleep(1400); coach?.think();
  const ik = [...pg.querySelectorAll('.ml.ik')] as HTMLElement[];
  pg.classList.add('spot'); ik.forEach((e) => e.classList.add('on'));
  const tag = H('div', 'mtag', 'Top of the page · lines 3 and 4 · page 604, the last page'); body.append(tag); rise(tag);
  setBar(60); await sleep(1600);
  pg.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }], { duration: 1200, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
  coach?.happy(); setBar(100); await cont(2200); done();
}

// =============================== review and boss ===============================

async function review() {
  await title('Daily 2-minute review', 'whatever is fading, picked for you');
  const C = 2 * Math.PI * 34;
  const tm = H('div', 'timer', `<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" fill="none" stroke="#37464f" stroke-width="8"/><circle class="t" cx="40" cy="40" r="34" fill="none" stroke="#1CB0F6" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="0"/></svg><b>2:00</b>`);
  const fade = H('div', 'fading', '<div class="fi"><span>تَغْضَبْ</span><i style="--s:.25"></i></div><div class="fi"><span>Card 2: a knowledge that benefits</span><i style="--s:.4"></i></div><div class="fi"><span>ٱلصَّمَدُ</span><i style="--s:.3"></i></div><div class="fi"><span>Eat from what is nearer</span><i style="--s:.5"></i></div>');
  body.append(tm, H('div', 'ask c', '4 things are fading'), fade); rise(tm); [...fade.children].forEach((c, i) => rise(c, 150 + i * 90)); setBar(5);
  await sleep(1600); coach?.think();
  const arc = tm.querySelector('.t') as SVGElement, num = tm.querySelector('b')!;
  let sec = 120;
  for (const [i, f] of [...fade.children].entries()) {
    const el = f as HTMLElement; el.classList.add('cur'); spring(el, 300); await sleep(700);
    el.classList.add('ok'); (el.querySelector('i') as HTMLElement).style.setProperty('--s', '1');
    sec -= 24; num.textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; arc.style.strokeDashoffset = String(C * (1 - sec / 120));
    coach?.nod(); setBar(20 + i * 20); await sleep(600); el.classList.remove('cur');
  }
  const done2 = H('div', 'cap', '<b>DONE IN 1:36</b>4 things are strong again.'); body.append(done2); rise(done2); coach?.cheer(1300);
  await cont(1800); done();
}

const GATE = `<svg viewBox="0 0 360 330" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%">
<defs><linearGradient id="ng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10163A"/><stop offset="1" stop-color="#2D2A6B"/></linearGradient>
<radialGradient id="gl" cx=".5" cy=".55" r=".5"><stop offset="0" stop-color="#FFE7A0"/><stop offset="1" stop-color="#FFE7A0" stop-opacity="0"/></radialGradient></defs>
<rect width="360" height="330" fill="url(#ng)"/><g fill="#fff" class="tw"><circle cx="30" cy="40" r="1.4"/><circle cx="90" cy="20" r="1"/><circle cx="320" cy="30" r="1.6"/><circle cx="280" cy="70" r="1"/><circle cx="60" cy="90" r="1.2"/></g>
<path d="M300 34a16 16 0 1 0 10 28 13 13 0 1 1-10-28z" fill="#FFE7A0"/>
<rect y="270" width="360" height="60" fill="#1B1F4A"/>
<path d="M90 270V130q0-70 90-90 90 20 90 90v140z" fill="#3B3F86"/><path d="M90 130q0-70 90-90 90 20 90 90" fill="none" stroke="#D4AF37" stroke-width="5"/>
<g stroke="#D4AF37" stroke-width="1.5" fill="none" opacity=".5"><path d="M110 150h140M110 190h140M110 230h140"/><path d="M150 120v150M210 120v150"/></g>
<g class="light" opacity="0"><ellipse cx="180" cy="190" rx="120" ry="140" fill="url(#gl)"/></g>
<g class="doorL"><path d="M118 270V140q0-46 62-62v192z" fill="#6B4423" stroke="#3E2814" stroke-width="3"/><circle cx="168" cy="200" r="5" fill="#D4AF37"/></g>
<g class="doorR"><path d="M242 270V140q0-46-62-62v192z" fill="#6B4423" stroke="#3E2814" stroke-width="3"/><circle cx="192" cy="200" r="5" fill="#D4AF37"/></g></svg>`;
async function boss() {
  await title('Boss challenge', 'every format at once, a gate to open');
  const st = H('div', 'stage gate', GATE);
  const lan = H('div', 'lans', '<i></i>'.repeat(5));
  const meA = H('div', 'act small'); meA.style.left = '20px';
  st.append(lan, meA);
  const me = actor('', encode(ME)); if (me) meA.append(me.el);
  const hud = H('div', 'hud', '<span class="hb">UNIT 1 BOSS</span><span class="tmr">⏱ 1:30</span>');
  const q = H('div', 'bq');
  body.append(hud, st, q); rise(st); setBar(0);
  st.querySelector('.tw')!.animate([{ opacity: .3 }, { opacity: 1 }, { opacity: .3 }], { duration: 1400, iterations: Infinity });
  await sleep(1200);
  const qs: [string, string][] = [['Word meaning', 'تَغْضَبْ → get angry'], ['Flip card', 'a knowledge that benefits'], ['This or that', 'eat with your right hand ✓'], ['Gap by ear', 'ٱللَّهُ ٱلصَّمَدُ'], ['Myth or fact', 'FACT: say alhamdu-lillāh']];
  const L = [...lan.children] as HTMLElement[];
  for (const [i, [kind, ans]] of qs.entries()) {
    q.innerHTML = `<small>${kind}</small><div>${ans}</div>`; spring(q, 360);
    await sleep(900);
    L[i].classList.add('on'); spring(L[i], 380);
    const fl = H('div', 'cbo', `${i + 1}×`); st.append(fl); fl.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-50px)', opacity: 0 }], { duration: 900, fill: 'forwards' });
    if (i % 2) me?.happy(); else me?.nod();
    hud.querySelector('.tmr')!.textContent = `⏱ 1:${String(30 - (i + 1) * 12).padStart(2, '0')}`;
    setBar((i + 1) * 20); await sleep(500);
  }
  q.innerHTML = '<small>ALL FIVE LANTERNS LIT</small><div>The gate opens</div>';
  const svg = st.querySelector('svg')!;
  svg.querySelector('.doorL')!.animate([{ transform: 'none' }, { transform: 'translateX(-60px) scaleX(.4)' }], { duration: 1300, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
  svg.querySelector('.doorR')!.animate([{ transform: 'none' }, { transform: 'translateX(60px) scaleX(.4)' }], { duration: 1300, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
  (svg.querySelector('.doorL') as SVGGElement).style.transformOrigin = '118px 200px'; (svg.querySelector('.doorR') as SVGGElement).style.transformOrigin = '242px 200px';
  svg.querySelector('.light')!.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1200, delay: 400, fill: 'forwards' });
  await sleep(900); meA.animate([{ transform: 'none' }, { transform: 'translateX(120px)' }], { duration: 1000, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' }); me?.hop();
  await sleep(1000); me?.cheer(1500); coach?.cheer(1500); confetti(st, 30);
  const rw = H('div', 'reward', '<div class="badge">★</div><b>Unit 1 mastered</b><small>+100 Light · a gold crown on the path</small>'); body.append(rw); spring(rw, 500);
  await cont(2600); done();
}


// ================= A full lesson: one hadith carried through several formats (Marwan 13 Dec) =================
/** Wait for the right tile (demo: the user's tap; a wrong one shakes and the coach encourages; video: taps the right one). */
async function pick(opts: HTMLElement[], right: number, why?: (i: number) => string, note?: HTMLElement) {
  if (!PLAY) { await sleep(1400); await tapAt(opts[right]); return; }
  await new Promise<void>((r) => opts.forEach((o, i) => o.addEventListener('click', () => {
    if (i === right) { navigator.vibrate?.(20); r(); return; }
    shake(o); o.classList.add('bad'); setTimeout(() => o.classList.remove('bad'), 700); coach?.encourage(); navigator.vibrate?.([10, 40, 10]);
    if (note && why) { note.textContent = why(i); spring(note, 300); }
  })));
}
const CHARGER = '<svg viewBox="0 0 60 40"><rect x="2" y="6" width="18" height="30" rx="4" fill="#3C4A57"/><rect x="5" y="10" width="12" height="20" rx="2" fill="#7FD1FF"/><path d="M20 30 C34 34, 38 14, 54 18" stroke="#ECEFF1" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="50" y="14" width="8" height="8" rx="2" fill="#ECEFF1"/></svg>';
async function lessonScene(done: boolean) {
  body.innerHTML = '';
  const st = H('div', 'stage', BEDROOM);
  const bro = H('div', 'bedf', still(FRIEND, done ? 'happy' : 'aside')); bro.style.left = '62%'; bro.style.bottom = '18px';
  const meA = H('div', 'bedf', still(ME, done ? 'calm' : 'set')); meA.style.left = '8%'; meA.style.bottom = '18px';
  const ch = H('div', 'chg', CHARGER);
  st.append(meA, bro, ch);
  const cap = H('div', 'cap', `<b>${done ? 'THE SAME MOMENT, DONE RIGHT' : 'IMAGINE'}</b>`);
  body.append(st, cap); rise(st); rise(cap, 120);
  if (!done) {
    ch.animate([{ transform: 'translateX(-60px)' }, { transform: 'translateX(60px)' }], { duration: 1200, delay: 600, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' });
    await tell(cap, 'Your brother took your charger again. The words are already rising in your throat…', 70);
    const heat = H('div', 'heat'); st.append(heat); heat.animate([{ opacity: 0 }, { opacity: .55 }], { duration: 900, fill: 'forwards' });
  } else {
    await tell(cap, 'You breathe, stay quiet a moment, then ask kindly. He hands it back and says sorry.', 70);
    for (let i = 0; i < 4; i++) { const h = H('i', 'heart', '♥'); h.style.left = `${150 + i * 16}px`; st.append(h); h.animate([{ transform: 'translateY(0) scale(.5)', opacity: 0 }, { opacity: 1, offset: .25 }, { transform: `translate(${(i - 2) * 10}px,-80px)`, opacity: 0 }], { duration: 1500, delay: i * 140, fill: 'forwards' }); }
    coach?.cheer(1400);
  }
}
async function lesson() {
  await title('A full lesson', 'one hadith: understand it, then memorise it');
  const x = await get('arbain', 'a2', '4709');
  if (!/Do not (get|become) angry/.test(x.t)) throw new Error('text changed');
  // 1. opening scene
  await lessonScene(false); setBar(10); await cont(800);
  // 2. the hadith as chat: the approved conversation bubbles (chatOf: split only at its own punctuation, word for word)
  body.innerHTML = '';
  const sc = H('div', 'scroll'); body.append(sc);
  const c = chatOf(x.t, x.n, { who: 'A man', sides: [1, 0, 0] });
  const chip = H('div', 'chip', `📜 ${show(c.head)}`); sc.append(chip); rise(chip); await sleep(600);
  for (const part of c.parts as ChatPart[]) {
    if (part.k === 'nar') { const n = H('div', 'nar', show(part.s)); sc.append(n); rise(n); await cont(500); continue; }
    const row = H('div', `row ${part.side === 0 ? 'r' : part.side === 1 ? 'l' : 'm'}`); sc.append(row);
    const name = part.side === 0 ? 'The Prophet ﷺ' : part.side === 1 ? 'A man' : '';
    if (name) row.append(H('div', 'who', name)); if (part.lead) row.append(H('div', 'lead', show(part.lead)));
    for (const t of part.s) {
      const ty = H('div', 'b typing', '<i></i><i></i><i></i>'); row.append(ty); await sleep(500 + 25 * t.split(' ').length);
      const bub = H('div', 'b', show(t)); ty.replaceWith(bub); spring(bub);
      if (part.side === 0) coach?.nod(); else coach?.glance(); setBar(Math.min(30, (parseFloat(bar.style.width) || 10) + 4));
      await cont(600);
    }
  }
  sc.append(Object.assign(H('div', 'ref'), { textContent: `${x.s} · Sahih` })); await cont(500);
  // 3. this or that (our own everyday cases, one clear answer each)
  body.innerHTML = '';
  const ask = H('div', 'ask', 'Which one follows the advice?');
  const cases: [string, string, number][] = [['Shout back right away', 'Take a breath first', 1], ['Walk away for a minute', 'Send an angry message', 0], ['Say “I need a moment”', 'Slam the door', 0]];
  const note = H('div', 'ref'); const combo = H('div', 'combo', '');
  body.append(ask, H('div', 'ref', 'Our own everyday cases'), note, combo); rise(ask); setBar(32);
  for (const [i, [a, b, r]] of cases.entries()) {
    const box = H('div', 'choose'); const A = H('div', 'opt2', a), B = H('div', 'opt2', b); box.append(A, B); body.insertBefore(box, note); rise(box);
    note.textContent = '';
    await pick([A, B], r, () => 'That one lets the anger win. Try the other.', note);
    [A, B][r].classList.add('sel'); coach?.happy(); combo.innerHTML = `<b>${i + 1}</b> IN A ROW${i >= 2 ? ' 🔥' : ''}`; spring(combo, 360);
    setBar(36 + i * 6); await sleep(700); box.remove();
  }
  await cont(400);
  // 4. scenario: what would you do?
  body.innerHTML = '';
  const q = H('div', 'cap', '<b>YOUR TURN</b>'); body.append(q); rise(q);
  await tell(q, 'He has your charger and your phone is on 3%. What do you do?', 60);
  const box = H('div', 'choose'); const o1 = H('div', 'opt2', 'Grab it and tell him off'), o2 = H('div', 'opt2', 'Breathe, then ask: “Can I have it back, please?”');
  box.append(o1, o2); const n2 = H('div', 'ref'); body.append(box, n2); rise(box); coach?.think(); setBar(56);
  await pick([o1, o2], 1, () => 'You would win the charger and lose the moment. There is something better.', n2);
  o2.classList.add('sel'); coach?.proud(); await cont(900);
  // 5. fill the gap
  body.innerHTML = '';
  const g = H('div', 'cap', '<b>FILL IN WHAT HE ﷺ SAID</b><div class="gapline">“Do not get <span class="gap on">&nbsp;&nbsp;&nbsp;&nbsp;</span>.”</div>'); body.append(g); rise(g);
  const gb = H('div', 'choose'); const gs = ['tired', 'angry', 'upset'].map((w) => { const e = H('div', 'opt2', w); gb.append(e); return e; });
  body.append(gb); rise(gb); setBar(68);
  await pick(gs, 1); (g.querySelector('.gap') as HTMLElement).textContent = 'angry'; spring(g.querySelector('.gap')!, 300); coach?.happy(); await cont(800);
  // 6. memorise A: put the hadith back in order (pieces cut only at its own punctuation, words unchanged)
  body.innerHTML = '';
  const pz = H('div', 'cap', '<b>MEMORISE · PUT IT IN ORDER</b>'); const slots = H('div', 'pslots2'); const pn = H('div', 'ref'); pz.append(slots, pn); body.append(pz); rise(pz); setBar(72);
  const pieces = ['A man came to the Prophet ﷺ and said: “Advise me.”', 'He said: “Do not get angry.”', 'He repeated that several times,', 'and every time, he would say: “Do not get angry.”'];
  const tray = H('div', 'choose');
  const order = [2, 0, 3, 1];
  const tiles = order.map((i) => { const e = H('div', 'opt2', pieces[i]); tray.append(e); return { e, i }; });
  body.append(tray); rise(tray);
  for (let want = 0; want < pieces.length; want++) {
    const right = tiles.findIndex((t) => t.i === want);
    await pick(tiles.map((t) => t.e), right, () => 'Not yet. What comes next in the hadith?', pn);
    const t = tiles[right]; t.e.remove(); tiles.splice(right, 1);
    const placed = H('div', 'b'); placed.textContent = pieces[want]; slots.append(placed); spring(placed); coach?.nod();
  }
  coach?.happy(); await cont(600);
  // memorise: spell the key word from letter tiles (spelling channel)
  body.innerHTML = '';
  const sp = H('div', 'cap', '<b>MEMORISE · SPELL THE KEY WORD</b><div class="gapline">“Do not get <span class="gap on spellw">&nbsp;</span>.”</div>'); body.append(sp); rise(sp); setBar(76);
  const target = 'angry', sw = sp.querySelector('.spellw') as HTMLElement; sw.textContent = '';
  const lt = H('div', 'choose'); const lets = ['r', 'a', 'y', 'n', 'g'].map((l) => { const e = H('div', 'opt2', l); lt.append(e); return e; });
  const sn = H('div', 'ref'); body.append(lt, sn); rise(lt);
  for (const ch of target) {
    const live = lets.filter((e) => e.isConnected);
    await pick(live, live.findIndex((e) => e.textContent === ch), () => 'Say the word slowly. Which letter comes next?', sn);
    live.find((e) => e.textContent === ch)!.remove(); sw.textContent += ch; spring(sw, 260);
  }
  coach?.happy(); await cont(500);
  // 7. memorise B: first letters of the key line, then the words fade round by round
  body.innerHTML = '';
  const fv = H('div', 'cap', '<b>MEMORISE · FROM THE FIRST LETTERS</b>'); const line = H('div', 'gapline');
  const key = 'He said: “Do not get angry.”'.split(' ');
  line.innerHTML = key.map((w) => `<span class="fw on"><span class="fl on">${w.replace(/^(\W*\w)(.*)$/, '$1')}</span><span class="fr on">${w.replace(/^(\W*\w)/, '')}</span></span>`).join(' ');
  fv.append(line); body.append(fv); rise(fv); setBar(80);
  const rest = [...line.querySelectorAll('.fr')] as HTMLElement[];
  rest.forEach((e) => { e.style.opacity = '0'; });
  const r1 = H('div', 'opt2', 'Show the words'); body.append(r1); rise(r1);
  await tapAt(r1); rest.forEach((e, i) => { e.style.transition = `opacity .25s ${i * 60}ms`; e.style.opacity = '1'; }); r1.remove();
  await sleep(900);
  for (const [round, n] of [[1, 2], [2, 4], [3, key.length]].entries()) {
    const ws = [...line.querySelectorAll('.fw')] as HTMLElement[];
    ws.slice(-n[1]).forEach((e, i) => { e.style.transition = `opacity .4s ${i * 60}ms`; e.style.opacity = '.07'; });
    fv.querySelector('b')!.textContent = `MEMORISE · ROUND ${round + 1} OF 3 · SAY IT`;
    const ok = H('div', 'opt2', round < 2 ? 'I said it · hide more' : 'I said it all'); body.append(ok); rise(ok);
    await tapAt(ok); ok.remove(); setBar(82 + round * 4);
  }
  ([...line.querySelectorAll('.fw')] as HTMLElement[]).forEach((e) => { e.style.opacity = '1'; }); coach?.cheer(1200); confetti(fv, 16);
  await cont(700);
  // 8. the same scene, done right + why it matters today
  await lessonScene(true); setBar(95);
  const why = H('div', 'ref', 'Today: the next time something annoys you, wait one breath before you answer.'); body.append(why); rise(why, 400);
  setBar(100); await cont(1200); done();
}

const RUN: Record<string, () => Promise<void>> = { lesson, chat, ayah, dhikr, flips, choice, swipe, timeline, map, steps, myth, scenario, roots, fade, letters, puzzle, gapear, echo, recite, page, review, boss };
if (k && RUN[k]) void RUN[k]();
else {
  const m = H('div', 'demomenu', `<h1>Lesson formats demo</h1><p>Tap a format. When a ring pulses, tap there to go on. Drags and audio play by themselves in this preview.</p>${ORDER.map((x) => (x === 'chat' ? `<a href="./hchat.html">1. Hadith as chat (the approved chat)</a><a href="?k=chat">1b. Chat upgrades: hold for meanings, key-line sticker</a>` : `<a href="?k=${x}">${NAMES[x]}</a>`)).join('')}`);
  app.replaceChildren(m);
}
