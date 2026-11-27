import { useMemo, useState } from "react";
import styles from "../neural/neural.module.css";
import { kMeansFertig } from "./algorithms.js";
import { blobDaten, CLUSTER_FARBEN, FISCH_BEREICH, KLASSEN } from "./data.js";
import { Achsen, H, useSkala, W } from "./Plot.jsx";

const ANSICHTEN = [
  { key: "etikett", label: "mit Etiketten (Klassifikation)" },
  { key: "roh", label: "ohne Etiketten (was k-Means sieht)" },
  { key: "cluster", label: "gefundene Gruppen" },
];

/**
 * Einstieg ins Clustering: derselbe Datensatz dreimal — mit Etiketten, ohne
 * Etiketten, und mit den Gruppen, die der Algorithmus selbst findet.
 */
export default function ClusterIdee() {
  const punkte = useMemo(() => blobDaten(66, 3), []);
  const [ansicht, setAnsicht] = useState("roh");
  const { px, py } = useSkala(FISCH_BEREICH);

  const ergebnis = useMemo(
    () => kMeansFertig(punkte, 3, FISCH_BEREICH, 1),
    [punkte],
  );

  const farbe = (p, i) => {
    if (ansicht === "roh") return "var(--color-gray-light)";
    if (ansicht === "etikett") return KLASSEN[p.k].farbe;
    return CLUSTER_FARBEN[ergebnis.zugeordnet[i].cluster];
  };

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>
        Lernen ohne Lehrer: was fehlt, sind die Farben
      </p>
      <p className={styles.hinweis}>
        Bisher kannten wir zu jedem Punkt die richtige Antwort — die Farbe. Beim{" "}
        <strong>Clustering</strong> fehlt genau diese Information: Alle Punkte
        sind grau. Trotzdem sieht man Häufungen. Genau die soll der Algorithmus
        finden.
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
          aria-label="Datensatz mit und ohne Etiketten"
        >
          <title>Clustering</title>
          <Achsen bereich={FISCH_BEREICH} />
          {punkte.map((p, i) => (
            <circle
              key={p.id}
              cx={px(p.x)}
              cy={py(p.y)}
              r={6}
              fill={farbe(p, i)}
              opacity={ansicht === "roh" ? 0.75 : 0.95}
            />
          ))}
          {ansicht === "cluster"
            ? ergebnis.zentren.map((z) => (
                <g key={z.nr}>
                  <circle
                    cx={px(z.x)}
                    cy={py(z.y)}
                    r={11}
                    fill="none"
                    stroke={CLUSTER_FARBEN[z.nr]}
                    strokeWidth="3"
                  />
                  <line
                    x1={px(z.x) - 7}
                    y1={py(z.y)}
                    x2={px(z.x) + 7}
                    y2={py(z.y)}
                    stroke={CLUSTER_FARBEN[z.nr]}
                    strokeWidth="3"
                  />
                  <line
                    x1={px(z.x)}
                    y1={py(z.y) - 7}
                    x2={px(z.x)}
                    y2={py(z.y) + 7}
                    stroke={CLUSTER_FARBEN[z.nr]}
                    strokeWidth="3"
                  />
                </g>
              ))
            : null}
        </svg>

        <div className={styles.stats}>
          <div className={styles.rechnung}>
            {ansicht === "etikett" ? (
              <>
                <strong>Überwachtes Lernen</strong>
                <br />
                Zu jedem Punkt ist die Antwort bekannt. Das Modell lernt, die
                Farbe vorherzusagen.
              </>
            ) : null}
            {ansicht === "roh" ? (
              <>
                <strong>Unüberwachtes Lernen</strong>
                <br />
                Keine Antworten, nur Messwerte. Trotzdem erkennt dein Auge
                sofort drei Häufungen. Was dein Auge macht, soll der Algorithmus
                nachbauen.
              </>
            ) : null}
            {ansicht === "cluster" ? (
              <>
                <strong>k-Means mit k = 3</strong>
                <br />
                Der Algorithmus hat drei Gruppen gebildet und zu jeder einen
                Mittelpunkt (+) bestimmt. Die Gruppen haben keinen Namen — wie
                sie heissen, muss ein Mensch entscheiden.
              </>
            ) : null}
          </div>
          <p className={styles.note}>
            Achtung: Dass die gefundenen Gruppen hier fast den echten Klassen
            entsprechen, ist Glück des Beispiels. Clustering sucht Häufungen,
            nicht Wahrheit.
          </p>
        </div>
      </div>
    </div>
  );
}
