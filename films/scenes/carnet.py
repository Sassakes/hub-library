"""Le carnet : des achats au marché mangent l'ask, puis un mur se recharge et les arrête."""
from kit import *
from studio import *

TOP = 27654.0
WALL = 27652.0


def drain(t0, t1, total, n, seed):
    r = random.Random(seed)
    w = [r.uniform(0.6, 1.4) for _ in range(n)]
    s = [max(1, round(total * x / sum(w))) for x in w]
    s[-1] += total - sum(s)
    return [(t0 + (t1 - t0) * (i + 0.6) / n, v) for i, v in enumerate(s)]


class Film(Scene):
    name, dur, poster = "carnet", 13.0, 8.9
    steps = [0, 2.8, 6.4, 10.1]

    def build(self):
        r = random.Random(4)
        self.u = 1.0 if self.wide else 1.42
        self.rows = 17
        self.base = {TOP - i * 0.25: r.randint(16, 52) for i in range(-2, 24)}
        self.base.update({27651.25: 34, 27651.5: 41, 27651.75: 28, WALL: 46, 27651.0: 37, 27650.75: 52, 27650.5: 24})
        self.back = {27651.25: 38, 27651.5: 44, 27651.75: 31}  # les bids qui remontent derrière le prix
        self.up = [(27651.25, 2.9, 3.95), (27651.5, 4.05, 5.15), (27651.75, 5.2, 6.15)]
        self.dn = [(27651.75, 10.35, 11.1), (27651.5, 11.2, 11.95), (27651.25, 12.05, 12.8)]
        self.buys = [(t, p, v) for p, a, b in self.up for t, v in drain(a, b, self.base[p], 5, int(p * 4))]
        t = 6.5
        while t < 9.75:
            v = r.randint(15, 38)
            self.buys.append((t, WALL, v))
            t += 0.135 + 0.05 * r.random()
        self.sells = [(t, p, v) for p, a, b in self.dn for t, v in drain(a, b, self.back[p], 5, int(p * 8))]
        self.old = {TOP - i * 0.25: (r.randint(8, 44), r.randint(6, 40)) for i in range(-2, 24)}

    def state(self, t):
        ask, bid, last = 27651.25, 27651.0, 27651.0
        for p, _, b in self.up:
            if t >= b - 0.12:
                ask, last = p + 0.25, p
            if t >= b + 0.10:
                bid = p
        if t >= 6.5:
            last = WALL
        for p, a, b in self.dn:
            if t >= a:
                last = p
            if t >= b - 0.08:
                bid = p - 0.25
            if t >= b + 0.14:
                ask = p
        return bid, ask, last

    def get(self, t):
        bid, ask, _ = self.state(t)
        got, given = {}, {}
        for tt, p, v in self.buys:
            if t >= tt:
                got[p] = got.get(p, 0) + v
        for tt, p, v in self.sells:
            if t >= tt:
                given[p] = given.get(p, 0) + v

        def f(p):
            size = self.base.get(p, 20)
            j = int(t * 2.2 + p * 7)
            size += (hash((j, p)) % 7 - 3) if abs(p - WALL) > 0.01 and abs(p - ask) > 0.3 and abs(p - bid) > 0.3 else 0
            b = a = 0
            if p >= ask - 1e-6:
                a = size
                if p in self.back and p < WALL and t < 7:
                    a = max(0, size - got.get(p, 0))
                if p == WALL:  # le mur : pris, puis remis
                    for tt, q, v in self.buys:
                        if q == WALL and 0 <= t - tt < 0.16:
                            a = min(a, round(size - v * (1 - seg(t, tt + 0.05, tt + 0.16))))
            if p <= bid + 1e-6:
                b = self.back.get(p, size)
                if p in self.back and t > 10:
                    b = max(0, b - given.get(p, 0))
            vs, vb = self.old.get(p, (12, 12))
            if p in self.back or p == WALL:
                vb, vs = got.get(p, 0), given.get(p, 0)
            return b, vs, vb, a

        return f, got.get(WALL, 0)

    def trace(self, c, x, y, w, h, d, t, hold):
        """Le prix, coup par coup, à la même hauteur que le carnet."""
        module(c, x, y, w, h, 1, PANEL, [NQ, tf("Tick")])
        x1, pts = x + w - 74, []
        c.save()
        c.clipRect(skia.Rect.MakeXYWH(x, y + 54, w, h - 54))
        for i in range(d.n):
            yy = d.row(d.price(i)) + d.rh / 2
            c.drawLine(x, yy, x + w, yy, stroke("#ffffff", 1, 0.04))
        yw = d.row(WALL) + d.rh / 2
        c.drawLine(x, yw, x + w, yw, stroke(GOLD, 2, 0.85 * max(hold, 0.0)))
        n = 220
        for i in range(n + 1):
            tt = t - 7.0 * (1 - i / n)
            p = self.state(tt)[2] if tt > 0 else 27651.0 + 0.25 * round(math.sin(tt * 2.3) + 0.6 * math.sin(tt * 5.1))
            yy = d.row(p) + d.rh / 2
            if pts and pts[-1][1] != yy:
                pts.append((x + 20 + (x1 - x - 20) * i / n, pts[-1][1]))
            pts.append((x + 20 + (x1 - x - 20) * i / n, yy))
        curve(c, pts, BUY, 3.0, 1, base=y + h - 20, area=0.14, dot=5)
        c.restore()

    def at(self, t):
        u, wide = self.u, self.wide
        P = (1400, 730) if wide else (900, 1150)
        dw = 930 if wide else P[0] - 24
        tq = self.tick(15)
        get, wall = self.get(tq)
        bid, ask, last = self.state(tq)
        hold = out(seg(t, 6.9, 7.5)) * (1 - out(seg(t, 11.0, 11.8)))
        geo = {}

        def draw(c):
            x, y, w, h = module(c, 12, 12, dw, P[1] - 24, u, "#070418", [NQ, dict(label="GEX", on="gex", dot=True), tf("1 min")])
            d = Dom(x + 8 * u, y, w - 16 * u, h, TOP, self.rows, u)
            geo["d"] = d
            d.draw(c, get, last, 60, hot=lambda p: hold if p == WALL else 0)
            if wide:
                self.trace(c, 12 + dw + 10, 12, P[0] - dw - 34, P[1] - 24, d, t, hold)

        def fly(c):
            d = geo["d"]
            for tt, p, v in self.buys + [(a, b, -v) for a, b, v in self.sells]:
                k = seg(t, tt - 0.42, tt)
                if not 0 < k < 1:
                    continue
                buy = v > 0
                y1 = d.row(p) + d.rh / 2
                x1 = d.cx[4] + 26 * u if buy else d.cx[1] - 26 * u
                x0 = d.cx[5] + 210 * u if buy else d.cx[0] - 210 * u
                g = "#ffffff" if buy else "#b78cff"
                r = (4.4 + min(7, abs(v) * 0.2)) * u
                for j in range(9):
                    q = max(0, k - j * 0.035)
                    e = q * q * (2 - q)
                    xx = x0 + (x1 - x0) * e
                    yy = y1 + (1 - e) ** 2 * ((hash((tt, 1)) % 100) - 50) * 1.6 * u
                    c.drawCircle(xx, yy, r * (1 - j * 0.09), fill(g, (0.95 if j == 0 else 0.34 * (1 - j / 9)) * math.sin(math.pi * min(1, k * 1.15 + 0.08))))
            if hold > 0.01:  # l'étiquette de GexDash : iceberg, et ce qu'il a encaissé
                y1 = d.row(WALL) - 22 * u
                n = max(1, wall // self.base[WALL])
                tag(c, d.cx[5] - 4 * u, y1 - 10 * u, f"ICE ×{n}", GOLD, u, hold, 1.0, 25)

        focus = keys(t, [(0, 0), (5.9, 0), (7.6, 1), (10.4, 1), (12.7, 0)])
        cam = Cam(
            at=((40 if wide else 40) * focus, (-46 if wide else -70) * focus, 0),
            zoom=keys(t, [(0, 0.99), (5.9, 1.0), (7.8, 1.17 if wide else 1.09), (10.4, 1.18 if wide else 1.10), (12.7, 0.99), (13, 0.99)]),
            yaw=(13 if wide else 8) + 2.0 * math.sin(2 * math.pi * t / self.dur),
            pitch=2.0 + 0.8 * math.cos(2 * math.pi * t / self.dur),
            on=(0.5, 0.475),
        )
        return cam, [Panel(*P, draw, sheen=seg(t, 0.8, 3.2) * 1.7 - 0.35, reflect=0.24, over=[(34, fly)])], dict(dof=1.2, focus=1.0, bloom=0.5)
