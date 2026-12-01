// Room preview (cute redesign, room life): bench/room.html?mode=screen|card|visit&hour=10&pet=ginger&fig={...}&look=a:b,..
// &lite=1 (old-phone mode). The hour is fixed by shifting Date, so the sky, the cat (awake / asleep) and the character's
// mushaf / lantern follow it. window.__room gives the built scene for scripted checks.
const q = new URLSearchParams(location.search);
const hour = Number(q.get('hour') ?? 10);
{
  const Real = Date;
  const shift = (() => { const d = new Real(); const t = new Real(d); t.setHours(hour, 20, 0, 0); return t.getTime() - d.getTime(); })();
  class Fixed extends Real {
    constructor(...a: unknown[]) { if (a.length) super(...(a as [number])); else super(Real.now() + shift); }
    static now() { return Real.now() + shift; }
  }
  (globalThis as unknown as { Date: DateConstructor }).Date = Fixed as unknown as DateConstructor;
}
if (q.get('lite') === '1') document.documentElement.classList.add('lite');
const { DEFAULT, encode, normalize } = await import('../src/ui/figure');
const { initI18n } = await import('../src/i18n');
await initI18n();
const fig = normalize({ ...DEFAULT, ...(q.get('fig') ? JSON.parse(q.get('fig')!) : {}) });
localStorage.setItem('rankFigure', encode(fig));
const look: Record<string, string> = { pet: q.get('pet') ?? 'ginger', seat: 'cushions', plant: 'sprout', rug: 'kilim' };
for (const p of (q.get('look') ?? '').split(',').filter(Boolean)) { const [k, v] = p.split(':'); look[k] = v; }
localStorage.setItem('roomLook', JSON.stringify(look));
localStorage.setItem('garden', JSON.stringify({ trees: {}, decos: {}, owned: Object.fromEntries(Object.values(look).map((id) => [`s:rm:${id}`, 1])) }));
const m = await import('../src/ui/room');
const mode = q.get('mode') ?? 'screen';
const top = document.createElement('div');
top.className = 'rm-full-bar';
if (mode === 'screen') {
  document.body.setAttribute('data-view', 'me');
  const el = m.roomScreen(() => undefined, top);
  if (el) document.body.append(el);
} else if (mode === 'tiles') {
  // The decorate sheet's tiles for the cats (roomShop.ts tileArt).
  const { tileArt } = await import('../src/ui/roomShop');
  for (const id of ['ginger', 'tabby', 'snow', 'ink', '']) { const d = document.createElement('div'); d.style.cssText = 'display:inline-block;width:156px;height:128px;margin:6px;background:#fff;border-radius:12px;overflow:hidden'; d.innerHTML = tileArt('pet', id || null); d.firstElementChild?.setAttribute('style', 'width:100%;height:100%'); document.body.append(d); }
} else if (mode === 'stage') {
  // The room alone, filling the page (preview videos): yours, or with &visit=1 a friend's (their character waves).
  const code = Object.entries(look).map(([k, v]) => `${k}:${v}`).join(',') + ',b:12,c:12';
  const sc = q.get('visit') ? m.roomStage({ figure: encode(fig), room: code, badges: [] }) : m.roomStage();
  if (sc) { sc.style.cssText = 'width:100vw;height:62.5vw;border-radius:0;box-shadow:none'; document.body.append(sc); }
} else if (mode === 'visit') {
  const code = Object.entries(look).map(([k, v]) => `${k}:${v}`).join(',') + ',b:12,c:12';
  m.openVisit({ name: 'Yusuf', figure: encode(fig), room: code, badges: [] });
} else {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'max-width:420px;margin:20px auto;padding:0 12px';
  const c = m.roomCard(() => undefined);
  if (c) wrap.append(c);
  document.body.append(wrap);
}
(window as unknown as { __ready: boolean }).__ready = true;
