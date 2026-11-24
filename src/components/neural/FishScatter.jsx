import { useEffect, useRef, useState } from "react";
import { ARTEN, BEREICH, erzeugeFische } from "./fish.js";
import styles from "./neural.module.css";

const W = 460;
const H = 400;
const PAD = 54;

export const zuPx = (laenge) =>
  PAD +
  ((laenge - BEREICH.laengeMin) / (BEREICH.laengeMax - BEREICH.laengeMin)) *
    (W - PAD - 20);

export const zuPy = (helligkeit) =>
  H -
  PAD -
  ((helligkeit - BEREICH.helligkeitMin) /
    (BEREICH.helligkeitMax - BEREICH.helligkeitMin)) *
    (H - PAD - 20);

/** Achsenkreuz mit Beschriftung — wird auch von FishSeparator benutzt. */
export function Achsen() {
  const xTicks = [20, 30, 40, 50, 60];
  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  return (
    <>
      {xTicks.map((t) => (
        <g key={`x${t}`}>
          <line
            x1={zuPx(t)}
            y1={H - PAD}
            x2={zuPx(t)}
            y2={20}
            stroke="var(--color-bg-light)"
          />
          <text
            x={zuPx(t)}
            y={H - PAD + 18}
            textAnchor="middle"
            fontSize="12"
            fill="var(--color-gray-light)"
          >
            {t}
          </text>
        </g>
      ))}
      {yTicks.map((t) => (
        <g key={`y${t}`}>
          <line
            x1={PAD}
            y1={zuPy(t)}
            x2={W - 20}
            y2={zuPy(t)}
            stroke="var(--color-bg-light)"
          />
          <text
            x={PAD - 8}
            y={zuPy(t) + 4}
            textAnchor="end"
            fontSize="12"
            fill="var(--color-gray-light)"
          >
            {t}
          </text>
        </g>
      ))}
      <line
        x1={PAD}
        y1={H - PAD}
        x2={W - 20}
        y2={H - PAD}
        stroke="var(--color-bg-lighter)"
        strokeWidth="2"
      />
      <line
        x1={PAD}
        y1={H - PAD}
        x2={PAD}
        y2={20}
        stroke="var(--color-bg-lighter)"
        strokeWidth="2"
      />
      <text
        x={W - 20}
        y={H - 14}
        textAnchor="end"
        fontSize="13"
        fill="var(--color-fg)"
      >
        Länge in cm
      </text>
      <text
        x={-20}
        y={16}
        transform="rotate(-90)"
        textAnchor="end"
        fontSize="13"
        fill="var(--color-fg)"
      >
        Helligkeit
      </text>
    </>
  );
}

export const PLOT = { W, H, PAD };

/**
 * Die Messwerte des Scanners als Punkte im Merkmalsraum.
 * Jeder Fisch wird zu einem Punkt: x = Länge, y = Helligkeit.
 */
export default function FishScatter({ title = "Jede Messung wird ein Punkt" }) {
  const [fische] = useState(() => erzeugeFische(24, 11));
  const [anzahl, setAnzahl] = useState(0);
  const [laeuft, setLaeuft] = useState(false);
  const timer = useRef(null);

  useEffect(() => {
    if (!laeuft) return undefined;
    timer.current = setInterval(() => {
      setAnzahl((n) => {
        if (n >= fische.length) {
          setLaeuft(false);
          return n;
        }
        return n + 1;
      });
    }, 220);
    return () => clearInterval(timer.current);
  }, [laeuft, fische.length]);

  const sichtbar = fische.slice(0, anzahl);
  const letzter = sichtbar[sichtbar.length - 1];

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        Die beiden Messgrössen des Scanners werden zu den beiden{" "}
        <strong>Achsen</strong>. Ein Fisch ist dann nur noch ein Punkt mit zwei
        Koordinaten — die Farbe zeigt seine Art.
      </p>

      <div className={styles.controls}>
        <button
          type="button"
          className={`${styles.button} ${laeuft ? styles.buttonActive : ""}`}
          onClick={() => {
            if (anzahl >= fische.length) setAnzahl(0);
            setLaeuft((v) => !v);
          }}
        >
          {laeuft ? "Pause" : "Punkte eintragen"}
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => setAnzahl((n) => Math.min(n + 1, fische.length))}
          disabled={laeuft}
        >
          ein Fisch mehr
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => {
            setLaeuft(false);
            setAnzahl(0);
          }}
        >
          Zurücksetzen
        </button>
      </div>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Streudiagramm der gemessenen Fische"
        >
          <title>Messwerte im Merkmalsraum</title>
          <Achsen />
          {sichtbar.map((f, i) => (
            <circle
              key={f.id}
              cx={zuPx(f.laenge)}
              cy={zuPy(f.helligkeit)}
              r={i === sichtbar.length - 1 ? 9 : 6.5}
              fill={ARTEN[f.art].farbe}
              stroke={
                i === sichtbar.length - 1 ? "var(--color-yellow)" : "none"
              }
              strokeWidth="2"
            />
          ))}
        </svg>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>eingetragen</span>
            <span className={styles.statValue}>
              {anzahl} / {fische.length}
            </span>
          </div>
          {letzter && (
            <div className={styles.rechnung}>
              Länge = {letzter.laenge.toFixed(1)} cm
              <br />
              Helligkeit = {letzter.helligkeit.toFixed(2)}
              <br />→ Punkt ({letzter.laenge.toFixed(1)} |{" "}
              {letzter.helligkeit.toFixed(2)})
              <br />
              <span style={{ color: ARTEN[letzter.art].farbe }}>
                Art: {ARTEN[letzter.art].name}
              </span>
            </div>
          )}
          <p className={styles.note}>
            Schau die Achsen einzeln an: Weder die Länge allein noch die
            Helligkeit allein trennt die beiden Arten sauber — es gibt in beiden
            Richtungen einen Überlappungsbereich. Zusammen liegen die Arten aber
            in zwei getrennten Gebieten.
          </p>
        </div>
      </div>
    </div>
  );
}
