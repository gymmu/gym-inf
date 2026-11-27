import { useMemo, useState } from "react";
import styles from "../neural/neural.module.css";
import { besterSplit, gini, teile, unreinheitNachSplit } from "./algorithms.js";
import { FISCH_BEREICH, fischDaten, KLASSEN } from "./data.js";
import { Achsen, H, PAD, useSkala, W } from "./Plot.jsx";

/**
 * Eine einzige Ja/Nein-Frage: Schwelle verschieben und zuschauen, wie rein
 * die beiden Äste werden. Das ist der Grundschritt jedes Entscheidungsbaums.
 */
export default function GiniSplit() {
  const punkte = useMemo(() => fischDaten(40, 11), []);
  const [merkmal, setMerkmal] = useState("x");
  const [schwelle, setSchwelle] = useState(40);
  const { px, py } = useSkala(FISCH_BEREICH);

  const grenzen =
    merkmal === "x"
      ? { min: FISCH_BEREICH.xMin, max: FISCH_BEREICH.xMax, schritt: 0.5 }
      : { min: FISCH_BEREICH.yMin, max: FISCH_BEREICH.yMax, schritt: 0.01 };

  const { links, rechts } = teile(punkte, merkmal, schwelle);
  const vorher = gini(punkte);
  const nachher = unreinheitNachSplit(links, rechts);
  const best = useMemo(() => besterSplit(punkte), [punkte]);

  const beschriftung = merkmal === "x" ? "Länge" : "Helligkeit";
  const anzeige = merkmal === "x" ? schwelle.toFixed(1) : schwelle.toFixed(2);

  const linie =
    merkmal === "x"
      ? { x1: px(schwelle), x2: px(schwelle), y1: 20, y2: H - PAD }
      : { x1: PAD, x2: W - 20, y1: py(schwelle), y2: py(schwelle) };

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>Eine Frage, zwei Töpfe: der Gini-Index</p>
      <p className={styles.hinweis}>
        Ein Entscheidungsbaum stellt immer nur Fragen der Form «Merkmal ≤
        Schwelle?». Verschiebe die Schwelle und beobachte, wie <em>rein</em> die
        beiden Töpfe werden. Rein heisst: möglichst nur eine Art im Topf.
      </p>

      <div className={styles.controls}>
        <button
          type="button"
          className={`${styles.button} ${merkmal === "x" ? styles.buttonActive : ""}`}
          onClick={() => {
            setMerkmal("x");
            setSchwelle(40);
          }}
        >
          Frage über die Länge
        </button>
        <button
          type="button"
          className={`${styles.button} ${merkmal === "y" ? styles.buttonActive : ""}`}
          onClick={() => {
            setMerkmal("y");
            setSchwelle(0.5);
          }}
        >
          Frage über die Helligkeit
        </button>
        <label className={styles.label} htmlFor="gini-schwelle">
          Schwelle
          <input
            id="gini-schwelle"
            className={styles.slider}
            type="range"
            min={grenzen.min}
            max={grenzen.max}
            step={grenzen.schritt}
            value={schwelle}
            onChange={(e) => setSchwelle(Number(e.target.value))}
          />
          <span className={styles.wert}>{anzeige}</span>
        </label>
        <button
          type="button"
          className={styles.button}
          onClick={() => {
            setMerkmal(best.merkmal);
            setSchwelle(best.schwelle);
          }}
        >
          beste Frage suchen
        </button>
      </div>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Merkmalsraum mit einer Trennschwelle"
        >
          <title>Aufteilung an einer Schwelle</title>
          <Achsen bereich={FISCH_BEREICH} />
          <line
            {...linie}
            stroke="var(--color-yellow)"
            strokeWidth="2.5"
            strokeDasharray="6 4"
          />
          {punkte.map((p) => (
            <circle
              key={p.id}
              cx={px(p.x)}
              cy={py(p.y)}
              r={6}
              fill={KLASSEN[p.k].farbe}
              opacity={p[merkmal] <= schwelle ? 1 : 0.45}
            />
          ))}
        </svg>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>Gini vorher</span>
            <span className={styles.statValue}>{vorher.toFixed(3)}</span>
          </div>
          <div className={styles.statRow}>
            <span>Gini nachher</span>
            <span className={styles.statValue}>{nachher.toFixed(3)}</span>
          </div>
          <div className={styles.statRow}>
            <span>Gewinn</span>
            <span className={styles.statValue}>
              {(vorher - nachher).toFixed(3)}
            </span>
          </div>
          <div className={styles.rechnung}>
            {beschriftung} ≤ {anzeige} ?<br />
            <br />
            <strong>Ja</strong> ({links.length} Fische, voll gezeichnet)
            <br />
            {links.filter((p) => p.k === 0).length}× Barsch,{" "}
            {links.filter((p) => p.k === 1).length}× Lachs
            <br />
            Gini = {gini(links).toFixed(3)}
            <br />
            <br />
            <strong>Nein</strong> ({rechts.length} Fische, blass)
            <br />
            {rechts.filter((p) => p.k === 0).length}× Barsch,{" "}
            {rechts.filter((p) => p.k === 1).length}× Lachs
            <br />
            Gini = {gini(rechts).toFixed(3)}
          </div>
          <p className={styles.note}>
            Der Gini-Index ist die Wahrscheinlichkeit, sich zu vertun, wenn man
            in einem Topf blind rät: 0 = sortenrein, 0,5 = halb/halb. Der
            Algorithmus probiert alle Merkmale und alle Schwellen durch und
            nimmt die Frage mit dem grössten Gewinn.
          </p>
        </div>
      </div>
    </div>
  );
}
