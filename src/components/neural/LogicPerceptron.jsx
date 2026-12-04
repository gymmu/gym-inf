import { Math as Tex } from "@components/Katex.jsx";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styles from "./neural.module.css";

const W = 340;
const EINGABEN = [
  [0, 0],
  [0, 1],
  [1, 0],
  [1, 1],
];

const AUFGABEN = [
  { key: "and", label: "UND", ziel: (a, b) => (a && b ? 1 : 0) },
  { key: "or", label: "ODER", ziel: (a, b) => (a || b ? 1 : 0) },
  { key: "nand", label: "NAND", ziel: (a, b) => (a && b ? 0 : 1) },
  { key: "xor", label: "XOR", ziel: (a, b) => (a !== b ? 1 : 0) },
];

const zuPx = (v) => 40 + v * (W - 80);
const zuPy = (v) => W - 40 - v * (W - 80);

/**
 * Der einfachste Klassifizierungstask: vier Punkte, zwei Klassen.
 * Das Perzeptron lernt UND, ODER und NAND — bei XOR scheitert es sichtbar.
 */
export default function LogicPerceptron({
  title = "Ein Perzeptron lernt eine logische Verknüpfung",
}) {
  const [aufgabe, setAufgabe] = useState("and");
  const [w1, setW1] = useState(0.3);
  const [w2, setW2] = useState(-0.4);
  const [b, setB] = useState(0.1);
  const [lr, setLr] = useState(0.2);
  const [laeuft, setLaeuft] = useState(false);
  const [schritte, setSchritte] = useState(0);
  const [letzter, setLetzter] = useState(null);
  const idx = useRef(0);

  const daten = useMemo(() => {
    const ziel = AUFGABEN.find((a) => a.key === aufgabe).ziel;
    return EINGABEN.map(([a, c]) => ({ x1: a, x2: c, t: ziel(a, c) }));
  }, [aufgabe]);

  const ausgabe = useCallback(
    (p) => (w1 * p.x1 + w2 * p.x2 + b >= 0 ? 1 : 0),
    [w1, w2, b],
  );
  const falsch = daten.filter((p) => ausgabe(p) !== p.t).length;

  const zuruecksetzen = useCallback(() => {
    setW1(0.3);
    setW2(-0.4);
    setB(0.1);
    setSchritte(0);
    setLetzter(null);
    setLaeuft(false);
    idx.current = 0;
  }, []);

  /** Ein Lernschritt: nächstes falsch klassifiziertes Beispiel korrigieren. */
  const lernschritt = useCallback(() => {
    for (let n = 0; n < daten.length; n++) {
      const i = (idx.current + n) % daten.length;
      const p = daten[i];
      const y = w1 * p.x1 + w2 * p.x2 + b >= 0 ? 1 : 0;
      if (y !== p.t) {
        const fehler = p.t - y;
        setW1((v) => v + lr * fehler * p.x1);
        setW2((v) => v + lr * fehler * p.x2);
        setB((v) => v + lr * fehler);
        setSchritte((s) => s + 1);
        setLetzter({ ...p, y, fehler });
        idx.current = (i + 1) % daten.length;
        return true;
      }
    }
    setLetzter(null);
    return false;
  }, [daten, w1, w2, b, lr]);

  useEffect(() => {
    if (!laeuft) return undefined;
    const id = setInterval(() => {
      if (!lernschritt()) setLaeuft(false);
    }, 400);
    return () => clearInterval(id);
  }, [laeuft, lernschritt]);

  // Trennlinie w1*x1 + w2*x2 + b = 0 im Bereich -0.4 .. 1.4
  const A = -0.4;
  const B2 = 1.4;
  let linie = null;
  if (Math.abs(w2) > 1e-6) {
    linie = [
      [A, (-b - w1 * A) / w2],
      [B2, (-b - w1 * B2) / w2],
    ];
  } else if (Math.abs(w1) > 1e-6) {
    linie = [
      [-b / w1, A],
      [-b / w1, B2],
    ];
  }

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        Vier Eingabepaare, für jedes gibt es eine richtige Antwort. Gesucht sind
        Gewichte, die alle vier richtig machen.
      </p>

      <div className={styles.controls}>
        {AUFGABEN.map((a) => (
          <button
            key={a.key}
            type="button"
            className={`${styles.button} ${aufgabe === a.key ? styles.buttonActive : ""}`}
            onClick={() => {
              setAufgabe(a.key);
              zuruecksetzen();
            }}
          >
            {a.label}
          </button>
        ))}
      </div>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.button}
          onClick={lernschritt}
          disabled={laeuft}
        >
          1 Lernschritt
        </button>
        <button
          type="button"
          className={`${styles.button} ${laeuft ? styles.buttonActive : ""}`}
          onClick={() => setLaeuft((v) => !v)}
        >
          {laeuft ? "Stopp" : "Lernen"}
        </button>
        <button type="button" className={styles.button} onClick={zuruecksetzen}>
          Zurücksetzen
        </button>
        <label className={styles.label}>
          Lernrate <Tex>\eta</Tex>
          <input
            className={styles.slider}
            type="range"
            min="0.05"
            max="0.5"
            step="0.05"
            value={lr}
            onChange={(e) => setLr(Number(e.target.value))}
          />
          <span className={styles.wert}>{lr.toFixed(2)}</span>
        </label>
      </div>

      <div className={styles.controls}>
        <label className={styles.label}>
          <Tex>{"w_1"}</Tex>
          <input
            className={styles.slider}
            type="range"
            min="-2"
            max="2"
            step="0.05"
            value={w1}
            onChange={(e) => setW1(Number(e.target.value))}
          />
          <span className={styles.wert}>{w1.toFixed(2)}</span>
        </label>
        <label className={styles.label}>
          <Tex>{"w_2"}</Tex>
          <input
            className={styles.slider}
            type="range"
            min="-2"
            max="2"
            step="0.05"
            value={w2}
            onChange={(e) => setW2(Number(e.target.value))}
          />
          <span className={styles.wert}>{w2.toFixed(2)}</span>
        </label>
        <label className={styles.label}>
          <Tex>b</Tex>
          <input
            className={styles.slider}
            type="range"
            min="-2"
            max="2"
            step="0.05"
            value={b}
            onChange={(e) => setB(Number(e.target.value))}
          />
          <span className={styles.wert}>{b.toFixed(2)}</span>
        </label>
      </div>

      <div className={styles.layoutGleich}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${W}`}
          role="img"
          aria-label="Die vier Eingabepaare und die Trennlinie"
        >
          <title>Trennlinie für die logische Verknüpfung</title>
          <line
            x1={zuPx(-0.4)}
            y1={zuPy(0)}
            x2={zuPx(1.4)}
            y2={zuPy(0)}
            stroke="var(--color-bg-lighter)"
          />
          <line
            x1={zuPx(0)}
            y1={zuPy(-0.4)}
            x2={zuPx(0)}
            y2={zuPy(1.4)}
            stroke="var(--color-bg-lighter)"
          />
          {linie && (
            <line
              x1={zuPx(linie[0][0])}
              y1={zuPy(linie[0][1])}
              x2={zuPx(linie[1][0])}
              y2={zuPy(linie[1][1])}
              stroke="var(--color-yellow)"
              strokeWidth="3"
            />
          )}
          {daten.map((p) => {
            const y = ausgabe(p);
            return (
              <g key={`${p.x1}${p.x2}`}>
                <circle
                  cx={zuPx(p.x1)}
                  cy={zuPy(p.x2)}
                  r="12"
                  fill={p.t === 1 ? "var(--color-aqua)" : "var(--color-purple)"}
                  stroke={y === p.t ? "var(--color-bg)" : "var(--color-red)"}
                  strokeWidth="3"
                />
                <text
                  x={zuPx(p.x1)}
                  y={zuPy(p.x2) - 20}
                  textAnchor="middle"
                  fontSize="13"
                  fill="var(--color-gray-light)"
                >
                  ({p.x1}, {p.x2}) → {p.t}
                </text>
              </g>
            );
          })}
          <text
            x={W - 20}
            y={zuPy(0) + 20}
            textAnchor="end"
            fontSize="14"
            fill="var(--color-gray-light)"
          >
            x₁
          </text>
          <text
            x={zuPx(0) - 14}
            y="22"
            textAnchor="end"
            fontSize="14"
            fill="var(--color-gray-light)"
          >
            x₂
          </text>
        </svg>

        <div className={styles.stats}>
          <table className={styles.tabelle}>
            <thead>
              <tr>
                <th>
                  <Tex>{"x_1"}</Tex>
                </th>
                <th>
                  <Tex>{"x_2"}</Tex>
                </th>
                <th>
                  <Tex>z</Tex>
                </th>
                <th>
                  <Tex>{"\\hat{y}"}</Tex>
                </th>
                <th>
                  <Tex>y</Tex>
                </th>
              </tr>
            </thead>
            <tbody>
              {daten.map((p) => {
                const z = w1 * p.x1 + w2 * p.x2 + b;
                const y = z >= 0 ? 1 : 0;
                return (
                  <tr
                    key={`z${p.x1}${p.x2}`}
                    className={y === p.t ? styles.zeileOk : styles.zeileFalsch}
                  >
                    <td>{p.x1}</td>
                    <td>{p.x2}</td>
                    <td>{z.toFixed(2)}</td>
                    <td>{y}</td>
                    <td>{p.t}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className={styles.statRow}>
            <span>falsch</span>
            <span className={styles.statValue}>
              {falsch} / {daten.length}
            </span>
          </div>
          <div className={styles.statRow}>
            <span>Lernschritte</span>
            <span className={styles.statValue}>{schritte}</span>
          </div>

          <div className={styles.rechnung}>
            {letzter ? (
              <>
                <div>
                  Korrigiert mit Beispiel ({letzter.x1}, {letzter.x2}): Ausgabe{" "}
                  ŷ = {letzter.y}, richtig wäre y = {letzter.t}
                </div>
                <div>
                  Δw₁ = {lr.toFixed(2)} · {letzter.fehler} · {letzter.x1} ={" "}
                  {(lr * letzter.fehler * letzter.x1).toFixed(2)}
                </div>
                <div>
                  Δw₂ = {lr.toFixed(2)} · {letzter.fehler} · {letzter.x2} ={" "}
                  {(lr * letzter.fehler * letzter.x2).toFixed(2)}
                </div>
                <div>Δb = {(lr * letzter.fehler).toFixed(2)}</div>
              </>
            ) : (
              <div className={falsch === 0 ? styles.ok : styles.warn}>
                {falsch === 0
                  ? "Alle vier Beispiele richtig — fertig gelernt."
                  : "Noch kein Lernschritt gemacht."}
              </div>
            )}
          </div>

          <div className={styles.formel}>
            <Tex>{"w_i \\leftarrow w_i + \\eta\\,(y - \\hat{y})\\,x_i"}</Tex>
          </div>
          {aufgabe === "xor" && (
            <p className={`${styles.note} ${styles.warn}`}>
              XOR lässt sich nicht mit einer einzigen Geraden trennen. Das
              Perzeptron dreht die Linie endlos weiter und findet nie eine
              Lösung.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
