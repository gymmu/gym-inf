import katex from "katex";
import { useEffect, useRef } from "react";
import "katex/dist/katex.css";
import styles from "./Rechenweg.module.css";

/** Eine Formelzeile, bewusst gross gesetzt. */
function Formel({ tex, klasse = "" }) {
  const el = useRef(null);
  useEffect(() => {
    katex.render(tex, el.current, { displayMode: true, throwOnError: false });
  }, [tex]);
  return <div className={`${styles.formel} ${klasse}`.trim()} ref={el} />;
}

/** Kleine Randnotiz neben der Zeile, z. B. «| : w₂». */
function Notiz({ tex }) {
  const el = useRef(null);
  useEffect(() => {
    katex.render(tex, el.current, { displayMode: false, throwOnError: false });
  }, [tex]);
  return <span className={styles.notiz} ref={el} />;
}

/**
 * Rechenweg — eine mehrschrittige Umformung gross und ruhig dargestellt.
 *
 * Statt mehrerer Formelblöcke im Fliesstext steht pro Schritt eine Zeile:
 * Nummer, Formel in grosser Schrift, rechts die ausgeführte Umformung,
 * darunter eine kurze Begründung.
 *
 * @param {Object} props
 * @param {string} [props.titel] — Überschrift über dem Rechenweg
 * @param {ReactNode} [props.frage] — Leitfrage, die der Weg beantwortet
 * @param {Array} props.schritte — [{ formel, umformung, erklaerung, ziel }]
 *   formel     : KaTeX-String (Pflicht)
 *   umformung  : KaTeX-String für die Randnotiz (optional)
 *   erklaerung : Text/JSX unter der Formel (optional)
 *   ziel       : true = Ergebniszeile, wird hervorgehoben
 * @param {ReactNode} [props.fazit] — Satz unter dem Rechenweg
 */
export default function Rechenweg({ titel, frage, schritte = [], fazit }) {
  return (
    <div className={styles.wrapper}>
      {titel && <p className={styles.titel}>{titel}</p>}
      {frage && <p className={styles.frage}>{frage}</p>}

      <ol className={styles.liste}>
        {schritte.map((s, i) => (
          <li
            key={s.formel}
            className={`${styles.schritt} ${s.ziel ? styles.schrittZiel : ""}`.trim()}
          >
            <span className={styles.nummer}>{i + 1}</span>
            <div className={styles.inhalt}>
              <div className={styles.zeile}>
                <Formel
                  tex={s.formel}
                  klasse={s.ziel ? styles.formelZiel : ""}
                />
                {s.umformung && <Notiz tex={s.umformung} />}
              </div>
              {s.erklaerung && (
                <p className={styles.erklaerung}>{s.erklaerung}</p>
              )}
            </div>
          </li>
        ))}
      </ol>

      {fazit && <p className={styles.fazit}>{fazit}</p>}
    </div>
  );
}
