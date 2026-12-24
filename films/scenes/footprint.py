"""Ouvrir une bougie : à chaque prix, les ventes à gauche, les achats à droite. La diagonale, puis la pile."""
from kit import *
from studio import *

FOCUS = [(12, 38), (31, 74), (44, 118), (52, 164), (41, 187), (48, 171), (39, 96), (71, 88), (83, 62), (66, 41), (47, 22), (18, 6)]
TOP = 27652.0


class Film(Scene):
    name, dur, poster = "footprint", 13.0, 11.4
    steps = [0, 2.8, 5.8, 9.2]

    def build(self):
        self.u = 1.0 if self.wide else 1.36
        s = Seq(27628, 12)
        s.go(27616, 12, 3.0).go(27630, 14, 2.8).go(27622, 12, 2.6).go(27640, 14, 2.6)
        s.p = 27639.0
        s.b.append((27637.0, 27643.0, 27634.0, 27641.0))
        s.b.append((27641.0, 27646.0, 27637.0, 27642.0))
        s.b.append((27642.5, 27652.5, 27640.5, 27651.0))
        self.f = len(s.b) - 1
        s.b.append((27651.0, 27654.0, 27648.0, 27653.0))
        s.b.append((27655.0, 27659.0, 27650.0, 27653.0))
        self.s, self.bars = s, s.bars()
        r = random.Random(8)
        self.rows = {}
        for i in range(self.f - 6, len(s.b)):
            o, h, l, k = s.b[i]
            hi, lo = math.floor(h), math.ceil(l)
            n = int(hi - lo) + 1
            mid = (o + k) / 2
            cells = []
            for j in range(n):
                p = hi - j
                v = 230 * math.exp(-((p - mid) / (0.42 * n)) ** 2) * r.uniform(0.75, 1.2)
                b = clamp(0.5 - 0.13 * (1 if k > o else -1) + r.uniform(-0.09, 0.09), 0.2, 0.8)
                cells.append((round(v * b) + 3, round(v * (1 - b)) + 3))
            self.rows[i] = rows_from(hi, 1.0, cells)
        self.rows[self.f] = rows_from(TOP, 1.0, FOCUS)

    def at(self, t):
        u, wide = self.u, self.wide
        P = (1400, 730) if wide else (950, 1160)
        z = inout(seg(t, 2.5, 4.9))                       # l'ouverture : on entre dans la bougie
        geo = {}

        def draw(c):
            x, y, w, h = module(c, 12, 12, P[0] - 24, P[1] - 24, u, PANEL, [NQ, dict(label="GEX", on="gex", dot=True), tf("5m")])
            q = Chart(x, y, w, h, u, axis=122)
            n0, n1 = (54, 3.3) if wide else (29, 1.72)
            n = math.exp(math.log(n0) + (math.log(n1) - math.log(n0)) * z)
            f = self.f
            v0 = f + 0.5 - n * (0.80 + ((0.55 if wide else 0.52) - 0.80) * z)
            span = math.exp(math.log(62) + (math.log(15.2 if wide else 17.6) - math.log(62)) * z)
            mid = 27646.6 + span * (0.268 + 0.232 * z - 0.5)
            q.view(v0, n, mid - span / 2, mid + span / 2)
            q.grid(c, 10 if z < 0.5 else 2)
            geo["q"] = q
            tau = keys(t, [(-0.7, f - 1.4), (0, f - 0.7), (1.9, f + 0.97)], lambda x: x) if t < 10.4 else f + 1 + 0.97 * seg(t, 10.4, 12.8)
            bw = q.w / q.n
            k = seg(z, 0.42, 0.86)
            q.candles(c, self.bars, tau, a=1 - k)
            c.save()
            q.clip(c)
            if k > 0:
                rh = q.Y(0) - q.Y(1.0)
                for i, rows in self.rows.items():
                    xx = q.X(i) - bw * 0.40
                    if xx > q.x + q.w or xx + bw < q.x or i >= tau:
                        continue
                    y0 = q.Y(rows[0][0]) - rh / 2
                    main = i == f
                    dim = 1 if main else 1 - 0.62 * seg(t, 5.0, 5.8)
                    live = 1 if i <= f else clamp((tau - i) * 1.2)
                    rev = (lambda j, d=0.0: out(seg(z, 0.45 + 0.022 * j, 0.80 + 0.022 * j))) if main else (lambda j: k)
                    show = seg(t, 7.6, 8.3) if main else 1
                    footprint_bar(c, xx, bw * 0.80, y0, rh, rows, u, (*self.s.b[i], q.Y), k, dim * live, poc=(t > 9.6 if main else True), imb=not main or t > 8.0, size=26 if wide else 24, reveal=rev)
                    if main:
                        geo["m"] = (xx, y0, rh, bw * 0.80)
            c.restore()
            q.last(c, self.bars.price(tau), a=1 - 0.75 * seg(t, 5.0, 5.8))

        def front(c):
            if "m" not in geo:
                return
            xx, y0, rh, bw = geo["m"]
            stem = 15 * u
            cw = (bw - stem) / 2
            cell = lambda i, side: skia.Rect.MakeXYWH(xx + stem + side * cw, y0 + i * rh, cw, rh)
            # la diagonale : les achats à un prix contre les ventes un cran plus bas
            for j, (i, a, b) in enumerate(((4, 5.9, 7.4), (3, 7.5, 8.25), (5, 8.3, 9.1))):
                g = out(seg(t, a, a + 0.35)) * (1 - seg(t, b, b + 0.3))
                if g <= 0:
                    continue
                r1, r0 = cell(i, 1), cell(i + 1, 0)
                for r, kk in ((r1, "#ffffff"), (r0, "#c4a2ff")):
                    c.drawRRect(skia.RRect.MakeRectXY(r.makeInset(-2 * u, -2 * u), 5 * u, 5 * u), fill(kk, 0.16 * g))
                    c.drawRRect(skia.RRect.MakeRectXY(r.makeInset(-2 * u, -2 * u), 5 * u, 5 * u), stroke(kk, 3 * u, g))
                d = (9 + 5 * (1 - out(seg(t, a, a + 0.5)))) * u      # le coin que les deux cases partagent
                p = skia.Path()
                p.addPoly([skia.Point(r1.left(), r1.bottom() - d), skia.Point(r1.left() + d, r1.bottom()), skia.Point(r1.left(), r1.bottom() + d), skia.Point(r1.left() - d, r1.bottom())], True)
                c.drawPath(p, fill(GOLD, g))
                q_ = FOCUS[i][1] / FOCUS[i + 1][0]
                tag(c, r1.right() + 14 * u, r1.centerY(), f"×{q_:.1f}", GOLD, u, g * seg(t, a + 0.3, a + 0.55), 0.0, 28)
            # trois d'affilée : la zone
            g = inout(seg(t, 9.3, 10.3))
            if g > 0:
                a_, b_ = cell(3, 1), cell(5, 1)
                x1 = geo["q"].x + geo["q"].w
                L = a_.right() + (x1 - a_.right()) * g
                r = skia.Rect.MakeLTRB(a_.left() - 2 * u, a_.top() - 2 * u, L, b_.bottom() + 2 * u)
                c.drawRect(r, fill(GOLD, 0.13))
                for yy in (r.top(), r.bottom()):
                    c.drawLine(r.left(), yy, r.right(), yy, stroke(GOLD, 2.4 * u, 0.95))
                tag(c, L - 10 * u, r.top() - 23 * u, "IMB", GOLD, u, seg(t, 9.8, 10.3), 1.0, 26)

        cam = Cam(
            at=keys(t, [(0, (0, 0, 0)), (2.4, (80 if wide else 10, -20, 0)), (4.9, (60 if wide else 0, 0, 0)), (8.6, (90 if wide else 6, -10, 0)), (12.0, (30 if wide else 0, 0, 0)), (13, (0, 0, 0))]),
            zoom=keys(t, [(0, 0.98), (2.4, 1.05), (4.9, 1.02), (8.6, 1.08 if wide else 1.03), (12.0, 1.0), (13, 0.98)]),
            yaw=(13 if wide else 7) + 2.2 * math.sin(2 * math.pi * t / self.dur),
            pitch=2.2 + 0.8 * math.cos(2 * math.pi * t / self.dur),
            on=(0.5, 0.475),
        )
        return cam, [Panel(*P, draw, sheen=seg(t, 1.0, 3.4) * 1.7 - 0.35, reflect=0.22, over=[(26, front)])], dict(dof=1.1, focus=1.0, bloom=0.42)
