#!/usr/bin/env bash
# Installs the debug APK on the emulator and grabs every main screen with its console (scripts/screen-check.mjs).
APK=$1; OUT=$2
mkdir -p "$OUT"
adb wait-for-device
adb shell wm size 1080x2400
adb shell wm density 480
adb install -r "$APK"
adb shell settings put global hide_error_dialogs 1
sleep 40
node scripts/screen-check.mjs "$OUT"
exit 0
