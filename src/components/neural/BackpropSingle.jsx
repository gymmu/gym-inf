import { Math as Tex } from "@components/Katex.jsx";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./neural.module.css";

const VB_W = 860;
const VB_H = 330;

const DATEN = [
  { x1: 0, x2: 0, t: 0 },
  { x1: 0, x2: 1, t: 1 },
  { x1: 1, x2: 0, t: 1 },
  { x1: 1, x2: 1, t: 1 },
];

const PHASEN = [
  "1 · Vorwärts rechnen",
  "2 · Fehler messen",
  "3 · Rückwärts ableiten",
  "4 · Gewichte anpassen",
];

const sigmoid = (z) => 1 / (1 + Math.exp(-z));

/**
 * Backpropagation an einem einzigen Neuron.
 *
 * Vorwärts: z → a → Loss. Rückwärts: Kettenregel, ein Faktor nach dem
 * anderen. Alle Zwischenwerte sind sichtbar.
 */
export default function BackpropSingle({
  title = "Backpropagation an einem einzelnen Neuron",
}) {
  const [w1, setW1] = useState(0.5);
  const [w2, setW2] = useState(-0.8);
  const [b, setB] = useState(0.1);
  const [lr, setLr] = useState(1.5);
  const [i, setI] = useState(1);
  const [phase, setPhase] = useState(0);
  const [verlauf, setVerlauf] = useState([]);
  const [laeuft, setLaeuft] = useState(false);
  const zaehler = useRef(0);

  const p = DATEN[i];
  const z = w1 * p.x1 + w2 * p.x2 + b;
  const a = sigmoid(z);
  const L = (a - p.t) ** 2;

  const dL_da = 2 * (a - p.t);
  const da_dz = a * (1 - a);
  const delta = dL_da * da_dz; // dL/dz
  const gW1 = delta * p.x1;
  const gW2 = delta * p.x2;
  const gB = delta;

  const gesamtLoss =
    DATEN.reduce((s, d) => {
      const o = sigmoid(w1 * d.x1 + w2 * d.x2 + b);
      return s + (o - d.t) ** 2;
    }, 0) / DATEN.length;

  const anwenden = useCallback(() => {
    setW1((v) => v - lr * gW1);
    setW2((v) => v - lr * gW2);
    setB((v) => v - lr * gB);
    setVerlauf((v) => [...v.slice(-79), gesamtLoss]);
  }, [lr, gW1, gW2, gB, gesamtLoss]);

  const weiter = useCallback(() => {
    if (phase < 3) {
      setPhase(phase + 1);
      return;
    }
    anwenden();
    setI((k) => (k + 1) % DATEN.length);
    setPhase(0);
  }, [phase, anwenden]);

  useEffect(() => {
    if (!laeuft) return undefined;
    const id = setInterval(() => {
      zaehler.current = (zaehler.current + 1) % DATEN.length;
      setI(zaehler.current);
      setPhase(3);
      anwenden();
    }, 70);
    return () => clearInterval(id);
  }, [laeuft, anwenden]);

  const rueck = phase >= 2;

  // Geometrie der Kette
  const xIn = 70;
  const xZ = 300;
  const xA = 500;
  const xL = 700;
  const yM = 150;

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        Statt «richtig / falsch» rechnet das Neuron jetzt mit Sigmoid einen
        weichen Wert. Dadurch kann man ableiten, wie stark jedes Gewicht am
        Fehler schuld ist.
      </p>

      <div className={styles.controls}>
        {DATEN.map((d, k) => (
          <button
            key={`${d.x1}${d.x2}`}
            type="button"
            className={`${styles.button} ${i === k ? styles.buttonActive : ""}`}
            onClick={() => {
              setI(k);
              setPhase(0);
            }}
          >
            ({d.x1}, {d.x2}) → {d.t}
          </button>
        ))}
      </div>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.button}
          onClick={weiter}
          disabled={laeuft}
        >
          {phase < 3 ? "Nächster Schritt" : "Gewichte anpassen"}
        </button>
        <button
          type="button"
          className={`${styles.button} ${laeuft ? styles.buttonActive : ""}`}
          onClick={() => setLaeuft((v) => !v)}
        >
          {laeuft ? "Stopp" : "Schnell trainieren"}
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => {
            setLaeuft(false);
            setW1(0.5);
            setW2(-0.8);
            setB(0.1);
            setPhase(0);
            setVerlauf([]);
          }}
        >
          Zurücksetzen
        </button>
        <label className={styles.label}>
          Lernrate <Tex>\eta</Tex>
          <input
            className={styles.slider}
            type="range"
            min="0.1"
            max="4"
            step="0.1"
            value={lr}
            onChange={(e) => setLr(Number(e.target.value))}
          />
          <span className={styles.wert}>{lr.toFixed(1)}</span>
        </label>
      </div>

      <div className={styles.phasen}>
        {PHASEN.map((name, k) => (
          <span
            key={name}
            className={`${styles.phase} ${k === phase ? styles.phaseAktiv : ""}`}
          >
            {name}
          </span>
        ))}
      </div>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          role="img"
          aria-label="Vorwärts- und Rückwärtsrechnung an einem Neuron"
        >
          <title>Kettenregel am einzelnen Neuron</title>

          {/* Eingänge */}
          {[
            { v: p.x1, y: yM - 60, name: "x₁", w: w1, g: gW1 },
            { v: p.x2, y: yM + 60, name: "x₂", w: w2, g: gW2 },
          ].map((e) => (
            <g key={e.name}>
              <circle
                cx={xIn}
                cy={e.y}
                r="24"
                fill="var(--color-bg-light)"
                stroke="var(--color-blue)"
                strokeWidth="2"
              />
              <text
                x={xIn}
                y={e.y + 6}
                textAnchor="middle"
                fontSize="16"
                fill="var(--color-fg)"
              >
                {e.v}
              </text>
              <text
                x={xIn - 40}
                y={e.y + 6}
                textAnchor="middle"
                fontSize="15"
                fill="var(--color-gray-light)"
              >
                {e.name}
              </text>
              <line
                x1={xIn + 24}
                y1={e.y}
                x2={xZ - 32}
                y2={yM}
                stroke="var(--color-aqua)"
                strokeWidth="2"
              />
              <text
                x={(xIn + xZ) / 2}
                y={(e.y + yM) / 2 - 8}
                textAnchor="middle"
                fontSize="14"
                fill="var(--color-yellow)"
              >
                {e.w.toFixed(2)}
              </text>
              {rueck && (
                <text
                  x={(xIn + xZ) / 2}
                  y={(e.y + yM) / 2 + 14}
                  textAnchor="middle"
                  fontSize="14"
                  fill="var(--color-orange)"
                >
                  ∂L/∂w = {e.g.toFixed(3)}
                </text>
              )}
            </g>
          ))}

          {/* z */}
          <circle
            cx={xZ}
            cy={yM}
            r="32"
            fill="var(--color-bg-light)"
            stroke="var(--color-fg)"
            strokeWidth="2"
          />
          <text
            x={xZ}
            y={yM + 7}
            textAnchor="middle"
            fontSize="18"
            fill="var(--color-fg)"
          >
            z
          </text>
          <text
            x={xZ}
            y={yM - 46}
            textAnchor="middle"
            fontSize="15"
            fill="var(--color-gray-light)"
          >
            {z.toFixed(3)}
          </text>

          {/* z → a */}
          <line
            x1={xZ + 32}
            y1={yM}
            x2={xA - 32}
            y2={yM}
            stroke="var(--color-fg)"
            strokeWidth="2"
          />
          <text
            x={(xZ + xA) / 2}
            y={yM - 14}
            textAnchor="middle"
            fontSize="14"
            fill="var(--color-purple)"
          >
            σ
          </text>
          {rueck && (
            <text
              x={(xZ + xA) / 2}
              y={yM + 26}
              textAnchor="middle"
              fontSize="14"
              fill="var(--color-orange)"
            >
              a(1−a) = {da_dz.toFixed(3)}
            </text>
          )}

          {/* a */}
          <circle
            cx={xA}
            cy={yM}
            r="32"
            fill="var(--color-bg-light)"
            stroke={a >= 0.5 ? "var(--color-aqua)" : "var(--color-gray-light)"}
            strokeWidth="3"
          />
          <text
            x={xA}
            y={yM + 7}
            textAnchor="middle"
            fontSize="17"
            fill="var(--color-fg)"
          >
            {a.toFixed(2)}
          </text>
          <text
            x={xA}
            y={yM - 46}
            textAnchor="middle"
            fontSize="15"
            fill="var(--color-gray-light)"
          >
            Ausgabe a
          </text>

          {/* a → L */}
          <line
            x1={xA + 32}
            y1={yM}
            x2={xL - 34}
            y2={yM}
            stroke="var(--color-fg)"
            strokeWidth="2"
          />
          {rueck && (
            <text
              x={(xA + xL) / 2}
              y={yM + 26}
              textAnchor="middle"
              fontSize="14"
              fill="var(--color-orange)"
            >
              2(a−t) = {dL_da.toFixed(3)}
            </text>
          )}

          {/* Loss */}
          <rect
            x={xL - 34}
            y={yM - 32}
            width="110"
            height="64"
            rx="8"
            fill="var(--color-bg-light)"
            stroke={phase >= 1 ? "var(--color-red)" : "var(--color-bg-lighter)"}
            strokeWidth="2"
          />
          <text
            x={xL + 21}
            y={yM - 6}
            textAnchor="middle"
            fontSize="14"
            fill="var(--color-gray-light)"
          >
            Loss (a − t)²
          </text>
          <text
            x={xL + 21}
            y={yM + 20}
            textAnchor="middle"
            fontSize="18"
            fill={phase >= 1 ? "var(--color-red)" : "var(--color-gray-light)"}
          >
            {phase >= 1 ? L.toFixed(4) : "?"}
          </text>
          <text
            x={xL + 21}
            y={yM - 46}
            textAnchor="middle"
            fontSize="15"
            fill="var(--color-gray-light)"
          >
            Ziel t = {p.t}
          </text>

          {/* Rückwärtspfeil */}
          {rueck && (
            <>
              <line
                x1={xL}
                y1={VB_H - 40}
                x2={xIn + 20}
                y2={VB_H - 40}
                stroke="var(--color-orange)"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
              <polygon
                points={`${xIn + 20},${VB_H - 40} ${xIn + 34},${VB_H - 46} ${xIn + 34},${VB_H - 34}`}
                fill="var(--color-orange)"
              />
              <text
                x={xL - 40}
                y={VB_H - 50}
                textAnchor="end"
                fontSize="14"
                fill="var(--color-orange)"
              >
                Fehler rückwärts durch die Kette
              </text>
            </>
          )}
        </svg>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>Loss (dieses Beispiel)</span>
            <span className={styles.statValue}>
              {phase >= 1 ? L.toFixed(4) : "—"}
            </span>
          </div>
          <div className={styles.statRow}>
            <span>Loss (alle 4)</span>
            <span className={styles.statValue}>{gesamtLoss.toFixed(4)}</span>
          </div>
          <div className={styles.statRow}>
            <span>Gewichte</span>
            <span className={styles.statValue}>
              {w1.toFixed(2)} / {w2.toFixed(2)} / {b.toFixed(2)}
            </span>
          </div>

          <svg
            viewBox="0 0 200 48"
            className={styles.canvas}
            role="img"
            aria-label="Verlauf des Loss"
          >
            <title>Loss-Verlauf</title>
            <polyline
              fill="none"
              stroke="var(--color-yellow)"
              strokeWidth="2"
              points={verlauf
                .map(
                  (l, k) =>
                    `${(k / 79) * 200},${46 - (l / Math.max(...verlauf, 0.01)) * 42}`,
                )
                .join(" ")}
            />
          </svg>

          <div className={styles.rechnung}>
            {phase === 0 && (
              <>
                <div>
                  z = {w1.toFixed(2)}·{p.x1} + {w2.toFixed(2)}·{p.x2} +{" "}
                  {b.toFixed(2)} = {z.toFixed(3)}
                </div>
                <div>
                  a = σ(z) = {a.toFixed(3)} (Ziel t = {p.t})
                </div>
              </>
            )}
            {phase === 1 && (
              <>
                <div>
                  L = (a − t)² = ({a.toFixed(3)} − {p.t})² = {L.toFixed(4)}
                </div>
                <div>Je grösser L, desto falscher liegt das Neuron.</div>
              </>
            )}
            {phase === 2 && (
              <>
                <div>∂L/∂a = 2(a − t) = {dL_da.toFixed(3)}</div>
                <div>∂a/∂z = a(1 − a) = {da_dz.toFixed(3)}</div>
                <div>
                  δ = ∂L/∂z = {dL_da.toFixed(3)} · {da_dz.toFixed(3)} ={" "}
                  {delta.toFixed(3)}
                </div>
                <div>
                  ∂L/∂w₁ = δ·x₁ = {gW1.toFixed(3)} ; ∂L/∂w₂ = δ·x₂ ={" "}
                  {gW2.toFixed(3)} ; ∂L/∂b = {gB.toFixed(3)}
                </div>
              </>
            )}
            {phase === 3 && (
              <>
                <div>
                  w₁ ← {w1.toFixed(3)} − {lr.toFixed(1)}·{gW1.toFixed(3)} ={" "}
                  {(w1 - lr * gW1).toFixed(3)}
                </div>
                <div>
                  w₂ ← {w2.toFixed(3)} − {lr.toFixed(1)}·{gW2.toFixed(3)} ={" "}
                  {(w2 - lr * gW2).toFixed(3)}
                </div>
                <div>
                  b ← {b.toFixed(3)} − {lr.toFixed(1)}·{gB.toFixed(3)} ={" "}
                  {(b - lr * gB).toFixed(3)}
                </div>
              </>
            )}
          </div>

          <div className={styles.formel}>
            <Tex>
              {
                "\\frac{\\partial L}{\\partial w_i} = \\underbrace{2(a-t)}_{\\partial L/\\partial a}\\cdot \\underbrace{a(1-a)}_{\\partial a/\\partial z}\\cdot \\underbrace{x_i}_{\\partial z/\\partial w_i}"
              }
            </Tex>
          </div>
          <p className={styles.note}>
            Genau diese Kette wird in einem grossen Netz nur noch Schicht für
            Schicht fortgesetzt — das ist Backpropagation.
          </p>
        </div>
      </div>
    </div>
  );
}
