"""Trois bougies, un vide. Le prix revient le combler ; s'il clôture de l'autre côté, la zone s'inverse."""
from kit import *
from studio import *


class Film(ChartFilm):
    name, dur, poster = "fvg", 13.0, 6.9
    steps = [0, 3.0, 5.6, 9.3]
    grid = 10

    def build(self):
        s = Seq(27608, 14)
        s.go(27600, 12, 2.2, cap=27614).go(27604, 10, 2.0, cap=27611, floor=27594)
        s.bar(3.5, 1.5, 2)
        self.a = s.i                       # bougie 1 : son plus haut
        s.bar(19, 1.5, 1)
        s.bar(5, 2.5, 3.5)                 # bougie 3 : son plus bas reste au-dessus
        self.g0, self.g1 = s.hi(self.a), s.lo(self.a + 2)
        ce = (self.g0 + self.g1) / 2
        s.go(27646, 6, 2.0, floor=self.g1 + 3)
        s.go(27630, 4, 1.8, floor=self.g1 + 2)
        s.bar(-6, 1, 0)
        s.b[-1] = (s.b[-1][0], s.b[-1][1], ce - 0.5, self.g1 + 1)
        s.p = self.g1 + 1
        self.tap = s.i
        s.go(27640, 4, 1.8, floor=self.g1 - 1).go(27633, 4, 2.0, floor=self.g1 + 3)
        s.bar(-5, 1.5, 1).bar(self.g0 - 5 - (s.p), 1, 2)
        self.inv = s.i
        s.bar(-4.5, 1, 1.5)
        s.bar(3.5, 1, 1).bar(5, 0, 1)
        s.b[-1] = (s.b[-1][0], ce + 0.5, s.b[-1][2], self.g0 - 1)
        s.p = self.g0 - 1
        self.back = s.i
        s.go(27588, 6, 2.2, cap=self.g0)
        s.go(27584, 4, 2.0)
        self.ce, self.s, self.bars = ce, s, s.bars()

    def clock(self, t):
        a = self.a
        return keys(t, [(-0.7, a - 1.2), (0, a + 0.15), (1.0, a + 1.02), (2.0, a + 2.02), (3.0, a + 3), (5.6, self.tap - 1.2), (7.0, self.tap + 0.97), (9.2, self.inv + 0.02), (10.2, self.inv + 0.97), (13, self.inv + 8.2)], lambda x: x)

    def window(self, t, tau):
        w = self.wide
        n = keys(t, [(0, 22 if w else 12), (3.0, 22 if w else 12), (5.6, 40 if w else 21), (13, 42 if w else 23)])
        lo, hi = keys(t, [(0, (27590, 27642)), (3.0, (27590, 27642)), (5.4, (27590, 27654)), (9.0, (27586, 27652)), (12.0, (27576, 27646))])
        return tau - n * keys(t, [(0, 0.62), (3.0, 0.66), (5.6, 0.80)]), n, lo, hi

    shots = {"w": [(0, 0, 0, 1.0), (2.9, 40, -10, 1.12), (4.4, 44, -8, 1.13), (6.6, 110, 0, 1.10), (8.4, 100, 0, 1.06), (10.4, 150, 20, 1.14), (12.2, 70, 10, 1.03), (13, 0, 0, 1.0)],
             "t": [(0, 0, 0, 1.0), (2.9, 14, -10, 1.06), (4.4, 14, -8, 1.06), (6.6, 34, 0, 1.05), (8.4, 30, 0, 1.03), (10.4, 40, 16, 1.06), (12.2, 14, 6, 1.0), (13, 0, 0, 1.0)]}

    def under(self, c, q, t, tau):
        u, a = self.u, self.a
        g = inout(seg(t, 2.4, 3.6))
        if g <= 0:
            return
        flip = seg(tau, self.inv + 0.7, self.inv + 1.2)
        k = mixc(UP, DOWN, flip)
        x1 = max(a + 3, min(tau + 1.6, self.back + 7))
        zone(c, q, a, a + (x1 - a) * g, self.g0, self.g1, k, 1, 1, mid="CE" if t > 5.2 else None, fillk=0.24)

    def dim(self, t):
        k = inout(seg(t, 0.4, 1.4)) * (1 - inout(seg(t, 4.4, 5.6)))
        return (lambda i: 1 - 0.68 * k if i < self.a or i > self.a + 2 else 1) if k > 0 else None

    def over(self, c, q, t, tau):
        u, a, s = self.u, self.a, self.s
        k = out(seg(t, 1.6, 2.4)) * (1 - inout(seg(t, 4.6, 5.6)))
        # les deux mèches qui bordent le vide
        for i, p, r in ((a, self.g0, 1), (a + 2, self.g1, -1)):
            hline(c, q, p, i - 0.45, i + 2.6 if r > 0 else i + 0.6, "#ffffff", 0.9 * k, out(seg(t, 2.0, 2.7)), None, 2.6)
        for j in range(3):
            x = q.X(a + j)
            y = q.Y(s.b[a + j][2]) + 32 * u
            g = out(seg(t, 0.5 + j * 0.8, 1.1 + j * 0.8)) * (1 - inout(seg(t, 4.4, 5.4)))
            text(c, str(j + 1), x, y, 27 * u, "#ffffff", g, 600, 0.5)
        hit = seg(tau, self.tap + 0.25, self.tap + 0.6) * (1 - seg(tau, self.tap + 2, self.tap + 4))
        halo(c, q.X(self.tap), q.Y(self.ce), 74 * u, UP, hit)
        hit = seg(tau, self.inv + 0.6, self.inv + 1.1) * (1 - 0.8 * seg(tau, self.inv + 2, self.inv + 4))
        halo(c, q.X(self.inv), q.Y(self.g0 - 2), 84 * u, RED, hit)
        hit = seg(tau, self.back + 0.45, self.back + 0.8) * (1 - seg(tau, self.back + 2, self.back + 4))
        halo(c, q.X(self.back), q.Y(self.ce), 70 * u, RED, hit)

    def front(self, c, q, t, tau):
        u = self.u
        flip = seg(tau, self.inv + 0.9, self.inv + 1.5)
        a = out(seg(t, 3.2, 3.8))
        x = q.X(self.a + 3) - 4 * u
        y = q.Y((self.g0 + self.g1) / 2)
        if t > 5:
            x = max(q.x + 16 * u, q.X(self.a + 2) + 26 * u) if self.wide else q.x + 16 * u
            y = q.Y(self.g0) + 26 * u
        tag(c, x, y, "FVG", UP, u, a * (1 - flip) * (1 if t < 4.6 or t > 5.4 else abs(t - 5) / 0.4), 0.0, 26)
        tag(c, x, y, "IFVG", RED, u, flip, 0.0, 26)
