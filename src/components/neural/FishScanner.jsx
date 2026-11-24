import { useCallback, useEffect, useRef, useState } from "react";
import {
  ARTEN,
  BEREICH,
  erzeugeFische,
  fischPfad,
  schwanzPfad,
} from "./fish.js";
import styles from "./neural.module.css";
import { mulberry32, shuffle } from "./nn.js";

const W = 680;
const H = 240;
const BAND_Y = 150;
const SCANNER_X = 340;
const TEMPO = 110; // Pixel pro Sekunde

/** Länge in cm → Länge in Pixeln auf dem Band. */
const pxLaenge = (cm) => 18 + (cm / 65) * 70;

/** Graustufe aus der Helligkeit. */
const grau = (h) => {
  const v = Math.round(55 + h * 185);
  return `rgb(${v}, ${Math.round(v * 0.92)}, ${Math.round(v * 0.78)})`;
};

/**
 * Animation des Einstiegsbeispiels: Fische laufen über ein Fliessband durch
 * einen Scanner. Der Scanner misst Länge und Helligkeit und schreibt die
 * Messwerte in eine Tabelle.
 */
export default function FishScanner({
  title = "Ein automatischer Fisch-Scanner",
  onMessung,
}) {
  const [fische] = useState(() =>
    shuffle(erzeugeFische(24, 11).slice(), mulberry32(5)),
  );
  const [laeuft, setLaeuft] = useState(true);
  const [aufBand, setAufBand] = useState([]);
  const [messungen, setMessungen] = useState([]);
  const [blitz, setBlitz] = useState(0);

  const naechster = useRef(0);
  const letzteZeit = useRef(0);
  const raf = useRef(0);
  const band = useRef([]);

  const neuerFisch = useCallback(() => {
    const f = fische[naechster.current % fische.length];
    naechster.current += 1;
    return {
      ...f,
      key: `${f.id}-${naechster.current}`,
      x: -60,
      gemessen: false,
    };
  }, [fische]);

  useEffect(() => {
    if (!laeuft) {
      letzteZeit.current = 0;
      return undefined;
    }
    const schritt = (t) => {
      const dt = letzteZeit.current
        ? Math.min((t - letzteZeit.current) / 1000, 0.05)
        : 0;
      letzteZeit.current = t;

      const neu = [];
      const frisch = [];
      for (const f of band.current) {
        const x = f.x + TEMPO * dt;
        if (x > W + 70) continue;
        if (!f.gemessen && x >= SCANNER_X) {
          frisch.push(f);
          neu.push({ ...f, x, gemessen: true });
        } else {
          neu.push({ ...f, x });
        }
      }
      const letzter = neu[neu.length - 1];
      if (!letzter || letzter.x > 210) neu.push(neuerFisch());
      band.current = neu;
      setAufBand(neu);

      if (frisch.length > 0) {
        setBlitz(t);
        setMessungen((m) => [...m, ...frisch].slice(-40));
        for (const f of frisch) onMessung?.(f);
      }
      raf.current = requestAnimationFrame(schritt);
    };
    raf.current = requestAnimationFrame(schritt);
    return () => cancelAnimationFrame(raf.current);
  }, [laeuft, neuerFisch, onMessung]);

  const blitzAktiv = letzteZeit.current - blitz < 280 && blitz > 0;
  const letzte = messungen[messungen.length - 1];

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        Die Fische laufen über ein Fliessband. Der Scanner misst bei jedem Fisch
        zwei Dinge: die <strong>Länge</strong> und die{" "}
        <strong>Helligkeit</strong> der Haut. Aus einem Fisch werden so zwei
        Zahlen.
      </p>

      <div className={styles.controls}>
        <button
          type="button"
          className={`${styles.button} ${laeuft ? styles.buttonActive : ""}`}
          onClick={() => setLaeuft((v) => !v)}
        >
          {laeuft ? "Band anhalten" : "Band starten"}
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => setMessungen([])}
        >
          Messwerte löschen
        </button>
      </div>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Fliessband mit Fischen, die durch einen Scanner laufen"
        >
          <title>Fliessband mit Scanner</title>

          {/* Fliessband */}
          <rect
            x="0"
            y={BAND_Y}
            width={W}
            height="18"
            fill="var(--color-bg-light)"
          />
          {Array.from({ length: 24 }, (_, i) => (
            <line
              // biome-ignore lint/suspicious/noArrayIndexKey: feste Position auf dem Band
              key={`band-${i}`}
              x1={i * 30}
              y1={BAND_Y}
              x2={i * 30 + 10}
              y2={BAND_Y + 18}
              stroke="var(--color-bg-lighter)"
              strokeWidth="2"
            />
          ))}

          {/* Fische */}
          {aufBand.map((f) => {
            const l = pxLaenge(f.laenge);
            return (
              <g key={f.key} transform={`translate(${f.x}, ${BAND_Y - 14})`}>
                <path d={schwanzPfad(l)} fill={grau(f.helligkeit)} />
                <path
                  d={fischPfad(l)}
                  fill={grau(f.helligkeit)}
                  stroke="var(--color-bg-lighter)"
                  strokeWidth="1.5"
                />
                <circle cx={l * 0.3} cy={-l * 0.06} r="2.5" fill="#1d2021" />
                {f.gemessen && (
                  <text
                    y={-l * 0.42}
                    textAnchor="middle"
                    fontSize="12"
                    fill={ARTEN[f.art].farbe}
                  >
                    {ARTEN[f.art].name}
                  </text>
                )}
              </g>
            );
          })}

          {/* Scanner */}
          <rect
            x={SCANNER_X - 46}
            y="18"
            width="92"
            height="46"
            rx="6"
            fill="var(--color-bg-light)"
            stroke="var(--color-blue)"
            strokeWidth="2"
          />
          <text
            x={SCANNER_X}
            y="46"
            textAnchor="middle"
            fontSize="13"
            fill="var(--color-blue)"
          >
            SCANNER
          </text>
          <line
            x1={SCANNER_X}
            y1="64"
            x2={SCANNER_X}
            y2={BAND_Y}
            stroke={blitzAktiv ? "var(--color-yellow)" : "var(--color-blue)"}
            strokeWidth={blitzAktiv ? 5 : 2}
            opacity={blitzAktiv ? 1 : 0.45}
          />

          {/* Anzeige der letzten Messung */}
          {letzte && (
            <g transform={`translate(${SCANNER_X + 70}, 26)`}>
              <text fontSize="13" fill="var(--color-gray-light)">
                Länge:
              </text>
              <text x="60" fontSize="13" fill="var(--color-fg)">
                {letzte.laenge.toFixed(1)} cm
              </text>
              <text y="20" fontSize="13" fill="var(--color-gray-light)">
                Hellig.:
              </text>
              <text x="60" y="20" fontSize="13" fill="var(--color-fg)">
                {letzte.helligkeit.toFixed(2)}
              </text>
            </g>
          )}

          <text x="12" y={H - 14} fontSize="12" fill="var(--color-gray-light)">
            Helligkeit: {BEREICH.helligkeitMin} = dunkel,{" "}
            {BEREICH.helligkeitMax} = hell
          </text>
        </svg>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>gemessene Fische</span>
            <span className={styles.statValue}>{messungen.length}</span>
          </div>
          <table className={styles.tabelle}>
            <thead>
              <tr>
                <th>Länge</th>
                <th>Hellig.</th>
                <th>Art</th>
              </tr>
            </thead>
            <tbody>
              {messungen.slice(-7).map((m) => (
                <tr key={m.key}>
                  <td>{m.laenge.toFixed(1)}</td>
                  <td>{m.helligkeit.toFixed(2)}</td>
                  <td style={{ color: ARTEN[m.art].farbe }}>
                    {ARTEN[m.art].name}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={styles.note}>
            Jeder Fisch wird zu einer Zeile aus zwei Zahlen. Die Art daneben ist
            das <strong>Etikett</strong>: bei diesen Fischen wissen wir sie
            noch, weil jemand sie von Hand bestimmt hat.
          </p>
        </div>
      </div>
    </div>
  );
}
