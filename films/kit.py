"""Les modules GexDash, dessinés à la main : Chart, profil GEX, Footprint, DOM, carte gamma…
`u` est l'unité de taille : 1 au format ordinateur, environ 1,4 au format téléphone."""
import math
import random

import skia

from studio import (BLUE, BUY, DOWN, GOLD, GREEN, HEAD, INK, INK2, INK3, PANEL, POC, PRICE, RED, SELL, UP, VIOLET, VOID, Cam, Panel, Scene,
                    clamp, col, fill, inout, keys, lin, mixc, out, outx, rrect, seg, smooth, stroke, text, width)


def fmt(p, d=2):
    return f"{p:,.{d}f}"


# ── Habillage d'un module ──
def module(c, x, y, w, h, u=1.0, bg=PANEL, head=None, tint=None, r=13):
    """Le fond d'un module, son en-tête éventuel. Rend le rectangle utile."""
    r *= u
    c.save()
    c.clipRRect(rrect(x, y, w, h, r), True)
    c.drawRect(skia.Rect.MakeXYWH(x, y, w, h), fill(bg))
    if tint:
        c.drawRect(skia.Rect.MakeXYWH(x, y, w, h), skia.Paint(Shader=lin((x, y), (x + w * 0.6, y + h), [col(tint[0], tint[1]), col(tint[0], 0)])))
    top = 0
    if head:
        top = 54 * u
        c.drawRect(skia.Rect.MakeXYWH(x, y, w, top), fill(HEAD))
        c.drawLine(x, y + top, x + w, y + top, stroke("#ffffff", 1, 0.09))
        header(c, x, y, w, top, u, head)
    c.restore()
    c.drawRRect(rrect(x + 0.5, y + 0.5, w - 1, h - 1, r), stroke("#ffffff", 1, 0.10))
    return x, y + top, w, h - top


def chip(c, x, cy, u, label, on=None, chev=False, dot=False, a=1.0):
    """on : None (éteinte), 'gex', 'blue', 'violet'."""
    s = 20 * u
    hh = 32 * u
    pad = 12 * u
    tw = width(label, s, 500)
    w = pad * 2 + tw + (15 * u if dot else 0) + (19 * u if chev else 0)
    y = cy - hh / 2
    rr = rrect(x, y, w, hh, 7 * u)
    if on == "gex":
        c.drawRRect(rr, skia.Paint(AntiAlias=True, Shader=lin((x, y), (x + w, y), [col("#1f7a48", 0.85), col("#7c2a3c", 0.85)])))
        b = stroke("#ffffff", 1.4 * u)
        b.setShader(lin((x, y), (x + w, y), [col("#4be38d"), col("#ff5a72")]))
        c.drawRRect(rr, b)
    elif on:
        k = {"blue": "#5f86ff", "violet": "#8f63f0", "gold": "#f2b84b"}[on]
        c.drawRRect(rr, fill(k, 0.30))
        c.drawRRect(rr, stroke(k, 1.4 * u, 0.95))
    else:
        c.drawRRect(rr, stroke("#ffffff", 1.1 * u, 0.12))
    tx = x + pad
    if dot:
        k = {"gex": "#4be38d", "blue": "#a9bdff", "violet": "#c9b2ff", "gold": "#ffd98a"}.get(on, "#57536b")
        c.drawCircle(tx + 4 * u, cy, 4 * u, fill(k))
        tx += 15 * u
    text(c, label, tx, cy + s * 0.355, s, INK if on or chev else INK3, a, 600 if chev else 500)
    if chev:
        p = skia.Path()
        cx = x + w - pad - 4 * u
        p.moveTo(cx - 5 * u, cy - 2 * u)
        p.lineTo(cx, cy + 3 * u)
        p.lineTo(cx + 5 * u, cy - 2 * u)
        c.drawPath(p, stroke(INK2, 1.7 * u, 1, True))
    return w


def header(c, x, y, w, h, u, items):
    cy = y + h / 2
    for i in range(3):
        for j in range(2):
            c.drawCircle(x + (15 + j * 7) * u, cy + (i - 1) * 7 * u, 1.6 * u, fill(INK3))
    cx = x + 34 * u
    for it in items:
        cx += chip(c, cx, cy, u, **it) + 8 * u
    gx, gy, r = x + w - 25 * u, cy, 7.2 * u
    c.drawCircle(gx, gy, r, stroke(INK3, 1.6 * u))
    c.drawCircle(gx, gy, r * 0.38, stroke(INK3, 1.5 * u))
    for k in range(8):
        a = k * math.pi / 4
        c.drawLine(gx + math.cos(a) * r, gy + math.sin(a) * r, gx + math.cos(a) * r * 1.32, gy + math.sin(a) * r * 1.32, stroke(INK3, 2.2 * u))


NQ = dict(label="NQ", chev=True)


def tf(s):
    return dict(label=s, chev=True)


def tag(c, x, cy, label, k, u=1.0, a=1.0, align=1.0, size=23, solid=False, dark=None, grow=1.0):
    """Une étiquette de niveau. align=1 : elle finit en x."""
    if a <= 0.004:
        return 0
    s = size * u
    w = (width(label, s, 600) + 22 * u) * grow
    h = s * 1.55 * grow
    x0 = x - w * align
    rr = rrect(x0, cy - h / 2, w, h, 6 * u)
    if solid:
        c.drawRRect(rr, fill(k, a))
        text(c, label, x0 + w / 2, cy + s * 0.355, s * grow, dark or "#15121f", a, 600, 0.5)
    else:
        c.drawRRect(rr, fill(mixc(k, "#0b0914", 0.72), 0.94 * a))
        c.drawRRect(rr, stroke(k, 1.6 * u, 0.95 * a))
        text(c, label, x0 + w / 2, cy + s * 0.355, s * grow, mixc(k, "#ffffff", 0.74), a, 600, 0.5)
    return w


def note(c, x, cy, label, k=INK, u=1.0, a=1.0, align=0.5, size=22):
    """Un mot posé sur le graphique, sur un fond qui le détache."""
    if a <= 0.004:
        return
    s = size * u
    w = width(label, s, 600) + 16 * u
    c.drawRRect(rrect(x - w * align, cy - s * 0.78, w, s * 1.56, 6 * u), fill("#0b0914", 0.78 * a))
    text(c, label, x - w * align + w / 2, cy + s * 0.355, s, k, a, 600, 0.5)


# ── Bougies ──
class Bars:
    """Une suite de bougies. Chacune se forme en direct : ouverture, un extrême, l'autre, clôture."""

    def __init__(self, ohlc, order=None):
        self.b = [tuple(x) for x in ohlc]
        self.order = order or {}

    def __len__(self):
        return len(self.b)

    def path(self, i):
        o, h, l, k = self.b[i]
        first = self.order.get(i, "l" if k >= o else "h")
        return (o, l, h, k) if first == "l" else (o, h, l, k)

    def price(self, tau):
        i = int(clamp(math.floor(tau), 0, len(self.b) - 1))
        f = clamp(tau - i)
        p = self.path(i)
        ts = (0, 0.24, 0.7, 1.0)
        for a in range(3):
            if f <= ts[a + 1]:
                v = p[a] + (p[a + 1] - p[a]) * smooth(seg(f, ts[a], ts[a + 1]))
                return v + math.sin(tau * 17) * 0.035 * (self.b[i][1] - self.b[i][2]) * math.sin(math.pi * f)
        return p[3]

    def live(self, i, f):
        """L'état de la bougie i quand la fraction f est écoulée."""
        if f >= 1:
            return self.b[i]
        o = self.b[i][0]
        hi = lo = o
        n = max(2, int(24 * f))
        for j in range(n + 1):
            v = self.price(i + f * j / n)
            hi, lo = max(hi, v), min(lo, v)
        return o, hi, lo, self.price(i + f * 0.9999)


def walk(points, seed=1, vol=5.0, wick=0.75, step=0.25):
    """Des bougies naturelles qui passent par `points` : [(indice, prix), …]."""
    r = random.Random(seed)
    n = points[-1][0] + 1
    tgt = []
    for i in range(n):
        for a, b in zip(points, points[1:]):
            if i <= b[0]:
                k = seg(i, a[0], b[0])
                tgt.append(a[1] + (b[1] - a[1]) * (k * 0.55 + smooth(k) * 0.45))
                break
    e, o, bars = 0.0, points[0][1], []
    pins = {i for i, _ in points}
    for i in range(n):
        e = e * 0.5 + r.gauss(0, vol * 0.75)
        k = tgt[i] + (0 if i in pins else e)
        k = round(k / step) * step
        hi = max(o, k) + abs(r.gauss(0, vol * wick)) + step
        lo = min(o, k) - abs(r.gauss(0, vol * wick)) - step
        bars.append((o, round(hi / step) * step, round(lo / step) * step, k))
        o = k
    return bars


class Chart:
    """Le Chart : une fenêtre [v0, v0+n] de bougies, une échelle [lo, hi]."""

    def __init__(self, x, y, w, h, u=1.0, axis=108, foot=40, d=2):
        self.x, self.y, self.h0 = x, y, h
        self.ax = axis * u if axis else 0
        self.ft = foot * u if foot else 0
        self.w, self.h, self.u, self.d = w - self.ax, h - self.ft, u, d
        self.v0, self.n, self.lo, self.hi = 0, 60, 0, 1

    def view(self, v0, n, lo, hi):
        self.v0, self.n, self.lo, self.hi = v0, n, lo, hi
        return self

    def X(self, i):
        return self.x + (i - self.v0 + 0.5) * self.w / self.n

    def Y(self, p):
        return self.y + (self.hi - p) / (self.hi - self.lo) * self.h

    def clip(self, c, axis=False):
        c.clipRect(skia.Rect.MakeXYWH(self.x, self.y, self.w + (self.ax if axis else 0), self.h + (self.ft if axis else 0)))

    def grid(self, c, step, times=(), a=1.0):
        p = math.ceil(self.lo / step) * step
        while p < self.hi:
            y = self.Y(p)
            c.drawLine(self.x, y, self.x + self.w, y, stroke("#ffffff", 1, 0.045 * a))
            if self.ax and self.y + 14 * self.u < y < self.y + self.h - 6 * self.u:
                text(c, fmt(p, self.d), self.x + self.w + 14 * self.u, y + 7 * self.u, 19.5 * self.u, INK3, a, 500)
            p += step
        for i, s in times:
            x = self.X(i)
            if self.x + 30 < x < self.x + self.w - 20 and self.ft:
                text(c, s, x, self.y + self.h + 27 * self.u, 18.5 * self.u, INK3, a, 500, 0.5)

    def candles(self, c, bars, tau, up=UP, down=DOWN, a=1.0, dim=None, body=0.64):
        bw = self.w / self.n
        i0, i1 = max(0, int(self.v0) - 1), min(len(bars), int(self.v0 + self.n) + 2)
        c.save()
        self.clip(c)
        for i in range(i0, i1):
            if i >= tau:
                break
            o, hi, lo, k = bars.live(i, tau - i)
            g = up if k >= o else down
            al = a * (dim(i) if dim else 1)
            x = self.X(i)
            c.drawLine(x, self.Y(hi), x, self.Y(lo), stroke(g, max(1.6, bw * 0.10), 0.95 * al))
            y0, y1 = self.Y(max(o, k)), self.Y(min(o, k))
            c.drawRRect(rrect(x - bw * body / 2, y0, bw * body, max(2.2, y1 - y0), min(2.5, bw * 0.08)), fill(g, al))
        c.restore()

    def level(self, c, p, label, k, a=1.0, grow=1.0, dash=None, w=2.2, x0=None, size=23, side=1.0, bandw=0.0):
        """Une ligne de niveau et son étiquette. grow : la ligne se tire depuis l'étiquette."""
        if a <= 0.004:
            return
        y = self.Y(p)
        xa = self.x if x0 is None else x0
        xb = self.x + self.w
        xs = xb - (xb - xa) * grow
        if bandw:
            h = abs(self.Y(p + bandw) - y)
            c.drawRect(skia.Rect.MakeLTRB(xs, y - h, xb, y + h), fill(k, 0.13 * a))
            for s in (-1, 1):
                c.drawLine(xs, y + s * h, xb, y + s * h, stroke(k, 1.1, 0.35 * a))
        g = stroke(k, w * self.u, 0.92 * a)
        if dash:
            g.setPathEffect(skia.DashPathEffect.Make([dash[0] * self.u, dash[1] * self.u], 0))
        c.drawLine(xs, y, xb, y, g)
        if label:
            tag(c, xb - 8 * self.u, y, label, k, self.u, a, 1.0, size)

    def last(self, c, p, k=PRICE, a=1.0, shown=None):
        """`shown` : le prix écrit, quand il doit rester fixe pendant une image."""
        y = self.Y(p)
        p = round((p if shown is None else shown) * 4) / 4
        g = stroke(k, 1.2 * self.u, 0.5 * a)
        g.setPathEffect(skia.DashPathEffect.Make([2.5 * self.u, 4 * self.u], 0))
        c.drawLine(self.x, y, self.x + self.w, y, g)
        if self.ax:
            s = 20 * self.u
            c.drawRRect(rrect(self.x + self.w + 5 * self.u, y - s * 0.8, self.ax - 9 * self.u, s * 1.6, 5 * self.u), fill(k, a))
            text(c, fmt(p, self.d), self.x + self.w + self.ax / 2, y + s * 0.355, s, "#1d1804", a, 600, 0.5)


# ── Profil GEX : le gamma par strike ──
def gex_profile(c, x, y, w, h, chart, strikes, u=1.0, k=1.0, unit=None, x0=0.22, vmax=None, hot=None, a=1.0):
    """strikes : [(prix, valeur)], valeur > 0 en vert. Partage l'échelle de prix de `chart`."""
    ax = x + w * x0
    m = vmax or max(abs(v) for _, v in strikes)
    step = abs(strikes[1][0] - strikes[0][0]) if len(strikes) > 1 else 5
    bh = max(2.0, abs(chart.Y(0) - chart.Y(step)) * 0.66)
    c.save()
    c.clipRect(skia.Rect.MakeXYWH(x, y, w, h))
    for p, v in strikes:
        yy = chart.Y(p)
        if yy < y - bh or yy > y + h + bh:
            continue
        L = abs(v) / m * (w * (1 - x0) - 26 * u) * k
        g = GREEN if v > 0 else RED
        b = 1.0 if hot is None else hot(p, v)
        if L < 1:
            continue
        c.drawRRect(rrect(ax, yy - bh / 2, L, bh, bh * 0.25), skia.Paint(AntiAlias=True, Shader=lin((ax, 0), (ax + L, 0), [col(g, 0.22 * a * b), col(g, 0.78 * a * b)])))
        cap = min(L, 7 * u)
        c.drawRRect(rrect(ax + L - cap, yy - bh / 2, cap, bh, bh * 0.25), fill(mixc(g, "#ffffff", 0.35), 0.9 * a * b))
    c.drawLine(ax, y, ax, y + h, stroke("#ffffff", 1.4, 0.22 * a))
    c.restore()
    return ax


def bump(p, mid, wide, amp):
    return amp * math.exp(-((p - mid) / wide) ** 2)


# ── Footprint : vendeurs à gauche, acheteurs à droite, à chaque prix ──
def analyse(rows):
    """rows : [(prix, bid, ask), …] du haut vers le bas. Déséquilibres en diagonale, POC."""
    buy, sell = set(), set()
    for i, (p, b, a) in enumerate(rows):
        if i + 1 < len(rows) and a >= 3 * max(1, rows[i + 1][1]) and a >= 40:
            buy.add(i)
        if i > 0 and b >= 3 * max(1, rows[i - 1][2]) and b >= 40:
            sell.add(i)
    poc = max(range(len(rows)), key=lambda i: rows[i][1] + rows[i][2])
    return buy, sell, poc


def footprint_bar(c, x, w, y0, rh, rows, u=1.0, ohlc=None, k=1.0, a=1.0, poc=True, imb=True, size=20, reveal=None, frame=True, glow=None, only=None):
    """Une bougie ouverte. x : le bord gauche ; y0 : le haut de la première rangée ; rh : sa hauteur.
    reveal(i) ∈ [0,1] fait apparaître les rangées ; glow(i, côté) éclaire une cellule."""
    buy, sell, pc = analyse(rows)
    stem = 15 * u
    cw = (w - stem) / 2
    m = max(max(r[1], r[2]) for r in rows)
    s = min(size * u, rh * 0.74)
    for i, (p, b, ak) in enumerate(rows):
        r = reveal(i) if reveal else 1.0
        if r <= 0.01:
            continue
        y = y0 + i * rh
        al = a * r
        xb, xa = x + stem + (1 - r) * cw * 0.5, x + stem + cw
        for side, v, xx, on, base in ((0, b, xb, i in sell, SELL), (1, ak, xa, i in buy, BUY)):
            q = v / m
            g = glow(i, side) if glow else 0.0
            strong = imb and on
            box = skia.Rect.MakeXYWH(xx + 1, y + 1, cw - 2, rh - 2)
            if side == 0:
                c.drawRect(box, fill(mixc("#1a1030", SELL, 0.10 + 0.55 * q if not strong else 0.86), 0.96 * al))
            else:
                c.drawRect(box, fill("#e9e8f2" if strong else mixc("#1b1b26", "#8c8c9c", 0.06 + 0.62 * q), 0.96 * al))
            if strong:
                c.drawRect(box, stroke("#d9c8ff" if side == 0 else "#ffffff", 1.6 * u, 0.95 * al))
            if g > 0:
                c.drawRect(box, fill("#ffffff", 0.22 * g * al))
                c.drawRect(box, stroke(GOLD, 2.6 * u, g * al))
            ink = "#ffffff" if strong and side == 0 else "#0c0a15" if strong else mixc("#8d89a3", "#ffffff", clamp(0.25 + q * 1.4))
            text(c, str(v), xx + cw - 9 * u if side == 0 else xx + 9 * u, y + rh / 2 + s * 0.355, s, ink, al, 600 if strong or q > 0.5 else 500, 1.0 if side == 0 else 0.0)
    if poc and (reveal is None or reveal(pc) > 0.6):
        c.drawRect(skia.Rect.MakeXYWH(x + stem, y0 + pc * rh, cw * 2, rh), stroke(POC, 2.4 * u, a * k))
    if frame and ohlc:
        o, h, l, cl, py = ohlc
        cx = x + stem * 0.42
        g = BUY if cl >= o else SELL
        c.drawLine(cx, py(h), cx, py(l), stroke(g, 1.6 * u, a))
        t0, t1 = py(max(o, cl)), py(min(o, cl))
        c.drawRect(skia.Rect.MakeLTRB(cx - 5 * u, t0, cx + 5 * u, max(t1, t0 + 2)), fill("#0c0a15", a))
        c.drawRect(skia.Rect.MakeLTRB(cx - 5 * u, t0, cx + 5 * u, max(t1, t0 + 2)), stroke(g, 2 * u, a))
        if poc:
            c.drawRect(skia.Rect.MakeXYWH(cx - 5 * u, y0 + pc * rh + 2, 10 * u, rh - 4), fill(POC, a * k))
    return cw, stem


def rows_from(hi, step, cells):
    """cells : [(bid, ask), …] du haut vers le bas."""
    return [(hi - i * step, b, a) for i, (b, a) in enumerate(cells)]


# ── Volets sous le graphique ──
def pane(c, x, y, w, h, label, u=1.0, axis=0, value=None, vk=INK):
    c.drawLine(x, y, x + w + axis, y, stroke("#ffffff", 1, 0.10))
    text(c, label, x + 14 * u, y + 27 * u, 19 * u, INK2, 1, 600)
    if value is not None:
        text(c, value, x + 14 * u + width(label, 19 * u, 600) + 12 * u, y + 27 * u, 19 * u, vk, 1, 600)


def curve(c, pts, k, w=3.0, a=1.0, base=None, area=0.20, dot=0.0):
    """Une courbe et l'aire dessous. pts : [(x, y), …]."""
    if len(pts) < 2:
        return
    p = skia.Path()
    p.moveTo(*pts[0])
    for q in pts[1:]:
        p.lineTo(*q)
    if base is not None and area > 0:
        f = skia.Path(p)
        f.lineTo(pts[-1][0], base)
        f.lineTo(pts[0][0], base)
        f.close()
        top = min(q[1] for q in pts)
        c.drawPath(f, skia.Paint(AntiAlias=True, Shader=lin((0, top), (0, base), [col(k, area * a), col(k, 0)])))
    c.drawPath(p, stroke(k, w, a, True))
    if dot:
        c.drawCircle(*pts[-1], dot * 2.2, fill(k, 0.25 * a))
        c.drawCircle(*pts[-1], dot, fill("#ffffff", a))


def deltas(c, q, y, h, vals, tau, u=1.0, up=BUY, down=SELL, a=1.0, m=None):
    """Un histogramme du delta, barre par barre, sous le graphique `q`."""
    mid = y + h / 2
    bw = q.w / q.n
    m = m or max(abs(v) for v in vals)
    c.drawLine(q.x, mid, q.x + q.w, mid, stroke("#ffffff", 1, 0.12))
    for i in range(max(0, int(q.v0) - 1), min(len(vals), int(tau) + 1)):
        f = clamp(tau - i)
        v = vals[i] * f
        L = abs(v) / m * (h / 2 - 6 * u)
        xx = q.X(i)
        if xx < q.x:
            continue
        c.drawRect(skia.Rect.MakeXYWH(xx - bw * 0.32, mid - L if v > 0 else mid, bw * 0.64, max(1.0, L)), fill(up if v > 0 else down, 0.92 * a))


# ── DOM : le carnet au centre, ce qui s'échange de part et d'autre ──
class Dom:
    """Colonnes : Bid · vendu · prix · acheté · Ask."""

    def __init__(self, x, y, w, h, top, rows, u=1.0, tick=0.25, heads=("Bid", "▼", "", "▲", "Ask"), cols=(0.20, 0.19, 0.22, 0.19, 0.20)):
        self.x, self.y, self.w, self.u, self.top, self.n, self.tick = x, y, w, u, top, rows, tick
        self.hd = 44 * u
        self.rh = (h - self.hd - 10 * u) / rows
        self.heads = heads
        self.cx = [x]
        for q in cols:
            self.cx.append(self.cx[-1] + q * w)

    def row(self, p):
        return self.y + self.hd + (self.top - p) / self.tick * self.rh

    def price(self, i):
        return self.top - i * self.tick

    def draw(self, c, get, last, m=60.0, hot=None):
        """get(prix) → (bid, vendu, acheté, ask) ; hot(prix) ∈ [0,1] : la rangée mise en avant."""
        u, cx = self.u, self.cx
        c.drawRect(skia.Rect.MakeLTRB(cx[2], self.y, cx[3], self.y + self.hd + self.rh * self.n), fill("#241a47", 0.55))
        for i, s in enumerate(self.heads):
            mx = (cx[i] + cx[i + 1]) / 2
            if s in ("▼", "▲"):
                d = 1 if s == "▼" else -1
                p = skia.Path()
                p.moveTo(mx - 7 * u, self.y + (22 - 5 * d) * u)
                p.lineTo(mx + 7 * u, self.y + (22 - 5 * d) * u)
                p.lineTo(mx, self.y + (22 + 6 * d) * u)
                p.close()
                c.drawPath(p, fill("#a374ff" if d > 0 else BUY, 0.9))
            elif s:
                text(c, s, mx, self.y + 29 * u, 19 * u, INK2, 1, 500, 0.5)
        for i in range(self.n):
            p = self.price(i)
            b, vs, vb, ak = get(p)
            y = self.row(p)
            mid = y + self.rh / 2
            hh = self.rh - 5 * u
            s = min(20.5 * u, self.rh * 0.62)
            h = hot(p) if hot else 0.0
            if h > 0:
                c.drawRect(skia.Rect.MakeLTRB(self.x, y, self.x + self.w, y + self.rh), fill(GOLD, 0.10 * h))
                for yy in (y, y + self.rh):
                    c.drawLine(self.x, yy, self.x + self.w, yy, stroke(GOLD, 1.5 * u, 0.75 * h))
            for v, j, side, k, strong in ((b, 0, 1, "#a3a2b4", "#ffffff"), (vs, 1, 1, "#6a42ad", "#a374ff"), (vb, 3, 0, "#77768a", "#e9e9f2"), (ak, 4, 0, "#7646bb", "#b48bff")):
                if v <= 0:
                    continue
                q = clamp(v / m)
                L = max(14 * u, q * (cx[j + 1] - cx[j] - 16 * u))
                kk = mixc(k, strong, clamp((q - 0.55) * 2.2))
                x0 = cx[j + 1] - 6 * u - L if side else cx[j] + 6 * u
                c.drawRect(skia.Rect.MakeXYWH(x0, y + 2.5 * u, L, hh), fill(kk, 0.92))
                dark = q > 0.72 and j in (0, 3)
                text(c, str(int(v)), cx[j + 1] - 14 * u if side else cx[j] + 14 * u, mid + s * 0.355, s, "#0d0a18" if dark else "#ffffff", 1, 600, 1.0 if side else 0.0)
            on = abs(p - last) < 1e-6
            if on:
                c.drawRRect(rrect(cx[2] + 4 * u, y + 1.5 * u, cx[3] - cx[2] - 8 * u, self.rh - 3 * u, 4 * u), fill("#f1eff8"))
            text(c, fmt(p), (cx[2] + cx[3]) / 2, mid + s * 0.355, s, "#0d0a18" if on else "#cfcbe0", 1, 600 if on else 500, 0.5)


# ── La carte gamma dans le temps (module Flux) ──
def bands(c, q, strikes, x0, x1, a=1.0, thick=11.0):
    """strikes : [(prix, force −1…1 ou fonction de x ∈ [0,1])]. Vert : amortit ; rouge : accélère ; or : la plus grosse."""
    n = 24
    for s in strikes:
        p, v = s[0], s[1]
        k0 = s[2] if len(s) > 2 else None
        y = q.Y(p)
        if y < q.y - 20 or y > q.y + q.h + 20:
            continue
        f = v if callable(v) else (lambda _, v=v: v)
        vals = [f(i / (n - 1)) for i in range(n)]
        g = k0 or ("#46d6b4" if sum(vals) > 0 else "#ff5872")
        h = thick * q.u * (0.55 + 0.75 * max(abs(x) for x in vals))
        horiz = lin((x0, 0), (x1, 0), [col(mixc(g, "#ffffff", 0.35 * clamp(abs(x)) ** 3), min(0.95, clamp(abs(x)) ** 0.72 * 0.9) * a) for x in vals], [i / (n - 1) for i in range(n)])
        vert = lin((0, y - h), (0, y + h), [col("#ffffff", 0), col("#ffffff", 0.35), col("#ffffff", 1), col("#ffffff", 0.35), col("#ffffff", 0)], [0, 0.3, 0.5, 0.7, 1])
        c.drawRect(skia.Rect.MakeLTRB(x0, y - h, x1, y + h), skia.Paint(Shader=skia.Shaders.Blend(skia.BlendMode.kModulate, horiz, vert)))


# ── Écrire des bougies : précises quand la leçon l'exige, naturelles entre deux ──
class Seq:
    def __init__(self, p, seed=1, tick=0.25):
        self.p, self.r, self.tick, self.b = p, random.Random(seed), tick, []

    @property
    def i(self):
        return len(self.b) - 1

    def _q(self, v):
        return round(v / self.tick) * self.tick

    def bar(self, d, up=1.0, dn=1.0):
        """Une bougie : d = clôture − ouverture, puis les deux mèches."""
        o = self.p
        k = self._q(o + d)
        self.b.append((o, self._q(max(o, k) + up), self._q(min(o, k) - dn), k))
        self.p = k
        return self

    def go(self, to, n, vol=4.0, wick=0.7, cap=None, floor=None):
        """n bougies ordinaires jusqu'à `to`. cap / floor : ce que ni corps ni mèche ne dépassent."""
        a, e = self.p, 0.0
        for j in range(1, n + 1):
            k = j / n
            e = e * 0.45 + self.r.gauss(0, vol * 0.8)
            v = a + (to - a) * (k * 0.5 + smooth(k) * 0.5) + (0 if j == n else e)
            if cap is not None:
                v = min(v, cap - self.tick * 4)
            if floor is not None:
                v = max(v, floor + self.tick * 4)
            v = self._q(v)
            o = self.p
            hi = max(o, v) + abs(self.r.gauss(0, vol * wick)) + self.tick
            lo = min(o, v) - abs(self.r.gauss(0, vol * wick)) - self.tick
            if cap is not None:
                hi = min(hi, max(cap, o, v))
            if floor is not None:
                lo = max(lo, min(floor, o, v))
            self.b.append((o, self._q(hi), self._q(lo), v))
            self.p = v
        return self

    def hi(self, i=None):
        return self.b[self.i if i is None else i][1]

    def lo(self, i=None):
        return self.b[self.i if i is None else i][2]

    def bars(self, order=None):
        return Bars(self.b, order)


# ── Repères sur le graphique ──
def swing(c, q, i, p, label, k, side=1, a=1.0, size=22, gap=26):
    """Un sommet (side=1, au-dessus) ou un creux (side=−1, en dessous) nommé."""
    if a <= 0.004:
        return
    u = q.u
    y = q.Y(p) - side * (gap * u + 8 * u * (1 - a))
    tag(c, q.X(i), y, label, k, u, a, 0.5, size)


def hline(c, q, p, i0, i1, k, a=1.0, grow=1.0, dash=None, w=2.2):
    """Un trait horizontal entre deux bougies ; grow : il se tire vers la droite."""
    if a <= 0.004 or grow <= 0:
        return
    x0, x1 = q.X(i0), q.X(i1)
    g = stroke(k, w * q.u, a)
    if dash:
        g.setPathEffect(skia.DashPathEffect.Make([dash[0] * q.u, dash[1] * q.u], 0))
    c.drawLine(x0, q.Y(p), x0 + (x1 - x0) * grow, q.Y(p), g)


def link(c, q, i0, p0, i1, p1, k, a=1.0, grow=1.0, w=3.0, dash=None, ends=True):
    """Une droite entre deux points du graphique."""
    if a <= 0.004 or grow <= 0:
        return
    x0, y0, x1, y1 = q.X(i0), q.Y(p0), q.X(i1), q.Y(p1)
    g = stroke(k, w * q.u, a, True)
    if dash:
        g.setPathEffect(skia.DashPathEffect.Make([dash[0] * q.u, dash[1] * q.u], 0))
    c.drawLine(x0, y0, x0 + (x1 - x0) * grow, y0 + (y1 - y0) * grow, g)
    if ends:
        c.drawCircle(x0, y0, 5 * q.u, fill(k, a))
        if grow >= 1:
            c.drawCircle(x1, y1, 5 * q.u, fill(k, a))


def zone(c, q, i0, i1, p0, p1, k, a=1.0, grow=1.0, label=None, mid=None, fillk=0.20, size=22, at=1.0, edge=0.8):
    """Une zone de prix, de la bougie i0 à la bougie i1. mid : le nom de sa moitié."""
    if a <= 0.004 or grow <= 0:
        return
    x0, x1 = q.X(i0), q.X(i1)
    x1 = x0 + (x1 - x0) * grow
    y0, y1 = q.Y(max(p0, p1)), q.Y(min(p0, p1))
    c.drawRect(skia.Rect.MakeLTRB(x0, y0, x1, y1), skia.Paint(Shader=lin((x0, 0), (x1, 0), [col(k, fillk * 1.5 * a), col(k, fillk * 0.8 * a)])))
    for y in (y0, y1):
        c.drawLine(x0, y, x1, y, stroke(k, 1.7 * q.u, edge * a))
    if mid is not None:
        g = stroke("#ffffff", 1.6 * q.u, 0.8 * a)
        g.setPathEffect(skia.DashPathEffect.Make([7 * q.u, 6 * q.u], 0))
        c.drawLine(x0, (y0 + y1) / 2, x1, (y0 + y1) / 2, g)
        if mid:
            text(c, mid, x1 - 12 * q.u, (y0 + y1) / 2 - 7 * q.u, 20 * q.u, "#ffffff", 0.95 * a * seg(grow, 0.6, 1), 600, 1.0)
    if label:
        tag(c, x0 + (x1 - x0) * at - (0 if at else -6 * q.u), y0 - 21 * q.u, label, k, q.u, a * seg(grow, 0.3, 0.7), 1.0 if at else 0.0, size)


def halo(c, x, y, r, k, a=1.0):
    """Une lueur ronde, pour attirer l'œil sur un point."""
    if a <= 0.004:
        return
    c.drawCircle(x, y, r, skia.Paint(AntiAlias=True, Shader=skia.GradientShader.MakeRadial(skia.Point(x, y), r, [col(k, 0.55 * a), col(k, 0.18 * a), col(k, 0)], [0, 0.45, 1])))


def ring(c, x, y, r, k, a=1.0, w=3.0):
    if a > 0.004:
        c.drawCircle(x, y, r, stroke(k, w, a))


def session(c, q, i0, i1, label, k, a=1.0, fillk=0.10, top=True, size=22):
    """Une séance : un voile de couleur sur toute la hauteur, son nom en haut."""
    if a <= 0.004:
        return
    x0, x1 = q.X(i0 - 0.5), q.X(i1 + 0.5)
    c.drawRect(skia.Rect.MakeLTRB(x0, q.y, x1, q.y + q.h), skia.Paint(Shader=lin((0, q.y), (0, q.y + q.h), [col(k, fillk * 1.7 * a), col(k, fillk * 0.35 * a)])))
    c.drawLine(x0, q.y, x0, q.y + q.h, stroke(k, 1.4 * q.u, 0.55 * a))
    s = size * q.u
    xx = max(x0, q.x)
    if x1 - xx > width(label, s, 600) + 24 * q.u:
        text(c, label, xx + 14 * q.u, q.y + (32 if top else q.h / q.u - 16) * q.u, s, mixc(k, "#ffffff", 0.5), a, 600)


def pips(c, q, i0, i1, p, k, n, side=1, a=1.0, hit=None, spread=26, seed=3):
    """Des ordres stop posés derrière un sommet (side=1) ou un creux : une nuée de petits traits.
    hit(j) ∈ [0,1] : l'ordre j est déclenché."""
    r = random.Random(seed)
    u = q.u
    for j in range(n):
        x = q.X(i0 + (i1 - i0) * (j + r.random()) / n)
        d = (7 + spread * r.random() ** 1.3) * u
        y = q.Y(p) - side * d
        h = hit(j) if hit else 0.0
        if h >= 1:
            continue
        w = 11 * u
        yy = y - side * h * 34 * u
        c.drawRRect(rrect(x - w / 2, yy - 2.6 * u, w, 5.2 * u, 2.6 * u), fill(mixc(k, "#ffffff", 0.15 + 0.85 * h), a * (1 - h * h)))


class ChartFilm(Scene):
    """Un Chart seul dans le noir. La scène donne ses bougies, l'heure qu'il est (clock), la fenêtre
    montrée (window), les plans de la caméra (shots) et ce qui se dessine par-dessus."""

    head = [NQ, dict(label="GEX", on="gex", dot=True), tf("5m")]
    size = {"w": (1400, 730), "t": (950, 1160)}
    yaw = {"w": -14, "t": -8}
    grid, axis, foot, times, price, low = 25, 122, 40, (), True, 0.0
    shots = {"w": [(0, 0, 0, 1.0)], "t": [(0, 0, 0, 1.0)]}
    reflect, dof = 0.22, 1.25

    def __init__(self, f):
        self.u = 1.0 if f == "w" else 1.42
        super().__init__(f)

    def clock(self, t):
        return len(self.bars)

    def window(self, t, tau):
        raise NotImplementedError

    def under(self, c, q, t, tau):
        pass

    def over(self, c, q, t, tau):
        pass

    def front(self, c, q, t, tau):
        pass

    def below(self, c, x, y, w, h, q, t, tau):
        """Le volet du bas, si `low` lui réserve une part de la hauteur."""

    def dim(self, t):
        return None

    def body(self, c, t, x, y, w, h, hd=None):
        tau = self.clock(t)
        x, y, w, h = module(c, x, y, w, h, self.u, PANEL, hd or self.head)
        lh = h * self.low
        q = Chart(x, y, w, h - lh, self.u, axis=self.axis, foot=0 if self.low else self.foot)
        q.view(*self.window(t, tau))
        self.q = q
        q.grid(c, self.grid, self.times)
        c.save()
        q.clip(c)
        self.under(c, q, t, tau)
        c.restore()
        q.candles(c, self.bars, tau, dim=self.dim(t))
        c.save()
        q.clip(c)
        self.over(c, q, t, tau)
        c.restore()
        if self.price:
            q.last(c, self.bars.price(self.clock(self.now)), shown=self.bars.price(self.clock(self.tick())))
        if self.low:
            self.below(c, x, y + h - lh, q.w, lh, q, t, tau)
        return q

    def camera(self, t):
        w = 2 * math.pi * t / self.dur
        x, y, z = keys(t, [(k[0], tuple(k[1:4])) for k in self.shots[self.fmt]])
        return Cam(at=(x, y, 0), zoom=z, yaw=self.yaw[self.fmt] + 2.2 * math.sin(w), pitch=2.2 + 0.8 * math.cos(w), on=(0.5, 0.475))

    def at(self, t):
        P = self.size[self.fmt]
        pan = Panel(*P, lambda c: self.body(c, t, 12, 12, P[0] - 24, P[1] - 24), sheen=seg(t, 1.0, 3.6) * 1.7 - 0.35, reflect=self.reflect)
        pan.over = [(34, lambda c: self.front(c, self.q, t, self.clock(t)))]
        return self.camera(t), [pan], dict(dof=self.dof, focus=1.0, bloom=0.5)


def cell(c, sc, x, y, w, h, bars, tau, win, now=None, head=None, u=1.0, step=25, axis=118, foot=0, deltas_=None, dh=0.24, under=None, over=None, m=None, d=2):
    """Un petit module Chart, avec ou sans volet de delta. Rend le graphique, pour s'y repérer."""
    x, y, w, h = module(c, x, y, w, h, u, PANEL, head or [NQ, tf("5m")])
    lh = h * dh if deltas_ else 0
    q = Chart(x, y, w, h - lh, u, axis=axis, foot=foot, d=d).view(*win)
    q.grid(c, step)
    c.save()
    q.clip(c)
    if under:
        under(c, q)
    c.restore()
    q.candles(c, bars, tau)
    c.save()
    q.clip(c)
    if over:
        over(c, q)
    c.restore()
    if now is not None:
        q.last(c, bars.price(now[0]), shown=bars.price(now[1]))
    if deltas_:
        pane(c, x, y + h - lh, w - q.ax, lh, "Delta", u, q.ax)
        c.save()
        c.clipRect(skia.Rect.MakeXYWH(x, y + h - lh, q.w, lh))
        deltas(c, q, y + h - lh + 4 * u, lh - 8 * u, deltas_, tau, u, m=m)
        c.restore()
    return q
