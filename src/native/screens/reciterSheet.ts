// The Listen player's reciter picker on the phone's own sheet (docs/native.md), built from the reciter list the player
// hands over: one row per reciter with his recordings as chips, Offline where this surah is kept, ★ (the favourite
// sheets), ▶ a short sample; reciters without this surah below, with how many surahs they have.
import { colN, row, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { cssB, cssT, type Look, type Taps } from './base';
import { cssSize } from '../tokens';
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
  // As the web's .reciter-sheet: a .menu of .menu-item rows (the chosen one .on, others .off), a ☆ .fav-star and a
  // .voice-sample ▶ beside each, the recordings as .rec-chips under the name; every look from the stylesheet.
  const RS = ['sheet bottom reciter-sheet', 'menu', 'rec-group'], MI = [...RS, 'menu-item'];
  const side = (L: Look, tp: Taps, r: Reciter): N[] => {
    const fav = isFavourite(r.id), fcls = fav ? 'fav-star on' : 'fav-star', vcls = playing === r.id ? 'voice-sample playing' : 'voice-sample';
    const [fw, fh] = cssSize(fcls, MI), [vw, vh] = cssSize(vcls, MI);
    return [
      row({ ...cssB(fcls, MI), w: fw, minH: fh, r: fw / 2, jc: 'c', al: 'c', tap: tp.on(() => star(r)), label: t(fav ? 'fav.manage' : 'fav.add', { name: r.short }) },
        cssT(fav ? '★' : '☆', fcls, MI, { ln: 1, lh: undefined })),
      ...(r.everyayah || r.mp3quran ? [row({ ...cssB(vcls, MI), w: vw, h: vh, r: vw / 2, jc: 'c', al: 'c', tap: tp.on(() => sample(r)), label: t('voice.sample', { name: r.short }) },
        cssT(playing === r.id ? '❚❚' : '▶', vcls, MI, { z: 13, wt: 900, ln: 1, lh: undefined }))] : []),
    ];
  };
  const sh = nativeSheet((tp, L) => {
    const rows: N[] = m.groups.map((g) => {
      const r = g.find((x) => x.id === m.now) ?? g[0];
      const on = g.some((x) => x.id === m.now), cls = on ? 'menu-item on' : 'menu-item';
      const kept = !!m.surah && g.some((x) => offlineSurahs(x.id).has(m.surah));
      return colN({ k: `g${g[0].id}`, gap: 0 },
        row({ ...cssB(cls, RS), tap: tp.on(() => { haptic(6); m.choose(r); }), label: r.name },
          cssT(g.length > 1 ? r.name : reciterPickerLabel(r), cls, RS, { grow: 1, ln: 2 }),
          kept ? row({ ...cssB('off-pill', MI), fit: true }, cssT(`✓ ${t('list.offlineShort')}`, 'off-pill', MI, { ln: 1, lh: undefined })) : null,
          ...side(L, tp, r)),
        g.length > 1 ? row({ ...cssB('rec-chips', RS), gap: 6, wrap: true, jc: 's' }, ...g.map((x) => {
          const c = x.id === m.now ? 'chip on' : 'chip', CW = [...RS, 'rec-chips'];
          return row({ ...cssB(c, CW), k: `c${x.id}`, fit: true, tap: tp.on(() => { haptic(6); m.choose(x); }), label: recordingLabel(x) },
            cssT(recordingLabel(x), c, CW, { ln: 1, lh: undefined }));
        })) : null);
    });
    const others: N[] = m.others.map((r) => row({ k: `o${r.id}`, gap: 0 },
      row({ ...cssB('menu-item off', RS), grow: 1, tap: tp.on(() => { haptic(6); m.goTo(r); }), label: r.name },
        cssT(reciterPickerLabel(r), 'menu-item off', RS, { grow: 1, ln: 2 }),
        cssT(t('pl.has', { n: m.covered(r) }), '<small> rec-has', MI, { ln: 1, lh: undefined })),
      ...side(L, tp, r)));
    return colN({ ...cssB('menu', ['sheet bottom reciter-sheet']), p: undefined },
      cssT(t('kids.reciter'), '<h2>', ['sheet bottom reciter-sheet', 'sheet-head'], { ln: 1 }),
      ...rows,
      others.length ? cssT(t('pl.others'), '<p> rec-others', ['sheet bottom reciter-sheet', 'menu'], { p: [14, 4, 4, 4] }) : null,
      ...others);
  }, stop);
  return sh;
}
