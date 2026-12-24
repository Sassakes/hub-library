"""La couverture du dealer. Il a vendu l'option : il doit suivre le prix. Il l'a achetée : il le freine."""
from kit import *
from studio import *

K = 27700.0


def ncdf(x):
    return 0.5 * (1 + math.erf(x / math.sqrt(2)))


class Film(Scene):
    name, dur, poster = "couverture", 13.5, 7.4
    steps = [0, 3.0, 5.6, 9.4]

    def build(self):
        self.u = 1.0 if self.wide else 1.30
        s = Seq(27676, 23)
        s.go(27690, 12, 3.0).go(27676, 10, 3.0).go(27700, 10, 3.0)
        self.i0 = s.i
        s.go(27702, 5, 2.6)
        self.i1 = s.i
        s.go(27738, 7, 3.0).go(27728, 2, 2.4)
        s.go(27672, 9, 3.2)
        self.i2 = s.i
        s.go(27700, 5, 3.0)
        self.i3 = s.i
        s.go(27734, 7, 3.0)
        s.go(27690, 8, 3.0)
        s.go(27698, 3, 2.4)
        self.s, self.bars = s, s.bars()

    def delta(self, p):
        return ncdf((p - K) / 26)

    def clock(self, t):
        return keys(t, [(-0.7, self.i0 - 3), (0, self.i0 - 1.5), (3.0, self.i0 + 2), (5.6, self.i1 + 0.5), (9.0, self.i2 + 1), (9.9, self.i3 + 0.4), (13.5, self.i3 + 17.4)], lambda x: x)

    def at(self, t):
        u, wide = self.u, self.wide
        P = (1400, 730) if wide else (950, 1160)
        tau = self.clock(t)
        px = self.bars.price(tau)
        flip = inout(seg(t, 9.0, 9.9))                       # l'option change de main
        side = 1 - 2 * flip                                   # +1 : vendue, il se couvre à l'achat
        born = inout(seg(t, 3.0, 4.2))
        d = self.delta(px)
        geo = {}

        def draw(c):
            if wide:
                cw, bx, by, bw, bh = 812, 834, 12, P[0] - 846, P[1] - 24
                ch = P[1] - 24
            else:
                cw, bx, bw = P[0] - 24, 12, P[0] - 24
                ch = 520
                by, bh = 12 + ch + 10, P[1] - 24 - ch - 10
            n = 40 if wide else 34
            x, y, w, h = module(c, 12, 12, cw, ch, u, PANEL, [NQ, dict(label="GEX", on="gex", dot=True), tf("5m")])
            q = Chart(x, y, w, h, u, axis=118, foot=0).view(tau - n * 0.80, n, 27654, 27754)
            geo["q"] = q
            q.grid(c, 20)
            q.level(c, K, None, "#cfcbe0", 0.9, 1, (8, 6), 2.2)
            q.candles(c, self.bars, tau)
            # ses ordres : une flèche par bougie, dans le sens où il traite
            c.save()
            q.clip(c)
            for i in range(self.i1 + 1, int(tau) + 1):
                o, hi, lo, k = self.bars.live(i, tau - i)
                m = self.delta(k) - self.delta(o)
                if abs(m) < 0.028:
                    continue
                s = (1 if i <= self.i2 + 1 else -1) * (1 if m > 0 else -1)
                a = clamp((tau - i - 0.3) * 2)
                xx = q.X(i)
                yy = q.Y(lo) + 22 * u if s > 0 else q.Y(hi) - 22 * u
                r = (9 + 26 * abs(m)) * u
                p = skia.Path()
                p.moveTo(xx - r * 0.75, yy + s * r * 0.5)
                p.lineTo(xx + r * 0.75, yy + s * r * 0.5)
                p.lineTo(xx, yy - s * r * 0.5)
                p.close()
                c.drawPath(p, fill(GOLD, 0.95 * a))
            c.restore()
            q.last(c, self.bars.price(self.clock(self.now)), shown=self.bars.price(self.clock(self.tick())))
            # le livre du dealer : le delta de l'option, et ce qu'il détient en face
            bx, by, bw, bh = module(c, bx, by, bw, bh, u, "#0e0b1a", [dict(label="Dealer", chev=False, on="violet"), dict(label="Call", chev=True)])
            pad = 34 * u
            gx0, gx1 = bx + pad + 40 * u, bx + bw - pad
            gy0, gy1 = by + 58 * u, by + bh * (0.60 if wide else 0.58)
            X = lambda p: gx0 + (p - 27640) / 120 * (gx1 - gx0)
            Y = lambda v: gy1 - v * (gy1 - gy0)
            for v, s in ((0, "0"), (0.5, "0.5"), (1, "1")):
                c.drawLine(gx0, Y(v), gx1, Y(v), stroke("#ffffff", 1, 0.09))
                text(c, s, gx0 - 12 * u, Y(v) + 7 * u, 19 * u, INK3, 1, 500, 1.0)
            text(c, "Delta", gx0, gy0 - 18 * u, 21 * u, INK2, 1, 600)
            g = stroke("#cfcbe0", 1.6 * u, 0.5)
            g.setPathEffect(skia.DashPathEffect.Make([6 * u, 5 * u], 0))
            c.drawLine(X(K), gy0 - 4 * u, X(K), gy1, g)
            text(c, "Strike", X(K) + 8 * u, gy1 - 10 * u, 18 * u, INK3, 1, 500)
            pts = [(X(27640 + 120 * i / 60), Y(self.delta(27640 + 120 * i / 60))) for i in range(61)]
            curve(c, pts, "#b892ff", 3.6 * u, 1, gy1, 0.20)
            dx, dy = X(px), Y(d)
            c.drawLine(dx, dy, dx, gy1, stroke(PRICE, 1.6 * u, 0.6))
            halo(c, dx, dy, 34 * u, "#b892ff", 0.9)
            c.drawCircle(dx, dy, 9 * u, fill("#ffffff"))
            # la couverture : des futures achetés (à droite) ou vendus (à gauche)
            cy = by + bh - (74 if wide else 84) * u
            mid = bx + bw / 2
            half = bw / 2 - pad
            text(c, "Hedge", bx + pad, cy - 38 * u, 21 * u, INK2, 1, 600)
            c.drawRRect(rrect(mid - half, cy - 15 * u, half * 2, 30 * u, 8 * u), fill("#ffffff", 0.05))
            v = self.delta(self.bars.price(self.clock(self.tick(10)))) * 100 * side * born
            kk = UP if side > 0 else DOWN
            L = half * d * side * born
            c.drawRRect(rrect(min(mid, mid + L), cy - 15 * u, max(2, abs(L)), 30 * u, 6 * u), skia.Paint(AntiAlias=True, Shader=lin((mid, 0), (mid + (L or 1), 0), [col(kk, 0.35), col(kk, 1)])))
            c.drawLine(mid, cy - 24 * u, mid, cy + 24 * u, stroke("#ffffff", 2 * u, 0.7))
            text(c, f"{v:+.0f} NQ".replace("-", "−") if born > 0.02 else "0 NQ", bx + bw - pad, cy - 36 * u, 30 * u, mixc(kk, "#ffffff", 0.35) if born > 0.02 else INK3, 1, 600, 1.0)
            geo["b"] = (bx, by, bw, bh, pad)

        def front(c):
            q = geo["q"]
            tag(c, q.x + 16 * u, q.Y(K), "Strike", "#cfcbe0", u, 1, 0.0, 22)
            bx, by, bw, bh, pad = geo["b"]
            a1 = 1 - seg(t, 9.0, 9.4)
            a2 = seg(t, 9.5, 9.9) * (1 - 0)
            tag(c, bx + bw - 18 * u, by + 26 * u, "Short gamma", RED, u, out(seg(t, 5.6, 6.2)) * a1, 1.0, 22)
            tag(c, bx + bw - 18 * u, by + 26 * u, "Long gamma", GREEN, u, a2, 1.0, 22)

        cam = Cam(
            at=keys(t, [(0, (0, 0, 0)), (3.2, (90 if wide else 0, 0 if wide else 30, 0)), (5.8, (20, 0, 0)), (9.6, (70 if wide else 0, 0 if wide else 20, 0)), (12.4, (0, 0, 0)), (13.5, (0, 0, 0))]),
            zoom=keys(t, [(0, 0.98), (3.2, 1.07 if wide else 1.02), (5.8, 1.02), (9.6, 1.06 if wide else 1.02), (12.4, 1.0), (13.5, 0.98)]),
            yaw=(-13 if wide else -7) + 2.2 * math.sin(2 * math.pi * t / self.dur),
            pitch=2.2 + 0.8 * math.cos(2 * math.pi * t / self.dur),
            on=(0.5, 0.475),
        )
        return cam, [Panel(*P, draw, sheen=seg(t, 1.0, 3.4) * 1.7 - 0.35, reflect=0.22, over=[(30, front)])], dict(dof=1.1, focus=1.0, bloom=0.46)
