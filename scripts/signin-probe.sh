#!/bin/bash
# Temporary: tap through the first screen to Google sign-in on an emulator and watch for a renderer crash.
P=com.brandyco.ayahstudio
tap() { # tap the first node whose text or content-desc contains $1
  adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1; adb shell cat /sdcard/ui.xml > ui.xml
  b=$(python3 - "$1" <<'PY'
import re,sys
x=open('ui.xml',encoding='utf-8',errors='ignore').read()
for m in re.finditer(r'<node [^>]*>', x):
  n=m.group(0)
  t=re.search(r'text="([^"]*)"',n).group(1)+' '+re.search(r'content-desc="([^"]*)"',n).group(1)
  if sys.argv[1].lower() in t.lower():
    a=list(map(int,re.findall(r'\d+',re.search(r'bounds="([^"]*)"',n).group(1))))
    print((a[0]+a[2])//2,(a[1]+a[3])//2); break
PY
)
  echo "tap '$1' at: ${b:-NOT FOUND}"; [ -n "$b" ] && adb shell input tap $b
  [ -z "$b" ] && grep -o 'text="[^"]\+"' ui.xml | head -40
}
waitfor() { for i in $(seq 1 20); do adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1; adb shell cat /sdcard/ui.xml | grep -qi "$1" && return 0; sleep 3; done; return 1; }
alive() { adb shell pidof $P >/dev/null && echo "alive pid $(adb shell pidof $P)" || echo "APP GONE"; }
gone() { adb logcat -d | grep -ciE "renderer gone|render process gone|crashed=true" ; }
adb install new/ayah-studio.apk 2>&1 | tail -1
adb logcat -c
adb shell am start -n $P/.AppActivity | tail -1
waitfor "already have an account" && echo "first screen up"; sleep 5
adb exec-out screencap -p > s1.png
echo "== background / trim / resume cycles"
for i in $(seq 1 12); do
  adb shell input keyevent KEYCODE_HOME; sleep 2
  case $((i % 3)) in 0) lvl=COMPLETE;; 1) lvl=BACKGROUND;; 2) lvl=RUNNING_CRITICAL;; esac
  adb shell am send-trim-memory $P $lvl >/dev/null 2>&1; sleep 2
  adb shell am start -n $P/.AppActivity >/dev/null; sleep 4
  echo "cycle $i trim=$lvl $(alive) renderer-gone-lines=$(gone)"
done
adb exec-out screencap -p > s2.png
echo "== sign in"
tap "already have an account"; sleep 6; adb exec-out screencap -p > s3.png
tap "Google"; sleep 20; adb exec-out screencap -p > s4.png
adb shell input keyevent KEYCODE_BACK; sleep 8; adb exec-out screencap -p > s5.png
echo "after sign-in sheet: $(alive) renderer-gone-lines=$(gone)"
echo "== log"; adb logcat -d | grep -iE "renderer|render process|AyahStudio|FATAL|tombstone|SIGSEGV|SIGABRT|Abort message|OutOfMemory|chromium.*(Uncaught|CHECK)" | grep -v "Kill-switch" | tail -60
echo "== console"; adb logcat -d -s Capacitor/Console:* | tail -40
