import { useMemo, useState } from "react";
import styles from "../neural/neural.module.css";
import {
  baueBaum,
  baumRechtecke,
  baumVorhersage,
  trainTestSplit,
  treffer,
} from "./algorithms.js";
import { FISCH_BEREICH, fischDaten, KLASSEN, verrausche } from "./data.js";
import { Achsen, H, useSkala, W } from "./Plot.jsx";

const ANSICHTEN = [
  { key: "train", label: "nur Trainingsdaten" },
  { key: "test", label: "nur Testdaten" },
  { key: "beide", label: "beide zusammen" },
];

/**
 * Der Einstieg in die Modellbewertung: dasselbe Modell, einmal auf den
 * Daten, die es gelernt hat, einmal auf neuen. Der Unterschied ist der
 * ganze Punkt dieser Lektion.
 */
export default function TrainTestIdee() {
  const punkte = useMemo(() => verrausche(fischDaten(60, 11), 0.15, 21), []);
  const { train, test } = useMemo(
    () => trainTestSplit(punkte, 0.3, 8),
    [punkte],
  );
  const [ansicht, setAnsicht] = useState("train");
  const baum = useMemo(() => baueBaum(train, { maxTiefe: 10 }), [train]);
  const rechtecke = useMemo(() => baumRechtecke(baum, FISCH_BEREICH), [baum]);
  const { px, py } = useSkala(FISCH_BEREICH);

  const vorhersage = (p) => baumVorhersage(baum, p);
  const qTrain = treffer(train, vorhersage);
  const qTest = treffer(test, vorhersage);

  const sichtbar =
    ansicht === "train"
      ? train
      : ansicht === "test"
        ? test
        : [...train, ...test];

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>
        Dasselbe Modell, zwei sehr verschiedene Noten
      </p>
      <p className={styles.hinweis}>
        Die farbigen Flächen zeigen ein Modell, das auf den{" "}
        <strong>Trainingsdaten</strong> gebaut wurde — einen sehr tiefen
        Entscheidungsbaum. Schalte zwischen den Ansichten um: Auf den Daten, die
        er kennt, macht er praktisch keinen Fehler. Auf neuen Fischen sieht es
        ganz anders aus.
      </p>

      <div className={styles.controls}>
        {ANSICHTEN.map((a) => (
          <button
            key={a.key}
            type="button"
            className={`${styles.button} ${ansicht === a.key ? styles.buttonActive : ""}`}
            onClick={() => setAnsicht(a.key)}
          >
            {a.label}
          </button>
        ))}
      </div>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Trainings- und Testdaten mit demselben Modell"
        >
          <title>Training gegen Test</title>
          {rechtecke.map((r) => (
            <rect
              key={`${r.x0}-${r.y0}-${r.x1}-${r.y1}`}
              x={px(r.x0)}
              y={py(r.y1)}
              width={Math.max(0, px(r.x1) - px(r.x0))}
              height={Math.max(0, py(r.y0) - py(r.y1))}
              fill={KLASSEN[r.klasse].farbe}
              opacity="0.2"
            />
          ))}
          <Achsen bereich={FISCH_BEREICH} />
          {sichtbar.map((p) => {
            const richtig = vorhersage(p) === p.k;
            const istTest = test.includes(p);
            return istTest ? (
              <rect
                key={`t${p.id}`}
                x={px(p.x) - 6}
                y={py(p.y) - 6}
                width="12"
                height="12"
                fill={richtig ? "none" : "var(--color-red)"}
                stroke={KLASSEN[p.k].farbe}
                strokeWidth="2.5"
              />
            ) : (
              <circle
                key={`r${p.id}`}
                cx={px(p.x)}
                cy={py(p.y)}
                r={6}
                fill={KLASSEN[p.k].farbe}
                stroke={richtig ? "none" : "var(--color-red)"}
                strokeWidth="2.5"
              />
            );
          })}
        </svg>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>● Training ({train.length} Fische)</span>
            <span className={styles.statValue}>
              {(qTrain * 100).toFixed(0)} %
            </span>
          </div>
          <div className={styles.statRow}>
            <span>▫ Test ({test.length} Fische)</span>
            <span className={styles.statValue}>
              {(qTest * 100).toFixed(0)} %
            </span>
          </div>
          <div className={styles.rechnung}>
            Rot umrandet = falsch vorhergesagt.
            <br />
            <br />
            Das Modell hat sich um jeden einzelnen Trainingsfisch ein eigenes
            Rechteck gebaut. Deshalb ist die Trainingsnote fast perfekt — sie
            misst aber nur, wie gut das Modell <em>auswendig gelernt</em> hat.
          </div>
          <p className={styles.note}>
            Darum die wichtigste Regel dieser Lektion: Ein Modell wird nie auf
            den Daten geprüft, auf denen es gelernt hat. Die ehrliche Zahl ist
            die auf den Testdaten.
          </p>
        </div>
      </div>
    </div>
  );
}
