// Family circles on the phone's own kit (ui/circles.ts + ui/family.ts are the web's): one page with the list of the
// family circles, joining with a code, a new circle, and a circle itself — each child with 38 small lanterns (lit =
// learned, ringed = learning), the du'a notes, leaving a note (presets, when a surah is learned), Learning… (the surah,
// rename, remove), invite, leave / delete. Built from the circle data; the same strings and calls as the web.
import { colN, row, type N } from '../nativeUi';
import { overlay } from './overlay';
import { alpha, backBar, iconArt, img, mix, svgArt, tx, type Built, type Look, type Taps, SEP } from './base';
import { cssBox, cssText } from '../tokens';
import { account } from '../../cloud/auth';
import { KIDS_SURAHS } from '../../data/kids';
import { loadMeta, type SurahMeta } from '../../data/quran';
import { errorText, inviteLink, leaveCircle, deleteCircle, loadCircles, type CircleState } from '../../together/circles';
import {
  addChild, canManage, createFamily, deleteNote, kidsLink, leaveNote, loadFamily, removeChild, renameChild, setChildSurah, setKidsLink,
  type Child, type FamilyState,
} from '../../together/family';
import { haptic, toast } from '../../ui/dom';
import { surahName, t } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
const LANTERN = '<path d="M9 3h6M12 3v2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><rect x="6" y="5" width="12" height="15" rx="5" fill="currentColor"/><path d="M9 21h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>';

type Mode = { k: 'list' } | { k: 'join' } | { k: 'new' } | { k: 'fam'; id: string } | { k: 'child'; id: string; ch: Child } | { k: 'note'; id: string; ch: Child } | { k: 'add'; id: string };
const TEAL = '#ff12a594', GOLD = '#ffffc83d';

export function openCirclesNative(start: Mode = { k: 'list' }) {
  let mode: Mode = start, list: CircleState[] | null = null, fam: FamilyState | null = null, err = '', meta: SurahMeta[] = [];
  const vals: Record<string, string> = { name: '', me: (account()?.name ?? '').split(' ')[0].slice(0, 40), code: '', child: '', note: '' };
  let pick = KIDS_SURAHS[0], when: number | null = null;
  const hist: Mode[] = [];
  const go = (m: Mode) => { hist.push(mode); mode = m; if (m.k === 'child') vals.child = m.ch.name; if (m.k === 'note') { vals.note = ''; when = null; } if (m.k === 'add') vals.child = ''; pg.paint(); };
  const back = (close: () => void) => { const m = hist.pop(); if (!m) { close(); return; } mode = m; pg.paint(); };

  async function loadList() { try { list = (await loadCircles()).filter((s) => s.circle.kind === 'family'); err = ''; } catch (e) { err = navigator.onLine ? t('circ.loadAllFailed', { msg: errorText(e) }) : t('circ.offline'); } pg.paint(); }
  async function loadFam(id: string) {
    try { fam = await loadFamily(id); err = fam ? '' : t('fam.gone'); } catch (e) { err = navigator.onLine ? t('fam.loadFailed', { msg: errorText(e) }) : t('fam.offline'); }
    pg.paint();
  }
  async function act(fn: () => Promise<unknown>, ok?: string) {
    try { await fn(); if (ok) toast(ok); } catch (e) { toast(errorText(e)); }
    if (mode.k !== 'list' && 'id' in mode) await loadFam(mode.id);
  }
  const by = (ch: Child) => new Map((fam?.parts ?? []).filter((p) => p.child_id === ch.id).map((p) => [p.surah, p.status]));
  const status = (s: 'learning' | 'learned') => (s === 'learned' ? t('fam.stLearned') : t('fam.stLearning'));

  const big = (label: string, tap: string, bg?: string): N => {
    const bb = cssBox('primary brand-btn'), bt = cssText('primary brand-btn');
    return row({ ...bb, ...(bg ? { bg, g: undefined } : {}), fit: false, minH: 50, p: [13, 18, 13, 18], r: bb.r ?? 16, al: 'c', jc: 'c', tap, label }, tx(label, bt.z ?? 16, bt.c ?? '#ffffffff', { wt: 900 }));
  };
  const chipN = (L: Look, label: string, tap: string, on = false, danger = false) => row({ fit: true, p: [9, 14, 9, 14], r: 99, bg: on ? alpha(L.accent, 0.16) : L.card,
    bd: [1.5, on ? L.accent : danger ? '#66e03131' : L.line], edge: [3, alpha(L.text, 0.07)], tap, label }, tx(label, 14, danger ? '#ffe03131' : on ? L.accent : L.text, { wt: 800 }));
  const field = (L: Look, id: string, label: string, h = 50) => colN({ gap: 6 }, tx(label, 13, L.muted, { wt: 800 }), colN({ id: `f:${id}`, h, r: 14, bg: L.card, bd: [1.5, L.line] }));
  const hs = (id: string, kids: N[]) => row({ id: `hs:${id}`, hs: true, gap: 8, w: innerWidth, dx: -16, p: [2, 16, 6, 16], jc: 's' } as Partial<N>, ...kids);

  async function lanterns(L: Look, ch: Child): Promise<N> {
    const b = by(ch);
    const learned = KIDS_SURAHS.filter((s) => b.get(s) === 'learned').map((s) => surahName(meta[s - 1]));
    const learning = KIDS_SURAHS.filter((s) => b.get(s) === 'learning').map((s) => surahName(meta[s - 1]));
    const [on, off] = await Promise.all([svgArt('fln', LANTERN, 16, 20, GOLD, '5 2 14 20'), svgArt('fln', LANTERN, 16, 20, alpha(L.text, 0.2), '5 2 14 20')]);
    return colN({ gap: 8 },
      colN({ gap: 4 }, ...[0, 13, 26].map((o) => row({ k: `r${o}`, gap: 6 }, ...KIDS_SURAHS.slice(o, o + 13).map((s) => {
        const st = b.get(s);
        return colN({ k: `d${s}`, w: 20, h: 24, r: 8, al: 'c', jc: 'c', bd: st === 'learning' ? [1.5, GOLD] : undefined, bg: st === 'learned' ? alpha(GOLD, 0.16) : undefined, anim: st === 'learning' ? 'pulse' : undefined },
          img(st === 'learned' ? on : off, 16, 20));
      })))),
      learning.length ? tx(t('fam.learningNow', { list: learning.join(SEP()) }), 13, L.text, { wt: 700 }) : null,
      learned.length ? tx(t('fam.learned', { list: learned.join(SEP()) }), 13, L.muted, { wt: 600 }) : tx(t('fam.noneLearned'), 13, L.muted, { wt: 600 }));
  }

  async function build(tp: Taps, L: Look, close: () => void): Promise<Built> {
    if (!meta.length) meta = await loadMeta();
    const backK = await iconArt('back', 22, L.text);
    const titles: Record<Mode['k'], string> = { list: t('menu.circles'), join: t('circ.joinCode'), new: t('fam.new'), fam: fam?.circle.name ?? t('kids.family'),
      child: mode.k === 'child' ? mode.ch.name : '', note: mode.k === 'note' ? t('fam.noteFor', { name: mode.ch.name }) : '', add: t('fam.addChildTitle') };
    const top = backBar(L, backK, tp.on(() => { haptic(6); back(close); }), t('common.back'), titles[mode.k]);
    const kids: (N | null)[] = [];
    const fields: Built['fields'] = [];
    const lampK = await iconArt('lamp', 26, '#ffffffff');

    if (mode.k === 'list') {
      if (!account()) {
        kids.push(tx(t('circ.why'), 16, L.text, { wt: 600, lh: 23 }), tx(t('circ.noAccountNote'), 13, L.muted, { wt: 500 }),
          big(t('circ.signIn'), tp.on(() => void import('../../ui/account').then((m) => m.openAccount()))));
      } else if (!list) kids.push(err ? tx(err, 15, L.muted, { wt: 500 }) : colN({ h: 72, r: 18, bg: alpha(L.text, 0.05) }));
      else {
        for (const st of list) kids.push(row({ k: st.circle.id, gap: 12, al: 'c', p: [14, 14, 14, 14], r: 20, bg: L.card, bd: [1, L.line], edge: [4, alpha(L.text, 0.08)],
          tap: tp.on(() => { haptic(6); fam = null; go({ k: 'fam', id: st.circle.id }); void loadFam(st.circle.id); }), label: st.circle.name },
        colN({ w: 48, h: 48, r: 16, al: 'c', jc: 'c', g: { a: 160, s: [[0, '#ff2fc3a8'], [1, TEAL]] }, edge: [3, '#33000000'] }, img(lampK, 26)),
        colN({ grow: 1, gap: 2 }, tx(st.circle.name, 16, L.text, { wt: 900 }), tx(t('fam.rowSub', { n: st.members.length }), 13, L.muted, { wt: 600 })),
        tx('›', 22, L.muted, { wt: 700 })));
        if (!list.length) kids.push(colN({ k: 'empty', gap: 10, al: 'c', p: [22, 16, 22, 16], r: 22, g: { a: 160, s: [[0, mix(L.card, TEAL, 0.9)], [1, mix(L.card, TEAL, 0.78)]] } },
          colN({ w: 72, h: 72, r: 36, al: 'c', jc: 'c', g: { a: 160, s: [[0, '#ff2fc3a8'], [1, TEAL]] }, edge: [4, '#33000000'], anim: 'bob' }, img(await iconArt('lamp', 34, '#ffffffff'), 34)),
          tx(t('circ.none'), 15, L.text, { wt: 600, ta: 'c', lh: 22 })));
        kids.push(big(t('fam.familyChip'), tp.on(() => { vals.name = ''; go({ k: 'new' }); })), row({ jc: 'c' }, chipN(L, t('circ.joinCode'), tp.on(() => go({ k: 'join' })))));
      }
    } else if (mode.k === 'join') {
      kids.push(field(L, 'code', t('circ.codeLabel')), big(t('gate.continue'), tp.on(() => {
        const c = vals.code.trim().split(/[?#]/)[0].replace(/\/+$/, '').split('/').pop()!.toUpperCase();
        if (!/^[A-HJ-NP-Z2-9]{8}$/.test(c)) { toast(t('circ.badCode')); return; }
        close(); location.hash = `#/join/${c}`;
      })));
      fields.push({ id: 'f:code', value: vals.code, hint: t('circ.codePh'), c: L.text, hc: L.muted, z: 16, pad: 12, focus: true });
    } else if (mode.k === 'new') {
      kids.push(tx(t('fam.intro'), 14, L.muted, { wt: 500, lh: 21 }), field(L, 'name', t('fam.circleName')), field(L, 'me', t('fam.yourName')),
        big(t('fam.create'), tp.on(async () => {
          if (!vals.name.trim() || !vals.me.trim()) { toast(t('fam.bothNames')); return; }
          try { const id = await createFamily(vals.name, vals.me); hist.length = 0; mode = { k: 'list' }; fam = null; go({ k: 'fam', id }); void loadFam(id); void loadList(); } catch (e) { toast(errorText(e)); }
        })));
      fields.push({ id: 'f:name', value: vals.name, hint: t('fam.namePh'), c: L.text, hc: L.muted, z: 16, pad: 12, focus: true }, { id: 'f:me', value: vals.me, hint: t('fam.mePh'), c: L.text, hc: L.muted, z: 16, pad: 12 });
    } else if (mode.k === 'add') {
      const id = mode.id;
      kids.push(tx(t('fam.childNote'), 14, L.muted, { wt: 500, lh: 21 }), field(L, 'child', t('kids.childName')),
        big(t('fam.add'), tp.on(() => { if (!vals.child.trim()) return; const n = vals.child; back(close); void act(() => addChild(id, n), t('fam.childAdded')); })));
      fields.push({ id: 'f:child', value: vals.child, hint: t('fam.childPh'), c: L.text, hc: L.muted, z: 16, pad: 12, focus: true });
    } else if (mode.k === 'child') {
      const { ch } = mode, b = by(ch);
      kids.push(tx(t('fam.surah'), 13, L.muted, { wt: 800 }),
        hs('famsurah', KIDS_SURAHS.map((n) => row({ k: `s${n}`, fit: true, gap: 6, al: 'c', p: [9, 12, 9, 12], r: 14, bg: pick === n ? alpha(L.accent, 0.16) : L.card,
          bd: [1.5, pick === n ? L.accent : L.line], tap: tp.on(() => { pick = n; pg.paint(); }) },
        b.get(n) ? colN({ w: 10, h: 10, r: 5, bg: b.get(n) === 'learned' ? GOLD : '#00000000', bd: [2, GOLD] }) : null,
        tx(surahName(meta[n - 1]), 14, pick === n ? L.accent : L.text, { wt: 800 })))),
        b.get(pick) ? tx(status(b.get(pick)!), 13, L.muted, { wt: 700 }) : null,
        hs('famact', [
          chipN(L, t('fam.learningNowBtn'), tp.on(() => { back(close); void act(() => setChildSurah(ch.id, pick, 'learning'), t('fam.markedLearning')); })),
          chipN(L, t('fam.learnedBtn'), tp.on(() => { back(close); void act(() => setChildSurah(ch.id, pick, 'learned'), t('fam.lanternLit')); }), true),
          chipN(L, t('fam.clear'), tp.on(() => { back(close); void act(() => setChildSurah(ch.id, pick, 'none')); }))]),
        field(L, 'child', t('fam.name')),
        row({ gap: 8 }, chipN(L, t('fam.rename'), tp.on(() => { const n = vals.child; back(close); void act(() => renameChild(ch.id, n), t('fam.renamed')); })),
          chipN(L, t('fam.remove'), tp.on(() => {
            if (!confirm(t('fam.confirmRemove', { name: ch.name }))) return;
            if (kidsLink()?.child === ch.id) setKidsLink(null);
            back(close); void act(() => removeChild(ch.id), t('fam.removed'));
          }), false, true)));
      fields.push({ id: 'f:child', value: vals.child, c: L.text, hc: L.muted, z: 16, pad: 12 });
    } else if (mode.k === 'note') {
      const { ch } = mode;
      kids.push(colN({ gap: 8, al: 's' }, ...[t('fam.p1'), t('fam.p2'), t('fam.p3'), t('fam.p4')].map((p) => chipN(L, p, tp.on(() => { vals.note = p; pg.paint(); }), vals.note === p))),
        colN({ id: 'f:note', h: 110, r: 14, bg: L.card, bd: [1.5, L.line] }),
        tx(`${vals.note.length} / 140`, 12, L.muted, { wt: 700, ta: 'e' }),
        tx(t('fam.whenAria'), 13, L.muted, { wt: 800 }),
        hs('famwhen', [chipN(L, t('fam.nextTime'), tp.on(() => { when = null; pg.paint(); }), when === null),
          ...KIDS_SURAHS.map((n) => chipN(L, t('fam.whenLearned', { surah: surahName(meta[n - 1]) }), tp.on(() => { when = n; pg.paint(); }), when === n))]),
        tx(t('fam.noteInfo'), 13, L.muted, { wt: 500, lh: 19 }),
        big(t('fam.leaveTheNote'), tp.on(() => {
          if (!vals.note.trim()) { toast(t('fam.writeNote')); return; }
          const body = vals.note, s = when;
          back(close); void act(() => leaveNote(ch.id, s, body), t('fam.noteLeft'));
        })));
      fields.push({ id: 'f:note', value: vals.note, hint: t('fam.notePh', { name: ch.name }), lines: 4, c: L.text, hc: L.muted, z: 16, pad: 12 });
    } else {
      const id = mode.id, s = fam;
      if (!s) kids.push(err ? tx(err, 15, L.muted, { wt: 500 }) : colN({ h: 160, r: 20, bg: alpha(L.text, 0.05) }));
      else {
        const me = account()?.id, link = kidsLink();
        kids.push(tx(s.members.map((m) => m.name).join(SEP()), 13, L.muted, { wt: 700 }));
        for (const ch of s.children) {
          const notes = s.notes.filter((n) => n.child_id === ch.id).slice(0, 3);
          kids.push(colN({ k: ch.id, gap: 10, p: [14, 14, 14, 14], r: 20, bg: L.card, bd: [1, L.line], edge: [4, alpha(L.text, 0.08)] },
            row({ gap: 8, al: 'c' }, colN({ w: 36, h: 36, r: 18, al: 'c', jc: 'c', bg: alpha(GOLD, 0.25) }, tx(ch.name.slice(0, 1).toUpperCase(), 17, '#ffa86a00', { wt: 900 })),
              tx(ch.name, 17, L.text, { wt: 900, grow: 1 }), link?.child === ch.id ? tx(t('fam.onThisDevice'), 12, L.muted, { wt: 700 }) : null),
            await lanterns(L, ch),
            ...notes.map((n) => {
              const mine = n.from_id === me;
              return colN({ k: n.id, gap: 4, p: [10, 12, 10, 12], r: 14, bg: alpha(GOLD, 0.12) },
                tx(`“${n.body}”`, 15, L.text, { wt: 600, lh: 21 }),
                row({ gap: 8, al: 'c' }, tx(`— ${n.from_name}${n.surah ? `${SEP()}${t('fam.forSurah', { surah: surahName(meta[n.surah - 1]) })}` : ''}${n.seen_at ? `${SEP()}${t('fam.seen')}` : ''}`, 12, L.muted, { wt: 600, grow: 1 }),
                  mine || canManage(s, ch) ? tx(t('fam.deleteNote'), 12, '#ffe03131', { wt: 800, tap: tp.on(() => void act(() => deleteNote(n.id), t('fam.noteDeleted'))) }) : null));
            }),
            row({ gap: 8 }, chipN(L, t('fam.leaveNote'), tp.on(() => go({ k: 'note', id, ch }))),
              canManage(s, ch) ? chipN(L, t('fam.learningBtn'), tp.on(() => { pick = KIDS_SURAHS[0]; go({ k: 'child', id, ch }); })) : null)));
        }
        if (!s.children.length) kids.push(tx(t('fam.noChildren'), 15, L.muted, { wt: 500 }));
        kids.push(big(t('fam.addChild'), tp.on(() => go({ k: 'add', id }))),
          row({ jc: 'c' }, chipN(L, t('fam.invite'), tp.on(() => void share(s)))),
          tx(t('fam.linkHint'), 13, L.muted, { wt: 500, lh: 19 }),
          row({ jc: 'c' }, chipN(L, s.circle.owner_id === me ? t('fam.delete') : t('fam.leave'), tp.on(() => {
            if (!confirm(s.circle.owner_id === me ? t('fam.confirmDelete') : t('fam.confirmLeave'))) return;
            void (s.circle.owner_id === me ? deleteCircle(id) : leaveCircle(id)).then(() => { toast(t('common.done')); hist.length = 0; mode = { k: 'list' }; list = null; void loadList(); }).catch((e) => toast(errorText(e)));
          }), false, true)));
      }
    }
    return { top, body: colN({ gap: 12, p: [16, 16, 120, 16] }, ...kids), ...(fields.length ? { fields } : {}) };
  }

  async function share(s: FamilyState) {
    const url = inviteLink(s.circle.invite_code);
    const text = t('fam.inviteText', { name: s.circle.name });
    try { const { Share } = await import('@capacitor/share'); await Share.share({ title: s.circle.name, text, url }); return; } catch (e) { if ((e as Error).name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); toast(t('fam.linkCopied')); } catch { toast(url); }
  }

  const pg = overlay('circles', build, { onField: (fid, v) => { const k = fid.slice(2); if (k in vals) { vals[k] = k === 'note' ? v.slice(0, 140) : v; if (k === 'note') pg.paint(); } } });
  if (start.k === 'fam') void loadFam(start.id); else void loadList();
  return pg;
}
