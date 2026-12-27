"""Makes one small sheet of the screenshots in a folder and prints it as text into the log (lines "LAB <name> <data>")."""
import base64, glob, io, os, sys
from PIL import Image, ImageChops
folder, name = sys.argv[1], sys.argv[2]
width = int(sys.argv[3]) if len(sys.argv) > 3 else 330
pics, last = [], None
for f in sorted(glob.glob(os.path.join(folder, '*.png'))):
    try: im = Image.open(f).convert('RGB')
    except Exception: continue
    im.thumbnail((width, width * 2))
    small = im.resize((32, 32)).convert('L')
    if last is not None and small.size == last[0].size and im.size == last[1]:
        if sum(ImageChops.difference(small, last[0]).getdata()) / 1024 < 1.2: continue
    last = (small, im.size); pics.append(im)
pics = pics[:14]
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
