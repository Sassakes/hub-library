"""
Le studio des films du Hub : des modules GexDash posés dans le noir, filmés par une
caméra. Tout est vectoriel (Skia) et dessiné directement en perspective : on peut
s'approcher d'un chiffre sans qu'il se brouille.

Une scène donne, pour un instant t, une caméra et des panneaux ; le studio ajoute le
liseré, le reflet au sol, la profondeur de champ, le flou de mouvement, le halo, et
referme la boucle en fondu. Voir README.md.
"""
import math
import os
import subprocess
import sys

import cv2
import numpy as np
import skia
import uharfbuzz as hb

FPS = 30
FORMATS = {"w": (1600, 900), "t": (1080, 1350)}  # ordinateur, téléphone

# ── Couleurs : celles de GexDash et de ses films ──
INK = "#ebe9f4"
INK2 = "#a9a5bd"
INK3 = "#6f6b84"
PANEL = "#0c0a15"
HEAD = "#15121f"
VOID = "#08070d"
UP, DOWN = "#4cc4a6", "#ec6581"
GREEN, RED, BLUE, GOLD, VIOLET = "#4fe08c", "#ff5872", "#6f90ff", "#f2b84b", "#8f63f0"
BUY, SELL, POC = "#dedee8", "#8a55e6", "#f2a63a"
PRICE = "#ffe06a"


def col(c, a=1.0):
    c = c.lstrip("#")
    r, g, b = (int(c[i : i + 2], 16) for i in (0, 2, 4))
    return skia.Color(r, g, b, max(0, min(255, int(round(a * 255)))))


def mixc(a, b, k):
    a, b = a.lstrip("#"), b.lstrip("#")
    v = [round(int(a[i : i + 2], 16) * (1 - k) + int(b[i : i + 2], 16) * k) for i in (0, 2, 4)]
    return "#%02x%02x%02x" % tuple(v)


def fill(c, a=1.0):
    return skia.Paint(AntiAlias=True, Color=col(c, a))


def stroke(c, w=1.0, a=1.0, cap=False):
    p = skia.Paint(AntiAlias=True, Color=col(c, a), Style=skia.Paint.kStroke_Style, StrokeWidth=w)
    if cap:
        p.setStrokeCap(skia.Paint.kRound_Cap)
        p.setStrokeJoin(skia.Paint.kRound_Join)
    return p


def lin(p0, p1, cols, pos=None):
    return skia.GradientShader.MakeLinear([skia.Point(*p0), skia.Point(*p1)], cols, pos)


def rrect(x, y, w, h, r):
    return skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(x, y, w, h), r, r)


# ── Temps ──
def clamp(x, a=0.0, b=1.0):
    return a if x < a else b if x > b else x


def seg(t, a, b):
    return clamp((t - a) / (b - a)) if b > a else float(t >= b)


def smooth(x):
    return x * x * (3 - 2 * x)


def inout(x):
    return 4 * x * x * x if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2


def out(x):
    return 1 - (1 - x) ** 3


def outx(x):
    return 1 if x >= 1 else 1 - 2 ** (-10 * x)


def back(x, s=1.4):
    return 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2


def keys(t, ks, ease=inout):
    """ks : [(t, valeur ou tuple), …]. Un troisième élément change l'accélération du segment qui arrive."""
    if t <= ks[0][0]:
        return ks[0][1]
    for a, b in zip(ks, ks[1:]):
        if t <= b[0]:
            k = (b[2] if len(b) > 2 else ease)(seg(t, a[0], b[0]))
            if isinstance(a[1], tuple):
                return tuple(u + (v - u) * k for u, v in zip(a[1], b[1]))
            return a[1] + (b[1] - a[1]) * k
    return ks[-1][1]


def pulse(t, a, up=0.18, hold=0.5, down=0.5):
    return out(seg(t, a, a + up)) * (1 - smooth(seg(t, a + up + hold, a + up + hold + down)))


# ── Texte : mis en forme par HarfBuzz (crénage, chiffres tabulaires) ──
_F = "/usr/share/fonts/opentype/inter/"


class Face:
    def __init__(self, name):
        path = _F + name + ".otf"
        self.tf = skia.Typeface.MakeFromFile(path)
        self.hb = hb.Font(hb.Face(hb.Blob.from_file_path(path)))
        self.upm = self.hb.face.upem
        self.cache = {}

    def shape(self, s, tnum):
        k = (s, tnum)
        if k not in self.cache:
            b = hb.Buffer()
            b.add_str(s)
            b.guess_segment_properties()
            hb.shape(self.hb, b, {"kern": True, "calt": True, "tnum": tnum, "ss03": False})
            x, g, ps = 0, [], []
            for i, p in zip(b.glyph_infos, b.glyph_positions):
                g.append(i.codepoint)
                ps.append((x + p.x_offset) / self.upm)
                x += p.x_advance
            if len(self.cache) > 9000:
                self.cache.clear()
            self.cache[k] = (g, ps, x / self.upm)
        return self.cache[k]


FACES = {w: Face(n) for w, n in {400: "Inter-Regular", 500: "Inter-Medium", 600: "Inter-SemiBold", 700: "Inter-Bold", "d": "InterDisplay-SemiBold"}.items()}


def width(s, size, w=500, ls=0.0, tnum=True):
    g, _, x = FACES[w].shape(s, tnum)
    return x * size + ls * size * max(0, len(g) - 1)


def text(c, s, x, y, size, color=INK, a=1.0, w=500, align=0.0, ls=0.0, tnum=True, paint=None):
    """align : 0 à gauche, 0.5 centré, 1 à droite. y est la ligne de base."""
    if a <= 0.004 or not s:
        return 0
    face = FACES[w]
    g, ps, adv = face.shape(s, tnum)
    tw = adv * size + ls * size * max(0, len(g) - 1)
    f = skia.Font(face.tf, size)
    f.setSubpixel(True)
    f.setHinting(skia.FontHinting.kNone)
    f.setEdging(skia.Font.Edging.kAntiAlias)
    b = skia.TextBlobBuilder()
    b.allocRunPos(f, g, [skia.Point(p * size + i * ls * size, 0) for i, p in enumerate(ps)])
    c.drawTextBlob(b.make(), x - tw * align, y, paint or fill(color, a))
    return tw


# ── Caméra et panneaux ──
def _T(x, y, z):
    m = np.eye(4)
    m[:3, 3] = x, y, z
    return m


def _R(yaw=0, pitch=0, roll=0):
    a, b, g = (math.radians(v) for v in (yaw, pitch, roll))
    ry = np.array([[math.cos(a), 0, math.sin(a), 0], [0, 1, 0, 0], [-math.sin(a), 0, math.cos(a), 0], [0, 0, 0, 1]])
    rx = np.array([[1, 0, 0, 0], [0, math.cos(b), -math.sin(b), 0], [0, math.sin(b), math.cos(b), 0], [0, 0, 0, 1]])
    rz = np.array([[math.cos(g), -math.sin(g), 0, 0], [math.sin(g), math.cos(g), 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]])
    return rz @ rx @ ry


class Cam:
    """La caméra vise `at` (dans le monde) et le place en `on` à l'écran (fractions)."""

    def __init__(self, at=(0, 0, 0), zoom=1.0, yaw=0.0, pitch=0.0, roll=0.0, on=(0.5, 0.5), lens=2300):
        self.at, self.zoom, self.yaw, self.pitch, self.roll, self.on, self.lens = at, zoom, yaw, pitch, roll, on, lens

    def view(self, W, H):
        at = tuple(self.at) + (0,) * (3 - len(self.at))
        p = np.eye(4)
        p[3, 2] = -1 / self.lens
        s = np.diag([self.zoom, self.zoom, self.zoom, 1])
        return _T(W * self.on[0], H * self.on[1], 0) @ p @ _R(self.yaw, self.pitch, self.roll) @ s @ _T(-at[0], -at[1], -at[2])


class Panel:
    """Un module : draw(canvas) peint dans [0,w]×[0,h]. Le centre du panneau est en `pos`."""

    def __init__(self, w, h, draw, pos=(0, 0, 0), yaw=0.0, pitch=0.0, edge=1.0, radius=20, reflect=0.30, light=0.34, sheen=None, tint=VIOLET, alpha=1.0, over=None, dim=0.0):
        self.w, self.h, self.draw, self.pos, self.yaw, self.pitch = w, h, draw, pos, yaw, pitch
        self.edge, self.radius, self.reflect, self.light, self.sheen, self.tint, self.alpha, self.over, self.dim = edge, radius, reflect, light, sheen, tint, alpha, over or [], dim

    def model(self):
        return _T(*self.pos) @ _R(self.yaw, self.pitch) @ _T(-self.w / 2, -self.h / 2, 0)


def plane(m, z=0.0):
    h = m[:, [0, 1, 3]].copy()
    h[:, 2] += m[:, 2] * z
    h = h[[0, 1, 3]]
    return h


def sk(h):
    return skia.Matrix([float(v) for v in (h / h[2, 2]).flatten()])


def picture(p, z_layers=None):
    rec = skia.PictureRecorder()
    c = rec.beginRecording(skia.Rect.MakeLTRB(-400, -400, p.w + 400, p.h + 400))
    p.draw(c)
    return rec.finishRecordingAsPicture()


def _blur(img, s):
    k = int(s * 3) | 1
    return cv2.GaussianBlur(img, (k, k), s)


class Stage:
    """Le plateau. Les panneaux sont nets et en pleine taille ; tout ce qui est doux
    (reflet, lumière, halo, flou) est calculé plus petit, une seule fois par image."""

    def __init__(self, W, H):
        self.W, self.H = W, H
        self.surf = skia.Surface(W, H)
        self.half = skia.Surface(W // 2, H // 2)
        self.lum = skia.Surface(W // 4, H // 4)
        self.add = skia.Surface(W // 4, H // 4)
        yy, xx = np.mgrid[0 : H // 4, 0 : W // 4].astype(np.float32) * 4
        self.xx, self.yy = xx, yy

    def shoot(self, cam, panels):
        """Les panneaux seuls, nets."""
        V = cam.view(self.W, self.H)
        c = self.surf.getCanvas()
        c.clear(0xFF000000)
        self.items = [(p, V @ p.model(), picture(p)) for p in panels if p.alpha > 0.004]
        for p, m, pic in self.items:
            c.save()
            c.concat(sk(plane(m)))
            if p.alpha < 1:
                c.saveLayerAlpha(skia.Rect.MakeLTRB(-60, -60, p.w + 60, p.h + 60), int(p.alpha * 255))
            self._body(c, p, pic)
            if p.alpha < 1:
                c.restore()
            c.restore()
            for z, fn in p.over:  # ce qui flotte devant le panneau
                c.save()
                c.concat(sk(plane(m, z)))
                fn(c)
                c.restore()
        self.V, self.yaw = V, cam.yaw
        return self.surf.toarray(colorType=skia.kRGBA_8888_ColorType)[:, :, :3]

    def _body(self, c, p, pic, edge=1.0):
        # Pas de découpe : en perspective, elle doublerait le prix de chaque trait. Le module tient dans son cadre.
        whole = rrect(0, 0, p.w, p.h, p.radius)
        c.drawRRect(whole, fill(VOID))
        c.drawPicture(pic)
        if p.dim > 0:
            c.drawRRect(whole, fill("#000000", p.dim))
        k = p.edge * edge
        if k > 0:
            e = stroke("#ffffff", 3.0, 1.0)
            e.setShader(lin((0, 0), (p.w, p.h), [col("#efe8ff", 0.95 * k), col("#a489ee", 0.9 * k), col("#cbbcfb", 0.95 * k), col("#7a63c9", 0.8 * k)], [0, 0.35, 0.62, 1]))
            c.drawRRect(rrect(1.5, 1.5, p.w - 3, p.h - 3, p.radius - 1.5), e)

    def ambience(self, img):
        """La lumière qui tombe, le passage de lumière, le reflet au sol."""
        g, lum, add = self.half.getCanvas(), self.lum.getCanvas(), self.add.getCanvas()
        g.clear(0)
        lum.clear(0xFFFFFFFF)
        add.clear(0xFF000000)
        glow = False
        for p, m, pic in self.items:
            if p.reflect <= 0:
                continue
            glow = True
            g.save()
            g.scale(0.5, 0.5)
            g.concat(sk(plane(m)))
            g.translate(0, 2 * p.h + 24)
            g.scale(1, -1)
            depth = p.h * 0.62
            box = skia.Rect.MakeLTRB(-60, p.h - depth, p.w + 60, p.h + 12)
            g.clipRect(box)
            g.saveLayer(box)
            self._body(g, p, pic, 0.45)
            r = p.reflect * p.alpha
            mask = skia.Paint(BlendMode=skia.BlendMode.kDstIn, Shader=lin((0, p.h + 6), (0, p.h - depth), [col("#ffffff", r), col("#ffffff", r * 0.34), col("#ffffff", 0)], [0, 0.4, 1]))
            g.drawRect(skia.Rect.MakeLTRB(-80, p.h - depth - 20, p.w + 80, p.h + 20), mask)
            g.restore()
            g.restore()
        for p, m, _ in self.items:
            whole = rrect(0, 0, p.w, p.h, p.radius)
            g.save()
            g.scale(0.5, 0.5)
            g.concat(sk(plane(m)))
            g.drawRRect(whole, skia.Paint(BlendMode=skia.BlendMode.kClear))
            g.restore()
            for c in (lum, add):
                c.save()
                c.scale(0.25, 0.25)
                c.concat(sk(plane(m)))
            yaw = p.yaw + self.yaw
            k = p.light * clamp(abs(yaw) / 26)
            far = p.w if yaw < 0 else 0
            lum.drawRRect(whole, fill("#ffffff"))
            lum.drawRRect(whole, skia.Paint(Shader=lin((p.w - far, 0), (far, 0), [col("#000000", 0), col("#000000", k * 0.35), col("#000000", k)], [0, 0.55, 1])))
            add.drawRRect(whole, fill("#000000"))
            if p.sheen is not None and -0.35 < p.sheen < 1.35:
                x = p.sheen * p.w
                add.drawRRect(whole, skia.Paint(Shader=lin((x - 170, 0), (x + 170, p.h * 0.18), [col("#b9a8ff", 0), col("#d9cfff", 0.085), col("#b9a8ff", 0)], [0, 0.5, 1])))
            for c in (lum, add):
                c.restore()
        up = lambda s: cv2.resize(s.toarray(colorType=skia.kRGBA_8888_ColorType)[:, :, :3], (self.W, self.H), interpolation=cv2.INTER_LINEAR)
        img = cv2.add(cv2.multiply(img, up(self.lum), scale=1 / 255), up(self.add))
        if glow:
            soft = _blur(self.half.toarray(colorType=skia.kRGBA_8888_ColorType)[:, :, :3], 3.6)
            img = cv2.add(img, cv2.resize(soft, (self.W, self.H), interpolation=cv2.INTER_LINEAR))
        return img

    def _depth(self, V):
        # Profondeur du plan principal en chaque point de l'écran : sert au flou d'objectif.
        h = np.linalg.inv(plane(V))
        den = h[2, 0] * self.xx + h[2, 1] * self.yy + h[2, 2]
        x = (h[0, 0] * self.xx + h[0, 1] * self.yy + h[0, 2]) / den
        y = (h[1, 0] * self.xx + h[1, 1] * self.yy + h[1, 2]) / den
        f = plane(V)
        w = f[2, 0] * x + f[2, 1] * y + f[2, 2]
        self.wmap = np.where(den * np.sign(h[2, 2]) > 1e-9, w, 1).astype(np.float32)

    def grade(self, img, dof=0.0, focus=1.0, bloom=0.5):
        H, W = img.shape[:2]
        if dof > 0:
            self._depth(self.V)
            m = np.clip(np.abs(self.wmap / focus - 1) * dof - 0.10, 0, 1)
            m = cv2.resize(m, (W, H), interpolation=cv2.INTER_LINEAR)
            small = cv2.resize(img, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
            for s, k in ((1.7, cv2.min(m * 2, 1.0)), (5.2, cv2.max(m * 2 - 1, 0.0))):
                if k.max() > 0.01:
                    img = cv2.blendLinear(img, cv2.resize(_blur(small, s), (W, H), interpolation=cv2.INTER_LINEAR), 1 - k, k)
        if bloom > 0:
            q = cv2.resize(img, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
            q = cv2.subtract(q, (58, 58, 58, 0))
            g = cv2.addWeighted(_blur(q, 4.5), 0.55 * bloom, _blur(q, 19), 0.95 * bloom, 0)
            img = cv2.add(img, cv2.resize(g, (W, H), interpolation=cv2.INTER_LINEAR))
        return img


def _speed(scene, W, H, t):
    """De combien de pixels l'image bouge pendant la pose : décide du nombre de sous-images."""
    pts = []
    for tt in (t, t + 0.5 / FPS):
        cam, panels, _ = scene.at(tt)
        V = cam.view(W, H)
        q = []
        for p in panels:
            h = plane(V @ p.model())
            for x, y in ((0, 0), (p.w, 0), (0, p.h), (p.w, p.h)):
                v = h @ np.array([x, y, 1.0])
                q.append(v[:2] / v[2])
        pts.append(np.array(q))
    return float(np.abs(pts[1] - pts[0]).max()) if len(pts[0]) == len(pts[1]) else 3.0


def render_frame(scene, stage, t, sub=1):
    """Une image finie. Des sous-images moyennées sur un demi-pas font le flou de mouvement ;
    `sub` en est le minimum, un mouvement de caméra rapide en demande davantage."""
    scene.now = t
    if sub > 1:
        sub = max(sub, min(8, math.ceil(_speed(scene, stage.W, stage.H, t) / 1.1)))
    acc = None
    for i in range(sub):
        cam, panels, fx = scene.at(t + (i / sub) * (0.5 / FPS))
        a = stage.shoot(cam, panels)
        if sub == 1:
            acc = a
        else:
            acc = a.astype(np.uint16) if acc is None else cv2.add(acc, a, dtype=cv2.CV_16U)
    if sub > 1:
        acc = cv2.convertScaleAbs(acc, alpha=1 / sub)
    return stage.grade(stage.ambience(acc), **fx)


class Scene:
    """À hériter. `dur` secondes, `fade` de fondu pour refermer la boucle, `poster` l'instant de l'image fixe."""

    dur, fade, poster, name = 10.0, 0.7, 4.0, ""
    void = None  # le fond de la page, quand le film s'y pose sans cadre

    def __init__(self, fmt):
        self.fmt = fmt
        self.wide = fmt == "w"
        self.W, self.H = FORMATS[fmt]
        self.build()

    now = 0.0

    def build(self):
        pass

    def tick(self, hz=12):
        """L'instant de ce qui s'écrit : le même pour toutes les sous-images d'une image."""
        return math.floor(self.now * hz + 1e-6) / hz

    def at(self, t):
        raise NotImplementedError


def looped(scene, stage, t, sub):
    img = render_frame(scene, stage, t, sub)
    k = seg(t, scene.dur - scene.fade, scene.dur)
    if k > 0:
        first = render_frame(scene, stage, t - scene.dur, sub)
        img = cv2.addWeighted(img, 1 - smooth(k), first, smooth(k), 0)
    if scene.void:
        img = cv2.max(img, (*scene.void, 0))
    return img


def _run(src, dst, args):
    tmp = dst.replace(".mp4", ".part.mp4")
    r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-an", *BT709, *args, "-movflags", "+faststart", tmp], stderr=subprocess.PIPE)
    if r.returncode:
        raise RuntimeError(r.stderr.decode()[-800:])
    os.replace(tmp, dst)


BT709 = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]


def film(scene, base, sub=3, log=True):
    """Une prise presque sans perte, puis deux copies : AV1 (la plupart des navigateurs) et
    H.264 (iPhone et Mac d'avant 2023)."""
    stage = Stage(scene.W, scene.H)
    n = round(scene.dur * FPS)
    master = base + ".master.mkv"
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{scene.W}x{scene.H}", "-r", str(FPS), "-i", "-",
                          "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p10le", *BT709, "-c:v", "libx264", "-preset", "ultrafast", "-qp", "6", master], stdin=subprocess.PIPE)
    for i in range(n):
        p.stdin.write(looped(scene, stage, i / FPS, sub).tobytes())
        if log and i % 90 == 0:
            print(f"{scene.name}-{scene.fmt} {i}/{n}", file=sys.stderr, flush=True)
    p.stdin.close()
    if p.wait():
        raise RuntimeError("prise ratée")
    _run(master, base + ".av1.mp4", ["-c:v", "libsvtav1", "-preset", "6", "-crf", "40", "-g", "150", "-svtav1-params", "tune=0", "-pix_fmt", "yuv420p10le"])
    _run(master, base + ".mp4", ["-c:v", "libx264", "-preset", "slower", "-crf", "27", "-profile:v", "high", "-pix_fmt", "yuv420p", "-x264-params", "aq-mode=3:aq-strength=0.7:keyint=150:bframes=6"])
    os.remove(master)


def still(scene, t, path, sub=1, quality=88):
    img = looped(scene, Stage(scene.W, scene.H), t, sub)
    cv2.imwrite(path, cv2.cvtColor(img, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_WEBP_QUALITY, quality] if path.endswith(".webp") else [cv2.IMWRITE_JPEG_QUALITY, quality])
