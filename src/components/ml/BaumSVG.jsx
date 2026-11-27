/**
 * Gemeinsame Darstellung eines Entscheidungsbaums.
 *
 * Alle Baum-Widgets dieser Einheit zeichnen denselben Baum: Fragen als
 * Kästchen, Blätter in der Farbe ihrer Klasse, Kanten mit «ja»/«nein»
 * beschriftet. Über `pfad` lässt sich der Weg eines Fisches hervorheben,
 * über `aktiv` der Knoten, um den es gerade geht.
 */

import { useMemo } from "react";
import styles from "../neural/neural.module.css";
import { KLASSEN } from "./data.js";

/** Anzeigename und Zahlenformat der beiden Merkmale. */
export const MERKMAL = {
  x: { name: "Länge", einheit: " cm", format: (v) => v.toFixed(1) },
  y: { name: "Helligkeit", einheit: "", format: (v) => v.toFixed(2) },
};

/** Frage eines Knotens als Text, z.B. «Länge ≤ 38.5 cm?». */
export function frageText(knoten) {
  const m = MERKMAL[knoten.merkmal];
  return `${m.name} ≤ ${m.format(knoten.schwelle)}${m.einheit}?`;
}

const ZEILE = 84;

/** Knoten nach Tiefe (y) und Blattreihenfolge (x) anordnen. */
function layout(baum) {
  const knoten = [];
  const kanten = [];
  let blattNr = 0;
  const rek = (k, schluessel, tiefe, elternIdx, zweig) => {
    const idx = knoten.length;
    knoten.push({ idx, k, schluessel, tiefe, x: 0 });
    if (elternIdx !== null) kanten.push({ von: elternIdx, nach: idx, zweig });
    if (k.blatt) {
      knoten[idx].x = blattNr++;
    } else {
      const li = rek(k.links, `${schluessel}L`, tiefe + 1, idx, "ja");
      const re = rek(k.rechts, `${schluessel}R`, tiefe + 1, idx, "nein");
      knoten[idx].x = (knoten[li].x + knoten[re].x) / 2;
    }
    return idx;
  };
  rek(baum, "", 0, null, null);
  return { knoten, kanten, blaetter: blattNr };
}

export default function BaumSVG({
  baum,
  pfad = [],
  aktiv = null,
  naechster = null,
  zeigeAnteile = true,
  titel = "Entscheidungsbaum",
}) {
  const { knoten, kanten, blaetter } = useMemo(() => layout(baum), [baum]);
  const tiefe = Math.max(...knoten.map((k) => k.tiefe));
  const breite = Math.max(480, blaetter * 132);
  const hoehe = 70 + tiefe * ZEILE;
  const px = (x) => 40 + ((x + 0.5) / Math.max(blaetter, 1)) * (breite - 80);
  const py = (t) => 34 + t * ZEILE;
  const imPfad = new Set(pfad);

  return (
    <svg
      className={styles.canvas}
      viewBox={`0 0 ${breite} ${hoehe}`}
      role="img"
      aria-label={titel}
    >
      <title>{titel}</title>

      {kanten.map((e) => {
        const a = knoten[e.von];
        const b = knoten[e.nach];
        const aktivKante = imPfad.has(a.schluessel) && imPfad.has(b.schluessel);
        const x1 = px(a.x);
        const y1 = py(a.tiefe) + 16;
        const x2 = px(b.x);
        const y2 = py(b.tiefe) - 18;
        return (
          <g key={`${a.schluessel}>${b.schluessel}`}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={
                aktivKante ? "var(--color-yellow)" : "var(--color-bg-lighter)"
              }
              strokeWidth={aktivKante ? 3 : 1.5}
            />
            <text
              x={(x1 + x2) / 2 + (e.zweig === "ja" ? -12 : 12)}
              y={(y1 + y2) / 2 + 4}
              textAnchor="middle"
              fontSize="11"
              fill={
                aktivKante ? "var(--color-yellow)" : "var(--color-gray-light)"
              }
            >
              {e.zweig}
            </text>
          </g>
        );
      })}

      {knoten.map(({ k, schluessel, x, tiefe: t }) => {
        const cx = px(x);
        const cy = py(t);
        const markiert = imPfad.has(schluessel);
        const istAktiv = aktiv === schluessel;
        const istNaechster = naechster === schluessel;
        const rahmen = istAktiv
          ? "var(--color-yellow)"
          : istNaechster
            ? "var(--color-orange)"
            : markiert
              ? "var(--color-yellow)"
              : k.blatt
                ? KLASSEN[k.klasse].farbe
                : "var(--color-bg-lighter)";
        const bw = k.blatt ? 86 : 118;
        return (
          <g key={schluessel || "wurzel"}>
            <rect
              x={cx - bw / 2}
              y={cy - 18}
              width={bw}
              height={36}
              rx="7"
              fill={k.blatt ? KLASSEN[k.klasse].farbe : "var(--color-bg-light)"}
              fillOpacity={k.blatt ? 0.28 : 1}
              stroke={rahmen}
              strokeWidth={istAktiv || istNaechster || markiert ? 3 : 1.5}
              strokeDasharray={istNaechster ? "5 3" : undefined}
            />
            {k.blatt ? (
              <>
                <text
                  x={cx}
                  y={cy - 1}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill={KLASSEN[k.klasse].farbe}
                >
                  {KLASSEN[k.klasse].name}
                </text>
                <text
                  x={cx}
                  y={cy + 12}
                  textAnchor="middle"
                  fontSize="10"
                  fill="var(--color-gray-light)"
                >
                  n = {k.n} · Gini {k.gini?.toFixed(2) ?? "–"}
                </text>
              </>
            ) : (
              <>
                <text
                  x={cx}
                  y={cy - 1}
                  textAnchor="middle"
                  fontSize="12"
                  fill="var(--color-fg)"
                >
                  {frageText(k)}
                </text>
                <text
                  x={cx}
                  y={cy + 12}
                  textAnchor="middle"
                  fontSize="10"
                  fill="var(--color-gray-light)"
                >
                  n = {k.n} · Gini {k.gini?.toFixed(2) ?? "–"}
                </text>
              </>
            )}

            {zeigeAnteile && k.anteile ? (
              <g>
                {k.anteile.map((anteil, i) => {
                  const vorher = k.anteile
                    .slice(0, i)
                    .reduce((s, a) => s + a, 0);
                  if (anteil <= 0) return null;
                  return (
                    <rect
                      key={KLASSEN[i].name}
                      x={cx - bw / 2 + vorher * bw}
                      y={cy + 18}
                      width={anteil * bw}
                      height={5}
                      fill={KLASSEN[i].farbe}
                      opacity="0.85"
                    />
                  );
                })}
              </g>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}
