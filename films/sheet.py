"""python3 sheet.py scène t1 t2 … : une planche des deux formats, pour relire un film avant de le rendre."""
import importlib
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cv2
import numpy as np
import studio

mod = importlib.import_module("scenes." + sys.argv[1])
ts = [float(x) for x in sys.argv[2:]]
rows = []
for f, w in (("w", 640), ("t", 320)):
    s = mod.Film(f)
    st = studio.Stage(s.W, s.H)
    ims = [cv2.resize(studio.looped(s, st, t, 2), (w, w * s.H // s.W), interpolation=cv2.INTER_AREA) for t in (ts or s.steps)]
    per = 3 if f == "w" else 6
    for i in range(0, len(ims), per):
        r = ims[i : i + per]
        rows.append(np.hstack([np.pad(x, ((6, 0), (6, 0), (0, 0)), constant_values=60) for x in r] + [np.zeros((ims[0].shape[0] + 6, (w + 6) * (per - len(r)), 3), np.uint8)]))
W = max(r.shape[1] for r in rows)
o = np.vstack([np.pad(r, ((0, 0), (0, W - r.shape[1]), (0, 0))) for r in rows])
cv2.imwrite(os.environ.get("OUT", "sheet.png"), cv2.cvtColor(o, cv2.COLOR_RGB2BGR))
print(o.shape)
