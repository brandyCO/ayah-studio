// Page memory's drill on the phone (ui/pageMemory.ts keeps the logic and the web's screen): one Madinah page three ways,
// Line starts, Quiz and Recite page (with Follow my voice), built from the drill's own state (`DrillModel`) and drawn by
// the kit; the page itself is the phone's page view (../mushafPageView.ts) between the kit's top bar and its dock, each
// word in its state (hidden, start, helped, heard, missed …; quiz: mark, slot, fill, right, wrong-line). The Quran text
// is never changed (rule 1); the page and its reference stay in the top bar (rule 2).
import { colN, row, safe, type N } from '../nativeUi';
import { iconArt, img, mix, surface, tx, type Look, type Taps } from './base';
import { arText } from '../courseUi';
import { openPageView, pageViewAvailable, type PageView } from '../mushafPageView';
import { LS, lessonAct, prim, sty, type Act } from './hifzLesson';
import { cssBox, cssSize, cssText } from '../tokens';
import '../../ui/learn.css';
import '../../ui/learnPath.css';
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

// The drill's look, read from the web's own rules (learn.css: .pm-*, .ls-*, .lk-*), never typed here (docs/native.md).
const PM = ['screen learn lp pm pm-drill ls-focus pm-focus']; // the page fills the screen (the web's focus mode, on by default)
const sky = (L: Look): [number, string][] => cssBox(PM[0]).g?.s ?? [[0, L.bg], [1, L.bg]];
const PH = [...PM, 'ls-head pm-head'];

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

  const actN = (a: Act, tp: Taps, L: Look): N | null => lessonAct(a, tp, L, [...PM, 'ls-actions pm-actions']);

  const scr = surface('page-drill', root, async (tp, L) => {
    const sf = safe();
    const [backK, prevK, nextK] = await Promise.all([iconArt('back', 22, L.text), iconArt('left', 20, L.text), iconArt('right', 20, L.text)]);
    const lv = m.level(), mode = m.mode();
    // Header as the web's .ls-head.pm-head: back, the centred title + reference, the strength badge (.pm-badge).
    const hd = cssBox('ls-head pm-head', PM), ttl = cssText('h1:', [...PH, 'ls-title']), rf = cssText('p:ls-ref', [...PH, 'ls-title']);
    const ib = cssSize('button:icon-btn', PH), ibB = cssBox('button:icon-btn', PH);
    const bdg = `span:pm-badge${lv.k === 'none' ? '' : ` ${lv.k}`}`, bB = cssBox(bdg, PH), bT = cssText(bdg, PH);
    const nav = (hash: string | null, k: string, label: string) => colN({ w: 28, h: 38, jc: 'c', al: 'c', op: hash ? 1 : 0.3,
      tap: hash ? tp.on(() => { haptic(6); location.hash = hash; }) : undefined, label }, img(k, 20));
    // Tabs as the web's .pm-tabs (three equal .pm-tab buttons, the picked one .on).
    const TB = [...PM, 'pm-tabs'], tbG = cssSize('pm-tabs', PM).gap || 6;
    const tab = (on: boolean) => ({ b: cssBox(`button:pm-tab${on ? ' on' : ''}`, TB), t: cssText(`button:pm-tab${on ? ' on' : ''}`, TB), z: cssSize(`button:pm-tab${on ? ' on' : ''}`, TB) });
    const top = colN({ id: 'pdTop', p: [sf.t + (hd.p?.[0] ?? 8), 10, 6, 10], gap: 6 },
      row({ gap: hd.gap ?? 8, al: 'c' },
        colN({ ...ibB, p: undefined, w: ib.w || 44, h: ib.h || 44, jc: 'c', al: 'c', tap: tp.on(() => { location.hash = m.back; }), label: m.backLabel }, img(backK, 22)),
        colN({ grow: 1, al: 'c' }, tx(m.title, ttl.z!, ttl.c ?? L.text, { wt: ttl.wt, ln: 1, ta: 'c' }), tx(m.ref, rf.z!, rf.c ?? L.muted, { wt: rf.wt, ln: 1, rtl: false, ta: 'c' })),
        row({ ...bB, fit: true }, tx(lv.label, bT.z!, bT.c ?? L.text, { wt: bT.wt }))),
      row({ gap: tbG, al: 'c' },
        nav(m.prev, prevK, m.prev ? lt('learn.pageN', { n: m.p - 1 }) : ''),
        ...m.tabs.map(([id, label]) => {
          const o = tab(id === mode);
          return colN({ ...o.b, p: undefined, grow: 1, h: o.z.h || 42, jc: 'c', al: 'c', tap: tp.on(() => { if (id !== mode) { haptic(6); m.setMode(id); } }), label },
            tx(label, o.t.z!, o.t.c ?? L.text, { wt: o.t.wt, ta: 'c', ln: 1 }));
        }),
        nav(m.next, nextK, m.next ? lt('learn.pageN', { n: m.p + 1 }) : '')));

    const q = m.quiz();
    const S = sty();
    if (q?.done) {
      const dq = cssText('p:lk-q', [...PM, 'pm-quiz lk', 'lk lk-drill pm-q', 'lk-stage', 'lk-card pm-qdone']);
      return { top, bg: L.bg, sky: sky(L), body: colN({ p: [40, 20, 40 + sf.b, 20], gap: 14, al: 'x' }, tx(q.done.text, dq.z!, dq.c ?? L.text, { wt: dq.wt, ta: 'c' }),
        ...q.done.acts.map((a) => actN(a, tp, L)).filter(Boolean) as N[]) };
    }
    let dock: N;
    if (q) {
      // The quiz as the web's .lk-drill (bar, question, options, verdict foot), the same look as a lesson's exercises.
      const head = colN({ ...S.bar, h: S.barH, clip: true, al: 's' }, colN({ ...S.fill, h: S.barH, pw: Math.max(0.04, q.progress) }));
      const opt = (o: QuizView['opts'][number], k: number) => {
        const st = S.opt(o.st === 'bad' ? ' wrong' : o.st ? ' right' : '');
        return colN({ ...st.b, minH: 50, jc: 'c', al: 'c', tap: q.answered ? undefined : tp.on(() => q.choose(k)), label: o.label, k: `q${q.n}:${k}` },
          arText(o.label, true, st.t.z || 24, st.t.c ?? L.text));
      };
      const kids: N[] = [head, tx(q.q, S.q.z!, S.q.c ?? L.text, { wt: S.q.wt, ta: 'c' })];
      if (q.sub) kids.push(arText(`${q.sub} …`, true, S.meant.z || 24, S.meant.c ?? L.accent));
      if (q.tap && !q.answered) kids.push(tx(lt('learn.pmQTapLine'), 13, L.muted, { wt: 800, ta: 'c' }));
      if (q.answered) {
        const goods = ['learn.good1', 'learn.good2', 'learn.good3'] as const;
        const ink = q.ok ? S.good : S.bad, fB = S.foot(q.ok), vT = S.verdict(q.ok), cB = S.cont(q.ok);
        const fT = cssText(`lk-foot show ${q.ok ? 'good' : 'bad'}`, [...LS, 'ls-main', 'ls-text ls-kind', 'lk lk-drill']);
        dock = colN({ id: 'pdDock', p: [0, 12, 8 + sf.b, 12], gap: 8, k: `qv${q.n}` },
          ...kids.slice(1, 2),
          row({ ...fB, op: undefined, gap: fB.gap ?? 10, al: 'c' },
            m.figure ? tp.actor('pd-coach', m.figure, 52, 64) : null,
            colN({ grow: 1, gap: 2 },
              tx(lt(q.ok ? goods[q.n % 3] : 'learn.notQuite'), vT.z!, ink, { wt: vT.wt }),
              !q.ok && q.answer ? row({ gap: 6, wrap: true, al: 'c' }, tx(lt('learn.answerIs'), fT.z!, fT.c ?? ink), q.answerAr ? arText(q.answer, true, 24, fT.c ?? ink) : tx(q.answer, fT.z!, fT.c ?? ink, { wt: 800 })) : null),
            colN({ w: 140 }, prim(S, lt('learn.continue'), tp.on(() => q.cont()), cB.bg, mix('#ff000000', cB.bg ?? ink, 0.25)))));
        if (m.figure) setTimeout(() => { const a = scr.actor('pd-coach'); if (!a) return; if (q.ok) a.happy(); else a.encourage(); }, 260);
      } else {
        dock = colN({ id: 'pdDock', p: [12, 16, 12 + sf.b, 16], gap: 10 }, ...kids, ...(q.opts.length ? [colN({ gap: 8 }, ...q.opts.map(opt))] : []));
      }
    } else {
      // .ls-actions in focus mode: the hints above, the buttons in one row, the main one taking the room left (.primary flex 1)
      const acts = m.acts(), flat = acts.flatMap((a) => (a.t === 'r' ? a.acts : [a]));
      const btns = flat.filter((a) => a.t === 'b').map((a) => { const n = actN(a, tp, L)!; return a.t === 'b' && a.main ? colN({ grow: 1 }, n) : n; });
      dock = colN({ id: 'pdDock', p: [6, 16, 6 + sf.b, 16], gap: 8 },
        ...flat.filter((a) => a.t === 'p').map((a) => actN(a, tp, L)).filter(Boolean) as N[],
        btns.length ? row({ gap: cssSize('ls-actions pm-actions', PM).gap || 8, al: 'c' }, ...btns) : null);
    }
    return { top, body: colN({ h: 40 }), dock, bg: L.bg, sky: sky(L) };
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
