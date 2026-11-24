import { Math as Tex } from "@components/Katex.jsx";
import { useCallback, useEffect, useRef, useState } from "react";
import { Achsen, PLOT, zuPx, zuPy } from "./FishScatter.jsx";
import {
  ARTEN,
  BEREICH,
  erzeugeFische,
  fehlerzahl,
  lernDurchgang,
  score,
  vorhersage,
} from "./fish.js";
import styles from "./neural.module.css";

const { W, H, PAD } = PLOT;

const MODI = [
  { id: "laenge", label: "nur Länge" },
  { id: "helligkeit", label: "nur Helligkeit" },
  { id: "gerade", label: "Länge + Helligkeit" },
];

/** Punkte der Trennlinie w1*L + w2*h + b = 0 innerhalb des Diagramms. */
function trennlinie({ w1, w2, b }) {
  const { laengeMin: lo, laengeMax: hi } = BEREICH;
  if (Math.abs(w2) > 1e-9) {
    return [
      [lo, (-b - w1 * lo) / w2],
      [hi, (-b - w1 * hi) / w2],
    ];
  }
  if (Math.abs(w1) > 1e-9) {
    const l = -b / w1;
    return [
      [l, BEREICH.helligkeitMin],
      [l, BEREICH.helligkeitMax],
    ];
  }
  return null;
}

/**
 * Eine Trennfunktion von Hand oder automatisch finden.
 *
 * Erst mit einer einzelnen Messgrösse (Schwellwert), dann mit beiden
 * zusammen (Gerade). Ganz am Schluss kann man einen unbekannten Fisch
 * ins Diagramm setzen und sehen, was die Trennfunktion entscheidet.
 */
export default function FishSeparator({ title = "Eine Trennfunktion finden" }) {
  const [fische] = useState(() => erzeugeFische(24, 11));
  const [modus, setModus] = useState("laenge");
  const [schwelleL, setSchwelleL] = useState(38);
  const [schwelleH, setSchwelleH] = useState(0.5);
  const [gerade, setGerade] = useState({ w1: 0.02, w2: 1, b: -0.75 });
  const [laeuft, setLaeuft] = useState(false);
  const [durchgaenge, setDurchgaenge] = useState(0);
  const [test, setTest] = useState(null);
  const svgRef = useRef(null);

  let gewichte;
  if (modus === "laenge") gewichte = { w1: 1, w2: 0, b: -schwelleL };
  else if (modus === "helligkeit") gewichte = { w1: 0, w2: 1, b: -schwelleH };
  else gewichte = gerade;

  const falsch = fehlerzahl(gewichte, fische);

  const schritt = useCallback(() => {
    setGerade((g) => {
      const next = lernDurchgang(g, fische, 0.04);
      if (next.aenderungen === 0) setLaeuft(false);
      return { w1: next.w1, w2: next.w2, b: next.b };
    });
    setDurchgaenge((d) => d + 1);
  }, [fische]);

  useEffect(() => {
    if (!laeuft) return undefined;
    const id = setInterval(schritt, 120);
    return () => clearInterval(id);
  }, [laeuft, schritt]);

  const linie = trennlinie(gewichte);

  /** Klick ins Diagramm: unbekannten Fisch setzen. */
  const klick = (e) => {
    const svg = svgRef.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const py = ((e.clientY - r.top) / r.height) * H;
    const laenge =
      BEREICH.laengeMin +
      ((px - PAD) / (W - PAD - 20)) * (BEREICH.laengeMax - BEREICH.laengeMin);
    const helligkeit = ((H - PAD - py) / (H - PAD - 20)) * 1;
    if (laenge < BEREICH.laengeMin || laenge > BEREICH.laengeMax) return;
    if (helligkeit < 0 || helligkeit > 1) return;
    setTest({ laenge, helligkeit });
  };

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        Gesucht ist eine Regel, die aus den Messwerten die Art bestimmt.
        Probiere zuerst eine einzelne Messgrösse mit einem Schwellwert — und
        dann beide zusammen.
      </p>

      <div className={styles.phasen}>
        {MODI.map((m) => (
          <button
            key={m.id}
            type="button"
            className={`${styles.phase} ${modus === m.id ? styles.phaseAktiv : ""}`}
            onClick={() => {
              setModus(m.id);
              setLaeuft(false);
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className={styles.controls}>
        {modus === "laenge" && (
          <label className={styles.label}>
            Schwelle Länge
            <input
              className={styles.slider}
              type="range"
              min="15"
              max="65"
              step="0.5"
              value={schwelleL}
              onChange={(e) => setSchwelleL(Number(e.target.value))}
            />
            <span className={styles.wert}>{schwelleL.toFixed(1)} cm</span>
          </label>
        )}
        {modus === "helligkeit" && (
          <label className={styles.label}>
            Schwelle Helligkeit
            <input
              className={styles.slider}
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={schwelleH}
              onChange={(e) => setSchwelleH(Number(e.target.value))}
            />
            <span className={styles.wert}>{schwelleH.toFixed(2)}</span>
          </label>
        )}
        {modus === "gerade" && (
          <>
            <label className={styles.label}>
              <Tex>{"w_1"}</Tex> (Länge)
              <input
                className={styles.slider}
                type="range"
                min="-0.15"
                max="0.15"
                step="0.001"
                value={gerade.w1}
                onChange={(e) =>
                  setGerade((g) => ({ ...g, w1: Number(e.target.value) }))
                }
              />
              <span className={styles.wert}>{gerade.w1.toFixed(3)}</span>
            </label>
            <label className={styles.label}>
              <Tex>{"w_2"}</Tex> (Helligkeit)
              <input
                className={styles.slider}
                type="range"
                min="-2"
                max="2"
                step="0.02"
                value={gerade.w2}
                onChange={(e) =>
                  setGerade((g) => ({ ...g, w2: Number(e.target.value) }))
                }
              />
              <span className={styles.wert}>{gerade.w2.toFixed(2)}</span>
            </label>
            <label className={styles.label}>
              <Tex>{"b"}</Tex>
              <input
                className={styles.slider}
                type="range"
                min="-3"
                max="3"
                step="0.02"
                value={gerade.b}
                onChange={(e) =>
                  setGerade((g) => ({ ...g, b: Number(e.target.value) }))
                }
              />
              <span className={styles.wert}>{gerade.b.toFixed(2)}</span>
            </label>
          </>
        )}
      </div>

      {modus === "gerade" && (
        <div className={styles.controls}>
          <button type="button" className={styles.button} onClick={schritt}>
            1 Durchgang
          </button>
          <button
            type="button"
            className={`${styles.button} ${laeuft ? styles.buttonActive : ""}`}
            onClick={() => setLaeuft((v) => !v)}
          >
            {laeuft ? "Stopp" : "automatisch anpassen"}
          </button>
          <button
            type="button"
            className={styles.button}
            onClick={() => {
              setGerade({ w1: 0.02, w2: 1, b: -0.75 });
              setDurchgaenge(0);
              setLaeuft(false);
            }}
          >
            Zurücksetzen
          </button>
        </div>
      )}

      <div className={styles.layout}>
        <svg
          ref={svgRef}
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          onMouseDown={klick}
          role="img"
          aria-label="Streudiagramm mit Trennlinie"
        >
          <title>Trennfunktion im Merkmalsraum</title>
          <Achsen />

          {/* Trennlinie */}
          {linie && (
            <line
              x1={zuPx(linie[0][0])}
              y1={zuPy(linie[0][1])}
              x2={zuPx(linie[1][0])}
              y2={zuPy(linie[1][1])}
              stroke="var(--color-yellow)"
              strokeWidth="3"
            />
          )}

          {/* Datenpunkte */}
          {fische.map((f) => {
            const richtig = vorhersage(gewichte, f) === f.art;
            return (
              <circle
                key={f.id}
                cx={zuPx(f.laenge)}
                cy={zuPy(f.helligkeit)}
                r="7"
                fill={ARTEN[f.art].farbe}
                stroke={richtig ? "none" : "var(--color-red)"}
                strokeWidth="3"
              />
            );
          })}

          {/* unbekannter Testfisch */}
          {test && (
            <g>
              <circle
                cx={zuPx(test.laenge)}
                cy={zuPy(test.helligkeit)}
                r="9"
                fill="none"
                stroke="var(--color-orange)"
                strokeWidth="3"
              />
              <text
                x={zuPx(test.laenge) + 13}
                y={zuPy(test.helligkeit) + 4}
                fontSize="13"
                fill={ARTEN[vorhersage(gewichte, test)].farbe}
              >
                {ARTEN[vorhersage(gewichte, test)].name}?
              </text>
            </g>
          )}
        </svg>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>falsch einsortiert</span>
            <span
              className={`${styles.statValue} ${falsch > 0 ? styles.warn : styles.ok}`}
            >
              {falsch} / {fische.length}
            </span>
          </div>
          {modus === "gerade" && (
            <div className={styles.statRow}>
              <span>Lerndurchgänge</span>
              <span className={styles.statValue}>{durchgaenge}</span>
            </div>
          )}
          <div className={styles.formel}>
            <Tex>
              {
                "s = w_1 \\cdot \\text{Länge} + w_2 \\cdot \\text{Helligkeit} + b"
              }
            </Tex>
          </div>
          <div className={styles.formel}>
            <Tex>{"s \\ge 0 \\Rightarrow \\text{Lachs}"}</Tex>,{" "}
            <Tex>{"s < 0 \\Rightarrow \\text{Barsch}"}</Tex>
          </div>
          {test && (
            <div className={styles.rechnung}>
              Testfisch: {test.laenge.toFixed(1)} cm,{" "}
              {test.helligkeit.toFixed(2)}
              <br />s = {score(gewichte, test).toFixed(2)}
              <br />→ {ARTEN[vorhersage(gewichte, test)].name}
            </div>
          )}
          <p className={styles.note}>
            Rot umrandet = falsch einsortiert. Mit einer Messgrösse allein
            bleiben immer Fehler übrig. Klicke ins Diagramm, um einen
            <strong> unbekannten Fisch</strong> zu setzen: die Trennfunktion
            entscheidet allein nach der Seite der Linie.
          </p>
        </div>
      </div>
    </div>
  );
}
