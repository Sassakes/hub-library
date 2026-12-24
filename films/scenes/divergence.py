"""Le prix fait un sommet plus haut, le delta cumulé non : la hausse n'est plus portée par les acheteurs."""
from kit import *
from studio import *


class Film(ChartFilm):
    name, dur, poster = "divergence", 13.0, 8.7
    steps = [0, 3.4, 6.2, 9.0]
    grid, low = 20, 0.36
    yaw = {"w": 14, "t": 8}

    def build(self):
        s = Seq(27618, 27)
        s.go(27610, 14, 2.6).go(27622, 12, 2.6)
        self.i0 = s.i
        s.go(27664, 12, 2.6)
        s.bar(4, 2.5, 1)
        self.h1 = s.i
        s.go(27646, 8, 2.4)
        self.d1 = s.i
        s.go(27676, 10, 2.2)
        s.bar(4, 3, 1)
        self.h2 = s.i
        s.bar(-5, 1.5, 1).bar(-3, 1, 1)
        s.go(27640, 9, 2.4)
        self.e = s.i
        s.go(27634, 5, 2.2)
        r = random.Random(5)
        d = []
        for i, (o, h, l, k) in enumerate(s.b):
            v = (k - o) * 42 + r.gauss(0, 60)
            if self.d1 < i <= self.h2:              # le second élan : le prix monte, les acheteurs s'essoufflent
                v = (k - o) * 6 + r.gauss(0, 40)
            if self.h1 < i <= self.d1:
                v = (k - o) * 34 + r.gauss(0, 40)
            d.append(round(v))
        self.delta = d
        self.cvd = [0]
        for v in d:
            self.cvd.append(self.cvd[-1] + v)
        self.s, self.bars = s, s.bars()

    def cum(self, tau):
        i = int(clamp(math.floor(tau), 0, len(self.delta) - 1))
        return self.cvd[i] + self.delta[i] * smooth(clamp(tau - i))

    def clock(self, t):
        return keys(t, [(-0.7, self.i0 - 1.5), (0, self.i0 + 0.6), (3.2, self.h1 + 1.6), (6.2, self.h2 + 0.95), (8.8, self.h2 + 1.6), (13, self.e + 3)], lambda x: x)

    def window(self, t, tau):
        n = 54 if self.wide else 30
        lo, hi = keys(t, [(0, (27596, 27692)), (13, (27600, 27696))])
        return tau - n * 0.80, n, lo, hi

    shots = {"w": [(0, 0, 0, 0.98), (3.2, 0, 0, 1.0), (6.4, 150, -20, 1.14), (8.6, 160, 10, 1.17), (10.4, 70, 0, 1.04), (12.2, 20, 0, 1.0), (13, 0, 0, 0.98)],
             "t": [(0, 0, 0, 0.98), (3.2, 0, 0, 1.0), (6.4, 20, -14, 1.04), (8.6, 22, 6, 1.05), (10.4, 10, 0, 1.01), (12.2, 0, 0, 1.0), (13, 0, 0, 0.98)]}

    def over(self, c, q, t, tau):
        s, u = self.s, self.u
        a, b = s.b[self.h1][1], s.b[self.h2][1]
        swing(c, q, self.h1, a, "H", "#cfcbe0", 1, out(seg(tau, self.h1 + 0.9, self.h1 + 1.8)), 21)
        g = seg(t, 6.2, 7.0)
        link(c, q, self.h1, a, self.h2, b, UP, 1, g, 3.4)
        swing(c, q, self.h2, b, "HH", UP, 1, out(seg(t, 6.6, 7.2)), 21)

    def below(self, c, x, y, w, h, q, t, tau):
        u, wide = self.u, self.wide
        val = self.cum(self.clock(self.tick(8)))
        pane(c, x, y, w, h, "CVD", u, q.ax, f"{val:+,.0f}", BUY if val > 0 else "#b892ff")
        i0 = max(0, int(q.v0) - 1)
        vis = self.cvd
        lo, hi = min(self.cvd) - 150, max(self.cvd) + 460
        Y = lambda v: y + 14 * u + (hi - v) / (hi - lo) * (h - 26 * u)
        c.save()
        c.clipRect(skia.Rect.MakeXYWH(x, y, w, h))
        pts = [(q.X(i - 0.5), Y(self.cvd[i])) for i in range(i0, int(tau) + 1)] + [(q.X(tau - 0.5), Y(self.cum(tau)))]
        curve(c, pts, "#b892ff", 3.4 * u, 1, y + h, 0.26, 4.6 * u)
        p1, p2 = self.h1 + 1, self.h2 + 1
        v1 = max(self.cvd[self.h1 - 1 : self.h1 + 3])
        x1 = self.cvd.index(v1)
        v2 = max(self.cvd[self.h2 - 2 : self.h2 + 2])
        x2 = self.cvd.index(v2)
        g = seg(t, 7.0, 7.8)
        if g > 0:
            a0, b0, a1, b1 = q.X(x1 - 0.5), Y(v1), q.X(x2 - 0.5), Y(v2)
            c.drawLine(a0, b0, a0 + (a1 - a0) * g, b0 + (b1 - b0) * g, stroke(RED, 3.4 * u, 1, True))
            c.drawCircle(a0, b0, 5.5 * u, fill(RED))
            if g >= 1:
                c.drawCircle(a1, b1, 5.5 * u, fill(RED))
                halo(c, a1, b1, 60 * u, RED, seg(t, 7.8, 8.1) * (1 - 0.7 * seg(t, 9.6, 10.6)))
        self.pt = (q.X(x2 - 0.5), Y(v2))
        self.h1y = (q.X(x1 - 0.5), Y(v1))
        c.restore()

    def front(self, c, q, t, tau):
        u = self.u
        a = out(seg(t, 7.6, 8.1))
        tag(c, self.pt[0] + 16 * u, self.pt[1] - 20 * u, "LH", RED, u, a, 0.0, 21)
        a = back(seg(t, 8.0, 8.6), 1.2)
        if a > 0:
            x = q.X(self.h2)
            y0, y1 = q.Y(self.s.b[self.h2][1]) + 10 * u, self.pt[1] - 10 * u
            g = stroke(RED, 1.8 * u, 0.8 * clamp(a))
            g.setPathEffect(skia.DashPathEffect.Make([5 * u, 5 * u], 0))
            c.drawLine(x, y0, x, y1, g)
            tag(c, x, (y0 + y1) / 2 + 24 * u, "× Div", RED, u, clamp(a), 0.5, 26, solid=True, dark="#ffffff", grow=0.85 + 0.15 * a)
