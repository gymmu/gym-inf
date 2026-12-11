import style from "./ChapterSection.module.css";

function slug(text) {
  return String(text)
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * ChapterSection — ein Abschnitt innerhalb eines Kapitels
 *
 * Der Abschnittswechsel ist am durchgehenden Trennstrich, der grossen
 * Nummer und dem Freiraum erkennbar — ohne zusätzliche Erklärungen.
 *
 * @param {Object} props
 * @param {string} props.title — Titel des Abschnitts
 * @param {string} [props.lead] — kurze Einordnung direkt unter dem Titel
 * @param {number} [props.number] — Nummer (wird von <Chapter> gesetzt)
 * @param {string} [props.id] — Anker-ID (sonst aus dem Titel abgeleitet)
 * @param {boolean} [props.band] — abgesetzter Hintergrund für den Abschnitt
 */
export default function ChapterSection({
  title,
  lead,
  number,
  id,
  band = false,
  children,
}) {
  const anchor = id ?? slug(title);

  return (
    <section
      id={anchor}
      className={`full-width content-grid ${style.section} ${
        band ? style.band : ""
      }`}
    >
      <div className={style.head}>
        {number != null && (
          <span className={style.number} aria-hidden="true">
            {String(number).padStart(2, "0")}
          </span>
        )}
        <h2 className={style.title}>{title}</h2>
        {lead && <p className={style.lead}>{lead}</p>}
      </div>
      {children}
    </section>
  );
}
