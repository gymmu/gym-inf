import { useMemo, useState } from "react";
import styles from "../neural/neural.module.css";
import {
  baueBaum,
  baumRechtecke,
  beschneide,
  knotenListe,
} from "./algorithms.js";
import BaumSVG, { frageText } from "./BaumSVG.jsx";
import { FISCH_BEREICH, fischDaten, KLASSEN } from "./data.js";
import { Achsen, H, useSkala, W } from "./Plot.jsx";

const MAX_TIEFE = 4;

/**
 * Wie ein Baum entsteht: Schnitt für Schnitt. Links sieht man, welcher
 * Bereich gerade zerteilt wird, rechts wächst das Baumdiagramm mit.
 */
export default function BaumWachstum() {
  const punkte = useMemo(() => fischDaten(40, 11), []);
  const voll = useMemo(
    () => baueBaum(punkte, { maxTiefe: MAX_TIEFE, minPunkte: 4 }),
    [punkte],
  );
  const reihenfolge = useMemo(
    () =>
      knotenListe(voll, FISCH_BEREICH)
        .filter((e) => !e.knoten.blatt)
        .map((e) => e.schluessel),
    [voll],
  );
  const [schritt, setSchritt] = useState(0);

  const offen = useMemo(
    () => new Set(reihenfolge.slice(0, schritt)),
    [reihenfolge, schritt],
  );
  const baum = useMemo(() => beschneide(voll, offen), [voll, offen]);
  const knoten = useMemo(() => knotenListe(baum, FISCH_BEREICH), [baum]);
  const rechtecke = useMemo(() => baumRechtecke(baum, FISCH_BEREICH), [baum]);
  const { px, py } = useSkala(FISCH_BEREICH);

  const naechsterKey = reihenfolge[schritt] ?? null;
  const naechster = naechsterKey
    ? knoten.find((e) => e.schluessel === naechsterKey)
    : null;
  const naechsteFrage = naechster
    ? knotenListe(voll, FISCH_BEREICH).find(
        (e) => e.schluessel === naechsterKey,
      ).knoten
    : null;

  const schnitte = knoten.filter((e) => !e.knoten.blatt);
  const fertig = schritt >= reihenfolge.length;

  const imBereich = (p, box) =>
    p.x >= box.x0 && p.x <= box.x1 && p.y >= box.y0 && p.y <= box.y1;
  const bereichsPunkte = naechster
    ? punkte.filter((p) => imBereich(p, naechster.box))
    : [];

  const giniNachher = naechsteFrage
    ? (naechsteFrage.links.n * naechsteFrage.links.gini +
        naechsteFrage.rechts.n * naechsteFrage.rechts.gini) /
      naechsteFrage.n
    : 0;

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>Wie der Baum entsteht: Schnitt für Schnitt</p>
      <p className={styles.hinweis}>
        Der Baum beginnt mit <em>allen</em> Fischen in einem einzigen Bereich.
        Jeder Schritt sucht den Bereich, der noch am gemischtesten ist, und
        zerteilt ihn mit einer Frage in zwei reinere Hälften. Dasselbe passiert
        dann in jeder Hälfte wieder — das ist die <strong>Rekursion</strong>.
      </p>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.button}
          onClick={() => setSchritt(0)}
          disabled={schritt === 0}
        >
          ⟲ zurücksetzen
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => setSchritt((s) => Math.max(0, s - 1))}
          disabled={schritt === 0}
        >
          ◀ Schritt zurück
        </button>
        <button
          type="button"
          className={`${styles.button} ${fertig ? "" : styles.buttonActive}`}
          onClick={() => setSchritt((s) => Math.min(reihenfolge.length, s + 1))}
          disabled={fertig}
        >
          ▶ nächster Schnitt
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => setSchritt(reihenfolge.length)}
          disabled={fertig}
        >
          ⏭ fertig bauen
        </button>
        <span className={styles.wert}>
          {schritt} / {reihenfolge.length}
        </span>
      </div>

      <div className={styles.layoutGleich}>
        <div>
          <svg
            className={styles.canvas}
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label="Merkmalsraum beim schrittweisen Aufteilen"
          >
            <title>Aufteilung des Merkmalsraums</title>
            {rechtecke.map((r) => (
              <rect
                key={`${r.x0}-${r.y0}-${r.x1}-${r.y1}`}
                x={px(r.x0)}
                y={py(r.y1)}
                width={Math.max(0, px(r.x1) - px(r.x0))}
                height={Math.max(0, py(r.y0) - py(r.y1))}
                fill={KLASSEN[r.klasse].farbe}
                opacity="0.18"
              />
            ))}
            <Achsen bereich={FISCH_BEREICH} />

            {schnitte.map((e) => {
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
              return (
                <line
                  key={e.schluessel || "wurzel"}
                  {...linie}
                  stroke="var(--color-fg)"
                  strokeWidth="2"
                  opacity="0.6"
                />
              );
            })}

            {punkte.map((p) => {
              const drin = naechster && imBereich(p, naechster.box);
              return (
                <circle
                  key={p.id}
                  cx={px(p.x)}
                  cy={py(p.y)}
                  r={drin ? 6.5 : 5}
                  fill={KLASSEN[p.k].farbe}
                  opacity={naechster && !drin ? 0.35 : 1}
                />
              );
            })}

            {naechster ? (
              <>
                <rect
                  x={px(naechster.box.x0)}
                  y={py(naechster.box.y1)}
                  width={Math.max(
                    0,
                    px(naechster.box.x1) - px(naechster.box.x0),
                  )}
                  height={Math.max(
                    0,
                    py(naechster.box.y0) - py(naechster.box.y1),
                  )}
                  fill="none"
                  stroke="var(--color-orange)"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                />
                <line
                  {...(naechsteFrage.merkmal === "x"
                    ? {
                        x1: px(naechsteFrage.schwelle),
                        x2: px(naechsteFrage.schwelle),
                        y1: py(naechster.box.y1),
                        y2: py(naechster.box.y0),
                      }
                    : {
                        x1: px(naechster.box.x0),
                        x2: px(naechster.box.x1),
                        y1: py(naechsteFrage.schwelle),
                        y2: py(naechsteFrage.schwelle),
                      })}
                  stroke="var(--color-yellow)"
                  strokeWidth="2.5"
                  strokeDasharray="5 4"
                />
              </>
            ) : null}
          </svg>
        </div>

        <div>
          <BaumSVG
            baum={baum}
            naechster={naechsterKey}
            titel="Baum im Aufbau"
          />
          <div className={styles.rechnung}>
            {naechster ? (
              <>
                Nächster Bereich (orange gestrichelt):
                <br />
                {naechster.knoten.n} Fische,{" "}
                {bereichsPunkte.filter((p) => p.k === 0).length}× Barsch,{" "}
                {bereichsPunkte.filter((p) => p.k === 1).length}× Lachs
                <br />
                Gini jetzt: {naechster.knoten.gini.toFixed(3)}
                <br />
                <br />
                Beste Frage: <strong>{frageText(naechsteFrage)}</strong>
                <br />
                Gini danach: {giniNachher.toFixed(3)} (Gewinn{" "}
                {(naechster.knoten.gini - giniNachher).toFixed(3)})
              </>
            ) : (
              <>
                Fertig: {rechtecke.length} Rechtecke, kein Bereich lässt sich
                noch sinnvoll teilen (rein, zu klein oder maximale Tiefe{" "}
                {MAX_TIEFE} erreicht).
              </>
            )}
          </div>
          <p className={styles.note}>
            Gelb gestrichelt ist der Schnitt, der als Nächstes gemacht wird.
            Beachte: Ein Schnitt zerteilt nie das ganze Bild, sondern immer nur
            den Bereich, der zu diesem Knoten gehört.
          </p>
        </div>
      </div>
    </div>
  );
}
