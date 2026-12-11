import style from "./Term.module.css";

/**
 * Term — Fachbegriff mit Kurzdefinition im Tooltip
 *
 * Für Details, die den Lesefluss stören würden. Der Text funktioniert
 * auch ohne Tooltip, die Definition ist nur eine Ergänzung.
 *
 * @param {Object} props
 * @param {string} props.def — Kurzdefinition
 */
export default function Term({ def, children }) {
  return (
    <button type="button" className={style.term} title={def}>
      {children}
      <span className={style.tip} role="tooltip">
        {def}
      </span>
    </button>
  );
}
