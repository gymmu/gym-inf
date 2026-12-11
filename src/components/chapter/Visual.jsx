import style from "./Visual.module.css";

/**
 * Visual — Grafik mit kurzer Erklärung
 *
 * Jede Grafik, die auch im Video vorkommt, steht hier mit einer knappen
 * Erklärung daneben: Das Video ist dann Zusatz, nicht Voraussetzung.
 *
 * @param {Object} props
 * @param {string} [props.caption] — Bildunterschrift (eine Zeile)
 * @param {string} [props.note] — kurze Erklärung zur Grafik
 * @param {boolean} [props.wide] — Grafik über die Textbreite hinaus
 */
export default function Visual({ caption, note, wide = false, children }) {
  return (
    <figure className={`${style.visual} ${wide ? "breakout" : ""}`}>
      <div className={style.frame}>{children}</div>
      {(caption || note) && (
        <figcaption className={style.caption}>
          {caption && <span className={style.captionTitle}>{caption}</span>}
          {note && <span className={style.note}>{note}</span>}
        </figcaption>
      )}
    </figure>
  );
}
