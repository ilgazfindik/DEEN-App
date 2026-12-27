#!/bin/bash
# Runs the lab copy of the app on the named simulators: ios.sh <App.app> <name|landscape?> ...
APP=$1; shift; RT=$(xcrun simctl list runtimes -j | python3 -c "import json,sys;r=[x for x in json.load(sys.stdin)['runtimes'] if x['isAvailable'] and x['platform']=='iOS'];print(sorted(r,key=lambda x:[int(n) for n in x['version'].split('.')])[-1]['identifier'])")
echo "runtime $RT"
for D in "$@"; do
  T=$(xcrun simctl list devicetypes | grep -F "$D (" | head -1 | sed -E 's/.*\((com[^)]*)\).*/\1/'); [ -z "$T" ] && { echo "LAB-MISSING $D"; continue; }
  U=$(xcrun simctl create "lab $D" "$T" "$RT") || { echo "LAB-MISSING $D (create)"; continue; }
  xcrun simctl boot "$U"; xcrun simctl bootstatus "$U" -b >/dev/null 2>&1
  N=$(echo "$D" | tr -c 'A-Za-z0-9\n' '_'); mkdir -p "shots/$N"
  xcrun simctl install "$U" "$APP" && xcrun simctl launch "$U" com.ilgazfindik.ilnura
  for i in $(seq -w 1 26); do sleep 3; xcrun simctl io "$U" screenshot "shots/$N/$i.png" >/dev/null 2>&1; done
  python3 scripts/device-lab/emit.py "shots/$N" "$N"
  xcrun simctl shutdown "$U"; xcrun simctl delete "$U"
done
