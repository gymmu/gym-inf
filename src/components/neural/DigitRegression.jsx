import { Math as Tex } from "@components/Katex.jsx";
import { useCallback, useEffect, useRef, useState } from "react";
import { datensatz, GROESSE, tinte, variante } from "./digits.js";
import styles from "./neural.module.css";
import { createNet, mulberry32, predict, shuffle, trainBatch } from "./nn.js";

const ZELLE = 30;
const CANVAS = GROESSE * ZELLE;
const S = 260;
const LEER = new Array(GROESSE * GROESSE).fill(0);

const ZIELE = {
  wert: {
    label: "Ziffernwert",
    ziel: (d) => d.ziffer / 9,
    anzeige: (v) => (v * 9).toFixed(2),
    einheit: "",
  },
  tinte: {
    label: "Tintenmenge",
    ziel: (d) => tinte(d.bild) * 3,
    anzeige: (v) => `${((v / 3) * 100).toFixed(1)} %`,
    einheit: "der Fläche",
  },
};

/**
 * Dieselben Ziffernbilder, aber ein einziger Ausgang mit MSE-Loss:
 * Regression statt Klassifikation.
 */
export default function DigitRegression({
  title = "Regression auf Ziffernbildern: ein Ausgang, MSE-Loss",
}) {
  const [zielArt, setZielArt] = useState("tinte");
  const [bild, setBild] = useState(LEER);
  const [laeuft, setLaeuft] = useState(false);
  const [epoche, setEpoche] = useState(0);
  const [loss, setLoss] = useState(null);
  const [verlauf, setVerlauf] = useState([]);
  const [malt, setMalt] = useState(false);
  const [tick, setTick] = useState(0);

  const netRef = useRef(null);
  const trainRef = useRef([]);
  const testRef = useRef([]);
  const rngRef = useRef(mulberry32(3));

  const ziel = ZIELE[zielArt];

  const reset = useCallback(() => {
    netRef.current = createNet(
      [GROESSE * GROESSE, 16, 1],
      "linear",
      mulberry32(8),
    );
    rngRef.current = mulberry32(3);
    trainRef.current = datensatz(40, rngRef.current);
    testRef.current = datensatz(8, mulberry32(777));
    setEpoche(0);
    setLoss(null);
    setVerlauf([]);
    setTick((t) => t + 1);
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: Reset bei Zielwechsel
  useEffect(() => {
    reset();
    setLaeuft(false);
  }, [zielArt, reset]);

  useEffect(() => {
    if (!laeuft) return undefined;
    const id = setInterval(() => {
      const daten = shuffle([...trainRef.current], rngRef.current);
      let l = 0;
      for (let i = 0; i < daten.length; i += 20) {
        const batch = daten
          .slice(i, i + 20)
          .map((d) => ({ x: d.bild, y: [ziel.ziel(d)] }));
        l = trainBatch(netRef.current, batch, 0.2);
      }
      setEpoche((e) => e + 1);
      setLoss(l);
      setVerlauf((v) => [...v.slice(-79), l]);
      setTick((t) => t + 1);
    }, 60);
    return () => clearInterval(id);
  }, [laeuft, ziel]);

  const malen = useCallback((i, j) => {
    setBild((alt) => {
      const neu = [...alt];
      const setze = (x, y, v) => {
        if (x < 0 || y < 0 || x >= GROESSE || y >= GROESSE) return;
        neu[y * GROESSE + x] = Math.max(neu[y * GROESSE + x], v);
      };
      setze(i, j, 1);
      setze(i + 1, j, 0.35);
      setze(i - 1, j, 0.35);
      setze(i, j + 1, 0.35);
      setze(i, j - 1, 0.35);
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
  const vorhersage = net ? predict(net, bild)[0] : 0;

  // Streudiagramm: Vorhersage gegen Zielwert
  const punkte = net
    ? testRef.current.map((d) => ({
        soll: ziel.ziel(d),
        ist: predict(net, d.bild)[0],
      }))
    : [];
  const maxAchse = zielArt === "wert" ? 1.05 : 1.6;
  const px = (v) => (Math.min(v / maxAchse, 1.1) * S * 0.9 + S * 0.05) | 0;
  const py = (v) =>
    S - ((Math.min(v / maxAchse, 1.1) * S * 0.9 + S * 0.05) | 0);
  const maxLoss = Math.max(...verlauf, 0.001);

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        Trainieren, dann zeichnen. Der Ausgang ist jetzt eine Zahl, kein Fach.
      </p>

      <div className={styles.controls}>
        {Object.entries(ZIELE).map(([key, z]) => (
          <button
            key={key}
            type="button"
            className={`${styles.button} ${zielArt === key ? styles.buttonActive : ""}`}
            onClick={() => setZielArt(key)}
          >
            {z.label}
          </button>
        ))}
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

      <div className={styles.layoutGleich}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${CANVAS} ${CANVAS}`}
          role="img"
          aria-label="Zeichenfläche"
          onMouseDown={(e) => {
            setMalt(true);
            zeichnePunkt(e);
          }}
          onMouseMove={(e) => malt && zeichnePunkt(e)}
          onMouseUp={() => setMalt(false)}
          onMouseLeave={() => setMalt(false)}
        >
          <title>Ziffer zeichnen</title>
          {bild.map((v, k) => (
            <rect
              // biome-ignore lint/suspicious/noArrayIndexKey: feste Pixelposition
              key={`p${k}`}
              x={(k % GROESSE) * ZELLE + 1}
              y={Math.floor(k / GROESSE) * ZELLE + 1}
              width={ZELLE - 2}
              height={ZELLE - 2}
              rx="3"
              fill="var(--color-fg)"
              opacity={0.06 + v * 0.94}
            />
          ))}
        </svg>

        <svg
          className={styles.canvas}
          viewBox={`0 0 ${S} ${S}`}
          role="img"
          aria-label="Vorhersage gegen Zielwert"
          key={tick}
        >
          <title>Vorhersage gegen Zielwert</title>
          <line
            x1={px(0)}
            y1={py(0)}
            x2={px(maxAchse)}
            y2={py(maxAchse)}
            stroke="var(--color-bg-lighter)"
            strokeWidth="2"
          />
          {punkte.map((p, i) => (
            <circle
              // biome-ignore lint/suspicious/noArrayIndexKey: feste Reihenfolge
              key={`q${i}`}
              cx={px(p.soll)}
              cy={py(p.ist)}
              r="3.5"
              fill="var(--color-aqua)"
              opacity="0.75"
            />
          ))}
          <text x="6" y="16" fill="var(--color-gray-light)" fontSize="11">
            ↑ Vorhersage
          </text>
          <text
            x={S - 6}
            y={S - 6}
            textAnchor="end"
            fill="var(--color-gray-light)"
            fontSize="11"
          >
            Zielwert →
          </text>
        </svg>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>Vorhersage</span>
            <span className={styles.statValue}>
              {ziel.anzeige(vorhersage)} {ziel.einheit}
            </span>
          </div>
          <div className={styles.statRow}>
            <span>Epochen</span>
            <span className={styles.statValue}>{epoche}</span>
          </div>
          <div className={styles.statRow}>
            <span>MSE</span>
            <span className={styles.statValue}>
              {loss === null ? "—" : loss.toFixed(4)}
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
          <p className={styles.note}>
            <Tex>{"L = \\frac{1}{n}\\sum (\\hat{y}_i - y_i)^2"}</Tex>
          </p>
          <p className={styles.note}>
            «Tintenmenge» ist ein echtes Regressionsziel. Beim «Ziffernwert»
            landet die Vorhersage oft zwischen zwei Ziffern — die Zahlenachse
            passt schlecht zu Kategorien.
          </p>
        </div>
      </div>
    </div>
  );
}
