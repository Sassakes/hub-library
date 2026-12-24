"""Une journée en trois temps : le range d'Asie, le faux départ de Londres, l'expansion de New York.
À gauche, la même journée vue comme une seule bougie."""
from kit import *
from studio import *


class Film(ChartFilm):
    name, dur, poster = "po3", 13.0, 10.9
    steps = [0, 3.4, 6.4, 10.4]
    grid, axis = 20, 122
    head = [NQ, dict(label="GEX", on="gex", dot=True), tf("15m")]
    price = True

    def build(self):
        s = Seq(27628, 9)
        s.go(27622, 26, 2.6, cap=27640, floor=27612)
        self.o = s.i + 1
        s.go(27634, 6, 2.4, cap=27638, floor=27613).go(27618, 6, 2.4, cap=27638, floor=27613).go(27633, 6, 2.2, cap=27638, floor=27613).go(27621, 5, 2.2, cap=27638, floor=27613)
        self.a1 = s.i
        A = s.b[self.o : self.a1 + 1]
        self.ah, self.al = max(b[1] for b in A), min(b[2] for b in A)
        s.go(27628, 3, 2.2, cap=self.ah, floor=self.al).go(27612, 4, 2.0)
        s.go(27596, 5, 2.4)
        self.lo = s.i
        s.bar(9, 1.5, 6)
        self.sw = s.i
        s.go(27622, 5, 2.4)
        self.b1 = s.i
        s.go(27640, 5, 2.4).go(27634, 3, 2.0)
        s.bar(13, 1.5, 1)
        s.go(27668, 5, 2.6).go(27660, 4, 2.2).go(27690, 8, 2.8)
        self.c1 = s.i
        s.go(27684, 5, 2.0, cap=27694)
        self.s, self.bars = s, s.bars()
        self.open = s.b[self.o][0]

    def clock(self, t):
        return keys(t, [(-0.7, self.o - 1), (0, self.o + 2), (3.4, self.a1 + 0.8), (6.2, self.sw + 0.6), (6.9, self.b1 - 2), (10.4, self.c1 - 3), (11.6, self.c1 + 1), (13, self.c1 + 4.6)], lambda x: x)

    def window(self, t, tau):
        n = 62 if self.wide else 34
        lo, hi = keys(t, [(0, (27572, 27678)), (6.4, (27572, 27678)), (10.2, (27580, 27704)), (13, (27580, 27704))])
        return (keys(t, [(0, self.o - 8), (6.2, self.o - 5), (10.4, self.o + 0.5), (13, self.o + 2)]) if self.wide else tau - n * 0.82), n, lo, hi

    shots = {"w": [(0, 0, 0, 0.98), (3.2, 0, 0, 1.0), (5.6, 60, 40, 1.10), (7.0, 60, 30, 1.09), (9.8, 110, -10, 1.08), (11.4, -40, 0, 1.03), (12.4, -14, 0, 1.0), (13, 0, 0, 0.98)],
             "t": [(0, 0, 0, 0.98), (3.2, 0, 0, 1.0), (5.6, 14, 30, 1.04), (7.0, 14, 20, 1.04), (9.8, 14, 0, 1.03), (11.2, -14, 0, 1.03), (12.4, 0, 0, 1.0), (13, 0, 0, 0.98)]}

    K = ("#5f86ff", "#f2b84b", "#4fe08c")

    def body(self, c, t, x, y, w, h):
        u, wide = self.u, self.wide
        pw = (250 if wide else 210)
        self.day(c, t, x, y, pw, h)
        return super().body(c, t, x + pw + 10, y, w - pw - 10, h)

    def day(self, c, t, x, y, w, h):
        """La bougie du jour, sur la même échelle que le graphique."""
        u = self.u
        module(c, x, y, w, h, u, "#0e0b1a", [tf("1D")] if self.wide else [tf("1D")])
        top = 54 * u
        tau = self.clock(t)
        lo, hi = self.window(t, tau)[2:]
        hh = h - top - self.foot * u
        Y = lambda p: y + top + (hi - p) / (hi - lo) * hh
        o = self.open
        H = L = K = o
        n = max(1, int((tau - self.o) * 4))
        for j in range(n + 1):
            v = self.bars.price(self.o + (tau - self.o) * j / n)
            H, L = max(H, v), min(L, v)
        K = self.bars.price(tau)
        cx, bw = x + w * 0.5, 74 * u
        c.save()
        c.clipRect(skia.Rect.MakeXYWH(x, y + top, w, h - top))
        g = UP if K >= o else DOWN
        g0 = stroke("#ffffff", 1.4 * u, 0.32)
        g0.setPathEffect(skia.DashPathEffect.Make([5 * u, 5 * u], 0))
        c.drawLine(x, Y(o), x + w, Y(o), g0)
        c.drawLine(cx, Y(H), cx, Y(L), stroke(g, 4.5 * u, 0.95))
        a, b = Y(max(o, K)), Y(min(o, K))
        c.drawRRect(rrect(cx - bw / 2, a, bw, max(3, b - a), 5 * u), fill(mixc(g, "#0c0a15", 0.16)))
        # la mèche du bas : le faux départ
        m = seg(t, 5.2, 6.0) * (1 - 0.5 * seg(t, 8.0, 9.0) + 0.5 * seg(t, 10.4, 11.2))
        if m > 0:
            halo(c, cx, Y((L + min(o, K)) / 2), 60 * u, GOLD, 0.8 * m)
            c.drawLine(cx, Y(min(o, K)), cx, Y(L), stroke(GOLD, 5.5 * u, m))
        c.restore()

    def under(self, c, q, t, tau):
        A, M, D = self.K
        a = (1, seg(tau, self.a1 + 0.6, self.a1 + 1.6), seg(tau, self.b1 + 0.5, self.b1 + 1.5))
        session(c, q, self.o, self.a1, "Asia", A, a[0], 0.11)
        if a[1] > 0:
            session(c, q, self.a1 + 1, min(self.b1, max(self.a1 + 2, tau + 0.4)), "London", M, a[1], 0.10)
        if a[2] > 0:
            session(c, q, self.b1 + 1, min(len(self.bars), max(self.b1 + 2, tau + 0.4)), "New York", D, a[2], 0.09)

    def over(self, c, q, t, tau):
        s, u = self.s, self.u
        e = min(tau + 1.2, self.b1 + 9)
        g = seg(t, 2.0, 3.2)
        for p, sd in ((self.ah, 1), (self.al, -1)):
            hline(c, q, p, self.o, max(self.a1, e), "#a9bdff", 0.9, g, (8, 6), 2.2)
        f = seg(tau, self.lo - 3, self.lo + 0.6)
        pips(c, q, self.o + 1, self.a1 + 6, self.al, "#ffd98a", 34, -1, seg(t, 2.4, 3.4), lambda j: clamp(f * 1.8 - (j * 7 % 34) / 34 * 0.8), 22, 8)
        k = seg(tau, self.lo - 0.4, self.lo + 0.6) * (1 - 0.7 * seg(tau, self.sw + 3, self.sw + 8))
        halo(c, q.X(self.sw), q.Y(s.b[self.sw][2] + 3), 84 * u, GOLD, k)
