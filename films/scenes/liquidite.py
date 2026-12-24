"""Deux sommets égaux, des stops derrière. Le prix va les chercher, puis repart vers l'autre côté."""
from kit import *
from studio import *


class Film(ChartFilm):
    name, dur, poster = "liquidite", 13.0, 8.6
    steps = [0, 3.4, 6.4, 9.2]
    grid = 20
    yaw = {"w": 14, "t": 8}

    def build(self):
        s = Seq(27634, 21)
        s.go(27648, 14, 3.0, cap=27664, floor=27626).go(27640, 10, 3.0, cap=27664, floor=27626)
        s.go(27664, 6, 2.4, cap=27668)
        s.bar(4, 2, 1)
        self.h0 = s.i
        self.top = s.hi()
        s.go(27630, 8, 2.6, cap=27668, floor=27624)
        s.bar(-4, 1, 2)
        self.l0 = s.i
        self.bot = s.lo()
        s.go(27662, 8, 2.6, cap=self.top - 1, floor=self.bot + 1)
        s.bar(self.top - 1 - s.p, 0.75, 1)
        self.h1 = s.i
        s.go(27632, 8, 2.6, cap=self.top - 1, floor=self.bot + 1)
        s.bar(self.bot + 1.5 - s.p, 1, 1.25)
        self.l1 = s.i
        s.go(27664, 9, 2.6, cap=self.top - 1.5, floor=self.bot + 1)
        s.bar(5, 11.5, 1)
        s.b[-1] = (s.b[-1][0], self.top + 11, s.b[-1][2], self.top - 3)
        s.p = self.top - 3
        self.sw = s.i
        s.bar(-9, 1.5, 1.5).bar(-7.5, 1, 1).bar(2.5, 1.5, 1).bar(-9.5, 1, 1.5)
        s.go(27634, 4, 2.0, floor=self.bot + 1)
        s.bar(self.bot - 5 - s.p, 1, 4)
        self.end = s.i
        s.go(self.bot - 9, 6, 2.6)
        self.s, self.bars = s, s.bars({self.sw: "l"})

    def clock(self, t):
        return keys(t, [(-0.7, self.h1 - 6), (0, self.h1 - 4.4), (3.4, self.l1 + 1), (6.4, self.sw + 0.04), (8.0, self.sw + 0.97), (9.2, self.sw + 1.7), (12.0, self.end + 1), (13, self.end + 4)], lambda x: x)

    def window(self, t, tau):
        n = 60 if self.wide else 33
        return tau - n * 0.80, n, 27608, 27694

    shots = {"w": [(0, 0, 0, 0.98), (3.4, 0, 0, 1.0), (6.6, 210, -60, 1.24), (8.6, 215, -56, 1.26), (10.6, 110, 20, 1.08), (12.2, 60, 20, 1.03), (13, 0, 0, 0.98)],
             "t": [(0, 0, 0, 0.98), (3.4, 0, 0, 1.0), (6.6, 22, -60, 1.07), (8.6, 24, -56, 1.08), (10.6, 14, 10, 1.02), (12.2, 10, 6, 1.0), (13, 0, 0, 0.98)]}

    def over(self, c, q, t, tau):
        s, u = self.s, self.u
        o = seg(t, 0.2, 1.4)
        x1 = min(tau + 2, len(s.b))
        stop = min(x1, self.sw + 0.6)
        hline(c, q, self.top, self.h0, stop, GOLD, 1, 1, (9, 6), 2.4)
        down = min(x1, self.end + 0.5)
        hline(c, q, self.bot, self.l0, down, VIOLET, 1, 1, (9, 6), 2.4)
        # les ordres qui attendent, puis ceux qui partent
        born = lambda k0: seg(t, k0, k0 + 1.4)
        f = seg(tau, self.sw + 0.30, self.sw + 0.72)
        pips(c, q, self.h0, min(self.sw + 1, max(self.h0 + 1, tau + 1)), self.top, GOLD, 46, 1, born(3.2), lambda j: clamp(f * 1.8 - (j * 7 % 46) / 46 * 0.8), 30 * 1.0, 5)
        g = seg(tau, self.end + 0.30, self.end + 0.9)
        pips(c, q, self.l0, min(self.end + 1, max(self.l0 + 1, tau + 1)), self.bot, "#b892ff", 46, -1, born(3.7), lambda j: clamp(g * 1.8 - (j * 7 % 46) / 46 * 0.8), 30 * 1.0, 8)
        for i in (self.h0, self.h1):
            ring(c, q.X(i), q.Y(self.top), 11 * u, GOLD, 0.95 * (1 - seg(t, 5.4, 6.4)), 2.4 * u)
        for i in (self.l0, self.l1):
            ring(c, q.X(i), q.Y(self.bot), 11 * u, "#b892ff", 0.95 * seg(tau, self.l1 + 0.6, self.l1 + 1.4) * (1 - seg(t, 5.4, 6.4)), 2.4 * u)
        if f > 0:
            halo(c, q.X(self.sw), q.Y(self.top + 6), 92 * u, GOLD, f * (1 - 0.8 * seg(tau, self.sw + 1.1, self.sw + 3)))
        if g > 0:
            halo(c, q.X(self.end), q.Y(self.bot - 5), 84 * u, "#a374ff", g * (1 - 0.7 * seg(tau, self.end + 1.6, self.end + 3.4)))

    def front(self, c, q, t, tau):
        u = self.u
        a = out(seg(t, 3.2, 3.9))
        x = max(q.x + 14 * u, q.X(self.h0) - 14 * u)
        tag(c, x if x > q.x + 90 * u else q.x + 18 * u, q.Y(self.top) - 22 * u, "BSL", GOLD, u, a, 1.0 if x > q.x + 90 * u else 0.0, 24)
        a = out(seg(t, 3.7, 4.4))
        x = q.X(self.l0) - 14 * u
        tag(c, x if x > q.x + 90 * u else q.x + 18 * u, q.Y(self.bot) + 22 * u, "SSL", "#a374ff", u, a, 1.0 if x > q.x + 90 * u else 0.0, 24)
