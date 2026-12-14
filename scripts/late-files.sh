#!/usr/bin/env bash
# Lighter app installs (owner decision 2026-11-30; src/data/lateFiles.ts): what the app builds leave out of DIST and
# download after the install. Build with VITE_LATE_FILES=1 so the app knows.
#   late-files.sh DIST          leave out the aligned word times, the hadith pages, the translations other than
#                               English (data/tr/) and the hadith lists other than English and Arabic
#   late-files.sh DIST fonts    and mushaf page fonts 4–604 (APK, iPhone; the Play bundle moves them into its
#                               asset pack instead: font-pack.sh)
set -euo pipefail
dist=$1
before=$(du -sm "$dist" | cut -f1)
rm -rf "$dist"/data/words "$dist"/data/hadith/*/ "$dist"/data/tr/*.json
# Topic courses' unit files come when the learner reaches them (src/data/courses.ts); maps and the index stay. Arabic
# and English stay in the app (~11 MB), so every unit opens offline and on the first try (another language falls back
# to English, marked, until its file is downloaded).
for d in "$dist"/data/courses/*/*/; do
  case $(basename "$d") in en|ar) ;; voice) ;; *) rm -rf "$d" ;; esac
done
# Voice A: the first units' clips (Arba'in hadiths 1-3 and the chat friends) stay in the app, so the first lessons
# speak offline on the first try; later hadiths come from the files host as they are reached (src/data/courseVoice.ts)
for d in "$dist"/data/courses/*/voice/*/; do
  case $(basename "$d") in 66511|4563|66512|chat) ;; *) rm -rf "$d" ;; esac
done
for f in "$dist"/data/hadith/*.json; do
  case $(basename "$f") in en.json|ar.json|index.json) ;; *) rm -f "$f" ;; esac
done
if [ "${2:-}" = fonts ]; then
  for f in "$dist"/fonts/qcf-v2/p*.woff2; do
    p=$(basename "$f" .woff2); p=${p#p}
    if [ "$p" -gt 3 ]; then rm -f "$f"; fi
  done
  left=$(ls "$dist"/fonts/qcf-v2/p*.woff2 | wc -l | tr -d " ")
  [ "$left" = 3 ] || { echo "::error::Expected 3 mushaf page fonts left in the app, found $left."; exit 1; }
fi
[ -f "$dist/data/hadith/en.json" ] && [ -f "$dist/data/hadith/ar.json" ] && [ -f "$dist/data/en-sahih.json" ] \
  && [ -f "$dist/fonts/UthmanicHafs.woff2" ] || { echo "::error::A file the app needs offline is missing."; exit 1; }
echo "Left for after the install: $((before - $(du -sm "$dist" | cut -f1))) MB; the app's files are now $(du -sm "$dist" | cut -f1) MB"
