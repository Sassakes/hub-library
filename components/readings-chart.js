// Le graphique de l'accueil : une séance NQ d'exemple, lue de quatre façons.
// Rendu serveur, en trois tailles (ordinateur, tablette, téléphone) : jamais un texte
// rétréci. Les quatre calques sont dans la page ; `data-on` sur le cadre
// (components/readings.js) dit lequel se voit.
import { CANDLES, CELLS, LEVELS, STRIKES, SWEEP } from "@/lib/readings-data";

const HI = 25182;
const LO = 24928;

const r1 = (n) => Math.round(n * 10) / 10;

const SIZES = { wide: [1120, 440], mid: [700, 420], narrow: [360, 420] };

/** `size` : wide (ordinateur), mid (tablette), narrow (téléphone). */
export function ReadingsChart({ size = "wide", labels: t, fmt }) {
  const [W, H] = SIZES[size];
  const wide = size !== "narrow";
  const full = size === "wide";
  const top = 14;
  const axis = full ? 64 : wide ? 54 : 46;
  const pane = wide ? 74 : 66;
  const priceH = H - top - pane - 26;
  const plotW = W - axis;
  const step = plotW / (CANDLES.length + 1);
  const bw = r1(step * 0.58);
  const x = (i) => r1(step * (i + 1));
  const y = (p) => r1(top + ((HI - p) / (HI - LO)) * priceH);
  const base = H - 20;
  const mid = base - pane / 2 + 4;
  const maxD = 980;
  const dh = (d) => r1((Math.abs(d) / maxD) * (pane / 2 - 4));

  // Le footprint : un panneau posé dans le vide sous la hausse.
  const cw = full ? 74 : wide ? 62 : 52;
  const ch = wide ? 19 : 17;
  const fx = full ? x(28) : wide ? x(24) : x(21);
  const fy = wide ? y(25018) : y(25020);
  const fw = cw * 2 + (wide ? 66 : 50);
  const priceCol = fw - cw * 2;

  const grid = [25150, 25100, 25050, 25000, 24950];
  const label = (lx, ly, s, cls = "", anchor = "start") => (
    <text x={r1(lx)} y={r1(ly)} className={`rc-l ${cls}`} textAnchor={anchor}>
      {s}
    </text>
  );
  const level = (p, name, below) => (
    <g key={name}>
      <line x1="0" x2={plotW} y1={y(p)} y2={y(p)} className="rc-lv" />
      {label(0, y(p) + (below ? 16 : -7), name)}
      <rect x={plotW} y={y(p) - 10} width={axis} height="20" rx="4" className="rc-tagbg" />
      <text x={plotW + axis / 2} y={y(p) + 4} className="rc-n rc-tag" textAnchor="middle">
        {fmt(p)}
      </text>
    </g>
  );

  return (
    <svg className={`rc ${size}`} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
      {grid.map((p) => (
        <g key={p}>
          <line x1="0" x2={plotW} y1={y(p)} y2={y(p)} className="rc-grid" />
          {/* « under » : ce prix tombe sous l'étiquette d'un niveau gamma, il s'efface alors */}
          <text x={W - 4} y={y(p) + 4} className={`rc-n${[25150, 25050, 24950].includes(p) ? " under" : ""}`} textAnchor="end">
            {fmt(p)}
          </text>
        </g>
      ))}

      {/* gamma par strike, derrière les bougies */}
      <g className="rc-layer gamma">
        {STRIKES.map(([p, g]) => {
          const w = r1((Math.abs(g) / 100) * (full ? 190 : wide ? 130 : 84));
          return <rect key={p} x={r1(plotW - w)} y={y(p) - (wide ? 5 : 4)} width={w} height={wide ? 10 : 8} rx="1.5" className={g > 0 ? "rc-pos" : "rc-neg"} />;
        })}
      </g>

      {/* zones ICT, derrière les bougies */}
      <g className="rc-layer ict">
        <rect x={x(LEVELS.gapFrom)} y={y(LEVELS.gap[1])} width={r1(x(LEVELS.gapTo) - x(LEVELS.gapFrom))} height={r1(y(LEVELS.gap[0]) - y(LEVELS.gap[1]))} className="rc-gap" />
      </g>

      <g className="rc-candles">
        {CANDLES.map(([o, h, l, c], i) => {
          const up = c >= o;
          return (
            <g key={i} className={`${up ? "up" : "dn"}${i === SWEEP ? " key" : ""}`}>
              <line x1={x(i)} x2={x(i)} y1={y(h)} y2={y(l)} />
              <rect x={r1(x(i) - bw / 2)} y={y(Math.max(o, c))} width={bw} height={Math.max(1.2, r1(Math.abs(y(o) - y(c))))} rx="0.8" />
            </g>
          );
        })}
      </g>

      {/* volume, au repos */}
      <g className="rc-volume">
        {CANDLES.map(([o, h, l, , d], i) => {
          const v = r1(6 + ((h - l) / 46) * (pane * 0.36) + (Math.abs(d) / maxD) * (pane * 0.34));
          return <rect key={i} x={r1(x(i) - bw / 2)} y={r1(base - v)} width={bw} height={v} rx="0.8" />;
        })}
        {label(0, base - pane + 12, t.volume, "dim")}
      </g>

      {/* order flow : le delta */}
      <g className="rc-layer flow">
        <line x1="0" x2={plotW} y1={mid} y2={mid} className="rc-grid" />
        {CANDLES.map(([, , , , d], i) => (
          <rect key={i} x={r1(x(i) - bw / 2)} y={d >= 0 ? r1(mid - dh(d)) : mid} width={bw} height={Math.max(1, dh(d))} rx="0.8" className={d >= 0 ? "rc-buy" : "rc-sell"} />
        ))}
        {label(0, base - pane + 12, t.delta, "dim")}
        <line x1={x(SWEEP)} x2={x(SWEEP)} y1={y(CANDLES[SWEEP][2]) + 5} y2={mid - 3} className="rc-lead" />
        <text x={r1(x(SWEEP) + 9)} y={r1(mid + dh(980))} className="rc-n rc-strong">
          {fmt(-980)}
        </text>
      </g>

      {/* footprint : la bougie du sweep, ouverte */}
      <g className="rc-layer footprint">
        <path d={`M${x(SWEEP) + bw} ${y(24990)} L${fx} ${fy} M${x(SWEEP) + bw} ${y(24954)} L${fx} ${r1(fy + ch * CELLS.length)}`} className="rc-lead" />
        <rect x={fx} y={r1(fy - 22)} width={fw} height={r1(ch * CELLS.length + 22)} rx="6" className="rc-panel" />
        <text x={r1(fx + priceCol + cw / 2)} y={r1(fy - 7)} className="rc-l dim" textAnchor="middle">
          {t.bid}
        </text>
        <text x={r1(fx + priceCol + cw * 1.5)} y={r1(fy - 7)} className="rc-l dim" textAnchor="middle">
          {t.ask}
        </text>
        {CELLS.map(([p, b, a], i) => {
          const cy = r1(fy + i * ch);
          const hot = i >= CELLS.length - 2;
          return (
            <g key={p}>
              <rect x={r1(fx + priceCol)} y={cy} width={cw} height={ch} className="rc-sell" style={{ fillOpacity: hot ? 0.85 : r1((b / 512) * 10 * 0.42) / 10 }} />
              <rect x={r1(fx + priceCol + cw)} y={cy} width={cw} height={ch} className="rc-buy" style={{ fillOpacity: r1((a / 512) * 10 * 0.9) / 10 }} />
              <text x={r1(fx + priceCol - 8)} y={r1(cy + ch / 2 + 4)} className="rc-n" textAnchor="end">
                {fmt(p)}
              </text>
              <text x={r1(fx + priceCol + cw / 2)} y={r1(cy + ch / 2 + 4)} className={`rc-n${hot ? " rc-strong" : " rc-cell"}`} textAnchor="middle">
                {b}
              </text>
              <text x={r1(fx + priceCol + cw * 1.5)} y={r1(cy + ch / 2 + 4)} className="rc-n rc-cell" textAnchor="middle">
                {a}
              </text>
            </g>
          );
        })}
        {wide && (
          <g>
            <path d={`M${r1(fx + fw + 8)} ${r1(fy + ch * 6 + 3)} h6 v${ch * 2 - 6} h-6`} className="rc-lead" />
            {label(fx + fw + 24, fy + ch * 7 + 4, `914 ${t.absorbed}`, "strong")}
          </g>
        )}
      </g>

      {/* ICT : creux de la veille, sweep, cassure, gap */}
      <g className="rc-layer ict">
        <line x1="0" x2={x(SWEEP + 1)} y1={y(LEVELS.prevLow)} y2={y(LEVELS.prevLow)} className="rc-dash" />
        {label(0, y(LEVELS.prevLow) + 16, t.prevLow)}
        {label(x(SWEEP) + (wide ? 12 : 8), y(24953) + 5, t.sweep, "strong")}
        <line x1={x(LEVELS.bosFrom)} x2={x(LEVELS.bosAt)} y1={y(LEVELS.bos)} y2={y(LEVELS.bos)} className="rc-solid" />
        {label((x(LEVELS.bosFrom) + x(LEVELS.bosAt - 1)) / 2, y(LEVELS.bos) - 7, "BOS", "strong", "middle")}
        {label(x(LEVELS.gapTo) + 7, y(LEVELS.gap[0]) - 2, `FVG, ${t.retest.toLowerCase()}`, "strong")}
      </g>

      {/* gamma : les niveaux */}
      <g className="rc-layer gamma">
        {level(LEVELS.call, t.callWall)}
        {level(LEVELS.flip, t.flip, !wide)}
        {level(LEVELS.put, t.putWall)}
      </g>

      {["09:30", "10:30", "11:30", "12:30"].map((h, i) => (
        <text key={h} x={x(i * 12)} y={H - 3} className="rc-n dim" textAnchor={i ? "middle" : "start"}>
          {h}
        </text>
      ))}
    </svg>
  );
}
