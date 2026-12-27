"""Makes one small sheet of the screenshots in a folder and prints it as text into the log (lines "LAB <name> <data>")."""
import base64, glob, io, os, sys
from PIL import Image, ImageChops
folder, name = sys.argv[1], sys.argv[2]
width = int(sys.argv[3]) if len(sys.argv) > 3 else 330
pics, seen = [], []
for f in sorted(glob.glob(os.path.join(folder, '*.png'))):
    try: 
        raw = open(f, 'rb').read(); im = Image.open(io.BytesIO(raw[max(0, raw.find(b'\x89PNG')):])).convert('RGB')  # adb may print a warning first
        if max(b for _, b in im.getextrema()) < 12: continue  # a screen that is off
    except Exception: continue
    im.thumbnail((width, width * 2))
    small = im.resize((32, 32)).convert('L')
    if any(size == im.size and sum(ImageChops.difference(small, o).getdata()) / 1024 < 1.2 for o, size in seen): continue
    seen.append((small, im.size)); pics.append(im)
pics = pics[-16:]
if not pics: print('LAB-NONE', name); sys.exit(0)
cols = 7 if pics[0].width < pics[0].height else 4
w, h = max(p.width for p in pics) + 8, max(p.height for p in pics) + 8
sheet = Image.new('RGB', (w * cols, h * ((len(pics) + cols - 1) // cols)), '#888')
for i, p in enumerate(pics): sheet.paste(p, (i % cols * w, i // cols * h))
b = io.BytesIO(); sheet.save(b, 'JPEG', quality=62)
data = base64.b64encode(b.getvalue()).decode()
print('LAB-BEGIN', name, len(pics), sheet.size)
for i in range(0, len(data), 3000): print('LAB', name, data[i:i + 3000])
print('LAB-END', name)
