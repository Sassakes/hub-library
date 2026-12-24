"""La même ouverture, trois séances : départ net, faux départ, range."""
from kit import *
from studio import *

O = 27640.0


class Film(Scene):
    name, dur, poster = "ouvertures", 13.5, 12.4
    steps = [0, 3.0, 6.4, 9.9]

    def build(self):
        self.u = 1.0 if self.wide else 1.16
        def pre(seed):
            s = Seq(27632, seed)
            s.go(27636, 9, 1.8, cap=27650, floor=27626).go(27634, 5, 1.8, cap=27650, floor=27626)
            s.bar(O - s.p, 1.5, 1.5)
            return s
        a = pre(5)
        self.o = a.i + 1
        for d, h, l in ((8, 1, 0.75), (7, 1.5, 0.5), (5, 1.5, 1), (-2, 1, 1.5), (6, 1, 1), (5, 1.5, 1), (4, 1, 1), (-2.5, 1, 1.5), (5, 1, 1), (4, 1.5, 1), (3, 1, 1), (-2, 1, 1), (4, 1, 1), (3, 1, 1)):
            a.bar(d, h, l)
        b = pre(6)
        for d, h, l in ((5, 1.5, 1), (6, 1.5, 1), (4, 6.5, 1), (-6, 1, 1), (-8, 1, 1.5), (-6, 1, 1), (3, 1.5, 1), (-7, 1, 1), (-6, 1.5, 1), (-4, 1, 1), (3, 1, 1), (-6, 1, 1), (-4, 1, 1), (-3, 1, 1)):
            b.bar(d, h, l)
        c = pre(7)
        c.go(27651, 3, 1.6, cap=27654).go(27629, 4, 1.8, floor=27626).go(27650, 4, 1.8, cap=27654).go(27638, 3, 1.6, floor=27626)
        self.B = [x.bars({self.o + 2: "l"}) if x is b else x.bars() for x in (a, b, c)]
        self.K = (GREEN, GOLD, BLUE)

    def clock(self, i, t):
        o, a = self.o, (3.0, 6.4, 9.9)[i]
        return keys(t, [(-0.7, o - 4.4), (0, o - 3.6), (2.6, o - 0.02), (a, o + 0.3 - 0.3 * (i > 0) * 0), (a + 3.1, len(self.B[i]) - 0.02), (13.5, len(self.B[i]) + 0.0)], lambda x: x)

    def at(self, t):
        u, wide = self.u, self.wide
        P = (536, 660) if wide else (960, 402)
        n = 24 if wide else 31
        f = [inout(seg(t, a - 0.3, a + 0.7)) * (1 - inout(seg(t, b - 0.3, b + 0.6))) for a, b in ((3.0, 6.4), (6.4, 9.9), (9.9, 12.3))]
        any_ = max(f)

        def draw(i):
            def go(c):
                tau = self.clock(i, t)
                win = (self.o - n * 0.30 + clamp(tau - self.o, 0, 14) * (0.25 if wide else 0.05), n, 27584, 27704) if wide else (self.o - n * 0.30, n, 27594, 27698)

                def under(c, q):
                    x = q.X(self.o - 0.5)
                    k = self.K[i]
                    c.drawRect(skia.Rect.MakeLTRB(x, q.y, q.x + q.w, q.y + q.h), skia.Paint(Shader=lin((x, 0), (q.x + q.w, 0), [col(k, 0.05 + 0.10 * f[i]), col(k, 0)])))
                    g = stroke("#ffffff", 1.6 * u, 0.5)
                    g.setPathEffect(skia.DashPathEffect.Make([5 * u, 6 * u], 0))
                    c.drawLine(x, q.y, x, q.y + q.h, g)
                    text(c, "09:30 NY", x + 10 * u, q.y + q.h - 14 * u, 19 * u, INK2, 1, 600)

                def over(c, q):
                    q.level(c, O, None, "#ffffff", 0.75, 1, (6, 6), 1.8)
                    if i == 1:
                        k = seg(tau, self.o + 2.3, self.o + 2.8) * (1 - 0.6 * seg(tau, self.o + 6, self.o + 9))
                        halo(c, q.X(self.o + 2), q.Y(27659), 70 * u, GOLD, k)
                    if i == 2:
                        k = seg(tau, self.o + 6, self.o + 8)
                        for p in (27654, 27626):
                            hline(c, q, p, self.o, self.o + 15, BLUE, 0.9 * k, 1, (8, 6), 2.2)

                cell(c, self, 9, 9, P[0] - 18, P[1] - 18, self.B[i], tau, win, (self.clock(i, self.now), self.clock(i, self.tick())), [NQ, tf("5m")], u, 20, axis=118, under=under, over=over)

            return go

        gap = 556 if wide else 418
        ps = []
        for i in range(3):
            d = 0.6 * max((f[j] for j in range(3) if j != i), default=0)
            pos = ((i - 1) * gap, 0, (60 if i != 1 else 0) + 46 * f[i] - 26 * (any_ - f[i])) if wide else (0, (i - 1) * gap, 40 * f[i])
            ps.append(Panel(*P, draw(i), pos=pos, yaw=(1 - i) * 13 if wide else 0, sheen=seg(t, 0.8 + 0.25 * i, 3.0 + 0.25 * i) * 1.7 - 0.35, reflect=0.22 if wide or i == 2 else 0, dim=d, edge=1.0))
        x = sum(f[i] * (i - 1) for i in range(3))
        cam = Cam(
            at=(x * 250, 0, 0) if wide else (0, x * 90, 0),
            zoom=0.90 + 0.17 * any_ if wide else 0.965 + 0.05 * any_,
            yaw=(-x * 9 if wide else -7) + 2.0 * math.sin(2 * math.pi * t / self.dur),
            pitch=2.2 + 0.8 * math.cos(2 * math.pi * t / self.dur),
            on=(0.5, 0.475),
        )
        order = sorted(range(3), key=lambda i: f[i])
        return cam, [ps[i] for i in order], dict(dof=0.7, focus=1.0, bloom=0.5)
