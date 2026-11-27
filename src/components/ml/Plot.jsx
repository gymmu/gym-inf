/**
 * Gemeinsames Koordinatensystem für alle Widgets dieser beiden Einheiten.
 *
 * `useSkala(bereich)` liefert Umrechnungsfunktionen zwischen Merkmalswerten
 * und Pixeln; `<Achsen>` zeichnet Gitter, Achsen und Beschriftung.
 */

export const W = 460;
export const H = 400;
export const PAD = 54;

/** Umrechnung Merkmalswert → Pixel und zurück. */
export function useSkala(bereich, groesse = { W, H, PAD }) {
  const { W: w, H: h, PAD: pad } = groesse;
  const px = (x) =>
    pad + ((x - bereich.xMin) / (bereich.xMax - bereich.xMin)) * (w - pad - 20);
  const py = (y) =>
    h -
    pad -
    ((y - bereich.yMin) / (bereich.yMax - bereich.yMin)) * (h - pad - 20);
  const xWert = (pixel) =>
    bereich.xMin +
    ((pixel - pad) / (w - pad - 20)) * (bereich.xMax - bereich.xMin);
  const yWert = (pixel) =>
    bereich.yMin +
    ((h - pad - pixel) / (h - pad - 20)) * (bereich.yMax - bereich.yMin);
  return { px, py, xWert, yWert };
}

/** Gleichmässige Tick-Werte. */
export function ticks(min, max, anzahl = 5) {
  const out = [];
  for (let i = 0; i <= anzahl; i++) out.push(min + ((max - min) * i) / anzahl);
  return out;
}

export function Achsen({
  bereich,
  groesse = { W, H, PAD },
  xTicks,
  yTicks,
  kommastellen = { x: 0, y: 2 },
}) {
  const { W: w, H: h, PAD: pad } = groesse;
  const { px, py } = useSkala(bereich, groesse);
  const xs = xTicks ?? ticks(bereich.xMin, bereich.xMax, 4);
  const ys = yTicks ?? ticks(bereich.yMin, bereich.yMax, 4);
  return (
    <>
      {xs.map((t) => (
        <g key={`x${t}`}>
          <line
            x1={px(t)}
            y1={h - pad}
            x2={px(t)}
            y2={20}
            stroke="var(--color-bg-light)"
          />
          <text
            x={px(t)}
            y={h - pad + 18}
            textAnchor="middle"
            fontSize="12"
            fill="var(--color-gray-light)"
          >
            {t.toFixed(kommastellen.x)}
          </text>
        </g>
      ))}
      {ys.map((t) => (
        <g key={`y${t}`}>
          <line
            x1={pad}
            y1={py(t)}
            x2={w - 20}
            y2={py(t)}
            stroke="var(--color-bg-light)"
          />
          <text
            x={pad - 8}
            y={py(t) + 4}
            textAnchor="end"
            fontSize="12"
            fill="var(--color-gray-light)"
          >
            {t.toFixed(kommastellen.y)}
          </text>
        </g>
      ))}
      <line
        x1={pad}
        y1={h - pad}
        x2={w - 20}
        y2={h - pad}
        stroke="var(--color-bg-lighter)"
        strokeWidth="2"
      />
      <line
        x1={pad}
        y1={h - pad}
        x2={pad}
        y2={20}
        stroke="var(--color-bg-lighter)"
        strokeWidth="2"
      />
      <text
        x={w - 20}
        y={h - 14}
        textAnchor="end"
        fontSize="13"
        fill="var(--color-fg)"
      >
        {bereich.xLabel}
      </text>
      <text
        x={-20}
        y={16}
        transform="rotate(-90)"
        textAnchor="end"
        fontSize="13"
        fill="var(--color-fg)"
      >
        {bereich.yLabel}
      </text>
    </>
  );
}
