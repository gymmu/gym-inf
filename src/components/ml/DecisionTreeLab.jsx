import { useMemo, useState } from "react";
import styles from "../neural/neural.module.css";
import {
  baueBaum,
  baumRechtecke,
  baumVorhersage,
  blattZahl,
  knotenListe,
  trainTestSplit,
  treffer,
} from "./algorithms.js";
import BaumSVG from "./BaumSVG.jsx";
import {
  FISCH_BEREICH,
  fischDaten,
  KLASSEN,
  ringDaten,
  verrausche,
} from "./data.js";
import { Achsen, H, useSkala, W } from "./Plot.jsx";

const DATENSAETZE = {
  fische: {
    label: "Fische (sauber)",
    laden: () => fischDaten(40, 11),
    splitSeed: 4,
  },
  verrauscht: {
    label: "Fische (mit Messfehlern)",
    laden: () => verrausche(fischDaten(60, 11), 0.15, 21),
    splitSeed: 7,
  },
  ringe: { label: "Ring-Daten", laden: () => ringDaten(70, 7), splitSeed: 4 },
};

/**
 * Entscheidungsbaum mit einstellbarer Tiefe. Links der Merkmalsraum mit den
 * Rechtecken, rechts der Baum selbst — und die Trefferquote auf Trainings-
 * und Testdaten, damit Überanpassung sichtbar wird.
 */
export default function DecisionTreeLab() {
  const [datensatz, setDatensatz] = useState("fische");
  const [maxTiefe, setMaxTiefe] = useState(1);
  const punkte = useMemo(() => DATENSAETZE[datensatz].laden(), [datensatz]);
  const { train, test } = useMemo(
    () => trainTestSplit(punkte, 0.3, DATENSAETZE[datensatz].splitSeed),
    [punkte, datensatz],
  );
  const baum = useMemo(
    () => baueBaum(train, { maxTiefe, minPunkte: 2 }),
    [train, maxTiefe],
  );
  const rechtecke = useMemo(() => baumRechtecke(baum, FISCH_BEREICH), [baum]);
  const schnitte = useMemo(
    () => knotenListe(baum, FISCH_BEREICH).filter((e) => !e.knoten.blatt),
    [baum],
  );
  const { px, py } = useSkala(FISCH_BEREICH);
  const vorhersage = (p) => baumVorhersage(baum, p);

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>Vom Split zum Baum</p>
      <p className={styles.hinweis}>
        Jede Frage schneidet den Merkmalsraum mit einem waagrechten oder
        senkrechten Schnitt. Nach mehreren Fragen bleiben lauter{" "}
        <strong>Rechtecke</strong> übrig — in jedem gilt eine feste Antwort.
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
        <label className={styles.label} htmlFor="baum-tiefe">
          maximale Tiefe
          <input
            id="baum-tiefe"
            className={styles.slider}
            type="range"
            min="1"
            max="8"
            step="1"
            value={maxTiefe}
            onChange={(e) => setMaxTiefe(Number(e.target.value))}
          />
          <span className={styles.wert}>{maxTiefe}</span>
        </label>
      </div>

      <div className={styles.layoutGleich}>
        <div>
          <svg
            className={styles.canvas}
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label="Merkmalsraum mit den Rechtecken des Baums"
          >
            <title>Entscheidungsgebiete</title>
            {rechtecke.map((r) => (
              <rect
                key={`${r.x0}-${r.y0}-${r.x1}-${r.y1}`}
                x={px(r.x0)}
                y={py(r.y1)}
                width={Math.max(0, px(r.x1) - px(r.x0))}
                height={Math.max(0, py(r.y0) - py(r.y1))}
                fill={KLASSEN[r.klasse].farbe}
                opacity="0.22"
              />
            ))}
            <Achsen bereich={FISCH_BEREICH} />
            {schnitte.map((e) => {
              const k = e.knoten;
              const linie =
                k.merkmal === "x"
                  ? {
                      x1: px(k.schwelle),
                      x2: px(k.schwelle),
                      y1: py(e.box.y1),
                      y2: py(e.box.y0),
                    }
                  : {
                      x1: px(e.box.x0),
                      x2: px(e.box.x1),
                      y1: py(k.schwelle),
                      y2: py(k.schwelle),
                    };
              return (
                <line
                  key={e.schluessel || "wurzel"}
                  {...linie}
                  stroke="var(--color-fg)"
                  strokeWidth="1.6"
                  opacity="0.55"
                />
              );
            })}
            {train.map((p) => (
              <circle
                key={`tr${p.id}`}
                cx={px(p.x)}
                cy={py(p.y)}
                r={6}
                fill={KLASSEN[p.k].farbe}
              />
            ))}
            {test.map((p) => (
              <rect
                key={`te${p.id}`}
                x={px(p.x) - 5}
                y={py(p.y) - 5}
                width="10"
                height="10"
                fill="none"
                stroke={KLASSEN[p.k].farbe}
                strokeWidth="2.5"
              />
            ))}
            <text
              x={W - 20}
              y={34}
              textAnchor="end"
              fontSize="11"
              fill="var(--color-gray-light)"
            >
              ● Training ▫ Test
            </text>
          </svg>
          <div className={styles.stats}>
            <div className={styles.statRow}>
              <span>Blätter (Rechtecke)</span>
              <span className={styles.statValue}>{blattZahl(baum)}</span>
            </div>
            <div className={styles.statRow}>
              <span>Treffer Training</span>
              <span className={styles.statValue}>
                {(treffer(train, vorhersage) * 100).toFixed(0)} %
              </span>
            </div>
            <div className={styles.statRow}>
              <span>Treffer Test</span>
              <span className={styles.statValue}>
                {(treffer(test, vorhersage) * 100).toFixed(0)} %
              </span>
            </div>
          </div>
        </div>

        <div>
          <BaumSVG baum={baum} titel="Struktur des Entscheidungsbaums" />
          <p className={styles.note}>
            Dreh die Tiefe hoch: Auf den Trainingsdaten wird der Baum immer
            besser, irgendwann perfekt. Beim Datensatz <em>mit Messfehlern</em>{" "}
            wird er auf den <em>Testdaten</em> — die er nie gesehen hat — ab
            Tiefe 3 wieder schlechter. Das ist <strong>Überanpassung</strong>:
            Der Baum baut eigene Rechtecke um einzelne falsch etikettierte
            Fische, statt die Regel dahinter zu lernen.
          </p>
        </div>
      </div>
    </div>
  );
}
