import { Math as Tex } from "@components/Katex.jsx";
import { useState } from "react";
import styles from "./neural.module.css";

const W = 760;
const H = 360;

const NAMEN = ["x_1", "x_2", "x_3", "x_4"];

/** Sigmoid-Funktion. */
const sigmoid = (z) => 1 / (1 + Math.exp(-z));

/**
 * Das Bild eines künstlichen Neurons: Eingänge, Gewichte, Summe,
 * Aktivierungsfunktion, Ausgabe. Alle Werte lassen sich verstellen.
 */
export default function NeuronDiagram({
  title = "Ein künstliches Neuron",
  startEingaenge = 2,
}) {
  const [anzahl, setAnzahl] = useState(startEingaenge);
  const [x, setX] = useState([1, 0, 1, 0]);
  const [w, setW] = useState([0.8, -0.5, 0.4, 0.2]);
  const [b, setB] = useState(-0.3);
  const [aktivierung, setAktivierung] = useState("step");

  const setzeX = (i, v) => setX((alt) => alt.map((a, k) => (k === i ? v : a)));
  const setzeW = (i, v) => setW((alt) => alt.map((a, k) => (k === i ? v : a)));

  const teile = Array.from({ length: anzahl }, (_, i) => w[i] * x[i]);
  const z = teile.reduce((s, t) => s + t, b);
  const y = aktivierung === "step" ? (z >= 0 ? 1 : 0) : sigmoid(z);

  // Geometrie
  const xIn = 110;
  const xSum = 400;
  const xAkt = 545;
  const xOut = 690;
  const yMitte = H / 2;
  const abstand = Math.min(78, (H - 90) / anzahl);
  const yPos = (i) => yMitte - ((anzahl - 1) / 2) * abstand + i * abstand;

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        Jede Eingabe wird mit ihrem Gewicht multipliziert. Alles wird addiert,
        der Bias kommt dazu, und die Aktivierungsfunktion entscheidet.
      </p>

      <div className={styles.controls}>
        <label className={styles.label}>
          Eingänge
          <input
            className={styles.slider}
            type="range"
            min="2"
            max="4"
            step="1"
            value={anzahl}
            onChange={(e) => setAnzahl(Number(e.target.value))}
          />
          <span className={styles.wert}>{anzahl}</span>
        </label>
        <button
          type="button"
          className={`${styles.button} ${aktivierung === "step" ? styles.buttonActive : ""}`}
          onClick={() => setAktivierung("step")}
        >
          Schwellwert
        </button>
        <button
          type="button"
          className={`${styles.button} ${aktivierung === "sigmoid" ? styles.buttonActive : ""}`}
          onClick={() => setAktivierung("sigmoid")}
        >
          Sigmoid
        </button>
      </div>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Aufbau eines künstlichen Neurons"
        >
          <title>Künstliches Neuron: Eingänge, Gewichte, Summe, Ausgabe</title>

          {/* Verbindungen Eingang → Summe */}
          {teile.map((t, i) => (
            <g key={`v${NAMEN[i]}`}>
              <line
                x1={xIn + 26}
                y1={yPos(i)}
                x2={xSum - 34}
                y2={yMitte}
                stroke={t >= 0 ? "var(--color-aqua)" : "var(--color-red)"}
                strokeWidth={1 + Math.min(Math.abs(w[i]) * 3, 7)}
                opacity="0.8"
              />
              <text
                x={(xIn + 26 + xSum - 34) / 2}
                y={(yPos(i) + yMitte) / 2 - 8}
                textAnchor="middle"
                fontSize="15"
                fill="var(--color-yellow)"
              >
                w{i + 1} = {w[i].toFixed(2)}
              </text>
            </g>
          ))}

          {/* Eingangsknoten */}
          {teile.map((_, i) => (
            <g key={`e${NAMEN[i]}`}>
              <circle
                cx={xIn}
                cy={yPos(i)}
                r="26"
                fill="var(--color-bg-light)"
                stroke="var(--color-blue)"
                strokeWidth="2"
              />
              <text
                x={xIn}
                y={yPos(i) + 6}
                textAnchor="middle"
                fontSize="17"
                fill="var(--color-fg)"
              >
                {x[i].toFixed(1)}
              </text>
              <text
                x={xIn - 44}
                y={yPos(i) + 6}
                textAnchor="middle"
                fontSize="16"
                fill="var(--color-gray-light)"
              >
                x{i + 1}
              </text>
            </g>
          ))}

          {/* Bias */}
          <g>
            <circle
              cx={xSum}
              cy={H - 40}
              r="24"
              fill="var(--color-bg-light)"
              stroke="var(--color-orange)"
              strokeWidth="2"
            />
            <text
              x={xSum}
              y={H - 34}
              textAnchor="middle"
              fontSize="16"
              fill="var(--color-fg)"
            >
              {b.toFixed(2)}
            </text>
            <text
              x={xSum + 44}
              y={H - 34}
              textAnchor="middle"
              fontSize="16"
              fill="var(--color-gray-light)"
            >
              Bias b
            </text>
            <line
              x1={xSum}
              y1={H - 64}
              x2={xSum}
              y2={yMitte + 34}
              stroke="var(--color-orange)"
              strokeWidth="2"
            />
          </g>

          {/* Summenknoten */}
          <circle
            cx={xSum}
            cy={yMitte}
            r="34"
            fill="var(--color-bg-light)"
            stroke="var(--color-fg)"
            strokeWidth="2"
          />
          <text
            x={xSum}
            y={yMitte + 9}
            textAnchor="middle"
            fontSize="26"
            fill="var(--color-fg)"
          >
            Σ
          </text>
          <text
            x={xSum}
            y={yMitte - 48}
            textAnchor="middle"
            fontSize="15"
            fill="var(--color-gray-light)"
          >
            z = {z.toFixed(2)}
          </text>

          {/* Pfeil Summe → Aktivierung */}
          <line
            x1={xSum + 34}
            y1={yMitte}
            x2={xAkt - 40}
            y2={yMitte}
            stroke="var(--color-fg)"
            strokeWidth="2"
          />

          {/* Aktivierungsfunktion als kleines Diagramm */}
          <rect
            x={xAkt - 40}
            y={yMitte - 40}
            width="80"
            height="80"
            rx="8"
            fill="var(--color-bg-light)"
            stroke="var(--color-purple)"
            strokeWidth="2"
          />
          {aktivierung === "step" ? (
            <polyline
              points={`${xAkt - 30},${yMitte + 26} ${xAkt},${yMitte + 26} ${xAkt},${yMitte - 26} ${xAkt + 30},${yMitte - 26}`}
              fill="none"
              stroke="var(--color-purple)"
              strokeWidth="3"
            />
          ) : (
            <polyline
              points={Array.from({ length: 31 }, (_, i) => {
                const t = -6 + (i / 30) * 12;
                return `${xAkt - 30 + (i / 30) * 60},${yMitte + 26 - sigmoid(t) * 52}`;
              }).join(" ")}
              fill="none"
              stroke="var(--color-purple)"
              strokeWidth="3"
            />
          )}
          <text
            x={xAkt}
            y={yMitte - 50}
            textAnchor="middle"
            fontSize="15"
            fill="var(--color-gray-light)"
          >
            Aktivierung
          </text>

          {/* Pfeil Aktivierung → Ausgabe */}
          <line
            x1={xAkt + 40}
            y1={yMitte}
            x2={xOut - 30}
            y2={yMitte}
            stroke="var(--color-fg)"
            strokeWidth="2"
          />

          {/* Ausgabe */}
          <circle
            cx={xOut}
            cy={yMitte}
            r="30"
            fill="var(--color-bg-light)"
            stroke={y >= 0.5 ? "var(--color-aqua)" : "var(--color-gray-light)"}
            strokeWidth="3"
          />
          <text
            x={xOut}
            y={yMitte + 7}
            textAnchor="middle"
            fontSize="18"
            fill="var(--color-fg)"
          >
            {aktivierung === "step" ? y : y.toFixed(2)}
          </text>
          <text
            x={xOut}
            y={yMitte - 44}
            textAnchor="middle"
            fontSize="16"
            fill="var(--color-gray-light)"
          >
            Ausgabe y
          </text>
        </svg>

        <div className={styles.stats}>
          {Array.from({ length: anzahl }, (_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: feste Eingangsnummer
            <div key={`sl${i}`} className={styles.reglerGruppe}>
              <label className={styles.label}>
                <Tex>{NAMEN[i]}</Tex>
                <input
                  className={styles.slider}
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={x[i]}
                  onChange={(e) => setzeX(i, Number(e.target.value))}
                />
                <span className={styles.wert}>{x[i].toFixed(1)}</span>
              </label>
              <label className={styles.label}>
                <Tex>{`w_${i + 1}`}</Tex>
                <input
                  className={styles.slider}
                  type="range"
                  min="-2"
                  max="2"
                  step="0.05"
                  value={w[i]}
                  onChange={(e) => setzeW(i, Number(e.target.value))}
                />
                <span className={styles.wert}>{w[i].toFixed(2)}</span>
              </label>
            </div>
          ))}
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

          <div className={styles.rechnung}>
            {teile.map((t, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: feste Eingangsnummer
              <div key={`r${i}`}>
                {w[i].toFixed(2)} · {x[i].toFixed(1)} = {t.toFixed(2)}
              </div>
            ))}
            <div>Bias: {b.toFixed(2)}</div>
            <div className={styles.statValue}>Summe z = {z.toFixed(2)}</div>
            <div className={z >= 0 ? styles.ok : styles.warn}>
              {aktivierung === "step"
                ? `z ${z >= 0 ? "≥" : "<"} 0  →  y = ${y}`
                : `σ(z) = ${y.toFixed(3)}`}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
