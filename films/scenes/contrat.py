"""Un tick, un point, ce que ça vaut en dollars sur NQ, MNQ, ES et MES."""
from kit import *
from studio import *

E0 = 27650.0
SPEC = [("NQ", 20.0), ("MNQ", 2.0), ("ES", 50.0), ("MES", 5.0)]


def money(v, small):
    s = f"{abs(v):,.2f}" if small else f"{abs(v):,.0f}"
    return ("+" if v > 0 else "−" if v < 0 else "") + "$" + s


class Film(Scene):
    name, dur, poster = "contrat", 12.5, 8.0
    steps = [0, 3.0, 5.8, 8.8]

    def build(self):
        self.u = 1.0 if self.wide else 1.32
        r = random.Random(7)
        self.pts = [(0, 0), (0.9, 0), (1.0, 1), (3.1, 1), (3.35, 2), (3.7, 3), (4.05, 4)]          # en ticks
        t, k = 5.7, 4
        while k > -40:
            t += 0.052 + 0.02 * r.random()
            k += -1 if r.random() < 0.90 else 1
            self.pts.append((t, k))
        self.t1 = t

    def ticks(self, t):
        v = 0
        for a, k in self.pts:
            if t >= a:
                v = k
        return v

    def at(self, t):
        u, wide = self.u, self.wide
        P = (1400, 730) if wide else (950, 1160)
        k = self.ticks(self.now)
        geo = {}
        more = inout(seg(t, 8.6, 9.4))

        def draw(c):
            # l'échelle de prix : une rangée par tick
            lw, lh = (440, P[1] - 24) if wide else (P[0] - 24, 600)
            x, y, w, h = module(c, 12, 12, lw, lh, u, "#070418", [NQ, dict(label="GEX", on="gex", dot=True)])
            n = 15 if wide else 11
            rh = (h - 8 * u) / n
            mid = keys(self.now, [(0, 0), (5.7, 1.5), (6.2, 0), (self.t1, -36), (12.5, -36)], lambda q: q)
            top = mid + n / 2
            Y = lambda tk: y + 4 * u + (top - tk - 0.5) * rh
            cx = x + w * 0.5
            geo["Y"], geo["x"], geo["w"], geo["rh"], geo["y"], geo["h"] = Y, x, w, rh, y, h
            c.save()
            c.clipRect(skia.Rect.MakeXYWH(x, y, w, h))
            c.drawRect(skia.Rect.MakeLTRB(x + w * 0.31, y, x + w * 0.69, y + h), fill("#241a47", 0.5))
            a0, a1 = sorted((Y(0), Y(k)))
            g = UP if k >= 0 else DOWN
            if k:
                c.drawRect(skia.Rect.MakeLTRB(x, a0 - (0 if k > 0 else 0), x + w, a1), fill(g, 0.13))
            r = random.Random(1)
            for i in range(int(top - n) - 1, int(top) + 2):
                yy = Y(i)
                if not y - rh < yy < y + h + rh:
                    continue
                c.drawLine(x, yy + rh / 2, x + w, yy + rh / 2, stroke("#ffffff", 1, 0.05))
                on = i == k
                s = min(25 * u, rh * 0.58)
                if on:
                    c.drawRRect(rrect(x + w * 0.31 + 5 * u, yy - rh / 2 + 2 * u, w * 0.38 - 10 * u, rh - 4 * u, 5 * u), fill("#f3f1fa"))
                text(c, fmt(E0 + i * 0.25), cx, yy + s * 0.355, s, "#0d0a18" if on else "#cfcbe0", 1, 600 if on else 500, 0.5)
                q = (hash((i, 3)) % 38 + 8) / 60
                if i < k:
                    L = q * w * 0.25
                    c.drawRect(skia.Rect.MakeXYWH(x + w * 0.29 - L, yy - rh * 0.36, L, rh * 0.72), fill("#8f8ea2", 0.62))
                elif i > k:
                    L = q * w * 0.25
                    c.drawRect(skia.Rect.MakeXYWH(x + w * 0.71, yy - rh * 0.36, L, rh * 0.72), fill("#7d4fc4", 0.75))
            c.restore()
            # les contrats : le même mouvement, quatre montants
            bx, by, bw, bh = (12 + lw + 10, 12, P[0] - lw - 34, P[1] - 24) if wide else (12, 12 + lh + 10, P[0] - 24, P[1] - 34 - lh)
            pts = k * 0.25
            hh = 150 * u if wide else 96 * u
            module(c, bx, by, bw, hh, u, "#0e0b1a")
            text(c, f"{pts:+.2f}".replace("-", "−") if k else "0.00", bx + 34 * u, by + hh * (0.66 if wide else 0.70), (78 if wide else 58) * u, mixc(g, "#ffffff", 0.25) if k else INK2, 1, "d")
            text(c, "pts", bx + bw - 34 * u, by + hh * (0.66 if wide else 0.70), (40 if wide else 32) * u, INK3, 1, 600, 1.0)
            text(c, f"{abs(k)} × 0.25", bx + bw - (120 if wide else 100) * u, by + hh * (0.66 if wide else 0.70), (30 if wide else 24) * u, INK3, 1, 500, 1.0)
            gy = by + hh + 10
            gh = (by + bh - gy - 10) / 2
            gw = (bw - 10) / 2
            for i, (nm, m) in enumerate(SPEC):
                on = 1 if i < 2 else more
                xx, yy = bx + (i % 2) * (gw + 10), gy + (i // 2) * (gh + 10)
                if i < 2 and more < 1:                       # NQ et MNQ occupent tout, puis cèdent la moitié
                    hhh = gh + (gh + 10) * (1 - more)
                else:
                    hhh = gh
                if i >= 2:
                    yy += (1 - more) * (gh + 10)
                    if more <= 0.01:
                        continue
                c.save()
                c.clipRect(skia.Rect.MakeLTRB(bx, gy, bx + bw, by + bh))
                module(c, xx, yy, gw, hhh, u, "#0e0b1a", tint=(g, 0.14 if k else 0))
                text(c, nm, xx + 26 * u, yy + 44 * u, 30 * u, INK, on, 600)
                text(c, f"${m:,.0f} / pt", xx + gw - 22 * u, yy + 43 * u, 23 * u, INK3, on, 500, 1.0)
                v = pts * m
                s = (64 if wide else 44) * u
                text(c, money(v, m < 10) if k else "$0", xx + 26 * u, yy + hhh - 28 * u, s, mixc(g, "#ffffff", 0.22) if k else INK2, on, "d")
                c.restore()

        def front(c):
            Y, x, w, rh = geo["Y"], geo["x"], geo["w"], geo["rh"]
            y, h = geo["y"], geo["h"]
            if y < Y(0) < y + h:
                tag(c, x + 14 * u, Y(0), "Entry", GOLD, u, seg(t, 0.2, 0.7), 0.0, 21)
            # quatre ticks : un point
            a = out(seg(t, 4.2, 4.7)) * (1 - seg(t, 5.5, 5.8))
            if a > 0:
                xx = x + w - 34 * u
                y0, y1 = Y(4), Y(0)
                p = skia.Path()
                p.moveTo(xx - 10 * u, y0)
                p.lineTo(xx, y0)
                p.lineTo(xx, y1)
                p.lineTo(xx - 10 * u, y1)
                c.drawPath(p, stroke(GOLD, 3 * u, a, True))
                tag(c, xx + 22 * u, (y0 + y1) / 2, "1.00", GOLD, u, a, 0.5, 23)

        cam = Cam(
            at=keys(t, [(0, (0, 0, 0)), (1.2, (-150 if wide else 0, 0 if wide else -40, 0)), (3.2, (-120 if wide else 0, 0 if wide else -30, 0)), (6.0, (40 if wide else 0, 0, 0)), (9.4, (90 if wide else 0, 20 if wide else 30, 0)), (11.6, (0, 0, 0)), (12.5, (0, 0, 0))]),
            zoom=keys(t, [(0, 0.98), (1.2, 1.12 if wide else 1.03), (3.2, 1.10 if wide else 1.03), (6.0, 1.02), (9.4, 1.05), (11.6, 1.0), (12.5, 0.98)]),
            yaw=(13 if wide else 7) + 2.2 * math.sin(2 * math.pi * t / self.dur),
            pitch=2.2 + 0.8 * math.cos(2 * math.pi * t / self.dur),
            on=(0.5, 0.475),
        )
        return cam, [Panel(*P, draw, sheen=seg(t, 1.0, 3.4) * 1.7 - 0.35, reflect=0.22, over=[(30, front)])], dict(dof=1.1, focus=1.0, bloom=0.42)
