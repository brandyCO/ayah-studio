// Mockups (Marwan 12 Dec): a format for each kind of text, and the illustrated opening scene.
// bench/fmt.html?k=hook|end|ayah|dhikr|list|story|rule (auto-plays for the video; sets window.__done).
// Only sourced text: Al-Ikhlas (KFGQPC + Quran.com word meanings), Hisn al-Muslim, HadeethEnc hadiths word for word.
import { actor } from '../src/ui/actor';
import { DEFAULT, encode, figureSvg, normalize, type Fig } from '../src/ui/figure';
import { scene } from '../src/ui/actPics';
import { initI18n } from '../src/i18n';

await initI18n();
const k = new URLSearchParams(location.search).get('k') ?? 'hook';
const H = (tag: string, cls = '', html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const show = (s: string) => s.replace(/\s*\(may Allah's peace and blessings be upon him\)/g, ' ﷺ');
const SPRING = [{ transform: 'scale(.55)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: .55 }, { transform: 'scale(.98)', offset: .78 }, { transform: 'scale(1)' }];
const spring = (el: Element, ms = 440) => el.animate(SPRING, { duration: ms, easing: 'cubic-bezier(.3,.7,.4,1)' });
const rise = (el: Element, d = 0) => el.animate([{ transform: 'translateY(18px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: d, easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'backwards' });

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
const BRO: Fig = normalize({ ...DEFAULT, body: 2, hair: 6, hairC: 1, beard: 0, head: 0, outfit: 2, outC: 3, hold: 0, skin: 2 } as Fig);
const coach = actor('', encode(ME));
if (coach) meBox.append(coach.el);
const tapAt = async (el: Element) => {
  const b = el.getBoundingClientRect();
  ripple.style.left = `${b.left + b.width / 2}px`; ripple.style.top = `${b.top + b.height / 2}px`;
  ripple.classList.remove('go'); void ripple.offsetWidth; ripple.classList.add('go');
  el.classList.add('press'); await sleep(110); el.classList.remove('press');
};
const cont = async (ms: number) => { await sleep(ms); await tapAt(btn); };
async function title(t: string, small: string) {
  const ti = H('div', 'title', `${t}<small>${small}</small>`); app.append(ti);
  await sleep(1700); ti.style.opacity = '0'; await sleep(400); ti.remove();
}
const done = () => { (window as unknown as { __done: boolean }).__done = true; };
const get = async (c: string, u: string, id: string) => (await (await fetch(`/data/courses/${c}/en/${u}.json`)).json()).items[id];
/** words fade in one by one (a caption being told) */
async function tell(el: HTMLElement, s: string, ms = 95) {
  el.innerHTML += (el.querySelector('span') ? ' ' : '') + s.trim().split(' ').map((w) => `<span>${w}</span>`).join(' ');
  for (const sp of el.querySelectorAll('span:not(.on)')) { sp.classList.add('on'); await sleep(ms); }
}

// ---------- the living room (360 × 330): wall, window at dusk, sofa, table, socket ----------
const ROOM = `<svg class="room" viewBox="0 0 360 330" preserveAspectRatio="xMidYMid slice">
<rect width="360" height="330" fill="#2E4452"/><rect y="250" width="360" height="80" fill="#3B5566"/><rect y="250" width="360" height="6" fill="#294050"/>
<rect x="232" y="44" width="96" height="104" rx="48" fill="#F7B27A"/><path d="M232 112h96v36h-96z" fill="#E8856B" opacity=".6"/><circle cx="296" cy="96" r="14" fill="#FFE07A"/>
<path d="M232 96h96M280 44v104" stroke="#2E4452" stroke-width="5"/>
<rect x="18" y="170" width="150" height="62" rx="18" fill="#7A5AF8"/><rect x="18" y="210" width="150" height="40" rx="12" fill="#6446E0"/><rect x="10" y="190" width="22" height="56" rx="10" fill="#6446E0"/><rect x="154" y="190" width="22" height="56" rx="10" fill="#6446E0"/>
<rect x="196" y="214" width="84" height="10" rx="5" fill="#C98A55"/><rect x="204" y="224" width="8" height="30" fill="#A86E3F"/><rect x="264" y="224" width="8" height="30" fill="#A86E3F"/>
<rect x="318" y="196" width="22" height="30" rx="5" fill="#E6EEF2"/><circle cx="325" cy="208" r="2.4" fill="#7D8E97"/><circle cx="333" cy="208" r="2.4" fill="#7D8E97"/></svg>`;
const CHARGER = `<svg viewBox="0 0 46 30"><rect x="2" y="6" width="18" height="18" rx="5" fill="#F1F7FB"/><rect x="5" y="9" width="12" height="12" rx="3" fill="#D3DEE4"/><path d="M20 15 C30 15 30 26 44 26" stroke="#F1F7FB" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;

/** The heat rising in the character (a red glow behind, waves above the head), and the breath that cools it. */
function heatOf(box: HTMLElement) {
  const heat = H('div', 'heat'); box.prepend(heat);
  const steams = [0, 1, 2].map((i) => { const s = H('div', 'steam'); s.style.left = `${38 + i * 20}px`; s.style.top = '-6px'; box.append(s); return s; });
  const breath = H('div', 'breath'); box.append(breath);
  let loops: Animation[] = [];
  return {
    up() {
      heat.animate([{ transform: 'scaleY(0)', opacity: 0 }, { transform: 'scaleY(1)', opacity: 1 }], { duration: 1600, easing: 'cubic-bezier(.3,.6,.3,1)', fill: 'forwards' });
      loops = steams.map((s, i) => s.animate([{ transform: 'translateY(10px) scaleX(1)', opacity: 0 }, { opacity: .95, offset: .35 }, { transform: 'translateY(-34px) scaleX(-1)', opacity: 0 }], { duration: 1100, delay: 700 + i * 260, iterations: Infinity, easing: 'ease-out' }));
      box.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-1.5px)' }, { transform: 'translateX(1.5px)' }, { transform: 'translateX(0)' }], { duration: 160, delay: 900, iterations: 9 });
    },
    async calm() {
      for (let b = 0; b < 2; b++) {
        breath.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.25)', opacity: .9, offset: .5 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: 1500, easing: 'ease-in-out' });
        await sleep(1500);
      }
      loops.forEach((l) => l.cancel());
      heat.animate([{ transform: 'scaleY(1)', opacity: 1 }, { transform: 'scaleY(0)', opacity: 0 }], { duration: 1100, easing: 'ease-in', fill: 'forwards' });
    },
  };
}

async function hook() {
  await title('Every lesson opens on a scene', 'Arba\'in · Do not get angry');
  setBar(6);
  const st = H('div', 'stage', ROOM);
  const meA = H('div', 'act'); meA.style.right = '40px';
  const broA = H('div', 'act small'); broA.style.left = '-110px';
  const ch = H('div', 'charger', CHARGER); ch.style.left = '238px'; ch.style.top = '190px';
  st.append(ch, broA, meA);
  const cap = H('div', 'cap', '<b>IMAGINE</b>');
  body.append(st, cap); rise(st); rise(cap, 120);
  const me = actor('', encode(ME)), bro = actor('', encode(BRO));
  if (me) meA.append(me.el); if (bro) broA.append(bro.el);
  const heat = heatOf(meA);
  await sleep(500);
  void tell(cap, 'Your brother took your charger again,', 85);
  // the brother walks in, takes the charger, walks off with it
  broA.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(300px)' }], { duration: 1100, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' });
  bro?.hop(); await sleep(1150);
  ch.animate([{ transform: 'none' }, { transform: 'translate(-28px,-36px) rotate(-12deg)' }], { duration: 320, easing: 'cubic-bezier(.3,1.6,.5,1)', fill: 'forwards' });
  me?.surprised(); await sleep(500);
  broA.animate([{ transform: 'translateX(300px)' }, { transform: 'translateX(150px)' }], { duration: 1000, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' });
  ch.animate([{ transform: 'translate(-28px,-36px) rotate(-12deg)' }, { transform: 'translate(-178px,-30px) rotate(-12deg)' }], { duration: 1000, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' });
  await sleep(700);
  void tell(cap, 'and the words are already rising in your throat.', 85);
  heat.up(); me?.face('wow', 2600);
  await sleep(3000);
  const q = H('div', 'cap'); q.innerHTML = '<b>WHAT WOULD YOU DO?</b>'; body.append(q); rise(q);
  coach?.think();
  await tell(q, 'Let\'s see what the Prophet ﷺ taught.', 80);
  setBar(12);
  await cont(1400);
  done();
}

// ---------- after the chat: a picture question, then the same moment done right ----------
function still(hot: boolean): string {
  const f = figureSvg(ME, { xp: hot ? 'wow' : 'peace', still: true });
  const glow = hot ? '<radialGradient id="hg"><stop offset="0" stop-color="#FF4B4B" stop-opacity=".8"/><stop offset="1" stop-color="#FF4B4B" stop-opacity="0"/></radialGradient><ellipse cx="80" cy="150" rx="78" ry="90" fill="url(#hg)"/><path d="M62 40q-8-10 0-20M80 34q-8-10 0-20M98 40q-8-10 0-20" stroke="#ff8a7a" stroke-width="4" fill="none" stroke-linecap="round"/>'
    : '<circle cx="80" cy="128" r="70" fill="none" stroke="#1CB0F6" stroke-width="4" opacity=".7"/><circle cx="80" cy="128" r="54" fill="none" stroke="#1CB0F6" stroke-width="3" opacity=".35"/>';
  return `<svg viewBox="0 0 160 210" style="position:absolute;inset:0;width:100%;height:100%"><rect width="160" height="210" fill="#2E4452"/><rect y="168" width="160" height="42" fill="#3B5566"/>${glow}</svg><div style="position:absolute;left:18px;right:18px;bottom:20px">${f}</div>`;
}
async function end() {
  await title('Pictures and words, half and half', 'then the lesson ends on the same scene, done right');
  setBar(70);
  const ask = H('div', 'ask', 'Which one shows anger held back?');
  const pics = H('div', 'pics');
  const a = H('div', 'pic', still(true)), b = H('div', 'pic', still(false));
  pics.append(a, b);
  body.append(ask, pics); rise(ask); rise(pics, 120);
  coach?.think();
  await sleep(1800); await tapAt(b); b.classList.add('sel'); spring(b, 300);
  await sleep(700);
  b.classList.replace('sel', 'ok'); coach?.happy();
  const panel = H('div', 'panel on'); panel.innerHTML = '<h3>✓ That\'s it!</h3>'; app.append(panel);
  await sleep(1600); panel.remove();
  ask.remove(); pics.remove();
  setBar(96);
  // the opening moment again, the calm way
  const st = H('div', 'stage', ROOM);
  const meA = H('div', 'act'); meA.style.right = '40px';
  const broA = H('div', 'act small'); broA.style.left = '70px';
  const ch = H('div', 'charger', CHARGER); ch.style.left = '210px'; ch.style.top = '154px';
  st.append(broA, meA, ch);
  const cap = H('div', 'cap', '<b>SAME MOMENT, NOW</b>');
  body.append(st, cap); rise(st); rise(cap, 120);
  const me = actor('', encode(ME)), bro = actor('', encode(BRO));
  if (me) meA.append(me.el); if (bro) broA.append(bro.el);
  const heat = heatOf(meA);
  await sleep(600);
  void tell(cap, 'Your brother took your charger again.', 80);
  me?.face('wow', 900); await sleep(1000);
  heat.up(); await sleep(900); void heat.calm(); me?.relief();
  await sleep(1400);
  void tell(cap, 'You breathe, and ask him kindly.', 80);
  await sleep(1400);
  me?.salam(); await sleep(900);
  ch.animate([{ transform: 'none' }, { transform: 'translate(70px,40px) rotate(10deg)' }], { duration: 700, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'forwards' });
  bro?.happy(); await sleep(900); me?.cheer(1400); coach?.cheer(1400);
  setBar(100);
  await cont(2400);
  done();
}

// ---------- ayah: word by word with its meaning, lit as it is recited ----------
async function ayah() {
  await title('Ayat: each word glows as it is recited', 'Understand the Quran · Al-Ikhlas');
  const [q, w] = await Promise.all([fetch('/data/quran-uthmani.json').then((r) => r.json()), fetch('/data/en-wbw.json').then((r) => r.json())]);
  const ay: string[] = q.surahs[111], mn: string[] = w.surahs[111];
  const wave = H('div', 'wave', '<i></i>'.repeat(18));
  const ref = H('div', 'ref');
  for (let a = 0; a < 4; a++) {
    setBar(10 + a * 22);
    const words = ay[a].replace(/ \S+$/, '').split(' '), means = mn[a].split('|');
    const v = H('div', 'verse');
    const els = words.map((x, j) => { const e = H('div', 'w', `<div class="a">${x}</div><div class="m">${means[j] ?? ''}</div>`); v.append(e); return e; });
    body.innerHTML = ''; body.append(v, ref, wave); ref.textContent = `Al-Ikhlas · 112:${a + 1}`;
    rise(v);
    const bars = [...wave.children].map((b, j) => b.animate([{ height: '8px' }, { height: `${14 + ((j * 7) % 22)}px` }, { height: '8px' }], { duration: 520 + (j % 5) * 60, iterations: Infinity }));
    await sleep(500);
    if (a === 0) coach?.listen();
    for (const e of els) {
      e.classList.add('on');
      await sleep(Math.max(520, 140 * (e.querySelector('.a')!.textContent!.length)));
      e.classList.replace('on', 'done');
    }
    bars.forEach((b) => b.cancel());
    coach?.nod();
    await cont(900);
  }
  setBar(100); coach?.happy();
  await sleep(1200); done();
}

// ---------- dhikr: say it along, three times ----------
async function dhikr() {
  await title('Dhikr: say it along', 'Morning adhkar · Hisn al-Muslim');
  const d = (await (await fetch('/data/adhkar.json')).json()).items.find((x: { id: string }) => x.id === 'h12');
  const words: string[] = d.ar.split(' ');
  const card = H('div', 'dk');
  const arEl = H('div', 'ar', words.map((x) => `<span>${x}</span>`).join(' '));
  card.append(arEl, H('div', 'en', d.en));
  const C = 2 * Math.PI * 70;
  const ring = H('div', 'ring', `<svg viewBox="0 0 170 170"><circle cx="85" cy="85" r="70" fill="none" stroke="#37464f" stroke-width="14"/><circle class="arc" cx="85" cy="85" r="70" fill="none" stroke="#FFC800" stroke-width="14" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" style="transition:stroke-dashoffset .6s cubic-bezier(.3,1.4,.5,1)"/></svg><div class="n"><div>0<small>of 3</small></div></div>`);
  const beads = H('div', 'beads', '<i></i><i></i><i></i>');
  body.append(card, ring, beads); rise(card); rise(ring, 150);
  btn.textContent = 'I SAID IT';
  const spans = [...arEl.children] as HTMLElement[];
  for (let r = 1; r <= 3; r++) {
    setBar(r * 30);
    for (const s of spans) { s.classList.remove('done'); }
    for (const s of spans) { s.classList.add('on'); await sleep(r === 1 ? 430 : 300); s.classList.replace('on', 'done'); }
    await tapAt(btn);
    (ring.querySelector('.arc') as SVGElement).style.strokeDashoffset = String(C * (1 - r / 3));
    ring.querySelector('.n div')!.innerHTML = `${r}<small>of 3</small>`;
    spring(ring.querySelector('.n div')!, 380);
    const bd = beads.children[r - 1] as HTMLElement; bd.classList.add('on'); spring(bd, 360);
    if (r < 3) coach?.nod(); else coach?.cheer(1500);
    await sleep(700);
  }
  btn.textContent = 'CONTINUE'; setBar(100);
  card.append(H('div', 'ref', 'Hisn al-Muslim · said 3 times morning and evening'));
  await cont(2200); done();
}

// ---------- a list hadith: one card per item, turned over ----------
const ICO = {
  well: '<svg class="ico" viewBox="0 0 58 58"><rect width="58" height="58" rx="16" fill="#1CB0F6"/><path d="M29 12c7 9 11 15 11 21a11 11 0 0 1-22 0c0-6 4-12 11-21z" fill="#fff"/></svg>',
  book: '<svg class="ico" viewBox="0 0 58 58"><rect width="58" height="58" rx="16" fill="#58CC02"/><path d="M12 18q9-4 17 1v24q-8-5-17-1zM46 18q-9-4-17 1v24q8-5 17-1z" fill="#fff"/></svg>',
  hands: '<svg class="ico" viewBox="0 0 58 58"><rect width="58" height="58" rx="16" fill="#CE82FF"/><path d="M14 22q0-4 4-3l7 18q1 4-3 5h-4q-4 0-4-4zM44 22q0-4-4-3l-7 18q-1 4 3 5h4q4 0 4-4z" fill="#fff"/></svg>',
};
async function list() {
  await title('Lists: one card per item', 'Dealings · three deeds that go on');
  const x = await get('muamalat', 'u6', '65566');
  const m = /"([^"]+?three things:)\s*([^"]+)"/.exec(x.t)!;
  const items = m[2].replace(/\.$/, '').split(/,\s*(?=or |[a-z])/).map((s) => s.trim());
  const lead = H('div', 'lead2', `<small>${show(x.t.slice(0, x.t.indexOf('"')).trim())}</small>“${m[1]}`);
  const cards = H('div', 'cards');
  const ic = [ICO.well, ICO.book, ICO.hands];
  const fcs = items.map((s, j) => { const c = H('div', 'fc', `<div class="f">${j + 1}</div><div class="b2">${ic[j]}<span>${s}${j === items.length - 1 ? '.”' : ','}</span></div>`); cards.append(c); return c; });
  body.append(lead, cards); rise(lead); fcs.forEach((c, j) => rise(c, 200 + j * 90));
  setBar(10); await sleep(1600);
  btn.textContent = 'TAP A CARD';
  for (const [j, c] of fcs.entries()) {
    await tapAt(c); c.classList.add('flip'); coach?.nod(); setBar(20 + j * 20);
    await sleep(1700);
  }
  btn.textContent = 'CONTINUE';
  cards.append(H('div', 'ref', x.s));
  await sleep(900);
  // recall: the cards turn back, one comes up as a question
  fcs.forEach((c) => c.classList.remove('flip'));
  await sleep(700);
  const ask = H('div', 'ask', 'Card 2 was…'); body.insertBefore(ask, cards); rise(ask);
  coach?.think(); setBar(80);
  await sleep(1300);
  await tapAt(fcs[1]); fcs[1].classList.add('flip'); coach?.happy(); setBar(100);
  await cont(2000); done();
}

// ---------- a story hadith: panels of places and things, swiped ----------
const SKY = '<rect width="360" height="330" fill="#FBD38D"/>';
const SAND = '<path d="M0 230Q90 210 180 226T360 220V330H0Z" fill="#E9B872"/><path d="M0 262Q120 244 240 258T360 252V330H0Z" fill="#D9A25A"/>';
const WELL = '<g transform="translate(150 170)"><rect x="0" y="40" width="80" height="60" rx="8" fill="#B07A4A"/><path d="M0 52h80M0 70h80M0 88h80" stroke="#8D5C33" stroke-width="3"/><rect x="6" y="0" width="8" height="44" fill="#8D5C33"/><rect x="66" y="0" width="8" height="44" fill="#8D5C33"/><rect x="0" y="-6" width="80" height="10" rx="4" fill="#6F4526"/><path d="M40 4v26" stroke="#5a3a20" stroke-width="2"/><rect x="33" y="28" width="14" height="12" rx="3" fill="#7d8e97"/></g>';
const DOG = (x: number, y: number) => `<g transform="translate(${x} ${y})"><ellipse cx="40" cy="62" rx="40" ry="6" fill="#000" opacity=".12"/><rect x="8" y="26" width="58" height="26" rx="13" fill="#C9935B"/><rect x="12" y="44" width="8" height="18" rx="4" fill="#B47E46"/><rect x="52" y="44" width="8" height="18" rx="4" fill="#B47E46"/><circle cx="70" cy="24" r="14" fill="#C9935B"/><path d="M62 14q-6 12 2 16" fill="#9B6A38"/><circle cx="74" cy="21" r="2.4" fill="#2b2b2b"/><ellipse cx="84" cy="27" rx="4" ry="3" fill="#2b2b2b"/><path class="tongue" d="M78 33q2 10 6 0" fill="#FF7A8A"/><path d="M8 32q-10-8-4-18" stroke="#C9935B" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
const SHOE = '<g class="shoe"><path d="M0 18q0-12 12-14l14-2q8 0 10 8l2 12q0 6-6 6H6q-6 0-6-6z" fill="#7A4B2A"/><path d="M6 6q14-4 28 2" stroke="#5a3a20" stroke-width="3" fill="none"/><ellipse cx="20" cy="8" rx="12" ry="3.5" fill="#6FC3F7"/></g>';
const PANELS: { art: string; anim?: (svg: SVGSVGElement) => void }[] = [
  { art: `${SKY}<circle class="sun" cx="290" cy="70" r="34" fill="#FFE07A"/>${SAND}<path d="M40 330L170 226h20L320 330z" fill="#C98A47" opacity=".55"/><g class="haze" stroke="#fff" stroke-width="3" fill="none" opacity=".6"><path d="M70 200q10-8 20 0t20 0"/><path d="M230 190q10-8 20 0t20 0"/></g>`,
    anim: (s) => { s.querySelector('.sun')!.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 1600, iterations: Infinity }); s.querySelectorAll('.haze path').forEach((p, i) => p.animate([{ transform: 'translateY(0)', opacity: .6 }, { transform: 'translateY(-16px)', opacity: 0 }], { duration: 1400, delay: i * 400, iterations: Infinity })); } },
  { art: `${SKY}${SAND}${WELL}<g class="drops" fill="#6FC3F7"><circle cx="190" cy="160" r="5"/><circle cx="176" cy="150" r="4"/></g>`,
    anim: (s) => s.querySelectorAll('.drops circle').forEach((c, i) => c.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(24px)', opacity: 0 }], { duration: 900, delay: i * 300, iterations: Infinity })) },
  { art: `${SKY}${SAND}${WELL}${DOG(36, 196)}<ellipse cx="50" cy="262" rx="30" ry="6" fill="#B8864C"/>`,
    anim: (s) => s.querySelector('.tongue')!.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(3px)' }, { transform: 'translateY(0)' }], { duration: 380, iterations: Infinity }) },
  { art: `${SKY}${SAND}${WELL}${DOG(36, 196)}<g transform="translate(260 240)">${SHOE}</g>` },
  { art: `${SKY}${SAND}${WELL}<g class="up" transform="translate(172 150)">${SHOE}</g>${DOG(36, 196)}`,
    anim: (s) => s.querySelector('.up')!.animate([{ transform: 'translate(172px,210px)' }, { transform: 'translate(172px,140px)' }], { duration: 1600, easing: 'cubic-bezier(.3,1.2,.5,1)', fill: 'forwards' }) },
  { art: `<rect width="360" height="330" fill="#FFE7A8"/><g class="rays" fill="#fff" opacity=".5"><path d="M180 0l-30 330h60z"/><path d="M60 0l40 330h40z"/><path d="M300 0l-60 330h40z"/></g>${SAND}${DOG(110, 200)}<g transform="translate(212 246)">${SHOE}</g>`,
    anim: (s) => { s.querySelector('.rays')!.animate([{ opacity: .25 }, { opacity: .7 }, { opacity: .25 }], { duration: 2000, iterations: Infinity }); s.querySelector('.tongue')!.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(2px)' }, { transform: 'translateY(0)' }], { duration: 300, iterations: Infinity }); } },
];
async function story() {
  await title('Stories: swipe through the panels', 'Creed · the well · places and things only');
  const x = await get('aqidah', 'u6', '10100');
  const q = x.t.slice(x.t.indexOf('"') + 1);
  const ss = ['While a man was walking on a road, he became very thirsty.', 'He found a well and went down in it and drank.', 'When he came out, there was a dog panting and eating moist earth out of thirst.',
    'The man said: \'This dog is so thirsty just as I was.\'', 'So, he went down into the well, filled his shoe with water and held it in his mouth until he climbed out.', 'Then, he gave the dog water to drink. Allah accepted his deed and, thus, forgave him.'];
  if (!ss.every((s) => q.includes(s))) throw new Error('story text changed');
  const wrap = H('div', 'panels'), strip = H('div', 'strip');
  const pns = PANELS.map((p, j) => { const e = H('div', 'pn', `<div class="art"><svg viewBox="0 0 360 330" preserveAspectRatio="xMidYMid slice">${p.art}</svg></div><p></p>`); strip.append(e); return { e, p, s: ss[j] }; });
  const dots = H('div', 'dots', '<i></i>'.repeat(pns.length));
  wrap.append(strip); body.append(wrap, dots); rise(wrap);
  for (const [j, { e, p, s }] of pns.entries()) {
    setBar(8 + j * 15);
    [...dots.children].forEach((d, i) => d.classList.toggle('on', i === j));
    if (j) strip.animate([{ transform: `translateX(${-(j - 1) * 390}px)` }, { transform: `translateX(${-(j - 1) * 390 - 40}px)`, offset: .15 }, { transform: `translateX(${-j * 390}px)` }], { duration: 640, easing: 'cubic-bezier(.3,1,.4,1)', fill: 'forwards' });
    p.anim?.(e.querySelector('svg')!);
    await sleep(j ? 500 : 200);
    await tell(e.querySelector('p')!, `${j === 0 ? '“' : ''}${s}${j === pns.length - 1 ? '”' : ''}`, 70);
    if (j === pns.length - 1) { coach?.dua(); e.append(H('div', 'ref', x.s)); }
    await cont(j === pns.length - 1 ? 2200 : 1300);
  }
  setBar(100); done();
}

// ---------- a rule hadith: this or that ----------
async function rule() {
  await title('Rules: this or that', 'Manners · eating');
  const x = await get('adab', 'u5', '58120');
  const said = /"O boy, ([^"]+)"/.exec(x.t)![1];
  const lead = H('div', 'lead2', `<small>${show(x.t.slice(0, x.t.indexOf('"')).trim())}</small>“O boy, ${said}”`);
  body.append(lead); rise(lead); setBar(10);
  await sleep(2600);
  const rounds: [string, string, string, string, number][] = [
    ['Which did he teach?', 'eat-right', 'eat with your right hand', 'eat-left', 0],
    ['Which did he teach?', 'text:my hand used to wander all over the platter', '', 'text:eat from what is nearer to you', 1],
  ];
  lead.remove();
  for (const [r, [ask, a, ac, b, right]] of rounds.entries()) {
    const askEl = H('div', 'ask', ask), tt = H('div', 'tt');
    const tile = (id: string, capt: string) => id.startsWith('text:')
      ? H('div', 'pic', `<div class="img" style="inset:0;padding:18px;font-size:21px;font-weight:900;line-height:1.35;text-align:center">“${id.slice(5)}”</div><div class="mark"></div>`)
      : H('div', 'pic', `<div class="img">${scene(id, 0)}</div><div class="cap2">${capt || '&nbsp;'}</div><div class="mark"></div>`);
    const A = tile(a, ac), B = tile(b, b === 'eat-left' ? 'ate with his left hand' : '');
    tt.append(A, B); body.append(askEl, tt); rise(askEl); rise(tt, 120);
    coach?.think();
    await sleep(1800);
    const ok = right === 0 ? A : B, no = right === 0 ? B : A;
    await tapAt(ok); ok.classList.add('ok'); spring(ok, 300);
    const mk = ok.querySelector('.mark') as HTMLElement; mk.classList.add('y'); mk.textContent = '✓';
    mk.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 380, fill: 'forwards' });
    const nm = no.querySelector('.mark') as HTMLElement; nm.classList.add('n'); nm.textContent = '✕';
    nm.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 300, delay: 200, fill: 'forwards' });
    no.animate([{ opacity: 1 }, { opacity: .45 }], { duration: 400, delay: 300, fill: 'forwards' });
    coach?.happy(); setBar(40 + r * 30);
    await cont(1800);
    askEl.remove(); tt.remove();
  }
  const src = H('div', 'lead2', `<small>Since then…</small>“Since then, I have been eating that way.”<div class="ref">${x.s}</div>`);
  body.append(src); rise(src); coach?.cheer(1300); setBar(100);
  await cont(2200); done();
}

const RUN: Record<string, () => Promise<void>> = { hook, end, ayah, dhikr, list, story, rule };
void RUN[k]();
