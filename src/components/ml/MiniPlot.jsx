/**
 * Kleines Vorschaubild eines Modells: eingefärbter Merkmalsraum plus
 * Datenpunkte, ohne Achsen. Gedacht für Galerien, in denen mehrere Modelle
 * nebeneinander verglichen werden.
 */

import { useMemo } from "react";
import styles from "../neural/neural.module.css";
import { FISCH_BEREICH, KLASSEN } from "./data.js";

export const MW = 200;
export const MH = 170;
const SPALTEN = 26;
const ZEILEN = 22;

function anteilig(wert, min, max, laenge, rand = 6) {
  return rand + ((wert - min) / (max - min)) * (laenge - 2 * rand);
}

export default function MiniPlot({
  titel,
  untertitel,
  vorhersage,
  punkte = [],
  bereich = FISCH_BEREICH,
  hervor = false,
}) {
  const zellen = useMemo(() => {
    const out = [];
    const bx = (bereich.xMax - bereich.xMin) / SPALTEN;
    const by = (bereich.yMax - bereich.yMin) / ZEILEN;
    for (let i = 0; i < SPALTEN; i++) {
      for (let j = 0; j < ZEILEN; j++) {
        const x = bereich.xMin + (i + 0.5) * bx;
        const y = bereich.yMin + (j + 0.5) * by;
        out.push({ i, j, klasse: vorhersage({ x, y }) });
      }
    }
    return out;
  }, [vorhersage, bereich]);

  const zw = (MW - 12) / SPALTEN;
  const zh = (MH - 12) / ZEILEN;

  return (
    <figure style={{ margin: 0 }}>
      <svg
        className={styles.canvas}
        viewBox={`0 0 ${MW} ${MH}`}
        role="img"
        aria-label={titel}
      >
        <title>{titel}</title>
        {zellen.map((z) => (
          <rect
            key={`${z.i}-${z.j}`}
            x={6 + z.i * zw}
            y={6 + (ZEILEN - 1 - z.j) * zh}
            width={zw + 0.5}
            height={zh + 0.5}
            fill={KLASSEN[z.klasse].farbe}
            opacity={hervor ? 0.3 : 0.2}
          />
        ))}
        {punkte.map((p) => (
          <circle
            key={p.id}
            cx={anteilig(p.x, bereich.xMin, bereich.xMax, MW)}
            cy={MH - anteilig(p.y, bereich.yMin, bereich.yMax, MH)}
            r={2.6}
            fill={KLASSEN[p.k].farbe}
          />
        ))}
        <rect
          x="1"
          y="1"
          width={MW - 2}
          height={MH - 2}
          fill="none"
          stroke={hervor ? "var(--color-yellow)" : "var(--color-bg-lighter)"}
          strokeWidth="2"
        />
      </svg>
      <figcaption
        style={{
          fontSize: "0.8rem",
          color: hervor ? "var(--color-yellow)" : "var(--color-gray-light)",
          textAlign: "center",
          marginTop: "4px",
          lineHeight: 1.4,
        }}
      >
        {titel}
        {untertitel ? (
          <>
            <br />
            <span style={{ opacity: 0.75 }}>{untertitel}</span>
          </>
        ) : null}
      </figcaption>
    </figure>
  );
}
