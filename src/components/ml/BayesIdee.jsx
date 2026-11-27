import { useMemo, useState } from "react";
import styles from "../neural/neural.module.css";
import { FISCH_BEREICH, fischDaten, KLASSEN } from "./data.js";
import { PAD, ticks, useSkala, W } from "./Plot.jsx";

const HOEHE = 300;
const KLASSEN_BEREICH = { ...FISCH_BEREICH, yMin: 0, yMax: 1 };
const FAECHER = 10;

/** Normalverteilungsdichte. */
function dichte(x, mittel, streuung) {
  return (
    Math.exp(-((x - mittel) ** 2) / (2 * streuung ** 2)) /
    (streuung * Math.sqrt(2 * Math.PI))
  );
}

/**
 * Einstieg in Naive Bayes: Statt einer Grenze schaut man sich an, wie
 * typisch ein Messwert für jede Klasse ist — und vergleicht.
 */
export default function BayesIdee() {
  const punkte = useMemo(() => fischDaten(60, 11), []);
  const [laenge, setLaenge] = useState(41);
  const { px } = useSkala(KLASSEN_BEREICH);

  const proKlasse = [0, 1].map((k) => {
    const werte = punkte.filter((p) => p.k === k).map((p) => p.x);
    const mittel = werte.reduce((s, v) => s + v, 0) / werte.length;
    const streuung = Math.sqrt(
      werte.reduce((s, v) => s + (v - mittel) ** 2, 0) / werte.length,
    );
    return { k, werte, mittel, streuung, anteil: werte.length / punkte.length };
  });

  // P(Merkmal | Klasse) · P(Klasse), danach normiert — der Satz von Bayes.
  const gewichte = proKlasse.map(
    (c) => dichte(laenge, c.mittel, c.streuung) * c.anteil,
  );
  const summe = gewichte.reduce((s, g) => s + g, 0) || 1;
  const posterior = gewichte.map((g) => g / summe);
  const antwort = posterior[1] > posterior[0] ? 1 : 0;

  const maxDichte = Math.max(
    ...proKlasse.flatMap((c) =>
      ticks(FISCH_BEREICH.xMin, FISCH_BEREICH.xMax, 120).map((x) =>
        dichte(x, c.mittel, c.streuung),
      ),
    ),
  );

  const kurve = (c) => {
    const schritte = 120;
    const punkteKurve = [];
    for (let i = 0; i <= schritte; i++) {
      const x =
        FISCH_BEREICH.xMin +
        (i / schritte) * (FISCH_BEREICH.xMax - FISCH_BEREICH.xMin);
      const y = dichte(x, c.mittel, c.streuung) / maxDichte;
      punkteKurve.push(
        `${px(x).toFixed(1)},${(HOEHE - PAD - y * (HOEHE - PAD - 30)).toFixed(1)}`,
      );
    }
    return punkteKurve.join(" ");
  };

  // Histogramm pro Klasse, nur zur Veranschaulichung der Rohdaten.
  const breite = (FISCH_BEREICH.xMax - FISCH_BEREICH.xMin) / FAECHER;
  const histogramm = proKlasse.map((c) => {
    const faecher = new Array(FAECHER).fill(0);
    for (const v of c.werte) {
      const i = Math.min(
        FAECHER - 1,
        Math.floor((v - FISCH_BEREICH.xMin) / breite),
      );
      faecher[i]++;
    }
    const max = Math.max(...faecher, 1);
    return { k: c.k, faecher, max };
  });

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>Wie typisch ist dieser Messwert?</p>
      <p className={styles.hinweis}>
        Naive Bayes zieht keine Grenze. Es schaut sich an, wie die Längen{" "}
        <em>innerhalb</em> jeder Art verteilt sind, und fragt für einen neuen
        Fisch: Zu welcher Verteilung passt dieser Wert besser? Verschiebe die
        gelbe Linie.
      </p>

      <div className={styles.controls}>
        <label className={styles.label} htmlFor="bayes-laenge">
          Länge in cm
          <input
            id="bayes-laenge"
            className={styles.slider}
            type="range"
            min={FISCH_BEREICH.xMin}
            max={FISCH_BEREICH.xMax}
            step="0.5"
            value={laenge}
            onChange={(e) => setLaenge(Number(e.target.value))}
          />
          <span className={styles.wert}>{laenge.toFixed(1)}</span>
        </label>
      </div>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${HOEHE}`}
          role="img"
          aria-label="Verteilung der Länge je Fischart"
        >
          <title>Verteilungen je Klasse</title>

          {histogramm.map((h) =>
            h.faecher.map((anzahl, i) => {
              if (anzahl === 0) return null;
              const hoehe = (anzahl / h.max) * (HOEHE - PAD - 30) * 0.55;
              const von = FISCH_BEREICH.xMin + i * breite;
              return (
                <rect
                  key={`${h.k}-ab-${von}`}
                  x={px(von) + 1}
                  y={HOEHE - PAD - hoehe}
                  width={
                    px(FISCH_BEREICH.xMin + breite) - px(FISCH_BEREICH.xMin) - 2
                  }
                  height={hoehe}
                  fill={KLASSEN[h.k].farbe}
                  opacity="0.25"
                />
              );
            }),
          )}

          {proKlasse.map((c) => (
            <polyline
              key={c.k}
              points={kurve(c)}
              fill="none"
              stroke={KLASSEN[c.k].farbe}
              strokeWidth="2.5"
            />
          ))}

          <line
            x1={PAD}
            y1={HOEHE - PAD}
            x2={W - 20}
            y2={HOEHE - PAD}
            stroke="var(--color-bg-lighter)"
            strokeWidth="2"
          />
          {ticks(FISCH_BEREICH.xMin, FISCH_BEREICH.xMax, 4).map((t) => (
            <text
              key={t}
              x={px(t)}
              y={HOEHE - PAD + 18}
              textAnchor="middle"
              fontSize="12"
              fill="var(--color-gray-light)"
            >
              {t.toFixed(0)}
            </text>
          ))}
          <text
            x={W - 20}
            y={HOEHE - 10}
            textAnchor="end"
            fontSize="13"
            fill="var(--color-fg)"
          >
            Länge in cm
          </text>

          <line
            x1={px(laenge)}
            y1={20}
            x2={px(laenge)}
            y2={HOEHE - PAD}
            stroke="var(--color-yellow)"
            strokeWidth="2.5"
            strokeDasharray="6 4"
          />
          {proKlasse.map((c) => (
            <circle
              key={`pt${c.k}`}
              cx={px(laenge)}
              cy={
                HOEHE -
                PAD -
                (dichte(laenge, c.mittel, c.streuung) / maxDichte) *
                  (HOEHE - PAD - 30)
              }
              r={6}
              fill={KLASSEN[c.k].farbe}
              stroke="var(--color-bg-dark)"
              strokeWidth="2"
            />
          ))}
        </svg>

        <div className={styles.stats}>
          {proKlasse.map((c, i) => (
            <div className={styles.statRow} key={c.k}>
              <span style={{ color: KLASSEN[c.k].farbe }}>
                P({KLASSEN[c.k].name} | {laenge.toFixed(1)} cm)
              </span>
              <span className={styles.statValue}>
                {(posterior[i] * 100).toFixed(0)} %
              </span>
            </div>
          ))}
          <div className={styles.bars}>
            {proKlasse.map((c, i) => (
              <div className={styles.barRow} key={`bar${c.k}`}>
                <span>{KLASSEN[c.k].kurz}</span>
                <div className={styles.barTrack}>
                  <div
                    className={styles.barFill}
                    style={{
                      width: `${posterior[i] * 100}%`,
                      backgroundColor: KLASSEN[c.k].farbe,
                    }}
                  />
                </div>
                <span>{(posterior[i] * 100).toFixed(0)} %</span>
              </div>
            ))}
          </div>
          <div className={styles.rechnung}>
            Barsch: Mittel {proKlasse[0].mittel.toFixed(1)} cm, Streuung{" "}
            {proKlasse[0].streuung.toFixed(1)}
            <br />
            Lachs: Mittel {proKlasse[1].mittel.toFixed(1)} cm, Streuung{" "}
            {proKlasse[1].streuung.toFixed(1)}
            <br />
            <br />
            Antwort: <strong>{KLASSEN[antwort].name}</strong>
          </div>
          <p className={styles.note}>
            Das Ergebnis ist keine blosse Schublade, sondern eine{" "}
            <strong>Wahrscheinlichkeit</strong>. In der Mitte, wo sich die
            Kurven kreuzen, sagt das Modell ehrlich «etwa 50:50» — ein Baum
            hätte dort einfach behauptet, er wisse es.
          </p>
        </div>
      </div>
    </div>
  );
}
