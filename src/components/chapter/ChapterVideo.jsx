import { useCallback, useEffect, useRef, useState } from "react";
import style from "./ChapterVideo.module.css";

const RATIO = 9 / 16;
const PIP_MIN_W = 240;
const PIP_MAX_W = 760;
const PIP_MARGIN = 20;

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * ChapterVideo — Erklärvideo mit Bild-im-Bild
 *
 * Ablauf:
 * 1. Vorschaubild (Facade) — das YouTube-Iframe wird erst beim Klick geladen.
 * 2. Angedockt: Der Player liegt als `position: fixed` exakt über seinem
 *    Platzhalter im Hero. Dadurch kann er zu Bild-im-Bild wechseln, ohne
 *    im DOM verschoben zu werden — die Wiedergabe läuft nahtlos weiter.
 * 3. Bild-im-Bild: frei verschiebbar (ziehen) und skalierbar (Ecke unten
 *    rechts). Scrollt der Hero aus dem Bild, wechselt der Player automatisch.
 *
 * @param {Object} props
 * @param {string} props.videoId — YouTube-Video-ID
 * @param {string} [props.title] — Titel des Videos
 * @param {string} [props.poster] — eigenes Vorschaubild (sonst YouTube-Thumbnail)
 */
export default function ChapterVideo({
  videoId,
  title = "Erklärvideo",
  poster,
}) {
  const slotRef = useRef(null);
  const frameRef = useRef(null);
  const autoPipRef = useRef(false);
  const dragRef = useRef(null);

  const [active, setActive] = useState(false);
  const [pip, setPip] = useState(false);
  const [dock, setDock] = useState(null);
  const [box, setBox] = useState({ x: 0, y: 0, w: 360 });
  const [busy, setBusy] = useState(null);

  /* ── Angedockt: Position des Platzhalters übernehmen ─────────────── */
  const syncDock = useCallback(() => {
    const el = slotRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();

    // Der Player liegt fix über der Seite — damit er beim Scrollen nicht
    // über Kopf- oder Fusszeile ragt, wird er am Scrollbereich beschnitten.
    const area = el.closest("main")?.getBoundingClientRect();
    const clipTop = area ? Math.max(0, area.top - r.top) : 0;
    const clipBottom = area ? Math.max(0, r.bottom - area.bottom) : 0;

    setDock({
      top: r.top,
      left: r.left,
      width: r.width,
      height: r.height,
      clip: `inset(${clipTop}px 0 ${clipBottom}px 0 round var(--radius-lg))`,
    });
  }, []);

  useEffect(() => {
    if (!active || pip || typeof window === "undefined") return;
    let ticket = 0;
    const plan = () => {
      if (ticket) return;
      ticket = requestAnimationFrame(() => {
        ticket = 0;
        syncDock();
      });
    };
    plan();
    window.addEventListener("scroll", plan, true);
    window.addEventListener("resize", plan);
    let ro;
    if (typeof ResizeObserver !== "undefined" && slotRef.current) {
      ro = new ResizeObserver(plan);
      ro.observe(slotRef.current);
    }
    return () => {
      if (ticket) cancelAnimationFrame(ticket);
      window.removeEventListener("scroll", plan, true);
      window.removeEventListener("resize", plan);
      ro?.disconnect();
    };
  }, [active, pip, syncDock]);

  /* ── Automatisch in Bild-im-Bild, sobald der Hero wegscrollt ─────── */
  const toPip = useCallback(() => {
    if (typeof window === "undefined") return;
    const w = clamp(Math.round(window.innerWidth * 0.26), PIP_MIN_W, 420);
    setBox({
      x: window.innerWidth - w - PIP_MARGIN,
      y: window.innerHeight - w * RATIO - PIP_MARGIN - 28,
      w,
    });
    setPip(true);
  }, []);

  useEffect(() => {
    if (!active || typeof IntersectionObserver === "undefined") return;
    const el = slotRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!pip && entry.intersectionRatio < 0.35) {
          autoPipRef.current = true;
          toPip();
        } else if (pip && autoPipRef.current && entry.intersectionRatio > 0.7) {
          autoPipRef.current = false;
          setPip(false);
        }
      },
      { threshold: [0, 0.35, 0.7, 1] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [active, pip, toPip]);

  /* ── Ziehen und Skalieren ────────────────────────────────────────── */
  useEffect(() => {
    if (!busy || typeof window === "undefined") return;

    const onMove = (ev) => {
      const start = dragRef.current;
      if (!start) return;
      const dx = ev.clientX - start.px;
      const dy = ev.clientY - start.py;

      if (busy === "move") {
        setBox((b) => ({
          ...b,
          x: clamp(start.x + dx, -b.w * 0.4, window.innerWidth - b.w * 0.6),
          y: clamp(start.y + dy, 0, window.innerHeight - 48),
        }));
      } else {
        const w = clamp(
          start.w + dx,
          PIP_MIN_W,
          Math.min(PIP_MAX_W, window.innerWidth - PIP_MARGIN * 2),
        );
        setBox((b) => ({ ...b, w }));
      }
    };
    const stop = () => setBusy(null);

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, [busy]);

  const beginDrag = (kind) => (ev) => {
    if (ev.button !== undefined && ev.button !== 0) return;
    dragRef.current = {
      px: ev.clientX,
      py: ev.clientY,
      x: box.x,
      y: box.y,
      w: box.w,
    };
    setBusy(kind);
  };

  /* ── Tastatur: Escape dockt wieder an ────────────────────────────── */
  useEffect(() => {
    if (!pip || typeof window === "undefined") return;
    const onKey = (ev) => {
      if (ev.key === "Escape") {
        autoPipRef.current = false;
        setPip(false);
        slotRef.current?.scrollIntoView({ block: "center" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pip]);

  if (!videoId) {
    return (
      <div ref={slotRef} className={`${style.slot} ${style.empty}`}>
        <span>Video folgt</span>
      </div>
    );
  }

  const thumb = poster ?? `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;

  const playerStyle = pip
    ? {
        top: box.y,
        left: box.x,
        width: box.w,
        height: Math.round(box.w * RATIO),
      }
    : dock
      ? {
          top: dock.top,
          left: dock.left,
          width: dock.width,
          height: dock.height,
          clipPath: dock.clip,
        }
      : { opacity: 0, pointerEvents: "none" };

  return (
    <>
      <div ref={slotRef} className={style.slot}>
        {!active && (
          <button
            type="button"
            className={style.facade}
            onClick={() => setActive(true)}
            style={{ backgroundImage: `url(${thumb})` }}
            aria-label={`${title} abspielen`}
          >
            <span className={style.play} aria-hidden="true" />
            <span className={style.facadeTitle}>{title}</span>
          </button>
        )}
        {active && !pip && (
          <span className={style.slotHint} aria-hidden="true" />
        )}
      </div>

      {active && (
        <div
          ref={frameRef}
          className={`${style.player} ${pip ? style.pip : style.docked} ${
            busy ? style.busy : ""
          }`}
          style={playerStyle}
          onPointerDown={pip ? beginDrag("move") : undefined}
        >
          <iframe
            className={style.frame}
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
            title={title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />

          <div className={style.controls}>
            {pip ? (
              <>
                <button
                  type="button"
                  className={style.ctrl}
                  title="Zurück zum Kapitelkopf"
                  aria-label="Video wieder andocken"
                  onPointerDown={(ev) => ev.stopPropagation()}
                  onClick={() => {
                    autoPipRef.current = false;
                    setPip(false);
                    slotRef.current?.scrollIntoView({
                      block: "center",
                      behavior: "smooth",
                    });
                  }}
                >
                  ⤢
                </button>
                <button
                  type="button"
                  className={style.ctrl}
                  title="Video schliessen"
                  aria-label="Video schliessen"
                  onPointerDown={(ev) => ev.stopPropagation()}
                  onClick={() => {
                    autoPipRef.current = false;
                    setPip(false);
                    setActive(false);
                  }}
                >
                  ×
                </button>
              </>
            ) : (
              <button
                type="button"
                className={style.ctrl}
                title="Bild im Bild — frei platzierbar"
                aria-label="Bild im Bild"
                onClick={() => {
                  autoPipRef.current = false;
                  toPip();
                }}
              >
                ⤡
              </button>
            )}
          </div>

          {pip && (
            <span
              className={style.grip}
              onPointerDown={(ev) => {
                ev.stopPropagation();
                beginDrag("size")(ev);
              }}
              role="presentation"
            />
          )}
        </div>
      )}
    </>
  );
}
