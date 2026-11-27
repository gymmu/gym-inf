import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

/** Kleinster Verkleinerungsfaktor, bevor als letzte Reserve doch
 *  innerhalb der Slide gescrollt wird. */
const MIN_SCALE = 0.55;

/** useLayoutEffect warnt beim Server-Rendering — dort useEffect nehmen. */
const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * ScrollSection — eine Slide einer Diashow-Seite
 *
 * - Exakt so hoch wie der sichtbare Inhaltsbereich (nie höher)
 * - Inhalt vertikal zentriert
 * - Scroll-Snapping: immer genau eine Sektion sichtbar, kein Überlappen
 * - **Kein innerer Scroll-Container**: Das Mausrad scrollt immer die Seite,
 *   auch wenn der Zeiger mitten im Text steht. Passt der Inhalt nicht
 *   (kleine Auflösung, starker Zoom), wird er stattdessen automatisch
 *   verkleinert (`zoom`), bis er auf die Slide passt.
 *
 * Das Styling steht in src/index.css unter «ScrollSection».
 *
 * @param {Object} props
 * @param {ReactNode} props.children — Kind-Element
 * @param {string} [props.area] — content | breakout | full-width
 * @param {string} [props.className] — zusätzliche Klassen
 */
export default function ScrollSection({
  children,
  area = "content",
  className = "",
}) {
  const sectionRef = useRef(null);
  const fitRef = useRef(null);
  const scaleRef = useRef(1);
  const messendRef = useRef(false);
  const [scale, setScale] = useState(1);

  const messen = useCallback(() => {
    const section = sectionRef.current;
    const fit = fitRef.current;
    if (!section || !fit || messendRef.current) return;

    messendRef.current = true;
    try {
      const stil = window.getComputedStyle(section);
      const platz =
        section.clientHeight -
        parseFloat(stil.paddingTop || 0) -
        parseFloat(stil.paddingBottom || 0);
      if (platz <= 0) return;

      // Natürliche Höhe immer ohne Zoom messen: Nur so ist das Ergebnis
      // unabhängig vom aktuellen Faktor und die Messung konvergiert.
      const vorher = fit.style.zoom;
      fit.style.zoom = "";
      const natuerlich = fit.getBoundingClientRect().height;
      fit.style.zoom = vorher;
      if (!natuerlich) return;

      const naechster = Math.min(1, Math.max(MIN_SCALE, platz / natuerlich));
      if (Math.abs(naechster - scaleRef.current) > 0.02) {
        scaleRef.current = naechster;
        setScale(naechster);
      }
    } finally {
      messendRef.current = false;
    }
  }, []);

  // Einmal nach dem Mounten messen — nicht bei jedem Render, sonst
  // schaukeln sich Animationen und Zoom-Anpassung gegenseitig hoch.
  useIsoLayoutEffect(() => {
    messen();
  }, [messen]);

  useEffect(() => {
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", messen);
      return () => window.removeEventListener("resize", messen);
    }
    let geplant = 0;
    const beobachter = new ResizeObserver(() => {
      if (geplant) return;
      geplant = requestAnimationFrame(() => {
        geplant = 0;
        messen();
      });
    });
    if (sectionRef.current) beobachter.observe(sectionRef.current);
    if (fitRef.current) beobachter.observe(fitRef.current);
    return () => {
      if (geplant) cancelAnimationFrame(geplant);
      beobachter.disconnect();
    };
  }, [messen]);

  // Nur im Extremfall (Inhalt viel zu lang) darf die Slide intern scrollen.
  const notfallScroll = scale <= MIN_SCALE + 0.001;

  return (
    <div
      ref={sectionRef}
      className={`scroll-section ${area} ${className}`.trim()}
    >
      <div
        className={`scroll-section-content${
          notfallScroll ? " scroll-section-content--scroll" : ""
        }`}
      >
        <div
          ref={fitRef}
          className="scroll-section-fit"
          style={scale < 1 ? { zoom: scale } : undefined}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
