"""Le volume de chaque bougie glisse à droite et s'empile par prix : POC, puis zone de valeur."""
from kit import *
from studio import *

STEP = 2.0


class Film(ChartFilm):
    name, dur, poster = "profil", 13.0, 11.0
    steps = [0, 3.2, 6.6, 9.3]
    grid = 20

    def build(self):
        s = Seq(27648, 38)
        s.go(27656, 6, 3.4).go(27640, 8, 3.4).go(27628, 6, 3.0).go(27640, 7, 3.0).go(27650, 6, 3.2).go(27638, 7, 3.0).go(27634, 6, 3.0).go(27644, 6, 3.0).go(27626, 5, 3.0).go(27616, 4, 3.0).go(27632, 5, 3.0)
        r = random.Random(3)
        self.v = []
        for i, (o, h, l, k) in enumerate(s.b):
            tot = 60 * r.uniform(0.7, 1.35) * (1.5 if i < 6 else 1.0)
            b0, b1 = math.floor(l / STEP), math.floor(h / STEP)
            w = {j: math.exp(-(((j + 0.5) * STEP - (o + k) / 2) / (h - l + 1) / 0.7) ** 2) for j in range(b0, b1 + 1)}
            z = sum(w.values())
            self.v.append({j: tot * x / z for j, x in w.items()})
        self.sum = {}
        self.base = []
        for d in self.v:
            self.base.append({j: self.sum.get(j, 0) for j in d})
            for j, x in d.items():
                self.sum[j] = self.sum.get(j, 0) + x
        self.max = max(self.sum.values())
        self.poc = max(self.sum, key=self.sum.get)
        tot, a, b = sum(self.sum.values()), self.poc, self.poc
        got = self.sum[self.poc]
        while got < 0.70 * tot:                    # la zone de valeur : on élargit du côté le plus échangé
            up, dn = self.sum.get(b + 1, 0), self.sum.get(a - 1, 0)
            if up >= dn:
                b, got = b + 1, got + up
            else:
                a, got = a - 1, got + dn
        self.val, self.vah = a * STEP, (b + 1) * STEP
        self.s, self.bars = s, s.bars()

    def clock(self, t):
        return keys(t, [(-0.7, 24), (0, 30), (2.6, len(self.bars) + 0.001)], lambda x: x)

    def window(self, t, tau):
        n = 92 if self.wide else 62
        return len(self.bars) - n * (0.74 if self.wide else 0.70), n, 27596, 27672

    shots = {"w": [(0, 0, 0, 0.98), (3.2, 20, 0, 1.0), (6.4, 150, 0, 1.10), (8.4, 160, 0, 1.12), (11.0, 80, 0, 1.04), (13, 0, 0, 0.98)],
             "t": [(0, 0, 0, 0.98), (3.2, 0, 0, 1.0), (6.4, 20, 0, 1.04), (8.4, 22, 0, 1.05), (11.0, 10, 0, 1.01), (13, 0, 0, 0.98)]}
    yaw = {"w": -15, "t": -8}

    def dim(self, t):
        k = inout(seg(t, 3.2, 5.4))
        return (lambda i: 1 - 0.55 * k) if k > 0 else None

    def under(self, c, q, t, tau):
        k = inout(seg(t, 9.4, 10.4))
        if k > 0:
            y0, y1 = q.Y(self.vah), q.Y(self.val)
            x1 = q.x + q.w
            x0 = x1 - q.w * k
            c.drawRect(skia.Rect.MakeLTRB(x0, y0, x1, y1), skia.Paint(Shader=lin((x0, 0), (x1, 0), [col(VIOLET, 0.05), col(VIOLET, 0.24)])))
            for y in (y0, y1):
                g = stroke("#b892ff", 2.2 * self.u, 0.95)
                c.drawLine(x0, y, x1, y, g)

    def over(self, c, q, t, tau):
        u = self.u
        R = q.x + q.w - 6 * u
        W = q.w * (0.30 if self.wide else 0.34) / self.max
        bh = q.Y(0) - q.Y(STEP)
        bw = q.w / q.n
        n = len(self.v)
        va = seg(t, 9.4, 10.4)
        for i, d in enumerate(self.v):
            on = out(seg(tau, i + 0.6, i + 1.5)) * seg(t, 0.4, 1.4)
            if on <= 0 or i < q.v0 - 1:
                k0 = 1.0 if i < q.v0 - 1 else 0
                if not k0:
                    continue
            # le départ : de gauche à droite, chaque bougie après la précédente
            f = inout(seg(t, 3.2 + 1.9 * i / n, 4.5 + 1.9 * i / n))
            for j, x in d.items():
                p = j * STEP
                L = x * W
                tx = R - (self.base[i][j] + x) * W
                sx = q.X(i) - bw * 0.45
                xx = sx + (tx - sx) * f
                ww = bw * 0.9 + (L - bw * 0.9) * f
                y = q.Y(p + STEP)
                lift = -math.sin(math.pi * f) * 16 * u
                inside = self.val <= p < self.vah
                kk = mixc("#6f90ff", "#b892ff" if inside else "#5a5670", va)
                if j == self.poc:
                    kk = mixc("#6f90ff", POC, seg(t, 6.6, 7.2))
                al = (0.26 + 0.62 * f) * (on if i >= q.v0 - 1 else f)
                c.drawRect(skia.Rect.MakeXYWH(xx, y + lift + 1.2, max(1.5, ww), bh - 2.4), fill(kk, al))
        k = inout(seg(t, 6.6, 7.6))
        if k > 0:
            y = q.Y((self.poc + 0.5) * STEP)
            x1 = q.x + q.w
            c.drawLine(x1 - q.w * k, y, x1, y, stroke(POC, 3 * u, 1))
            halo(c, R - self.max * W, y, 80 * u, POC, k * (1 - 0.6 * seg(t, 8.8, 9.6)))

    def front(self, c, q, t, tau):
        u = self.u
        a = back(seg(t, 7.0, 7.7), 1.2)
        x = q.x + (170 if self.wide else 110) * u
        if a > 0:
            tag(c, x, q.Y((self.poc + 0.5) * STEP), "POC", POC, u, clamp(a), 1.0, 25, grow=0.85 + 0.15 * a)
        for p, s, t0 in ((self.vah, "VAH", 9.9), (self.val, "VAL", 10.1)):
            a = back(seg(t, t0, t0 + 0.7), 1.2)
            if a > 0:
                tag(c, x, q.Y(p), s, "#b892ff", u, clamp(a), 1.0, 25, grow=0.85 + 0.15 * a)
        a = seg(t, 10.4, 11.0)
        W = q.w * (0.30 if self.wide else 0.34)
        text(c, "70 %", q.x + q.w - W - 4 * u, (q.Y(self.vah) + q.Y((self.poc + 1) * STEP)) / 2 + 12 * u, 34 * u, "#e4daff", a, 600, 0.9)
