# The costume file (`.suit`)

One file per costume: its drawing (every picture once), its whole film as numbers, nothing to work out on the phone but "where is
each point now". About 0.5 to 0.8 MB for 11 to 16 seconds with the opening. Made from the costume's code, so the code stays the original.

| | |
|---|---|
| Make it | `node scripts/suit.mjs make ID… --out=DIR` (dev server on 5199, Python with Pillow) |
| Is it the same as the film | `node scripts/suit.mjs same ID --out=DIR --sheet=OUT.jpg` : the live costume above, the file below, moment by moment |
| Test another player | `node scripts/suit.mjs points ID OUT.json --out=DIR` : where every point is at many moments |
| Look at it | `bench/suit.html?f=/path/ID.suit&live=1` |
| Code | `src/ui/rig/suit.ts` (write, read), `film.ts` (the film), `play.ts` (the web's player), `kit/take.ts` (takes the film down) |
| Android | Automater `rigtest/src/app/rigtest/Suit.java` (reads, places the points) and `SuitPainter.java` (draws) |

`make` stops with a message when something cannot be kept: a jointed `Form` (the plain man, pearl diver 4 and 5), or a value that leaps
too far. Things out of sight are parked where they are next seen, so a costume may still hide a prop a thousand units away.

**Before you send yours:** under 800 KB, at most 170 pictures, `same` looks the same at its quickest moments (compare at whole
sixtieths of a second: between two of them the live costume does not move, the file does).

## What is in it (version 2, little endian)

```
u32 'SUIT' (0x54495553) | u32 version | u32 length of the packed block | u32 its length unpacked | u32 number of pictures | u32 length of each
the packed block (zlib)  = u32 length of the head | the head, JSON | the shorts: all low bytes, then all high bytes | the bytes
the pictures, WebP one after another
```

**Head.** `id`; `paper` (the colour behind it, six hex digits without the #); `view` = left, top, width, height of its frame in the figure's units (the origin is the
figure's own); `open` and `loop` in seconds; `still` = the best moment for a picture (after the opening; set it with `scripts/suit-still.mjs`); `flat` = colours for the moments
he stands in one flat colour (falls out when a costume has none); `film`; `parts`, back to front; `shorts`, `bytes` = how many.

**A run** `{at, n, q, step}` = `n` numbers from short `at` on. Each is the change from the one `step` places before; times `q`.

**A part.** `pic` (which picture), `box` (its place at rest), `cols` × `rows` = its grid, points row by row; `on` = when it shows, in ticks:
from, to, from, to; `plain` = not touched by `cut` and `flat`; `fade` = the param that says how solid it is; `morph` = `[{by, d}]`: added to
the points at rest, times the param.
- `skin`: `rest` (x, y, z a point; step 3), `hold` = where in the bytes: three bones a point for all points, then how much of each in
  255ths; `keys` = `{by, at, rest}`: other rests to go between, by a param. Place = the sum of share × (bone × rest).
- `strip`: laid along the line `line`; `at` = how far along each joint is, `round` = how round it goes past a joint, `other` = the
  picture of its other side, `wide`, `band`, `shade` for sleeves and shadows. The sums are in `mesh.ts` (`strip`), the same in `Suit.java`.

**A light from behind** (optional, used by the everyday moments; no costume has it). Head `rim` = `{colour, by, steps}`: the colour without
`#`, the param that says how far it is up (0 to 1), steps `[dx, dy, op]`. Just before the first shown part with the flag `rim`, all shown parts
with it are drawn once a step in that colour, moved by (dx, dy), at op × the param × the part's `fade`. `Suit.java` reads it; the app's painter draws it.

**A part half gone** (`fade`): put it in the points' colours. Android 10 and later leave a paint's alpha out of `drawBitmapMesh`.

**Light grids.** `make` cuts every `skin` grid down to what is drawn on it and leaves out every line its bending does not need (`kit/snug.ts`:
nothing seen moves by more than 0.2 units), so a costume may draw in a box that is too large. The film is taken before that.

**The film.** `fps` ticks a second (about 60); `gaps` = ticks from each kept moment to the next: 8 while he holds still, down to 1 where he is
quick; `back` = the tick the round begins at: past the end it goes on from there. `bones`, `lines` = `[name, joints]`, `params` say what a
moment holds: 8 numbers a bone (its x row, its y row: three of turn and one of place), x and y a joint, then the params.
From short `film.at` on: channel after channel, each value as the change from the moment before. Fineness: a bone's turn `about[bone][3]`,
its place and the joints 1/32, params `fine`. A bone's place is kept for its middle `about[bone][0..2]`: take `turn · middle` away again.
`jumps` = params that jump: `[tick, value, …]`, never read between.

**Between two moments** a curve through four of them (`weigh` in `film.ts`). Straight lines between them make a fast arm shrink.

## For a player on a phone

- Read and decode away from the main thread. Allocate nothing while it plays.
- Decode the pictures at the size he is shown at, not larger. What shows only before `back` (his turning: a third of the memory) can go
  once the opening is over.
- Draw each part as one mesh. Order matters; nothing needs a layer, a mask or a blur.
- Time from the clock, never from counting frames: a late frame must not slow him down.
- Out of sight or under a sheet: stop.
