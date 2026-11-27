import { useMemo, useState } from "react";
import styles from "../neural/neural.module.css";
import { FISCH_BEREICH, fischDaten, KLASSEN, normiere } from "./data.js";
import { Achsen, H, useSkala, W } from "./Plot.jsx";

/**
 * Support Vector Machine, von Hand: Unter allen trennenden Geraden ist jene
 * die beste, die den **breitesten Korridor** zwischen den Klassen freilässt.
 */
export default function MarginLab() {
  const punkte = useMemo(() => fischDaten(30, 11), []);
  const normiert = useMemo(
    () => punkte.map((p) => ({ ...p, n: normiere(p, FISCH_BEREICH) })),
    [punkte],
  );
  const [winkel, setWinkel] = useState(55);
  const [lage, setLage] = useState(0.5);
  const { px, py } = useSkala(FISCH_BEREICH);

  const rad = (winkel * Math.PI) / 180;
  const w = { x: Math.cos(rad), y: Math.sin(rad) };

  /** Projektion aller Punkte auf die Richtung w. */
  const proj = normiert.map((p) => ({ p, t: w.x * p.n.x + w.y * p.n.y }));
  const maxBarsch = Math.max(
    ...proj.filter((o) => o.p.k === 0).map((o) => o.t),
  );
  const minLachs = Math.min(...proj.filter((o) => o.p.k === 1).map((o) => o.t));
  const korridor = minLachs - maxBarsch;

  const fehler = proj.filter((o) => (o.t >= lage ? 1 : 0) !== o.p.k).length;
  const abstaende = proj.map((o) => Math.abs(o.t - lage));
  const randAbstand = Math.min(...abstaende);
  const stuetz = proj.filter((o) => Math.abs(o.t - lage) < randAbstand + 0.004);

  /** Beste Richtung: grösster Korridor über alle Winkel. */
  const bester = useMemo(() => {
    let best = { winkel: 0, breite: -1, lage: 0.5 };
    for (let g = 0; g < 180; g += 0.5) {
      const r = (g * Math.PI) / 180;
      const d = { x: Math.cos(r), y: Math.sin(r) };
      const t = normiert.map((p) => ({
        k: p.k,
        t: d.x * p.n.x + d.y * p.n.y,
      }));
      const a = Math.max(...t.filter((o) => o.k === 0).map((o) => o.t));
      const b = Math.min(...t.filter((o) => o.k === 1).map((o) => o.t));
      if (b - a > best.breite)
        best = { winkel: g, breite: b - a, lage: (a + b) / 2 };
    }
    return best;
  }, [normiert]);

  /** Linie w·n = c in Pixelkoordinaten (Endpunkte am Rand des Bildes). */
  const linie = (c) => {
    const pts = [];
    // Schnitt mit den vier Rändern des Einheitsquadrats.
    const kandidaten = [
      { x: 0, y: w.y === 0 ? null : (c - w.x * 0) / w.y },
      { x: 1, y: w.y === 0 ? null : (c - w.x * 1) / w.y },
      { y: 0, x: w.x === 0 ? null : (c - w.y * 0) / w.x },
      { y: 1, x: w.x === 0 ? null : (c - w.y * 1) / w.x },
    ];
    for (const k of kandidaten) {
      if (k.x === null || k.y === null) continue;
      if (k.x >= -0.001 && k.x <= 1.001 && k.y >= -0.001 && k.y <= 1.001) {
        pts.push(k);
      }
    }
    if (pts.length < 2) return null;
    const zuPixel = (p) => ({
      x: px(
        FISCH_BEREICH.xMin + p.x * (FISCH_BEREICH.xMax - FISCH_BEREICH.xMin),
      ),
      y: py(
        FISCH_BEREICH.yMin + p.y * (FISCH_BEREICH.yMax - FISCH_BEREICH.yMin),
      ),
    });
    const a = zuPixel(pts[0]);
    const b = zuPixel(pts[pts.length - 1]);
    return { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
  };

  const mitte = linie(lage);
  const oben = linie(lage + randAbstand);
  const unten = linie(lage - randAbstand);

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>
        Der breiteste Korridor: Support Vector Machine
      </p>
      <p className={styles.hinweis}>
        Durch dieselben Fische passen unendlich viele trennende Geraden. Welche
        ist die beste? Die SVM antwortet: jene mit dem grössten{" "}
        <strong>Sicherheitsabstand</strong> zu den nächsten Punkten beider
        Klassen.
      </p>

      <div className={styles.controls}>
        <label className={styles.label} htmlFor="svm-winkel">
          Richtung
          <input
            id="svm-winkel"
            className={styles.slider}
            type="range"
            min="0"
            max="179"
            step="1"
            value={winkel}
            onChange={(e) => setWinkel(Number(e.target.value))}
          />
          <span className={styles.wert}>{winkel}°</span>
        </label>
        <label className={styles.label} htmlFor="svm-lage">
          Verschiebung
          <input
            id="svm-lage"
            className={styles.slider}
            type="range"
            min="-1"
            max="1.42"
            step="0.005"
            value={lage}
            onChange={(e) => setLage(Number(e.target.value))}
          />
          <span className={styles.wert}>{lage.toFixed(2)}</span>
        </label>
        <button
          type="button"
          className={styles.button}
          onClick={() => {
            setWinkel(Math.round(bester.winkel));
            setLage(Number(bester.lage.toFixed(3)));
          }}
        >
          breitesten Korridor suchen
        </button>
      </div>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Trennlinie mit Sicherheitsabstand"
        >
          <title>Rand und Stützvektoren</title>
          <Achsen bereich={FISCH_BEREICH} />
          {oben && unten && (
            <polygon
              points={`${oben.x1},${oben.y1} ${oben.x2},${oben.y2} ${unten.x2},${unten.y2} ${unten.x1},${unten.y1}`}
              fill="var(--color-yellow)"
              opacity="0.12"
            />
          )}
          {[oben, unten].map(
            (l) =>
              l && (
                <line
                  key={`${l.x1}-${l.y1}-${l.x2}`}
                  x1={l.x1}
                  y1={l.y1}
                  x2={l.x2}
                  y2={l.y2}
                  stroke="var(--color-yellow)"
                  strokeDasharray="5 4"
                  strokeWidth="1.5"
                />
              ),
          )}
          {mitte && (
            <line
              x1={mitte.x1}
              y1={mitte.y1}
              x2={mitte.x2}
              y2={mitte.y2}
              stroke="var(--color-yellow)"
              strokeWidth="2.5"
            />
          )}
          {normiert.map((p) => (
            <circle
              key={p.id}
              cx={px(p.x)}
              cy={py(p.y)}
              r={stuetz.some((s) => s.p.id === p.id) ? 9 : 6}
              fill={KLASSEN[p.k].farbe}
              stroke={
                stuetz.some((s) => s.p.id === p.id)
                  ? "var(--color-yellow)"
                  : "none"
              }
              strokeWidth="2.5"
            />
          ))}
        </svg>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>Breite des Korridors</span>
            <span className={styles.statValue}>
              {(2 * randAbstand).toFixed(3)}
            </span>
          </div>
          <div className={styles.statRow}>
            <span>falsch einsortiert</span>
            <span
              className={`${styles.statValue} ${fehler > 0 ? styles.warn : styles.ok}`}
            >
              {fehler}
            </span>
          </div>
          <div className={styles.statRow}>
            <span>möglich wäre</span>
            <span className={styles.statValue}>
              {Math.max(0, korridor).toFixed(3)}
            </span>
          </div>
          <p className={styles.note}>
            Die gelb umrandeten Punkte sind die <strong>Stützvektoren</strong>:
            nur sie bestimmen die Lage der Linie. Alle anderen Fische könnte man
            wegwerfen, ohne dass sich etwas ändert. Genau das macht die SVM
            robust — und erklärt ihren Namen.
          </p>
          <p className={styles.note}>
            Trick für krumme Grenzen: Man rechnet die Daten erst in einen Raum
            mit mehr Merkmalen um (z.&nbsp;B. zusätzlich <em>Länge²</em>), wo
            sie wieder gerade trennbar sind. Das ist der{" "}
            <strong>Kernel-Trick</strong>.
          </p>
        </div>
      </div>
    </div>
  );
}
