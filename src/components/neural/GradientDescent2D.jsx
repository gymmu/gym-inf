import { Math as Tex } from "@components/Katex.jsx";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./neural.module.css";
import { mulberry32 } from "./nn.js";

const S = 340; // Kantenlänge beider Darstellungen
const RASTER = 40;
const WMIN = -1;
const WMAX = 3;
const BMIN = -2;
const BMAX = 2;

function erzeugePunkte() {
  const rng = mulberry32(21);
  const punkte = [];
  for (let i = 0; i < 25; i++) {
    const x = (rng() - 0.5) * 4;
    punkte.push({ x, y: 1.3 * x + 0.4 + (rng() - 0.5) * 1.2 });
  }
  return punkte;
}

const PUNKTE = erzeugePunkte();

function mse(w, b, punkte) {
  let s = 0;
  for (const p of punkte) s += (w * p.x + b - p.y) ** 2;
  return s / punkte.length;
}

function gradient(w, b, punkte) {
  let gw = 0;
  let gb = 0;
  for (const p of punkte) {
    const fehler = w * p.x + b - p.y;
    gw += 2 * fehler * p.x;
    gb += 2 * fehler;
  }
  return [gw / punkte.length, gb / punkte.length];
}

const wPx = (w) => ((w - WMIN) / (WMAX - WMIN)) * S;
const bPy = (b) => S - ((b - BMIN) / (BMAX - BMIN)) * S;
const xPx = (x) => ((x + 2.6) / 5.2) * S;
const yPy = (y) => S - ((y + 4) / 8) * S;

/**
 * Regression mit Gradient Descent: Loss-Landschaft links, Modell rechts.
 */
export default function GradientDescent2D({
  title = "Regression: der Weg durch die Loss-Landschaft",
}) {
  const [w, setW] = useState(-0.6);
  const [b, setB] = useState(1.6);
  const [lr, setLr] = useState(0.05);
  const [stochastisch, setStochastisch] = useState(false);
  const [pfad, setPfad] = useState([[-0.6, 1.6]]);
  const [laeuft, setLaeuft] = useState(false);
  const rng = useRef(mulberry32(5));

  const schritt = useCallback(() => {
    const menge = stochastisch
      ? [PUNKTE[Math.floor(rng.current() * PUNKTE.length)]]
      : PUNKTE;
    setPfad((p) => {
      const [aw, ab] = p[p.length - 1];
      const [gw, gb] = gradient(aw, ab, menge);
      const nw = Math.min(WMAX, Math.max(WMIN, aw - lr * gw));
      const nb = Math.min(BMAX, Math.max(BMIN, ab - lr * gb));
      setW(nw);
      setB(nb);
      return [...p.slice(-200), [nw, nb]];
    });
  }, [lr, stochastisch]);

  useEffect(() => {
    if (!laeuft) return undefined;
    const id = setInterval(schritt, 120);
    return () => clearInterval(id);
  }, [laeuft, schritt]);

  const reset = () => {
    setW(-0.6);
    setB(1.6);
    setPfad([[-0.6, 1.6]]);
    setLaeuft(false);
    rng.current = mulberry32(5);
  };

  // Loss-Landschaft als Rasterbild
  const zellen = [];
  const schrittW = S / RASTER;
  let maxL = 0;
  const werte = [];
  for (let i = 0; i < RASTER; i++) {
    for (let j = 0; j < RASTER; j++) {
      const ww = WMIN + ((i + 0.5) / RASTER) * (WMAX - WMIN);
      const bb = BMAX - ((j + 0.5) / RASTER) * (BMAX - BMIN);
      const l = mse(ww, bb, PUNKTE);
      werte.push(l);
      if (l > maxL) maxL = l;
    }
  }
  werte.forEach((l, k) => {
    const i = Math.floor(k / RASTER);
    const j = k % RASTER;
    const t = Math.sqrt(l / maxL);
    zellen.push(
      <rect
        // biome-ignore lint/suspicious/noArrayIndexKey: feste Rasterposition
        key={`z${k}`}
        x={i * schrittW}
        y={j * schrittW}
        width={schrittW + 0.5}
        height={schrittW + 0.5}
        fill="var(--color-red)"
        opacity={0.08 + t * 0.55}
      />,
    );
  });

  const [gw, gb] = gradient(w, b, PUNKTE);

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        Links die zwei Gewichte <Tex>{"(w, b)"}</Tex>, dunkel = kleiner Loss.
        Rechts dieselbe Sache als Gerade durch die Daten.
      </p>

      <div className={styles.controls}>
        <button type="button" className={styles.button} onClick={schritt}>
          1 Schritt
        </button>
        <button
          type="button"
          className={`${styles.button} ${laeuft ? styles.buttonActive : ""}`}
          onClick={() => setLaeuft((v) => !v)}
        >
          {laeuft ? "Stopp" : "Laufen"}
        </button>
        <button type="button" className={styles.button} onClick={reset}>
          Zurücksetzen
        </button>
        <button
          type="button"
          className={`${styles.button} ${stochastisch ? styles.buttonActive : ""}`}
          onClick={() => setStochastisch((v) => !v)}
        >
          {stochastisch ? "1 Punkt (SGD)" : "alle Punkte"}
        </button>
        <label className={styles.label}>
          <Tex>{"\\eta"}</Tex>
          <input
            className={styles.slider}
            type="range"
            min="0.005"
            max="0.3"
            step="0.005"
            value={lr}
            onChange={(e) => setLr(Number(e.target.value))}
          />
          <span className={styles.wert}>{lr.toFixed(3)}</span>
        </label>
      </div>

      <div className={styles.layoutGleich}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${S} ${S}`}
          role="img"
          aria-label="Loss-Landschaft"
        >
          <title>Loss-Landschaft über w und b</title>
          {zellen}
          <polyline
            points={pfad.map(([pw, pb]) => `${wPx(pw)},${bPy(pb)}`).join(" ")}
            fill="none"
            stroke="var(--color-yellow)"
            strokeWidth="2"
          />
          <circle cx={wPx(w)} cy={bPy(b)} r="6" fill="var(--color-yellow)" />
          <text x="8" y={S - 8} fill="var(--color-gray-light)" fontSize="12">
            w →
          </text>
          <text x="8" y="18" fill="var(--color-gray-light)" fontSize="12">
            ↑ b
          </text>
        </svg>

        <svg
          className={styles.canvas}
          viewBox={`0 0 ${S} ${S}`}
          role="img"
          aria-label="Daten und Gerade"
        >
          <title>Daten und aktuelle Gerade</title>
          <line
            x1="0"
            y1={yPy(0)}
            x2={S}
            y2={yPy(0)}
            stroke="var(--color-bg-lighter)"
          />
          <line
            x1={xPx(0)}
            y1="0"
            x2={xPx(0)}
            y2={S}
            stroke="var(--color-bg-lighter)"
          />
          {PUNKTE.map((p) => (
            <g key={`p${p.x}`}>
              <line
                x1={xPx(p.x)}
                y1={yPy(p.y)}
                x2={xPx(p.x)}
                y2={yPy(w * p.x + b)}
                stroke="var(--color-red)"
                strokeWidth="1.5"
                opacity="0.6"
              />
              <circle
                cx={xPx(p.x)}
                cy={yPy(p.y)}
                r="4"
                fill="var(--color-aqua)"
              />
            </g>
          ))}
          <line
            x1={xPx(-2.6)}
            y1={yPy(w * -2.6 + b)}
            x2={xPx(2.6)}
            y2={yPy(w * 2.6 + b)}
            stroke="var(--color-yellow)"
            strokeWidth="2.5"
          />
        </svg>
      </div>

      <div className={styles.controls} style={{ marginTop: "1rem" }}>
        <span className={styles.label}>
          <Tex>{"w"}</Tex>
          <span className={styles.wert}>{w.toFixed(3)}</span>
        </span>
        <span className={styles.label}>
          <Tex>{"b"}</Tex>
          <span className={styles.wert}>{b.toFixed(3)}</span>
        </span>
        <span className={styles.label}>
          MSE
          <span className={styles.wert}>{mse(w, b, PUNKTE).toFixed(3)}</span>
        </span>
        <span className={styles.label}>
          <Tex>{"\\partial L/\\partial w"}</Tex>
          <span className={styles.wert}>{gw.toFixed(3)}</span>
        </span>
        <span className={styles.label}>
          <Tex>{"\\partial L/\\partial b"}</Tex>
          <span className={styles.wert}>{gb.toFixed(3)}</span>
        </span>
        <span className={styles.label}>
          Schritte
          <span className={styles.wert}>{pfad.length - 1}</span>
        </span>
      </div>

      <p className={styles.note}>
        <Tex>
          {
            "L = \\frac{1}{n}\\sum (wx_i + b - y_i)^2 \\qquad w \\leftarrow w - \\eta\\,\\frac{\\partial L}{\\partial w}"
          }
        </Tex>
      </p>
    </div>
  );
}
