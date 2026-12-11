import style from "./Cards.module.css";

/**
 * Cards — Raster für kurze, gleichwertige Begriffe (z.B. Geräte, Protokolle).
 *
 * @param {Object} props
 * @param {number} [props.min] — Mindestbreite einer Karte in rem
 */
export function Cards({ min = 14, children }) {
  return (
    <div className={style.cards} style={{ "--card-min": `${min}rem` }}>
      {children}
    </div>
  );
}

/**
 * Card — eine Karte mit Titel, optionaler Marke und Kurztext.
 *
 * @param {Object} props
 * @param {string} props.title — Begriff
 * @param {string} [props.tag] — kurze Einordnung (z.B. "Schicht 2")
 * @param {boolean} [props.muted] — abgeschwächt darstellen (z.B. veraltet)
 */
export function Card({ title, tag, muted = false, children }) {
  return (
    <article className={`${style.card} ${muted ? style.muted : ""}`}>
      <h3 className={style.cardTitle}>
        {title}
        {tag && <span className={style.tag}>{tag}</span>}
      </h3>
      <p className={style.cardText}>{children}</p>
    </article>
  );
}

export default Cards;
