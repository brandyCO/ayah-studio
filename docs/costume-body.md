# The body under every costume

> **The look and the acting are settled: [costume-bar.md](costume-bar.md), the Kurdish man's film, with the original face.** This page is about joints, and sections 1 to 8 stay true. Section 9 (the bold look) is retired.

How a costume is made from 26 Dec 2026 on. Owner, 25 Dec: "human physics and motion, bones wrists and knees and foot human mechanics, how
close is it to brawstars characters? Did you study how each bone I'm human body works and used that in design accordingly?" Until then the
answer was no. Now a costume stands on one body with real joints, and a check fails a broken one.

This page is enough to work from. What it does not repeat is in [costume-recipe.md](costume-recipe.md): what makes a costume sell (1),
looking before drawing (2), acting (6), the table of the twenty-six (10), their backgrounds (11), the measuring stick (13), two who play
a scene (17), low and visited (18). Where the two differ, this page is right.

| Example | Look there for |
|---|---|
| `suits/plain.ts` | the plain man: walks in, waves, jumps, gives a thumb. **Copy this file.** |
| `suits/plainWoman.ts` | the same scene on a woman: smaller body, long sleeves, a dress, a scarf |
| `world/pearldiver5.ts` | a whole costume film on this body, **in the retired drawing** (section 9), so only for its moves: pushes, falls, lies, leaps, runs on a ball; bare feet, a rope belt, dust, a camera. `pearldiver4.ts` is the same story in the old drawing |

Another branch gets all of it with `git fetch origin claude/project-thread-u2dha8 && git merge --no-edit FETCH_HEAD`. A merge that asks about a shared file: take
this branch's side.

Shared files (`rig/`, `costumes/kit/`, `scripts/costume.mjs`, `bench/rig.ts`) belong to the thread "Make the first sellable costumes". Need
something there? Send it that thread; a costume changes only its own file.

1. [The order](#1-the-order) · 2. [The joints](#2-the-joints-and-what-they-do) · 3. [His body in numbers](#3-his-body-in-numbers) ·
4. [The parts](#4-the-parts) · 5. [The scene](#5-the-scene) · 6. [The check](#6-the-check) · 7. [The scores](#7-the-scores) ·
8. [Not proven yet](#8-not-proven-yet) · 9. [The bold look, retired](#9-the-bold-look-retired)

---

## 1. The order

Never skip ahead: a wrong position costs a minute in B and a day in E.

**A. The story in three sentences.** What he wants, what stops it, how it ends. The costume's own nature does it. Send it before drawing.

**B. Six to eight positions, as black shapes.** The body only, plain clothes. Write them with `stills()` (below), look with `look`. Ask of
each: is it clear without colour what he does? Do hips and shoulders tilt against each other? Is one leg doing the work? Is it unlike the one before
(his hips travel, another outline, not only other arms)? Change the worst two, look again. Nothing else until these read as the story.

**C. The drawing, close up.** Now the costume on that body. `sheet --k=5 --box=150,150,75,20` for his chest and head, then the box lower for hips and feet, in
three positions: shoulders, elbows, wrists, waist, knees, ankles, hands. Every line whole, nothing torn, nothing floating.

**D. The scene.** Beats, steps, hops, faces. `joints` after every change of a beat, not at the end. Then `check`.

**E. The film**, only when `joints` says "nothing fails" and `check` has no FAIL. Take stills out of it with `frames` at every change of pose and
one in the middle of every fast move, over an official clip's row for your own eyes (never into a repository, never a pose copied).

**F. The scores** (7). Lift the lowest one, film again. Stop when nothing is under 8 or the lowest is something named that this body cannot do yet.
Two or three rounds is usual; more means the story or a position is wrong: go back to B.

```bash
npx vite --port 5199 --strictPort &                                    # once; it dies when the machine restarts
node scripts/costume.mjs look   ID out.jpg 0.8,1.8,2.8                 # B: large, plain black, 48 px
node scripts/costume.mjs sheet  ID out.jpg 1.2,2.4 --k=5 --box=150,150,75,20 --cols=2   # C: 5 pixels a unit; box = wide,high, and where 0,0 lies in it
node scripts/costume.mjs zoom   ID out.jpg 1.2 -40,90                  # C: 9 times larger round a place
node scripts/costume.mjs joints ID                                     # D: what fails comes first
node scripts/costume.mjs joints ID 5.2-5.9                             # D: where his joints are in each drawing of that span
node scripts/costume.mjs check  ID                                     # D: the loop, the hands, his balance, the edges, the cost
node scripts/costume.mjs points ID                                     # what it is heaviest in
node scripts/costume.mjs film   ID out.mp4                             # E: 1080 x 1080, 60 a second
node scripts/costume.mjs frames out.jpg ours.mp4 1.2,1.4 theirs.mp4 0.5,0.7   # E: one row a film
```

`stills()` for step B (in the costume's file, taken out again at D):
```ts
const S = stills([{ to: P.reach, feet: [[-20, 0, -20], [26, 6, 30]] }, { to: P.fall, feet: [[-60, 4, -40], [30, 0, 20]] }]);
const body = new Body3(S.plan);
// play: { open: S.open, loop: S.loop, beats: S.beats, base, lag: LAG, faces, mood, own: (n) => body.step(n) }
```
Position n is there at n + 0.8 s. A low position needs its own `py` there (25 to 45), a hop does that by itself later.

---

## 2. The joints, and what they do

Degrees. The last column is what the kit allows (`LIMIT` in `kit/body3.ts`), drawn a little inside what healthy people can do.

| Joint | People can | What it does as he moves | Allowed |
|---|---|---|---|
| Shoulder | up 180, back 50 | the blade comes along after the first 30, one part for two of the arm; walking it swings 20 forward, 25 back | raise 0…176 |
| Elbow | 0–145, one way | never quite straight at rest; bends more as the arm comes forward; its point is behind | 0…146 |
| Forearm | about 80 each way | the palm turns from here, never from the elbow | −82…84 |
| Wrist | 70 in, 70 back; 20 to the thumb, 30 to the little finger | everyday work stays within 40; a fast forearm leaves the hand up to 80 behind | −68…72, side −32…22 |
| Fingers | 0–90 a knuckle | hanging, each is bent a little more than the one before; a wrist bent back closes them, bent in opens them | −0.12…1.06 (1 = shut) |
| Hip | up 110–120, back 20–30 | its side sinks when that leg leaves the floor; it turns with the leg going forward, the chest the other way | −28…118 |
| Knee | 0–148, one way | gives as the foot takes the load (15–20), folds to 60 as the leg swings; in a jump straight after the hip | 2…148 |
| Ankle | up 20, down 45–50 | toes up before the heel lands, 20 down as he pushes off; the last to straighten in a jump | 24 up…50 down |
| Toes | up 60–65 | bend back while the heel lifts: 40 walking, 58 on tiptoe | −20…62 |

**The order of a movement.** From the middle out: hips, chest, shoulder, elbow, wrist, fingers. On official clips (30 pictures a second, looked at for
study) each joint comes one to two pictures (33–66 ms) after the one above it, a fast hand is 70–80° behind its forearm, the fingers open
last. Eyes and head go before all of it. `lag: LAG` does this by itself; the wrist's and the fingers' own springs add the rest.

**Standing.** One leg carries him. Its hip goes up and out, the other side of the hips drops, the shoulders lean back over the standing leg, the free
foot is turned out. The weight goes over first; only then does the free foot leave the floor. Nothing starts with a hand.

**Walking.** Heel, sole, ball, toes; the other heel lands before these toes leave. The arms hang and swing from the shoulder, elbow a little more bent in
front, hand loose. The pose he ends in comes in only as he stops.

**Jumping.** Hips back and low, chest folded over the knees, both arms far behind. The arms start up while he is still going down and are high as his toes
leave. Hip straightens, then knee, then ankle. In the air the two sides are never the same: one arm high, one low, one knee drawn up. He lands on the ball
of one foot, the other two pictures later, then the heels.

**Falling and getting up.** As a support gives, the feet slide on and the hips drop in a beat of their own. Up from his back: legs up (the wind-up), chin,
back, both arms thrown forward, feet down, squat, arms back; only the arms and the head bring his weight over his feet.

**A push.** Two efforts, not one long one: a small one that expects it to work, a stop, a look; then a wider base and all he has, thighs trembling. The heavy
thing starts late, gives little, stops late, and answers (rolls back at him): that is why the next thing happens.

**Onto a round thing that moves**: hands first, then the feet slip out behind him, then the belly. Landing on it: one foot first, under his hips. Running on it: five or
six steps a second, stride a third of its width, every lean another size; then one second in which he believes he has it, and only then the teeter.

**Hands.** The hand is nearly always 20–45° off the forearm's line. Fingers go in groups with the forefinger apart. A hanging hand has half curled
fingers and its thumb apart. A fist on the hip presses on the cloth. A palm on a round thing lies on its top edge, fingers along the curve, a small dark
contact shade under it. A hand that will fly up opens 0.2 s before it goes, or its fist shows a thumbs up on the way.

**A nod** starts at the chest; the head comes down and the chin meets the chest (`hp` up to 27). **A hold keeps moving**: the body answers the hand, the head
tilts with it, he blinks as he changes pose. **After an effort** he pants (`C.pant`): shut eyes and a shut mouth on his back look lifeless.

**Never**: both hands level beside the ears, or a pose like bowing or prostrating as a joke; a hand, a rope's end or anything else in front of the lap; no
half shut lids or proud smile on a man; a face hidden longer than 0.6 s.

<details><summary>Sources</summary>

Ranges: PMC9218764, table T1; Physio-pedia, "Range of Motion Normative Values"; CDC study of 674 people (stacks.cdc.gov/view/cdc/153156). Wrist in
everyday work: Ryu 1991. Blade and arm: PMC3377910. Wrist and fingers: en.wikipedia.org/wiki/Tenodesis_grasp. Walking: PMC1947956, PMC555760. Toes:
link.springer.com, 1757-1146-6-24. Jumping: PMC6694595. Arm swing and reaching: Lacquaniti and Soechting 1982. "Successive breaking of joints": Art Babbitt in Richard
Williams, *The Animator's Survival Kit*. Most of these pages do not open from the build machine: their numbers were read in search results and
summaries, not in the papers, so the limits are kept a little inside them. Delays and hand angles: our own measuring on official Brawl Stars clips.
</details>

---

## 3. His body in numbers

The picture: x to the right, y **down**, z towards us. He is about 230 units high, the floor is at 216. Standing, his hip joints are at y ≈ 130, waist 112, chest 90,
shoulders 78. i = 0 is his right side, on the **left** of the screen when he faces us; i = 1 his left.

**Channels** (what a pose is made of):

| | |
|---|---|
| Hips | `px` `py` `pz` their place (py above 0 lower), `face` which way he looks (0 at us, above 0 to the picture's right), `list` tilt, `tip` forward |
| Chest | `lean` forward, `side` tilt, `turn` against the hips |
| Head | `hy` turn, `hp` nod (above 0 down), `hr` tilt, `hx` place, `hh` lower on the neck (a boy, whoever has no beard: 6 to 9) |
| Knees | `kn0` `kn1` turned out |
| Arms | made by `put()`. By hand: `ax ay az` upper arm, `el`, `fr`, `wf` `wd` wrist, `sg` shrug, and the fingers `k01…k04`, `sp` `to` `tp` `tk` |

**The sign rule, the most common mistake:** `list` and `side` above 0 lower the **right side of the picture**. Weight on the screen-left leg: `px` below 0,
`list` above 0, `side` below 0. On the screen-right leg: all three the other way.

**A hand at a place.** Never write arm angles by hand. Say where the wrist is, where the elbow points, what the palm looks at, where the fingers go:
```ts
put(C, 0, { at: [-90, -34, 16], elbow: [-0.6, 1, -0.1], palm: [0.1, 0, 1], fingers: [-0.4, -1, 0.1], grip: 'open' })
```
`at` counts from his chest's joint (`on: 'ribs'`, the default), his hips' (`'hips'`: a hand on the hip) or the picture (`'world'`: a hand on a thing). Directions are his own
(x to his left, y down, z forward), for `world` the picture's. `C` is the pose the body has at that moment: the same `at` with another `lean` is another arm. In
`plain.ts` `R(trunk, hand0, hand1)` does both hands; keep it. `grip`: `ease` hanging, `open`, `soft`, `half`, `fist`, `thumb`, `point`, `hip`, `shut`, or eight numbers.

**A hand that stays on something** while he moves: the constructor's second argument, `(t) => [hold0, hold1]`, with `hold0: 1` in the pose; its place may move with `t`.
**A foot in the air or on a thing**: `kick(C, i, { at, toes, sole })` in the pose, and in the scene `...freed(t, dt, pose)`, which sets its place while the floor still has it; `ok0: 0` gives it back.

**Size.** `new Body3(plan, holds, swing, 0.82)` for a boy or a girl, `0.94` for a woman: all below the head is smaller, the plan and the poses stay in the grown man's numbers. A smaller
body with the same head has a shorter reach to its face: look at hands near the head again.

---

## 4. The parts

A costume is a few **lumps** (what has one outline), each made of **hulls** (a skin stretched round solids), made of **eggs** and **balls** on bones. They are solid: he can
turn, bend and lie down, and the outline, the shade and the lit edge follow. The bones: `hips hem belly ribs`, and for each side i: `sh ua fa wr pa` (shoulder, upper arm,
forearm, wrist, palm), `ta tb` (thumb), `th sn ft tt` (thigh, shin, foot, toes), written `sh0`, `th1`; the fingers `fi00`…`fi03` and `fj00`…`fj03` (side, then finger from the forefinger). A place on a bone counts from its joint: y along
the bone, z its front.

```ts
const c = new Clay(F, PAINT);                                   // PAINT: { shirt: { c, shade, hi, ink }, … }
const ribs = c.egg('ribs', [0, -2, 0], [37, 25, 27]);           // bone, where on it, half wide / high / deep
const top = c.lump('top', [c.hull('shirt', ribs, belly)], { a: 0.17 });   // a: how broad the shade is
```

| Of a lump | |
|---|---|
| `a` | how broad its shade is: 0.15 plain, 0.27 a large cloth; the shade is a third of him, not a thin band |
| `z` | counts as so much nearer (below 0 farther) when two parts are sorted: the first thing to try when one part lies over the wrong one |
| `ink` | its line's thickness, 0 none (a neck inside a collar) |
| `wall: true` | the shirt: a knee in front of it keeps its whole line |
| `round` / `behind` | it goes round these lumps (a skirt round both legs) / behind them (the back half of a belt) |
| `against: { of, out }` | it lies against lump `of`: before it while its side `out` looks at us |

| Of a hull | |
|---|---|
| `mark: { out }` | paint on the lump (a fold, a pocket, a stripe): seen only while the side `out` looks at us; `by`: a param says how strong; `grows`: it comes by growing thicker |
| `bridge` | no line between it and what it grows out of |

Two lumps that run into one another (shirt and sleeve, seat and thigh) share a joint: `const s0 = c.joint()`, given to the ball of the one and `at: s0` of the other.

**Ready made** (`kit/bodyArt.ts`):

| Part | What | Seen in |
|---|---|---|
| `arm(c, i, { skin, fine, sleeve, inside, cuff?, body, at })` | bare arm out of a short sleeve, with the hand | plain, diver |
| `longArm(c, i, { skin, fine, cloth, inside, fold, cuff?, body, at, wide? })` | long sleeve to the wrist, its creases come as it bends; `wide` 9.6 close, 15 a gown's | plainWoman |
| `leg(c, i, { cloth, skin, shoe, sole, under, fold, tab?, hips, at })` | trouser leg, ankle, shoe | plain |
| `rolledLeg(c, i, {…, wet?, weave? })` | wide trouser rolled to the knee, bare calf and foot | diver |
| `robe(c, { cloth, edge, fold?, long, wide, deep })` | one loose cloth round both legs, which push it from inside; its edge follows late. After both `leg`s. `long: 68` = to his ankles. Never lifted, never tight | plainWoman |
| `tail3(c, chain, tone, r)` | tail, ear, plait, round from every side, along a chain | below |
| `rope3(c, …)` | rope round the waist with a knot and hanging ends, tied at his **side** | diver |
| `shirtFolds(c, tone, ribs, belly)` | two folds where he bends, one under a lifted arm; add them to the shirt's hulls | plain |
| `SKINS`, `fine(skin, ink)` | the skin's paint, and the same with a lighter line for between fingers | plain |

**A tail and ears** (tried on a test figure walking, crouching and jumping):
```ts
chains: (F) => ({
  tail: { on: 'hips', s: { pts: [[0, 6, -20], [0, 14, -36], [0, 18, -52], [0, 14, -68], [0, 4, -82]], firm: [26, 15], keep: 0.6, most: 0.3 } },
  ear0: { on: 'head', s: { pts: F.inHead([-46, -76, -16], [-58, -92, -18], [-68, -108, -20], [-74, -122, -20]), firm: [36, 24], keep: 0.32, most: 0.35 } },
}),
// in body(), after the trunk:
tail3(c, 'tail', (link) => (link > 2 ? 'tuft' : 'fur'), [8, 7, 9, 4]);      // one number FEWER than its points
tail3(c, 'ear0', 'fur', [12, 13, 7]);
```
Points count from that bone's joint (x to his left, y down, z before him); round his side, never between his legs. This short one hides behind him from
the front: to be seen all the way a tail needs about ten points and comes out beside him. Ears stand on a `Hood`'s shell; on his bare head they float. They swing by themselves; give them a will in `play.will`.

**The head** is today's picture of him, never changed (his face, eyes, beard and proportions are the owner's). It is a piece between the two halves of the body:
```ts
return [...k.floor({ rx: 62, op: 0.1, foot: 28 }), c.form('body', { ...neck, to: NEAR, only }), HEAD, c.form('near', { ...neck, from: NEAR, only })];
head: (f, v) => [{ name: 'face', svg: (q) => bareFace(f, v, q), deep: nodDeep(v), on: 'head', cell: 6 }],   // bare; nodDeep: he can nod
head: (f, v) => HOOD.pieces(f, v),                                                                           // a hood or a scarf round it (Hood, Lathe)
```
Copy those lines whole: they decide for each drawing whether a hand is before his face or behind his head. **A woman's scarf**: a close `Hood` round her head and, as solids on
`ribs`, what covers her neck and lies on her shoulders (`plainWoman.ts`), so hair and neck are always covered and her arms are free. The figure's own scarf hangs to the waist and
hides them. **A suit's hood** ends in a collar of its own on `ribs`, or the shirt shows a step under it.

**What hangs or flies**: `Dangle` (`kit/dangle.ts`: laces, rope ends, a tassel: they hang by weight and lie on what you name in `round`), `Dust` (`kit/dust.ts`: flat sand clouds at a push, a slip, a
landing: `new Dust('dust', [{ at, x, y: 212, wide, size }])`), a chain for anything with a will. Each has `own()` for the costume's `own` and `step(q)` for `play.own`; Dust also `behind()` and `before()`.
A thing he plays with is a piece on a bone of its own, moved in `play.own` with `q.P.name = mat(turn, place)`.

**Drawing it:**
- The upper arm grows out of the sleeve's opening, dark inside, a thin cuff; never a ball in a tube. A narrow upper arm, a large forearm and hand.
- A forearm that points at us is a stub: turn the arm until its length shows.
- One line round the whole hand, a thin lighter one between the fingers.
- One leg straight and one bent, shoes turned out two different ways.
- Cloth, few and large: a fold is a broad wedge in the cloth's shade with one thin dark edge, starting where the cloth is held or in the outline, running out to nothing. A
  stroke that floats on the cloth reads as a scratch.
- Two feet's shades never lie on each other.
- `n` (points round a hull) is only a ceiling, the kit takes as many as the size asks for. A `form` holds at most 65,535 points.

---

## 5. The scene

```ts
const body = new Body3(PLAN, holds?, swing?, small?);
export const mine: Costume = { id: 'mine', who, stance: STANCE, heads: [-32, 0], swaps: [-16], solid: true, real: body, own: Body3.own, body, head,
  play: { open, loop, base: { ...Body3.base({ face: -14 }), ...REST }, beats, breaths: 3, lag: LAG, faces, mood, own: (n) => body.step(n) },
  poses, film: { bg: 'FBE3A6', at: [0, 66], high: 380 } };
```

**The plan says where his feet are; the beats say what the rest does.** The hips go no higher than his legs let them; heels lift and knees bend by themselves.

| In the plan | |
|---|---|
| `feet` | at the start: `[x, z, yaw]` for his right, his left |
| `steps: [{ i, up, down, x, z, yaw, high, roll, push }]` | that foot leaves the floor at `up` and is down at `down`. `roll` below 0: lands on its heel. `push`: how long before `up` its heel lifts. `slide: true`: it slips |
| `hops: [{ at, down, deep, air, high, tuck, land, first, spring }]` | goes down from `at` for `down` s by `deep`, is `air` s in the air, `high` up; `first`: the foot that lands first. `spring` 1.3 at once, 2 an even push for a high jump. `rise`: he lands so much higher |
| `tips: [{ i, from, to, by }]` | a foot that only balances: its heel up |
| `over: (t, i, foot) => foot` | it stands on something else than the floor |
| `stroll({ at, each, stride, way, steps, end, face })` | a whole walk ending on the feet you give; use its `feet`, `steps`, `done` and `hips(t)` as in `plain.ts` |
| `hopTimes(HOP)` | `off`, `on`, `low`: when he leaves, lands and has taken it up. Hang the beats on these, never on numbers typed in |

A step from a hop's `off` to its `on` moves that foot in the air.

**Timing** that held up: a pose is held 0.5 to 1.8 s; a change 0.2 to 0.45 s, `feel: 'soft'`, an arrival `'pop'`; a jump 0.34 s down, 0.38 s up in the air; a walk 0.42 s a step. A
change shorter than 0.2 s is what jerks. `armsOf(pose)`, `trunkOf(pose)` and `without(pose, 'py')` split a pose, so its parts can start apart: in a jump or a fall the arms 0.1 s before the trunk, in
a step the weight before the foot.

**A beat on `py` or `px` during a hop** fights the hop: use `without(pose, 'py')` or leave them out. **A move of the hips after a step** belongs after its foot is down.

**The camera** (`film.cam: (t) => ({ zoom, about })`) steps back when he lies down; everything stays in the picture, also what rolls away.

---

## 6. The check

`joints ID` reads every joint at 60 drawings a second through the opening and one round. It prints "nothing fails" or the failures first, each with its moments. **Never raise a limit**; when a film
went over them the film was wrong each time.

| It says | Usual cause | What helps |
|---|---|---|
| `knee0 goes past…`, `hip…`, `ankle…` | the hips too low or too far from that foot | move the foot nearer, `py` less, heel up (`tips`), turn the knee out (`kn0`) |
| `elbow…`, `wrist0 goes past…` | the hand asked for where this arm cannot hold it | another `elbow` direction first, then `fingers`, then `at` |
| `hip0 jerks (may 4)` | the hips asked higher than the legs reach; a push too short; the weight comes back too fast | lower `py` 3, longer `in`, `spring: 2`, put the weight over first |
| `knee0 jerks (may 14)` | the leg locks straight and snaps loose; the foot travels too far too fast | hips 3 lower, longer step, shorter stride |
| `ankle0 jerks (may 9)` | the heel comes up at once | `push` earlier, `tips` over a longer time |
| `shoulder0 jerks (may 5)` | chest and hips turn round in the same drawing | `lean`/`side`/`turn` in a beat of their own, 0.05 s later |
| `elbow0 (may 9)`, `palm0 jerks (may 16)` | a change under 0.2 s; two beats for one arm crossing; the arm turning over on its way | `in` 0.26 or more; one beat for one arm at a time; a pose in between |
| `foot0 slides` | a pose moves a foot that belongs to the floor | a `step`, or `slide: true` when he really slips |
| `leaves the floor … not its toes` | no push | `push: 0.1` |
| `comes down … on its…` | walking it is the heel (`roll` below 0), out of a jump the ball | the step's `roll` |
| `hand0 moves together with its arm` | no delay | `lag: LAG` |
| `his weight is beside his feet` | wrong sign of `list`, or the hips never went over | the sign rule (3); `px` over the foot first |
| `he hangs in the air` | something holds `py` up during the hop | take `py` out of those beats |
| `from … its length changes`, `leg0 is stretched`, `knee0 bends backwards` | a held hand or a free foot out of reach | bring the place nearer, or the body to it |

A jerk is how much the speeding up of a place changes from one drawing to the next (units a sixtieth of a second, three differences). No still shows it; the eye feels it.
`joints ID 5.2-5.9` prints the places drawing by drawing: the one that skips is the cause.

`check ID` fails a loop that does not join, a hand that stays before the lap, a piece cut by its sheet; and lists as LOOK what you must look at yourself: a hand passing the
lap, weight beside the feet, a head that goes too fast, the edges of the picture, the points.

**What neither of them sees**, so you must:
- whether he reads as alive, whether the outline is clear, whether the joke works;
- a hand going through the body or hidden behind the beard;
- jerks of the head, of cloth, tails and ropes (only a head faster than 26 units in a 30th is listed);
- anything about the drawing.

Nobody here can watch a film play. Say so: "judged from frames and measurements", never "watched at full speed". (`measure` was made for the older bodies and does not read this one's hips and feet.)

---

## 7. The scores

After each film, honestly, 10 = the official clip beside it. Write what is weakest and why. Example, the pearl diver's second film:

| | | |
|---|---|---|
| Story in the black shapes | is each position clear without colour? | 8.5 |
| Weight | does the ground carry him, over the right foot? | 8.5 |
| Shoulders, elbows, hips | corner at the elbow, hips against shoulders | 8.5 |
| Knees, wrists | give, trail, never locked | 8 |
| Ankles, feet | heel, ball, toes; no sliding | 8 |
| Hands | off the forearm's line, fingers in groups, on things not near them | 8 |
| Order | middle first, hand last, cloth after | 8 |
| Take-off, landing, falling, getting up | | 8 to 8.5 |
| The thing he plays with | does it answer, has it weight? | 8.5 |
| Running, walking | | 7.5 (short legs under a long shirt) |
| Face and acting | a new face with every pose, eyes first | 8 |
| Drawing | line, shade, folds, no torn edge at 5 times | 7.5 (dark line round the body, none round the face) |

Under 8: fix it, or name why this body cannot do it yet. Then the thread's lead looks, not the owner.

---

## 8. Not proven yet

- The tail, the ears, the hood, the dress, the scarf, long sleeves and the smaller bodies were looked at in stills of a test figure (walk, wave, crouch, jump; the dress and the woman's
  size also passed `joints`). No finished film has them. The first one to use one looks at it at 5 times in every pose.
- Kneeling, sitting on a seat, two people touching, an animal's own legs: not built on this body. Say so before the story needs it; the older costumes did them the old way (recipe 17 and 18).
- The face has no dark line round it, the body has one. The owner said yes to a line (26 Dec); in the drawing he picked (section 9) one line goes round all of him.
- Running is the weakest movement: short legs. Keep runs under two seconds or give them a reason (a ball, a slope).
- The old drawing is too heavy for a phone (38,000 points for the plain man, 80,000 for the diver). The one in section 9 is light; nothing new is made in the old one.

---

## 9. The bold look, retired

> **Retired on 26 Dec 2026.** Owner: "the new one is like too much detail... it's not the way that I want it". Make nothing new with it; the bar is [costume-bar.md](costume-bar.md). The code stays.
> Still right in it: no head is squashed or stretched, and what it says about weight on a phone.

26 Dec, the owner on the pearl diver's film: the movement is alive, the drawing is not yet; mix Duolingo's style with Brawl Stars'. He picked **A** (the man's own face, stronger), and asked for
it to be as light as Duolingo and to look like one body, "not a bunch of shapes on top of each other". The pearl diver is done in it (`world/pearldiver5*`). On his film: "His head
squashes like it's rubber man"; so no head is squashed or stretched any more. Then: "update the drawing engine and see if you can upgrade the rest of the customs drawings homogeneously". Four others are drawn in it as stills
(`suits/kurdishWoman5`, `suits/kurdishBoy5`, `suits/lion5`, `world/malay5`); films of them wait for his word. Nothing here is in the app. Our own design: what follows is how each of them works, never a pose or a shape to copy.

| | Duolingo's people | Brawl Stars' people | Ours |
|---|---|---|---|
| Outline | none | one thick dark line round the whole figure, heavier below, none inside | the same: 3.2 units, INK `#2B1230` |
| Inside | flat blocks that touch | parts told apart by light | a darker edge of the part's own colour, and the shade it throws on what lies under it |
| Shade | one darker flat shape | light to a rich shade, a bright edge above | one clean shade to the right and below, a light along the upper edge, a little depth |
| Proportions | big head and trunk, tiny legs | head almost half of him, limbs thin at the root and wide at the end | his own bones; hands 1.34 and feet 1.22 times as large (B: 1.5 and 1.34) |
| Eyes | white ovals, a dark pupil, one light; the lid gives the attitude | the same, larger, a thick upper lid, brows like blocks pressing on them | A: his own eyes with one strong upper lid; B: ovals and a plain pupil |
| Mouth | small, or one large shape | takes the whole face | wide open or teeth on teeth; the beard goes down with the jaw |
| Cloth | flat, one belt or zip | two or three large folds, thick hems | thick rolled hems, one fat rope, pleats only at the rope |

What made today's drawing feel dead: head and body in two styles; a black beard with a small mouth on it that did not answer it; the face kept its shape whatever he felt; hands and
feet too small for what they do; many thin lines that say nothing at the size of a phone.

- **Tools**: `kit/bold.ts` (parts as hulls of eggs and round limbs, the same things as `rig/form.ts`; their edge, shade, thrown shade; one outline round all), `kit/boldHead.ts` (a bearded
  man's head: a `Mood` moves brows, lids, cheeks, mouth and jaw; `plain` is version B), `kit/boldPose.ts` (`armTo`, `legTo`: a hand or foot put in its place with
  the bones as long as they are), `kit/pearldiverBold.ts` (the diver in three moments), `bench/bold.html` to look at one.
- **A still needs a clearer pose than a frame of a film.** Two of the three film moments were unreadable as stills (a hand behind a thigh, a foot seen from the front). Every hand and foot is
  seen by itself against the ground; a foot from the side or on its heel, never as a stump; a fist from the front with its fingers.
- **Hair and beard are one shape** from the cap to the chin. Two pieces leave slivers at the ear when the head turns.
- **A rope or belt is a round limb along the part of the waist that is seen**, not a hull of two rings (that becomes a disc when he leans).
- **Look at 1000 px, at 130 px and at 55 px.** At 55 px only the teeth, the brows, the eyes and the hands are left: they have to tell it alone.

### How it moves (`rig/cel.ts`)

A shape is one closed line of points. From that line alone come its colour, its shade, its light, its line and the shade it throws. No pictures, nothing cut out, four strokes of the brush a
moment however many shapes there are.

1. **The scene** (`world/pearldiver5.ts`): moves and foot plan as in sections 1 to 6, checked with `joints` and `check`.
2. **The face** (`pearldiver5Face.ts` on `kit/celFace.ts`): a feeling is a set of numbers (brows, lids, eyes, cheeks, jaw, lips). The eyes go first, brows and lids a drawing later, mouth
   and jaw last, each a little too far and back.
3. **The drawing** (`pearldiver5Art.ts` on `kit/celBody.ts`, `celHead.ts`, `celScene.ts`): body, head, clothes, pearl, shades, dust, drops.
4. **The small file**: `node scripts/cel-track.mjs pearldiver5` writes `pearldiver5.track` (bones and face, sixty a second). **Again after every change of moves or face**, or the film shows
   the old ones.
5. **The film**: `node scripts/cel-film.mjs OUT.mp4 2`, or `OUT.jpg 1.65,3.3` for moments side by side. Every picture is the one the player draws from the small file.
6. **The player** (`rig/celplay.ts`): he is worked out on a thread of his own, moments ahead; the page only hands over what was laid and the graphics chip puts every corner between two moments.

**One body**
- One line round all of him. A shape's own line shows only where it lies on another part of him.
- Where a part grows out of another its edge fades to nothing (`Ring.w` 0): no line, shade or light at a shoulder, an elbow, a wrist or an ankle. The joint is a crease, not a cut.
- An arm, its hand and its fingers are lit as one (`Style.lit`), so the light runs over the joints.
- Cloth goes round the limb: a sleeve and a trouser leg are hulls on the limb's bones with a thick hem, and they throw a shade on the skin under them.
- Joins open in the bent, stretched and lying poses. Look there first, at 1080 px, before anything is called done.

**Lessons**
- Every shape keeps its number of points; what is not there now is `none(n)` with the same number, or `Layout` throws.
- `brief: true` only for dust and drops: they are hidden while they jump from one place to the next. Without that rule the pearl itself vanished for a moment when it moved fast.
- A wrist comes 0.05 s after its arm (`thrown` in `pearldiver5.ts`), or `joints` says the hand moves together with its arm.
- Pushing with the back, both feet stand in front of him. With one tucked under him its heel read as a bare knee and a stump.
- No two hands beside the head and no two arms up alike: one high, one low.

**Weight** (26 Dec, a phone's size in Chromium, the page slowed down; no graphics chip in this machine). One moment takes 1.2 to 1.4 ms on one core, on the thread of its own.

| | Old way | Now |
|---|---|---|
| Download with the player | 1.3 MB | about 66 KB (film 48, his drawing and the player 18) |
| Memory in use | 16 MB of pictures | about 5 MB, no pictures |

| Slowed down | The page's work a picture (median / 95 % under / most) | Pictures late | Moments worked out a second |
|---|---|---|---|
| no | 0.3 / 0.4 / 1.5 ms | 0 of 301 | 60 |
| 6 times | 0.6 to 0.8 / 2.4 / 6.7 ms | 0 to 6 of 300 | 30 |
| 12 times | 0.2 / 5.4 / 9.9 ms | **57 to 91 of 270** | 20 |

At 12 times and a small figure 4 of 297 are late, so the late ones most likely come from this machine painting without a graphics chip. That has to be seen on a phone.

**Not there yet**: players for Android and the iPhone, a real phone, films of anyone but the pearl diver.

### The next costume in it

A still first: one pose, the whole costume, beside the others. Only when it stands on the sheet as one of the family does it get a film (sections 1 to 6, then "How it moves").

1. **Copy the nearest file**: a woman in long clothes `suits/kurdishWoman5.ts`, a child `suits/kurdishBoy5.ts`, a man without a beard `world/malay5.ts`, an animal suit `suits/lion5.ts`, a
   man with a beard `world/pearldiver5Art.ts`. The new file is `{suits,animals,nature,world}/{id}5.ts` next to the old one, which stays. It exports `still`; nothing shared has to be touched.
2. **The pose** by places (`kit/pose3.ts`): `at(pose, right hand, left hand)`, `legs` for a foot with a place of its own, `strides` for legs in the air. The body and its limits
   (`kit/body3.ts`) do the rest; `small` 0.94 for a woman, 0.82 for a child.
3. **The clothes** (`kit/celWear.ts`), from behind to in front: tail or scarf, seat, the far arm, legs and shoes, gown, neck and trunk, belt, collar and buttons, the near arm, the head. An arm that
   lies before the head is drawn after it.
4. **Look**: `node scripts/cel-sheet.mjs OUT.jpg lion` large, then `lion,malay,...` with all of the family. At 1000 px, at 130 px, and as a black shape.

**The heads** (`HeadMake` in `kit/celHead.ts`). Eyes, brows, nose and mouth stand in the same places for all of them, at the same size: that makes them one family.

| Kind | For | Of its own |
|---|---|---|
| `BEARDED` | men | the beard and the hair are one shape; its tip alone swings after him |
| `SHAVEN` | men without a beard | a short round jaw and cheek in the turned face, sideburns before the ears (`side`), a small shade under the lip |
| `CHILD` | boys and girls | rounder, a short chin, lower and larger eyes |
| `SCARFED` | women, and every hood of an animal | cloth all round with an opening (`hole`), no ears and no hair |

What he wears on his head goes in three hooks: `behind` (mane, ends of a cloth), `wear` (over his eyes, under his brows), `over`. `edge` is where it throws its shade on his brow.

**The clothes**

| Part | What it is |
|---|---|
| `sleeve`, `trouser` | cloth round a limb with its cuff; the widths say whether it is tight or wide |
| `shoe`, `paw`, bare feet (`CelBody`) | a foot in leather (`trim`: a seam over the toes, `strap`: a band over the instep), a paw with three toes, his own |
| `torso`, `neck`, `Round` | the trunk; `Round.at(degrees, height)` is a place on it that goes round with him: buttons, pockets, a sash's flowers |
| `girdle`, `hoop`, `panel`, `fold` | a belt, a thin edge, a piece of cloth on the trunk (a vest), one fold |
| `gown` | long cloth from the waist: `hem` with its middle, width and wind; `strip` a band along it, `fold`, `at` a place for a pattern |
| `Wound` | a single roll round a head (a headband, a rolled scarf): `roll`, `stripe`, `gem` |
| `Winding` (`Turban`) | a turban: ONE shape, its folds are seams that run into each other on it: `draw`, `folds`, `stripe`, `gem`, `at` (where a loose end hangs) |
| `flower`, `lock` | a flower; a lock of a mane, the end of a cloth, a leaf, a spine |

**Rules**
- **A head is a solid thing.** It turns, nods and rolls. Brows, lids, cheeks, jaw and lips tell what he feels; the tip of the beard and a cap follow a little late. Weight comes from ankles,
  knees, hips and spine.
- **The numbers of the family**: line 3, INK `#2B1230`, hands 1.34, feet 1.22, the head the same size for all, light from above and to the left. None of them is changed for one costume.
- **Two legs that can be told apart**: background between them, or one far enough behind to lie in shade (`behind('leg', i)`).
- **Three large shapes a costume**, one of them its own: the lion's mane, the boy's turban, the girl's flowers. Small pattern only on hems and belts.
- **A thing on his head follows the head**, so it is made of places on it (`h.worn`, `h.lump`), never of places in the picture.
- **Every part has a name of its own**, or two of them share their points and `Layout` throws.

**Lessons of the first four**
- A ribbon whose middle line has places close together in a tight bend tears its shade: `Wound.roll` and `through` lay them in even steps. Never write a round thing as many short pieces by hand.
- Rolls laid on each other read as sausages: a turban of more than one turn is a `Winding`, one outline with seams that meet, never several `Wound`.
- A head set straight on the shirt looks stuck on: lift it along the ribs until a hand's breadth of neck shows.
- A band over a foot starts at its upper outline and ends at the sole; stopped short of either it reads as a patch.
- A band across a head with cut ends has hard corners. Cloth that goes round ends round (`ribbon(…, 6)`).
- Thin cuffs as hulls become discs: `hoop`.
- A tail's tuft of many locks read as a tulip: one drop with two folds in it.
- A paw or a hand that is lifted before a mane is nearer to us than the head, and drawn after it.
- A thumb that points straight at us is a ball on his wrist. The hand lays it along itself then; still, turn the wrist so it shows.
- A child's arm does not reach over his head. Let him hold his balance, not his hat.
- Two stripes on a short roll grow together at its ends: one.

**What the others need** (26 Dec, by eye from their old drawings; the stories stay as they are)

| | Costumes | What is missing |
|---|---|---|
| Can start | Kurdish man, Kurdish girl, Uyghur woman, Somali woman, astronomer, camel, cat, fennec, elephant, oryx | nothing shared: trunk, horns, big ears and a hump are eggs and ribbons in their own file |
| One new part each | falconer (the falcon), Amazigh man (a cape), Kashmiri man (a robe with sleeves as wide as a bag), horse (a mane that falls, a horse's head over his), sheep (wool), hedgehog (rows of spines), turtle (a shell), night blanket (one huge cloth over her), date palm (fronds) | that part, made once in its own file |
| Another design first | honeycomb, olive tree, rain cloud | the suit is a box, a stump, a ball: no hips, no knees, so the body cannot act. The idea belongs on the hood and in the hands, over a suit with arms and legs |
| Better dropped | pomegranate, cactus | the same, and nothing is left of the idea once it becomes a suit with legs |
