import { Math as Tex } from "@components/Katex.jsx";
import { useState } from "react";
import styles from "./neural.module.css";

/* ── Kompaktes Schaltbild ──────────────────────────────────────────── */
const W = 760;
const H = 360;

/* ── Aufgeklappter Summenknoten (nur mit zwei Eingängen) ───────────── */
const W2 = 940;
const H2 = 560;
const PX = 230; // Panel «Summenknoten»
const PY = 50;
const PW = 380;
const PH = 460;
const PLX = 284; // Plotfläche darin
const PLY = 116;
const S = 300;
const MID = PLY + S / 2; // vertikale Mitte der Rechenkette rechts
const DMIN = -1;
const DMAX = 2;

const ppx = (v) => PLX + ((v - DMIN) / (DMAX - DMIN)) * S;
const ppy = (v) => PLY + S - ((v - DMIN) / (DMAX - DMIN)) * S;

const NAMEN = ["x_1", "x_2", "x_3", "x_4"];
const TICKS = [-1, 0, 1, 2];

/** Sigmoid-Funktion. */
const sigmoid = (z) => 1 / (1 + Math.exp(-z));

/** Zahl mit Klammern, falls negativ (für die Rechnung im Bild). */
const zahl = (v, n = 2) => (v < 0 ? `(${v.toFixed(n)})` : v.toFixed(n));

/**
 * Schnitt der Geraden w1·x1 + w2·x2 + b = 0 mit dem sichtbaren Quadrat.
 * Liefert zwei Punkte in Datenkoordinaten oder null.
 */
function geradeImFenster(w1, w2, b) {
  const p = [];
  const drin = (v) => v >= DMIN - 1e-9 && v <= DMAX + 1e-9;
  if (Math.abs(w2) > 1e-9) {
    for (const v of [DMIN, DMAX]) {
      const s = (-b - w1 * v) / w2;
      if (drin(s)) p.push([v, s]);
    }
  }
  if (Math.abs(w1) > 1e-9) {
    for (const v of [DMIN, DMAX]) {
      const s = (-b - w2 * v) / w1;
      if (drin(s)) p.push([s, v]);
    }
  }
  if (p.length < 2) return null;
  return [p[0], p[p.length - 1]];
}

/**
 * Halbebene z ≥ 0 (bzw. z < 0), auf das Quadrat zugeschnitten.
 * Sutherland-Hodgman auf dem Einheitsquadrat des Ausschnitts.
 */
function halbebene(w1, w2, b, positiv) {
  const quad = [
    [DMIN, DMIN],
    [DMAX, DMIN],
    [DMAX, DMAX],
    [DMIN, DMAX],
  ];
  const f = ([a, c]) => (w1 * a + w2 * c + b) * (positiv ? 1 : -1);
  const raus = [];
  for (let i = 0; i < quad.length; i++) {
    const a = quad[i];
    const c = quad[(i + 1) % quad.length];
    const fa = f(a);
    const fc = f(c);
    if (fa >= 0) raus.push(a);
    if (fa >= 0 !== fc >= 0) {
      const t = fa / (fa - fc);
      raus.push([a[0] + t * (c[0] - a[0]), a[1] + t * (c[1] - a[1])]);
    }
  }
  if (raus.length < 3) return null;
  return raus.map(([a, c]) => `${ppx(a)},${ppy(c)}`).join(" ");
}

/**
 * Das Bild eines künstlichen Neurons: Eingänge, Gewichte, Summe,
 * Aktivierungsfunktion, Ausgabe. Alle Werte lassen sich verstellen.
 *
 * Zwei Ansichten: das übliche Schaltbild (Standard) und — nur mit genau
 * zwei Eingängen — der aufgeklappte Summenknoten, in dem der Merkmalsraum
 * mit der Geraden z = 0 steckt.
 */
export default function NeuronDiagram({
  title = "Ein künstliches Neuron",
  startEingaenge = 2,
}) {
  const [anzahl, setAnzahl] = useState(startEingaenge);
  const [x, setX] = useState([1, 0.4, 1, 0]);
  const [w, setW] = useState([0.8, -0.5, 0.4, 0.2]);
  const [b, setB] = useState(-0.3);
  const [aktivierung, setAktivierung] = useState("step");
  const [ansicht, setAnsicht] = useState("schaltbild");

  const setzeX = (i, v) => setX((alt) => alt.map((a, k) => (k === i ? v : a)));
  const setzeW = (i, v) => setW((alt) => alt.map((a, k) => (k === i ? v : a)));

  const teile = Array.from({ length: anzahl }, (_, i) => w[i] * x[i]);
  const z = teile.reduce((s, t) => s + t, b);
  const y = aktivierung === "step" ? (z >= 0 ? 1 : 0) : sigmoid(z);
  const raum = anzahl === 2 && ansicht === "raum";

  const zeigeSchaltbild = () => {
    setAnsicht("schaltbild");
    setX((alt) => alt.map((v) => Math.min(1, Math.max(0, v))));
  };

  // Geometrie des Schaltbilds
  const xIn = 110;
  const xSum = 400;
  const xAkt = 545;
  const xOut = 690;
  const yMitte = H / 2;
  const abstand = Math.min(78, (H - 90) / anzahl);
  const yPos = (i) => yMitte - ((anzahl - 1) / 2) * abstand + i * abstand;

  return (
    <div className={`${styles.wrapper} ${raum ? styles.wrapperBreit : ""}`}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        {raum
          ? "Der Summenknoten ist aufgeklappt: Er enthält den Merkmalsraum. Die beiden Eingaben legen den Punkt fest, die gelbe Gerade ist die Menge aller Punkte mit z = 0, und das Vorzeichen von z sagt, auf welcher Seite man gelandet ist."
          : "Jede Eingabe wird mit ihrem Gewicht multipliziert. Alles wird addiert, der Bias kommt dazu, und die Aktivierungsfunktion entscheidet."}
      </p>

      <div className={styles.controls}>
        <label className={styles.label}>
          Eingänge
          <input
            className={styles.slider}
            type="range"
            min="2"
            max="4"
            step="1"
            value={anzahl}
            onChange={(e) => {
              const n = Number(e.target.value);
              setAnzahl(n);
              if (n !== 2) setAnsicht("schaltbild");
            }}
          />
          <span className={styles.wert}>{anzahl}</span>
        </label>
        <button
          type="button"
          className={`${styles.button} ${aktivierung === "step" ? styles.buttonActive : ""}`}
          onClick={() => setAktivierung("step")}
        >
          Schwellwert
        </button>
        <button
          type="button"
          className={`${styles.button} ${aktivierung === "sigmoid" ? styles.buttonActive : ""}`}
          onClick={() => setAktivierung("sigmoid")}
        >
          Sigmoid
        </button>
        <span className={styles.trenner} />
        <button
          type="button"
          className={`${styles.button} ${ansicht === "schaltbild" ? styles.buttonActive : ""}`}
          onClick={zeigeSchaltbild}
        >
          Schaltbild
        </button>
        <button
          type="button"
          className={`${styles.button} ${raum ? styles.buttonActive : ""}`}
          onClick={() => setAnsicht("raum")}
          disabled={anzahl !== 2}
          title={
            anzahl === 2
              ? "Summenknoten aufklappen"
              : "nur mit genau zwei Eingängen möglich"
          }
        >
          Summe als Gerade
        </button>
      </div>

      <div className={styles.layout}>
        {raum ? (
          <SummeAlsGerade
            x={x}
            w={w}
            b={b}
            z={z}
            y={y}
            teile={teile}
            aktivierung={aktivierung}
          />
        ) : (
          <svg
            className={styles.canvas}
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label="Aufbau eines künstlichen Neurons"
          >
            <title>
              Künstliches Neuron: Eingänge, Gewichte, Summe, Ausgabe
            </title>

            {/* Verbindungen Eingang → Summe */}
            {teile.map((t, i) => (
              <g key={`v${NAMEN[i]}`}>
                <line
                  x1={xIn + 26}
                  y1={yPos(i)}
                  x2={xSum - 34}
                  y2={yMitte}
                  stroke={t >= 0 ? "var(--color-aqua)" : "var(--color-red)"}
                  strokeWidth={1 + Math.min(Math.abs(w[i]) * 3, 7)}
                  opacity="0.8"
                />
                <text
                  x={(xIn + 26 + xSum - 34) / 2}
                  y={(yPos(i) + yMitte) / 2 - 8}
                  textAnchor="middle"
                  fontSize="15"
                  fill="var(--color-yellow)"
                >
                  w{i + 1} = {w[i].toFixed(2)}
                </text>
              </g>
            ))}

            {/* Eingangsknoten */}
            {teile.map((_, i) => (
              <g key={`e${NAMEN[i]}`}>
                <circle
                  cx={xIn}
                  cy={yPos(i)}
                  r="26"
                  fill="var(--color-bg-light)"
                  stroke="var(--color-blue)"
                  strokeWidth="2"
                />
                <text
                  x={xIn}
                  y={yPos(i) + 6}
                  textAnchor="middle"
                  fontSize="17"
                  fill="var(--color-fg)"
                >
                  {x[i].toFixed(1)}
                </text>
                <text
                  x={xIn - 44}
                  y={yPos(i) + 6}
                  textAnchor="middle"
                  fontSize="16"
                  fill="var(--color-gray-light)"
                >
                  x{i + 1}
                </text>
              </g>
            ))}

            {/* Bias */}
            <g>
              <circle
                cx={xSum}
                cy={H - 40}
                r="24"
                fill="var(--color-bg-light)"
                stroke="var(--color-orange)"
                strokeWidth="2"
              />
              <text
                x={xSum}
                y={H - 34}
                textAnchor="middle"
                fontSize="16"
                fill="var(--color-fg)"
              >
                {b.toFixed(2)}
              </text>
              <text
                x={xSum + 44}
                y={H - 34}
                textAnchor="middle"
                fontSize="16"
                fill="var(--color-gray-light)"
              >
                Bias b
              </text>
              <line
                x1={xSum}
                y1={H - 64}
                x2={xSum}
                y2={yMitte + 34}
                stroke="var(--color-orange)"
                strokeWidth="2"
              />
            </g>

            {/* Summenknoten */}
            <circle
              cx={xSum}
              cy={yMitte}
              r="34"
              fill="var(--color-bg-light)"
              stroke="var(--color-fg)"
              strokeWidth="2"
            />
            <text
              x={xSum}
              y={yMitte + 9}
              textAnchor="middle"
              fontSize="26"
              fill="var(--color-fg)"
            >
              Σ
            </text>
            <text
              x={xSum}
              y={yMitte - 48}
              textAnchor="middle"
              fontSize="15"
              fill="var(--color-gray-light)"
            >
              z = {z.toFixed(2)}
            </text>

            {/* Pfeil Summe → Aktivierung */}
            <line
              x1={xSum + 34}
              y1={yMitte}
              x2={xAkt - 40}
              y2={yMitte}
              stroke="var(--color-fg)"
              strokeWidth="2"
            />

            {/* Aktivierungsfunktion als kleines Diagramm */}
            <rect
              x={xAkt - 40}
              y={yMitte - 40}
              width="80"
              height="80"
              rx="8"
              fill="var(--color-bg-light)"
              stroke="var(--color-purple)"
              strokeWidth="2"
            />
            {aktivierung === "step" ? (
              <polyline
                points={`${xAkt - 30},${yMitte + 26} ${xAkt},${yMitte + 26} ${xAkt},${yMitte - 26} ${xAkt + 30},${yMitte - 26}`}
                fill="none"
                stroke="var(--color-purple)"
                strokeWidth="3"
              />
            ) : (
              <polyline
                points={Array.from({ length: 31 }, (_, i) => {
                  const t = -6 + (i / 30) * 12;
                  return `${xAkt - 30 + (i / 30) * 60},${yMitte + 26 - sigmoid(t) * 52}`;
                }).join(" ")}
                fill="none"
                stroke="var(--color-purple)"
                strokeWidth="3"
              />
            )}
            <text
              x={xAkt}
              y={yMitte - 50}
              textAnchor="middle"
              fontSize="15"
              fill="var(--color-gray-light)"
            >
              Aktivierung
            </text>

            {/* Pfeil Aktivierung → Ausgabe */}
            <line
              x1={xAkt + 40}
              y1={yMitte}
              x2={xOut - 30}
              y2={yMitte}
              stroke="var(--color-fg)"
              strokeWidth="2"
            />

            {/* Ausgabe */}
            <circle
              cx={xOut}
              cy={yMitte}
              r="30"
              fill="var(--color-bg-light)"
              stroke={
                y >= 0.5 ? "var(--color-aqua)" : "var(--color-gray-light)"
              }
              strokeWidth="3"
            />
            <text
              x={xOut}
              y={yMitte + 7}
              textAnchor="middle"
              fontSize="18"
              fill="var(--color-fg)"
            >
              {aktivierung === "step" ? y : y.toFixed(2)}
            </text>
            <text
              x={xOut}
              y={yMitte - 44}
              textAnchor="middle"
              fontSize="16"
              fill="var(--color-gray-light)"
            >
              Ausgabe ŷ
            </text>
          </svg>
        )}

        <div className={styles.stats}>
          {Array.from({ length: anzahl }, (_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: feste Eingangsnummer
            <div key={`sl${i}`} className={styles.reglerGruppe}>
              <label className={styles.label}>
                <Tex>{NAMEN[i]}</Tex>
                <input
                  className={styles.slider}
                  type="range"
                  min={raum ? "-1" : "0"}
                  max={raum ? "2" : "1"}
                  step="0.1"
                  value={x[i]}
                  onChange={(e) => setzeX(i, Number(e.target.value))}
                />
                <span className={styles.wert}>{x[i].toFixed(1)}</span>
              </label>
              <label className={styles.label}>
                <Tex>{`w_${i + 1}`}</Tex>
                <input
                  className={styles.slider}
                  type="range"
                  min="-2"
                  max="2"
                  step="0.05"
                  value={w[i]}
                  onChange={(e) => setzeW(i, Number(e.target.value))}
                />
                <span className={styles.wert}>{w[i].toFixed(2)}</span>
              </label>
            </div>
          ))}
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

          <div className={styles.rechnung}>
            {teile.map((t, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: feste Eingangsnummer
              <div key={`r${i}`}>
                {w[i].toFixed(2)} · {x[i].toFixed(1)} = {t.toFixed(2)}
              </div>
            ))}
            <div>Bias: {b.toFixed(2)}</div>
            <div className={styles.statValue}>Summe z = {z.toFixed(2)}</div>
            <div className={z >= 0 ? styles.ok : styles.warn}>
              {aktivierung === "step"
                ? `z ${z >= 0 ? "≥" : "<"} 0  →  ŷ = ${y}`
                : `ŷ = σ(z) = ${y.toFixed(3)}`}
            </div>
          </div>

          {raum && (
            <p className={styles.note}>
              Die Eingaben <Tex>{"x_1, x_2"}</Tex> legen den Punkt fest, die
              Gewichte <Tex>{"(w_1, w_2)"}</Tex> die Neigung der Geraden, der
              Bias <Tex>b</Tex> schiebt sie parallel. <Tex>z</Tex> misst, wie
              weit der Punkt auf welcher Seite liegt.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Ansicht «Summe als Gerade» ────────────────────────────────────── */
function SummeAlsGerade({ x, w, b, z, y, teile, aktivierung }) {
  const [w1, w2] = w;
  const [x1, x2] = x;
  const norm = Math.hypot(w1, w2);
  const abstand = norm > 1e-6 ? z / norm : 0;
  const linie = geradeImFenster(w1, w2, b);
  const positiv = halbebene(w1, w2, b, true);
  const negativ = halbebene(w1, w2, b, false);

  // Lotfusspunkt des Punktes auf die Gerade
  const tp = norm > 1e-6 ? z / norm ** 2 : 0;
  const lot = { x1: x1 - tp * w1, x2: x2 - tp * w2 };

  // Gewichtspfeil, im Lotfusspunkt des Ursprungs angesetzt
  const tm = norm > 1e-6 ? b / norm ** 2 : 0;
  const fuss = { x1: -tm * w1, x2: -tm * w2 };
  const pfeil =
    norm > 1e-6
      ? { x1: fuss.x1 + (w1 / norm) * 0.6, x2: fuss.x2 + (w2 / norm) * 0.6 }
      : null;

  const leitungen = [
    {
      i: 0,
      cy: 150,
      farbe: "var(--color-blue)",
      label: "x₁",
      oben: `w₁ = ${w1.toFixed(2)}`,
      unten: `w₁·x₁ = ${teile[0].toFixed(2)}`,
    },
    {
      i: 1,
      cy: 280,
      farbe: "var(--color-aqua)",
      label: "x₂",
      oben: `w₂ = ${w2.toFixed(2)}`,
      unten: `w₂·x₂ = ${teile[1].toFixed(2)}`,
    },
  ];

  const xAkt = 700; // Mitte der Aktivierungsbox
  const xOut = 860;
  const rechtsLabel = x1 > 1.2;

  return (
    <svg
      className={styles.canvas}
      viewBox={`0 0 ${W2} ${H2}`}
      role="img"
      aria-label="Künstliches Neuron mit aufgeklapptem Merkmalsraum"
    >
      <title>Künstliches Neuron: die Summe als Gerade im Merkmalsraum</title>

      <defs>
        <marker
          id="nd-pfeil"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--color-gray-light)" />
        </marker>
        <marker
          id="nd-pfeil-lila"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--color-purple)" />
        </marker>
        <clipPath id="nd-plot">
          <rect x={PLX} y={PLY} width={S} height={S} />
        </clipPath>
      </defs>

      {/* ── Eingänge links ─────────────────────────────────────── */}
      {leitungen.map(({ i, cy, farbe, label, oben, unten }) => (
        <g key={`in${i}`}>
          <line
            x1={84}
            y1={cy}
            x2={PX}
            y2={cy}
            stroke={farbe}
            strokeWidth={1.5 + Math.min(Math.abs(w[i]) * 2.5, 5)}
            opacity="0.7"
          />
          <text
            x={(84 + PX) / 2}
            y={cy - 12}
            textAnchor="middle"
            fontSize="14"
            fill="var(--color-yellow)"
          >
            {oben}
          </text>
          <text
            x={(84 + PX) / 2}
            y={cy + 22}
            textAnchor="middle"
            fontSize="13"
            fill="var(--color-gray-light)"
          >
            {unten}
          </text>
          <circle
            cx={58}
            cy={cy}
            r="26"
            fill="var(--color-bg-light)"
            stroke={farbe}
            strokeWidth="2.5"
          />
          <text
            x={58}
            y={cy + 6}
            textAnchor="middle"
            fontSize="17"
            fill="var(--color-fg)"
          >
            {x[i].toFixed(1)}
          </text>
          <text
            x={58}
            y={cy - 36}
            textAnchor="middle"
            fontSize="15"
            fill={farbe}
          >
            {label}
          </text>
        </g>
      ))}

      {/* Bias als dritte Leitung */}
      <line
        x1={84}
        y1={410}
        x2={PX}
        y2={410}
        stroke="var(--color-orange)"
        strokeWidth="2.5"
        opacity="0.7"
      />
      <text
        x={(84 + PX) / 2}
        y={398}
        textAnchor="middle"
        fontSize="14"
        fill="var(--color-orange)"
      >
        + b = {b.toFixed(2)}
      </text>
      <circle
        cx={58}
        cy={410}
        r="26"
        fill="var(--color-bg-light)"
        stroke="var(--color-orange)"
        strokeWidth="2.5"
      />
      <text
        x={58}
        y={416}
        textAnchor="middle"
        fontSize="17"
        fill="var(--color-fg)"
      >
        {b.toFixed(2)}
      </text>
      <text
        x={58}
        y={374}
        textAnchor="middle"
        fontSize="15"
        fill="var(--color-orange)"
      >
        Bias
      </text>

      {/* ── Panel: der aufgeklappte Summenknoten ────────────────── */}
      <rect
        x={PX}
        y={PY}
        width={PW}
        height={PH}
        rx="16"
        fill="var(--color-bg-light)"
        stroke="var(--color-bg-lighter)"
        strokeWidth="2"
      />
      <circle
        cx={PX + 32}
        cy={PY + 32}
        r="18"
        fill="var(--color-bg)"
        stroke="var(--color-fg)"
        strokeWidth="2"
      />
      <text
        x={PX + 32}
        y={PY + 39}
        textAnchor="middle"
        fontSize="19"
        fill="var(--color-fg)"
      >
        Σ
      </text>
      <text x={PX + 60} y={PY + 30} fontSize="15" fill="var(--color-fg)">
        Summenknoten von innen
      </text>
      <text
        x={PX + 60}
        y={PY + 50}
        fontSize="13"
        fill="var(--color-gray-light)"
      >
        jeder Punkt der Ebene bekommt einen Wert z
      </text>

      {/* Plotfläche */}
      <rect
        x={PLX}
        y={PLY}
        width={S}
        height={S}
        fill="var(--color-bg)"
        stroke="var(--color-bg-lighter)"
      />
      {negativ && (
        <polygon points={negativ} fill="var(--color-red)" opacity="0.14" />
      )}
      {positiv && (
        <polygon points={positiv} fill="var(--color-aqua)" opacity="0.14" />
      )}

      {/* Gitter und Achsen */}
      <g clipPath="url(#nd-plot)">
        {TICKS.map((t) => (
          <g key={`g${t}`}>
            <line
              x1={ppx(t)}
              y1={PLY}
              x2={ppx(t)}
              y2={PLY + S}
              stroke="var(--color-bg-lighter)"
              strokeWidth="1"
            />
            <line
              x1={PLX}
              y1={ppy(t)}
              x2={PLX + S}
              y2={ppy(t)}
              stroke="var(--color-bg-lighter)"
              strokeWidth="1"
            />
          </g>
        ))}
        <line
          x1={PLX}
          y1={ppy(0)}
          x2={PLX + S}
          y2={ppy(0)}
          stroke="var(--color-gray-light)"
          strokeWidth="1.5"
        />
        <line
          x1={ppx(0)}
          y1={PLY}
          x2={ppx(0)}
          y2={PLY + S}
          stroke="var(--color-gray-light)"
          strokeWidth="1.5"
        />
      </g>
      {TICKS.map((t) => (
        <g key={`t${t}`}>
          <text
            x={ppx(t)}
            y={PLY + S + 18}
            textAnchor="middle"
            fontSize="12"
            fill="var(--color-gray-light)"
          >
            {t}
          </text>
          <text
            x={PLX - 10}
            y={ppy(t) + 4}
            textAnchor="end"
            fontSize="12"
            fill="var(--color-gray-light)"
          >
            {t}
          </text>
        </g>
      ))}
      <text
        x={PLX + S}
        y={PLY + S + 34}
        textAnchor="end"
        fontSize="14"
        fill="var(--color-blue)"
      >
        x₁
      </text>
      <text
        x={PLX - 10}
        y={PLY - 8}
        textAnchor="end"
        fontSize="14"
        fill="var(--color-aqua)"
      >
        x₂
      </text>

      {/* Gerade z = 0 */}
      {linie && (
        <line
          x1={ppx(linie[0][0])}
          y1={ppy(linie[0][1])}
          x2={ppx(linie[1][0])}
          y2={ppy(linie[1][1])}
          stroke="var(--color-yellow)"
          strokeWidth="3"
        />
      )}

      {/* Gewichtsvektor */}
      {pfeil && (
        <g clipPath="url(#nd-plot)">
          <line
            x1={ppx(fuss.x1)}
            y1={ppy(fuss.x2)}
            x2={ppx(pfeil.x1)}
            y2={ppy(pfeil.x2)}
            stroke="var(--color-purple)"
            strokeWidth="2.5"
            markerEnd="url(#nd-pfeil-lila)"
          />
        </g>
      )}

      {/* Führungslinien: wo landet die Eingabe? */}
      <g clipPath="url(#nd-plot)">
        <line
          x1={ppx(x1)}
          y1={ppy(0)}
          x2={ppx(x1)}
          y2={ppy(x2)}
          stroke="var(--color-blue)"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
        <line
          x1={ppx(0)}
          y1={ppy(x2)}
          x2={ppx(x1)}
          y2={ppy(x2)}
          stroke="var(--color-aqua)"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
        {/* Lot auf die Gerade */}
        <line
          x1={ppx(x1)}
          y1={ppy(x2)}
          x2={ppx(lot.x1)}
          y2={ppy(lot.x2)}
          stroke="var(--color-gray-light)"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
      </g>

      {/* Der Punkt */}
      <circle
        cx={ppx(x1)}
        cy={ppy(x2)}
        r="8"
        fill={z >= 0 ? "var(--color-aqua)" : "var(--color-red)"}
        stroke="var(--color-fg)"
        strokeWidth="2"
      />
      <text
        x={ppx(x1) + (rechtsLabel ? -12 : 12)}
        y={ppy(x2) - 12}
        textAnchor={rechtsLabel ? "end" : "start"}
        fontSize="13"
        fill="var(--color-fg)"
      >
        ({x1.toFixed(1)} | {x2.toFixed(1)})
      </text>

      {/* Beschriftung der Halbebenen */}
      <text
        x={PLX + S - 8}
        y={PLY + 18}
        textAnchor="end"
        fontSize="12"
        fill="var(--color-aqua)"
      >
        z ≥ 0
      </text>
      <text x={PLX + 8} y={PLY + S - 8} fontSize="12" fill="var(--color-red)">
        z &lt; 0
      </text>
      {linie && (
        <text
          x={ppx((linie[0][0] + linie[1][0]) / 2) + 8}
          y={ppy((linie[0][1] + linie[1][1]) / 2) - 8}
          fontSize="12"
          fill="var(--color-yellow)"
        >
          z = 0
        </text>
      )}

      {/* Rechnung unten im Panel */}
      <text
        x={PX + PW / 2}
        y={PY + PH - 40}
        textAnchor="middle"
        fontSize="14"
        fill="var(--color-gray-light)"
      >
        z = {w1.toFixed(2)}·{x1.toFixed(1)} + {w2.toFixed(2)}·{x2.toFixed(1)} +{" "}
        {zahl(b)}
      </text>
      <text
        x={PX + PW / 2}
        y={PY + PH - 18}
        textAnchor="middle"
        fontSize="16"
        fill={z >= 0 ? "var(--color-aqua)" : "var(--color-red)"}
      >
        z = {z.toFixed(2)} · Abstand zur Geraden = {abstand.toFixed(2)}
      </text>

      {/* ── Rechte Kette: Aktivierung und Ausgabe ───────────────── */}
      <line
        x1={PX + PW}
        y1={MID}
        x2={xAkt - 50}
        y2={MID}
        stroke="var(--color-gray-light)"
        strokeWidth="2"
        markerEnd="url(#nd-pfeil)"
      />
      <text
        x={(PX + PW + xAkt - 50) / 2}
        y={MID - 12}
        textAnchor="middle"
        fontSize="13"
        fill="var(--color-gray-light)"
      >
        z = {z.toFixed(2)}
      </text>

      <rect
        x={xAkt - 45}
        y={MID - 45}
        width="90"
        height="90"
        rx="12"
        fill="var(--color-bg-light)"
        stroke="var(--color-purple)"
        strokeWidth="2"
      />
      {aktivierung === "step" ? (
        <polyline
          points={`${xAkt - 32},${MID + 28} ${xAkt},${MID + 28} ${xAkt},${MID - 28} ${xAkt + 32},${MID - 28}`}
          fill="none"
          stroke="var(--color-purple)"
          strokeWidth="3"
        />
      ) : (
        <polyline
          points={Array.from({ length: 31 }, (_, i) => {
            const t = -6 + (i / 30) * 12;
            return `${xAkt - 32 + (i / 30) * 64},${MID + 28 - sigmoid(t) * 56}`;
          }).join(" ")}
          fill="none"
          stroke="var(--color-purple)"
          strokeWidth="3"
        />
      )}
      <text
        x={xAkt}
        y={MID - 58}
        textAnchor="middle"
        fontSize="14"
        fill="var(--color-gray-light)"
      >
        Aktivierung
      </text>

      <line
        x1={xAkt + 45}
        y1={MID}
        x2={xOut - 40}
        y2={MID}
        stroke="var(--color-gray-light)"
        strokeWidth="2"
        markerEnd="url(#nd-pfeil)"
      />
      <circle
        cx={xOut}
        cy={MID}
        r="32"
        fill="var(--color-bg-light)"
        stroke={y >= 0.5 ? "var(--color-aqua)" : "var(--color-gray-light)"}
        strokeWidth="3"
      />
      <text
        x={xOut}
        y={MID + 7}
        textAnchor="middle"
        fontSize="19"
        fill="var(--color-fg)"
      >
        {aktivierung === "step" ? y : y.toFixed(2)}
      </text>
      <text
        x={xOut}
        y={MID - 46}
        textAnchor="middle"
        fontSize="14"
        fill="var(--color-gray-light)"
      >
        Ausgabe ŷ
      </text>
    </svg>
  );
}
