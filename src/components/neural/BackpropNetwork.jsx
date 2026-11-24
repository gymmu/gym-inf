import { Math as Tex } from "@components/Katex.jsx";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./neural.module.css";

const VB_W = 760;
const VB_H = 340;

const DATEN = [
  { x1: 0, x2: 0, t: 0 },
  { x1: 0, x2: 1, t: 1 },
  { x1: 1, x2: 0, t: 1 },
  { x1: 1, x2: 1, t: 0 },
];

const PHASEN = [
  "1 · vorwärts",
  "2 · Fehler",
  "3 · δ der Ausgabe",
  "4 · δ zurück in die Schicht",
  "5 · anpassen",
];

const START = {
  w: [
    [1.4, -1.2],
    [-1.3, 1.5],
  ],
  b1: [-0.2, 0.3],
  v: [1.2, 1.1],
  b2: -0.7,
};

const sigmoid = (z) => 1 / (1 + Math.exp(-z));

/** Vollständiger Vorwärtsdurchlauf für ein Beispiel. */
function vorwaerts(p, { w, b1, v, b2 }) {
  const zh = [
    w[0][0] * p.x1 + w[0][1] * p.x2 + b1[0],
    w[1][0] * p.x1 + w[1][1] * p.x2 + b1[1],
  ];
  const h = zh.map(sigmoid);
  const z = v[0] * h[0] + v[1] * h[1] + b2;
  const a = sigmoid(z);
  return { zh, h, z, a };
}

/**
 * Backpropagation durch zwei Schichten (2-2-1, XOR).
 *
 * Macht sichtbar, was «der Fehler wandert zurück» heisst: aus dem einen
 * δ der Ausgabe entstehen über die Gewichte die δ der verborgenen Neuronen.
 */
export default function BackpropNetwork({
  title = "Backpropagation durch zwei Schichten",
}) {
  const [netz, setNetz] = useState(() => structuredClone(START));
  const [i, setI] = useState(1);
  const [phase, setPhase] = useState(0);
  const [lr, setLr] = useState(2);
  const [laeuft, setLaeuft] = useState(false);
  const [verlauf, setVerlauf] = useState([]);
  const zaehler = useRef(0);

  const p = DATEN[i];
  const { h, a } = vorwaerts(p, netz);
  const L = (a - p.t) ** 2;

  // Rückwärts
  const deltaOut = 2 * (a - p.t) * a * (1 - a);
  const gV = [deltaOut * h[0], deltaOut * h[1]];
  const deltaH = [
    deltaOut * netz.v[0] * h[0] * (1 - h[0]),
    deltaOut * netz.v[1] * h[1] * (1 - h[1]),
  ];
  const gW = [
    [deltaH[0] * p.x1, deltaH[0] * p.x2],
    [deltaH[1] * p.x1, deltaH[1] * p.x2],
  ];

  const gesamtLoss =
    DATEN.reduce((s, d) => s + (vorwaerts(d, netz).a - d.t) ** 2, 0) /
    DATEN.length;

  const anwenden = useCallback(() => {
    setNetz((n) => {
      const f = vorwaerts(DATEN[zaehler.current], n);
      const d = DATEN[zaehler.current];
      const dOut = 2 * (f.a - d.t) * f.a * (1 - f.a);
      const dH = [
        dOut * n.v[0] * f.h[0] * (1 - f.h[0]),
        dOut * n.v[1] * f.h[1] * (1 - f.h[1]),
      ];
      return {
        w: [
          [n.w[0][0] - lr * dH[0] * d.x1, n.w[0][1] - lr * dH[0] * d.x2],
          [n.w[1][0] - lr * dH[1] * d.x1, n.w[1][1] - lr * dH[1] * d.x2],
        ],
        b1: [n.b1[0] - lr * dH[0], n.b1[1] - lr * dH[1]],
        v: [n.v[0] - lr * dOut * f.h[0], n.v[1] - lr * dOut * f.h[1]],
        b2: n.b2 - lr * dOut,
      };
    });
    setVerlauf((vl) => [...vl.slice(-79), gesamtLoss]);
  }, [lr, gesamtLoss]);

  const weiter = useCallback(() => {
    if (phase < 4) {
      setPhase(phase + 1);
      return;
    }
    zaehler.current = i;
    anwenden();
    const next = (i + 1) % DATEN.length;
    setI(next);
    setPhase(0);
  }, [phase, i, anwenden]);

  useEffect(() => {
    if (!laeuft) return undefined;
    const id = setInterval(() => {
      zaehler.current = (zaehler.current + 1) % DATEN.length;
      setI(zaehler.current);
      setPhase(4);
      anwenden();
    }, 60);
    return () => clearInterval(id);
  }, [laeuft, anwenden]);

  const zeigeDeltaOut = phase >= 2;
  const zeigeDeltaH = phase >= 3;

  const xIn = 70;
  const xH = 290;
  const xA = 500;
  const xL = 660;
  const yM = 150;
  const yIn = [yM - 60, yM + 60];
  const yH = [yM - 60, yM + 60];

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        Jedes Gewicht der ersten Schicht ist am Fehler nur <em>indirekt</em>{" "}
        schuld — über das verborgene Neuron, an dem es hängt. Deshalb wird
        zuerst das <Tex>{"\\delta"}</Tex> am Ausgang bestimmt und dann über die
        Gewichte rückwärts auf die verborgenen Neuronen verteilt.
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
          {phase < 4 ? "Nächster Schritt" : "Gewichte anpassen"}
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
            setNetz(structuredClone(START));
            setPhase(0);
            setVerlauf([]);
          }}
        >
          Zurücksetzen
        </button>
        <label className={styles.label}>
          Lernrate <Tex>{"\\eta"}</Tex>
          <input
            className={styles.slider}
            type="range"
            min="0.2"
            max="6"
            step="0.2"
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
          aria-label="Netz mit zwei Schichten, vorwärts und rückwärts"
        >
          <title>Backpropagation in einem 2-2-1-Netz</title>

          {/* Kanten Eingabe → verborgen */}
          {[0, 1].map((hi) =>
            [0, 1].map((ii) => (
              <g key={`k${hi}${ii}`}>
                <line
                  x1={xIn + 24}
                  y1={yIn[ii]}
                  x2={xH - 26}
                  y2={yH[hi]}
                  stroke={
                    netz.w[hi][ii] >= 0
                      ? "var(--color-aqua)"
                      : "var(--color-red)"
                  }
                  strokeWidth={1 + Math.min(Math.abs(netz.w[hi][ii]) * 1.6, 5)}
                  opacity="0.75"
                />
                <text
                  x={xIn + 70 + ii * 60}
                  y={(yIn[ii] + yH[hi]) / 2 + (hi === ii ? -8 : 4)}
                  fontSize="12"
                  fill={
                    zeigeDeltaH ? "var(--color-orange)" : "var(--color-yellow)"
                  }
                >
                  {zeigeDeltaH
                    ? `∂L/∂w=${gW[hi][ii].toFixed(3)}`
                    : netz.w[hi][ii].toFixed(2)}
                </text>
              </g>
            )),
          )}

          {/* Eingabeknoten */}
          {[p.x1, p.x2].map((wert, ii) => (
            <g key={`in${ii === 0 ? "a" : "b"}`}>
              <circle
                cx={xIn}
                cy={yIn[ii]}
                r="24"
                fill="var(--color-bg-light)"
                stroke="var(--color-blue)"
                strokeWidth="2"
              />
              <text
                x={xIn}
                y={yIn[ii] + 6}
                textAnchor="middle"
                fontSize="16"
                fill="var(--color-fg)"
              >
                {wert}
              </text>
              <text
                x={xIn - 38}
                y={yIn[ii] + 6}
                fontSize="14"
                fill="var(--color-gray-light)"
              >
                {ii === 0 ? "x₁" : "x₂"}
              </text>
            </g>
          ))}

          {/* verborgene Neuronen */}
          {h.map((hv, hi) => (
            <g key={`h${hi === 0 ? "a" : "b"}`}>
              <circle
                cx={xH}
                cy={yH[hi]}
                r="26"
                fill="var(--color-bg-light)"
                stroke="var(--color-purple)"
                strokeWidth="2"
              />
              <text
                x={xH}
                y={yH[hi] + 6}
                textAnchor="middle"
                fontSize="15"
                fill="var(--color-fg)"
              >
                {hv.toFixed(2)}
              </text>
              <text
                x={xH}
                y={yH[hi] - 34}
                textAnchor="middle"
                fontSize="13"
                fill="var(--color-gray-light)"
              >
                h{hi + 1}
              </text>
              {zeigeDeltaH && (
                <text
                  x={xH}
                  y={yH[hi] + 44}
                  textAnchor="middle"
                  fontSize="13"
                  fill="var(--color-orange)"
                >
                  δ = {deltaH[hi].toFixed(3)}
                </text>
              )}
            </g>
          ))}

          {/* Kanten verborgen → Ausgabe */}
          {h.map((_, hi) => (
            <g key={`v${hi === 0 ? "a" : "b"}`}>
              <line
                x1={xH + 26}
                y1={yH[hi]}
                x2={xA - 28}
                y2={yM}
                stroke={
                  netz.v[hi] >= 0 ? "var(--color-aqua)" : "var(--color-red)"
                }
                strokeWidth={1 + Math.min(Math.abs(netz.v[hi]) * 1.6, 5)}
                opacity="0.75"
              />
              <text
                x={(xH + xA) / 2}
                y={(yH[hi] + yM) / 2 + (hi === 0 ? -8 : 16)}
                textAnchor="middle"
                fontSize="12"
                fill={
                  zeigeDeltaOut ? "var(--color-orange)" : "var(--color-yellow)"
                }
              >
                {zeigeDeltaOut
                  ? `∂L/∂v=${gV[hi].toFixed(3)}`
                  : `v${hi + 1}=${netz.v[hi].toFixed(2)}`}
              </text>
            </g>
          ))}

          {/* Ausgabeneuron */}
          <circle
            cx={xA}
            cy={yM}
            r="28"
            fill="var(--color-bg-light)"
            stroke={a >= 0.5 ? "var(--color-aqua)" : "var(--color-gray-light)"}
            strokeWidth="3"
          />
          <text
            x={xA}
            y={yM + 6}
            textAnchor="middle"
            fontSize="16"
            fill="var(--color-fg)"
          >
            {a.toFixed(2)}
          </text>
          <text
            x={xA}
            y={yM - 38}
            textAnchor="middle"
            fontSize="13"
            fill="var(--color-gray-light)"
          >
            Ausgabe a
          </text>
          {zeigeDeltaOut && (
            <text
              x={xA}
              y={yM + 48}
              textAnchor="middle"
              fontSize="13"
              fill="var(--color-orange)"
            >
              δ = {deltaOut.toFixed(3)}
            </text>
          )}

          {/* Loss */}
          <rect
            x={xL - 20}
            y={yM - 30}
            width="100"
            height="60"
            rx="8"
            fill="var(--color-bg-light)"
            stroke={phase >= 1 ? "var(--color-red)" : "var(--color-bg-lighter)"}
            strokeWidth="2"
          />
          <text
            x={xL + 30}
            y={yM - 8}
            textAnchor="middle"
            fontSize="13"
            fill="var(--color-gray-light)"
          >
            L = (a − t)²
          </text>
          <text
            x={xL + 30}
            y={yM + 18}
            textAnchor="middle"
            fontSize="17"
            fill={phase >= 1 ? "var(--color-red)" : "var(--color-gray-light)"}
          >
            {phase >= 1 ? L.toFixed(4) : "?"}
          </text>
          <text
            x={xL + 30}
            y={yM - 44}
            textAnchor="middle"
            fontSize="13"
            fill="var(--color-gray-light)"
          >
            Ziel t = {p.t}
          </text>

          {/* Rückwärtspfeil */}
          {zeigeDeltaOut && (
            <>
              <line
                x1={xL}
                y1={VB_H - 28}
                x2={zeigeDeltaH ? xIn + 30 : xH + 10}
                y2={VB_H - 28}
                stroke="var(--color-orange)"
                strokeWidth="2"
                strokeDasharray="6 4"
              />
              <polygon
                points={`${zeigeDeltaH ? xIn + 30 : xH + 10},${VB_H - 28} ${
                  (zeigeDeltaH ? xIn + 30 : xH + 10) + 14
                },${VB_H - 34} ${(zeigeDeltaH ? xIn + 30 : xH + 10) + 14},${VB_H - 22}`}
                fill="var(--color-orange)"
              />
            </>
          )}
        </svg>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>Loss (alle 4)</span>
            <span className={styles.statValue}>{gesamtLoss.toFixed(4)}</span>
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

          <table className={styles.tabelle}>
            <thead>
              <tr>
                <th>x₁</th>
                <th>x₂</th>
                <th>Ziel</th>
                <th>a</th>
              </tr>
            </thead>
            <tbody>
              {DATEN.map((d) => {
                const o = vorwaerts(d, netz).a;
                const ok = Math.round(o) === d.t;
                return (
                  <tr
                    key={`t${d.x1}${d.x2}`}
                    className={ok ? styles.zeileOk : styles.zeileFalsch}
                  >
                    <td>{d.x1}</td>
                    <td>{d.x2}</td>
                    <td>{d.t}</td>
                    <td>{o.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className={styles.rechnung}>
            {phase === 0 && (
              <>
                <div>h₁ = σ(…) = {h[0].toFixed(3)}</div>
                <div>h₂ = σ(…) = {h[1].toFixed(3)}</div>
                <div>a = σ(v₁h₁ + v₂h₂ + b) = {a.toFixed(3)}</div>
              </>
            )}
            {phase === 1 && (
              <div>
                L = ({a.toFixed(3)} − {p.t})² = {L.toFixed(4)}
              </div>
            )}
            {phase === 2 && (
              <>
                <div>δ_out = 2(a−t)·a(1−a) = {deltaOut.toFixed(3)}</div>
                <div>
                  ∂L/∂v₁ = δ_out·h₁ = {gV[0].toFixed(3)}; ∂L/∂v₂ ={" "}
                  {gV[1].toFixed(3)}
                </div>
              </>
            )}
            {phase === 3 && (
              <>
                <div>δ₁ = δ_out·v₁·h₁(1−h₁) = {deltaH[0].toFixed(3)}</div>
                <div>δ₂ = δ_out·v₂·h₂(1−h₂) = {deltaH[1].toFixed(3)}</div>
                <div>∂L/∂w₁ⱼ = δ₁·xⱼ, ∂L/∂w₂ⱼ = δ₂·xⱼ</div>
              </>
            )}
            {phase === 4 && (
              <>
                <div>jedes Gewicht: w ← w − η · ∂L/∂w</div>
                <div>
                  v₁ ← {netz.v[0].toFixed(2)} − {lr.toFixed(1)}·
                  {gV[0].toFixed(3)} = {(netz.v[0] - lr * gV[0]).toFixed(2)}
                </div>
                <div>
                  w₁₁ ← {netz.w[0][0].toFixed(2)} − {lr.toFixed(1)}·
                  {gW[0][0].toFixed(3)} ={" "}
                  {(netz.w[0][0] - lr * gW[0][0]).toFixed(2)}
                </div>
              </>
            )}
          </div>

          <p className={styles.note}>
            Das <Tex>{"\\delta"}</Tex> eines verborgenen Neurons ist{" "}
            <strong>das δ dahinter mal das Gewicht dazwischen</strong> mal die
            Ableitung seiner eigenen Aktivierung. Mehr ist Backpropagation nicht
            — nur beliebig oft wiederholt.
          </p>
        </div>
      </div>
    </div>
  );
}
