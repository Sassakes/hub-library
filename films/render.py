"""python3 render.py <scène> [--fmt w t] [--still 1.2 4 …] [--sub 2] [--out dossier]"""
import argparse
import importlib
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import small
import studio

p = argparse.ArgumentParser()
p.add_argument("scene")
p.add_argument("--fmt", nargs="*", default=["w", "t"])
p.add_argument("--still", nargs="*", type=float)
p.add_argument("--sub", type=int, default=3)
p.add_argument("--out", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "films"))
a = p.parse_args()
mod = importlib.import_module("scenes." + a.scene)
os.makedirs(a.out, exist_ok=True)
for f in a.fmt:
    s = mod.Film(f)
    t0 = time.time()
    if a.still is not None:
        for t in a.still or [s.poster]:
            q = os.path.join(a.out, f"{a.scene}-{f}-{t:05.2f}.jpg")
            studio.still(s, t, q)
            print(q)
    else:
        base = os.path.join(a.out, f"{a.scene}-{f}")
        studio.film(s, base, a.sub)
        studio.still(s, s.poster, base + ".webp", 1, 84)
        if f == "w":
            small.small(base[:-2])
        if f == "h":
            small.share(base[:-2])
        print(json.dumps(dict(scene=a.scene, fmt=f, s=round(time.time() - t0), av1=os.path.getsize(base + ".av1.mp4") // 1024, h264=os.path.getsize(base + ".mp4") // 1024)))
