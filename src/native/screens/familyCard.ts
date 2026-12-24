// Family (13 and up) on the Me tab: the way in. In a family: the others' faces and how many learned today. Not in one yet: an
// invitation once, after seven days in a row (a good moment, never on a first week), put away for good with Not now.
// Behind the launch switch; profile.ts places it with one line.
import { colN, row, type N } from '../nativeUi';
import { iconArt, img, tx, type Look, type Taps } from './base';
import { box, disc, good, mainBtn, objArt, say, textBtn } from './peopleParts';
import { account } from '../../cloud/auth';
import { famKept, familyOn, refreshFam } from '../../together/fam';
import { streak } from '../../data/journey';
import { myFigureCode } from '../../ui/nowArt';
import { fyt } from '../../i18n/family';
import { whenQuiet } from '../../quiet';

const LATER = 'famCardLater';
let asked = false, warmed = false;

export async function familyCard(tp: Taps, L: Look): Promise<N | null> {
  if (!familyOn() || !account()) return null;
  const st = famKept(), go = tp.on(say(() => { location.hash = '#/me/family'; }));
  // Never known on this phone yet: asked once, quietly; nothing is offered before the answer (they may be in one).
  if (st === undefined) { if (!asked) { asked = true; void refreshFam().catch(() => { asked = false; }); } return null; }
  if (st) {
    // Its pages' code and its people fetched and drawn in a quiet moment, so the tap finds everyone there.
    if (!warmed) { warmed = true; whenQuiet(() => { void Promise.all([import('./familyNative'), import('./familyRecite'), import('./familyCheer')]).then(([m]) => m.warmHome(st)).catch(() => { warmed = false; }); }, 1500); }
    const others = st.members.filter((m) => !m.me), people = (others.length ? others : st.members).slice(0, 3), n = st.members.filter((m) => m.today).length;
    const wait = st.cheers.some((c) => !c.seen);
    const [chev, ...faces] = await Promise.all([iconArt('right', 20, L.muted), ...people.map((m) => disc({ id: m.mid, name: m.name, code: m.me ? myFigureCode() : m.figure }, 38))]);
    return box(L, { k: 'family', tap: go, label: st.family.name }, row({ gap: 12, al: 'c' },
      // Faces over one another, each with the card's own colour round it.
      colN({ w: 42 + 26 * (faces.length - 1), h: 42, fit: true }, ...faces.map((f, i) => colN({ k: `f${i}`, abs: [0, null, null, 26 * i], w: 42, h: 42, r: 21, bg: L.card, al: 'c', jc: 'c' }, f))),
      colN({ grow: 1, gap: 1 }, tx(st.family.name, 17, L.text, { wt: 900, ln: 2 }),
        wait ? tx(fyt('fy.waiting'), 14, good(L), { wt: 800, ln: 2 }) : tx(n ? fyt('fy.nToday', { n }) : fyt('fy.title'), 14, n ? good(L) : L.muted, { wt: 800, ln: 1 })),
      img(chev, 20)));
  }
  if (streak().days < 7 || localStorage.getItem(LATER)) return null;
  const heart = await objArt('heart', 48);
  return box(L, { k: 'family', gap: 14 }, row({ gap: 14, al: 'c' }, img(heart, 48),
    colN({ grow: 1, gap: 2 }, tx(fyt('fy.cardTitle'), 18, L.text, { wt: 900 }), tx(fyt('fy.cardSub'), 15, L.muted, { wt: 700, lh: 21 }))),
  colN({ gap: 2 }, mainBtn(fyt('fy.cardBtn'), go), textBtn(L, fyt('fy.notNow'), tp.on(say(() => { localStorage.setItem(LATER, '1'); dispatchEvent(new Event('fam-changed')); })))));
}
