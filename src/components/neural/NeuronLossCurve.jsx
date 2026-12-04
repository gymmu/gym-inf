import { Math as Tex } from "@components/Katex.jsx";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styles from "./neural.module.css";
import { mulberry32 } from "./nn.js";

/* ── Daten und Modell ──────────────────────────────────────────────── */

const WMIN = -4;
const WMAX = 6;
const BMIN = -4;
const BMAX = 4;
const LMAX = 0.8;
const START = [-3, -1, 2];
const ANZAHL_MIN = 6;
const ANZAHL_MAX = 200;
const ANZAHL_START = 40;
const SEED_START = 7;

/** Normalverteilte Zufallszahl (Box-Muller). */
function gauss(rng) {
  const u = Math.max(rng(), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
}

/**
 * Zwei Punktwolken wie im Perzeptron-Widget, aber leicht überlappend.
 * Dadurch hat der Fehler einen echten Tiefpunkt (statt erst im Unendlichen).
 */
function erzeugeDaten(seed, anzahl) {
  const rng = mulberry32(seed);
  const punkte = [];
  for (let i = 0; i < anzahl; i++) {
    const t = i % 2;
    punkte.push({
      x1: (t ? 0.8 : -0.8) + gauss(rng) * 0.8,
      x2: (t ? 0.6 : -0.6) + gauss(rng) * 0.8,
      t,
    });
  }
  return punkte;
}

const sigmoid = (z) => 1 / (1 + Math.exp(-z));
const clampW = (w) => Math.min(WMAX, Math.max(WMIN, w));
const clampB = (b) => Math.min(BMAX, Math.max(BMIN, b));

/** Ausgabe des Neurons. */
const ausgabe = (w1, w2, b, d) => sigmoid(w1 * d.x1 + w2 * d.x2 + b);

/** Mittlerer quadratischer Fehler über alle Beispiele. */
function loss(w1, w2, b, daten) {
  let s = 0;
  for (const d of daten) s += (ausgabe(w1, w2, b, d) - d.t) ** 2;
  return s / daten.length;
}

/** Alle drei partiellen Ableitungen — zusammengesetzt mit der Kettenregel. */
function gradient(w1, w2, b, daten) {
  let g1 = 0;
  let g2 = 0;
  let gb = 0;
  for (const d of daten) {
    const a = ausgabe(w1, w2, b, d);
    const k = 2 * (a - d.t) * a * (1 - a);
    g1 += k * d.x1;
    g2 += k * d.x2;
    gb += k;
  }
  const n = daten.length;
  return [g1 / n, g2 / n, gb / n];
}

/* ── 3D-Projektion ─────────────────────────────────────────────────── */

const W3 = 460;
const H3 = 380;
const CX = W3 / 2;
const CY = 225;
const S3 = 135;
const N = 26; // Gitterauflösung der Fläche
const ZBODEN = -0.35;
const ZHOEHE = 1.2;

function projiziere(w1, w2, l, az, el) {
  const X = ((w1 - WMIN) / (WMAX - WMIN)) * 2 - 1;
  const Y = ((w2 - WMIN) / (WMAX - WMIN)) * 2 - 1;
  const Z = l === null ? ZBODEN : ZBODEN + (Math.min(l, LMAX) / LMAX) * ZHOEHE;
  const xr = X * Math.cos(az) - Y * Math.sin(az);
  const yr = X * Math.sin(az) + Y * Math.cos(az);
  return {
    x: CX + S3 * xr,
    y: CY - S3 * (Z * Math.cos(el) + yr * Math.sin(el)),
    tiefe: yr * Math.cos(el) - Z * Math.sin(el),
  };
}

const punkte = (liste) =>
  liste.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

function farbe(l) {
  const t = Math.min(l, LMAX) / LMAX;
  return `hsl(${210 - 185 * t}, 55%, ${30 + 18 * t}%)`;
}

/** Werte des Gitters für einen festen Bias. */
function gitter(b, daten) {
  const g = [];
  for (let i = 0; i <= N; i++) {
    const zeile = [];
    for (let j = 0; j <= N; j++) {
      const w1 = WMIN + ((WMAX - WMIN) * i) / N;
      const w2 = WMIN + ((WMAX - WMIN) * j) / N;
      zeile.push({ w1, w2, l: loss(w1, w2, b, daten) });
    }
    g.push(zeile);
  }
  return g;
}

function Flaeche3D({ daten, pfad, az, el, setAz, setEl, lr }) {
  const ziehen = useRef(null);
  const [w1, w2, b] = pfad[pfad.length - 1];
  const L = loss(w1, w2, b, daten);
  const [g1, g2] = gradient(w1, w2, b, daten);

  // Die Fläche ist ein Schnitt beim aktuellen Bias — sie hängt also von b ab.
  const werte = useMemo(() => gitter(b, daten), [b, daten]);

  const vierecke = useMemo(() => {
    const liste = [];
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        const ecken = [
          werte[i][j],
          werte[i + 1][j],
          werte[i + 1][j + 1],
          werte[i][j + 1],
        ];
        const p = ecken.map((e) => projiziere(e.w1, e.w2, e.l, az, el));
        const lMittel = ecken.reduce((s, e) => s + e.l, 0) / 4;
        liste.push({
          key: `${i}-${j}`,
          punkte: punkte(p),
          tiefe: p.reduce((s, q) => s + q.tiefe, 0) / 4,
          fill: farbe(lMittel),
        });
      }
    }
    return liste.sort((p, q) => q.tiefe - p.tiefe);
  }, [werte, az, el]);

  const P = (a, c, l) => projiziere(a, c, l, az, el);

  // Bodenrahmen und Achsen
  const boden = [
    P(WMIN, WMIN, null),
    P(WMAX, WMIN, null),
    P(WMAX, WMAX, null),
    P(WMIN, WMAX, null),
  ];
  const achseW1 = P(WMAX + 1, WMIN, null);
  const achseW2 = P(WMIN, WMAX + 1, null);
  const lFuss = P(WMIN, WMIN, null);
  const lKopf = P(WMIN, WMIN, LMAX);

  // Die beiden Schnittkurven durch den aktuellen Punkt
  const schnitt1 = [];
  const schnitt2 = [];
  for (let k = 0; k <= 60; k++) {
    const w = WMIN + ((WMAX - WMIN) * k) / 60;
    schnitt1.push(P(w, w2, loss(w, w2, b, daten)));
    schnitt2.push(P(w1, w, loss(w1, w, b, daten)));
  }

  const aktuell = P(w1, w2, L);
  const unten = P(w1, w2, null);
  const ziel = P(clampW(w1 - lr * g1), clampW(w2 - lr * g2), null);

  const onPointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    ziehen.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerMove = (e) => {
    if (!ziehen.current) return;
    const dx = e.clientX - ziehen.current.x;
    const dy = e.clientY - ziehen.current.y;
    ziehen.current = { x: e.clientX, y: e.clientY };
    setAz((a) => a + dx * 0.01);
    setEl((v) => Math.min(1.45, Math.max(0.1, v + dy * 0.01)));
  };
  const onPointerUp = () => {
    ziehen.current = null;
  };

  return (
    <svg
      className={styles.canvas}
      viewBox={`0 0 ${W3} ${H3}`}
      role="img"
      aria-label="Loss-Fläche über beiden Gewichten beim aktuellen Bias"
      style={{ cursor: "grab" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <title>Loss als Fläche über w1 und w2 (bei festem b)</title>

      {/* Boden */}
      <polygon
        points={punkte(boden)}
        fill="var(--color-bg-dark)"
        stroke="var(--color-gray-light)"
        strokeWidth="1"
      />
      <line
        x1={boden[1].x}
        y1={boden[1].y}
        x2={achseW1.x}
        y2={achseW1.y}
        stroke="var(--color-gray-light)"
      />
      <line
        x1={boden[3].x}
        y1={boden[3].y}
        x2={achseW2.x}
        y2={achseW2.y}
        stroke="var(--color-gray-light)"
      />
      <text
        x={achseW1.x}
        y={achseW1.y}
        fontSize="15"
        fill="var(--color-orange)"
        textAnchor="middle"
      >
        w₁
      </text>
      <text
        x={achseW2.x}
        y={achseW2.y}
        fontSize="15"
        fill="var(--color-aqua)"
        textAnchor="middle"
      >
        w₂
      </text>
      <line
        x1={lFuss.x}
        y1={lFuss.y}
        x2={lKopf.x}
        y2={lKopf.y}
        stroke="var(--color-gray-light)"
      />
      <text
        x={lKopf.x}
        y={lKopf.y - 6}
        fontSize="15"
        fill="var(--color-gray-light)"
        textAnchor="middle"
      >
        L
      </text>

      {/* Bisheriger Weg als Schatten auf dem Boden */}
      <polyline
        points={punkte(pfad.map(([a, c]) => P(a, c, null)))}
        fill="none"
        stroke="var(--color-white)"
        strokeWidth="1.5"
        strokeDasharray="3 2"
        opacity="0.8"
      />

      {/* Nächster Schritt in w₁ und w₂ */}
      <line
        x1={unten.x}
        y1={unten.y}
        x2={ziel.x}
        y2={ziel.y}
        stroke="var(--color-yellow)"
        strokeWidth="2.5"
      />
      <circle cx={ziel.x} cy={ziel.y} r="3" fill="var(--color-yellow)" />

      {/* Fläche */}
      {vierecke.map((v) => (
        <polygon
          key={v.key}
          points={v.punkte}
          fill={v.fill}
          stroke="var(--color-bg)"
          strokeWidth="0.4"
          fillOpacity="0.92"
        />
      ))}

      {/* Schnittkurven */}
      <polyline
        points={punkte(schnitt1)}
        fill="none"
        stroke="var(--color-orange)"
        strokeWidth="2"
      />
      <polyline
        points={punkte(schnitt2)}
        fill="none"
        stroke="var(--color-aqua)"
        strokeWidth="2"
      />

      {/* Lot vom Punkt auf den Boden */}
      <line
        x1={aktuell.x}
        y1={aktuell.y}
        x2={unten.x}
        y2={unten.y}
        stroke="var(--color-yellow)"
        strokeDasharray="3 3"
        opacity="0.7"
      />
      <circle
        cx={aktuell.x}
        cy={aktuell.y}
        r="6"
        fill="var(--color-yellow)"
        stroke="var(--color-bg)"
      />

      <text x={10} y={20} fontSize="13" fill="var(--color-purple)">
        Schnitt bei b = {b.toFixed(2)}
      </text>
      <text
        x={W3 - 10}
        y={H3 - 10}
        fontSize="12"
        textAnchor="end"
        fill="var(--color-gray-light)"
      >
        Ziehen zum Drehen
      </text>
    </svg>
  );
}

/* ── 2D-Schnitt ────────────────────────────────────────────────────── */

const W2 = 340;
const H2 = 200;
const PAD = 32;

function Schnitt({ name, min, max, f, geister, wert, steigung, farbeVar }) {
  const sx = (w) => PAD + ((w - min) / (max - min)) * (W2 - PAD - 10);
  const sy = (l) => H2 - PAD - (Math.min(l, LMAX) / LMAX) * (H2 - PAD - 12);
  const kurve = (fn) => {
    const p = [];
    for (let k = 0; k <= 100; k++) {
      const w = min + ((max - min) * k) / 100;
      p.push(`${sx(w).toFixed(1)},${sy(fn(w)).toFixed(1)}`);
    }
    return p.join(" ");
  };
  const L = f(wert);
  const dw = (max - min) * 0.12;

  return (
    <svg
      className={styles.canvas}
      viewBox={`0 0 ${W2} ${H2}`}
      role="img"
      aria-label={`Schnitt durch die Loss-Funktion entlang ${name}`}
    >
      <title>{`L als Funktion von ${name}`}</title>
      <line
        x1={PAD}
        y1={H2 - PAD}
        x2={W2 - 6}
        y2={H2 - PAD}
        stroke="var(--color-gray-light)"
      />
      <line
        x1={PAD}
        y1={8}
        x2={PAD}
        y2={H2 - PAD}
        stroke="var(--color-gray-light)"
      />
      <text
        x={W2 - 8}
        y={H2 - PAD + 20}
        textAnchor="end"
        fontSize="14"
        fill={farbeVar}
      >
        {name}
      </text>
      <text x={8} y={20} fontSize="14" fill="var(--color-gray-light)">
        L
      </text>

      {/* frühere Schnitte: so sah die Kurve vor den letzten Schritten aus */}
      {geister.map((g, i) => (
        <polyline
          // biome-ignore lint/suspicious/noArrayIndexKey: Reihenfolge ist die Identität
          key={i}
          points={kurve(g)}
          fill="none"
          stroke={farbeVar}
          strokeWidth="1"
          opacity={0.1 + (0.25 * (i + 1)) / geister.length}
        />
      ))}

      <polyline
        points={kurve(f)}
        fill="none"
        stroke={farbeVar}
        strokeWidth="2.5"
      />

      <line
        x1={sx(wert - dw)}
        y1={sy(Math.max(L - dw * steigung, 0))}
        x2={sx(wert + dw)}
        y2={sy(Math.max(L + dw * steigung, 0))}
        stroke="var(--color-fg)"
        strokeWidth="1.5"
      />
      <circle cx={sx(wert)} cy={sy(L)} r="5.5" fill="var(--color-yellow)" />
    </svg>
  );
}

/* ── Datensatz mit gelernter Trennlinie ────────────────────────────── */

const WD = 340;
const RAND = 2.6; // Koordinatenbereich −RAND … +RAND
const dx = (x) => ((x + RAND) / (2 * RAND)) * WD;
const dy = (y) => WD - ((y + RAND) / (2 * RAND)) * WD;
const RASTER_D = 26;

/** Endpunkte der Trennlinie w1·x1 + w2·x2 + b = 0 im sichtbaren Bereich. */
function trennlinie(w1, w2, b) {
  if (Math.abs(w2) > Math.abs(w1) && Math.abs(w2) > 1e-9) {
    return [
      [-RAND, (-b + w1 * RAND) / w2],
      [RAND, (-b - w1 * RAND) / w2],
    ];
  }
  if (Math.abs(w1) > 1e-9) {
    return [
      [(-b + w2 * RAND) / w1, -RAND],
      [(-b - w2 * RAND) / w1, RAND],
    ];
  }
  return null;
}

function DatenPlot({ daten, w1, w2, b, frueher }) {
  const zellen = [];
  const z = (2 * RAND) / RASTER_D;
  for (let i = 0; i < RASTER_D; i++) {
    for (let j = 0; j < RASTER_D; j++) {
      const x1 = -RAND + (i + 0.5) * z;
      const x2 = -RAND + (j + 0.5) * z;
      const a = sigmoid(w1 * x1 + w2 * x2 + b);
      zellen.push(
        <rect
          key={`${i}-${j}`}
          x={dx(-RAND + i * z)}
          y={dy(-RAND + (j + 1) * z)}
          width={WD / RASTER_D + 0.5}
          height={WD / RASTER_D + 0.5}
          fill={a > 0.5 ? "var(--color-aqua)" : "var(--color-red)"}
          opacity={0.06 + 0.3 * Math.abs(a - 0.5) * 2}
        />,
      );
    }
  }
  const linie = trennlinie(w1, w2, b);

  return (
    <svg
      className={styles.canvas}
      viewBox={`0 0 ${WD} ${WD}`}
      role="img"
      aria-label="Datensatz mit der gelernten Trennlinie"
    >
      <title>Datensatz und gelernte Trennlinie</title>
      <defs>
        <clipPath id="nlc-daten">
          <rect x="0" y="0" width={WD} height={WD} />
        </clipPath>
      </defs>
      {zellen}

      {/* Achsen */}
      <line
        x1={0}
        y1={dy(0)}
        x2={WD}
        y2={dy(0)}
        stroke="var(--color-gray-light)"
        opacity="0.5"
      />
      <line
        x1={dx(0)}
        y1={0}
        x2={dx(0)}
        y2={WD}
        stroke="var(--color-gray-light)"
        opacity="0.5"
      />
      <text
        x={WD - 6}
        y={dy(0) - 6}
        fontSize="13"
        textAnchor="end"
        fill="var(--color-gray-light)"
      >
        x₁
      </text>
      <text x={dx(0) + 6} y={14} fontSize="13" fill="var(--color-gray-light)">
        x₂
      </text>

      <g clipPath="url(#nlc-daten)">
        {/* frühere Linien */}
        {frueher.map(([a, c, d], i) => {
          const l = trennlinie(a, c, d);
          if (!l) return null;
          return (
            <line
              // biome-ignore lint/suspicious/noArrayIndexKey: Reihenfolge ist die Identität
              key={i}
              x1={dx(l[0][0])}
              y1={dy(l[0][1])}
              x2={dx(l[1][0])}
              y2={dy(l[1][1])}
              stroke="var(--color-yellow)"
              strokeWidth="1"
              opacity={0.1 + (0.3 * (i + 1)) / frueher.length}
            />
          );
        })}
        {linie && (
          <line
            x1={dx(linie[0][0])}
            y1={dy(linie[0][1])}
            x2={dx(linie[1][0])}
            y2={dy(linie[1][1])}
            stroke="var(--color-yellow)"
            strokeWidth="2.5"
          />
        )}
      </g>

      {daten.map((d, i) => {
        const a = ausgabe(w1, w2, b, d);
        const richtig = a > 0.5 === (d.t === 1);
        return (
          <circle
            // biome-ignore lint/suspicious/noArrayIndexKey: feste Datenreihenfolge
            key={i}
            cx={dx(d.x1)}
            cy={dy(d.x2)}
            r={richtig ? 5 : 6.5}
            fill={d.t === 1 ? "var(--color-aqua)" : "var(--color-red)"}
            stroke={richtig ? "var(--color-bg)" : "var(--color-yellow)"}
            strokeWidth={richtig ? 1.5 : 2.5}
          />
        );
      })}
    </svg>
  );
}

/* ── Fehler der einzelnen Beispiele ────────────────────────────────── */

const WF = 340;
const HF = 90;

function EinzelFehler({ daten, w1, w2, b }) {
  const breite = WF / daten.length;
  return (
    <svg
      className={styles.canvas}
      viewBox={`0 0 ${WF} ${HF}`}
      role="img"
      aria-label="Fehler jedes einzelnen Beispiels"
    >
      <title>Fehler je Beispiel</title>
      {daten.map((d, i) => {
        const f = (ausgabe(w1, w2, b, d) - d.t) ** 2;
        const h = f * (HF - 8);
        return (
          <rect
            // biome-ignore lint/suspicious/noArrayIndexKey: feste Datenreihenfolge
            key={i}
            x={i * breite + 1}
            y={HF - h}
            width={breite - 2}
            height={h}
            fill={d.t === 1 ? "var(--color-aqua)" : "var(--color-red)"}
          />
        );
      })}
      <line
        x1={0}
        y1={8}
        x2={WF}
        y2={8}
        stroke="var(--color-gray-light)"
        strokeDasharray="3 3"
        opacity="0.4"
      />
      <text
        x={WF - 4}
        y={10}
        fontSize="10"
        textAnchor="end"
        fill="var(--color-gray-light)"
      >
        1
      </text>
    </svg>
  );
}

/* ── Hauptkomponente ───────────────────────────────────────────────── */

/**
 * Der Loss als Funktion von w1, w2 und b.
 *
 * Gelernt wird mit allen drei Parametern. Zeichnen lässt sich aber nur ein
 * Schnitt: die 3D-Fläche über w1, w2 beim aktuellen b, dazu die drei
 * eindimensionalen Schnitte. Alle diese Schnitte verändern sich mit jedem
 * Schritt, weil sich die jeweils festgehaltenen Parameter mitbewegen.
 */
export default function NeuronLossCurve({
  title = "Der Fehler als Funktion der Gewichte und des Bias",
}) {
  const [pfad, setPfad] = useState([START]);
  const [lr, setLr] = useState(5);
  const [laeuft, setLaeuft] = useState(false);
  const [az, setAz] = useState(-0.7);
  const [el, setEl] = useState(0.55);
  const [seed, setSeed] = useState(SEED_START);
  const [anzahl, setAnzahl] = useState(ANZAHL_START);
  const daten = useMemo(() => erzeugeDaten(seed, anzahl), [seed, anzahl]);

  const [w1, w2, b] = pfad[pfad.length - 1];
  const L = loss(w1, w2, b, daten);
  const [g1, g2, gb] = gradient(w1, w2, b, daten);
  const falsch = daten.filter(
    (d) => ausgabe(w1, w2, b, d) > 0.5 !== (d.t === 1),
  ).length;

  const schritt = useCallback(() => {
    setPfad((p) => {
      const [a, c, d] = p[p.length - 1];
      const [d1, d2, db] = gradient(a, c, d, daten);
      // Alle Parameter gleichzeitig — mit dem Gradienten am alten Punkt.
      return [
        ...p.slice(-200),
        [clampW(a - lr * d1), clampW(c - lr * d2), clampB(d - lr * db)],
      ];
    });
  }, [lr, daten]);

  useEffect(() => {
    if (!laeuft) return undefined;
    const id = setInterval(schritt, 200);
    return () => clearInterval(id);
  }, [laeuft, schritt]);

  const setzeStart = (neu) => {
    setLaeuft(false);
    setPfad([neu]);
  };

  // Frühere Zustände (die letzten ohne den aktuellen)
  const frueher = pfad.slice(-7, -1);
  const geister1 = frueher.map(
    ([, c, d]) =>
      (w) =>
        loss(w, c, d, daten),
  );
  const geister2 = frueher.map(
    ([a, , d]) =>
      (w) =>
        loss(a, w, d, daten),
  );
  const geisterB = frueher.map(
    ([a, c]) =>
      (w) =>
        loss(a, c, w, daten),
  );

  const regler = [
    { name: "w_1", i: 0, min: WMIN, max: WMAX },
    { name: "w_2", i: 1, min: WMIN, max: WMAX },
    { name: "b", i: 2, min: BMIN, max: BMAX },
  ];

  return (
    <div className={`${styles.wrapper} ${styles.wrapperBreit}`}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        Das Neuron <Tex>{"\\hat{y} = \\sigma(w_1 x_1 + w_2 x_2 + b)"}</Tex> hat
        drei Parameter. Jede Wahl von <Tex>{"(w_1, w_2, b)"}</Tex> ergibt einen
        Gesamtfehler über alle {daten.length} Punkte. Mit drei Eingängen
        bräuchte das Bild vier Dimensionen — darum zeigen wir <em>Schnitte</em>:
        die Fläche über <Tex>{"w_1, w_2"}</Tex> beim aktuellen <Tex>b</Tex>, und
        darunter die Kurven, bei denen nur ein einziger Parameter variiert.
      </p>

      <div className={styles.controls}>
        <button type="button" className={styles.button} onClick={schritt}>
          1 Schritt bergab
        </button>
        <button
          type="button"
          className={`${styles.button} ${laeuft ? styles.buttonActive : ""}`}
          onClick={() => setLaeuft((v) => !v)}
        >
          {laeuft ? "Stopp" : "Laufen lassen"}
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => setzeStart(pfad[0])}
        >
          Zurücksetzen
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => {
            setSeed(Math.floor(Math.random() * 9999));
            setzeStart(pfad[0]);
          }}
        >
          Neue Daten
        </button>
        <label className={styles.label}>
          Anzahl Punkte
          <input
            className={styles.slider}
            type="range"
            min={ANZAHL_MIN}
            max={ANZAHL_MAX}
            step="2"
            value={anzahl}
            onChange={(e) => {
              setAnzahl(Number(e.target.value));
              setzeStart(pfad[0]);
            }}
          />
          <span className={styles.wert}>{anzahl}</span>
        </label>
      </div>

      <div className={styles.controls}>
        <label className={styles.label}>
          Lernrate <Tex>{"\\eta"}</Tex>
          <input
            className={styles.slider}
            type="range"
            min="0.5"
            max="30"
            step="0.5"
            value={lr}
            onChange={(e) => setLr(Number(e.target.value))}
          />
          <span className={styles.wert}>{lr.toFixed(1)}</span>
        </label>
      </div>

      <div className={styles.controls}>
        {regler.map((r) => (
          <label key={r.name} className={styles.label}>
            Start <Tex>{r.name}</Tex>
            <input
              className={styles.slider}
              type="range"
              min={r.min}
              max={r.max}
              step="0.05"
              value={pfad[pfad.length - 1][r.i]}
              onChange={(e) => {
                const neu = [...pfad[pfad.length - 1]];
                neu[r.i] = Number(e.target.value);
                setzeStart(neu);
              }}
            />
            <span className={styles.wert}>
              {pfad[pfad.length - 1][r.i].toFixed(2)}
            </span>
          </label>
        ))}
      </div>

      <div className={styles.layoutGleich}>
        <Flaeche3D
          daten={daten}
          pfad={pfad}
          az={az}
          el={el}
          setAz={setAz}
          setEl={setEl}
          lr={lr}
        />
        <DatenPlot daten={daten} w1={w1} w2={w2} b={b} frueher={frueher} />
        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>Loss L</span>
            <span className={styles.statValue}>{L.toFixed(4)}</span>
          </div>
          <div className={styles.statRow}>
            <span>falsch eingeordnet</span>
            <span className={styles.statValue}>
              {falsch} / {daten.length}
            </span>
          </div>
          <div className={styles.statRow}>
            <span>Schritte</span>
            <span className={styles.statValue}>{pfad.length - 1}</span>
          </div>
          <div className={styles.rechnung}>
            <div>
              w₁ ← {w1.toFixed(2)} − {lr.toFixed(1)}·{g1.toFixed(4)} ={" "}
              {(w1 - lr * g1).toFixed(2)}
              <br />
              w₂ ← {w2.toFixed(2)} − {lr.toFixed(1)}·{g2.toFixed(4)} ={" "}
              {(w2 - lr * g2).toFixed(2)}
              <br />b ← {b.toFixed(2)} − {lr.toFixed(1)}·{gb.toFixed(4)} ={" "}
              {(b - lr * gb).toFixed(2)}
            </div>
          </div>
          <span className={styles.label}>
            Fehler der einzelnen Punkte <Tex>{"(\\hat{y}_j - y_j)^2"}</Tex>
          </span>
          <EinzelFehler daten={daten} w1={w1} w2={w2} b={b} />
          <div className={styles.formel}>
            <Tex>
              {
                "L(w_1, w_2, b) = \\tfrac{1}{N}\\sum_{j} \\big(\\hat{y}_j - y_j\\big)^2"
              }
            </Tex>
          </div>
        </div>
      </div>

      <div className={styles.layoutGleich} style={{ marginTop: "1rem" }}>
        <Schnitt
          name="w₁"
          min={WMIN}
          max={WMAX}
          f={(w) => loss(w, w2, b, daten)}
          geister={geister1}
          wert={w1}
          steigung={g1}
          farbeVar="var(--color-orange)"
        />
        <Schnitt
          name="w₂"
          min={WMIN}
          max={WMAX}
          f={(w) => loss(w1, w, b, daten)}
          geister={geister2}
          wert={w2}
          steigung={g2}
          farbeVar="var(--color-aqua)"
        />
        <Schnitt
          name="b"
          min={BMIN}
          max={BMAX}
          f={(w) => loss(w1, w2, w, daten)}
          geister={geisterB}
          wert={b}
          steigung={gb}
          farbeVar="var(--color-purple)"
        />
      </div>

      <p className={styles.note}>
        Pro Schritt werden alle drei Steigungen am alten Punkt berechnet und{" "}
        <em>alle</em> Parameter gleichzeitig verschoben. Die eigentliche
        Fehlerfunktion <Tex>{"L(w_1, w_2, b)"}</Tex> ändert sich dabei nie — sie
        hängt nur von den Daten ab. Was wir sehen, sind aber nur Schnitte durch
        sie, und die liegen nach jedem Schritt woanders: Die 3D-Fläche gilt für
        den aktuellen Bias und verformt sich, sobald sich <Tex>b</Tex> bewegt.
        Ebenso die drei Kurven (blass: die früheren). Der gelbe Pfeil am Boden
        zeigt den nächsten Schritt in <Tex>{"w_1"}</Tex> und <Tex>{"w_2"}</Tex>,
        der Schritt in <Tex>b</Tex> kommt noch dazu. Im Datenbild sieht man das
        Ergebnis: Die Gewichte drehen die Trennlinie, der Bias verschiebt sie.
        Weil sich die beiden Wolken meist etwas überlappen, bleiben einzelne
        Punkte falsch — der Fehler wird klein, aber nicht null. Bei wenigen
        Punkten ist das oft anders: Lassen sie sich sauber trennen, wird die
        Fläche zur Rinne, und die Gewichte wachsen immer weiter.
      </p>
    </div>
  );
}
