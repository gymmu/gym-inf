import { useRef, useState } from "react";
import { Achsen, PLOT, zuPx, zuPy } from "./FishScatter.jsx";
import { ARTEN, BEREICH, erzeugeFische } from "./fish.js";
import styles from "./neural.module.css";

const { W, H, PAD } = PLOT;

/** Pixel → Messwerte. */
function zuDaten(px, py) {
  const laenge =
    BEREICH.laengeMin +
    ((px - PAD) / (W - PAD - 20)) * (BEREICH.laengeMax - BEREICH.laengeMin);
  const helligkeit = (H - PAD - py) / (H - PAD - 20);
  return { laenge, helligkeit };
}

/** Auf welcher Seite der Geraden durch A und B liegt der Punkt? */
function seite(a, b, f) {
  return (
    (b.laenge - a.laenge) * (f.helligkeit - a.helligkeit) -
    (b.helligkeit - a.helligkeit) * (f.laenge - a.laenge)
  );
}

/**
 * Einstiegs-Experiment: eine Grenze von Hand ziehen.
 *
 * Bewusst ohne Formel und ohne Verfahren — es geht nur um die Einsicht,
 * dass die beiden Arten im Merkmalsraum getrennt liegen und dass es sehr
 * viele mögliche Grenzen gibt.
 */
export default function FishGrenze({ title = "Zieh selbst eine Grenze" }) {
  const [fische] = useState(() => erzeugeFische(24, 11));
  const [a, setA] = useState({ laenge: 22, helligkeit: 0.15 });
  const [b, setB] = useState({ laenge: 58, helligkeit: 0.9 });
  const [zieht, setZieht] = useState(null);
  const svgRef = useRef(null);

  /** Vorzeichen so wählen, dass die Grenze möglichst gut passt. */
  const roh = fische.filter(
    (f) => (seite(a, b, f) >= 0 ? 1 : 0) !== f.art,
  ).length;
  const falsch = Math.min(roh, fische.length - roh);
  const gedreht = roh > fische.length - roh;
  const klasseVon = (f) => {
    const s = seite(a, b, f) >= 0 ? 1 : 0;
    return gedreht ? 1 - s : s;
  };

  const bewegen = (e) => {
    if (!zieht || !svgRef.current) return;
    const r = svgRef.current.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const py = ((e.clientY - r.top) / r.height) * H;
    const p = zuDaten(px, py);
    const d = {
      laenge: Math.min(
        Math.max(p.laenge, BEREICH.laengeMin),
        BEREICH.laengeMax,
      ),
      helligkeit: Math.min(Math.max(p.helligkeit, 0), 1),
    };
    if (zieht === "a") setA(d);
    else setB(d);
  };

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        Zieh die beiden gelben Griffe, bis die Linie die beiden Arten trennt.
        Unten steht, wie viele Fische dabei auf der falschen Seite liegen.
      </p>

      <div className={styles.layout}>
        <svg
          ref={svgRef}
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Merkmalsraum mit einer Grenze, die von Hand gezogen wird"
          onPointerMove={bewegen}
          onPointerUp={() => setZieht(null)}
          onPointerLeave={() => setZieht(null)}
        >
          <title>Grenze von Hand ziehen</title>
          <Achsen />

          <line
            x1={zuPx(a.laenge)}
            y1={zuPy(a.helligkeit)}
            x2={zuPx(b.laenge)}
            y2={zuPy(b.helligkeit)}
            stroke="var(--color-yellow)"
            strokeWidth="3"
          />

          {fische.map((f) => {
            const ok = klasseVon(f) === f.art;
            return (
              <circle
                key={f.id}
                cx={zuPx(f.laenge)}
                cy={zuPy(f.helligkeit)}
                r={ok ? 6.5 : 8}
                fill={ARTEN[f.art].farbe}
                stroke={ok ? "none" : "var(--color-red)"}
                strokeWidth="3"
              />
            );
          })}

          {[
            ["a", a],
            ["b", b],
          ].map(([id, p]) => (
            <circle
              key={id}
              cx={zuPx(p.laenge)}
              cy={zuPy(p.helligkeit)}
              r="9"
              fill="var(--color-bg)"
              stroke="var(--color-yellow)"
              strokeWidth="3"
              style={{ cursor: "grab" }}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture?.(e.pointerId);
                setZieht(id);
              }}
            />
          ))}
        </svg>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>falsch einsortiert</span>
            <span className={styles.statValue}>
              {falsch} / {fische.length}
            </span>
          </div>
          <div className={styles.statRow}>
            <span>richtig</span>
            <span className={styles.statValue}>
              {Math.round(((fische.length - falsch) / fische.length) * 100)} %
            </span>
          </div>
          <p className={styles.note}>
            Es gelingt — und zwar auf <strong>sehr viele</strong> Arten: Deine
            Nachbarin hat eine andere Linie gezogen und ist gleich gut. Genau
            daraus entsteht die Frage der nächsten Kapitel: Welche Grenze soll
            die Maschine wählen, und wie findet sie diese selbst?
          </p>
        </div>
      </div>
    </div>
  );
}
