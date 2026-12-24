# Studio parity check (native Android drawing vs the web reel)

Draws reel frames with the phone's own Studio renderer (`StudioRender`, the native export's drawing) on the JVM
with Robolectric's real Skia, and puts them beside the web engine's frames of the same project.

1. `npm run dev -- --port 5199` (the bench page `bench/fxvideo.html`).
2. `node web.cjs case1 "fx=rise&bg=photo:2605867,photo:2100387&tr=crossfade&grade=warm" 0.5,3.5,5` — web frames,
   the reel spec and the background files (bench params: fx, mode, bg (comma list), sm, tr, grade, scrim, gap,
   size, font, hl, kb, look).
3. `./sync.sh && mvn -q test -Dandroid.all=PATH/android-all-14.jar -Dstudio.hw=true -Dstudio.case=$PWD/case1 -Dstudio.times=0.5,3.5,5`
   (`studio.hw`: a hardware canvas, as the export draws, needed for blurs). android-all: `org.robolectric:android-all:14-robolectric-10818077`.
4. `python3 cmp.py case1 0.5,3.5,5` — PSNR per frame and `case1/cmp.jpg` (web on top, phone below).

`src/test/java/androidx/test/...` are stubs of the androidx.test classes Robolectric looks up (Google's Maven is not
reachable from the cloud build container). Fonts the container lacks (Noto Serif, Roboto) differ from a phone.
