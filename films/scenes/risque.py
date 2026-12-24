"""Le stop d'abord, puis la taille. Un stop plus large donne une taille plus petite, pas un risque plus grand."""
from kit import *
from studio import *

ENT, S1, S2, TGT, RISK = 27668.0, 27646.0, 27624.0, 27734.0, 200


class Film(Scene):
    name, dur, poster = "risque", 13.0, 8.4
    steps = [0, 3.2, 6.0, 9.2]

    def build(self):
        self.u = 1.0 if self.wide else 1.34
        s = Seq(27706, 47)
        s.go(27718, 12, 4).go(27690, 9, 4).go(27704, 7, 3.6).go(27668, 8, 3.8)
        s.bar(-11, 2, 6).bar(9, 2, 3)
        self.lo = s.i - 1
        s.go(27676, 4, 3.2, floor=27654)
        s.go(27667, 3, 2.6, floor=27655)
        s.bar(ENT - s.p, 1.5, 2)
        self.e = s.i
        s.go(27682, 5, 3).go(27664, 6, 3, floor=27652).go(27692, 7, 3.2).go(27684, 3, 3)
        self.s, self.bars = s, s.bars()

    def clock(self, t):
        return keys(t, [(-0.7, self.e - 2.6), (0, self.e - 1.6), (1.4, self.e + 0.99), (8.6, self.e + 1.2), (13, self.e + 17)], lambda x: x)

    def at(self, t):
        u, wide = self.u, self.wide
        P = (1400, 730) if wide else (950, 1160)
        tau = self.clock(t)
        wide_ = inout(seg(t, 9.2, 10.6))                          # le stop s'éloigne
        tk = self.tick(10)
        w_ = inout(seg(tk, 9.2, 10.6))
        S = S1 + (S2 - S1) * wide_
        born = inout(seg(t, 1.2, 2.2))
        dist = round(ENT - (S1 + (S2 - S1) * w_))
        per = dist * 2
        size = RISK // per
        geo = {}

        def draw(c):
            if wide:
                gw, gh, gx, gy = 430, P[1] - 24, P[0] - 442, 12
                cw, ch = P[0] - 430 - 34, P[1] - 24
            else:
                cw, ch = P[0] - 24, 610
                gw, gh, gx, gy = P[0] - 24, P[1] - 34 - ch, 12, 12 + ch + 10
            x, y, w, h = module(c, 12, 12, cw, ch, u, PANEL, [dict(label="MNQ", chev=True), dict(label="GEX", on="gex", dot=True), tf("5m")])
            q = Chart(x, y, w, h, u, axis=118, foot=0)
            n = 58 if wide else 40
            v0 = keys(t, [(0, self.e - n * 0.58), (8.6, self.e - n * 0.58), (13, self.e + 17 - n * 0.84)], lambda k: k)
            q.view(v0, n, 27604, 27752)
            geo["q"] = q
            q.grid(c, 20)
            c.save()
            q.clip(c)
            x0, x1 = q.X(self.e - 0.4), q.X(self.e + 19)
            x1 = x0 + (min(x1, q.x + q.w) - x0) * born
            if born > 0:
                c.drawRect(skia.Rect.MakeLTRB(x0, q.Y(TGT), x1, q.Y(ENT)), fill(UP, 0.17 * seg(t, 1.8, 2.8)))
                c.drawRect(skia.Rect.MakeLTRB(x0, q.Y(ENT), x1, q.Y(S)), fill(DOWN, 0.24))
                c.drawLine(x0, q.Y(TGT), x1, q.Y(TGT), stroke(UP, 2.4 * u, seg(t, 1.8, 2.8)))
                c.drawLine(x0, q.Y(ENT), x1, q.Y(ENT), stroke("#ffffff", 2.4 * u, 0.95))
                c.drawLine(x0, q.Y(S), x1, q.Y(S), stroke(DOWN, 3.2 * u, 1))
            # le creux sous lequel l'idée est fausse
            a = seg(t, 0.4, 1.0) * (1 - 0.6 * seg(t, 3.4, 4.2))
            ring(c, q.X(self.lo), q.Y(self.s.b[self.lo][2]) - 2 * u, 15 * u, GOLD, a, 2.8 * u)
            c.restore()
            q.candles(c, self.bars, tau)
            c.save()
            q.clip(c)
            a = seg(t, 3.0, 3.6)
            if a > 0:                                                   # la distance, mesurée
                xm = x0 + (0.42 if wide else 0.34) * (x1 - x0)
                y0, y1 = q.Y(ENT), q.Y(S)
                c.drawLine(xm, y0 + 3 * u, xm, y0 + (y1 - y0) * out(a) - 3 * u, stroke("#ffffff", 2.6 * u, a))
                for yy, sg in ((y0 + 4 * u, 1), (y0 + (y1 - y0) * out(a) - 4 * u, -1)):
                    p = skia.Path()
                    p.moveTo(xm - 7 * u, yy + sg * 9 * u)
                    p.lineTo(xm, yy)
                    p.lineTo(xm + 7 * u, yy + sg * 9 * u)
                    c.drawPath(p, stroke("#ffffff", 2.6 * u, a, True))
                note(c, xm + 14 * u, (y0 + y1) / 2, f"{dist} pts", "#ffffff", u, a, 0.0, 24)
            c.restore()
            q.last(c, self.bars.price(self.clock(self.now)), shown=self.bars.price(self.clock(self.tick())))
            # le calcul, ligne par ligne
            x, y, w, h = module(c, gx, gy, gw, gh, u, "#0e0b1a")
            rows = [("Stop", f"{dist} pts", DOWN, 3.2), ("MNQ", "× $2 / pt", INK2, 3.8), ("1 MNQ", f"${per}", INK, 4.4), ("Risk", f"${RISK}", GOLD, 6.0)]
            px, rh = 30 * u, (66 if wide else 54) * u
            yy = y + (62 if wide else 50) * u
            for i, (l, v, kk, t0) in enumerate(rows):
                a = out(seg(t, t0, t0 + 0.6))
                text(c, l, x + px, yy + i * rh, 25 * u, INK2, a, 500)
                text(c, v, x + w - px, yy + i * rh, 32 * u, mixc(kk, "#ffffff", 0.25), a, 600, 1.0)
                c.drawLine(x + px, yy + i * rh + 22 * u, x + w - px, yy + i * rh + 22 * u, stroke("#ffffff", 1, 0.10 * a))
            a = out(seg(t, 6.8, 7.5))
            yb = y + h - (44 if wide else 34) * u
            chg = pulse(t, 10.0, 0.2, 0.5, 0.7)
            text(c, "Size", x + px, yb - (92 if wide else 70) * u, 25 * u, INK2, a, 500)
            text(c, f"{size} MNQ", x + px, yb, (74 if wide else 58) * u, mixc("#ffffff", GOLD, chg), a, "d")
            text(c, f"{size} × ${per} = ${size * per}", x + w - px, yb - (92 if wide else 4) * u if wide else yb - 4 * u, 25 * u, INK2, a * seg(t, 7.4, 8.0), 500, 1.0)

        def front(c):
            q = geo["q"]
            x0 = q.X(self.e - 0.4) - 10 * u
            tag(c, x0, q.Y(ENT) - 17 * u, "Entry", "#e9e8f2", u, seg(t, 1.6, 2.2), 1.0, 22)
            tag(c, x0, q.Y(S) + 4 * u, "Stop", DOWN, u, seg(t, 1.8, 2.4), 1.0, 22)
            tag(c, x0, q.Y(TGT), "Target", UP, u, seg(t, 2.2, 2.8), 1.0, 22)

        cam = Cam(
            at=keys(t, [(0, (0, 0, 0)), (1.8, (-70 if wide else 0, 40 if wide else -40, 0)), (4.0, (70 if wide else 0, 10 if wide else 20, 0)), (7.2, (110 if wide else 0, 0 if wide else 40, 0)), (10.2, (50 if wide else 0, 20 if wide else 0, 0)), (12.4, (0, 0, 0)), (13, (0, 0, 0))]),
            zoom=keys(t, [(0, 0.98), (1.8, 1.08 if wide else 1.03), (4.0, 1.06 if wide else 1.02), (7.2, 1.08 if wide else 1.03), (10.2, 1.04 if wide else 1.02), (12.4, 1.0), (13, 0.98)]),
            yaw=(-13 if wide else -7) + 2.2 * math.sin(2 * math.pi * t / self.dur),
            pitch=2.2 + 0.8 * math.cos(2 * math.pi * t / self.dur),
            on=(0.5, 0.475),
        )
        return cam, [Panel(*P, draw, sheen=seg(t, 1.0, 3.4) * 1.7 - 0.35, reflect=0.22, over=[(30, front)])], dict(dof=1.1, focus=1.0, bloom=0.46)
