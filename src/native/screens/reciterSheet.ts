// The Listen player's reciter picker on the phone's own sheet (docs/native.md), built from the reciter list the player
// hands over: one row per reciter with his recordings as chips, Offline where this surah is kept, ★ (the favourite
// sheets), ▶ a short sample; reciters without this surah below, with how many surahs they have.
import { colN, row, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { mix, tx, type Look, type Taps } from './base';
import { recordingLabel, reciterPickerLabel, type Reciter } from '../../data/reciters';
import { isFavourite } from '../../data/reciterDownload';
import { offlineSurahs } from '../../data/offlineMarks';
import { sampleUrl } from '../../ui/voiceSample';
import { haptic } from '../../ui/dom';
import { t } from '../../i18n';

export interface ReciterModel {
  now: number; surah: number; groups: Reciter[][]; others: Reciter[]; covered: (r: Reciter) => number;
  choose: (r: Reciter) => void; goTo: (r: Reciter) => void; reopen: () => void;
}

const SAMPLE_MS = 9000;

export function reciterSheet(m: ReciterModel): { close(): void } {
  let audio: HTMLAudioElement | null = null, playing = 0, timer = 0;
  const stop = () => { clearTimeout(timer); audio?.pause(); playing = 0; };
  const sample = (r: Reciter) => {
    const again = playing === r.id;
    stop();
    if (again) return void sh.update();
    playing = r.id;
    void sh.update();
    void sampleUrl(r).then((url) => {
      if (playing !== r.id) return;
      if (!url) { stop(); return void sh.update(); }
      audio ??= new Audio();
      audio.src = url;
      audio.onended = audio.onerror = () => { if (playing === r.id) { stop(); void sh.update(); } };
      timer = window.setTimeout(() => { stop(); void sh.update(); }, SAMPLE_MS);
      void audio.play().catch(() => { stop(); void sh.update(); });
    });
  };
  const star = (r: Reciter) => {
    haptic();
    void import('../../ui/favourite').then((f) => {
      sh.close();
      if (isFavourite(r.id)) f.manageFavourite(r, m.surah || null, m.reopen);
      else f.askDownload(r, m.surah || null, m.reopen);
    });
  };
  const side = (L: Look, tp: Taps, r: Reciter): N[] => [
    row({ w: 38, minH: 38, r: 19, jc: 'c', al: 'c', tap: tp.on(() => star(r)), label: t(isFavourite(r.id) ? 'fav.manage' : 'fav.add', { name: r.short }) },
      tx(isFavourite(r.id) ? '★' : '☆', 20, isFavourite(r.id) ? '#fff5a623' : L.muted, { wt: 900 })),
    ...(r.everyayah || r.mp3quran ? [row({ w: 38, minH: 38, r: 19, jc: 'c', al: 'c', bg: playing === r.id ? L.accent : L.card, bd: [1.5, L.line], tap: tp.on(() => sample(r)), label: t('voice.sample', { name: r.short }) },
      tx(playing === r.id ? '❚❚' : '▶', 13, playing === r.id ? L.ink : L.text, { wt: 900 }))] : []),
  ];
  const sh = nativeSheet((tp, L) => {
    const rows: N[] = m.groups.map((g) => {
      const r = g.find((x) => x.id === m.now) ?? g[0];
      const on = g.some((x) => x.id === m.now);
      const kept = !!m.surah && g.some((x) => offlineSurahs(x.id).has(m.surah));
      return colN({ k: `g${g[0].id}`, gap: 8, p: [10, 12, 10, 12], r: 14, bg: on ? mix(L.accent, L.card, L.dark ? 0.2 : 0.12) : L.soft, bd: [1.5, on ? L.accent : L.line] },
        row({ gap: 8 },
          colN({ grow: 1, gap: 2, tap: tp.on(() => { haptic(6); m.choose(r); }), label: r.name },
            tx(g.length > 1 ? r.name : reciterPickerLabel(r), 15, L.text, { wt: 800 }),
            kept ? tx(`✓ ${t('list.offlineShort')}`, 12, L.accent, { wt: 800 }) : null),
          ...side(L, tp, r)),
        g.length > 1 ? row({ gap: 6, wrap: true, jc: 's' }, ...g.map((x) => row({ k: `c${x.id}`, p: [6, 12, 6, 12], r: 99, fit: true,
          bg: x.id === m.now ? L.accent : L.card, bd: [1.5, x.id === m.now ? L.accent : L.line], tap: tp.on(() => { haptic(6); m.choose(x); }), label: recordingLabel(x) },
          tx(recordingLabel(x), 13, x.id === m.now ? L.ink : L.text, { wt: 800 })))) : null);
    });
    const others: N[] = m.others.map((r) => row({ k: `o${r.id}`, gap: 8, p: [10, 12, 10, 12], r: 14, bd: [1.5, L.line] },
      colN({ grow: 1, gap: 2, tap: tp.on(() => { haptic(6); m.goTo(r); }), label: r.name },
        tx(reciterPickerLabel(r), 15, L.muted, { wt: 800 }),
        tx(t('pl.has', { n: m.covered(r) }), 12, L.muted)),
      ...side(L, tp, r)));
    return colN({ gap: 8 },
      tx(t('kids.reciter'), 20, L.text, { wt: 900 }),
      ...rows,
      others.length ? tx(t('pl.others'), 13, L.muted, { wt: 800, p: [8, 0, 0, 0] }) : null,
      ...others);
  }, stop);
  return sh;
}
