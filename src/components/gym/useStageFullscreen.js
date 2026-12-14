import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

/**
 * useStageFullscreen — Vollbild und Tastatursteuerung für die
 * Lektionsgrafiken.
 *
 * Alle Grafiken einer Seite tragen sich in eine gemeinsame Liste ein. Die
 * Reihenfolge darin ist immer die **Reihenfolge im Dokument**: Vor jedem
 * Sprung werden die Einträge über `compareDocumentPosition` sortiert. Dafür
 * bleibt jede Grafik auch im Vollbild mit einem Platzhalter im Textfluss
 * stehen (`setAnchor`), während die Bühne selbst in ein Portal wandert
 * (`setOverlay`).
 *
 * Tasten im Vollbild:
 *
 *   • `→` · `Leertaste`      — ein Schritt weiter
 *   • `←`                    — ein Schritt zurück
 *   • `1` … `9`, `0`         — direkt zu diesem Schritt (0 = Schritt 10)
 *   • `Bild ↓` (PageDown)    — nächste Grafik der Seite, ab Schritt 1
 *   • `Bild ↑` (PageUp)      — vorherige Grafik der Seite, ab Schritt 1
 *   • `Esc`                  — Vollbild verlassen
 *
 * @param {Object} [options]
 * @param {number} [options.steps] — Anzahl Schritte der Grafik (0 = keine)
 * @param {number} [options.stepIdx] — aktueller Schritt
 * @param {(idx: number) => void} [options.onStep] — Schritt setzen
 * @param {() => void} [options.reset] — auf Schritt 1 zurücksetzen
 *        (Standard: `onStep(0)`)
 */

/** Alle eingehängten Grafiken der aktuellen Seite. */
const registry = [];

/** Die Einträge in Dokumentreihenfolge — so, wie sie auf der Seite stehen. */
function inDocumentOrder() {
  return registry
    .filter((e) => e.anchor?.isConnected)
    .sort((a, b) =>
      a.anchor.compareDocumentPosition(b.anchor) &
      Node.DOCUMENT_POSITION_FOLLOWING
        ? -1
        : 1,
    );
}

export default function useStageFullscreen({
  steps = 0,
  stepIdx = 0,
  onStep,
  reset,
} = {}) {
  const [fullscreen, setFullscreen] = useState(false);
  const [anchor, setAnchor] = useState(null);
  const [overlay, setOverlay] = useState(null);

  /** Im Vollbild wird das Overlay vermessen, sonst der Platz im Textfluss. */
  const host = fullscreen ? overlay : anchor;

  const self = useRef(null);
  if (self.current === null) self.current = { skipScroll: false };
  self.current.anchor = anchor;
  self.current.setFullscreen = setFullscreen;
  self.current.reset = reset ?? (onStep ? () => onStep(0) : undefined);

  const opts = useRef({});
  opts.current = { steps, stepIdx, onStep };

  // ─── Ein- und Austragen ─────────────────────────────────────
  useEffect(() => {
    const entry = self.current;
    registry.push(entry);
    return () => {
      const i = registry.indexOf(entry);
      if (i !== -1) registry.splice(i, 1);
    };
  }, []);

  // Höhe im Textfluss merken, damit die Seite im Vollbild nicht zusammenklappt.
  const flowHeight = useRef(0);
  useLayoutEffect(() => {
    if (!fullscreen && anchor) flowHeight.current = anchor.offsetHeight;
  });

  // Nach dem Verlassen des Vollbilds zurück zur Grafik scrollen — ausser
  // der Grund war ein Sprung zur nächsten Grafik.
  const wasFullscreen = useRef(false);
  useEffect(() => {
    if (wasFullscreen.current && !fullscreen) {
      if (self.current.skipScroll) self.current.skipScroll = false;
      else self.current.anchor?.scrollIntoView({ block: "center" });
    }
    wasFullscreen.current = fullscreen;
  }, [fullscreen]);

  /** Zur Grafik `delta` Plätze weiter unten/oben springen. */
  const jump = useCallback((delta) => {
    const list = inDocumentOrder();
    const i = list.indexOf(self.current);
    const target = list[i + delta];
    if (i === -1 || !target) return false;
    target.reset?.();
    target.setFullscreen(true);
    self.current.skipScroll = true;
    setFullscreen(false);
    return true;
  }, []);

  // ─── Tastatur im Vollbild ───────────────────────────────────
  useEffect(() => {
    if (!fullscreen) return;

    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "Escape") {
        setFullscreen(false);
        return;
      }
      if (e.key === "PageDown") {
        e.preventDefault();
        jump(1);
        return;
      }
      if (e.key === "PageUp") {
        e.preventDefault();
        jump(-1);
        return;
      }

      const { steps: count, stepIdx: cur, onStep: go } = opts.current;
      if (!count || !go) return;

      const clamp = (i) => Math.min(count - 1, Math.max(0, i));

      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        go(clamp(cur + 1));
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(clamp(cur - 1));
        return;
      }
      if (e.key === "Home") {
        e.preventDefault();
        go(0);
        return;
      }
      if (e.key === "End") {
        e.preventDefault();
        go(count - 1);
        return;
      }
      if (/^[0-9]$/.test(e.key)) {
        const idx = e.key === "0" ? 9 : Number(e.key) - 1;
        if (idx < count) {
          e.preventDefault();
          go(idx);
        }
      }
    };

    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [fullscreen, jump]);

  return {
    fullscreen,
    setFullscreen,
    /** Platzhalter im Textfluss (bleibt auch im Vollbild stehen). */
    setAnchor,
    /** Das Overlay im Portal. */
    setOverlay,
    /** Element, an dem die Skalierung gemessen wird. */
    host,
    /** Style für den Platzhalter, damit die Seite nicht zusammenklappt. */
    flowStyle: fullscreen ? { height: flowHeight.current } : undefined,
  };
}
