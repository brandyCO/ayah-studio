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
adb install new/ayah-studio.apk 2>&1 | tail -1
adb logcat -c
adb shell am start -n $P/.AppActivity | tail -1; sleep 30
adb exec-out screencap -p > s1.png
tap "already have an account"; sleep 6; adb exec-out screencap -p > s2.png
tap "Google"; sleep 25; adb exec-out screencap -p > s3.png
tap "Cancel"; sleep 10; adb exec-out screencap -p > s4.png
echo "== pid"; adb shell pidof $P
echo "== log"; adb logcat -d | grep -iE "renderer|render process|AyahStudio|FATAL|crash|tombstone|SIGSEGV|SIGABRT|signal [0-9]|Abort message|OutOfMemory|lowmemory|chromium.*(Uncaught|Error|CHECK)" | grep -v "Kill-switch" | tail -80
echo "== console"; adb logcat -d -s Capacitor/Console:* Capacitor:* | tail -50
