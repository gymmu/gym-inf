import { useCallback, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import useStageFullscreen from "../useStageFullscreen";
import style from "./StageShell.module.css";

/**
 * StageShell — gemeinsames Gerüst für die Schritt-Widgets.
 *
 * Alle Lektionsgrafiken (RequestJourney, PacketSplit, …) folgen demselben
 * Muster: eine Bühne mit fixer Grösse, die als Ganzes skaliert wird, darüber
 * eine Frage, eine Schrittleiste, ein Schrittkopf und unten die Navigation.
 * Diese Komponente bündelt genau dieses Gerüst — inklusive Vollbild (Portal),
 * Tastatursteuerung und Grössenanpassung.
 *
 * Die Tastatursteuerung im Vollbild steckt in `useStageFullscreen`:
 * Pfeiltasten für die Schritte, Zifferntasten für den Sprung zu einem
 * bestimmten Schritt, `PageDown`/`PageUp` für die nächste/vorherige Grafik
 * der Seite (dort jeweils ab Schritt 1).
 *
 * Die eigentliche Darstellung eines Schrittes kommt als `children`.
 */
export default function StageShell({
  question,
  steps,
  stepIdx,
  onStep,
  width = 1120,
  height = 630,
  children,
}) {
  const [scale, setScale] = useState(1);

  const { fullscreen, setFullscreen, setAnchor, setOverlay, host, flowStyle } =
    useStageFullscreen({ steps: steps.length, stepIdx, onStep });

  const step = steps[stepIdx];

  const go = useCallback(
    (delta) => onStep(Math.min(steps.length - 1, Math.max(0, stepIdx + delta))),
    [onStep, stepIdx, steps.length],
  );

  // ─── Skalierung auf die verfügbare Fläche ───────────────────
  useLayoutEffect(() => {
    if (!host) return;
    const measure = () => {
      const byW = host.clientWidth / width;
      const next = fullscreen
        ? Math.min(byW, host.clientHeight / height)
        : Math.min(byW, 1);
      setScale(next > 0 ? next : 1);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    return () => ro.disconnect();
  }, [host, fullscreen, width, height]);

  const canvas = (
    <div
      className={style.canvas}
      style={{ width, height, transform: `scale(${scale})` }}
    >
      <div className={style.topBar}>
        <div className={style.question}>
          <span className={style.questionMark}>?</span>
          <p>{question}</p>
        </div>
        {fullscreen && (
          <span className={style.fsHint}>
            ← → Schritte · 1–9 direkt · Bild ↓ nächste Grafik
          </span>
        )}
        <button
          type="button"
          className={style.fsBtn}
          onClick={() => setFullscreen((v) => !v)}
        >
          {fullscreen ? "✕ Vollbild beenden" : "⛶ Vollbild"}
        </button>
      </div>

      <ol className={style.stepBar}>
        {steps.map((s, i) => (
          <li key={s.id}>
            <button
              type="button"
              className={`${style.stepDot} ${i === stepIdx ? style.stepDotActive : ""} ${i < stepIdx ? style.stepDotDone : ""}`}
              onClick={() => onStep(i)}
              title={s.title}
            >
              {i + 1}
            </button>
          </li>
        ))}
      </ol>

      <div className={style.stepHead}>
        <h4>
          Schritt {stepIdx + 1}: {step.title}
        </h4>
        <p>{step.lead}</p>
      </div>

      <div className={style.stage}>{children}</div>

      <div className={style.nav}>
        <button
          type="button"
          className={style.btn}
          onClick={() => go(-1)}
          disabled={stepIdx === 0}
        >
          ← zurück
        </button>
        <span className={style.navCount}>
          {stepIdx + 1} / {steps.length}
        </span>
        <button
          type="button"
          className={style.btn}
          onClick={() => go(1)}
          disabled={stepIdx === steps.length - 1}
        >
          weiter →
        </button>
      </div>
    </div>
  );

  const frame = (
    <div
      className={style.scaler}
      style={{ width: width * scale, height: height * scale }}
    >
      {canvas}
    </div>
  );

  return (
    <div className={style.host} ref={setAnchor} style={flowStyle}>
      {fullscreen
        ? createPortal(
            <div className={style.overlay} ref={setOverlay}>
              {frame}
            </div>,
            document.body,
          )
        : frame}
    </div>
  );
}
