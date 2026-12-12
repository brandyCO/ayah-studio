// Ramadan on the phone's own kit (ui/ramadan.ts is the web's): the first-night welcome and the Eid recap as full pages
// on a night sky, and the Ramadan sheet (plan, today's portion, iftar / suhoor, taraweeh, the Maghrib reminder, moon
// sighting and the out-of-season preview). Built from the Ramadan data; the same strings and the same actions.
import { colN, row, type N } from '../nativeUi';
import { nativeSheet } from '../kit';
import { overlay } from './overlay';
import { alpha, iconArt, img, svgArt, tx, type Look, type Taps } from './base';
import { cssBox, cssText } from '../tokens';
import {
  daysToRamadan, mostReturned, setTaraweeh, PAGES, planPages, ramadanData, ramadanNow, ramadanSettings, setPlan, setRamadanSettings, setRecapSeen,
  setWelcomed, type Plan,
} from '../../data/ramadan';
import { fastTimes, locate, newReel, notificationsAllowed, plans, portionLabel, scheduleReminders, type RamadanContext } from '../../ui/ramadan';
import { isNative } from '../../native';
import { haptic, toast } from '../../ui/dom';
import { t as tr, uiRef } from '../../i18n';
import '../../i18n/late'; // the English strings outside the first page

const SKY: [number, string][] = [[0, '#ff0b1030'], [0.55, '#ff1c1850'], [1, '#ff3a2a5c']];
const INK = '#ffffffff', SOFT = '#d0ffffff', GOLD = '#ffffd25e', GOLDE = '#ffc98f12';
const CRES = '<path d="M15.5 3.2a9 9 0 1 0 5.3 15.1A7.6 7.6 0 0 1 15.5 3.2z" fill="currentColor"/>';

/** The big crescent with a soft glow and a few stars round it (`.moment-crescent`). */
async function crescent(): Promise<N> {
  const [cK, sK] = await Promise.all([svgArt('ram:cres', CRES, 96, 96, GOLD), svgArt('ram:star', '<path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8l-6.2 4.5 2.4-7.4L2 9.4h7.6z" fill="currentColor"/>', 14, 14, '#e6ffffff')]);
  return colN({ w: 200, h: 150, al: 'c', jc: 'c' },
    colN({ abs: [17, null, null, 42], w: 116, h: 116, r: 58, bg: alpha(GOLD, 0.14) }),
    colN({ anim: 'bob' }, img(cK, 96, 96)),
    colN({ abs: [14, 22, null, null], anim: 'pulse' }, img(sK, 14)),
    colN({ abs: [null, 8, 28, null] }, img(sK, 10, 10)),
    colN({ abs: [40, null, null, 6], anim: 'pulse' }, img(sK, 9, 9)));
}
const bigBtn = (label: string, tap: string, pre: string | null = null): N => {
  const bb = cssBox('primary brand-btn'), bt = cssText('primary brand-btn');
  return row({ ...bb, fit: false, w: innerWidth - 48, minH: 54, gap: 8, p: [14, 18, 14, 18], r: bb.r ?? 16, al: 'c', jc: 'c', tap, label },
    pre ? img(pre, 20) : null, tx(label, bt.z ?? 17, bt.c ?? INK, { wt: 900 }));
};
const closeTop = async (tp: Taps, close: () => void) => {
  const x = await iconArt('close', 22, INK);
  return row({ p: [10, 12, 4, 12], jc: 'e' }, colN({ w: 42, h: 42, r: 21, al: 'c', jc: 'c', bg: '#1affffff', tap: tp.on(close), label: tr('common.close') }, img(x, 22)));
};

/** The first night: Ramadan Mubarak and a plan. */
export function welcomeNative() {
  const pg = overlay('ram-welcome', async (tp, _L, close) => {
    const pick = (plan: Plan) => {
      haptic(10);
      setPlan(plan);
      close();
      void scheduleReminders();
      void portionLabel().then((l) => toast(plan === 'company' ? tr('ram.companyToast') : l ? tr('ram.today', { text: l.text }) : tr('ram.mubarak')));
    };
    const choices = plans().map((p, i) => colN({ k: p.value, w: innerWidth - 48, gap: 3, p: [14, 16, 14, 16], r: 20, bg: i === 0 ? alpha(GOLD, 0.2) : '#14ffffff',
      bd: [1.5, i === 0 ? alpha(GOLD, 0.7) : '#33ffffff'], edge: [4, '#40000000'], tap: tp.on(() => pick(p.value)), label: p.label },
    tx(p.label, 17, i === 0 ? GOLD : INK, { wt: 900 }), tx(p.note, 14, SOFT, { wt: 500, lh: 20 })));
    return { top: await closeTop(tp, () => { setWelcomed(); close(); }), sky: SKY, enter: 'up',
      body: colN({ gap: 14, al: 'c', p: [8, 24, 60, 24] }, await crescent(),
        tx(tr('ram.mubarak'), 30, INK, { wt: 900, ta: 'c' }),
        tx(tr('ram.how'), 16, SOFT, { wt: 500, ta: 'c', lh: 23 }),
        colN({ gap: 10, p: [8, 0, 0, 0] }, ...choices),
        row({ p: [10, 16, 10, 16], tap: tp.on(() => { setWelcomed(); close(); }) }, tx(tr('ram.notNow'), 15, SOFT, { wt: 800 }))) };
  });
  return pg;
}

/** Eid: Your Ramadan. */
export async function recapNative() {
  const now = ramadanNow();
  const d = ramadanData(now);
  setRecapSeen();
  const { loadMeta, surahText } = await import('../../data/quran');
  const meta = await loadMeta();
  const most = mostReturned(d);
  const text = most ? (await surahText(most[0]))[most[1] - 1] : '';
  let audio: { ctx: AudioContext; src: AudioBufferSourceNode } | null = null, loading = false;
  const stop = () => { if (audio) { audio.src.stop(); void audio.ctx.close(); audio = null; } };
  const listen = async () => {
    if (audio) { stop(); pg.paint(); return; }
    if (!most) return;
    loading = true; pg.paint();
    try {
      const [{ ayahAudio }, rc, { reelReciter }] = await Promise.all([import('../../data/audio'), import('../../data/reciters'), import('../../ui/prefs')]);
      const buf = await ayahAudio(rc.reciterById(reelReciter(rc.DEFAULT_RECITER)), most[0], most[1]);
      const ctx = new AudioContext();
      const src = ctx.createBufferSource();
      src.buffer = buf; src.connect(ctx.destination);
      src.onended = () => { audio = null; void ctx.close(); pg.paint(); };
      src.start();
      audio = { ctx, src };
    } catch { toast(tr('kids.loadFailed')); }
    loading = false; pg.paint();
  };
  const days = d.days.length;
  const pg = overlay('ram-recap', async (tp, _L, close) => {
    const [filmK, playK, stopK] = await Promise.all([iconArt('film', 20, '#ffffffff'), iconArt('play', 16, INK), iconArt('pause', 16, INK)]);
    const stat = (n: number, label: string, k: string) => colN({ k, grow: 1, al: 'c', gap: 2, p: [12, 6, 12, 6], r: 18, bg: '#14ffffff', bd: [1, '#26ffffff'] },
      tx(String(n), 28, GOLD, { wt: 900 }), tx(label, 12, SOFT, { wt: 700, ta: 'c', ln: 2 }));
    const stats: N[] = [];
    if (days) stats.push(stat(days, tr(days === 1 ? 'ram.days1' : 'ram.days', { n: days }).replace(String(days), '').trim(), 'd'));
    if (d.khatms) stats.push(stat(d.khatms, (d.khatms === 1 ? tr('ram.khatm1Complete') : tr('ram.khatmsComplete', { n: d.khatms })).replace(String(d.khatms), '').trim(), 'k'));
    if (d.taraweeh?.length) stats.push(stat(d.taraweeh.length, tr('ram.taraweehNights', { n: d.taraweeh.length }).replace(String(d.taraweeh.length), '').trim(), 't'));
    const kids: (N | null)[] = [await crescent(), tx(tr('ram.yours'), 30, INK, { wt: 900, ta: 'c' })];
    if (stats.length) kids.push(row({ gap: 8, w: innerWidth - 48 }, ...stats));
    else kids.push(tx(tr('ram.eid'), 17, SOFT, { wt: 600, ta: 'c' }));
    if (most) {
      kids.push(colN({ k: 'ay', w: innerWidth - 48, gap: 10, al: 'c', p: [16, 16, 16, 16], r: 22, bg: '#12ffffff', bd: [1.5, alpha(GOLD, 0.45)] },
        tx(tr('ram.returnedMost'), 14, GOLD, { wt: 800, ta: 'c' }),
        tx(text, 26, INK, { wt: 400, ta: 'c', lh: 48, f: 'q' }),
        tx(uiRef(meta[most[0] - 1], most[1], most[1]), 13, SOFT, { wt: 600 }),
        row({ fit: true, gap: 6, al: 'c', p: [9, 16, 9, 16], r: 99, bg: '#26ffffff', tap: tp.on(() => void listen()), label: tr('today.listen') },
          img(audio ? stopK : playK, 16), tx(loading ? tr('common.loading') : tr('today.listen'), 14, INK, { wt: 800 }))));
      kids.push(bigBtn(tr('ram.makeReel'), tp.on(() => {
        stop();
        const [s, a] = most;
        void Promise.all([import('../../engine/moods'), import('../../engine/project')]).then(([mo, pj]) => newReel(s, a, (p) => {
          mo.applyMood(p, mo.MOODS.find((m) => m.id === 'gold')!);
          pj.giveEnding(p);
          const lines = [days ? tr(days === 1 ? 'ram.reelDays1' : 'ram.reelDays', { n: days }) : '', d.khatms ? (d.khatms === 1 ? tr('ram.one') : tr('ram.khatms', { n: d.khatms })) : ''].filter(Boolean);
          p.closing = { title: tr('ram.reelTitle', { year: now.year }).slice(0, 80), names: lines };
        }));
        close();
      }), filmK));
    }
    return { top: await closeTop(tp, close), sky: SKY, enter: 'up', body: colN({ gap: 14, al: 'c', p: [4, 24, 60, 24] }, ...kids) };
  }, { onClose: stop });
}

// --- ☰ → Ramadan ---
export function ramadanSheetNative(ctx: RamadanContext) {
  let fast: string | null | undefined, portion: Awaited<ReturnType<typeof portionLabel>> | undefined;
  const refresh = async () => { [fast, portion] = await Promise.all([fastTimes().catch(() => null), portionLabel().catch(() => null)]); await sh.update(); };
  const sh = nativeSheet(async (tp: Taps, L: Look, close) => {
    const now = ramadanNow();
    const data = ramadanData(now);
    const st = ramadanSettings();
    const status = now.day
      ? `${tr('ram.dayOf', { day: now.day, n: now.length })}${now.lastTen ? ` · ${tr('ram.lastTen')}` : ''}`
      : now.eid ? tr('ram.eid') : (() => { const n = daysToRamadan(); return n ? tr('ram.beginsIn', { n }) : tr('ram.mode'); })();
    const total = planPages(data.plan);
    const done = data.khatms * PAGES + data.read.length;
    const [cK, moonK] = await Promise.all([svgArt('ram:cres', CRES, 40, 40, GOLD), iconArt('moon', 18, L.text)]);
    const h3 = (s: string) => tx(s, 13, L.muted, { wt: 900, ls: 0.5, p: [10, 0, 0, 0] } as Partial<N>);
    const chipN = (label: string, on: boolean, f: () => void, k: string) => row({ k, fit: true, p: [9, 14, 9, 14], r: 99, bg: on ? alpha(L.accent, 0.16) : L.card,
      bd: [1.5, on ? L.accent : L.line], edge: [3, alpha(L.text, on ? 0.12 : 0.06)], tap: tp.on(() => { haptic(6); f(); }), label },
    tx(label, 14, on ? L.accent : L.text, { wt: 800 }));
    const kids: (N | null)[] = [];
    // Hero: the crescent on the night sky with the day and, where a location is set, iftar / suhoor.
    kids.push(row({ k: 'hero', gap: 12, al: 'c', p: [16, 16, 16, 16], r: 22, g: { a: 160, s: SKY }, edge: [5, '#40000000'] },
      colN({ w: 52, h: 52, r: 26, al: 'c', jc: 'c', bg: alpha(GOLD, 0.16) }, img(cK, 40, 40)),
      colN({ grow: 1, gap: 3 }, tx(tr('ram.ramadan'), 20, INK, { wt: 900 }), tx(status, 14, GOLD, { wt: 800 }),
        now.day ? tx(fast === undefined ? '…' : fast ?? tr('ram.fastNeedsLocation'), 13, SOFT, { wt: 600, lh: 18 }) : null)));
    // Plan.
    kids.push(h3(tr('ram.plan').toUpperCase()), colN({ gap: 8 }, ...plans().map((p) => {
      const on = data.plan === p.value;
      return row({ k: `pl:${p.value}`, gap: 10, al: 'c', p: [12, 14, 12, 14], r: 18, bg: on ? alpha(L.accent, 0.12) : L.card, bd: [1.5, on ? L.accent : L.line], edge: [4, alpha(L.text, 0.08)],
        tap: tp.on(() => { haptic(6); setPlan(on ? null : p.value); void scheduleReminders(); void refresh(); }), label: p.label },
      colN({ grow: 1, gap: 2 }, tx(p.label, 16, L.text, { wt: 900 }), tx(p.note, 13, L.muted, { wt: 500, lh: 18 })),
      colN({ w: 26, h: 26, r: 13, al: 'c', jc: 'c', bg: on ? L.accent : '#00000000', bd: [2, on ? L.accent : L.line] }, on ? tx('✓', 14, '#ffffffff', { wt: 900 }) : null));
    })));
    // Today's portion + pages read.
    if (now.day && portion) {
      kids.push(row({ k: 'today', gap: 10, al: 'c', p: [14, 14, 14, 14], r: 18, bg: alpha(GOLD, 0.14), bd: [1.5, alpha(GOLD, 0.6)] },
        colN({ grow: 1, gap: 2 }, tx(tr('mushaf.today'), 15, L.text, { wt: 900 }), tx(portion.text, 13, L.muted, { wt: 600 })),
        portion.page ? row({ ...cssBox('primary brand-btn'), fit: true, p: [10, 16, 10, 16], r: 14, tap: tp.on(() => { close(); ctx.goToPage(portion!.page!); }) },
          tx(tr('ram.open'), 15, '#ffffffff', { wt: 900 })) : null));
    }
    if (total) {
      const f = Math.min(1, done / total);
      kids.push(colN({ k: 'prog', gap: 6 }, tx(tr('ram.pagesRead', { n: Math.min(done, total), total }), 13, L.muted, { wt: 700 }),
        row({ h: 14, r: 7, bg: alpha(L.text, 0.08), clip: true }, colN({ w: Math.max(14, Math.round((innerWidth - 40) * f)), h: 14, r: 7, g: { a: 90, s: [[0, GOLD], [1, '#ffffb347']] } }))));
    }
    // Taraweeh.
    if (now.day) {
      const tw = new Set(data.taraweeh ?? []);
      kids.push(h3(tr('ram.taraweeh').toUpperCase()),
        row({ gap: 8, al: 'c' }, row({ k: 'tw', fit: true, gap: 6, al: 'c', p: [10, 16, 10, 16], r: 99, bg: tw.has(now.day) ? alpha(GOLD, 0.22) : L.card, bd: [1.5, tw.has(now.day) ? GOLDE : L.line],
          edge: [3, alpha(L.text, 0.08)], tap: tp.on(() => { haptic(10); setTaraweeh(now.day!, !tw.has(now.day!)); void sh.update(); }) },
        img(moonK, 18), tx(tw.has(now.day) ? tr('ram.taraweehDone') : tr('ram.taraweehTonight'), 14, L.text, { wt: 800 })),
        tw.size ? tx(tr('ram.taraweehNights', { n: tw.size }), 13, L.muted, { wt: 600, grow: 1 }) : null));
    }
    // Reminder before Maghrib (the app's local notifications).
    kids.push(h3(tr('ram.reminder').toUpperCase()));
    if (!isNative()) kids.push(tx(tr('ram.reminderWeb'), 13, L.muted, { wt: 500, lh: 19 }));
    else {
      const r = st.reminder;
      const save = (patch: Partial<typeof r>) => {
        setRamadanSettings({ ...ramadanSettings(), reminder: { ...ramadanSettings().reminder, ...patch } });
        void scheduleReminders().then((msg) => { if (msg) toast(msg); });
        void sh.update();
      };
      kids.push(row({ k: 'rmd', gap: 10, al: 'c', p: [12, 14, 12, 14], r: 18, bg: L.card, bd: [1, L.line], tap: tp.on(async () => {
        if (!r.on && !(await notificationsAllowed())) { toast(tr('ram.allowNotif')); return; }
        save({ on: !r.on });
      }), label: tr('ram.remindMe') },
      tx(tr('ram.remindMe'), 15, L.text, { wt: 800, grow: 1 }),
      row({ w: 50, h: 30, r: 15, p: [3, 3, 3, 3], bg: r.on ? L.accent : alpha(L.text, 0.15), jc: r.on ? 'e' : 's' }, colN({ w: 24, h: 24, r: 12, bg: '#ffffffff' }))));
      if (r.on) {
        const shift = (m: number) => {
          const [hh, mm] = r.time.split(':').map(Number);
          const v = ((hh || 18) * 60 + (mm || 0) + m + 1440) % 1440;
          save({ time: `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`, lat: null, lng: null });
        };
        kids.push(tx(r.lat !== null ? tr('ram.fromLocation') : tr('ram.maghribAt', { time: r.time }), 13, L.muted, { wt: 600 }),
          row({ gap: 8, al: 'c' }, row({ k: 'loc', fit: true, gap: 6, al: 'c', p: [9, 14, 9, 14], r: 99, bg: L.card, bd: [1.5, L.line], tap: tp.on(() => locate(save)) },
            tx('⌖', 16, L.text, { wt: 900 }), tx(tr('ram.useLocation'), 14, L.text, { wt: 800 })),
          chipN('−15', false, () => shift(-15), 'm15'), chipN(r.time, true, () => {}, 'tm'), chipN('+15', false, () => shift(15), 'p15')),
          row({ gap: 6, al: 'c' }, ...[10, 15, 30, 60].map((m) => chipN(tr('ram.minBefore', { n: m }), r.before === m, () => save({ before: m }), `b${m}`))));
      }
    }
    // Moon sighting + preview.
    kids.push(h3(tr('ram.dates').toUpperCase()), tx(tr('ram.moon'), 13, L.muted, { wt: 600 }),
      row({ gap: 6 }, ...([-1, 0, 1] as const).map((k) => chipN(k === 0 ? tr('ram.ummAlQura') : k < 0 ? tr('ram.dayEarlier') : tr('ram.dayLater'), st.shift === k,
        () => { setRamadanSettings({ ...ramadanSettings(), shift: k }); void scheduleReminders(); void refresh(); }, `sh${k}`))),
      tx(tr('ram.preview'), 13, L.muted, { wt: 600 }),
      row({ gap: 6, id: 'hs:rampv', hs: true }, ...([['off', tr('ram.pvOff')], ['1', tr('ram.pvNight', { n: 1 })], ['10', tr('ram.pvDay', { n: 10 })], ['27', tr('ram.pvNight', { n: 27 })], ['eid', tr('ram.pvEid')]] as const)
        .map(([v, l]) => chipN(l, String(st.preview ?? 'off') === v, () => {
          setRamadanSettings({ ...ramadanSettings(), preview: v === 'off' ? null : v === 'eid' ? 'eid' : Number(v) });
          void refresh();
        }, `pv${v}`))));
    if (now.eid) kids.push(row({ k: 'yours', fit: true, gap: 6, al: 'c', p: [10, 16, 10, 16], r: 99, bg: alpha(GOLD, 0.2), bd: [1.5, GOLDE],
      tap: tp.on(() => { close(); void recapNative(); }) }, img(moonK, 18), tx(tr('ram.yours'), 14, L.text, { wt: 900 })));
    return colN({ gap: 10, p: [4, 0, 12, 0] }, ...kids);
  }, () => removeEventListener('ramadan-changed', onChange), true);
  const onChange = () => void refresh();
  addEventListener('ramadan-changed', onChange);
  void refresh();
  return sh;
}
