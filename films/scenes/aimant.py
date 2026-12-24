"""Deux gros nœuds positifs encadrent le prix : la couverture le renvoie au milieu, jusqu'à ce que l'un des deux s'efface."""
from kit import *
from studio import *

TOP, BOT, NEXT = 27760.0, 27700.0, 27810.0


class Film(ChartFilm):
    name, dur, poster = "aimant", 13.0, 5.8
    steps = [0, 3.2, 6.6, 9.6]
    grid = 20
    head = [NQ, dict(label="Gamma", chev=True), dict(label="Lines", on="gex", dot=True), tf("5m")]
    yaw = {"w": -14, "t": -8}

    def __init__(self, f):
        if f == "t":
            self.head = [NQ, dict(label="Gamma", chev=True), dict(label="Lines", on="gex", dot=True)]
        super().__init__(f)

    def build(self):
        s = Seq(27722, 21)
        s.go(27737, 10, 3.0).go(27716, 9, 3.0).go(27733, 8, 3.0)
        self.i0 = s.i
        self.touch = []
        for to, n in ((27756, 7), (27706, 9), (27751, 8), (27711, 8)):
            s.go(to, n, 3.0, cap=TOP - 1, floor=BOT + 1)
            self.touch.append(s.i)
        self.i1 = s.i
        for to, n in ((27742, 6), (27720, 5), (27736, 5), (27725, 4), (27732, 4), (27728, 4), (27731, 3)):
            s.go(to, n, 2.0)
        self.i2 = s.i
        s.bar(7, 1.5, 2).bar(9, 2, 1).bar(-3, 1.5, 2).bar(11, 1.5, 1).bar(12, 2, 1).bar(-3, 1, 2).bar(13, 2, 1).bar(9, 2, 2)
        self.i3 = s.i
        s.go(27796, 4, 3.0).go(27803, 5, 2.6, cap=NEXT - 1)
        self.s, self.bars = s, s.bars()
        r = random.Random(12)
        self.st = [(p, r.uniform(0.05, 0.13)) for p in range(27640, 27861, 10) if p not in (TOP, BOT, NEXT)]
        self.ph = {p: r.uniform(0, 6) for p in range(27600, 27901)}

    def clock(self, t):
        return keys(t, [(-0.7, self.i0 - 6), (0, self.i0 - 4), (3.2, self.i0 + 3), (6.6, self.i1 + 0.9), (9.6, self.i2 + 0.95), (11.4, self.i3 + 0.9), (13, self.i3 + 7)], lambda x: x)

    def window(self, t, tau):
        n = 70 if self.wide else 40
        return tau - n * (0.74 if self.wide else 0.76), n, 27674, 27832

    shots = {"w": [(0, 0, 0, 0.98), (3.4, 70, 0, 1.07), (6.6, 110, 20, 1.12), (9.2, 120, 20, 1.13), (11.0, 100, -40, 1.09), (12.4, 20, 0, 1.0), (13, 0, 0, 0.98)],
             "t": [(0, 0, 0, 0.98), (3.4, 10, 0, 1.03), (6.6, 14, 20, 1.05), (9.2, 16, 20, 1.05), (11.0, 14, -30, 1.04), (12.4, 0, 0, 1.0), (13, 0, 0, 0.98)]}

    def fade_(self, t):
        return 1 - 0.90 * inout(seg(t, 9.0, 10.2)) * (1 - inout(seg(t, 12.2, 13.0)))

    def under(self, c, q, t, tau):
        u = self.u
        xn = q.X(tau)
        c.drawRect(skia.Rect.MakeXYWH(q.x, q.y, q.w, q.h), fill("#04070a", 0.6))

        def draw(p, v, k=None, thick=14.0, a=1.0, ahead=None):
            f = lambda x: v * (0.82 + 0.18 * math.sin(self.ph[int(p)] + 5.2 * x + 0.25 * tau))
            bands(c, q, [(p, f, k)], q.x, xn, a, thick)
            bands(c, q, [(p, lambda x: v * 0.62 * (1 if ahead is None else ahead), k)], xn, q.x + q.w - 4 * u, a, thick * 0.94)

        born = 0.45 + 0.55 * inout(seg(t, 0.4, 1.6)) if t < 6 else 1
        for p, v in self.st:
            draw(p, v, a=0.75)
        draw(NEXT, 0.42, a=0.55 + 0.45 * inout(seg(t, 9.8, 11.0)))
        draw(BOT, 1.0 * born, None, 19)
        draw(TOP, 1.0 * born * self.fade_(t), None, 19)
        # le couloir : là où la couverture renvoie le prix
        k = inout(seg(t, 3.2, 4.2)) * (1 - inout(seg(t, 9.0, 9.8)))
        if k > 0:
            y0, y1 = q.Y(TOP - 4), q.Y(BOT + 4)
            c.drawRect(skia.Rect.MakeLTRB(q.x, y0, q.x + q.w, y1), skia.Paint(Shader=lin((0, y0), (0, y1), [col("#4fe08c", 0.13 * k), col("#4fe08c", 0.0), col("#4fe08c", 0.13 * k)])))

    def over(self, c, q, t, tau):
        u = self.u
        for n, i in enumerate(self.touch):
            top = n % 2 == 0
            lvl = TOP if top else BOT
            for j in range(i - 1, i + 2):
                a = clamp((tau - j - 0.3) * 2.2) * (1 - 0.5 * seg(t, 8.6, 9.6))
                if a <= 0:
                    continue
                xx = q.X(j)
                yy = q.Y(self.s.hi(j)) - 26 * u if top else q.Y(self.s.lo(j)) + 26 * u
                sgn = -1 if top else 1
                r = 15 * u
                p = skia.Path()
                p.moveTo(xx - r * 0.72, yy + sgn * r * 0.5)
                p.lineTo(xx + r * 0.72, yy + sgn * r * 0.5)
                p.lineTo(xx, yy - sgn * r * 0.5)
                p.close()
                c.drawPath(p, fill(GOLD, 0.95 * a))
            b = seg(tau, i - 0.6, i + 0.6) * (1 - seg(tau, i + 4, i + 9))
            if b > 0:
                halo(c, q.X(i), q.Y(lvl), 60 * u, "#7fe9a8", 0.65 * b)
        go = seg(t, 9.8, 10.4) * (1 - seg(t, 11.8, 12.6))
        if go > 0:
            halo(c, q.X(tau - 0.5), q.Y(self.bars.price(tau)), 80 * u, UP, 0.7 * go)

    def front(self, c, q, t, tau):
        u = self.u
        x = q.x + (18 if self.wide else 14) * u
        for p, t0 in ((TOP, 0.9), (BOT, 1.2)):
            a = back(seg(t, t0, t0 + 0.7), 1.2)
            if p == TOP:
                a *= 1 - seg(t, 9.2, 10.0) * (1 - seg(t, 12.4, 13.0))
            if a > 0:
                tag(c, x, q.Y(p), "+GEX", GREEN, u, clamp(a), 0.0, 25, grow=0.85 + 0.15 * clamp(a))
        a = back(seg(t, 7.0, 7.7), 1.2) * (1 - seg(t, 9.2, 9.8))
        if a > 0:
            tag(c, x, q.Y((TOP + BOT) / 2), "Pin", "#cfcbe0", u, clamp(a), 0.0, 25, grow=0.85 + 0.15 * clamp(a))
