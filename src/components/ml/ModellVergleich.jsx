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
  wahrheitsmatrix,
  waldVorhersage,
} from "./algorithms.js";
import {
  FISCH_BEREICH,
  fischDaten,
  KLASSEN,
  ringDaten,
  verrausche,
} from "./data.js";

const DATENSAETZE = {
  fische: {
    label: "Fische (gerade trennbar)",
    laden: () => fischDaten(60, 11),
  },
  verrauscht: {
    label: "Fische mit Messfehlern",
    laden: () => verrausche(fischDaten(60, 11), 0.15, 21),
  },
  ringe: { label: "Ring-Daten (krumme Grenze)", laden: () => ringDaten(90, 7) },
};

/**
 * Dieselben Daten, sechs Verfahren: Trefferquote auf Trainings- und Testdaten
 * plus Wahrheitsmatrix. Das ist der ehrliche Vergleich.
 */
export default function ModellVergleich() {
  const [datensatz, setDatensatz] = useState("fische");
  const [gewaehlt, setGewaehlt] = useState("Baum (Tiefe 8)");
  const punkte = useMemo(() => DATENSAETZE[datensatz].laden(), [datensatz]);
  const { train, test } = useMemo(
    () => trainTestSplit(punkte, 0.3, 8),
    [punkte],
  );

  const modelle = useMemo(() => {
    const perz = trainierePerzeptron(train, FISCH_BEREICH);
    const baumFlach = baueBaum(train, { maxTiefe: 2 });
    const baumTief = baueBaum(train, { maxTiefe: 8 });
    const wald = baueWald(train, { anzahl: 25, maxTiefe: 4, seed: 23 });
    return [
      { name: "Perzeptron (eine Gerade)", f: perz.vorhersage },
      {
        name: "1-nächster Nachbar",
        f: (p) => knnVorhersage(train, p, 1, FISCH_BEREICH).klasse,
      },
      {
        name: "5-nächste Nachbarn",
        f: (p) => knnVorhersage(train, p, 5, FISCH_BEREICH).klasse,
      },
      { name: "Baum (Tiefe 2)", f: (p) => baumVorhersage(baumFlach, p) },
      { name: "Baum (Tiefe 8)", f: (p) => baumVorhersage(baumTief, p) },
      {
        name: "Random Forest (25 Bäume)",
        f: (p) => waldVorhersage(wald, p).klasse,
      },
    ];
  }, [train]);

  const aktiv = modelle.find((m) => m.name === gewaehlt) ?? modelle[0];
  const matrix = wahrheitsmatrix(test, aktiv.f);

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>Verfahren vergleichen — aber fair</p>
      <p className={styles.hinweis}>
        Entscheidend ist nie die Trefferquote auf den Trainingsdaten, sondern
        die auf Daten, die das Modell noch nie gesehen hat. 70 % der Fische
        dienen zum Trainieren, 30 % zum Testen.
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

      <div className={styles.layout}>
        <table className={styles.tabelle}>
          <thead>
            <tr>
              <th style={{ textAlign: "left" }}>Verfahren</th>
              <th>Training</th>
              <th>Test</th>
            </tr>
          </thead>
          <tbody>
            {modelle.map((m) => {
              const tr = treffer(train, m.f);
              const te = treffer(test, m.f);
              return (
                <tr
                  key={m.name}
                  onClick={() => setGewaehlt(m.name)}
                  style={{
                    cursor: "pointer",
                    outline:
                      m.name === gewaehlt
                        ? "1px solid var(--color-yellow)"
                        : "none",
                  }}
                >
                  <td style={{ textAlign: "left" }}>{m.name}</td>
                  <td>{(tr * 100).toFixed(0)} %</td>
                  <td
                    className={
                      te >= Math.max(...modelle.map((x) => treffer(test, x.f)))
                        ? styles.ok
                        : undefined
                    }
                  >
                    {(te * 100).toFixed(0)} %
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>Wahrheitsmatrix (Test)</span>
            <span className={styles.statValue}>{aktiv.name}</span>
          </div>
          <table className={styles.tabelle}>
            <thead>
              <tr>
                <th />
                <th>sagt Barsch</th>
                <th>sagt Lachs</th>
              </tr>
            </thead>
            <tbody>
              {matrix.map((zeile, i) => (
                <tr key={KLASSEN[i].name}>
                  <th style={{ color: KLASSEN[i].farbe }}>
                    ist {KLASSEN[i].name}
                  </th>
                  {zeile.map((wert, j) => (
                    <td
                      key={`${KLASSEN[i].name}-${KLASSEN[j].name}`}
                      className={i === j ? styles.ok : styles.warn}
                    >
                      {wert}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className={styles.note}>
            Auf der Diagonalen stehen die richtigen Antworten, daneben die
            beiden Fehlerarten. Oft ist nur eine davon schlimm: Ein übersehener
            Tumor wiegt schwerer als ein falscher Alarm. Deshalb genügt eine
            einzige Prozentzahl selten.
          </p>
          <p className={styles.note}>
            Wechsle den Datensatz: Beim geraden Problem gewinnt die einfache
            Gerade, bei der Ringform verliert sie völlig.{" "}
            <strong>Es gibt kein bestes Verfahren</strong> — nur ein zu den
            Daten passendes.
          </p>
        </div>
      </div>
    </div>
  );
}
