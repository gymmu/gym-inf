import { Math as Tex } from "@components/Katex.jsx";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./neural.module.css";
import { mulberry32 } from "./nn.js";

const W = 420;
const H = 420;
const RAND = 2.2; // Koordinatenbereich -RAND .. +RAND

/** Wählbare Datenmengen (Anzahl Punkte). */
const ANZAHL_MIN = 6;
const ANZAHL_MAX = 200;
const ANZAHL_START = 24;

/** Zwei Punktwolken, linear trennbar, je zur Hälfte Klasse 0 und 1. */
function erzeugePunkte(seed, anzahl = ANZAHL_START) {
  const rng = mulberry32(seed);
  const punkte = [];
  for (let i = 0; i < anzahl; i++) {
    const klasse = i < anzahl / 2 ? 1 : 0;
    const mx = klasse === 1 ? 0.9 : -0.9;
    const my = klasse === 1 ? 0.7 : -0.7;
    punkte.push({
      x: mx + (rng() - 0.5) * 1.6,
      y: my + (rng() - 0.5) * 1.6,
      k: klasse,
    });
  }
  return punkte;
}

const zuPx = (x) => ((x + RAND) / (2 * RAND)) * W;
const zuPy = (y) => H - ((y + RAND) / (2 * RAND)) * H;

/** Zahl mit zwei Nachkommastellen, deutsches Komma (für KaTeX). */
const z2 = (v) => v.toFixed(2).replace(".", "{,}");

/** Negative Zahlen in Klammern — lesbarer in Produkten. */
const kl = (v) => (v < 0 ? `(${z2(v)})` : z2(v));

const LR_START = 0.1;

/** So viele frühere Trennlinien werden blass eingezeichnet. */
const MAX_LINIEN = 15;

/** So viele Lernschritte merkt sich der Verlauf höchstens. */
const MAX_VERLAUF = 200;

/** Zahl als Fliesstext mit deutschem Komma. */
const t2 = (v) => v.toFixed(2).replace(".", ",");

/** Anteil als Prozent mit Komma, z. B. «87,5 %». */
const prozent = (anteil) =>
  `${(anteil * 100).toFixed(1).replace(".", ",")}\u00a0%`;

/** Wie viele Punkte ordnet ein Neuron mit diesen Gewichten richtig ein? */
function anzahlRichtig(punkte, w1, w2, b) {
  let n = 0;
  for (const p of punkte) {
    if ((w1 * p.x + w2 * p.y + b >= 0 ? 1 : 0) === p.k) n++;
  }
  return n;
}

/**
 * Farbcode (Gruvbox, wie --color-* in index.css). KaTeX akzeptiert keine
 * CSS-Variablen, darum hier als Hex-Werte.
 *   Daten (x₁, x₂, y)   → blau
 *   Gewichte (w₁, w₂, b) → orange (wie der Gewichtsvektor im Bild)
 *   Lernrate η          → grün
 */
const FARBE = { daten: "#83a598", gewicht: "#fe8019", lr: "#b8bb26" };
const fD = (tex) => `\\textcolor{${FARBE.daten}}{${tex}}`;
const fW = (tex) => `\\textcolor{${FARBE.gewicht}}{${tex}}`;
const fL = (tex) => `\\textcolor{${FARBE.lr}}{${tex}}`;

/** Fehler y − ŷ als Faktor in KaTeX: (+1), (−1) oder 0. */
const vz = (f) => (f > 0 ? "(+1)" : f < 0 ? "(-1)" : "0");

/** Endpunkte der Trennlinie w1*x + w2*y + b = 0 im sichtbaren Bereich. */
function linieFuer(w1, w2, b) {
  if (Math.abs(w2) > 1e-6) {
    return [
      [-RAND, (-b + w1 * RAND) / w2],
      [RAND, (-b - w1 * RAND) / w2],
    ];
  }
  if (Math.abs(w1) > 1e-6) {
    return [
      [-b / w1, -RAND],
      [-b / w1, RAND],
    ];
  }
  return null;
}

/** Masse des Verlaufsdiagramms (viewBox-Einheiten). */
const DW = 420;
const DH = 200;
const DL = 44; // Rand links (Achsenbeschriftung)
const DR = 12;
const DO = 14;
const DU = 30; // Rand unten (Achsenbeschriftung)

/**
 * Liniendiagramm: Genauigkeit und Fehlerrate über die Lernschritte.
 * Punkt 0 ist der Zustand vor dem ersten Schritt.
 */
function VerlaufDiagramm({ verlauf }) {
  if (verlauf.length === 0) {
    return (
      <p className={styles.note}>
        Hier erscheint nach dem ersten Lernschritt der Verlauf von Genauigkeit
        und Fehlerrate.
      </p>
    );
  }

  const start = verlauf[0].nr - 1;
  const werte = [
    { nr: start, gen: verlauf[0].richtigVor / verlauf[0].n },
    ...verlauf.map((s) => ({ nr: s.nr, gen: s.richtigNach / s.n })),
  ];
  const ende = Math.max(werte[werte.length - 1].nr, start + 1);

  const px = (nr) => DL + ((nr - start) / (ende - start)) * (DW - DL - DR);
  const py = (anteil) => DO + (1 - anteil) * (DH - DO - DU);

  const pfad = (f) => werte.map((w) => `${px(w.nr)},${py(f(w))}`).join(" ");
  const letzter = werte[werte.length - 1];

  /** Höchstens ~6 Beschriftungen auf der x-Achse. */
  const spanne = ende - start;
  const schritt = Math.max(1, Math.ceil(spanne / 6));
  const xTicks = [];
  for (let nr = start; nr <= ende; nr += schritt) xTicks.push(nr);

  return (
    <svg
      className={`${styles.canvas} ${styles.canvasKlein}`}
      viewBox={`0 0 ${DW} ${DH}`}
      role="img"
      aria-label="Genauigkeit und Fehlerrate über die Lernschritte"
    >
      <title>Genauigkeit und Fehlerrate über die Lernschritte</title>

      {/* Gitter und y-Achse */}
      {[0, 0.25, 0.5, 0.75, 1].map((a) => (
        <g key={a}>
          <line
            x1={DL}
            y1={py(a)}
            x2={DW - DR}
            y2={py(a)}
            stroke="var(--color-bg-lighter)"
            strokeDasharray={a === 0 || a === 1 ? undefined : "3 4"}
          />
          <text
            x={DL - 6}
            y={py(a) + 4}
            fontSize="11"
            textAnchor="end"
            fill="var(--color-gray-light)"
          >
            {a * 100} %
          </text>
        </g>
      ))}

      {/* x-Achse */}
      {xTicks.map((nr) => (
        <text
          key={nr}
          x={px(nr)}
          y={DH - DU + 15}
          fontSize="11"
          textAnchor="middle"
          fill="var(--color-gray-light)"
        >
          {nr}
        </text>
      ))}
      <text
        x={(DL + DW - DR) / 2}
        y={DH - 3}
        fontSize="11"
        textAnchor="middle"
        fill="var(--color-gray-light)"
      >
        Lernschritt
      </text>

      {/* Kurven */}
      <polyline
        points={pfad((w) => w.gen)}
        fill="none"
        stroke="var(--color-aqua)"
        strokeWidth="2.5"
      />
      <polyline
        points={pfad((w) => 1 - w.gen)}
        fill="none"
        stroke="var(--color-red)"
        strokeWidth="2.5"
      />
      <circle
        cx={px(letzter.nr)}
        cy={py(letzter.gen)}
        r="4"
        fill="var(--color-aqua)"
      />
      <circle
        cx={px(letzter.nr)}
        cy={py(1 - letzter.gen)}
        r="4"
        fill="var(--color-red)"
      />

      {/* Legende */}
      <g fontSize="12">
        <line
          x1={DL + 8}
          y1={DO + 10}
          x2={DL + 24}
          y2={DO + 10}
          stroke="var(--color-aqua)"
          strokeWidth="2.5"
        />
        <text x={DL + 28} y={DO + 14} fill="var(--color-fg)">
          Genauigkeit
        </text>
        <line
          x1={DL + 112}
          y1={DO + 10}
          x2={DL + 128}
          y2={DO + 10}
          stroke="var(--color-red)"
          strokeWidth="2.5"
        />
        <text x={DL + 132} y={DO + 14} fill="var(--color-fg)">
          Fehlerrate
        </text>
      </g>
    </svg>
  );
}

/**
 * Ein einzelnes Perzeptron: zwei Eingänge, ein Ausgang.
 * Gewichte lassen sich von Hand schieben oder vom Lernalgorithmus anpassen.
 */
export default function PerceptronPlayground({
  title = "Ein Perzeptron: zwei Gewichte und eine Linie",
}) {
  const [seed, setSeed] = useState(7);
  const [anzahl, setAnzahl] = useState(ANZAHL_START);
  const [punkte, setPunkte] = useState(() => erzeugePunkte(7, ANZAHL_START));
  const [w1, setW1] = useState(0.8);
  const [w2, setW2] = useState(-0.9);
  const [b, setB] = useState(0.2);
  const [lr, setLr] = useState(LR_START);
  const [laeuft, setLaeuft] = useState(false);
  /** Alle bisherigen Lernschritte, ältester zuerst. */
  const [verlauf, setVerlauf] = useState([]);
  /** Vom Benutzer angeklickter Punkt (Index) oder null = automatisch. */
  const [auswahl, setAuswahl] = useState(null);
  const idx = useRef(0);

  const rechnung = verlauf.length > 0 ? verlauf[verlauf.length - 1] : null;
  const schritte = rechnung ? rechnung.nr : 0;

  const ausgabe = useCallback(
    (p) => (w1 * p.x + w2 * p.y + b >= 0 ? 1 : 0),
    [w1, w2, b],
  );

  const falsch = punkte.filter((p) => ausgabe(p) !== p.k);

  /** Ein Lernschritt mit dem Punkt Nummer i (auch wenn er schon stimmt). */
  const schrittMit = useCallback(
    (i) => {
      const p = punkte[i];
      const z = w1 * p.x + w2 * p.y + b;
      const y = z >= 0 ? 1 : 0;
      const fehler = p.k - y;
      const neu = {
        w1: w1 + lr * fehler * p.x,
        w2: w2 + lr * fehler * p.y,
        b: b + lr * fehler,
      };
      setW1(neu.w1);
      setW2(neu.w2);
      setB(neu.b);
      setVerlauf((v) =>
        [
          ...v,
          {
            nr: (v.length > 0 ? v[v.length - 1].nr : 0) + 1,
            i,
            p,
            z,
            y,
            fehler,
            lr,
            alt: { w1, w2, b },
            neu,
            richtigVor: anzahlRichtig(punkte, w1, w2, b),
            richtigNach: anzahlRichtig(punkte, neu.w1, neu.w2, neu.b),
            n: punkte.length,
          },
        ].slice(-MAX_VERLAUF),
      );
    },
    [punkte, w1, w2, b, lr],
  );

  /** Automatisch: den nächsten falsch einsortierten Punkt nehmen. */
  const autoSchritt = useCallback(() => {
    for (let n = 0; n < punkte.length; n++) {
      const i = (idx.current + n) % punkte.length;
      const p = punkte[i];
      const y = w1 * p.x + w2 * p.y + b >= 0 ? 1 : 0;
      if (y !== p.k) {
        schrittMit(i);
        idx.current = (i + 1) % punkte.length;
        return true;
      }
    }
    return false;
  }, [punkte, w1, w2, b, schrittMit]);

  /** Knopf «1 Lernschritt»: gewählter Punkt, sonst automatisch. */
  const lernschritt = () => {
    if (auswahl !== null) schrittMit(auswahl);
    else autoSchritt();
  };

  /** Klick auf einen Punkt: auswählen bzw. Auswahl wieder aufheben. */
  const waehle = (i) => setAuswahl((a) => (a === i ? null : i));

  useEffect(() => {
    if (!laeuft) return undefined;
    const id = setInterval(() => {
      if (!autoSchritt()) setLaeuft(false);
    }, 90);
    return () => clearInterval(id);
  }, [laeuft, autoSchritt]);

  const linie = linieFuer(w1, w2, b);

  /** Bei vielen Punkten kleiner zeichnen, damit sie sich nicht verdecken. */
  const punktRadius = punkte.length > 120 ? 4.5 : punkte.length > 60 ? 5.5 : 7;

  /** Frühere Trennlinien: jeweils die Gewichte *vor* einem Lernschritt. */
  const alteLinien = verlauf.slice(-MAX_LINIEN).map((s, k, arr) => ({
    nr: s.nr,
    pkte: linieFuer(s.alt.w1, s.alt.w2, s.alt.b),
    // neueste ≈ 0,6, älteste ≈ 0,08
    deckkraft: 0.08 + (0.52 * (k + 1)) / arr.length,
  }));

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        Gewichte schieben oder das Perzeptron selbst lernen lassen. Die Lernrate{" "}
        <Tex>{"\\eta"}</Tex> bestimmt, wie gross jeder Korrekturschritt
        ausfällt.
      </p>

      <div className={styles.controls}>
        <label className={`${styles.label} ${styles.fGewicht}`}>
          <Tex>{"w_1"}</Tex>
          <input
            className={styles.slider}
            type="range"
            min="-2"
            max="2"
            step="0.05"
            value={w1}
            onChange={(e) => {
              setW1(Number(e.target.value));
              setVerlauf([]);
            }}
          />
          <span className={styles.wert}>{w1.toFixed(2)}</span>
        </label>
        <label className={`${styles.label} ${styles.fGewicht}`}>
          <Tex>{"w_2"}</Tex>
          <input
            className={styles.slider}
            type="range"
            min="-2"
            max="2"
            step="0.05"
            value={w2}
            onChange={(e) => {
              setW2(Number(e.target.value));
              setVerlauf([]);
            }}
          />
          <span className={styles.wert}>{w2.toFixed(2)}</span>
        </label>
        <label className={`${styles.label} ${styles.fGewicht}`}>
          <Tex>{"b"}</Tex>
          <input
            className={styles.slider}
            type="range"
            min="-2"
            max="2"
            step="0.05"
            value={b}
            onChange={(e) => {
              setB(Number(e.target.value));
              setVerlauf([]);
            }}
          />
          <span className={styles.wert}>{b.toFixed(2)}</span>
        </label>
        <label className={`${styles.label} ${styles.fLernrate}`}>
          <Tex>{"\\eta"}</Tex>
          <input
            className={styles.slider}
            type="range"
            min="0.02"
            max="1"
            step="0.02"
            value={lr}
            onChange={(e) => setLr(Number(e.target.value))}
          />
          <span className={styles.wert}>{lr.toFixed(2)}</span>
        </label>
      </div>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.button}
          onClick={lernschritt}
          disabled={laeuft}
        >
          {auswahl !== null
            ? "1 Lernschritt mit gewähltem Punkt"
            : "1 Lernschritt"}
        </button>
        <button
          type="button"
          className={`${styles.button} ${laeuft ? styles.buttonActive : ""}`}
          onClick={() => setLaeuft((v) => !v)}
        >
          {laeuft ? "Stopp" : "Lernen"}
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => {
            setW1(0.8);
            setW2(-0.9);
            setB(0.2);
            setLr(LR_START);
            setVerlauf([]);
            setLaeuft(false);
          }}
        >
          Zurücksetzen
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => {
            const neuerSeed = Math.floor(Math.random() * 9999);
            setSeed(neuerSeed);
            setPunkte(erzeugePunkte(neuerSeed, anzahl));
            setAuswahl(null);
            setVerlauf([]);
            setLaeuft(false);
          }}
        >
          Neue Daten
        </button>
      </div>

      <div className={styles.controls}>
        <label className={`${styles.label} ${styles.fDaten}`}>
          Anzahl Punkte
          <input
            className={styles.slider}
            type="range"
            min={ANZAHL_MIN}
            max={ANZAHL_MAX}
            step="2"
            value={anzahl}
            onChange={(e) => {
              const n = Number(e.target.value);
              setAnzahl(n);
              setPunkte(erzeugePunkte(seed, n));
              setAuswahl(null);
              setVerlauf([]);
              setLaeuft(false);
              idx.current = 0;
            }}
          />
          <span className={styles.wert}>{anzahl}</span>
        </label>
      </div>

      <div className={styles.layoutTabelle}>
        <div className={styles.spalteLinks}>
          <svg
            className={`${styles.canvas} ${styles.canvasKlein}`}
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label="Punkte und Trennlinie des Perzeptrons"
          >
            <title>Perzeptron: Trennlinie im Merkmalsraum</title>
            {/* Frühere Trennlinien, verblassend */}
            {alteLinien.map(
              (l) =>
                l.pkte && (
                  <line
                    key={`alt-${l.nr}`}
                    x1={zuPx(l.pkte[0][0])}
                    y1={zuPy(l.pkte[0][1])}
                    x2={zuPx(l.pkte[1][0])}
                    y2={zuPy(l.pkte[1][1])}
                    stroke="var(--color-yellow)"
                    strokeWidth="1.5"
                    strokeDasharray="6 5"
                    opacity={l.deckkraft}
                  />
                ),
            )}
            {/* Aktuelle Trennlinie und Gewichtsvektor */}
            {linie && (
              <>
                <line
                  x1={zuPx(linie[0][0])}
                  y1={zuPy(linie[0][1])}
                  x2={zuPx(linie[1][0])}
                  y2={zuPy(linie[1][1])}
                  stroke="var(--color-yellow)"
                  strokeWidth="3"
                />
                <line
                  x1={W / 2}
                  y1={H / 2}
                  x2={W / 2 + (w1 / Math.hypot(w1, w2 || 1)) * 55}
                  y2={H / 2 - (w2 / Math.hypot(w1, w2 || 1)) * 55}
                  stroke="var(--color-orange)"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
              </>
            )}
            {/* Achsen */}
            <line
              x1="0"
              y1={H / 2}
              x2={W}
              y2={H / 2}
              stroke="var(--color-bg-lighter)"
            />
            <line
              x1={W / 2}
              y1="0"
              x2={W / 2}
              y2={H}
              stroke="var(--color-bg-lighter)"
            />
            {punkte.map((p, i) => {
              const richtig = ausgabe(p) === p.k;
              const zuletzt = rechnung?.i === i;
              const ausgewaehlt = auswahl === i;
              return (
                // biome-ignore lint/a11y/useSemanticElements: SVG-Punkt, kein HTML-Button möglich
                <g
                  key={`${p.x}-${p.y}`}
                  role="button"
                  tabIndex={0}
                  aria-pressed={ausgewaehlt}
                  aria-label={`Punkt (${t2(p.x)}; ${t2(p.y)}), Klasse ${p.k}`}
                  className={styles.punktKlickbar}
                  onClick={() => waehle(i)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      waehle(i);
                    }
                  }}
                >
                  {/* grössere, unsichtbare Klickfläche */}
                  <circle
                    cx={zuPx(p.x)}
                    cy={zuPy(p.y)}
                    r="14"
                    fill="transparent"
                  />
                  {ausgewaehlt && (
                    <circle
                      cx={zuPx(p.x)}
                      cy={zuPy(p.y)}
                      r="17"
                      fill="none"
                      stroke="var(--color-fg)"
                      strokeWidth="2.5"
                    />
                  )}
                  {zuletzt && (
                    <circle
                      cx={zuPx(p.x)}
                      cy={zuPy(p.y)}
                      r="13"
                      fill="none"
                      stroke="var(--color-yellow)"
                      strokeWidth="2"
                    />
                  )}
                  <circle
                    cx={zuPx(p.x)}
                    cy={zuPy(p.y)}
                    r={punktRadius}
                    fill={
                      p.k === 1 ? "var(--color-aqua)" : "var(--color-purple)"
                    }
                    stroke={richtig ? "none" : "var(--color-red)"}
                    strokeWidth="3"
                  />
                </g>
              );
            })}
          </svg>
          <VerlaufDiagramm verlauf={verlauf} />
        </div>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>richtig / falsch</span>
            <span className={styles.statValue}>
              {punkte.length - falsch.length} / {falsch.length} von{" "}
              {punkte.length}
            </span>
          </div>
          <div className={styles.statRow}>
            <span>Genauigkeit</span>
            <span className={`${styles.statValue} ${styles.ok}`}>
              {prozent((punkte.length - falsch.length) / punkte.length)}
            </span>
          </div>
          <div className={styles.statRow}>
            <span>Fehlerrate</span>
            <span className={`${styles.statValue} ${styles.fFehler}`}>
              {prozent(falsch.length / punkte.length)}
            </span>
          </div>
          <div className={styles.statRow}>
            <span>Lernschritte</span>
            <span className={styles.statValue}>{schritte}</span>
          </div>
          <div className={styles.formel}>
            <Tex>{`\\hat{y} = 1 \\iff ${fW("w_1")} ${fD("x_1")} + ${fW(
              "w_2",
            )} ${fD("x_2")} + ${fW("b")} \\ge 0`}</Tex>
          </div>
          <div className={styles.formel}>
            <Tex>{`${fW("w_i")} \\leftarrow ${fW("w_i")} + ${fL(
              "\\eta",
            )}\\,(${fD("y")} - \\hat{y})\\,${fD("x_i")}`}</Tex>
          </div>

          {rechnung ? (
            <div className={styles.rechnung}>
              <div className={styles.legende}>
                <span className={styles.fDaten}>■ Daten</span>
                <span className={styles.fGewicht}>■ Gewichte</span>
                <span className={styles.fLernrate}>■ Lernrate</span>
              </div>
              <div className={styles.rechnungTitel}>
                Verlauf aller Lernschritte
              </div>
              <div className={styles.verlauf}>
                <table className={styles.tabelle}>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>
                        <span className={styles.fDaten}>
                          <Tex>{"x_1"}</Tex>
                        </span>
                      </th>
                      <th>
                        <span className={styles.fDaten}>
                          <Tex>{"x_2"}</Tex>
                        </span>
                      </th>
                      <th>
                        <span className={styles.fDaten}>
                          <Tex>{"y"}</Tex>
                        </span>
                      </th>
                      <th>
                        <Tex>{"z"}</Tex>
                      </th>
                      <th>
                        <Tex>{"\\hat{y}"}</Tex>
                      </th>
                      <th>
                        <Tex>{"y - \\hat{y}"}</Tex>
                      </th>
                      <th>
                        <span className={styles.fGewicht}>
                          <Tex>{"w_1"}</Tex>
                          <div className={styles.thKlein}>alt | neu</div>
                        </span>
                      </th>
                      <th>
                        <span className={styles.fGewicht}>
                          <Tex>{"w_2"}</Tex>
                          <div className={styles.thKlein}>alt | neu</div>
                        </span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...verlauf].reverse().map((s) => (
                      <tr
                        key={s.nr}
                        className={
                          s.nr === rechnung.nr ? styles.zeileAktuell : undefined
                        }
                      >
                        <td>{s.nr}</td>
                        <td className={styles.fDaten}>{t2(s.p.x)}</td>
                        <td className={styles.fDaten}>{t2(s.p.y)}</td>
                        <td className={styles.fDaten}>{s.p.k}</td>
                        <td>{t2(s.z)}</td>
                        <td>{s.y}</td>
                        <td>
                          {s.fehler > 0 ? "+1" : s.fehler < 0 ? "−1" : "0"}
                        </td>
                        {["w1", "w2"].map((k) => (
                          <td
                            key={k}
                            className={`${styles.neuAlt} ${styles.fGewicht}`}
                          >
                            <span className={styles.wertAlt}>
                              {t2(s.alt[k])}
                              {" | "}
                            </span>
                            <strong>{t2(s.neu[k])}</strong>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className={styles.rechnungTitel}>
                Rechnung zu Schritt {schritte} — gelb umkreister Punkt
                {rechnung.fehler === 0 && (
                  <span className={styles.ok}>
                    {" "}
                    · schon richtig, nichts ändert sich
                  </span>
                )}
              </div>
              <div className={styles.rechnungSchritt}>
                1–3 · vorwärts rechnen und vergleichen
              </div>
              <div className={styles.rechnungZeile}>
                <Tex>{`z = ${fW(kl(rechnung.alt.w1))}\\cdot ${fD(
                  kl(rechnung.p.x),
                )} + ${fW(kl(rechnung.alt.w2))}\\cdot ${fD(
                  kl(rechnung.p.y),
                )} + ${fW(kl(rechnung.alt.b))} = ${z2(rechnung.z)}`}</Tex>
              </div>

              <div className={styles.rechnungSchritt}>
                4 · korrigieren mit{" "}
                <Tex>{fL(`\\eta = ${z2(rechnung.lr)}`)}</Tex>
              </div>
              <table className={styles.tabelle}>
                <thead>
                  <tr>
                    <th />
                    <th>
                      <span className={styles.fGewicht}>alt</span>
                    </th>
                    <th>
                      <Tex>{`${fL("\\eta")}\\,(${fD("y")}-\\hat{y})\\,${fD(
                        "x_i",
                      )}`}</Tex>
                    </th>
                    <th>
                      <span className={styles.fGewicht}>neu</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    {
                      name: "w_1",
                      alt: rechnung.alt.w1,
                      neu: rechnung.neu.w1,
                      d: rechnung.neu.w1 - rechnung.alt.w1,
                      term: `${fL(z2(rechnung.lr))}\\cdot ${vz(
                        rechnung.fehler,
                      )}\\cdot ${fD(kl(rechnung.p.x))}`,
                    },
                    {
                      name: "w_2",
                      alt: rechnung.alt.w2,
                      neu: rechnung.neu.w2,
                      d: rechnung.neu.w2 - rechnung.alt.w2,
                      term: `${fL(z2(rechnung.lr))}\\cdot ${vz(
                        rechnung.fehler,
                      )}\\cdot ${fD(kl(rechnung.p.y))}`,
                    },
                    {
                      name: "b",
                      alt: rechnung.alt.b,
                      neu: rechnung.neu.b,
                      d: rechnung.neu.b - rechnung.alt.b,
                      term: `${fL(z2(rechnung.lr))}\\cdot ${vz(
                        rechnung.fehler,
                      )}`,
                    },
                  ].map((r) => (
                    <tr key={r.name}>
                      <td className={styles.fGewicht}>
                        <Tex>{r.name}</Tex>
                      </td>
                      <td className={styles.fGewicht}>{t2(r.alt)}</td>
                      <td>
                        <Tex>{`${r.term} = ${z2(r.d)}`}</Tex>
                      </td>
                      <td className={styles.fGewicht}>
                        <strong>{t2(r.neu)}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className={styles.note}>
              «1 Lernschritt» drücken — dann steht hier die ganze Rechnung
              dieses Schritts mit Zahlen.
            </p>
          )}

          <p className={styles.note}>
            <strong>Punkt anklicken</strong>, um ihn als Lernbeispiel zu wählen
            (weisser Ring); nochmals klicken hebt die Auswahl auf. Ohne Auswahl
            nimmt «1 Lernschritt» den nächsten falschen Punkt. Gelber Ring =
            Punkt des letzten Schritts. Rot umrandet = falsch einsortiert. Die
            orange gestrichelte Linie ist der Gewichtsvektor; er steht immer
            senkrecht auf der Trennlinie. Die blassen gelben Linien sind frühere
            Trennlinien — je älter, desto blasser.
          </p>
        </div>
      </div>
    </div>
  );
}
