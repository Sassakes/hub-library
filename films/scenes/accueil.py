"""L'ouverture de l'accueil : une absorption, du début à la fin. Le prix tombe sur un niveau, on ouvre la bougie,
les ventes s'y écrasent une à une, il ne descend plus, il repart. Deux cadrages à lui : `h` (ordinateur), `m` (téléphone)."""
from kit import *
from studio import *

FORMATS.update(h=(1440, 1080), m=(1080, 1080))
Z = 27640.0                                               # le niveau : un Put Wall
P = 28                                                    # bougies par tour : la dernière rejoint la première
# les ventes qui arrivent au niveau : (seconde, contrats)
HITS = [(5.05, 46), (5.42, 71), (5.74, 38), (6.10, 124), (6.42, 57), (6.72, 95), (7.02, 160), (7.34, 82), (7.64, 118), (7.96, 64), (8.26, 143), (8.60, 88)]
FLY = 0.46                                                # la durée d'un trajet jusqu'au niveau


class Film(Scene):
    name, dur, poster = "accueil", 14.0, 8.36
    steps = [0, 4.4, 7.4, 9.6]
    void = (7, 7, 10)                                     # le noir de la page : le module flotte dedans, sans cadre

    def build(self):
        self.wide = self.fmt == "h"
        self.u = 1.12 if self.wide else 1.62
        s = Seq(27712.0, 21)
        s.go(27704, 3, 3.0).go(27690, 3, 3.0).go(27694, 2, 2.6).go(27668, 4, 3.0, floor=Z + 10)
        s.b.append((s.p, s.p + 2.25, Z + 9.0, Z + 11.0))
        s.p = Z + 11.0
        self.f = len(s.b)                                 # la bougie qu'on ouvre
        s.b.append((Z + 11.0, Z + 12.5, Z, Z + 5.0))
        s.b.append((Z + 5.0, Z + 17.5, Z + 4.0, Z + 16.0))
        s.p = Z + 16.0
        n = P - len(s.b)
        s.go(27672, 3, 3.0, floor=Z + 10).go(27668, 2, 2.4).go(27694, 4, 3.0).go(27691, 2, 2.6).go(27712.0, n - 11, 2.8)
        assert len(s.b) == P and s.b[-1][3] == s.b[0][0], (len(s.b), s.b[-1], s.b[0])
        self.one = s.b
        # trois tours à la suite : on joue celui du milieu, la boucle ne se voit pas
        self.bars = Bars(s.b * 3, {k * P + self.f: "l" for k in range(3)})
        self.F = P + self.f
        r = random.Random(5)
        self.rows = {}
        for i in range(self.f - 5, self.f + 4):
            o, h, l, k = s.b[i % P]
            hi, lo = math.floor(h), math.ceil(l)
            m, mid, cells = int(hi - lo) + 1, (o + k) / 2, []
            for j in range(m):
                v = 200 * math.exp(-((hi - j - mid) / (0.45 * m)) ** 2) * r.uniform(0.72, 1.2)
                b = clamp(0.5 - 0.13 * (1 if k > o else -1) + r.uniform(-0.09, 0.09), 0.2, 0.8)
                cells.append((round(v * b) + 4, round(v * (1 - b)) + 4))
            self.rows[i] = rows_from(hi, 1.0, cells)

    # ── l'heure du marché ──
    def clock(self, t):
        if t < 0:
            return self.clock(t + self.dur) - P
        return P + keys(t, [(0, 0.0), (4.1, self.f + 0.24), (9.2, self.f + 0.95), (14.0, float(P))], lambda x: x)

    def price(self, t):
        """Au niveau, le prix tape et retape, d'un ou deux points."""
        a, b = 4.1, 9.2
        if not a <= t <= b:
            return self.bars.price(self.clock(t))
        w = 0
        for h, _ in HITS:
            if t >= h - 0.1:
                w = h
        up = 2.25 * math.sin(math.pi * clamp((t - w) / 0.36)) if w else 1.5 * math.sin(math.pi * clamp((t - a) / 0.8))
        return Z + abs(up) * (1 - seg(t, 8.7, 8.8)) + 5.0 * smooth(seg(t, 8.8, b))

    def sold(self, t):
        return 21 + sum(n for h, n in HITS if t >= h)

    def cells(self, t):
        """La bougie ouverte : les lignes du haut sont faites, celle du niveau se remplit."""
        out_ = []
        for p, b, a in self.rows[self.f]:
            if p == Z:
                b, a = self.sold(t), 9 + round(31 * seg(t, 8.8, 9.3))
            out_.append((p, b, a))
        return out_

    def at(self, t):
        u, wide = self.u, self.wide
        S = (1240, 830) if wide else (1010, 900)
        if t < 0:
            t += self.dur                                 # la boucle est exacte : même image, un tour plus tôt
            tau0 = -P
        else:
            tau0 = 0
        tau = self.clock(t)
        z = inout(seg(t, 3.2, 5.0)) * (1 - inout(seg(t, 9.0, 11.2)))
        geo = {}

        def draw(c):
            x, y, w, h = module(c, 12, 12, S[0] - 24, S[1] - 24, u, PANEL, [NQ, dict(label="GEX", on="gex", dot=True), tf("1m")])
            q = Chart(x, y, w, h, u, axis=128, foot=0)
            n0, n1 = (30, 3.5) if wide else (21, 2.35)
            n = math.exp(math.log(n0) + (math.log(n1) - math.log(n0)) * z)
            v0 = tau + (self.F + 0.5 - tau) * z - n * (0.80 + ((0.60 if wide else 0.56) - 0.80) * z)
            s0, s1 = 112, 17.0 if wide else 18.5
            span = math.exp(math.log(s0) + (math.log(s1) - math.log(s0)) * z)
            mid = (Z + 34) * (1 - z) + (Z + (4.4 if wide else 4.6)) * z
            q.view(v0, n, mid - span / 2, mid + span / 2)
            q.grid(c, 25 if z < 0.45 else 5 if z < 0.8 else 2)
            geo["q"] = q
            yz = q.Y(Z)
            # sous le niveau : là où le prix n'ira pas
            c.save()
            q.clip(c)
            c.drawRect(skia.Rect.MakeLTRB(q.x, yz, q.x + q.w, q.y + q.h), skia.Paint(Shader=lin((0, yz), (0, q.y + q.h), [col(RED, 0.17), col(RED, 0.02)])))
            hit = max([0.0] + [pulse(t, h, 0.04, 0.02, 0.34) for h, _ in HITS])
            for r_, a_ in ((16, 0.10), (7, 0.22)):
                c.drawRect(skia.Rect.MakeXYWH(q.x, yz - r_ * u, q.w, 2 * r_ * u), skia.Paint(Shader=lin((0, yz - r_ * u), (0, yz + r_ * u), [col(RED, 0), col(RED, a_ + 0.5 * hit), col(RED, 0)])))
            c.drawLine(q.x, yz, q.x + q.w, yz, stroke(mixc(RED, "#ffffff", 0.12 + 0.6 * hit), (2.6 + 1.6 * hit) * u, 1))
            c.restore()
            bw = q.w / q.n
            k = seg(z, 0.42, 0.86)
            q.candles(c, self.bars, tau, a=1 - k)
            c.save()
            q.clip(c)
            if k > 0:
                rh = q.Y(0) - q.Y(1.0)
                for i, rows in self.rows.items():
                    j = i + P
                    xx = q.X(j) - bw * 0.42
                    if xx > q.x + q.w or xx + bw < q.x or j >= tau:
                        continue
                    main = i == self.f
                    if main:
                        rows = self.cells(self.now % self.dur)
                    y0 = q.Y(rows[0][0]) - rh / 2
                    live = 1 if j <= self.F else clamp((tau - j) * 1.4)
                    rev = (lambda e, d=0.0: out(seg(z, 0.45 + 0.02 * e, 0.80 + 0.02 * e))) if main else (lambda e: k)
                    o, hh, ll, cl = self.one[i % P]
                    if main and tau < self.F + 0.95:
                        cl = self.price(t)
                    footprint_bar(c, xx, bw * 0.84, y0, rh, rows, u, (o, hh, ll, cl, q.Y), k, (1 if main else 0.34) * live, poc=main and self.sold(t) > 420, imb=False, size=27 if wide else 25, reveal=rev)
                    if main:
                        geo["m"] = (xx, y0 + (rows[0][0] - Z) * rh, rh, bw * 0.84)
            c.restore()
            q.last(c, self.price(self.now), shown=self.price(self.tick()))

        def front(c):
            q, now = geo["q"], self.now % self.dur            # ce qui s'écrit ne se dédouble pas : une seule position par image
            yz = q.Y(Z)
            tag(c, q.x + q.w - 10 * u, yz + 27 * u * (0.2 + 0.8 * z), "Put Wall", RED, u, 1, 1.0, 23)
            if "m" not in geo or z < 0.9:
                return
            x, y, rh, bw = geo["m"]
            stem = 15 * u
            cw = (bw - stem) / 2
            # chaque vente glisse le long du niveau et s'écrase dans la case
            c.save()
            q.clip(c)
            for h, n in HITS:
                a = seg(now, h - FLY, h)
                if not 0 < a < 1:
                    continue
                e = a * a
                s = (22 + 9 * clamp(n / 160)) * u
                w = width(str(n), s, 600) + 20 * u
                xx = q.x - w + (x + stem - w * 0.35 - q.x + w) * e
                yy = y + rh / 2
                c.drawRect(skia.Rect.MakeLTRB(xx - 190 * u * a, yy - s * 0.5, xx + w * 0.3, yy + s * 0.5), skia.Paint(Shader=lin((xx - 190 * u * a, 0), (xx, 0), [col(SELL, 0), col(SELL, 0.55)])))
                c.drawRRect(rrect(xx, yy - s * 0.78, w, s * 1.56, 6 * u), fill(SELL, 1))
                text(c, str(n), xx + w / 2, yy + s * 0.355, s, "#ffffff", 1, 600, 0.5)
            c.restore()
            # le total vendu à ce prix
            g = out(seg(t, 5.0, 5.4)) * (1 - seg(t, 9.0, 9.5))
            if g > 0:
                b = max([0.0] + [pulse(t, h, 0.05, 0.02, 0.26) for h, _ in HITS])
                n = self.sold(now)
                grow = g * (0.10 + 0.42 * smooth(clamp(n / 1000)) + 0.06 * b)
                s = 27 * u * (1 + 0.62 * grow)
                cw_, ch = max(cw * (1 + 0.55 * grow), width(str(n), s, 700) + 24 * u), rh * (1 + 0.9 * grow)
                x1, my = x + stem + cw, y + rh / 2
                halo(c, x1 - cw_ / 2, my, 150 * u, SELL, (0.35 * grow + 0.6 * b) * g)
                q_ = rrect(x1 - cw_, my - ch / 2, cw_, ch, 6 * u)
                c.drawRRect(q_, skia.Paint(AntiAlias=True, Shader=lin((x1 - cw_, 0), (x1, 0), [col("#6d35d6", g), col(mixc("#9a5cff", "#ffffff", 0.35 * b), g)])))
                c.drawRRect(q_, stroke("#ffffff", (2.2 + 1.6 * b) * u, g))
                text(c, str(n), x1 - 12 * u, my + s * 0.355, s, "#ffffff", g, 700, 1.0)

        cam = Cam(
            at=keys(t, [(0, (0, 0, 0)), (3.4, (20 if wide else 6, 16, 0)), (5.0, (0, 14, 0)), (8.8, (10 if wide else 4, 26, 0)), (11.2, (0, 0, 0)), (14, (0, 0, 0))]),
            zoom=keys(t, [(0, 0.955), (3.4, 0.985), (5.0, 0.97), (8.8, 1.03 if wide else 1.0), (11.2, 0.965), (14, 0.955)]),
            yaw=(-19 if wide else -9) + 2.0 * math.sin(2 * math.pi * t / self.dur),
            pitch=3.4 + 0.9 * math.cos(2 * math.pi * t / self.dur),
            roll=0.0,
            on=(0.5, 0.48) if wide else (0.5, 0.485),
        )
        return cam, [Panel(*S, draw, reflect=0.20, over=[(30, front)])], dict(dof=1.15, focus=1.0, bloom=0.5)
