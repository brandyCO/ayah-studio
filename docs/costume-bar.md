# The bar: the Kurdish man

Owner, 26 Dec 2026: "I actually like the one the face that we already have. The one the original one if done correctly because the new one is like too much detail... I love the Kurdish man
expressions and the way you executed that. It's beautiful. And if we could do that to all and the same quality, that would be awesome."

**So every costume has the original face and is drawn and acted like this film:** `suits/kurdish3.ts` (story, poses, faces) with `suits/kurdish2.ts` (drawing); the film is
`char-moments/sellable/kurdish-man-3.mp4` in Automater, branch `claude/project-thread-u2dha8`. It does not change any more. The bold look ([costume-body.md](costume-body.md), section 9) is
retired: its code stays, nothing new is made with it.

Put your film beside his, **frames in a row, not single stills**, and go down this list. Fix only what is weaker.

## 1. The face acts

- **The face says it first, the body second.** His lids drop half for 0.05 s, the new face is there, the pose follows 0.05 to 0.15 s later. No pose changes under an unchanged face (10 of his 12
  changes have a new one).
- **A feeling has one face, and the next one is its opposite.** Warm open laugh → wide eyes and a round mouth → teeth on teeth → a round "oh" looking up → lips blown out, eyes shut → soft, looking
  sideways → laughing with eyes shut. 23 faces in the 15 seconds of his opening and his round, none of them "neutral".
- **The eyes always look at something in the picture**: the bird, the glass in the air, the other glass, the bird again, you. They get there before the head does.
- **Wide eyes are the picture.** Large whites with a brown iris and one light; in fear the iris goes small and to the edge. Only the lids, the brows, the mouth and the gaze move. Never the skull.
- **The mouth is seen at phone size**: white teeth or a red mouth on the dark beard, never a thin line.
- Used from the kit: `faces` (`xp`, `gaze`, `act.mouth`, `act.lids`) and `mood`; `name/half` and `name/shut` for the blink between two.

## 2. The poses are big and few

- **Twelve poses, twelve outlines.** Laid on each other, one pose keeps about 43 % of the last (never more than 63 %), and any two of them share 44 %. Tall on his toes (1.24 of his height), then down to
  0.55 of it with one leg stretched out.
- **The whole trunk leans**, 14° to 24° to a side, and the head leans against it or further with it. Nothing important happens with the trunk upright.
- **One arm tells the story, the other balances**: the tray high, the other hand thrown out open. Hands are clear of the body, every finger seen.
- **The weight is over one foot.** The other is out on its heel, on its toes or in the air. A big move takes a step: 11 of the 12 changes put a foot somewhere else, and the hips travel about a quarter of his height each time.
- **It reads as a black shape** at the size of a thumb.

## 3. The timing

- **Down before up, back before forth**: 0.15 to 0.2 s the wrong way before each big move.
- **A change takes 0.25 to 0.35 s and goes a little too far**, then settles; arms arrive 0.05 to 0.1 s after the trunk, the scarf's end and the sash after them.
- **Then hold it 0.3 s in the rush and over a second at the joke**: a new idea every 1.3 seconds. While he holds, the eyes, the steam and the cloth go on. He never stands frozen, and he never floats.
- **One long quiet moment**: nose to beak, over a second, almost nothing moves. The loud parts are funny because of it.
- 12.4 s, one story that comes back to where it began.
- `node scripts/costume.mjs measure kurdish3` prints these numbers; print yours beside them (`measure` takes any costume's id).

## 4. The drawing

- **One thin line**, 1.3 units (2 pixels in a 1080 picture), in a dark tone of the part's **own** colour: navy round the blue, plum round the white, brown round the hand. Never one black line round all of him.
- **No line on the face, the hair or the beard.** Flat skin, a flat dark beard: they are the calmest place in the picture, so the eyes and the mouth are the first thing seen.
- **Each part has three tones**: its colour, one shade with a clean edge below, one narrow light above. No gloss, no gradients, no second shade.
- **Large plain areas, two rich places.** Blue sleeves and trousers without a pattern; the pattern is on the turban, the flowers on the sash. Two small folds at an elbow, a few gathers where the cloth is tied. If a line is not seen at phone size, leave it out.
- **Three colours and their light and dark**: blue, red, cream. A background that none of them has.
- **It is one figure**: what lies over something throws a shade on it; no part ends on another without going under a hem, a cuff or a sash.

## 5. The second character

- **It wants something of its own** (the sugar), and does not know what it does to him. It never acts for the viewer.
- **It is on his body**, so whatever it does moves him: it lands on the edge, the tray tips, he runs under it.
- **It has its own small clock**: hops, turns its head, pecks, while he holds; it stands still when he moves.
- **They meet once**, eye to eye, touching. That is the picture people keep.

## 6. What stays from the later work

- The head never squashes or stretches (owner: "His head squashes like it's rubber man"). Beard tip and headwear may swing a little.
- Shoulders, elbows, wrists, hips, knees and ankles bend the way they do on a person ([costume-body.md](costume-body.md), sections 2 to 6).
