#!/usr/bin/env python3
"""Recolour light specks and streaks along the outline of companion art (leftovers of the old light background).

A pixel is cleaned when it is light, lies within 8px (16px for hd/) of the transparent outside, and the solid pixels
around it are mostly not light (so white robes, cheeks and feathers are kept). It takes the colour of the nearest
solid, non-light pixel. Usage: python3 scripts/clean-companion-specks.py [--write|--check] FILE ...
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage
def fix(p,write,scale=1):
  im=Image.open(p);arr=np.array(im.convert('RGBA')).astype(np.float32)
  a=arr[...,3];rgb=arr[...,:3]
  lum=rgb.mean(-1);sat=rgb.max(-1)-rgb.min(-1)
  vis=a>=10
  d=ndimage.distance_transform_edt(vis)
  light=vis&(lum>150)&(sat<110)
  k=int(21*scale)|1
  solid=a>250
  frac=ndimage.uniform_filter((light&solid).astype(np.float32),k)/np.maximum(ndimage.uniform_filter(solid.astype(np.float32),k),1e-6)
  dark_solid=(a>250)&~light
  dist,(iy,ix)=ndimage.distance_transform_edt(~dark_solid,return_indices=True)
  bad=light&(d<=8*scale)&(frac<0.5)&(dist<=12*scale)
  n=int(bad.sum())
  if write and n:
    out=arr.copy();ref=rgb[iy,ix];out[...,:3][bad]=ref[bad]
    o=Image.fromarray(np.clip(out,0,255).round().astype(np.uint8),'RGBA')
    if p.endswith('.webp'):o.save(p,'WEBP',quality=92,alpha_quality=100,method=6)
    else:o.save(p,optimize=True)
  return n
if __name__=='__main__':
  write=sys.argv[1]=='--write'
  for p in sys.argv[2:]:
    n=fix(p,write,2 if '/hd/' in p else 1)
    if n:print(n,p)
