import { Children, cloneElement, isValidElement } from "react";
import style from "./Chapter.module.css";
import ChapterSection from "./ChapterSection";

/**
 * Chapter — Rahmen einer Kapitelseite
 *
 * Nummeriert alle enthaltenen <ChapterSection> automatisch durch, damit die
 * Reihenfolge beim Umstellen nicht von Hand nachgeführt werden muss.
 */
export default function Chapter({ children }) {
  let counter = 0;

  const numbered = Children.map(children, (child) => {
    if (!isValidElement(child) || child.type !== ChapterSection) return child;
    counter += 1;
    return cloneElement(child, { number: child.props.number ?? counter });
  });

  return (
    <div className={`full-width content-grid ${style.chapter}`}>{numbered}</div>
  );
}
