"""Deux CISD identiques en bougies. À gauche l'initiative se voit dans les cases, à droite personne ne suit."""
from kit import *
from scenes.retest import book
from studio import *

LOW, OPEN = 27640.0, 27648.0    # le creux balayé ; l'ouverture de la dernière série rouge (la 2e bougie)


class Film(Scene):
    name, dur, poster = "cisd", 13.0, 11.6
    steps = [0, 3.2, 6.4, 9.8]

    def build(self):
        self.u = 1.0 if self.wide else 1.22
        pre = [(27645.0, 27649.5, 27644.0, 27648.0), (27648.0, 27648.5, 27641.0, 27642.0), (27642.0, 27643.5, 27635.0, 27641.5)]
        cis = (27641.5, 27651.5, 27640.5, 27650.5)
        A = pre + [cis, (27650.5, 27658.0, 27649.0, 27657.0)]
        B = pre + [cis, (27650.5, 27651.5, 27641.0, 27642.0)]
        self.Da, Ta = [130, -265, 95, 640, 410], [980, 1120, 1040, 1460, 1180]
        self.Db, Tb = [130, -265, 95, 45, -330], [980, 1120, 1040, 430, 900]
        self.A, self.B = Bars(A), Bars(B)
        self.Ra = [book(*b, d, v, 40 + i) for i, (b, d, v) in enumerate(zip(A, self.Da, Ta))]
        self.Rb = [book(*b, d, v, (40 if i < 3 else 60) + i) for i, (b, d, v) in enumerate(zip(B, self.Db, Tb))]

    def ca(self, t):
        return keys(t, [(-0.7, 1.2), (0, 1.4), (2.6, 2.98), (3.4, 3.02), (5.6, 3.98), (6.6, 4.02), (8.6, 4.96), (13, 4.97)], lambda x: x)

    def cb(self, t):
        return keys(t, [(-0.7, 1.2), (0, 1.4), (2.6, 2.98), (3.4, 3.02), (5.6, 3.98), (9.8, 4.02), (11.4, 4.96), (13, 4.97)], lambda x: x)

    def at(self, t):
        u, wide = self.u, self.wide
        P = (770, 700) if wide else (960, 590)
        fa = inout(seg(t, 6.2, 7.0)) * (1 - inout(seg(t, 9.4, 10.1)))
        fb = inout(seg(t, 9.6, 10.3)) * (1 - inout(seg(t, 12.2, 12.9)))
        self.qs = {}

        def side(i, bars, rows, D, clock):
            def draw(c):
                tau = clock(t)
                n = 4.05 if wide else 4.6
                x, y, w, h = module(c, 10, 10, P[0] - 20, P[1] - 20, u, PANEL, [NQ, dict(label="GEX", on="gex", dot=True), tf("1m")])
                foot = (62 if wide else 56) * u
                q = Chart(x, y, w, h - foot, u, axis=110, foot=0)
                q.view(max(-0.35, tau - n + (0.42 if wide else 0.55)), n, 27632.5, 27659.5 if wide else 27659)
                self.qs[i] = q
                q.grid(c, 4)
                c.drawRect(skia.Rect.MakeXYWH(q.x + q.w + 3 * u, q.Y(OPEN) - 15 * u, 107 * u, 30 * u), fill(PANEL, seg(t, 4.0, 4.4)))    # l'étiquette CISD prend la place du prix
                c.save()
                q.clip(c)
                # l'ouverture de la dernière série baissière, et le creux balayé
                k1 = out(seg(t, 0.5, 1.2)) * (1 - 0.45 * seg(t, 5.0, 6.0))
                g = stroke(VIOLET, 2.2 * u, 0.9 * k1)
                g.setPathEffect(skia.DashPathEffect.Make([7 * u, 6 * u], 0))
                c.drawLine(q.x, q.Y(LOW), q.x + q.w, q.Y(LOW), g)
                k2 = inout(seg(t, 3.3, 4.3))
                if k2 > 0:
                    c.drawLine(q.x, q.Y(OPEN), q.x + q.w * k2, q.Y(OPEN), stroke(GOLD, 2.6 * u, 0.95))
                rh = q.Y(0) - q.Y(2.0)
                bw = q.w / q.n
                for j, rr in enumerate(rows):
                    f = clamp(tau - j)
                    if f <= 0:
                        continue
                    hi = rr[0][0]
                    _, hh, l_, _ = bars.live(j, f)
                    vis = lambda r, hi=hi: smooth(clamp((min(hh - (hi - 2 * r) + 2.2, (hi - 2 * r) - l_ + 2.2)) / 1.6)) if f < 1 else 1.0
                    fq = clamp(clock(self.tick(10)) - j)
                    live = [(p, max(1, round(b * (0.25 + 0.75 * fq))), max(1, round(a * (0.25 + 0.75 * fq)))) for p, b, a in rr]
                    if j == 3:
                        hot = (fa if i == 0 else fb)
                        if hot > 0:
                            halo(c, q.X(j), q.Y(27646), 150 * u, UP if i == 0 else "#8d88a6", 0.42 * hot)
                    footprint_bar(c, q.X(j) - bw * 0.41, bw * 0.82, q.Y(hi) - rh / 2, rh, live, u, (*bars.live(j, f), q.Y), 1, 1, poc=f >= 1, imb=f >= 1, size=20, reveal=vis)
                c.restore()
                yb = y + h - foot
                c.drawLine(x, yb, x + w, yb, stroke("#ffffff", 1, 0.10))
                text(c, "Delta", x + w - 14 * u, yb + foot * 0.62, 19 * u, INK3, 1, 600, 1.0)
                c.save()
                c.clipRect(skia.Rect.MakeXYWH(x, yb, q.w, foot))
                for j, d in enumerate(D):
                    f = clamp(clock(self.tick(10)) - j)
                    if f < 0.08:
                        continue
                    v = round(d * smooth(f))
                    kk = BUY if d > 0 else "#b48bff"
                    hot = 1.0 if j == int(tau) or tau - j < 1.6 else 0.62
                    if j == 3 and i == 1:
                        kk = "#8d88a6"
                    text(c, f"{v:+,}".replace("-", "−"), q.X(j) + 6 * u, yb + foot * 0.68, (31 if wide else 29) * u, kk, hot, 700, 0.5)
                c.restore()
                q.last(c, bars.price(clock(self.now)), shown=bars.price(clock(self.tick())))

            return draw

        def labels(i):
            def go(c):
                q = self.qs[i]
                a = back(seg(t, 0.7, 1.4), 1.2) * (1 - seg(t, 4.6, 5.2))
                if a > 0:
                    tag(c, q.x + 8 * u, q.Y(LOW) + 22 * u, "SSL", VIOLET, u, clamp(a), 0.0, 21, grow=0.85 + 0.15 * clamp(a))
                a = back(seg(t, 4.0, 4.7), 1.2)
                if a > 0:
                    tag(c, q.x + q.w + 8 * u, q.Y(OPEN), "CISD", GOLD, u, clamp(a), 0.0, 21, grow=0.85 + 0.15 * clamp(a))
            return go

        pa, pb = ((-396, 0, -40 * fb), (396, 0, -40 * fa)) if wide else ((0, -306, -30 * fb), (0, 306, -30 * fa))
        ya, yb = (9, -9) if wide else (0, 0)
        cam = Cam(
            at=((-190 * fa + 190 * fb, 0, 0) if wide else (0, -80 * fa + 80 * fb, 0)),
            zoom=0.965 + (0.13 if wide else 0.045) * max(fa, fb) + 0.012 * math.sin(2 * math.pi * t / self.dur),
            yaw=(0 if wide else -7) + 3.0 * math.sin(2 * math.pi * t / self.dur) + ((5 * fa - 5 * fb) if wide else 0),
            pitch=2.2 + 0.8 * math.cos(2 * math.pi * t / self.dur),
            on=(0.5, 0.475),
        )
        sheen = seg(t, 1.0, 3.4) * 1.7 - 0.35
        A = Panel(*P, side(0, self.A, self.Ra, self.Da, self.ca), pos=pa, yaw=ya, sheen=sheen, reflect=0.22 if wide else 0, over=[(26, labels(0))], dim=0.55 * fb)
        B = Panel(*P, side(1, self.B, self.Rb, self.Db, self.cb), pos=pb, yaw=yb, sheen=sheen, reflect=0.22, over=[(26, labels(1))], dim=0.55 * fa)
        return cam, [A, B], dict(dof=0.8, focus=1.0, bloom=0.42)
