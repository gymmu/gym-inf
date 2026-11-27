import { useState } from "react";
import { ARTEN, BEREICH, erzeugeFische } from "./fish.js";
import styles from "./neural.module.css";

const W = 520;
const H = 260;
const PAD = 56;
const ACHSE_X2 = W - 24;

/** Werteachse für ein Merkmal: Wert → Pixel. */
const skala = (wert, min, max) =>
  PAD + ((wert - min) / (max - min)) * (ACHSE_X2 - PAD);

/** Eine einzelne Messgrösse als Zahlenstrahl mit Punkten. */
function Strahl({ y, label, werte, min, max, ticks }) {
  const von = [0, 1].map((art) =>
    Math.min(...werte.filter((w) => w.art === art).map((w) => w.v)),
  );
  const bis = [0, 1].map((art) =>
    Math.max(...werte.filter((w) => w.art === art).map((w) => w.v)),
  );
  const ueberlappVon = Math.max(von[0], von[1]);
  const ueberlappBis = Math.min(bis[0], bis[1]);
  const hatUeberlapp = ueberlappBis > ueberlappVon;

  return (
    <g>
      <text x="8" y={y - 32} fontSize="13" fill="var(--color-fg)">
        {label}
      </text>

      {hatUeberlapp && (
        <rect
          x={skala(ueberlappVon, min, max)}
          y={y - 26}
          width={skala(ueberlappBis, min, max) - skala(ueberlappVon, min, max)}
          height="52"
          fill="var(--color-red)"
          opacity="0.14"
        />
      )}

      <line
        x1={PAD}
        y1={y}
        x2={ACHSE_X2}
        y2={y}
        stroke="var(--color-bg-lighter)"
        strokeWidth="2"
      />
      {ticks.map((t) => (
        <g key={t}>
          <line
            x1={skala(t, min, max)}
            y1={y}
            x2={skala(t, min, max)}
            y2={y + 5}
            stroke="var(--color-bg-lighter)"
          />
          <text
            x={skala(t, min, max)}
            y={y + 20}
            textAnchor="middle"
            fontSize="11"
            fill="var(--color-gray-light)"
          >
            {t}
          </text>
        </g>
      ))}

      {werte.map((w) => (
        <circle
          key={w.id}
          cx={skala(w.v, min, max)}
          cy={w.art === 1 ? y - 14 : y - 2}
          r="5"
          fill={ARTEN[w.art].farbe}
          opacity="0.9"
        />
      ))}

      {hatUeberlapp && (
        <text
          x={
            (skala(ueberlappVon, min, max) + skala(ueberlappBis, min, max)) / 2
          }
          y={y - 32}
          textAnchor="middle"
          fontSize="11"
          fill="var(--color-red)"
        >
          Überlappung
        </text>
      )}
    </g>
  );
}

/**
 * Die Daten untersuchen, bevor es ein Verfahren gibt.
 *
 * Jede Messgrösse wird einzeln auf einen Zahlenstrahl gelegt. In beiden
 * Richtungen überlappen sich die Arten — eine einzelne Zahl genügt also
 * nicht. Erst beide zusammen trennen die Arten.
 */
export default function FishProjektion({
  title = "Reicht eine einzelne Messgrösse?",
}) {
  const [fische] = useState(() => erzeugeFische(24, 11));

  const laengen = fische.map((f) => ({ id: f.id, v: f.laenge, art: f.art }));
  const hell = fische.map((f) => ({ id: f.id, v: f.helligkeit, art: f.art }));

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        Dieselben Fische, aber jede Messgrösse einzeln betrachtet:{" "}
        <span style={{ color: "var(--color-purple)" }}>Barsche</span> unten,{" "}
        <span style={{ color: "var(--color-aqua)" }}>Lachse</span> oben.
      </p>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Die beiden Messgrössen einzeln als Zahlenstrahl"
        >
          <title>Jede Messgrösse einzeln</title>
          <Strahl
            y={80}
            label="Länge in cm"
            werte={laengen}
            min={BEREICH.laengeMin}
            max={BEREICH.laengeMax}
            ticks={[20, 30, 40, 50, 60]}
          />
          <Strahl
            y={200}
            label="Helligkeit"
            werte={hell}
            min={0}
            max={1}
            ticks={[0, 0.25, 0.5, 0.75, 1]}
          />
        </svg>

        <div className={styles.stats}>
          <p className={styles.note}>
            In beiden Richtungen gibt es einen Bereich, in dem beide Arten
            vorkommen. Eine Regel wie «länger als 38 cm → Lachs» macht dort
            zwangsläufig Fehler.
          </p>
          <p className={styles.note}>
            Erst wenn man beide Zahlen <strong>gleichzeitig</strong> anschaut —
            also im Merkmalsraum — liegen die Arten in zwei getrennten Gebieten.
          </p>
        </div>
      </div>
    </div>
  );
}
