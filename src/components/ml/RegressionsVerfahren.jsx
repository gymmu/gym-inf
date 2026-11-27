import { useMemo, useState } from "react";
import styles from "../neural/neural.module.css";
import {
  baueRegressionsBaum,
  kleinsteQuadrate,
  knnRegression,
  mse,
  polynomFit,
  polynomWert,
  regressionsBaumWert,
} from "./algorithms.js";
import { TAG_BEREICH, temperaturDaten } from "./data.js";
import { Achsen, H, useSkala, W } from "./Plot.jsx";

const VERFAHREN = {
  gerade: "Gerade",
  polynom: "Polynom (Grad 4)",
  knn: "k-NN-Regression",
  baum: "Regressionsbaum",
};

/**
 * Dieselben Daten, vier Regressionsverfahren. Besonders lehrreich: Baum und
 * k-NN liefern Treppen statt Formeln — sie können nicht extrapolieren.
 */
export default function RegressionsVerfahren() {
  const punkte = useMemo(() => temperaturDaten(30, 9), []);
  const [verfahren, setVerfahren] = useState("gerade");
  const [k, setK] = useState(3);
  const [tiefe, setTiefe] = useState(2);
  const { px, py } = useSkala(TAG_BEREICH);

  const gerade = useMemo(() => kleinsteQuadrate(punkte), [punkte]);
  const poly = useMemo(() => polynomFit(punkte, 4, 0, 24), [punkte]);
  const baum = useMemo(
    () => baueRegressionsBaum(punkte, tiefe, 2),
    [punkte, tiefe],
  );

  const f = (x) => {
    if (verfahren === "gerade") return gerade.m * x + gerade.b;
    if (verfahren === "polynom") return polynomWert(poly, x);
    if (verfahren === "knn") return knnRegression(punkte, x, k);
    return regressionsBaumWert(baum, x);
  };

  const kurve = [];
  for (let x = TAG_BEREICH.xMin; x <= TAG_BEREICH.xMax; x += 0.1) {
    kurve.push(`${px(x)},${py(f(x))}`);
  }

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>Vier Wege zur selben Vorhersage</p>
      <p className={styles.hinweis}>
        Jedes Klassifikationsverfahren hat ein Gegenstück für Zahlen: Statt
        «welche Klasse ist hier die Mehrheit?» fragt man «welcher Wert ist hier
        der Durchschnitt?».
      </p>

      <div className={styles.controls}>
        {Object.entries(VERFAHREN).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`${styles.button} ${verfahren === key ? styles.buttonActive : ""}`}
            onClick={() => setVerfahren(key)}
          >
            {label}
          </button>
        ))}
        {verfahren === "knn" && (
          <label className={styles.label} htmlFor="reg-k">
            k
            <input
              id="reg-k"
              className={styles.slider}
              type="range"
              min="1"
              max="11"
              step="1"
              value={k}
              onChange={(e) => setK(Number(e.target.value))}
            />
            <span className={styles.wert}>{k}</span>
          </label>
        )}
        {verfahren === "baum" && (
          <label className={styles.label} htmlFor="reg-tiefe">
            Tiefe
            <input
              id="reg-tiefe"
              className={styles.slider}
              type="range"
              min="1"
              max="5"
              step="1"
              value={tiefe}
              onChange={(e) => setTiefe(Number(e.target.value))}
            />
            <span className={styles.wert}>{tiefe}</span>
          </label>
        )}
      </div>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Vergleich der Regressionsverfahren"
        >
          <title>Regressionsverfahren im Vergleich</title>
          <Achsen bereich={TAG_BEREICH} kommastellen={{ x: 0, y: 0 }} />
          <polyline
            points={kurve.join(" ")}
            fill="none"
            stroke="var(--color-yellow)"
            strokeWidth="2.5"
          />
          {punkte.map((p) => (
            <circle
              key={p.id}
              cx={px(p.x)}
              cy={py(p.y)}
              r={5}
              fill="var(--color-blue)"
            />
          ))}
        </svg>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>MSE</span>
            <span className={styles.statValue}>
              {mse(punkte, f).toFixed(2)}
            </span>
          </div>
          <div className={styles.statRow}>
            <span>Vorhersage 12 Uhr</span>
            <span className={styles.statValue}>{f(12).toFixed(1)} °C</span>
          </div>
          <div className={styles.statRow}>
            <span>Vorhersage 3 Uhr</span>
            <span className={styles.statValue}>{f(3).toFixed(1)} °C</span>
          </div>
          <div className={styles.rechnung}>
            {verfahren === "gerade" &&
              `ŷ = ${gerade.m.toFixed(2)} · t + ${gerade.b.toFixed(1)}`}
            {verfahren === "polynom" && "ŷ = a₀ + a₁u + a₂u² + a₃u³ + a₄u⁴"}
            {verfahren === "knn" &&
              `Mittelwert der ${k} zeitlich nächsten Messungen`}
            {verfahren === "baum" &&
              `Treppe mit höchstens ${2 ** tiefe} Stufen — pro Stufe der Mittelwert`}
          </div>
          <p className={styles.note}>
            Baum und k-NN liefern <strong>Treppenfunktionen</strong>: Sie
            mitteln nur, was schon da war. Ausserhalb des Datenbereichs sagen
            sie deshalb immer denselben Randwert voraus. Gerade und Polynom
            geben eine Formel — die aber ausserhalb des Datenbereichs schnell
            ins Absurde läuft.
          </p>
        </div>
      </div>
    </div>
  );
}
