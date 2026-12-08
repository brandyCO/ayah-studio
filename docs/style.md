# Monaya style rules (Duolingo level)

Marwan approved these on 8 Dec 2026, after comparing our screens with Duolingo's
(`/mnt/project-files/design/duolingo-2026-12-08/`). They apply to every native screen, sheet, lesson
and moment. A rule here wins over a screen's older look. Never change what a screen does to follow a
rule: only how it looks. Quran text, the mushaf page and reels are never restyled (CLAUDE.md rules 1-8).

## 1. Flat and solid
- Fills are one solid colour. No gradients on buttons, cards, chips, bars, banners or path steps.
- Depth comes from a darker bottom edge, never from a shadow or a glow. A raised thing has a 4 dp
  edge of its own colour about 20 % darker (`0 4px 0 edge`). A path step has 6-8 dp.
- When pressed, the thing moves down by its edge, and the edge disappears. A press always gives a
  light haptic and the soft tap sound (`sfx.tap`). Releasing springs it back (press.ts).
- Cards are a flat surface with a 2 dp border in the line colour and a 16 dp radius. No shadows.
- Gradients, glows, rays and sparks belong only to rare moments (chests, streak, level up, Perfect
  lesson, unlocks). Inside a moment, the buttons still follow rule 2.

## 2. Buttons
- One shape: a 16 dp radius, 50 dp tall (main) or 40 dp (small), full width at the bottom of a
  screen with 16 dp side gutters. Labels are UPPERCASE, Nunito 800, 15-16 sp, 0.6 letter-spacing.
- Colour roles, the same on every screen:

  | Role | Fill | Edge | Use |
  |---|---|---|---|
  | Go | `#58CC02` | `#58A700` | Continue, Check, Start, Claim: the one next step |
  | Info | `#1CB0F6` | `#1899D6` | Learn more, Explain, Open, secondary actions |
  | Wrong / danger | `#FF4B4B` | `#EA2B2B` | Wrong-answer Continue, Delete, Leave |
  | Light | `#FFC800` | `#E5B400` | Spending Light (shop), Light rewards |
  | Off | line colour | darker line | A disabled button: grey, no edge press |
  | Plain | surface, 2 dp line border | line | "Not now", "Skip", cancel |

- One Go button per screen. Everything else is Info, Plain or a text link.

## 3. Type
- One family everywhere outside Quran text: Nunito (Arabic interface: Noto Sans Arabic).
- Titles 800-900, 22-26 sp. Big numbers (streak, XP, score) 900, as big as the screen allows.
- Body 600-700, 16-17 sp. Small lines 600, 13-14 sp, never below 12 sp.
- Text colours: primary, secondary, tertiary (three greys) plus the role colours. No other colours on text.

## 4. Space and focus
- 16 dp side gutters, 24 dp between groups, 12 dp inside a card.
- One focus per screen: one title, one main thing, one Go button. Extra things go behind a tap.
- A lesson shows the question at the top, the answer area in the middle and Check pinned at the bottom.

## 5. Top bar (main tabs, Read, surah list)
- One stat row everywhere (`statItems()` in `src/native/screens/mainTop.ts`): the main tabs' bar, the Read bar
  and the surah list all use it, so sizes and icons never differ. Each item is an icon with its number beside
  it, Nunito 800, the number in the icon's own colour (the streak in its flame's colour, Light gold `#FFC800`,
  lanterns red `#FF4B4B`). On the Read bar's coloured band the numbers are white. An item at rest today
  (streak not lit yet) is grey `#AFAFAF` (dark mode `#7A8380`), its flame drawn in that grey.
- Sizes are Duolingo's own, as a share of the screen's width, measured on a real Duolingo screen at the same
  width (8 Dec, after Marwan's phone shots showed ours larger): each icon's drawn shape 4.8 % of the width
  tall (18 dp on a 360 dp phone: the flame drawn in a 22 dp box, the Light star 19, the lantern 12 × 19),
  the number's cap height 2.9 % (Nunito 800 at 15 sp), 6 dp from icon to number. Each item keeps its own
  width and the items are spread with equal gaps (never equal slots: a long number like 3,466 must never
  touch the next icon). News and the bell are plain 22 dp icons in 44 dp touch boxes. The row is 56 dp
  high below the status bar with a 2 dp line under it in the theme's line colour. No glow behind any icon.
- The lit streak's number takes its flame's body colour (the Theme colours' middle stop), so it never
  matches Light's gold. Light's number is `#FFC800` in dark mode and `#E5B400` in light mode.

## 6. Lessons
- Exercises are mixed in every lesson: never two of the same kind in a row when another kind fits.
- After Check, the answer panel rises at once from the bottom: green (`#D7FFB8` light / `#203A16` dark,
  title `#58A700`) for right, red (`#FFDFE0` light / `#3A1C1C` dark, title `#EA2B2B`) for wrong, with
  the right answer and a Continue in the same colour. Sound and haptic land with it.
- Right answers in a row: at 3, 5 and 10 a short "N in a row" moment (the character cheers, the bar glows).
- A character with a speech bubble asks or comments on most cards; it reacts to every answer.
- The end of a lesson: one screen, "Perfect lesson!" (no mistakes) or "Lesson complete!", the character,
  and three stat cards (Total XP, time, accuracy) in their colours, then Continue.

## 7. Path
- Each unit has one solid colour: its banner, its done and current steps. Locked steps are grey with
  a grey edge. Steps are round with a 6-8 dp edge; the current one has a ring and a START bubble.
- Chests sit between lessons. Characters and living pictures stand beside the path, never on it.

## 8. Asks
- Never ask for anything at startup. Notification permission, adding a friend or rating come right
  after a good moment (a lesson finished, a streak kept, a chest opened), once, with Not now.

## 9. Surfaces and themes
- Backgrounds, cards and sheets keep the user's Theme colours (theme.ts: its night background and card
  tones in dark mode, which stays the default), made flat: one solid tone each, a 2 dp line border.
- The role colours in rule 2 and the answer panel in rule 6 are the same in every theme, so green
  always means go and red always means wrong. The theme still colours the tab highlight, progress
  bars and brand moments. The brand violet stays for the app icon and launch screen.
