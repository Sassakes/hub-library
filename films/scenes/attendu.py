"""L'expected move : le mouvement que les options font payer pour la journée, et la part déjà faite."""
from kit import *
from studio import *

O, EM = 27700.0, 160.0


class Film(Scene):
    name, dur, poster = "attendu", 13.0, 8.2
    steps = [0, 3.2, 6.0, 9.6]

    def build(self):
        self.u = 1.0 if self.wide else 1.34
        s = Seq(27680, 37)
        s.go(27664, 10, 8).go(27712, 12, 8).go(27690, 9, 8)
        s.go(O, 4, 7)
        self.o = s.i + 1
        s.go(27672, 7, 9).go(27724, 7, 9).go(27704, 4, 8).go(27790, 10, 9)
        self.i1 = s.i
        s.go(27772, 4, 8).go(27826, 6, 9)
        self.i2 = s.i
        s.go(27812, 4, 8).go(27872, 6, 9)
        self.i3 = s.i
        s.go(27890, 4, 8).go(27878, 3, 7)
        self.s, self.bars = s, s.bars()

    def clock(self, t):
        return keys(t, [(-0.7, self.o - 4), (0, self.o - 3), (3.2, self.o - 0.02), (6.0, self.o + 12), (8.2, self.i2 + 0.3), (9.6, self.i2 + 4), (11.4, self.i3 + 1), (13, self.i3 + 6)], lambda x: x)

    def at(self, t):
        u, wide = self.u, self.wide
        P = (1400, 730) if wide else (950, 1160)
        tau = self.clock(t)
        px = self.bars.price(tau)
        part = (self.bars.price(self.clock(self.tick(8))) - O) / EM
        born = inout(seg(t, 3.0, 4.2))
        geo = {}

        def draw(c):
            if wide:
                gw, gh, gx, gy = 440, P[1] - 24, P[0] - 452, 12
                cw, ch = P[0] - 440 - 34, P[1] - 24
            else:
                cw, ch = P[0] - 24, 640
                gw, gh, gx, gy = P[0] - 24, P[1] - 34 - ch, 12, 12 + ch + 10
            x, y, w, h = module(c, 12, 12, cw, ch, u, PANEL, [NQ, dict(label="EM · 1D", on="blue", dot=True), dict(label="Open", on="gold", dot=True), tf("5m")] if wide else [NQ, dict(label="EM · 1D", on="blue", dot=True), tf("5m")])
            q = Chart(x, y, w, h, u, axis=118, foot=0)
            n = 62 if wide else 40
            v0 = keys(t, [(0, self.o - n * 0.42), (3.4, self.o - n * 0.40), (13, self.i3 + 6 - n * 0.86)], lambda k: k)
            q.view(v0, n, 27506, 27916)
            geo["q"] = q
            q.grid(c, 50)
            c.save()
            q.clip(c)
            xo = q.X(self.o - 0.5)
            half = EM * born
            c.drawRect(skia.Rect.MakeLTRB(xo, q.Y(O + half), q.x + q.w, q.Y(O - half)), skia.Paint(Shader=lin((0, q.Y(O + half)), (0, q.Y(O - half)), [col("#5f86ff", 0.20), col("#5f86ff", 0.05), col("#5f86ff", 0.20)])))
            for sgn in (-1, 1):
                if born > 0.01:
                    yy = q.Y(O + sgn * half)
                    c.drawLine(xo, yy, q.x + q.w, yy, stroke("#7ea0ff", 2.8 * u, 1))
            g = stroke("#ffffff", 1.6 * u, 0.45)
            g.setPathEffect(skia.DashPathEffect.Make([5 * u, 6 * u], 0))
            c.drawLine(xo, q.y, xo, q.y + q.h, g)
            c.restore()
            q.level(c, O, None, GOLD, 0.95, 1, (8, 6), 2.2)
            q.candles(c, self.bars, tau)
            far = seg(px, O + EM - 1, O + EM + 5)
            if far > 0:
                halo(c, q.X(tau - 0.5), q.Y(O + EM), 80 * u, "#7ea0ff", far * (1 - 0.6 * seg(t, 11.6, 12.6)))
            q.last(c, self.bars.price(self.clock(self.now)), shown=self.bars.price(self.clock(self.tick())))
            # la jauge : 0 en haut, une borne de chaque côté
            x, y, w, h = module(c, gx, gy, gw, gh, u, "#0e0b1a", [NQ] if wide else None)
            R = (150 if wide else 128) * u
            cx, cy = (x + w / 2, y + (0.42 if wide else 0.60) * h) if wide else (x + w * 0.27, y + 0.60 * h)
            A = 118
            arc = lambda a0, a1, k, wd, al=1: c.drawArc(skia.Rect.MakeXYWH(cx - R, cy - R, 2 * R, 2 * R), -90 + a0, a1 - a0, False, stroke(k, wd * u, al, True))
            arc(-A, A, "#ffffff", 17, 0.09)
            v = clamp(px - O, -EM * 1.35, EM * 1.35) / EM
            vis = seg(t, 3.0, 4.0)
            ang = clamp(v, -1.12, 1.12) * 100 * vis
            hot = mixc("#6f90ff", GOLD, seg(abs(v), 0.97, 1.03))
            if abs(ang) > 0.5:
                arc(min(0, ang), max(0, ang), hot, 17)
            for a in (-100, 0, 100):
                r = math.radians(-90 + a)
                c.drawLine(cx + math.cos(r) * (R - 15 * u), cy + math.sin(r) * (R - 15 * u), cx + math.cos(r) * (R + 15 * u), cy + math.sin(r) * (R + 15 * u), stroke("#ffffff", 2.4 * u, 0.55))
            r = math.radians(-90 + ang)
            ex, ey = cx + math.cos(r) * R, cy + math.sin(r) * R
            halo(c, ex, ey, 34 * u, hot, 0.9)
            c.drawCircle(ex, ey, 12 * u, fill("#ffffff"))
            c.drawCircle(ex, ey, 12 * u, stroke(hot, 3.4 * u))
            s = (60 if wide else 52) * u
            text(c, f"{round(part * 100):+d} %".replace("-", "−") if vis > 0.4 else f"±{EM:.0f}", cx, cy + s * 0.34, s, INK, 1, "d", 0.5)
            text(c, "Expected Move" if vis > 0.4 else "Straddle", cx, cy + s * 0.34 + 34 * u, 20 * u, INK3, 1, 500, 0.5)
            # ce que le marché des options paie
            rows = [("Straddle", f"{EM:.0f} pts", INK, 0.0), ("EM +", fmt(O + EM, 0), "#a9bdff", 3.4), ("EM −", fmt(O - EM, 0), "#a9bdff", 3.7), ("±EM", "58 %", GOLD, 9.8)]
            rx0, rx1 = (x + 30 * u, x + w - 30 * u) if wide else (x + w * 0.54, x + w - 28 * u)
            ry = (y + h - 178 * u) if wide else (y + 0.5 * h - 66 * u)
            for i, (a_, b_, kk, t0) in enumerate(rows):
                al = out(seg(t, t0, t0 + 0.6)) if t0 else 1
                yy = ry + i * 43 * u
                text(c, a_, rx0, yy, 23 * u, INK2, al, 500)
                text(c, b_, rx1, yy, 25 * u, kk, al, 600, 1.0)
                if i < 3:
                    c.drawLine(rx0, yy + 14 * u, rx1, yy + 14 * u, stroke("#ffffff", 1, 0.08))

        def front(c):
            q = geo["q"]
            xr = q.x + q.w - 8 * u
            tag(c, q.x + 14 * u, q.Y(O), "Daily Open" if wide else "Open", GOLD, u, 1, 0.0, 22)
            for sgn, lab, t0 in ((1, "EM +", 3.9), (-1, "EM −", 4.1)):
                a = back(seg(t, t0, t0 + 0.7), 1.2)
                if a > 0:
                    tag(c, xr, q.Y(O + sgn * EM), lab, "#7ea0ff", u, clamp(a), 1.0, 24, grow=0.85 + 0.15 * a)

        cam = Cam(
            at=keys(t, [(0, (0, 0, 0)), (1.6, (130 if wide else 0, 0 if wide else 40, 0)), (4.0, (-60 if wide else 0, 0, 0)), (7.6, (60 if wide else 0, -20 if wide else 10, 0)), (10.6, (20 if wide else 0, -40 if wide else -30, 0)), (12.4, (0, 0, 0)), (13, (0, 0, 0))]),
            zoom=keys(t, [(0, 0.98), (1.6, 1.07 if wide else 1.02), (4.0, 1.05 if wide else 1.02), (7.6, 1.04 if wide else 1.02), (10.6, 1.05 if wide else 1.03), (12.4, 1.0), (13, 0.98)]),
            yaw=(-13 if wide else -7) + 2.2 * math.sin(2 * math.pi * t / self.dur),
            pitch=2.2 + 0.8 * math.cos(2 * math.pi * t / self.dur),
            on=(0.5, 0.475),
        )
        return cam, [Panel(*P, draw, sheen=seg(t, 1.0, 3.4) * 1.7 - 0.35, reflect=0.22, over=[(30, front)])], dict(dof=1.1, focus=1.0, bloom=0.46)
