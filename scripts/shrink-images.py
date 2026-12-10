"""Smaller copies of story/place images for the single-file build only (the PWA keeps full size).
Usage: python3 scripts/shrink-images.py <dist> <out>"""
import os, sys
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
for folder, side, q in (('stories', 600, 55), ('places', 420, 55), ('lessons', 1000, 74)):
    for root, _, files in os.walk(os.path.join(src, folder)):
        for f in files:
            if not f.endswith('.webp'): continue
            rel = os.path.relpath(os.path.join(root, f), src)
            dst = os.path.join(out, rel); os.makedirs(os.path.dirname(dst), exist_ok=True)
            im = Image.open(os.path.join(root, f)).convert('RGB'); im.thumbnail((side, side)); im.save(dst, 'WEBP', quality=q, method=6)
