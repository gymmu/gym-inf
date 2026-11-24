import { Math as Tex } from "@components/Katex.jsx";
import { useRef, useState } from "react";
import styles from "./neural.module.css";

const VB = 440;
const PAD = 40;
const XMIN = -2;
const XMAX = 2;
const RASTER = 24; // Auflösung der Flächenfärbung

const px = (x) => PAD + ((x - XMIN) / (XMAX - XMIN)) * (VB - 2 * PAD);
const py = (y) => VB - PAD - ((y - XMIN) / (XMAX - XMIN)) * (VB - 2 * PAD);

/** Endpunkte der Geraden w1·x1 + w2·x2 + b = 0 im sichtbaren Bereich. */
function geradePunkte(w1, w2, b) {
  if (Math.abs(w2) > 1e-6) {
    return [
      [XMIN, (-b - w1 * XMIN) / w2],
      [XMAX, (-b - w1 * XMAX) / w2],
    ];
  }
  if (Math.abs(w1) > 1e-6) {
    const x = -b / w1;
    return [
      [x, XMIN],
      [x, XMAX],
    ];
  }
  return null;
}

/**
 * Brücke zwischen Formel und Bild: dasselbe Neuron einmal als Rechnung
 * und einmal als Gerade im Merkmalsraum. Der Testpunkt lässt sich ziehen,
 * die Gewichte verstellen — Vorzeichen von z und Seite der Geraden bleiben
 * immer gekoppelt.
 */
export default function NeuronLine({
  title = "Dasselbe Neuron als Gerade: wo kommt die Linie her?",
}) {
  const [w1, setW1] = useState(1);
  const [w2, setW2] = useState(0.8);
  const [b, setB] = useState(-0.4);
  const [punkt, setPunkt] = useState({ x1: 1.1, x2: 0.9 });
  const [ansicht, setAnsicht] = useState("klassen");
  const svgRef = useRef(null);

  const z = w1 * punkt.x1 + w2 * punkt.x2 + b;
  const y = z >= 0 ? 1 : 0;
  const norm = Math.hypot(w1, w2);
  const abstand = norm > 1e-6 ? z / norm : 0;

  const linie = geradePunkte(w1, w2, b);
  const steigung = Math.abs(w2) > 1e-6 ? -w1 / w2 : null;
  const achsenAbschnitt = Math.abs(w2) > 1e-6 ? -b / w2 : null;

  // Fusspunkt des Lots vom Bildmitte-Punkt auf die Gerade (für den Pfeil)
  const mitte = { x1: 0, x2: 0 };
  const t = norm > 1e-6 ? (w1 * mitte.x1 + w2 * mitte.x2 + b) / norm ** 2 : 0;
  const fuss = { x1: mitte.x1 - t * w1, x2: mitte.x2 - t * w2 };
  const pfeil =
    norm > 1e-6
      ? {
          x1: fuss.x1 + (w1 / norm) * 0.75,
          x2: fuss.x2 + (w2 / norm) * 0.75,
        }
      : null;

  // Lotfusspunkt des Testpunkts auf die Gerade
  const tp = norm > 1e-6 ? z / norm ** 2 : 0;
  const lot = { x1: punkt.x1 - tp * w1, x2: punkt.x2 - tp * w2 };

  const zieh = (e) => {
    if (e.buttons === 0 && e.type === "pointermove") return;
    const svg = svgRef.current;
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const sx = ((e.clientX - r.left) / r.width) * VB;
    const sy = ((e.clientY - r.top) / r.height) * VB;
    const x1 = XMIN + ((sx - PAD) / (VB - 2 * PAD)) * (XMAX - XMIN);
    const x2 = XMIN + ((VB - PAD - sy) / (VB - 2 * PAD)) * (XMAX - XMIN);
    setPunkt({
      x1: Math.min(XMAX, Math.max(XMIN, x1)),
      x2: Math.min(XMAX, Math.max(XMIN, x2)),
    });
  };

  // Flächenfärbung
  const schritt = (XMAX - XMIN) / RASTER;
  const felder = [];
  for (let i = 0; i < RASTER; i++) {
    for (let k = 0; k < RASTER; k++) {
      const cx = XMIN + (i + 0.5) * schritt;
      const cy = XMIN + (k + 0.5) * schritt;
      const wert = w1 * cx + w2 * cy + b;
      const stark = Math.tanh(Math.abs(wert) / 1.6);
      felder.push(
        <rect
          key={`f${i}-${k}`}
          x={px(XMIN + i * schritt)}
          y={py(XMIN + (k + 1) * schritt)}
          width={(VB - 2 * PAD) / RASTER + 0.6}
          height={(VB - 2 * PAD) / RASTER + 0.6}
          fill={wert >= 0 ? "var(--color-aqua)" : "var(--color-red)"}
          opacity={ansicht === "klassen" ? 0.16 : 0.04 + stark * 0.34}
        />,
      );
    }
  }

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        Links die Rechnung des Neurons, rechts dieselbe Rechnung als Bild. Zieh
        den Punkt herum: sein Wert <Tex>z</Tex> ändert sich stetig, und genau
        dort, wo <Tex>{"z = 0"}</Tex> wird, verläuft die Trennlinie.
      </p>

      <div className={styles.controls}>
        <button
          type="button"
          className={`${styles.button} ${ansicht === "klassen" ? styles.buttonActive : ""}`}
          onClick={() => setAnsicht("klassen")}
        >
          zwei Klassen
        </button>
        <button
          type="button"
          className={`${styles.button} ${ansicht === "wert" ? styles.buttonActive : ""}`}
          onClick={() => setAnsicht("wert")}
        >
          Wert von z
        </button>
        <label className={styles.label}>
          <Tex>{"w_1"}</Tex>
          <input
            className={styles.slider}
            type="range"
            min="-2"
            max="2"
            step="0.05"
            value={w1}
            onChange={(e) => setW1(Number(e.target.value))}
          />
          <span className={styles.wert}>{w1.toFixed(2)}</span>
        </label>
        <label className={styles.label}>
          <Tex>{"w_2"}</Tex>
          <input
            className={styles.slider}
            type="range"
            min="-2"
            max="2"
            step="0.05"
            value={w2}
            onChange={(e) => setW2(Number(e.target.value))}
          />
          <span className={styles.wert}>{w2.toFixed(2)}</span>
        </label>
        <label className={styles.label}>
          <Tex>b</Tex>
          <input
            className={styles.slider}
            type="range"
            min="-2"
            max="2"
            step="0.05"
            value={b}
            onChange={(e) => setB(Number(e.target.value))}
          />
          <span className={styles.wert}>{b.toFixed(2)}</span>
        </label>
      </div>

      <div className={styles.layoutGleich}>
        {/* ── Bild: Merkmalsraum mit Gerade ───────────────────────── */}
        <svg
          ref={svgRef}
          className={styles.canvas}
          viewBox={`0 0 ${VB} ${VB}`}
          onPointerDown={zieh}
          onPointerMove={zieh}
          role="img"
          aria-label="Merkmalsraum mit Trennlinie"
        >
          <title>Trennlinie z = 0 im Merkmalsraum</title>

          <clipPath id="nl-clip">
            <rect x={PAD} y={PAD} width={VB - 2 * PAD} height={VB - 2 * PAD} />
          </clipPath>

          <g clipPath="url(#nl-clip)">{felder}</g>

          {/* Achsen */}
          <line
            x1={PAD}
            y1={py(0)}
            x2={VB - PAD}
            y2={py(0)}
            stroke="var(--color-gray-light)"
          />
          <line
            x1={px(0)}
            y1={PAD}
            x2={px(0)}
            y2={VB - PAD}
            stroke="var(--color-gray-light)"
          />
          <text
            x={VB - PAD}
            y={py(0) + 20}
            textAnchor="end"
            fontSize="15"
            fill="var(--color-gray-light)"
          >
            x₁
          </text>
          <text
            x={px(0) + 8}
            y={PAD + 4}
            fontSize="15"
            fill="var(--color-gray-light)"
          >
            x₂
          </text>

          {/* Trennlinie z = 0 */}
          {linie && (
            <g clipPath="url(#nl-clip)">
              <line
                x1={px(linie[0][0])}
                y1={py(linie[0][1])}
                x2={px(linie[1][0])}
                y2={py(linie[1][1])}
                stroke="var(--color-yellow)"
                strokeWidth="3"
              />
            </g>
          )}

          {/* Gewichtsvektor senkrecht zur Linie */}
          {pfeil && (
            <g clipPath="url(#nl-clip)">
              <line
                x1={px(fuss.x1)}
                y1={py(fuss.x2)}
                x2={px(pfeil.x1)}
                y2={py(pfeil.x2)}
                stroke="var(--color-purple)"
                strokeWidth="2.5"
              />
              <circle
                cx={px(pfeil.x1)}
                cy={py(pfeil.x2)}
                r="5"
                fill="var(--color-purple)"
              />
              <text
                x={px(pfeil.x1) + 8}
                y={py(pfeil.x2) - 6}
                fontSize="14"
                fill="var(--color-purple)"
              >
                (w₁, w₂)
              </text>
            </g>
          )}

          {/* Lot vom Testpunkt auf die Linie */}
          <g clipPath="url(#nl-clip)">
            <line
              x1={px(punkt.x1)}
              y1={py(punkt.x2)}
              x2={px(lot.x1)}
              y2={py(lot.x2)}
              stroke="var(--color-gray-light)"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
          </g>

          {/* Testpunkt */}
          <circle
            cx={px(punkt.x1)}
            cy={py(punkt.x2)}
            r="9"
            fill={z >= 0 ? "var(--color-aqua)" : "var(--color-red)"}
            stroke="var(--color-fg)"
            strokeWidth="2"
          />
          <text
            x={px(punkt.x1) + 14}
            y={py(punkt.x2) - 10}
            fontSize="14"
            fill="var(--color-fg)"
          >
            z = {z.toFixed(2)} → y = {y}
          </text>

          {/* Beschriftung der Halbebenen */}
          <text
            x={VB - PAD - 8}
            y={PAD + 20}
            textAnchor="end"
            fontSize="14"
            fill="var(--color-aqua)"
          >
            z ≥ 0 → Klasse 1
          </text>
          <text
            x={PAD + 8}
            y={VB - PAD - 10}
            fontSize="14"
            fill="var(--color-red)"
          >
            z &lt; 0 → Klasse 0
          </text>
        </svg>

        {/* ── Rechnung ────────────────────────────────────────────── */}
        <div className={styles.stats}>
          <div className={styles.rechnung}>
            <div>1 · gewichtete Summe</div>
            <div>
              z = {w1.toFixed(2)}·{punkt.x1.toFixed(2)} + {w2.toFixed(2)}·
              {punkt.x2.toFixed(2)} + ({b.toFixed(2)}) ={" "}
              <strong>{z.toFixed(2)}</strong>
            </div>
            <div>2 · Vorzeichen entscheidet</div>
            <div className={z >= 0 ? styles.ok : styles.warn}>
              z {z >= 0 ? "≥" : "<"} 0 → y = {y} →{" "}
              {z >= 0 ? "Klasse 1" : "Klasse 0"}
            </div>
            <div>3 · Abstand zur Linie</div>
            <div>
              z / |w| = {z.toFixed(2)} / {norm.toFixed(2)} ={" "}
              {abstand.toFixed(2)}
            </div>
          </div>

          <div className={styles.formel}>
            <Tex>{"z = w_1 x_1 + w_2 x_2 + b"}</Tex>
          </div>
          <div className={styles.formel}>
            <Tex>{"\\text{Grenze: } z = 0 \\;\\Leftrightarrow\\;"}</Tex>{" "}
            {steigung === null ? (
              <Tex>{`x_1 = ${(-b / (w1 || 1)).toFixed(2)}`}</Tex>
            ) : (
              <Tex>
                {`x_2 = ${steigung.toFixed(2)}\\, x_1 + ${achsenAbschnitt.toFixed(2)}`}
              </Tex>
            )}
          </div>
          <div className={styles.formel}>
            <Tex>{"m = -\\tfrac{w_1}{w_2}, \\quad c = -\\tfrac{b}{w_2}"}</Tex>
          </div>

          <p className={styles.note}>
            Die Gerade ist nichts Zusätzliches — sie ist nur die Menge aller
            Punkte, bei denen die Neuronen-Summe genau null ergibt. Die Gewichte{" "}
            <Tex>{"(w_1, w_2)"}</Tex> zeigen als Pfeil{" "}
            <strong>senkrecht</strong> zur Geraden in Richtung Klasse 1; sie
            bestimmen also die <strong>Neigung</strong>. Der Bias <Tex>b</Tex>{" "}
            verschiebt die Gerade nur parallel. Schalte auf «Wert von z»: die
            Farbe zeigt, wie weit ein Punkt von der Grenze entfernt ist — die
            Klasse entsteht erst daraus, dass wir bei 0 abschneiden.
          </p>
        </div>
      </div>
    </div>
  );
}
