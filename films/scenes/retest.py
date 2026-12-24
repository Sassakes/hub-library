"""Le même FVG, retesté deux fois. À gauche les vendeurs s'éteignent, à droite ils accélèrent."""
from kit import *
from studio import *

Z0, Z1 = 27640.0, 27647.0


def book(o, h, l, k, delta, tot, seed):
    """Des cases plausibles pour une bougie dont on veut le delta exact."""
    r = random.Random(seed)
    hi, lo = math.ceil(h / 2) * 2, math.floor(l / 2) * 2
    n = int((hi - lo) / 2) + 1
    mid = (o + k) / 2
    w = [math.exp(-(((hi - 2 * j) - mid) / (0.46 * (hi - lo) + 1)) ** 2) * r.uniform(0.8, 1.2) for j in range(n)]
    z = sum(w)
    c = []
    for x in w:
        v = tot * x / z
        d = delta * x / z * r.uniform(0.7, 1.3)
        c.append([max(3, round((v - d) / 2)), max(3, round((v + d) / 2))])
    j = max(range(n), key=lambda i: sum(c[i]))
    c[j][1] += delta - sum(a - b for b, a in c)
    if c[j][1] < 3:
        c[j][0] += 3 - c[j][1]
        c[j][1] = 3
    return rows_from(hi, 2.0, [tuple(x) for x in c])


class Film(Scene):
    name, dur, poster = "retest", 13.0, 11.4
    steps = [0, 3.0, 6.4, 9.8]

    def build(self):
        self.u = 1.0 if self.wide else 1.22
        self.Da = [-120, -380, -142, 265, 240]
        self.Db = [-120, -380, -520, -635, -410]
        A = [(27658.0, 27659.5, 27653.0, 27654.5), (27654.5, 27655.0, 27645.5, 27647.0), (27647.0, 27648.0, 27641.5, 27644.0), (27644.0, 27652.5, 27643.0, 27651.5), (27651.5, 27658.5, 27650.0, 27657.0)]
        B = A[:2] + [(27647.0, 27648.0, 27640.0, 27641.5), (27641.5, 27642.5, 27633.0, 27634.0), (27634.0, 27636.0, 27629.0, 27631.0)]
        T = [900, 1240, 1060, 1180, 990]
        self.A, self.B = Bars(A), Bars(B)
        self.Ra = [book(*b, d, v, 10 + i) for i, (b, d, v) in enumerate(zip(A, self.Da, T))]
        self.Rb = [book(*b, d, v, 10 + i if i < 2 else 30 + i) for i, (b, d, v) in enumerate(zip(B, self.Db, T))]

    def ca(self, t):
        return keys(t, [(-0.7, 0.9), (0, 1.05), (2.4, 1.98), (3.2, 2.02), (4.6, 2.98), (6.2, 3.98), (13, 4.97)], lambda x: x)

    def cb(self, t):
        return keys(t, [(-0.7, 0.9), (0, 1.05), (2.4, 1.98), (6.4, 2.02), (7.9, 2.98), (9.5, 3.98), (13, 4.97)], lambda x: x)

    def at(self, t):
        u, wide = self.u, self.wide
        P = (770, 700) if wide else (960, 590)
        fa = inout(seg(t, 2.8, 3.8)) * (1 - inout(seg(t, 6.2, 7.0)))
        fb = inout(seg(t, 6.3, 7.1)) * (1 - inout(seg(t, 9.6, 10.6)))
        self.qs = {}

        def side(i, bars, rows, D, clock):
            def draw(c):
                tau = clock(t)
                n = 4.05 if wide else 4.6
                x, y, w, h = module(c, 10, 10, P[0] - 20, P[1] - 20, u, PANEL, [NQ, dict(label="GEX", on="gex", dot=True), tf("1m")])
                foot = (62 if wide else 56) * u
                q = Chart(x, y, w, h - foot, u, axis=110, foot=0)
                q.view(max(-0.35, tau - n + (0.42 if wide else 0.55)), n, 27627.5 if wide else 27628.5, 27659.5 if wide else 27659)
                self.qs[i] = q
                q.grid(c, 4)
                c.save()
                q.clip(c)
                brk = seg(tau, 3.6, 4.0) if i else 0
                k = mixc(UP, RED, brk)
                xl = q.x
                c.drawRect(skia.Rect.MakeLTRB(xl, q.Y(Z1), q.x + q.w, q.Y(Z0)), fill(k, 0.17))
                for p in (Z0, Z1):
                    c.drawLine(xl, q.Y(p), q.x + q.w, q.Y(p), stroke(k, 2.0 * u, 0.9))
                rh = q.Y(0) - q.Y(2.0)
                bw = q.w / q.n
                for j, rr in enumerate(rows):
                    f = clamp(tau - j)
                    if f <= 0:
                        continue
                    hi = rr[0][0]
                    _, _, l_, _ = bars.live(j, f)
                    _, hh, _, _ = bars.live(j, f)
                    vis = lambda r, hi=hi: smooth(clamp((min(hh - (hi - 2 * r) + 2.2, (hi - 2 * r) - l_ + 2.2)) / 1.6)) if f < 1 else 1.0
                    fq = clamp(clock(self.tick(10)) - j)         # les chiffres avancent par crans : ils restent nets
                    live = [(p, max(1, round(b * (0.25 + 0.75 * fq))), max(1, round(a * (0.25 + 0.75 * fq)))) for p, b, a in rr]
                    footprint_bar(c, q.X(j) - bw * 0.41, bw * 0.82, q.Y(hi) - rh / 2, rh, live, u, (*bars.live(j, f), q.Y), 1, 1, poc=f >= 1, imb=f >= 1, size=20, reveal=vis)
                c.restore()
                # sous chaque bougie, son delta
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
                    text(c, f"{v:+,}".replace("-", "−"), q.X(j) + 6 * u, yb + foot * 0.68, (31 if wide else 29) * u, kk, hot, 700, 0.5)
                c.restore()
                q.last(c, bars.price(clock(self.now)), shown=bars.price(clock(self.tick())))

            return draw

        def tagz(i):
            def go(c):
                q = self.qs[i]
                brk = seg(self.cb(t), 3.7, 4.0) if i else 0
                tag(c, q.x + q.w - 8 * u, q.Y(Z1) - 20 * u, "FVG", mixc(UP, RED, brk), u, 1, 1.0, 21)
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
        A = Panel(*P, side(0, self.A, self.Ra, self.Da, self.ca), pos=pa, yaw=ya, sheen=sheen, reflect=0.22 if wide else 0, over=[(26, tagz(0))], dim=0.55 * fb)
        B = Panel(*P, side(1, self.B, self.Rb, self.Db, self.cb), pos=pb, yaw=yb, sheen=sheen, reflect=0.22, over=[(26, tagz(1))], dim=0.55 * fa)
        return cam, [A, B], dict(dof=0.8, focus=1.0, bloom=0.42)
