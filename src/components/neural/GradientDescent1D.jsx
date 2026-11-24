import { Math as Tex } from "@components/Katex.jsx";
import { useCallback, useEffect, useState } from "react";
import styles from "./neural.module.css";

const W = 480;
const H = 300;
const XMIN = -3;
const XMAX = 3;

const FUNKTIONEN = {
  glatt: {
    label: "glatt",
    f: (w) => 0.5 * w * w + 0.4,
    df: (w) => w,
  },
  wellig: {
    label: "wellig",
    f: (w) => 0.35 * w * w + Math.sin(2.5 * w) * 0.7 + 1.2,
    df: (w) => 0.7 * w + 2.5 * Math.cos(2.5 * w) * 0.7,
  },
};

const YMAX = 5;
const zuPx = (x) => ((x - XMIN) / (XMAX - XMIN)) * W;
const zuPy = (y) => H - (y / YMAX) * H;

/**
 * Gradient Descent an einem einzigen Gewicht:
 * w ← w − η · f'(w)
 */
export default function GradientDescent1D({
  title = "Gradient Descent: bergab, Schritt für Schritt",
}) {
  const [art, setArt] = useState("glatt");
  const [lr, setLr] = useState(0.3);
  const [w, setW] = useState(2.4);
  const [pfad, setPfad] = useState([2.4]);
  const [laeuft, setLaeuft] = useState(false);

  const { f, df } = FUNKTIONEN[art];

  const schritt = useCallback(() => {
    setW((alt) => {
      const neu = Math.min(XMAX, Math.max(XMIN, alt - lr * df(alt)));
      setPfad((p) => [...p.slice(-60), neu]);
      return neu;
    });
  }, [lr, df]);

  useEffect(() => {
    if (!laeuft) return undefined;
    const id = setInterval(schritt, 250);
    return () => clearInterval(id);
  }, [laeuft, schritt]);

  const reset = (start = 2.4) => {
    setW(start);
    setPfad([start]);
    setLaeuft(false);
  };

  const kurve = [];
  for (let i = 0; i <= 200; i++) {
    const x = XMIN + ((XMAX - XMIN) * i) / 200;
    kurve.push(`${zuPx(x)},${zuPy(f(x))}`);
  }

  const steigung = df(w);
  // Tangente
  const t1 = { x: w - 0.6, y: f(w) - 0.6 * steigung };
  const t2 = { x: w + 0.6, y: f(w) + 0.6 * steigung };

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        Die Ableitung sagt, wo es bergauf geht — also laufen wir in die
        Gegenrichtung.
      </p>

      <div className={styles.controls}>
        {Object.entries(FUNKTIONEN).map(([key, v]) => (
          <button
            key={key}
            type="button"
            className={`${styles.button} ${art === key ? styles.buttonActive : ""}`}
            onClick={() => {
              setArt(key);
              reset();
            }}
          >
            {v.label}
          </button>
        ))}
        <label className={styles.label}>
          Lernrate <Tex>{"\\eta"}</Tex>
          <input
            className={styles.slider}
            type="range"
            min="0.01"
            max="1.2"
            step="0.01"
            value={lr}
            onChange={(e) => setLr(Number(e.target.value))}
          />
          <span className={styles.wert}>{lr.toFixed(2)}</span>
        </label>
        <label className={styles.label}>
          Start
          <input
            className={styles.slider}
            type="range"
            min={XMIN}
            max={XMAX}
            step="0.1"
            value={pfad[0]}
            onChange={(e) => reset(Number(e.target.value))}
          />
          <span className={styles.wert}>{pfad[0].toFixed(1)}</span>
        </label>
      </div>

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
        <button
          type="button"
          className={styles.button}
          onClick={() => reset(pfad[0])}
        >
          Zurücksetzen
        </button>
      </div>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Funktion und Abstieg"
        >
          <title>Gradient Descent an einer Funktion</title>
          <line
            x1="0"
            y1={zuPy(0)}
            x2={W}
            y2={zuPy(0)}
            stroke="var(--color-bg-lighter)"
          />
          <polyline
            points={kurve.join(" ")}
            fill="none"
            stroke="var(--color-blue)"
            strokeWidth="2.5"
          />
          {/* Tangente */}
          <line
            x1={zuPx(t1.x)}
            y1={zuPy(t1.y)}
            x2={zuPx(t2.x)}
            y2={zuPy(t2.y)}
            stroke="var(--color-orange)"
            strokeWidth="2"
          />
          {/* Pfad */}
          {pfad.map((p, i) => (
            <circle
              // biome-ignore lint/suspicious/noArrayIndexKey: Schrittnummer ist die Identität
              key={`${i}-${p}`}
              cx={zuPx(p)}
              cy={zuPy(f(p))}
              r="3"
              fill="var(--color-gray-light)"
              opacity={0.3 + (0.7 * i) / Math.max(pfad.length - 1, 1)}
            />
          ))}
          <circle
            cx={zuPx(w)}
            cy={zuPy(f(w))}
            r="7"
            fill="var(--color-yellow)"
          />
        </svg>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>
              <Tex>{"w"}</Tex>
            </span>
            <span className={styles.statValue}>{w.toFixed(3)}</span>
          </div>
          <div className={styles.statRow}>
            <span>
              <Tex>{"f(w)"}</Tex>
            </span>
            <span className={styles.statValue}>{f(w).toFixed(3)}</span>
          </div>
          <div className={styles.statRow}>
            <span>
              <Tex>{"f'(w)"}</Tex>
            </span>
            <span className={styles.statValue}>{steigung.toFixed(3)}</span>
          </div>
          <div className={styles.statRow}>
            <span>Schritte</span>
            <span className={styles.statValue}>{pfad.length - 1}</span>
          </div>
          <div className={styles.formel}>
            <Tex>{"w \\leftarrow w - \\eta \\cdot f'(w)"}</Tex>
          </div>
          <p className={styles.note}>
            <Tex>{`${w.toFixed(2)} - ${lr.toFixed(2)} \\cdot ${steigung.toFixed(2)} = ${(w - lr * steigung).toFixed(2)}`}</Tex>
          </p>
          <p className={styles.note}>
            Grosses <Tex>{"\\eta"}</Tex> → Springen über das Minimum hinaus.
            Kleines <Tex>{"\\eta"}</Tex> → sicher, aber langsam. «Wellig» zeigt
            lokale Minima.
          </p>
        </div>
      </div>
    </div>
  );
}
