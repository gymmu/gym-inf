import { useCallback, useMemo, useRef, useState } from "react";
import styles from "../neural/neural.module.css";
import { FISCH_BEREICH, KLASSEN, normiere, ringDaten } from "./data.js";

/** Zeichenfläche dieser Szene (etwas breiter als die 2D-Plots). */
const W = 520;
const H = 420;
/** Kantenlänge des Grundquadrats in Pixeln. */
const S = 300;
/** Höhe, auf die das dritte Merkmal gestreckt wird (nur für die Anzeige). */
const Z_SKALA = 2.0;

const CX = W / 2;
const CY = H / 2 + 30;

/** Winkel auf einen sinnvollen Bereich begrenzen. */
const klemme = (v, min, max) => Math.min(max, Math.max(min, v));

/**
 * Der Kernel-Trick zum Anfassen — als echte 3D-Szene.
 *
 * Die Ring-Daten lassen sich in der Ebene nicht mit einer Geraden trennen.
 * Rechnet man aber ein drittes Merkmal dazu — den quadrierten Abstand vom
 * Zentrum, z = (x_1 - m_1)^2 + (x_2 - m_2)^2 — so liegen die inneren Punkte
 * unten und die äusseren oben: Eine waagrechte *Ebene* trennt sie wieder.
 * Zurückgerechnet in die zwei ursprünglichen Merkmale ist diese Ebene ein
 * Kreis.
 *
 * Die Szene lässt sich mit der Maus (oder dem Finger) frei drehen:
 * links/rechts ziehen dreht um die Hochachse, hoch/runter kippt die Kamera.
 */
export default function KernelTrick() {
  const punkte = useMemo(() => ringDaten(90, 7), []);
  const [hebung, setHebung] = useState(0);
  const [hoehe, setHoehe] = useState(0.18);

  /** Kamera: Drehung um die Hochachse und Kippung (in Grad). */
  const [drehung, setDrehung] = useState(-28);
  const [kippung, setKippung] = useState(68);
  const [ziehtGerade, setZiehtGerade] = useState(false);
  const letzte = useRef(null);

  /** Merkmale auf [-0.5; 0.5] zentrieren und drittes Merkmal berechnen. */
  const daten = useMemo(
    () =>
      punkte.map((p) => {
        const n = normiere(p, FISCH_BEREICH);
        const u = n.x - 0.5;
        const v = n.y - 0.5;
        return { ...p, u, v, z: u * u + v * v };
      }),
    [punkte],
  );

  // ── Kamera ────────────────────────────────────────────────────────
  const a = (drehung * Math.PI) / 180;
  const k = (kippung * Math.PI) / 180;
  const cosA = Math.cos(a);
  const sinA = Math.sin(a);
  const cosK = Math.cos(k);
  const sinK = Math.sin(k);

  /**
   * Punkt (u, v, z) der 3D-Szene auf die Zeichenfläche projizieren.
   * Erst um die Hochachse drehen, dann die Kamera kippen.
   * kippung = 90° ist die Draufsicht (das alte 2D-Bild),
   * kippung = 0° ist die Seitenansicht.
   */
  const proj = useCallback(
    (u, v, z) => {
      const X = u * cosA - v * sinA;
      const Y = u * sinA + v * cosA;
      const Z = z * Z_SKALA * hebung;
      return {
        x: CX + X * S,
        y: CY + (Y * sinK - Z * cosK) * S,
        tiefe: Y * cosK + Z * sinK,
      };
    },
    [cosA, sinA, cosK, sinK, hebung],
  );

  /** Maus/Finger: Szene drehen. */
  const start = (e) => {
    letzte.current = { x: e.clientX, y: e.clientY };
    setZiehtGerade(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const bewege = (e) => {
    if (!letzte.current) return;
    const dx = e.clientX - letzte.current.x;
    const dy = e.clientY - letzte.current.y;
    letzte.current = { x: e.clientX, y: e.clientY };
    setDrehung((d) => d + dx * 0.4);
    setKippung((v) => klemme(v + dy * 0.3, 2, 90));
  };
  const ende = (e) => {
    letzte.current = null;
    setZiehtGerade(false);
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  // ── Hilfsformen ───────────────────────────────────────────────────

  /** Die vier Ecken einer waagrechten Fläche auf Höhe z. */
  const flaeche = (z) =>
    [
      [-0.5, -0.5],
      [0.5, -0.5],
      [0.5, 0.5],
      [-0.5, 0.5],
    ]
      .map(([u, v]) => proj(u, v, z))
      .map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`)
      .join(" ");

  /** Gitterlinien der Grundfläche. */
  const gitter = [];
  for (let i = 1; i < 6; i++) {
    const t = -0.5 + i / 6;
    const a1 = proj(t, -0.5, 0);
    const a2 = proj(t, 0.5, 0);
    const b1 = proj(-0.5, t, 0);
    const b2 = proj(0.5, t, 0);
    gitter.push({
      key: `gx${i}`,
      ...{ x1: a1.x, y1: a1.y, x2: a2.x, y2: a2.y },
    });
    gitter.push({
      key: `gy${i}`,
      ...{ x1: b1.x, y1: b1.y, x2: b2.x, y2: b2.y },
    });
  }

  /** Kreis mit Radius r, gezeichnet auf Höhe z. */
  const kreis = (r, z) => {
    const pts = [];
    for (let i = 0; i <= 72; i++) {
      const phi = (i / 72) * 2 * Math.PI;
      const q = proj(Math.cos(phi) * r, Math.sin(phi) * r, z);
      pts.push(`${q.x.toFixed(1)},${q.y.toFixed(1)}`);
    }
    return pts.join(" ");
  };

  /** Die Trennebene liegt bei z = hoehe, der zugehörige Radius ist sqrt(z). */
  const radius = Math.sqrt(Math.max(0, hoehe));
  const fehler = daten.filter(
    (p) => (p.z < hoehe ? 1 : 0) !== p.k, // k = 1 heisst «innen»
  ).length;

  /** Beste Höhe: jene mit den wenigsten Fehlern. */
  const beste = useMemo(() => {
    let best = { hoehe: 0, fehler: Number.POSITIVE_INFINITY };
    for (let h = 0.01; h < 0.5; h += 0.005) {
      const f = daten.filter((p) => (p.z < h ? 1 : 0) !== p.k).length;
      if (f < best.fehler) best = { hoehe: h, fehler: f };
    }
    return best;
  }, [daten]);

  /** Hintere Punkte zuerst zeichnen, damit die Tiefe stimmt. */
  const sortiert = useMemo(
    () =>
      daten
        .map((p) => ({ p, q: proj(p.u, p.v, p.z) }))
        .sort((x, y) => x.q.tiefe - y.q.tiefe),
    [daten, proj],
  );

  /** Punkte unterhalb der Ebene zuerst, damit die Ebene sie verdeckt. */
  const unten = sortiert.filter((o) => o.p.z < hoehe);
  const oben = sortiert.filter((o) => o.p.z >= hoehe);

  const punktZeichnen = ({ p, q }) => {
    const falsch = (p.z < hoehe ? 1 : 0) !== p.k;
    return (
      <circle
        key={p.id}
        cx={q.x}
        cy={q.y}
        r={6}
        fill={KLASSEN[p.k].farbe}
        stroke={falsch ? "var(--color-red)" : "none"}
        strokeWidth="2"
      />
    );
  };

  /** Achsenkreuz der Szene. */
  const o = proj(-0.5, -0.5, 0);
  const ax = proj(0.42, -0.5, 0);
  const ay = proj(-0.5, 0.42, 0);
  const az = proj(-0.5, -0.5, 0.5);

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>Der Kernel-Trick in 3D — zum Drehen</p>
      <p className={styles.hinweis}>
        Diese Fische lassen sich mit <strong>keiner</strong> Geraden trennen —
        die eine Art liegt als Ring um die andere. Zieh am Regler{" "}
        <em>Hebung</em>: Jeder Punkt steigt um sein neues drittes Merkmal{" "}
        <em>z</em> = (Abstand vom Zentrum)². Plötzlich genügt eine waagrechte{" "}
        <strong>Ebene</strong>. Mit der <strong>Maus im Bild ziehen</strong>{" "}
        dreht und kippt man die Szene.
      </p>

      <div className={styles.controls}>
        <label className={styles.label} htmlFor="kernel-hebung">
          Hebung
          <input
            id="kernel-hebung"
            className={styles.slider}
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={hebung}
            onChange={(e) => setHebung(Number(e.target.value))}
          />
          <span className={styles.wert}>{(hebung * 100).toFixed(0)} %</span>
        </label>
        <label className={styles.label} htmlFor="kernel-hoehe">
          Höhe der Trennebene
          <input
            id="kernel-hoehe"
            className={styles.slider}
            type="range"
            min="0.01"
            max="0.45"
            step="0.005"
            value={hoehe}
            onChange={(e) => setHoehe(Number(e.target.value))}
          />
          <span className={styles.wert}>{hoehe.toFixed(3)}</span>
        </label>
        <button
          type="button"
          className={styles.button}
          onClick={() => {
            setHebung(hebung > 0.5 ? 0 : 1);
            if (hebung <= 0.5) setKippung(klemme(kippung, 2, 55));
          }}
        >
          {hebung > 0.5 ? "zurück in die Ebene" : "anheben"}
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => setHoehe(Number(beste.hoehe.toFixed(3)))}
        >
          beste Höhe suchen
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => {
            setDrehung(-28);
            setKippung(68);
          }}
        >
          Ansicht zurücksetzen
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => {
            setDrehung(0);
            setKippung(90);
          }}
        >
          Draufsicht (2D)
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => {
            setDrehung(0);
            setKippung(6);
          }}
        >
          Seitenansicht
        </button>
      </div>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          style={{ cursor: ziehtGerade ? "grabbing" : "grab" }}
          onPointerDown={start}
          onPointerMove={bewege}
          onPointerUp={ende}
          onPointerCancel={ende}
          role="img"
          aria-label="Ring-Daten, in einen Raum mit drei Merkmalen gehoben, frei drehbar"
        >
          <title>Kernel-Trick: vom Kreis zur Ebene</title>

          {/* Grundfläche mit den zwei ursprünglichen Merkmalen */}
          <polygon
            points={flaeche(0)}
            fill="var(--color-bg-light)"
            fillOpacity="0.35"
            stroke="var(--color-bg-lighter)"
            strokeWidth="1.5"
          />
          {gitter.map((g) => (
            <line
              key={g.key}
              x1={g.x1}
              y1={g.y1}
              x2={g.x2}
              y2={g.y2}
              stroke="var(--color-bg-lighter)"
              strokeWidth="0.7"
              opacity="0.7"
            />
          ))}

          {/* Achsenkreuz */}
          <g stroke="var(--color-gray-light)" strokeWidth="1.2" opacity="0.8">
            <line x1={o.x} y1={o.y} x2={ax.x} y2={ax.y} />
            <line x1={o.x} y1={o.y} x2={ay.x} y2={ay.y} />
            {hebung > 0.05 && (
              <line
                x1={o.x}
                y1={o.y}
                x2={az.x}
                y2={az.y}
                strokeDasharray="4 3"
              />
            )}
          </g>
          <text
            x={ax.x + 6}
            y={ax.y + 4}
            fontSize="12"
            fill="var(--color-gray-light)"
          >
            x₁
          </text>
          <text
            x={ay.x + 6}
            y={ay.y + 4}
            fontSize="12"
            fill="var(--color-gray-light)"
          >
            x₂
          </text>
          {hebung > 0.05 && (
            <text
              x={az.x - 16}
              y={az.y}
              fontSize="12"
              fill="var(--color-gray-light)"
            >
              z
            </text>
          )}

          {/* Kreisgrenze in der Grundfläche */}
          <polyline
            points={kreis(radius, 0)}
            fill="none"
            stroke="var(--color-yellow)"
            strokeWidth="2"
            strokeDasharray={hebung > 0.05 ? "5 4" : "none"}
            opacity={0.9}
          />

          {/* Senkrechte Hilfslinien: wie weit wurde ein Punkt gehoben? */}
          {hebung > 0.05 &&
            sortiert
              .filter((_, i) => i % 3 === 0)
              .map(({ p }) => {
                const a0 = proj(p.u, p.v, 0);
                const b0 = proj(p.u, p.v, p.z);
                return (
                  <line
                    key={`l${p.id}`}
                    x1={a0.x}
                    y1={a0.y}
                    x2={b0.x}
                    y2={b0.y}
                    stroke="var(--color-bg-lighter)"
                    strokeWidth="1"
                  />
                );
              })}

          {/* Punkte unter der Ebene */}
          {unten.map(punktZeichnen)}

          {/* Trennebene (erst sichtbar, wenn angehoben wird) */}
          {hebung > 0.05 && (
            <g opacity={Math.min(1, hebung * 2)}>
              <polygon
                points={flaeche(hoehe)}
                fill="var(--color-yellow)"
                opacity="0.16"
                stroke="var(--color-yellow)"
                strokeWidth="1.5"
              />
              <polyline
                points={kreis(radius, hoehe)}
                fill="none"
                stroke="var(--color-yellow)"
                strokeWidth="2"
              />
            </g>
          )}

          {/* Punkte über der Ebene */}
          {oben.map(punktZeichnen)}

          <text
            x={16}
            y={26}
            fontSize="13"
            fill="var(--color-gray-light)"
          >{`z = (x₁ − m₁)² + (x₂ − m₂)²`}</text>
          <text x={16} y={H - 14} fontSize="11" fill="var(--color-gray-light)">
            {`Drehung ${Math.round(((drehung % 360) + 360) % 360)}°  ·  Kippung ${Math.round(kippung)}°  ·  im Bild ziehen zum Drehen`}
          </text>
        </svg>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>Schwelle z</span>
            <span className={styles.statValue}>{hoehe.toFixed(3)}</span>
          </div>
          <div className={styles.statRow}>
            <span>entspricht Radius</span>
            <span className={styles.statValue}>{radius.toFixed(3)}</span>
          </div>
          <div className={styles.statRow}>
            <span>falsch einsortiert</span>
            <span
              className={`${styles.statValue} ${fehler > 0 ? styles.warn : styles.ok}`}
            >
              {fehler} von {daten.length}
            </span>
          </div>

          <div className={styles.rechnung}>
            flach (0 %): keine Gerade trennt die Ringe
            <br />
            gehoben (100 %): eine Ebene z = {hoehe.toFixed(3)} genügt
            <br />
            zurück in 2D: Kreis mit Radius {radius.toFixed(3)}
          </div>

          <p className={styles.note}>
            <strong>So drehst du:</strong> im Bild ziehen — links/rechts dreht
            um die Hochachse, hoch/runter kippt die Kamera. Bei{" "}
            <em>Draufsicht</em> siehst du genau das alte 2D-Bild (der Ring), bei{" "}
            <em>Seitenansicht</em> erkennt man am besten, dass die beiden
            Klassen in zwei getrennten Höhen liegen.
          </p>
          <p className={styles.note}>
            Die Trennung ist im <strong>grösseren Raum</strong> wieder linear —
            eine Ebene. Projiziert man sie zurück auf die zwei Ausgangsmerkmale,
            wird daraus die gestrichelte <strong>Kreisgrenze</strong>. Genau so
            bekommt eine SVM krumme Grenzen, obwohl sie intern nur Geraden (bzw.
            Ebenen) kennt.
          </p>
          <p className={styles.note}>
            Das Besondere am Trick: Man muss die neuen Merkmale gar nicht
            ausrechnen. In der SVM-Rechnung kommen die Punkte nur als
            Skalarprodukte <em>x·x′</em> vor. Ersetzt man diese durch eine{" "}
            <strong>Kernelfunktion</strong>, z.&nbsp;B.{" "}
            <em>K(x, x′) = (x·x′ + 1)²</em> oder den RBF-Kernel{" "}
            <em>K(x, x′) = e^(−γ‖x−x′‖²)</em>, so rechnet man implizit im
            grösseren Raum — bei RBF sogar in einem unendlich-dimensionalen.
          </p>
        </div>
      </div>
    </div>
  );
}
