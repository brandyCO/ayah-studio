# Ayah Studio — project spec

A Quran companion app for Android and PC. The flagship feature is a **Shorts Studio** that
turns selected ayat + a chosen reciter into a 9:16 vertical video (TikTok / Reels / Shorts),
rendered on-device. Later features: Recite & Compare, Leitner flashcards, ayah reminders.

Owner: brandyCO (GitHub). Built mainly in Claude Code cloud sessions on a fixed credit budget —
see "Working conventions" at the bottom and follow them.

---

## Core user flow
1. **Read**: open a surah in a clean reading view (Arabic + English translation).
2. **Select**: long-press an ayah to select it; press-and-drag (or long-press then tap another
   ayah) extends the selection across consecutive ayat. While selecting, show the estimated
   video length for the current reciter (e.g. "~42 s · Alafasy").
3. **Turn into reel**: a floating action opens the editor with the selection.
4. **Edit** (recitation-led editor, below): reciter, text mode, scenes, effects, mood.
5. **Export** the 9:16 MP4 and save/share.

---

## Design principle: the recitation *is* the timeline
There is **no general-purpose timeline**. The reciter + selected ayat fix the video length and
all text timing. The editor shows one fixed **recitation spine** (waveform with ayah and word
markers); everything else attaches to it.

### Text modes (exactly 4)
| Mode | What is on screen |
|---|---|
| **Ayah** | The whole ayah at once (wrapped to lines as needed) |
| **Line** | One screen line at a time (lines as laid out on the 9:16 canvas) |
| **Half line** | Half of a screen line, split at the nearest word boundary |
| **Words** | N words per step, user setting **1, 2 or 3** (fits slow vs fast reciters) |

**Timing rule (all modes):** every text group is timed from the reciter's **word timings**,
never from expected pauses: a group appears when its first word starts and leaves when its last
word ends (or when the next group starts). Reciters often read several phrases in one breath or
pause mid-phrase — the display follows the actual words either way.

Engine edge cases:
- **Repetitions**: some reciters repeat words/phrases. Segments may revisit earlier word
  indices — show the matching group again when its words are re-recited (owner decision after the
  Phase 1a test; the display always contains the word being recited).
- **Mislabelled indices** (common in the data): 1–3 segments that jump ahead over unrecited words and
  straight back (`34, 118, 36`), or 1–2 that jump back and are not continued from (`44, 45, 22, 23,
  48`), are dropped like malformed ones. A real repetition goes back and carries on in order.
- **Malformed segments**: some entries lack timings (e.g. `[1]` instead of `[1, start, end]`).
  Ignore them; interpolate between valid neighbours if a word has no valid segment.
- **Too-short groups** (< ~0.6 s): merge with the next group so text never flashes.
- **Too-long groups**: wrap onto more lines; never shrink text below a legible minimum.
- **Gaps between ayat**: hold the previous text with a gentle fade, or clear — per mood.
- **Translation**: user choice. *Synced to the words* (default): Quran.com's English word-by-word
  meanings of exactly the Arabic words on screen, moving with them. *Whole ayah*: Sahih
  International per ayah, calm, turning pages for long ayat.

### Scenes (backgrounds) fill the recitation exactly
| Mode | Behaviour |
|---|---|
| **Single** | One image or video for the whole video |
| **Per ayah** | One scene per ayah; changes land in the gap between ayat |
| **Even split** | N items share the length equally |
| **Custom** | Drag dividers to lengthen/shorten scenes (min 1 s) |

- Total scene length **always equals** the recitation length; adding/removing/resizing a scene
  rebalances the others automatically.
- Optional **snap to pauses**: scene changes snap to this reciter's real pauses (gaps in word
  timings), never mid-word.
- Video shorter than its slot: loop / slow down / hold last frame (user choice). Longer: user
  picks the in-point.
- Images get slow Ken Burns motion by default. Suggested default scene length 3–8 s.

### Calm effects only
- **Text effects (~15–20)**: fade, rise, soft blur-in, focus pull, glow breathe, light sweep,
  dissolve, gentle drift, scale settle, ink reveal (**right-to-left for Arabic**, left-to-right
  for English), and similar. Long durations, soft easing.
- **Scene transitions (~10–12)**: crossfade, blur dissolve, dip to black/white, soft
  zoom-through, light leak, mist, slow parallax. ~1–2 s, soft easing.
- **Moods**: one-tap presets (e.g. Serene, Dawn, Night, Minimal) bundling font, text effect,
  transition, colour grade, scrim and pacing. User can tweak after picking.
- Extras: adjustable pause between ayat, optional intro title card and closing reference card.

---

## Non-negotiable rules (religious content)

1. **Never alter Quran text.** Text comes only from verified data. No truncation, no ellipsis,
   no re-typing, no "cleaning" of diacritics. Splitting into lines/half lines/words happens only
   at word boundaries and never drops a word.
2. **Always show the reference** on screen (e.g. `Al-Baqarah · 2:255`). The Arabic surah name above it
   can be hidden (Layout → Surah name → Hide; owner decision 2026-10-08) — the reference line never.
   The reciter credit line is optional and off by default (owner decision).
3. **No music and no sound effects** anywhere in exported videos. Recitation audio, plus (owner decision
   2026-10-29) an optional calm nature sound (rain, wind, waves…) quietly underneath, always far below the
   reciter. Never music, never instruments or voices.
4. Default background library: calm nature/abstract media only, no people or faces.
5. Arabic text is drawn by the browser (canvas / DOM) with a proper Quran font — never by
   FFmpeg `drawtext`.
6. Framing: every text element stays inside the 5% title-safe area and is never covered by
   another element; keep a legibility scrim (darken/blur) under text by default.
7. **Respectful text effects only** on Quran text (see list above). Never bounce, shake,
   glitch, distort, spin or cartoon effects on the Arabic.
8. **Never guess sync.** If word timings are missing for a reciter/surah, only Ayah mode is
   offered for it.

---

## Tech stack

| Layer | Choice |
|---|---|
| App | TypeScript + Vite, plain DOM/canvas (no heavy UI framework unless clearly needed) |
| Android + iPhone | Capacitor (`@capacitor/filesystem`, `@capacitor/share`, `@capacitor/local-notifications`); iPhone: `ios/`, docs/ios.md |
| Windows/macOS | Tauri (WebView2 on Windows = Chromium, so WebCodecs works); tray icon for reminders |
| Web test build | GitHub Pages, auto-deployed from `main` by `.github/workflows/pages.yml` |
| Video export | WebCodecs `VideoEncoder` (H.264) + `AudioEncoder` (AAC) → **Mediabunny** MP4 muxer |
| Fallbacks | Audio: `ffmpeg.wasm` for AAC only if `AudioEncoder` lacks AAC. Video: WebM (VP9) if H.264 unsupported |
| Storage | IndexedDB (web) / Capacitor Filesystem, local first; optional account sync with Supabase (Phase 4, `docs/together.md`) |

`vite.config.ts` uses `base: './'` so the same build works on GitHub Pages, Capacitor and Tauri.
The owner's PC and Android phone both report hardware H.264 + AAC support (verified 2026-10-07).

---

## Data sources (verified 2026-10-07; all send `Access-Control-Allow-Origin: *`)

| Need | Source | Notes |
|---|---|---|
| **Recitation audio + word timings** | `https://api.qurancdn.com/api/qdc/audio/reciters/{id}/audio_files?chapter={n}&segments=true` | Returns one **full-surah MP3** (`audio_url` on `download.quranicaudio.com`) plus `verse_timings[]`: `{verse_key, timestamp_from, timestamp_to, segments: [[wordIndex, startMs, endMs], ...]}`. `wordIndex` is 1-based within the ayah. |
| Reciter list | `https://api.qurancdn.com/api/qdc/audio/reciters?language=en` | 14 entries. **Exclude id 168** (Minshawi "Kids repeat": unreliable segments). All others had word timings for every ayah of Al-Baqarah. |
| Audio download | `download.quranicaudio.com` supports HTTP **Range** requests | For long surahs, fetch only the byte range covering the selected ayat (+ margin) instead of the whole file; decode with Web Audio and trim precisely by `timestamp_from/to`. |
| Quran words (Uthmani) | `https://api.quran.com/api/v4/verses/by_key/{s:a}?words=true&word_fields=text_uthmani` (or by chapter) | Word list per ayah that matches `wordIndex`; skip the end-of-ayah marker word. Verify text integrity against the full Uthmani text. |
| Full Uthmani text | Quran.com API v4 (`/quran/verses/uthmani`) or Tanzil | Bundle once into `public/data/quran-uthmani.json` with a script; verify 114 surahs / 6236 ayat. Keep the source's license notice. |
| Surah metadata | `https://api.alquran.cloud/v1/meta` | Names, ayah counts → `public/data/meta.json` |
| Translation | Quran.com API v4 translations (e.g. Sahih International) | Cached per surah on first use |
| Per-ayah audio (Ayah-mode fallback) | `https://everyayah.com/data/{folder}/{SSS}{AAA}.mp3` | No word timings. Used when QDC fails or has no timing for an ayah. `cdn.islamic.network` sends no CORS headers, so it is not usable from the browser. See `src/data/reciters.ts`. |
| Font | KFGQPC Uthmanic Script Hafs (King Fahd Complex), fallback Amiri Quran | Vendor into `public/fonts/` with license |
| Default backgrounds | Pexels / Pixabay | Small curated set; source + license per file in `public/backgrounds/CREDITS.md` |
| Stock libraries (phase 1b) | Pixabay API + Pexels API (images + videos) | Repo is **public**: never commit the keys; call through a tiny proxy (Cloudflare Worker, free tier). Respect their API terms (attribution, caching). `images.pexels.com`, `videos.pexels.com` and `cdn.pixabay.com` send CORS headers (checked 2026-10-08). |
| User uploads | Device gallery / file picker | Kept local; never uploaded anywhere |

**As built (Phase 0):**
- Text is Quran.com v4 `qpc_hafs` (KFGQPC Uthmani Hafs, includes the end-of-ayah number glyph) — the
  encoding the KFGQPC font is made for. `scripts/fetch-data.mjs` writes `meta.json`,
  `quran-uthmani.json`, `en-sahih.json` and verifies counts.
- (Phase 1a) Reel audio is a slice of the QDC full-surah MP3: `src/data/mp3.ts` reads the MP3 header,
  Range-fetches only the frames covering the selection and aligns the decoded chunk exactly (CBR;
  verified in Chromium to one sample against a whole-file decode). VBR files are decoded whole when
  ≤ 4 min, otherwise the reel falls back to everyayah. api.quran.com serves the same QDC API as
  api.qurancdn.com and is tried second. everyayah.com is the fallback (Ayah mode only).
- (Phase 1a) `public/data/word-map.json` (by `scripts/fetch-word-map.mjs`) maps Quran.com word
  positions (QDC `wordIndex`) to our words, aligned letter-for-letter; only 7 ayat differ (2:181,
  8:6, 13:37, 15:7, 27:20, 36:22, 37:130). The same script writes `en-wbw.json`, Quran.com's English
  word-by-word meanings (one per word position) for the synced translation. `npm run check` (`scripts/check-text-modes.mjs`) checks the
  text modes against live QDC data for all 13 reciters. Known data gap: reciter 173 has no timing for
  1:1 (→ everyayah).
- (Phase 1a part 2) Pacing is applied after planning: `arrangeReel()` shifts each ayah (and its words)
  by intro + k × pause and `arrangeAudio()` moves the audio the same way, so text stays word-synced.
  Canvas `shadowBlur` and `filter: blur()` ignore the transform: effects scale them by `pxScale(ctx)`
  so preview = export at any size. `npm run check` also covers text sizes and pacing.
- AAC fallback is `@mediabunny/aac-encoder` (WASM, lazy-loaded) instead of ffmpeg.wasm.
- Default backgrounds are original, generated by `scripts/make-backgrounds.py` (Pexels/Pixabay were
  not reachable from the build container); loops ship as H.264 MP4 plus a VP9 WebM fallback.

---

## Video engine

- **One pure render function** `render(ctx, t, project)` draws the frame for time `t` (seconds).
  Used for live preview and export. Preview must equal export.
- Project state is plain JSON (reciter, ayat, text mode, scenes, effects, mood); undoable.
- **Export**: 1080×1920, 30 fps. Canvas → `VideoFrame` → `VideoEncoder` (`prefer-hardware`,
  try `avc1.640028`, `avc1.4d0028`, `avc1.42e028`). Trimmed recitation PCM → `AudioEncoder`
  AAC 128 kbps. Mux with Mediabunny to MP4. Progress + cancel. 720p option.
- **Background video**: decode frames with Mediabunny (frame-accurate), not by seeking a
  `<video>` element.
- **Capability check** at startup (`isConfigSupported`); results in a debug panel.
- **Save/share**: web → download; Android → Capacitor Filesystem + Share; Tauri → save dialog.

### Default layout (9:16)
Surah name + reference: Top (default), Below the ayah (under the translation, or under the Arabic
when translation is off; Arabic + translation + name are one centred block), or Bottom; size
Small / Medium / Large ·
Center: Arabic (RTL, large) · Below: translation (optional) · Bottom: optional reciter credit and
optional watermark. `frameLayout()` places everything inside the 5% title-safe area without overlaps.

---

## Roadmap

### Phase 0 — read → select → reel (web, deploys to GitHub Pages)
The real user flow end-to-end, kept simple (no timeline yet). Acceptance criteria:
- [x] Surah list (search by name/number) → reading view: Arabic (Quran font) + English translation, RTL correct, smooth on phone
- [x] Long-press selects an ayah; press-and-drag (or long-press then tap) extends to consecutive ayat; clear selection highlight; max ~10 ayat for now
- [x] "Turn into reel" floating button → simple editor screen
- [x] Editor: reciter (3 options), translation on/off, preset background (2 images + 2 video loops + solid colors), one default respectful text effect (fade/rise)
- [x] Live 9:16 preview with play/pause and scrubbing, text synced to recitation
- [ ] Export MP4 (H.264 + AAC) that plays in the phone gallery and uploads to Instagram/TikTok
- [x] Capability panel (moved from the starter page) available from a debug/settings menu
- [ ] Tested by the owner on their Android phone in Chrome via the Pages link

### Phase 0.5 — mushaf reading view (owner request after Phase 0 phone test)
Owner wants it to look and feel like Tarteel: a real full-screen mushaf page.
- [x] Opening a surah shows full-screen Madinah mushaf pages drawn with the King Fahd Complex QCF V2
      page fonts (`public/fonts/qcf-v2/p{n}.woff2`, loaded per page) from glyph codes in
      `public/data/mushaf.json` (604 pages × 15 lines, generated by `scripts/fetch-mushaf.mjs`, which
      verifies each word's text against the bundled text; `scripts/verify-qcf-glyphs.py` checks every
      glyph exists in its page font). Surah name frames (SuraNames font) and Bismillah calligraphy.
- [x] No arrows/title on the page: tap drops down a title bar with a ☰ menu (all surahs,
      translation view, go to page, device check); swipe or ←→ keys turn pages
- [x] Long-press / drag / tap-to-extend (also across pages) → bar with Translation + "Turn into reel"
- [x] Translation card view kept as a toggle (remembered per device)
- [x] Page swiping like Tarteel (owner request): the page follows the finger (`.mushaf-view` window
      onto a `.mushaf-strip` holding the current page and its neighbours, the next page on the left),
      then settles on the next page (past 22 % of the width or a fling) or springs back; soft sheet
      shadows while moving; resistance at pages 1 and 604; arrow keys slide too. `selection.ts` reports
      horizontal pans (`onPan`, axis decided once) besides long-press selection. Smoothness pass: a swipe
      during a slide lands it at once and follows the new swipe (chained flips); a page whose font is
      still downloading slides in as a "Page N" placeholder (spinner) and fills in when ready; fonts
      load 3 pages ahead and are freed again more than 6 pages away (`releasePageFonts()`); the player shows a spinner + "loading…" while starting or buffering
      **Native mushaf** (going native, owner 2026-12-02; threads "Make the mushaf reader fully native"): page turning by the
      phone (`src/native/mushafNative.ts`, Android `MushafView.java` + `MushafPlugin.java`, touches peeked in
      `AppActivity.dispatchTouchEvent`; iPhone `MushafPlugin.swift`): a sideways swipe (10 CSS px, < 400 ms) is taken over,
      the sheets move on the phone's clock with the page's numbers, `turn` is reported and the phone holds until the page
      says ready; it draws pictures the page makes of its own pages (paper + ink ±2), selection / recited tint / word from
      word rects. Check: `node scripts/mushaf-native-check.mjs [pages=…] [dark=1] [cpu=6]` (dev server on 5199). Then
      "everything native": step 1 — the page fonts on the phone as TTF: `src/native/qcfTtf.ts` unpacks each page's woff2
      already on the device (`pageFontBytes()`) with Google's woff2 decoder as WebAssembly (`public/vendor/woff2/`, a classic
      worker, ~5–15 ms a page) → `Mushaf.font` / `fonts` (Android `MushafFonts.java`, iPhone `MushafFonts`: Caches/qcf-ttf,
      the last 60 pages, ~9 MB), warmed round the page read. Every glyph of pages 1, 2, 50, 77, 300, 604 draws identically
      from the TTF and the woff2 (Chromium). Step 2 — the phone lays out and draws the page itself: `src/native/mushafLayout.ts`
      is the spec (the web reader's fit and CSS as numbers: f, lines, space-between words, frames, Bismillah), ported line for
      line to Android `MushafPage.java` and iPhone `MushafPage` (in MushafPlugin.swift); data = the bundled page file
      (`data/mushaf/p{N}.json`) + `public/data/shapes/` (Bismillah and the 114 surah-name outlines as path ops,
      `scripts/make-mushaf-shapes.py`); `Mushaf.draw` replaces the page's picture when the TTF is there (pages with margin marks
      still go as pictures). Check: `node scripts/mushaf-layout-check.mjs [pages=…] [dark=1] [w=…] [h=…]` (every word's box
      within 0.1 CSS px of the web reader on 9 pages, two sizes; the ink differs only on anti-aliased edges; the exact
      baseline is ≤ 1 px from Chromium's rounded one). **Native page view** for Learn's lessons and page memory: `src/native/mushafPageView.ts` (`openPageView({pages, x, y, w, h, pageH})` → `words({"s:a:p": state})`, `lines({"page:line": state})`, `move`, `scrollTo`, `onTap` (key, page, line), `onScroll`, `onFail`; states drawn by the styles in `lessonStyles()`; `drawView()` is the spec, `?pageview=mock` in dev draws it on a canvas) → Android `MushafPageView.java`, iPhone `MushafPagesView` (MushafPlugin.swift): pages stacked and scrolled by the phone, drawn from the same layout; a drawing error hides the view and is reported (Sentry). The view sits over the web view: move or hide it when a panel covers the page. Step 3 — the reader at rest: once the phone holds the current page's picture and nothing moves on it (`rest` in `Mushaf.arm`), the phone keeps drawing the page after a turn (no hand-over); what the page lays over the pages (pills, hints, toasts: `holes`, from the siblings up the reader's way, watched by a MutationObserver) is left out of the drawing and swipes starting there are the page's; pulsing marks and the stop glow leave the page to the web. The phone's sheet is always solid paper (`solidPaper()`): on web views without color-mix (Chromium < 111, QA's WebView 109) the page's background was see-through and its words showed twice under a moving sheet; there the surah frame and the paper keep plain colours (`--sf-line` / `--sf-out` / `--sf-fill`, the time tint only under `@supports`). Check: `mushaf-native-check.mjs` reports `rest` / `atRest` per page and "phone at rest" after each swipe. **Two-finger zoom** (owner 2026-12-17, "zoom in and out on the mushaf as well, not only automatic … nothing needs to be redrawn multiple times"): at rest a pinch zooms the page 1–4× (`MushafView.zs/zx/zy`; iPhone the current sheet's layer transform): while fingers move only a transform changes (Android 10+ the page recorded once into a RenderNode, older phones the same pictures through a matrix), then the part on screen is drawn sharp once off the main thread (`Tile`, from the page's layout + TTF; pictures from the page stay soft). One finger moves a zoomed page (fling); pushed past its side the swipe turns the page (the new page opens whole); a page turn, Recite mode or a window change resets it. Android hands the web view each tap / long press where it falls on the unzoomed page (`MushafPlugin.webTouch`, `mapsTouch`), so bars, marks and selection work; iPhone holds a long press back while zoomed. In Recite mode two fingers size the rows instead (scaled while they move, laid out once when they lift; kept as `reciteZoom`). Reader bars on the native screen kit, built from state (docs/native.md; `src/native/readerBars.ts`: `topBar`, `selBar`, `playerBar` → `nativeBar(spec)`): the title bar (+ Today lines from `todayItems()`), the selection bar and the Listen player bar are kit trees made from plain models the reader (`mushaf.ts`), `selection.ts` and `player.ts` hand over (words, actions as functions) and the theme (`themeById()`, light / dark); the web builds no bar then (a hidden mark holds its place), a tap runs the action, `bars-moved` re-places the bottom bars; any refusal puts the page's bars back (Sentry); put away, a bar stays laid out just out of sight, so a tap only slides it (a tree that did not change is never sent again, never re-laid mid-slide; the title bar is laid out ahead in a quiet moment, `warm`; a tap sends a changed title bar and its slide together without waiting for the phone's answer, a new state never waits behind an older run, and the tab bar looks in the same task, `shellBarNow()`). Bench: `bench/bars.html`; race check `node scripts/bar-race-check.mjs [rounds] [cost] [cpu]` (`bench/nbarrace.html`: random taps against a stand-in for Android's kit). Reader screens on the kit, built from app data (`src/native/screens/`): surah list + Juz / Hizb tabs + search (kit text field) `surahList.ts`, drafts `drafts.ts`, the translation view with the tafsir panel `translation.ts` (selection through `selectionController` without its gestures: hold → `select`, tap → `extend`; `tafsirBlocks()`), the reciter picker `reciterSheet.ts`, the player's ⋯ / Play a juz `playerSheets.ts`, bookmarks `bookmarkSheets.ts`, copy ayat (kit sheet in `copyAyat.ts`) and Night listening `night.ts` (sky + glow as art, the ayah in whole-word pages, sleep timer), reflections `reflections.ts` (note page on the kit's multi-line field + searchable list). The translation view is a windowed list: only the ayat within ~2 screens are in the tree, spacers of measured heights above / below (heights from cached word widths, `quickMeasure()`, same lines as `canvasMeasure`; measured down to the window, the rest while idle; moved on the kit's `scroll` events; Al-Baqarah: a window move 2.4 ms at 6× CPU, 3.7 ms at 12×). Bench `bench/nlists.html?s=surahs|search|drafts|translation|reciters|more|juz|bookmarks|night|reflect|reflections`
- [x] Listen while reading (owner request): ☰ → "Listen from this page", ▶ in the selection bar, or —
      while listening — tap an ayah to play from it. `src/ui/player.ts` streams the reciter's QDC
      full-surah MP3 (seeking by the verse timings), tints the ayah being recited and colours the word
      (QDC word positions = `data-p` on the mushaf words, counted across page breaks by
      `loadMushaf()`: `segStart`, `wordPage`), turns the page with the recitation, continues into the
      next surah; bar: previous/next ayah, play/pause, reference, reciter (shared with the reel default),
      stop; Media Session lock-screen controls. Needs internet (the stream is not cached)
- [x] Launch (owner request): opening the app without an address of its own goes straight to the
      mushaf — Al-Fatiha the first time, afterwards the page the user left (`lastRead` in
      `src/ui/prefs.ts`, saved on every page turn); the surah list stays at `#/` (‹ or ☰ → All surahs)
- [x] Paper look in day mode (owner request): warm cream pages with a fine grain and faint mottling
      (an inline SVG noise tile, `--paper-grain`) and softly shaded sheet edges (`--paper-edge`), which
      move with the page while swiping; night mode stays plain dark
- [x] Search + juz / quarter navigation (owner request 2026-10-28): the surah list (`#/`, and `#/search`
      with the box focused; 🔍 in the mushaf's drop-down bar) has tabs **Surahs / Juz / Hizb & quarters**
      (240 quarters grouped by juz: Hizb n, ¼ ½ ¾; start reference + page; the reader's current juz /
      quarter marked) and one search box: references ("2:255", "baqara 255", "juz 5", "جزء 5", "hizb 3",
      "page 50"; Enter opens), surah names (English or Arabic) and words — Arabic folded to letters (harakat,
      alif/hamza forms, ة/ه, ى/ي; dagger alif both dropped and written out, so الرحمن and الكتاب both match the
      Uthmani spelling; whole words marked, never split) or the chosen translation (≥ 3 letters). Results show
      the whole ayah + translation, 30 at a time (`src/data/search.ts`, `src/ui/surahList.ts`).
      `public/data/divisions.json` by `scripts/fetch-divisions.mjs`: juz + quarter starts from Quran.com,
      checked against alquran.cloud (one known difference: quarter 106 at 15:49, as in Quran.com) and the ۞
      marks in our own text
      History (owner request): with an empty box, **Recent searches** (chips, the last 10 searches acted on —
      a result opened or Enter) and **Recently read** (cards: the last 12 mushaf pages stayed on ≥ 3 s, page,
      reference, when), each with Clear; this device only (`src/data/history.ts`, localStorage
      `searchHistory` / `recentPages`). 🔍 opens a fresh search; ‹ back to `#/` keeps the last one
- [x] Copy ayat as text (owner request 2026-11-09): selection bar → copy icon (mushaf + translation
      view) → Arabic (with the reference) · Arabic + translation · Translation only; one ayah or the
      selected range, the bundled text unchanged with its ayah numbers, translator credited; last choice
      remembered per device (`copyWith`; `src/ui/copyAyat.ts`)
- [ ] Tested by the owner on their phone
Note: the reading view uses QCF glyph fonts; the video renderer still draws the bundled Unicode text
with the KFGQPC Uthmanic Hafs font (rule 5).

### Phase 1a — recitation-led editor (replaces the earlier "timeline editor" idea)
- [x] Switch reel audio to Quran.com QDC full-surah audio + word timings (Range-fetch the selected
      ayat; 13 reciters, exclude id 168); keep everyayah as the Ayah-mode fallback
- [x] Text modes **Ayah, Line, Half line, Words (1/2/3)**, all timed from word timings, with the
      edge cases above (repetitions, malformed segments, short-group merge, long-group wrap)
- [x] Estimated reel length while selecting (selection bar, last-used reciter)
- [x] Owner feedback: repeats shown again; translation synced to the words on screen; surah name
      position (top / below the ayah / bottom) and size; reciter credit optional (off); watermark optional
- [x] Timeline (`src/ui/spine.ts`, CapCut-style): the white playhead is fixed in the middle (owner
      request 2026-11-09) and the ruler and tracks slide under it — swiping anywhere (ruler or an
      unselected block, with a fling) moves the playback position, a tap on the ruler slides that moment
      under it; "00:00 • 00:02" ruler, zoom around the playhead (pinch, ctrl+wheel, −/+); room under the tracks. Tracks: scenes (thumbnails, lengths, transition
      markers, white + to add) and recitation audio (waveform per ayah). No text track (owner request)
- [x] Block editing (owner request), within the rules: tap a block to select it →
      **scene**: drag edges to trim (neighbours give way, min 1 s, snap to the reciter's pauses),
      drag to reorder, Split at the playhead, replace/move/delete; **audio** (per ayah): drag its edges
      to trim silence at its start/end (`project.trims`; e.g. the silence at the start of the reel —
      never a word: ≥ 0.1 s kept before the voice at the reel's start — found in the audio itself by
      `voiceOnset()`, as the timings can be off by tenths of a second — 0.05 s at its end, 0.15 s between ayat), drag it to add a pause
      before it (`project.gaps`, ≥ 0), "Trim silence", add/remove a whole ayah at either end; Audio →
      "Remove silences" trims all of them at once. Not allowed: moving text away from its words
      (rule 8), reordering ayat or cutting audio inside an ayah (rule 1)
- [x] Millisecond editing (owner request): the timeline zooms to 3000 px/s (ruler in tenths of a
      second), the waveform has a peak every 2 ms, drags show ms ("silence before words 0.215 s") and
      a selected ayah shows where its words begin/end; trims, pauses and scene edges are kept to the
      ms. Selected ayah → **Fine-tune**: the silence before and after it (between two ayat = what is
      left after the previous ayah's last word + the added pause + what is left before the first
      word) set exactly with −100/−10/+10/+100 ms steps (hold to repeat) or typed seconds; shorter =
      the recording's silence trimmed evenly on both sides of the cut (never below the safe minimum,
      so no word is cut), longer = a pause added; ▶ Listen plays just around that silence.
      Selected scene → **Length** (same stepper; the next scene — or for the last scene the previous
      one — gives way, min 1 s)
- [x] Studio layout (owner request, CapCut-style): top bar ✕ · quality (1080P/720P, device check) ·
      Export (full-screen progress page, then Save/Share); control row: time · play · undo · redo ·
      full screen; a fixed bottom area (timeline + tool bar) where panels slide up in place, so the
      preview never changes size. Line icons. Tool → options → panel (Colours → Ayah / Translation /
      Surah name → a 36-colour grid + eyedropper from the video, no hue/saturation picker; Effects →
      Text effect in category tabs with animated tiles / Transition); a selected block shows its own
      actions. Picking an effect or transition plays it. Wide screens: panels open left of the preview. The
      preview canvas has one pixel per screen pixel (full device pixel ratio, ≤ 1080 px wide) so text
      is sharp on 2.6–3.5× phone screens (times the browser's pinch-zoom, which is blocked in the studio:
      `touch-action: pan-x pan-y`)
- [x] Undo/redo (snapshots of the project, every edit)
- [x] Scenes: Single / Per ayah / Even split / Custom, auto-rebalance to the exact length,
      snap-to-pauses, video loop/slow/hold + in-point, Ken Burns on images
      (Single / Per ayah / Even split / Custom fill the reel exactly — `src/engine/scenes.ts`; per-ayah
      changes in the pause between ayat; Ken Burns per scene; Custom: trimmed/reordered in the
      timeline, lengths kept as shares of the reel, snap to pauses. Video timing: `project.clips`
      (one per scene entry, kept in step with `scenes` by every edit; remembered with the look):
      in-point + fit for a clip shorter than its scene — loop from the in-point, slow down (≥ 25 %
      speed, then loops) or freeze on the last frame (`videoTime()`). Select a video scene → **Video**:
      "Start from" slider (the preview shows the frame) + fit chips; Split continues the clip from
      the frame at the playhead)
- [x] Full calm text-effect set: 17 effects in `src/engine/effects.ts` (ink reveal and light sweep
      run right-to-left on the Arabic, left-to-right on the English)
- [x] Scene transitions (11): crossfade, blur dissolve, dip to black/white, soft zoom-through, light
      leak, mist, slow parallax, soft wipe (right-to-left), soft iris, cut; centred on the scene change,
      never longer than half a scene; moods pick one
- [x] Moods presets (Serene, Dawn, Night, Gold, Dusk, Minimal: effect, colours, colour grade, scrim,
      translation font, pacing; shown as picked while unchanged); text size (S/M/L, never below the
      legible minimum) and position (higher/centre/lower); translation font (serif/sans); pause between
      ayat (+0.5/1/2 s, cut in the reciter's own pause) with keep/clear text in the gap; optional intro
      title card and closing reference card (3 s each). The look is remembered per device for the next
      reel and the selection-bar estimate includes the pacing. The Arabic font stays KFGQPC (rule 5).
- [x] Text colours (owner request): tap a colour swatch to set the colour of the Arabic ayah text,
      the translation and/or the surah name + reference, each separately (preset palette of calm
      colours + custom picker; keep the legibility scrim/shadow so text stays readable)
- [x] Project autosave (drafts list, like CapCut's projects): `src/data/drafts.ts` (IndexedDB store
      `drafts`: project JSON + preview thumbnail). A reel becomes a draft at its first edit and is saved
      ~0.8 s after every edit (and on leaving); its address becomes `#/reel/{s}/{a-b}/{draftId}` so a
      reload reopens it; adding/removing an ayah keeps the draft. `restoreProject()` validates stored
      data like `applyLook()`. Drafts screen `#/drafts` (`src/ui/drafts.ts`; links on the surah list
      and in the mushaf ☰ menu): thumbnail, reference, reciter, "edited … ago", ✕ delete
- [x] Hide surah name (owner request): `project.surahName` (remembered with the look); the layout
      shrinks the title block to the reference line, which always stays (rule 2)
- [ ] Export verified on the owner's phone (gallery playback + Instagram/TikTok upload)
- [x] Studio styles + popular reciters (owner request 2026-10-13, "head to it instead of CapCut"):
      **word highlight** (`project.highlight`, colour `colors.hl`): the word being recited is drawn again
      over its place in the highlight colour with a soft glow (`highlightAt()` in `render.ts`, line
      word counts `Fit.counts`; only with word timings, rule 8; colour change only, rule 7); finishing
      touches `grain` (fixed noise tile, moved 12×/s, pure in t) and `vignette`, over the background
      only. **Styles** (`src/engine/styles.ts`, 7 one-tap looks: mood + background + text mode +
      highlight + touches; first tool, opened by itself on a new reel; moving tiles). **Reciters**
      without word timings (everyayah only, Ayah mode; `qdc: false`, ids 1001–1006: Muaiqly, Qatami,
      Ghamdi, Ajamy, Abbad, Juhany; never in the mushaf player or Kids space: `TIMED_RECITERS`).
      **Popular this week** (`src/data/popular.ts`): an exported reel adds an anonymous daily count
      per reciter and ayah range (migration `20261015000000_studio_styles_popular.sql`: `reel_counts`,
      no user id, read only through `popular_this_week()`, shown once ≥ 20 reels in 7 days; pgTAP
      `studio_popular.test.sql`); the owner's weekly pick in `public/data/trending.json` (reciter id
      and/or ayah, marked "Trending"); reciter picker "Popular this week" row + Today card line
      "Popular this week · ref" → Make this reel. Watermark on by default (owner decision 2026-10-31; a look remembered from before turns it on once, `markDefault`). Islam Sobhi (and Raad Al Kurdi until the mp3quran check below):
      no verified source with CORS (not on everyayah or QDC), so not added. 2026-10-13: 20 more everyayah
      reciters (ids 1007–1026: Hudhaify, Ayyoub, Jibreel, Budair, Qahtani, Bukhatir, Basfar, Matroud, Salamah,
      Husary + Minshawi Mujawwad, Tablawi, Ali Jaber, Muhsin Al-Qasim, Neana, Alaqimy, Sowaid, Alili, Sahl
      Yassin, AbdulKareem; Hafs, ≥ 64 kbps, first + last ayah of every surah checked; Warsh folders left
      out, the text is Hafs); migration `20261016000000_more_reciters.sql` (`valid_reciter()`); a search box
      in the reciter picker. **mp3quran.net reciters** (owner request, "Yes, verify"): 10 Hafs voices (ids 1027–1036:
      Nufais, Abkar, Raad Al-Kurdi, Al-Jaleel, Baleela, Al-Dukhain, Al-Yamani, Al-Salimi, Al-Majed, Al-Asiri),
      Ayah mode only. Their ayah times are often wrong, so `scripts/verify-mp3quran.py` (ffmpeg) checks each
      surah against the audio: CBR file, ayat 1..n in order inside the file, every boundary in a pause
      (≥ 12 dB under the speech level, 0.45 s before / 0.25 s after; decoded from Range windows only), and a
      plausible pace per ayah (letters/s against the reciter's median; catches shifted labels). It writes
      `public/data/mp3quran/{read}.json` (file size + the quietest moment of each pause = the cut points,
      null where there is no pause; a surah with > 10 % unchecked boundaries is left out) and the verified
      surahs go into `reciters.ts` (`mp3quran.surahs`, 33–111 surahs each; Nufais 88: not 1 (shifted labels)
      or 2 (VBR)). `src/data/mp3quran.ts` builds ayah timings from the cuts, refuses a file whose size
      changed, and `UncheckedRange` for ayat touching a null cut → the editor (and gift player) switch to the
      default reciter with a toast; the picker hides a reciter for surahs/ayat it is not verified for
      (`covers()`, `mp3quranRange()`), new reels fall back by `reciterFor()`. Migration
      `20261017000000_mp3quran_reciters.sql` (`valid_reciter()`: 1001–1036). **Islam Sobhi** (id 1037,
      owner request "cant we make ayah times"): mp3quran.net has his recording but no ayah times, so we make
      them by forced alignment (`scripts/align-ayat.py`: CTC with the Quran-trained wav2vec2
      `rabah2026/wav2vec2-large-xlsr-53-arabic-quran-v_final`, Apache-2.0, run offline; our own text only
      reduced to letters; free audio allowed at both ends; with and without the isti'adha, the better path
      wins). Checked first on Alafasy's everyayah files (known boundaries): 86 of 86 in the right gap.
      `scripts/make-mp3quran-timings.py NAME FOLDER` then cuts at the quietest moment in each aligned gap
      and applies the verifier's rules (pause ≥ 12 dB under speech or null, ≤ 10 % null, pace) plus a
      confidence check (mean log-probability per ayah ≥ −1.5); `public/data/mp3quran/islam-sobhi.json`
      (`aligned: true`; `vbr: s` for a variable-bitrate file ≤ 4 min, decoded whole: `fileDuration`).
      55 surahs so far (45 and 65 removed: mp3quran redirects surahs it lacks — 37, 39, 40, 45, 65 — to Minshawi; `get()` and the app now refuse a redirected file); 2026-11-02: those five aligned from an archive.org upload (`islamsobhiquran`, commit 39742ab3; `url` per surah supported, archive.org's own redirect allowed), not him: the owner heard As-Saffat as Yasser Az-Zailai and `scripts/voice-check.py` (SpeechBrain ECAPA speaker
      embeddings, `align.yml` scan = find, only = voice) put 37/39/40/45 nearer other voices, so Islam Sobhi stays at 109 surahs
      (rule: a recording found by name is added only after the voice check and the owner's ear). **Yasser Az-Zailai** (id 1050,
      owner request 2026-11-03): no complete Quran exists; archive.org `YasserAl-Zailai` (45 files, all one voice by
      `voice-check.py zailai`) → 42 surahs aligned like Islam Sobhi (`public/data/mp3quran/ia-YasserAl-Zailai.json`, 1839 of 1892
      ayat with words; 49 has mixed bitrates, 3 is gone, 39 only partial elsewhere); archive.org checked from Chromium
      (`scripts/cors-check.cjs`, scan = cors: HEAD, Range 206, crossorigin audio plays); migration `20261103000000_zailai.sql`; still to do: surahs > 20 min (align in pieces), longer VBR files (byte offsets per
      ayah), and the 18 that failed (mostly ayat joined without a pause in Juz 'Amma; ayah 1 unclear in
      99–108). Migration `20261018000000_islam_sobhi.sql` (`valid_reciter()`: 1001–1037). **Word times for every reciter** (owner request
      2026-10-13, "all modes for all reciters"): the same aligner gives each word's time. `.github/workflows/align.yml`
      (manual; `scripts/align-plan.py`: the 37 reciters without QDC timings × 4 surah ranges, 18 jobs at a time on
      GitHub's free runners) runs `scripts/align-batch.py` and pushes raw results to the branch `align-results`
      (`align/{key}/{SSS}.json`: ayah + word spans, confidence, cuts, VBR seek table). `scripts/make-word-timings.py
      RESULTS` checks them and writes `public/data/words/{key}/{SSS}.json` (display-word times per ayah, only ayat
      that pass: heard clearly, every word timed in order, no word but the last > 3 s and no silence > 2.5 s
      inside the ayah — repetitions would stretch a word), the mp3quran cuts and `words: '…'` in `reciters.ts`.
      Checked against Quran.com's word times for Alafasy (same recording, 8 surahs): median 0.04 s, 90 % within
      0.17 s. App: `src/data/alignedWords.ts`; the build packs the surah files by juz (`scripts/pack-words.mjs` after `vite build`: `data/words/{key}/p{FFF}.json`, the surahs whose ayah 1 lies in one juz, `WORD_PACKS`; 2026-11-16, ~5,300 files instead of ~21,000 so the site stays under Cloudflare's 20,000; the dev server reads the surah files); mp3quran timings get `segments`; everyayah reels plan words per
      ayah file (`planClipReel(…, words)`); a reel is word-timed only when every ayah has words (rule 8).
      Aligner details: free audio (star) costs 1 nat a frame (stray audio before ayah 1 is no longer taken for
      it); what precedes ayah 1 (basmala / isti'adha) is heard by a read-back (`opening()`), not chosen by score;
      long files in 8-min windows (identical results); VBR files: `seek` table (byte offset of every 50th frame)
      → `decodeMp3Span(…, seek)` Range-fetches exactly (lag 0 against a whole-file decode in Chromium)
      Shipped 2026-10-29 (second run, `align2/`): 23 everyayah reciters with words for 6011–6232 ayat each (all
      114 surahs; Juhany 1006 left out: 902 ayat passed), mp3quran Nufais, Abkar, Al-Kurdi, Al-Jaleel, Baleela
      (3562–4750 ayat; more surahs verified by the aligned cuts). 2026-10-31: the rest of that run — Al-Dukhain, Al-Yamani, Al-Salimi, Al-Majed,
      Al-Asiri, Islam Sobhi, more of Baleela (3159–5596 ayat each, mostly surahs 1–~80: the 38–114 jobs hit
      the deadline). Rerun 2026-10-31: the mp3quran reciters now have words for 100–114 surahs each ; a last rerun of
      1–37 filled the gaps: each has words for 109–114 surahs, every surah it has a checked recording of). Without words: Juhany. Mujawwad (2026-11-02, owner: "don't tell me there is no way"): Abdul Basit Mujawwad aligned vs Quran.com's times for the same recording: median 0.07 s; Husary Mujawwad 1016 words for 6199 ayat (all 114), Minshawi Mujawwad 1017 6195 ayat (all 114). The Android build leaves `data/words` out
      of the APK; the app fetches a surah's file from the Pages site on first use (Cache Storage `words`)
      **Listen tab plays every reciter** (owner request 2026-10-29): `src/ui/player.ts` — Quran.com reciters as
      before; mp3quran ones stream their checked surah file (cuts as ayah times); everyayah ones play the per-ayah
      files from two alternating elements, the next started 40 ms before the current one ends (no gap); words lit
      from the aligned times (not in the 7 word-map ayat); a surah a reciter has no checked recording of plays in
      the default voice with a toast; the picker lists the reciters that cover the surah; a reel button in the bar
      opens the ayah being recited in the studio. **Natural joins** (owner, same day: "the echo is cut"): reels of
      per-ayah files are joined directly (`GAP` −0.04 s, crossfaded in `mixdown()`; was 0.25 s of silence), and
      where a piece meets added silence its echo fades out over the quiet after the last word (≤ 0.9 s, quadratic)
      and comes in over ≤ 0.12 s (`AudioPiece.fadeIn/fadeOut`); continuous pieces get no fade
      **One breath** (owner request 2026-11-02, "keep it as it is"): ayat a reciter joins without a pause are never cut
      apart. `breathJoins()` hears it in the reel's audio (no 0.18 s stretch 18 dB under the speech level before the next
      ayah; at the reel's end: still sounding where it was cut; word times cannot tell, Quran.com's last word runs on to
      the next ayah) → `ReelPlan.joins`: no pause or trim inside a breath, and a selection that ends inside one takes in
      the next ayah with a toast (once per range, `joinKept:` in sessionStorage, so taking it out again is kept).
      Checked on everyayah Minshawi Mujawwad 37:8–9
      **No added pause by default** (owner decision 2026-10-29): every mood and vibe has `pause: 0`; a look
      remembered from before loses its pause once (`pauseReset`); users add one under Audio → Pauses
      **Every ayah, every Bismillah** (owner request 2026-11-02, "no ayah skipped, a surah always starts with the
      Bismillah"): Listen starts a surah at the very start of its file; mp3quran cuts left null get a start from the
      alignment (`l` in `public/data/mp3quran/*.json`, `scripts/make-listen-starts.py`; reels may use them too); an
      ayah still without one plays from the previous ayah. `public/data/basmala.json` (`src/data/basmala.ts`): per
      recording the surahs whose file lacks the Bismillah (`missing`) → the reciter's own Bismillah is played first
      (everyayah 001001, a span of another surah, or for Quran.com files — which never have it — his Al-Fatiha's ayah
      1); `spans` light the Bismillah line in the mushaf (`.mp-basmala[data-s]`, position a = 0 to the mushaf only);
      `skip` passes spoken announcements (Al-Yamani 48–56); `first` = ayah 1's first word after the Bismillah.
      Made by `scripts/fix-openings.py` / `qdc-openings.py` on GitHub (`align.yml` scan = openings / qdc) and
      `scripts/merge-openings.py`. **Recordings**: a reciter's other recordings are chips under his name (Listen and
      studio pickers, `groupRecordings()`, `recording`); ids 1038–1049 (migration `20261102000000_more_recordings.sql`).
      `scripts/new-recordings.json`: 187 more mp3quran Hafs recordings, aligned in batches (`only = new:N`; a run
      restarts itself until every surah has a result, then checks the openings and starts the next batch). Owner
      decision 2026-11-09: add every new one, skip copies (same ayah lengths in Ya-Sin to ~20 ms). Batch 1: 53 added (ids
      1051–1103, migration `20261109000000_more_recordings_batch1.sql`), 7 copies left out. Batch 2: 59 added (ids 1104–1162, migration `20261116150000_more_recordings_batch2.sql`; a-rushdi-almusshaf-al-mo-lim = Ayman Sowaid 1023, left out); the copy check now compares the spoken span of each Ya-Sin ayah (everyayah: first word to last word of each file), another surah where Ya-Sin did not align. Batch 3 (stopped early by the owner 2026-11-16): 49 added (ids 1163–1211, migration `20261116200000_more_recordings_batch3.sql`; 19 with only the surahs aligned by then), 10 copies + Shuraim (same as the everyayah recording) left out. `scripts/reciter-health.py` (workflow Reciter health, by hand or on reciter changes) checks every recording's files, sizes, redirects, Quran.com timings, word files and Bismillah entries. Surah-finished card waits until the recitation leaves the surah
      **Listen anywhere** (owner request 2026-11-02): one player for the whole app (`sharedPlayer()` in
      `src/ui/player.ts`); the mushaf attaches to it (`attachPlayer()`: page tracking, lit words) and on any other
      screen (Me: claims, tasbih; surah list; drafts) the bar sits above the tab bar (`body.listening-away`) with
      a book button / the Listen tab back to the page being recited (`followAlong()`); the studio pauses it, the
      Kids space stops it. Reciter pickers have a search box (`reciterSearchBox()`, letters only) and every
      reciter a ▶ voice preview (mp3quran ones: the start of their first checked surah, `mp3quranSample()`)
      **Report a problem** (owner request 2026-11-02, "super easy for users to report every single thing at the time
      it happens"): player ⋯ → Report a problem (also Me → ⚙ → App), `src/ui/report.ts`: pick what went wrong (ayah
      doesn't start at its beginning, highlight off, ayah skipped, wrong voice, audio cuts, text, reel, app, other)
      + optional note; sent with the reciter, surah:ayah, word, ms in the recording, file, screen, build
      (`__BUILD__`), device type, install id → `send_report()` (migration `20261102100000_problem_reports.sql`,
      table `problem_reports`, no app read access, 20 a day per install; pgTAP `problem_reports.test.sql`);
      offline → kept (`reportQueue`) and sent when online. The player's reel / Night listening / Report sit under ⋯.
      **Timing audit** (owner report 2026-11-02: Alafasy 37:113–114 start at the second word, highlight sometimes
      off): `scripts/qdc-audit.py` (`align.yml` scan = audit) aligns every ayah of the Quran.com recordings on its
      own and writes the ones whose start or word times are off (`qdc-audit/{id}/{SSS}.json` on `align-results`); `scripts/make-qdc-fixes.py` turns them into `public/data/qdc-fix/{id}/{SSS}.json` (+ `index.json`), which
      `qdcSurah()` applies to Quran.com's timings everywhere (`applyFixes()`: heard start/end/words; an unclear ayah between
      two neighbours moved alike moves with them; the ayah before is cut / joined at the new start). Seeking itself was
      checked accurate on all 13 Quran.com recordings (`scripts/seek-check.*`, `align.yml` scan = seek), so a tap that
      plays from mid-ayah is always a timing error. First: Alafasy 19–38 (37:112–115 were 2.4 s late);
      2026-11-09 all 13 reciters (1 and 9 partly), checked on the audio by `scripts/qdc-fix-check.py` (`align.yml` scan =
      fixcheck: loudness contrast at both starts): where Quran.com starts late ours was right ~96 %, so those are applied
      for every reciter; earlier starts only for 1, 7, 9, 161; Shuraim (10) none (`EARLY_OK`, `SKIP`); 13,776 ayat
- [x] ~~Quick reel~~ — **removed by the owner on 2026-11-19** (Create opens the full studio instead; see "Studio fast
      and premium" below; Make a series moved to Layout). As built (owner request 2026-10-13): editor → Styles → **Quick reel** (opens by itself on a new
      reel), four steps: **Footage** (Sky, Sea, Rain, Mountains, Forest, Desert, Night, Light; remembered in
      localStorage `quickFootage`; 6 vertical Pixabay clips ≥ 5 s through the proxy, downloaded only when
      tapped, becomes the single scene) → **Style**: five **vibes** (`VIBES` in `src/engine/styles.ts`:
      Tahajjud, Fajr, After rain, Golden hour, Stillness — mood + scene + highlight + effect + pauses),
      the recommended one first with a line saying why ("Recommended for tonight: slow and quiet…"):
      `recommendVibe()` = the footage picked in this reel (Night → Tahajjud, Sky/Light → Fajr,
      Rain/Sea/Forest → After rain, Desert/Mountains → Golden hour), else the local hour (20–4 Tahajjud,
      4–8 Fajr, 16–20 Golden hour, else After rain); text mode from the reciter's pace (`pacedMode()`:
      > 1.7 words/s → Line, else Ayah). Applied by itself when the step opens and follows the footage until
      the user taps a vibe; the others and "More looks" (the 7 styles) are one tap away; footage kept.
      Never chosen from an ayah's meaning (no interpretation of the Quran) → **Text** (on screen: Ayah /
      Line / Half line / Words 1–3, timed modes only with word timings; translation synced / whole ayah /
      off; recited word Off or 12 colours; motion Fade, Rise, Ink reveal, Glow) → **Layout** (surah name +
      reference Top / Under the ayah / Bottom, Arabic name Show / Hide, size; the reference always stays)
      → **Finish** (Cinematic, Start on the first word, Ayah Studio mark Off / Small, Export). Footage: up
      to 4 clips, numbered in tap order (tap again to take one out), changing **with each ayah** or
      **evenly** (`quickSplit`). Text/Layout choices are kept when a vibe or style is tapped afterwards
      (`keepOwn()`; per device `quickOwn`). **Slow motion** (Off / Slow 0.75× / Very slow 0.5×; `project.slowmo`, per device
      pref `slowmo`, not in the look): background videos only, in `videoTime(…, speed)`; also Scenes → Slow
      motion. The recitation is never slowed.
      **Quran text size slider** (owner decision 2026-10-13: 52–92 px for a whole ayah on the 1080 px frame,
      Medium 80 = 70 %; `project.arSize`, per device pref `arSize`, not in the look — `textSize` follows the
      nearest S/M/L for gifts): Quick reel → Layout and Text → Size. The legible floor is now 52 px when the
      user picks it (else long text still shrinks to 64 px); bigger settings keep Medium's steps, so a long
      ayah is never smaller than at Medium
- [x] Studio love pass (owner request 2026-10-13): **⏮ back to the start** beside Play; **premiere** —
      the first Export of a version plays the whole reel full screen from the start with a bar (Keep
      editing / Export), unchanged since → Export goes straight on; **first reel** — the first reel on a
      device starts with the recommended vibe and plays as a premiere by itself (pref `studioSeen`);
      **polished sound** — `polishAudio()` (`src/data/audio.ts`): speech brought to ≈ −18 dBFS RMS (gain
      0.25–8×, peaks ≤ −1 dBFS), 30 ms fade in / 350 ms fade out, preview = export, nothing added (rule 3);
      **export page** while the video is made: a trust line ("Quran text exact … words synced to {reciter}"
      or "whole ayat … no timing guessed") and an editable **caption** (dedication, reference, the whole-ayah
      translation only when it fits whole (≤ 1400 chars; never cut), translator, reciter, background
      credits, #Quran #QuranRecitation #Surah #Reciter) + Copy; Android: a local notification "Your reel
      is ready" when it finishes in the background; **Make another like this** (result page: Next ayat /
      Choose other ayat; sessionStorage `reelKeepLook` → the new reel keeps the look and opens on Finish);
      **dedication** (`project.dedication` ≤ 60 chars, user text in the UI font on the closing card under
      the reference via `drawClosing`, turns the card on; Quick reel → Finish and Layout → Dedication);
      Quick reel → Style: **Try another** (a random other vibe + motion, own choices and footage kept;
      Previous goes back) and, with footage picked, vibe tiles show **their own clip** tinted by each
      vibe's grade
- [x] Tajweed colours (owner request 2026-10-13): `public/data/tajweed.json` by `scripts/fetch-tajweed.mjs`
      — Quran.com's tajweed markup (API v4 `quran/verses/uthmani_tajweed`, Uthmani encoding) moved onto our
      own KFGQPC words: both texts reduced to letters (marks dropped, ى/ی→ي, ٲ→ٰ, ٱ→ا), aligned per ayah
      (LCS; an ayah missing more than max(3, 3 %) letters would get no colours — all 6236 aligned), a rule on
      marks only colours the letter it sits on, a dagger alif colours its carrier. `src/engine/tajweed.ts`:
      9 legend groups (madd 6 / 4–5 / 2·4·6 / 2, ghunnah·ikhfa·idgham, iqlab, qalqalah, idgham without
      ghunnah, silent), `tajweedLines()`; `drawText` draws each coloured word again over its place, clipped to
      the range (measured with a ZWJ after the prefix so letters keep their joined forms) — colour only,
      never the text (rules 1, 7); the recited-word highlight stays on top. `project.tajweed` (per device
      pref `tajweed`, not in the look); Quick reel → Text and Text → Tajweed colours with a legend.
      `npm run check` verifies every range sits inside its word. (Second pass, 2026-10-13:) the studio preview's
      height is also capped by the width (`.studio .stage`), so full-screen play on tall phones no longer
      stretches it
- [x] Learning reels (owner request 2026-10-13): `project.learn` — Words mode, 1 word a step, the synced
      Quran.com word meaning drawn large under it (`frameStyle().learn`: text area split 50/50, meanings
      72 → 32 px). Only with word timings (rule 8); Quick reel → Text and Text → Learning reel
- [x] Series mode (owner request 2026-10-13): Quick reel → Finish → **Make a series**: "Up to ayah" (≤ 200
      ayat) + each part ~30/60/90 s → `planSeries()` (`src/engine/series.ts`, greedy, whole ayat only, ≤
      `MAX_AYAT`, lengths from the reciter's QDC timings, else ~0.55 s a word) → one draft per part with this
      reel's look, `project.series {part, of}` and the closing card on (this reel becomes part 1; ≤ 30 parts),
      then `#/drafts`. "Part k of N" on the intro/closing card, in the caption and in the drafts list
- [x] Formats (owner request 2026-10-13): `project.format` 9:16 (default) / 1:1 (1080×1080) / 16:9
      (1920×1080); per-device pref `format`, not in the look (gifts stay 9:16). `W`, `H`, `SAFE`, `TEXT_W` in
      `layout.ts` are live bindings set by `setFrame()`, which `frameLayout()` and `render()` call with the
      reel's format, so every layout and drawing follows it (text width capped at 1400 on 16:9). Export keeps
      the short side (1080 / 720). Quick reel → Layout and Layout → Format; the preview stage takes the
      format's shape. `npm run check` covers square and wide layouts
- [x] Start on the first word (owner request 2026-10-13, "only at the beginning of the reel"):
      `project.tightStart` (new reels on; per-device pref `tightStart`; drafts from before stay off):
      `pacing()` trims the first ayah's opening silence to the safe minimum (`trimLimits`: `MIN_LEAD`
      before the voice found by `voiceOnset()`); the pauses between ayat are untouched. Switch in Quick
      reel → Finish and Audio → Start on voice; trimming the start by hand turns it off. The editor now
      rearranges the audio whenever any piece moves (trims alone used to leave it unarranged)
- [x] Cinematic (owner request 2026-10-13, "premium, emotional"): `project.cinema` (new reels on;
      per-device pref `cinema`; not in the look, so gifts are unchanged), `src/engine/cinema.ts`, all pure
      in t: **breath** — the Arabic's halo swells with the reciter's loudness (`breathOf(audio)`: 50 Hz
      RMS, scaled to a full voice, smoothed both ways; set on `Timeline.breath` by the editor; light
      only, rule 7); **open/close** — the background rises out of black (1.4 s) and settles to 85 % black
      over the last 1.6 s, drawn under the text and the reference (rule 2); **drift** — the background
      scales 1 → 1.07 over the reel; **depth** — a 1/10-size copy of the background laid over it while
      an ayah is on screen. Switch in Quick reel → Finish and Scenes → Cinematic. **Watching** (the premiere before
      an export): the tools fade away (full-screen preview, transport hidden); a tap on the preview, Esc or
      the end pauses and brings them back. Play while editing stays in place, like CapCut (owner, 2026-10-29)
- [x] Own watermark, move by touch, faster studio (owner request 2026-10-28): **Layout → Watermark**
      (`src/ui/markPanel.ts`, `src/engine/mark.ts`): the small Ayah Studio mark on/off, the user's own
      mark — text (≤ 40 chars, UI font) or a logo (PNG/WebP/SVG/JPEG, scaled to ≤ 480 px, kept on this device
      in localStorage `markLogos`, `src/data/logos.ts`) — top left/right or bottom left/centre/right, size
      50–200 %, opacity 20–100 %, and **Remove all watermarks**. `project.mark` (per device pref `myMark`,
      not in the look, so gifts never carry it); `frameLayout()` keeps a strip for it at the top or the
      bottom, so it never covers the text, the reference, the credit or the Ayah Studio mark (rule 6;
      `npm run check`). Quick reel → Finish links to it. **Move** (`src/engine/motion.ts`,
      `src/ui/studioTouch.ts`): Move tool → Text / Background, or a tap on the preview; drag to move,
      pinch or the mouse wheel to scale. `project.motion {text?, bg?}`: one pose for the whole reel, or
      keyframes (Add keyframe at the playhead; later moves set the key at the playhead; previous/next;
      gold diamonds on the timeline ruler; eased with smoothstep). The renderer keeps the text block
      inside the text area and never below the legible minimum (52 px Arabic, 32 px translation) — moved
      and scaled only, never rotated (rule 7); the name + reference move with it when they sit below the
      ayah; the background is kept covering the frame (scale 1–3×). Speed: a paused preview on a video
      background no longer redraws every frame (`VideoLoop.prepare()` reports a changed picture; idle
      CPU ≈ 935 → 27 ms per 3 s in Chromium); the timeline draws its tracks into a cached layer three
      screens wide (playing, panning and scrubbing copy it; waveform via a max-pyramid); icons are parsed
      once and cloned; draft and reel-look syncing wait 20 s after the last studio edit
      Second pass (owner "yes", 2026-10-28): **5 tools** (Styles · Text · Audio · Scenes · Layout; Colours
      is one option with Ayah / Translation / Surah name tabs; Move text sits in Text, Move background in
      Scenes; a draft reopens on the last tool used, pref `lastTool`); a **scrubber** on top of every panel
      (look through the reel while adjusting); timeline for thumbs: 52 px tracks, 20 px grip handles,
      the playhead snaps to ayah starts (and word starts when zoomed in) with a light vibration, faint
      word marks on the audio; preview: **corner handles** resize, the safe area and centre line show while
      dragging (the text snaps to the centre); a tap never plays/pauses (owner: a tap means edit);
      **My styles** (Styles → "Save this look", ≤ 8, localStorage `myStyles`, applied with `applyLook()`);
      slow phones: while playing, the preview drops to 75 % then 50 % resolution when frames come
      ≥ 40 ms apart, sharp again when paused (export unchanged). Third pass (owner "yes"): the export decodes the next
      background frame while the current one encodes; `VideoLoop` copies only the last frame at or before
      t (60 fps clips skip a copy); Cinematic depth (`soften()`) enlarges its 1/10 copy to 1/4 smoothly
      before stretching it (max 5/255 pixel difference, about half the cost). Headless Chromium, 11.8 s
      reel on Mist: export 21.0 → ~14.5 s, playback ~40 → ~55 fps. Fourth pass (owner request 2026-10-28):
      a tap on the timeline selects the block (the playhead stays fixed in the middle since 2026-11-09);
      the logo: **Remove black** (`mark.knock`, `knockedLogo()`: alpha = brightest channel, colours
      divided by it, made once per logo), **drag on the preview** (`mark.x`, centre across the safe width;
      top/bottom from `pos`, so it stays in its strip and never covers the text, rule 6), **Show from /
      Until** (`mark.from` / `mark.to`, 0.3 s fades); **Audio → Ending**: `project.tail` 0–10 s
      (`TAIL_MAX`) after the recitation, before the closing card — silent (rule 3), background, reference
      and marks continue (`Pacing.tail`, `arrangeReel`)
- [x] No intro/end cards (owner decision 2026-10-29, "the user elongates the start and end"): the 3 s title
      card and closing reference card are gone; **Audio → Start & end**: `project.lead` (quiet before the
      first word) and `project.tail` (after the last word), 0–10 s each, silent (rule 3); also by dragging
      the first audio block (lead) or the end of the timeline (tail, white line + "end +x s"). The reference
      header stays on screen throughout (rule 2). Old drafts/looks: `dropCards()` turns an intro into ≥ 3 s
      lead and an outro into ≥ 3 s tail. Lines that need an ending (dedication, series "Part k of N",
      Kids keepsake, Ramadan recap, translation credit) are drawn over the ending (`hasEnding()`,
      `giveEnding()` makes the tail ≥ `OUTRO`)
- [x] Logo effects (owner request 2026-10-29): Layout → Watermark → **Comes in / Goes out**: None, Fade,
      Scale in, Zoom, Slide, each 0.2–3 s (`mark.fxIn/fxOut/lenIn/lenOut`, `markFx()`; without `from` / `to`
      an effect plays at the reel's start / end; picking one plays it). **Keyframes** (`mark.anim`, a
      motion `Track`: x across the safe width 0–1, size 30–100 % of Size): add/remove at the playhead,
      ‹ ›, Clear, "Size here"; dragging an animated mark sets a key; gold diamonds on the ruler while
      the panel is open. Everything is drawn clipped to the mark's strip and the safe width (rule 6);
      scaling grows from the side the mark sits against. Keyframes stay with the reel (not the device pref)
- [x] Cover frame + My styles pass (owner request 2026-10-29): Layout → **Cover** — "Use this frame" sets
      `project.cover` (reel seconds; Go to cover / Use the first frame); the export draws that frame first,
      embeds it as the MP4's cover art (Mediabunny `setMetadataTags`, `coverFront`; not in WebM) and the
      result page offers **Save cover image** (JPEG, for apps that ask for a cover). **My styles** now also
      keep Cinematic, Tajweed colours, the Arabic size and slow motion (`extra`), and can be renamed (✎)
- [x] Studio optimisation pass (owner request 2026-10-29, "optimise the whole studio"): every tool has at most
      six options, related settings share one panel. **Look**: Quick reel · Looks (tabs My styles / Styles /
      Mood) · Colours. **Text**: Mode (+ words per step, Learning reel) · Effect · Highlight · Tajweed · Size &
      place (slider, position, Move) · Translation (on/off, sync, font, which one). **Audio**: Reciter · Remove
      silences · Pauses (+ text between ayat) · Start & end (+ Start on voice) · Reset. **Scenes**: Add ·
      Change · Arrange (mode, snap, slow motion, Move) · Transition · Adjust · Touches. **Layout**: Format ·
      Names (surah name, reference, reciter name) · Watermark · Cover · Dedication. A selected scene: Split ·
      Length · Replace · Adjust (brightness −1…+1 and blur 0…1 for this scene, `Clip.b` / `Clip.blur`, plus
      the video controls) · Order · Delete. Look cards (styles, moods, vibes, grades) are smaller (5 a row).
      **Sliders** instead of steps (`project.amounts`, 0–1, reset by a mood or style): Darken (none → almost
      black; ⅓ = Normal; `darkK()`), grade strength, grain, vignette. **Touches** (`project.touches`, ≤ 4,
      `src/engine/touches.ts`, pure in t, animated tiles): Water (background seen through moving water, rows
      and columns shifted, before the scrim), Water light (caustics, light only, over the frame), Floating
      light, Bokeh, Glow, Light leak, Mist, Rain, Snow; plus Cinematic, Grain, Vignette. Nothing moves or
      bends the Quran text (rule 7)

- [x] Echo + nature sounds (owner request 2026-10-29): Audio → **Sound**, tabs **Echo** (`project.echo`,
      `addEcho()` in `src/data/audio.ts`: Off / Room / Hall / Masjid / Mountain + Amount, Space, Tail, Repeats
      sliders; the reciter's own voice only) and **Nature** (`project.ambience`, `src/data/ambience.ts`: Rain,
      Distant storm, Campfire, Waves, Wind, Stream, made from seeded noise — no files, preview = export;
      Volume slider: −44 … −28 dBFS RMS under a voice polished to ≈ −18, 1.5 s fades). Both in the look.
      The waveform and Cinematic breath follow the voice alone

- [x] Logo + landscape pass (owner request 2026-10-29): the user's logo is decoded when the editor opens
      (it used to load only with the Watermark panel or an export, so the preview often showed no logo and
      its effects seemed not to work); **Remove black** keeps the logo solid (`knockBlack()`: near-black
      pixels and darkish ones touching them or the border become clear, the anti-aliased rim is un-mixed
      from black; was alpha = brightness, which made dark parts see-through); the small **Ayah Studio mark**
      can be dragged along its line too (`project.wmX`; the mark nearest the finger is taken);
      **Frame: Fill / Show whole** (`Clip.whole`; Scenes → Arrange for all scenes, a scene's Adjust for one):
      landscape videos and photos shown complete over a soft copy of themselves that fills the frame
      (`containSoft()`: shrunk to 1/40 and stretched back, pure). Pixabay videos already include landscape

- [x] Studio fast and premium, first wave (owner request 2026-11-19; plan: Claude Doc "Ayah Studio: the fastest, most
      premium Studio (plan)"): **Create opens the full studio** (`openCreate()` in `src/ui/tabs.ts`: today's ayah, no sheet);
      a new reel gets a **starter nature clip** from Pixabay (`src/data/starter.ts`: a pool of 2 clips in My media,
      localStorage `starterClips` / `starterUsed`, filled 20 s after start on Wi-Fi or for people who made reels, a different
      FOOTAGE query each time; none ready → the look's scene, swapped when the download lands; the user's own uploads
      stay). Top bar: the reference (other ayat via `openAyahPicker(n, keepLook)`) and Drafts. Looks keep video footage.
      **Text layers** (`src/engine/textCache.ts`): each text block, the name + reference, the watermark and the recited
      word are drawn once into a sprite at the screen's pixel size with the shadow / halo baked in (LRU, ~10 MP); blur
      effects mix sharp and pre-blurred sprites. **GPU effects** (`src/engine/gpu.ts`, WebGL2, off with localStorage
      `gpuFx`=off): ripple and caustics shaders, separable blur for the blur transition and a scene's own blur
      (`blurred()` in `scenes.ts`; fallback canvas filter, else shrink-and-enlarge, so blurs show on iPhone Safari).
      Preview drops resolution while playing under ~45 fps (was 25). Bench: `bench/` + `node scripts/studio-bench.mjs
      [width] [cpuRate]` (dev server on 5199; ms per frame for every touch, text effect and transition; `ONLY=regex`,
      `GPUFX=off`, `SHOT=dir` writes one still per row for a GPU ⇄ Canvas 2D pixel comparison)
      Second wave (owner "yes to all" 2026-11-19): **instant studio** — `studioShell()` (dom.ts) shows the studio's frame
      the moment Create is tapped, then the stage shows the first scene's still under `studioLoader()` (motes of light
      gathering into the gold star, transform/opacity only) until the first frame is drawn (`.stage.loading`); the reel's
      fonts load alongside the text. **Finishing pass on the GPU** (`gpuFinish`, `Finisher` in render.ts): ripple, grade
      (source-over / soft-light / saturation), bloom (mip level 3), vignette, grain (overlay) , scrim and Cinematic's black
      in one shader with the W3C blend formulas (within 1–3/255 of Canvas 2D; used when a run has a costly layer or ≥ 4
      passes); water light samples the 2D version's tile. **Each phone picks**: the first play tries GPU and Canvas 2D in
      turn (≤ 40 frames / 1.5 s each) and keeps the smoother (`gpuPick`, localStorage, 30 days; `gpuState()`). Slow
      phones: the preview drops size after 5 frames under 12 fps, remembers it (`studioPlayScale`), steps back up when
      smooth, and at the smallest size plays a steady 30 fps (`cap30`). The GPU canvas only grows (no realloc per frame)

### Phase 1b — media
- [x] Upload own videos/images (gallery / file picker): Scenes → Add/Change → **My media** → "From
      device" (several files → several scenes). Images are downscaled to what the 9:16 frame + Ken
      Burns needs (JPEG); videos are checked for decodability (≤ 250 MB) and play without their sound
      (rule 3). Remove (✕) → scenes using it show a plain colour
- [x] Local media cache: `src/data/library.ts`, IndexedDB `ayah-studio`/`media` (blob + 9:16 thumb +
      credit), registered as backgrounds with ids `u:…` / `px:image:…` / `px:video:…`; persists across
      reloads and in the remembered look; `navigator.storage.persist()` requested
- [x] Pixabay browser (**Pixabay** tab: Videos/Photos, search + calm suggestions, More, "from Pixabay"
      link): `src/data/pixabay.ts` → Cloudflare Worker `proxy/pixabay-worker.js` (key as secret,
      24 h cache, safesearch, vertical photos, origin allow-list, `/file` relay for files without
      CORS). A picked item is downloaded into My media (no hotlinking). Up to 4 downloads run at once,
      each with its progress on its own card; they become scenes in the order tapped (when replacing
      a scene, the last one tapped is used)
- [x] Attribution: creator + page kept per Pixabay item; shown on tiles and on the export page
      ("Background by X on Pixabay" + Copy credits for the caption)
- [x] Owner: deployed the worker and set the repo variable `PIXABAY_PROXY` (steps in `proxy/README.md`)
- [x] Scale-up (owner request): the worker now also serves **Pexels** (secret `PEXELS_KEY`, optional;
      portrait photos/videos, 1080×1920 file picked), curated calm **collections** (`/sources`; the
      library opens on the first one), a people filter on tags/descriptions (rule 4), per-visitor limits
      (30 uncached searches, 20 file relays a minute; optional `RATE_LIMITER` binding) and a cap per
      library (Pixabay 90/min, Pexels 180/h). App: `src/data/stock.ts` (was `pixabay.ts`); tab
      **Free library** with a Pixabay/Pexels switch and "Try the other library" when one is busy; ids
      `pe:image:…` / `pe:video:…`; credits name the source
- [x] Owner: pasted the updated worker into Cloudflare (2026-10-08)
- [ ] `PEXELS_KEY`: Pexels had paused new API keys (2026-10-08); add it when they reopen — the app shows
      Pixabay only until then, no code change needed
- [ ] Before a public launch: ask Pixabay (and Pexels) for higher limits (`proxy/README.md`)
- [ ] Tested by the owner on their phone (upload from gallery, Pixabay pick, export)

### Speed pass (owner request 2026-10-28)
- [x] Launch: no encoder check at startup (it blocked ~1 s), the last page's font fetched before the
      layout (`lastPage` in localStorage), reflections read after the first page → reopen ~0.5 s at 4× CPU
      throttle (was ~2 s). Offline warm-up once per app version (`warmedUp`); QDC timings reused for 3 days
- [x] Caches: recitation audio ≤ 300 MB (least recently used first), SW page fonts ≤ 200, timings ≤ 120,
      Android font cache ≤ 200 (now: all pages in the APK); thumbnails as WebP (built-in, library, drafts)
- [x] Old-phone mode (`src/lite.ts`, `html.lite`: no paper grain / glass blur / launch sweep, studio
      preview starts at 75 %; Auto by memory ≤ 3 GB, ≤ 4 cores or Data Saver; Device check: Auto/On/Off)
- [x] Performance timings (`src/perf.ts`, this device only, Device check)
- [x] Speed guard (owner request 2026-10-31, front-end plan step 6): `scripts/check-size.mjs` (`npm run size`, run by
      pages.yml after the build) fails when the first-load JS + CSS (entry, its preloads, stylesheet; gzip) passes
      135 KB (122 KB now); `watchVitals()` in `src/perf.ts` records LCP and the slowest tap response (INP) when the
      page is hidden, shown in Device check. Measured (Chromium, 4× CPU): a year of journey data is 38 KB and
      streak + stats take ~10 ms, so it stays in localStorage; Me opens in ~350 ms (dev server)
- [x] Main pages speed check (owner request 2026-11-11, "optimize every main page, front and back"; report: Claude Doc
      "Ayah Studio: speed check of every main page"; production build, 4× CPU, 4G, 150 ms server). Fixed here: the
      character's head sway is a `transform` keyframe (`fg-sway-l`) and a hop scales the shadow with `scale` only
      (`actor.ts`): WAAPI on the same properties as a running CSS loop knocked that loop onto the main thread for good
      (Me and Learn 20 % busy while still → 0); a rare frame's glint is an HTML layer turned by CSS (`.rk-glint`,
      `glintLayer()` in `rankAvatars.ts`; the SVG `animateTransform` kept Ranks ~70 % busy) and the hero rays a
      `transform` (Ranks 85 % → 0). Ranks: the list no longer waits for the Friends strings; polling asks only for what
      is on screen (`refreshCached(live)`), every 8 s, slowing to 15 / 30 s while nothing changes; the same answer asked
      twice at once goes out once; the league's profiles come in one call (`rank_profiles`, kept 10 min). Server
      (migration `20261111500000_rank_speed.sql`, pgTAP `rank_speed.test.sql` 13): `rank_count()` keeps "of N players"
      for a minute (table `rank_counts`), `rank_global` by a measure keeps the week's top 100 a minute
      (`rank_measure_top`), `rank_board` by a measure adds up only its members. Left to their threads: Read (next page
      built during the slide), Learn (0.4 s block building the path); Studio was fixed in its thread (next item)
- [x] Studio opens faster (owner question 2026-11-11, "optimise every main page"): the encoder check
      (`capabilities()`, ~1 s of blocked page at 4× CPU) no longer runs when the studio opens — only at Export, and
      only until the first H.264 + AAC path is found (the Device check still asks everything, `capabilities(true)`);
      the path is remembered per browser version (localStorage `exportPath`, `knownPath()`). `voiceOnset()` measures
      only the 4.5 s it looks at; Cinematic's breath is measured once the studio is idle (`knownBreath()`, and before
      an export). Headless Chromium, 4× CPU: studio ready 1.0 s → ~0.4 s
- [x] Error reports (`src/errors.ts`, Sentry, lazy-loaded): on since 2026-11-16 (the owner's DSN, EU region, is the
      default in `errors.ts`; the repo variable `SENTRY_DSN` overrides it); privacy page → Other services → Crash reports
      **App closes on Android** (owner report 2026-11-24, "listening to Quran and suddenly it forced stop", nothing in
      Sentry): the browser SDK cannot see a native crash or the WebView renderer dying. `AppActivity` now handles a dead
      renderer (Capacitor left it unhandled, so Android closed the app): it notes why and rebuilds the page in place.
      `ExitsPlugin.java` keeps that note and, Android 11+, the system's own exit records (crash, native crash, ANR with the
      start of its trace, low memory, battery-manager kills while on screen or playing); `sendExits()` in `errors.ts`
      sends each once on the next start, never sampled (tag `exit`; error sampling moved into `beforeSend`).
      `PlaybackService` is no longer started again for every ayah: the running service updates its notification in
      place, and hide ends it safely even mid-start (a stop overtaking a start made Android close the app)
- [x] Whole-app speed pass (owner request 2026-11-19, "very, very fast … no matter the connection"; thread "Make the whole app
      fast"; report + offline-first plan: Claude Doc "Ayah Studio: fast everywhere, works offline"). **Bench**: `scripts/speed-bench.mjs
      [cpu] [runs]` (built `dist/`, `DIST=` another build; phone size, CPU ×6, outside hosts fail after 0.6 s or `HANG` ms; web cold
      start on slow 3G / 4G with gzip, app start / restart, tab switches Read → Learn → Ranks → Me twice: ms to ready, longest
      freeze, slow frames; `JSON=` writes the numbers), `speed-trace.mjs` (style / layout / paint / script of one switch, `VIA=` a
      return visit, `CSS=` injected), `speed-profile.mjs` (functions; unminified build `--minify false --outDir dist-prof`, `FN=`
      callers), `speed-idle.mjs` (main thread at rest per screen), `speed-scroll.mjs` (touch scrolling), `speed-res.mjs` (first-open
      downloads). **No request hangs**: `timedFetch()` in `src/net.ts` (fails at once offline, gives up after a limit, keeps a passed
      signal): the Supabase client's `global.fetch` (20 s, Storage 120 s), the Ranks / friends pulses at the edge, `/config`, word
      files from Cloudflare (10 s), popular / reel counter. Sentry loads 8 s after start at an idle moment (was with the first
      screen, ~140 KB), errors before it kept (≤ 5) and sent. `keptPageFonts()` (one pass over Cache Storage) replaces 604
      `caches.match` calls in the whole-mushaf download. `hijriDate()` (`src/data/hijri.ts`): one Umm al-Qura formatter, a result per
      local day (Ramadan, season, wardrobe, page tint). First-load budget 135 KB (134.3)
      **Instant tabs** (owner "Yes, both", 2026-11-19): `route()` in main.ts keeps the tab screen left (Me, Learn, Ranks roots)
      alive in #app as `.screen-kept` (`content-visibility: hidden`, listeners kept, cleanup held back, ≤ 10 min, dropped on an
      account change or the Kids space) and shows it again as it was (scroll place) with the event `screen-shown` (`screen-hidden`
      on leaving); Me and Learn are built ahead while idle (`prebuild()`, rendered once unseen as `.screen-warm`). Kept screens do
      nothing while hidden: Ranks polls / takes swipes only when shown, Me and the Learn path paint on show. 6× CPU: first tap on
      Learn 413 → 140 ms, returns 170–310 → 70–100 ms with no slow frame. **Offline Ranks**: kept answers carry their time
      (`keptAt()` / `keptSince()` / `profileAt()`), a quiet "Offline · 25 min ago" (`src/ui/updatedAgo.ts`, Intl.RelativeTimeFormat)
      on the league hero, the Friends tab and profiles; the kept league stays on screen offline (was "Could not load the ranks");
      **send later** (`src/together/outbox.ts`, localStorage `rankOutbox`, device-only): follow / unfollow, answering a friend ask,
      MashaAllah and challenge gestures done offline resolve at once and go in order when back (`rpc()` throws `Offline` on
      status 0; follow + unfollow offline cancel out; a refusal is dropped with a toast). Budget 136 KB (135.1)
      **First opens** (speed pass 3, owner "Yes for both"): the build writes each mushaf page on its own (`data/mushaf/p{N}.json`,
      ~1 KB with each segment's word position `st`; `mushafPages()` in vite.config.ts); index.html preloads it instead of the
      whole layout when the page is known and the reader draws it with `loadMushafPage()`, loading the rest once it is on
      screen (a swipe, the player or an intent waits for `whole()`); Read's first layout shows the page alone, its neighbours a
      frame later; Ranks is built ahead too (from what the phone kept, nothing asked or played until shown); Me repaints on
      return only what changed (or after a minute / a new day); Learn units off screen are skipped (`content-visibility: auto`).
      Kept screens are see-through (`opacity: 0`: Learn's own sky, a positioned box, painted over the screen shown). 6× CPU:
      web slow 3G 9.4 → 8.0 s, app start 1.0 → 0.74 s, reopen 1.0 → 0.42 s
      **Slow first visit + the pause after opening** (speed pass 4, owner "do the first one, the second one"): index.html also
      preloads `meta.json` and skips the Nunito preload when the app opens on a mushaf page (no interface text shows until a
      tap); the Bismillah picture is waited for only by a first page that shows it; pages wanted before the whole layout is in
      (neighbours, two away) come from their own page files (`loadMushafPage(p, into)`), the whole layout follows while idle
      ~1.2 s later and is read in one pass with numeric keys (~5× faster); the neighbours are fitted one per task, the next
      page first; Me / Learn / Ranks code is fetched one per quiet moment. `scripts/speed-waterfall.mjs` (H2=1: HTTP/2 like the
      real hosts) lists the downloads before the first page. 6× CPU: web slow 3G 8.0 → 6.6 s (HTTP/2 6.9 → 5.8 s), 4G 2.6 →
      2.3 s; longest pause in the 3 s after the page shows ~150 → ~55 ms
      **The first page before the code** (speed pass 5, owner "First faster web open"): index.html fetches the page file itself
      (`window.__page`, taken once by `loadMushafPage()`) and an inline script at the top of `<body>` (it runs once the stylesheet
      is in) draws that page as `main#prepaint` (z-index 3) with the reader's own elements, classes and fit (empty page-number row
      while fitting, as the reader does), waiting for the page font, the surah-name fonts and the Bismillah picture
      (`window.__bsvg`, reused by `bismillah()`). The reader removes it in the frame its own page is fitted (`attach()` in
      mushaf.ts); other routes and errors remove it in `route()`; `replaceScreens()` keeps it. Pixel-identical (checked on pages
      1, 2, 50 dark, 77, 300). The head script also applies the theme colours (`bootLook` in localStorage: theme css + id + Ramadan's
      last ten, device-only; `saveBootLook()` in theme.ts), the time-of-day tint (`timeTint()`'s formula), old-phone mode and big
      text before the code, so nothing changes colour at the hand-over; the reader takes its page font too (`window.__pageFont`).
      Only on a first web visit (`__page.first`: no service worker in control, not the Android / iPhone app; there the code is on
      the device and drawing the page twice only cost time). **Code after the page** (`codeAfterPage()` in vite.config.ts):
      on such a visit the entry script and its modulepreloads wait in `<template id="app-code">` until the page file and
      font are in (≤ 2.5 s), so they get the whole connection. Taps do nothing until the reader takes over. Benches report
      "page shown" (prepaint or reader) and "reader ready". 6× CPU, slow 3G HTTP/2: page shown 5.8 → 2.6 s, reader ready
      5.8 → 6.3 s
      **Lighter first load** (owner approval 2026-11-24): the player and everything it brings (reciter list, timings,
      downloads) load with the first play (`src/ui/playerHub.ts` holds what the mushaf, tab bar and router need: attach,
      active, follow along, quiet; `loadPlayer()`); the surah list (`#/`, `#/search`, route preloads), Popular this week,
      the Me tab's dot (claims + goals, while idle) and Copy load when wanted. First load 137.0 → 106.2 KB (budget 115);
      6× CPU: slow 3G reader ready 7.2 → 6.2 s, app reopen ~0.65 → 0.5 s. The unused "Joining your league" design is gone
      **Guest profile + smoother moments** (owner 2026-11-30): a guest's Me tab is the real profile page (`mountGuestProfile()`
      in friends.ts: character, level, streak, pages, badges, room from this phone, 0 followers, a sign-in card), not the streak
      card. Your own profile is built ahead, hidden (`prepareMyProfile()`), and opened with `show()`, not `showModal()` (that
      made the whole app inert and restyled ~1,600 elements each way): 12× CPU, tap on the character → page ~1.4 → ~0.35 s.
      Full-screen moments cover the page behind at once (`coverPage`, event `page-uncovered`): the league welcome, the first
      screen; the mushaf's neighbour fitting and Ranks' scroll to your row wait until uncovered; the web warm-up waits for a quiet
      moment. The app's opening: `Launch.ready()` answers once the native opening has left the screen (AppActivity /
      AyahBridgeViewController), so the start-up work after it never competes with the character playing. "What others see"
      switches read clearly on (filled, tick) or off (outline, struck through). Bench: `node scripts/guest-bench.mjs [cpu]`

### Scale readiness (owner request 2026-10-31: "ready to hold 100,000 users at once", free plans for now)
Plan: Claude Doc "Ayah Studio: ready for 100,000 users at once" (hosting → Cloudflare Pages + R2, Supabase
Pro and a load test come later, when the owner decides to pay).
- [x] Edge proxy (`proxy/pixabay-worker.js`): searches cached per data center and worldwide (KV `STOCK_KV`),
      collections + Quick reel footage built daily (Cron Trigger), one worldwide call budget per library
      (Durable Object `Budget`; `PIXABAY_PER_MIN` / `PEXELS_PER_HOUR`), fair limits per app install (`i`,
      = sync's `deviceId`) and 10× looser per address; `/popular` (cached 10 min) and `POST /reel` (rate-limited)
      in front of Supabase; `/config` remote switches from the variable `FLAGS` (`stock`, `popular`,
      `mushafDownload`, `syncMinutes`). Deployed by `.github/workflows/proxy.yml` (secrets
      `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`); all optional bindings, works on the free plan
- [x] App: `src/net.ts` (`EDGE`, `installId()`, `jitter()`, `remoteConfig()` kept 1 h); library pages kept on the
      phone 24 h (localStorage `stockPages`, 16); popular + reel counter through the proxy; sync after a return
      at most every `syncMinutes` (1) with a random delay, 30 s → 15 min back-off after failures; the whole-mushaf
      download starts 4 s–3 min after launch and rests 5–15 min when pages fail; Sentry samples 25 % of errors
      (`VITE_SENTRY_RATE`)
- [x] Reel counter split into 16 shards (`20261031000000_scale_reel_counts.sql`, pgTAP `scale_reel_counts.test.sql`)
- [ ] Owner: Cloudflare API token + account id as repo secrets, run "Deploy edge proxy"; `SENTRY_DSN`
- [ ] Later (paid / bigger steps): Workers Paid, Cloudflare Pages + R2 hosting (+ domain), Supabase Pro, k6 load test
- [x] Launch test on staging (owner "Yes", 2026-11-14): `.github/workflows/launchtest.yml` (manual; `scripts/launchtest/`): a
      second free Supabase project (variable `STAGING_REF`, secrets `STAGING_DB_PASSWORD`, `STAGING_ACCESS_TOKEN`; refuses the
      live ref) gets every migration and 10,000 seeded players, then 4 k6 runners ramp virtual players through whole journeys
      (files from Cloudflare, sign-in / signed tokens, sync, Ranks, friends, rival, Learn, shop, polling; the proxy's pulses),
      capped in bytes pulled (egress is shared with live); a `watch` job logs the database every 10 s; report table per call.
      First result: the free plan's small server stalls at ~700 players open at once (~40–70 calls/s): requests time out
      in front of an idle database (11 PostgREST connections, ≤ 8 active, no lock waits) and a second seed ran 17× slower,
      i.e. the shared CPU's burst credits run out. The code itself does ~2,500 calls/s at 16 ms on a 4-core runner (load.yml),
      so 10,000 at once needs Supabase Pro with dedicated compute (owner decides)
- [x] Busy alert (owner "Sure", 2026-11-14): `.github/workflows/busy.yml` every 10 min counts people at once on the live app
      (signed-in accounts that reported to Ranks, were reading / listening or synced in the last 5 min) and database calls a
      second (pg_stat_statements, 60 s apart); at 500 an issue "Busy: …" (label `busy`) is assigned to the owner, closed again
      under 400. Signed-out people are not counted
- [x] Free plan limits watch (owner request 2026-11-16, "notice me when the numbers are close to the limit"):
      `.github/workflows/limits.yml` every hour reads the Supabase database (500 MB), stored files (1 GB), connections
      (`max_connections`), egress this month (5 GB; Management API usage endpoint, when it answers) and Cloudflare Workers
      requests today (100,000, GraphQL analytics with the proxy's token); one issue per limit (label `limit`, assigned to
      the owner) at 70 %, a mention at 90 %, closed under 60 %. `scale` input multiplies readings for a test. Egress is
      estimated from the last 24 h of gateway logs (`edge_logs` × days in the month) and needs a token with "Analytics logs:
      read" as the secret `SUPABASE_LOGS_TOKEN` (the deploy token lacks it; first run 2026-11-16: database 15.6 MB, files 0,
      15 of 60 connections, 101 Workers requests)

- [ ] Private repo at $0 (owner request 2026-11-16, "make it private but with no downtime"; rules: no GitHub run and no
      merge without his OK): the web app's address moves to Cloudflare, `https://ayah-studio.brandlift-888.workers.dev/`
      (static worker `ayah-studio`, the same build as `ayah-studio-files`, deployed by pages.yml's `cloudflare` job, which
      also adds the address to Supabase Auth's redirect allow-list); `PUBLIC_URL`, og tags, privacy link, proxy
      `ALLOWED_ORIGINS` follow it. GitHub Pages deploys only while the repo is public. busy.yml + limits.yml move to the
      Cloudflare Worker `ayah-studio-watch` (`watch/`, crons every 10 min + hourly, Supabase Management API SQL, issues via
      the secret `ALERTS_GITHUB_TOKEN`; `.github/workflows/watch.yml`, manual). Every workflow is manual only
      (`workflow_dispatch`; no push / PR / schedule; ask the owner before any run — after a merge: supabase.yml when migrations
      changed, then pages.yml to deploy the site (its first job stops when a migration is not live yet), proxy.yml when `proxy/`
      changed); busy.yml, limits.yml and uptime.yml are gone (Sentry uptime monitors replace uptime.yml). Exceptions: checks.yml runs by itself on pull requests into main / native-stage and pushes to main
      (owner 2026-12-22; Dependabot security updates only, `.github/dependabot.yml`), and
      backup.yml, nightly again at 01:15 UTC (owner OK 2026-11-24, ~3 min a night). Still to do: the owner flips the repo

### Optimization review (owner request 2026-11-13, thread "Find what to optimize in the app")
- [x] Web first open: mushaf.json preloaded in index.html, start-up extras after the first screen, studio strings
      (`src/i18n/enStudio.ts`) and reflections lazy, sw.js network wait 0.8 s, warm-up of the studio only on Wi-Fi
      or once used (`studioUsed`), web manifest (#234)
- [x] Journey writes batched (1 s, flushed on hide); `listenWhile()`/`sweepListeners()` stop listeners piling up;
      back closes the top sheet (`src/ui/backCloses.ts`); player resumes after a stall; export keeps the screen
      awake and streams to an OPFS file (`fastStart: 'reserve'`) (#236)
- [x] `tidy_db()` nightly via pg_cron (`20261113000000_nightly_tidy.sql`, pgTAP `tidy.test.sql`);
      `navigator.storage.persist()` once there is progress; translation default from the phone's languages;
      og: preview (`public/og.jpg`); reader text size (`readerText`); Learn row at 320 px (#237)
- [x] PR checks (`.github/workflows/checks.yml`): `scripts/check-quran.mjs` (6236 ayat, 604 pages, pinned sha256 in
      `scripts/quran-checksums.json`; `--write` after a reviewed text update) and `scripts/smoke.mjs` (main screens,
      English + Arabic, no page errors / raw keys / sideways scroll)
- [ ] Owner: release build (AAB, minified, fonts as asset pack, update check) for Play Store; `SENTRY_DSN`
- [x] Launch ops (owner, guidelines audit 2026-12-22): **funnels** — onboarding steps (`ev:ob-{screen}`, `ev:ob-finish`),
      first screen (`ev:fs-start`, `ev:fs-signin`) and exact `age:7` / `age:30` in the usage counts; views `usage_funnel`
      (first day in order) and `usage_retention` (day 1 / 7 / 30 return rates; migration `20261222100000_usage_funnels.sql`,
      pgTAP `usage_funnels.test.sql`); the watch worker posts them each Saturday as an issue "Week report" (label `report`).
      **Uptime** back in the watch worker's 10-minute run (web app, files, proxy, Supabase Auth; issue "Down: …", label `down`).
      **Staged rollout**: release.yml can send the bundle to a Play track (`track`, `rollout` 10/25/50/100, secret
      `PLAY_SERVICE_ACCOUNT_JSON`; `scripts/play-release.mjs`), `.github/workflows/play-rollout.yml` raises / finishes / halts it;
      steps and checks in `docs/play-release.md`
- [x] Harakat clip audio out of the database into Storage: new clips are files `{user}/{random}.pcm` in the private
      bucket `harakat-clips` (`src/cloud/clipFiles.ts`, `harakat_clip_add_file`; own folder only, teachers read all;
      files removed with Forget my clips and account deletion); older clips keep their `audio` and still play
      (migration `20261113100000_harakat_clips_storage.sql`, pgTAP 29)
- [x] Round 2 (owner "yes all 7", 2026-11-13, PR #258): rivals paired by a job every 5 min (`rank_pair_duels()`, one pass by
      clock band, league, 14-day average; a waiter meets the next to wait), Ranks polls a pulse (`rank_pulse`, one md5) and
      refreshes only on change, Hall of fame cached 10 min, per-surah SuraNames fonts (`public/fonts/suras/`,
      `scripts/make-sura-fonts.py`, 1.3 KB each), the page font + Me / Learn chunks preloaded per route (`routePreloads()` in
      `vite.config.ts`), the recitation code out of first load (122 KB). Migration `20261113300000_rank_scale.sql`, pgTAP 15
- [x] Daily database backup (`.github/workflows/backup.yml`, `scripts/db-backup.sh`): public + auth dumped at 01:15 UTC,
      encrypted with the database password, restored into an empty Postgres 17 and checked row for row, kept 30 days as an
      artifact; a failure opens an issue. Uptime (`.github/workflows/uptime.yml`, every 10 min): Pages, Auth, database, edge
      proxy → an issue "Down: …" assigned to the owner, closed when back. Restore steps: `docs/backup.md`
- [x] Anonymous usage counts (`src/usage.ts`): each day a phone sends a list of words once each (screens `v:…`, actions
      `ev:…`, `age:…` since install, `p:`, `l:`, first day again under `d0:`), no id; `usage_add()` adds 1 per word
      (migration `20261113400000_usage_counts.sql`, pgTAP `usage_counts.test.sql`); owner reads the views `usage_by_day` and
      `usage_first_day` in the Supabase SQL editor; off in the Kids space and with Me → ⚙ → App → Anonymous usage counts
- [x] Round 3 (owner "Yes", 2026-11-14): minutes listened go to Ranks at most once a minute (other progress within seconds;
      everything at once when the app is left or Ranks opens), "reading now" every 2 min (dot kept 4 min); the backup also
      packs the Storage voice clips (`files.tar.enc`) and uses its own secret `BACKUP_KEY` (owner adds it; until then the
      database password, `key.txt` says which); `usage_add` takes no new words once a day has 3000; `tidy_db()` also removes
      friends' news > 30 days, challenges started > 90 days ago or never accepted in 30, duels > 8 weeks, gifts opened > a year
      (migration `20261114300000_round3_lighter.sql`, pgTAP `round3_lighter.test.sql` 12)
- [x] Round 4 (owner "yes, as long as quality stays", 2026-11-14): voice-clip uploads count the files in Storage (40 a day each,
      3000 a day in all; `harakat_can_upload`); friend streaks stored per pair up to 3 days ago (`rank_friend_streaks`,
      `rank_streak_to()`; the same numbers as before) so `tidy_db()` keeps `rank_days` to 400 days (totals live in
      `rank_players` / `rank_weeks`; every pair's streak stored and earned invites marked `ready` first); the nightly backup
      checks space (an issue "Space: …" past 400 of 500 MB database / 800 MB of 1 GB files). **Play build**: mushaf pages
      4–604 are the fast-follow asset pack `qcf_fonts` (`android/qcf_fonts`, `FontPackPlugin.java`, `scripts/font-pack.sh`,
      `FONT_PACK=1` / `VITE_FONT_PACK=1` in release.yml; android.yml builds and checks it on every change), pages 1–3 stay in
      the app; until the pack is in, a page waits on a "Preparing your mushaf" card (`src/ui/mushafPrep.ts`, progress, Wi-Fi →
      "Download on mobile data") while that page alone comes from the site (`src/data/fontPack.ts`); test APKs keep every font
      (migration `20261114400000_round4_storage_streaks.sql`, pgTAP `round4.test.sql` 16)
- [x] Round 5 (owner "yes to all 3", 2026-11-14): the mushaf page fonts and word timings come from Cloudflare (worker
      `ayah-studio-files`, static assets only: free, no bandwidth limit; `files/`, deployed by `.github/workflows/files.yml`
      with the proxy's Cloudflare secrets), so GitHub Pages' ~100 GB a month is never reached; `FILES` in `src/net.ts` (beside
      the proxy's workers.dev address, or `VITE_FILES_URL`), used by the service worker (`sw.js?files=…`: fetched there, kept
      under the site's own address, the site when Cloudflare fails), the Play pack's site fallback and the app's word files.
      The nightly backup lists the slowest database calls (`pg_stat_statements`) and opens an issue "Slow: …" for one over
      300 ms on average. Ranks' fingerprint in two parts: `rank_my_pulse(d)` (own row + league id, about once a minute and after
      each report) and `rank_league_pulse(lg, d)` through the proxy (`GET /lp`, kept 8 s per league, switch `leaguePulse`), so
      a league watching costs ~1 read every 8 s instead of one per player; any failure falls back to `rank_pulse`
      (migration `20261114500000_round5_league_pulse.sql`, pgTAP `round5.test.sql` 10)
- [x] Round 6 (owner "Yes all 3", 2026-11-14): **the whole web app from Cloudflare** — pages.yml deploys the same build to
      the `ayah-studio-files` worker (job `cloudflare`; files.yml is gone) with `version.json` (data version + build); the
      service worker takes the built code, data, fonts and backgrounds from there (`fromEdge()` in `public/sw.js`; a file
      asked for by version only when Cloudflare holds that version; the site when Cloudflare fails or lacks it); only the
      page and sw.js come from GitHub Pages, which stays the address (sign-in, links and what phones keep are unchanged).
      **Load test** (`.github/workflows/loadtest.yml`, `scripts/loadtest/`): a local copy seeded with 10,000 players the
      way the app makes them, every call at scale sent by 40 at once and all mixed; table in the run summary; over the
      budget (150 ms average) fails a database PR and opens an issue "Load: …" on the weekly run. **Friends and rival at the
      edge**: `rank_my_social(d)` (my own part + public friend / rival ids, about once a minute) and `rank_player_pulse(pids,
      d)` through the proxy (`GET /pp`, each player kept 8 s; private players 'x', followed through my own part); Ranks →
      Friends, the MashaAllah toast, friend-streak moments and the duel page (now live, every 10 s) ask in full only when it
      changed or once a minute (`socialPulse()`, switch `friendPulse`); the first load test found friends' news at ~360 ms, now read from the friends' own milestones (migration `20261114600000_round6_social_pulse.sql`,
      pgTAP `round6.test.sql` 14)

### Phase 1c — app packaging
Capacitor Android build + Tauri Windows build (GitHub Actions; APK/installer as artifacts);
save to gallery / share sheet; offline audio cache; settings.
- [x] Offline use on the web build (owner request, early): service worker `public/sw.js` (registered
      by `src/offline.ts` in production over http(s)): the page network-first (4 s, then the cached
      copy), hashed `assets/` cache-first (newest 80 kept), `data/` (versioned; older versions dropped),
      `fonts/` (QCF mushaf pages as visited), `backgrounds/` cache-first, Range requests for our own
      files answered from the cached whole file (background videos), QDC timings network-first.
      After the worker takes control, the data, fonts, editor and default backgrounds are loaded once
      in the background. Recitation audio: `src/data/audioCache.ts` keeps the exact MP3 byte ranges
      (and whole everyayah/VBR files) each reel downloaded in IndexedDB `audio` (newest 150), so reels
      opened before work offline. Shared DB module `src/data/db.ts` (version 4: media, drafts, audio, reflections,
      timings)
- [x] Android app (Capacitor 8): `capacitor.config.ts` (`com.brandyco.ayahstudio`, webDir `dist`,
      origin https://localhost), `android/` committed (copied web assets are git-ignored; `npx cap sync
      android` after `npm run build`). `.github/workflows/android.yml` (push to main, PRs, manual) builds
      the debug APK → artifact **ayah-studio-apk** (debug-signed, for sideloading; Play signing later).
      App icon + splash: see "Logo" below
- [x] Logo (owner pick "E", 2026-10-31; was the "sound a" of 2026-10-08): a soft light inside the
      end-of-ayah rosette (two rounded squares, one turned 45°, thin teal `#3dd1ad` line, fine ring inside,
      white core) on a deep night-green tile (`#040c09` → `#0b2019`); themed icon = the same in one colour.
      The emerald → teal gradient (`#05573d` → `#22b3a0`) stays the brand gradient. The gradient is a brand
      moment only (icon, launch screen, the name, later Export / "Turn into reel" / selected chips /
      progress bars) — never on the mushaf page, the Arabic text, the reel or big backgrounds behind
      text. `scripts/make-icons.py` (Pillow + headless Chromium) writes `resources/` (SVG sources, 1024 px
      icon, splash), `public/icon.svg` + `icon-180.png` (favicon, linked in `index.html`) and the Android
      launcher icons (legacy, round, adaptive gradient background + foreground, Android 13 monochrome)
      and splash PNGs (dark `#07130f` + teal glow + icon + "ayah studio" in the gradient); Android 12+
      shows the launcher icon on `@color/splash_background`
- [x] App colours follow the logo (`src/styles.css` tokens): `--accent` `#0a6e55` (light) / `#3dd1ad`
      (dark); dark theme background `#07130f` (= the splash), studio `#070c0a`; `--brand-fill`
      (`#05573d` → `#0f8273`, deeper than the icon's teal so white text stays ≥ 4.5:1), `--brand-bar`,
      `--brand-text`, `--brand-glow`. Used only by `.brand-name` (app name), `.primary.brand-btn` (Export,
      "Turn into reel"), studio `.chip.on` / `.tab.on`, export + download bars and the empty Drafts glow;
      `theme-color` per colour scheme. The mushaf keeps its own `--paper` / `--ink`
- [x] Theme colours (owner request 2026-10-28): ☰ → Theme colours — 12 brand gradients with a neon glow
      (`src/ui/theme.ts`: Emerald (default), Aurora, Ultraviolet, Synthwave, Neon Sunset, Deep Ocean,
      Royal Gold, Rose Quartz, Cyber Lime, Nebula, Arctic Ice, Ember). Each sets the brand tokens, the
      accent, a `--brand-shadow` glow and a night background tinted to its hue (dark mode + studio);
      deep `fill` stops keep white text ≥ 4.5:1. Synced pref `brandTheme` (fix 2026-11-02: each synced pref is its own
      `user_docs` row `setting/pref:{key}`, so another device writing its reading place can no longer put back an old
      theme; a device holding a newer choice than a pulled row sends it again; the old `prefs` row is still written). Same limits as the logo
      gradient: never on the mushaf page, the Arabic text or the reel; the Kids space keeps its palette
      Fix 2026-11-26 (owner: "themes not really working"): the theme's style sits before styles.css (boot script), so a plain
      `:root` lost and every theme showed emerald's accent and buttons; its selectors are now `:root[data-theme]`. Following
      the theme too: Me's prayer line, Next up, Today's ayah (My ayah stays violet); the Me flame redraws on `theme-changed`.
      Fixed on purpose: goal colours, freeze blue, tab place colours, rarities / metals, up / down signals, Light gold, XP violet
      Calmer pass (owner, 2026-10-31: "calmer, but keep some glow"): night surfaces near-neutral grey with a
      hint of the hue (`night()`: bg 6 %, cards 10.5 %), emerald too; one hero action per screen in the deep
      gradient with white text (`--rw-hero`: "Every goal met" banner, Alhamdulillah) and a soft low glow;
      goal Claim pills, ticks and the tip button tonal (accent tint + accent text, no glow); the Claim
      shine plays once; the streak keeps a softer glow
      **Character app icon** (owner decision 2026-11-13, "B"): the launcher icon is the builder character cheering inside
      the white ayah marker with the Light star, on a sunset gradient (default theme); every theme has the same icon on its
      own gradient; `scripts/make-character-icons.py` (figures from `src/ui/figure.ts`, WebP adaptive layers, one
      monochrome, `public/icons/theme-{id}.webp` = the web tab icon) replaces the theme part of `make-icons.py`, which now
      makes only the logo and splash. **Ten unlockable tiers** (Crystal, Molten gold, Emerald garden, Ocean pearl, Aurora,
      Nebula, Liquid starlight, Prism, Cosmic gate, Pure light; ids in `src/data/iconTiers.ts`) won by XP level 5…50 or
      sooner by badges / Ranks weeks (`RULES` in `src/ui/appIcons.ts`), replacing Sapphire / Gold / Celestial (old picks
      move to garden / borealis / prism; their aliases stay in the manifest showing those tiers)
      **App icon follows the theme** (owner request 2026-11-02): one launcher icon per theme (the same light in the
      ayah marker: night tile tinted to the theme's hue, marker + glow in its night accent, inner ring its deep colour; `scripts/make-icons.py --themes` reads `theme.ts` and writes the vector
      backgrounds `drawable/ic_bg_{id}.xml`, adaptive `ic_launcher_{id}` + `_round`, 192 px PNGs for Android 7 and
      the manifest's activity-aliases). The real activity is `AppActivity`; the launcher entries are aliases
      (`.MainActivity` = Emerald, so old home-screen icons keep working; `.Icon{Id}`), exactly one enabled.
      `AppIconPlugin` stores the choice and `AppIcons.apply()` switches when the app leaves the screen (`onStop`).
      Web: the tab icon is drawn in the theme's colours (`setFavicon()`). Splash and notification icons stay Emerald
- [x] Export in the app (`src/native.ts`, used when `Capacitor.isNativePlatform()`): Save writes the
      MP4 in 3 MB base64 chunks (`writeFile` + `appendFile`) to `Movies/Ayah Studio` (fallbacks
      `Documents/Ayah Studio`, then the app's own folder; a toast says where), then our native
      `MediaScanPlugin.java` adds it to the gallery. Share = `@capacitor/share` with the saved file's URI
      (saves first if needed). Storage permission only asked on Android ≤ 10 (manifest: maxSdkVersion)
- [x] Background export in the app (owner request 2026-10-28): `ExportService.java` (foreground service,
      type `dataSync`, partial wake lock ≤ 60 min, silent progress notification with Cancel) +
      `ExportServicePlugin.java`, started by `exportGuard()` (`src/native.ts`) for the whole export; the
      WebView renderer stays important while hidden (`setRendererPriorityPolicy`). The video is still made
      by the web code; the service only keeps the app running when the user leaves it or the screen goes off
      **Removed on Android 2026-12-08** (owner, "like CapCut"; Play's FOREGROUND_SERVICE_DATA_SYNC declaration needed a video):
      no ExportService / dataSync permission; the export page says "Stay on this screen" (`ed.stayOpen`), `exportGuard()` does
      nothing there, so leaving the app stops an export and reciter downloads pause until the app is back. iPhone unchanged
- [x] Offline in the app: no service worker inside Capacitor (the app files are local); QDC timings
      kept in IndexedDB `timings` (network first, newest 60) by `src/data/qdc.ts`; audio as on the web
- [ ] Android app tested by the owner on their phone (not verifiable in the cloud container: no
      Android SDK/device; only the CI build is checked)
- [x] iPhone app (owner request 2026-11-16, thread "Build the iPhone app"; **docs/ios.md**): `ios/` (Capacitor 8, SPM,
      iPhone only, iOS 16.4+), built and started on a simulator by `.github/workflows/ios.yml` on every change, uploaded to
      TestFlight from main once the owner's App Store Connect secrets exist. Swift plugins with the Android names
      (`AppIcon` alternate icons for themes + tiers, `MediaScan` → Photos, `ExportService`, `Speech` → SFSpeechRecognizer,
      `Haptic` → `navigator.vibrate`); Sign in with Apple (`signIn('apple')`, guideline 4.8), Google there with
      `GOOGLE_IOS_CLIENT_ID`; Android-only parts check `hasPlugin()` (`src/native.ts`): widgets + lock-screen line hidden
      on the iPhone (except the ayah widgets, 2026-11-24). New native-only features: guard with `hasPlugin('Name')`, not `isNative()`
      Review fixes (2026-11-30, rejection 2.5.4 + Follow my voice closing the app): AppDelegate activates the `.playback`
      session (again after an interruption), the player sets `navigator.audioSession.type = 'playback'`; `SpeechPlugin.swift`
      makes a new `AVAudioEngine` per utterance after the session is in record mode and refuses an empty input format (error 3)
- [ ] iPhone: owner's Apple account steps (docs/ios.md), TestFlight test on the phone, App Store listing; the other widgets in WidgetKit
- [x] Shared links open the app (owner request 2026-11-23): every shared link (`shareableLink()` in `src/native.ts`:
      invites to challenges, pacts, boards, friends, relights, reel templates, share cards) is
      `https://ayah-studio.brandlift-888.workers.dev/i/#/route`, or for links with their own preview banner (`files/share.js`) the
      path itself (`/s/11/90`, `/rf/CODE`…; app-link paths too, and the preview page sends a visitor on through `/i/`). Installed app → opens on that route (iPhone Universal Links:
      `applinks:` entitlement + `public/.well-known/apple-app-site-association`; Android App Links: `autoVerify` filter on
      AppActivity + `.well-known/assetlinks.json`, written by pages.yml from the signing key in the secrets and the repo
      variable `PLAY_SIGNING_SHA256` (Play's app-signing key, after the first Play upload); `src/appLinks.ts`). No app →
      `public/i/index.html`: the store listing when `public/i/stores.json` says so (Android an intent with the Play page as
      fallback, iPhone the App Store), else the web app on the route; desktop always the web. The service worker leaves
      `i/` and `.well-known/` alone. Flip `stores.json` (web deploy only) when the app is live in each store
- [x] Lighter installs (owner decision 2026-11-30, thread "Shrink app download by deferring fonts"): the APK and iPhone app
      leave out mushaf page fonts 4–604, the translations other than English (`data/tr/`) and the hadith lists other than
      English and Arabic (`scripts/late-files.sh DIST [fonts]`, built with `VITE_LATE_FILES=1`; the Play bundle keeps its
      font asset pack and drops only the data). `src/data/lateFiles.ts` downloads them from Cloudflare (else the site) into
      Directory.Data `late/` (`.part` then rename, so a cut download restarts that file; data files under
      `data-{version}/`), `src/data/lateBoot.ts` starts from the first screen: pages nearest the reader first (mushafDownload.ts,
      3 at a time in idle moments, any connection, Data Saver respected), then the reader's translation and hadith list.
      A page not on the phone yet with no connection is drawn in the bundled KFGQPC Hafs font (`.mushaf-page.fallback`,
      `fallbackWords()`: the bundled text's words on the page's lines, never cut; the 10 `UNEVEN` ayat shared out in order)
      and swaps to its own font on `page-font-kept`. A missing translation falls back to Saheeh International, a missing
      hadith list to English. APK 143 MB → ~35 MB
- [x] Guided tour (owner request 2026-11-30, replaces the 3-card tour): after onboarding, once (`guideSeen`; Settings → Tour
      again), `src/ui/guide.ts`: the reader's character (still picture on light-moment phones) walks Read → Goals → Create →
      Ranks → Me and the main thing in each (mushaf page, flame, Today's hifz, league, profile). A tap stop darkens the screen
      round the whole button (one box-shadow hole + 4 tap blockers; the mushaf's tab bar is raised and measured once in
      place) with a bouncing arrow, and the reader taps it to go on (Create is caught: the studio is not opened mid-tour);
      other stops have Next; Skip always. The next tab is built ahead (`prebuild-tab` event → main.ts `prebuild()`).
      Gestures only (wave, lean toward the button, nod, cheer). Strings `src/i18n/guide.ts` (`gdt()`, module `guide`, 30 languages)
- [ ] Tauri Windows build; Play Store signing

### Phase 2 — practice
Recite & Compare (MediaRecorder; Sheikh vs Me A/B toggle; side-by-side waveforms; recordings
saved locally). Flashcards: 5 Leitner boxes, intervals 1/2/4/8/16 days, a miss returns the card
to Box 1; progress stored locally.

### Phase 3 — polish
Ayah reminders (scheduled local notifications on Android; tray app on PC; interval setting; tap
opens the ayah). Store listings.

### Phase 4 — Together (accounts, family, your journey; owner request 2026-10-08)
Full production plan: **`docs/together.md`** (principles, architecture, data model, row-level
security, server functions, each feature's experience + acceptance criteria, owner setup).
**Supabase** (owner decision 2026-10-08: Auth with Google, Postgres + RLS, Realtime, Edge
Functions; project `jposubjybzstfmnngews`, migrations in `supabase/migrations/`); Firebase only for
push (FCM, from T2). Everything personal works signed out and syncs when signed in; the mushaf is the
home (margin marks, Today card, calm moments), no scores/badges; Quran text never comes from the
cloud. Build in this order:
- [x] P1 Prerequisites: fixed signing key (GitHub secret); Supabase project; Google sign-in client (§7)
      (`android/app/build.gradle` signs with secrets `ANDROID_KEYSTORE_BASE64` +
      `ANDROID_KEYSTORE_PASSWORD`; versionCode = CI run number. Key generated 2026-10-08 and handed to
      the owner (SHA-1 B0:F6:CC:91:…:6E:13), never committed. Owner, 2026-10-08: both secrets set,
      Supabase project (Tokyo), Google OAuth web + Android clients created)
- [x] T0 Foundation: sign-in (web + Android native), account sheet (delete / export), sync of drafts,
      last read, bookmarks, settings; day summaries; rules + emulator tests in CI; privacy page
      (built 2026-10-08: migration `20261008180000_t0_user_docs.sql` applied — `profiles`, `user_docs`,
      RLS tested live; auth: site URL + redirects set, email sign-up off, anonymous off;
      `src/cloud/{config,supabase,auth,sync}.ts` + `src/ui/account.ts` (☰ → Account) +
      `public/privacy.html`; Android: `@capgo/capacitor-social-login`, Facebook SDK excluded.
      Google provider on (owner's OAuth web client `674921848576-e00g…` (moved 2026-11-16 from project "Make") in Google Cloud project
      "Ayah Studio"; secret only in Supabase; web sign-in checked to reach Google's page).
      RLS tests: `supabase/tests/*.test.sql` (pgTAP), run by `.github/workflows/supabase.yml` with the
      Supabase CLI against a local database (`supabase db start` + `supabase test db`, no token).
      Day summaries move to T9; the two-device sync test is on the owner's checklist)
- [x] T1 Living mushaf (`src/ui/living.ts`): 8 px page margins hold marks (`registerMarks()`, drawn
      by `paintMarks()` beside the line where an ayah starts, max 2 per line, tap → its sheet); first
      mark = **bookmarks** (`src/data/bookmarks.ts`, localStorage; 🔖 in the selection bar, ☰ →
      Bookmarks list); page tint follows the local hour (dawn rose, Maghrib amber, night indigo, ≤ 6 %,
      `--tod`/`--tod-amt`, ☰ toggle `timeTint`); Ramadan (Umm al-Qura via `Intl`) → crescent by the
      page number + Today line; Today card in the drop-down bar (`registerToday()`: Ramadan day,
      recent bookmark < 7 days, reel draft edited < 3 days), hidden when empty
- [x] T4 Reflections journal (`src/data/reflections.ts` + `src/ui/reflections.ts`): selection bar
      **✎ Reflect** (mushaf and translation view) → paper-like sheet with the reference, the ayah's
      translation and dated paragraphs (today's continues, earlier ones tap to edit; autosave; "Copy for
      caption" — never onto the video; delete). IndexedDB store `reflections` (`db.ts` version 4), one
      note per ayah; a soft dot in the margin (`registerMarks`); a page with an older note pulses its
      dot once per app session with a "You wrote here on …" pill (tap → the note); ☰ → Reflections:
      grouped by surah, search (accent/harakat-insensitive, match marked). Synced as `user_docs`
      kind `reflection` (id `s:a`), merged per paragraph (newest edit wins, removals as tombstones for
      120 days), so nothing written on two devices is lost; in Export my data and the privacy page
- [x] ~~T2a Khatm circles~~ — **removed by the owner on 2026-10-28** (the ring, juz sheets, gold page edge, Today lines, Khatm reel, Ramadan's "with a circle" links, `src/ui/constellation.ts`; ☰ → **Family circles** now lists only family circles (K6), which keep the shared circle code, invite links and `#/join/{code}`; the database is untouched). As built (2026-10-08): migration `20261009000000_t2_circles.sql` — `circles`,
      `circle_members`, `circle_parts`; members read, nobody writes directly: `create_circle`,
      `join_circle` (8-char code), `take_part` (null = pick one), `set_part` (taken/done/free),
      `new_round` (owner), `update_circle`, `leave_circle` (owner → next member; last one out deletes),
      `delete_circle`, `circle_preview`; completion set once by a trigger; caps (10 owned, 20 joined,
      60 members); `delete_my_account()` leaves circles first; Realtime publication; 40 pgTAP checks.
      App: `src/together/circles.ts` (calls, device cache, live updates, pages read) +
      `src/ui/circles.ts`: ☰ → Khatm circles (list, create, join with a code), the SVG ring of 30
      (free outlined, taken in the member's colour + initial, done filled, light sweep for juz finished
      since you last looked, a glow when complete), take/read/finish/give back, invite (share sheet or
      copied link `#/join/{code}`; a web sign-in returns to the invitation), members, leave/delete.
      Mushaf: thin gold edge on your juz's pages, a page open ≥ 20 s counts as read (this device),
      Today card "Juz 14 · 6 pages left" and "Khatm complete". **Khatm reel**: editor draft of An-Nas
      (114:1–6) with `project.closing` (title + member names, UI font, under the reference on the
      closing card, shrinking to 24 px, then "and N more"). Deploy: `.github/workflows/supabase.yml`
      job `deploy` runs `supabase db push --db-url` through the session pooler on main (secrets
      `SUPABASE_ACCESS_TOKEN` + `SUPABASE_DB_PASSWORD`, added 2026-10-09; all migrations applied live)
- [ ] T2b Push foundation (evening digest of circle activity): waits on the owner's Firebase project
      (§7 step 4)
- [x] ~~T3 Gift an ayah~~ — **removed by the owner on 2026-10-28** (the composer, `#/gift/…`, ☰ → Gifts, the 🎁 buttons in the selection bar and the editor, `src/ui/gift.ts`, `src/together/gifts.ts` and the lift/bloom moments are gone; the `gifts` table and its functions stay untouched and stay in Export my data, with gifts received on this device). As built (2026-10-08): migration `20261010000000_t3_gifts.sql` — `gifts` (references,
      reciter, look, sender name ≤ 40, message ≤ 140, `reply_to`, opens); nobody reads or writes the
      table: `send_gift` (checks surah/ayah against `ayah_count()`, ≤ 10 ayat, `valid_reciter()`, the look
      with `valid_gift_look()` = `applyLook()`'s rules, built-in backgrounds only; 30 a day, anonymous
      sessions 5 and replies only), `get_gift(id)` (granted to `anon`: no account needed, counts opens
      by others, its author also gets the replies), `my_gifts()`, `delete_gift()`; 43 pgTAP checks.
      App: `src/together/gifts.ts` + `src/ui/gift.ts`: selection bar **🎁 Gift** (mushaf + translation
      view) and the editor's top bar (gift icon, the editor's look + reciter) → composer (reciter,
      message + presets, name; own media replaced by a built-in background) → link + Share/Copy.
      `#/gift/{id}`: sealed card "A gift from Aisha" → tap → the reel plays with the editor's engine
      (`render()`; recitation via `src/ui/reelSource.ts` `loadReel()`, now shared with the editor),
      message below in the UI font "— Aisha"; Reply with an ayah (pending reply in sessionStorage →
      select in the mushaf → 🎁 Gift → `reply_to`), Make it a reel (draft), Read in the mushaf. The client
      re-checks every gift (`strictLook()` in `project.ts`, reference, reciter) and never renders a forged
      one. ☰ → Gifts: received on this device (localStorage) + sent with opens and replies, delete.
      Replies without a Google account use `signInAnonymously()` — works once the owner turns on
      Anonymous sign-ins; until then the composer asks for Google sign-in. Shared links from the Android
      app point at the Pages site (`shareableLink()` in `src/native.ts`; circle invites too).
      In Export my data and the privacy page
- [x] ~~T5a Revision lamps~~ — **removed by the owner on 2026-10-28** (☰ → My memorisation, the Today card line, sync of the `lamp` document, `src/data/lamps.ts`, `src/ui/lamps.ts`; existing local and synced lamps stay in Export my data). As built (2026-10-08; before the Phase 2 flashcards): `src/data/lamps.ts`
      (localStorage `lamps`: per page box 1–5, last revised, memorised since; Leitner intervals
      1/2/4/8/16 days; "Revised today" = up a box, "Needs work" = box 1; light = 1 → 0.15 over two
      intervals, `due` past one) + `src/ui/lamps.ts`: ☰ → **My memorisation**: one canvas, a row per juz,
      outlines for pages not memorised, warm glowing lamps for memorised ones, a dim lamp with a ring
      when it would like a visit, the current page underlined; tap → the page (‹ ›, Open page, Revised
      today with a warm bloom, Needs work, Remove / Mark memorised); mark a surah, a juz or a page range.
      Today card: "3 lamps are getting dim in Al-Mulk" (opens the grid). Synced as one `user_docs`
      document (kind `lamp`, id `pages`), merged per page (newest change wins, removals as tombstones
      for 120 days); in Export my data and the privacy page. No local reminder yet (comes with the
      local-notifications plugin in T7/T5b)
- [ ] T5b Lamps + Phase 2 flashcards (a dim lamp opens a revision session)
- [ ] T6 Memorise with a partner (shared plan lamps, gentle nudges)
- [x] T7 Ramadan mode (2026-10-08): `src/data/ramadan.ts` (this device only: plan one/two Khatms or
      "just keep me company", pages read this Ramadan (a page open ≥ 20 s), today's portion = the pages
      left over the days left, fixed at the day's first look — a missed day just spreads out; days with
      reading; ayat returned to (listen/bookmark/reflect) for the recap; Umm al-Qura via `Intl` with a
      ±1 day moon-sighting shift; **preview** setting (night 1 / day 10 / night 27 / Eid) to try it out of
      season) + `src/ui/ramadan.ts`: first-night full-screen moment (crescent, Ramadan Mubarak, plan,
      or a Khatm circle; "Not now"); ☰ → **Ramadan** sheet (plan, today's portion + Open, pages read,
      circle, reminder, dates, preview); Today card: today's portion (opens the page), "Tonight's ayah"
      after 16:00 (an ayah from today's portion → reel draft in the Night mood), Eid → **Your Ramadan**
      (days, Khatms, the ayah returned to most in the Quran font + ▶ Listen (everyayah), "Make my Ramadan
      reel": that ayah, Gold mood, closing card "My Ramadan 1448 AH" + lines via `project.closing`;
      shown once by itself). Last ten nights: deeper night tint (`timeTint`, ≤ 6 %) + Today line.
      Android: `@capacitor/local-notifications` reminders before Maghrib for the rest of Ramadan
      (`adhan`, Umm al-Qura method, from the rounded location or the user's own time; 10–60 min before;
      rescheduled whenever the mushaf opens; small icon `ic_stat_crescent`; tap → `#/ramadan` → the next
      page of today's portion); web: Today card only
- [x] T8 Multi-segment reels + Dua & ayah wall — **the wall was removed by the owner on 2026-10-11**
      (`src/ui/wall.ts`, `src/together/walls.ts`, `src/ui/reelExport.ts`, `loadSegments()`, the
      `#/w/…` and `#/wall/…` routes, ☰ → Ayah wall, its styles and `wall.*` strings are gone; the
      database tables `walls` / `wall_entries` and their functions stay untouched (existing entries remain
      in Export my data; no drop migration without the owner's go-ahead); the multi-segment engine
      (`src/engine/segments.ts`, note cards in `render()`) stays for T9). As built before the removal:
      (2026-10-08): engine `src/engine/segments.ts` —
      `joinSegments()` places N arranged one-range plans (each its own surah, word timings, audio slice,
      pause/hold; `PlannedAyah.surah`) one after another, each optionally followed by a **note card**
      (`TimedNote`: name + dua, `noteLength()` 3–8 s), then the closing card; `loadSegments()` in
      `src/ui/reelSource.ts` loads them three at a time and stops at 30 segments / ~600 s (the rest is
      the next part); audio joined with `mixdown()`. `Timeline` gained `ayat[].surah`, `notes`,
      `segmented`: `render()` shows each ayah's own surah name + reference (rule 2), fades the header
      under a note card (`drawNote()`: name, "chose Al-Furqaan · 25:74", the dua quoted in italics +
      "a dua in Bilal's own words" — UI fonts, never like the ayah), and a segmented closing card shows
      `project.closing` (title + date) large. Drafts/gifts/editor unchanged (one-range projects).
      Wall: migration `20261011000000_t8_walls.sql` — `walls` (title ≤ 80, occasion, 6-char
      `join_code`, open/closed, look = `valid_gift_look`, reciter) + `wall_entries` (one per user per
      wall: name ≤ 40, dua ≤ 140, ≤ 3 ayat checked by `ayah_count`, hidden); RLS: host reads their walls
      and all entries, a guest only their own; writes only via `create_wall` / `update_wall` /
      `set_wall_open` / `delete_wall` / `hide_wall_entry` / `add_wall_entry` (open walls < 30 days,
      300 entries, 20 a day, anonymous 5) / `remove_wall_entry`, `wall_preview(code)` (anon too);
      caps 5 open / 50 walls per host; Realtime on `wall_entries`; 42 pgTAP checks
      (`supabase/tests/walls.test.sql`). App: `src/together/walls.ts` + `src/ui/wall.ts`:
      ☰ → **Ayah wall** (list, create: title, occasion, reciter; the current reel look with built-in
      backgrounds via `giftLook()`); `#/wall/{id}` host screen (dark, QR via `qrcode` + big code + link,
      lanterns drift in and settle into a grid, newest glows; Arabic shown only when ≤ 28 words — never
      cut, longer ones show the reference; tap → hide / show again; close/reopen; ⋯ settings: title,
      occasion, reciter, use current look, delete; full screen; wake lock); `#/w/{code}` guest page
      (name, surah + from/to ≤ 3 with occasion suggestions and a live Arabic preview, dua ≤ 140 "shown as
      your own words"; `ensureGuest()` = Google or anonymous; without either: Google sign-in, the form
      kept in sessionStorage `pendingWall` and resumed; done → change / remove / read in the mushaf);
      `#/wall/{id}/reel[/{start}]` keepsake: visible entries in arrival order, preview + scrub +
      **Export** (`src/ui/reelExport.ts`, the editor's export page as a reusable overlay), "Next part"
      past 30 entries / ~10 min. In Export my data and the privacy page. Owner: paste the migration;
      turn on Anonymous sign-ins so guests need no Google account (done 2026-10-09). Guest (anonymous) sign-ins
      for walls and gift replies go through `signInGuest()` (`src/cloud/auth.ts`), which first runs a
      Cloudflare **Turnstile** check (`src/cloud/captcha.ts`, invisible unless a tap is needed) when the
      repo variable `TURNSTILE_SITE_KEY` is set (passed to the Pages + Android builds); Supabase checks
      the token once CAPTCHA protection is on (Attack protection → Turnstile + secret key). Google
      sign-in is not affected (Supabase skips the captcha for id-token / PKCE sign-ins). (2026-10-28: guest sign-in and the
      Turnstile check were removed with walls and gifts — `signInGuest()`, `captcha.ts`, `TURNSTILE_SITE_KEY`.) Set up and verified
      2026-10-09: repo variable `TURNSTILE_SITE_KEY` + secret key in Supabase; a guest sign-in without a
      token or with a fake one is refused, Google sign-in (web + id-token) unaffected, the check passed
      on the owner's phone
      Ramadan 2027 pass (owner request 2026-10-31, front-end plan step 4): Today card in the 30 days before
      Ramadan "Ramadan in N days · plan your Khatm" (the plan can be set early); during Ramadan **Iftar at … /
      Suhoor ends at …** with a countdown from the prayer times (only with a location, never guessed; also in the
      Ramadan sheet); **taraweeh**: after Isha a Today line marks tonight, the sheet has a toggle, the recap counts
      the nights (`RamadanData.taraweeh`, `setTaraweeh()`)
      **Ramadan season** (owner request 2026-11-11): `#/season` (`src/ui/season.ts` + `season.css`, lazy; data
      `src/data/season.ts`; strings `src/i18n/season.ts`, `snt()`). Before Ramadan: night sky, swaying fanous garland,
      crescent, a live countdown (days / hours / minutes / seconds to 1 Ramadan 00:00 local, Umm al-Qura + the ±1 shift,
      `nextRamadan()`), and what unlocks, each locked: **four new characters** (`CAST`: Abu Salim the Musaharati, Noura with
      the fanous, Teta Huda the iftar host, Yusuf seeking the Night of Qadr; faces off), each bringing a wardrobe piece —
      new `hold:10` suhoor drum (epic), `hold:11` iftar dates (cute), `bg:12` Night of Qadr (legendary, how `qadr` = the
      last ten nights) plus the existing fanous `hold:9`; the **Khatm tracker** (30 juz arcs on one ring, filled from
      `ramadanData().read`; the plan can be picked early); the Ramadan room sky, the Ramadan streak card (a garland on Me's
      streak card all month, `html.season-ramadan`) and four **seasonal badges** shown on the screen (first night, ten
      days, Ramadan Khatm, 5 of the last ten nights). In Ramadan the screen is the season's home (day, live ring, today's
      portion, Dress up); on Eid the recap. Me: a card "Ramadan in N days" (`src/ui/seasonCard.ts`). Android: "Remind me"
      → notifications 3 days before and on the eve (ids 7600–7601, tap → `#/season`). **First-day teaser**: once, to a
      new user (only one day opened) right after their account's first successful sync (`initSeason()`; localStorage
      `seasonTeaser`, synced). No Khatm circle (circles were removed 2026-10-28)
      **Last ten nights** (owner request 2026-11-12): the season screen's "The last ten nights" — ten lanterns (odd nights gold with a
      star; kept ones lit; tonight's sways) and tonight's quest from what the app counts (`NIGHT_QUESTS` in `data/season.ts`: pages
      counted, minutes listened, tasbih dhikr, evening adhkar; odd nights ask a little more, the 27th most), each part with a Go;
      night N = Ramadan day N (local, with the shift). A kept night opens a chest (20 Light, odd 40, the 27th 60; claim
      `qn:{year}:{n}`). Keeping 5 gives the Night of Qadr piece (`bg:12`, `nightsKept()` in `earnedPieces`, checked on Eid too).
      Ranks XP on those days is raised by the server (`rank_xp_mult`: ×1.5, odd ×2, front-end thread); the quest card says so.
      Me's season card shows tonight's quest state
- [ ] T9 Your year with the Quran (story cards, recap reel)
- [ ] T10 Custom domain: App Links, link previews, Tauri sign-in

### Phase 5 — Kids space (owner-approved 2026-10-09)
Full plan: **`docs/kids.md`** (principles, open questions with the defaults chosen, each phase's
experience + build notes + acceptance criteria, Google Play Families pre-launch checklist). A calm
space for children a parent switches on (☰ → Kids space), left only through a parent gate; big
text, few buttons, offline, no account, no social features, no points/streaks/badges/confetti, no
sound effects; only bundled verified data (no AI-written religious content). Build in this order:
- [x] K1 Kids space shell + parent gate (2026-10-09): `src/data/kids.ts` (localStorage, this device
      only: `kidsOn`, settings, learned surahs, a one-time router pass), `src/ui/kidsGate.ts` (typed
      sum of two numbers 11–19, a new one after a wrong answer), `src/ui/kids.ts` (☰ → 🌙 Kids space
      in the mushaf menu, "Kids" chip on the surah list; first-time setup with the child's name;
      `#/kids` home with a greeting and the 38 surahs; lock button → gate → parent sheet: name,
      translation, Leave), `src/ui/kidsListen.ts` (`#/kids/{n}`: one ayah at a time, large KFGQPC,
      reference, translation). `main.ts`: while the space is on, the app opens on `#/kids` and every
      other address is replaced by it. Own sky palette (dawn / night) under `body[data-view="kids"]`
- [x] K2 Listen & repeat (0.75/1×, ×1/×3, word lit from the QDC timings) + tap a word (its slice +
      Quran.com word meaning; only where timings exist, rule 8) (2026-10-09): `src/ui/kidsListen.ts` —
      the ayah plays from the whole surah recording (span from the verse timings, rAF stop), the word
      lit from `wordTimings().seq`, then "Your turn" (a breathing ring for the ayah's length / speed +
      1.5 s), ×3 rounds, next ayah, "Well done!" → Listen again / We learned it. Speed via
      `playbackRate` with `preservesPitch`. Tap a word: `start..end + 60 ms` of that word, only for
      words covered by a real segment (others show the meaning only); meaning from `en-wbw.json`
      through `word-map.json`. Missing ayah timing → that ayah's everyayah file, no word features.
      `src/data/kidsAudio.ts`: the whole MP3 kept in IndexedDB `audio` (`{url}|all`, shared with
      reels) the first time; parent sheet: reciter (Husary Muallim first), "Keep all for offline use";
      QDC timings kept: 120 surahs (was 60)
- [x] K3 Juz 'Amma lantern path (Al-Fatiha + An-Nas → An-Naba; learned surahs light a lantern)
      (2026-10-09): `#/kids` is a dotted SVG path (a gentle wave, 112 px a stop) with 38 lantern
      buttons — outline when unlit, filled with a flame and a warm glow when learned, the next one
      ringed and breathing; "We learned it" lights it and the path blooms it once on return
      (sessionStorage `kidsBloom`) and scrolls to it; the parent sheet lists lit lanterns to put out.
      No counts or percentages; reduced motion → no breathing
- [x] K4 "My first surah" keepsake reel (`project.closing`: "{name} memorised {surah} · {date}")
      (2026-10-09): a learned surah's screen shows **Keepsake** → parent gate → `makeKeepsake()` in
      `src/ui/kids.ts`: an editor draft of the surah (≤ `MAX_AYAT`, from ayah 1) in the reel look +
      Dawn mood, `outro` on, closing card "Maryam memorised Al-Ikhlaas" + the date it was learned; a
      one-time router pass (`#/reel/`, sessionStorage) lets the editor open over the space, and its ✕
      returns to `#/kids`
- [x] K5 Kid-friendly reel moods (generated pastel sky / moon / desert backgrounds, rounder
      translation font; Arabic stays KFGQPC) (2026-10-09): `scripts/make-kid-backgrounds.py` →
      **Moon garden** (`kid-moon`), **Desert dawn** (`kid-dunes`), **Soft clouds** loop (`kid-clouds`,
      MP4 + WebM), no figures; moods **Moonlit** and **Pastel** (fade/rise, crossfade/white, strong
      scrim, `enFont: 'round'`); **Nunito** 600 (OFL, `public/fonts/Nunito-*.woff2`, latin + latin-ext)
      as the "Round" translation font (editor Text → font; loaded before drawing in the editor, gifts
      and walls). Keepsake = Pastel + Moon garden. Migration `20261012000000_k5_kid_looks.sql`:
      `valid_gift_look()` accepts `round` and the three backgrounds (pgTAP `kid_looks.test.sql`)
- [x] K6 Family encouragement (family circles with children's short surahs, du'a notes; RLS + pgTAP)
      (2026-10-09): migration `20261013000000_k6_family.sql` — `circles.kind` ('khatm' | 'family'),
      `circle_children` (first name ≤ 24, `added_by`; ≤ 8 a circle), `family_parts` (child × surah 1 /
      78–114: learning | learned), `family_notes` (≤ 140, author's circle name, optional surah, `seen_at`);
      members read, writes only via `create_family_circle`, `add_child` / `rename_child` /
      `remove_child` / `set_child_surah` (the child's adder or the owner), `leave_note` (any member, 3 a
      day), `delete_note`, `mark_note_seen`; no anonymous sessions; joining uses the circle invite
      link; 36 pgTAP checks (`family.test.sql`). App: `src/together/family.ts` + `src/ui/family.ts`:
      ☰ → Khatm circles → "+ Family circle (children)"; the family sheet lists each child with 38 small
      lanterns (lit / ringed), "Learning now", recent notes, "Leave a du'a note" (presets, ≤ 140,
      optionally "when {surah} is learned"), Learning… (parent: learning / learned / clear, rename,
      remove), invite, leave/delete. Kids space → For grown-ups → **Family circle**: link this device
      to a child you added (only when signed in; otherwise a note to sign in outside the space). Then
      lit lanterns are reported once each (`kidsFamilyPushed`, retried later offline), a put-out
      lantern is cleared, and unseen notes (no surah, or for a lit surah) appear on the path as a soft
      card "A du'a for Maryam … — from Grandma" → **Ameen** marks it seen. In Export my data and the
      privacy page. Push for notes waits on T2b
- [ ] Owner, before a store launch with the Kids space: the Families policy checklist in `docs/kids.md` §5

### Phase 6 — Reach & daily (owner-approved 2026-10-09)
Full plan: **`docs/grow.md`** (open questions for the owner at its top, principles, architecture,
each phase's experience + acceptance criteria). No AI-written religious content: translations and
tafsir only from published, credited editions; UI strings only are translated by us.
- [x] G1 Languages: i18n foundation (`src/i18n/`), Arabic interface (RTL), translations (Urdu,
      Indonesian, Turkish, French, …; `scripts/fetch-translations.mjs`) with a picker in the reader
      and the reel editor, translator credited on the closing card
      (built 2026-10-09: 14 more translations in 13 languages from the Tanzil collection via
      api.alquran.cloud, verified 6236 ayat each, stored unmodified in `public/data/tr/{id}.json`
      (licence note `public/data/tr/README.md`; list `src/data/translationList.ts`, generated);
      fetched only when picked, then offline. `src/data/translations.ts`: chosen translation = synced
      pref `translation`; ☰ → Translation (reader + mushaf sheet + reflections) and editor Translation →
      Which translation (`project.translation`, kept with the draft, not the look; picking one switches
      the reel to Whole ayah). Reels draw it in its own direction (Urdu RTL) and credit its translator on
      the closing card (`Timeline.translation`); gifts/walls use the viewer's translation. Word-by-word
      stays English. i18n: `t(key, vars)`, `tOr()` for engine names, `initI18n()` before the first
      route, ☰ → Language (device default; reloads), `<html lang dir>`; Arabic (`src/i18n/ar.ts`, Western
      digits) covers the mushaf, ☰ menu, bookmarks, Today card, selection bar, surah list, reader,
      account sheet and the whole reel editor + export page; CSS moved to logical properties; the mushaf
      strip, the reel canvas and the timeline keep their own direction. 2026-10-10: the Kids space
      (incl. parent gate, keepsake card title), family circles, Khatm circles, gifts (+ message presets),
      ayah wall (+ occasions), Ramadan (+ reminders), memorisation lamps, reflections and drafts are now
      in Arabic too (keys `kids.*`, `gate.*`, `fam.*`, `circ.*`, `gift.*`, `wall.*`, `ram.*`, `lamp.*`,
      `rf.*`, `dr.*`; module-level date formats built on use so they follow the language). Still
      English in the Arabic UI: the media picker and device check, and the small labels the reel
      engine draws on note/closing cards ("Word meanings: Quran.com", "a dua in X's own words"))
      **Every notification in Arabic** (owner report 2026-11-11, "a lot of notifications are only in English"):
      server error messages (Supabase functions raise them in English), proxy and data-layer errors are put into
      Arabic by `src/i18n/arMessages.ts` (loaded with the Arabic strings): `toast()` and `errMsg(e)` never show an
      English sentence in the Arabic UI (unknown ones → "تعذّر إتمام ذلك الآن، حاول مرة أخرى"; links kept), the
      `rpc()` wrappers translate with `localMsg()`; the remaining hard-coded toasts and the media picker (`src/i18n/media.ts`,
      lazy) are translated; references in the interface use `uiRef()` (Arabic surah name; reels keep `reference()`);
      the morning ayah note carries the Arabic ayat in the Arabic UI; the daily dhikr reminders are set again on every
      start (they repeat with the words they were set with); Android channel names follow the language (the plugin's
      "Default", export, listening, next prayer: renamed in place). The Device check panel too since 2026-11-24 (`src/i18n/device.ts`, `dvt()`)
      **30 interface languages** (owner request 2026-11-14, "it should be in all languages"): English, Arabic + Urdu,
      Indonesian, Bengali, Turkish, Persian, French, Malay, Hindi, Russian, Spanish, German, Portuguese, Swahili, Hausa,
      Somali, Pashto, Uzbek, Azerbaijani, Bosnian, Albanian, Kurdish (Sorani), Tamil, Malayalam, Chinese, Italian, Dutch,
      Japanese, Korean. Source: `scripts/i18n-source.mjs` collects every English string (en.ts, enStudio.ts, each lazy
      module's `en`, Noor's lines, the engine's effect/mood/theme names `scripts/i18n/engine-en.json`, server messages
      `scripts/i18n/messages-en.json` (`@`-keys = templates for the patterns in `src/i18n/more.ts`), and `extra-en.json`:
      level labels, avatar/frame names, Android shortcut labels, the 114 surah-name meanings) into `scripts/i18n/en.json`
      (by module). Each language is one lazy bundle `src/i18n/locales/{id}.json` (same modules; loaded at start with
      `src/i18n/more.ts`: ICU plurals `{n, plural, one {…} few {…} other {…}}`, messages). Arabic keeps its own
      dictionaries (ar.ts, arMessages.ts, each module's `ar`). Lookups: `t()` (core + studio + engine merged into `dict`),
      each module's own function → `tr(module, key)` → English; `fill()` fills placeholders and plurals. Device language
      picked on first start (`deviceLang()`: first of the phone's languages offered; `in` → Indonesian, Dari → Persian);
      onboarding's first screen lists every language (the phone's first, two columns, asked "Which language?" in the
      phone's language + English), also the welcome and Me → ⚙ → Language (names in `src/i18n/langs.ts`). RTL for Arabic,
      Urdu, Persian, Pashto, Kurdish (`dir()`; arrows and swipes follow `dir()`, not Arabic); surah names in Arabic for
      those five (`surahName()`), surah meanings translated (`surahMeaning()`); `html[data-script]` (Cyrillic, Indic, CJK
      use the phone's font instead of Nunito, Indic scripts a taller line); numbers and dates in the language's locale with
      Western digits (`locale()`, `intlLoc()`). Server / network messages: known ones translated (`msg` module), an unknown
      one in a non-Latin language becomes "could not do that, try again". Ayah translations: 14 more published Tanzil
      editions (fa.fooladvand, ps.abdulwali, uz.sodik, az.musayev, bs.korkut, sq.ahmeti, pt.elhayek, it.piccardo,
      nl.siregar, ha.gumi, so.abduh, ta.tamil, ml.abdulhameed, zh.jian); the default translation follows the interface
      language (Japanese, Korean, Kurdish: none with a named translator / complete text yet → Saheeh International).
      Android shortcut labels per language (`scripts/make-android-strings.mjs` → `res/values-{lang}`). Translations were
      written by the build session from `scripts/i18n/GUIDE.md` (rules: placeholders, Allah stays Allah, each language's
      own Islamic terms, Light = the language's word for light, league names as each language knows the events); a native
      speaker should read each before a big launch in that country.
      **Adding English strings** (2026-12-12): a string the first page shows (code reached from `src/main.ts` without `import()`) goes in `src/i18n/en.ts`, every other one in `src/i18n/enLate.ts` (a module outside the first load that shows strings imports `i18n/late`; `node scripts/check-core-keys.mjs` checks). Then run `node scripts/i18n-source.mjs`, then translate the new keys for every language
      (`node scripts/check-i18n.mjs --strict` lists what is missing; `scripts/i18n/parts/` + `scripts/i18n-merge.mjs {id}`
      for a big batch). Until then the app shows English for them; the PR check (`check-i18n.mjs`, in checks.yml) fails
      only on a broken translation (placeholders, plurals). Smoke test: English, Arabic, Urdu, Russian, Chinese, French
- [x] G2 Ayah of the day: curated list (`public/data/daily.json`), Today card + "Make today's reel",
      optional morning notification (Android), Android home-screen widget
      (built 2026-10-09: 147 references by `scripts/make-daily.mjs` (criteria in the script; refs checked,
      English copied unaltered, ≤ 60 words, seeded shuffle; pick = whole local days since 2026-01-01
      mod 147, `src/data/daily.ts`). Today card: "Today's ayah · ref" + the chosen translation, tap →
      the page, ▶ Listen, Make today's reel (`#/reel/s/a-b` → draft in the current look). Android:
      `src/ui/morning.ts` — ☰ → Morning ayah (off by default, time 06:00–21:59, the next 14 mornings,
      ids 2000–2013, whole translation as the body, tap → the ayah); `DailyAyahWidget.java` (4×2,
      resizable, system font, day/night colours, reads `public/data/daily.json` from the app assets,
      same pick in Java, 30-min refresh) + `DailyPlugin.java` (`store`: the chosen translation's texts
      for the list; `takeLaunchHash`: the address a widget tap opened, read at start and on resume).
      Widget and notification only verifiable on the phone)
      **Today's ayah + My ayah** (owner request 2026-11-24): Me → "Ayah of the day" card (`src/ui/ayahCards.ts`, lazy) with
      two sides, Today's ayah (the same for everyone; also at the top of News) and **My ayah** (`src/data/myAyah.ts`: one ayah
      a day from what this user does, seeded by the day — the surah being memorised (ayat learned so far), a surah due for
      review, the ten ayat before where they stopped reading (≤ 14 days), a recent bookmark, else another curated ayah;
      never today's shared one, short ayat preferred, with a line saying why); Listen · Read · Reel · Share; the Read bar's
      Today card has a My ayah line. **Widgets** (Android + iPhone): "Today's ayah" and "My ayah", picked when added; the
      large size (Android ≥ 300×160 dp) shows both side by side (iPhone: stacked), each panel opening its ayah; no switch.
      The app hands over My ayah for 14 days (`storeWidgetTexts()` in `morning.ts`, again when the app is left, ≤ every
      10 min). Android `MyAyahWidget` (extends `DailyAyahWidget`, `ayah_pair_widget.xml`); iPhone `ios/App/AyahWidgets`
      (docs/ios.md). Strings `src/i18n/daily.ts` (`dyt()`), 30 languages
- [x] G3 First-run tour (Read the mushaf · Make a reel · Together), once, again from ☰
      (built 2026-10-09: `src/ui/tour.ts` — three cards over a soft blur with line drawings, dots,
      Skip/Back/Next, swipe and arrow keys (RTL-aware), "Start reading" in the brand gradient;
      `tourSeen` in localStorage (leaving the mushaf for another screen counts as skipping); shown by the mushaf on first launch, not to people who used the app
      before (`mushafHint` set) and never together with the Ramadan moment (that waits a start);
      ☰ → Tour)
- [x] G4 Tafsir beside the translation (Quran.com, cached ≤ 7 days, attributed); on since 2026-11-24
      (built 2026-10-09, **off**: `src/features.ts` (`feature('tafsir')`, default false; testers: Device
      check → "Tafsir beside the translation"). `src/data/tafsir.ts`: Ibn Kathir (abridged, id 169) per
      ayah from api.quran.com (qurancdn second), IndexedDB store `tafsir` (`db.ts` version 5, which also
      adds `recordings` for G6), refetched after 7 days, offline copy only within the week, newest 300;
      `tafsirView()` keeps the text unchanged and reduces the markup to safe elements, Arabic quotes in
      the Quran font. `src/ui/tafsir.ts`: "Tafsir ▾" under each ayah in the mushaf translation sheet and
      the translation view — name + "Darussalam, via Quran.com", "Explains 94:1–8 together" for grouped
      passages, link to Quran.com. The UI font stack ends with AmiriQuran so Quranic marks in surah
      names show in the Arabic interface. To ship: owner decision, then flip the default)
      **On** (owner 2026-11-24, "do what Tarteel does"): Quran.com's tafsir library (the one Tarteel uses) — `TAFSIRS` in
      `src/data/tafsir.ts`: 19 tafsirs in English, Arabic, Urdu, Bengali, Russian, Kurdish (Fi Zilal left out), a picker in the
      panel (localStorage `tafsirPick`, synced), default in the interface language (Arabic: Al-Muyassar), each credited +
      linked to its Quran.com page
- [x] G5a Faster first load (measured)
      (2026-10-09, Playwright, 1.6 Mbps / 150 ms, mushaf page 1: FCP ≈ 1.55 s, page ready ≈ 2.2 s,
      19 requests / 623 KB (was 22 / 670 KB on the G4 branch). The circles screens, tour, tafsir data
      and translation picker load on first use (`import()`); the Arabic-mark fallback face `QuranMarks`
      (index.html, `unicode-range` over the Arabic blocks) is fetched only when the system font cannot
      draw a cluster, so English starts no longer download AmiriQuran. The rest of first load is the
      page's QCF font, SuraNames and `mushaf.json` (≈ 81 KB gzip), all needed for the first page)
- [x] G5b "Export for WhatsApp Status" preset (owner go-ahead 2026-10-31, front-end plan step 3): export result
      page → **WhatsApp Status · n parts**: `statusParts()` (`src/engine/status.ts`) cuts the reel into pieces of
      ≤ 30 s in a pause (between ayat when one falls 8–30 s in, else between two text groups, never mid-word);
      each is exported at 720P with `exportVideo({ range })` (audio sliced by `sliceAudio()`; ≈ 14 MB a part),
      then shared together (Android: saved + one share sheet; web: Web Share, else a download per part); the
      caption is copied too. 2026-11-09 (owner): WhatsApp Status now takes 90 s (`STATUS_LIMIT`), so a reel up to 90 s
      is shared whole; a longer one is cut into the fewest parts, of similar length, each in a pause.
      **Caption languages** (owner request 2026-11-09): chips over the caption — Arabic / English / Arabic + English
      (localStorage `captionLang`, default both) and "Include the ayat" (`captionAyat`, on): the Arabic exactly as in
      the reel and/or the whole-ayah translation with each ayah's reference, each only when it fits whole
- [x] G7 Friendliness pass (owner request 2026-10-28): bottom tab bar `src/ui/tabs.ts` — **Read · Listen ·
      Create · Me** (always on the surah list and drafts; on the mushaf it comes up with the title bar, so the
      page stays clean; hidden under the selection bar; the player sits above it). Listen = play from this
      page (or pause); Me = the ☰ menu, now grouped (Reading / Your Quran / Together / Settings); Create = a
      sheet (Choose ayat → the long-press hint, Today's ayah reel, Continue your last reel, All drafts). From
      another screen Listen/Me/Choose ayat open the last page read first (sessionStorage `tabIntent`).
      Export size remembered per device (`exportQuality`); `haptic()` on tab taps (Android: VIBRATE
      permission). **Smaller APK** (owner decision 2026-10-28): the CI build leaves out the mushaf page fonts
      except p1–p3; the app fetches the others from the Pages site on first view and keeps them in Cache
      Storage `qcf-v2` (`pageFontSource()` in `src/data/mushaf.ts`), so a page opened once reads offline
      **Whole mushaf on the device** (owner request 2026-10-29, "no loading pages while swiping"):
      `src/data/mushafDownload.ts` downloads all 604 page fonts (~95 MB) in the background after the first page
      shows — two at a time while idle, nearest to the page being read first, Wi‑Fi / wired only (Network
      Information API; phones without it wait), paused while hidden or offline, `mushafKept` when done. **Every page offline at
      once** (owner decision 2026-11-09): the Android APK carries all 604 page fonts (the CI build no longer leaves
      them out; the old Cache Storage `qcf-v2` copy is deleted once); on the web / iPhone a sheet on the mushaf
      (once, `mushafAsked`) and Me → ⚙ → Reading → **Read without internet** offer "Download the whole mushaf ·
      95 MB" with a progress bar (`src/ui/mushafOffline.ts`): with that yes (`mushafOk`) it runs on any connection,
      six pages at a time, and asks for persistent storage; without it, three at a time on Wi‑Fi only. No cap on
      kept page fonts any more (app cache; service worker `MAX_PAGE_FONTS` 700). The reader loads fonts 10 pages
      ahead / 6 back (was 3 / 2) and keeps ±12 in memory
      **Favourite reciters** (owner request 2026-10-31; decision "ask each time"): ☆ beside each reciter in the
      Listen picker and the studio's reciter list (favourites listed first) → "Download {name}?" sheet: Whole
      Quran / Juz 'Amma / this surah / chosen surahs / just a favourite, each with its size (mp3quran exact, else
      pages × 66 s × bitrate) and the free space. `src/data/reciterDownload.ts` keeps the files exactly as served
      in Cache Storage `kept-reciter-{id}` (never trimmed; Quran.com timings pinned there too, so they match the
      recording), Wi‑Fi only, while the app is open, one surah at a time (everyayah 3 files at once), resumed on
      start / online / visible. `src/data/keptAudio.ts`: every audio read checks it first (reel Range slices and
      whole files via `cachedBytes()`, file sizes, the Listen tab via a blob URL). Me → ⚙ → Favourite reciters:
      progress, size, download more, remove (deletes the cache). This device only
      **Listening pass** (owner report 2026-11-11): player ⋯ → **Repeat** Off / Ayah / Surah / Juz (localStorage
      `listenRepeat`, ↻ before the reference) and **Play a juz** (from its first ayah, stops at its end unless Repeat ·
      Juz; `after()` in `player.ts` decides at each ayah change and at a file's end). **Listened audio is kept**:
      `src/data/listenCache.ts` downloads a streamed surah file (or everyayah ayah file) once more in the background into
      Cache Storage `listen-audio` (≤ 800 MB, least recently played go first; `listenKept`), so a surah played before
      plays from the phone, offline too (`keptBlob()` finds it). **Background playback** (Android closed the app after a
      while): `PlaybackService.java` (foreground service, type `mediaPlayback`, wake + Wi-Fi lock while playing, notification
      with previous / play-pause / next / stop → `PlaybackServicePlugin` → `listenGuard` in `src/native.ts`), let go
      after 10 min paused. **Reciter downloads**: Choose juz…, a toast and the sheet open at once with a progress bar,
      "downloading {surah} · n MB left · about n min left" (`downloadProgress()`), **Download now on mobile data**
      (`favAnyNet`), and they carry on when the app is left (the export's foreground service with Pause; guards counted).
      The ★ sheets moved to `src/ui/favourite.ts` (lazy; `favStar.ts`). First-load budget 141 KB
      **Onboarding reciters** (owner request 2026-11-12): the first-launch welcome (`src/ui/welcome.ts`) lists every reciter
      like the player's picker — one row per reciter with his recordings as chips, ▶ preview, a search box
- [x] Link previews per shared link (owner request 2026-11-25, "a banner for each invitation link, each unique on its own"):
      `shareableLink()` (`src/native.ts`) shares ayah / surah / reel-look / invite addresses as real paths on the web app
      (`{PUBLIC_URL}s/11/90`, `rf/CODE`, `rc/`, `rb/`, `bp/`, `relight/`, `join/`, `t/`; `?l=ar` in the Arabic UI), since link
      previews never see a `#`. The `ayah-studio` worker runs `files/share.js` for those paths only (`files/wrangler.site.toml`,
      `run_worker_first`): a small page with its own og:title / description / image that sends the visitor to `#/…`; invites
      name the inviter from the anon preview functions (≤ 1.5 s). Banners by `scripts/make-share-cards.mjs` (Chromium, KFGQPC,
      text never cut — an ayah too long for 1200×630 shows its surah name instead): `og/a/{s}/{a}.jpg` (6236), `og/s/{s}.jpg`,
      `og/k/{kind}.jpg`, `og/m/{s}.json`; made in pages.yml's `cloudflare` job, cached by a hash of the script, text and fonts.
      The service worker never keeps a share page as the app (`SHARE` in `public/sw.js`)
- [ ] G6 Recite & Compare (Phase 2): record, Sheikh vs Me A/B, side-by-side waveforms, saved locally — on hold (owner, 2026-10-09; the `recordings` store already exists in `db.ts` v5)

### Phase 7 — Light (owner request 2026-10-10)
Full plan: **`docs/light.md`** (art direction "light, giving, calm", Noor, rules, engine, each
phase's experience + acceptance criteria). Real-time 3D (three.js, pinned, lazy-loaded) scenes
*around* the Quran, never on it, inspired by the mood of *Sky: Children of the Light* (never its
artwork, characters, names or music). **Noor** = the app's companion: a small floating light, no
face/eyes/body, feeling shown only by light, no sounds, never guilts or gives rulings. Rules: Quran
text is never in the 3D scene (always flat, still, KFGQPC / QCF, drawn on top); no figures (prophets,
companions, angels, the unseen, people, animals); no music/sfx; the mushaf page stays clean; slow,
soft, dim, skippable, with a flat 2D fallback (reduced motion, battery saver, no WebGL, slow GPU);
no AI-written religious content. Every scene is a pure function of (t, seed), so preview = export.
- [x] L1 Light engine (`src/light/`) + Night listening (2026-10-28, owner: keep the app light — the 3D engine and
      three.js are removed; Night listening always uses the still 2D sky (`light/flat.ts`) with a soft halo
      round Noor that breathes with the word timings; Device check → Light scenes is gone) (full-screen night sky over a cloud sea from
      the player; the ayah flat in the middle; motes breathe with the word timings; sleep timer)
      (built 2026-10-10: `three` 0.186.1 (exact), only via `import()` — its chunks (~134 KB gzip) load
      when Night listening opens in 3D; entry +1.9 KB, editor unchanged. `src/light/support.ts`
      (no three: WebGL, reduced motion, battery < 20 % not charging, saved step `lightQuality`),
      `engine.ts` `LightStage` (colours used as written, dpr cap 1.5/1/0.75 per step high/medium/low,
      pause while hidden, context-loss → flat, fps watchdog: mean frame > 40 ms over ~3 s → step
      down, lowest → `onFallback`; < 18 ms for 12 s on medium → high), `noise.ts` (seeded PRNG + GLSL
      fbm), `parts.ts` (sky dome, star field, motes, fbm cloud sea that meets the horizon glow,
      crescent, Noor: core + halo + short trail, no figure), `scenes/night.ts` (pure in t + breath),
      `flat.ts` (2D still version). `src/ui/night.ts`: moon button in the player bar → full-screen;
      the ayah in KFGQPC (DOM, flat, never in the scene) with the chosen translation + reference,
      crossfading per ayah; long ayat paged between words (27 px minimum), the page holding the
      recited word (word-map aware; swipe to turn by hand), the translation fades/scrolls along;
      breath = a swell at each word start from the QDC timings; Noor brightens when a surah ends;
      tap → controls (✕, play/pause, sleep Off/15/30/60: fades to black over the last minute, then
      pauses and releases the wake lock); Esc/back closes; Device check → Light scenes: step + Reset)
- [x] ~~L2 Light reel backgrounds~~ — **removed by the owner on 2026-10-28** (the Light tab, `src/light/reel.ts`, `flatReel.ts`, `scenes/reel.ts`, the thumbnails; drafts/styles/vibes that used one now use a preset: dawn → Soft clouds, stars/aurora → Night, lanterns/rays → Light; the 2D transitions Light bloom and Drift through clouds stay). As built: light reel backgrounds + transitions
      Light bloom, Drift through clouds; gifts/walls allow-list (migration + pgTAP)
      (built 2026-10-10: background kind `light` in `src/engine/backgrounds.ts` (`LIGHT_BACKGROUNDS`,
      `BUILT_IN_BACKGROUNDS` = presets + light, used by gifts/walls; `disposeMedia()`); `loadBackground()`
      lazy-loads `src/light/reel.ts` (`LightReel`: one shared WebGL renderer, `frame(t, w, h)`), and
      `drawScene()` copies the frame in before the grade, scrim and text; `lightRes.cap` = 720 px wide in
      the preview, 1080 while exporting (`export.ts`). Scenes in `src/light/scenes/reel.ts`: Dawn cloud
      sea (rose/gold sky over the fbm cloud sea), Starfield drift (sky turning ≈ 1.4°/10 s, a diagonal
      star band with faint rose/violet glows), Aurora (fbm curtains in gold/rose/violet over still water
      with their reflection), Lantern field (140 instanced paper lanterns lit from inside, rising over
      water, mirrored under it), Light rays (beams through three mist layers, motes). New parts:
      `lanternField`, `water`, `aurora`, `rays`, `mistLayer`. Same t → same pixels (checked for all five).
      No WebGL → `src/light/flatReel.ts` (2D, pure in t). Scene picker → **Light** tab (thumbnails by
      `scripts/make-light-thumbs.mjs`, slowly drifting tiles). Transitions `lightbloom` (warm glow swells
      over the change) and `clouddrift` (soft clouds rise past the view), 2D in `drawScenes()`.
      Migration `20261014100000_l2_light_looks.sql` (`valid_gift_look()` accepts the 5 ids + 2
      transitions; pgTAP `light_looks.test.sql`, 9 checks). The service worker warm-up also fetches the
      three.js chunks and the light thumbnails)
- [x] ~~L3 Khatm circle as a constellation~~ — **removed with the Khatm circles on 2026-10-28**. As built
      (built 2026-10-10: `src/light/scenes/constellation.ts` — the 30 juz as stars on a ring floating
      in a night sky (sky turned upwards, star field, mist below, Noor at the lower right), facing the
      viewer with a ≤ 4° wobble and each star drifting a little in depth; free = faint lilac points on a
      dotted path, taken = the member's colour with a halo, done = bright warm-white core in the member's
      halo, yours pulses, the picked one has a soft ring, juz finished since you last looked brighten
      once in turn, lines join neighbouring lit stars. Completion: all lights drift into one point
      (1.6 s), it brightens, blooms open (Noor brightens with it) and the stars return; the centre (date)
      and the names fade in after the bloom. Camera distance set so each star projects exactly onto
      the SVG segment's centre (checked), so the SVG ring stays on top, transparent, for taps, keyboard
      focus, aria labels and the labels (moved inside the ring). `src/ui/constellation.ts` mounts it
      (lazy three.js); flat quality, no WebGL, or the fps watchdog falling back → the SVG ring as before)
      Depth pass (2026-10-10, owner: "make it premium"): the ring now lies back in the sky like a halo
      (tilt ≈ 57°), turning slowly so the near juz pass in front, larger and brighter, and the far side
      dims in the haze; each star floats at its own height, lines follow in 3D; opening flies in from
      far and edge-on (3.2 s); a sideways drag turns it with a soft glide (mouse also tilts). The SVG
      ring stays in the page (invisible) for keyboard focus and screen readers — focusing a juz rings its
      star — while the canvas takes the taps (nearest star ≤ 34 px → the same juz sheet) and DOM labels
      (numbers / initials) follow their stars, scaled by depth (`src/ui/constellation.ts`, `afterFrame`)
      Full screen (owner request 2026-10-11): a circle opens as a full-screen night view
      (`dialog.circle-full`: ✕ + name in a sticky top bar, the 3D ring ~64 % of the screen height edge to
      edge, the juz actions, members and invite below on soft glass cards; the flat SVG ring large on the
      same night background), no longer a bottom sheet
- [x] ~~L4 Revision lamps as a lantern field~~ — **removed by the owner on 2026-10-11** ("people need to
      be reminded to revise, not to search for a surah or juz"): `src/light/scenes/lampField.ts`,
      `src/ui/lampField.ts`, the Grid / Lanterns chip and `lampsView` are gone; ☰ → My memorisation is
      the canvas grid as before, with the Today card reminder ("3 lamps are getting dim in …"). Proper
      revision reminders belong to T5b (a dim lamp opens a revision session; local notifications)
- [x] L5 Moments — **3D parts removed by the owner on 2026-10-28** (gift lift/bloom, the Ramadan crescent and Eid backdrops: `src/ui/moment.ts`, `scenes/moments.ts`; the Ramadan moments are plain 2D dialogs; the export lantern and the opening sweep stay). As built: gift lift-off / lantern bloom, wall lanterns over a night horizon, Ramadan crescent
      over the cloud sea + Eid recap, export lantern, opening light sweep over the logo
      (built 2026-10-10: `src/light/scenes/moments.ts` (pure in t) + `src/ui/moment.ts`: `playMoment()`
      (full-screen or inline, tap/back skips, flat → a short CSS glow) and `lightBackdrop()` (a 3D scene
      behind a screen's content). **lift** — a gift sent: a warm light lifts off the cloud sea with a
      trail and settles as a new star while the camera tilts and rises after it ("Your gift is on its
      way", in the composer dialog); **bloom** — a gift opened: over the stage a lantern rises, glows
      and blooms open while the camera eases in towards it, during the recitation load; **horizon** —
      the ayah wall host: 160 lanterns rising over a night horizon and still water behind the wall
      (`.wall-sky`); **crescent** — Ramadan's first-night moment: the sky fills with stars over the cloud
      sea under the moment's own crescent (no 3D moon behind the text), Noor nearby; **eid** — the Eid
      recap: dawn over the cloud sea with lanterns drifting up. Export (editor + wall keepsake): a paper
      lantern (`src/ui/lanternProgress.ts`) fills with light and glows as it fills, the % beside it.
      Opening (`src/ui/opening.ts`): on a launch (no address of its own) one band of light sweeps across
      the logo on the splash colour, ≤ 1.2 s, the app loading underneath; tap ends it; reduced motion →
      none. (The wall's **horizon** backdrop was removed with the wall, 2026-10-11.) Camera moves added to the still scenes: Starfield drift floats forward through fine dust
      (`moteField` gained a depth wrap) while looking slowly across the band; the constellation keeps
      its camera still (taps) but its motes, mist and sky shift against the ring's wobble at their own
      depths)
- [x] ~~L6 Home sky~~ — **removed by the owner on 2026-10-28** (☰ → Sky, the Today line, `src/ui/sky.ts`, `src/light/scenes/homeSky.ts`, `flatSky.ts`, `skyLayout.ts`; the reading log `src/data/readLog.ts` stays for T9). As built
      (built 2026-10-10: `src/data/readLog.ts` — a local reading log (localStorage `readLog`, day →
      pages, this device only, ~13 months kept for T9); the mushaf's 20 s read timer now always runs and
      logs the page (circle portions and Ramadan as before). `src/light/skyLayout.ts` (no three): every
      page has a fixed place — each juz a thread of stars climbing the sky, juz 1 on the right, a juz's
      first page low; circles as small rings of 30 above. `src/light/scenes/homeSky.ts`: night sky over
      a slow cloud sea, read pages lit (brighter when read recently, larger and warmer when returned to
      on several days), the rest faint points, fine threads between neighbouring read pages, circle
      rings (free faint, taken in the member's colour, done bright), motes, Noor near the viewer (a
      camera child); camera drifts very slowly around where you look. `src/ui/sky.ts`: ☰ → **Sky** and
      the Today line "Your sky · N stars this month" (only when > 0) → full screen; month + "N pages read
      this month" (no streaks, no comparison); drag to look (eased, short gentle glide), wheel / ←→;
      tap = nearest lit star ≤ 30 px (any page ≤ 14 px) → that page, a ring or its name → the circle;
      "Juz N" of the view. Flat (`src/light/flatSky.ts`): the same stars, threads and rings as a still
      2D picture, redrawn only when panned; fps watchdog → flat. Family circles are not shown)
      Depth pass (2026-10-10): the sky became a place to fly through — each juz a spiral thread of
      stars rising out of the cloud sea, 30 threads standing to alternate sides of a winding avenue
      (`pagePositions()`), stars sized by distance and fading into haze, circle rings tilted above the
      avenue; the sky opens with a fly-in from high above down to the juz read most recently; swipe
      up/down (wheel, ↑↓) travels along the avenue, sideways swings round it, with a soft glide; labels
      for circles follow their rings. `cloudSea()` (shared) now dissolves its far edge into the sky dome
      (no hard horizon line in any scene). Flat version unchanged (the 2D dome picture)
- [x] ~~L7 Kids path in 3D~~ — **removed by the owner on 2026-10-28** ("keep it 2D, light performance"): the Kids space always shows the 2D lantern path with Noor and the constellations (L7b); `src/ui/kidsSky.ts`, `src/light/scenes/kidsPath.ts` and the "Lanterns in 3D" switch are gone. As built
      (built 2026-10-10: `src/light/scenes/kidsPath.ts` — the 38 surah lanterns (round paper, thin caps)
      float over a soft cloud sea and wind away into the distance in the 2D path's own wave
      (`lanternAt(i)`), soft dots between them, haze (fog) far off, motes; dawn palette by day, night
      with stars in dark mode. Learned = lit from inside with a warm glow and flame; next = a breathing
      ring; lanterns the camera has passed fade out. The camera glides along the path behind and above
      the lantern in focus, looking ahead. Noor rests beside the next lantern; when a lantern was just
      lit (`kidsBloom`) it blooms, Noor arcs over to the next one and the camera follows. On the light
      dawn sky the ring and Noor are painted warm (additive light would vanish). `src/ui/kidsSky.ts`
      mounts it over the Kids home: the 2D path's own stops (links + surah names) are placed every frame
      on their lantern's projection and scaled by distance (labels hidden when far), so taps, keyboard
      focus and screen readers work as before; swipe up/down or the wheel glides along the path (soft
      glide after letting go; a swipe never opens a lantern), focusing a stop glides to it.
      `LightStage` gained `afterFrame`. Parent sheet → Show → **Lanterns in 3D** (`kidsSettings().sky3d`,
      on by default). Flat quality (reduced motion, battery saver, no WebGL), the switch off, or the
      fps watchdog → the 2D path, unchanged)
- [x] L7b Kids path data + Noor in 2D + surah constellations (2026-10-10): `src/data/kidsPath.ts`
      (no drawing, no three) holds the path for both versions — order (`KIDS_SURAHS`), `kidsPathState()`
      (lit / next / just-lit bloom / focus), the wave (`wave()`, `pathPoint()`), `bloomNext()` /
      `takeBloom()` and `constellation(surah, ayahs)`: one star per ayah, ayah 1 in the middle, a
      loosened sunflower spread, each star joined to the nearest earlier one (seeded per surah). 2D path
      (`showKids()`): the same layout as before; a learned lantern has its constellation (SVG) up and
      away from its name, whose stars come out in ayah order when it blooms; **Noor** (`src/ui/kidsNoor.ts`,
      CSS only: warm core + soft halo + a 4-light trail shown only while gliding; no face/body; silent)
      rests beside the next lantern (above the last lit one when all are lit) and, after "We learned it",
      brightens beside the lit lantern and glides over to the next (3.2 s). Listen & repeat: Noor in the
      corner of the controls row (never near the Arabic) — breathing at rest, a soft swell on each word
      start from the timings while the reciter plays, warmer and slower on "Your turn", brighter ~2 s on
      "Well done" and on "We learned it" (the path opens 1.4 s later). Reduced motion: no breathing,
      swells or star stagger; a glide becomes a fade out and in. 3D path: the same constellations as
      glow points + soft lines beside each lit lantern (`kidsPathScene(count, night, surahs, ayahs)`,
      built on first light, drawn star by star on a bloom); the 2D Noor and SVG stars are hidden there
      Fix (2026-10-11, owner: stuck on the last ayah): a surah's last timing runs past the end of its
      recording (e.g. An-Nas 40.91 s of 40.0 s), and the phone never reported the end, so listen &
      repeat waited for ever. Now the last ayah stops 0.8 s after its last word, and a playhead that
      stops moving within 1 s of the last word (or for 4 s anywhere in the kept recording) also ends it

### Phase 8 — Me tab: streaks, goals, dhikr, widgets (owner request 2026-10-28)
Owner decisions: a daily streak with a living flame (a day is lit by meeting one daily goal — owner decision 2026-10-28; at first by opening the app), a free streak
freeze each week, a friend can relight a lost streak; honest page counting (a page counts only after
it has been on screen for the reading time, default 1½ min, owner-confirmed; read-aloud check later);
stats for week / month / all time; daily goals incl. dhikr (tasbih, istighfar, tahleel, hawqala,
morning adhkar from a published source, never written by us); milestone badges; My library; widgets
(streak, tasbih, daily ayah, prayer times; prayer times on the lock screen). No reading calendar, no
duas/reflections section in Me.
- [x] M1 Me screen `#/me` (`src/ui/me.ts`, the Me tab now opens it; ☰ still opens the menu, and
      Me → Settings and more opens it on the mushaf): flame (`src/ui/flame.ts`, SVG + CSS, tiers at 7 / 30
      days, out = ember + smoke, still with reduced motion / old-phone mode), this week's days, weeks in a
      row (≥ 3 lit days), freeze (one a calendar week from Monday, used by itself for a missed day; plus
      one **extra freeze every 30 days** for a second missed day in a week, owner decision 2026-10-31, `State.extra`; if the
      missed days cannot all be covered the flame goes out and `lost` is kept 2 days for a friend's
      relight), best. `src/data/journey.ts` (localStorage `journey`, this device): `recordOpen()` (main.ts,
      on start and when the app comes back; not in the Kids space), `countPage()` (ayat starting on the
      page; a surah is finished when all its pages were counted since its last finish, within 60 days),
      `addListen()` (player: recitation actually played), `reelMade()` (export), `stats()`. The mushaf's
      read timer counts visible seconds only: `pageSeconds()` (1 / 1½ / 2 / 3 / 4 min, set in Me) logs the
      page (`readLog`, now also used for the stats); Ramadan's portion keeps its 20 s
      Second pass (owner request 2026-10-28): the flame is a bold streak icon (rounded flame with a curl,
      inner flame, core, glossy highlight; gentle sway) on the Me card and the streak widget; the card is
      compact (76 px flame beside the count); "Your week" folded into the stats (this week's tiles show ▲/▼
      against last week); badges show 4 (earned, then the closest) + "All n of 20"; the settings (reading
      time per page, prayer location / method / Asr / lock screen, dhikr reminders, then the app menu) moved
      to `#/me/settings` (⚙ in Me's top bar). **What lights the flame** (owner decision 2026-10-28, "any one
      goal met"): a day is lit (`DayRec.f`, `lightFlame()`) when one of the day's goals is met or one page was
      counted (`anyGoalMet()`; with no goals set, opening the app does), checked by `rewards.ts` after the
      app was opened that day (not from the Kids space); missed days are settled once per day (`settle()`:
      freeze or the flame goes out); widget strings say "Meet a goal today to keep it"
      **Rewards** (owner request 2026-10-28): nothing pops up by itself; a met goal or a new badge waits on Me
      with a glowing **Claim** (`src/data/claims.ts`; `DayRec.cl`, `State.claimed`; a dot on the Me tab).
      Claim plays a moment (`src/ui/celebrate.ts`, SVG + CSS + a spark canvas `src/ui/sparks.ts`; the button
      becomes a seed of light that flies to the centre, gathers and bursts): **lantern** (a daily goal),
      **star window** (every goal), **rising flame** (streak badges), **rosette** (first surah, 10 surahs, a
      juz, 100 ayat memorised, 10,000 dhikr), **Khatm** (doubled rosette, halo, date), **medal** (the rest).
      Vibration on each beat, no sound; reduced motion → the still end picture. The first look at Me after
      the flame is lit, it *catches* on the card (flare, sparks, the count ticks on). **Goals engine**: a
      starting pace (Gentle / Steady / Devoted, `PACES`), at most one weekly suggestion (`goalTip()`: met on
      ≥ 5 of 7 days → a step up; ≤ 1 while the app was used ≥ 3 days → a step down; never automatic),
      **your own goals** (≤ 5: a name, once or ×2–20, every day or chosen weekdays; `DayRec.cu`) counting
      like any goal. **Sync** when signed in (`src/cloud/sync.ts`): each device's journey + reading log as
      its own `user_docs` row (`state` / `journey:{device}`), others kept in localStorage `journeyOthers`
      and read combined (`view()` in journey.ts: counts added, flags and lists joined, a freeze released
      when another device lit that day; `readLogAll()`); goals as `setting` / `goals`, the newest set wins. Sync fix
      (owner report 2026-10-31): the missed days are settled again when another device's journey arrives
      (`resettle()`; the app opens before the pull, so a new or stale device showed the flame out or used a
      freeze), an extra freeze counts only where a day still needed it, a waiting push is sent when the app
      is hidden (timers stop there), another account's devices are dropped on an account switch, and the
      journey plan + page reading time are synced prefs (`journeyPlan`, `pageSeconds`).
      **Everything syncs** (owner report 2026-11-11, "every piece of data"): `src/cloud/kv.ts` mirrors every other
      localStorage key as a `user_docs` row `state/kv:{key}` = `{v, at}` (Learn path, page memory, weak words, adhkar /
      du'a progress, room, character, styles, Ramadan, history, settings…); new keys sync by themselves unless listed as
      device-only (`DEVICE`: caches, downloads, install id; prefixes `sb-`, `flag:`, `kids`, `debug`). Data from before
      linking is merged, never replaced (objects key by key, lists joined, numbers the larger, dated records the newer);
      progress keys (`UNION`) always merge; after that the newer change wins (deletions too). Locations are stripped
      (`STRIP`) and kept on the device; values > 300 KB stay local. A pulled row that cannot be merged is skipped, a
      refused batch is retried row by row and the refused keys show in the sync status, so one bad item never stops
      the rest. A change saved while the app stays open is looked for once a minute. Server-side progress (Ranks points, XP, challenges, friends, pacts) is already the account's. Tested with two browsers against a fake Supabase (streak, Light, trees, path, styles, theme, app icon, settings match). Sync pass (2026-11-11, measured at 4× CPU on 4G with a year of data): each device's journey is sent in parts
      (`src/cloud/syncDocs.ts`): `journey:{device}` holds this month's days and everything but the page times (`from` = its first
      day; older app versions sent the whole year here, still read), `jm:{device}:{YYYY-MM}` each earlier month, `jm:{device}:pages`
      the page times, a month no longer kept goes as deleted — a tasbih tap sent ~96 KB, now ~3 KB; `syncMeta` keeps fingerprints,
      not whole documents (~100 KB → 3 KB rewritten each round); the minute check reads only keys written since the last look
      (`Storage.prototype` setItem/removeItem marked in kv.ts, other tabs by the `storage` event; a round still looks at all);
      the merging (`syncDocs.ts`) loads with the first round, out of the first load. A quiet round = 1 small read, nothing sent. **Sync you can trust** (owner question 2026-11-11, "users must not think their data is lost"): an open app pulls every 2 min
      and when Me / Learn / Ranks open (`freshen()`, unless a round ran < 30 s ago); a new phone shows "Bringing your progress…"
      on the streak card (a small flame, no lost-streak line) until its first pull (`firstSyncPending()`, `syncMeta.synced`); a
      status line under the card (Syncing… / Synced · n min ago / Saved on this phone · syncs when online), tap it or pull Me down
      to sync now; progress merged from another phone while Me is open counts up with a "From your other phone" note
      (`sync-arrived` event too). Supabase Realtime is not used: the free plan allows 200 connections
      **Never emptier** (owner report 2026-11-12, "it says synced and the streak, Light and goals went back to zero"): a phone
      whose storage came back older or empty but kept its install id (an Android backup restored, data cleared) never pulled
      its own rows (the pull skips this device's writes) and then pushed its emptier journey over them, deleting months too.
      Now: journeys only ever grow (`src/data/journeyMerge.ts`, lazy: days, flags, claims and Light joined, counts the larger;
      `m` stays the device's own); once a session — and whenever the journey holds far fewer days than it last sent
      (`syncMeta.ownDays`) — the round fetches this device's own rows newer than it knows (`syncMeta.own`, the server's
      `updated_at` returned by the upsert) and joins them in before anything is sent (`mergeOwnJourney`, `mergeOwnLog`;
      kv, garden, goals, drafts through their usual merges); a month part is sent as deleted only when older than the days
      kept (`keptFrom()`); a device holding a fuller copy of another device's journey than what arrived sends it back joined
      (`syncMeta.heal`), and that device takes it in. Tested: restored backup, wiped storage (same id), only the journey
      lost, fresh install, server already emptied (healed from the other device)
      **Theme colours** (owner request 2026-10-28): the flame (tiers 1–3; the out ember too), completed goal
      rings, Claim buttons, the tab dot, the relight page and every reward moment (art, seed, sparks, rays)
      follow the chosen Theme colours gradient: `rewardPalette()` / `rewardCss()` in `theme.ts` (`--rw-*`);
      the Android widget flame keeps its fixed warm colours.
      **Streak moment** (owner request 2026-10-28, after a Duolingo reference): the flame is a chunky
      two-tone streak icon (main tip leaning right, a small bump on the left, a round inner drop; app and
      widget drawables); the week row shows a check in a theme-gradient circle for each lit day; the card's
      flame breathes; once a day, the first time Me is open after a goal lit the flame (and only while no
      sheet, tasbih or reward is open), `src/ui/streakMoment.ts` plays: the flame springs up from a burst,
      the count rolls from yesterday's number to today's, today's circle stamps in its check, Continue
      (pref `flameSeen`; reduced motion → the still end picture)
      **Light (Noor)** (owner decision 2026-10-28, "Light (Noor), private"): each claimed reward adds Light,
      stored per claim in `DayRec.n` (id → amount; the same claim on two devices counts once, merged by max):
      `lightFor()` in `goals.ts` (pages 10/page, memorise 15/ayah, reels 10, dhikr 5/10/20/40 for 33/100/300/1000,
      adhkar 15, own goals a fixed 10), `ALL_LIGHT` 20 for every goal met, `BADGE_LIGHT` 25/50/100/200 by tier.
      The moment shows "+N Light" counting up; under today's goals a strip with a lantern filling with this
      week's Light (against 7 × `dayLightMax()`) + today / week / month, tap → "Your Light" sheet (+ all time,
      a line that it is not a measure of reward); stats tile Light with ▲/▼. No leaderboard, never shared
      Speed: streak() and stats('all') are memoised per change, goals parsed once per change, rewards and
      the Me screen repaint at most once a frame, the streak card only when it changed
- [x] M2 Daily goals (`src/data/goals.ts`, localStorage `goals`; Me → Today's goals + Edit): pages read
      (counted pages), ayat memorised (+/− by the user), reels made, dhikr on the **tasbih counter**
      (`src/ui/tasbih.ts`: Subhan Allah, Alhamdulillah, Allahu Akbar, tahleel, istighfar, hawqala; targets
      33–1000; ring, vibration, Undo) and the morning adhkar as a "Mark done" (no adhkar text yet: it will
      come only from a published, cited collection). A day with every goal met is marked (`g`).
      **Your week** (this week since Monday vs last week). Stats also show juz finished, ayat memorised,
      dhikr. **Badges** (`src/data/badges.ts`, 20: streak 7/30/100/180/365, pages 1/100, surahs 1/10, a juz,
      Khatm = all 604 pages counted, memorised 10/100, dhikr 1k/10k, 10 h listening, reels 1/10, goal days
      7/30) drawn by `src/ui/badge.ts` (eight-pointed star medallion in bronze/silver/gold/emerald, line
      icon, a passing shine; grey with progress while locked; tap → goal + progress or date earned).
      `src/ui/rewards.ts` checks goals and badges on every journey change (toast, or the badge sheet in Me).
      **My library**: bookmarks, reels and drafts, the last pages read
- [x] M3 **Prayer times** (`src/data/prayer.ts`, `adhan`; Me → Prayer times): location rounded to 0.01°
      (never sent), method guessed from the time zone (12 methods, changeable), Asr Standard / Hanafi,
      next prayer + today's six. **Dhikr reminders** (Android; Me → goals: 06:30 / 09:00 / 13:00 / 17:00 /
      21:00, daily local notifications, ids 3000–3004 → `#/me`). **Android widgets** (`src/ui/widgets.ts` ⇄
      `WidgetsPlugin.java`, SharedPreferences `widgets`): `StreakWidget` (flame vector lit / low / out,
      days, this week, weeks; works out yesterday/today itself until the app opens), `TasbihWidget` (tap
      to count, ⟳ next dhikr, progress to the goal; counts kept natively until the app takes them into
      the journey on start/resume), `PrayerWidget` (next prayer + today's times, 14 days handed over);
      **lock screen**: an optional silent ongoing notification "Asr · 15:42" with a countdown
      (`Widgets.prayerTick()`, channel `prayer_next`, id 7400), moved on by an inexact alarm at each
      prayer (`PrayerAlarm`, also after boot / update / clock change). Manifest: coarse location, boot.
      The daily ayah widget is unchanged. Only verifiable on the phone (Java checked with javac against
      the Android 15 framework jar)
- [x] Streak card widget (owner request 2026-11-30, "exactly the same" as Me's card): the Android streak widget shows the Me
      tab's card itself — the sky of the hour, the user's character (as the day would show it), the flame, the count, the
      week and, where it fits, the chips. `src/ui/streakCard.ts` lays the card out off screen with Me's own classes at the
      widget's size (`Widgets.status().streakSizes`, dp; a shorter widget gets the card laid out larger and scaled down, a
      short wide one the one-row form), inlines every computed style into an SVG foreignObject (fonts embedded) and draws a
      WebP for each sky still to come today and every sky of tomorrow (`cardJobs()`, sky starts as Me's `paintSky`:
      `skyTimes()`); only cards that changed are drawn again (localStorage `streakCardSig`), one at an idle moment at a time
      (`streakCards()` in widgets.ts, after each widget update). `WidgetsPlugin.streakCard` / `streakCards` keep them in
      `files/streak/{day}-{sky}-{w}x{h}.webp` with the sky times; `StreakWidget` shows the one for now (decoded ≤ 400,000 px,
      RGB_565 dithered, nearest shape when resized), redraws itself at the next sky change (alarm 7411) and falls back to its
      own drawing (`drawPlain`) without pictures (before the app made them, or two days without opening it). Still: a widget
      cannot play a loop; a tap opens `#/me/streak`. iPhone: with the other iPhone widgets, once the App Group exists
- [x] M4 Friend relight: migration `20261028000000_m4_relight.sql` (`relights`: 10-char code, owner's first
      name, streak, 1–3 missed days, 48 h; no table access; `ask_relight` (Google accounts only, 3 a
      week), `relight_preview` (anon too), `give_relight` (another Google account, once, 10 a day),
      `take_relights` (owner, once); pgTAP `relight.test.sql`). App: Me hero → "Ask a friend to relight it"
      (`src/together/relight.ts`: share sheet / copy link `#/relight/{code}`), friend's page
      `src/ui/relight.ts` (the ember catches; sign-in first, resumed after), the owner's app takes relights
      on start / resume / Me (`journey.revive()`: missed days → `revived`). Privacy page updated
- [x] M3c (owner request 2026-10-29): **location** via `@capacitor/geolocation` in the app (`src/data/location.ts`;
      the WebView's own geolocation failed although the permission was granted), clear messages for denied / off /
      timeout; the **☰ menu is gone** — its items live in Me → ⚙ (Reading, Prayer, Widgets, Reminders, Your Quran,
      App; mushaf-bound ones open the mushaf with an intent: bookmarks, reflections, ramadan, tour, `page:N`); the
      device check ⚙ on the surah list is now a Settings link (Device check stays in the studio's quality menu);
      a **Light chip** (`src/ui/lightChip.ts`) in the Me and studio top bars; **streak + tasbih widgets redrawn**
      in the theme colours (`WidgetArt.java`: night background, the app's flame, Mon–Sun checks, ring; data
      `theme`, `streak.hist`, `letters`); **prayer + daily ayah widgets** on the same themed night card (next prayer's
      column in a pill); **daily ayah in Arabic** (Me → ⚙ → Widgets → Today's ayah: Arabic / translation,
      `dailyWidgetLang()`): the app draws the next 21 days' ayat in its Quran font as PNGs (`arabicPicture()` in
      `morning.ts`) → `DailyPlugin.store` writes `files/daily/{key}.png`; without a picture the translation shows
      Prayer reminder sounds **Adhan (opening)** / **Full adhan** (`prayer_adhan_full.ogg`, channel `prayer_adhanFull`; swiping the notification stops it) (owner request 2026-10-29, default for new settings): the opening
      "Allahu Akbar, Allahu Akbar" (21 s, faded, `res/raw/prayer_adhan.ogg`, channel `prayer_adhan`; a copy in
      `public/sounds/` plays when the chip is tapped) cut from a recording the owner supplied and approved
- [x] M6 Goal notes + butter pass (owner request 2026-10-31, front-end plan step 1): `src/ui/nudges.ts` — when a
      goal or every goal is met, a soft banner at the top in the app (tap → Me; not on Me, the studio, the Kids
      space or over a dialog) or, with the app in the background (listening), an Android local notification
      (id 3200, ≤ 2 a day, none 22:00–06:00); "your freeze kept your flame" once in the app; **evening reminder**
      (ids 3100–3106) at a chosen time 18:00–22:00 for the next 7 days, today's skipped once the flame is lit,
      rescheduled on every journey change / return (a week without the app ends them). Me → ⚙ → **Goal notes**
      (each kind on/off, the time); asked once after the first Claim (`nudgeAsked`). Tapping a note (banner or
      notification, `extra.focus`) opens Me with the waiting Claim scrolled into view and glowing (`meFocus`). Rewards check runs on a
      timer while hidden. **Butter pass**: motion tokens (`--dur-1…4`, `--ease-spring` via `linear()`), press
      feedback (`scale` on chips, buttons, tabs, tiles), goal rings and the Light lantern fill from their last
      value (`@property --ring-p`), a ring pops when met; reading: a line of light along the page's bottom edge
      + "3 / 5 pages today" when a page counts, and a **surah / juz finished** card (`src/ui/pageMoments.ts`)
- [x] M7 Every reel is an ad (owner request 2026-10-31, front-end plan step 2): the export caption ends with
      "Make this reel yourself in Ayah Studio: {link}" — `#/t/{s}/{a-b}/{reciter}[/vibe:id|style:id]` (the look only
      when the reel still matches one of our vibes/styles, `currentVibe()` / `currentStyle()`); the route stores
      it in sessionStorage `reelTemplate` and opens `#/reel/…` as a new reel with that reciter (if it covers the
      surah) and look, on Quick reel → Finish. Share (Android) sends the caption with the video and copies it to
      the clipboard (Instagram/TikTok drop shared text). **Template of the week**: `look` in
      `public/data/trending.json` (+ its `ayah`, `reciter`) → Create sheet "This week's template" (`weeklyTemplate()`)
- [x] M8 First days (owner request 2026-10-31, front-end plan step 5): `src/ui/firstSteps.ts` — when the tour
      closes and no pace is set, **How much each day?** (Gentle / Steady / Devoted, Later) so the first flame can be
      lit on day one; on the 2nd and 3rd day the app was opened a **Day 2 / Day 3** card on Me (listen while you
      read → the mushaf; make your first reel), once each (`dayCard`). Android **app shortcuts** (long-press the
      icon: Continue reading, Today's goals `#/me`, Search `#/search`, My reels `#/drafts`; `res/xml/shortcuts.xml`,
      the address goes through `MainActivity.EXTRA_HASH` like a widget tap)
- [x] M9 Journeys + Today card (owner request 2026-10-31, front-end plan step 7): Me → **Today** (`src/ui/todayCard.ts`)
      under the streak: the journey's portion for today with a bar, "n pages today · read / total", Open (the first
      unread page), or Continue reading + Start a journey; on Fridays "Read Al-Kahf" (first unread page of surah 18
      today). Journeys (`src/data/journeys.ts`, localStorage `journeyPlan`, one at a time): Khatm in 30 days, Juz
      'Amma in 30 days, Khatm in 6 months; progress = the plan's pages counted since it started
      (`pageReadSince()`), today's portion = pages left over days left (a missed day spreads out)
- [x] M10 Morning & evening adhkar in the app (owner request 2026-11-03, "loyalty: say them here, not in another app"):
      no more "Mark done". The goal opens a full-screen session (`src/ui/adhkar.ts`): one dhikr at a time with its
      meaning, its count and its source, a big counter tapped each time it is said, dots to jump, swipe / ‹ › to move,
      text size, meaning on/off; a dhikr said in full adds Light (2 / 3 / 5 / 10 by count, `dhikrLight()`, claim id
      `ak:{s|m}:{id}`) and moves on; all said → `DayRec.ad` (morning) / `am` (evening), then Claim (20 Light) in the
      session or on Me. Progress is kept for the day (localStorage `adhkarProgress`). **Evening adhkar** appear in the
      goals from Asr (`eveningFrom()`: today's Asr from the prayer settings, kept in `asrToday`; 15:00 without a
      location); Me also has Morning / Evening adhkar links even when the goal is off. Data `public/data/adhkar.json`
      by `scripts/make-adhkar.mjs`: Hisn al-Muslim ch. 27 (Arabic: hisnmuslim.com via YousefAsalya/Islamic-Pro-azkar-API,
      MIT; English: Darussalam via @kazishariar/morning-evening-adhkar-data, CC BY 4.0); Quran parts (Ayat al-Kursi,
      Al-Baqarah 285–286 in the evening, Al-Ikhlas / Al-Falaq / An-Nas ×3) from our own KFGQPC text + Saheeh
      International; the book's own evening wording replaces the words it names; counts checked against the book
      (25 morning, 23 evening; strings `src/i18n/adhkar.ts`)
- [x] M11 Reward chests (owner request 2026-11-03, "like Duolingo"): every goal row in Me has a progress bar and a
      chest holding its Light (`src/ui/chest.ts`, SVG drawn in code): wood ≤ 10, brass 15–20, cedar with a star 25–45,
      emerald and gold 50–99, pearl and gold with light 100+ (`chestTier()`). Resting (breathing, muted) until the goal is
      met, then shaking with the lid peeking and light behind it (heavier chests shake harder and slower), open once
      claimed. The amount inside is always shown; since 2026-11-24 (owner pick, "like Brawl Stars") taps can upgrade it
      ×2 / ×3 / ×4 at random (about 1 in 7 / 20 / 70, `rollUp()` in me.ts, never below the seeded ×2 surprise; `Moment.up`:
      the badge climbs on random taps before it can open, the extra chests drop in beside it), only ever adding Light. A day chest row for every goal met
      (`ALL_LIGHT`) replaces the Claim-all button; the adhkar session's finish shows its chest too. Tap → full-screen
      moment `kind: 'chest'` in `celebrate.ts` (shakes `tier + 2` times, bursts open, rays, sparks by tier), then the
      Light flies as dots into the Light chip at the top, which counts up (`flyLight()`, `lightChip.ts`). Badges keep
      their medal moments
      Tap to open (owner request 2026-11-09, "interactive… the things won inside the chest"): the chest drops in and waits
      ("Tap the chest to open it", 3 taps, 4 from 25 Light, 5 from 100; a dot per tap); each tap jolts it, sparks fly from
      the finger, another crack lights up and the seam glows brighter (`--crack`); the last tap bursts it open and the
      prizes come out of its mouth one by one in an arc, each landing on its own card (`Moment.loot`: `light` counting up,
      `freeze`, `item` with its own art + label, `rare`), then the title and Alhamdulillah. A tap while they come out shows
      them all. Goal / adhkar chests hold their Light; a Ranks prize holds its Light, the trophy, the freeze (#1) and the
      week's jewel avatar or rare frame. Enter / Space taps; reduced motion → the open chest with every prize. Styles in
      `src/ui/celebrate.css` (lazy)
      **Reveal pass** (owner report 2026-11-26, "the last opening reveal frames lag a bit … smooth on any phone"): the burst is
      spread over four frames (chest + sound + sparks, then the flare, its sparkles, then the character's cheer; was one
      ~165 ms task at 6× CPU); flare pieces are drawn into bitmaps while the chest waits (`warmFlare()`; an SVG picture was
      parsed and recorded in the burst's frame) and leave once played; the reveal's kicker scales instead of animating
      letter-spacing (a layout every frame), the rare wash and the charging glow fade by opacity only (a background /
      `filter` repainted every frame), the "Rare" ribbon is laid out with its card, the chest keeps its layers through the
      reveal, the counting Light lays out only its own box; rig gestures keep only the keyframes a straight line would not
      give back (a cheer 470 → 151); the smoothness meter counts one moment in four (its rAF cost ~20 % of the main thread).
      6× CPU: longest main-thread task around the opening 109–277 → 50–110 ms. Bench: `bench/unlock.html?chest=N&light=L`
      **Slowest phones** (owner report 2026-11-30, "lags on x12 phones"; blank purple screen from the duel page's last-week chest):
      a moment opens inside the open modal dialog when there is one (`mountMoment()` in juice.ts; it used to sit under the
      top-layer dialog, hidden and inert, while `cover()` hid the dialog's page, leaving its background; back revealed the chest).
      **Light moments** (`momentLight()`, localStorage `momentLight`): on in old-phone mode, or set by `watchMoment()` once
      long tasks take > 1/8 of a moment; then the character is two still pictures (`lightActor()` in actor.ts, ~450 → 3 elements),
      sparks and flare run lighter, and a chest tap moves only the chest (`.cel-easy`). The gift calendar opens in an idle moment
      and loads the chest code while it shows. Bench: `BENCH_PAGES=1 npx vite build && DIST=dist-bench node
      scripts/reward-bench.mjs [cpu] [runs]` (calendar, claim, taps, prizes, goal chest; main-thread ms from the trace,
      `LIGHT=1` / `FULL=1` / `LITE=1`). 12× CPU: calendar chest taps long tasks 1691 → 469 ms, work per tap 962 → 666 ms
      **Craft pass + sounds** (owner request 2026-11-10, "inspired by Duolingo… lets try sounds"): `src/ui/juice.ts` — spring
      physics on WAAPI (`spring`, `squash`, `popIn`, `bump`: overshoot, then settle), `tick()` counters that pop on each step,
      `combo()` ("2 in a row" pill when rewards are claimed within 2 min of each other, sessionStorage `celCombo`) and **Noor**
      as a sprite (`noor()`: a floating light that hops on each tap, cheers when the chest bursts, glows) in the chest and streak
      moments. Chest: JS drop-in with a squash on landing, an anticipation crouch before the last tap, prize cards squash as they
      land, the Light flies to the chip led by a bigger light, the chip bumps and ticks as the dots arrive. Streak and Ranks
      moments get the same springs and sounds. **Sounds** (`src/ui/sfx.ts`, Web Audio, no files): shaped noise + a soft low
      thud only — tap, open, pop, shimmer, whoosh, tick; never music or instruments, never in a reel (rule 3); silent while a
      recitation plays (Media Session), in the Kids space, when the page is hidden, and when switched off in Me → ⚙ → App →
      Reward sounds (localStorage `rewardSounds`, on by default). Smoothness: sparks capped at 220 (110 and half bursts in
      old-phone mode, dpr 1.5), ready chests pause their shaking while off screen (IntersectionObserver, `.chest.off`)
      Speed pass (owner "do 2 to 4", 2026-11-10): the flying Light is one canvas (`.lt-fly-layer`) instead of a node per dot;
      the moments' styles moved out of the first load into `src/ui/cel.css` (imported by celebrate / streak / rank moments;
      first load 138.0 → 136.2 KB); a ready chest on screen preloads `celebrate` and warms the sound engine (`warmSounds()`)
      while idle; a tap during a non-chest moment plays the rest at once (`skip()`), a second tap closes; sparks watch the
      frame time and drop to half the sparks at 1× resolution when frames average > 26 ms; moving parts get GPU layers only
      while they move. Measured at 6× CPU throttle (Chromium): chest ~52 fps, lantern ~57, streak ~56
      Smoothness pass (owner 2026-11-10, "a bit laggy … without losing any of the quality"): a moment's sky is opaque (no
      full-screen backdrop blur, which was redone every frame); once it has faded in the screen behind is hidden and its
      animations are paused (`holdPage()` in `juice.ts`: class `cel-held` on the animating elements, `cel-cover` on html),
      released as the moment fades out; sparks keep their box size from a ResizeObserver (reading it each frame forced a
      layout per frame); the chest beam lost a 2 px blur and the streak flame's 28 px drop-shadow became a soft light
      behind it; the Me flame and badge shines pause off screen (`offscreen.ts`, `.anim-off`). 6× CPU throttle: chest
      19 → 37 fps, big chest 22 → 40, lantern 28 → 48, streak 26 → 39, Me 37 → 48 (scrolling 44 → 56)
      **Feel pass** (owner OK 2026-11-10 after recordings): each sound carries its own vibration, sent after the audio output latency
      so both land together (vibration also with sounds off); pitch varies ±6 % each time, prizes landing in a row climb a
      pentatonic scale; from the third reward in a row (`combo()` ≥ 3) a chest takes one tap fewer, drops in and pours faster;
      a rare prize (`rare` item) or a 100+ chest gets a slow gather (`.cel.charging`: the room dims, the seam blazes, `sfx.rare()`
      swell), a double burst with a gold wash (`.epic`) and the rare card lands with a ring and a "Rare" ribbon. Characters
      (`figure.ts`): head sway, breathing shadow, and in the builder a hop with crouch / stretch / squash on each change (a nod for
      head parts), a glance or fidget every 4–7 s, Surprise me shuffles through looks, Wear it cheers with sparkles
      **Shop items redrawn** (owner request 2026-11-13, "make each and every item in the shop desirable"): avatars are
      medallions by kind (`medallion()` in `rankAvatars.ts`): free ones enamel with a raised white emblem, shop ones night
      enamel with a gold khatam, gold beads, stars and a raised gold emblem, Sun-tier ones a sunburst, champions emerald and
      gold, jewels a cut stone (table + 16 facets, sparkles); the 12 line symbols became solid two-tone emblems (`GLYPHS`:
      a lit lantern, crescent and star, khatam, palm with dates, dunes under a sun, waves, snowy peaks, dome, mihrab, rahl with
      a mushaf, sun, drop). Names for avatars 24–51 and frames 1–13, English and Arabic (`lookName(kind, n, ar)`). Room: rugs
      shown from above in the tiles (`rugTop()`), carved arches with lamps, cedar panels with stars under a brass rail, veined
      marble, an embroidered pouf; the kurta's vest edged in gold with paisleys, the embroidered abaya with a vine of flowers,
      a jewelled collar and a band of diamonds; the freeze a cut crystal
      **Premium characters** (owner request 2026-11-14, "Duolingo premium quality … see the beauty of what they chose"; preview
      artifact QwsVtqPtNjE4AWkNMqkTNb): eyes are a white with a deep brown iris and catch lights (`glossy()`; grown-ups a skin
      lid, men calm with one small catch light, `CALM`), lips a natural skin tone for men and under beards (`LIP` / `LIPB`),
      beards that grow from the sideburns under the hair along the jaw, cheeks clear above a soft cheek line meeting a fuller
      moustache, open round the mouth (`beardOf()`; owner 2026-11-14: "the beard is not properly shaped, properly put on his
      head"), no blush on a grown man unless he chose it, grown-ups a nose, no white plastic streaks (`shine()` is empty), hair over a skull cap that follows the face so no
      temple shows (`hairFront()`), tapered sleeves with cuffs (`arm()`), mitten hands (`mitten()`), a new robe silhouette
      (rounded shoulders, waist, flare, curved hem) with shoes, a neck and the thobe's collar. New pieces for Light: couture
      outfits 17–22 (`couture()`: kaftan, tatreez thobe, sherwani, Omani dishdasha, kebaya, anarkali), held items 12–17
      (mabkhara, dallah, Moroccan tea, roses, Eid gift, rosewater), worn decorations `acc` 5–10 (pearls, khatam brooch, sash,
      pashmina, crescent medallion, jasmine; lower under a hijab) and room pieces orchid, lemon, kursi, lanterns, qandil, damask
      **Your character in the moments** (owner request 2026-11-10): `src/ui/actor.ts` (`actor()`: the builder's figure from
      `rankFigure` with raised arms for `cheer` / `wave`, plus `hop`, `nod`, `glance`, `sparkle`) stands beside the chest (leans in,
      hops on each tap, cheers when it opens), in the streak moment, in the Monday reveal (cheers up, nods when staying, settles when
      moving down) and waves on Me's streak card (tap: waves again). Nothing without a character. **Podium** (`podium()` in
      `ranks.ts`): the league's / board's top 3 as characters (or their avatar) on gold, silver and bronze steps, risen once a day
      (`rkPodium`), #1 cheers, a tap makes a player hop (yourself: a wave). **Reward art in the character style**: `src/ui/flat.ts`
      (`two()`, `edge()`, `shine()`, `mix()`, `freezeArt()`) — chests, badges, trophies, tier emblems, avatar discs, frame rings
      and laurels redrawn flat two-tone with a chunky edge (class names and chest geometry kept for the cracks); the freeze also
      shows in the shop. Garden decorations left out (the Learn path replaces the grid). **Frames like jewellery** (owner: "way more premium"):
      `frameArt()` in `rankAvatars.ts` — metal rims with depth (`rim()`), gems, laurel leaves, pearls, mosaic tiles, lanterns,
      a rosette; frames 4+ carry a glint that travels round the rim (SMIL, none with reduced motion). **Character by default**
      (owner decision 2026-11-10): with no character, Me shows a dashed outline "Make your character" (the builder, starting
      from a ready-made one) and Ranks the builder card above the league; the builder works signed out (`setFigure()` keeps it
      on the device, `sendLocalFigure()` sends it once signed in, `rankFigureSent`); symbol discs stay as an option
      **Wardrobe** (owner request 2026-11-10, "pieces by rarity, no limits"): 15 earned pieces (`WARDROBE` in `figure.ts`:
      Cute / Rare / Epic / Legendary), never sold. The week's top 3 win the week's piece (`rank_prize_piece()`, 6 in turn;
      `rank_prizes.piece`, checked by `rank_set_figure`; migration `20261110900000_rank_prize_pieces.sql`); streaks of 7 / 30 /
      100 / 365 days (best streak) and the seasons (Ramadan, Eid al-Fitr 1–3 Shawwal, Dhul Hijjah 1–9, Eid al-Adha 10–13; Umm
      al-Qura) give the rest (`src/data/wardrobe.ts`), waiting in a chest on Me (`src/ui/wardrobeCard.ts`), then the builder's
      Wardrobe tab (locked pieces can be tried on, not worn). The character follows the day (`dayLook()` in `actor.ts`): morning
      stretch, the mushaf when pages were read today, a lantern after 21:00, dozing once the bedtime du'a is said; its bust sits in
      the page-counted pill; in the overtake moment yours cheers and the passed player's waves back
      **Round 2** (same request): **Your room** on Me (`src/ui/room.ts` + `room.css`, lazy, only with a character): this
      hour's sky in the window, Ranks trophies on the top shelf (`prizeWins()` in `garden.ts`, from the prize decorations kept),
      the best 4 badges below, a framed flame with the best streak, a gold star for a legendary piece; the character sits on a
      cushion (mushaf by day, lantern at night), hops when tapped; Dress up / Share. **Character card** (`src/ui/charCard.ts`):
      1080×1350 PNG, the character cheering (`figureSvg(…, { cheer })`) on its background, streak / pieces / trophies, shared like
      the Monday recap. **Learn path** (`src/ui/pathBuddy.ts`, one call in `learnPath.ts`): stands beside the current step and
      waves; sits under a tree that just grew and cheers; under the last tree when every step is done. **Friend challenges**:
      both characters face each other on steps sized by points (`duo()` in `ranks.ts`); the leader cheers, the other waves
      **Round 3** (owner "all do them", 2026-11-10): **Decorate your room** (`src/data/roomItems.ts`, `src/ui/roomArt.ts`,
      `src/ui/roomShop.ts`, lazy): 19 pieces in five places (plant, side piece, rug, curtains, hanging lantern), common / rare /
      epic for Light (60–300, `rm:{id}` in the shop's owned list, synced), and bronze / silver / gold lanterns only for a week in a
      league's top 3 / 2 / 1 (`prizeWins()`); one piece per place, this device's choice (localStorage `roomLook`); the sheet shows the
      room live on top with the character sitting in it. **Seasonal room** (`seasonArt()`, `seasonNow()`): Ramadan fanous garland +
      a crescent in the window, Eid pennants and lights, Dhul Hijjah white and green pennants. **Gestures in friend challenges**
      (no chat): Salam, MashaAllah, Keep going, a du'a, Race you — one tap, ≤ 5 a day, your character acts it with a bubble, the
      friend's acts the one they sent once when the card comes into view (`src/ui/cheers.ts`, migration
      `20261111100000_rank_cheers.sql`: `rank_challenge_cheer`, `rank_challenge_cheers`, table without access; pgTAP
      `rank_cheers.test.sql`, 10 checks). **Big milestones**: the character cheers beside the rosette and Khatm moments and on the
      surah / juz finished card. **Old-phone pass**: actors off screen pause (`fg-off`, shared IntersectionObserver), the room rests
      after 14 s (SMIL paused, CSS paused) and wakes on view / touch, breathing animations use transform / opacity, never a filter;
      Me idle at 6× CPU throttle ~880 → ~1 ms/s
      **Round 5** (owner "yes to all that", 2026-11-11): **faces** (`figure.ts`: eyes 0–4, brows 0–3, mouth 0–3, cheeks /
      freckles 0–4, older look with grey beard and smile lines; nose and moustache), **expressions** (every actor carries happy,
      wow, sleepy, calm, proud and star faces, shown by class; `actor.face(xp, ms)`: chest "Almost!" wow, epic open star, streak
      proud / star at milestones, Ranks up star; reciting calm), **hair** (hairline, strands; afro, braids, ponytail, white),
      **Ummah dress** (djellaba, shalwar kameez, baju koko, boubou, baju kurung; peci), **hijab styles** (`wrap`: khimar, wrapped
      bun, shayla), **patterns** on outfits, **extras** (`acc`: watch, prayer mat, backpack, siwak). Codes are 22 digits when any new
      part is set, 14 otherwise (migration `20261111300000_rank_figure_more.sql`). **Room**: wall (zellige, panels, arches), floor
      (terracotta, marble, mosaic), window view (desert, sea, mountains, city), new places seat (cushions, pouf, majlis) and pet
      (a cat in four coats: sits, swishes its tail and blinks by day, sleeps curled at night); living items (a sprout that grows
      with the streak, a dallah with steam, a lamp lit at night, books on a rehal, a prayer corner, mashrabiya); special days
      (`specialNow()`: Jumu'ah light, Arafah, Laylat al-Qadr odd nights). **Visits**: a friend's room on Ranks, view only (tap
      their row; `rank_set_room`, `rank_players.room`, migration `20261111310000_rank_rooms.sql`, none when private; pgTAP 81)
      **60 fps pass** (owner request 2026-11-10, "the characters lag when tapped… make every animation 60fps"): moving parts
      are HTML layers the compositor moves without repainting, never animations inside an SVG. Characters (`layer()` in
      `actor.ts`): body, head, raised / waving arms and shadow as stacked SVG copies in `span.fg-lay`; chests (`chestArt()`
      returns `span.ck-art`: aura, mouth, box, lid, glints), flames (`flame.ts`: glow, body, inner flame, embers as `<i>`),
      badge shines (a masked HTML band) and the lantern / star / rosette moments (`lift()` in `celebrate.ts`; motes as `<i>`
      rising in `cqw`) likewise. Keyframes use the individual `translate` / `rotate` / `scale` properties (an animated
      `rotate()` in `transform` re-layerized the page every frame). Sparks draw in a worker on an OffscreenCanvas
      (`sparksWorker.ts`, engine `sparksCore.ts`; main-thread fallback). While a moment covers the screen the page behind
      gets `content-visibility: hidden` (was `visibility`, a 340 ms restyle) and its WAAPI animations pause. Chest styles
      moved to `src/ui/chest.css` (lazy, with `chest.ts`). 6× CPU throttle, headless: character tap 42 → ~50–57 fps, room
      38 → 55, chest 38 → 53, lantern 51 → 58, streak 38 → 57, Me scrolling 59; every picture checked identical
      **Round 4** (owner "yes all that", 2026-11-11): **chest suspense** — the number of taps is hidden and random within the
      tier's range (`CHEST_TAPS`: 3–5 … 5–8, one fewer in a combo), each tap cracks it by an uneven amount (quick taps a little
      more), it strains and creaks on its own between taps, harder as it gives way, and may once lift its lid, flood light and
      slam shut ("Almost!") before it gives; hints Keep tapping… / It's giving way… (the dots are gone). What is inside never
      changes and is always shown. **Each tier its own sound and feel** (`sfx.tap(p, tier)`, `strain`, `almost`, `open(big, tier)`:
      wood knocks, brass rings, cedar booms, emerald chimes, pearl hums; vibration patterns per tier). **Harvest**
      (`src/ui/harvest.ts`): with 2+ goal chests waiting, Me's goals card shows "Open all n chests ★ total" → one moment, the
      chests open one after another (quickening), their Light flying into one total that climbs; a tap plays the rest.
      **Streak milestones** (`src/ui/milestone.ts`): day 7 seven lanterns light up in an arc, 30 lanterns rise up the sides,
      100 dawn (sky warms, sun with slow rays over hills), 365 dawn + lanterns + a crescent with stars; the room's flame frame
      follows the best streak (wood → bronze 7 → silver 30 → gold with gems 100 → crescent on top 365). **Listening**: while a
      recitation plays (`html.reciting`, set by the player) characters sit still, head a little bowed, breathing slowly, taps
      only nod; a surah recited to its end (`recitation-surah` event) makes every character on screen cheer. **Smoothness meter**
      (`src/fps.ts`): every chest / reward / streak / Ranks moment and the harvest record their fps, slowest frame and share of
      slow frames on the device (localStorage `fpsLog`, newest 40), shown in Device check with Clear. The streak moment reads
      positions before changing classes (its first beat forced a ~46 ms layout at 6× throttle). Strings `src/i18n/moments.ts` (`mt()`)
      **Streak card sky by the du'a lantern times** (owner request 2026-11-11): Me's streak card has seven skies like the lanterns —
      before dawn (2 h before Fajr: crescent, first blue line), Fajr (lilac and rose, low pale sun), Dhuhr (clear blue, high sun,
      clouds), Asr (golden afternoon), Maghrib (from 25 min before: orange into magenta, sun at the horizon), Isha (2½ h: deep
      blue, crescent) and the night's sleep (full moon, every star); each with its own horizon (hills, a masjid with lit windows
      after dark) and clouds by day, as background layers; pills on dark glass; the flame sits on a soft white pool on the light skies and a faint light pool on the dark ones so it
      always pops. From the prayer times, else by the hour
      (`paintSky()` in me.ts, `.me-hero.sky-*`, checked every 30 s)
      **Badge moments by tier** (owner 2026-11-12: "lags and a mix of old and new… each animation unique to its tier, 60fps"):
      the old gradient rosette / rays (petals drawn inside the SVG) are gone; `badgeStage()` in `celebrate.ts` gives each tier its own
      moment in its metal (`TIER_C`, CSS `--b0…--b3`, `bm-*` in `cel.css`): Bronze tossed like a coin (flips, squash, dust ring),
      Silver two squares lock into the khatam star + studs + ripple, Gold a sunburst unfolds and turns, laurels sweep up, the badge
      rises, Platinum two petal rings bloom, a pillar of light, the badge drops in, rings pulse, Diamond beams wheel in, light
      condenses into the badge, diamonds orbit, glints twinkle; Khatm adds a breathing halo + outer petals. Sparks, sounds, vibration
      and the wash (lavender / ice) per tier. Every moving part an HTML layer (transform / opacity only); the title no longer blurs
      in. 6× CPU throttle: 29–43 → 52–60 fps
- [x] M10 Weekly goals (owner request 2026-11-09): `Goals.weekly` {pages 0–100, listen minutes 0–300, surahs 0–5,
      reels 0–7} (paces set them too), `weekGoals()` counts Monday → Sunday from the reading log and the journey
      (`DayRec.l`, `s`, `r`); ids `w:{monday}:{kind}`, so each week's chests are new (`weekClaimed()`), plus a chest for
      every weekly goal (`WEEK_ALL_LIGHT` 50). Me → Today's goals shows "Resets in 5 h 12 m" (midnight) and a This week
      block "Resets in 6 d 5 h" (Monday 00:00, `resetsAt()`), kept current by the screen's 30 s tick; Edit has the weekly rows
- [x] M12 Ranks + raised Create (owner request 2026-11-09): tab bar **Read · Learn · Create · Ranks · Me**, Create a raised
      round button in the middle (`.tab-fab`). `#/ranks` (`src/ui/ranks.ts`, lazy, own CSS `ranks.css` and strings
      `src/i18n/ranks.ts`): Google accounts only. The app reports each day's totals of what it checks itself (pages
      counted after their reading time, seconds of recitation played, surahs finished, reels exported; all devices
      combined) through `rank_report()` (`src/together/ranks.ts`, at most every 90 s, today + yesterday); the server
      caps them (60 pages, 3 h, 10 surahs, 3 reels a day), never lets them go down or grow faster than time allows,
      and scores them (page 10, minute 2, surah 30, reel 15, active day 20). Dhikr and Light are never ranked.
      **League**: 15 a league, tiers Lantern → Star → Moon → Dawn → Sun, top 3 up and bottom 3 down (leagues of 8+),
      settled lazily when a player's new week starts (Monday). **Global**: this week / all time, top 100 + your place.
      **My boards**: ≤ 50 people, invite link `#/rb/{code}` or code, ≤ 10 owned / 20 joined. Editable name (≤ 24).
      Rows show places moved since yesterday (green ▲n / red ▼n beside the name, `move`; none on Mondays) and a ▲ / ▼
      on the league rows that move up / down. Migrations `20261110000000_ranks.sql`, `20261110100000_rank_moves.sql`,
      pgTAP `ranks.test.sql` (38 checks)
      Second pass (owner "yes", 2026-11-09; migration `20261110200000_ranks_more.sql`): **avatars only, no photos**
      (24 drawn in `src/ui/rankAvatars.ts`, 12 symbols × 2 colour sets, ring in the tier's colour; `rank_set_look`);
      **private mode** ("Keep my reading between me and Allah": others see "A reader", off the global board;
      `rank_face()`); **a board per measure** (chips Overall · Pages · Listening · Surahs · Reels on Global and boards,
      this week; `rank_measure()`); **weekly quest** (one of pages 50 / listening 60 min / 5 active days / 2 surahs, in
      turn, +50 once, checked by the server in `rank_report`); **rival** line ("Maryam is 92 points ahead. About 10 pages
      passes them."); **last week's result** and **players you passed** as cards (`rankMoments()` / `takeRankMoments()`
      in `src/together/ranks.ts`; the full-screen moments belong to the reward-animation thread); **board goal** (pages
      together this week, set by the owner; `rank_board_goal`); "Points measure effort in the app, not reward with Allah".
      Rows by place (owner request): #1 gold with a glow, #2 silver, #3 bronze (medal discs), 4–10 a soft tint, the rest plain
      **Prizes + Light shop** (owner decision 2026-11-09, "Light + trophies + shop"; migration `20261110300000_rank_prizes.sql`,
      pgTAP 46 checks): when a player's next week starts, last week's top 3 of a league of 3+ (with points) get a prize row
      (`rank_prizes`): #1 300 Light + a streak freeze, #2 150, #3 100, +50 for moving up; shown as a chest on Ranks, claimed
      once (`rank_claim_prize` → `claimGoal('rk:{week}')`, `keepFreeze()`), then kept on the **trophy shelf**. **Shop**
      (`src/data/shop.ts`, Ranks → Shop): streak freezes kept for later (250 Light, ≤ 3; a flame that went out is relit with
      one per missed day from Me, `useFreezes()` → `revive()`), avatars 24–31 (150) and frames 1–3 (200–400) — purchases,
      kept (`fz:`) and used (`fu:`) freezes are `s:…` entries in the garden's `owned` map (synced, merged, a purchase counts
      once; `wallet()` subtracts them), so first load does not grow. **Only for winners**
      (server-checked in `rank_set_look`): avatars 32–35 + frame 4 (Sun tier reached, `best_tier`), laurel frames 5 / 6 / 7
      (a week at #1 / top 2 / top 3), champion avatars 36–39 (1 / 3 / 5 / 10 weeks won at #1). Art in `src/ui/rankAvatars.ts`
      (`avatar(i, tier, size, frame)`, `trophy(place)`). **Weekly prize items** (owner request 2026-11-09, "more prizes … items"; migration
      `20261110400000_rank_prize_items.sql`, pgTAP 50): each week has its own prizes, the same in every league and back
      only after 12 weeks (`rank_prize_item()` / `weekPrize()`): #1 a jewel avatar (40–51), #2 and #3 a rare frame (8–13:
      pearls, crescent crown, mosaic, aurora, lanterns, rosette); `rank_prizes.item`, worn only by their winners
      (`rank_set_look`). Ranks shows "This week's prizes"; Shop → Weekly prizes lists all 18 with when each comes round.
      **Layout** (owner "go" 2026-11-09, Duolingo principles: one job per screen, the list is the hero):
      top bar = a shaking chest while a prize waits (pop-up once a session, `rkPop:{week}`), ✦ Light → Shop, your avatar →
      "You" sheet (look, shop, trophies, how points work); League tab = a hero in the tier's colour (the five tier emblems,
      yours lit, slow light rays) + one strip (quest bar + this week's prizes → sheet) + the list; your row is sticky with
      "n points to pass {rival}". Rare app icons: to come from the themes thread (`ITEMS`, kind `icon`); garden decorations from the garden thread
      **Friend challenge** (owner pick 2026-11-09; migration `20261110500000_rank_challenges.sql`, pgTAP 64): My boards →
      Challenge a friend → a link `#/rc/{code}` (≤ 3 a week, ≤ 10 going); the 7 days start the day the friend accepts; points =
      checked pages × 10 + minutes × 2 from `rank_days` (nothing new reported); two bars on Ranks ("Yusuf leads by 66. About 7
      pages passes them."); two days after the last day each side opens a chest once: won 100 Light, tie 60, otherwise 30
      (`claimGoal('ch:{id}')`). **League's last hours**: Sunday from 18:00 a box on the League tab with the time left and
      `standing()` (points to the top 3, the lead over #4, or out of the bottom 3); Android: one note at Sunday 18:00 (id 3300,
      rescheduled whenever the league is read; toggle in the You sheet, `rankNote`). **Monday recap**: on Monday and Tuesday a
      "My week" card (closable, `rankRecapSeen`) → **Share my week**: a 1080×1350 PNG (`src/ui/rankRecap.ts`: last week's tier
      emblem, place, points, this device's pages and minutes when > 0, "Effort in the app, not reward with Allah"), shared with
      the app link; also in the You sheet
      **Rank moments** (owner go-ahead 2026-11-09; `src/ui/rankMoment.ts`, lazy, played once when Ranks opens, then
      `takeRankMoments()`; replaces the cards): **Monday reveal** — last week's tier emblem (drawn per tier: lantern,
      eight-pointed star, crescent, dawn, sun; `tierEmblem()`) while the place counts down and the points up, then
      moved up: it lifts away, the new one blooms in with turning rays, sparks and a rising ▲; stayed: rings of light
      pulse out ("You're in the highest league" at Sun); moved down: it sinks softly, the new one settles, no sparks,
      "A new week, a fresh start"; **overtake** — a ladder of the players passed (≤ 3) with your row under them, which
      glides up past theirs (▲ green / ▼ red), then "Next: {name}, n points ahead" or "You lead your league".
      No sound, light vibration; reduced motion → the end picture
      **Clearer + faster** (owner feedback 2026-11-11): points have their own mark (`ptsIcon()`: a violet badge with a rising
      chevron) on every score, podium step and the hero's "n points this week" pill, never Light's star; an **ⓘ** in the top bar
      (and the pill) opens **How Ranks work**: Points (what earns them, each with its +n, the page reading time), Light (from
      chests, spent in the shop, never ranked), Leagues, When points show. Points arriving while Ranks is open float up from
      your row ("+20"). Reports go 2.5 s after a change, spaced ≥ 5.2 s apart by the app (the server's limit is now 5 s,
      migration `20261111200000_rank_report_faster.sql`; a report inside it used to be ignored and marked sent); listening
      is counted every 15 s; Ranks polls every 8 s. The overtake moment glides at 0.26 s and lands in ~0.5 s, Continue ready
      at 0.75 s, a tap closes it after 0.9 s
      **Characters** (owner request 2026-11-10, "users build their own character"; faces: the user's choice, off by default):
      `src/ui/figure.ts` draws a person from parts in the reward art style (two-tone shapes, light from the top left, ground
      shadow): man / woman / boy / girl, 8 skins, hair (bald, short, curly, swept, long, bun) + 6 colours, beard (short / full /
      long), headwear (kufi, shemagh, turban, hijab, niqab, knit cap) + 8 colours, outfit (thobe, kurta + vest, hoodie, abaya,
      embroidered abaya, champion's bisht / gold abaya) + 10 colours, glasses, holding (masbaha, mushaf, book stand, du'a hands,
      lantern), standing / sitting, 8 disc backgrounds; a hijab or niqab for women, girls may go without. Code = 14 base-36
      digits (`encode()` / `parse()`). Builder `src/ui/figureBuilder.ts` (+ `figure.css`; Ranks → Your avatar → Make your
      character): big preview that hops with a pop at each change, part tabs with drawn tiles, swatches, No face / Face, Surprise me,
      Wear it. Light parts (turban 150, kurta + vest 120, embroidered abaya 120, lantern 100, two backgrounds 80 / 120) are bought on
      Wear it (`fg:{slot}:{v}` in the shop); the champion outfit needs a week won at #1. On the boards the character's head and
      shoulders sit in the avatar disc inside the frame (`avatar(…, figure)`). Migration `20261110710000_rank_figures.sql`
      (`rank_players.figure`, `rank_set_figure` checks the format and the prize outfit, `rank_my_figure`, `rank_face` adds it;
      pgTAP +7). Kept on the device as `rankFigure`; picking a disc again takes the character off
- [x] M13 Full of life (owner choice 2026-11-09, design canvas "Ayah Studio, full of life"): each place has its colour —
      Read teal #12a594, Learn green #4caf2a, Create coral #ff6b4a, Ranks violet #6c5ce7, Me amber #f59f00 — on the tab bar
      (active icon in a tinted pill, Create a coral raised button with a solid edge), chunky buttons and chips (a darker
      bottom edge that sinks on press; not in the studio or the Kids space), headings, tabs and buttons in bold Nunito
      (now the variable font, 200–1000). Me: dusk sky streak card (stars, moon, big count), goal rows in their kind's
      colour (`goal k-{kind}`, `src/ui/me.css`). Create sheet: coral header + colour tiles (`src/ui/create.css`, loaded with
      the sheet). Learn: sunny sky (deep blue at night), chunky white / green buttons. Read's drop-down bar is teal. The
      mushaf page, the Arabic text and reels are untouched; theme colours stay for brand moments
      Second pass (owner pick 2026-11-09, "all three"): **Noor speaks** (`src/ui/noor.ts` + `noor.css`, lazy): a small light
      and one line, from what is true now, never guilt — Me under the streak (pages left to light today / lit), the Read bar
      (page reading time / pages done), the Create sheet (reel goal / share an ayah), Learn above Today (thirsty trees /
      plant a seed); en + ar. Since 2026-11-24 (owner) the user's own character (bust) says the line when they have one; Noor's light only without. **List screens** (`src/ui/screens.css`, loaded with the surah list, search and drafts):
      chunky cards, teal number badges and tabs, coral drafts. **Read bar ring**: "n of m pages today" (the pages goal)
      with a ring and the streak count (→ Me)
- [x] M14 Du'a moments through the day (owner pick 2026-11-10, "all six steps"; plan: Artifact "Du'a moments through the day").
      Step 1 done: `public/data/duas.json` by `scripts/make-duas.mjs` — Hisn al-Muslim ch. 1 (waking), 15 (the adhan), 25 (after the
      salam), 28 (sleeping): Arabic and English (Darussalam) from YousefAsalya/Islamic-Pro-azkar-API (MIT), each English text checked
      word for word against the source, word notes kept apart (`gloss`), Quran parts from our own text + Saheeh International (checked
      to be the ayat the book quotes), counts checked by hand; dhikr said a different number of times cut into steps at the book's own
      commas (33 + 33 + 33 + 1); `prayers` / `countBy` for what differs after Fajr and Maghrib; the book's "what to do" items (`act`,
      one tap). `src/data/duas.ts` (`loadDuas`, `momentList`, `prayerNow()`: the prayer whose time it is, from the prayer times or the
      hour); the adhkar session (`src/ui/adhkar.ts`) now runs any list (`openDuas(moment, prayer?)`, prayer chips, a sky per moment);
      progress per session key in `adhkarProgress` (`salah:fajr`, `adhan:asr`, `wake`, `sleep`). Me → links under the goals.
      Step 2: the 33s / 34 on a **bead ring** (`beads`: a bead lights and springs in with each tap, a soft tick, a shimmer when the
      round is full; no sounds before sleeping) and **the day's string of lanterns** on Me (`src/ui/dayLanterns.ts`, lazy: Waking ·
      Fajr · Dhuhr · Asr · Maghrib · Isha · Sleep, lit when that session is said in full today, the one whose time it is breathes,
      tap → the session; After the adhan as a chip under it).
      Step 3: **bedtime mode** (the sleep session in a dim warm night with faint stars, gold instead of the accent, no sounds; a
      crescent when all are said, `bedtimeSaid()` → localStorage `bedtimeDone` = the night's date, `nightKey()`) and the **waking
      dawn** (`src/ui/dawn.ts` + `dawn.css`, lazy, checked by `watchRewards()` after start and on return: the morning after, once,
      03:00–12:00, not over the studio / Kids / a dialog — the night sky gives way to rose and gold, the sun rises over the hills, a
      soft shimmer, then the first waking du'a with its source → Say the waking du'a / Later).
      Step 4: **du'a after the adhan** (Android; Me → ⚙ → Prayer reminders, off by default, `prayerAlerts().duas`): a quiet note
      (channel `prayer_duas`, ids 3150–3199) 4 min after each prayer time → Me, then the adhan session for that prayer, whose end
      leads on to the adhkar after the salah. (The evening flame reminder moved to ids 3400–3406: it shared 3100–3106 with the
      prayer reminders, which cancel their whole range.)
      Step 5: **goals**. Daily "Light n du'a lanterns" (`Goals.duas`, 0/1/3/5/7; paces 1/3/5; goals saved before: 1 on gentle, else
      3; Begin opens the moment whose time it is, `openNextMoment()`). Weekly "Bedtime du'a on n nights" (`weekly.nights`, 0/3/5/7).
      Both have their own chests (8 Light a lantern, 15 a night). Each finished moment is kept in the journey (`DayRec.dm`, session
      keys, merged across devices), so the lanterns and goals follow the account. Badges: Seven / Thirty peaceful nights, A day full of
      light (all seven), A hundred lanterns.
      Step 6: **bedtime pact** (migration `20261110600000_bedtime_pacts.sql`, pgTAP `pacts.test.sql` 18): family or friends (2–6,
      Google accounts in the ranks, ≤ 3 pacts at a time) keep the bedtime du'a 7 nights together — never ranked: Me's du'a card shows
      each member's 7 crescents (`src/ui/pact.ts`, `src/together/pacts.ts`); invite link `#/bp/{code}` (open until the third night);
      the sleep session marks tonight (`pact_mark`, kept in `pactMark` until sent); two days after the last night each member opens a
      chest once: 5 Light a night kept + 50 when everyone kept all seven (`claimGoal('bp:{id}')`). Privacy page updated (ranks too).
- [x] M15 Learn lessons count (owner request via the Learn thread, 2026-11-10): each Learn lesson or tasmi' passed (journey
      `ls`, `addLesson()`) is reported to Ranks (`rank_report(…, lessons)`, ≤ 20 a day, 15 points each; migration
      `20261110800000_rank_lessons.sql`, pgTAP `rank_lessons.test.sql`); a fifth weekly quest "Pass 5 Learn lessons" joins
      the turn; optional daily goal "Learn lessons" 0/1/2/3 (`Goals.lessons`, off by default, 15 Light each, Begin → `#/learn`)
- [x] M16 Shorter Me + reminders + widgets + Ranks fixes (owner request 2026-11-10): **Me** = streak, waiting badge claims,
      one goals card with a **Today | This week** switch (`meGoalTab`; a red dot on the other side when its chest is ready;
      adhkar chips only when they are not goal rows), the du'a lanterns right under it (pact as a chip), then four **doors**
      to full screens `#/me/room`, `#/me/prayer`, `#/me/stats` (stats + all badges), `#/me/library` (`showMe(root, page)`;
      Room without a character opens the builder); strings `src/i18n/mePages.ts` (`mpt`). **Inbox bell** (`src/ui/inbox.ts`,
      Me / Learn / Ranks top bars): count of everything waiting — goal and week chests, badges, new pieces, Ranks prizes and
      challenge chests (from the kept Ranks answers, `rankCache`), pact chests (asked when opened) — each row goes straight
      to it. **Reminders**: `prayerAlerts().salah` → a note after each salah (time + 25/20/20/12/20 min, ids 3500–3549) →
      the adhkar after that salah; with the app open both notes come as a banner (`watchDuaBanners()`, web too); asked once on
      Me under the lanterns (`duaNotesAsked`). **Widgets**: `DuaWidget` (seven lanterns from `duas.lit` = journey `dm`, the
      one whose time it is glows, worked out natively; tap a lantern → `#/me/du:{key}` opens its session); `PrayerWidget`
      redrawn (next prayer + live countdown, sunrise small, the five prayers with short times so nothing is cut, passed ones
      dim, tomorrow after Isha, small sizes keep only the top; tap → `#/me/prayer`). **Light** is one currency drawn one way:
      a star with the Light to spend (`wallet()`) in every top bar and the shop; the sheet shows "Earned all time"; Ranks says
      points are a weekly score, never spent, and Light never counts there (owner decision). **Ranks speed**: answers kept on
      the device (`rankCache`, per account) so Ranks paints at once (`staleFirst`), then fresh; while open it asks again
      every 12 s and repaints only on a change (`refreshCached`), so others' points, names and characters show within
      seconds; progress is reported 8 s after a change (was 90 s)
      Second pass (owner feedback 2026-11-10): prayer times are one slim line at the top of Me (→ `#/me/prayer`); the
      streak card has a **Room** button (and a tap on the character greets, then opens the room); only Stats and
      Library stay as doors; the reset time is a clock pill at the goals card's top right (Edit is a pencil);
      Me keeps its scroll place when you come back from its screens (sessionStorage `meScroll`; ‹ steps back in
      history). **The room is the whole screen** (`roomScreen()` in `src/ui/room.ts`): wall above, the room 1.28× the
      phone's width (opens at the window, glides to the character and shelves; swipe sideways), the floor runs on into
      a dock — a button per place showing what stands there (Plant, Corner, Rug, Curtains, Lantern), Shop, Dress up,
      Share; decorating opens as a low panel and the room rises above it (`openRoomShop(…, { slot, inRoom })`)
- [x] M17 Badges in five tiers + app icons to win (owner request 2026-11-11, "for everything that could be accomplished",
      each tier "waaaay more beautiful" in the 2.5D style): `src/data/badges.ts` — 23 families (streak, pages, surahs, juz,
      Al-Kahf Fridays, listening hours, Learn lessons, ayat memorised, trees grown, trees watered, strong pages, dhikr, adhkar
      sessions, du'a lanterns, peaceful nights, days full of light, goal days, weeks of goals, leagues climbed, top 3 weeks,
      #1 weeks, reels, shares) × Bronze / Silver / Gold / Platinum / Diamond; ids `{family}-{0..4}`, old ids renamed on load
      (`renameBadges()` in `journey.ts`). Counted from the synced journey (lifetime counts survive the 400-day pruning in
      `State.past`; `DayRec.sh` = shares: reel shared or ayat copied) plus the garden, page strength and the Ranks cache, so it
      follows the account. Art `src/ui/badge.ts` (flat two-tone, each tier a richer object: coin → khatam star with studs →
      amber sunburst with laurels and ribbons → violet rosette with crown → sapphire sunburst with a cut stone, crown and glints);
      Light 25 / 50 / 100 / 200 / 400; Platinum and Diamond claims burst twice. Me shows the 3 newest claims (+n) and 4 tiles;
      Stats & badges lists every family with its five tiers and the bar to the next. Strings lazy in `src/i18n/badges.ts`.
      **App icons to win** (`src/ui/appIcons.ts`; since 2026-11-13 the ten character tiers, see Theme colours): Rare Sapphire (any Platinum or a top-3 week), Legendary Gold (any Diamond or a
      #1 week), Mythic Celestial (5 Diamonds or #1 in the Sun league); unlocked ones can be worn from Stats (localStorage
      `appIconPick`, synced) — Android aliases `.IconSapphire` / `.IconLegend` / `.IconCelestial` (PNG adaptive layers by
      `scripts/make-unlock-mipmaps.py` from `resources/unlock-icons/`), web favicon `public/icons/app-{id}.webp`
- [x] M18 Character power-up (owner request 2026-11-11, "like Duolingo's streak where the character is on fire, a Dragon Ball
      scene"): `src/ui/powerUp.ts` + `powerUp.css` (lazy). On a level-up and at friend-streak milestones (owner 2026-11-11:
      no tap on the Me flame, not after the streak moment), the user's character crouches and trembles while light streams into it, then an aura of flat two-tone
      flame-light erupts round it (two outlines per layer taking turns, tongues rising, a shockwave), it floats up and the
      streak number slams in over speed lines. Five levels by streak (`LEVELS` 1 / 7 / 30 / 100 / 365: Glowing, Burning,
      Blazing with lightning and rising stones, Radiant in gold with rays, Like the dawn in gold and rose); "New level!" on
      the day one starts, "n more days to …" otherwise. Only with a character; tap skips, reduced motion → end picture
      **Redo like Duolingo's streak** (owner, 2026-11-11, approved from a preview): one smooth flame drawn on canvas in the
      theme's colours (`src/ui/flatFire.ts`: `flamePath()` one soft teardrop with a single tip, `drawFire()` outer gradient
      flame + deeper inner flame + white drop, no outline, `themeFire()` from `rewardPalette()`). **Streak moment**
      (`streakMoment.ts` + `.css`, rewritten): grey flame → melts into a puddle → leaps with swirling ribbons → splash +
      shockwave → the number rolls → the flame springs back tall → the week row fills (lit days joined into a bar); white
      background. **Power-up**: the character stands *inside* one big flame (`FlatFire`), lit in its colours by an
      SVG gradient map (dark → deep, light → the flame's pale core, blended 80 %), feet sunk in the flame's base; swirls
      spiral up on the leap. The streak moment no longer chains into the power-up, and a tap on the Me flame no longer plays it
      **Friends in the same flame** (owner 2026-11-12, "the same flame … the character inside the flame"): the daily friend
      streak moment is the power-up itself with both characters inside the smooth flame (the longest streak kept today; the
      card stays only without a character); friend cards and profiles show the two inside the streak flame at rest
      (`blazingPair()` → `flame()` behind, its base over the feet, the character lit by the flame's gradient map); the old
      two-tone aura (`blaze()`) is gone. Me's goals card: the reset countdown sits on its own line under Today | This week |
      Challenges
      **On fire every week** (owner 2026-11-12, "make it every single week", counted from each person's own first day): on a fire
      day (`src/data/fireDays.ts`: 3, every 7th, 30, 50, 100, 365, every 100th after) the daily streak moment leads into the
      power-up when Me opens (once a day, `fireSeen:{day}`, only with a character); friend streaks use the same days plus day 1
      **One flame everywhere** (owner 2026-11-12, "put the new streak flame in the streak card, stop using the old flame"): `flame()`
      (`src/ui/flame.ts`: Me streak card, friends, widgets page, relight, season, streak badges) draws the same teardrop with
      `drawFire()` once on two canvases (outer; inner + drop, `part`) and keeps the CSS sway / flicker / glow / embers; out = the
      flame in grey with a curl of smoke. The Android streak widget (`WidgetArt.fire()`) and the shortcut icon `ic_flame` use it too
      **60 fps pass** (owner 2026-11-11): the power-up's big flame is drawn once per character (full sharpness) and moved
      only by transforms (`staticFlame()`; drops as CSS); the flying bits (`flatFireCore.ts` `FireBits`) draw in a worker on
      OffscreenCanvases (`flatFireWorker.ts`, page fallback) and leave the canvases alone while nothing flies; streak canvas
      2×; a friend profile is built before it slides in. 4× CPU throttle: power-up 26 → 57 fps, streak 54 → 58, profile 59
- [x] M19 Friends on Ranks (owner request 2026-11-11): a tap on a player in the **league** (not Global) opens their
      profile (`src/ui/friends.ts`, strings `src/i18n/friends.ts`): both characters side by side (on fire together while
      both earned XP today, `blazingPair()` in `powerUp.ts`), the name, tier, level, the friend streak and only the stats
      that player chose to show (this week's XP, flame streak, trophies, pages, listening; bits in `rank_players.show`, your
      own profile has the switches, `sendProfile()`); Add friend / Take back / Accept / Not now / Remove, Visit room. Ranks
      tab **Friends**: asks, friend cards (the pair, the streak, today's state), invite link `#/rf/{code}` (whoever opens it
      becomes your friend). **Friend streak**: days in a row you both earned XP (from `rank_days`, today counts once both
      have); at 1 / 3 / 7 / 30 / 100 / 365 both characters power up together (once each, `frMs:`; `FRIEND_MILESTONES`).
      Fix 2026-11-12 (owner: "we got a one-day friend streak and it didn't play"): day 1 and 3 added, and `friendMoments()`
      (`together/ranks.ts`) checks on app open, on return, after today's points go out and when Ranks opens — not only on the
      Friends tab; a friend without a character joins as a solo moment. Migration
      `20261111400000_rank_friends.sql` (public `pid` per player, `rank_friends`, `rank_friend_asks` without table access;
      `rank_profile`, `rank_set_profile`, `rank_friend_ask` / `_answer` / `_remove` / `_invite` / `_invite_preview` /
      `_join`, `rank_my_friends`; ≤ 100 friends, 30 asks waiting, 20 a day); pgTAP `rank_friends.test.sql` (20)
      No loading anywhere (owner, same day): the profile is a **full page** (`dialog.fr-page`, ‹ / Android back via a
      history entry) shown at once from the profile kept on the device (`peekProfile()`, localStorage `rankProfiles`, per
      account, newest 60) or from the board row, then updated in place; while the league shows, its players' profiles (top 3
      first, `preloadProfiles()`) and the Friends tab are fetched ahead (`warmFriends()`); Add / Accept / Remove show their
      result at once and the server's answer follows quietly
      **Challenges + weekly rivals** (owner request 2026-11-12; migration `20261112000000_challenges_duels.sql`, pgTAP
      `challenges_duels.test.sql` 22): a friend challenge has a kind — Pages, Dhikr (tasbih), Adhkar (sessions said in full),
      Listening, Learn lessons, or Read & listen — picked from ⚔ Challenge on a friend card or profile (`openChallengePicker`,
      `src/ui/challenges.ts`, strings `src/i18n/challenges.ts`); the friend accepts / declines, 7 days from yes, chests as
      before. `rank_report` now also takes the day's adhkar sessions and dhikr (never scored in XP; dhikr ≤ 3000 a day and
      no faster than it can be said, adhkar ≤ 12). Me's goals card has **Today | This week | Challenges** (signed in).
      **Weekly rival** (opt-in): tap the league card on Ranks → a full-screen duel (both characters walk in and face off,
      then the score, today's and the duel's countdowns with seconds, two daily duel quests +30 each that open where they
      are done); pairing in the same tier by the closest 14-day average (`rank_my_duel`); score = the week's XP + dhikr
      (1 a 33, ≤ 10 a day) + adhkar (10 a session, ≤ 4 a day) + quests; last week's chest 100 / 60 / 30. **Rivals for everyone** (owner 2026-11-12; migration `20261112100000_duels_for_all.sql`, pgTAP 23): no opt-in and no
      way to stop mid-week (unfair to the other person); anyone who reported in the last 14 days can be paired, the closest
      league first, then the closest 14-day average (it used to need both to opt in within the same tier, so nobody was found);
      until someone is free the duel shows only the search (no quests or score) and looks again every 12 s **Daily friend
      moment**: the first time both kept a friend streak today, a small card with both characters on fire (`frDay:`).
      The goals reset pill counts down with seconds
      **The shop, full screen** (owner request 2026-11-12, "a shop-like feeling … every single item"): every Light chip (Me,
      Learn, the studio) and Ranks' ✦ open `src/ui/shop.ts` (+ `shop.css`, strings `src/i18n/shop.ts`, lazy): a lantern-lit stall
      with the Light to spend and the character at the counter, sticky categories (Featured · Power-ups · Character · Room ·
      Avatars & frames · Only to win · Seasonal · App icons), rarity-coloured tiles; Featured = this week's three prizes and the
      next season (days until Ramadan). Everything is listed: Light parts (`PRICE`), room pieces, avatars / frames, the freeze;
      locked ones say how (streak progress, Ranks weeks, badges) and when they come back (weekly prizes in n weeks, seasonal
      pieces in n days by the Umm al-Qura calendar). A tap opens the piece large: Get / Wear it / Put it in my room / Use it.
      Me's lantern strip still opens "Your Light"
      **Every piece desirable** (owner request 2026-11-13): every avatar and frame has its name (`lookName()`), the two sold
      backgrounds too (Midnight blue, Golden glow); a piece's card shows it where it will live — a character part on the
      user's whole character (alive, hops on open, cheers once bought; a round close-up for small pieces: watch, glasses, what
      is held), a room piece standing in their own room as it is now (`backSvg`), an avatar or frame large and on their own
      board row — with one true line on what having it does (`sh.why.*`). Rarity staging: a glow under the art from Rare,
      a passing shine from Epic, a gold rim (Legendary) or an iridescent one (Mythic) with twinkles, gold / iridescent card
      skies; locked pieces keep their colour. No fake scarcity, nothing random
- [x] M20 XP levels (owner decision 2026-11-11, "light is money, XP is progress"): Ranks points are now called **XP**
      (never spent; Light stays the only currency, never ranked). This week's XP sets the league place; all-time XP
      (`rank_players.total`, in every row as `xp`) gives the character a level 1–50 (`src/data/xp.ts`: level =
      ⌊√(xp/100)⌋ + 1). The level shows mainly on the character (`withLevel()`, `src/ui/levelLook.ts`): a glow on the
      ground from 5, a halo from 10, two circling lights from 20, a rim of light from 30, slow rays from 40, all gold at 50;
      plus a small "Lv n" pill on board rows, a bar to the next level on profiles and a Level chip on Me. A new level
      plays the power-up with "Level up!" (`src/ui/levelUp.ts`, `rankLevelSeen`; the first look only records)
- [x] M21 Light worth more (owner "yes yes yes and yes", 2026-11-12): **Friday double XP** — `rank_xp_mult(d)` (Friday ×2;
      table `rank_xp_days` for Ramadan's last ten nights 1448–1452: odd nights ×2, even ×1.5; the larger wins) scales
      `rank_report`'s score; Ranks hero pill. **Friday Al-Kahf** on Me (`src/data/friday.ts`, pages 293–304 read today, 60 Light
      chest `kahf`). **Surprise chests**: 1 in 6 goal chests holds double Light (`surprise(id)`, seeded by day + id, never
      random to the user after the fact). **Streak repair**: a flame out ≤ 7 days can be relit with Light (150 + 15 a day,
      ≤ 1500; `shopAdd('rp:…')` → `revive()`). **Limited pieces** (`src/data/limited.ts`): frames 14–19 (600–1500) and six
      legendary room pieces (madinah view, chandelier, fountain, silk rug, medallion wall, brocade; 1000–2500) on a 12-week
      rotation, one a week, buyable only that week. **Today's stall** in the shop: 3 pieces a day at −30 %. **Lamp of Light**
      (`lampOf()`: 500 / 2000 / 5000 / 15000 Light spent) shown beside names on the boards (`rank_set_lamp`, `rank_face.lamp`).
      **Gifts to friends** (`src/together/lightGifts.ts`, `src/ui/giftSend.ts`): 25–200 Light or a shop piece from a friend's
      profile; ≤ 3 a day; opened as a chest on Me / inbox. Offline (owner 2026-11-24): a gift waits in the outbox (`sendLater(…, hold)`) and goes when back
      online; its Light is held meanwhile (`heldLight()` in `wallet()`), a refusal releases it, a send records the purchase
      (`outbox-done` in ranks.ts). Migration `20261112210000_light_value.sql` (`rank_gifts`,
      `rank_gift_send` / `_my_gifts` / `_open`; frames 0–19), pgTAP `light_value.test.sql` (22; other rank tests pin the
      multiplier to 1). (Learning time in lesson celebrations came from the Learn thread, #230.)
- [x] M22 Feel + forgiving streak + honest progress (owner "yes yes yes", 2026-11-12): a soft paper swish + light tap on
      every page turn (`sfx.page()`, from `slideTo()`), a wooden bead click on each tasbih count and a deeper click + shimmer when
      the round is full (`sfx.bead()`); right answers already pop (lessons, page quiz). All silent while reciting, in the Kids
      space and with Me → ⚙ → App → Sounds off (the setting is now "Sounds"). The free freezes sit **on the flame** (`freezeBadge()`:
      an ice badge with how many are ready, tap → what they do and when the next comes back; the two freeze chips are gone).
      **Honest progress**: when a page counts, a second pill says "4 pages to finish Al-Baqarah" (`surahLeft()` in
      `pageMoments.ts`: pages from here to the end of the surah the page carries on into). Opening measured (production build,
      Chromium, 390 px): mushaf lines on screen 0.51 s cold / 0.28 s reopen; at 4× CPU 0.99 s / 0.74 s
- [x] M23 The week ends at each person's Friday Maghrib (owner decision 2026-11-12, "Friday is the last day and the end is not
      midnight but Maghrib … each at their time zone"): ranks count by the Islamic day (`src/data/rankDay.ts`: local day K-1 after
      its Maghrib + local K up to its Maghrib, what a day held at its Maghrib kept in `rankSnap`; Maghrib from the prayer settings,
      else 18:00, cached in `maghribAt`); the ranked week runs Saturday → Friday (bridge week Mon 9 → Fri 13 Nov 2026) and ends at
      the player's own Friday Maghrib (`rank_weeks.ends_at`, sent with each report and clamped by the server). Leagues and rivals are
      made of people on clocks within 2 hours (`rank_players.utc_off`, `rank_leagues.off`); a league's results come once the last
      member's Maghrib has passed — until then Ranks shows last week's league with "Waiting for the others' Maghrib" and a
      countdown, and what is done meanwhile counts for the new week. Friday double XP runs Thursday's Maghrib → Friday's. Last 3 days
      in the bottom 3: a red danger box and row; the last 3 hours box and the Android note (3 h before Maghrib); the rival as a
      person (character, gap, "Bilal today: 5 pages, 12 min listening · 22 min ago", `rank_act`); Global → **Hall of fame**
      (`rank_hall`: every week's #1 per league, most weeks won); the recap card on Saturday and Sunday; limited pieces and the shop's
      week follow the ranked week. **Leagues named after the Sahaba's journey** (owner pick 2026-11-12): Dar al-Arqam, Hijrah, Badr,
      Al-Khandaq, Fath Makkah, in the order they happened (no Companion is ranked), each with its own emblem (`tierEmblem()`) and
      colours. Migration `20261112300000_maghrib_week.sql`, pgTAP `maghrib_week.test.sql` (25)
- [x] M24 Light seen by others + lamp wall + week card (owner "yes", 2026-11-12): the **lamp of Light** (`src/ui/lampPill.ts`)
      now also shows on profiles ("Gold lamp of Light"), the rival card, friend cards, the friend streak moments (beside the
      name in the power-up) and under both heroes in the weekly rival face-off. **Lamp wall** (`src/ui/lampWall.ts` + `.css`,
      strings `src/i18n/lampWall.ts`, data `src/together/lampWall.ts`; from the shop's Featured row and Me → Your Light): one
      wall every signed-in player sees, of lamps lit with Light (50 / 100 / 250, a purchase `lw:{id}`, so it counts towards the
      lamp of Light) for someone who passed away: a first name (≤ 24, no numbers or links), him / her and one of four du'as
      in the wording of Sahih Muslim 963 / 920 (never free text); the giver hidden unless they choose to show their name; others
      say **Ameen** under a lamp (counted once each); ≤ 3 lamps a day; the giver can take it down; three reports hide it.
      Migration `20261112400000_lamp_wall.sql` (`rank_lamps`, `rank_lamp_ameens`, `rank_lamp_reports`, no table access;
      `rank_lamp_light` / `_wall` / `_ameen` / `_remove` / `_report`), pgTAP `lamp_wall.test.sql` (18). The **week card**
      (`rankRecap.ts`, shown from the player's Friday Maghrib) now has the character cheering beside the league's emblem, the
      lamp of Light and the streak
- [ ] M25 Front-end review, round 1 (owner approved every item 2026-11-13; Claude Doc "Front end review, round 1", F1–F47),
      shipped in parts (PRs #240 onwards). Part 6: Ranks league on the first screen (compact hero with the podium inside,
      an example league when signed out), rival search shown as "Finding your rival…", rooms start with a sprout + kilim
      (`STARTER` in `roomItems.ts`), empty shelves say how to fill them, lesson steps on the path show an open mushaf.
      Part 7: adhkar sessions with > 9 items show one segmented bar, long notes fold under "How to say it"; Kids chips
      with icons and labels, larger Arabic, unlit lanterns keep an ember; lessons: one slim bar for the five parts (the
      part named beside the goal), New / Link / Whole surah, view, meanings and the reciter under ⋯ (the app's own reciter
      sheet: recordings as chips, samples, search), the reference once; studio: a reciter without word timings shows one
      line + "Choose a reciter with word timings" instead of disabled options; Night listening: the next ayah comes in at
      once (0.5 s), the sleep timer moved to the bottom, clear of the crescent. **One week everywhere** (F9): `weekOf()`
      in `journey.ts` starts on Saturday (streak row, free freeze, weeks in a row, "this week" stats, the streak widget
      laid out Saturday → Friday natively); weekly goals count Islamic days of the ranked week (`weekTotals()` in
      `rankDay.ts`, shared `dayTotals()` with Ranks, Maghrib snapshots kept 9 days) and reset at the user's Friday
      Maghrib (`resetsAt().week = weekEndAt()`); first-load budget 144.5 KB. Still to do: the rest of the list
      **Comeback welcome** (owner go-ahead 2026-11-13, `src/ui/comeback.ts` + `.css`, strings `src/i18n/front.ts` `fe()`): the first
      time the app opens after ≥ 3 days away (`daysAway()`, journey days with `o`; signed in, only after the account's sync), once
      per return (`comebackSeen`): the character drops onto a hill and waves, "It's so good to see you", what is kept (Light,
      badges, level), one button "Read one page" (lights today's flame); no days counted, no lost streak. **Next up** on Me: one
      card with the single most useful step (light today's flame → the adhkar whose time it is → today's journey portion → the
      goal closest to done → all met: Listen), one big button; replaces Noor's line and the journey card (journey in its footer)
      **My week story card** (`src/ui/weekStory.ts`): a 9:16 PNG of the week that ended at Friday Maghrib (character cheering
      beside the streak flame, up to four tiles: pages, minutes, adhkar, surahs / lessons / dhikr, never a 0; the seven days lit;
      "Read with me on Ayah Studio"; inside the story safe area y 250–1650), shared with the app link; Me shows "Your week is
      ready" from Friday Maghrib through Sunday once a week (`weekStorySeen`), Stats has Share my week any time (this week so far)
      **Invite a friend, both get Light** (owner decision 2026-11-13, marketing plan): a player new to Ranks (≤ 7 days) who
      joins through a friend's link (`rank_friend_join`) is recorded once in `rank_invites` (migration
      `20261114000000_invite_rewards.sql`, pgTAP `invite_rewards.test.sql`); after the invitee's 3rd day with points each side
      claims 50 Light once (`rank_my_invites()`, `rank_claim_invite(pid | null)` → `claimGoal('iv:…')`; an inviter is
      rewarded for ≤ 20 friends). Friends tab: "Light for inviting" rows (n of 3 days, Claim). The week story card shares the
      signed-in player's invite link (`storyLink()`), else the app link
      **Reminder at your usual time** (`src/data/usualTime.ts`): the time the flame is lit each day is kept (localStorage
      `flameTimes`, 30 days, synced); the evening reminder's new default **Your usual time** (`riskAt: 'auto'`) comes 45 min
      after the median of the last 3 weeks (≥ 4 days; after-midnight readers → 22:00), on the quarter hour, 07:00–22:00, only
      while the flame is unlit, "You usually read by now…"; 21:00 until it is learned. Fixed hours stay in Me → ⚙ → Goal notes
      **Fewer, bigger moments**: one daily goal's chest opens with a quiet tick in place (it squashes, "+n ✦" rises, its Light
      flies to the counter; `quietChest()` in me.ts) and a goal met elsewhere gives the Me tab a small check (`tabTick()`,
      no banner or notification); full-screen moments stay for every goal met, the week's chests, a ×2 surprise, Al-Kahf,
      badges, the harvest, streak fire days and finished surahs. Next up shows the user's own bust (`bustMarkup`)
      **The character reacts**: in Learn exercises the user's own character stands beside the verdict (`coachFor()` in
      lessonKinds.ts): a happy hop for a right answer, a star face and a cheer for every 3 in a row, a calm sink for a
      mistake (never a frown); on Me it shows a proud face once reading lit today's flame, calm when the flame went out,
      and from 17:00 leans to look at a flame still waiting
      **The rig** (owner 2026-11-15, "Duolingo style animations of characters in the whole app", calm: "too much jumping"):
      every actor carries its arms in two pieces (`rigArms()` / `rigJoints()` in figure.ts: upper arm and forearm + hand, at
      hold 0's place), which `layer()` puts on nested HTML layers turning about the shoulder and the elbow. `src/ui/rig.ts`
      plays gestures — **wave**, **cheer** (arms up in a V, a small lift, no hops), **happy** (right answer: a bounce and a
      nod), **encourage** (mistake: a calm tilt and an open hand, never sad), **proud** (rank up: hands on hips, chin up) —
      as targets chased by springs (overshoot, follow-through), simulated once and played as Web Animations keyframes
      (30 a second, compositor only); while one plays the drawn arms and what they hold step aside (`.fg-lay.rigging`).
      `actor()`'s `wave` / `cheer` use it, plus `happy()`, `encourage()`, `proud()` (Learn verdicts, the Monday reveal, taps
      on the character in the room, path, shop and Ranks). During a recitation only nods. Preview: Artifact "Character reactions"
      **Quieter Me**: of the extra cards that come and go (week story, new app icon, the season ahead, the du'a-notes
      ask, the widget hint) only the first in that order shows on a visit (`quietExtras()` in me.ts); a live Ramadan card is
      never held back
      **Ranks opens on your place**: the first time the league shows on a visit, the list scrolls so your row sits mid-screen
      with the players around you, even when last (`openOnMe()` in ranks.ts)
      **Arabic interface font** (F23): Android's Roboto has no Arabic, so the Quran-marks face (AmiriQuran over the whole
      Arabic block) used to draw every Arabic interface word in calligraphy while bold headings fell to the system font.
      Now `ArabicUI` = Noto Sans Arabic 400 / 700 (OFL, Arabic blocks only, ~70 KB each, `public/fonts/NotoSansArabic-*`,
      fetched only when Arabic interface text shows) sits before it in the body stack and in `--ui-round`; iOS and Windows
      keep their own Arabic system font. The Quran text keeps its own fonts
      **Practice** (`src/data/practice.ts`): an orange ⚡ Practice button beside Continue on the Learn path, shown when
      something slips: the surah with the most weak words (`learnWeak`, `weakCounts()`) among those started →
      `#/learn/{s}/practice` = the lesson's exercises on the ≤ 4 ayat holding most of them (`practiceRange()`), no lamps,
      no reciting; else the due page held least firmly → `#/learn/page/P`. The first practice of a day adds 10 Light
      (`pr:{day}`) and every practice a lamp back; the end offers the next thing to practise. Strings `pr.*` in `front.ts`
      **Streak target**: a chip on Me's streak card "On fire in n days · day m" with a bar from the last fire day to the next
      (`fireChip()` in me.ts, `isFireDay()`). **Team quests** (migration `20261114100000_team_quests.sql`, pgTAP
      `team_quests.test.sql` 10): the challenge picker has Race / Together; Together sends `rank_challenge_team(who, k, g)` with
      a shared goal for the 7 days (`TEAM_GOAL`: 70 pages, 2000 dhikr, 14 adhkar, 210 min, 14 lessons, 1400 XP); one bar in
      two shades (`teamCard()` in challenges.ts, also on Ranks); the chest gives each 100 Light when reached, else 30
      **Golden mushaf** (`src/ui/shelf.ts`, Me → Stats): the 30 juz as books on two shelves, each spine filling with gold
      as its pages are counted (`pageLast()`), a juz read through shines; tap → its first page not read yet. **Night calm**
      (`src/data/nightCalm.ts`, `html.calm`): from Isha to Fajr (prayer settings, kept in `calmTimes`; else 21:00 → 04:30)
      reward sounds rest, goal banners wait, the tab bar and Learn dock soften, and Next up offers the bedtime du'a once the
      flame is lit. **Big text and buttons** (Me → ⚙ → App, `html.easy`, localStorage `easyMode`): larger `--fs-*` and
      `--tap` tokens, chips, buttons, menu rows and tab icons
      **What brings you here?** (since 2026-11-14 a full-page conversation, `openOnboarding()` in `src/ui/onboard.ts` + `onboard.css`, lazy: the user's own character — else the default one — speaks in a bubble word by word, its mouth and head moving; screens language (English / العربية, asked in both; a different pick reloads the app in it and the flow resumes at hello, sessionStorage `obResume`) → hello → two questions → what brings you here (pick any) → its answer → how many pages a day (1/2/5/10/20, minutes shown) → its own answer for each (holding a mushaf) → how much tasbih a day (33/100/300/1000/not now) → its own answer (holding the masbaha) → where did you hear about us (localStorage `heardFrom`, usage count `ev:heard-{source}`) → its own answer → the first goal with a flame; goals = the nearest pace as a base, then the pages and tasbih as answered, then `tailor()`; progress bar, back / Android back steps back, Skip on the questions; left half way it picks up again (localStorage `obProgress`, device-only: screen + answers; the mushaf reopens it, within 7 days on that screen, later from the welcome screen with the answers kept; the next screen's character is built ahead while idle); after the tour, once; localStorage `whyHere`,
      synced): Read more / Memorise / Understand the meaning / Share ayat as reels / Remember Allah, any number; the pace sheet
      then recommends Steady for memorising, and the chosen pace leans towards the picks (`tailor()`: memorise → 1 ayah + 1 lesson
      a day, reels → 1 a week, dhikr → adhkar + 3 du'a lanterns); with every goal met, Next up offers the next lesson / reading
      with the meaning / a reel / a round of tasbih instead of Listen. **You stopped here** (`src/data/stopped.ts`, localStorage
      `stoppedAt`, synced): the ayah being recited when listening ended, or on a page read in silence its first ayah (20 s) or
      last one (page counted); after a 20 min break the mushaf opening on that page glows the ayah twice and shows a pill
      "You stopped here · ref" (+ Listen on after listening), once (`src/ui/stopGlow.ts` + `.css`, lazy)
      **Friends' news + MashaAllah** (migration `20261114200000_friend_feats.sql`, pgTAP `friend_feats.test.sql` 15): the app
      shares a milestone the day it happens (`sendFeats()` in `together/ranks.ts`, on journey changes and level ups, each once,
      localStorage `featSent`): a streak fire day, a level, a surah or juz finished, a Khatm (`rank_feat`, ≤ 12 a day, none for
      a private player). Ranks → Friends shows the week's (`rank_feats_feed`) with one **MashaAllah** each (`rank_feat_cheer`,
      once, friends only), and "Your news" with who said it; new ones come as one toast on open / return (`cheersArrived()`,
      `featCheersSeen`). No text anywhere. **Reading now**: once a minute while the mushaf is open or a recitation plays
      (`rank_live`, `rank_players.live_at` / `live_kind`), friends' cards show a live dot "Reading now" / "Listening now" for 3 min
      **Ready offline marks** (`src/data/offlineMarks.ts`, reads `favKept` + `listenKept` directly): the surah list marks
      (teal check) surahs whose recitation in the Listen voice (`reelReciter`) is on the phone, from a favourite's download or a
      whole-surah file kept after listening (`keepListened(url, 'reciter:surah')` tags it); the player's reciter picker shows
      "Offline" beside reciters whose recording of this surah is kept
      **Opening: the character arrives** (owner pick 2026-11-13; rebuilt the same day after "not premium like Duolingo"):
      the app icon comes alive. `src/ui/opening.ts` (first load) only shows the icon gradient out of the splash colour;
      the show is `src/ui/openingShow.ts` + `opening.css` (own chunk; none if it is not there by 0.9 s): the marker pops
      in with a shockwave, shivers and gathers light, the character leaps out of it (stretch, wow face, head on a spring),
      drops back in with a squash, waves over the rim, looks up as the Light star swoops in on an arc with a trail and
      lands at the icon's place (flash, ring, burst of stars), cheers with star eyes and two hops, "ayah studio" pops in
      letter by letter, then everything flies forward into the app (3.2 s). Every motion is a function of time sampled
      into Web Animations keyframes (transform / opacity, compositor), faces / poses / sounds (`SOUNDS`, sfx) follow
      the same clock, and `show(…, manual)` seeks any moment (frame-exact preview renders). Loading spinners are the
      gold Light star turning and twinkling (`.spinner`)
      **Smooth on slow phones** (owner report 2026-11-14, "lagged so bad I didn't see anything"; "60 fps"): the show used to
      start while the app was still building the first page and was skipped when its chunk came after 0.9 s. Now it waits
      for the first page (`playOpening(firstScreen)`, ≤ 1.5 s of the gradient), the start-up extras, sync and sign-in wait
      until it is over (`opening` promise in main.ts, ≤ 5.5 s), keyframes are sampled 30 a second (the compositor eases
      between them) and the glow, rays and flash are small baked canvases instead of full-resolution CSS gradients under a
      mask. 6× CPU: two short main-thread tasks during the show; motion is compositor-only
      Still lagging on the phone → **simpler show** (2026-11-14): 2 s, eight moving layers (was ~70): the marker pops in,
      the character springs up out of it waving (happy face and waving pose set before the first frame: a class change
      mid-show repaints every layer of the character), the gold star lands with one small soft flash while it hops, the
      name rises in as one piece, fly-out. No filters, rays, motes, rings, bursts or per-letter name; the overlay fades
      only in its last 0.28 s (an opacity animation on it for the whole show made the GPU redraw the full screen every
      frame). Set-up at 6× CPU ~400 → ~55 ms
      Still lagging → **native splash instead** (2026-11-14): while the app starts, the WebView's GPU is busy drawing the
      first page, so any opening drawn by the page stutters on a weak phone. The web show is gone (`openingShow.ts`,
      `opening.css`, `.app-opening` removed); in the app Android's own splash (the launcher icon on `splash_background`,
      core-splashscreen in `AppActivity.java`) stays until the first screen is drawn (`playOpening()` → `LaunchPlugin.ready`,
      ≤ 3.5 s; the splash itself lets go after 4 s), then leaves with a native animation (icon swells and fades, splash
      fades, ~0.4 s). The web build shows the page at once
      **Kept simple, Duolingo style** (owner 2026-11-14): the splash is the default icon's marker, star and the character
      standing whole, on one solid colour (`splash_background` #5B3FBF, the icon's sky; `drawable-*/splash_icon.webp` by
      `scripts/make-character-icons.py --splash`, fitted inside Android's 2/3 icon circle), then a plain 0.2 s fade
      **The character comes alive** (owner 2026-11-14: "animate the character, not the icon", "make a motion animation
      that's premium"; the animated vector icon was too stiff, small and short): `scripts/opening_anim.py` rigs the default
      character (sleeve arms bending along a curve and trailing their swing, mitten hands, squash and stretch round the
      feet, a lagging, tilting head that squashes less, blinks, an opening mouth, faces changed in two frames; springs with
      take-off / landing impulses give the overshoot and follow-through). Five versions (`VERSIONS`, `--version`): Hello,
      Wake up, Du'a, Backflip and **Catch the Light** (owner pick 2026-11-14, the default; 2.6 s at 60 fps): pops up → a gold
      Light star appears above, he looks up at it, wide-eyed, points → crouches and leaps → catches it in cupped hands at
      the top of the jump → holds it up, glowing → it bursts into light, arms thrown up → lands in sparkles, arms open, and
      holds. Adult faces only (no blush, no star eyes on a man); arms from the shoulders, the robe 86 % wide, like the app
      icon (owner 2026-11-15). **Launch screen like Duolingo's** (owner 2026-11-15, "the opening style of Duolingo"): the app plays `Launch` — on the plain violet the character pops in gently and settles (no jumps: owner "too much jumping"), smiles and waves while the white "ayah studio" wordmark (Nunito 900 as a path, `text_path()`, a keyframed `marks` layer) fades up under him, ~1 s, then he holds until the app is ready; the view is wider (`vb`, `px` per version) so he sits small in the middle. Before that, `Duo` pushed the story pushed cartoon-snappy: stiffer springs that overshoot, a double take with the eyes popping wide (`eye_pop()`), a deep crouch held a beat, hops that hang at the top and snap down, stretch 0.28, a wide-open cheering mouth (`mouth_w()`) and a small victory bounce (2.5 s). **Played as a Lottie** (owner pick 2026-11-15): `scripts/opening_lottie.py` turns the rig into
      (replaced 2026-11-15 the same day: on the owner's phone the Lottie took 1.5-3 s to parse — a blank violet screen — and stuttered while the app started; now `res/raw/opening.webp`, the same rig pre-rendered at 60 fps, 0.5 MB, played as an `AnimatedImageDrawable` decoded off the main thread and drawn by the render thread; `.github/workflows/launch-check.yml` records cold starts on an emulator into the branch `ci-recordings`) `res/raw/opening.json` (~3.5 MB, ~0.45 MB in the APK) — head, body and neck drawn once and moved by keyframed
      transforms, faces cross-faded by opacity (blink and mouth as scale keys), arms, sparkles and the star a vector layer per
      frame; `scripts/svg2lottie.py` converts our SVG (clips resolved with shapely, so no masks). Previews: `--preview
      OUT.mp4` / `--webp OUT.webp` in `opening_anim.py`. Android 9+: the system splash is the plain splash colour (a clear
      icon, `drawable-v28/splash_anim.xml`) while `AppActivity` parses the Lottie off the main thread (≤ 1.2 s), then a
      full-screen layer on the same colour plays it with lottie-android (hardware rendering, async updates); he holds his
      last pose until the first screen is drawn (`LaunchPlugin.ready`, ≤ 7 s), then the layer fades out over 0.25 s.
      Android 8 and older: the still splash picture
      (`drawable/splash_anim.xml` = `splash_icon.webp`) until the first screen
      **Icons centred** (owner report 2026-11-14): the icon-before-text gap (`margin-inline-end` on a leading svg) no longer
      applies inside icon-only buttons (`.icon-btn`, `.today-ico`, `.ob-tick`, …), which pushed the headphones, search and
      player icons off centre (left in English, right in Arabic)
- [x] M26 Front-end review, round 2 (owner "build all", 2026-11-14; Claude Doc "Front end review, round 2", G1–G12): **Keep your
      flame safe** (signed out, once a flame was lit: a Google sign-in card under the streak, Later rests it 3 days, `safeLater`;
      a quiet line on the onboarding's last screen); **first flame** (never lit: the flame waits dimmed with a breathing light,
      "Your first flame is one page away"; Stats shows pages and listening and the rest only once there is something to count);
      a new reel opens **parked just after the first words** (at 0 s Cinematic is still black; the first Play starts from 0);
      Read's bar has no pages ring or streak (owner 2026-11-14: beside the title they pushed the surah name out of sight; a counted page already shows "3 / 5 pages today"), Noor's line once a day (`readNoorDay`), Today lines
      clamped to two lines; Me's every-goal chest after the goals, du'a lanterns / bedtime rows have their colour (their button
      was invisible); Learn: "Path" label kept above 360 px, lamps shown as 5/5, the Arabic banner name once, night crescent and
      card; the lesson's player hidden in the Meaning step; the room's trophy hint once; week letters Sa Su Mo… where one letter
      repeats; Me and Learn fetched in a quiet moment after the first screen (not on Data Saver)
      Round 3 (owner "yes to all", 2026-11-14): the Read bar's Today lines can be one row (`inline`: Today's ayah and Popular
      with round ▶ / reel buttons, no translation preview); Learn's daily ring says "today" (or "+ goal" without a target);
      the golden mushaf's unread juz are empty outlines; "115 badges to earn" before the first; no "compared with last week"
      before there is a last week; Me's header without its subtitle; the lesson's tree explains itself on tap
      (`learn.treeTip`); Learn's sun / moon sit beside the intro card, not behind it
- [x] M27 Send feedback (owner request 2026-11-16): its own row on Me → ⚙ settings (owner: "should be in settings", not on Me) and Me → ⚙ → App open
      `src/ui/feedback.ts` (+ `feedback.css`, lazy): what it is about (Idea / Something's wrong / Something I love / Other),
      a message (≤ 2000), an optional screenshot from the gallery (shrunk to ≤ 1600 px JPEG) and an optional email for a
      reply → Sentry User Feedback (`captureFeedback`, tags: kind, platform, lang, build, screen, device; `sentry()` in
      `src/errors.ts` shared with crash reports, never sampled); offline it waits in localStorage `feedbackQueue` and is
      sent when online. Strings `fb.*` in `src/i18n/front.ts`, all 30 languages; privacy page updated
- [x] M28 Report and block players (owner request 2026-11-18, App Store guideline 1.2): profile ⋯ → **Report player** (offensive
      name / character, spam or cheating, something else + an optional note) and **Block player**; a blocked player shows to the
      blocker only as "Blocked player" on every board, podium and profile (`rank_face`), the friendship, asks, unstarted
      challenges and unopened gifts end, and table triggers refuse anything more between the two either way (asks, friends,
      gifts, challenges, gestures, MashaAllahs). Me → ⚙ → App → **Blocked players** (unblock). Reports are kept where only the
      owner reads them (view `rank_player_reports_v` in the SQL editor); a name 3 players report within 30 days becomes "Reader".
      Migration `20261118000000_rank_block_report.sql`, pgTAP `rank_block_report.test.sql` (22)
- [x] M29 Follow, flags and the profile page (owner pick "A" 2026-11-18, plan artifact "App structure plan"): Ranks keeps its
      name, tabs **League · Friends · Global** (My boards and challenges inside Friends). Your own row (League, Global, boards) and a tap on your character on Me open your own profile page (owner 2026-11-26; `myRankRow()`, `openMyProfile()`; its ⋯ holds the You menu: look, name, shop, trophies). **Follow** is one tap, no request
      (`rank_follow` / `rank_unfollow` / `rank_drop_follower`, ≤ 50 a day, ≤ 2000; refused when blocked or private; friends
      follow each other); **Add friend** stays apart (ask + accept: friend streak, challenges, gifts). **Flags**: a country the
      player picks (`src/ui/flag.ts`, 249 ISO codes, `public/flags/` flag-icons MIT, names from `Intl.DisplayNames`; never from
      a location), shown beside names on boards, podium, friend cards and profiles (`rank_face.flag`). **Profile** (tap a player):
      the character standing in their own room (`roomStage()`), flag, Followers / Following lists, Follows you, level, lamp,
      Follow + friend buttons (Remove friend under ⋯), friend streak, stats, badge shelf (rarest 6 sent by `rank_set_badges`,
      show bit 32) and trophies; own profile → Edit profile (flag, what to show). Friends tab: New followers (Follow back) and
      Following (not friends: week XP, reading now); the bell says who followed you (`followSeen`). **Swipe** between the three
      tabs (also a tap): each tab is its own pane, built ahead from what the device kept (`warmPanes()`) and kept side by side;
      a swipe moves only the strip holding them (one translate), the others wait off screen in a clipped window as tall as the
      screen at their own scroll place; past 22 % or a fling it slides on, fresh answers repaint in place only when changed.
      4× CPU: worst frame ~50 ms (no `inert`/visibility toggles: inherited, they restyled every row). Global stays the top 100 +
      your place. Migration `20261118100000_rank_follow_flag.sql`, pgTAP `rank_follow_flag.test.sql` (34)
- [x] M30 Notifications screen + prize cards + lighter opening (owner "build all three", 2026-11-19): the bell opens
      `#/notifications` (`src/ui/notifications.ts` + `.css`, strings `src/i18n/notifs.ts` `nt()`, all 30 languages): a log
      kept after reading (`src/data/notifs.ts`, localStorage `notifLog`, synced, 60 days / 200 entries; deleted keys in
      `notifGone`) gathered from the journey and the kept Ranks answers (`rankCache`): Wins (goals, badges, pieces, level,
      fire days, chests), Friends (follows, asks, challenges, gestures, news, MashaAllahs, gifts), League (passed / passed
      by, last hours, result, prize), News (Friday Al-Kahf, Ramadan ahead); tabs with unread counts, Today / This week /
      Earlier, tap → where it leads (`src/ui/notifText.ts`). Long-press (or ✓) → select mode: Select all, Mark read,
      Delete / Delete all, Undo. **Mail** (owner 2026-11-26): a tap opens the notification as a game-style letter (`openMail()`: its group's colour, icon, message, time; a chest / gift / prize to claim goes to that very chest — `meFocusId`, Me opens it at once — or the gift itself; once taken the letter shows a Claimed stamp + a congratulation, and the row shows Claimed with no dot) (select mode and deleting change the rows in place, off-screen rows `content-visibility: auto`; 4× and 6× CPU: open ~0.2 s, select / delete / scroll 60 fps). ⚙: per group In the app / On the phone, quiet hours (`notifPrefs`); Android sends at most
      3 a day while the app is in the background (ids 3650–3659), none in quiet hours; push while the app is closed waits
      on T2b (Firebase). Me's claim cards are **prize cards** (`.prize-card` in me.css): a sky in the badge's metal, the
      prize breathing, a light sweep, the Light amount, the user's character peeking from the corner; the card lifts on tap
      into the existing moment. **Opening** (Tecno report): `opening.webp` is opaque on the splash colour, cropped to the
      character's box, 720 wide and deduped (446 → 300 KB, ~37 % cheaper per frame); `AppActivity` places the crop
      (`OPENING_FULL_*`, `OPENING_CROP_*`, printed by `opening_anim.py --webp`). Fix (owner 2026-11-19, "only saw a quarter of him"): the crop is placed by its
      own pixel size (`OPENING_CROP_W/H`; `getIntrinsicWidth()` of a `res/raw` picture is scaled by the screen density, 3×
      too big on his phone) and stored at the size a 1080 px phone draws it (1016 wide, quality 88, ~0.75 MB; `OPENING_W`,
      `OPENING_Q`), so it is shown pixel for pixel. Fix 2026-11-20 (owner: "a lag and … another hand is there still"): the picture is decoded
      from its bytes (`ImageDecoder.createSource(ByteBuffer)`; from the resource it was enlarged 3× per frame, nine times the
      pixels, which lagged), and `opening_anim.py` drops figure.ts's own two-piece arm rig (`fg-rig`), which drew a second
      pair of hands. A badge's claim moment comes in quicker (seed 0.38 s, burst 0.18 s later) with a tap + pop on the press;
      Ranks panes wait with avatar skeleton rows (`skeletonRows(n, true)`), not a "Loading…" line. **Ranks opens at once again**: `onAccount()` calls back immediately, and
      since the swipe panes (#317) that fresh paint merged into the instant one from the kept answers, so every open waited
      for the network behind "Loading…"; it now repaints only on a real account change. A character avatar is one `<img>`
      of its SVG (cached per look, still vector) instead of ~180 SVG nodes (a league 4,700 → ~1,300 elements). The swipe
      strip is `.rk-panes` (it shared `.rk-strip` with the quest strip and took its border, padding and flex, so Global's
      rows ran past the card)
      **Ranks right after sign-in** (owner report 2026-11-19, "ranks started loading after I signed in"): the league is
      fetched the moment sign-in finishes, alongside the first report; with nothing kept for the account yet
      (`isKept()` in `together/ranks.ts`) **Welcome to your league** covers the first load (`src/ui/rankWelcome.ts` + `.css`,
      lazy; owner pick from two designs, the other removed 2026-11-24): on a light screen the
      league's emblem falls, squashes and settles (spring physics simulated once, played as 60 fps keyframes), the user's
      character waves, a bold title and the one rule come in, and a chunky Continue button fills like a loading bar; when
      the league is there it pops ready and the character hops once and cheers (never two hops in a row, owner); Continue
      flies the emblem into the league card and the real rows spring in one after another, the user's last. Later visits
      paint from the cache at once. A claim tap no longer loads the moment: Me warms `celebrate`, the sound engine and the
      badge art while idle once a claim card shows (`warmClaim()`)
- [x] M31 Motion engine + chest smoothness (owner request 2026-11-19, "optimize the engine … Duolingo style to the max"):
      `src/ui/juice.ts` — named feels (`FEEL`: snappy, bouncy, jelly, heavy, gentle), springs simulated once and memoised,
      `drop` (falls stretched, squashes on impact, rebounds, jelly settle), `rise`, `stagger`, `wobble`, `anticipate`.
      **One motion per layer**: every scripted move is noted per element (Element.animate wrapped once) so `own(el)` stops the
      last one without asking the browser (getAnimations() restyled the page, 20–40 ms a tap on a slow phone) and `takeOver(el)`
      starts the next from the current pose; CSS idle loops keep their own layers and scripted moves get the ones inside or
      around them (actor `fg-hn` head, `fg-ln` lean, `fg-sh > i` shadow; Noor `nr-hop`, `nr-flare`; chest `cel-chest-nudge`;
      the rays turn on an inner layer). No loops on hidden things (`.cel-loot-it:not(.in) .cel-orb`), sparkles placed in
      percentages (no size reads), positions read before changes, faces switched only on the head's copy, the page behind a
      moment brought back while the prizes are read (`uncover()`), not at Continue. Chest at 6× CPU (headless): raster
      529 → 240 ms, layerize 619 → 430 ms over 9 s. **Press boing** (`src/ui/press.ts`, lazy): what was tapped springs back past
      its size on release (`scale`; not on the mushaf, studio or Kids); the tab just tapped hops when its screen opens
      (`.tab-btn.hop`). **Stretch without the nav** (owner: "I like the stretch, but not for nav"): the system overscroll is off
      (`overscroll-behavior-y: none`, `OVER_SCROLL_NEVER` in `AppActivity`) and `src/ui/stretch.ts` stretches only the screen's
      scrolling parts from the edge pulled past (fixed / sticky bars stay), springing back on release. Welcome to your league
      uses the engine (`drop`, `rise`, `stagger`)
      **Slowest-phone pass** (owner 2026-11-19, "ready for the slowest phone"): no class on a moment restyles all of it (no
      `*` / `:not()`-only selectors keyed on `.go` / `.revealed` / `.fg-off`; the paused loops are named by class), the page
      behind is skipped by a class on each of its own elements (`cel-off`, was `html.cel-cover body > …`, a whole-document
      restyle), `holdPage` pauses only the moves the engine knows (no `document.getAnimations()`), the stage's parts
      (chest, character, Noor) join one per task while the seed flies (`cel-wait`), boxes are read once before anything
      moves (canvas, stage, chest at rest, prize cards), `--crack` is set only on the seam and mouth, the sound engine and
      the cheer's keyframes (`warmGesture()` in `rig.ts`) are made ready in the gaps; the lantern moment no longer sways the
      whole screen (`.cel-lantern` was also the moment's kind class). Chest at 6× CPU: long tasks 5 (50–150 ms) → 0–1
      (≤ 66 ms), worst frame 100–150 → 50 ms, script 547 → ~340 ms, style ~1300 → ~950 ms over 9 s
- [x] M32 News, Me avatar tab, gifts you open, try-on (owner request 2026-11-23): the **Me tab** shows the user's own avatar
      in its frame (`src/ui/meTabAv.ts`); Ranks' top bar is bell · **News** (a dot when something is newer than `newsSeen`)
      · Light · ⓘ, the avatar gone from it. **News** `#/news` (`src/ui/news.ts` + `news.css`, strings `src/i18n/news.ts`
      `nwt()`, 30 languages): friend asks and new followers, friends with their streaks, then one feed of milestones from
      friends, people you follow and readers near you (same flag, else a clock within an hour; `rank_feats_near`), each with
      one MashaAllah (migration `20261123000000_rank_news.sql`, pgTAP `rank_news.test.sql`). Ranks → **Friends** holds only
      friend challenges (pick a friend → kind). **Gift question**: "Send this gift to {name}?" before Light or a piece goes
      (`confirmGift()` in giftSend.ts), then it is sent at once. **Opening a gift** (`src/ui/giftOpen.ts` + `.css`, art
      `src/ui/giftArt.ts`): never a chest; the sender's character walks in carrying a wrapped present, which lands; taps
      loosen it; four sizes by value (`giftTier`: < 50 kraft paper and twine, 50 printed paper in the sender's hue with a
      satin ribbon, 100 silk with a champagne bow and rays, 200+ velvet with gold filigree, a gem and a pillar of light), each
      with its own size, taps and way of opening; transform / opacity only, the reveal spread over three frames, lighter in
      old-phone mode. A notification's Claim opens it in place (`openWaitingGifts()`); Me's gift card repaints on sign-in,
      `gifts-changed` and return (it was painted once before the account was restored). Preview harness `bench/gift.html?t=0..3`.
      **Try on**: room pieces preview in the room and the decorate sheet before buying (`setRoomTry()`, `roomLookShown()`,
      not saved); the shop card has Without / With it for character, room and look pieces
- [x] M33 Unlock moments + What's coming (owner "Yes", 2026-11-24): the day the shop, the room or the wardrobe first appears
      (`src/data/reveal.ts`), Me plays its moment once (`src/ui/unlock.ts` + `.css`, localStorage `unlockPlayed`): the user's
      character walks up in the dark and it comes alive — the stall's lanterns light one by one, the room's door swings open on
      warm light, the wardrobe's doors open on the clothes; HTML layers moved by transform / opacity only; the card names
      tomorrow's stop. **What's coming** (`src/ui/coming.ts` + `.css`): the first week as a path (Day 1 flame, 2 listen along,
      3 Light shop, 4 room, 5 wardrobe, 7 days in a row, level 5 app icon), passed stops lit, the user's bust at today's, the rest
      grey with Tomorrow / In n days; in the onboarding (`coming` screen, new users), a Me card while anything is ahead (≤ day 8),
      Me → ⚙ → What's coming, and a pop-up only the day before an unlock (owner: not daily; `comingShown`). Strings `co.*`, 30
      languages. Preview: `bench/unlock.html?k=shop|room|wardrobe`, `?co=1`
      **First screen like Duolingo** (owner "For both", 2026-11-24): a new install opens on `src/ui/firstScreen.ts` (+ `.css`; from
      mushaf.ts's first visit) in the phone's language, with a small language switch (every interface language; another reloads
      the app and the screen comes back): the character waves on the launch screen's violet, **Get started** → the onboarding
      conversation (no language question any more) and **I already have an account** → Apple / Google sign-in, no questions, then
      a **welcome back** (their character, streak, the next thing to unlock; "Bringing your progress…" until the first sync, ≤ 10 s;
      sets `comebackSeen`). Web sign-in leaves the page: localStorage `fsSignIn` resumes it on return (`resumeSignIn()`). Signed
      in, the first week counts from the account's creation (`Account.created`, `daysOpened()` in `reveal.ts`). Strings `fw.*`,
      30 languages. Preview: `bench/unlock.html?fs=1`, `?fs=wb`
      **Seven days of gifts** (owner request 2026-11-24, "a 7 days of a week popup … like many of the 4X games"; replaces
      What's coming on Me, in Settings and in the onboarding; the day-before pop-up is gone): `src/data/weekGift.ts` +
      `src/ui/weekGifts.ts` (+ `.css`, classes `gw-*`). A new user's **first week** is their own Day 1–7 (50 Light, a freeze,
      100 + opens the shop, the date palm + opens the room, the lantern + opens the wardrobe, 150, 300 + the gold frame
      `fr:2`); a missed day never resets it, and a taken tile opens its part at once (`giftsGot()` in reveal.ts, then its
      unlock moment). After it, **every week Saturday → Friday** (owner: "Friday is the most important day"): 20, 25, a
      freeze, 30, 35, 40, and Friday (Jumu'ah) 150; a day not opened fades as Missed, Friday's is always there; people who
      used the app before it came in start here. The sheet pops up when the app opens while today's gift waits
      (`maybeWeekGifts()` from rewards.ts, once a launch, never over another dialog, the studio or the Kids space); Claim →
      the chest moment with exactly the tile's prize → the sheet again with the stamp landing. Credited once each (claim ids
      `wg:0:{day}` / `wg:{saturday}:{weekday}`); localStorage `weekGift`, synced. Strings `wg.*`, 30 languages. Preview:
      `bench/unlock.html?wg=1` or `?wg={state json}`; `?chest=N` a chest upgraded to ×N. **Weekly prizes** (owner 2026-11-24, no
      streak repair anywhere): Sat 20 Light, Sun a lamp refill (`giftLamps()`), Mon 30, Tue Double Light for the next 3 chests
      on Me (`useBoost()`, localStorage `lightBoost`), Wed 40, Thu lamps, Fri 150 + six lanterns lit by Sat → Thu; all six (days
      before the calendar began not asked) → the week's **Jumu'ah frame** (`JUMUAH` fr:20–25 in turn, +100 Light if owned; shop →
      Only to win, `wg.jmHow`) and a streak freeze. Migration `20261124200000_jumuah_frames.sql` (frames 0–25). **On the account** (Marwan 2026-11-30): signed in, each tile taken
      is recorded in `week_gift_claims` (migration `20261130200000_week_gift_claims.sql`, `week_gift_claim(g, d)`: first week in
      order, one a local day; weekly only today's tile of a Saturday's week; pgTAP `week_gift_claims.test.sql` 16) before it is
      credited, and read back (`week_gift_claims_mine`, `applyAccount()`) before the calendar shows, so another phone or a reinstall
      never takes a day again (`src/together/weekGiftAccount.ts`); the pop-up waits for this launch's sync round, the account read
      and a quiet moment (`whenQuiet`), never the app's first seconds. Still to do: a
      Thursday evening note; the rest of the collection's art once the owner picks a style
- [x] M34 A hadith with every prayer reminder (owner request 2026-11-28): each adhan notification carries an authentic hadith
      (HadeethEnc.com, the Encyclopedia of Translated Prophetic Hadiths: scholar-graded, human translations; only records whose
      Arabic grade is exactly صحيح, 3,205; never cut or reworded), different per user, day and prayer — each person walks their
      own seeded shuffle (`hadithOrder`, synced), day d prayer k → order[(d×5+k) mod N], so one comes back only after the whole
      list. Notifications use the ones short enough to show whole (≤ 300 characters, CJK ≤ 130; 35–1,874 per language); a
      language with fewer than 100 uses English (Malay, Italian, Japanese; Korean is not on HadeethEnc). Tap → `#/hadith/{id}`
      (`src/ui/hadith.ts`): the hadith, the Arabic original, source + grade, explanation, lessons, credit + link; Save (My
      hadiths, `myHadiths`), Copy, Share (sheet with the card: With the app link / Card only, `hadithShareLink`; 1080×1350
      gold-framed card, grows for long ones, never cut). The page and card show HadeethEnc's own number (`hd.no`; the
      source has no Bukhari / Muslim book numbers) beside the collection; the Prophet's words ﷺ (inside «…», “…”, "…" as
      the source marks them, `matnSegs()`) glow warm gold and the narrator's line around them is quieter; Arabic + translation
      / Arabic / translation (`hadithShow`, page and share sheet); the card is one piece (owner 2026-11-30): a calm photo for the prayer
      whose time it is (`hadithPhoto()` in `src/data/hadithPhotos.ts`, 32 Pexels photos with no people, 1080×1350 WebP in
      `public/hadith-bg/`, 2 MB, in the apps too; CREDITS.md) fills it and darkens into its night where the words sit, inside a
      fine gold frame with star corners; the share picture uses the same photo, its heading and credit in Arabic for Arabic
      only; still once it has come in. The card (page, Me's card, share picture) takes the user's Theme colours (`palette()` / `themeVars()`:
      emerald keeps night green + gold, other themes their own night with the light in their brightest colour). The source,
      grade and number follow the language picked: Arabic → HadeethEnc's Arabic line (`hdtAr`); otherwise the interface
      language, and where the translation left it in Arabic or the language falls back to English, a plain Arabic source
      (متفق عليه, رواه X و Y from 15 known collectors) is said in the interface language (`sourceLine()`, `saidHere()`, `hd.by`,
      `hd.c.*`), anything longer stays as written. Hadith of the day on Me (`#/hadith`); toggle in Me → ⚙ → Prayer
      reminders (on by default). Data: `align.yml` scan = hadith (`scripts/fetch-hadith.mjs`, raw to branch `hadith-raw`) →
      `scripts/make-hadith.mjs RAW` → `public/data/hadith/` (lists ship with the app; the detail chunks, ~130 MB, come from
      Cloudflare in the apps and are kept in Cache Storage `hadith`). Strings `src/i18n/hadith.ts` (`hdt()`), 30 languages
- [ ] M5 Read-aloud page check (on-device speech recognition matched to the page; no audio kept)

- [x] M31 A screen for each notification (owner request 2026-11-25, "many notifications open the Me tab"): Me's own full
      screens grow to `#/me/streak` (the streak card + `src/ui/meScreens.ts`: days / best / weeks / freezes, next fire day, a
      month of lit days from `dayStates()` in journey.ts, back 12 months), `#/me/goals` (and `#/me/challenges` = its Challenges
      tab), `#/me/badges` (every family; `meBadge` in sessionStorage → that badge's prize card glows or its sheet opens),
      `#/me/level` (level, XP to the next, the next look bands and app icons won by level) and `#/me/wardrobe`; `#/me/tasbih`
      opens the counter over Me. Opened from their spot: the flame + count on Me → streak, the level chip → level, "all badges"
      → badges. Every notification carries its screen in `extra` (`hash`, `sk`/`sv` = a sessionStorage note, `focus`, `run`,
      `du`/`dus`) and **one** listener, `src/ui/notifTap.ts`, registered first at start, takes it there (the plugin hands a tap
      that started the app to the first listener only; it used to be widgets.ts, which only knew `#/me`). Destinations: goal
      notes → goals, evening flame reminder → streak, dhikr reminders → tasbih, prayer / du'a notes → `#/me/prayer`, league note
      → Ranks league, the Notifications log's phone notes → each entry's own screen (`NView.to` in `notifText.ts`), the streak
      widget → streak, the lock-screen prayer line → prayer. Still pictures only (no running effects)

- [x] Tasbih picture (owner request 2026-11-30, after video samples in the thread "Design growing tasbih pictures"): behind the
      tasbih counter a real nature photo paints in, **one soft brush stroke per count**, over the counter's own background;
      the goal lays the last stroke and the untouched photo is complete (no motion on the photo, no flashes; a goal over 400
      paints a stroke every few counts). `src/ui/tasbihPicture.ts`: strokes grow outward from the centre along the painted
      edge, a 270×480 mask scaled up, drawn only while a stroke moves (cheap on weak phones; reduced motion → no animation).
      One photo per dhikr per day, random from 58 (`public/backgrounds/tasbih/`, Pexels, no people, 1080×1920 WebP, credits in
      `public/backgrounds/CREDITS.md`; the hadith card's photos included, cropped full screen), the same strokes on reopening
      that day (seeded); undo / another dhikr redraw at once. Text keeps a halo in the background colour (both themes).
      Picture button in the top bar turns it off (localStorage `tasbihPicOff`, device-only; string `tb.pic`, 30 languages)
      **Light on slow phones** (owner condition 2026-11-30, "super light and smooth on all kinds of phones"): the photo is a
      plain `<img>` and a 270×480 cover canvas painted with the counter's own background lies over it; a tap erases a few
      soft dabs from the cover (nothing full-screen is redrawn), the goal fades the cover by CSS opacity. While the counter
      is open the screen behind it is skipped (`body > .tb-behind`, content-visibility) and Me holds its repaints until it
      closes (`tasbih-closed`); the picture is set up a frame after the counter shows; the stroke plan is one numeric sort
      (400 strokes 165 → ~8 ms). Tapping 33 times, 3 a second: 6× CPU 13 → 58 fps, 12× CPU 49 fps (52 without the picture),
      lite mode the same

- [x] M35 Cute character, phase 1 (owner approval 2026-12-01, thread "Redesign chests and characters cuter"; plan artifact
      "Character everywhere: plan"): the **v5 character** in `src/ui/figure.ts` (round head capsule, pill eyes with the pupils
      high, lids and cheeks instead of brows, a rounded nose, the mouth to one side, capsule arms with round hands, a one-shade
      cast for a white front sleeve on a white thobe); every part, colour, outfit, held item and earned piece kept, codes
      unchanged. **Face for everyone** by default (No face stays a builder choice). **Living idle**: blinks (now and then a
      double one) and the pupils glancing round in jumps (`fg-dart`: held `transform` values; animating the `translate`
      property inside the SVG kept Chrome restyling the character every frame, ~90 % of a 12× phone at rest).
      **Feelings** (`src/ui/rig.ts`): happy, proud, cheer, encourage, think, surprised, salam (hand on the heart, a small bow,
      eyes closed), du'a (hands raised and cupped), plus heart, pump, point, thumb, wave and greet. A pose is drawn in four steps
      (rest, on the way, a touch past, the pose: `poseSteps()`), each step its own HTML layer shown by a stepped opacity
      animation while the drawn arms step aside (`.fg-lay.posing`); body and head ride spring channels (squash, lift, tilt, dip)
      as compositor keyframes; each pose has its face (`POSE_FACE`). **Personalities** (`src/data/persona.ts`, localStorage
      `figPersona`, synced; builder tab Personality, 30 languages): Calm (default: a slow nod, hand on the heart), Cheerful (up on
      the toes, a fist pump), Thoughtful (one nod, points at the answer), Playful (a wink and a thumbs up); `acted()` takes turns
      between the signature move and Happy; other players' characters act Calm. Hooked into lesson verdicts, chests and big
      moments (an epic one: surprised, then cheer), onboarding questions and the league welcome (think), comeback, welcome back
      and the friend invite (salam), and Me greets with du'a hands after a du'a session (`duaSaid`, sessionStorage).
      **Launch screen**: `bench/launch.ts` plays the app's own actor on the splash violet (pops up, gives the salam, looks up
      happy, "ayah studio" rises under him, ~1.5 s); `scripts/opening-v5.mjs FRAMES` renders it at 60 fps and
      `scripts/opening_anim.py --frames FRAMES --webp …` packs `res/raw/opening.webp` (cropped, `OPENING_*` in AppActivity) and
      `ios/App/App/opening.webp` (`OPENING_W=720 OPENING_CROP=0`, the whole frame). **App icon A** (approved art in
      `resources/icon-a/*.svg`, back and front split at `<!--FRONT-->`): the v5 face in the gold ayah marker on violet #5B3FBF,
      and the ten tiers each with its own feeling (Crystal a wink and thumbs up, Molten a raised fist, Garden eyes closed in joy
      with a bird, Pearl wonder at a pearl, Aurora awe at the lights, Nebula holds a little star, Starlight peeks over the edge,
      Prism a big laugh, Cosmic gate the salam, Pure light cheek to cheek with his horse). `scripts/make-character-icons.py`
      builds the launcher layers, the themes (the main front on each theme's gradient), the monochrome (rim, face, kufi with its
      studs, star), web `icon-a-{180,192,512}.png` + `icon.svg`, and with `--ios` the iPhone sets (launch picture: plain violet,
      the opening starts on it); `--splash`: Android 8 and older's still picture = the opening's last frame. Measured on one
      character against main (12× CPU): at rest 43 → 51 ms of work per 2 s; feelings 44 fps both, longest freeze 161 → 118 ms;
      old-phone mode 54 → 55 fps, 68 → 33 ms. Bench: `bench/actor.html?figs=[…]&size=180&flat=0` (`__freeze(g, t, persona)`
      holds a move at t s). Phase 2: jointed arms (`rig.ts`, shoulder + elbow on HTML layers), 20 feelings, held items kept.
      Phase 3: treasure chests (planks, straps, coins; gems on emerald / pearl) and calm everyday people beside Learn path steps
      (`pathFolk.ts`; never prophets, companions or story figures), played by **our own player**: `folkDraw.ts` draws each
      person's parts from the figure's SVG with a small canvas renderer (shapes, clips, masks, opacity, transforms) in a builder
      worker (`folkBuild.ts`), at the screen's pixel size; `folkWorker.ts` plays them on OffscreenCanvases (`folkPlay.ts`),
      joined by a MessageChannel; the page only hands over canvases (fallback: plays on the page, draws while idle). 12× CPU:
      people 57–60 fps, main thread 5 % busy while they come in. Bench `bench/folkplay.html` (`grid=1`, `ref=1`, `__tap`).
      Phase 4 (owner 2026-12-01, "season items, icons and rare looks"): **season icons** (Jumu'ah, Ramadan, the last ten nights,
      Eid al-Fitr, Shawwal, Dhul Hijjah, Arafah, Eid al-Adha, Ashura, the White Days) worn only while their day or season lasts
      (Umm al-Qura), then the own icon comes back; Goals offers each once per season, Jumu'ah and the White Days can switch by
      themselves; **secret icons** (the Falconer for a year's streak, the Khatm for every page read) with a full-screen moment
      when found; the hijab look free for everyone. No Hijri New Year (owner: Muslims do not celebrate it; also no Mawlid,
      Isra and Mi'raj or mid-Sha'ban items; only the two Eids are celebrations). **Ramadan set**: Ramadan robe, robe of the
      last ten nights, Jumu'ah white, suhoor water; the character sips water at suhoor, holds dates at iftar, raises du'a hands
      on odd nights of the last ten; iftar spread and a sky filling with stars in the room; Eid gifts, Ashura sea, White Days
      moon; Ramadan chest colours with a crescent; season pieces keep the Hijri year they came in (a stamp in the builder).
      **Rare looks** (earned, never sold; builder Companion tab, Mythic rarity): kitten (25 Learn lessons), dove (30 nights of
      the bedtime du'a), gazelle fawn (5 juz read), falcon (100-day streak), camel (all 30 juz), Arabian horse (Mythic, 365-day
      streak). Kept in the pose digit (pose + 2 × pet, `parse()` / `encode()`), so codes stay 14 / 22 digits and older apps
      show none. Companions sit at the feet on their own layer (`petLayer()` in actor.ts), mounts stand behind; in the room a
      mount waits outside the window (`mountArt()`). **Path people come alive** (`folkPlay.ts` PLANS): moments of their own
      through the loop (the reader looks up and smiles, the tasbih ends in a happy pop, the lantern boy peeks and hops, du'a
      ends in Ameen, the halaqah pair bounce) and a tap gets the next of three answers (a surprised jump, a cheer, their own
      move) with sparkles, hearts or motes; poses pop in with squash and stretch, a halaqah friend joins a moment later, only
      a nod during a recitation. 12× CPU: 50–57 fps. **Animals** (owner 2026-12-01): 38 kinds live beside their person
      (`src/ui/animals.ts`, `animalActor.ts`: each cut into parts, head, tail, wings, legs, fringe, that blink, swish, look
      up at their person and answer the character's feelings), earned with badges (`b:{badge id}` in wardrobe.ts); a horse or
      camel can be ridden (builder Beside me / Riding, pose 1): the horse canters with dust at its hooves, the camel sways with
      its tassels, the rider bobs and waves now and then, and a profile shows the rider crossing a desert in the sky of the
      hour (`rideScene.ts`) instead of the room. **A signature move for each path person** (`folkPlay.ts` `Ev.sig` →
      `move()`, squash / lift / turn about the feet): the reader turns the rahl's page, the tasbih swings, the lantern boy
      backflips with a trail of light, lights rise from du'a hands, the elder's mushaf opens with light and its pages riffle,
      a girl twirls, a gentle salam bow (kept shallow), the halaqah pair sway and cheer together; new in the cast
      (`pathFolk.ts`): a man at prayer on his mat (takbir, qiyam; a tap only brings a soft light, never a reaction), a boy who
      dives into a pool and a girl on her pony that rears up as she laughs, her hands kept on the reins. Same cost as before
      (12× CPU: 52–60 fps, < 12 ms a person drawn). Video: Automater `cute-redesign/animals-riding-signature-moves-60fps.mp4`.
      The Learn path's own scrolling at 12× was fixed in the Learn thread (PR #372).
      Phase 5 (owner pick 2026-12-01, "Ours: bold moments, calm everyday"; then "make every feature 60 fps and light"):
      **every character on the bendy player** — `actor()` (actor.ts `bendyActor()`) hands a canvas to the one player the
      path people use (`stageHost.ts`: a worker, parts drawn in a second worker), where `BendyStage` (bendyStage.ts) moves
      the user's figure like rubber (bendy.ts springs: body curve, squash, arms from the shoulders, the head a beat late,
      feelings from `feelings.ts` SCRIPTS reaching figure.ts POSES); a still picture of the look shows until its first frame;
      only characters on screen and not under a moment, a kept screen or a full-page sheet are drawn. Big moments (classes in
      `BOLD`: chests, streak, level up, ranks, harvest, unlock) get the posed hop and cheer (`POSED`, `boldhop` / `boldcheer`:
      deep crouch, stretched launch, head squash and stretch, the eyes popping, hand smears); everything else bends gently.
      `localStorage.bendy = off` brings back the drawn actor. **Safari and the iPhone app play the bendy characters on the
      page** (2026-12-02, owner: "make it native if native is the answer"; `canWorker()` in stageHost.ts, the path's people
      too): Playwright's WebKit crashed or froze in about a third of the loads of Ranks with worker-drawn canvases, never
      with them on the page (`scripts/webkit-probe.mjs`, webkit-check.yml input `probe`). On the page the canvases get at
      most 2 pixels per CSS pixel and step down (1.5, 1.15, then 30 fps) when a third of 90 frames come late twice running,
      remembered two weeks (`bendyPage`, `pageDpr()`); old-phone mode starts at 1.5. `localStorage.bendy`: `worker` hands
      them to the worker anyway (to try it on a phone), `page` plays on the page anywhere (benches). 6× CPU (Chromium):
      Goals / Me / Learn / Ranks 60 fps on the page. Native characters for both phones: thread "Plan going native for
      smoother app". **Reward moments own the phone** (`holdMoment()` / `afterMoment()` in quiet.ts, from juice.ts
      `holdPage()`): page-font, translation and hadith downloads through the native bridge (mushafDownload.ts,
      lateFiles.ts) wait while a chest, streak, level, gift or unlock moment plays; onboarding and the guide are not
      moments, downloads run on behind them (owner: they buy the time to download). Bench `bench/stage.html` (the shipping stage on a clock the bench
      sets: `?figs=`, `?bold=`, `?plan=[[s, who, cmd]]`, `__at(ms)`), `bench/bendy.html` (bendy.ts alone).
      **The character in more places**: hands over the week's gifts (weekGifts.ts), delivers the mail and rests on an empty
      inbox (notifications.ts). **Room**: each plant grows with the streak (fronds, flowers, dates, lemons, olives), a year
      plaque under the flame frame (a dot a month, a star a year; `src/data/years.ts`), a visiting friend's character greets
      with the salam. **Together**: a friend reading now sits beside you on a rug (friends.ts `fr-read`); in Ramadan from
      Maghrib for an hour News opens on one **iftar table** with your friends seated (`iftarTable.ts`, `iftarHour()`).
      **My year with the Quran** (`yearStory.ts`): on the three days of Eid al-Fitr a 9:16 story card of the year since the
      last Eid (character cheering under pennants and lanterns, up to six of the year's numbers, `yearTotals()`), a Me card
      once a Hijri year (`yearStorySeen`); week and year cards write their dates in the reader's order (`formatRange`, RTL).
      **Learn's narrator**: the user's character says Learn's line and the meaning step's lead (`narrate()` in noor.ts).
      **Kids friend**: the parent picks Boy / Girl / None (`kidsSettings().buddy`, default None) in the setup and the parent
      sheet; it stands by the next lantern, cheers when one is lit and walks on, Noor over its head. **Stickers**
      (`stickers.ts`, room → Stickers): eight 512×512 stickers of the user's character in a feeling with the phrase said with
      it in Arabic (salam, ameen, jazakallahu khayran, masha'Allah, alhamdulillah, in sha' Allah, barakallahu fik, subhan
      Allah; never Quran text), white sticker edge on a clear background, shared as WebP (PNG where the browser can't);
      drawn one per task on the phone. No talking mouth (the owner removed it 2026-11-30). New strings in all 30 languages.
      Measured (dev server, CPU throttled): iftar table, gift calendar, year card ~60 fps at 6×, 12× and old-phone mode;
      Kids path 57 fps at 12×; stickers 60 fps at 6×, 44 fps at 12× while all eight are drawn, no long task.
      Video: Automater `cute-redesign/characters-bendy-60fps.mp4`. PR #371
- [x] M36 Moments played natively (owner 2026-12-02, "all moments and animations should be native"): with the Moment plugin
      (`src/native/moment.ts`: a scene of layers + keyframed moves + cues, drawn by the phone; characters and sparks on the Stage)
      the chests, the seven days of gifts, streak, level up / power-up, rank moments, gift opening, unlock moments and every
      other celebration (`momentCelebrate.ts`: the web moment is laid out unseen, its CSS / WAAPI animations read back as
      keyframes and its parts shot as pictures, so badges, lantern, star, rosette, Khatm, flame, hifz tier-ups with the old badge
      shattering and app icons play as built) run as native scenes; the web moment stays the fallback. Bench
      `bench/nmoment.html`, `bench/unlock.html?cel=medal:4|khatm|flame:1|hifz:3:1|icon:3…`
      **Built from their data** (owner rule 2026-12-02, docs/native.md): on the phone a moment is a scene made from its data, never
      read from a hidden web moment, and has no web fallback (the web moment stays for web / PWA). Done: badges, lantern and star
      (`src/native/moments/badgeScene.ts`: tier stages, tier-up shatter, shine masked by the badge's shape — `mk` layers), chests
      (`moments/chestScene.ts`: celebrate.css layout as numbers, chest.ts's SVG layers, prizes drawn from their own SVG);
      shared drawing in `moments/draw.ts`. Then the streak (`moments/streakScene.ts`) and the power-up / level up (`moments/powerScene.ts`). Then every other moment: hifz tier-ups, app icons and flames (`moments/badgeScene.ts`), the Monday reveal and overtake (`moments/rankScene.ts`), gift opening (`moments/giftScene.ts`; pieces as data, framed avatars drawn from the frame's pieces, `framedAvatar()`), the unlock moments (`moments/unlockScene.ts`, the piece's drawings as SVG strings from `unlockArt()`) and the league welcome (`moments/welcomeScene.ts`). The converter (`momentCelebrate.ts` and the `moment*.ts` readers) is gone; a moment the phone cannot play shows nothing there. Bench `bench/nwelcome.html`, `bench/nmoment.html?k=shop|room|wardrobe`

- [ ] M37 **Family for 13 and up** (owner 2026-12-24; ships with the public launch, free at first; server + rules:
      `docs/family-server.md`, migration `20261224100000_family.sql`, live only on his go). Behind a switch: `VITE_FAMILY=1`
      at build (android.yml input `family`) or localStorage `flag:family` = on. ≤ 6 people, each joins on their own phone by
      link (`#/fj/{token}`) or 6-digit code; sharing is off until each person turns it on. Screens on the native kit only
      (`#/me/family`): the family standing together + the week of each (`familyNative.ts`), make / join / invite / settings
      (`familyFlows.ts`), a cheer or a du'a from fixed lists, acted by both characters (`familyCheer.ts`), recite for your
      family + the album (`familyRecite.ts`: recorded, listened back, sent; never voice-checked), the Friday report with a
      gentle quiet week (`familyReport.ts`), a card on Me (`familyCard.ts`). People drawn by `peopleParts.ts` (reusable for the
      teacher's class). Data `src/together/fam.ts` (kept on the phone, sends wait offline), bell + reminder `famNotes.ts`.
      Strings `src/i18n/family.ts`, English and Arabic only for now (owner). Checks: `scripts/family-check.mjs OUT [lang=ar]
      [dark=0] [only=…]` (dev server on 5199, a stand-in server), emulator rig in the Automater repo (`family-qa/`)

### Phase 9 — Learn: the juz gardens (owner request 2026-11-02)
Ideas doc: Claude Doc "Kids space: ideas to grow it" (section "Learn tab: the juz gardens").
- [x] Tab bar **Read · Learn · Create · Me**: Listen left the bar (▶ in the mushaf's top bar `mushaf.listen`, ▶ on a
      selected ayah; while listening elsewhere Read goes back to the page being recited; a one-time toast
      `listenMoved` tells returning users). Learn = `#/learn` (garden) and `#/learn/{s}` (lesson), both lazy-loaded
      with their own strings (`src/i18n/learn.ts`, `lt()`) and CSS (`src/ui/learn.css`) so first load stays small
- [x] Data `src/data/garden.ts` (localStorage `garden`, synced as `user_docs` state/garden, merged per tree /
      decoration, newest wins, learned counts never go back, purchases add up; in Export my data): one garden per
      juz (a surah grows in the juz holding its ayah 1, `surahJuz()`; grid 5–8, `gridSize()`), a tree per surah
      (`x/y`, variety, chunk size 1/2/3/5 ayat · ½ page · page from the mushaf lines `ayahPlaces()`, `learned` from
      ayah 1, `linked`, `full`, review `step`, `water`). Stages seed → sapling → small → medium → full (only after the
      whole surah from memory). Thirsty: a full tree after 1/3/7/14/30 days then monthly (`WATER_DAYS`; a smooth
      recitation moves the next one further, slips closer), a growing tree after 3 days without a lesson.
      Light (journey `claimGoal('gl:…')`): new chunk 5, link 5, full 30, watering 10; wallet = all Light earned −
      spent here. Store: varieties per surah Autumn 40 / Moonlit 80 / Light 120; decorations common 30 (flowers,
      stones, lamp, bench), rare 120 (pond, fountain), epic 300 (arch, pavilion), legendary 800 (moon gate, well of light)
- [x] Garden `src/ui/garden.ts` + art `src/ui/gardenArt.ts` (2D canvas, angled grid island, all drawn in code; no
      figures): 6 kinds of tree by surah number, and each surah its own shape (`shapeOf()`: lean, height, width,
      clumps/fronds, second crown, twin stem or forked trunk, fruit/blossom colour); gentle sway, thirsty = paler,
      drooping, water-drop bubble; growing moment after a lesson (old stage shrinks, new one springs up, sparks);
      night motes; a juz with every tree full glows (light in the seams, warm sky). Hold/drag trees and decorations
      anywhere (snap to squares, grab point kept), pinch / ctrl+wheel / double-tap zoom; seed store (30 juz sections,
      first seed of every surah free) and decorations → a tray: drag onto a square or tap to plant near the middle.
      Under the garden: Today (thirsty trees first, then the next lesson), the trees of this juz (screen readers),
      How it works. Tree card: progress, status, next lesson, chunk size, kinds, back to the store
- [x] Lesson `src/ui/lesson.ts`: New (Listen ×1/3/5 with a turn after each round → Practise with fading hints: all
      words → first word of each ayah → none → From memory: hidden words keep their place, tap to peek → reveal →
      Not yet / A few slips / I had it) → Link (1..learned from memory) → Whole surah → full tree; Water for a full
      thirsty tree; a thirsty growing tree starts with Link then goes on to New. Words lit from QDC word timings
      only (rule 8); tap a word: Quran.com meaning + its sound where timed. Juz 'Amma recordings kept on the device
      (`kidsRecitation`), longer surahs streamed. `addMemorised()` feeds the Me tab's memorise goal; rewards play
      `celebrate()` (lantern / star, own kicker)
- [x] ~~The 114 magic trees~~ — **removed by the owner on 2026-11-23** (Hifz badges below). As built (owner request 2026-11-02, "nothing better than another"): `src/ui/magicTrees.ts` — every
      surah its own combination of 12 shapes × 14 leaves × 14 fruits × 10 barks × 24 colour sets (no two share three of
      the five, neighbours never share shape/leaf/fruit) and its own seed (12 bodies × 8 marks); growth is continuous
      (`STAGE_G`: seed → full, fruit ripening from the growing stage); size follows the surah's pages (`SURAH_PAGES`,
      `magicSize()`); drawn once per surah + stage as a cached picture (`drawTree()` in `gardenArt.ts`; the six
      hand-drawn species stay as `drawSimpleTree`). Gallery to review: Artifact "The 114 Trees"
- [x] Full-screen garden (owner request 2026-11-03): Learn opens on the garden filling the screen above the tab bar
      (`.garden-full`; the island fits between the top bar and Today's card, zoom 1–4×, drag / pinch); floating top bar
      (‹ Juz n ›, Light); round icon buttons down the side: seed store (sprout), decorations (sparkle), trees in this
      garden + how it works (book, a sheet), show the whole garden (fit); Today's next step floats at the bottom (the
      tray takes its place while planting); tapping a tree or decoration opens the same card as before
- [x] Lessons on the mushaf page (owner request 2026-11-03, visual memory): the lesson shows the real Madinah page(s)
      holding the chunk (QCF page font, same fit as the reader); the chunk stays lit, everything else on the page dims
      (30 %, never black), so half a page dims the other half; listening lights the words, hints / hiding / tap-to-peek
      work on the page words (`displayIndex()` maps mushaf word positions to display words, word-map aware); the meaning
      shows under the page. Chip **Page / Ayat** (pref `lessonView`, default page) switches to the ayah + translation view
- [x] Phone-test fixes (owner, 2026-11-03): the lesson page is the reader's own size (full width, screen height,
      scrolled in the middle; `.ls-pageview`), with the steps, Listen / hide / reveal buttons and tools always on
      screen below it and the chunk's translation in a strip (`.ls-trs`). The seed store shows **seeds**, never trees
      (`seedPic()` / `drawSeedAt()`: each surah's own seed), one juz shelf at a time (juz chips), and a "Press a seed
      and drag it into your garden" hint with a small animation; press and hold (or pull sideways / drag the seed)
      lifts it out of the store straight onto a square (`dragHeld()`, window listeners; the tray uses the same), the
      seed shown large above the finger. Tapping a small tree or seed on the grid: bigger touch area + the square
      itself, 12 px before a tap becomes a drag
- [x] Ranks prize decorations (owner request 2026-11-09, "rare things won only by being top one, two or three, cannot
      be bought"): 6 decorations with `rarity: 'prize'`, `place` 1–3, never in the store (`buyDeco` refuses them):
      #1 golden trophy fountain / winner's lantern arch, #2 silver crescent gate / silver twin lamps, #3 bronze star
      bench / bronze star lantern (the garden's own pieces in metal + `prizeShine()`, no figures). `grantPrizeDeco(week,
      place)` in `src/data/garden.ts` gives one per week (owned `s:prize:{week}`, deco id `prize-{week}-{kind}`, so two
      devices never double it), the place's piece not owned yet first; it waits unplaced like a bought one
- [x] **The path** (owner decision 2026-11-10, "path plus trees as rewards", inspired by Duolingo's quality, not a copy;
      design canvas https://claude.ai/artifact/8vWN1VWuCCq6rLPz69Rdbg): the grid garden, seed store and dragging are gone
      (`src/ui/garden.ts` removed). `#/learn` = `src/ui/learnPath.ts` + `learnPath.css` (lazy): one winding path of chunky
      steps over a drawn dawn landscape (night colours in dark mode); each surah a unit, banner "Surah 67 · Al-Mulk" (long
      surahs "Part k of N", ≤ 9 steps a part, `PART_STEPS`), steps = its chunks (the lesson as before) then **Tasmi' of the
      surah** (whole from memory → full tree); done gold, current in the unit's colour with START + ring, locked grey; a tap
      opens a card (Start lesson / Practise again / finish the steps before); the surah's tree at the end of its last part.
      Thirsty trees come back as a blue **Review** unit just above where the path stands (≤ 3). Data `src/data/learnPath.ts`
      (localStorage `learnPath`: start + chunk): **start anywhere** — Juz 'Amma (Al-Fatiha, An-Nas → An-Naba, then on
      backwards), a surah or a juz (forwards from there, then the surahs before it); **how much at a time** (1/2/3/5 ayat, ½ page,
      page; per surah in the unit's ⋯ sheet, which also starts the path there); **Already know some?** — picked surahs get a
      quick tasmi' one after another (`#/learn/{s}/tasmi`: the lesson's whole-surah step straight away; "Not yet" leaves it on
      the path). A tree is made when its first lesson opens (`ensureTree()`, no grid place; `started()`). `#/learn/garden`:
      **Your garden** (the trees grown so far by juz, thirsty ones marked, decorations kept).
      Path pass (owner 2026-11-11, "all 6"): a **Continue** button always above the tab bar opens the next thing to do
      (a thirsty tree's review first, then the current step); reviews are **woven into the path** as blue drop steps just
      before the current step (the first one carries the START mark); surahs more than one behind or three ahead are
      **folded into one line per juz** (surahs, first – last, grown bar; a tap opens the juz). Small phones: the top bar's
      Choose pill shows only its icon and the unit banner puts the Arabic name under the title (< 375 px), so the page
      never zooms out.
      More kinds of step (`unitsOf(…, ctx)` in `src/data/learnPath.ts`): **Page N** after the lesson that finishes a mushaf
      page (held by the surah on that page that comes last in path order; a surah's last page comes before its tasmi', which leads to the Hifz badge; a page holding one whole surah alone, Al-Fatiha's, is that tasmi' and gets no step) →
      the page memory screen, done once the page is recited whole there (`learnPageTasmi`; then back to the path);
      **Similar ayat** at each page end / surah end when the ayat since the last one have similar ayat → the similar sheet
      with "I see the differences" (`learnSimilar`); a **chest** every 4 lessons (`PATH_CHEST` 15 Light, `lc:{s}:{a}`,
      opened on the path with the chest moment). A grown surah counts everything before its tasmi' as done. Parts split by
      lessons only. **Juz checkpoint** after the last surah (in path order) of the surahs starting in a juz, open once all
      are grown: recite the juz's weakest page (`#/learn/page/P`, recite mode, sessionStorage `pmGate`); a pass (few slips
      or clean) raises the **juz gate** (`grantJuzGate()`, deco `juzgate`, owned `s:gate:{j}`, synced; drawn in jade and
      gold with a hanging lantern) shown under Juz gates in Your garden, + `GATE_LIGHT` 50. **Daily ring** beside
      Continue: today's lessons (`DayRec.ls`) against `goals().lessons`; a tap sets it (1/2/3 a day or none), the same goal as
      on Me. Continue follows the step carrying START (reviews first, then a gate, then the path). Still to come in this thread:
      the 114 trees redrawn as vectors,
      lessons in Ranks / quests / goals
- [x] **Lesson kinds** (2026-11-10, `src/ui/lessonKinds.ts`): a new chunk now goes Meaning → Listen → Practise →
      Exercises → From memory. **Meaning first**: every word of the chunk as a tile (Arabic + Quran.com meaning, tap to
      hear it where timed), then the ayah's translation. **Exercises**: 3–6 cards (by the chunk's words) — which word
      means "…", what comes next, which word goes here, put the ayat (≤ 4) or a single long ayah's three parts in order;
      three choices, wrong ones only other words of the same surah (not shown in the line; an ayah-final word only against
      ayah-final words, as the printed number would give it away; the order cards show the words without the printed
      number); a missed card comes back once at the end; a bar fills; feedback strip + Continue, sounds via `sfx`. Missed
      words are kept as weak (`src/data/weakWords.ts`, localStorage `learnWeak`, right twice to leave) and asked first next
      time; tasmi' will use them. "Skip to reciting" leaves the exercises
- [x] **Tasmi'** (2026-11-10, `src/ui/tasmi.ts`): every "From memory" step (new chunk, link, whole surah, watering) is a
      tasmi' on the page (or ayah view) with the words hidden in place; weak words show faintly as a hint; **Stuck? Next
      word** shows the next hidden word for good and counts as a slip (so does a peek; amber underline); **Record me**
      (MediaRecorder, the latest per range kept in IndexedDB `recordings`, `tasmi:{s}:{a}-{b}`, never uploaded). Then the
      text: **tap the words you missed** (red), the slips counted, ▶ Me / ▶ Reciter to compare, **Similar ayat (n)** — a
      sheet with each ayah beside its similar ones, the differing words marked (`public/data/similar.json` by
      `scripts/make-similar.mjs`: ayat sharing a run of ≥ 4 words, or 3 making up most of a short ayah, in our own text
      with harakat and the number left out; phrases in > 60 ayat ignored; top 3 per ayah; 3116 ayat). The result (Not yet /
      A few slips / I had it) is suggested from the slips (0 · ≤ max(2, 5 %) · more) and sets the review schedule as
      before; missed and prompted words become weak (`learnWeak`), weak words recited cleanly move towards leaving.
      **Follow my voice** (owner pick 2026-11-10): in a lesson's tasmi' and page memory's Recite page, the phone's
      speech recognition listens (`src/ui/follow.ts`: Android app → `SpeechPlugin.java`, the system recogniser,
      on-device on Android 12+ when available, else "prefer offline"; RECORD_AUDIO + the RecognitionService
      `<queries>` in the manifest; web → Web Speech API, ar-SA, which Chrome sends to Google; restarted after
      every pause) and `src/engine/follow.ts` matches what it heard to the next hidden words (bare letters,
      dagger alif both ways, two heard words = one written word and back, 5 words of lookahead, stricter past
      the next word): said words appear (`heard`), words passed over show red (`skipped`) and arrive at the
      check pre-tapped as missed (untap if the phone misheard); at the last word the text shows. No audio or
      text kept. Exclusive with Record me. Words **said wrong** (heard as another word, or only partly like it,
      < 0.75) are marked apart (`wrong`, red wavy underline). Optimised: Android 13+ is told the next words
      (`EXTRA_BIASING_STRINGS`, `hintsFrom()`: plain phrases in everyday spelling), only changed words repaint,
      the microphone stops after 20 s with nothing heard. A recogniser hears words, not harakat.
      **Repeats and quiet words** (owner report 2026-11-13, "it thinks I continued but I was repeating the words of the
      ayah because I lost my breath"; "a word said in a low voice is marked wrong"): `follow()` sees a reciter going back
      up to 12 words (`BACK`; said clearly: short words exactly, others ≥ 0.75) and keeps the place — nothing skipped or
      counted, and words passed over before that are said again count as said (`again`); a tie with the text's own
      repetition stays forward (Ar-Rahman's refrain, دكا دكا). Three outcomes: said; **wrong** only for a clearly
      different word (≥ 3 letters, < 0.5 alike) in a word's place; **unclear** (dotted underline, never a slip or
      pre-marked missed, a soft "say it a little louder" at most every 25 s) for a word heard partly or a single word
      the phone did not catch between two it did; a run of words passed over stays skipped. A short word heard where
      the look-ahead jumped counts as said. Recorded parts for the server are brought to ≈ −20 dBFS (≤ 8×). Simulated
      breath repeats over 400 random ranges: words wrongly marked 836 → 0; 2115 clean ranges across the Quran followed
      exactly; `server/harakat/follow.py` kept identical (1200 cases).
      **Beta** (owner decision 2026-11-13, a ~20-person beta before everyone): the button carries a Beta pill;
      each checked recitation sends one row of counts (`src/ui/followBeta.ts` → `follow_stat()`, table
      `follow_stats`, no audio / text / account, install id only, 180 days): recogniser (`android-device`,
      `android`, `web`, `server`; `followUse()` in `follow.ts`), OS + model or browser, words heard / passed over /
      wrong / unclear, `untapped` (phone said passed over, reciter disagreed) and `added` (phone heard it, reciter
      marked it missed). The owner reads the view `follow_beta` (per recogniser: recitations, phones,
      `phone_right_pct`, `unclear_pct`, failures). The check screen has "Voice heard me wrong? Tell us" → problem
      report kind `follow` with the counts and word positions. Migration `20261113200000_follow_beta.sql`, pgTAP
      `follow_beta.test.sql` (9)
      **Harakat check on our server** (owner decision 2026-11-10, "only on the server"): `server/harakat` (Python,
      onnxruntime; Docker image with the 4-bit ONNX of the Quran CTC model `mostafanewir70/quran-recitation-ctc-onnx`,
      pinned + SHA-256, Apache-2.0). With the repo variable `HARAKAT_URL` set and the learner signed in, Follow my voice
      records itself (`recordParts()` in `src/ui/follow.ts`: 16 kHz, cut at a 0.6 s pause or at the quietest moment
      after 12 s) and sends each part with the words from the cursor (`ahead()`); the server (`follow.py`, a port of
      `src/engine/follow.ts`, kept identical: 200 random cases match) finds the said words, lines the audio up with
      their exact harakat (CTC Viterbi, free audio before/after) and flags a word when the model is far surer of
      another haraka (`HARAKAT_FLAG` −6; 97 % caught, ~1 % false). Flagged words show with an amber wavy underline
      (`harakah`) and count as missed at the check. Supabase token checked, 60 min a day per user, no audio stored.
      Deploy: `.github/workflows/harakat.yml` (Cloud Run, 4 vCPU, ≤ 3 copies, scale to zero; secret `GCP_SA_KEY`,
      variable `GCP_PROJECT`), owner steps in `server/harakat/README.md`. Hugging Face option: a Docker Space on its CPU basic hardware, which since 2026 needs a PRO subscription ($9/month; tried 2026-11-10, refused with 402; owner chose to wait, no server yet) (`.github/workflows/harakat-hf.yml`, secret `HF_TOKEN`; 2 vCPU: ~0.21x real time, same results, one copy, sleeps after 48 h). Without it: the phone's recogniser as before.
      **Help improve the harakat check** (plan steps 2–5): opt-in (`harakatHelp`, off, never in the Kids space; asked
      once at a check with an orange word, Me → ⚙ → App): `ClipJar` (`src/ui/harakatClips.ts`) keeps ≤ 3 s clips of
      flagged words (+ one unflagged, 25 %) cut by the server's word times (`at`), shared after the check with the
      learner's answer (untapped orange word = "I said it right"). Migration `20261111000000_harakat_clips.sql`
      (`harakat_clips`, 40 a day, no table access; since 2026-11-13 the sound is a file in Storage, see the optimisation review; `harakat_clip_add`, `harakat_my_clips`,
      `harakat_forget_mine`; teachers in `harakat_reviewers`: `harakat_review_queue` (never who), `harakat_label`;
      pgTAP 16). Teachers: `#/learn/review`. Tuning: `scripts/harakat-tune.py` → `server/harakat/thresholds.json`
      (per haraka, workflow "Tune harakat check"); training: `scripts/harakat-finetune.py` (free GPU, 4-bit ONNX
      export, held-out report)
- [x] **Focus page** (owner request 2026-11-11): in a lesson's page view (listen, practise, tasmi', check) and on
      `#/learn/page/P` the mushaf page fills the screen with no bars and no scrolling; steps, translation, tools and
      the page links come up with a tap of the small light (`.ls-noor`) or a swipe up from the bottom row. One
      switch for both (⤢ in the top bar, localStorage `learnFocus`, on by default). **Page memory quiz** = the lesson
      exercises' run (same bar, feedback strip, good lines, missed card back once, popIn/squash, sounds), asked on
      the real page: all words hidden in place, the line in question marked, the words asked about pulsing; the
      answer appears on the page; "where does ayah X start" is answered by tapping the line on the page.
      **Mic fixes**: SpeechPlugin tries on-device → the default service → each installed (Google first)
      recognition service, moving on at errors 3/4/11–15 (no Arabic) and keeping the one that worked; messages say
      "no Arabic" or the error code. The button shows only where it can work (owner, 2026-11-11): Android 13+ asks each
      recogniser `checkRecognitionSupport` for Arabic first (none → no button); a phone whose recogniser fails before
      hearing anything hides it for 3 days (localStorage `followBroken`). Record me asks for the microphone natively first (`Speech.mic`), picks a
      supported recording type and says why it could not start (denied / busy)
- [x] **Page memory** (2026-11-10, `src/ui/pageMemory.ts`, `src/data/pageMemory.ts`; path top bar → page icon):
      `#/learn/pages[/J]` — a juz's pages as tiles coloured by strength (Not yet / Needs revision / Getting there /
      Strong, a bar, a dot when due), localStorage `pageStrength` (Leitner boxes 1/2/4/8/16/30 days, fading when unrevised;
      every lesson tasmi' records the pages it covered: clean +1 box, slips keep, Not yet → box 1). `#/learn/page/P` — the
      fixed Madinah page (QCF) three ways: **Line starts** (only each line's first word shows, in violet; recite the line,
      tap it or "Show the next line" to check), **Quiz** (how does the page start / end, what starts the next page, which
      words start line n — wrong choices from the 3 pages either side — and where does ayah X start, tapped on the page's
      outline with its 15 lines, headers and basmala drawn as such), **Recite page** (all hidden, peeks and "Stuck? Next
      word" are slips, then tap missed words; the result sets the page's strength). ‹ › to the pages either side
- [x] ~~**Tree close-up**~~ — **removed 2026-11-23** with the trees. As built (2026-11-10, `src/ui/treeView.ts`, `#/learn/tree/S`; from a tree's sheet → Look closer and from
      Your garden's cards): the surah's tree on its starry island, drawn live at the screen's full resolution every frame
      (`drawTreeFrame()` / `drawIsland()` in `gardenArt.ts`, never a cached picture), so it stays sharp at any zoom (pinch,
      wheel, double tap, 1–5×, drag); sways (still with reduced motion); **Full grown** previews the finished tree. The
      Learn addresses now resolve in `src/ui/learnRoutes.ts` (one import in `main.ts`). The palm-tree hadith for Your
      garden waits until its wording is checked on Sunnah.com (not reachable from the build container)
- [x] Lessons counted (2026-11-10): every passed lesson / tasmi' (and a page recited with slips or cleanly) adds to
      `DayRec.ls` (`addLesson()` in `journey.ts`, summed across devices); new ayat keep feeding the memorise goal
      (`addMemorised`). Ranks, quests and a Learn daily goal reading `ls` belong to the Ranks / goals work
- [x] **Faster Learn tab** (speed check 2026-11-11: ~0.4 s freeze on opening): the 114 trees' combinations are a table
      in `magicTrees.ts` (the search ran on every start, ~0.57 s at 4× CPU slowdown; `scripts/make-tree-plan.mjs` re-checks
      it); path tree / gate pictures draw as they come near the screen, one a task (`vignette(…, lazy)`); the path builds up
      to the step to do now and two units after it, the rest a few pieces a task after the screen shows; the Light chip's
      number format and the inbox count wait a moment. Cold open at 4×: longest task 522 → ~130 ms (Juz 'Amma done: 486 →
      ~200 ms); screenshots identical
- [x] **Lamps for mistakes** (owner decision 2026-11-12): five lamps a day (`src/data/learnLamps.ts`, localStorage
      `learnLamps`, synced, newest wins). A wrong answer in a new lesson's exercises dims one (the lamp row beside the bar
      dims it with a wisp of smoke); with none lit the exercises rest and a new lesson does not start (`lampsOut()` in
      `src/ui/learnLamps.ts`): a lamp comes back every 30 min and all five each new day, +1 for each review / tasmi' /
      watering / page recited from memory (`earnLamp()`; "Review {surah}" in place, `#/learn/{s}/review` = what was learned
      from memory, also the path's "Practise again"), or all five for 50 Light (`refillLamps()`, a shop `s:lr:…` entry).
      Memorisation tests never use a lamp and are never held back (the resting panel offers "Recite these ayat from
      memory"). Path top bar: a lamps chip → sheet. **Kindness**: a wrong answer shows the right word's meaning and plays
      it; before reciting, **Look again** lists the words missed (meaning, tap to hear). **Flawless**: a new lesson with no
      wrong answer and no slip in its tasmi' → a gold star on its path step (`learnFlawless`, merged) and 10 extra XP
      (`DayRec.lf` → `rank_flawless()`, migration `20261112200000_rank_flawless.sql`, ≤ the day's lessons, added to the
      week and the total like the quest bonus; pgTAP `rank_flawless.test.sql`); its celebration is the star with "Flawless".
      **Time spent**: every lesson's celebration shows "Learning · 4 min 12 s" / "Memorising · …" (visible time only;
      `MomentStat` lines in `celebrate()`)
- [x] **Hifz badges instead of trees** (owner decision 2026-11-23): the trees are gone (`gardenArt.ts`, `magicTrees.ts`,
      `treeView.ts`, `livingTree.ts`, the garden screen; `#/learn/garden` and `#/learn/tree/S` now open the shelf). Each surah
      has a **Hifz badge** (`src/ui/hifzBadge.ts`, flat two-tone): Bronze coin when the whole surah is recited from memory, then
      Silver (khatam star), Gold (sunburst with laurels), Platinum (violet rosette, crown), Diamond (sapphire star, cut stone,
      crown) after 7 / 30 / 90 / 365 days with every review on time (`HIFZ_DAYS`; Tree `hz` tier, `hk` kept since; reviews
      as before, `WATER_DAYS`). A review more than 2 days late (`HIFZ_GRACE`) drops one tier, one more for each further 30 days,
      never below Bronze, and the time kept starts again; a review with slips never drops it (the surah just comes back sooner).
      Due → the badge shows dusty. `hifzAt()` / `hifzNext()` / `hifzAll()` in `garden.ts`; climbing adds `HIFZ_LIGHT`.
      The badge stands at the end of each surah on the path (`.lp-hifz`, sheet with the rule and the next tier), in the lesson
      header and done screen, on **Hifz badges** `#/learn/hifz` ("N surahs in my heart", by juz, juz gates), in the room
      (best two on the lower shelf) and on profiles (sent among the best badges as `hz{s}-{tier}` + `hzc{count}-0`, no new
      column; `hifzIds()` / `parseHifz()`). **Tier-up moment** (`celebrate.ts`, kind `hifz`, and every badge family's tier
      above Bronze): the badge it had before comes out of the seed, shudders while four cracks of light run through it
      (each crack its own layer) and shatters into twelve shards of its old metal; the new tier's own entrance plays from that
      burst (`oldBadge()`; WAAPI transform / opacity; ~60 fps at 6× CPU). **Chests on the path** come in a rhythm of sizes
      (`chestLight()`: 10 / 20 / 35 / 60 / 100 Light → wood, brass, cedar, emerald, pearl, each larger and opening its own way).
      **Each surah its own theme** (`src/ui/surahTheme.ts`): a colour on its banner, steps and Continue, and a quiet white motif
      from its name only (Al-Kahf a cave, An-Nahl honeycomb, Al-Qamar a moon…; others a geometric pattern), never an
      interpretation. The juz gate is an SVG arch with a lantern (`juzGateArt()`)
- [x] **Goals tab, My path, Memorise on Read, Me as profile** (owner decisions 2026-11-30, thread "Make the Learn tab irresistible"):
      tab bar **Read · Goals · Create · Ranks · Me**. `#/goals` (`showMe(root, '@goals')`, kept like the other tab roots) holds
      the streak, prayer line, gifts, **Today's hifz** (`src/ui/hifzToday.ts`: due reviews first with their Hifz badges, the next
      new ayat, a page needing revision, a ring of today's lessons, "you will hold {scope} by about {date}" at this pace), claims,
      Next up, goals, du'a lanterns and the ayah of the day; `#/me/goals` and `#/me/challenges` lead there. **Journey mode**
      (Me → ⚙ → Reading → Learn on a path, localStorage `learnPathMode`, off by default; offered on the onboarding's answer to
      Memorise): the first tab becomes **My path** (`#/learn`, also where the app opens) and the path has a mushaf button.
      **Memorise** in the selection bar (mushaf + translation view) opens a lesson on exactly those ayat
      (`#/learn/{s}/m{a}-{b}`; ayat past where the surah's path stands are a free practice that adds memorised ayat and Light
      but never moves the path). **Me is the user's profile** (`mountMyProfile()` in `friends.ts`: the same page others see,
      inline; signed out: a sign-in card) with the wardrobe, gifts, Stats / Library doors. **Path finish pass**: lesson coins carry
      their ayat, gold dots trail the walked steps, a step done since the path was last shown (`lpSeen` in sessionStorage)
      springs into gold with a wave and sparks and sends a light on to the step to do now, its banner bar fills (scaleX), the
      START bubble shows the streak (dim until today's flame is lit), reviews wear their Hifz badge; transform / opacity only,
      held while a sheet covers the path, still in old-phone mode and with reduced motion. `scripts/speed-bench.mjs` takes
      `TABS=` and `LITE=` and reports each tab switch's longest task
- [x] **Voice gate, page lessons, hifz goal, path scenes** (owner 2026-11-30, PR #355): where the phone hears Arabic
      (`followSupported()`, microphone allowed), ayat count as memorised only after a "from memory" step the voice
      followed to its last word (`heardAll` in lesson.ts), and the grade is capped by what it heard; elsewhere the learner's
      own check counts and a Hifz badge does not climb above its tier until a review is heard (`reciteWhole(…, voiced)`,
      `held`). Read's bar → **Memorise this page** (every ayah on the page, no selection cap; a page of two surahs asks
      which part). **Hifz goal** (`src/data/hifzGoal.ts`, `openHifzGoal()` in hifzToday.ts): what (Juz 'Amma / a surah / a
      juz / the whole Quran), minutes a day (5–45 → lessons goal 1–3), lesson size, and "you will hold … by about {date}"
      (2 / 3 / 4.5 min an ayah by surah length); asked once when Goals first shows, then "Edit hifz goal" on the card.
      **One thing in each bay** (owner 2026-12-02, "one thing in a space, use both sides"): the path swings out to ±70 px every fourth step and leaves a wide bay on the other side; each bay holds one picture or one person (pathFolk.ts), centred in it (`.lp-deco`, `.lp-steps` is the size container), taking turns so both kinds turn up on both sides; bays next to the step to do now are left to the user's character. Pictures are **living scenes** (owner 2026-12-02, "Duolingo level … actual loop"; `src/ui/livingPics.ts`): 15 drawn pictures — palm oasis, lantern, night with a crescent, masjid, sea with a boat, flowers, rain with a rainbow, oil lamp, dawn, mountains, desert, sun, garden arch, tiled fountain, star — with no border (owner: "it's a part of the path"): no frame, circle or island edge; ground, sea and hills melt into the path (`soft()` radial masks, `band()` side + downward fades, `fadeDown()`), soft shadows and glows; each a tree of parts on a 200 box (full-box SVG, pivot, loops of rotate / scale / x / y / opacity keys that start and end at rest, round windows), played as HTML layers with Web Animations (transform / opacity only; each animation holds about a minute of its loop, since the browser wakes the page at every iteration's end), only while at least 40 % on screen (`watchLiving()`: every running loop costs the page a little on each frame its characters draw), still with reduced motion, in old-phone mode and once the page's characters stepped down for a slow phone (`pageSlow()` in stageHost.ts). The motion itself runs on the compositor; the page pays ~0.07 s a second of main-thread time per living picture at 6× CPU (frame rate within noise), nothing in old-phone mode; the same data is what the native player reads. **Surah pictures** (owner pick 2026-12-02, "names and stories, things only"; `src/ui/livingSurahs.ts`, drawn with the shared kit `livingKit.ts`): the thing a surah's name or story is about, never people, prophets, Companions, angels or the unseen — batch 1: the cow (2), bee and comb (16), cave with the sun passing (18), ants carrying grain (27), spider's web (29), full moon (54), reed pen writing right to left, never text (68), camel (88), fig and olive (95), elephant (105); `SURAH_PICS` opens the surah's first part with them. Otherwise the surah's own picture first where there is one (`OWN`), then a seeded order (`scenePictures()` in surahTheme.ts, none twice in a unit, each part carrying on). Locked = the first frame in grey (`.lpv.grey`); when the step in its row is done the full-screen unlock moment plays (`src/ui/sceneUnlock.ts`: the grey picture grows, wiggles, colour comes in and its loop starts, sparks + rays; no sparks or rays in old-phone mode) and it springs in alive on the path. Preview `bench/living.html` (`?cap=1` + `__at(ms)` for frame-exact videos); ayah numbers read on every step (white on the surah colour when current, grey pill when locked), locked steps keep their icon in a clearer grey, the step to do now has a ring
      **Goals opens on the day** (owner 2026-11-30): the streak card on Goals is a short sky (`compact` in `paintHero()`): flame, count,
      the week as dots, the user's character on the horizon, and a string of lanterns, one per goal today, lit as each is met (every
      one lit warms the sky; tap → `#/me/streak`); then Today's hifz and the goals, all on the first screen. The onboarding asks the
      hifz goal (`hifzGoalForm()` in hifzToday.ts) after the daily goals, only for people who picked Memorise
- [ ] Tested by the owner on the phone (the path, a lesson with audio, quick tasmi', reviews)
- [ ] Next (plan doc "Learn tab: the 114 trees"): Mukhtasar fruit lessons (licence first), gardens sized by pages with
      joined juz (Al-Baqarah 1–3), tree close-up, Light buys decorations only
- [ ] Later: finished juz gardens joined into one world; Kids version

---

### Phase 10 — Levelled courses (owner request 2026-12-02; plan: Claude Doc "Levelled Quran, Hadith, Arabic and Deen courses")
- [x] Learn is the middle tab again (`tabs.ts`: Read · Goals · Learn · Ranks · Me; Create moved to the mushaf's top bar ＋, the
      guided tour points at Learn). `#/learn` shows the course picked (`courseNow`): **Memorise** = the hifz path as before;
      the others are Duolingo paths (`src/ui/coursePath.ts`, lp-* classes so the phone draws them natively): a banner per unit
      (level, title, lesson x/28, **Guidebook** `courseGuide.ts`), 7 coins played 4 times each (ring), a chest after coin 4, the
      unit review (trophy), a checkpoint gate per level, **Jump here** (test on the levels before) and **Topics** (every unit by
      level; a locked one opens with a short test on it, `#/learn/c/{course}/{unit}/unlock`). Units stay locked until reached.
- [x] Courses: **Understand the Quran** (whole Quran, Al-Fatiha then An-Nas → Al-Baqarah, ≤ 21 ayat a unit; text, translation,
      Quran.com word meanings, everyayah audio), **Quranic Arabic** (letters, then the 1,500 most frequent words), and **a course
      per topic** (owner decision 2026-12-02) from HadeethEnc's categories, authentic hadiths only: Hadith — Arba'in an-Nawawi
      (all 42, `scripts/courses/arbain.json`; the 5 hasan ones — 12, 18, 30, 31, 42 — fetched by `fetch-hadith.mjs` with `IDS=` (align.yml scan = hadith, only = ids → branch `hadith-extra`, put in RAW as extra.json.gz) and shown with their grade), Adhkar & du'a (Hisn al-Muslim morning/evening + du'a chapters),
      Manners, Heart-softeners, Virtues & the Quran, Da'wah; Deen — Creed, Purification, Salah, Fasting, Zakah & Hajj, Family,
      Transactions & justice, Seerah (168 units). `node scripts/make-courses.mjs RAW` (RAW = the hadith-raw branch) writes
      `public/data/courses/` (index per language, maps per course and language, unit files per language: a language's own
      translations only; the app falls back to English, marked). Names come from the encyclopedia's titles (`scripts/courses/names.json`
      for Arba'in / Adhkar). The app builds leave the unit files out (`late-files.sh`); they download when reached + the next two,
      or a whole level (Download), kept in Cache Storage `courses`.
- [x] Lessons (`courseLesson.ts`, cards `courseCards.ts`, only sourced text, split only at spaces): read cards, meaning, which word,
      word meaning, next word, fill the gap, listen, order, build the meaning, match pairs, hadith title / lesson / narrator / source.
      A wrong answer dims a lamp and comes back at the end; weak items return in later lessons (`courseWeak`); combos; ⚑ Report
      on every answer (`courseReport.ts` → `send_report('course', …)`, view `course_reports`, migration
      `20261202120000_course_reports.sql`). End: +15 XP (+10 flawless, `addLesson` / `addFlawless`, so Goals count them), Light by
      `claimGoal`. Progress `courseDone` {"course:unit": rounds} syncs as a max-merge (UNION in `cloud/kv.ts`). Goals shows a
      Continue card. Strings `src/i18n/course.ts` (`ct()`, module `course`, 30 languages). No shake on Arabic (rule 7).
- [x] Path upgrade (owner "Yes" 2026-12-13 to the courses thread's 10 path ideas; native path `src/native/screens/coursePath.ts`):
      each unit keeps its colour and a faint motif from its name on its card (no time of day on the path); today's coin
      glows (pulse halo) and START shows the streak flame; a gold trail of dots joins walked steps; crown on a passed
      unit, gold frame once played Legendary, a pulsing Practice mark on a unit with items due (`dueOf`); pictures ahead
      are grey stills until their step is reached (peek ahead). **Live moment**: `cpSeen:{course}` keeps the rounds per
      unit as last seen; back on `#/learn` with more, the step played pops with a gold flash and a small light (two kit
      surfaces `cp-flash` / `cp-light`, moved by the phone) runs to today's coin, where the user's character cheers; newly
      reached pictures pop; none with reduced motion; the character waves each time the path opens. **Hidden chest**: one
      a day per course in a bay near where the learner stands (kept in place all day, `cpSide`), opens once its step is
      reached, 10 Light (now and then 30), claim `cpx:{course}:{day}`. **Landmark** every third unit: a larger living
      picture of a thing between two units (course data `sc`, else lantern / lamp / ornament / arch / dome), grey until
      reached. **Friends' faces** on the unit they reached (≤ 3 + n, divider and pinned card): migration
      `20261213200000_rank_course_places.sql` (`rank_players.courses`, `rank_set_courses`, `rank_friend_courses`: friends
      only, never private or blocked; pgTAP `rank_course_places.test.sql`), client `sendCoursePlace` / `courseFriends` in
      `src/together/ranks.ts`. Bench mock (`bench/nui-mock.ts`) now puts `dx` into laid rects like both phones
      **Path chests after the lesson** (Marwan 2026-12-13, the rewards in one order: stats, streak, goal bars, goal chest,
      back to the path): a path chest a lesson made ready never opens inside that flow. The flow ends with the window event
      `course-path-return` (`{ c, chests: unit ids }`; `ch-{unit}` / `cch:{c}:{unit}` read too) → `pathReturn()` in
      courseModel.ts keeps them (sessionStorage `cpChestsDue`), and the path (native and web) takes them when it is on
      screen (`takeDueChests()`) and opens them one after another after its live moment, from the chest's place, with
      the chest moment (chestScene.ts on the phone); one left behind stays ready to tap

- [x] Arba'in rebuilt (owner 2026-12-13, spec Claude Doc "Lesson formats: spec sheets"): 27 units in an-Nawawi's order (two
      short neighbours or one long hadith, `scripts/courses/arbain-split.mjs`), each the unit arc (`arcCards()` in courseRun.ts:
      meet A, meet B, build, link, apply, mix, hold × 4 rounds; ≤ 2 order cards; memory cards `memoryCard()`: fade, first
      letters, spell, pieces, a line shown as "Line k of n" with its neighbours faint); Boss = understanding + the learner's
      missed lines (`courseWeakLines`), ends on the whole hadith; Legendary = every line in order, no hints, a mistake per 7
      lines, resumable; a flawless lesson from round 2 skips its remaining rounds. **Model v1** (`src/data/courseModel.ts`):
      Elo skill per course × card difficulty (pooled, else a prior by format and round) picks the cards nearest 80 %;
      half-lives per item / line; answers pooled anonymously (`course_answer_add`, nightly `course_card_tune`, read with
      `course_card_difficulties`; migration `20261214200000_course_answer_stats.sql`, pgTAP `course_answer_stats.test.sql`)

- [x] League goal, Hijri month badges, friends' wins, boost hours (owner approved 2026-12-22, Claude Doc "Lessons: why they
      repeat, and the fix plan", items 25 / 26 / 29 / 31): **boost hours** — XP counts double for 60 min after Fajr and after
      Maghrib by the user's own prayer times (`src/data/prayerClock.ts`: `boostAt`, `nextBoost`, `lessonBoost(started)`; not on
      days already doubled); the journey keeps the base XP done inside one (`DayRec.bo` / `bl`, `boostIf()`), Ranks adds it
      once more (`rank_boost(d, n)`); a lesson started inside the hour counts in full; a 2× pill on the Ranks hero and a glowing
      chip on both paths (`boostChip.ts`). **League goal**: the whole league works toward 200 XP × max(5, members) a week;
      when reached, everyone with XP that week opens 50 Light (`rank_league_goal(d, wk)`, card on Ranks). **Hijri month
      badges** (`src/data/monthBadge.ts`, art `src/ui/monthBadge.ts`): 20–50 goal chests opened in a Hijri month win its badge
      and 100 Light (Goals card, Stats shelf). **Friends' wins in News**: a course unit finished (`unit` feat, n = course × 1000 +
      unit) and a month badge (`month` feat). Migration `20261222100000_league_goal_boost.sql`, pgTAP `league_goal_boost.test.sql`
- [x] XP farming flags + hadith level (owner approval 2026-12-22, hadith method doc "What Duolingo's language test adds"):
      **flag only, never punished** — a course lesson answered under 1.2 s an answer over 8+ answers, or the same lesson
      finished a 5th, 10th… time in a day, is noted (`notePace()` in `src/together/ranks.ts` from `courseRun.finish()`,
      `rank_farm_flag(d, k, n, ref)`, ≤ 30 a day, kept 90 days); the owner reads the view `rank_farm_v` (fast lessons,
      replays, days at the 20-lesson cap, this week's XP) in the Supabase SQL editor. Migration
      `20261222110000_rank_farm_flags.sql`, pgTAP `rank_farm_flags.test.sql`. **Hadith level** on your own profile (once a
      hadith was met): Met / Understood / By heart / Lived of the Forty (`src/data/hadithLevel.ts`, owned by the courses
      thread; tap → the card album)
- [ ] **Monaya Class** (owner 2026-12-24; `docs/class.md`): a teacher's Quran class on the phone's kit, offline first. Under-13
      students are a nickname and marks the teacher keeps (no account); 13+ join with a code, share only if they say so and can
      send a recording (14 days). Fixed lines only, no ranking, no machine marking. Behind `VITE_CLASS=1` / `flag:class`;
      selling through the stores behind `class_selling()` (off). English + Arabic for now. Migration
      `20261224400000_class.sql`, pgTAP `class.test.sql` (135), `scripts/check-class.mjs`. In the next test app
      (owner 2026-12-25; android.yml input `class`)

## Repository layout (target)

```
docs/               feature plans (together.md, kids.md, grow.md, light.md)
public/data/        bundled Quran text, meta (generated by scripts/, committed)
public/fonts/       Quran fonts + licenses
public/backgrounds/ curated media + CREDITS.md
scripts/            one-off data fetch/verify scripts (node)
src/light/          three.js scenes (lazy-loaded), Noor, 2D fallbacks
src/engine/         render(), text grouping + timing, scenes, effects, export, audio
src/data/           quran text, reciters, timings, audio fetch/cache
src/ui/             reading view, selection, editor, panels
src/main.ts         entry
```

---

## Working conventions (cloud sessions on a credit budget)

- Read this file first; don't re-explore what it already states.
- Keep each session to one phase or feature. When a session's goal is done, stop.
- Prefer small, focused edits over rewriting whole files.
- Commit in small steps with clear messages; push to `main` (or a branch + PR if asked).
  Every push to `main` redeploys GitHub Pages — the owner tests on their phone from that link.
- Run `npm run build` before pushing; never push a broken build.
- The owner tests on a real Android phone; when asking for testing, give a short checklist.
- Update the Roadmap checkboxes in this file as items are completed.
