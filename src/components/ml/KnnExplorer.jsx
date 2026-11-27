import { useMemo, useRef, useState } from "react";
import styles from "../neural/neural.module.css";
import { knnVorhersage, trainTestSplit, treffer } from "./algorithms.js";
import { FISCH_BEREICH, fischDaten, KLASSEN, ringDaten } from "./data.js";
import { Achsen, H, PAD, useSkala, W } from "./Plot.jsx";

const SPALTEN = 40;
const ZEILEN = 34;

const DATENSAETZE = {
  fische: { label: "Fische", laden: () => fischDaten(40, 11) },
  ringe: { label: "Ring-Daten", laden: () => ringDaten(70, 7) },
};

/**
 * k-nächste Nachbarn: das Verfahren ohne Training. Der Testpunkt lässt sich
 * mit der Maus verschieben, k mit dem Regler verändern.
 */
export default function KnnExplorer() {
  const [datensatz, setDatensatz] = useState("fische");
  const punkte = useMemo(() => DATENSAETZE[datensatz].laden(), [datensatz]);
  const { train, test } = useMemo(
    () => trainTestSplit(punkte, 0.3, 4),
    [punkte],
  );
  const [k, setK] = useState(3);
  const [zeigeGebiete, setZeigeGebiete] = useState(false);
  const [q, setQ] = useState({ x: 40, y: 0.5 });
  const svgRef = useRef(null);
  const { px, py, xWert, yWert } = useSkala(FISCH_BEREICH);

  const ergebnis = knnVorhersage(train, q, k, FISCH_BEREICH);
  const radius = ergebnis.nachbarn[ergebnis.nachbarn.length - 1]?.d ?? 0;

  const gitter = useMemo(() => {
    if (!zeigeGebiete) return [];
    const zellen = [];
    const bx = (FISCH_BEREICH.xMax - FISCH_BEREICH.xMin) / SPALTEN;
    const by = (FISCH_BEREICH.yMax - FISCH_BEREICH.yMin) / ZEILEN;
    for (let i = 0; i < SPALTEN; i++) {
      for (let j = 0; j < ZEILEN; j++) {
        const x = FISCH_BEREICH.xMin + (i + 0.5) * bx;
        const y = FISCH_BEREICH.yMin + (j + 0.5) * by;
        const r = knnVorhersage(train, { x, y }, k, FISCH_BEREICH);
        zellen.push({ i, j, x, y, bx, by, klasse: r.klasse });
      }
    }
    return zellen;
  }, [train, k, zeigeGebiete]);

  const bewege = (e) => {
    if (e.type === "pointermove" && e.buttons === 0) return;
    const rect = svgRef.current.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * W;
    const sy = ((e.clientY - rect.top) / rect.height) * H;
    setQ({
      x: Math.min(
        FISCH_BEREICH.xMax,
        Math.max(FISCH_BEREICH.xMin, xWert(Math.max(PAD, sx))),
      ),
      y: Math.min(FISCH_BEREICH.yMax, Math.max(FISCH_BEREICH.yMin, yWert(sy))),
    });
  };

  const vorhersage = (p) => knnVorhersage(train, p, k, FISCH_BEREICH).klasse;
  // Pixelradius im x-Massstab (die Merkmale sind für den Abstand normiert).
  const rPixel = radius * (px(FISCH_BEREICH.xMax) - px(FISCH_BEREICH.xMin));

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>k-nächste Nachbarn</p>
      <p className={styles.hinweis}>
        Dieses Verfahren lernt gar nichts — es merkt sich einfach alle
        Trainingsdaten. Für einen neuen Fisch sucht es die <em>k</em>{" "}
        ähnlichsten bekannten Fische und lässt sie abstimmen. Ziehe den gelben
        Punkt umher.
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
        <label className={styles.label} htmlFor="knn-k">
          k
          <input
            id="knn-k"
            className={styles.slider}
            type="range"
            min="1"
            max="15"
            step="2"
            value={k}
            onChange={(e) => setK(Number(e.target.value))}
          />
          <span className={styles.wert}>{k}</span>
        </label>
        <button
          type="button"
          className={`${styles.button} ${zeigeGebiete ? styles.buttonActive : ""}`}
          onClick={() => setZeigeGebiete((v) => !v)}
        >
          Gebiete zeigen
        </button>
      </div>

      <div className={styles.layout}>
        <svg
          ref={svgRef}
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="k-nächste Nachbarn im Merkmalsraum"
          onPointerDown={bewege}
          onPointerMove={bewege}
        >
          <title>Abstimmung der nächsten Nachbarn</title>
          {gitter.map((z) => (
            <rect
              key={`${z.i}-${z.j}`}
              x={px(z.x - z.bx / 2)}
              y={py(z.y + z.by / 2)}
              width={px(z.bx) - px(0) + 1}
              height={py(0) - py(z.by) + 1}
              fill={KLASSEN[z.klasse].farbe}
              opacity="0.18"
            />
          ))}
          <Achsen bereich={FISCH_BEREICH} />
          <circle
            cx={px(q.x)}
            cy={py(q.y)}
            r={Math.max(rPixel, 2)}
            fill="var(--color-yellow)"
            opacity="0.08"
            stroke="var(--color-yellow)"
            strokeDasharray="4 4"
          />
          {ergebnis.nachbarn.map((n) => (
            <line
              key={`l${n.p.id}`}
              x1={px(q.x)}
              y1={py(q.y)}
              x2={px(n.p.x)}
              y2={py(n.p.y)}
              stroke="var(--color-yellow)"
              strokeWidth="1.5"
              opacity="0.7"
            />
          ))}
          {train.map((p) => (
            <circle
              key={p.id}
              cx={px(p.x)}
              cy={py(p.y)}
              r={ergebnis.nachbarn.some((n) => n.p.id === p.id) ? 8 : 5.5}
              fill={KLASSEN[p.k].farbe}
            />
          ))}
          <circle
            cx={px(q.x)}
            cy={py(q.y)}
            r={7}
            fill="var(--color-yellow)"
            stroke="var(--color-bg-dark)"
            strokeWidth="2"
          />
        </svg>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>Stimmen Barsch</span>
            <span className={styles.statValue}>{ergebnis.stimmen[0]}</span>
          </div>
          <div className={styles.statRow}>
            <span>Stimmen Lachs</span>
            <span className={styles.statValue}>{ergebnis.stimmen[1]}</span>
          </div>
          <div className={styles.statRow}>
            <span>Ergebnis</span>
            <span
              className={styles.statValue}
              style={{ color: KLASSEN[ergebnis.klasse].farbe }}
            >
              {KLASSEN[ergebnis.klasse].name}
            </span>
          </div>
          <div className={styles.statRow}>
            <span>Treffer Test</span>
            <span className={styles.statValue}>
              {(treffer(test, vorhersage) * 100).toFixed(0)} %
            </span>
          </div>
          <div className={styles.rechnung}>
            {ergebnis.nachbarn.map((n, i) => (
              <div key={n.p.id}>
                {i + 1}. {KLASSEN[n.p.k].name} — Abstand {n.d.toFixed(3)}
              </div>
            ))}
          </div>
          <p className={styles.note}>
            k wird ungerade gewählt, damit es bei zwei Klassen kein
            Unentschieden gibt. Kleines k = sehr zerklüftete Gebiete (jeder
            einzelne Punkt zählt), grosses k = glatte Gebiete, aber feine
            Strukturen gehen verloren.
          </p>
        </div>
      </div>
    </div>
  );
}
