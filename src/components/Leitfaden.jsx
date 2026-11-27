import styles from "./Leitfaden.module.css";

/**
 * Leitfaden — der rote Faden eines Kapitels als sichtbare Kette.
 *
 * Zwei Darstellungen:
 *  - `aktiv` gesetzt: kompakte Kette, die aktuelle Station hervorgehoben,
 *    darunter die Leitfrage dieser Station («Wo stehen wir?»).
 *  - `aktiv` weggelassen: Übersicht mit allen Leitfragen (Fahrplan-Slide).
 *
 * @param {Object} props
 * @param {Array<{kurz: string, frage: string}>} props.stationen
 * @param {number} [props.aktiv] — Index der aktuellen Station (0-basiert)
 * @param {string} [props.titel]
 */
export default function Leitfaden({ stationen = [], aktiv, titel }) {
  const uebersicht = aktiv === undefined || aktiv === null;

  if (uebersicht) {
    return (
      <div className={styles.wrapper}>
        {titel && <p className={styles.titel}>{titel}</p>}
        <ol className={styles.plan}>
          {stationen.map((s, i) => (
            <li key={s.kurz} className={styles.planZeile}>
              <span className={styles.planNummer}>{i + 1}</span>
              <span className={styles.planKurz}>{s.kurz}</span>
              <span className={styles.planFrage}>{s.frage}</span>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  return (
    <div className={`${styles.wrapper} ${styles.kompakt}`}>
      <ol className={styles.kette}>
        {stationen.map((s, i) => (
          <li
            key={s.kurz}
            className={[
              styles.glied,
              i === aktiv ? styles.gliedAktiv : "",
              i < aktiv ? styles.gliedFertig : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <span className={styles.gliedNummer}>{i + 1}</span>
            {s.kurz}
          </li>
        ))}
      </ol>
      {stationen[aktiv] && (
        <p className={styles.leitfrage}>{stationen[aktiv].frage}</p>
      )}
    </div>
  );
}
