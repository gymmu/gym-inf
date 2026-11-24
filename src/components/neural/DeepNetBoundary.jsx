import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./neural.module.css";
import { createNet, mulberry32, predict, trainBatch } from "./nn.js";

const W = 420;
const RAND = 1.3;
const RASTER = 34; // Auflösung der Hintergrundfärbung

const DATENSAETZE = [
  { key: "linear", label: "zwei Wolken" },
  { key: "xor", label: "XOR" },
  { key: "ring", label: "Ring" },
];

function erzeugeDaten(key, seed = 3) {
  const rng = mulberry32(seed);
  const daten = [];
  for (let i = 0; i < 120; i++) {
    const x = (rng() - 0.5) * 2;
    const y = (rng() - 0.5) * 2;
    let k;
    if (key === "linear") k = x + y > 0 ? 1 : 0;
    else if (key === "xor") k = x * y > 0 ? 1 : 0;
    else k = x * x + y * y > 0.45 ? 1 : 0;
    daten.push({ x, y, k });
  }
  return daten;
}

const zuPx = (x) => ((x + RAND) / (2 * RAND)) * W;
const zuPy = (y) => W - ((y + RAND) / (2 * RAND)) * W;

/**
 * Warum mehr als eine Schicht? Dieselben Daten, einmal ohne und einmal mit
 * verborgener Schicht — trainiert mit Gradient Descent.
 */
export default function DeepNetBoundary({
  title = "Ohne und mit verborgener Schicht",
}) {
  const [datensatz, setDatensatz] = useState("xor");
  const [verborgen, setVerborgen] = useState(8);
  const [laeuft, setLaeuft] = useState(false);
  const [epoche, setEpoche] = useState(0);
  const [loss, setLoss] = useState(null);
  const [tick, setTick] = useState(0);

  const datenRef = useRef(erzeugeDaten("xor"));
  const netRef = useRef(null);

  const reset = useCallback(() => {
    const sizes = verborgen === 0 ? [2, 1] : [2, verborgen, 1];
    netRef.current = createNet(sizes, "sigmoid", mulberry32(42));
    setEpoche(0);
    setLoss(null);
    setTick((t) => t + 1);
  }, [verborgen]);

  useEffect(() => {
    datenRef.current = erzeugeDaten(datensatz);
    reset();
    setLaeuft(false);
  }, [datensatz, reset]);

  useEffect(() => {
    if (!laeuft) return undefined;
    const id = setInterval(() => {
      const batch = datenRef.current.map((p) => ({
        x: [p.x, p.y],
        y: [p.k],
      }));
      let l = 0;
      for (let i = 0; i < 10; i++) l = trainBatch(netRef.current, batch, 0.5);
      setEpoche((e) => e + 10);
      setLoss(l);
      setTick((t) => t + 1);
    }, 60);
    return () => clearInterval(id);
  }, [laeuft]);

  const daten = datenRef.current;
  const net = netRef.current;

  // Hintergrund: Vorhersage auf einem groben Raster
  const zellen = [];
  if (net) {
    const s = W / RASTER;
    for (let i = 0; i < RASTER; i++) {
      for (let j = 0; j < RASTER; j++) {
        const x = ((i + 0.5) / RASTER) * 2 * RAND - RAND;
        const y = RAND - ((j + 0.5) / RASTER) * 2 * RAND;
        const p = predict(net, [x, y])[0];
        zellen.push(
          <rect
            key={`${i}-${j}-${tick}`}
            x={i * s}
            y={j * s}
            width={s + 0.5}
            height={s + 0.5}
            fill={p > 0.5 ? "var(--color-aqua)" : "var(--color-purple)"}
            opacity={0.12 + Math.abs(p - 0.5) * 0.5}
          />,
        );
      }
    }
  }

  const richtig = net
    ? daten.filter((p) => (predict(net, [p.x, p.y])[0] > 0.5 ? 1 : 0) === p.k)
        .length
    : 0;

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        «XOR» und «Ring» sind mit einer geraden Linie nicht trennbar — mit 0
        verborgenen Neuronen bleibt das Netz dort stecken.
      </p>

      <div className={styles.controls}>
        {DATENSAETZE.map((d) => (
          <button
            key={d.key}
            type="button"
            className={`${styles.button} ${datensatz === d.key ? styles.buttonActive : ""}`}
            onClick={() => setDatensatz(d.key)}
          >
            {d.label}
          </button>
        ))}
        <label className={styles.label}>
          verborgene Neuronen
          <input
            className={styles.slider}
            type="range"
            min="0"
            max="16"
            step="1"
            value={verborgen}
            onChange={(e) => setVerborgen(Number(e.target.value))}
          />
          <span className={styles.wert}>{verborgen}</span>
        </label>
      </div>

      <div className={styles.controls}>
        <button
          type="button"
          className={`${styles.button} ${laeuft ? styles.buttonActive : ""}`}
          onClick={() => setLaeuft((v) => !v)}
        >
          {laeuft ? "Stopp" : "Trainieren"}
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => {
            setLaeuft(false);
            reset();
          }}
        >
          Zurücksetzen
        </button>
      </div>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${W}`}
          role="img"
          aria-label="Entscheidungsgrenze des Netzes"
        >
          <title>Entscheidungsgrenze</title>
          {zellen}
          {daten.map((p) => (
            <circle
              key={`${p.x}-${p.y}`}
              cx={zuPx(p.x)}
              cy={zuPy(p.y)}
              r="5"
              fill={p.k === 1 ? "var(--color-aqua)" : "var(--color-purple)"}
              stroke="var(--color-bg)"
              strokeWidth="1.5"
            />
          ))}
        </svg>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>Architektur</span>
            <span className={styles.statValue}>
              {verborgen === 0 ? "2 → 1" : `2 → ${verborgen} → 1`}
            </span>
          </div>
          <div className={styles.statRow}>
            <span>Epochen</span>
            <span className={styles.statValue}>{epoche}</span>
          </div>
          <div className={styles.statRow}>
            <span>Loss</span>
            <span className={styles.statValue}>
              {loss === null ? "—" : loss.toFixed(3)}
            </span>
          </div>
          <div className={styles.statRow}>
            <span>richtig</span>
            <span className={styles.statValue}>
              {((richtig / daten.length) * 100).toFixed(0)} %
            </span>
          </div>
          <p className={styles.note}>
            Trainiert wird mit Gradient Descent: Loss messen, Gewichte ein Stück
            in Richtung kleinerer Loss schieben, wiederholen.
          </p>
        </div>
      </div>
    </div>
  );
}
