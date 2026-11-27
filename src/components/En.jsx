import styles from "./En.module.css";

/**
 * Hebt einen englischen Fachbegriff hervor.
 *
 * Verwendung:
 *   <En>feature space</En>                → (feature space)
 *   <En bare>feature space</En>           → feature space (ohne Klammern)
 */
export default function En({ children, bare = false }) {
  return (
    <span className={styles.en} lang="en">
      {bare ? children : <>({children})</>}
    </span>
  );
}
