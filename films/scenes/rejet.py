"""Une mèche dépasse les sommets, les corps restent dedans. La zone, c'est la mèche."""
from kit import *
from studio import *


class Film(ChartFilm):
    name, dur, poster = "rejet", 12.5, 9.6
    steps = [0, 3.4, 5.9, 8.4]
    grid = 10
    yaw = {"w": 14, "t": 8}

    def build(self):
        s = Seq(27616, 45)
        s.go(27628, 12, 2.2, cap=27638).go(27622, 8, 2.0, cap=27638).go(27638, 7, 1.8, cap=27640)
        s.bar(1.5, 1.5, 1)
        self.h0, self.top = s.i, s.hi()
        s.go(27621, 6, 1.8, cap=27640, floor=27616)
        s.go(27638, 7, 1.8, cap=self.top - 1)
        s.bar(1.25, 0, 1)
        s.b[-1] = (s.b[-1][0], self.top - 0.25, s.b[-1][2], s.b[-1][3])
        self.h1 = s.i
        s.go(27627, 5, 1.8, cap=self.top - 1)
        s.go(27637, 4, 1.6, cap=self.top - 1.5)
        o = s.p
        s.b.append((o, self.top + 14, o - 1.5, o + 1.5))     # la mèche : au-delà, puis retour
        s.p = o + 1.5
        self.rb = s.i
        self.z0, self.z1 = o + 1.5, self.top + 14
        s.bar(-9, 1.5, 1.5).bar(-8, 1, 1)
        s.go(27612, 5, 2.0).go(27617, 3, 1.8).go(27609, 3, 1.8)
        s.go(27637, 8, 1.8, cap=self.z0 + 2)
        mt = (self.z0 + self.z1) / 2
        s.bar(3, 1, 1)
        s.b[-1] = (s.b[-1][0], mt + 0.5, s.b[-1][2], self.z0 - 0.5)
        s.p = self.z0 - 0.5
        self.tap = s.i
        s.bar(-6, 1, 1).bar(-7, 1.5, 1).go(27606, 8, 2.0)
        s.go(27598, 3, 1.8)
        self.mt, self.s, self.bars = mt, s, s.bars({self.rb: "l", self.tap: "l"})

    def clock(self, t):
        r = self.rb
        return keys(t, [(-0.7, r - 6.2), (0, r - 4.6), (3.2, r + 0.02), (5.0, r + 0.97), (5.9, r + 1.6), (8.4, self.tap - 0.6), (9.6, self.tap + 0.97), (12.5, self.tap + 8.6)], lambda x: x)

    def window(self, t, tau):
        w = self.wide
        n = keys(t, [(0, 46 if w else 24), (3.0, 42 if w else 22), (5.6, 42 if w else 22), (8.4, 50 if w else 27), (12.5, 50 if w else 27)])
        lo, hi = keys(t, [(0, (27598, 27664)), (6.0, (27598, 27664)), (8.4, (27592, 27666)), (12.5, (27590, 27664))])
        return tau - n * keys(t, [(0, 0.80), (3.4, 0.76), (8.4, 0.80)]), n, lo, hi

    shots = {"w": [(0, 0, 0, 0.99), (3.2, 100, -70, 1.13), (5.2, 104, -80, 1.16), (7.2, 30, -10, 1.02), (9.4, 100, -60, 1.12), (10.6, 96, -50, 1.10), (12.0, 20, 0, 1.0), (12.5, 0, 0, 0.99)],
             "t": [(0, 0, 0, 0.99), (3.2, 26, -56, 1.07), (5.2, 26, -60, 1.08), (7.2, 12, -10, 1.02), (9.4, 30, -46, 1.07), (10.6, 28, -40, 1.05), (12.0, 8, 0, 1.0), (12.5, 0, 0, 0.99)]}

    def under(self, c, q, t, tau):
        r = self.rb
        g = inout(seg(t, 5.3, 6.4))
        if g > 0:
            x1 = max(r + 1, min(tau + 1.4, self.tap + 6))
            zone(c, q, r - 0.4, r - 0.4 + (x1 - r + 0.4) * g, self.z0, self.z1, "#a374ff", 1, 1, mid="MT" if t > 7.2 else None, fillk=0.26)

    def over(self, c, q, t, tau):
        s, u, r = self.s, self.u, self.rb
        hline(c, q, self.top, self.h0, min(r + 0.7, tau + 1.6), GOLD, 1 - 0.55 * seg(t, 5.6, 6.6), 1, (9, 6), 2.4)
        f = seg(tau, r + 0.28, r + 0.7)
        pips(c, q, self.h0, r + 1, self.top, GOLD, 40, 1, seg(t, 0.2, 1.0), lambda j: clamp(f * 1.8 - (j * 7 % 40) / 40 * 0.8), 26, 5)
        for i in (self.h0, self.h1):
            ring(c, q.X(i), q.Y(self.top), 11 * u, GOLD, 0.9 * (1 - seg(t, 2.6, 3.4)), 2.4 * u)
        halo(c, q.X(r), q.Y(self.top + 7), 84 * u, GOLD, f * (1 - seg(tau, r + 1.0, r + 1.5)))
        # le corps est resté dedans
        a = seg(t, 4.6, 5.0) * (1 - seg(t, 6.2, 7.0))
        bw = q.w / q.n
        if a > 0:
            y0, y1 = q.Y(self.z1), q.Y(self.z0)
            c.drawRRect(rrect(q.X(r) - bw * 0.5, y0 - 4 * u, bw, y1 - y0 + 4 * u, 5 * u), stroke("#ffffff", 2.4 * u, a))
        hit = seg(tau, self.tap + 0.25, self.tap + 0.7) * (1 - 0.85 * seg(tau, self.tap + 2, self.tap + 4))
        halo(c, q.X(self.tap), q.Y(self.mt), 80 * u, "#a374ff", hit)

    def front(self, c, q, t, tau):
        u, r = self.u, self.rb
        x = q.X(self.h0) - 14 * u
        lo = x < q.x + 90 * u
        tag(c, q.x + 16 * u if lo else x, q.Y(self.top) - 22 * u, "EQH", GOLD, u, seg(t, 0.2, 0.8) * (1 - seg(t, 5.6, 6.2)), 0.0 if lo else 1.0, 24)
        a = out(seg(t, 5.9, 6.5))
        tag(c, max(q.X(r) - 0.9 * q.w / q.n, q.x + 78 * u), q.Y((self.z0 + self.z1) / 2), "RB", "#a374ff", u, a, 1.0, 26)
