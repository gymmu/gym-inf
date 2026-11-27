import { useMemo, useRef, useState } from "react";
import styles from "../neural/neural.module.css";
import {
  baueBaum,
  baumRechtecke,
  knotenListe,
  laufeBaum,
  pfadSchluessel,
} from "./algorithms.js";
import BaumSVG, { MERKMAL } from "./BaumSVG.jsx";
import { FISCH_BEREICH, fischDaten, KLASSEN } from "./data.js";
import { Achsen, H, useSkala, W } from "./Plot.jsx";

/**
 * Der erste Blick auf einen Entscheidungsbaum: links der Merkmalsraum, in
 * dem jede Frage einen Schnitt macht, rechts derselbe Baum als Diagramm.
 * Der Testfisch lässt sich verschieben — sein Weg durch den Baum und das
 * Rechteck, in dem er landet, leuchten gleichzeitig auf.
 */
export default function BaumLesen() {
  const punkte = useMemo(() => fischDaten(40, 11), []);
  const baum = useMemo(
    () => baueBaum(punkte, { maxTiefe: 2, minPunkte: 4 }),
    [punkte],
  );
  const rechtecke = useMemo(() => baumRechtecke(baum, FISCH_BEREICH), [baum]);
  const schnitte = useMemo(
    () => knotenListe(baum, FISCH_BEREICH).filter((e) => !e.knoten.blatt),
    [baum],
  );
  const [fisch, setFisch] = useState({ x: 43, y: 0.62 });
  const svgRef = useRef(null);
  const { px, py, xWert, yWert } = useSkala(FISCH_BEREICH);

  const { blatt, pfad } = laufeBaum(baum, fisch);
  const schluessel = pfadSchluessel(baum, fisch);
  const blattBox = useMemo(
    () =>
      knotenListe(baum, FISCH_BEREICH).find(
        (e) => e.schluessel === schluessel[schluessel.length - 1],
      )?.box,
    [baum, schluessel],
  );

  const bewege = (e) => {
    if (e.type === "pointermove" && e.buttons === 0) return;
    const rect = svgRef.current.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * W;
    const sy = ((e.clientY - rect.top) / rect.height) * H;
    setFisch({
      x: Math.min(
        FISCH_BEREICH.xMax,
        Math.max(FISCH_BEREICH.xMin, Math.round(xWert(sx) * 10) / 10),
      ),
      y: Math.min(
        FISCH_BEREICH.yMax,
        Math.max(FISCH_BEREICH.yMin, Math.round(yWert(sy) * 100) / 100),
      ),
    });
  };

  // Die Fragen entlang des Weges, jeweils mit der Antwort für diesen Fisch.
  const fragen = pfad
    .filter((k) => !k.blatt)
    .map((k) => {
      const m = MERKMAL[k.merkmal];
      const wert = fisch[k.merkmal];
      const ja = wert <= k.schwelle;
      return {
        text: `${m.name} ≤ ${m.format(k.schwelle)}${m.einheit}?`,
        wert: `${m.name} = ${m.format(wert)}${m.einheit}`,
        ja,
      };
    });

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>Was ist ein Entscheidungsbaum?</p>
      <p className={styles.hinweis}>
        Ein Entscheidungsbaum ist eine Kette von Ja/Nein-Fragen. Jede Frage
        vergleicht <em>ein</em> Merkmal mit einer Schwelle — im Bild links ist
        das ein gerader Schnitt. Nach den Fragen bleiben{" "}
        <strong>Rechtecke</strong> übrig, und in jedem Rechteck gilt eine feste
        Antwort. Zieh den gelben <strong>Testfisch</strong> herum und schau zu,
        welchen Weg er nimmt.
      </p>

      <div className={styles.layoutGleich}>
        <div>
          <svg
            ref={svgRef}
            className={styles.canvas}
            viewBox={`0 0 ${W} ${H}`}
            onPointerDown={bewege}
            onPointerMove={bewege}
            role="img"
            aria-label="Merkmalsraum mit den Schnitten des Baums"
          >
            <title>Merkmalsraum</title>
            {rechtecke.map((r) => (
              <rect
                key={`${r.x0}-${r.y0}-${r.x1}-${r.y1}`}
                x={px(r.x0)}
                y={py(r.y1)}
                width={Math.max(0, px(r.x1) - px(r.x0))}
                height={Math.max(0, py(r.y0) - py(r.y1))}
                fill={KLASSEN[r.klasse].farbe}
                opacity="0.16"
              />
            ))}
            {blattBox ? (
              <rect
                x={px(blattBox.x0)}
                y={py(blattBox.y1)}
                width={Math.max(0, px(blattBox.x1) - px(blattBox.x0))}
                height={Math.max(0, py(blattBox.y0) - py(blattBox.y1))}
                fill={KLASSEN[blatt.klasse].farbe}
                opacity="0.3"
                stroke="var(--color-yellow)"
                strokeWidth="2.5"
              />
            ) : null}
            <Achsen bereich={FISCH_BEREICH} />

            {/* Jeder Schnitt nur innerhalb des Bereichs, für den er gilt. */}
            {schnitte.map((e, i) => {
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
              const markiert = schluessel.includes(e.schluessel);
              return (
                <g key={e.schluessel || "wurzel"}>
                  <line
                    {...linie}
                    stroke={
                      markiert ? "var(--color-yellow)" : "var(--color-fg)"
                    }
                    strokeWidth={markiert ? 3 : 2}
                    opacity={markiert ? 1 : 0.5}
                  />
                  <text
                    x={linie.x1 + (k.merkmal === "x" ? 4 : 0)}
                    y={k.merkmal === "x" ? linie.y1 + 14 : linie.y1 - 5}
                    fontSize="11"
                    fill={
                      markiert
                        ? "var(--color-yellow)"
                        : "var(--color-gray-light)"
                    }
                  >
                    {i + 1}. Frage
                  </text>
                </g>
              );
            })}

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

            <circle
              cx={px(fisch.x)}
              cy={py(fisch.y)}
              r={10}
              fill="var(--color-yellow)"
              stroke="var(--color-bg-dark)"
              strokeWidth="2"
            />
          </svg>
          <p className={styles.note}>
            Schnitte sind immer waagrecht oder senkrecht — und sie gelten nur in
            dem Bereich, der zur jeweiligen Frage gehört. Schräge Grenzen kann
            ein Baum nicht ziehen.
          </p>
        </div>

        <div>
          <BaumSVG baum={baum} pfad={schluessel} titel="Baum lesen" />
          <div className={styles.rechnung}>
            Testfisch: Länge {fisch.x.toFixed(1)} cm, Helligkeit{" "}
            {fisch.y.toFixed(2)}
            <br />
            <br />
            {fragen.map((f, i) => (
              <span key={f.text}>
                {i + 1}. {f.text} — {f.wert} →{" "}
                <strong>{f.ja ? "ja" : "nein"}</strong>
                <br />
              </span>
            ))}
            <br />
            Blatt: <strong>{KLASSEN[blatt.klasse].name}</strong> ({blatt.n}{" "}
            Trainingsfische in diesem Rechteck)
          </div>
          <p className={styles.note}>
            Links der Merkmalsraum, rechts derselbe Baum als Diagramm: Jedes
            Kästchen ist eine Frage, jedes farbige Blatt ein Rechteck im Bild
            links. Der Balken unter jedem Knoten zeigt, wie die Fische dort
            gemischt sind.
          </p>
        </div>
      </div>
    </div>
  );
}
