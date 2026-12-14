// Ranks built by the phone (owner 2026-12-02: "the Duolingo way", "the podium… characters jumping"): the league — top
// bar, tabs, the league's hero with the podium and its characters, the zones and every player's row — as a native
// tree (nativeUi.ts), laid out, drawn and scrolled by the phone. The characters stand in the podium's slots where the
// phone put them (Stage, moved with the phone's own scroll), so podium and characters move as one. What a tap does
// stays the screen's own logic (ranks.ts): the tap is handed to the same button of the page under it.
// Friends and Global follow as native trees; until then those two tabs show the page's own.
import { Ui as NUi, art, colN, hex, row, slot, txt, uiFont, type N } from './nativeUi';
import { stageActor, type StageActor } from './stageActor';
import { tierEmblem } from '../ui/rankMoment';
import { ptsIcon } from '../ui/ranks';
import { avatar } from '../ui/rankAvatars';
import { levelOf, levelLabel } from '../data/xp';
import { rt } from '../i18n/ranks';
import { dir } from '../i18n';
import '../i18n/late'; // the English strings outside the first page
import type { Row, Status } from '../together/ranks';

// Benches hand a stand-in for the phone (bench/nui-mock.ts) as `__nui`.
const Ui = ((globalThis as { __nui?: typeof NUi }).__nui ?? NUi) as typeof NUi;

export interface RankState {
  status: Status | null;
  league: { players: Row[]; waiting: boolean } | null;
  view: 'league' | 'friends' | 'global' | 'boards';
  ends: string;
  meNote: string;
  zones: { up: number; down: number; downFrom: number };
  danger: boolean;
}

const TIER = ['#ffc8693a', '#ff4f55c9', '#ff12a594', '#ffc0507a', '#ffe9a514'];
const MEDAL = ['#ffd9a520', '#ff9aa6b2', '#ffc0763a'];
const STEP: [string, string, number][] = [['#ffffe08a', '#ffe0a526', 92], ['#ffeef2f7', '#ffa9b6c6', 68], ['#fff3c39a', '#ffc07a45', 52]];
const darker = (c: string, k = 0.72) => `#ff${[3, 5, 7].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;
/** `a` laid over `b` at `k` (both #aarrggbb, opaque result). */
const mix = (a: string, b: string, k: number) => `#ff${[3, 5, 7].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * k + parseInt(b.slice(i, i + 2), 16) * (1 - k)).toString(16).padStart(2, '0')).join('')}`;
const num = (n: number) => n.toLocaleString();

/** The page's look right now (light / dark, the theme's accent). */
function look() {
  const cs = getComputedStyle(document.documentElement);
  const v = (k: string, d: string) => hex(cs.getPropertyValue(k).trim() || d);
  return { bg: hex(getComputedStyle(document.body).backgroundColor), card: v('--card', '#ffffff'), line: v('--line', '#ffe5e7eb'), text: v('--text', '#1f2a37'), muted: v('--muted', '#6b7280'), accent: v('--accent', '#0a6e55') };
}

/** Art by key: the drawing made once (the same element the page would show), sent once. */
async function artFor(key: string, make: () => Element | null, w: number, h: number): Promise<string> {
  const el = make();
  if (!el) return '';
  const pic = el instanceof SVGSVGElement || el instanceof HTMLImageElement ? el : el.querySelector('img, svg');
  if (!pic) return '';
  if (pic instanceof SVGSVGElement) inlineLook(pic);
  return (MOCK ? mockArt(key, pic, w, h) : art(key, pic, w, h)).catch(() => '');
}
const MOCK = !!(globalThis as { __nui?: unknown }).__nui;
const mockSent = new Set<string>();
/** (Benches) the same drawing as nativeUi's art(), handed to the stand-in. */
async function mockArt(key: string, el: Element, w: number, h: number): Promise<string> {
  if (mockSent.has(key)) return key;
  let img: HTMLImageElement;
  if (el instanceof HTMLImageElement) img = el;
  else {
    const svg = el.cloneNode(true) as SVGSVGElement;
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); svg.setAttribute('width', String(w)); svg.setAttribute('height', String(h));
    img = new Image(); img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
  }
  await img.decode();
  const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2;
  c.getContext('2d', { willReadFrequently: true })!.drawImage(img, 0, 0, c.width, c.height);
  await Ui.art({ key, png: c.toDataURL('image/png').split(',')[1], w, h });
  mockSent.add(key);
  return key;
}
/** An <svg> coloured by the app's stylesheet keeps its colours as a picture: each shape's fill and stroke written on it. */
function inlineLook(svg: SVGSVGElement) {
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-9999px;top:0;visibility:hidden';
  const was = svg.parentNode, next = svg.nextSibling;
  host.append(svg);
  document.body.append(host);
  for (const e of [svg, ...svg.querySelectorAll<SVGElement>('*')]) {
    const cs = getComputedStyle(e);
    for (const k of ['fill', 'stroke', 'stroke-width', 'opacity', 'stop-color', 'stop-opacity', 'color'] as const) { const v = cs.getPropertyValue(k); if (v) e.style.setProperty(k, v); }
  }
  host.remove();
  if (was) was.insertBefore(svg, next);
}
function flagEl(code: string) { const i = new Image(); i.src = `flags/${code.toLowerCase()}.svg`; return i; }

export function mountRanksUi(root: HTMLElement, state: () => RankState) {
  const sid = 'ranks';
  let shown = false, building = false, again = false, gone = false, laidSig = '';
  const actors = new Map<string, StageActor>();
  const rtl = dir() === 'rtl';

  /** A tap: the same button of the page. */
  const act = (a: string) => {
    const [k, v] = a.split(':');
    const q = (s: string) => root.querySelector<HTMLElement>(s);
    if (k === 'tab') q(`.rk-tabs .tab:nth-child(${Number(v) + 1})`)?.click();
    else if (k === 'row') root.querySelectorAll<HTMLElement>('.rk-pane[data-v="league"] .rk-row')[Number(v)]?.click();
    else if (k === 'pod') q(`.rk-pane[data-v="league"] .rk-pod.p${v}`)?.click();
    else if (k === 'hero') q('.rk-pane[data-v="league"] .rk-hero')?.click();
    else if (k === 'pts') q('.rk-pane[data-v="league"] .rk-hero-pts')?.click();
    else if (k === 'info') q('.rk-info-btn')?.click();
    else if (k === 'news') q('.rk-news-btn')?.click();
    else if (k === 'bell') q('.ib-bell')?.click();
    else if (k === 'light') q('.rk-top .lt-chip, .rk-top-acts .lt-chip')?.click();
    else if (k === 'chest') q('.rk-top-chest')?.click();
    if (k === 'pod') { const a2 = actors.get(`pod${v}`); if (a2) (v === '1' ? a2.cheer() : a2.happy()); }
  };

  async function tree(s: RankState): Promise<{ top: N; body: N; ok: boolean }> {
    const L = look();
    const st = s.status;
    // —— Top bar: title, then from the end ⓘ, News, the bell ——
    const iconBtn = (key: string, tap: string, make: () => Element | null, badge = 0): N => colN({ w: 40, h: 40, al: 'c', jc: 'c', r: 20, tap, label: tap },
      { t: 'i', img: key, w: 26, h: 26 },
      badge ? colN({ abs: [2, 2, null, null], bg: '#ffe5484d', r: 9, p: [1, 5, 1, 5], fit: true }, txt(badge > 9 ? '9+' : String(badge), { z: 11, wt: 900, c: '#ffffffff' })) : null);
    const bellEl = root.querySelector('.ib-bell svg');
    const newsEl = root.querySelector('.rk-news-btn svg');
    const [bellK, newsK] = await Promise.all([
      artFor(`ic:bell:${L.text}`, () => bellEl?.cloneNode(true) as Element ?? null, 26, 26),
      artFor(`ic:news:${L.text}`, () => newsEl?.cloneNode(true) as Element ?? null, 26, 26),
    ]);
    const bellN = Number(root.querySelector('.ib-bell .ib-n')?.textContent?.replace('+', '') || 0);
    const view = s.view === 'boards' ? 'global' : s.view;
    const tabs = (['league', 'friends', 'global'] as const).map((v, i) => {
      const on = v === view;
      return colN({ grow: 1, h: 40, al: 'c', jc: 'c', r: 12, tap: `tab:${i}`, ...(on ? { bg: L.card, edge: [3, L.line] as [number, string] } : {}) },
        txt(root.querySelectorAll('.rk-tabs .tab')[i]?.textContent?.trim() || v, { z: 15, wt: on ? 900 : 700, c: on ? '#ff6c5ce7' : L.muted }));
    });
    const top = colN({ p: [10, 16, 8, 16], gap: 8, bg: L.bg },
      row({ gap: 4 },
        txt(rt('rk.title'), { z: 26, wt: 900, c: L.text, grow: 1 }),
        colN({ w: 32, h: 32, r: 16, al: 'c', jc: 'c', bd: [2, L.muted], tap: 'info' }, txt('i', { z: 16, wt: 900, c: L.muted })),
        newsK ? iconBtn(newsK, 'news', () => null) : null,
        bellK ? iconBtn(bellK, 'bell', () => null, bellN) : null),
      row({ gap: 6, p: [4, 4, 4, 4], bg: hex('rgba(0,0,0,.05)'), r: 14 }, ...tabs));

    if (view !== 'league' || !st || !s.league) return { top, body: colN({}), ok: false };

    // —— Hero: the league's emblem, its name, the week's end, your XP; the podium inside ——
    const tc = TIER[Math.max(0, Math.min(4, st.tier))];
    const emK = await artFor(`em:${st.tier}`, () => tierEmblem(st.tier), 72, 72);
    const ptsK = await artFor('ic:pts', () => ptsIcon(), 20, 20);
    const rows = s.league.players;
    const pod = rows.slice(0, 3);
    const podium: N | null = pod.length === 3 && pod[0].score > 0 ? await (async () => {
      const spot = async (r: Row, place: number): Promise<N> => {
        const code = r.private || r.blocked ? null : r.figure ?? null;
        const w = place === 1 ? 104 : 86;
        let who: N;
        if (code) who = slot(code, w, w * 1.18, { id: `pod${place}`, k: `pod${place}:${code}` });
        else {
          const k = await artFor(`av:${r.avatar ?? 0}:${r.tier ?? 0}:${r.frame ?? 0}:${place === 1 ? 64 : 54}`, () => avatar(r.private ? null : r.avatar ?? 0, r.tier ?? 0, place === 1 ? 64 : 54, r.frame ?? 0), place === 1 ? 64 : 54, place === 1 ? 64 : 54);
          who = colN({ h: w * 1.18, al: 'c', jc: 'e' }, k ? { t: 'i', img: k, w: place === 1 ? 64 : 54, h: place === 1 ? 64 : 54, anim: 'bob' } : null);
        }
        const [c1, c2, hgt] = STEP[place - 1];
        return colN({ grow: place === 1 ? 1.15 : 1, al: 'x', gap: 4, tap: `pod:${place}`, self: 'e' },
          { ...who, self: 'c' },
          txt(r.blocked ? rt('rk.blocked') : r.name ?? rt('rk.private'), { z: 13, wt: 800, c: '#ffffffff', ln: 1, ta: 'c' }),
          colN({ h: hgt, al: 'c', p: [8, 0, 0, 0], r: [14, 14, 0, 0], g: { a: 180, s: [[0, c1], [1, c2]] } },
            txt(String(place), { z: 30, wt: 900, c: '#ff2a1c00' }),
            row({ gap: 3, fit: true }, ptsK ? { t: 'i', img: ptsK, w: 14, h: 14 } : null, txt(num(r.score), { z: 12, wt: 800, c: '#cc2a1c00' }))));
      };
      const spots = await Promise.all([spot(pod[1], 2), spot(pod[0], 1), spot(pod[2], 3)]);
      return row({ al: 'e', gap: 6, p: [18, 10, 0, 10], r: 24, clip: true, edge: [5, '#ff0c0b24'], g: { a: 180, s: [[0, '#ff131233'], [0.5, '#ff1c1946'], [1, '#ff3b2f7a']] } }, ...spots);
    })() : null;
    const hero = colN({ al: 'c', gap: 4, p: [16, 12, 14, 12], r: 22, tap: 'hero', sh: [10, 28, `#b3${tc.slice(3)}`],
      g: { a: 180, s: [[0, tc], [0.6, darker(tc, 0.7)], [1, darker(tc, 0.42)]] } },
      emK ? { t: 'i', img: emK, w: 72, h: 72 } : null,
      txt(root.querySelector('.rk-pane[data-v="league"] .rk-hero-title')?.textContent?.trim() || '', { z: 22, wt: 900, c: '#ffffffff', ta: 'c' }),
      txt(`${rt('rk.zoneUp')} · ${s.ends}`, { z: 13, wt: 700, c: '#ebffffff', ta: 'c' }),
      row({ gap: 6, p: [6, 12, 6, 12], r: 99, bg: '#33ffffff', fit: true, tap: 'pts' },
        ptsK ? { t: 'i', img: ptsK, w: 18, h: 18 } : null,
        txt(`${num(st.week)} ${rt('rk.ptsWeek')}`, { z: 15, wt: 900, c: '#ffffffff' })),
      podium ? colN({ p: [10, 0, 0, 0] }, podium) : null);

    // —— Rows, with the zones they belong to ——
    const items: N[] = [hero];
    const n = rows.length, z = s.zones;
    const zone = (k: string, label: string, c: string) => txt(label, { k, z: 12, wt: 900, c, ls: 0.5 });
    for (let i = 0; i < n; i++) {
      const r = rows[i];
      const up = !s.league.waiting && i < z.up && r.score > 0, down = n >= z.downFrom && i >= n - z.down;
      if (i === 0 && n > z.up) items.push(zone('zu', `▲ ${rt('rk.zoneUp').toUpperCase()}`, L.accent));
      if (i === z.up && n > z.up) items.push(zone('zs', rt('rk.zoneSafe').toUpperCase(), L.muted));
      if (n >= z.downFrom && i === n - z.down) items.push(zone('zd', `▼ ${rt('rk.zoneDown').toUpperCase()}`, '#ffc0563a'));
      const medal = i < 3 ? MEDAL[i] : null;
      const avK = await artFor(`avr:${r.private || r.blocked ? 'x' : `${r.avatar ?? 0}:${r.frame ?? 0}:${r.figure ?? ''}`}:${r.tier ?? 0}`,
        () => avatar(r.private || r.blocked ? null : r.avatar ?? 0, r.tier ?? 0, 40, r.frame ?? 0, r.blocked ? null : r.figure), 40, 40);
      const flK = !r.private && !r.blocked && r.flag ? await artFor(`fl:${r.flag}`, () => flagEl(r.flag!), 16, 12) : '';
      const name = r.blocked ? rt('rk.blocked') : r.name ?? rt('rk.private');
      const lv = r.xp != null ? levelOf(r.xp) : 0;
      items.push(row({ k: `r${i}:${r.pid ?? i}`, gap: 10, p: [i === 0 ? 12 : 9, 12, i === 0 ? 12 : 9, 12], r: 16, tap: `row:${i}`,
        bg: r.me ? mix(L.accent, L.card, 0.12) : i < 10 ? mix(L.accent, L.card, 0.06) : L.card,
        bd: [r.me ? 2 : medal ? 1.5 : 1, r.me ? L.accent : medal ? `#8c${medal.slice(3)}` : L.line],
        ...(i === 0 ? { sh: [4, 18, `#59${MEDAL[0].slice(3)}`] as [number, number, string] } : {}) },
        medal ? colN({ w: 30, h: 30, r: 15, al: 'c', jc: 'c', g: { a: 180, s: [[0, medal], [1, darker(medal)]] } }, txt(String(i + 1), { z: 14, wt: 900, c: '#ffffffff' }))
          : txt(String(i + 1), { w: 30, z: 15, wt: 800, c: i < 10 ? L.accent : L.muted, ta: 'c' }),
        avK ? { t: 'i', img: avK, w: 40, h: 40 } : colN({ w: 40, h: 40 }),
        colN({ grow: 1, gap: 2 },
          row({ gap: 5 },
            flK ? { t: 'i', img: flK, w: 16, h: 12 } : null,
            txt(name, { z: 16, wt: 800, c: r.private || r.blocked ? L.muted : L.text, ln: 1 }),
            r.me ? colN({ p: [1, 6, 1, 6], r: 8, bg: L.accent, fit: true }, txt(rt('rk.you'), { z: 11, wt: 900, c: '#ffffffff' })) : null,
            lv ? colN({ p: [1, 6, 1, 6], r: 8, bg: '#ff6c5ce7', fit: true }, txt(levelLabel(lv, true), { z: 11, wt: 900, c: '#ffffffff' })) : null,
            r.move ? txt(`${r.move > 0 ? '▲' : '▼'}${Math.abs(r.move)}`, { z: 12, wt: 900, c: r.move > 0 ? '#ff2f9e44' : '#ffe5484d' }) : null),
          r.me && s.meNote ? txt(s.meNote, { z: 12, wt: 700, c: L.muted, ln: 2 }) : null),
        up || down ? txt(up ? '▲' : '▼', { z: 13, wt: 900, c: up ? L.accent : '#ffc0563a' }) : null,
        row({ gap: 3, fit: true }, ptsK ? { t: 'i', img: ptsK, w: 16, h: 16 } : null,
          txt(num(r.score), { z: i === 0 ? 18 : 16, wt: 900, c: medal ? darker(medal, 0.8) : up ? L.accent : L.text }))));
    }
    items.push(txt(rt('rk.leagueNote', { up: z.up, down: z.down }), { k: 'note', z: 13, wt: 600, c: L.muted }));
    return { top, body: colN({ gap: 8, p: [12, 16, 120, 16], bg: L.bg }, ...items), ok: true };
  }

  async function paint() {
    if (gone) return;
    if (building) { again = true; return; }
    building = true;
    try {
      if (!MOCK) await uiFont().catch(() => {});
      const s = state();
      const t = await tree(s);
      if (gone) return;
      if (!t.ok) { if (shown) { await Ui.hide({ sid }).catch(() => {}); shown = false; } hideActors(); return; }
      if (busy()) { if (shown) { await Ui.hide({ sid }).catch(() => {}); shown = false; } hideActors(); return; }
      const surf = { sid, x: 0, y: 0, w: innerWidth, h: 0, scroll: true, bg: look().bg, top: t.top, body: t.body };
      const res = shown ? await Ui.update(surf) : await Ui.show({ ...surf, dpr: devicePixelRatio || 1, rtl });
      shown = true;
      document.documentElement.classList.add('nui-ranks');
      place(res.laid);
    } catch { /* the page's own Ranks stays */ } finally {
      building = false;
      if (again) { again = false; void paint(); }
    }
  }
  /** The podium's characters where the phone put their slots. */
  function place(laid: Record<string, [number, number, number, number]>) {
    const sig = JSON.stringify(laid);
    if (sig === laidSig) return;
    laidSig = sig;
    const rows = state().league?.players ?? [];
    for (const k of ['pod1', 'pod2', 'pod3']) {
      const at = laid[k];
      const r = rows[Number(k[3]) - 1];
      const code = r && !r.private && !r.blocked ? r.figure ?? null : null;
      let a = actors.get(k);
      if (!at || !code) { a?.hide(); actors.delete(k); continue; }
      if (!a || (a as StageActor & { code?: string }).code !== code) {
        a?.hide();
        a = stageActor('rk-pod-fig', code, at[2]) ?? undefined;
        if (!a) continue;
        (a as StageActor & { code?: string }).code = code;
        actors.set(k, a);
      }
      a.place({ x: at[0], y: at[1], w: at[2], h: at[3] });
    }
  }
  const hideActors = () => { actors.forEach((a) => a.hide()); actors.clear(); laidSig = ''; };
  /** Something over the screen (a sheet, a dialog, another screen): the page shows it, the phone steps aside. */
  const busy = () => !root.isConnected || root.classList.contains('screen-kept') || root.classList.contains('screen-warm') || !!document.querySelector('dialog[open]');

  let t = 0;
  const soon = () => { clearTimeout(t); t = window.setTimeout(() => void paint(), 120); };
  const mo = new MutationObserver(soon);
  mo.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'] });
  const dlg = new MutationObserver(soon);
  dlg.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  root.addEventListener('screen-shown', soon);
  root.addEventListener('screen-hidden', soon);
  let tapOff: { remove: () => void } | null = null;
  void Ui.addListener('tap', (e) => { if (e.sid === sid) act(String(e.tap ?? e.a)); }).then((h) => { if (gone) h.remove(); else tapOff = h; });
  soon();
  return () => {
    gone = true;
    mo.disconnect(); dlg.disconnect(); clearTimeout(t);
    tapOff?.remove();
    hideActors();
    document.documentElement.classList.remove('nui-ranks');
    void Ui.gone({ sid }).catch(() => {});
  };
}
