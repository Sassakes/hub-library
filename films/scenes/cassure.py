"""Deux cassures du même range. L'une est absorbée et rentre ; l'autre tient, reteste et part."""
from kit import *
from studio import *

L = 27660.0


class Film(Scene):
    name, dur, poster = "cassure", 13.0, 11.6
    steps = [0, 3.2, 6.0, 9.2]

    def build(self):
        self.u = 1.0 if self.wide else 1.22
        base = Seq(27640, 52)
        base.go(27648, 8, 2.6, cap=L, floor=27626).go(27632, 7, 2.6, cap=L, floor=27626).go(27656, 7, 2.6, cap=L, floor=27626)
        base.bar(2, 1.5, 1).go(27634, 7, 2.6, cap=L, floor=27626).go(27655, 7, 2.4, cap=L, floor=27626)
        base.bar(-3, 1, 1).bar(4, 1.5, 1)
        r = random.Random(2)
        d0 = [round((k - o) * 26 + r.gauss(0, 34)) for o, h, l, k in base.b]
        self.n0 = len(base.b)
        # la fausse : beaucoup d'achats, plus d'avance
        a = Seq(0, 3)
        a.b, a.p = list(base.b), base.p
        a.bar(6, 1.5, 1).bar(1.5, 3.5, 1.5).bar(0.5, 3, 2).bar(-1.5, 3.5, 1.5)
        a.bar(-7, 1, 1).bar(-6, 1, 1.5).go(27640, 5, 2.2).go(27632, 5, 2.2)
        self.da = d0 + [210, 330, 390, 340, -120, -190, -70, -90, 40, -110, -60, -40, -80, 30]
        # la vraie : elle clôture au-dessus, reteste, repart
        b = Seq(0, 4)
        b.b, b.p = list(base.b), base.p
        b.bar(7, 1.5, 1).bar(5.5, 1.5, 1).bar(4, 1.5, 1).bar(-2.5, 1, 1.5)
        b.bar(-4, 1, 1).bar(-3.5, 1, 1)
        b.b[-1] = (b.b[-1][0], b.b[-1][1], L - 0.5, L + 2.5)
        b.p = L + 2.5
        self.rt = b.i
        b.bar(5, 1, 1).bar(5.5, 1.5, 1).bar(4, 1.5, 1).bar(-2, 1.5, 1.5).bar(5.5, 1.5, 1).bar(4, 1.5, 1).bar(3, 1, 1).bar(3, 1, 1)
        self.db = d0 + [230, 260, 190, -60, -80, -40, 170, 220, 150, -50, 190, 160, 110, 90]
        self.A, self.B = a.bars(), b.bars()

    def clock(self, t):
        n = self.n0
        return keys(t, [(-0.7, n - 4), (0, n - 3), (3.2, n + 0.6), (5.2, n + 3.6), (6.2, n + 4.2), (8.6, n + 8), (9.4, n + 8.6), (13, n + 13.4)], lambda x: x)

    def clockb(self, t):
        n = self.n0
        return keys(t, [(-0.7, n - 4), (0, n - 3), (3.2, n + 0.6), (5.2, n + 3), (9.2, n + 4.4), (10.6, self.rt + 0.97), (13, n + 13.2)], lambda x: x)

    def at(self, t):
        u, wide = self.u, self.wide
        P = (770, 700) if wide else (960, 590)
        fa, fb = inout(seg(t, 5.8, 6.8)) * (1 - inout(seg(t, 8.9, 9.8))), inout(seg(t, 9.0, 9.9)) * (1 - inout(seg(t, 12.2, 12.95)))
        n = 34 if wide else 40
        self.qs = {}

        def side(key, bars, clock, dl, focus):
            def draw(c):
                tau = clock(t)
                win = (tau - n * 0.78, n, 27618, 27692)

                def under(c, q):
                    y = q.Y(L)
                    c.drawRect(skia.Rect.MakeLTRB(q.x, y, q.x + q.w, q.Y(27628)), fill("#ffffff", 0.035))

                def over(c, q):
                    brk = seg(tau, self.n0 + 0.3, self.n0 + 0.9)
                    q.level(c, L, None, GOLD, 1, 1, None, 2.6)
                    if key == "a":
                        k = seg(t, 6.0, 6.7) * (1 - 0.6 * seg(t, 8.8, 9.6))
                        x0, x1 = q.X(self.n0 + 0.6), q.X(self.n0 + 3.5)
                        if k > 0:
                            top = q.Y(27672)
                            c.drawRRect(rrect(x0, top, x1 - x0, q.Y(L) - top, 6 * u), fill(RED, 0.15 * k))
                            c.drawRRect(rrect(x0, top, x1 - x0, q.Y(L) - top, 6 * u), stroke(RED, 2.4 * u, 0.95 * k))
                    else:
                        k = seg(tau, self.rt + 0.3, self.rt + 0.8) * (1 - 0.65 * seg(tau, self.rt + 2.4, self.rt + 5))
                        halo(c, q.X(self.rt), q.Y(L), 84 * u, GREEN, k)
                        ring(c, q.X(self.rt), q.Y(L), (12 + 12 * (1 - min(1, k * 1.4))) * u, "#ffffff", min(1, k * 1.4), 2.6 * u)

                q = cell(c, self, 10, 10, P[0] - 20, P[1] - 20, bars, tau, win, (clock(self.now), clock(self.tick())), [NQ, dict(label="GEX", on="gex", dot=True), tf("5m")], u, 20, deltas_=dl, under=under, over=over, m=400)
                self.qs[key] = q

            return draw

        def front(c):
            q = self.qs["a"]
            a = back(seg(t, 6.4, 7.0), 1.2)
            if a > 0:
                tag(c, q.X(self.n0 + 2), q.Y(27672) - 24 * u, "ABS", RED, u, clamp(a), 0.5, 26, solid=True, dark="#ffffff", grow=0.85 + 0.15 * a)

        def right(c):
            q = self.qs["b"]
            a = out(seg(t, 5.0, 5.6))
            tag(c, q.X(self.n0 + 0.2) - 10 * u, q.Y(L + 9), "BOS", GREEN, u, a, 1.0, 24)

        if wide:
            pa, pb = (-396, 0, -40 * fb), (396, 0, -40 * fa)
            ya, yb = 9, -9
        else:
            pa, pb = (0, -306, -30 * fb), (0, 306, -30 * fa)
            ya, yb = 0, 0
        cam = Cam(
            at=((-190 * fa + 190 * fb, 0, 0) if wide else (0, -80 * fa + 80 * fb, 0)),
            zoom=0.965 + (0.13 if wide else 0.045) * max(fa, fb) + 0.012 * math.sin(2 * math.pi * t / self.dur),
            yaw=(0 if wide else -7) + 3.0 * math.sin(2 * math.pi * t / self.dur) + ((5 * fa - 5 * fb) if wide else 0),
            pitch=2.2 + 0.8 * math.cos(2 * math.pi * t / self.dur),
            on=(0.5, 0.475),
        )
        sheen = seg(t, 1.0, 3.4) * 1.7 - 0.35
        A = Panel(*P, side("a", self.A, self.clock, self.da, fa), pos=pa, yaw=ya, sheen=sheen, reflect=0.22 if wide else 0, over=[(30, front)], dim=0.55 * fb)
        B = Panel(*P, side("b", self.B, self.clockb, self.db, fb), pos=pb, yaw=yb, sheen=sheen, reflect=0.22, over=[(30, right)], dim=0.55 * fa)
        return cam, [A, B], dict(dof=0.8, focus=1.0, bloom=0.5)
