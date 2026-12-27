#!/bin/bash
# The installed Android app (lab copy) on a running emulator: the walk, folding, the back button, the sign-in link.
N=$1; P=com.ilgazfindik.ilnura; mkdir -p "shots/$N" "shots/$N-geri"
adb shell settings put global hide_error_dialogs 1
adb install -r android/app/build/outputs/apk/debug/app-debug.apk || exit 1
adb shell dumpsys package com.google.android.webview | grep -m1 versionName
adb shell pm grant $P android.permission.POST_NOTIFICATIONS 2>/dev/null
adb logcat -c; adb shell am start -W -n $P/.MainActivity | grep -E "Status|TotalTime"
shot(){ local k=0 D; for D in $(adb shell dumpsys SurfaceFlinger --display-id | grep -oE '^Display [0-9]+' | cut -d' ' -f2); do k=$((k+1)); adb exec-out screencap -p -d "$D" > "$1-$k.png"; done; }
for i in $(seq -w 1 46); do
  sleep 3; timeout 5 adb get-state >/dev/null 2>&1 || { echo "LAB-MISSING the emulator died at shot $i"; python3 scripts/device-lab/emit.py "shots/$N" "$N"; pkill -9 -f qemu-system; exit 1; }
  shot "shots/$N/$i"
  case $i in *0|*5) echo "memory $i: $(adb shell dumpsys meminfo $P | grep -E "TOTAL PSS|TOTAL:|Graphics:" | tr -s ' ' | tr '\n' ' ')"; adb shell ps -A | grep -E "sandboxed_process|webview" | awk '{printf "  webview %d MB\n",$5/1024}' | head -2;; esac
  if [ "$N" = katlanan ] && [ "$i" = 34 ]; then adb shell cmd device_state state 0; sleep 2; adb shell input keyevent 224; adb shell wm dismiss-keyguard; fi
done
python3 scripts/device-lab/emit.py "shots/$N" "$N"
adb wait-for-device
front(){ adb shell dumpsys activity activities | grep -E "topResumedActivity|mResumedActivity|ResumedActivity" | head -1; }
# Back closes what the walk has opened and in the end leaves the app without ending it.
adb shell am force-stop $P; adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 22 # the walk stands on the learn page or on a lesson
for i in 1 2 3 4 5 6; do adb shell input keyevent 4; sleep 1; shot "shots/$N-geri/$i"; F=$(front); echo "back $i: $F"; case "$F" in *$P*) ;; *) break;; esac; done
echo "still alive: $(adb shell pidof $P)"
adb shell am start -a android.intent.action.VIEW -d "'ilnura://auth-callback?error_description=lab'" | tail -1; sleep 3; echo "after the link: $(front)"; shot "shots/$N-geri/9"
python3 scripts/device-lab/emit.py "shots/$N-geri" "$N-geri"
echo "== crashes and page errors"; adb logcat -d | grep -E "FATAL EXCEPTION|AndroidRuntime.*Exception|Capacitor/Console.*(Error|error)|not implemented" | cut -c1-220 | sort | uniq -c | sort -rn | head -20
! adb logcat -d | grep -q "FATAL EXCEPTION.*" || { adb logcat -d | grep -A12 "FATAL EXCEPTION" | head -40; exit 1; }
