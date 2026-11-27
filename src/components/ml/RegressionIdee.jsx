import { useMemo, useRef, useState } from "react";
import styles from "../neural/neural.module.css";
import { kleinsteQuadrate } from "./algorithms.js";
import { WOHNUNG_BEREICH, wohnungsDaten } from "./data.js";
import { Achsen, H, PAD, useSkala, W } from "./Plot.jsx";

/**
 * Einstieg in die Regression: Statt einer Schublade wird eine Zahl gesucht.
 * Die Fläche lässt sich verschieben, die Gerade liefert sofort den Preis.
 */
export default function RegressionIdee() {
  const punkte = useMemo(() => wohnungsDaten(24, 5), []);
  const gerade = useMemo(() => kleinsteQuadrate(punkte), [punkte]);
  const [flaeche, setFlaeche] = useState(84);
  const [zeigeGerade, setZeigeGerade] = useState(false);
  const svgRef = useRef(null);
  const { px, py, xWert } = useSkala(WOHNUNG_BEREICH);

  const preis = gerade.m * flaeche + gerade.b;

  const bewege = (e) => {
    if (e.type === "pointermove" && e.buttons === 0) return;
    const rect = svgRef.current.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * W;
    setFlaeche(
      Math.min(
        WOHNUNG_BEREICH.xMax,
        Math.max(WOHNUNG_BEREICH.xMin, Math.round(xWert(Math.max(PAD, sx)))),
      ),
    );
  };

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>Eine Zahl statt einer Schublade</p>
      <p className={styles.hinweis}>
        Jeder Punkt ist eine verkaufte Wohnung: Fläche und Preis. Gesucht ist
        kein Etikett, sondern eine <strong>Zahl</strong> — was kostet eine
        Wohnung mit {flaeche} m²? Zieh die senkrechte Linie, schätze den Preis
        selbst, und blende dann die Gerade ein.
      </p>

      <div className={styles.controls}>
        <label className={styles.label} htmlFor="reg-flaeche">
          Fläche in m²
          <input
            id="reg-flaeche"
            className={styles.slider}
            type="range"
            min={WOHNUNG_BEREICH.xMin}
            max={WOHNUNG_BEREICH.xMax}
            step="1"
            value={flaeche}
            onChange={(e) => setFlaeche(Number(e.target.value))}
          />
          <span className={styles.wert}>{flaeche}</span>
        </label>
        <button
          type="button"
          className={`${styles.button} ${zeigeGerade ? styles.buttonActive : ""}`}
          onClick={() => setZeigeGerade((v) => !v)}
        >
          {zeigeGerade ? "Gerade ausblenden" : "beste Gerade zeigen"}
        </button>
      </div>

      <div className={styles.layout}>
        <svg
          ref={svgRef}
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          onPointerDown={bewege}
          onPointerMove={bewege}
          role="img"
          aria-label="Wohnungsfläche und Preis"
        >
          <title>Regression</title>
          <Achsen bereich={WOHNUNG_BEREICH} kommastellen={{ x: 0, y: 0 }} />

          {zeigeGerade ? (
            <line
              x1={px(WOHNUNG_BEREICH.xMin)}
              y1={py(gerade.m * WOHNUNG_BEREICH.xMin + gerade.b)}
              x2={px(WOHNUNG_BEREICH.xMax)}
              y2={py(gerade.m * WOHNUNG_BEREICH.xMax + gerade.b)}
              stroke="var(--color-aqua)"
              strokeWidth="2.5"
            />
          ) : null}

          <line
            x1={px(flaeche)}
            y1={20}
            x2={px(flaeche)}
            y2={H - PAD}
            stroke="var(--color-yellow)"
            strokeWidth="2"
            strokeDasharray="6 4"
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

          {zeigeGerade ? (
            <circle
              cx={px(flaeche)}
              cy={py(preis)}
              r={9}
              fill="var(--color-yellow)"
              stroke="var(--color-bg-dark)"
              strokeWidth="2"
            />
          ) : null}
        </svg>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>Fläche</span>
            <span className={styles.statValue}>{flaeche} m²</span>
          </div>
          <div className={styles.statRow}>
            <span>Vorhersage</span>
            <span className={styles.statValue}>
              {zeigeGerade ? `${Math.round(preis)} 000 CHF` : "?"}
            </span>
          </div>
          <div className={styles.rechnung}>
            {zeigeGerade ? (
              <>
                Preis ≈ {gerade.m.toFixed(1)} · Fläche + {gerade.b.toFixed(0)}
                <br />
                <br />
                Jeder zusätzliche Quadratmeter kostet rund{" "}
                {Math.round(gerade.m)} 000 CHF.
              </>
            ) : (
              <>
                Schätze selbst: Welcher Preis gehört zu {flaeche} m²?
                <br />
                <br />
                Dein Auge legt dabei automatisch eine Linie durch die Punkte —
                genau das macht die Regression, nur mit einer klaren Regel.
              </>
            )}
          </div>
          <p className={styles.note}>
            Klassifikation beantwortet «welche Schublade?», Regression «welche
            Zahl?». Alles andere — Daten, Modell, Gütemass — bleibt gleich.
          </p>
        </div>
      </div>
    </div>
  );
}
