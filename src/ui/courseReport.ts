// The flag on a course answer sheet (owner request 2026-12-02, "like Duolingo"): tick one or more reasons, an optional
// note, Send. Sent as a problem report of kind 'course' (report.ts; waits on the device when offline) with the card's
// key, so reports group by card (view course_reports). A card is never changed on a report alone: an accepted answer
// is added, a wrong gloss or clip fixed, and an ayah or hadith text only ever checked against its source.
import type { Card } from './courseCards';
import { csheet } from './courseCards';
import { ct, type CourseKey } from '../i18n/course';
import { h, toast } from './dom';
import { sendReport } from './report';

const WHY: [string, CourseKey][] = [['accept', 'c.rAccept'], ['audio', 'c.rAudio'], ['meaning', 'c.rMeaning'], ['arabic', 'c.rArabic'], ['other', 'c.rOther']];

export function reportCard(course: string, unit: string, card: Card, answer: string) {
  const picked = new Set<string>();
  const note = h('textarea', { class: 'cr-note', maxlength: 300, rows: 2, placeholder: ct('c.rNote') });
  const send = h('button', { class: 'cl-btn', type: 'button', disabled: true }, ct('c.rSend'));
  const list = h('div', { class: 'cr-list' }, ...WHY.map(([id, key]) => h('label', { class: 'cr-row' },
    h('input', { type: 'checkbox', onchange: (e: Event) => { if ((e.target as HTMLInputElement).checked) picked.add(id); else picked.delete(id); send.disabled = !picked.size; } }),
    h('span', {}, ct(key)))));
  const d = csheet('cr-sheet', ct('c.rTitle'), list, note, send);
  send.onclick = () => {
    void sendReport('course', note.value.trim(), { course, unit, card: card.key, kind: card.k, why: [...picked].join(','), answer: answer.slice(0, 200) });
    d.close();
    toast(ct('c.rThanks'));
  };
}
