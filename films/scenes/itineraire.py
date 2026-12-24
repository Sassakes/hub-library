"""Les niveaux sont posés avant l'ouverture. Le prix passe de l'un à l'autre : c'est un itinéraire."""
from kit import *
from studio import *


class Film(ChartFilm):
    name, dur, poster = "itineraire", 13.5, 10.8
    steps = [0, 3.4, 6.4, 9.6]
    grid = 25
    yaw = {"w": -13, "t": -8}

    def build(self):
        s = Seq(27624, 17)
        s.go(27650, 16, 3.0).go(27638, 12, 3.0).go(27672, 10, 3.0, cap=27684).go(27628, 12, 3.0, floor=27618).go(27650, 8, 2.6)
        self.o = s.i + 1                                     # l'ouverture
        self.lv = dict(PDH=27712.0, ONH=27686.0, POC=27652.0, ONL=27616.0, PDL=27584.0)
        s.go(27664, 4, 4.0, cap=27682)
        s.go(27682, 4, 3.2, cap=self.lv["ONH"] - 1)
        s.bar(1.5, 9, 1)                                     # au-dessus d'ONH, refusé
        self.i1 = s.i
        s.bar(-9, 1.5, 2).go(27664, 3, 2.8)
        s.go(27654, 4, 2.8)
        s.bar(-3, 1, 1.5)
        self.i2 = s.i                                        # le POC de la veille
        s.go(27664, 4, 2.4, cap=27668).go(27650, 4, 2.4)
        s.bar(-8, 1, 2)
        s.go(27620, 6, 3.0, floor=self.lv["ONL"] + 1)
        s.bar(-3.5, 1, 7)
        self.i3 = s.i                                        # ONL
        s.go(27634, 5, 2.6)
        s.go(27640, 5, 2.4)
        self.s, self.bars = s, s.bars({self.i1: "l"})

    def clock(self, t):
        return keys(t, [(-0.7, self.o - 3.4), (0, self.o - 2), (3.0, self.o - 0.05), (3.4, self.o + 0.6), (5.8, self.i1 + 0.5), (6.6, self.i1 + 1.6), (9.2, self.i2 + 0.8), (11.4, self.i3 + 0.7), (13.5, self.i3 + 8)], lambda x: x)

    def window(self, t, tau):
        n = 60 if self.wide else 33
        v = keys(t, [(0, self.o - n * 0.66), (3.2, self.o - n * 0.60), (13.5, self.i3 + 8 - n * 0.80)], lambda x: x)
        return v, n, 27568, 27728

    shots = {"w": [(0, 0, 0, 0.98), (3.2, 0, 0, 1.0), (5.6, 120, -70, 1.14), (7.0, 120, -60, 1.13), (9.2, 90, 10, 1.07), (11.4, 130, 50, 1.12), (12.8, 20, 0, 1.0), (13.5, 0, 0, 0.98)],
             "t": [(0, 0, 0, 0.98), (3.2, 0, 0, 1.0), (5.6, 18, -46, 1.05), (7.0, 18, -40, 1.05), (9.2, 14, 6, 1.02), (11.4, 18, 34, 1.05), (12.8, 0, 0, 0.99), (13.5, 0, 0, 0.98)]}

    COL = dict(PDH="#ff8aa0", ONH="#7ea0ff", POC=POC, ONL="#7ea0ff", PDL="#ff8aa0")

    def under(self, c, q, t, tau):
        u = self.u
        x = q.X(self.o - 0.5)
        a = seg(t, 0.6, 1.6)
        c.drawRect(skia.Rect.MakeLTRB(q.x, q.y, x, q.y + q.h), fill("#5f86ff", 0.07 * a))
        g = stroke("#ffffff", 1.6 * u, 0.5 * a)
        g.setPathEffect(skia.DashPathEffect.Make([5 * u, 6 * u], 0))
        c.drawLine(x, q.y, x, q.y + q.h, g)
        text(c, "09:30 NY", x + 12 * u, q.y + q.h - 16 * u, 21 * u, INK2, a, 600)

    def over(self, c, q, t, tau):
        s, u = self.s, self.u
        hits = dict(ONH=self.i1, POC=self.i2, ONL=self.i3)
        for j, (n, p) in enumerate(self.lv.items()):
            g = inout(seg(t, 0.2 + 0.28 * j, 1.3 + 0.28 * j))
            on = seg(tau, hits[n] + 0.3, hits[n] + 0.7) if n in hits else 0
            q.level(c, p, None, self.COL[n], (0.55 + 0.45 * on) if g > 0 else 0, g, None, 2.0 + 1.4 * on)
            if n in hits and on > 0:
                k = on * (1 - 0.75 * seg(tau, hits[n] + 2, hits[n] + 5))
                y = q.Y(p)
                halo(c, q.X(hits[n]), y, 74 * u, self.COL[n], k)
                ring(c, q.X(hits[n]), y, (12 + 12 * (1 - on)) * u, "#ffffff", on, 2.6 * u)
        # le chemin parcouru, d'un niveau au suivant
        pts = [(self.o, s.b[self.o][0]), (self.i1, self.lv["ONH"]), (self.i2, self.lv["POC"]), (self.i3, self.lv["ONL"])]
        for (a, pa), (b, pb) in zip(pts, pts[1:]):
            g = seg(tau, a + 0.5, b + 0.5)
            link(c, q, a, pa, b, pb, "#ffffff", 0.0 if t < 9.6 else 0.7 * seg(t, 9.8, 10.6), g, 2.4, (3, 9), False)

    def front(self, c, q, t, tau):
        for j, (n, p) in enumerate(self.lv.items()):
            a = back(seg(t, 0.3 + 0.28 * j, 1.0 + 0.28 * j), 1.1)
            if a > 0:
                tag(c, q.x + q.w - 10 * self.u, q.Y(p), n, self.COL[n], self.u, clamp(a), 1.0, 23, grow=0.85 + 0.15 * a)
