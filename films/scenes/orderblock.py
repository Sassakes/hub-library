"""Un creux balayé, la dernière bougie baissière, un départ net. Puis le prix revient dessus."""
from kit import *
from studio import *


class Film(ChartFilm):
    name, dur, poster = "orderblock", 13.0, 10.6
    steps = [0, 3.0, 5.6, 8.6]
    grid = 10

    def build(self):
        s = Seq(27636, 31)
        s.go(27626, 10, 2.2).go(27632, 6, 2.0).go(27614, 8, 2.0)
        s.bar(-3, 1, 1.5)
        self.l0, self.bot = s.i, s.lo()
        s.go(27628, 7, 2.0, floor=self.bot + 2)
        self.h0 = max(range(self.l0, len(s.b)), key=lambda i: s.b[i][1])
        s.go(27615, 6, 1.8, floor=self.bot + 1)
        s.bar(-6.5, 1, 5.5)                 # le balayage, et l'order block
        self.ob = s.i
        self.z0, self.z1 = s.b[self.ob][3], s.b[self.ob][0]
        s.bar(9, 1, 1.5)
        s.bar(13, 1.5, 0.5)
        s.bar(6.5, 1.5, 1)
        self.f0, self.f1 = s.b[self.ob + 1][1], s.b[self.ob + 3][2]
        self.top = s.b[self.h0][1]
        s.go(27646, 6, 2.0, floor=self.f1 + 1)
        s.go(27628, 6, 1.8, floor=self.f0 - 3)
        s.bar(-7, 1, 1).bar(-6.5, 1, 0)
        mt = (self.z0 + self.z1) / 2
        s.b[-1] = (s.b[-1][0], s.b[-1][1], mt - 0.5, self.z1 + 1.5)
        s.p = self.z1 + 1.5
        self.tap = s.i
        s.bar(6, 1, 1).bar(7, 1.5, 1)
        s.go(27652, 7, 2.0, floor=self.z1 + 6)
        s.go(27656, 4, 2.0)
        self.mt, self.s, self.bars = mt, s, s.bars()

    def clock(self, t):
        o = self.ob
        return keys(t, [(-0.7, o - 5.2), (0, o - 3.8), (2.2, o + 0.97), (3.4, o + 1.05), (5.4, o + 3.9), (8.6, self.tap - 0.4), (9.8, self.tap + 0.97), (13, self.tap + 9)], lambda x: x)

    def window(self, t, tau):
        w = self.wide
        n = keys(t, [(0, 38 if w else 20), (2.6, 34 if w else 18), (5.2, 36 if w else 19), (8.6, 46 if w else 25), (13, 46 if w else 26)])
        lo, hi = keys(t, [(0, (27594, 27650)), (3.2, (27594, 27646)), (8.0, (27596, 27660)), (13, (27596, 27664))])
        return tau - n * keys(t, [(0, 0.74), (3.2, 0.70), (8.6, 0.80)]), n, lo, hi

    shots = {"w": [(0, 0, 0, 0.99), (2.4, 110, 60, 1.16), (4.2, 110, 40, 1.15), (6.4, 40, 0, 1.03), (9.4, 170, 40, 1.17), (11.0, 150, 30, 1.13), (12.4, 40, 6, 1.02), (13, 0, 0, 0.99)],
             "t": [(0, 0, 0, 0.99), (2.4, 34, 44, 1.07), (4.2, 34, 30, 1.07), (6.4, 10, 0, 1.01), (9.4, 44, 26, 1.07), (11.0, 40, 20, 1.05), (12.4, 10, 4, 1.0), (13, 0, 0, 0.99)]}

    def under(self, c, q, t, tau):
        o = self.ob
        x1 = max(o + 1, min(tau + 1.4, self.tap + 6))
        g = inout(seg(t, 3.0, 4.0))
        zone(c, q, o - 0.4, o - 0.4 + (x1 - o + 0.4) * g, self.z0, self.z1, BLUE, 1, 1, mid="MT" if t > 8.2 else None, fillk=0.30) if g > 0 else None
        f = inout(seg(tau, o + 3.6, o + 4.6))
        if f > 0:
            zone(c, q, o + 1, o + 1 + (min(tau + 1, self.tap - 1.5) - o - 1) * f, self.f0, self.f1, UP, 0.75, 1, fillk=0.14, edge=0.5)

    def over(self, c, q, t, tau):
        s, u, o = self.s, self.u, self.ob
        hline(c, q, self.bot, self.l0, min(o + 0.6, tau + 1.5), "#b892ff", 1 - 0.6 * seg(t, 4.4, 5.6), 1, (9, 6), 2.4)
        f = seg(tau, o + 0.35, o + 0.8)
        pips(c, q, self.l0, o + 1, self.bot, "#b892ff", 30, -1, seg(t, 0.2, 1.0), lambda j: clamp(f * 1.8 - (j * 7 % 30) / 30 * 0.8), 20, 8)
        halo(c, q.X(o), q.Y(self.bot - 3), 76 * u, "#a374ff", f * (1 - seg(tau, o + 1.02, o + 2.4)))
        # la structure cède : le départ est réel
        x = next(i for i in range(o, len(s.b)) if s.b[i][3] > self.top)
        g = seg(tau, x + 0.6, x + 1.4)
        hline(c, q, self.top, self.h0, x + 0.6, "#ffffff", 0.75 * (1 - 0.6 * seg(t, 8, 9)), g, (5, 5), 2)
        text(c, "BOS", q.X((self.h0 + o) / 2 + 1), q.Y(self.top) - 10 * u, 20 * u, "#ffffff", g * (1 - 0.7 * seg(t, 8, 9)), 600, 0.5)
        if 3.0 < t:
            a = 1 - seg(t, 4.6, 5.6)
            bw = q.w / q.n
            c.drawRRect(rrect(q.X(o) - bw * 0.44, q.Y(self.z1) - 4 * u, bw * 0.88, q.Y(self.z0) - q.Y(self.z1) + 8 * u, 4 * u), stroke("#ffffff", 2.6 * u, a * seg(t, 3.0, 3.4)))
        hit = seg(tau, self.tap + 0.25, self.tap + 0.7) * (1 - 0.85 * seg(tau, self.tap + 2, self.tap + 4))
        halo(c, q.X(self.tap), q.Y(self.mt), 80 * u, BLUE, hit)

    def front(self, c, q, t, tau):
        u, o = self.u, self.ob
        x = max(q.x + 16 * u, q.X(self.l0) - 14 * u)
        tag(c, x if x < q.x + 90 * u else x, q.Y(self.bot) + 22 * u, "SSL", "#a374ff", u, seg(t, 0.2, 0.8) * (1 - seg(t, 4.2, 5.0)), 0.0 if x < q.x + 90 * u else 1.0, 24)
        a = out(seg(t, 3.6, 4.2))
        tag(c, max(q.X(o) - 0.9 * q.w / q.n, q.x + 78 * u), q.Y((self.z0 + self.z1) / 2), "OB", BLUE, u, a, 1.0, 26)
        f = out(seg(tau, o + 4.0, o + 4.8)) * (1 - seg(tau, self.tap - 1.5, self.tap - 0.5))
        tag(c, q.X(o + 3) + 20 * u, q.Y((self.f0 + self.f1) / 2), "FVG", UP, u, f, 0.0, 22)
