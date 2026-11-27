import { useMemo, useRef, useState } from "react";
import styles from "../neural/neural.module.css";
import { knnVorhersage } from "./algorithms.js";
import { FISCH_BEREICH, fischDaten, KLASSEN } from "./data.js";
import { Achsen, H, PAD, useSkala, W } from "./Plot.jsx";

const K = 3;

/**
 * Der Einstieg in k-NN: ein neuer Fisch, seine drei ähnlichsten Nachbarn,
 * deren Abstimmung. Drei Schritte, keine Formeln — alles andere kommt
 * später im grossen Widget.
 */
export default function KnnIdee() {
  const punkte = useMemo(() => fischDaten(30, 11), []);
  const [schritt, setSchritt] = useState(0);
  const [q, setQ] = useState({ x: 43, y: 0.58 });
  const svgRef = useRef(null);
  const { px, py, xWert, yWert } = useSkala(FISCH_BEREICH);

  const ergebnis = knnVorhersage(punkte, q, K, FISCH_BEREICH);
  const radius = ergebnis.nachbarn[K - 1]?.d ?? 0;
  const rPixel = radius * (px(FISCH_BEREICH.xMax) - px(FISCH_BEREICH.xMin));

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

  const SCHRITTE = [
    "1. neuer Fisch",
    "2. Nachbarn suchen",
    "3. abstimmen lassen",
  ];

  const nachbarIds = new Set(ergebnis.nachbarn.map((n) => n.p.id));

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>Die Idee: frag die drei ähnlichsten Fische</p>
      <p className={styles.hinweis}>
        k-NN baut kein Modell und zieht keine Grenze. Es legt einfach alle
        bekannten Fische in den Merkmalsraum und schaut für einen neuen Fisch
        nach, was die <strong>nächsten Nachbarn</strong> sind. Klick dich durch
        die drei Schritte — und zieh den gelben Fisch irgendwo anders hin.
      </p>

      <div className={styles.phasen}>
        {SCHRITTE.map((s, i) => (
          <span
            key={s}
            className={`${styles.phase} ${schritt === i ? styles.phaseAktiv : ""}`}
          >
            {s}
          </span>
        ))}
      </div>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.button}
          onClick={() => setSchritt((s) => Math.max(0, s - 1))}
          disabled={schritt === 0}
        >
          ◀ zurück
        </button>
        <button
          type="button"
          className={`${styles.button} ${schritt < 2 ? styles.buttonActive : ""}`}
          onClick={() => setSchritt((s) => Math.min(2, s + 1))}
          disabled={schritt === 2}
        >
          ▶ weiter
        </button>
      </div>

      <div className={styles.layout}>
        <svg
          ref={svgRef}
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          onPointerDown={bewege}
          onPointerMove={bewege}
          role="img"
          aria-label="Neuer Fisch und seine nächsten Nachbarn"
        >
          <title>k-nächste Nachbarn</title>
          <Achsen bereich={FISCH_BEREICH} />

          {schritt >= 1 ? (
            <circle
              cx={px(q.x)}
              cy={py(q.y)}
              r={rPixel}
              fill="var(--color-yellow)"
              fillOpacity="0.07"
              stroke="var(--color-yellow)"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
          ) : null}

          {schritt >= 1
            ? ergebnis.nachbarn.map((n) => (
                <line
                  key={`l${n.p.id}`}
                  x1={px(q.x)}
                  y1={py(q.y)}
                  x2={px(n.p.x)}
                  y2={py(n.p.y)}
                  stroke="var(--color-yellow)"
                  strokeWidth="2"
                />
              ))
            : null}

          {punkte.map((p) => {
            const istNachbar = schritt >= 1 && nachbarIds.has(p.id);
            return (
              <circle
                key={p.id}
                cx={px(p.x)}
                cy={py(p.y)}
                r={istNachbar ? 8 : 5.5}
                fill={KLASSEN[p.k].farbe}
                opacity={schritt >= 1 && !istNachbar ? 0.35 : 1}
                stroke={istNachbar ? "var(--color-yellow)" : "none"}
                strokeWidth="2"
              />
            );
          })}

          <circle
            cx={px(q.x)}
            cy={py(q.y)}
            r={10}
            fill={
              schritt >= 2 ? KLASSEN[ergebnis.klasse].farbe : "var(--color-fg)"
            }
            stroke="var(--color-yellow)"
            strokeWidth="3"
          />
        </svg>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>neuer Fisch</span>
            <span className={styles.statValue}>
              {q.x.toFixed(1)} cm / {q.y.toFixed(2)}
            </span>
          </div>
          {schritt >= 1 ? (
            <div className={styles.rechnung}>
              Die {K} ähnlichsten bekannten Fische:
              <br />
              {ergebnis.nachbarn.map((n, i) => (
                <span key={n.p.id}>
                  {i + 1}. {KLASSEN[n.p.k].name} — {n.p.x.toFixed(1)} cm,{" "}
                  {n.p.y.toFixed(2)}
                  <br />
                </span>
              ))}
            </div>
          ) : (
            <p className={styles.note}>
              Jeder Punkt ist ein Fisch, dessen Art wir kennen. Der gelbe Punkt
              ist ein neuer Fisch, von dem wir nur die beiden Messwerte haben.
              Welche Art ist er?
            </p>
          )}
          {schritt >= 2 ? (
            <>
              <div className={styles.statRow}>
                <span>Abstimmung</span>
                <span className={styles.statValue}>
                  {ergebnis.stimmen[0]} : {ergebnis.stimmen[1]}
                </span>
              </div>
              <div className={styles.statRow}>
                <span>Antwort</span>
                <span
                  className={styles.statValue}
                  style={{ color: KLASSEN[ergebnis.klasse].farbe }}
                >
                  {KLASSEN[ergebnis.klasse].name}
                </span>
              </div>
              <p className={styles.note}>
                Mehrheit der {K} Nachbarn gewinnt — fertig. Genau das ist das
                ganze Verfahren. Offen bleibt nur: Was heisst «ähnlich» genau,
                und wie viele Nachbarn soll man fragen?
              </p>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
