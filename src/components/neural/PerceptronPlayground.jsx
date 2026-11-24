import { Math as Tex } from "@components/Katex.jsx";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./neural.module.css";
import { mulberry32 } from "./nn.js";

const W = 420;
const H = 420;
const RAND = 2.2; // Koordinatenbereich -RAND .. +RAND

/** Zwei Punktwolken, linear trennbar. */
function erzeugePunkte(seed) {
  const rng = mulberry32(seed);
  const punkte = [];
  for (let i = 0; i < 24; i++) {
    const klasse = i < 12 ? 1 : 0;
    const mx = klasse === 1 ? 0.9 : -0.9;
    const my = klasse === 1 ? 0.7 : -0.7;
    punkte.push({
      x: mx + (rng() - 0.5) * 1.6,
      y: my + (rng() - 0.5) * 1.6,
      k: klasse,
    });
  }
  return punkte;
}

const zuPx = (x) => ((x + RAND) / (2 * RAND)) * W;
const zuPy = (y) => H - ((y + RAND) / (2 * RAND)) * H;

/**
 * Ein einzelnes Perzeptron: zwei Eingänge, ein Ausgang.
 * Gewichte lassen sich von Hand schieben oder vom Lernalgorithmus anpassen.
 */
export default function PerceptronPlayground({
  title = "Ein Perzeptron: zwei Gewichte und eine Linie",
}) {
  const [punkte, setPunkte] = useState(() => erzeugePunkte(7));
  const [w1, setW1] = useState(0.8);
  const [w2, setW2] = useState(-0.9);
  const [b, setB] = useState(0.2);
  const [laeuft, setLaeuft] = useState(false);
  const [schritte, setSchritte] = useState(0);
  const idx = useRef(0);

  const ausgabe = useCallback(
    (p) => (w1 * p.x + w2 * p.y + b >= 0 ? 1 : 0),
    [w1, w2, b],
  );

  const falsch = punkte.filter((p) => ausgabe(p) !== p.k);

  /** Perzeptron-Lernregel für einen falsch klassifizierten Punkt. */
  const lernschritt = useCallback(() => {
    const lr = 0.1;
    for (let n = 0; n < punkte.length; n++) {
      const p = punkte[(idx.current + n) % punkte.length];
      const y = w1 * p.x + w2 * p.y + b >= 0 ? 1 : 0;
      if (y !== p.k) {
        const fehler = p.k - y;
        setW1((v) => v + lr * fehler * p.x);
        setW2((v) => v + lr * fehler * p.y);
        setB((v) => v + lr * fehler);
        setSchritte((s) => s + 1);
        idx.current = (idx.current + n + 1) % punkte.length;
        return true;
      }
    }
    return false;
  }, [punkte, w1, w2, b]);

  useEffect(() => {
    if (!laeuft) return undefined;
    const id = setInterval(() => {
      if (!lernschritt()) setLaeuft(false);
    }, 90);
    return () => clearInterval(id);
  }, [laeuft, lernschritt]);

  /** Trennlinie w1*x + w2*y + b = 0 */
  let linie = null;
  if (Math.abs(w2) > 1e-6) {
    linie = [
      [-RAND, (-b + w1 * RAND) / w2],
      [RAND, (-b - w1 * RAND) / w2],
    ];
  } else if (Math.abs(w1) > 1e-6) {
    linie = [
      [-b / w1, -RAND],
      [-b / w1, RAND],
    ];
  }

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        Gewichte schieben oder das Perzeptron selbst lernen lassen.
      </p>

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
          <Tex>{"b"}</Tex>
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
        <button
          type="button"
          className={styles.button}
          onClick={() => {
            setW1(0.8);
            setW2(-0.9);
            setB(0.2);
            setSchritte(0);
            setLaeuft(false);
          }}
        >
          Zurücksetzen
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => {
            setPunkte(erzeugePunkte(Math.floor(Math.random() * 9999)));
            setSchritte(0);
            setLaeuft(false);
          }}
        >
          Neue Daten
        </button>
      </div>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Punkte und Trennlinie des Perzeptrons"
        >
          <title>Perzeptron: Trennlinie im Merkmalsraum</title>
          {/* Halbebenen */}
          {linie && (
            <>
              <line
                x1={zuPx(linie[0][0])}
                y1={zuPy(linie[0][1])}
                x2={zuPx(linie[1][0])}
                y2={zuPy(linie[1][1])}
                stroke="var(--color-yellow)"
                strokeWidth="3"
              />
              <line
                x1={W / 2}
                y1={H / 2}
                x2={W / 2 + (w1 / Math.hypot(w1, w2 || 1)) * 55}
                y2={H / 2 - (w2 / Math.hypot(w1, w2 || 1)) * 55}
                stroke="var(--color-orange)"
                strokeWidth="2"
                strokeDasharray="4 3"
              />
            </>
          )}
          {/* Achsen */}
          <line
            x1="0"
            y1={H / 2}
            x2={W}
            y2={H / 2}
            stroke="var(--color-bg-lighter)"
          />
          <line
            x1={W / 2}
            y1="0"
            x2={W / 2}
            y2={H}
            stroke="var(--color-bg-lighter)"
          />
          {punkte.map((p) => {
            const richtig = ausgabe(p) === p.k;
            return (
              <circle
                key={`${p.x}-${p.y}`}
                cx={zuPx(p.x)}
                cy={zuPy(p.y)}
                r="7"
                fill={p.k === 1 ? "var(--color-aqua)" : "var(--color-purple)"}
                stroke={richtig ? "none" : "var(--color-red)"}
                strokeWidth="3"
              />
            );
          })}
        </svg>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>falsch</span>
            <span className={styles.statValue}>
              {falsch.length} / {punkte.length}
            </span>
          </div>
          <div className={styles.statRow}>
            <span>Lernschritte</span>
            <span className={styles.statValue}>{schritte}</span>
          </div>
          <div className={styles.formel}>
            <Tex>{"y = 1 \\iff w_1 x_1 + w_2 x_2 + b \\ge 0"}</Tex>
          </div>
          <div className={styles.formel}>
            <Tex>{"w_i \\leftarrow w_i + \\eta\\,(t - y)\\,x_i"}</Tex>
          </div>
          <p className={styles.note}>
            Rot umrandet = falsch einsortiert. Die gestrichelte Linie ist der
            Gewichtsvektor; er steht immer senkrecht auf der Trennlinie.
          </p>
        </div>
      </div>
    </div>
  );
}
