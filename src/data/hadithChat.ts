/** A hadith as a chat (Marwan 12 Dec: "not a wall of small text"). The text is never changed: it is only cut at word
 *  boundaries into the source's own pieces. Speech in quotes becomes bubbles, the words between them small story lines,
 *  and every word of the text is shown exactly once, in order (`joinChat()` gives the text back, checked by
 *  scripts/check-courses.mjs).
 *
 *  Who speaks: a bubble sits on the Prophet's side ﷺ only when the source itself names him as the speaker
 *  ("The Messenger of Allah … said:" right before the quote, or the narrator line "… heard the Messenger of Allah say:"),
 *  or when a reviewed speaker list says so (scripts/courses/speakers.txt). "He said:" alone is never guessed: such a
 *  bubble stays in the middle, with its own words "He said:" above it. */

export type ChatPart =
  | { k: 'nar'; s: string }
  /** side 0 = the Prophet ﷺ, 1 = the other person, null = not named (middle) */
  | { k: 'say'; side: 0 | 1 | null; lead?: string; s: string[] };

export type Speakers = { who: string; sides: (0 | 1)[] };

const PROPHET = /^(?:(?:then,?\s+|so,?\s+|and\s+)?(?:the\s+)?(?:messenger of allah|prophet|allah's messenger)\b|(?:puis,?\s+|alors,?\s+)?le (?:messager d'allah|prophète)|[فو]?قال (?:رسول الله|النبي))/i;
const HEARD = /(messenger of allah|prophet|ﷺ)[^:"“]*\b(said|say|says|saying)\s*:\s*$/i;
const ENDS = /[,;:.!?؟،؛]["”»)]?$/;

/** Cut a piece into bubbles of about `max` words, at its own punctuation where it can, else at a word boundary. */
export function chunk(s: string, max = 12): string[] {
  const ws = s.trim().split(/\s+/).filter(Boolean);
  // never cut inside brackets ("(may Allah be pleased with him)")
  const shut: boolean[] = [];
  let depth = 0;
  for (const w of ws) { depth += (w.match(/\(/g)?.length ?? 0) - (w.match(/\)/g)?.length ?? 0); shut.push(depth <= 0); }
  const out: string[] = [];
  let i = 0;
  while (i < ws.length) {
    if (ws.length - i <= max + 3) { out.push(ws.slice(i).join(' ')); break; }
    // a full stop (or ; : ? !) first, then a comma, the furthest that keeps the bubble at most max + 2 words
    let cut = -1;
    const top = Math.min(i + max + 3, ws.length - 2);
    for (const strong of [true, false]) {
      for (let j = top; j >= i + 3 && cut < 0; j--) {
        if (!shut[j] || !ENDS.test(ws[j])) continue;
        if (strong && !/[.;:!?؟؛]["”»)]?$/.test(ws[j])) continue;
        cut = j;
      }
      if (cut >= 0) break;
    }
    if (cut < 0) { cut = i + max - 1; while (cut < ws.length - 1 && !shut[cut]) cut++; }
    out.push(ws.slice(i, cut + 1).join(' '));
    i = cut + 1;
  }
  return out;
}

const sentences = (t: string) => t.split(/(?<=[.!?؟])\s+/).map((x) => x.trim()).filter(Boolean);

export function chatOf(t: string, n = '', sp?: Speakers, max = 12): { head: string; parts: ChatPart[] } {
  let body = t.trim(), head = '';
  if (n && body.startsWith(n.trim())) { head = n.trim(); body = body.slice(head.length).trim(); }
  const parts: ChatPart[] = [];
  const nar = (s: string) => { for (const c of chunk(s, max + 4)) parts.push({ k: 'nar', s: c }); };
  const re = /["“«]\s?([^"”»]+?)\s?["”»]([.,;!?]?)/g;
  let at = 0, m: RegExpExecArray | null, said = 0;
  const firstHeard = HEARD.test(head);
  while ((m = re.exec(body))) {
    const before = body.slice(at, m.index).trim();
    let lead: string | undefined;
    if (before) {
      const ss = sentences(before), last = ss[ss.length - 1];
      if (/:\s*$/.test(last) && last.split(/\s+/).length <= 14) { lead = last; ss.pop(); }
      if (ss.length) nar(ss.join(' '));
    }
    let side: 0 | 1 | null = null;
    if (sp) side = sp.sides[said] ?? null;
    else if (lead ? PROPHET.test(lead) : said === 0 && firstHeard) side = 0;
    // the quote marks stay with the words, so joining the parts gives the text back exactly
    const q = m[0].slice(0, m[0].length - m[2].length), open = q.slice(0, q.indexOf(m[1])), close = q.slice(q.indexOf(m[1]) + m[1].length);
    const words = chunk(m[1], max);
    words[0] = open + words[0];
    words[words.length - 1] += close + m[2];
    parts.push({ k: 'say', side, lead, s: words });
    said++;
    at = m.index + m[0].length;
  }
  const rest = body.slice(at).trim();
  if (rest) nar(rest);
  return { head, parts };
}

/** The text back from its parts (whitespace normalised): what the check compares with the source. */
export function joinChat(c: { head: string; parts: ChatPart[] }): string {
  const bits = [c.head];
  for (const p of c.parts) if (p.k === 'nar') bits.push(p.s); else { if (p.lead) bits.push(p.lead); bits.push(...p.s); }
  return bits.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
}

/** Reviewed speaker lists: "id | who | 1 0 0" (0 = the Prophet ﷺ, 1 = `who`), one line per dialogue hadith. */
export function parseSpeakers(txt: string): Record<string, Speakers> {
  const out: Record<string, Speakers> = {};
  for (const l of txt.split('\n')) {
    const p = l.split('|').map((x) => x.trim());
    if (p.length < 3 || !/^\d+$/.test(p[0])) continue;
    out[p[0]] = { who: p[1], sides: p[2].split(/\s+/).map((x) => (x === '0' ? 0 : 1)) };
  }
  return out;
}
