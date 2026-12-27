#!/bin/bash
# The app in Chrome on a running Android emulator; a foldable is folded for the last third.
N=$1; mkdir -p "shots/$N"; (cd www && exec python3 -m http.server 8123 >/dev/null 2>&1) & SRV=$!
adb reverse tcp:8123 tcp:8123; adb shell wm size; adb shell wm density
adb shell settings put global hide_error_dialogs 1
adb shell pm grant com.android.chrome android.permission.POST_NOTIFICATIONS
adb shell 'echo "chrome --disable-fre --no-first-run --no-default-browser-check --disable-features=NotificationPermissionVariant" > /data/local/tmp/chrome-command-line'
adb shell am set-debug-app --persistent com.android.chrome
adb shell am start -a android.intent.action.VIEW -d "http://localhost:8123/index.html" com.android.chrome
shot(){ local k=0; for D in $(adb shell dumpsys SurfaceFlinger --display-id | grep -oE '^Display [0-9]+' | cut -d' ' -f2); do k=$((k+1)); adb exec-out screencap -p -d "$D" > "shots/$N/$1-$k.png"; done; }
for i in $(seq -w 1 60); do
  sleep 3
  if [ "$i" = 04 ] || [ "$i" = 07 ]; then adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; B=$(adb shell cat /sdcard/u.xml | grep -oE 'text="(No thanks|Wait)"[^>]*bounds="[^"]*"' | head -1 | grep -oE '[0-9]+' | tail -4 | tr '\n' ' '); set -- $B; [ -n "$4" ] && adb shell input tap $((($1+$3)/2)) $((($2+$4)/2)); fi
  [ "$N" = katlanan ] && [ "$i" = 38 ] && adb shell cmd device_state state 0
  shot "$i"
done
python3 scripts/device-lab/emit.py "shots/$N" "$N"; kill $SRV; true
