#!/bin/bash
# The app in Chrome on a running Android emulator; a foldable is folded half-way through.
N=$1; mkdir -p "shots/$N"; (cd www && python3 -m http.server 8123 >/dev/null 2>&1 &)
adb reverse tcp:8123 tcp:8123; adb shell getprop ro.product.model; adb shell wm size; adb shell wm density; adb shell cmd device_state print-states 2>/dev/null
adb shell pm list packages | grep -i chrome || echo "LAB-MISSING chrome"
adb shell 'echo "chrome --disable-fre --no-first-run --no-default-browser-check --disable-notifications" > /data/local/tmp/chrome-command-line'
adb shell am set-debug-app --persistent com.android.chrome
adb shell am start -a android.intent.action.VIEW -d "http://localhost:8123/index.html" com.android.chrome
for i in $(seq -w 1 34); do sleep 3; [ "$N" = katlanan ] && [ "$i" = 22 ] && { adb shell cmd device_state state 0 || adb emu fold; }; adb exec-out screencap -p > "shots/$N/$i.png"; done
python3 scripts/device-lab/emit.py "shots/$N" "$N"
