"""Avant une annonce, la volatilité gonfle les primes. Après, elle s'effondre : on peut avoir raison sur le sens et perdre."""
from kit import *
from studio import *

K, T = 27700.0, 1 / 252
N = lambda x: 0.5 * (1 + math.erf(x / math.sqrt(2)))


def call(s, iv):
    """Le prix d'un call à un jour (Black-Scholes, taux nul), en points."""
    v = iv / 100 * math.sqrt(T)
    d = math.log(s / K) / v + v / 2
    return s * N(d) - K * N(d - v)


class Film(Scene):
    name, dur, poster = "crush", 13.0, 8.9
    steps = [0, 3.0, 6.4, 9.4]

    def build(self):
        self.u = 1.0 if self.wide else 1.34
        s = Seq(27692, 5)
        s.go(27705, 8, 3.4).go(27690, 9, 3.4).go(27708, 9, 3.4).go(27694, 8, 3.4).go(27704, 7, 3.2)
        self.i0 = s.i
        s.go(27695, 8, 3.0).go(27706, 8, 3.0).go(27697, 6, 2.8).go(27700, 5, 2.4)
        self.e = s.i + 1                       # la bougie de l'annonce
        s.bar(31, 2, 3).bar(24, 4, 1).bar(-6, 2, 2).bar(9, 3, 2).bar(5, 2, 3).bar(-4, 2, 2).bar(3, 2, 2).bar(-2, 2, 2).bar(2, 2, 2)
        self.s, self.bars = s, s.bars()
        r = random.Random(4)
        e = self.e
        ks = [(0, 17.2), (self.i0, 18.0), (self.i0 + 9, 22.5), (e - 5, 33.0), (e, 36.0), (e + 1, 24.0), (e + 2, 18.4), (e + 4, 17.0), (e + 12, 16.6)]
        self.iv_ = [keys(i, ks, lambda x: x) + (r.gauss(0, 0.16) if i < e else 0) for i in range(len(s.b) + 2)]
        self.iv_[e] = 36.0
        self.buy = e - 0.02

    def iv(self, tau):
        i = int(clamp(math.floor(tau), 0, len(self.iv_) - 2))
        return self.iv_[i] + (self.iv_[i + 1] - self.iv_[i]) * smooth(clamp(tau - i))

    def clock(self, t):
        e = self.e
        return keys(t, [(-0.7, self.i0 - 3), (0, self.i0 - 1), (3.0, self.i0 + 9), (6.4, e - 0.02), (6.9, e - 0.02), (8.4, e + 2.6), (9.4, e + 4.2), (13, e + 8)], lambda x: x)

    def at(self, t):
        u, wide = self.u, self.wide
        P = (1400, 730) if wide else (950, 1160)
        tau, e = self.clock(t), self.e
        tq = self.clock(self.tick(12))
        S, iv = self.bars.price(tq), self.iv(tq)
        S0, iv0 = K, 18.0
        base = call(S0, iv0)
        p = call(S, iv)
        # ce que l'acheteur gagne et perd depuis son achat, juste avant l'annonce
        Sb, ivb = self.bars.price(self.buy), self.iv(self.buy)
        dD = call(S, ivb) - call(Sb, ivb)
        dV = p - call(S, ivb)
        self.nums = (call(Sb, ivb), p, dD, dV)
        geo = {}

        def draw(c):
            if wide:
                gw, gh, gx, gy = 440, P[1] - 24, P[0] - 452, 12
                cw, ch = P[0] - 440 - 34, P[1] - 24
            else:
                cw, ch = P[0] - 24, 596
                gw, gh, gx, gy = P[0] - 24, P[1] - 34 - ch, 12, 12 + ch + 10
            x, y, w, h = module(c, 12, 12, cw, ch, u, PANEL, [NQ, dict(label="IV", on="blue", dot=True), tf("5m")])
            lh = h * 0.38
            q = Chart(x, y, w, h - lh, u, axis=118, foot=0)
            n = 50 if wide else 34
            q.view(keys(t, [(0, self.i0 - n * 0.66), (6.4, e - n * 0.74), (13, e + 8 - n * 0.90)], lambda k: k), n, 27672, 27776)
            geo["q"] = q
            q.grid(c, 20)
            c.save()
            q.clip(c)
            xe = q.X(e - 0.5)
            a = seg(t, 5.6, 6.2)
            if a > 0:
                g = stroke(GOLD, 2.0 * u, 0.8 * a)
                g.setPathEffect(skia.DashPathEffect.Make([5 * u, 6 * u], 0))
                c.drawLine(xe, q.y, xe, q.y + q.h, g)
            boom = seg(t, 6.9, 7.3) * (1 - seg(t, 8.2, 9.6))
            if boom > 0:
                halo(c, q.X(tau - 0.5), q.Y(self.bars.price(tau)), 90 * u, UP, 0.8 * boom)
            c.restore()
            q.candles(c, self.bars, tau)
            q.last(c, self.bars.price(self.clock(self.now)), shown=self.bars.price(self.clock(self.tick())))
            # la volatilité implicite, dessous
            yy = y + h - lh
            BL = "#6f90ff"
            pane(c, x, yy, q.w, lh, "Implied volatility" if wide else "IV", u, q.ax, f"{iv:.0f} %", "#b9c8ff")
            lo, hi = 12.0, 41.0
            Y = lambda v: yy + 14 * u + (hi - v) / (hi - lo) * (lh - 26 * u)
            c.save()
            c.clipRect(skia.Rect.MakeXYWH(x, yy, q.w, lh))
            i0 = max(0, int(q.v0) - 1)
            pts = [(q.X(i - 0.5), Y(self.iv_[i])) for i in range(i0, int(tau) + 1)]
            m = int(tau)
            pts += [(q.X(m + f - 0.5), Y(self.iv(m + f))) for f in [j * (tau - m) / 6 for j in range(1, 7)]]
            curve(c, pts, BL, 3.6 * u, 1, yy + lh, 0.26, 5.0 * u)
            halo(c, *pts[-1], (40 + 44 * boom) * u, BL, 0.75)
            if a > 0:
                g = stroke(GOLD, 2.0 * u, 0.5 * a)
                g.setPathEffect(skia.DashPathEffect.Make([5 * u, 6 * u], 0))
                c.drawLine(xe, yy, xe, yy + lh, g)
            c.restore()
            for v in (20, 30):
                text(c, f"{v} %", x + q.w + 14 * u, Y(v) + 7 * u, 19 * u, INK3, 1, 500)

            # l'option : sa prime, et ce qui la fait
            x, y, w, h = module(c, gx, gy, gw, gh, u, "#0e0b1a", [NQ, dict(label="Call", on="gex", dot=True)] if wide else None)
            m = (30 if wide else 34) * u
            x0, x1 = x + m, x + w - m
            top = y + (54 if wide else 46) * u
            text(c, "Call 27,700", x0, top, 23 * u, INK2, 1, 600)
            text(c, f"{p:.0f}", x0, top + (92 if wide else 84) * u, (94 if wide else 84) * u, INK, 1, "d")
            ww = width(f"{p:.0f}", (94 if wide else 84) * u, "d")
            text(c, "pts", x0 + ww + 14 * u, top + (92 if wide else 84) * u, 26 * u, INK3, 1, 500)
            # la barre : la part normale, la part de volatilité, la part gagnée par le prix
            by, bh = top + (128 if wide else 112) * u, 30 * u
            full = 300.0
            W = x1 - x0
            c.drawRRect(rrect(x0, by, W, bh, 7 * u), fill("#ffffff", 0.05))
            vol = max(0.0, call(S0, iv) - base)
            gain = max(0.0, p - base - vol) if tau > self.buy else 0.0
            sh = min(base, call(S0, iv))
            c.save()
            c.clipRRect(rrect(x0, by, W, bh, 7 * u), True)
            xx = x0
            for val, k in ((sh, "#6c678a"), (vol, BL), (gain, UP)):
                ww_ = W * val / full
                c.drawRect(skia.Rect.MakeXYWH(xx, by, ww_, bh), fill(k, 0.95))
                xx += ww_
            c.restore()
            if vol > 8:
                halo(c, x0 + W * (sh + vol) / full, by + bh / 2, 46 * u, BL, 0.5 * clamp(vol / 60))
            # où elle a été achetée
            ab = out(seg(t, 6.3, 6.8))
            if ab > 0:
                xb = x0 + W * call(Sb, ivb) / full
                c.drawLine(xb, by - 9 * u, xb, by + bh + 9 * u, stroke("#ffffff", 3 * u, 0.9 * ab))
            # le compte, depuis l'achat
            rows = [("Delta", dD, UP), ("Vega", dV, RED), ("P/L", dD + dV, RED if dD + dV < 0 else UP)]
            ry = by + bh + (118 if wide else 66) * u
            gap = (90 if wide else 58) * u
            for i, (lab, v, k) in enumerate(rows):
                al = out(seg(t, 9.4 + 0.5 * i, 10.0 + 0.5 * i))
                if al <= 0:
                    continue
                yy = ry + i * gap
                big = i == 2
                text(c, lab, x0, yy, (30 if big else 26) * u, INK if big else INK2, al, 600)
                text(c, f"{v:+.0f}".replace("-", "−"), x1, yy, ((54 if wide else 44) if big else 31) * u, k, al, 700, 1.0)
                if not big:
                    c.drawLine(x0, yy + 24 * u, x1, yy + 24 * u, stroke("#ffffff", 1, 0.10 * al))
                    cx0 = x0 + 0.52 * W
                    sc = 0.26 * W / 140
                    r0, r1 = sorted((cx0, cx0 + v * sc * al))
                    c.drawRRect(rrect(r0, yy - 17 * u, max(1.0, r1 - r0), 16 * u, 4 * u), fill(k, 0.9 * al))

        def front(c):
            q = geo["q"]
            a = back(seg(t, 5.8, 6.4), 1.2)
            if a > 0:
                tag(c, q.X(e - 0.5) + 12 * u, q.y + 30 * u, "CPI", GOLD, u, clamp(a), 0.0, 24, grow=0.85 + 0.15 * a)
            a = back(seg(t, 6.3, 6.9), 1.2)
            if a > 0:
                tag(c, q.X(e - 0.5) - 14 * u, q.Y(27681), "Buy call", BUY, u, clamp(a), 1.0, 23, grow=0.85 + 0.15 * a)

        cam = Cam(
            at=keys(t, [(0, (0, 0, 0)), (1.8, (-40 if wide else 0, 30 if wide else -60, 0)), (4.6, (60 if wide else 0, 20 if wide else 10, 0)), (7.4, (-70 if wide else 0, -10 if wide else -50, 0)), (10.2, (190 if wide else 0, 10 if wide else 110, 0)), (12.3, (20 if wide else 0, 0, 0)), (13, (0, 0, 0))]),
            zoom=keys(t, [(0, 0.98), (1.8, 1.04 if wide else 1.02), (4.6, 1.05 if wide else 1.02), (7.4, 1.07 if wide else 1.03), (10.2, 1.10 if wide else 1.05), (12.3, 1.0), (13, 0.98)]),
            yaw=(-13 if wide else -7) + 2.2 * math.sin(2 * math.pi * t / self.dur),
            pitch=2.2 + 0.8 * math.cos(2 * math.pi * t / self.dur),
            on=(0.5, 0.475),
        )
        return cam, [Panel(*P, draw, sheen=seg(t, 1.0, 3.4) * 1.7 - 0.35, reflect=0.22, over=[(30, front)])], dict(dof=1.1, focus=1.0, bloom=0.46)
