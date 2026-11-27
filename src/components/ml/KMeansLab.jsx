import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styles from "../neural/neural.module.css";
import {
  startZentren,
  streuung,
  verschiebeZentren,
  zuordnen,
} from "./algorithms.js";
import { blobDaten, CLUSTER_FARBEN, FISCH_BEREICH } from "./data.js";
import { Achsen, H, useSkala, W } from "./Plot.jsx";

/**
 * k-Means Schritt für Schritt: zuordnen → Zentren verschieben → wiederholen.
 * Die Punkte haben hier **kein** Etikett — das Verfahren findet die Gruppen
 * allein aus den Abständen.
 */
export default function KMeansLab() {
  const punkte = useMemo(() => blobDaten(66, 3), []);
  const [k, setK] = useState(3);
  const [seed, setSeed] = useState(1);
  const [zentren, setZentren] = useState(() => startZentren(punkte, 3, 1));
  const [zugeordnet, setZugeordnet] = useState(() =>
    zuordnen(punkte, startZentren(punkte, 3, 1), FISCH_BEREICH),
  );
  const [phase, setPhase] = useState("verschieben");
  const [runde, setRunde] = useState(0);
  const [laeuft, setLaeuft] = useState(false);
  const [fertig, setFertig] = useState(false);
  const timer = useRef(null);
  const { px, py } = useSkala(FISCH_BEREICH);

  const neustart = useCallback(
    (neuesK = k, neuerSeed = seed) => {
      const z = startZentren(punkte, neuesK, neuerSeed);
      setZentren(z);
      setZugeordnet(zuordnen(punkte, z, FISCH_BEREICH));
      setPhase("verschieben");
      setRunde(0);
      setFertig(false);
      setLaeuft(false);
    },
    [punkte, k, seed],
  );

  const schritt = useCallback(() => {
    if (phase === "zuordnen") {
      setZugeordnet(zuordnen(punkte, zentren, FISCH_BEREICH));
      setPhase("verschieben");
    } else {
      const neu = verschiebeZentren(zugeordnet, zentren);
      const bewegung = neu.reduce(
        (s, z, i) => s + Math.hypot(z.x - zentren[i].x, z.y - zentren[i].y),
        0,
      );
      setZentren(neu);
      setPhase("zuordnen");
      setRunde((r) => r + 1);
      if (bewegung < 0.02) {
        setFertig(true);
        setLaeuft(false);
      }
    }
  }, [phase, punkte, zentren, zugeordnet]);

  useEffect(() => {
    if (!laeuft) return undefined;
    timer.current = setInterval(schritt, 700);
    return () => clearInterval(timer.current);
  }, [laeuft, schritt]);

  const wert = streuung(zugeordnet);

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>k-Means: Gruppen ohne Etiketten finden</p>
      <p className={styles.hinweis}>
        Hier sind alle Punkte grau — niemand hat sie beschriftet. Gesucht sind
        trotzdem Gruppen. k-Means setzt <em>k</em> Zentren und wiederholt dann
        nur zwei Schritte: jeden Punkt dem nächsten Zentrum zuordnen, dann jedes
        Zentrum in die Mitte seiner Punkte schieben.
      </p>

      <div className={styles.phasen}>
        <span
          className={`${styles.phase} ${phase === "zuordnen" ? styles.phaseAktiv : ""}`}
        >
          1. zuordnen
        </span>
        <span
          className={`${styles.phase} ${phase === "verschieben" ? styles.phaseAktiv : ""}`}
        >
          2. Zentren verschieben
        </span>
        {fertig && (
          <span className={styles.phase}>✓ nichts bewegt sich mehr</span>
        )}
      </div>

      <div className={styles.controls}>
        <label className={styles.label} htmlFor="km-k">
          k
          <input
            id="km-k"
            className={styles.slider}
            type="range"
            min="1"
            max="5"
            step="1"
            value={k}
            onChange={(e) => {
              const neu = Number(e.target.value);
              setK(neu);
              neustart(neu, seed);
            }}
          />
          <span className={styles.wert}>{k}</span>
        </label>
        <button type="button" className={styles.button} onClick={schritt}>
          nächster Schritt
        </button>
        <button
          type="button"
          className={`${styles.button} ${laeuft ? styles.buttonActive : ""}`}
          onClick={() => setLaeuft((v) => !v)}
        >
          {laeuft ? "Pause" : "laufen lassen"}
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => {
            const s = seed + 1;
            setSeed(s);
            neustart(k, s);
          }}
        >
          andere Startzentren
        </button>
      </div>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="k-Means im Merkmalsraum"
        >
          <title>Zuordnung und Zentren</title>
          <Achsen bereich={FISCH_BEREICH} />
          {zugeordnet.map((p) => (
            <line
              key={`v${p.id}`}
              x1={px(p.x)}
              y1={py(p.y)}
              x2={px(zentren[p.cluster].x)}
              y2={py(zentren[p.cluster].y)}
              stroke={CLUSTER_FARBEN[p.cluster % CLUSTER_FARBEN.length]}
              strokeWidth="1"
              opacity="0.35"
            />
          ))}
          {zugeordnet.map((p) => (
            <circle
              key={p.id}
              cx={px(p.x)}
              cy={py(p.y)}
              r={5.5}
              fill={CLUSTER_FARBEN[p.cluster % CLUSTER_FARBEN.length]}
            />
          ))}
          {zentren.map((z) => (
            <g key={z.nr}>
              <circle
                cx={px(z.x)}
                cy={py(z.y)}
                r={11}
                fill="var(--color-bg-dark)"
                stroke={CLUSTER_FARBEN[z.nr % CLUSTER_FARBEN.length]}
                strokeWidth="3"
              />
              <text
                x={px(z.x)}
                y={py(z.y) + 4}
                textAnchor="middle"
                fontSize="11"
                fill="var(--color-fg)"
              >
                {z.nr + 1}
              </text>
            </g>
          ))}
        </svg>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>Runde</span>
            <span className={styles.statValue}>{runde}</span>
          </div>
          <div className={styles.statRow}>
            <span>Streuung</span>
            <span className={styles.statValue}>{wert.toFixed(3)}</span>
          </div>
          {zentren.map((z) => {
            const n = zugeordnet.filter((p) => p.cluster === z.nr).length;
            return (
              <div className={styles.statRow} key={z.nr}>
                <span
                  style={{
                    color: CLUSTER_FARBEN[z.nr % CLUSTER_FARBEN.length],
                  }}
                >
                  Gruppe {z.nr + 1}
                </span>
                <span className={styles.statValue}>
                  {n} Punkte · ({z.x.toFixed(1)} | {z.y.toFixed(2)})
                </span>
              </div>
            );
          })}
          <p className={styles.note}>
            Die <strong>Streuung</strong> ist die Summe der quadrierten Abstände
            zum eigenen Zentrum. Sie wird bei jedem Schritt kleiner und
            irgendwann ändert sich gar nichts mehr — dann ist k-Means fertig.
          </p>
          <p className={styles.note}>
            Probiere «andere Startzentren»: Das Ergebnis hängt vom Start ab.
            Deshalb lässt man k-Means in der Praxis mehrmals laufen und behält
            den Durchgang mit der kleinsten Streuung.
          </p>
        </div>
      </div>
    </div>
  );
}
