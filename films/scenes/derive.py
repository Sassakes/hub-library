"""Le VIX baisse, le temps passe : les dealers rachètent leur couverture et le prix dérive. Si le VIX remonte, tout s'inverse."""
from kit import *
from studio import *


class Film(ChartFilm):
    name, dur, poster = "derive", 13.0, 8.8
    steps = [0, 3.4, 6.8, 10.0]
    grid, low = 20, 0.34
    head = [NQ, dict(label="Vanna", chev=True), tf("5m")]
    yaw = {"w": -14, "t": -8}

    def build(self):
        s = Seq(27654, 19)
        s.go(27668, 20, 4.0)
        z = s.i + 1
        s.go(27640, 14, 4.2).go(27652, 9, 4.0).go(27626, 9, 4.2).go(27636, 8, 3.6)
        self.i0 = s.i
        s.go(27646, 8, 2.8).go(27664, 9, 1.8).go(27672, 7, 1.7)
        self.i1 = s.i
        s.go(27690, 10, 1.6).go(27700, 7, 1.5)
        self.i2 = s.i
        s.bar(-6, 1, 2).bar(-9, 1, 2).bar(3, 2, 2).bar(-11, 1.5, 2).bar(-7, 1, 2).bar(-4, 2, 2)
        self.s, self.bars = s, s.bars()
        r = random.Random(3)
        ks = [(0, 18.6), (z, 18.2), (z + 14, 19.8), (z + 23, 19.2), (z + 32, 20.9), (self.i0, 20.4), (self.i0 + 8, 19.3), (self.i1, 17.2), (self.i2, 15.6), (self.i2 + 6, 18.0)]
        self.vix = [keys(i, ks, lambda x: x) + r.gauss(0, 0.13) for i in range(len(s.b) + 2)]

    def v(self, tau):
        i = int(clamp(math.floor(tau), 0, len(self.vix) - 2))
        return self.vix[i] + (self.vix[i + 1] - self.vix[i]) * smooth(clamp(tau - i))

    def clock(self, t):
        return keys(t, [(-0.7, self.i0 - 7), (0, self.i0 - 5), (3.4, self.i0 + 3), (6.8, self.i1 + 1), (10.0, self.i2 + 0.6), (12.3, self.i2 + 5.9), (13, self.i2 + 6.8)], lambda x: x)

    def window(self, t, tau):
        n = 60 if self.wide else 33
        lo, hi = keys(t, [(0, (27602, 27698)), (3.4, (27606, 27700)), (9.6, (27622, 27720)), (13, (27624, 27720))])
        return tau - n * 0.80, n, lo, hi

    shots = {"w": [(0, 0, 0, 0.98), (3.6, 90, 60, 1.10), (6.6, 90, 40, 1.10), (9.6, 60, -10, 1.05), (11.2, 130, 20, 1.13), (12.5, 10, 0, 1.0), (13, 0, 0, 0.98)],
             "t": [(0, 0, 0, 0.98), (3.6, 14, 40, 1.03), (6.6, 14, 26, 1.03), (9.6, 10, -8, 1.02), (11.2, 18, 14, 1.05), (12.5, 0, 0, 1.0), (13, 0, 0, 0.98)]}

    def over(self, c, q, t, tau):
        u, s = self.u, self.s
        # les achats de couverture : portés par la vanna, puis par le temps ; à la fin, des ventes
        for i in range(self.i0 + 3, int(tau) + 1):
            o, hi, lo, k = self.bars.live(i, tau - i)
            dv = self.vix[i] - self.vix[i + 1]
            up = i <= self.i2
            if up and (i - self.i0) % 2:
                continue
            a = clamp((tau - i - 0.2) * 2)
            sgn = 1 if up else -1
            xx = q.X(i)
            yy = q.Y(lo) + 24 * u if up else q.Y(hi) - 24 * u
            r = (13 if up else 19) * u
            p = skia.Path()
            p.moveTo(xx - r * 0.72, yy + sgn * r * 0.5)
            p.lineTo(xx + r * 0.72, yy + sgn * r * 0.5)
            p.lineTo(xx, yy - sgn * r * 0.5)
            p.close()
            c.drawPath(p, fill(GOLD, 0.95 * a))

    def below(self, c, x, y, w, h, q, t, tau):
        u = self.u
        val = self.v(self.clock(self.tick(8)))
        rise = seg(tau, self.i2 + 0.6, self.i2 + 1.4)
        k = mixc("#6f90ff", RED, rise)
        pane(c, x, y, w, h, "VIX", u, q.ax, f"{val:.2f}", mixc(k, "#ffffff", 0.35))
        lo, hi = 14.6, 21.8
        Y = lambda v: y + 12 * u + (hi - v) / (hi - lo) * (h - 24 * u)
        c.save()
        c.clipRect(skia.Rect.MakeXYWH(x, y, w, h))
        i0 = max(0, int(q.v0) - 1)
        pts = [(q.X(i - 0.5), Y(self.vix[i])) for i in range(i0, int(tau) + 1)] + [(q.X(tau - 0.5), Y(self.v(tau)))]
        curve(c, pts, k, 3.4 * u, 1, y + h, 0.24, 4.8 * u)
        halo(c, *pts[-1], 40 * u, k, 0.7)
        c.restore()
        for v in (16, 18, 20):
            text(c, f"{v}.00", x + w + 14 * u, Y(v) + 7 * u, 19 * u, INK3, 1, 500)

    def front(self, c, q, t, tau):
        u = self.u
        a = back(seg(t, 3.8, 4.5), 1.2) * (1 - seg(t, 9.8, 10.2))
        x = q.x + 18 * u
        if a > 0:
            tag(c, x, q.y + 36 * u, "Vanna", GOLD, u, clamp(a), 0.0, 25, grow=0.85 + 0.15 * clamp(a))
        a = back(seg(t, 7.0, 7.7), 1.2) * (1 - seg(t, 9.8, 10.2))
        if a > 0:
            tag(c, x + 108 * u, q.y + 36 * u, "+ Charm", GOLD, u, clamp(a), 0.0, 25, grow=0.85 + 0.15 * clamp(a))
