# Native screens: the rules (owner decision 2026-12-02)

Logic is one shared, hidden JS engine. Every screen on Android and iPhone is laid out directly in native
code through the native kit (`src/native/nativeUi.ts` → `NativeUi.java` / `NativeUiPlugin.swift`), built
from app state and data. Only the Studio stays web.

1. **One builder per screen**: `src/native/screens/{name}.ts` exports `mount(ui, state) → { update, gone }`.
   It builds the node tree with the kit builders (`colN`, `row`, `txt`, `artN`, `slot`, `gap`, `grow`) from
   the same `data/*` and `together/*` modules the web screen reads. Model: `src/native/ranksUi.ts`.
2. **Never read the web page**: no `querySelector`, `getComputedStyle`, `getBoundingClientRect` or DOM
   mirroring in a builder. `domTree.ts` / `treeScreen.ts` are frozen: no new uses, and each is removed
   when its screen's builder lands.
2b. **The look comes from the web's CSS, never typed by hand** (owner, 2026-12-02): colours, type, spacing, radii,
   edges, gradients and shadows come from `src/native/tokens.ts`: `tok('accent')`, `sp(3)`, `rad('l')`, `fs('h1')`
   for the `:root` tokens, `cssBox('primary brand-btn', [parents])` / `cssText('chip')` for a component's box and
   text as the stylesheet resolves it (on a detached probe, not a screen's elements). Icons and pictures are the web's
   own (`icons.ts`, the same art functions). A screen imports the CSS files of the components it reads (the probe needs the
   rules loaded; the web screen's module may never load on the phone). Check: `bench/nfull.html?to=#/route` against `/index.html#/route`.
3. **No web screen behind**: on the phone, when a route has a builder the router does not build the web
   screen at all (`nativeScreenFor` in `main.ts` returns the builder; the web view shows nothing under it).
   The web build stays for the web / PWA only.
4. **Taps call logic, never clicks**: a node's `tap` id goes to a handler in the builder that calls the
   same functions the web button calls (move those into `data/*` first if they live in a `ui/*` file).
5. **Repaint from state**: listen to the app's own events (`journey-changed`, `garden-changed`,
   `sync-arrived`, `theme-changed`, …) and call `Ui.update` with a new tree. No polling, no
   MutationObserver.
6. **Art**: icons and drawn pictures go through `art(key, svgString)` once per key; characters go in
   `slot` nodes played by the Stage; Quran text in the kit's Quran fonts (`uiFont`), never re-typed.
7. **Sheets, lists, inputs**: use the kit's own pieces (sheet, long list, horizontal row, text input,
   toast, arc ring). Missing one? Ask the kit owner (thread "Plan going native for smoother app") rather
   than building it in one screen.
8. **Same bar for every screen**: 60 fps at 6× and 12× CPU and in lite mode, RTL (`dir()`), all 30
   languages through the existing string functions, dark and light, and a bench check
   (`bench/nui-mock.ts`) before merging into `claude/native-stage`.

## Lessons from 4 Dec 2026 (see-through screens, stray characters)

- **Colours reach the phone as `#aarrggbb` only.** Theme tokens can be `hsl()` (dark mode, non-emerald themes);
  `tok()` / `argb()` / `okColour()` resolve every CSS colour first. Check each new screen in dark mode with a
  non-emerald theme.
- **Characters show only on the top surface**: `kitShown` / `kitHidden` (`src/native/kitTop.ts`) are called by
  `surface()` and treeScreen; `stageAuto` hides any character outside `kitTop()`.
- **Sheets**: a `nativeSheet`'s own `history.back()` is marked (`kitStep`), so it never closes the next sheet;
  its scrim leaves only after the show has finished.
- **Layers**: kit sheets / cards sit at z 2; a moment plays at z 60 with the stage (its characters) at 61.
- **Text glow**: a text node with `sh` draws a halo (text over a picture, e.g. the tasbih photo), not a box.
- **Columns have no `grow`** (only rows do): group the head and use `jc: 'b'`.
- **Pictures are asked for at once** (`Promise.all`); each `drawn()` waits two frames, so awaiting them one by
  one made the Learn path take seconds.
