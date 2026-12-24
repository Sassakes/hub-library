"""La carte gamma : chaque bande est un strike. Le nœud principal, celui qui barre la route, la poche d'air."""
from kit import *
from studio import *

KING, GATE, LOW = 27800.0, 27730.0, 27690.0


class Film(ChartFilm):
    name, dur, poster = "carte", 13.0, 5.6
    steps = [0, 3.2, 6.0, 9.4]
    grid = 20
    head = [NQ, dict(label="Gamma", chev=True), dict(label="Lines", on="gex", dot=True), dict(label="Projection", on="blue", dot=True)]
    yaw = {"w": -14, "t": -8}

    def __init__(self, f):
        if f == "t":
            self.head = [NQ, dict(label="Gamma", chev=True), dict(label="Lines", on="gex", dot=True)]
        super().__init__(f)

    def build(self):
        s = Seq(27712, 33)
        s.go(27700, 14, 3.0, floor=LOW - 2).go(27706, 8, 3.0, floor=LOW - 2).go(27694, 8, 3.0, floor=LOW - 4).go(27712, 9, 3.0).go(27698, 7, 2.8, floor=LOW - 3)
        self.i0 = s.i
        s.go(27727, 8, 3.2, cap=GATE + 4)
        self.i1 = s.i
        s.go(27718, 4, 3.0, cap=GATE + 4).go(27729, 4, 2.6, cap=GATE + 5).go(27721, 3, 2.6, cap=GATE + 4).go(27730, 3, 2.4, cap=GATE + 5)
        self.i2 = s.i
        s.bar(12, 1.5, 1).bar(15, 1.5, 1).bar(13, 2, 1).bar(-3, 1, 2).bar(17, 2, 1).bar(11, 3, 1)
        self.i3 = s.i
        s.go(27796, 4, 3.0, cap=KING + 6).go(27803, 4, 2.6, cap=KING + 9).go(27797, 5, 2.4, cap=KING + 7)
        self.s, self.bars = s, s.bars()
        r = random.Random(9)
        self.st = [(p, r.uniform(0.05, 0.15)) for p in range(27640, 27861, 10) if p not in (KING, GATE, LOW)]
        self.st = [(p, (-v * 1.6 if p < 27672 else v * (0.18 if GATE < p < KING else 1.25 if p < GATE else 1.5))) for p, v in self.st]
        self.st += [(27650, -0.34), (27670, 0.14), (27830, 0.30)]
        self.ph = {p: r.uniform(0, 6) for p in range(27600, 27901)}

    def clock(self, t):
        return keys(t, [(-0.7, self.i0 - 5), (0, self.i0 - 3), (3.2, self.i0 + 2), (6.0, self.i1 + 0.6), (9.4, self.i2 + 0.95), (11.2, self.i3 + 0.9), (13, self.i3 + 8)], lambda x: x)

    def window(self, t, tau):
        n = 66 if self.wide else 38
        lo, hi = 27634, 27836
        return tau - n * (0.70 if self.wide else 0.72), n, lo, hi

    shots = {"w": [(0, 0, 0, 0.98), (3.4, 60, -40, 1.08), (6.4, 110, 30, 1.14), (8.8, 120, 20, 1.15), (10.8, 100, -50, 1.10), (12.4, 20, 0, 1.0), (13, 0, 0, 0.98)],
             "t": [(0, 0, 0, 0.98), (3.4, 10, -30, 1.03), (6.4, 16, 20, 1.05), (8.8, 18, 14, 1.05), (10.8, 14, -36, 1.04), (12.4, 0, 0, 1.0), (13, 0, 0, 0.98)]}

    def under(self, c, q, t, tau):
        u = self.u
        x0, xn = q.x, q.X(tau)
        c.drawRect(skia.Rect.MakeXYWH(q.x, q.y, q.w, q.h), fill("#04070a", 0.6))

        def draw(p, v, k=None, thick=14.0, a=1.0):
            f = lambda x: v * (0.80 + 0.20 * math.sin(self.ph[int(p)] + 5.2 * x + 0.25 * tau))
            bands(c, q, [(p, f, k)], q.x, xn, a, thick)
            bands(c, q, [(p, lambda x: v * 0.55, k)], xn, q.x + q.w - 4 * u, a, thick * 0.92)
        dimr = 1 - 0.55 * (inout(seg(t, 3.2, 4.2)) * (1 - inout(seg(t, 11.6, 12.8))))
        for p, v in self.st:
            draw(p, v, a=dimr)
        king = inout(seg(t, 3.3, 4.2))
        gate = inout(seg(t, 5.8, 6.6))
        draw(LOW, 0.62, a=dimr)
        draw(GATE, 0.72, None, 16, max(dimr, gate * (1 - 0.35 * seg(t, 9.6, 10.6))))
        draw(KING, 1.0, None, 19, 1 - king)
        if king > 0:
            draw(KING, 1.0, GOLD, 20, king)
        # maintenant : à droite, la projection
        g = stroke(GOLD, 1.4 * u, 0.55)
        g.setPathEffect(skia.DashPathEffect.Make([3 * u, 5 * u], 0))
        c.drawLine(xn, q.y, xn, q.y + q.h, g)
        # la poche d'air
        k = inout(seg(t, 9.2, 9.9)) * (1 - inout(seg(t, 12.0, 12.9)))
        if k > 0:
            y0, y1 = q.Y(KING - 9), q.Y(GATE + 9)
            r = skia.Rect.MakeLTRB(q.X(self.i2 - 1), y0, q.x + q.w - 12 * u, y1)
            c.drawRect(r, skia.Paint(Shader=lin((0, y0), (0, y1), [col("#ffffff", 0.02 * k), col("#ffffff", 0.11 * k), col("#ffffff", 0.02 * k)])))
            for i in range(5):
                f = (t * 0.9 + i / 5) % 1
                yy = y1 + (y0 - y1) * f
                xx = r.right() - 46 * u
                p = skia.Path()
                p.moveTo(xx - 12 * u, yy + 7 * u)
                p.lineTo(xx, yy - 6 * u)
                p.lineTo(xx + 12 * u, yy + 7 * u)
                c.drawPath(p, stroke("#ffffff", 3.4 * u, 0.85 * k * math.sin(math.pi * f), True))

    def over(self, c, q, t, tau):
        u = self.u
        k = seg(t, 5.6, 6.2) * (1 - seg(t, 9.2, 9.8))
        if k > 0:
            for i in range(self.i1 - 1, self.i2 + 1):
                if self.s.b[i][1] > GATE - 2.5 and tau > i + 0.5:
                    a = k * seg(tau, i + 0.5, i + 0.9)
                    halo(c, q.X(i), q.Y(GATE), 30 * u, "#7fe9d4", 0.8 * a)

    def front(self, c, q, t, tau):
        u = self.u
        a = back(seg(t, 3.7, 4.4), 1.2)
        x = q.x + (18 if self.wide else 14) * u
        if a > 0:
            tag(c, x, q.Y(KING), "King Node · HGEX" if self.wide else "King Node", GOLD, u, clamp(a), 0.0, 25, grow=0.85 + 0.15 * a)
        a = back(seg(t, 6.2, 6.9), 1.2)
        if a > 0:
            tag(c, x, q.Y(GATE), "Gatekeeper", "#5fe0c6", u, clamp(a), 0.0, 25, grow=0.85 + 0.15 * a)
        a = back(seg(t, 9.6, 10.3), 1.2) * (1 - seg(t, 12.2, 12.9))
        if a > 0:
            tag(c, x, q.Y((KING + GATE) / 2), "Air pocket", "#cfcbe0", u, clamp(a), 0.0, 25, grow=0.85 + 0.15 * clamp(a))
