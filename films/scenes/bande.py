"""Un niveau est une bande, pas une ligne : le stop collé saute, le stop placé derrière la bande survit."""
from kit import *
from studio import *

W0, BW, K = 27700.0, 20.0, 1.65


class Film(ChartFilm):
    name, dur, poster = "bande", 12.5, 7.9
    steps = [0, 3.0, 5.6, 8.6]
    grid = 20
    yaw = {"w": 14, "t": 8}

    def build(self):
        s = Seq(27668, 41)
        s.go(27658, 12, 2.6).go(27666, 9, 2.6).go(27654, 9, 2.6).go(27672, 8, 2.6).go(27664, 7, 2.4)
        self.i0 = s.i
        s.go(27690, 8, 2.4, cap=27696)
        s.bar(6, 1.5, 1)
        self.en = s.i                       # l'entrée, contre le mur
        s.bar(-4, 1.5, 1).bar(5, 1.5, 1).bar(5, 1.5, 1)
        s.b.append((s.p, W0 + 9.5, s.p - 1.5, W0 + 3))
        s.p = W0 + 3
        self.pk = s.i                       # le dépassement, dans la bande
        s.bar(-6, 1.5, 1).bar(-7, 1, 1).bar(2.5, 1.5, 1).bar(-9, 1, 1)
        s.go(27668, 6, 2.4)
        s.go(27662, 5, 2.4)
        q = lambda p: round((W0 + (p - W0) * K) * 4) / 4        # tout à l'échelle d'une bande de ±20 points
        s.b = [tuple(q(p) for p in x) for x in s.b]
        self.s, self.bars = s, s.bars({self.pk: "l"})

    def clock(self, t):
        return keys(t, [(-0.7, self.i0 - 5), (0, self.i0 - 3), (3.0, self.i0 + 5), (5.6, self.en + 1), (7.8, self.pk + 0.6), (8.6, self.pk + 1.2), (12.5, self.pk + 12.4)], lambda x: x)

    def window(self, t, tau):
        n = 52 if self.wide else 28
        lo, hi = keys(t, [(0, (27602, 27746)), (5.4, (27614, 27743)), (12.5, (27606, 27745))])
        return tau - n * 0.74, n, lo, hi

    shots = {"w": [(0, 0, 0, 0.99), (3.4, 60, -50, 1.09), (6.0, 120, -70, 1.18), (8.4, 126, -60, 1.20), (10.4, 60, -10, 1.06), (12.0, 10, 0, 1.0), (12.5, 0, 0, 0.99)],
             "t": [(0, 0, 0, 0.99), (3.4, 10, -40, 1.03), (6.0, 18, -52, 1.06), (8.4, 20, -46, 1.07), (10.4, 10, -8, 1.02), (12.0, 0, 0, 1.0), (12.5, 0, 0, 0.99)]}

    def under(self, c, q, t, tau):
        k = back(seg(t, 3.0, 4.2), 0.9)
        if k > 0:
            y0, y1 = q.Y(W0 + BW * k), q.Y(W0 - BW * k)
            c.drawRect(skia.Rect.MakeLTRB(q.x, y0, q.x + q.w, y1), skia.Paint(Shader=lin((0, y0), (0, y1), [col(GREEN, 0.07), col(GREEN, 0.26), col(GREEN, 0.07)])))
            for y in (y0, y1):
                c.drawLine(q.x, y, q.x + q.w, y, stroke(GREEN, 1.6 * self.u, 0.65))
            a = seg(t, 3.8, 4.4) * (1 - 0.6 * seg(t, 5.4, 6.0))
            text(c, f"+{BW:.0f}", q.x + 18 * self.u, y0 - 9 * self.u, 20 * self.u, mixc(GREEN, "#ffffff", 0.5), a, 600)
            text(c, f"−{BW:.0f}", q.x + 18 * self.u, y1 + 24 * self.u, 20 * self.u, mixc(GREEN, "#ffffff", 0.5), a, 600)

    def over(self, c, q, t, tau):
        u, s = self.u, self.s
        q.level(c, W0, None, GREEN, 1, 1, None, 2.8)
        e = s.b[self.en][3]
        # deux stops pour la même vente : collé à la ligne, ou derrière la bande
        x0 = q.X(self.en)
        a = seg(t, 5.7, 6.3)
        if a > 0:
            hit = seg(tau, self.pk + 0.25, self.pk + 0.45)
            for p, k, dead in ((W0 + 6, RED, hit), (W0 + BW + 6, "#e9e8f2", 0)):
                y = q.Y(p)
                x1 = q.x + q.w if not dead else q.X(self.pk)
                g = stroke(k, 2.6 * u, a * (1 - 0.35 * dead))
                g.setPathEffect(skia.DashPathEffect.Make([10 * u, 6 * u], 0))
                c.drawLine(x0, y, x0 + (x1 - x0) * out(a), y, g)
            c.drawCircle(x0, q.Y(e), 6.5 * u, fill("#ffffff", a))
            c.drawCircle(x0, q.Y(e), 11 * u, stroke("#ffffff", 2.2 * u, 0.8 * a))
            if hit > 0:
                x, y = q.X(self.pk), q.Y(W0 + 6)
                halo(c, x, y, 60 * u, RED, hit * (1 - 0.6 * seg(tau, self.pk + 2, self.pk + 5)))
                d = 10 * u * hit
                for sx in (-1, 1):
                    c.drawLine(x - d, y - sx * d, x + d, y + sx * d, stroke("#ffffff", 4 * u, 1, True))

    def front(self, c, q, t, tau):
        u = self.u
        xr = q.x + q.w - 10 * u
        tag(c, xr, q.Y(W0), "Call Wall", GREEN, u, 1, 1.0, 24)
        a = out(seg(t, 6.0, 6.6))
        hit = seg(tau, self.pk + 0.3, self.pk + 0.5)
        tag(c, q.X(self.en) - 14 * u, q.Y(W0 + 6), "Stop 1", RED, u, a * (1 - 0.45 * hit), 1.0, 21)
        tag(c, q.X(self.en) - 14 * u, q.Y(W0 + BW + 6), "Stop 2", "#e9e8f2", u, out(seg(t, 6.3, 6.9)), 1.0, 21)
