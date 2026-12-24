"""D'où viennent les niveaux : le profil de gamma par strike, puis les murs et le flip qui en sortent."""
from kit import *
from studio import *

CW, PW, FL = 27800.0, 27640.0, 27710.0


class Film(Scene):
    name, dur, poster = "murs", 13.0, 10.8
    steps = [0, 3.4, 6.2, 9.0]

    def build(self):
        self.u = 1.0 if self.wide else 1.36
        s = Seq(27760, 15)
        s.go(27738, 9, 3.4).go(27752, 8, 3.4).go(27756, 10, 3.6).go(27736, 9, 3.6).go(27752, 9, 3.4)
        self.i0 = s.i
        s.go(27748, 6, 3.4).go(27764, 8, 3.2)
        self.i1 = s.i
        s.go(27794, 9, 3.2, cap=CW + 4).go(27788, 3, 3.0, cap=CW + 5).go(27797, 3, 2.6, cap=CW + 6)
        self.i2 = s.i
        s.go(27760, 8, 3.2).go(27744, 5, 3.0)
        self.s, self.bars = s, s.bars()
        self.st = [(p, bump(p, 27800, 13, 900) + bump(p, 27770, 18, 330) + bump(p, 27740, 14, 210) + bump(p, 27830, 14, 300)
                    - bump(p, 27640, 14, 720) - bump(p, 27670, 17, 280) - bump(p, 27692, 12, 170) - bump(p, 27615, 14, 260)) for p in range(27600, 27841, 10)]

    def clock(self, t):
        return keys(t, [(-0.7, self.i0 - 4), (0, self.i0 - 3), (3.4, self.i0 + 3), (6.2, self.i1 + 1), (9.0, self.i1 + 8), (10.6, self.i2 + 0.6), (13, self.i2 + 9)], lambda x: x)

    def at(self, t):
        u, wide = self.u, self.wide
        P = (1400, 730) if wide else (950, 1160)
        tau = self.clock(t)
        geo = {}
        # quel strike est désigné, et de combien
        cw, pw, fl = (inout(seg(t, a, a + 0.8)) for a in (3.4, 6.2, 7.4))

        def draw(c):
            w1 = 470 if wide else 372
            x, y, w, h = module(c, 12, 12, w1, P[1] - 24, u, "#0e0b1a", [NQ, dict(label="GEX", on="gex", dot=True)] if wide else [dict(label="GEX", on="gex", dot=True)])
            cx = 12 + w1 + 10
            module(c, cx, 12, P[0] - cx - 12, P[1] - 24, u, PANEL, [NQ, dict(label="GEX", on="gex", dot=True), tf("5m")])
            q = Chart(cx, y, P[0] - cx - 12, h, u, axis=118)
            n = 52 if wide else 24
            q.view(tau - n * 0.78, n, 27598, 27842)
            geo["q"] = q
            px = self.bars.price(tau)
            grow = lambda p: out(seg(t, 0.1 + abs(p - 27720) / 190, 0.9 + abs(p - 27720) / 190))
            focus = max(cw, pw)

            def hot(p, v):
                b = 1 - 0.62 * focus
                for k, P0, wd in ((cw, CW, 9), (pw, PW, 9)):
                    if abs(p - P0) < wd:
                        b = max(b, k)
                return b
            st = [(p, v * grow(p)) for p, v in self.st]
            m = max(abs(v) for _, v in self.st)
            # les barres : à gauche les puts, à droite les calls, comme dans le module
            ax = x + w * 0.42
            step = 10
            bh = abs(q.Y(0) - q.Y(step)) * 0.68
            c.save()
            c.clipRect(skia.Rect.MakeXYWH(x, y, w, h))
            for p, v in st:
                yy = q.Y(p)
                L = abs(v) / m * ((x + w - ax if v > 0 else ax - x) - 16 * u)
                g = GREEN if v > 0 else RED
                b = hot(p, v)
                if L < 1:
                    continue
                x0 = ax if v > 0 else ax - L
                c.drawRRect(rrect(x0, yy - bh / 2, L, bh, bh * 0.25), skia.Paint(AntiAlias=True, Shader=lin((ax, 0), (ax + (L if v > 0 else -L), 0), [col(g, 0.25 * b), col(g, 0.85 * b)])))
                if b > 0.9 and focus > 0.3:
                    c.drawRRect(rrect(x0, yy - bh / 2, L, bh, bh * 0.25), stroke(mixc(g, "#ffffff", 0.5), 2 * u, 0.9))
            c.drawLine(ax, y, ax, y + h, stroke("#ffffff", 1.6, 0.28))
            c.restore()
            q.grid(c, 25)
            c.save()
            q.clip(c)
            f = q.Y(FL)
            c.drawRect(skia.Rect.MakeLTRB(q.x, q.y, q.x + q.w, f), skia.Paint(Shader=lin((0, f), (0, q.y), [col(GREEN, 0.10 * fl), col(GREEN, 0.0)])))
            c.drawRect(skia.Rect.MakeLTRB(q.x, f, q.x + q.w, q.y + q.h), skia.Paint(Shader=lin((0, f), (0, q.y + q.h), [col(RED, 0.10 * fl), col(RED, 0.0)])))
            c.restore()
            q.candles(c, self.bars, tau)
            # les lignes sortent du profil et traversent le graphique
            for k, p, kk in ((cw, CW, GREEN), (pw, PW, RED), (fl, FL, BLUE)):
                if k <= 0:
                    continue
                yy = q.Y(p)
                xe = ax + (q.x + q.w - ax) * k
                c.drawLine(ax, yy, xe, yy, stroke(kk, 2.8 * u, 1))
                if k < 1:
                    halo(c, xe, yy, 46 * u, kk, 1)
            hit = seg(tau, self.i2 - 0.4, self.i2 + 0.4) * (1 - 0.7 * seg(tau, self.i2 + 3, self.i2 + 6))
            halo(c, q.X(self.i2), q.Y(CW - 1), 70 * u, GREEN, hit)
            q.last(c, self.bars.price(self.clock(self.now)), shown=self.bars.price(self.clock(self.tick())))
            yy = q.Y(px)
            c.drawLine(x, yy, x + w, yy, stroke(PRICE, 1.4 * u, 0.7))

        def front(c):
            q = geo["q"]
            xr = q.x + q.w - 8 * u
            for k, p, lab, kk in ((seg(t, 4.0, 4.5), CW, "Call Wall", GREEN), (seg(t, 6.8, 7.3), PW, "Put Wall", RED), (seg(t, 8.0, 8.5), FL, "Gamma Flip", BLUE)):
                a = back(k, 1.2)
                if a > 0:
                    tag(c, xr, q.Y(p), lab, kk, u, clamp(a), 1.0, 24, grow=0.85 + 0.15 * a)
            text(c, "Long gamma", q.x + 18 * u, q.Y(FL) - (16 if wide else 40) * u, 22 * u, mixc(GREEN, "#ffffff", 0.35), 0.9 * seg(t, 8.4, 9.0), 600)
            text(c, "Short gamma", q.x + 18 * u, q.Y(FL) + (32 if wide else 56) * u, 22 * u, mixc(RED, "#ffffff", 0.35), 0.9 * seg(t, 8.4, 9.0), 600)

        cam = Cam(
            at=keys(t, [(0, (0, 0, 0)), (1.8, (-120 if wide else -20, 0, 0)), (4.4, (40 if wide else 6, -60, 0)), (6.8, (40 if wide else 6, 50, 0)), (9.6, (60 if wide else 10, -30, 0)), (12.2, (0, 0, 0)), (13, (0, 0, 0))]),
            zoom=keys(t, [(0, 0.98), (1.8, 1.08 if wide else 1.02), (4.4, 1.07 if wide else 1.03), (6.8, 1.07 if wide else 1.03), (9.6, 1.04), (12.2, 1.0), (13, 0.98)]),
            yaw=(14 if wide else 8) + 2.2 * math.sin(2 * math.pi * t / self.dur),
            pitch=2.2 + 0.8 * math.cos(2 * math.pi * t / self.dur),
            on=(0.5, 0.475),
        )
        return cam, [Panel(*P, draw, sheen=seg(t, 1.0, 3.4) * 1.7 - 0.35, reflect=0.22, over=[(32, front)])], dict(dof=1.1, focus=1.0, bloom=0.5)
