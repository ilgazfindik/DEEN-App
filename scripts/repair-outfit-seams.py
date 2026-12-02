#!/usr/bin/env python3
"""Repair cut-out seams in dressed companion pictures.

Some outfit pictures were patched together (head from one render, robe from another) and keep:
  - thin detached slivers and spurs along the outline (a vertical hair line beside the mane, ragged sleeve tips);
  - a white jagged line where the mane meets a coloured robe, and white specks at the cuffs.

For each picture this removes outline slivers (morphological opening, keeps the figure and sizeable parts), and on a
coloured robe repaints near-white pixels below the head that touch the robe with the surrounding robe colour
(OpenCV inpainting). White robes and the cap are left alone.

Usage: python3 scripts/repair-outfit-seams.py [--preview out.png] FILE ...
"""
import argparse, sys
import numpy as np
from PIL import Image
from scipy import ndimage
import cv2


def repair(rgba, white_robe):
    a = rgba[..., 3]
    solid = a > 40
    # 1. slivers: open with a 5x5 cross, keep components that are large, restore original alpha inside
    opened = ndimage.binary_opening(solid, structure=np.ones((5, 5)), iterations=1)
    lab, n = ndimage.label(opened)
    if n:
        sizes = ndimage.sum(opened, lab, range(1, n + 1))
        keep = np.isin(lab, np.where(sizes >= 400)[0] + 1)
    else:
        keep = opened
    keep = ndimage.binary_dilation(keep, iterations=1) & solid
    out = rgba.copy()
    out[..., 3] = np.where(keep, a, 0).astype(np.uint8)
    if white_robe:
        return out
    # 2. light seams on a coloured robe: light, low-saturation pixels next to the robe's own colour
    rgb = out[..., :3].astype(np.int16)
    lum = rgb.mean(-1)
    sat = rgb.max(-1) - rgb.min(-1)
    ys = np.where(keep.any(1))[0]
    xs = np.where(keep.any(0))[0]
    top, bot = ys.min(), ys.max()
    cx = (xs.min() + xs.max()) // 2
    ty = top + int((bot - top) * 0.6)
    robe = np.median(rgb[ty - 20:ty + 20, cx - 25:cx + 25].reshape(-1, 3), axis=0)
    dist = np.abs(rgb - robe).sum(-1)
    robe_m = (dist < 70) & keep
    below = np.zeros_like(keep)
    below[top + int((bot - top) * 0.22):] = True
    light = (lum > 165) & (sat < 60) & (lum > robe.mean() + 25)
    mask = light & keep & below & ndimage.binary_dilation(robe_m, iterations=6)
    mask = ndimage.binary_dilation(mask, iterations=1) & keep & ~ndimage.binary_erosion(robe_m, iterations=2)
    if mask.sum():
        bgr = cv2.cvtColor(out[..., :3], cv2.COLOR_RGB2BGR)
        fixed = cv2.inpaint(bgr, (mask * 255).astype(np.uint8), 4, cv2.INPAINT_TELEA)
        out[..., :3] = cv2.cvtColor(fixed, cv2.COLOR_BGR2RGB)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('files', nargs='+')
    ap.add_argument('--white', action='store_true', help='white robe: only remove slivers')
    args = ap.parse_args()
    for f in args.files:
        im = np.array(Image.open(f).convert('RGBA'))
        out = repair(im, args.white)
        Image.fromarray(out).save(f, 'WEBP', quality=95, method=4, exact=True)
        print('repaired', f)


if __name__ == '__main__':
    sys.exit(main())
