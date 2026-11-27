import { useMemo, useState } from "react";
import styles from "../neural/neural.module.css";
import { FISCH_BEREICH, fischDaten, KLASSEN } from "./data.js";
import { Achsen, H, useSkala, W } from "./Plot.jsx";

const SPALTEN = 34;
const ZEILEN = 30;

/** Dichte der Normalverteilung. */
function dichte(x, mittel, streuung) {
  return (
    Math.exp(-((x - mittel) ** 2) / (2 * streuung ** 2)) /
    (streuung * Math.sqrt(2 * Math.PI))
  );
}

const fmt = (v) =>
  v === 0 ? "0" : v < 0.001 ? v.toExponential(2) : v.toFixed(4);

/** Satz von Bayes, Zähler je Klasse: P(Klasse) · P(x1|Klasse) · P(x2|Klasse). */
function zaehlerFuer(modell, prior, zweiMerkmale, x, y) {
  return modell.map((c, i) => {
    const pl = dichte(x, c.laenge.m, c.laenge.s);
    const ph = zweiMerkmale ? dichte(y, c.hell.m, c.hell.s) : 1;
    return { pl, ph, wert: prior[i] * pl * ph };
  });
}

/**
 * Naive Bayes mit **zwei** Merkmalen an den Fischdaten: Länge und
 * Helligkeit. Hier wird sichtbar, was die naive Annahme bringt (man darf
 * multiplizieren) und was der Prior bewirkt.
 */
export default function BayesZweiMerkmale() {
  const punkte = useMemo(() => fischDaten(60, 11), []);
  const [laenge, setLaenge] = useState(43);
  const [helligkeit, setHelligkeit] = useState(0.5);
  const [zweiMerkmale, setZweiMerkmale] = useState(true);
  const [priorLachs, setPriorLachs] = useState(null); // null = aus den Daten
  const { px, py } = useSkala(FISCH_BEREICH);

  /** Training = Mittelwert und Streuung je Klasse und Merkmal auszählen. */
  const modell = useMemo(
    () =>
      [0, 1].map((k) => {
        const gruppe = punkte.filter((p) => p.k === k);
        const kennwerte = (werte) => {
          const m = werte.reduce((s, v) => s + v, 0) / werte.length;
          const s = Math.sqrt(
            werte.reduce((a, v) => a + (v - m) ** 2, 0) / werte.length,
          );
          return { m, s };
        };
        return {
          k,
          n: gruppe.length,
          laenge: kennwerte(gruppe.map((p) => p.x)),
          hell: kennwerte(gruppe.map((p) => p.y)),
          anteil: gruppe.length / punkte.length,
        };
      }),
    [punkte],
  );

  const prior =
    priorLachs === null
      ? modell.map((c) => c.anteil)
      : [1 - priorLachs / 100, priorLachs / 100];

  const p0 = prior[0];
  const p1 = prior[1];
  const werte = zaehlerFuer(modell, prior, zweiMerkmale, laenge, helligkeit);
  const summe = werte.reduce((s, o) => s + o.wert, 0) || 1;
  const posterior = werte.map((o) => o.wert / summe);
  const antwort = posterior[1] > posterior[0] ? 1 : 0;

  /** Hintergrund: für jedes Feld die Wahrscheinlichkeit für «Lachs». */
  const felder = useMemo(() => {
    const out = [];
    const bx = (FISCH_BEREICH.xMax - FISCH_BEREICH.xMin) / SPALTEN;
    const by = (FISCH_BEREICH.yMax - FISCH_BEREICH.yMin) / ZEILEN;
    for (let i = 0; i < SPALTEN; i++) {
      for (let j = 0; j < ZEILEN; j++) {
        const x = FISCH_BEREICH.xMin + (i + 0.5) * bx;
        const y = FISCH_BEREICH.yMin + (j + 0.5) * by;
        const z = zaehlerFuer(modell, [p0, p1], zweiMerkmale, x, y);
        const s = z[0].wert + z[1].wert;
        const p = s === 0 ? 0.5 : z[1].wert / s;
        out.push({ i, j, x, y, p, bx, by });
      }
    }
    return out;
  }, [modell, zweiMerkmale, p0, p1]);

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>Naive Bayes mit zwei Merkmalen</p>
      <p className={styles.hinweis}>
        Jetzt zählen Länge <em>und</em> Helligkeit. Naive Bayes behandelt beide
        Merkmale getrennt und <strong>multipliziert</strong> ihre
        Wahrscheinlichkeiten. Die Farbe im Hintergrund zeigt, wie sicher sich
        das Modell an jeder Stelle ist — blass heisst «unentschieden».
      </p>

      <div className={styles.controls}>
        <label className={styles.label} htmlFor="bz-laenge">
          Länge
          <input
            id="bz-laenge"
            className={styles.slider}
            type="range"
            min={FISCH_BEREICH.xMin}
            max={FISCH_BEREICH.xMax}
            step="0.5"
            value={laenge}
            onChange={(e) => setLaenge(Number(e.target.value))}
          />
          <span className={styles.wert}>{laenge.toFixed(1)} cm</span>
        </label>
        <label className={styles.label} htmlFor="bz-hell">
          Helligkeit
          <input
            id="bz-hell"
            className={styles.slider}
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={helligkeit}
            onChange={(e) => setHelligkeit(Number(e.target.value))}
          />
          <span className={styles.wert}>{helligkeit.toFixed(2)}</span>
        </label>
        <button
          type="button"
          className={`${styles.button} ${zweiMerkmale ? styles.buttonActive : ""}`}
          onClick={() => setZweiMerkmale((v) => !v)}
        >
          {zweiMerkmale ? "beide Merkmale" : "nur die Länge"}
        </button>
        <label className={styles.label} htmlFor="bz-prior">
          Prior P(Lachs)
          <input
            id="bz-prior"
            className={styles.slider}
            type="range"
            min="5"
            max="95"
            step="1"
            value={Math.round(prior[1] * 100)}
            onChange={(e) => setPriorLachs(Number(e.target.value))}
          />
          <span className={styles.wert}>{(prior[1] * 100).toFixed(0)} %</span>
        </label>
        <button
          type="button"
          className={styles.button}
          onClick={() => setPriorLachs(null)}
        >
          Prior aus den Daten
        </button>
      </div>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Wahrscheinlichkeit für Lachs im ganzen Merkmalsraum"
        >
          <title>Naive Bayes im Merkmalsraum</title>
          {felder.map((f) => (
            <rect
              key={`${f.i}-${f.j}`}
              x={px(f.x - f.bx / 2)}
              y={py(f.y + f.by / 2)}
              width={px(FISCH_BEREICH.xMin + f.bx) - px(FISCH_BEREICH.xMin) + 1}
              height={
                py(FISCH_BEREICH.yMin) - py(FISCH_BEREICH.yMin + f.by) + 1
              }
              fill={KLASSEN[f.p > 0.5 ? 1 : 0].farbe}
              opacity={0.05 + Math.abs(f.p - 0.5) * 0.6}
            />
          ))}
          <Achsen bereich={FISCH_BEREICH} />
          {punkte.map((p) => (
            <circle
              key={p.id}
              cx={px(p.x)}
              cy={py(p.y)}
              r={5}
              fill={KLASSEN[p.k].farbe}
              opacity="0.9"
            />
          ))}
          <line
            x1={px(laenge)}
            y1={20}
            x2={px(laenge)}
            y2={H - 54}
            stroke="var(--color-yellow)"
            strokeWidth="1.5"
            strokeDasharray="5 4"
          />
          {zweiMerkmale && (
            <line
              x1={54}
              y1={py(helligkeit)}
              x2={W - 20}
              y2={py(helligkeit)}
              stroke="var(--color-yellow)"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
          )}
          <circle
            cx={px(laenge)}
            cy={py(helligkeit)}
            r={9}
            fill="none"
            stroke="var(--color-yellow)"
            strokeWidth="3"
          />
        </svg>

        <div className={styles.stats}>
          <table className={styles.tabelle}>
            <thead>
              <tr>
                <th />
                <th style={{ color: KLASSEN[0].farbe }}>Barsch</th>
                <th style={{ color: KLASSEN[1].farbe }}>Lachs</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>P(Klasse)</td>
                <td>{prior[0].toFixed(2)}</td>
                <td>{prior[1].toFixed(2)}</td>
              </tr>
              <tr>
                <td>P(Länge | Klasse)</td>
                <td>{fmt(werte[0].pl)}</td>
                <td>{fmt(werte[1].pl)}</td>
              </tr>
              <tr>
                <td>P(Hell. | Klasse)</td>
                <td>{zweiMerkmale ? fmt(werte[0].ph) : "—"}</td>
                <td>{zweiMerkmale ? fmt(werte[1].ph) : "—"}</td>
              </tr>
              <tr>
                <td>Produkt</td>
                <td>{fmt(werte[0].wert)}</td>
                <td>{fmt(werte[1].wert)}</td>
              </tr>
              <tr className={styles.zeileOk}>
                <td>normiert</td>
                <td>{(posterior[0] * 100).toFixed(1)} %</td>
                <td>{(posterior[1] * 100).toFixed(1)} %</td>
              </tr>
            </tbody>
          </table>

          <div className={styles.bars}>
            {[0, 1].map((k) => (
              <div className={styles.barRow} key={k}>
                <span>{KLASSEN[k].kurz}</span>
                <div className={styles.barTrack}>
                  <div
                    className={styles.barFill}
                    style={{
                      width: `${posterior[k] * 100}%`,
                      backgroundColor: KLASSEN[k].farbe,
                    }}
                  />
                </div>
                <span>{(posterior[k] * 100).toFixed(0)} %</span>
              </div>
            ))}
          </div>

          <div className={styles.rechnung}>
            Gelernt aus {punkte.length} Fischen:
            <br />
            Barsch: Länge {modell[0].laenge.m.toFixed(1)} ±{" "}
            {modell[0].laenge.s.toFixed(1)} cm, Helligkeit{" "}
            {modell[0].hell.m.toFixed(2)} ± {modell[0].hell.s.toFixed(2)}
            <br />
            Lachs: Länge {modell[1].laenge.m.toFixed(1)} ±{" "}
            {modell[1].laenge.s.toFixed(1)} cm, Helligkeit{" "}
            {modell[1].hell.m.toFixed(2)} ± {modell[1].hell.s.toFixed(2)}
            <br />
            <br />
            Antwort: <strong>{KLASSEN[antwort].name}</strong> mit{" "}
            {(posterior[antwort] * 100).toFixed(0)} %
          </div>

          <p className={styles.note}>
            Die Zahlen in der Tabelle sind <em>Dichten</em>, keine
            Wahrscheinlichkeiten — sie dürfen grösser als 1 sein. Wichtig ist
            nur, welche Spalte das grössere Produkt hat; durch die Normierung
            («geteilt durch die Summe») werden daraus wieder Prozente.
          </p>
          <p className={styles.note}>
            Probiere: Mit <strong>nur der Länge</strong> bleiben mittelgrosse
            Fische unklar. Kommt die Helligkeit dazu, kippt die Entscheidung oft
            — zwei schwache Hinweise ergeben zusammen einen starken. Und
            verschiebe den <strong>Prior</strong>: Wenn kaum Lachse im See sind,
            verschiebt sich die ganze Grenze.
          </p>
        </div>
      </div>
    </div>
  );
}
