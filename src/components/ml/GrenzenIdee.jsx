import { useMemo, useState } from "react";
import styles from "../neural/neural.module.css";
import {
  baueBaum,
  baueWald,
  baumVorhersage,
  knnVorhersage,
  trainierePerzeptron,
  trainTestSplit,
  treffer,
  waldVorhersage,
} from "./algorithms.js";
import { FISCH_BEREICH, fischDaten, ringDaten, verrausche } from "./data.js";
import MiniPlot from "./MiniPlot.jsx";

const DATENSAETZE = {
  fische: { label: "Fische", laden: () => fischDaten(60, 11) },
  verrauscht: {
    label: "Fische mit Messfehlern",
    laden: () => verrausche(fischDaten(60, 11), 0.15, 21),
  },
  ringe: { label: "Ring-Daten", laden: () => ringDaten(90, 7) },
};

/**
 * Einstieg in den Verfahrensvergleich: dieselben Punkte, fünf Verfahren,
 * fünf völlig verschiedene Formen von Grenze — auf einen Blick.
 */
export default function GrenzenIdee() {
  const [datensatz, setDatensatz] = useState("fische");
  const punkte = useMemo(() => DATENSAETZE[datensatz].laden(), [datensatz]);
  const { train, test } = useMemo(
    () => trainTestSplit(punkte, 0.3, 8),
    [punkte],
  );

  const modelle = useMemo(() => {
    const perz = trainierePerzeptron(train, FISCH_BEREICH);
    const baum = baueBaum(train, { maxTiefe: 4 });
    const wald = baueWald(train, { anzahl: 25, maxTiefe: 4, seed: 23 });
    return [
      {
        name: "Perzeptron / SVM",
        form: "eine schräge Gerade",
        f: perz.vorhersage,
      },
      {
        name: "Entscheidungsbaum",
        form: "Rechtecke",
        f: (p) => baumVorhersage(baum, p),
      },
      {
        name: "1-nächster Nachbar",
        form: "zerklüftete Gebiete",
        f: (p) => knnVorhersage(train, p, 1, FISCH_BEREICH).klasse,
      },
      {
        name: "7-nächste Nachbarn",
        form: "glattere Gebiete",
        f: (p) => knnVorhersage(train, p, 7, FISCH_BEREICH).klasse,
      },
      {
        name: "Random Forest",
        form: "viele kleine Treppen",
        f: (p) => waldVorhersage(wald, p).klasse,
      },
    ];
  }, [train]);

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>Dieselben Daten, fünf verschiedene Grenzen</p>
      <p className={styles.hinweis}>
        Alle fünf Modelle unten haben genau dieselben Trainingsdaten gesehen.
        Was sie unterscheidet, ist die <strong>Form</strong>, die ihre Grenze
        überhaupt annehmen kann. Wechsle den Datensatz und schau, welches
        Verfahren damit zurechtkommt.
      </p>

      <div className={styles.controls}>
        {Object.entries(DATENSAETZE).map(([key, d]) => (
          <button
            key={key}
            type="button"
            className={`${styles.button} ${datensatz === key ? styles.buttonActive : ""}`}
            onClick={() => setDatensatz(key)}
          >
            {d.label}
          </button>
        ))}
      </div>

      <div className={styles.layoutGleich}>
        {modelle.map((m) => (
          <MiniPlot
            key={m.name}
            titel={m.name}
            untertitel={`${m.form} · Test ${(treffer(test, m.f) * 100).toFixed(0)} %`}
            punkte={train}
            vorhersage={m.f}
          />
        ))}
      </div>

      <p className={styles.note}>
        Keine dieser Formen ist grundsätzlich richtig oder falsch — sie passen
        nur unterschiedlich gut zu den Daten. Bei den Ring-Daten scheitert die
        Gerade, bei den verrauschten Fischen übertreibt es der 1-nächste
        Nachbar. Genau darum geht es in dieser Lektion.
      </p>
    </div>
  );
}
