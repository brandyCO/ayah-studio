// A course card's or a Guidebook's data views (ui/courseCards.ts `V`) as kit nodes: the phone's side of `vDom`.
// Text goes over as it is (never cut: no `ln`); Quran words in KFGQPC (`f: 'q'`), a hadith's Arabic in the interface's
// Arabic face. Nothing here reads the page.
import { lanternFilled } from '../../ui/lanternArt';
import { isNewWord, playSlow, uiCode, type V } from '../../ui/courseCards';
import { ct } from '../../i18n/course';
import { arScale, courseOpts, translit } from '../../data/courseOpts';
import { artN, colN, row, txt, type N } from '../nativeUi';
import { cssBox, cssSize, cssText } from '../tokens';

/** words whose meaning was tapped open this session (their shimmer stops) */
const tappedW = new Set<string>();

export interface Ink { text: string; muted: string; card: string; line: string }
export interface TapMaker { on(fn: () => void): string }
const BLUE = '#ff1cb0f6', BLUE_E = '#ff1899d6', GREEN = '#ff58cc02', GREEN_E = '#ff58a700', WHITE = '#ffffffff', KICK = '#ffce82ff';
const a = (c: string, k: number) => `#${Math.round(k * 255).toString(16).padStart(2, '0')}${c.slice(3)}`;
const alpha8 = (c: string, k: number) => a(c, k);
const tx = (s: string, z: number, c: string, o: Partial<N> = {}) => txt(s, { z, c, wt: 400, f: 'ui', lh: Math.round(z * 1.5), ...o }); // course screens are in Nunito (--ui-round), as the web
/** A web class's text (course.css), its colour falling back to `c`. */
const cx = (s: string, cls: string, within: string[], c: string, o: Partial<N> = {}) => { const k = cssText(cls, within); return txt(s, { ...k, c: k.c ?? c, ...o }); };
const CL = ['screen learn lp cp', 'cl-screen'];
/** Arabic as one block: never cut or split here, the Quran in its own font; a hadith's Arabic in the phone's own Arabic
 *  face (the web's 'Noto Naskh Arabic', the system's Arabic on Android). */
export const arText = (s: string, quran: boolean, z: number, c: string, o: Partial<N> = {}) =>
  txt(s, { z, c, wt: 400, f: quran ? 'q' : 's', lh: Math.round(z * (quran ? 2 : 1.7)), ta: 'c', rtl: true, ...o });

/** `hadith`: Arabic not marked as Quran is a hadith's (the interface's Arabic face). `fold`: which folds are open
 *  (keyed by their place) and how one is opened / closed. */
/** Two tiny pills, AR and the app's language (Marwan 2026-12-07: "simply AR EN", hardly any space). */
function langSwitch(ar: boolean, set: (ar: boolean) => void, taps: TapMaker, th: Ink): N {
  const pill = (lab: string, on: boolean, go: boolean) => row({ w: 40, p: [3, 0, 3, 0], r: 99, jc: 'c', bd: [1.5, on ? GREEN : th.line], bg: on ? a(GREEN, 0.14) : undefined, tap: taps.on(() => set(go)), label: lab, fit: true },
    txt(lab, { z: 11, wt: 900, f: 'ui', c: on ? GREEN_E : th.muted, ta: 'c' }));
  return row({ jc: 'e', gap: 6 }, pill('AR', ar, true), pill(uiCode(), !ar, false));
}
export function viewNodes(vs: V[], taps: TapMaker, th: Ink, hadith: boolean, o: { coach?: string | N; cast?: string | N; /** a living scene's node (courseLesson.ts makes it: the phone plays its parts) */ scene?: (id: string) => N; folds?: { n: number }; inQuote?: boolean; open?: Set<string>; toggle?: (k: string) => void; at?: string; guide?: string; word?: (k: string, w: string) => void; tip?: string | null; count?: { k: number; tap: () => void }; /** a step-by-step chat: the last line shown */ shown?: number } = {}): N[] {
  const folds = o.folds ?? { n: 0 };
  const GB = [`screen learn lp cp cp-guide-screen ${o.guide ?? ''}`.trim(), 'cp-guidebook'];
  return vs.map((v, i): N => {
    const key = `${o.at ?? ''}${i}`;
    switch (v.t) {
      case 'box': {
        const quote = v.cls === 'cc-quote', listen = v.cls === 'cc-listen';
        const kids = viewNodes(v.kids, taps, th, hadith, { ...o, folds, inQuote: quote, at: `${key}.` });
        if (!v.cls || listen) return colN({ gap: 12, al: listen ? 'c' : 'x', p: listen ? [16, 0, 16, 0] : [0, 0, 0, 0] }, ...kids);
        const b = cssBox(v.cls, v.cls === 'gb-item' ? GB : CL);
        if (v.cls === 'cc-echo') return row({ gap: 10, al: 'c', ...b }, colN({ grow: 1 }, kids[0]), ...kids.slice(1)); // a growing part beside its speaker
        // a class course.css gives no card (the Guidebook's ayah groups) stays a plain column, as on the web
        const boxN = colN({ gap: quote ? 6 : 12, al: quote ? 'c' : 'x', ...b }, ...kids);
        return v.cls === 'gb-item' ? colN({ p: [0, 0, 12, 0] }, boxN) : boxN; // the card's margin-bottom
      }
      case 'lead': return cx(v.s, 'p:cc-lead', CL, th.text, { ta: 's' });
      case 'kicker': return cx(v.s.toUpperCase(), 'p:cc-kicker', CL, KICK);
      case 'steps': // spec 9: each step a big numbered row, its Fard / Sunnah tag, where it comes from, a madhhab note
        return colN({ gap: 10, k: `steps${key}` }, ...v.rows.map((r, n) => row({ gap: 12, al: 's', p: [12, 14, 12, 14], r: 16, bg: th.card, bd: [2, r.fard ? GREEN : BLUE], k: `st${n}` },
          row({ w: 30, h: 30, r: 15, bg: r.fard ? GREEN : BLUE, jc: 'c', al: 'c' }, txt(String(n + 1), { z: 15, wt: 900, f: 'ui', c: WHITE, ta: 'c' })),
          colN({ grow: 1, gap: 4 },
            txt(r.t, { z: 17, wt: 800, f: 'ui', c: th.text, ta: 's' }),
            row({ gap: 8, al: 'c' }, row({ p: [2, 10, 2, 10], r: 99, bg: a(r.fard ? GREEN : BLUE, 0.16), fit: true }, txt(ct(r.fard ? 'c.fard' : 'c.sunnah'), { z: 12, wt: 900, f: 'ui', c: r.fard ? GREEN_E : BLUE_E })),
              { ...txt(r.src, { z: 12, wt: 700, f: 'ui', c: th.muted, ta: 's' }), grow: 1 }),
            r.note ? txt(r.note, { z: 12, wt: 600, f: 'ui', c: th.muted, ta: 's' }) : null))));
      case 'coach': return coachN(v.s, o.coach ?? '', th);
      case 'scene': return o.scene?.(v.id) ?? colN({ h: 1 });
      case 'cast': {
        const b = cssBox('p:cl-bubble', [...CL, 'div:cl-coach']), k = cssText('p:cl-bubble', [...CL, 'div:cl-coach']);
        // Marwan 22 Dec: big, like Duolingo: the character ~30 % of the width on a soft shadow, its bubble beside it
        // with a tail pointing at it, normal weight
        return row({ gap: 8, al: 'e', k: `cast${v.id}` },
          colN({ grow: 1, gap: 4, p: [0, 0, 18, 0] }, tx(v.name.toUpperCase(), 13, '#ffce82ff', { wt: 900, ls: 1 }),
            colN({ p: [12, 14, 12, 14], r: [18, 18, 4, 18], bd: [2, th.line], bg: th.card, ...b }, txt(v.s, { z: 17, wt: 600, f: 'ui', lh: 24, ...k, c: k.c ?? th.text }))),
          figN(o.cast, 'castart'));
      }
      case 'ar': {
        const k = cssText(`span:cc-ar${v.size ? ` cc-ar-${v.size}` : ' cc-ar-block'}`, CL), q = !!v.quran || (!hadith && v.size !== 'huge');
        const sc = arScale(), z = Math.round((k.z || 24) * sc), lh = k.lh && q ? Math.round(k.lh * sc) : Math.round(z * (q ? 2 : 1.7));
        const tl = courseOpts().translit ? tx(translit(v.s), 15, th.muted, { ta: 'c' }) : null;
        if (!v.gl || !o.word) return tl ? colN({ gap: 4, al: 'x' }, arText(v.s, q, z, th.text, { lh }), tl) : arText(v.s, q, z, th.text, { lh });
        // Tap a word for its meaning (Duolingo's hints): words with a meaning are tappable, new ones lined underneath.
        const ws = v.s.split(' ');
        const open = ws.findIndex((_, w) => o.tip === `${key}:${w}`);
        return colN({ gap: 6, al: 'c' },
          row({ wrap: true, rtl: true, jc: 'c', gap: Math.round(z * 0.28), al: 's' }, ...ws.map((w, wi) => {
            const g = v.gl![wi];
            const word = arText(w, q, z, wi === open ? BLUE_E : th.text, { lh, ta: 'c' });
            if (!g) return colN({ fit: true }, word);
            // a word not tapped yet keeps a softly shimmering line under it (Unlock it: the learner finds the meanings)
            const fresh = !tappedW.has(`${key}:${wi}`);
            return colN({ fit: true, gap: 0, r: 6, bg: wi === open ? a(BLUE, 0.16) : undefined, tap: taps.on(() => { tappedW.add(`${key}:${wi}`); o.word!(`${key}:${wi}`, w); }), label: g, k: `w${wi}` },
              word, fresh || isNewWord(w) ? row({ h: 2, r: 1, bg: a(BLUE, fresh ? 0.7 : 0.4), p: [0, 4, 0, 4], anim: fresh ? 'pulse' : undefined, k: fresh ? `u${wi}` : `ud${wi}` }) : null);
          })),
          open >= 0 ? colN({ self: 'c', r: 12, bg: th.text, p: [6, 12, 6, 12], anim: 'pop', k: `tip${open}` },
            txt(v.gl![open]!, { z: 14, c: th.card, wt: 700, f: /[\u0600-\u06FF]/.test(v.gl![open]!) ? 's' : 'ui', lh: 21, ta: 'c', rtl: /[\u0600-\u06FF]/.test(v.gl![open]!) || undefined }),
            uiCode() === 'AR' ? null : tx(translit(ws[open]), 12, a(th.card, 0.75), { ta: 'c' })) : null, tl);
      }
      case 'tr': return cx(v.s, v.sm ? 'p:cc-tr cc-tr-sm' : 'p:cc-tr', CL, v.sm ? th.muted : th.text, { ta: o.inQuote ? 'c' : 's', rtl: v.dir ? v.dir === 'rtl' : undefined });
      case 'gloss': return cx(v.s, 'p:cc-gloss', CL, th.muted, { ta: 'c' });
      case 'small': return cx(v.s, 'p:cc-ref muted small', CL, th.muted, { ta: o.inQuote ? 'c' : 's' });
      case 'counter': { // say it along: the ring tapped each time it is said; a new colour every few taps, a steady breath as the pace
        const k = o.count?.k ?? 0, done = k >= v.n, round = Math.floor(Math.min(k, v.n - 1) / 3), RING = ['#ff58cc02', '#ff1cb0f6', '#ffce82ff', '#ffffc800'], RE = ['#ff58a700', '#ff1899d6', '#ffa568cc', '#ffff9600'];
        const c = done ? RING[0] : RING[round % 4], e = done ? RE[0] : RE[round % 4];
        return colN({ gap: 14, al: 'c', p: [6, 0, 6, 0] },
          v.s ? arText(v.s, v.q, 24, th.text, { lh: 44, ta: 'c' }) : null,
          row({ k: `cnt${k}`, anim: k ? (done ? 'star' : 'pop') : 'pulse', w: 168, h: 168, r: 84, bg: alpha8(c, 0.16), bd: [10, c], edge: [6, e], jc: 'c', al: 'c', self: 'c', tap: o.count && !done ? taps.on(o.count.tap) : undefined, label: ct('c.countTap') },
            colN({ al: 'c' }, tx(String(k), 52, e, { wt: 900, ta: 'c' }), tx(`/ ${v.n}`, 15, th.muted, { wt: 800, ta: 'c' }))),
          tx(done ? ct('c.countDone') : v.of > v.n ? ct('c.countOf', { n: v.n, m: v.of }) : ct('c.countTap'), 14, th.muted, { ta: 'c', wt: 700 }));
      }
      case 'tiles': {
        // test yourself (spec: hide meaning): a switch blanks the meanings and the line; a tap shows one
        const hid = !!v.test && !!o.open?.has(`${v.test}:hm`), tg = o.toggle, tk = v.test;
        const tiles = row({ wrap: true, jc: 'c', gap: 10, rtl: true },
          ...v.items.map(([w, g], k) => { const peek = hid && !!o.open?.has(`${tk}:hm${k}`);
            return colN({ al: 'c', gap: 2, fit: true, p: [0, 4, 0, 4], k: `t${k}${hid ? (peek ? 'p' : 'h') : ''}`, anim: peek ? 'pop' : undefined, tap: hid && tg ? taps.on(() => tg(`${tk}:hm${k}`)) : undefined },
              arText(w, true, 26, th.text, { lh: Math.round(26 * 1.7) }),
              g == null ? null : hid && !peek ? row({ w: 60, h: 18, r: 9, bg: alpha8(th.text, 0.1), self: 'c' }) : cx(g || '·', 'small', [...CL, 'cc-tile'], th.muted, { ta: 'c', w: 110 })); }));
        if (!tk || !tg) return tiles;
        const sw = row({ self: 'c', p: [6, 14, 6, 14], r: 99, bd: [2, th.line], tap: taps.on(() => tg(`${tk}:hm`)), label: ct(hid ? 'c.showMean' : 'c.hideMean') }, tx(ct(hid ? 'c.showMean' : 'c.hideMean'), 14, BLUE_E, { wt: 800 }));
        const trOpen = !hid || !!o.open?.has(`${tk}:hmt`);
        const tr = v.tr ? (trOpen ? cx(v.tr, 'p:cc-tr', CL, th.text, { ta: o.inQuote ? 'c' : 's', rtl: v.dir ? v.dir === 'rtl' : undefined, k: `tr${hid ? 'p' : ''}` })
          : row({ k: 'trh', p: [12, 14, 12, 14], r: 14, bg: alpha8(th.text, 0.06), jc: 'c', tap: taps.on(() => tg(`${tk}:hmt`)), label: ct('c.tapMean') }, tx(ct('c.tapMean'), 14, th.muted, { wt: 700 }))) : null;
        return colN({ gap: 10 }, sw, tiles, tr);
      }
      // ▶ and the slow one beside it (the turtle: the same sound once, slower)
      case 'play': return row({ self: 'c', gap: 12, fit: true },
        row({ w: 56, h: 56, r: 16, bg: BLUE, edge: [4, BLUE_E], jc: 'c', al: 'c', tap: taps.on(v.play), label: ct('c.play') }, tx('▶', 22, WHITE, { ta: 'c' })),
        row({ w: 46, h: 46, r: 14, bg: th.card, bd: [2, th.line], edge: [4, th.line], jc: 'c', al: 'c', tap: taps.on(() => playSlow(v.play)), label: ct('c.playSlow') }, tx('🐢', 20, th.text, { ta: 'c' })));
      case 'chat': return colN({ gap: 10, p: [4, 0, 4, 0] }, ...v.lines.map(([who, t], li) => {
        // the other person on the reading start, the learner on the far side (as course.css .cc-bub / .cc-bub.me)
        const end = v.ar ? !who : !!who, gapB = !t;
        return row({ jc: end ? 'e' : 's', p: end ? [0, 0, 0, 56] : [0, 56, 0, 0], k: `b${li}` }, colN({ p: [10, 14, 10, 14], r: 18, fit: true,
          tap: v.say && !who && t ? taps.on(() => v.say!(t)) : undefined,
          bd: [2, gapB ? BLUE : who ? alpha8(BLUE, 0.5) : th.line], bg: who ? alpha8(BLUE, 0.12) : th.card },
          gapB ? tx('…', 20, BLUE_E, { wt: 900, ta: 'c' }) : v.ar ? arText(t, false, 21, th.text, { lh: 38 }) : tx(t, 16, th.text)));
      }));
      case 'flips': { // a list hadith's parts as cards (course.css .cc-flip): the Arabic, a tap turns it to its meaning
        const cards = v.items.map(([a, m], k) => {
          const on = !!m && !!o.open?.has(`${key}:f${k}`), blank = a === '？';
          return colN({ grow: 1, minH: 92, r: 16, bg: on ? alpha8(BLUE, 0.12) : th.card, bd: [2, blank ? BLUE : on ? alpha8(BLUE, 0.5) : th.line], edge: [4, th.line], p: [8, 10, 10, 10], gap: 4, al: 'c', jc: 'c', k: `fl${k}${on ? 'b' : 'f'}`, anim: on ? 'pop' : undefined,
            tap: m && o.toggle ? taps.on(() => o.toggle!(`${key}:f${k}`)) : undefined, label: m || a },
            tx(String(k + 1), 12, th.muted, { wt: 900, ta: 'c' }),
            blank ? tx('?', 26, BLUE_E, { wt: 900, ta: 'c' }) : on ? tx(m, 15, th.text, { ta: 'c', wt: 700 }) : arText(a, false, 20, th.text, { lh: 34 }));
        });
        const rows: N[] = [];
        for (let k = 0; k < cards.length; k += 2) rows.push(row({ gap: 10, al: 's', rtl: true }, cards[k], cards[k + 1] ?? colN({ grow: 1 })));
        return colN({ gap: 10, p: [4, 0, 4, 0] }, ...rows);
      }
      case 'hchat': { // a hadith as its own conversation (course.css .cc-hchat): the Prophet ﷺ on the far side in gold
        const GOLD = '#ffe6b422', GOLD_T = '#ffb8860b', kids: N[] = [];
        if (v.head) kids.push(row({ jc: 'c' }, colN({ p: [4, 12, 4, 12], r: 99, bg: alpha8(th.text, 0.07), fit: true }, tx(v.head, 13, th.muted, { ta: 'c' }))));
        let last = -1;
        // met one line at a time (rule 8): the line just shown, the two before it faint for context, nothing after it
        const upto = v.step && o.shown !== undefined ? o.shown : v.rows.length - 1, from = v.step && o.shown !== undefined ? Math.max(0, upto - 2) : 0;
        v.rows.forEach(([w, t], li) => {
          if (li > upto || li < from) return;
          const old = v.step && li < upto && o.shown !== undefined;
          if (w === 3) { kids.push(row({ jc: 'c', p: [2, 16, 2, 16], k: `n${li}` }, tx(t, 13, th.muted, { ta: 'c' }))); last = -1; return; }
          const end = v.ar ? w === 1 : w === 0, mid = w === 2, gapB = !t;
          const key = li === v.key && !gapB;
          // the speaker's name and the key line's tag share one row, side by side (gate: the tag covered "The Prophet ﷺ")
          const tag = key ? row({ p: [3, 10, 3, 10], r: 99, bg: '#ffffc800', fit: true, k: `kk${li}` }, tx(`★ ${ct('c.keyLine')}`, 12, '#ff6b4400', { wt: 900 })) : null;
          const name = w !== last && w < 2 ? tx(ct(w === 0 ? 'c.prophet' : 'c.asker'), 12, w === 0 ? GOLD_T : th.muted, { wt: 800 }) : null;
          if (name || tag) kids.push(row({ jc: mid ? 'c' : end ? 'e' : 's', p: [6, 6, 0, 6], gap: 8, rtl: end ? true : undefined }, name, tag));
          last = w;
          kids.push(row({ jc: mid ? 'c' : end ? 'e' : 's', p: mid ? [0, 28, 0, 28] : end ? [0, 0, 0, 48] : [0, 48, 0, 0], k: `b${li}${old ? 'o' : ''}`, op: old ? 0.45 : undefined, anim: v.step && li === upto && o.shown !== undefined && li > 0 ? 'up' : undefined }, colN({ p: [10, 14, 10, 14], r: 18, fit: true,
            tap: v.say && t ? taps.on(() => { void v.say!(t); }) : undefined, label: v.say && t ? t : undefined,
            bd: [key ? 3 : 2, gapB ? BLUE : key ? '#ffffc800' : w === 0 ? alpha8(GOLD, 0.55) : th.line], bg: w === 0 ? alpha8(GOLD, 0.13) : th.card },
            gapB ? tx('…', 20, BLUE_E, { wt: 900, ta: 'c' }) : v.ar ? arText(t, false, 19, th.text, { lh: 34 }) : tx(t, 16, th.text))));
        });
        return colN({ gap: 6, p: [4, 0, 4, 0] }, ...kids);
      }
      case 'h3': return colN({ p: [20, 0, 8, 0] }, cx(v.s.toUpperCase(), 'h3:gb-h', GB, th.muted));
      case 'flow': // the hadith method (course.css .cc-flow): numbered steps, or the map's boxes joined by arrows
        return colN({ gap: 8, k: `flow${key}` }, v.title ? txt(v.title, { z: 18, wt: 900, f: 'ui', c: th.text, ta: 'c' }) : null,
          // the map draws itself (the Prophet ﷺ drew to explain, Bukhari 6417): one box a second, each popping in as it comes
          ...v.items.slice(0, v.drawn ?? v.items.length).flatMap((w, n) => [n && v.arrows ? txt('↓', { z: 20, wt: 900, f: 'ui', c: '#ffffc800', ta: 'c' }) : null,
            row({ gap: 12, al: 'c', jc: v.arrows ? 'c' : undefined, p: [12, 14, 12, 14], r: 16, bg: th.card, bd: [2, v.arrows ? '#ffffc800' : BLUE], k: `fl${n}`, anim: v.drawn !== undefined ? 'pop' : undefined },
              v.arrows ? null : row({ w: 30, h: 30, r: 15, bg: BLUE, jc: 'c', al: 'c' }, txt(String(n + 1), { z: 15, wt: 900, f: 'ui', c: WHITE, ta: 'c' })),
              { ...txt(w, { z: 17, wt: 700, f: 'ui', c: th.text, ta: v.arrows ? 'c' : 's', lh: 23 }), grow: 1 })]));
      case 'list': return colN({ gap: 8, p: [6, 0, 6, 0] }, ...v.items.map((w) => row({ al: 's', gap: 0 }, colN({ w: 20, al: 'c' }, tx('•', 16, th.text)), tx(w, 16, th.text, { grow: 1 }))));
      case 'words': return row({ wrap: true, jc: 'c', gap: 10, rtl: true },
        ...v.items.map(([w, m, sm]) => colN({ al: 'c', gap: 2, w: 150, ...cssBox('gb-word', [...GB, 'gb-words']) },
          arText(w, !hadith, 40, th.text, { lh: 64 }), m ? tx(m, 16, th.text, { ta: 'c' }) : null, sm ? cx(sm, 'small:muted', GB, th.muted, { ta: 'c' }) : null)));
      case 'fold': {
        // A Duolingo-style card (course.css .gb-item): its number in the unit's colour, the title, a chevron.
        const isOpen = !!o.open?.has(key), no = ++folds.n;
        const fb = cssBox('details:gb-item', GB), sT = cssText('summary:', [...GB, 'details:gb-item']);
        const nB = cssBox('span:gb-num', [...GB, 'details:gb-item', 'summary:']), nT = cssText('span:gb-num', [...GB, 'details:gb-item', 'summary:']), nZ = cssSize('span:gb-num', [...GB, 'details:gb-item', 'summary:']);
        const cT = cssText('span:gb-chev', [...GB, 'details:gb-item', 'summary:']);
        return colN({ p: [0, 0, 12, 0], k: `f${key}` }, colN({ gap: 10, ...fb },
          row({ gap: 12, al: 'c', tap: o.toggle ? taps.on(() => o.toggle!(key)) : undefined, label: v.title },
            row({ w: nZ.w || 34, h: nZ.h || 34, jc: 'c', al: 'c', ...nB, r: (nZ.w || 34) / 2 }, txt(String(no), { ...nT, c: nT.c ?? WHITE, ta: 'c' })),
            txt(v.title, { ...sT, c: sT.c ?? th.text, grow: 1 }), txt(isOpen ? '▲' : '▼', { ...cT, c: cT.c ?? th.muted })),
          isOpen && v.ar && o.toggle ? langSwitch(!!o.open?.has(`${key}:ar`), (ar) => { if (ar !== !!o.open?.has(`${key}:ar`)) o.toggle!(`${key}:ar`); }, taps, th) : null,
          ...(isOpen ? viewNodes(v.ar && o.open?.has(`${key}:ar`) ? v.ar : v.kids, taps, th, hadith, { ...o, folds, at: `${key}.` }) : [])));
      }
    }
  });
}

/** The character beside its speech bubble (course.css .cl-coach): `art` from `coachArt()`. */
export function coachN(text: string, art: string | N, th: Ink, z = 19, hop?: string): N {
  const b = cssBox('p:cl-bubble', [...CL, 'div:cl-coach']), k = cssText('p:cl-bubble', [...CL, 'div:cl-coach']);
  return row({ gap: 8, al: 'e' },
    typeof art === 'string' ? (art ? artN(art, 64, 72, hop ? { k: hop, anim: 'tryon' } : { k: 'coach' }) : null) : art,
    colN({ grow: 1, p: [0, 0, typeof art === 'string' ? 0 : 18, 0] },
      colN({ p: [12, 14, 12, 14], r: typeof art === 'string' ? 16 : [18, 18, 18, 4], bd: [2, th.line], bg: th.card, ...b }, txt(text, { z: Math.min(z, 18), wt: 600, f: 'ui', lh: Math.round(Math.min(z, 18) * 1.35), ...k, c: k.c ?? th.text }))));
}
/** A character for a bubble: a still picture (older callers) or a living one's node (courseLesson.ts `whoN`). */
function figN(a: string | N | undefined, k: string): N | null {
  return !a ? null : typeof a === 'string' ? artN(a, 64, 72, { k }) : a;
}
/** The Learn lamp (ui/learnLamps.ts lampArt) with its colours written in (learn.css): lit, or cold glass. 24 × 30 box. */
/** Whether the night look shows (a blown-out lantern is drawn darker then). */
export const dk = (): boolean => { const t = document.documentElement.dataset.theme; return t === 'dark' || (t !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches); };
export function lampInner(lit: boolean): string { return lanternFilled(lit, !lit && dk()); }

// ---------- the lantern blown out on a mistake (owner 2026-12-05) ----------
// The lesson's lamp row gives each lamp an id (`lamp0`…); where the kit laid them is kept here, and when the count drops
// the phone plays the blow-out over the lamp that went out (moments/lampScene.ts), with its soft "fff".
const lampAt: Record<number, [number, number, number, number]> = {};
let lampWas = -1;
/** Keeps where the lamps were laid (the kit's `laid`). */
export function noteLamps(laid: Record<string, [number, number, number, number]> | null | undefined) {
  if (!laid) return;
  for (let k = 0; k < 5; k++) if (laid[`lamp${k}`]) lampAt[k] = laid[`lamp${k}`];
}
/** Watches the count while a lesson is open; returns the way to stop. */
export function watchBlowOut(count: () => number): () => void {
  lampWas = count();
  const on = () => {
    const n = count();
    if (n < lampWas) {
      void import('../../ui/sfx').then((m) => m.sfx.puff());
      for (let k = n; k < lampWas; k++) { const r = lampAt[k]; if (r) void import('../moments/lampScene').then((m) => m.playBlowOut(r, dk())); }
    }
    lampWas = n;
  };
  window.addEventListener('lamps-changed', on);
  return () => window.removeEventListener('lamps-changed', on);
}
