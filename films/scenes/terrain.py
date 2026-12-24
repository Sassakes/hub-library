"""Le même achat, deux terrains : une poche d'air au-dessus, ou un gros nœud positif."""
from kit import *
from studio import *


class Film(Scene):
    name, dur, poster = "terrain", 13.0, 11.6
    steps = [0, 3.2, 6.2, 9.4]

    def build(self):
        self.u = 1.0 if self.wide else 1.22
        base = Seq(27696, 61)
        base.go(27704, 9, 2.8).go(27692, 9, 2.8).go(27703, 8, 2.6).go(27697, 7, 2.4)
        self.n0 = len(base.b)
        a = Seq(0, 5)
        a.b, a.p = list(base.b), base.p
        a.bar(9, 1.5, 1)
        for d, h, l in ((9, 1, 1), (10, 1.5, 0.5), (8, 1.5, 1), (-3, 1, 1.5), (9, 1, 1), (8, 1.5, 1), (6, 2, 1), (-2, 1.5, 2), (5, 2, 1), (2, 2, 1.5), (-2, 1.5, 1.5), (3, 1, 1)):
            a.bar(d, h, l)
        b = Seq(0, 6)
        b.b, b.p = list(base.b), base.p
        b.bar(9, 1.5, 1)
        for d, h, l in ((3, 3.5, 1), (-1.5, 4, 1.5), (2, 3, 1.5), (-2.5, 3.5, 1), (1, 3, 2), (-4, 1.5, 1.5), (2, 2.5, 1), (-5, 1, 1), (-3, 1.5, 1), (2, 1.5, 1), (-3, 1, 1), (1, 1, 1)):
            b.bar(d, h, l)
        self.A, self.B = a.bars(), b.bars()
        r = random.Random(4)
        low = {p: r.uniform(0.10, 0.22) for p in range(27640, 27700, 10)}
        low[27690] = 0.55
        low[27650] = 0.36
        self.Sa = {**low, **{p: 0.03 for p in range(27700, 27760, 10)}, 27760: 0.85, 27770: 0.30, 27780: 0.16}
        self.Sb = {**low, 27700: 0.10, 27710: 0.34, 27715: 1.0, 27720: 0.42, 27730: 0.20, 27740: 0.14, 27750: 0.18, 27760: 0.22, 27770: 0.14, 27780: 0.12}
        self.ph = {p: r.uniform(0, 6) for p in range(27600, 27800)}

    def ck(self, t, start):
        n = self.n0
        return keys(t, [(-0.7, n - 4), (0, n - 3), (1.5, n + 0.0), (3.2, n + 0.96), (start, n + 1.4), (start + 3.0, n + 11), (13, n + 12.9)], lambda x: x)

    def at(self, t):
        u, wide = self.u, self.wide
        P = (770, 700) if wide else (960, 590)
        fa = inout(seg(t, 2.9, 3.9)) * (1 - inout(seg(t, 6.0, 6.9)))
        fb = inout(seg(t, 6.1, 7.0)) * (1 - inout(seg(t, 9.2, 10.2)))
        n = 32 if wide else 38
        self.qs = {}
        clocks = (lambda x: self.ck(x, 3.4), lambda x: self.ck(x, 6.4))

        def side(i, bars, st):
            clock = clocks[i]

            def draw(c):
                tau = clock(t)
                win = (tau - n * 0.70, n, 27650, 27776)

                def under(c, q):
                    c.drawRect(skia.Rect.MakeXYWH(q.x, q.y, q.w, q.h), fill("#04070a", 0.6))
                    for p, v in st.items():
                        big = v > 0.8
                        f = lambda x, p=p, v=v: v * (0.82 + 0.18 * math.sin(self.ph[int(p)] + 5 * x + 0.25 * tau))
                        bands(c, q, [(p, f)], q.x, q.x + q.w - 4 * u, 1, 19 if big else 14)

                def over(c, q):
                    x = q.X(self.n0)
                    y = q.Y(27697 + 5)
                    k = back(seg(t, 1.5, 2.3), 1.6)
                    if k > 0:
                        r = (21 if wide else 19) * u * k
                        halo(c, x, y, r * 2.6, BUY, 0.75 * (1 - 0.5 * seg(t, 3.4, 5)))
                        c.drawCircle(x, y, r, fill("#eceaf5", 0.92))
                        c.drawCircle(x, y, r, stroke("#ffffff", 2 * u, 1))
                        text(c, "850", x, y + 7 * u, 19 * u * min(1, k), "#14111f", 1, 700, 0.5)

                q = cell(c, self, 10, 10, P[0] - 20, P[1] - 20, bars, tau, win, (clock(self.now), clock(self.tick())), [NQ, dict(label="Gamma", chev=True), dict(label="Lines", on="gex", dot=True)], u, 20, under=under, over=over)
                self.qs[i] = q

            return draw

        def fa_(c):
            q = self.qs[0]
            a = back(seg(t, 3.7, 4.4), 1.2)
            if a > 0:
                tag(c, q.x + 14 * u, q.Y(27730), "Air pocket", "#cfcbe0", u, clamp(a), 0.0, 24, grow=0.85 + 0.15 * a)

        def fb_(c):
            q = self.qs[1]
            a = back(seg(t, 6.7, 7.4), 1.2)
            if a > 0:
                tag(c, q.x + 14 * u, q.Y(27715) - 34 * u, "+GEX", GREEN, u, clamp(a), 0.0, 24, grow=0.85 + 0.15 * a)

        pa, pb = ((-396, 0, -40 * fb), (396, 0, -40 * fa)) if wide else ((0, -306, -30 * fb), (0, 306, -30 * fa))
        ya, yb = (9, -9) if wide else (0, 0)
        cam = Cam(
            at=((-190 * fa + 190 * fb, 0, 0) if wide else (0, -80 * fa + 80 * fb, 0)),
            zoom=0.965 + (0.13 if wide else 0.045) * max(fa, fb) + 0.012 * math.sin(2 * math.pi * t / self.dur),
            yaw=(0 if wide else -7) + 3.0 * math.sin(2 * math.pi * t / self.dur) + ((5 * fa - 5 * fb) if wide else 0),
            pitch=2.2 + 0.8 * math.cos(2 * math.pi * t / self.dur),
            on=(0.5, 0.475),
        )
        sheen = seg(t, 1.0, 3.4) * 1.7 - 0.35
        A = Panel(*P, side(0, self.A, self.Sa), pos=pa, yaw=ya, sheen=sheen, reflect=0.22 if wide else 0, over=[(30, fa_)], dim=0.55 * fb)
        B = Panel(*P, side(1, self.B, self.Sb), pos=pb, yaw=yb, sheen=sheen, reflect=0.22, over=[(30, fb_)], dim=0.55 * fa)
        return cam, [A, B], dict(dof=0.8, focus=1.0, bloom=0.5)
