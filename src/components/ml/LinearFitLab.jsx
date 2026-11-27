import { useMemo, useState } from "react";
import styles from "../neural/neural.module.css";
import {
  kleinsteQuadrate,
  korrelation,
  mae,
  mse,
  rQuadrat,
} from "./algorithms.js";
import { WOHNUNG_BEREICH, wohnungsDaten } from "./data.js";
import { Achsen, H, useSkala, W } from "./Plot.jsx";

/**
 * Die Regressionsgerade von Hand suchen — und dann mit der exakten Lösung
 * der kleinsten Quadrate vergleichen.
 */
export default function LinearFitLab() {
  const punkte = useMemo(() => wohnungsDaten(24, 5), []);
  const [m, setM] = useState(3);
  const [b, setB] = useState(300);
  const [zeigeReste, setZeigeReste] = useState(true);
  const { px, py } = useSkala(WOHNUNG_BEREICH);

  const f = (x) => m * x + b;
  const optimal = useMemo(() => kleinsteQuadrate(punkte), [punkte]);
  const r = useMemo(() => korrelation(punkte), [punkte]);
  const fehler = mse(punkte, f);
  const bestFehler = mse(punkte, (x) => optimal.m * x + optimal.b);

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>Die beste Gerade durch eine Punktwolke</p>
      <p className={styles.hinweis}>
        Jede Wohnung ist ein Punkt: Fläche gegen Preis. Gesucht ist keine
        Trennlinie mehr, sondern eine <strong>Vorhersagelinie</strong> — und
        «beste» heisst hier: die Summe der quadrierten senkrechten Abstände ist
        möglichst klein.
      </p>

      <div className={styles.controls}>
        <label className={styles.label} htmlFor="lin-m">
          Steigung m
          <input
            id="lin-m"
            className={styles.slider}
            type="range"
            min="0"
            max="12"
            step="0.05"
            value={m}
            onChange={(e) => setM(Number(e.target.value))}
          />
          <span className={styles.wert}>{m.toFixed(2)}</span>
        </label>
        <label className={styles.label} htmlFor="lin-b">
          Achsenabschnitt b
          <input
            id="lin-b"
            className={styles.slider}
            type="range"
            min="-200"
            max="600"
            step="5"
            value={b}
            onChange={(e) => setB(Number(e.target.value))}
          />
          <span className={styles.wert}>{b.toFixed(0)}</span>
        </label>
        <button
          type="button"
          className={styles.button}
          onClick={() => {
            setM(Number(optimal.m.toFixed(2)));
            setB(Number(optimal.b.toFixed(0)));
          }}
        >
          kleinste Quadrate rechnen
        </button>
        <button
          type="button"
          className={`${styles.button} ${zeigeReste ? styles.buttonActive : ""}`}
          onClick={() => setZeigeReste((v) => !v)}
        >
          Abweichungen zeigen
        </button>
      </div>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Punktwolke mit Regressionsgerade"
        >
          <title>Regressionsgerade</title>
          <Achsen bereich={WOHNUNG_BEREICH} kommastellen={{ x: 0, y: 0 }} />
          {zeigeReste &&
            punkte.map((p) => (
              <g key={`r${p.id}`}>
                <line
                  x1={px(p.x)}
                  y1={py(p.y)}
                  x2={px(p.x)}
                  y2={py(f(p.x))}
                  stroke="var(--color-red)"
                  strokeWidth="1.5"
                  opacity="0.8"
                />
                <rect
                  x={px(p.x)}
                  y={py(Math.max(p.y, f(p.x)))}
                  width={Math.abs(py(p.y) - py(f(p.x)))}
                  height={Math.abs(py(p.y) - py(f(p.x)))}
                  fill="var(--color-red)"
                  opacity="0.12"
                />
              </g>
            ))}
          <line
            x1={px(WOHNUNG_BEREICH.xMin)}
            y1={py(f(WOHNUNG_BEREICH.xMin))}
            x2={px(WOHNUNG_BEREICH.xMax)}
            y2={py(f(WOHNUNG_BEREICH.xMax))}
            stroke="var(--color-yellow)"
            strokeWidth="2.5"
          />
          {punkte.map((p) => (
            <circle
              key={p.id}
              cx={px(p.x)}
              cy={py(p.y)}
              r={5.5}
              fill="var(--color-blue)"
            />
          ))}
        </svg>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>MSE</span>
            <span className={styles.statValue}>{fehler.toFixed(0)}</span>
          </div>
          <div className={styles.statRow}>
            <span>bestmöglich</span>
            <span className={styles.statValue}>{bestFehler.toFixed(0)}</span>
          </div>
          <div className={styles.statRow}>
            <span>MAE</span>
            <span className={styles.statValue}>
              {mae(punkte, f).toFixed(1)}
            </span>
          </div>
          <div className={styles.statRow}>
            <span>R²</span>
            <span className={styles.statValue}>
              {rQuadrat(punkte, f).toFixed(3)}
            </span>
          </div>
          <div className={styles.statRow}>
            <span>Korrelation r</span>
            <span className={styles.statValue}>{r.toFixed(3)}</span>
          </div>
          <div className={styles.rechnung}>
            Preis ≈ {m.toFixed(2)} · Fläche + {b.toFixed(0)}
            <br />
            <br />
            exakte Lösung:
            <br />m = {optimal.m.toFixed(2)}, b = {optimal.b.toFixed(0)}
            <br />
            <br />
            100 m² ⇒ {f(100).toFixed(0)} · 1000 CHF
          </div>
          <p className={styles.note}>
            Die roten Quadrate sind die quadrierten Abweichungen — ihre
            durchschnittliche Fläche ist genau der MSE. Deshalb fallen einzelne
            Ausreisser so stark ins Gewicht.
          </p>
        </div>
      </div>
    </div>
  );
}
