"""Une tendance monte par sommets et creux. Une mèche ne la casse pas ; une clôture, si."""
from kit import *
from studio import *


class Film(ChartFilm):
    name, dur, poster = "structure", 13.0, 11.4
    steps = [0, 3.6, 6.6, 9.2]
    grid, axis = 20, 122

    def build(self):
        s = Seq(27600, 6)
        s.go(27609, 12, 2.6).go(27598, 16, 2.6).go(27634, 6, 2.6)
        s.bar(5, 2, 1)
        self.h0 = s.i
        s.go(27618, 5, 2.2, floor=27613)
        self.l0 = s.i
        s.go(27664, 6, 2.6)
        self.h1 = max(range(len(s.b)), key=lambda i: s.b[i][1])
        s.go(27641, 5, 2.2, floor=27636)
        self.l1 = min(range(self.h1, len(s.b)), key=lambda i: s.b[i][2])
        s.go(27690, 7, 2.6)
        self.h2 = max(range(len(s.b)), key=lambda i: s.b[i][1])
        s.go(27664, 5, 2.4, floor=27659)
        self.l2 = min(range(self.h2, len(s.b)), key=lambda i: s.b[i][2])
        s.go(27681, 3, 2.0).go(27668, 3, 1.8, floor=27662)
        L = s.b[self.l2][2]
        s.bar(3, 2, s.p - L + 7)          # la mèche passe sous le creux, la clôture revient
        self.wick = s.i
        s.go(27684, 4, 2.2)
        self.lh = max(range(self.wick, len(s.b)), key=lambda i: s.b[i][1])
        s.go(27667, 3, 1.8, floor=27662)
        s.bar(-15, 1.5, 2.5)              # celle-ci clôture dessous
        self.brk = s.i
        s.go(27634, 7, 2.6)
        s.go(27626, 6, 2.4)
        self.s, self.bars, self.bot = s, s.bars(), L

    def clock(self, t):
        return keys(t, [(-0.7, self.l0 + 0.6), (0, self.l0 + 2), (3.6, self.h2 + 1), (6.4, self.wick + 0.05), (7.4, self.wick + 1), (9.0, self.brk + 0.1), (10.0, self.brk + 1), (13.0, self.brk + 8.4)], lambda x: x)

    def window(self, t, tau):
        n = 54 if self.wide else 29
        lo, hi = keys(t, [(0, (27582, 27692)), (3.4, (27592, 27712)), (8.8, (27598, 27714)), (12.0, (27592, 27710))])
        return tau - n * 0.80, n, lo, hi

    shots = {"w": [(0, 0, 0, 0.98), (3.4, 0, 0, 1.0), (6.4, 190, 14, 1.22), (8.0, 200, 18, 1.24), (9.6, 180, 20, 1.16), (12.0, 90, 10, 1.05), (13.0, 0, 0, 0.98)],
             "t": [(0, 0, 0, 0.98), (3.4, 0, 0, 1.0), (6.4, 60, 10, 1.10), (8.0, 62, 14, 1.11), (9.6, 50, 14, 1.06), (12.0, 20, 6, 1.02), (13.0, 0, 0, 0.98)]}

    def over(self, c, q, t, tau):
        s, u = self.s, self.u
        since = lambda i, d=1.0: out(seg(tau, i + 0.8, i + 0.8 + d))
        pts = [(self.h0, 1), (self.l0, -1), (self.h1, 1), (self.l1, -1), (self.h2, 1), (self.l2, -1)]
        for i, sd in pts:
            swing(c, q, i, s.b[i][1 if sd > 0 else 2], "HH" if sd > 0 else "HL", UP, sd, since(i), 21)
        # les sommets cassés : la tendance continue
        for a, b in ((self.h0, self.h1), (self.h1, self.h2)):
            p = s.b[a][1]
            x = next(i for i in range(a + 1, len(s.b)) if s.b[i][3] > p)
            g = seg(tau, a + 1, x + 1)
            hline(c, q, p, a, x, UP, 0.8, g, (5, 5), 1.8)
            if g >= 1:
                text(c, "BOS", (q.X(a) + q.X(x)) / 2, q.Y(p) - 9 * u, 19 * u, mixc(UP, "#ffffff", 0.45), since(x, 0.6), 600, 0.5)
        # le dernier creux : la ligne à surveiller
        g = seg(tau, self.l2 + 1, self.l2 + 3)
        cut = seg(tau, self.brk + 0.75, self.brk + 1.2)
        k = mixc(GOLD, RED, cut)
        hline(c, q, self.bot, self.l2, max(self.l2 + 1, min(tau + 1.5, self.brk + 8)), k, 1, g, None, 2.6)
        if tau > self.wick + 0.2:
            hold = seg(tau, self.wick + 0.3, self.wick + 0.8) * (1 - 0.75 * seg(tau, self.wick + 5, self.wick + 7))
            x, y = q.X(self.wick), q.Y(s.b[self.wick][2])
            ring(c, x, y - 4 * u, (15 + 10 * (1 - hold)) * u, GOLD, hold, 2.6 * u)
        if cut > 0:
            x0 = q.X(self.brk)
            o, h, l, kk = s.b[self.brk]
            halo(c, x0, q.Y((self.bot + kk) / 2), 70 * u, RED, cut * (1 - 0.6 * seg(tau, self.brk + 3, self.brk + 6)))

    def front(self, c, q, t, tau):
        a = back(seg(tau, self.brk + 0.9, self.brk + 1.9), 1.2)
        if a > 0:
            tag(c, q.X(self.brk) + 16 * self.u, q.Y(self.bot) + 34 * self.u, "CHOCH", RED, self.u, clamp(a), 0.0, 25, solid=True, dark="#ffffff", grow=0.8 + 0.2 * a)
