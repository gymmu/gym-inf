import { Math as Tex } from "@components/Katex.jsx";
import { useCallback, useEffect, useState } from "react";
import styles from "./neural.module.css";

const W = 500;
const H = 320;
const PAD = 44;
const WMIN = -4;
const WMAX = 6;
const LMAX = 0.7;

/** Vier Beispiele der logischen ODER-Verknüpfung. */
const DATEN = [
  { x1: 0, x2: 0, t: 0 },
  { x1: 0, x2: 1, t: 1 },
  { x1: 1, x2: 0, t: 1 },
  { x1: 1, x2: 1, t: 1 },
];

const sigmoid = (z) => 1 / (1 + Math.exp(-z));

const px = (w) => PAD + ((w - WMIN) / (WMAX - WMIN)) * (W - 2 * PAD);
const py = (l) => H - PAD - (Math.min(l, LMAX) / LMAX) * (H - 2 * PAD);

/** Mittlerer quadratischer Fehler über alle vier Beispiele. */
function loss(w1, w2, b) {
  let s = 0;
  for (const d of DATEN) {
    const a = sigmoid(w1 * d.x1 + w2 * d.x2 + b);
    s += (a - d.t) ** 2;
  }
  return s / DATEN.length;
}

/** Ableitung des Loss nach w1 — zusammengesetzt mit der Kettenregel. */
function ableitung(w1, w2, b) {
  let s = 0;
  for (const d of DATEN) {
    const a = sigmoid(w1 * d.x1 + w2 * d.x2 + b);
    s += 2 * (a - d.t) * a * (1 - a) * d.x1;
  }
  return s / DATEN.length;
}

/**
 * Der Loss als Funktion eines einzelnen Gewichts.
 *
 * Zeigt die Idee hinter Backpropagation, bevor die Kettenregel kommt:
 * Der Fehler ist eine Funktion der Gewichte, ihre Ableitung ist die
 * Steigung, und wir gehen bergab.
 */
export default function NeuronLossCurve({
  title = "Der Fehler als Funktion eines Gewichts",
}) {
  const [w1, setW1] = useState(-2.5);
  const [w2, setW2] = useState(1.2);
  const [b, setB] = useState(-0.6);
  const [lr, setLr] = useState(4);
  const [pfad, setPfad] = useState([-2.5]);
  const [laeuft, setLaeuft] = useState(false);

  const L = loss(w1, w2, b);
  const g = ableitung(w1, w2, b);

  const schritt = useCallback(() => {
    setW1((alt) => {
      const neu = Math.min(
        WMAX,
        Math.max(WMIN, alt - lr * ableitung(alt, w2, b)),
      );
      setPfad((p) => [...p.slice(-40), neu]);
      return neu;
    });
  }, [lr, w2, b]);

  useEffect(() => {
    if (!laeuft) return undefined;
    const id = setInterval(schritt, 220);
    return () => clearInterval(id);
  }, [laeuft, schritt]);

  const kurve = [];
  for (let i = 0; i <= 160; i++) {
    const w = WMIN + ((WMAX - WMIN) * i) / 160;
    kurve.push(`${px(w)},${py(loss(w, w2, b))}`);
  }

  // Tangente: L(w) ≈ L(w1) + g·(w − w1)
  const dw = 1.1;
  const tangente = [
    [w1 - dw, L - dw * g],
    [w1 + dw, L + dw * g],
  ];

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        Alle vier ODER-Beispiele zusammen ergeben einen Gesamtfehler. Hält man{" "}
        <Tex>{"w_2"}</Tex> und <Tex>b</Tex> fest und verändert nur{" "}
        <Tex>{"w_1"}</Tex>, so wird daraus eine ganz normale Funktion{" "}
        <Tex>{"L(w_1)"}</Tex> — mit einer Kurve, einer Steigung und einem
        Tiefpunkt.
      </p>

      <div className={styles.controls}>
        <button type="button" className={styles.button} onClick={schritt}>
          1 Schritt bergab
        </button>
        <button
          type="button"
          className={`${styles.button} ${laeuft ? styles.buttonActive : ""}`}
          onClick={() => setLaeuft((v) => !v)}
        >
          {laeuft ? "Stopp" : "Laufen lassen"}
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => {
            setLaeuft(false);
            setW1(-2.5);
            setPfad([-2.5]);
          }}
        >
          Zurücksetzen
        </button>
        <label className={styles.label}>
          Lernrate <Tex>{"\\eta"}</Tex>
          <input
            className={styles.slider}
            type="range"
            min="0.5"
            max="20"
            step="0.5"
            value={lr}
            onChange={(e) => setLr(Number(e.target.value))}
          />
          <span className={styles.wert}>{lr.toFixed(1)}</span>
        </label>
      </div>

      <div className={styles.controls}>
        <label className={styles.label}>
          <Tex>{"w_1"}</Tex>
          <input
            className={styles.slider}
            type="range"
            min={WMIN}
            max={WMAX}
            step="0.05"
            value={w1}
            onChange={(e) => {
              setLaeuft(false);
              setW1(Number(e.target.value));
              setPfad([Number(e.target.value)]);
            }}
          />
          <span className={styles.wert}>{w1.toFixed(2)}</span>
        </label>
        <label className={styles.label}>
          <Tex>{"w_2"}</Tex>
          <input
            className={styles.slider}
            type="range"
            min="-2"
            max="4"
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
            min="-3"
            max="2"
            step="0.05"
            value={b}
            onChange={(e) => setB(Number(e.target.value))}
          />
          <span className={styles.wert}>{b.toFixed(2)}</span>
        </label>
      </div>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Loss-Kurve über einem Gewicht"
        >
          <title>Loss als Funktion von w1</title>

          {/* Achsen */}
          <line
            x1={PAD}
            y1={H - PAD}
            x2={W - 12}
            y2={H - PAD}
            stroke="var(--color-gray-light)"
          />
          <line
            x1={PAD}
            y1={12}
            x2={PAD}
            y2={H - PAD}
            stroke="var(--color-gray-light)"
          />
          <text
            x={W - 12}
            y={H - PAD + 22}
            textAnchor="end"
            fontSize="14"
            fill="var(--color-gray-light)"
          >
            w₁
          </text>
          <text x={10} y={22} fontSize="14" fill="var(--color-gray-light)">
            L
          </text>

          {/* Kurve */}
          <polyline
            points={kurve.join(" ")}
            fill="none"
            stroke="var(--color-blue)"
            strokeWidth="2.5"
          />

          {/* Tangente */}
          <line
            x1={px(tangente[0][0])}
            y1={py(Math.max(tangente[0][1], 0))}
            x2={px(tangente[1][0])}
            y2={py(Math.max(tangente[1][1], 0))}
            stroke="var(--color-orange)"
            strokeWidth="2"
          />

          {/* bisheriger Weg */}
          {pfad.map((p, i) => (
            <circle
              // biome-ignore lint/suspicious/noArrayIndexKey: Schrittnummer ist die Identität
              key={`${i}-${p}`}
              cx={px(p)}
              cy={py(loss(p, w2, b))}
              r="3"
              fill="var(--color-gray-light)"
              opacity={0.25 + (0.7 * i) / Math.max(pfad.length - 1, 1)}
            />
          ))}

          {/* aktueller Punkt */}
          <circle cx={px(w1)} cy={py(L)} r="7" fill="var(--color-yellow)" />

          {/* Richtungspfeil des Schritts */}
          <line
            x1={px(w1)}
            y1={py(L) + 24}
            x2={px(Math.min(WMAX, Math.max(WMIN, w1 - lr * g)))}
            y2={py(L) + 24}
            stroke="var(--color-aqua)"
            strokeWidth="2.5"
          />
          <text
            x={px(w1)}
            y={py(L) + 44}
            textAnchor="middle"
            fontSize="13"
            fill="var(--color-aqua)"
          >
            {g > 0 ? "Steigung > 0 → nach links" : "Steigung < 0 → nach rechts"}
          </text>
        </svg>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>Loss L</span>
            <span className={styles.statValue}>{L.toFixed(4)}</span>
          </div>
          <div className={styles.statRow}>
            <span>Steigung ∂L/∂w₁</span>
            <span className={styles.statValue}>{g.toFixed(4)}</span>
          </div>
          <div className={styles.statRow}>
            <span>Schritte</span>
            <span className={styles.statValue}>{pfad.length - 1}</span>
          </div>

          <div className={styles.rechnung}>
            <div>
              w₁ ← w₁ − η · ∂L/∂w₁
              <br />
              w₁ ← {w1.toFixed(2)} − {lr.toFixed(1)}·{g.toFixed(4)} ={" "}
              {(w1 - lr * g).toFixed(2)}
            </div>
          </div>

          <div className={styles.formel}>
            <Tex>
              {"L(w_1) = \\tfrac{1}{4}\\sum_{j} \\big(a_j - t_j\\big)^2"}
            </Tex>
          </div>

          <p className={styles.note}>
            Die orange Tangente ist die Ableitung: sie sagt, in welche Richtung
            der Fehler <em>grösser</em> wird. Also gehen wir genau in die
            Gegenrichtung — ein Schritt der Länge <Tex>{"\\eta"}</Tex> mal
            Steigung. Dreh die Lernrate hoch: zu grosse Schritte springen über
            das Tal hinaus. In Wirklichkeit passiert das gleichzeitig für{" "}
            <em>alle</em> Gewichte; man kann es nur nicht mehr zeichnen. Offen
            bleibt bloss: wie bekommt man{" "}
            <Tex>{"\\partial L/\\partial w_i"}</Tex> überhaupt? Das macht die
            Kettenregel — Backpropagation.
          </p>
        </div>
      </div>
    </div>
  );
}
