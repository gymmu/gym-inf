import style from "./Takeaway.module.css";

/**
 * Takeaway — der eine Satz, der vom Abschnitt hängen bleiben soll.
 */
export default function Takeaway({ children }) {
  return <p className={style.takeaway}>{children}</p>;
}
