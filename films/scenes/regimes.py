"""Au-dessus du flip, les dealers freinent le prix. En dessous, ils l'accompagnent."""
from kit import *
from studio import *

FLIP = 27780


class Film(Scene):
    name, dur, poster = "regimes", 13.5, 11.2
    steps = [0, 3.0, 6.4, 9.0]

    def build(self):
        self.u = 1.0 if self.wide else 1.42
        calm = walk([(0, 27830), (4, 27846), (8, 27816), (12, 27842), (16, 27812), (20, 27840), (24, 27814), (28, 27838), (32, 27808), (35, 27822), (38, 27792)], 5, 2.6)
        wild = walk([(0, 27792), (3, 27748), (5, 27700), (8, 27742), (10, 27724), (13, 27640), (15, 27672), (17, 27688), (21, 27596), (24, 27612)], 12, 5.2)
        self.bars = Bars(calm + wild[1:])
        self.st = [(p, bump(p, 27880, 20, 600) + bump(p, 27840, 26, 420) + bump(p, 27805, 16, 130) - bump(p, 27650, 22, 560) - bump(p, 27700, 26, 300) - bump(p, 27600, 24, 330) - bump(p, 27750, 16, 120)) for p in range(27560, 27921, 10)]

    def tau(self, t):
        return keys(t, [(-0.7, 20.6), (0, 22.0), (3.0, 27.0), (6.4, 37.2), (9.0, 44.5), (13.5, 61.4)], lambda x: x)

    def at(self, t):
        u, wide = self.u, self.wide
        P = (1400, 730) if wide else (950, 1160)
        tau = self.tau(t)
        px = self.bars.price(tau)
        long_ = 1 - smooth(seg(t, 6.6, 7.6))
        a1 = out(seg(t, 0.1, 1.0)) * (1 - 0.65 * (1 - long_))
        a2 = out(seg(t, 6.6, 7.6))
        v = self.bars.price(tau) - self.bars.price(tau - 0.8)

        def draw(c):
            pw = 300 * (1 if wide else 0.86)
            x, y, w, h = module(c, 12, 12, pw, P[1] - 24, u, "#0e0b1a", [NQ, dict(label="GEX", on="gex", dot=True)] if wide else [dict(label="GEX", on="gex", dot=True)])
            cx = 12 + pw + 10
            module(c, cx, 12, P[0] - cx - 12, P[1] - 24, u, PANEL, [NQ, dict(label="GEX", on="gex", dot=True), tf("5m")])
            q = Chart(cx, y, P[0] - cx - 12, h, u, axis=122)
            n = 58 if wide else 30
            q.view(tau - n * 0.80, n, *keys(t, [(0, (27740, 27892)), (6.2, (27740, 27892)), (9.4, (27610, 27846)), (13.5, (27572, 27812))]))
            hot = lambda p, _: 0.35 + 0.65 * math.exp(-((p - px) / 34) ** 2)
            gex_profile(c, x, y, w, h - 40 * u, q, self.st, u, 1, x0=0.12, hot=hot)
            yy = q.Y(px)
            if y < yy < y + h:
                c.drawLine(x, yy, x + w, yy, stroke(PRICE, 1.4 * u, 0.75))
            # les deux mondes, de part et d'autre du flip
            f = q.Y(FLIP)
            c.save()
            q.clip(c)
            c.drawRect(skia.Rect.MakeLTRB(q.x, q.y - 9, q.x + q.w, f), skia.Paint(Shader=lin((0, f), (0, f - 330 * u), [col(GREEN, 0.15 * a1), col(GREEN, 0.02 * a1)])))
            c.drawRect(skia.Rect.MakeLTRB(q.x, f, q.x + q.w, q.y + q.h + 9), skia.Paint(Shader=lin((0, f), (0, f + 400 * u), [col(RED, 0.16 * a2), col(RED, 0.02 * a2)])))
            c.restore()
            q.grid(c, 50, [(i, s) for i, s in zip(range(4, 70, 12), ("15:30", "16:30", "17:30", "18:30", "19:30", "20:30"))])
            q.candles(c, self.bars, tau)
            q.level(c, FLIP, "Gamma Flip", BLUE, 1, 1)
            s = 30 * u
            text(c, "Long gamma", q.x + 24 * u, q.y + 50 * u, s, mixc(GREEN, "#ffffff", 0.35), a1, 600)
            text(c, "Short gamma", q.x + 24 * u, q.y + q.h - 22 * u, s, mixc(RED, "#ffffff", 0.35), a2, 600)
            q.last(c, self.bars.price(self.tau(self.now)), shown=self.bars.price(self.tau(self.tick())))
            # la couverture des dealers : contre le mouvement, puis avec lui
            c.save()
            q.clip(c)
            for i in range(max(1, int(tau) - 26), int(tau) + 1):
                o, hi, lo, k = self.bars.live(i, tau - i)
                d = k - o
                gone = clamp((tau - i - 0.25) * 2)
                if abs(d) < 5.5 or t < 3.0 and i > 24:
                    continue
                side = 1 if d > 0 else -1  # long gamma : contre la bougie
                if o < FLIP:
                    side = -side
                xx = q.X(i)
                born = seg(t, 2.6, 3.4) if i <= 27 else 1
                self.arrow(c, xx, q.Y(hi) - 20 * u if side > 0 else q.Y(lo) + 20 * u, side, u * (0.62 + min(0.5, abs(d) / 60)), 0.92 * gone * born)
            c.restore()
            self.push(c, q, tau, px, v, u, seg(t, 3.0, 3.6))

        cam = Cam(
            at=keys(t, [(0, (0, 0, 0)), (3.0, (0, 0, 0)), (6.0, (80 if wide else 18, 0, 0)), (9.4, (90 if wide else 22, 26, 0)), (12.4, (60 if wide else 10, 20, 0)), (13.5, (0, 0, 0))]),
            zoom=keys(t, [(0, 0.98), (3.0, 1.0), (6.0, 1.07 if wide else 1.03), (9.4, 1.07 if wide else 1.03), (12.4, 1.03), (13.5, 0.98)]),
            yaw=(-15 if wide else -9) + 2.2 * math.sin(2 * math.pi * t / self.dur),
            pitch=2.2 + 0.8 * math.cos(2 * math.pi * t / self.dur),
            on=(0.5, 0.475 if wide else 0.475),
        )
        return cam, [Panel(*P, draw, sheen=seg(t, 1.2, 4.0) * 1.7 - 0.35, reflect=0.22)], dict(dof=1.3, focus=1.02, bloom=0.5)

    def arrow(self, c, x, y, side, s, a):
        """side > 0 : vente, la flèche descend."""
        p = skia.Path()
        w, h = 9 * s, 12 * s
        p.moveTo(x - w, y - side * h / 2)
        p.lineTo(x + w, y - side * h / 2)
        p.lineTo(x, y + side * h / 2)
        p.close()
        c.drawPath(p, fill(GOLD, a))

    def push(self, c, q, tau, px, v, u, a):
        """À droite du prix : trois chevrons, le sens où les dealers traitent maintenant."""
        if a <= 0:
            return
        side = -1 if v < 0 else 1
        if px < FLIP:
            side = -side
        k = clamp(abs(v) / 9)
        x = q.X(tau) + 44 * u
        y = q.Y(px)
        for i in range(3):
            ph = (tau * 1.6 + i / 3) % 1
            yy = y + side * (ph - 0.5) * 62 * u
            p = skia.Path()
            w = 13 * u
            p.moveTo(x - w, yy - side * 6 * u)
            p.lineTo(x, yy + side * 6 * u)
            p.lineTo(x + w, yy - side * 6 * u)
            c.drawPath(p, stroke(GOLD, 4.2 * u, a * k * math.sin(math.pi * ph), True))
