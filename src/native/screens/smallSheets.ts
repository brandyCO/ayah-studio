// Small sheets of the reader and settings on the phone's own kit, from their state (docs/native.md), laid out as the
// web's `dialog.sheet.bottom` (styles.css): Settings → Morning ayah (ui/morning.ts) and the like.
import { colN, row, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { SHEET, cssB, cssChip, cssNote, cssT, iconArt, type Look, type Taps } from './base';
import { cssBox } from '../tokens';
import { sheetHead } from './favSheets';
import { morningSettings, quietOk, scheduleMorning, setMorning } from '../../ui/morning';
import { haptic, toast } from '../../ui/dom';
import { locale, surahName, t } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page
import { loadMeta } from '../../data/quran';
import { MAX_AYAT } from '../../engine/limits';

const S = SHEET;
/** a `button.primary` in a sheet's `.row` */
function primary(label: string, tap: string, within = [...S, 'row']): N {
  return row({ ...cssBox('button:primary', within), fit: true, al: 'c', tap, label }, cssT(label, 'button:primary', within, { ln: 1 }));
}

/** Settings → Morning ayah: the note, the time (a box as the web's `input.search`; tapped, the hours and minutes to
 *  pick from, as the phone's own time picker would offer), then Turn on / Save and Turn off. */
export function morningSheetN() {
  const st = morningSettings();
  let time = st.time, picking = false;
  const save = async (on: boolean, close: () => void) => {
    if (!quietOk(time)) { toast(t('morning.quiet')); return; }
    setMorning({ on, time });
    const ok = await scheduleMorning(true);
    if (!ok) { setMorning({ on: false, time }); toast(t('morning.denied')); }
    else toast(on ? t('morning.onToast', { time }) : t('morning.offToast'));
    close();
  };
  let clock = '';
  const sh = nativeSheet((tp, L, close) => {
    if (!clock) void iconArt('clock', 18, L.text).then((k) => { clock = k; if (k) void sh.update(); });
    const R = [...S, 'sub-row'];
    const [hh, mm] = time.split(':');
    const pick = (h: string, m: string) => tp.on(() => { haptic(6); time = `${h}:${m}`; void sh.update(); });
    const shown = new Intl.DateTimeFormat(locale(), { hour: 'numeric', minute: '2-digit' }).format(new Date(2026, 0, 1, Number(hh), Number(mm)));
    const field = row({ ...cssBox('input:search', R), al: 'c', jc: 'b', tap: tp.on(() => { haptic(6); picking = !picking; void sh.update(); }), label: t('morning.time') },
      cssT(shown, 'input:search', R, { ln: 1, grow: 1 }), clock ? { t: 'i', img: clock, w: 18, h: 18 } : null);
    return colN({ gap: 0 },
      sheetHead(tp, t('morning.title'), close, S),
      colN({ p: [12, 0, 0, 0] }, cssNote(t('morning.note'))),
      colN({ ...cssB('sub-row', S), p: [14, 0, 0, 0], gap: 10, al: 's' }, cssT(t('morning.time'), '<span>', R, { ln: 1 }), field),
      picking ? colN({ gap: 8, p: [10, 0, 0, 0] },
        row({ wrap: true, gap: 6 }, ...Array.from({ length: 16 }, (_, i) => String(i + 6).padStart(2, '0')).map((h) => cssChip(h, pick(h, mm), h === hh, S, { k: `h${h}` }))),
        row({ wrap: true, gap: 6 }, ...Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0')).map((m) => cssChip(`:${m}`, pick(hh, m), m === mm, S, { k: `m${m}` })))) : null,
      row({ ...cssB('row', S), al: 'c', gap: 8, p: [14, 0, 0, 0] },
        primary(st.on ? t('morning.save') : t('morning.turnOn'), tp.on(() => { haptic(); void save(true, close); })),
        st.on ? cssChip(t('morning.turnOff'), tp.on(() => { haptic(6); void save(false, close); }), false, [...S, 'row']) : null));
  });
  return sh;
}

/** "Choose ayat" (ui/ayahPicker.ts): the surah (a box as the web's `select.search`; tapped, the 114 to pick from), From
 *  and To (boxes as its number fields, with − / + to step), the limit, Make the reel, and Select in the mushaf. */
export async function ayahPickerN(start = 1, keepLook = false, a0 = 1, b0 = a0) {
  const meta = await loadMeta();
  let s = start, a = a0, b = b0;
  const fix = (which?: 'from' | 'to') => {
    const n = meta[s - 1].ayahs;
    a = Math.min(n, Math.max(1, a)); b = Math.min(n, Math.max(1, b));
    if (which === 'from' && b < a) b = a;
    if (which === 'to' && b < a) a = b;
    if (b - a + 1 > MAX_AYAT) { if (which === 'to') a = b - MAX_AYAT + 1; else b = a + MAX_AYAT - 1; }
  };
  fix();
  let caret = '';
  const sh = nativeSheet((tp, L, close) => pickerTree(tp, L, close));
  /** the `select`'s list: the 114 surahs, the chosen one marked */
  const chooseSurah = () => {
    const list = nativeSheet((tp, _L, close) => {
      const AP = [...S, 'ap-sheet'], M = [...AP, 'menu'];
      return colN({ gap: 0 }, sheetHead(tp, t('ap.surah'), close, AP),
        colN({ ...cssB('menu', AP), p: [8, 0, 0, 0] }, ...meta.map((m) => row({ ...cssBox(m.n === s ? 'menu-item on' : 'menu-item', M), k: `s${m.n}`,
          tap: tp.on(() => { haptic(6); s = m.n; a = 1; b = 1; fix(); close(); void sh.update(); }), label: surahName(m) },
          cssT(`${m.n}. ${surahName(m)}`, 'menu-item', M, { grow: 1, ln: 1, wt: m.n === s ? 800 : undefined })))));
    }, undefined, true);
    return list;
  };
  function pickerTree(tp: Taps, L: Look, close: () => void): N {
    if (!caret) void iconArt('down', 18, L.muted).then((k) => { caret = k; if (k) void sh.update(); });
    const AP = [...S, 'ap-sheet'], FM = [...AP, 'ap-form'], RW = [...FM, 'ap-row'];
    const lab = (s2: string, within = RW) => cssT(s2, '<span> muted small', within, { ln: 1 });
    const head = sheetHead(tp, t('create.pick'), close, AP);
    const box = cssBox('select:search', RW);
    const step = (which: 'from' | 'to', d: number) => tp.on(() => {
      haptic(6);
      if (which === 'from') a += d; else b += d;
      fix(which); void sh.update();
    });
    const num = (which: 'from' | 'to', label: string) => {
      const v = which === 'from' ? a : b;
      const btn = (sign: string, d: number) => row({ w: 34, h: 34, r: 17, bg: L.line, jc: 'c', al: 'c', tap: step(which, d), label: `${label} ${sign}` },
        cssT(sign, 'input:search ap-num', [...FM, 'ap-pair', 'ap-row'], { ln: 1, wt: 800 }));
      return colN({ grow: 1, gap: 4 }, lab(label, [...FM, 'ap-pair', 'ap-row']),
        row({ ...cssBox('input:search ap-num', [...FM, 'ap-pair', 'ap-row']), al: 'c', jc: 'b', p: [5, 6, 5, 6] },
          btn('−', -1), cssT(String(v), 'input:search ap-num', [...FM, 'ap-pair', 'ap-row'], { ln: 1, grow: 1, ta: 'c' }), btn('+', 1)));
    };
    const go = cssBox('button:primary brand-btn ap-go', FM);
    return colN({ gap: 0 }, head,
      colN({ ...cssB('ap-form', AP), gap: 12, p: [14, 0, 0, 0] },
        colN({ gap: 4 }, lab(t('ap.surah')),
          row({ ...box, al: 'c', jc: 'b', tap: tp.on(() => { haptic(6); chooseSurah(); }), label: t('ap.surah') },
            cssT(`${s}. ${surahName(meta[s - 1])}`, 'select:search', RW, { ln: 1, grow: 1 }), caret ? { t: 'i', img: caret, w: 18, h: 18 } : null)),
        row({ gap: 10 }, num('from', t('ap.from')), num('to', t('ap.to'))),
        cssT(t('ap.note', { n: MAX_AYAT, of: meta[s - 1].ayahs }), '<p> muted small ap-note', FM, {}),
        row({ ...go, jc: 'c', al: 'c', tap: tp.on(() => {
          haptic(10); close();
          if (keepLook) try { sessionStorage.setItem('reelKeepLook', '1'); } catch { /* private window */ }
          location.hash = `#/reel/${s}/${a}-${b}`;
        }), label: t('ap.go', { n: b - a + 1 }) }, cssT(t('ap.go', { n: b - a + 1 }), 'button:primary brand-btn ap-go', FM, { ln: 1 }))),
      row({ jc: 'c', p: [12, 0, 0, 0] },
        cssChip(t('ap.inMushaf'), tp.on(() => { haptic(6); close(); void import('../../ui/tabs').then((m) => m.goMushaf('pick')); }), false, AP, { cls: 'ap-mushaf' })));
  }
  void import('../../ui/picker.css');
  return sh;
}
