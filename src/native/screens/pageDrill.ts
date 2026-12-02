// Page memory's drill on the phone (ui/pageMemory.ts keeps the logic and the web's screen): one Madinah page three ways,
// Line starts, Quiz and Recite page (with Follow my voice), built from the drill's own state (`DrillModel`) and drawn by
// the kit; the page itself is the phone's page view (../mushafPageView.ts) between the kit's top bar and its dock, each
// word in its state (hidden, start, helped, heard, missed …; quiz: mark, slot, fill, right, wrong-line). The Quran text
// is never changed (rule 1); the page and its reference stay in the top bar (rule 2).
import { colN, row, safe, type N } from '../nativeUi';
import { alpha, iconArt, img, mix, surface, tx, type Look, type Taps } from './base';
import { GREEN, GREEN_E, RED, RED_E, arText, btn } from '../courseUi';
import { openPageView, pageViewAvailable, type PageView } from '../mushafPageView';
import type { Act } from './hifzLesson';
import { lt } from '../../i18n/learn';
import { haptic } from '../../ui/dom';

export type DrillMode = 'starts' | 'quiz' | 'recite';
export interface QuizView {
  n: number; progress: number; q: string; sub?: string; tap: boolean;
  opts: { label: string; st: '' | 'ok' | 'bad' | 'soft' }[];
  answered: boolean; ok: boolean; answer: string; answerAr: boolean;
  choose(k: number): void; cont(): void;
  done: { text: string; acts: Act[] } | null;
}
export interface DrillModel {
  p: number; title: string; ref: string; back: string; backLabel: string; figure: string;
  prev: string | null; next: string | null;
  level(): { label: string; k: 'none' | 'weak' | 'fair' | 'strong' };
  mode(): DrillMode; setMode(m: DrillMode): void; tabs: [DrillMode, string][];
  /** page key "s:a:pos" → state */ states(): Record<string, string>;
  /** "page:line" → state */ lines(): Record<string, string>;
  tap(key: string | null, line: number): void;
  acts(): Act[];
  quiz(): QuizView | null;
}
export interface DrillKit { paint(): void; words(set: Record<string, string>): void; full(): void; gone(): void }

const C = { weak: '#ffef6b5b', fair: '#fff5b133', strong: '#ff3fae2a' };

export function mountPageDrillKit(root: HTMLElement, m: DrillModel): DrillKit {
  let pv: PageView | null = null, opening = false, noPv = !pageViewAvailable(), gone = false;
  let rect: { x: number; y: number; w: number; h: number } | null = null;
  const pageOn = () => !noPv && !m.quiz()?.done;

  async function syncPv(full = true) {
    if (gone) return;
    if (!pageOn() || !rect) { if (pv) await pv.move({ ...(rect ?? { x: 0, y: 0, w: 1, h: 1 }), hidden: true }).catch(() => {}); return; }
    if (!pv) {
      if (opening) return;
      opening = true;
      try {
        const v = await openPageView({ pages: [m.p], ...rect, pageH: rect.h });
        if (gone) { void v.close(); return; }
        pv = v;
        v.onTap((e) => m.tap(e.key, e.line));
        v.onFail(() => { noPv = true; pv = null; scr.paint(); });
      } catch (e) {
        console.warn('page drill view', e);
        noPv = true; scr.paint(); return;
      } finally { opening = false; }
      full = true;
    } else await pv.move({ ...rect, pageH: rect.h, hidden: false }).catch(() => {});
    if (full) {
      await pv.words(m.states(), true).catch(() => {});
      await pv.lines(m.lines(), true).catch(() => {});
    }
  }

  const actN = (a: Act, tp: Taps, L: Look): N | null => {
    if (a.t === 'p') return tx(a.text, a.muted ? 13 : 15, a.muted ? L.muted : L.text, { ta: 'c', wt: a.muted ? 700 : 800 });
    if (a.t === 'r') return row({ gap: 8, wrap: true, jc: 'c' }, ...a.acts.map((x) => actN(x, tp, L)));
    if (a.main) return btn(a.label, tp.on(a.on), GREEN, GREEN_E);
    const live = a.live ? (a.dot === 'rec' ? RED : L.accent) : '';
    return row({ p: [9, 14, 9, 14], r: 99, fit: true, gap: 6, bg: live ? alpha(live, 0.14) : L.soft, bd: [1.5, live || L.line], edge: [3, live || L.line], tap: tp.on(a.on), label: a.label },
      a.dot ? colN({ w: 10, h: 10, r: 5, bg: a.dot === 'rec' ? RED : L.accent }) : null,
      tx(a.label, 14, live || L.text, { wt: 800 }),
      a.beta ? row({ p: [1, 6, 1, 6], r: 99, bg: alpha(L.accent, 0.16), fit: true }, tx(lt('learn.beta'), 10, L.accent, { wt: 900 })) : null);
  };

  const scr = surface('page-drill', root, async (tp, L) => {
    const sf = safe();
    const [backK, prevK, nextK] = await Promise.all([iconArt('back', 22, L.text), iconArt('left', 20, L.text), iconArt('right', 20, L.text)]);
    const lv = m.level(), mode = m.mode();
    const lvBg = lv.k === 'none' ? (L.dark ? '#ff3a4741' : '#ffd7dfda') : C[lv.k];
    const nav = (hash: string | null, k: string, label: string) => colN({ w: 32, h: 38, r: 16, jc: 'c', al: 'c', op: hash ? 1 : 0.3,
      tap: hash ? tp.on(() => { haptic(6); location.hash = hash; }) : undefined, label }, img(k, 20));
    const top = colN({ id: 'pdTop', bg: L.bg, p: [sf.t + 6, 10, 8, 10], gap: 6 },
      row({ gap: 6 },
        colN({ w: 42, h: 42, r: 21, jc: 'c', al: 'c', tap: tp.on(() => { location.hash = m.back; }), label: m.backLabel }, img(backK, 22)),
        colN({ grow: 1 }, tx(m.title, 19, L.text, { wt: 900, ln: 1 }), tx(m.ref, 13, L.muted, { wt: 800, ln: 1 })),
        row({ p: [4, 10, 4, 10], r: 99, fit: true, bg: lvBg }, tx(lv.label, 12, lv.k === 'none' ? L.text : lv.k === 'fair' ? '#ff3a2a00' : '#ffffffff', { wt: 800 }))),
      row({ gap: 6, al: 'c' },
        nav(m.prev, prevK, m.prev ? lt('learn.pageN', { n: m.p - 1 }) : ''),
        row({ grow: 1, gap: 4, p: [4, 4, 4, 4], r: 14, bg: L.soft },
          ...m.tabs.map(([id, label]) => colN({ grow: 1, p: [8, 4, 8, 4], r: 10, al: 'c', bg: id === mode ? L.card : undefined, edge: id === mode ? [2, L.line] : undefined,
            tap: tp.on(() => { if (id !== mode) { haptic(6); m.setMode(id); } }), label }, tx(label, 13, id === mode ? L.accent : L.muted, { wt: 900, ta: 'c', lh: 16 })))),
        nav(m.next, nextK, m.next ? lt('learn.pageN', { n: m.p + 1 }) : '')));

    const q = m.quiz();
    if (q?.done) {
      return { top, bg: L.bg, body: colN({ p: [40, 20, 40 + sf.b, 20], gap: 14, al: 'x' }, tx(q.done.text, 22, L.text, { wt: 900, ta: 'c' }),
        ...q.done.acts.map((a) => actN(a, tp, L)).filter(Boolean) as N[]) };
    }
    let dock: N;
    if (q) {
      const head = row({ h: 14, r: 7, bg: alpha(L.text, 0.12), clip: true, al: 's' }, row({ h: 14, r: 7, pw: Math.max(0.04, q.progress), g: { a: 180, s: [[0, '#ff7bdc5f'], [1, GREEN]] } }));
      const opt = (o: QuizView['opts'][number], k: number) => {
        const [line, fill, ink] = o.st === 'bad' ? [RED, mix(RED, L.card, 0.12), RED_E] : o.st ? [GREEN, mix(GREEN, L.card, 0.14), GREEN_E] : [alpha(L.text, 0.15), L.card, L.text];
        return colN({ p: [8, 14, 8, 14], r: 16, bd: [2, line], edge: [3, line], bg: fill, minH: 50, jc: 'c', al: 'c', tap: q.answered ? undefined : tp.on(() => q.choose(k)), label: o.label, k: `q${q.n}:${k}` },
          arText(o.label, true, 24, ink));
      };
      const kids: N[] = [head, tx(q.q, 18, L.text, { wt: 900 })];
      if (q.sub) kids.push(arText(`${q.sub} …`, true, 24, L.accent));
      if (q.tap && !q.answered) kids.push(tx(lt('learn.pmQTapLine'), 13, L.muted, { wt: 800 }));
      if (q.answered) {
        const goods = ['learn.good1', 'learn.good2', 'learn.good3'] as const;
        const ink = q.ok ? GREEN_E : RED_E;
        dock = colN({ id: 'pdDock', p: [14, 16, 14 + sf.b, 16], gap: 10, bg: mix(q.ok ? GREEN : RED, L.bg, q.ok ? 0.18 : 0.15), k: `qv${q.n}` },
          ...kids.slice(1, 2),
          row({ gap: 10 },
            m.figure ? tp.actor('pd-coach', m.figure, 48, 60) : null,
            colN({ grow: 1, gap: 4 },
              tx(lt(q.ok ? goods[q.n % 3] : 'learn.notQuite'), 20, ink, { wt: 900 }),
              !q.ok && q.answer ? row({ gap: 6, wrap: true }, tx(lt('learn.answerIs'), 15, L.text), q.answerAr ? arText(q.answer, true, 22, L.text) : tx(q.answer, 15, L.text, { wt: 800 })) : null)),
          btn(lt('learn.continue'), tp.on(() => q.cont()), q.ok ? GREEN : RED, q.ok ? GREEN_E : RED_E));
        if (m.figure) setTimeout(() => { const a = scr.actor('pd-coach'); if (!a) return; if (q.ok) a.happy(); else a.encourage(); }, 260);
      } else {
        dock = colN({ id: 'pdDock', p: [12, 16, 12 + sf.b, 16], gap: 10, bg: L.bg }, ...kids, ...(q.opts.length ? [colN({ gap: 8 }, ...q.opts.map(opt))] : []));
      }
    } else {
      dock = colN({ id: 'pdDock', p: [10, 16, 10 + sf.b, 16], gap: 8, bg: L.bg },
        colN({ h: 1, bg: L.line, abs: [0, 0, null, 0] }),
        ...m.acts().map((a) => actN(a, tp, L)).filter(Boolean) as N[]);
    }
    return { top, body: colN({ h: 40 }), dock, bg: L.bg };
  }, ['theme-changed']);

  scr.onLaid((l) => {
    const t = l.pdTop, dk = l.pdDock;
    if (!t) return;
    const y = t[1] + t[3], b = dk ? dk[1] : innerHeight - safe().b;
    rect = { x: 0, y, w: innerWidth, h: Math.max(120, b - y) };
    void syncPv(false);
  });

  return {
    paint: () => scr.paint(),
    words(set) { if (pv && pageOn()) void pv.words(set).catch(() => {}); },
    full() { void syncPv(true); },
    gone() {
      gone = true;
      scr.gone();
      if (pv) void pv.close().catch(() => {});
      pv = null;
    },
  };
}
