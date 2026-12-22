// Recite mode's bars on the phone (src/ui/recite.ts holds the state): the Recite bar at the bottom (violet, as the
// spec's mockup: stop, where the reciter is, hide the text, the mistakes so far, the microphone) and the mistake card
// that slides up above it once an ayah has ended (one big "Hear it right" first; what was heard, the similar ayah and
// this word's history under More; "Was this right?" as a press only). Built from the models, never from the page.
import { colN, row, txt, gap, grow, safe, type N } from './nativeUi';
import { ic, nativeBar, type Act, type NativeBar } from './readerBars';

type Tap = (f: () => void) => string;

export interface ReciteBarModel {
  title: string; sub: string; listening: boolean; hide: boolean;
  /** mistakes so far: the count on the pill, the words for screen readers (a worded pill pushed the buttons off in long languages) */
  mistakes: number; mistakesLabel: string;
  /** mistakes not looked at yet (the pill's number is brighter while any wait); `review` opens them, one sheet */
  fresh: number; review: Act;
  stop: Act; mic: Act; hideAct: Act; level: Act;
  /** the mushaf page or big lines */
  viewAct: Act;
}
export interface ReciteCardModel {
  /** mistake: red; again: amber, soft; slower: violet */
  kind: 'mistake' | 'again' | 'slower';
  tag: string; ref: string;
  /** the ayah's own words this is about (the bundled text, never changed), and what was heard */
  words?: string; title?: string; sub?: string;
  /** the letter the mistake is on (its own glyph with its marks), shown big under the word, in red; `base`: the same
   *  letter without its marks (a haraka mistake: drawn over it in the text colour, so only the marks stay red) */
  letter?: { label: string; text: string; tajweed: boolean; base?: string };
  /** the quiet line at the foot: AI listening is not a teacher */
  note?: string;
  more: string[]; showMore: boolean; moreAct?: Act;
  hear: Act; second?: Act; good?: Act; not?: Act; verdict?: 'good' | 'not';
  /** "Hear myself": the reciter's own recording of the word, when the phone still holds it */
  me?: Act;
  /** after "Not a mistake": an optional reason, one tap (`picked`: its index, -1 none) */
  why?: { title: string; acts: Act[]; picked: number };
  /** once: "keep a recording of this ayah to help Monaya listen better?" */
  ask?: { text: string; yes: Act; no: Act };
  step?: string; next?: Act; close: Act;
}

const RED = '#ffff6b6b', W = '#ffffffff', VIOLET = '#ff5b3fbf', VIOLET_EDGE = '#ff3e2a8c', GOLD = '#ffffc800', AMBER = '#ffffb020', GREEN = '#ff58cc02', GREEN_EDGE = '#ff3f9a00';

async function round(a: Act, tap: Tap, bg: string, c: string, size = 40, isz = 20): Promise<N> {
  return colN({ tap: tap(a.on), label: a.label, w: size, h: size, r: size / 2, al: 'c', jc: 'c', bg }, a.icon ? await ic(a.icon, isz, c) : txt(a.text ?? '', { z: 14, c }));
}

async function barTree(m: ReciteBarModel, tap: Tap): Promise<N> {
  return row({ bg: VIOLET, bd: [1.5, VIOLET_EDGE], edge: [4, VIOLET_EDGE], r: 22, p: [8, 10, 8, 10], gap: 7 },
    await round(m.stop, tap, '#33ffffff', W, 38, 18),
    colN({ grow: 1, gap: 1, tap: tap(m.level.on), label: m.level.label },
      txt(m.title, { z: 15, wt: 900, c: W, ln: 1 }),
      txt(m.sub, { z: 12.5, wt: 700, c: '#ccffffff', ln: 1 })),
    // calm on purpose (owner 16 Dec, "no eye fatigue"): a small muted pill, one soft pop when a mistake lands, no loops;
    // the number is rose while some wait unread, quiet white once they are read. A tap opens the sheet.
    m.mistakes ? row({ tap: tap(m.review.on), label: m.mistakesLabel, bg: '#26ffffff', r: 12, p: [4, 10, 4, 10], fit: true, anim: 'pop', k: `rc-pill:${m.mistakes}`, al: 'c', gap: 5 },
      m.fresh ? colN({ w: 6, h: 6, r: 3, bg: RED }) : null,
      txt(String(m.mistakes), { z: 13, wt: 800, c: m.fresh ? RED : '#d9ffffff', ln: 1 })) : null,
    await round(m.viewAct, tap, '#33ffffff', W, 38, 19),
    await round(m.hideAct, tap, m.hide ? GOLD : '#33ffffff', m.hide ? '#ff3e2a8c' : W, 38, 19),
    await round(m.mic, tap, m.listening ? W : '#33ffffff', m.listening ? VIOLET : W, 46, 24));
}

const btn = (a: Act, tap: Tap, bg: string, edge: string, c: string, z = 16): N =>
  row({ tap: tap(a.on), label: a.label, bg, bd: [1.5, edge], edge: [4, edge], r: 16, p: [12, 14, 12, 14], jc: 'c', gap: 8, grow: 1 },
    txt(a.text ?? a.label, { z, wt: 900, c, ln: 1, ta: 'c' }));

async function cardTree(m: ReciteCardModel, tap: Tap): Promise<N> {
  const col = m.kind === 'mistake' ? RED : m.kind === 'again' ? AMBER : '#ff9a6bff';
  const bg = '#ff1b1730', line = '#ff332c52', text = '#ffede9ff', muted = '#ffa9a2c8';
  const playK = await ic('play', 20, W), closeK = await round(m.close, tap, '#1fffffff', text, 34, 16);
  const top = row({ gap: 8 },
    row({ bg: col.replace('#ff', '#33'), r: 10, p: [4, 10, 4, 10], fit: true }, txt(m.tag, { z: 12.5, wt: 900, c: col, ln: 1 })),
    txt(m.ref, { z: 12.5, wt: 700, c: muted, ln: 1 }),
    grow(),
    m.step ? txt(m.step, { z: 12, wt: 700, c: muted, ln: 1 }) : null,
    closeK);
  const kids: (N | null)[] = [top];
  // a word missed or said wrongly: the word in red; a letter or haraka: the word as written, its letter big in red below
  if (m.words) kids.push(gap(4), txt(m.words, { z: 34, f: 'q', c: m.letter ? text : m.kind === 'mistake' ? RED : text, ta: 'c', rtl: true, lh: 58 }));
  if (m.letter) {
    const big = { z: 40, f: 'q' as const, rtl: true, lh: 60, ln: 1, ta: 'c' as const };
    kids.push(row({ jc: 'c', al: 'c', gap: 10 },
      txt(m.letter.label, { z: 13, wt: 700, c: muted, ln: 1 }),
      m.letter.base
        ? colN({ fit: true }, txt(m.letter.text, { ...big, c: RED }), txt(m.letter.base, { ...big, c: text, abs: [0, 0, 0, 0] }))
        : txt(m.letter.text, { ...big, c: RED })));
  }
  if (m.title) kids.push(txt(m.title, { z: 19, wt: 900, c: text, ta: 'c' }));
  if (m.sub) kids.push(txt(m.sub, { z: 14, wt: 700, c: muted, ta: 'c' }));
  kids.push(gap(4), row({ tap: tap(m.hear.on), label: m.hear.label, bg: VIOLET, bd: [1.5, VIOLET_EDGE], edge: [4, VIOLET_EDGE], r: 16, p: [13, 14, 13, 14], jc: 'c', gap: 8 },
    playK, txt(m.hear.text ?? m.hear.label, { z: 17, wt: 900, c: W, ln: 1 })));
  if (m.me) kids.push(row({ gap: 10 }, btn(m.me, tap, bg, line, text, 15)));
  if (m.second) kids.push(row({ gap: 10 }, btn(m.second, tap, bg, line, text, 15)));
  if (m.good && m.not) {
    const pick = (a: Act, on: boolean) => row({ tap: tap(a.on), label: a.label, r: 14, p: [9, 10, 9, 10], jc: 'c', grow: 1, bg: on ? '#3358cc02' : '#14ffffff', bd: [1.5, on ? GREEN : line] },
      txt(a.text ?? a.label, { z: 13.5, wt: 800, c: on ? '#ff7ee05a' : text, ln: 1, ta: 'c' }));
    kids.push(txt('', { z: 2 }), row({ gap: 8 }, pick(m.good, m.verdict === 'good'), pick(m.not, m.verdict === 'not')));
  }
  if (m.why) {
    const chip = (a: Act, on: boolean) => row({ tap: tap(a.on), label: a.label, r: 12, p: [8, 8, 8, 8], jc: 'c', grow: 1, bg: on ? '#335b3fbf' : '#0dffffff', bd: [1.5, on ? '#ff9a6bff' : line] },
      txt(a.text ?? a.label, { z: 12.5, wt: 800, c: on ? W : muted, ln: 1, ta: 'c' }));
    const a = m.why.acts;
    kids.push(txt(m.why.title, { z: 12.5, wt: 700, c: muted, ta: 'c' }),
      row({ gap: 6 }, chip(a[0], m.why.picked === 0), chip(a[1], m.why.picked === 1)),
      row({ gap: 6 }, chip(a[2], m.why.picked === 2), chip(a[3], m.why.picked === 3)));
  }
  if (m.ask) {
    kids.push(colN({ gap: 8, bg: '#0dffffff', r: 14, p: [10, 12, 10, 12] },
      txt(m.ask.text, { z: 13.5, wt: 700, c: text }),
      row({ gap: 8 }, btn(m.ask.yes, tap, VIOLET, VIOLET_EDGE, W, 14), btn(m.ask.no, tap, bg, line, text, 14))));
  }
  if (m.moreAct && m.more.length) {
    kids.push(row({ tap: tap(m.moreAct.on), label: m.moreAct.label, jc: 'c', p: [2, 0, 0, 0] }, txt(`${m.moreAct.text ?? m.moreAct.label} ${m.showMore ? '▴' : '▾'}`, { z: 13, wt: 800, c: muted, ln: 1 })));
    if (m.showMore) kids.push(colN({ gap: 4, bg: '#0dffffff', r: 12, p: [10, 12, 10, 12] }, ...m.more.map((l) => txt(l, { z: 14, wt: 700, c: text }))));
  }
  if (m.next) kids.push(btn(m.next, tap, GREEN, GREEN_EDGE, W));
  if (m.note) kids.push(txt(m.note, { z: 11.5, wt: 600, c: muted, ta: 'c' }));
  return colN({ bg, bd: [1.5, line], r: 22, p: [12, 14, 14, 14], gap: 8, sh: [18, 6, '#66000000'] }, ...kids.filter(Boolean) as N[]);
}

let n = 0;
/** The Recite bar: at the bottom, over the safe area. */
export function reciteBar(fail: (why: unknown) => void): NativeBar<ReciteBarModel> | null {
  return nativeBar<ReciteBarModel>({ sid: `recite-${++n}`, side: 'bottom', z: 21, draw: barTree, fail, bottom: () => Math.max(14, safe().b) });
}
/** The mistake card: just above the Recite bar (`above`: how far the bar's top stands from the window's bottom). */
export function reciteCard(above: () => number, fail: (why: unknown) => void): NativeBar<ReciteCardModel> | null {
  return nativeBar<ReciteCardModel>({ sid: `recite-card-${++n}`, side: 'bottom', z: 22, draw: cardTree, fail, bottom: () => above() + 10 });
}
