import { useCallback, useEffect, useRef, useState } from "react";
import { GROESSE, variante, vorlage } from "./digits.js";
import styles from "./neural.module.css";

const VB_W = 920;
const VB_H = 540;

// Bildraster oben links
const ZELLE = 44;
const GX = 24;
const GY = 30;

// Zielstreifen unten
const S_BREITE = 13.2;
const S_HOEHE = 38;
const SX = 24;
const SY = 420;

const N = GROESSE * GROESSE;
const SPAN = 14; // wie viele Pixel gleichzeitig unterwegs sind

const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);

/**
 * Vom Bild zur Eingabe: Die 64 Pixel eines 8×8-Bildes werden zeilenweise
 * zu einem Vektor mit 64 Zahlen ausgerollt. Genau das bekommt das Netz.
 */
export default function PixelToVector({
  title = "Vom Bild zum Eingabevektor",
}) {
  const [ziffer, setZiffer] = useState(3);
  const [bild, setBild] = useState(() => vorlage(3));
  const [fortschritt, setFortschritt] = useState(0);
  const [laeuft, setLaeuft] = useState(false);
  const [zeigeWerte, setZeigeWerte] = useState(false);
  const [hover, setHover] = useState(null);
  const raf = useRef(0);

  useEffect(() => {
    if (!laeuft) return undefined;
    let letzte = performance.now();
    const tick = (jetzt) => {
      const dt = (jetzt - letzte) / 1000;
      letzte = jetzt;
      setFortschritt((p) => {
        const neu = p + dt * 0.35;
        if (neu >= 1) {
          setLaeuft(false);
          return 1;
        }
        return neu;
      });
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [laeuft]);

  const waehle = useCallback((z, zufall = false) => {
    setZiffer(z);
    setBild(zufall ? variante(z, Math.random) : vorlage(z));
    setFortschritt(0);
    setLaeuft(false);
  }, []);

  /** Fortschritt eines einzelnen Pixels (0 = im Bild, 1 = im Vektor). */
  const pixelFortschritt = (k) =>
    Math.min(1, Math.max(0, (fortschritt * (N + SPAN) - k) / SPAN));

  const aktiverIndex = Math.min(N - 1, Math.floor(fortschritt * (N + SPAN)));
  const aktiveZeile = Math.floor(aktiverIndex / GROESSE);

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        Ein Netz kennt keine Bilder, nur Zahlenlisten. Zeile für Zeile werden
        die Pixel aneinandergehängt: Index = Zeile · 8 + Spalte.
      </p>

      <div className={styles.controls}>
        {Array.from({ length: 10 }, (_, z) => (
          <button
            // biome-ignore lint/suspicious/noArrayIndexKey: Index ist die Ziffer
            key={`z${z}`}
            type="button"
            className={`${styles.button} ${ziffer === z ? styles.buttonActive : ""}`}
            onClick={() => waehle(z)}
          >
            {z}
          </button>
        ))}
        <button
          type="button"
          className={styles.button}
          onClick={() => waehle(ziffer, true)}
        >
          verrauschte Variante
        </button>
      </div>

      <div className={styles.controls}>
        <button
          type="button"
          className={`${styles.button} ${laeuft ? styles.buttonActive : ""}`}
          onClick={() => {
            if (fortschritt >= 1) setFortschritt(0);
            setLaeuft((v) => !v);
          }}
        >
          {laeuft ? "Pause" : "Ausrollen"}
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => {
            setLaeuft(false);
            setFortschritt(0);
          }}
        >
          Zurück zum Bild
        </button>
        <label className={styles.label}>
          Animation
          <input
            className={styles.slider}
            type="range"
            min="0"
            max="1"
            step="0.005"
            value={fortschritt}
            onChange={(e) => {
              setLaeuft(false);
              setFortschritt(Number(e.target.value));
            }}
          />
          <span className={styles.wert}>{(fortschritt * 100).toFixed(0)}%</span>
        </label>
        <button
          type="button"
          className={`${styles.button} ${zeigeWerte ? styles.buttonActive : ""}`}
          onClick={() => setZeigeWerte((v) => !v)}
        >
          Zahlen zeigen
        </button>
      </div>

      <svg
        className={styles.canvas}
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        role="img"
        aria-label="Animation vom Bildraster zum Eingabevektor"
      >
        <title>8×8-Bild wird zu einem Vektor mit 64 Zahlen ausgerollt</title>

        {/* Platzhalter im Raster */}
        {bild.map((_, k) => (
          <rect
            // biome-ignore lint/suspicious/noArrayIndexKey: feste Pixelposition
            key={`g${k}`}
            x={GX + (k % GROESSE) * ZELLE + 1}
            y={GY + Math.floor(k / GROESSE) * ZELLE + 1}
            width={ZELLE - 2}
            height={ZELLE - 2}
            rx="4"
            fill="none"
            stroke="var(--color-bg-lighter)"
          />
        ))}

        {/* Platzhalter im Vektor */}
        {bild.map((_, k) => (
          <rect
            // biome-ignore lint/suspicious/noArrayIndexKey: fester Vektorindex
            key={`s${k}`}
            x={SX + k * S_BREITE + 0.5}
            y={SY}
            width={S_BREITE - 1}
            height={S_HOEHE}
            fill="none"
            stroke="var(--color-bg-lighter)"
          />
        ))}

        {/* Beschriftungen */}
        <text x={GX} y={GY - 10} fontSize="16" fill="var(--color-gray-light)">
          Bild: 8 × 8 Pixel
        </text>
        <text x={SX} y={SY - 14} fontSize="16" fill="var(--color-gray-light)">
          Eingabevektor: 64 Zahlen zwischen 0 und 1
        </text>

        {/* Indexmarken unter dem Vektor */}
        {Array.from({ length: 9 }, (_, i) => i * 8).map((k) => (
          <text
            key={`i${k}`}
            x={SX + k * S_BREITE + 1}
            y={SY + S_HOEHE + 18}
            fontSize="12"
            fill="var(--color-gray-light)"
          >
            {k}
          </text>
        ))}

        {/* Zeilennummern links */}
        {Array.from({ length: GROESSE }, (_, r) => (
          <text
            // biome-ignore lint/suspicious/noArrayIndexKey: feste Zeilennummer
            key={`zl${r}`}
            x={GX - 10}
            y={GY + r * ZELLE + ZELLE / 2 + 5}
            textAnchor="end"
            fontSize="13"
            fill={
              fortschritt > 0 && aktiveZeile === r
                ? "var(--color-yellow)"
                : "var(--color-gray-light)"
            }
          >
            {r}
          </text>
        ))}

        {/* Die wandernden Pixel */}
        {bild.map((v, k) => {
          const p = ease(pixelFortschritt(k));
          const gx = GX + (k % GROESSE) * ZELLE + 1;
          const gy = GY + Math.floor(k / GROESSE) * ZELLE + 1;
          const sx = SX + k * S_BREITE + 0.5;
          const x = lerp(gx, sx, p);
          const y = lerp(gy, SY, p);
          const bw = lerp(ZELLE - 2, S_BREITE - 1, p);
          const bh = lerp(ZELLE - 2, S_HOEHE, p);
          const unterwegs = p > 0.02 && p < 0.98;
          const hervor = hover === k;
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: feste Pixelnummer
            <g key={`p${k}`}>
              {/* biome-ignore lint/a11y/noStaticElementInteractions: reine Hover-Info, Inhalt steht auch im Text */}
              <rect
                x={x}
                y={y}
                width={bw}
                height={bh}
                rx={lerp(4, 1, p)}
                fill="var(--color-fg)"
                opacity={0.08 + v * 0.92}
                stroke={
                  hervor
                    ? "var(--color-blue)"
                    : unterwegs
                      ? "var(--color-yellow)"
                      : "none"
                }
                strokeWidth={hervor ? 3 : 2}
                aria-label={`Pixel ${k}, Wert ${v.toFixed(2)}`}
                onMouseEnter={() => setHover(k)}
                onMouseLeave={() => setHover(null)}
              />
              {zeigeWerte && p > 0.8 && (
                <text
                  x={x + bw / 2}
                  y={y + bh / 2 + 4}
                  textAnchor="middle"
                  fontSize="9"
                  fill={v > 0.5 ? "var(--color-bg)" : "var(--color-fg)"}
                >
                  {v.toFixed(1).replace("0.", ".")}
                </text>
              )}
            </g>
          );
        })}

        {/* Hinweis zum Pixel unter der Maus */}
        {hover !== null && (
          <text
            x={VB_W - 24}
            y={GY + 20}
            textAnchor="end"
            fontSize="18"
            fill="var(--color-blue)"
          >
            Zeile {Math.floor(hover / GROESSE)}, Spalte {hover % GROESSE} →
            Index {hover} = {bild[hover].toFixed(2)}
          </text>
        )}

        {/* Rechnung zum Index */}
        <text
          x={VB_W - 24}
          y={GY + 60}
          textAnchor="end"
          fontSize="16"
          fill="var(--color-gray-light)"
        >
          Index = Zeile · 8 + Spalte
        </text>
        <text
          x={VB_W - 24}
          y={GY + 90}
          textAnchor="end"
          fontSize="16"
          fill="var(--color-gray-light)"
        >
          {fortschritt >= 1
            ? "fertig: 64 Eingänge für das Netz"
            : `ausgerollt: ${Math.min(N, Math.floor(fortschritt * (N + SPAN)))} von 64`}
        </text>
      </svg>

      <p className={styles.note}>
        Jeder dieser 64 Werte bekommt im Netz ein eigenes Gewicht. Die
        Information «nebeneinander» geht dabei verloren — das Netz muss sie aus
        den Daten neu lernen.
      </p>
    </div>
  );
}
