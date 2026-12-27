"""python3 small.py [nom …] : depuis un film déjà rendu, ce que l'accueil et les partages montrent.

<nom>-s.mp4 et <nom>-s.webp : 800 × 450, pour les aperçus (un quart du poids).
<nom>-og.jpg : l'image d'attente en JPEG, que l'image de partage (lib/og.js) sait lire."""
import glob
import os
import subprocess
import sys

import cv2

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "films")


def small(base):
    tmp = base + "-s.tmp.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", base + "-w.mp4", "-an", "-vf", "scale=800:450:flags=lanczos", "-c:v", "libx264", "-preset", "medium", "-crf", "29",
                    "-profile:v", "high", "-pix_fmt", "yuv420p", "-x264-params", "aq-mode=3:aq-strength=0.7:keyint=150:bframes=6", "-movflags", "+faststart", tmp], check=True)
    os.replace(tmp, base + "-s.mp4")
    img = cv2.imread(base + "-w.webp")
    cv2.imwrite(base + "-s.webp", cv2.resize(img, (800, 450), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 82])
    cv2.imwrite(base + "-og.jpg", cv2.resize(img, (1200, 675), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 82])


def share(base):
    """L'accueil n'a que ses deux cadrages à lui : son image de partage vient de celui de l'ordinateur, sur le noir de la page."""
    img = cv2.resize(cv2.imread(base + "-h.webp"), (900, 675), interpolation=cv2.INTER_AREA)
    cv2.imwrite(base + "-og.jpg", cv2.copyMakeBorder(img, 0, 0, 150, 150, cv2.BORDER_CONSTANT, value=(10, 7, 7)), [cv2.IMWRITE_JPEG_QUALITY, 82])


if __name__ == "__main__":
    names = sys.argv[1:] or sorted(os.path.basename(p)[:-6] for p in glob.glob(os.path.join(OUT, "*-w.mp4")))
    for n in names:
        small(os.path.join(OUT, n))
        print(n, os.path.getsize(os.path.join(OUT, n + "-s.mp4")) // 1024, "Ko")
