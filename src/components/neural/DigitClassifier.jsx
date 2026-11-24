import { useCallback, useEffect, useRef, useState } from "react";
import { datensatz, GROESSE, oneHot, variante } from "./digits.js";
import styles from "./neural.module.css";
import {
  argmax,
  createNet,
  mulberry32,
  predict,
  shuffle,
  trainBatch,
} from "./nn.js";

const ZELLE = 34;
const CANVAS = GROESSE * ZELLE;
const LEER = new Array(GROESSE * GROESSE).fill(0);

/**
 * Ziffernerkennung als Klassifikation: 64 Eingänge, 10 Ausgänge.
 * Trainiert live im Browser mit Gradient Descent.
 */
export default function DigitClassifier({
  title = "Ziffernerkennung: 64 Pixel rein, 10 Wahrscheinlichkeiten raus",
}) {
  const [verborgen, setVerborgen] = useState(16);
  const [bild, setBild] = useState(LEER);
  const [laeuft, setLaeuft] = useState(false);
  const [epoche, setEpoche] = useState(0);
  const [loss, setLoss] = useState(null);
  const [genauigkeit, setGenauigkeit] = useState(null);
  const [verlauf, setVerlauf] = useState([]);
  const [tick, setTick] = useState(0);
  const [malt, setMalt] = useState(false);

  const netRef = useRef(null);
  const trainRef = useRef([]);
  const testRef = useRef([]);
  const rngRef = useRef(mulberry32(11));

  const reset = useCallback(() => {
    const sizes =
      verborgen === 0
        ? [GROESSE * GROESSE, 10]
        : [GROESSE * GROESSE, verborgen, 10];
    netRef.current = createNet(sizes, "softmax", mulberry32(5));
    rngRef.current = mulberry32(11);
    trainRef.current = datensatz(40, rngRef.current);
    testRef.current = datensatz(20, mulberry32(999));
    setEpoche(0);
    setLoss(null);
    setGenauigkeit(null);
    setVerlauf([]);
    setTick((t) => t + 1);
  }, [verborgen]);

  useEffect(() => {
    reset();
    setLaeuft(false);
  }, [reset]);

  useEffect(() => {
    if (!laeuft) return undefined;
    const id = setInterval(() => {
      const daten = shuffle([...trainRef.current], rngRef.current);
      let l = 0;
      for (let i = 0; i < daten.length; i += 20) {
        const batch = daten
          .slice(i, i + 20)
          .map((d) => ({ x: d.bild, y: oneHot(d.ziffer) }));
        l = trainBatch(netRef.current, batch, 0.5);
      }
      const test = testRef.current;
      const ok = test.filter(
        (d) => argmax(predict(netRef.current, d.bild)) === d.ziffer,
      ).length;
      setEpoche((e) => e + 1);
      setLoss(l);
      setGenauigkeit(ok / test.length);
      setVerlauf((v) => [...v.slice(-79), l]);
      setTick((t) => t + 1);
    }, 60);
    return () => clearInterval(id);
  }, [laeuft]);

  const malen = useCallback((i, j, staerke = 1) => {
    setBild((alt) => {
      const neu = [...alt];
      const setze = (x, y, v) => {
        if (x < 0 || y < 0 || x >= GROESSE || y >= GROESSE) return;
        neu[y * GROESSE + x] = Math.max(neu[y * GROESSE + x], v);
      };
      setze(i, j, staerke);
      setze(i + 1, j, staerke * 0.35);
      setze(i - 1, j, staerke * 0.35);
      setze(i, j + 1, staerke * 0.35);
      setze(i, j - 1, staerke * 0.35);
      return neu;
    });
  }, []);

  const zeichnePunkt = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const i = Math.floor(((e.clientX - rect.left) / rect.width) * GROESSE);
    const j = Math.floor(((e.clientY - rect.top) / rect.height) * GROESSE);
    malen(i, j);
  };

  const net = netRef.current;
  const scores = net ? predict(net, bild) : new Array(10).fill(0.1);
  const beste = argmax(scores);
  const leer = bild.every((v) => v === 0);

  const maxLoss = Math.max(...verlauf, 0.01);

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        Erst trainieren, dann ins Feld zeichnen (Maus gedrückt halten).
      </p>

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
        <label className={styles.label}>
          verborgene Neuronen
          <input
            className={styles.slider}
            type="range"
            min="0"
            max="32"
            step="4"
            value={verborgen}
            onChange={(e) => setVerborgen(Number(e.target.value))}
          />
          <span className={styles.wert}>{verborgen}</span>
        </label>
      </div>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.button}
          onClick={() => setBild(LEER)}
        >
          Feld leeren
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() =>
            setBild(variante(Math.floor(Math.random() * 10), Math.random))
          }
        >
          Zufällige Ziffer
        </button>
      </div>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${CANVAS} ${CANVAS}`}
          role="img"
          aria-label="Zeichenfläche 8 mal 8 Pixel"
          onMouseDown={(e) => {
            setMalt(true);
            zeichnePunkt(e);
          }}
          onMouseMove={(e) => malt && zeichnePunkt(e)}
          onMouseUp={() => setMalt(false)}
          onMouseLeave={() => setMalt(false)}
        >
          <title>Ziffer zeichnen</title>
          {bild.map((v, k) => {
            const x = (k % GROESSE) * ZELLE;
            const y = Math.floor(k / GROESSE) * ZELLE;
            return (
              <rect
                // biome-ignore lint/suspicious/noArrayIndexKey: feste Pixelposition
                key={`p${k}`}
                x={x + 1}
                y={y + 1}
                width={ZELLE - 2}
                height={ZELLE - 2}
                rx="3"
                fill="var(--color-fg)"
                opacity={0.06 + v * 0.94}
              />
            );
          })}
        </svg>

        <div className={styles.stats}>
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
            <span>Testgenauigkeit</span>
            <span className={styles.statValue}>
              {genauigkeit === null
                ? "—"
                : `${(genauigkeit * 100).toFixed(1)} %`}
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
                .map((l, i) => `${(i / 79) * 200},${46 - (l / maxLoss) * 42}`)
                .join(" ")}
            />
          </svg>

          <div className={styles.bars} key={tick}>
            {scores.map((s, i) => (
              <div
                className={styles.barRow}
                // biome-ignore lint/suspicious/noArrayIndexKey: Index ist die Ziffer
                key={`s${i}`}
              >
                <span>{i}</span>
                <span className={styles.barTrack}>
                  <span
                    className={`${styles.barFill} ${i === beste && !leer ? styles.barFillBest : ""}`}
                    style={{ width: `${Math.max(s * 100, 0)}%` }}
                  />
                </span>
                <span>{(s * 100).toFixed(0)}%</span>
              </div>
            ))}
          </div>
          <p className={styles.note}>
            Die 10 Werte sind eine Wahrscheinlichkeitsverteilung (Softmax) und
            ergeben zusammen 100 %.
          </p>
        </div>
      </div>
    </div>
  );
}
