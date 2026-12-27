"""read.py <log file> <folder>: turns the "LAB" lines of a device-lab log back into pictures."""
import base64, re, sys
parts = {}
for line in open(sys.argv[1], encoding='utf8', errors='ignore'):
    m = re.search(r'\bLAB (\S+) ([A-Za-z0-9+/=]+)\s*$', line)
    if m: parts.setdefault(m[1], []).append(m[2])
for n, p in parts.items():
    open(f'{sys.argv[2]}/{n}.jpg', 'wb').write(base64.b64decode(''.join(p))); print(n)
