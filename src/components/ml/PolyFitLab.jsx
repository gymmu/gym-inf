import { useMemo, useState } from "react";
import styles from "../neural/neural.module.css";
import { mse, polynomFit, polynomWert } from "./algorithms.js";
import { TAG_BEREICH, temperaturDaten } from "./data.js";
import { Achsen, H, useSkala, W } from "./Plot.jsx";

/** Daten in Training/Test aufteilen (jeder dritte Punkt wird Testpunkt). */
function aufteilen(punkte) {
  const train = punkte.filter((_, i) => i % 3 !== 1);
  const test = punkte.filter((_, i) => i % 3 === 1);
  return { train, test };
}

/**
 * Polynomiale Regression: mehr Grad = krummere Kurve. Der Testfehler zeigt,
 * ab wann die Kurve nur noch das Rauschen nachzeichnet.
 */
export default function PolyFitLab() {
  const punkte = useMemo(() => temperaturDaten(27, 9), []);
  const { train, test } = useMemo(() => aufteilen(punkte), [punkte]);
  const [grad, setGrad] = useState(1);
  const [lambda, setLambda] = useState(0);

  const modell = useMemo(
    () => polynomFit(train, grad, lambda, 24),
    [train, grad, lambda],
  );
  const f = (x) => polynomWert(modell, x);
  const { px, py } = useSkala(TAG_BEREICH);

  const kurve = [];
  for (let x = TAG_BEREICH.xMin; x <= TAG_BEREICH.xMax; x += 0.25) {
    const y = Math.max(
      TAG_BEREICH.yMin - 20,
      Math.min(TAG_BEREICH.yMax + 20, f(x)),
    );
    kurve.push(`${px(x)},${py(y)}`);
  }

  const fTrain = mse(train, f);
  const fTest = mse(test, f);

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>Krumme Zusammenhänge: Polynome</p>
      <p className={styles.hinweis}>
        Die Temperatur steigt über den Tag und fällt wieder — eine Gerade kann
        das nicht. Mit <code>x², x³, …</code> als zusätzlichen Merkmalen bleibt
        die Rechnung aber genau dieselbe lineare Regression.
      </p>

      <div className={styles.controls}>
        <label className={styles.label} htmlFor="poly-grad">
          Grad
          <input
            id="poly-grad"
            className={styles.slider}
            type="range"
            min="0"
            max="14"
            step="1"
            value={grad}
            onChange={(e) => setGrad(Number(e.target.value))}
          />
          <span className={styles.wert}>{grad}</span>
        </label>
        <label className={styles.label} htmlFor="poly-lambda">
          Regularisierung λ
          <input
            id="poly-lambda"
            className={styles.slider}
            type="range"
            min="0"
            max="0.3"
            step="0.002"
            value={lambda}
            onChange={(e) => setLambda(Number(e.target.value))}
          />
          <span className={styles.wert}>{lambda.toFixed(3)}</span>
        </label>
      </div>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Temperaturverlauf mit Polynom"
        >
          <title>Polynomiale Regression</title>
          <Achsen bereich={TAG_BEREICH} kommastellen={{ x: 0, y: 0 }} />
          <clipPath id="poly-clip">
            <rect x="54" y="20" width={W - 74} height={H - 74} />
          </clipPath>
          <polyline
            points={kurve.join(" ")}
            fill="none"
            stroke="var(--color-yellow)"
            strokeWidth="2.5"
            clipPath="url(#poly-clip)"
          />
          {train.map((p) => (
            <circle
              key={`tr${p.id}`}
              cx={px(p.x)}
              cy={py(p.y)}
              r={5.5}
              fill="var(--color-blue)"
            />
          ))}
          {test.map((p) => (
            <rect
              key={`te${p.id}`}
              x={px(p.x) - 5}
              y={py(p.y) - 5}
              width="10"
              height="10"
              fill="none"
              stroke="var(--color-orange)"
              strokeWidth="2.5"
            />
          ))}
        </svg>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>Fehler Training</span>
            <span className={styles.statValue}>{fTrain.toFixed(2)}</span>
          </div>
          <div className={styles.statRow}>
            <span>Fehler Test</span>
            <span
              className={`${styles.statValue} ${fTest > 3 * fTrain + 1 ? styles.warn : styles.ok}`}
            >
              {fTest.toFixed(2)}
            </span>
          </div>
          <div className={styles.statRow}>
            <span>Parameter</span>
            <span className={styles.statValue}>{grad + 1}</span>
          </div>
          <div className={styles.rechnung}>
            ŷ ={" "}
            {modell.koeff
              .map((a, i) =>
                i === 0
                  ? a.toFixed(1)
                  : `${a < 0 ? " − " : " + "}${Math.abs(a).toFixed(1)}·u${i > 1 ? `^${i}` : ""}`,
              )
              .join("")}
            <br />
            <br />
            mit u = Uhrzeit / 24
          </div>
          <p className={styles.note}>
            Grad 0 ist der blosse Mittelwert (Unteranpassung), Grad 3–4 trifft
            den Tagesverlauf, ab Grad 10 schlängelt sich die Kurve durch jeden
            einzelnen Messpunkt — und wird bei den orangen Testpunkten
            dramatisch schlechter. Probiere Grad 12 und schiebe dann λ auf 0,02:
            Die Strafe für grosse Koeffizienten glättet die Kurve, und der
            Testfehler fällt von über 40 auf unter 4.
          </p>
        </div>
      </div>
    </div>
  );
}
