import { useMemo, useState } from "react";
import styles from "../neural/neural.module.css";
import { kMeansFertig } from "./algorithms.js";
import { blobDaten, CLUSTER_FARBEN, FISCH_BEREICH } from "./data.js";
import { Achsen, H, useSkala, W } from "./Plot.jsx";

const MAX_K = 7;

/**
 * Wie viele Gruppen sind es? Die Ellbogen-Methode: Streuung über k auftragen
 * und dort abbrechen, wo die Kurve abknickt.
 */
export default function KMeansElbow() {
  const punkte = useMemo(() => blobDaten(66, 3), []);
  const [k, setK] = useState(3);

  /** Für jedes k der beste von fünf Durchgängen. */
  const laeufe = useMemo(() => {
    const out = [];
    for (let kk = 1; kk <= MAX_K; kk++) {
      let best = null;
      for (let s = 1; s <= 5; s++) {
        const r = kMeansFertig(punkte, kk, FISCH_BEREICH, s);
        if (!best || r.streuung < best.streuung) best = r;
      }
      out.push({ k: kk, ...best });
    }
    return out;
  }, [punkte]);

  const aktuell = laeufe[k - 1];
  const maxStreuung = laeufe[0].streuung;

  const kurveBereich = {
    xMin: 1,
    xMax: MAX_K,
    yMin: 0,
    yMax: maxStreuung * 1.05,
    xLabel: "Anzahl Gruppen k",
    yLabel: "Streuung",
  };
  const { px, py } = useSkala(FISCH_BEREICH);
  const kurve = useSkala(kurveBereich);

  const pfad = laeufe
    .map((l) => `${kurve.px(l.k)},${kurve.py(l.streuung)}`)
    .join(" ");

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>Wie viele Gruppen? Die Ellbogen-Methode</p>
      <p className={styles.hinweis}>
        Mehr Gruppen ergeben immer eine kleinere Streuung — bei k = Anzahl
        Punkte wäre sie null. Das sagt also nichts über die «richtige» Anzahl.
        Aufschlussreich ist der <strong>Knick</strong>: ab dort bringt jede
        weitere Gruppe kaum noch etwas.
      </p>

      <div className={styles.controls}>
        <label className={styles.label} htmlFor="elbow-k">
          k
          <input
            id="elbow-k"
            className={styles.slider}
            type="range"
            min="1"
            max={MAX_K}
            step="1"
            value={k}
            onChange={(e) => setK(Number(e.target.value))}
          />
          <span className={styles.wert}>{k}</span>
        </label>
      </div>

      <div className={styles.layoutGleich}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Clustering mit dem gewählten k"
        >
          <title>Ergebnis für k Gruppen</title>
          <Achsen bereich={FISCH_BEREICH} />
          {aktuell.zugeordnet.map((p) => (
            <circle
              key={p.id}
              cx={px(p.x)}
              cy={py(p.y)}
              r={5.5}
              fill={CLUSTER_FARBEN[p.cluster % CLUSTER_FARBEN.length]}
            />
          ))}
          {aktuell.zentren.map((z) => (
            <circle
              key={z.nr}
              cx={px(z.x)}
              cy={py(z.y)}
              r={10}
              fill="none"
              stroke={CLUSTER_FARBEN[z.nr % CLUSTER_FARBEN.length]}
              strokeWidth="3"
            />
          ))}
        </svg>

        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Streuung in Abhängigkeit von k"
        >
          <title>Ellbogen-Kurve</title>
          <Achsen
            bereich={kurveBereich}
            xTicks={laeufe.map((l) => l.k)}
            kommastellen={{ x: 0, y: 1 }}
          />
          <polyline
            points={pfad}
            fill="none"
            stroke="var(--color-blue)"
            strokeWidth="2.5"
          />
          {laeufe.map((l) => (
            <circle
              key={l.k}
              cx={kurve.px(l.k)}
              cy={kurve.py(l.streuung)}
              r={l.k === k ? 8 : 5}
              fill={l.k === k ? "var(--color-yellow)" : "var(--color-blue)"}
            />
          ))}
        </svg>
      </div>

      <p className={styles.note}>
        Bei diesem Datensatz fällt die Kurve von k = 1 bis k = 3 steil und
        danach nur noch flach — der Ellbogen liegt bei{" "}
        <strong>k&nbsp;=&nbsp;3</strong>. Mehr Gruppen zerschneiden nur noch
        Häufungen, die eigentlich zusammengehören.
      </p>
    </div>
  );
}
