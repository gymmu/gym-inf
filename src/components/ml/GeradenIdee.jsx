import { useMemo, useState } from "react";
import styles from "../neural/neural.module.css";
import { FISCH_BEREICH, fischDaten, KLASSEN, normiere } from "./data.js";
import { Achsen, H, useSkala, W } from "./Plot.jsx";

/** Drei Geraden, die alle perfekt trennen — aber nicht gleich gut sind. */
const GERADEN = [
  { name: "Gerade A", winkel: 45, lage: 0.663, farbe: "var(--color-orange)" },
  { name: "Gerade B", winkel: 55, lage: 0.676, farbe: "var(--color-yellow)" },
  { name: "Gerade C", winkel: 65, lage: 0.691, farbe: "var(--color-blue)" },
];

/**
 * Einstieg in die SVM: Es gibt unendlich viele trennende Geraden. Erst wenn
 * man den Abstand zu den nächsten Punkten anschaut, wird eine davon «die
 * beste».
 */
export default function GeradenIdee() {
  const punkte = useMemo(() => fischDaten(30, 11), []);
  const normiert = useMemo(
    () => punkte.map((p) => ({ ...p, n: normiere(p, FISCH_BEREICH) })),
    [punkte],
  );
  const [gewaehlt, setGewaehlt] = useState(null);
  const [zeigeAbstand, setZeigeAbstand] = useState(false);
  const { px, py } = useSkala(FISCH_BEREICH);

  const zuPixel = (p) => ({
    x: px(FISCH_BEREICH.xMin + p.x * (FISCH_BEREICH.xMax - FISCH_BEREICH.xMin)),
    y: py(FISCH_BEREICH.yMin + p.y * (FISCH_BEREICH.yMax - FISCH_BEREICH.yMin)),
  });

  /** Gerade w·n = c, geschnitten mit dem Einheitsquadrat. */
  const strecke = (w, c) => {
    const kandidaten = [
      { x: 0, y: w.y === 0 ? null : c / w.y },
      { x: 1, y: w.y === 0 ? null : (c - w.x) / w.y },
      { y: 0, x: w.x === 0 ? null : c / w.x },
      { y: 1, x: w.x === 0 ? null : (c - w.y) / w.x },
    ].filter(
      (k) =>
        k.x !== null &&
        k.y !== null &&
        k.x >= -0.001 &&
        k.x <= 1.001 &&
        k.y >= -0.001 &&
        k.y <= 1.001,
    );
    if (kandidaten.length < 2) return null;
    const a = zuPixel(kandidaten[0]);
    const b = zuPixel(kandidaten[kandidaten.length - 1]);
    return { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
  };

  const info = GERADEN.map((g) => {
    const rad = (g.winkel * Math.PI) / 180;
    const w = { x: Math.cos(rad), y: Math.sin(rad) };
    const proj = normiert.map((p) => ({ p, t: w.x * p.n.x + w.y * p.n.y }));
    const fehler = proj.filter((o) => (o.t >= g.lage ? 1 : 0) !== o.p.k).length;
    const abstand = Math.min(...proj.map((o) => Math.abs(o.t - g.lage)));
    const naechste = proj
      .filter((o) => Math.abs(o.t - g.lage) < abstand + 0.004)
      .map((o) => o.p);
    return { ...g, w, fehler, abstand, naechste };
  });

  const bester = info.reduce((a, b) => (b.abstand > a.abstand ? b : a));

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>Welche dieser Geraden ist die beste?</p>
      <p className={styles.hinweis}>
        Alle drei Geraden trennen die Trainingsdaten <strong>fehlerfrei</strong>
        . Für das Training sind sie also gleich gut — und trotzdem fühlt sich
        eine davon sicherer an. Schalte den Abstand zu den nächsten Fischen ein
        und schau, welche am meisten Luft lässt.
      </p>

      <div className={styles.controls}>
        {info.map((g, i) => (
          <button
            key={g.name}
            type="button"
            className={`${styles.button} ${gewaehlt === i ? styles.buttonActive : ""}`}
            onClick={() => setGewaehlt(gewaehlt === i ? null : i)}
          >
            {g.name}
          </button>
        ))}
        <button
          type="button"
          className={`${styles.button} ${zeigeAbstand ? styles.buttonActive : ""}`}
          onClick={() => setZeigeAbstand((v) => !v)}
        >
          Abstand zeigen
        </button>
      </div>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Mehrere trennende Geraden im Merkmalsraum"
        >
          <title>Trennende Geraden</title>
          <Achsen bereich={FISCH_BEREICH} />

          {info.map((g, i) => {
            const aktiv = gewaehlt === null || gewaehlt === i;
            const mitte = strecke(g.w, g.lage);
            const rand1 = strecke(g.w, g.lage - g.abstand);
            const rand2 = strecke(g.w, g.lage + g.abstand);
            if (!mitte) return null;
            return (
              <g key={g.name} opacity={aktiv ? 1 : 0.18}>
                {zeigeAbstand && rand1 && rand2 ? (
                  <>
                    <line
                      {...rand1}
                      stroke={g.farbe}
                      strokeWidth="1.5"
                      strokeDasharray="5 4"
                    />
                    <line
                      {...rand2}
                      stroke={g.farbe}
                      strokeWidth="1.5"
                      strokeDasharray="5 4"
                    />
                  </>
                ) : null}
                <line {...mitte} stroke={g.farbe} strokeWidth="2.5" />
                <text
                  x={mitte.x2 - 6}
                  y={mitte.y2 - 6}
                  textAnchor="end"
                  fontSize="12"
                  fill={g.farbe}
                >
                  {g.name}
                </text>
              </g>
            );
          })}

          {punkte.map((p) => (
            <circle
              key={p.id}
              cx={px(p.x)}
              cy={py(p.y)}
              r={6}
              fill={KLASSEN[p.k].farbe}
            />
          ))}
        </svg>

        <div className={styles.stats}>
          {info.map((g) => (
            <div className={styles.statRow} key={g.name}>
              <span style={{ color: g.farbe }}>
                {g.name} · {g.fehler} Fehler
              </span>
              <span className={styles.statValue}>
                Abstand {g.abstand.toFixed(3)}
              </span>
            </div>
          ))}
          <div className={styles.rechnung}>
            Breitester Abstand: <strong>{bester.name}</strong>
            <br />
            <br />
            Alle Geraden machen auf den Trainingsdaten gleich viele Fehler
            (nämlich keine). Unterscheiden kann man sie nur über ein{" "}
            <em>zusätzliches</em> Gütemass — hier: der Abstand zum nächsten
            Fisch.
          </div>
          <p className={styles.note}>
            Warum ist viel Abstand gut? Weil der nächste Fisch, der gemessen
            wird, etwas neben den bekannten liegen wird. Je mehr Luft zwischen
            Grenze und Daten, desto eher bleibt er auf der richtigen Seite.
          </p>
        </div>
      </div>
    </div>
  );
}
