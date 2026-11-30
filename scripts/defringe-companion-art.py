#!/usr/bin/env python3
"""Clean the edges of transparent companion art (outfit layers and full dressed bodies).

The art was cut out of a light background, so the outline keeps a light fringe: white specks along sleeves, hems and
collars that show on the wardrobe's dark background. For each image this:

  1. drops faint, isolated specks (very low alpha, and tiny islands not attached to the figure);
  2. gives every edge pixel (semi-transparent, or opaque but touching the outside) the colour of the nearest solid
     pixel inside the figure, so the outline no longer carries the old background's light colour;
  3. tightens the soft edge a little (alpha ramp), keeping fur and fringe wisps but no halo.

Usage:
  python3 scripts/defringe-companion-art.py [--check] [--preview out.png] FILE_OR_DIR ...
--check only reports how many light edge pixels each file has (nothing is written).
"""
import argparse, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

SOLID = 250      # alpha counted as fully solid
FAINT = 24       # alpha below this is dropped
MIN_ISLAND = 12  # opaque islands smaller than this (pixels) are dropped


def stats(rgba):
    a = rgba[..., 3].astype(int)
    lum = rgba[..., :3].astype(int).mean(-1)
    outside = a < 10
    edge = (a >= 10) & ndimage.binary_dilation(outside)
    return int(edge.sum()), int(((lum > 200) & edge).sum())


def clean(rgba):
    rgba = rgba.copy()
    a = rgba[..., 3].astype(np.float32)
    rgb = rgba[..., :3].astype(np.float32)

    # 1. faint specks and tiny islands
    a[a < FAINT] = 0
    lab, n = ndimage.label(a > 0)
    if n:
        sizes = ndimage.sum(np.ones_like(a), lab, index=np.arange(1, n + 1))
        small = np.isin(lab, np.where(sizes < MIN_ISLAND)[0] + 1)
        a[small] = 0

    # 2. edge colour from the nearest solid inside pixel (two pixels in from the outline)
    solid = a >= SOLID
    inside = ndimage.binary_erosion(solid, iterations=2)
    if inside.sum() == 0:
        inside = solid
    outside = a < 10
    edge = (a > 0) & (~inside) & (ndimage.binary_dilation(outside, iterations=3) | (a < SOLID))
    if inside.any():
        _, (iy, ix) = ndimage.distance_transform_edt(~inside, return_indices=True)
        near = rgb[iy, ix]
        # Blend toward the inside colour: fully at the soft edge, mostly on the opaque outline.
        lum_edge = rgb.mean(-1)
        lum_near = near.mean(-1)
        lighter = np.clip((lum_edge - lum_near) / 60.0, 0, 1)  # only where the edge is lighter than inside
        w = np.where(a < SOLID, 1.0, 0.85 * lighter)[..., None]
        rgb = np.where(edge[..., None], rgb * (1 - w) + near * w, rgb)

    # 3. tighten the soft ramp a little
    soft = (a > 0) & (a < SOLID)
    a[soft] = np.clip((a[soft] - FAINT) * 255.0 / (SOLID - FAINT), 0, 255)

    rgba[..., :3] = np.clip(rgb + 0.5, 0, 255).astype(np.uint8)
    rgba[..., 3] = np.clip(a + 0.5, 0, 255).astype(np.uint8)
    rgba[rgba[..., 3] == 0, :3] = 0
    return rgba


def files(paths):
    for p in paths:
        if os.path.isdir(p):
            for root, _, names in os.walk(p):
                for n in sorted(names):
                    if n.lower().endswith(('.webp', '.png')):
                        yield os.path.join(root, n)
        else:
            yield p


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('paths', nargs='+')
    ap.add_argument('--check', action='store_true')
    ap.add_argument('--preview')
    args = ap.parse_args()
    previews = []
    total_before = total_after = 0
    for f in files(args.paths):
        im = Image.open(f)
        if im.mode != 'RGBA':
            continue
        before = np.array(im)
        e, light = stats(before)
        if args.check:
            print(f'{f}: edge {e}, light {light}')
            continue
        after = clean(before)
        e2, light2 = stats(after)
        total_before += light; total_after += light2
        kw = {'lossless': True} if f.endswith('.webp') else {}
        Image.fromarray(after).save(f, **kw) if not f.endswith('.webp') else Image.fromarray(after).save(f, 'WEBP', quality=95, method=6, exact=True)
        print(f'{f}: light edge {light} -> {light2}')
        if args.preview and len(previews) < 8:
            previews.append((before, after))
    if args.preview and previews:
        bg = (24, 64, 70, 255)
        h, w = previews[0][0].shape[:2]
        sheet = Image.new('RGBA', (w * 2, h * len(previews)), bg)
        for i, (b, a) in enumerate(previews):
            for j, arr in enumerate((b, a)):
                tile = Image.new('RGBA', (w, h), bg)
                tile.alpha_composite(Image.fromarray(arr))
                sheet.paste(tile, (j * w, i * h))
        sheet.convert('RGB').save(args.preview)
    if not args.check:
        print(f'light edge pixels: {total_before} -> {total_after}')


if __name__ == '__main__':
    sys.exit(main())
