import { useCallback, useEffect, useRef, useState } from "react";
import { Achsen, PLOT, zuPx, zuPy } from "./FishScatter.jsx";
import {
  ARTEN,
  BEREICH,
  erzeugeFische,
  fischPfad,
  schwanzPfad,
} from "./fish.js";
import styles from "./neural.module.css";
import { mulberry32, shuffle } from "./nn.js";

const W = 720;
const H = 300;
const BAND_Y = 148; // Oberkante des Bandes
const BAND_MITTE = BAND_Y - 14; // Höhe, auf der die Fische schwimmen
const SCANNER_X = 285;
const WEICHE_X = 430; // hier beginnt die Sortierung
const BEHAELTER_X = 590; // hier sind die Fische in ihrem Behälter
const TEMPO = 115; // Pixel pro Sekunde

/** Zielhöhe der beiden Sortierbahnen: Lachs oben, Barsch unten. */
const BAHN_Y = [BAND_MITTE + 76, BAND_MITTE - 76];

/** Länge in cm → Länge in Pixeln auf dem Band. */
const pxLaenge = (cm) => 18 + (cm / 65) * 70;

/** Graustufe aus der Helligkeit. */
const grau = (h) => {
  const v = Math.round(55 + h * 185);
  return `rgb(${v}, ${Math.round(v * 0.92)}, ${Math.round(v * 0.78)})`;
};

/** Höhe eines Fisches an der Stelle x (nach der Weiche fächert er auf). */
function hoeheBei(x, art, sortiert) {
  if (!sortiert || x < WEICHE_X) return BAND_MITTE;
  const t = Math.min((x - WEICHE_X) / (BEHAELTER_X - WEICHE_X), 1);
  return BAND_MITTE + (BAHN_Y[art] - BAND_MITTE) * t;
}

/**
 * Animation des Einstiegsbeispiels: Fische laufen über ein Fliessband durch
 * einen Scanner. Der Scanner misst Länge und Helligkeit, die Weiche dahinter
 * sortiert die Fische in zwei Behälter — und jede Messung wird gleichzeitig
 * als Punkt in den Merkmalsraum eingetragen.
 */
export default function FishScanner({
  title = "Messen und sortieren am Fliessband",
  mitPlot = true,
  onMessung,
}) {
  const [fische] = useState(() =>
    shuffle(erzeugeFische(24, 11).slice(), mulberry32(5)),
  );
  const [laeuft, setLaeuft] = useState(true);
  const [aufBand, setAufBand] = useState([]);
  const [messungen, setMessungen] = useState([]);
  const [zaehler, setZaehler] = useState([0, 0]);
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
      const fertig = [];
      for (const f of band.current) {
        const x = f.x + TEMPO * dt;
        if (x > BEHAELTER_X + 30) {
          fertig.push(f);
          continue;
        }
        if (!f.gemessen && x >= SCANNER_X) {
          frisch.push(f);
          neu.push({ ...f, x, gemessen: true });
        } else {
          neu.push({ ...f, x });
        }
      }
      const letzter = neu[neu.length - 1];
      if (!letzter || letzter.x > 190) neu.push(neuerFisch());
      band.current = neu;
      setAufBand(neu);

      if (frisch.length > 0) {
        setBlitz(t);
        setMessungen((m) => [...m, ...frisch].slice(-60));
        for (const f of frisch) onMessung?.(f);
      }
      if (fertig.length > 0) {
        setZaehler((z) => {
          const n = [...z];
          for (const f of fertig) n[f.art] += 1;
          return n;
        });
      }
      raf.current = requestAnimationFrame(schritt);
    };
    raf.current = requestAnimationFrame(schritt);
    return () => cancelAnimationFrame(raf.current);
  }, [laeuft, neuerFisch, onMessung]);

  const blitzAktiv = letzteZeit.current - blitz < 280 && blitz > 0;
  const letzte = messungen[messungen.length - 1];

  const zuruecksetzen = () => {
    band.current = [];
    setAufBand([]);
    setMessungen([]);
    setZaehler([0, 0]);
  };

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        Der Scanner misst bei jedem Fisch zwei Dinge: die <strong>Länge</strong>{" "}
        und die <strong>Helligkeit</strong> der Haut. Die Weiche dahinter
        schiebt den Fisch in den passenden Behälter — und dieselben zwei Zahlen
        werden rechts als <strong>Punkt</strong> eingetragen.
      </p>

      <div className={styles.controls}>
        <button
          type="button"
          className={`${styles.button} ${laeuft ? styles.buttonActive : ""}`}
          onClick={() => setLaeuft((v) => !v)}
        >
          {laeuft ? "Band anhalten" : "Band starten"}
        </button>
        <button type="button" className={styles.button} onClick={zuruecksetzen}>
          Zurücksetzen
        </button>
      </div>

      <div className={mitPlot ? styles.layoutGleich : styles.layout}>
        <div>
          <svg
            className={styles.canvas}
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label="Fliessband mit Scanner und Sortierweiche"
          >
            <title>Fliessband mit Scanner und Sortierweiche</title>

            {/* Fliessband bis zur Weiche */}
            <rect
              x="0"
              y={BAND_Y}
              width={WEICHE_X}
              height="18"
              fill="var(--color-bg-light)"
            />
            {Array.from({ length: 15 }, (_, i) => (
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

            {/* Die beiden Sortierbahnen */}
            {[1, 0].map((art) => (
              <g key={`bahn-${art}`}>
                <path
                  d={`M ${WEICHE_X} ${BAND_Y} L ${BEHAELTER_X} ${BAHN_Y[art] + 14}`}
                  stroke="var(--color-bg-light)"
                  strokeWidth="16"
                  fill="none"
                  strokeLinecap="round"
                />
                <rect
                  x={BEHAELTER_X}
                  y={BAHN_Y[art] - 30}
                  width="112"
                  height="60"
                  rx="6"
                  fill="var(--color-bg-light)"
                  stroke={ARTEN[art].farbe}
                  strokeWidth="2"
                />
                <text
                  x={BEHAELTER_X + 56}
                  y={BAHN_Y[art] - 8}
                  textAnchor="middle"
                  fontSize="13"
                  fill={ARTEN[art].farbe}
                >
                  {ARTEN[art].name}
                </text>
                <text
                  x={BEHAELTER_X + 56}
                  y={BAHN_Y[art] + 18}
                  textAnchor="middle"
                  fontSize="16"
                  fill="var(--color-fg)"
                >
                  {zaehler[art]}
                </text>
              </g>
            ))}

            {/* Weiche */}
            <circle
              cx={WEICHE_X}
              cy={BAND_MITTE}
              r="6"
              fill="var(--color-bg-lighter)"
            />
            <text
              x={WEICHE_X}
              y={BAND_Y + 36}
              textAnchor="middle"
              fontSize="12"
              fill="var(--color-gray-light)"
            >
              Weiche
            </text>

            {/* Fische */}
            {aufBand.map((f) => {
              const l = pxLaenge(f.laenge);
              const y = hoeheBei(f.x, f.art, f.gemessen);
              return (
                <g key={f.key} transform={`translate(${f.x}, ${y})`}>
                  <path d={schwanzPfad(l)} fill={grau(f.helligkeit)} />
                  <path
                    d={fischPfad(l)}
                    fill={grau(f.helligkeit)}
                    stroke={
                      f.gemessen
                        ? ARTEN[f.art].farbe
                        : "var(--color-bg-lighter)"
                    }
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

            <text
              x="12"
              y={H - 10}
              fontSize="12"
              fill="var(--color-gray-light)"
            >
              Helligkeit: {BEREICH.helligkeitMin} = dunkel,{" "}
              {BEREICH.helligkeitMax} = hell
            </text>
          </svg>

          <table className={styles.tabelle}>
            <thead>
              <tr>
                <th>Länge</th>
                <th>Hellig.</th>
                <th>Behälter</th>
              </tr>
            </thead>
            <tbody>
              {messungen
                .slice(-4)
                .reverse()
                .map((m) => (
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
        </div>

        {mitPlot && (
          <div>
            <svg
              className={styles.canvas}
              viewBox={`0 0 ${PLOT.W} ${PLOT.H}`}
              role="img"
              aria-label="Merkmalsraum: jede Messung wird ein Punkt"
            >
              <title>Merkmalsraum</title>
              <Achsen />
              {messungen.map((m, i) => (
                <circle
                  key={m.key}
                  cx={zuPx(m.laenge)}
                  cy={zuPy(m.helligkeit)}
                  r={i === messungen.length - 1 ? 9 : 6.5}
                  fill={ARTEN[m.art].farbe}
                  stroke={
                    i === messungen.length - 1 ? "var(--color-yellow)" : "none"
                  }
                  strokeWidth="2"
                />
              ))}
            </svg>
            <p className={styles.note}>
              Jeder Fisch wird zu einer Zeile aus zwei Zahlen und damit zu einem
              Punkt. Die Farbe ist das <strong>Etikett</strong>: Bei diesen
              Fischen kennen wir die Art noch, weil jemand sie von Hand bestimmt
              hat.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
