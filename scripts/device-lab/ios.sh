#!/bin/bash
# Runs the lab copy of the app on the named simulators: ios.sh <App.app> <name|landscape?> ...
APP=$1; shift; RT=$(xcrun simctl list runtimes -j | python3 -c "import json,sys;r=[x for x in json.load(sys.stdin)['runtimes'] if x['isAvailable'] and x['platform']=='iOS'];print(sorted(r,key=lambda x:[int(n) for n in x['version'].split('.')])[-1]['identifier'])")
echo "runtime $RT"
for D in "$@"; do
  T=$(xcrun simctl list devicetypes | grep -F "$D (" | head -1 | sed -E 's/.*\((com[^)]*)\).*/\1/'); [ -z "$T" ] && { echo "LAB-MISSING $D"; continue; }
  # iPhone Duo has an iOS build of its own, so every installed one is tried
  U=""; for V in $RT $(xcrun simctl list runtimes | grep -oE 'com\.apple\.CoreSimulator\.SimRuntime\.iOS[A-Za-z0-9-]*' | sort -ru); do U=$(xcrun simctl create "lab $D" "$T" "$V" 2>/dev/null) && { echo "$D on $V"; break; }; U=""; done
  [ -z "$U" ] && { echo "LAB-MISSING $D (create)"; continue; }
  xcrun simctl boot "$U"; xcrun simctl bootstatus "$U" -b >/dev/null 2>&1
  N=$(echo "$D" | tr -c 'A-Za-z0-9\n' '_'); mkdir -p "shots/$N"
  xcrun simctl install "$U" "$APP" && xcrun simctl launch "$U" com.ilgazfindik.ilnura
  [ "$D" = "iPhone Duo" ] && { xcrun simctl io "$U" enumerate | head -80; xcrun simctl io help screenshot 2>&1 | head -40; }
  for i in $(seq -w 1 26); do
    sleep 3; xcrun simctl io "$U" screenshot "shots/$N/$i.png" >/dev/null 2>&1
    [ "$D" = "iPhone Duo" ] && for X in external internal secondary; do xcrun simctl io "$U" screenshot --display="$X" "shots/$N/$i-$X.png" >/dev/null 2>&1 || rm -f "shots/$N/$i-$X.png"; done
  done
  python3 scripts/device-lab/emit.py "shots/$N" "$N"
  xcrun simctl shutdown "$U"; xcrun simctl delete "$U"
done
