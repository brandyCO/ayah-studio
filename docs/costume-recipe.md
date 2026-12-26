# Costume recipe

How a costume is made, from the idea to the finished video, at the level of the approved camel (owner, 24 Dec 2026: "He is
alive... Lock the standard up, Pokemon and not below"). The camel is the example to copy: `src/ui/costumes/suits/camel.ts`.

**Who changes what.** Everything under `src/ui/rig/`, `src/ui/costumes/kit/`, `costume3d.ts`, `common.ts`, `suitFace.ts`,
`bench/rig.ts` and `scripts/costume.mjs` belongs to the thread "Make the first sellable costumes". Need something there, or
found a better way? Send it that thread as a message (what, and the lines if you have them); it goes into the engine and
every thread hears the commit. A costume lives in its own files only: one file each in `src/ui/costumes/suits/`, `animals/`,
`nature/` or `world/`. They are found by themselves (`horse.ts` exporting a `Costume` with `id: 'horse'`), nothing to register.

---

## 1. What sells it: nobody else has it

Owner: "uniqueness is what makes the thing sellable, buyable, purchasable, Pokemon level." The shared parts are joints,
hands, cloth and timing. They must never make two costumes look like one body in two colours. For each costume choose, on
purpose, and different from every other row of the table (section 10):

| | The engine lets you change | Not enough on its own |
|---|---|---|
| **Outline** | the hood's shell (`Lathe` keys), the body's (`TORSO` keys: pear, barrel, cone, tall, tiny), `stance.spine` (a long or a short trunk), leg length and thickness (`pose.legs`, `legTube(widths)`), `kid`, how far things stick out | a new colour |
| **Stance** | `stance.deg`, `post` (hip, chest, slants), arms, feet, head tilt: a proud, a shy and a sleepy one never stand alike | the camel's pose mirrored |
| **Rhythm** | how long poses are held, `feel` (`soft` heavy, `pop` lively, `snap` nervous, `drift` floating), `loop` length, `unrest.speed`, `breaths`, how loose the chains are (`firm`, `keep`) | the camel's beats with new numbers |
| **Wearer** | man, woman, boy, girl, old man, beard or none: use all of them | the same bearded man 26 times |
| **Story** | one small joke with a cause and an answer, told by the costume's own nature | he cheers, he waves |
| **Opening** | how it arrives: grows, rolls in, drops, is wound round him... each way used once | popping up with a hop |

Test: cover the colours. If the black shape at 48 px and the pose do not say which costume it is, change the shape first.

## 2. Look before you draw (15 minutes, never skipped)

1. Real photographs of the thing itself: what is its one odd feature? Exaggerate that, drop the rest.
2. Official creature and trainer art and short official films at full size, to compare craft: how few shapes, how big, where
   the one shade falls, how long a pose is held. Study only: **never copy a pose or a design, never put a reference in a
   repository**.
3. Write four lines: outline in one word, main colour (2 to 3 colours in all, big calm areas), feeling, joke. Check them
   against the table.

Rules that always hold: today's character exactly (`setAnime(true)`, `setClean(false)`; face shape, eyes, beard and
proportions stay his; only light, lids and mouth act). No proud or smug face, star eyes, blush or lashes on men. No dance
poses. No wings, no Ka'bah, mushaf or masbaha costumes, never the Prophet, Companions or people of the stories. Outfits are
named by people or style (Kurdish), never by territory. No sound, haptics only. Nothing random or counting down.

## 3. The files

| File | What it gives |
|---|---|
| `costumes/costume3d.ts` | `Lathe`, `Egg`, `tube`, `rope`, `leaf`, `curve`, `soften`, `mass` (a shape with one hard shade, a lit edge, cast shades), `fill`, `line`, `inside` |
| `costumes/common.ts` | the drawing standard (read its first 20 lines), `headOf`, `headShade`, `HEAD_D`, `bloom` |
| `costumes/suitFace.ts` | his own face lit like the suit and acted: `mouth` (cheer gasp part oh blow grit worry sob smile flat side), `lids` |
| `kit/frame.ts` | `Stance`, `SuitPose`, `Frame`: every joint of the still, what a place holds to (`trunk`, `leg`, `foot`, `robe`, `onChain`) |
| `kit/build.ts` | `Costume` (the shape of your file), `Art` (a piece), `Kit` (`arm`, `onArm`, `hand`, `floor`, `foot`, `hang`, `breath`), `deepLathe`, `deepEgg` |
| `kit/parts.ts` | `Hood`, `bareFace`, `hoodEye` + `watch`, `fur`, `lock`, `brush`, `woolCuff`, `padFoot`, `ankleWool`, `legTube`, `pinch`, `partly`, `tasselArt` |
| `kit/hand.ts` | hands as numbers: `hip loose half open flat fist point on pinch`; between two shapes three drawings are made by themselves |
| `kit/mover.ts` | the channels (listed at its top) and everything that moves: hips, spine, legs that keep their feet, arms, chains, unrest, breath |
| `rig/*` | the bones, the grids, the springs, the film. Nothing to change for a costume |

## 4. The still comes first

1. Copy `suits/camel.ts`, keep its order (tones, solids, stance, piece functions, scene, `Costume`).
2. The **stance** is the still: `deg` (−60…60, three-quarter), `pose.arms` (shoulder, elbow, hand in space), `pose.legs`
   (hip, knee, ankle), `feet` (yaw), `head` (turn, tilt). Its joints become the bones, so what you see at rest is exactly
   the still. Move joints, not pixels.
3. Draw the pieces from behind to in front, each as **one mass with one shade**. Light from the top left. Every cloth's
   shade is its own richer, darker colour (never grey, never two see-through layers); what lies over it is joined to it
   (`cast`); what is behind is a step deeper and flatter, so what is in front stands clear.
4. The head is drawn once for each turn (`heads: [0, 32]`, swapped at `swaps: [15]`). A suit: `Hood` (thick rolled rim, a dark
   well, his face set back in it). An outfit: `bareFace` + your own hat or scarf drawn over it.
5. Look at it: `sheet` at `--k=4`, then `zoom` at every joint, then `look`. Fix the weakest thing first. **No animation
   before the still would be bought as a still.**

A piece: `{ name, svg, on, deep, cell, morph }`.
- `on`: a bone (`'chest'`), or a function giving a place's bones and shares: `F.trunk(p[1])`, `F.leg(i, x, y)`, `F.foot(i)`,
  `F.robe(0.35)` for a long robe or a skirt, `F.onChain('tail', p)`, `partly(k, 'cape', base, from, to)` for cloth that is
  fixed above and free below. **At most three bones count for one place.**
- `deep(x, y)`: how far towards us that place is (`deepLathe`, `deepEgg`): this is what makes it turn like a round thing.
- `cell`: grid size. 5 to 7 where it bends, 9 to 12 where it hardly does, 40 for a stiff piece. Watch `points` in `check`.
- `placed: true` for what was made from the frame's joints (`F.arms`, …); everything else is drawn grown-up size and made
  smaller for a child by itself.

## 5. Bones

`pelvis waist chest neck head`, `upper0 fore0 hand0` (0 = his right, left on the screen; 1 = his left), `hip0 knee0 cuff0
foot0 ball0`, `floor sole0 sole1 world`. Your own: `own(F)` gives `{ name: { on, at } }`, moved in `play.own` through `P`.
What hangs: `chains(F)`: `{ on, s: { pts, firm: [at its root, at its tip], keep, most, weight } }`.
- `firm`: how strongly it wants its shape (tail 26→16, ear 36→24, tassel 16→34). `keep` ≥ 0.55 on anything long, or it
  whips. `most`: how far one link may bend. Four to eight links for a tail, three for an ear.
- Stiffen softly, never clamp. A chain that only swings sideways like a row of tassels: one link and `swing`.
- Give it a will of its own in `play.will` (`K.tail.bend[i] = [angle, 0]`): a tail speaks: high when glad, low when not.

### Added with the Kurdish man (example: `suits/kurdish.ts`)

- **A quick turn**: `Costume.spin = { n: 8, face, hands, pose }`. All of him is drawn at eight turns from his own pieces (`body()` is asked again with `k.still` true: leave out what hangs, or draw it as it flies); your `own` hook sets `p.spin` = 0..7, or -1 for none. Go through the turns one by one, a step of the film each, slowing to two or three.
- **A ribbon, a rope, a scarf in the air**: `k.ribbon('ribbon', svg, { long, wide, n, when, always: true })`, drawn straight along x; `own` lays it: `L.ribbon = n places`. `always`: seen while he spins too.
- **Fingers that hold something**: `play.pins = [{ on: 'corner', at: [0, 0, 0], grip: 20 }]`, `corner` one of your own bones (it may sit on a link of a chain: `own: () => ({ corner: { on: 'end.4', at } })`). `pin0: 1` in the pose; the arm finds its own way there.
- **Cloth that folds right over**: a chain's `bend[i] = [turn round z, turn round x]`, each link's own turn (not added to the one before); its drawing turns with it. Give the chain its true z, and its piece the same `deep`.
- **Wide trousers**: `on: F.bag(i)`, a picture of its own for each leg; they stay round when he bends.
- `clothCuff(k, i, …)`: a band on the sleeve and a turned-back cuff. `F.wrist(i)`: where a sleeve ends in space.
- An arm on its way from high to the chest goes past the face. Take the elbow down first and make the forearm short (`f0: 30`) for 0.15 s, then home (`folds()` in `kurdish.ts`).
- Print `window.__suit.mover.rest` before writing poses: count your angles from there, or an arm goes the long way round.

## 6. Acting: poses, not wobble

The scene is a list of **poses held**, with short moves between them (`play.beats`). Measured from official films (24 a second):

- A pose is held 0.5 to 1.8 s. During it only eyes, lids, mouth, breath and what hangs may move.
- A change takes 0.2 to 0.45 s. Before a big one a small one the other way (`coil`), after it things settle.
- The eyes go first (3 to 6 drawings), then the head, then the body, then the arms: `lag: leads(head, body, arms)`.
- Each pose has **one line of action** from the standing foot to the top of the hood, and every next pose bends it the
  other way. Push the pose until it is too much, then come back a tenth.
- Weight: the hips move first and go **over** the standing foot. Pressed down before he goes up (`press`, `tall`), a knee
  bends, the heel lifts (`heel0`). Both feet flat all the time reads as a doll.
- The face changes with **every** pose, half a blink inside every big turn, and a pose has one feeling. Lids say more than
  the mouth. On the way from one mouth to another put `part` or `oh` for 0.05 s.
- A long hold gets a breath: in (`tall` up, shoulders up), all out (shoulders fall, the head goes with them).
- Two characters in one: a hood with its own eyes has its own opinion. That is the best joke we have.
- The joke needs: what he wants, what stops it, his reaction (hold it!), a way back to the start.
- Whole scene 5 to 9 s. No dead time, no moment that says the same thing twice, nothing hanging frozen in the air.

`play.open` seconds come once, then `play.loop` seconds go round. A `beats` list that does not come back to the pose at the
loop's start stops with an error (`to: 'rest'` brings everything home). **The opening** (1.2 to 3 s) is how the costume
arrives, one clear idea of its own (section 10), and ends in the still's pose or the first pose of the round.

Hands: `hands: [[t, 'hip'], [t, 'open'], …]`; the drawings between are automatic. A resting hand is pinned (`pin1: 1`)
and goes with the waist. Give each hand something to do.

## 7. Seeing it

```bash
npx vite --port 5199 &                                              # once
node scripts/costume.mjs sheet horse out.jpg                        # 24 frames through the scene
node scripts/costume.mjs sheet horse out.jpg 1.2,1.3,1.4 --k=4 --cols=3
node scripts/costume.mjs look  horse out.jpg 0,1.5,3,4.2            # large, plain black, and 48 px
node scripts/costume.mjs zoom  horse out.jpg 0 -40,90 0 30,110      # 9 times larger: time, then x,y of the picture
node scripts/costume.mjs check horse                                # the loop, arm length, hands, edges, cost
node scripts/costume.mjs film  horse horse.mp4                      # 1080 x 1080, 60 fps
```
On the page: `bench/rig.html?c=horse&live=1`. `&only=hood,face` or `&hide=floor` to find which piece is wrong.
Make sheets, not films, while you work. Encode once.

## 8. Mistakes already made, so nobody makes them again

| What was wrong | What fixed it |
|---|---|
| Cut-out pieces turned round pins ("you just moving parts") | every piece drawn once, its points move with several bones; nothing is ever a stiff card |
| Arms stuck on from outside ("look at this shoulder") | the sleeve starts under the garment above it, one line from neck to elbow; `k.arm` |
| Hand drawn on the thigh, a hand in front of the groin | wrist at the waist, elbow well out, thumb hidden, air (or something dark) between arm and body; hands never cross the middle below the belt |
| Arms growing and shrinking between poses | keep `u + f` of an arm between 0.85 and 1.05 of its rest; if the hand cannot reach, bend the back or lift the shoulder |
| Hands reached the feet in a slump (short legs) | elbow bent out, hand above the ankle, the arm swung clear of the body |
| Free hand passing behind the head | lower the forearm; in a turn it travels in front or outside |
| Hands changing shape in one drawing | `hands` track with its in-betweens |
| Hood edge showing its dark lining on the far side | `Hood` clips it; do the same for anything set inside something |
| Arm the same colour as the body behind it | the body behind in a deeper shade, or another cloth |
| Soft gradients on sleeves | bands with a hard edge, as everywhere else |
| Little scraps of a tassel or trim peeking out beside an arm | move the elbow so it covers them, or leave the scrap out |
| Tails and ears twitching at the loop's join | the last pose must have settled before the end (0.4 s); `check` says so |
| Too many small moves, chewy, long | fewer poses, longer holds, one clear change each |
| Everything arriving together | lags; nothing ever lands in the same frame |
| Smooth in and out everywhere | `pop` for lively, `snap` for a fright, `soft` for weight; mix them |
| Looks good large, a blob when small | the outline test first, before any detail |

## 9. Before it is called finished

Look at it next to the camel's film and your references, same size, and answer honestly. Any "no" goes back.

- [ ] Plain black at 48 px: I know which costume it is, in the still and in the three main poses.
- [ ] Nothing in the table is close to it in outline **and** colour, or in joke, or in opening.
- [ ] Two or three main colours, big calm areas, one shade per cloth in its own colour, no grey, a lit edge.
- [ ] The face has depth: set back in the hood, shaded by it, his features exactly his; it is the first thing one looks at.
- [ ] 9 times zoom at both shoulders, elbows, wrists, waist, knees, round the hood at every head angle: clean edges, no slit,
      scrap, step or thread.
- [ ] Hands: countable fingers, resting on something or doing something; hand on hip is on the hip.
- [ ] Arms keep their length, feet do not slide, no hand in front of the groin.
- [ ] Every pose has its own line of action, its own face, and a hold; the hips carry the weight.
- [ ] Eyes, then head, then body; ears, tail, tassels and hems all come after and settle.
- [ ] The opening is one idea, clear without sound, and nobody else's.
- [ ] `check` has no FAIL, and I looked at each LOOK line. Points under 11,000.
- [ ] Twelve frames of mine beside twelve of the camel's: mine is not the weaker one. If it is, I know the weakest thing: fixed.

Then: film it, put the MP4 in Automater `char-moments/sellable/`, say in your thread what it is in one line and what is
still weakest. Never merged, built or put in the shop without the owner's word.

## 10. The twenty-six

Two rows that are close are refused: the later one changes. (Changes asked for are in **bold**.)

| # | Costume | Wearer | Outline | Main colours | Feeling | The joke | How it arrives |
|---|---|---|---|---|---|---|---|
| 1 | Camel | man, beard | long drooping nose, hump | sand, brown wool, red | hopeful, snubbed | it refuses his leaves and takes him along | a saddlebag drops and stirs, the camel's eyes look over its rim, then the leaves, then his own; he bursts out and the bag falls open into the round rug he stands on |
| 2 | Kurdish | man, woman, boy, girl | wide trousers in at the ankle; wound turban | cobalt, red sash, cream | hearty welcome | the turban's end keeps falling over his eyes | he turns once and the long sash winds itself round him |
| 3 | Arabian horse | woman | tall arched neck over her, mane flying, tail like a flag | mahogany, cream mane, turquoise | spirited | the mane she tosses so finely lands on her own face | gallops in and pulls up in a slide |
| 4 | Falconer | man, short beard | one arm out with a bird on it | cream, plum, tan leather | patient | the falcon copies him, then gets there first | the bird sweeps round and lands, his arm goes down with it |
| 5 | Lion | small boy | a round mane three times his face, tiny body | tawny, russet mane | brave, too small | his roar is a squeak; the lion on his head does the real one | a closed bud of mane opens like a flower |
| 6 | Fennec | **girl** | ears bigger than the head, tiptoe | pale apricot, cream | curious, startled | the ears hear first and drag her round | two ears come up over the floor's edge, then the rest |
| 7 | Elephant | man, beard | great round barrel, trunk | lilac grey | ticklish | the trunk tickles his beard, then blows him back | the trunk looks in first from the side |
| 8 | Turtle | **boy** | low dome, crouched | **sea teal, terracotta shell** | shy, then glad | pulls in, one eye looks out | a shell alone; legs, arms, last the head |
| 9 | Hedgehog | man, **grey beard** | pear in a halo of spines | chestnut, cream | warm, clumsy | **an apple is stuck on his back spines where he cannot reach it** (not a hug: that is the cactus) | rolls in as a ball and unrolls |
| 10 | Sheep, an **Awassi** | **boy** | lumpy cloud on short legs, long hanging ears, the wide flat tail | cream wool, chestnut face | **embarrassed** | **hiccups: each one puffs the wool bigger until only his eyes are left** (not sleep: that is the crescent). Never a black face: that is a known cartoon | a ball of wool, four legs drop out of it |
| 11 | Cat | woman | slim S, long tail | ginger tabby | sly | a great stretch, a wiggle, then plays it cool | falls from above, turns, lands on her feet |
| 12 | Oryx (lead) | man, beard | upright, two long straight horns | white, chocolate, a terracotta scarf | dignified | he turns to the side so the two horns become one, winks; the horns' weight pulls him onto one leg; nobody saw | a frieze of one-horned cut-outs trots in step and closes up into him |
| 13 | Date palm | man | tall fountain of five fat fronds | green, amber trunk | loves to be looked at | fronds flop over his eyes, he blows them up, a date drops | a date stone in the sand shoots up |
| 14 | Rain cloud | **boy** | wide puffy ball, tiny legs | white, blue grey | moody | it rains on him alone, he hugs it | drifts in low and lets down two legs |
| 15 | Crescent night | **girl** | big C over the head | indigo, gold | drowsy | the moon nods off and tips her over | rises like the moon |
| 16 | Honeycomb | **boy** | six-sided barrel, dripping rim | gold, amber | greedy | the drip stretches to his mouth, snaps back on his nose | poured from above, sets into shape |
| 17 | Pomegranate | **woman** | fat red ball with a crown | crimson, seed pink | bursting with joy | holds a laugh in, the fruit cracks | hangs, drops, opens along its seam |
| 18 | Cactus | woman | upright, two raised arms, a flower on top | **mint green**, pink | wants a hug | hugs herself carefully, the flower opens | a round baby cactus in a pot drinks three drops, swells, shoots up and hops onto her feet |
| 19 | Olive tree (lead) | old man, white beard | gnarled trunk legs, six flat bunches on boughs, a crooked stick | silver green, olive purple | very old, never in a hurry | the wind takes his whole crown; he sighs, waits with his eyes shut and catches it on his stick | a whirl of leaves blows in, rises off him from the feet up and winds down into his crown |
| 20 | Uyghur | woman | flared dress over trousers, doppa | magenta, saffron ikat | bright | taps the doppa straight, it hops back | steps through an unrolling bolt of atlas |
| 21 | Kashmiri | man | long pheran, empty sleeves | charcoal, gold | cosy | a hand comes out of the wrong place with the firepot | snow falls, the pheran drops round him like a tent |
| 22 | Somali | woman | shawl like a sail | turquoise, orange | light, playful | the incense smoke gets into the shawl and it fills | the shawl floats down first and she is under it |
| 23 | Amazigh | man | hooded cone, a sharp point | red brown, cream stripes | stands against the wind | a gust turns the hood over his face | walks in against the wind |
| 24 | Malay | man | slim, short samping, folded tanjak | emerald, maroon gold | precise | the last fold will not stay, one tap, it does | the cloth folds itself in three snaps |
| 25 | Pearl diver | man | lean, basket, rope and stone | navy, rope tan | suspense | holds his breath far too long | comes up from below on the rope |
| 26 | Astronomer | woman | long still robe, the great brass disc | deep emerald, brass (navy only in the disc: the crescent has the navy hood) | quiet wonder | the star moves when she looks away | the disc opens like an eye and she looks through it |

The same feeling twice is fine only if outline, colour, joke and opening all differ. Four greens (8, 13, 18, 19), three dark blues
(15, 25, 26) and three golds (5, 11, 16) have to be told apart at 48 px side by side; the threads that own them check that.

## 11. One background each

The wall behind a costume (`film.bg`) is part of its picture in the shop. It has to let the skin, the hands and the palest piece
stand out, and never look like its neighbour's (colour distance at least 25 to the next one in the table and to every skin
tone; pale rose and sand hide hands and are never used). Take yours from here; if it fights your costume, change it here first.

| Costume | `bg` | Costume | `bg` | Costume | `bg` |
|---|---|---|---|---|---|
| Camel | BFE3F3 | Turtle | E3C4EE | Cactus | F2A9CF |
| Kurdish man | FFDC7A | Hedgehog | B5DDD0 | Olive | D9D0FA |
| Kurdish woman | BFE6DD | Sheep | 7DB8E8 | Uyghur | 8FE3C6 |
| Kurdish girl | E6D3F5 | Cat | B0A2E8 | Kashmiri | A3B8E0 |
| Kurdish boy | CFE59A | Oryx | D3DE86 | Somali | F5E0D6 |
| Horse | DCC6F2 | Date palm | as filmed | Amazigh | 8FC6C9 |
| Falconer | 8CCDEB | Rain cloud | F9DC5C | Malay | F4C9F0 |
| Lion | A6DDB0 | Crescent | 8F86D6 | Pearl diver | 86CFC6 |
| Fennec | A9BFF2 | Honeycomb | 9BE0DA | Astronomer | C9788A |
| Elephant | FFE88F | Pomegranate | C4EBC0 |  |  |

## 12. Learned on the way (the Kurdish four, the horse, the falconer, the lion)

- Hands: none ever rests or passes in front of the lap; a crouch keeps its hands at the chest or beside the hips. `check` fails a
  hand that stays there and prints one that passes. The hand on the far hip needs `ang` about 3.0 or it lies on the thigh.
- Pins: change what a hand is pinned to only while `pin` is 0. `flip: true` turns the elbow outwards. Angles are plain numbers:
  write `a` and `b` on the same branch as the rest pose (`window.__suit.mover.rest`), or the arm goes round the wrong way.
- Hair, cloth, tails as several pieces of their own length, each on its own chain and each a little later than the first; one
  flat piece reads as a tongue. `hangs: true` for what falls, `turn` 0.1 to 0.35 for a skirt, `keep` at least 0.5 on long chains.
- Where a long lock must land exactly, give its links absolute directions one after the other (`lies()` in `suits/horse.ts`).
- Reset a chain on every frame until just after it first appears, or it whips.
- A real laugh is lids at 0.85 with `arch: 1, shut: true`, an open mouth, and shoulders that shake twice.
- Something held or worn that acts by itself (a bird, a hood's own head) needs its own bones set in `will`, its own timing and its
  own feeling, against the wearer's.
- Keep 10 % of air round the widest pose, the top of the frame above all.
- **Petals, locks and flaps that fold over** (`folded()` in `kit/frame.ts`): scale a piece along its own way, 1 as drawn, 0 seen from
  its end, -1 folded right over; two pictures take turns where it passes 0, one behind and one in front. The lion's whole mane
  closes like a bud with it. Give the front picture no shade cast by its neighbours: folded over, it is the one in the light.
- **Many parts on one carrier** (a mane, leaves, a frill): `trailing()` in `kit/frame.ts` gives each ring a spring of its own, so the
  outer ones come last. No chain needed for each part.
- Something that comes out of the ground: `press` from 0.985 to 0 lets it grow from the floor line.
- A hood whose mouth opens wide: put the upper half of the opening on a bone of its own and fill the inside (`well`) higher than you
  think, or the background shows between the teeth.
- An animal's paws and hooves: a closed hand bent down at the wrist, held at the chest, reads as a hoof; an open one never does.
- What crosses the wearer goes behind the head and in front of the chest, never across the face (put it just before `HEAD`).
- Hairlines across hair, tails and folds are gone since 25 Dec: `rope()` no longer lays flat pieces over rounds. Take the new
  `costume3d.ts` and film once more if yours shows any.
- **Something that comes off him** (a crown, a hat, a load): one bone of its own carries it, every part of it hangs from that bone.
  Bones that chains hang from are set in `play.will`; `play.own` runs after the chains and leaves the hanging bits behind.
- **Turning a crown of many parts round** (`crownAt` in `suits/olive.ts`): each bunch goes round a ring, drawn twice, dark behind
  the head and light in front, the front one fading in as it comes round. Real depth from flat pictures.
- To hide him in an opening, everything needs `when: { by: 'there', is: 1 }`: body, arms AND the pieces from `head()`.
- What grows by `press` is a scribble on the floor above 0.8: show it only from there on, and never flatten it more than 0.45 as a wind-up.
- One eye can be shut while the other looks: lids over 1 (nose + outer) count as shut, each eye by itself.
- **Cut-outs and echoes** (`src/ui/rig/flat.ts`, `flat: [colours]` in the costume): the whole of him drawn again in one flat colour, as
  often as there are colours, each copy a step to the side (`echo1` ... `echoN`, tens of units, may be negative, 0 = not drawn);
  `flat` 1 makes him a cut-out himself, `dye` lets his own colours run down from the top. Give the floor `plain`, or it is dyed too.
- **Two things that become one when he turns** (the horns): turn both onto the middle line with their full 3 x 3 matrices, not with an
  angle in the picture. The head carries a real turn towards us, so an angle copied flat leaves two tips.
- Long stiff things (horns, a rod, a mast) want a hard spring (`firm` 70 and more, `most` under 0.1), or they wave like grass.
- Every hood now has a dark inside that reaches its rim when the head turns (`Hood.pieces`): no background shows beside the face any
  more, and no extra piece is needed to seal it. Hooves are shared too: `hoof()` in `kit/parts.ts`.
- **What touches in the outline must differ in colour.** A dark cuff that ends where a dark tail begins reads as one long arm. Move the
  tail, or give its root the other colour.
- An elbow bent right back on itself needs a wider bend: `k.arm(i, w, tone, { round: 0.75 })`. If it still ends in a stump, the elbow
  is too near the hand: move it out until both halves of the arm can be seen.
- Before a costume is called finished, look at it beside the two most like it, as black outlines 48 px high.
- **Something he climbs out of** (a bag, a pot, a well): set the own parameter `cut` (tens of units, the height of the rim in front of
  him). Everything of his below it is not drawn; pieces marked `plain` (the bag, its floor, its shadow) are drawn whole. 40 and more, or
  no `cut`: all of him shows. No piece the colour of the floor is needed to hide him any more. A hand that lies on the rim must be
  inside the rim's own width, or it is cut off in the open air beside the bag.
- **A cloth that changes its shape** (a bag that falls open into a rug, `suits/camelBag.ts`): one function gives every point of the cloth
  for any stage of the fall; each side of it is a skin with `keys` (the same grid at a dozen stages). Swap inside for outside at the
  one stage where that wall lies flat, never by fading, and let its cord, folds and patterns live on the cloth so they fall with it.
- A film of somebody arriving wants one look at him **before** he arrives: the camel's eyes first, then the leaves, then the man's own
  hopeful eyes. By the time he bursts out we already know what he wants.
- Changing an approved loop: write down where the bones, the face and the eyes are at a dozen moments before you start, and compare
  them again at the end. The camel's opening was added without moving anything in his loop.
- Eyes shut with a bowed head: put the lid line in the middle of the eye (`lids` about 0.6), not at its bottom, or the face is all
  forehead. A side view that lasts longer than half a second shows both eyes: turn the head back until it does.
- **An arm takes the way its numbers take**, not the short one: from 190 to -170 it goes all the way round, though both are the same
  place. `check` lists every such move and gives the number for the short way. Leave it only where the long way is meant (up past his
  head rather than down through the floor), and look at that move frame by frame.
- **Lay all of them side by side twice**: one still each, and the first three seconds of each in a row of eight pictures. Two that share
  a colour and a thing (the navy hoods with gold stars) or a first picture (a heap of sand on the floor) are too close, however good
  each one is alone. Change the newer one: her colour, or how he arrives.
- Something that grows (the cactus that is watered): show the cause, then the change, three times, quicker each time, the last one too
  much. Before each growth it is squashed; hand over from the stand-in to him at the moment he leaves the pot, when nothing can be read.
- A thing of the opening that goes away (the fennec's burrow): do not only flatten it, take it out of the picture when it is flat, or a
  hair's line of it stays over the feet for good. Sand or ground that meets the frame is drawn 100 units wider than the frame.

## 13. The measuring stick: would an official Pokémon art team accept it?
Marwan, 25 Dec 2026: "The bar is the exact pokemon quality as if we creating for pokemon." Craft must match; the design is our own.
Measured on five official trainer pictures (3000 to 5000 px high) and on twelve official clips, frame by frame. The references are for
study only: never in a repository, never in a picture we send. Hold every still and every film against this list; one "no" and it goes back.

**The still**
1. *Outline.* In plain black, is it clear at once what it is, where both arms and both legs are? (No sausage from head to hip: air
   between arm and body, a waist or a hem that ends, legs you can count.)
2. *Weight.* Does it stand on one leg, the hips over it, the shoulders tilted the other way, the free foot doing something?
3. *Shade.* Light from the upper left. One large light plane, one large dark one: 30 to 45 % of the figure is in shade, with a hard
   edge that follows the form; what is on the far side lies in it whole. Not a thin strip along one side.
4. *What throws a shadow.* Head on chest, arm on body, hem on legs: each a clear dark shape. A thin line of light comes back on the far
   border of the shade. The shade is cooler (towards violet) and richer, never grey.
5. *Materials.* Cover the outline: can you still tell wool from leather from silk from horn? Wool: a quiet middle, curls only at the
   edge. Coat: a soft broad light, short hairs where it turns. Leather and horn: strong contrast, one hard white streak. Silk: long
   light bands. Cloth: 3 to 5 folds that begin where it is pinched. Metal: a small hard spot. Hair: big locks, each with its own light.
6. *Line.* A dark line in the part's own colour round every part, about 0.4 % of his height, a little thinner inside; folds
   start thick and end in nothing. Never plain black.
7. *Hands.* As high as the face from chin to brow, fingers parted by lines, each hand with something to say.
8. *Feet.* Large, with a sole, seen from their own side; one of them not flat on the floor.
9. *Face.* Whole and seen (nothing cuts an eye), a temper of its own that no other costume has.
10. *One rare idea* a child would draw from memory.
11. *Whose is it?* Does it remind you of a known logo, film or game character? Then change it (the crescent came too close to a
    film studio's logo).
12. *Is she covered?* For **every woman's and girl's costume**: loose, no shape of waist, hips, seat or thighs in any pose, from the belt to
    below the knees one long layer all the way round that belongs to the costume (the horse: her saddle blanket), wide sleeves, hair hidden.
    A raised foot may push the hem, only below the knee is ever seen. Look at the crouch and the jump too, not only at the still.
    Her weight on one leg shows in the feet, shoulders and head, never as a swung hip (`hip` 5 at the most).

**The film** (`node scripts/costume.mjs measure ID` prints these for a costume, beside the official numbers)

| | Official clips | Ours before round 2 (camel, horse, lion, falconer, olive, oryx) |
|---|---|---|
| A new pose | every 0.7 to 1.6 s | 0.8 to 1.7 s |
| Drawings a change (24 a second) | 6 to 14 | 6 to 21 (horse, olive, oryx far too slow) |
| Held | 0.5 to 1.8 s, only eyes, mouth, breath, hair | 0.2 to 0.5 s |
| Hips go, of his height | 8 to 12 % for a turn or a hug, 30 % to catch something, 40 % up for a jump | 3 to 7 % |
| A foot is lifted and put down elsewhere | in 2 of 3 changes | in 1 of 5 |
| Shortest and tallest | 0.75 to 1.15 (creatures), 0.95 to 1.05 (people); there within 4 drawings | 0.85 to 1.1 |
| Faces | a new one with every pose, 4 to 6 in 5 s | about the same |
| Cloth and hair come to rest | 0.35 to 0.6 s after the body | 0.15 to 0.5 s |

Each action, as they draw it:
- *Turn:* eyes, 3 drawings later the head, then the hips go 8 % over the other foot, 4 to 5 drawings in all.
- *Reach, catch:* a small dip back, then 30 % in 9 drawings with a real step; hair and hem stream the other way and settle 9 drawings later.
- *Jump:* down 10 % (held for 4 drawings), up 40 % in 11 with only 5 different drawings, down again in 5; no hanging at the top.
- *Fright:* pressed to 0.75 in 4 drawings, eyes shut; stretched to 1.15 in the next 4, eyes and mouth wide open, feet in a new place;
  held 11 drawings, trembling; then off, the feet placed again for each look round.
- *Laugh:* the head goes down and to the side by a third of its own height and tilts 30 degrees in 8 drawings, comes up open-mouthed,
  then 2 to 3 s of small jolts of the shoulders, one in three drawings.
- *Rest:* on one leg; breath, a blink each 2 to 3 s, hair. Never quite still, never swaying.

## 14. The parts for it (round 2)
- **Light and materials:** `kit/stuff.ts`. `const T = turned(TORSO, v)` finds which side of a form is in shade; `mass([d], TONE, { ...lit(T,
  'coat', TONE), cast: [...] })` lights it as that material (`coat wool knit cloth silk leather metal wood peel horn`). A Tone now has `ink` (its
  line; leave it out and there is none), `back` (the light that comes back on the shade's border), `op` about 0.5 and `hi`. Give the shade
  a cool, rich colour (a warm brown: `#4B1440`).
- **Hair, manes, fronds, tails:** `strandArt(P, W, TONE)`, a mass for each lock, never one joined outline.
- **Sleeves:** `inkArm` under `k.arm(…, { band: [2.6, 13] })`, `elbowFolds` over it. **Hands:** `k.hand(i, { k: 0.98, tone: SKIN })` with an `ink` in the tone.
- **Folds and seams:** `folds`, `stitches`, `hairs`, `curls`.
- **Faces:** `act.lids`, new: `act.low` (cheeks push the lower lids up: a smile that reaches the eyes), `act.brow` (brows; all faces of a costume or
  none), mouths `grin`, `pout`, `wobble`. Lids now lie on the eyes under a headscarf too (they were 2 units off: look at every woman again).
- **A long layer** (`horse2.ts`, `cloth`): a `Lathe` that widens evenly from belt to hem (a bulge draws the hip it should hide), a chain on the pelvis
  with `hangs: true, turn: 0.2` (its hem swings late but stays level), points going over from the trunk at the belt to the robe at the hem
  (`fall`), `on: partly(k, 'cloth', fall, 88, 182)`, and in `own` its links lifted when the hem would go through the floor.
- **A young face** (women, girls, boys): `smooth: true` beside `lids`: no crease over a lowered lid and no line under a raised cheek, they make her old.
- **Hair over a hand, a hand over hair:** draw the lock twice, the second only while she holds it (`when: { by: 'comb', is: 1 }`). An arm that passes
  from under a hood to over it: the piece on top starts outside the hood's edge (`from: 1.08`), or the whole arm lies on top with no `from` at all (a round shoulder), never a cut end.
- **Fleece:** `fleece(d, size, tall, seed)` turns any outline into thick uneven tufts along its edge (`falconer2.ts`: collar, hem, lapels, cuffs). **A round cap or
  cloth:** `dome(y, h, rx, rz)` for the top rings of its `Lathe`; four or five rings by hand give a flat top with corners.
- **The inside of a cloth is a piece of its own** (`LINING`), a little smaller than the outside and drawn first: no sky shows between cloth and cheek.
- **He dresses like his partner:** one idea holds a costume with two in it together. The falconer has the falcon's spotted breast, yellow clawed feet and banded
  tail, the falcon has his headcloth. Every detail then says the same thing.
- **A beak lies over the far eye, under the near one**, and what is painted on the far cheek goes away once the head is turned (`when: { by: 'baway' … }`).
- **The face is hidden for 0.8 s at the most**, and then one eye comes free first.
- **The entrance:** something of the thing itself is in the frame on the first drawing (a hoof, a wing tip); the whole of it by 0.3 s.
- **Traps:** a chain firmer than about 60 shakes; an arm drawn with `hand: 'hip'` keeps `pin1` at 1 until you set it to 0; an angle passes through every
  value on its way (320 to 283, not -40 to 283, or the hand drops to the floor); a lifted foot counts from `lift: 13`.
- **Feet and weight:** `kit/steps.ts`. `...step(1, at, 14)` is one real step (heel off, over, down on the heel, flat); `step(1, at, 10, { y: 30 })`
  keeps the foot up in the air; `weight(0)` puts him on one leg, `windUp(at, x)` dips before he goes. A foot held up in the resting pose: `play.base:
  { y1: -24, heel1: 30 }`. The knee bends the way it is drawn in the stance: put it 6 to 10 in front of the line from hip to ankle and it always bends forward.

## 15. Learned on the olive, the lion and the oryx (round 2)

**Story**
- **Every beat has a cause that can be seen, and a second character that wants something else.** The olive wants a rest, the bird wants the olive; the oryx
  wants the butterfly, he wants to be looked at. The hood's own eyes, ears and nose carry the second part (`own` bone `crown` on the head, `watch`).
- **What the costume weighs pulls him.** The horns go first (`lag: PULLED`): then his head, his back, his hips, and only then a foot, which has to catch him.
  A tilt of the head alone is not weight.
- A thing that falls or flies aims at a fixed place (the tip of a horn: `place(K.horn1.m[last], …)`), in an arc; it comes in from outside the frame and leaves it.

**Drawing**
- **Skin has an outline too:** `k.hand(i, { tone: { c, sh, op: 0.95, ink: '#7E3A2C', inkW: 1.5 } })`. Without it a hand on a light cloth is a brown blob at phone size.
- **A hand that holds a cloth** is a shape of its own (`shapes: { hold: … }`, from `fist`: `over` thumb along the edge, four fingers closed over it) and the cloth's
  edge runs through it, not past it.
- **Two whites lie one step apart:** the lower cloth is a tone of its own (`WOOL`), or hood and coat melt at the shoulders.
- **An edge is one clean line with one shadow under it.** Waves along a hem need the front and the back to be the same function of the picture's x.
- **What turns together has one depth.** A long nose drawn in two pieces (over and under an eye) gives both the same `deep`, taken along its middle line; two
  different eggs come apart as soon as it nods.
- `deepLathe(L, v, 0.84)` for a coat: its edge stays smooth when he twists. Leave out a cloth's far outside if all that is seen of it is a line.
- `clothCuff(… { long: 16, back: 11 })`: no wrist shows behind the cuff. Sleeves have 96 columns: a sharp elbow stays round.
- Legs start well inside the body and run thin into the foot; short fat ones hang like stockings (`F.bag(i, 0.26, 6)`). A lifted hoof: `heel` 0 to 15, more
  and it comes away from the ankle.
- A lid is lighter than the patch round the eye; `hoodEye` draws the lashes of a shut eye by itself (param `shut0`, `shut1`: `watch` sets them).
- `pin1: 0` before a hand leaves the place it holds, and back to 1 where it returns.

## 16. The body first

What made our people stiff was three things in the kit, all mended: a lifted leg thinned to a thread (so every pose kept both feet down), a hand could be put where no arm of his reaches (so arms vanished or stuck out straight), and there was no way to look at a pose before its scene was written (so all of a scene grew out of one stance).

**The order now.** Before any beat, any cloth or any face: 6 to 8 poses of the whole scene, by themselves, in one picture. Only when they read as a story in plain black does the scene get written.

```
node scripts/costume.mjs pose ID OUT.jpg POSES.json --cols=4 --box=440,400,220,170
[{ "body": { "px": -44, "py": 26, "tall": 0.92, "roll": -22, "bend": -17, "bend2": -13, "x0": -34, "y1": -52, "x1": 22 },
   "hands": [{ "at": [-112, 112], "z": 10, "turn": -70 }, { "at": [104, 40], "z": -30 }], "t": 3 }, …]
```

In the costume's file the same pose is `reach(FRAME, body, hands)` (`kit/real.ts`), with `const FRAME = new Frame(STANCE, …)`: it gives all of an arm's channels. `at` is the middle of the palm, as he stands in the picture; it goes along with his chest when he bends. `z`: nearer to us than his shoulder. `turn`: how far the hand, and what it holds, is turned from the way it was drawn. The elbow hangs, the shoulder rises and reaches by itself; `elbow` where it should not. No more `a`, `u`, `b`, `f` by hand.

**What a body does** (all six are in every official scene; a scene without one of them is not finished):
1. **Tall**: both heels up, `tall` 1.12 to 1.17, `py` -14 to -30, shoulders up. Before anything big, on a breath in, when delighted.
2. **Low**: `py` 26 to 44, `tall` 0.9, feet apart 25 or more. Landing, hiding, looking under something, gathering strength.
3. **Folded or thrown back from the hips**: `roll`, `bend` and `bend2` together, 30 to 50 degrees in all, the head last and further.
4. **On one leg**: the other `y` -40 to -55. A leg can go anywhere now: back in a sneeze, up in front for a big step, both off the floor (`up` 40 to 70, both `y` -14 to -50). Its foot goes with the shin by itself; `heel` only adds to it.
5. **Turned**: `twist` 20 to 40 with `hy` the same way first; then a step.
6. **Somewhere else**: the hips travel at least 15 % of his height (40 units) between two of any three poses.

**Weight.** His head and chest are most of it: held poses have them over a foot that stands. To lean out, a leg goes out on the other side. To lift a foot, first the hips go over the other one (`weight`). `check` lists every held pose where he would fall over.

**Arms.** In a held pose either the elbow is seen or the hand lies on something. No straight arm with a star of fingers: a straight arm only for a push, a throw or a reach, and then the shoulder and the hips go with it. The two arms never do the same thing at the same height.

**Breath and force** come from the middle: in a sneeze, a laugh, a cough or a call the chest and shoulders lift first, the hold trembles, then the hips fold or drop, the head and the hands arrive after them, cloth last.

`measure` also says how much of the outline two poses share, his hips laid on one another. The approved camel keeps 54 % from one pose to the next; over 65 % he is only waving his arms.

**A sleeve over the body.** The near arm with nothing over its top (no waistcoat, no strap) used to begin as a closed round capsule on his chest. `openArm(k, i, W, TONE, under)` (`kit/stuff.ts`) in place of `inkArm` + `k.arm`: the garment is drawn out from the side of his neck over the shoulder, wherever that lifts to, and the sleeve is set into it with a seam down to the armpit. Put it after the garment and before the head. Only for the arm that lies in front of the body; the far one, and one whose top a waistcoat covers (the Kurdish man), stay as they were.

**Edges of round things that turn or lean** no longer tear or lose their line: `deepLathe` and `deepEgg` keep the silhouette outermost by themselves. A hood or a shell with its own `deep` has to do the same: no steeper than 1.9 near its edge, flat under the ink.

**Eyes squeezed shut** (a sneeze, a loud noise, something sour): `act.lids` with `tight: true` draws them as > <. Calm shut eyes stay `shut`; happy ones are `shut` with `arch` +1.

**Cloth that reaches the floor.** When he is down, a sleeve or a sash longer than the height left lies on the floor: `onFloor(q, chain, way)` (`kit/steps.ts`), called in `own`, lays it to one side with its length kept. Always the same side, or it flips from one drawing to the next.

## 17. Two who play a scene (the Kurdish woman and the wind, the rider and her horse)

What made those two films work, and belongs in every scene where something else moves too:

1. **The held breath.** Before the big thing everything is still for 0.15 to 0.4 s: gathered low, ears flat, eyes wide. Without it a leap is only fast.
2. **The opposite recoil.** What pulls lets go, and whoever pulled against it falls the other way, a beat later (0.1 to 0.15 s), with the arms last. In the push both tremble; when it ends neither simply returns to rest.
3. **The second one has its own time.** It decides, the other finds out. Its beats are written on their own (`her()` and `its()` in `suits/horse3.ts`, one beat each, never both in one), and the answer comes 0.1 to 0.4 s after. Most of the humour is in that gap. A look that says "I do not care" is held for about a second.
4. **One thing leads.** An animal's ears, then its eye, then its neck, then its feet. A neck on a chain drags: throw its head up 0.1 s before its body rears, or it is left behind on the floor.
5. **Land from the ground up**: the hooves, then the body goes down on them, then the rider, then scarf, mane and tassels.

**An animal that stands** (`suits/horseLegs.ts`): a hoof is put on the floor and stays there; the leg between it and the body is worked out from both (`stand()`, called in `own`). Where the hooves step is a list of its own (`HOOVES`), so that no leg slides. A leg that folds far is two solid pieces, forearm over shin, each on its bone; one band bent that far makes lumps. The haunch is a round piece of its own, open at the top where it runs into the rump. `P.foot0` and `P.foot1` are set to the hooves, so that `check` and `measure` look at what really stands on the floor.

**What is not a movement** (which way it looks, an apple in the hand or in its mouth, a hand over or under) is read from a list by the clock (`last(EYES, t)`), never tweened: on its way from "ahead" to "shut" an eye would pass through every other drawing.

**A head that turns to the other side** is two drawings: narrow in the middle of the way (0.58 of its width), a little lower, changed there.

**Long cloth on something that rears or kneels**: a morph with a param from its angle lifts the hem where it would lie on the floor (`RIDES`, `DIPS`); what is under the cloth takes the same morph.

**A chain's bends** (`will`): each is counted from how it was drawn, the next link does not inherit it. Add them up along the chain (`along()`).

**The hand must be seen to belong to an arm.** A hand in front of something with its sleeve behind it is a loose hand. Draw the sleeve again in front (`sleeve(far)` with a param).

## 18. Low, stiff and visited (the Kurdish man, girl and boy)

1. **A scene is told by the body before it is drawn.** Three sentences, then five outlines in plain grey. If two of the five could be laid on each other, one of them is not needed. The boy kneels, stands stiff, reaches up, sits: four outlines nobody can mix up, and the goat is on a different part of him in each.
2. **He holds his breath once.** Cheeks out in the outline, not only a mouth (`puff` with a morph of the head; give `acting()` along with it, a morph of your own replaces it). The tension lasts from the first hop to the bump and is let out in one place only.
3. **Kneeling and sitting legs are their own drawing**, on one bone of the world (`suits/boyLegs.ts`), changed for the standing ones while he is low. Going up, keep them until his hips are high enough for the standing legs to reach the floor (`legsOf()`); too early, and a trouser leg goes through it.
4. **Hands on the floor stay on it.** When the body sinks further than the pose says (it is pressed by a landing, it bumps), the hand would go through. Clamp it in `will` and let the elbow give (`handOnFloor()` in `suits/kurdishBoy2.ts`): change `P.hand`, `P.fore`, `P.upper` and `L.arm0` / `L.arm1` together. A hand that holds something low has its own height above the floor. Lift it too far and the elbow folds past what its cloth can do and shows a cut end: look at the elbow after every clamp.
5. **Stiff arms are held out**, not down: beside wide trousers a hanging arm vanishes and leaves a hand stuck on the hip.
6. **An arm across the body** is drawn a second time over it, with the armhole's border over its shoulder (`armCap()`), and for as short a time as it can be.
7. **Blinks of a big eye.** The kit's half and shut lids are straight; on wide eyes that looks cross. A costume may draw its own: `faces['name/half']` and `faces['name/shut']` are taken first. Lids round, lower at the outside, and the eye looks a little down, or only its white is left.
8. **A small animal on a person** (`suits/goatKid.ts`, `suits/boyGoat.ts`): perches (each hoof on something of his), hops between them, airs in between. Front goes first, hind legs last, pressed together as it lands, ears and tail after it. It looks round as if it were alone, and he moves only his eyes. Whatever leaves the floor has its own shade there, fainter the higher it is (`goatShade`).
9. **Loose cloth with weight** is `kit/drape.ts`: `Drape` for a sleeve, a train or a scarf's end that lies on the floor and shows its lining, `Fall` for a wide skirt over two legs.
10. **Look at 60 pictures a second where something changes places**, not only at the poses. Of the last nine faults on the boy, none was in a pose: all were within a tenth of a second of a change.
11. **A hand that lies on something** needs its fingers drawn after that thing: a small piece on its own bone over the goat's back (`FINGERS`), or the hand and its cuff once more after the head for a turban's rim (`brim`). A hand that holds a fixed thing gets a fixed place and angle in `will` (`keepsLace`), so it does not turn over as he leans.
12. **A forearm that would cross the lap** on its way takes the outside way: `way: [0, -1]` on the pose it goes to.
13. **When a foot flies up**, the knee turns as one and only the thigh's root stays; blending across the leg's width tears its edge.
14. **A seat is two different legs**, never a matching pair of knees: one knee up with its shoe flat in front, the other leg stretched to the side with its sole to us (`sitLegs`, `sitAt`). Test it as a black shape and at phone size: count two legs and two shoes.

## 19. The body under every costume: real joints, and the check that fails a broken one

Owner, 25 Dec: "Bones wrists and knees and foot human mechanics… Did you study how each bone in a human body works and used that
in design accordingly?" Before this section the answer was no: arms and legs were bent like hoses and nothing failed them.

**What each joint does** (degrees; `LIMIT` in `kit/body3.ts` holds the numbers, a little inside the real ones):

| Joint | Bends | What it does as he moves |
|---|---|---|
| Shoulder | up 180, back 50 | the blade comes along after the first 30°, about 1 part for 2 of the arm; walking it swings about 20 forwards, 25 back |
| Elbow | 0–145, one way only | never quite straight at rest; bends more as the arm comes forwards; its point stands out behind |
| Forearm | turns about 80 each way | the palm turns from here, never from the elbow |
| Wrist | 70 in, 70 back; 20 to the thumb, 30 to the little finger | everyday work stays within 40; a fast forearm leaves the hand behind by up to 80 |
| Fingers | 0–90 at each knuckle | hanging, each is bent a little more than the one before; the wrist bent back closes them, bent in opens them |
| Hip | up 110, back 28 | its side sinks when that leg leaves the floor; turns with the leg that goes forwards, the chest the other way |
| Knee | 0–148, one way only | gives as the foot takes the load (15–20), folds to 60 as the leg swings; springing up it straightens after the hip |
| Ankle | up 20, down 45 | toes up before the heel lands, 20 down as he pushes off; the last to straighten in a jump |
| Toes | up 60 | bend back while the heel lifts: 40 walking, 58 on tiptoe |

**Order.** Going out, a movement runs from the hips to the chest, the shoulder, the elbow, the wrist, the fingers. Measured on official
Brawl Stars clips (30 pictures a second, for study only): one to two pictures (33–66 ms) from each joint to the next, the hand
70–80° behind the forearm in a fast arm, the fingers open last. Eyes and head go before all of it. In `Play.lag`: chest 0.02–0.03,
shoulder 0.04, elbow 0.075, forearm 0.1, wrist 0.11, fingers 0.13–0.16; the wrist's and fingers' own springs add the rest.

**Feet.** Walking: heel, sole, ball, toes; the other heel lands before these toes leave. From a jump: ball, then heel, one foot
two pictures before the other. A foot on the floor never slides. Turned to us, the sole shows only while the toes are up.

**Drawing** (their hands and small parts, measured the same way): a narrow upper arm, a forearm and hand that are large; a corner at
the elbow; the hand nearly always 20–45° off the forearm's line; fingers in groups, the forefinger apart; one line round the whole
hand, only shade between the fingers; one leg straight and one bent; shoes turned out two different ways; hips tilted against the
shoulders. Our own designs, never theirs.

**Standing and changing pose** (what made the first plain man look like a doll):
- One leg carries him. Its hip goes UP and out, the other side of the hips drops, the shoulders lean back over the standing leg, the
  free leg rests with its foot turned out. Mind the sign: `list` above 0 lowers the RIGHT side of the picture. So on the screen-left leg:
  `px` below 0, `list` above 0, `side` below 0; on the screen-right leg the other way round.
- The weight goes over first, only then does the free foot leave the floor; nothing starts with a hand.
- A crouch is hips back and low, chest folded over the knees, both arms far behind, seen three-quarter; from the front it is only a tilt.
- In the air the arms and legs are never the same on both sides: one arm high, one low, one knee drawn up and turned out.
- A nod starts at the chest; the whole head comes down and the chin meets the chest. Turned to the side, the neck is under the ear.
- A hold keeps moving: the body answers every wave of the hand, the head tilts with it, he blinks as he changes pose.

**Hidden jerks** (no still shows them, the eye feels them): `joints` measures for every place how much its speeding up changes from one
sixtieth to the next. What made them: hips asked higher than the legs reach (the top of a push-off is where the legs are long, `TOP`), a
foot that belongs to the floor in one picture and to the leg in the next, a knee that locks straight and snaps loose, a heel that rises past
the point where rising still helps. Arms that throw him up start while he is still going down and are high as his toes leave.

**A walk's arms hang.** They swing from the shoulder, about 20 degrees forward and 30 back, elbow a little more bent in front, the hand
loose; the pose he ends in comes in only as he stops. **A nod** comes from the chest and the neck: `hp` up to 27 on today's head brings the
chin to the chest without touching the face. No half or shut lids on the man (they read as annoyed): eyes open, or smiling shut.

**Drawing the arm and the hand:** the upper arm grows out of the sleeve's opening (a flat disc that fills it, dark inside, a thin cuff), never
a ball in a tube. A forearm that points at us is a stub: turn the arm until its length shows. Between fingers a thin, lighter line (`fine`),
round the hand the full one. A hanging hand has its fingers half curled and its thumb apart. A fist on the hip presses on the cloth.

**How to use it** (`suits/plain.ts` is the plain man and the example):
- `Body3(plan, holds?, swing?)` = the bones. `plan` = where the feet stand, `steps`, `hops`; `stroll({ at, each, stride, way, steps, end })`
  writes a walk that ends on the feet you give. The hips go no higher than the legs let them; heels lift by themselves.
- `put(C, hand, { at, on, elbow, palm, fingers, grip })` = the arm for a hand at a place: say where the elbow points, where the palm looks
  and where the fingers go. `GRIPS`: ease, open, soft, fist, thumb, point, hip, half, shut. A costume sets `solid`, `real`, `own: Body3.own`.
- `Clay`, `arm`, `leg`, `hand` in `kit/bodyArt.ts` = the solids (eggs on bones under one skin) that draw it from any side.
- A foot that only helps him balance has its heel up with `tips`; a step from a hop's `off` to its `on` moves a foot in the air. A lump with
  `wall: true` (the shirt) keeps the line of a knee that comes up in front of it closed there, and only there.
- Cloth answers the body: `shirtFolds()` (bodyArt.ts) puts two short folds on the side he bends to and one under a lifted arm. A fold starts in
  the outline or at the hand that pins the cloth, bends once and runs out thin (a stroke that floats on the cloth reads as a scratch); it
  comes by growing thicker (`mark.grows`), and is only there while his front looks at us.
- The feet's shades never lie on each other (a dark spot between his feet) and are gone when he is in the air: only the wide one stays.
- `node scripts/costume.mjs joints ID` fails: an angle past its limit, a bone that changes length, a knee to the back, a sliding foot, a
  landing on the wrong part of the foot, a hand that moves together with its arm, his weight beside his feet, hanging in the air.

**Off his feet, on a thing that moves** (`world/pearldiver4.ts` is the example: heaves, falls, lies, gets up, jumps on a rolling pearl):
- *Getting up from his back*: legs up first (the wind-up), then the chin, then the back; the legs come down as the back comes up, and both arms
  are thrown forward: only they and the head bring his weight over his feet. A trunk that rises with the head still hanging back falls over.
- *A push*: gather, push, sag, gather deeper, push. The heavy thing starts late, stops late, and he gives way before it does. Heels in front, back
  slanting, one hand on it, the other pressing on his own knee.
- *Going down onto a round thing*: hands first, then the feet slip out behind him, then the belly. If he drops with his feet planted the knees fold
  past what a knee can.
- *Landing on something that moves*: one foot first, under his hips, the other already on its way. Two feet at once tear. Each foot travels in the
  air to the spot it will have on the thing; it is lifted at the thing's own speed and comes down already drawing back.
- *A free foot* (`ok`, `ox oy oz`, `oa ob oc`, from `kick(C, i, {at, toes, sole})`): give its place while the floor still has it, then go over (`freed()`).
- *After an effort he is out of breath*: `C.pant` heaves chest and belly on top of `breaths`. A man on his back with shut eyes and a shut mouth looks
  lifeless.
- *Arms in the air* are never level beside both ears (that is the start of a prayer): one high, one low, and wide.
- Parts: `Step.slide` (slips on purpose), `Step.keep` (stands on the heel), `Hop.rise` (lands higher), `Hop.toes`, `Plan.over` with `Foot.up`, `pitch` and
  `mark` (which spot of the moving thing it stands on, so the check can see it slide), `holds` with a moving place, `film.cam` (the camera
  steps back), `Dangle` (rope ends, laces: they hang by weight and lie on what is under them), `Dust` (flat sand clouds; no fading, they are eaten away).
- Drawing: `bridge: 'always'` = no line between two parts, `behind` / `against.from` = who lies on whom, a hull's `side`, `from`, `tell` = a detail that
  only shows from its own side. A form holds at most 65,535 points.
- The limits for a hidden jerk hold for a jump and a run too: when film 1 went over them (hips 6 of 4, knees 20 of 14) the cause was a run of nine
  steps a second and a push too short, not the limits. Slow the thing down or spread the effort; never raise a limit.
- **Two efforts, not one long one.** First a small push that expects it to work, a stop and a puzzled look; then a new, wider base and
  everything he has: the lean gets deeper all the way, the thighs tremble (a few degrees, fast, `strain`), the thing gives late and little.
- **As a support gives**, the feet slide on forwards (not in under him) and the hips drop in a beat of their own (`without(pose, 'py')`),
  or the front foot pulls them down in one step.
- **What rolls away comes back** and knocks at him: that is why he has to jump. Whatever he jumps on must be moving, for a reason we saw.
- **A run on a ball** is five or six steps a second, stride about a third of the ball's width, hips behind the feet, chest over them; every
  lean another size (40, 31, 44, 27), the far arm working in front, the near one behind his back (in front it covers his face). Then
  one second in which he believes he has it, and only then the teeter.
- **`Hop.spring`** (1.3; 2 = an even push) takes the jerk out of a high jump: the push lasts as long as his legs are bending open, his toes
  roll up faster and faster, and the landing rolls down in 0.12 s.
- **A palm on a round thing** lies on its top edge, fingers along the curve, a small dark contact shade under it. On its side it hovers.
- **The hand that flies up** opens 0.2 s before it goes: a fist on its way shows a thumbs up for two frames, and a still will catch it.
- **Everything stays in the picture**, also what rolls away: `check` says at which moments something touches the frame.

**Cloth, few and large** (`pearldiver4.ts`): a fold = a broad wedge in the cloth's shade with one thin dark edge, thickest where the cloth is
held, running out to nothing. Gathers stand on the rope, uneven in height and slant, and go on under it; an arm lifted past 56 degrees draws one
long fold from under it across the chest (`tug0`, `tug1`). The shade side is a third of him, not a thin band (`a: 0.27`). Wet = the same cloth
darker up to a slanting edge (`rolledLeg({ wet })`), weave = pairs of short threads in four places (`weave`), nowhere else.

**Points.** `form()` gives each skin only as many as its size asks for (`SLIP`, an eighth of a pixel at 1080), less inside the outline: ask for
`n` freely, it is only a ceiling. The diver went from 99,149 to 80,309 with the same picture. A costume in the app is laid from its pack.

Sources: normal ranges, PMC9218764 table T1; Physio-pedia "Range of Motion Normative Values"; CDC study of 674 people
(stacks.cdc.gov/view/cdc/153156); wrist in everyday tasks, Ryu 1991; blade and arm, PMC3377910; wrist and fingers,
en.wikipedia.org/wiki/Tenodesis_grasp; walking, PMC1947956 and PMC555760; toes, link.springer.com 1757-1146-6-24; jumping, PMC6694595;
arm swing and reaching, Lacquaniti and Soechting 1982; "successive breaking of joints", Art Babbitt in Richard Williams, The Animator's Survival Kit.
