"""Cut a painted piece out of its pure black background without touching dark details inside it.

    python -I tools/cutout.py <in.png> <out.png> [size] [bg_max] [holes]

Only the black region connected to the image border is removed (so dark eyes stay
solid); the edge is pulled in ~1.5px and recoloured from inside so no dark rim remains.
"""
import sys
import cv2
import numpy as np

src, dst = sys.argv[1], sys.argv[2]
size = int(sys.argv[3]) if len(sys.argv) > 3 else 768
# Background darkness threshold: raise it (e.g. 0.3) for art painted with a glow that fades into the black.
bg_max = float(sys.argv[4]) if len(sys.argv) > 4 else 0.10
# 'holes': also clear enclosed dark areas (objects with no dark details: lockets, keys, laurels…).
holes = len(sys.argv) > 5 and sys.argv[5] == 'holes'
im = cv2.resize(cv2.imread(src), (size, size), interpolation=cv2.INTER_AREA)
f = im.astype(np.float32) / 255
bright = f.max(axis=2)
soft = np.clip((bright - 0.04) / 0.26, 0, 1)
soft = soft * soft * (3 - 2 * soft)
bg = (bright < bg_max).astype(np.uint8)
ff = np.zeros((size + 2, size + 2), np.uint8)
for s in [(0, 0), (size - 1, 0), (0, size - 1), (size - 1, size - 1)]:
    if bg[s[1], s[0]] == 1:
        cv2.floodFill(bg, ff, s, 2)
if holes:
    bg[bg == 1] = 2
inside = cv2.GaussianBlur((bg != 2).astype(np.float32), (0, 0), 1.2)
if holes:
    # Painted glows fade into the black: near the background, dark tones become transparency
    # (only their light stays), so no brown haze is left around the object.
    near = cv2.dilate((bg == 2).astype(np.uint8), np.ones((31, 31), np.uint8)).astype(bool)
    glow = np.clip((bright - bg_max) / (0.72 - bg_max), 0, 1)
    glow = glow * glow * (3 - 2 * glow)
    inside = np.where(near & (bg != 2), np.minimum(inside, glow), inside)
a = np.maximum(soft, np.clip((inside - 0.5) * 2, 0, 1)) * np.clip(inside * 1.5, 0, 1)
a = cv2.GaussianBlur(cv2.erode(a, np.ones((3, 3), np.uint8)), (0, 0), 0.9)
rgb = np.clip(np.where(a[..., None] > 1e-3, f / np.maximum(a[..., None], 1e-3), 0), 0, 1)
solid = (a > 0.95).astype(np.uint8)
fill = cv2.inpaint((rgb * 255).astype(np.uint8), 1 - solid, 3, cv2.INPAINT_TELEA).astype(np.float32) / 255
rgb = np.where(a[..., None] > 0.95, rgb, fill)
cv2.imwrite(dst, (np.dstack([rgb, a]) * 255).round().astype(np.uint8))
ys, xs = np.where(a > 0.5)
print(dst, xs.min(), xs.max(), ys.min(), ys.max())
