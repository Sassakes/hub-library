"""Vingt-quatre lignes, puis cinq zones, puis deux scénarios écrits avant l'ouverture."""
from kit import *
from studio import *

RAW = [("1D Max", 27905, "#a9bdff"), ("G+", 27882, GREEN), ("PDH", 27861, "#ff8aa0"), ("CW", 27850, GREEN), ("EM +", 27846, "#7ea0ff"), ("ONH", 27818, "#7ea0ff"), ("VAH", 27809, "#b892ff"), ("CW0", 27800, GREEN),
       ("Asia H", 27779, "#cfcbe0"), ("LDN H", 27772, "#cfcbe0"), ("HGEX", 27766, GOLD), ("POC", 27741, POC), ("Open", 27733, GOLD), ("VWAP", 27727, "#cfcbe0"), ("Flip", 27704, BLUE), ("VAL", 27697, "#b892ff"),
       ("LDN L", 27690, "#cfcbe0"), ("ONL", 27668, "#7ea0ff"), ("PW0", 27655, RED), ("Asia L", 27649, "#cfcbe0"), ("PW", 27640, RED), ("PDL", 27612, "#ff8aa0"), ("EM −", 27600, "#7ea0ff"), ("1D Min", 27570, "#a9bdff")]
ZONES = [(27846, 27861, GREEN), (27800, 27818, GREEN), (27766, 27779, GOLD), (27690, 27704, BLUE), (27640, 27655, RED)]


class Film(ChartFilm):
    name, dur, poster = "seance", 13.5, 9.6
    steps = [0, 3.4, 6.4, 9.2]
    grid = 50
    yaw = {"w": -14, "t": -8}

    def build(self):
        s = Seq(27718, 29)
        s.go(27760, 12, 5, cap=27775).go(27700, 14, 5, floor=27694).go(27742, 14, 5).go(27728, 10, 4)
        self.i0 = s.i
        s.go(27734, 5, 3.6)
        self.o = s.i + 1
        s.go(27764, 6, 4.4, cap=27780)
        s.bar(6, 7, 2).bar(-7, 3, 2)
        self.t1 = s.i
        s.go(27716, 8, 4.4)
        s.bar(-10, 2, 4)
        self.t2 = s.i
        s.bar(9, 2, 3).go(27730, 5, 4)
        self.s, self.bars = s, s.bars()
        # à quelle zone va chaque niveau ; les autres s'effacent
        self.to = []
        for n, p, k in RAW:
            z = next((j for j, (a, b, _) in enumerate(ZONES) if a - 1 <= p <= b + 1), None)
            self.to.append(z)

    def clock(self, t):
        return keys(t, [(-0.7, self.i0 - 0.4), (0, self.i0), (9.2, self.o), (11.0, self.t1 + 0.6), (13.5, self.t2 + 4)], lambda x: x)

    def window(self, t, tau):
        n = 78 if self.wide else 42
        return self.o - n * keys(t, [(0, 0.62), (9.2, 0.62), (13.5, 0.70 if self.wide else 0.66)]) + (0 if self.wide else keys(t, [(9.2, 0), (13.5, 6)])), n, 27556, 27918

    shots = {"w": [(0, 0, 0, 0.98), (3.2, 90, 0, 1.05), (6.4, 90, 0, 1.07), (9.4, 70, 0, 1.03), (11.2, 100, -10, 1.08), (12.8, 10, 0, 1.0), (13.5, 0, 0, 0.98)],
             "t": [(0, 0, 0, 0.98), (3.2, 10, 0, 1.02), (6.4, 10, 0, 1.02), (9.4, 10, 0, 1.01), (11.2, 14, -6, 1.03), (12.8, 0, 0, 1.0), (13.5, 0, 0, 0.98)]}

    def merge(self, t, i):
        return inout(seg(t, 3.5 + 0.03 * i, 5.0 + 0.03 * i))

    def dim(self, t):
        k = 0.45 * (1 - inout(seg(t, 8.8, 9.6)))
        return (lambda i: 1 - k) if k > 0 else None

    def under(self, c, q, t, tau):
        u = self.u
        # les zones
        for j, (a, b, k) in enumerate(ZONES):
            g = inout(seg(t, 4.6 + 0.12 * j, 5.6 + 0.12 * j))
            if g <= 0:
                continue
            pad = 3
            y0, y1 = q.Y(b + pad), q.Y(a - pad)
            m = (y0 + y1) / 2
            y0, y1 = m + (y0 - m) * g, m + (y1 - m) * g
            near = 1 if j in (2, 3) else 0
            fo = seg(t, 9.2, 10.0) * (0 if near else 0.55)
            c.drawRect(skia.Rect.MakeLTRB(q.x, y0, q.x + q.w, y1), fill(k, 0.20 * (1 - fo)))
            for y in (y0, y1):
                c.drawLine(q.x, y, q.x + q.w, y, stroke(k, 1.8 * u, 0.85 * (1 - fo) * g))
        # les lignes brutes, qui rejoignent leur zone ou s'effacent
        for i, (n, p, k) in enumerate(RAW):
            m, z = self.merge(t, i), self.to[i]
            a = (1 - m) * 0.85
            pp = p if z is None else p + ((ZONES[z][0] + ZONES[z][1]) / 2 - p) * m
            born = out(seg(t, 0.03 * i - 0.2, 0.03 * i + 0.4))
            if a > 0.01:
                y = q.Y(pp)
                c.drawLine(q.x, y, q.x + q.w, y, stroke(k, 1.8 * u, a * born))
        if t > 8.6:
            x = q.X(self.o - 0.5)
            g = stroke("#ffffff", 1.6 * u, 0.5 * seg(t, 8.6, 9.2))
            g.setPathEffect(skia.DashPathEffect.Make([5 * u, 6 * u], 0))
            c.drawLine(x, q.y, x, q.y + q.h, g)
            text(c, "09:30 NY", x + 10 * u, q.y + q.h - 14 * u, 20 * u, INK2, seg(t, 8.6, 9.2), 600)

    def over(self, c, q, t, tau):
        u = self.u
        # deux chemins écrits d'avance, au-dessus et au-dessous
        a = seg(t, 6.6, 7.6)
        fade = 1 - 0.45 * seg(t, 9.6, 10.8)
        if a > 0:
            x0 = q.X(self.o + 0.5)
            zu, zd = ZONES[2], ZONES[3]
            w = q.w / q.n
            P = [([(0, 27734), (5, zu[0] - 2), (8, (zu[0] + zu[1]) / 2), (12, ZONES[1][0] - 4)], GREEN), ([(0, 27734), (5, zu[0] - 2), (8, zu[0] - 4), (14, zd[1] + 5)], RED)]
            for pts, k in P:
                p = skia.Path()
                X = [(x0 + i * w, q.Y(v)) for i, v in pts]
                p.moveTo(*X[0])
                for (ax, ay), (bx, by) in zip(X, X[1:]):
                    p.cubicTo(ax + (bx - ax) * 0.5, ay, ax + (bx - ax) * 0.5, by, bx, by)
                m = skia.PathMeasure(p, False)
                L = m.getLength()
                d = skia.Path()
                m.getSegment(0, L * inout(a), d, True)
                g = stroke(k, 3.6 * u, 0.95 * fade, True)
                g.setPathEffect(skia.DashPathEffect.Make([10 * u, 9 * u], 0))
                c.drawPath(d, g)
                pos, tan = m.getPosTan(L * inout(a))
                ang = math.atan2(tan.y(), tan.x())
                c.save()
                c.translate(pos.x(), pos.y())
                c.rotate(math.degrees(ang))
                h = skia.Path()
                h.moveTo(-9 * u, -8 * u)
                h.lineTo(5 * u, 0)
                h.lineTo(-9 * u, 8 * u)
                c.drawPath(h, stroke(k, 3.6 * u, fade, True))
                c.restore()
        for i, p, k in ((self.t1 - 1, 27772, GOLD), (self.t2, 27698, BLUE)):
            h = seg(tau, i + 0.3, i + 0.8) * (1 - 0.7 * seg(tau, i + 3, i + 6))
            halo(c, q.X(i), q.Y(p), 74 * u, k, h)

    def front(self, c, q, t, tau):
        u = self.u
        xr = q.x + q.w - 8 * u
        # les étiquettes brutes, sur deux colonnes : ça se chevauche, c'est le sujet
        for i, (n, p, k) in enumerate(RAW):
            m, z = self.merge(t, i), self.to[i]
            a = (1 - m) * out(seg(t, 0.03 * i - 0.1, 0.03 * i + 0.4))
            if a > 0.01:
                pp = p if z is None else p + ((ZONES[z][0] + ZONES[z][1]) / 2 - p) * m
                tag(c, xr - (i % 3) * (92 if self.wide else 84) * u, q.Y(pp), n, k, u, a, 1.0, 17)
        order = {2: 1, 1: 2, 0: 3, 3: 1, 4: 2}
        for j, (a_, b_, k) in enumerate(ZONES):
            a = back(seg(t, 5.3 + 0.12 * j, 6.0 + 0.12 * j), 1.2)
            if a > 0:
                fo = 1 - 0.5 * seg(t, 9.2, 10.0) * (0 if j in (2, 3) else 1)
                tag(c, xr, q.Y((a_ + b_) / 2), f"Zone {order[j]}", k, u, clamp(a) * fo, 1.0, 22, grow=0.85 + 0.15 * a)
