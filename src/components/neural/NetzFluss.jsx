import { useEffect, useRef, useState } from "react";
import {
  ARTEN,
  BEREICH,
  erzeugeFische,
  fischPfad,
  schwanzPfad,
} from "./fish.js";
import styles from "./neural.module.css";
import { mulberry32 } from "./nn.js";

/* ── Netz: 2 Eingaben → 3 verborgene Neuronen → 2 Ausgaben ─────────── */

const VERBORGEN = 3;
const sigmoid = (z) => 1 / (1 + Math.exp(-z));

const normiereLaenge = (l) =>
  (l - BEREICH.laengeMin) / (BEREICH.laengeMax - BEREICH.laengeMin);

/** Eingaben des Netzes für einen Fisch. */
const eingaben = (f) => [normiereLaenge(f.laenge), f.helligkeit];

/** Vorwärtsrechnung mit allen Zwischenwerten. */
function vorwaerts(netz, x) {
  const zH = netz.W1.map((w, i) => w[0] * x[0] + w[1] * x[1] + netz.b1[i]);
  const h = zH.map(sigmoid);
  const zA = netz.W2.map((w, k) =>
    w.reduce((s, v, i) => s + v * h[i], netz.b2[k]),
  );
  const m = Math.max(...zA);
  const e = zA.map((v) => Math.exp(v - m));
  const summe = e.reduce((s, v) => s + v, 0);
  return { x, zH, h, zA, p: e.map((v) => v / summe) };
}

/**
 * Trainiert das kleine Netz einmal beim Laden mit Gradientenabstieg
 * (Softmax am Ausgang, Kreuzentropie als Fehler). Deterministisch.
 */
function trainiere(fische) {
  const rng = mulberry32(5);
  const r = () => (rng() - 0.5) * 4;
  const netz = {
    W1: Array.from({ length: VERBORGEN }, () => [r(), r()]),
    b1: Array.from({ length: VERBORGEN }, () => r() * 0.5),
    W2: [
      Array.from({ length: VERBORGEN }, r),
      Array.from({ length: VERBORGEN }, r),
    ],
    b2: [0, 0],
  };
  const daten = fische.map((f) => ({ x: eingaben(f), t: f.art }));
  const lr = 1.5;
  const n = daten.length;
  for (let epoche = 0; epoche < 4000; epoche++) {
    const gW1 = netz.W1.map(() => [0, 0]);
    const gb1 = netz.b1.map(() => 0);
    const gW2 = netz.W2.map(() => Array(VERBORGEN).fill(0));
    const gb2 = [0, 0];
    for (const { x, t } of daten) {
      const { h, p } = vorwaerts(netz, x);
      const dz = p.map((v, k) => v - (k === t ? 1 : 0));
      for (let k = 0; k < 2; k++) {
        gb2[k] += dz[k];
        for (let i = 0; i < VERBORGEN; i++) gW2[k][i] += dz[k] * h[i];
      }
      for (let i = 0; i < VERBORGEN; i++) {
        const dh =
          (dz[0] * netz.W2[0][i] + dz[1] * netz.W2[1][i]) * h[i] * (1 - h[i]);
        gb1[i] += dh;
        gW1[i][0] += dh * x[0];
        gW1[i][1] += dh * x[1];
      }
    }
    for (let i = 0; i < VERBORGEN; i++) {
      netz.b1[i] -= (lr * gb1[i]) / n;
      netz.W1[i][0] -= (lr * gW1[i][0]) / n;
      netz.W1[i][1] -= (lr * gW1[i][1]) / n;
    }
    for (let k = 0; k < 2; k++) {
      netz.b2[k] -= (lr * gb2[k]) / n;
      for (let i = 0; i < VERBORGEN; i++) netz.W2[k][i] -= (lr * gW2[k][i]) / n;
    }
  }
  return netz;
}

const FISCHE = erzeugeFische(24, 11);
const NETZ = trainiere(FISCHE);

/* ── Geometrie ─────────────────────────────────────────────────────── */

const W = 720;
const H = 380;
const R = 26;
const X_EIN = 250;
const X_VER = 430;
const X_AUS = 610;
const Y_EIN = [135, 255];
const Y_VER = [85, 195, 305];
const Y_AUS = [135, 255];

const DAUER_SIGNAL = 1100; // ms, die Punkte laufen von einer Schicht zur nächsten
const PAUSE = 600; // ms zwischen den Phasen im Durchlauf

const grau = (h) => {
  const v = Math.round(55 + h * 185);
  return `rgb(${v}, ${Math.round(v * 0.92)}, ${Math.round(v * 0.78)})`;
};

const kantenFarbe = (w) =>
  w >= 0 ? "var(--color-orange)" : "var(--color-blue)";

/** Phasen eines Durchlaufs. */
const PHASEN = [
  "Messen",
  "Eingabe → verborgen",
  "Verborgene Schicht",
  "verborgen → Ausgabe",
  "Entscheidung",
];

function Kante({ x1, y1, x2, y2, w, aktiv, t, signal }) {
  const breite = 0.8 + Math.min(Math.abs(w), 8) * 0.55;
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={kantenFarbe(w)}
        strokeWidth={breite}
        opacity={aktiv ? 0.85 : 0.25}
      />
      {aktiv && t !== null && (
        <circle
          cx={x1 + (x2 - x1) * t}
          cy={y1 + (y2 - y1) * t}
          r={2.5 + Math.min(Math.abs(signal), 6) * 1.2}
          fill={signal >= 0 ? "var(--color-orange)" : "var(--color-blue)"}
          stroke="var(--color-bg)"
          strokeWidth="1"
        />
      )}
    </g>
  );
}

function Knoten({ x, y, wert, farbe = "var(--color-yellow)", beschriftung }) {
  const bekannt = wert !== null;
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r={R}
        fill="var(--color-bg-dark)"
        stroke="var(--color-gray-light)"
        strokeWidth="1.5"
      />
      {bekannt && (
        <circle
          cx={x}
          cy={y}
          r={R - 3}
          fill={farbe}
          opacity={0.15 + 0.75 * wert}
        />
      )}
      <text
        x={x}
        y={y + 5}
        textAnchor="middle"
        fontSize="14"
        fontWeight="600"
        fill="var(--color-fg)"
      >
        {bekannt ? wert.toFixed(2) : "?"}
      </text>
      {beschriftung && (
        <text
          x={x}
          y={y - R - 6}
          textAnchor="middle"
          fontSize="11"
          fill="var(--color-gray-light)"
        >
          {beschriftung}
        </text>
      )}
    </g>
  );
}

/**
 * Ein Fisch fliesst durch ein kleines neuronales Netz.
 *
 * Zwei Messwerte gehen hinein, drei verborgene Neuronen rechnen daraus neue
 * Merkmale, zwei Ausgabeneuronen stimmen für «Barsch» oder «Lachs».
 */
export default function NetzFluss({
  title = "Ein Fisch fliesst durch das Netz",
}) {
  const [fisch, setFisch] = useState(FISCHE[0]);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState(0);
  const [t, setT] = useState(null);
  const [auto, setAuto] = useState(false);
  const rngRef = useRef(mulberry32(99));

  const r = vorwaerts(NETZ, eingaben(fisch));
  const gewinner = r.p[1] > r.p[0] ? 1 : 0;

  // Animation der Signale und automatischer Durchlauf
  useEffect(() => {
    if (phase === 1 || phase === 3) {
      let start = null;
      let id;
      const lauf = (jetzt) => {
        if (start === null) start = jetzt;
        const f = Math.min((jetzt - start) / DAUER_SIGNAL, 1);
        setT(f);
        if (f < 1) id = requestAnimationFrame(lauf);
        else {
          setT(null);
          setPhase((p) => p + 1);
        }
      };
      id = requestAnimationFrame(lauf);
      return () => cancelAnimationFrame(id);
    }
    if (phase === 4) {
      setAuto(false);
      return undefined;
    }
    if (auto) {
      const id = setTimeout(() => setPhase((p) => p + 1), PAUSE);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [phase, auto]);

  const neuerFisch = (f, i = null) => {
    setFisch(f);
    setIndex(i);
    setPhase(0);
    setT(null);
    setAuto(false);
  };

  const durchlauf = () => {
    setPhase(0);
    setT(null);
    setAuto(true);
  };

  const weiter = () => {
    if (phase === 0 || phase === 2) setPhase(phase + 1);
    else if (phase === 4) setPhase(0);
  };

  const zeigeVerborgen = phase >= 2;
  const zeigeAusgabe = phase >= 4;

  // Fischzeichnung links
  const lPx = 40 + ((fisch.laenge - 15) / 50) * 90;

  return (
    <div className={`${styles.wrapper} ${styles.wrapperBreit}`}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        Der Scanner misst Länge und Helligkeit. Diese zwei Zahlen gehen in die
        Eingabeschicht, jede Verbindung multipliziert sie mit ihrem Gewicht
        (orange = positiv, blau = negativ, dicker = grösser). Jedes verborgene
        Neuron rechnet daraus einen neuen Wert, und die beiden Ausgabeneuronen
        stimmen ab: Wer den grösseren Wert hat, gewinnt.
      </p>

      <div className={styles.controls}>
        <button
          type="button"
          className={`${styles.button} ${auto ? styles.buttonActive : ""}`}
          onClick={durchlauf}
        >
          Fisch durchs Netz schicken
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={weiter}
          disabled={phase === 1 || phase === 3 || auto}
        >
          {phase === 4 ? "Nochmals von vorn" : "Nächster Schritt"}
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => {
            const i = ((index ?? -1) + 1) % FISCHE.length;
            neuerFisch(FISCHE[i], i);
          }}
        >
          Nächster Fisch
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => {
            const i = Math.floor(rngRef.current() * FISCHE.length);
            neuerFisch(FISCHE[i], i);
          }}
        >
          Zufälliger Fisch
        </button>
      </div>

      <div className={styles.controls}>
        <label className={styles.label}>
          Länge
          <input
            className={styles.slider}
            type="range"
            min={BEREICH.laengeMin}
            max={BEREICH.laengeMax}
            step="0.5"
            value={fisch.laenge}
            onChange={(e) =>
              neuerFisch({
                ...fisch,
                laenge: Number(e.target.value),
                art: null,
              })
            }
          />
          <span className={styles.wert}>{fisch.laenge.toFixed(1)} cm</span>
        </label>
        <label className={styles.label}>
          Helligkeit
          <input
            className={styles.slider}
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={fisch.helligkeit}
            onChange={(e) =>
              neuerFisch({
                ...fisch,
                helligkeit: Number(e.target.value),
                art: null,
              })
            }
          />
          <span className={styles.wert}>{fisch.helligkeit.toFixed(2)}</span>
        </label>
      </div>

      <div className={styles.phasen}>
        {PHASEN.map((p, i) => (
          <span
            key={p}
            className={`${styles.phase} ${i === phase ? styles.phaseAktiv : ""}`}
          >
            {i + 1}. {p}
          </span>
        ))}
      </div>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Neuronales Netz mit zwei Eingaben, drei verborgenen Neuronen und zwei Ausgaben"
        >
          <title>Datenfluss durch ein neuronales Netz</title>

          {/* Schichtnamen */}
          {[
            [X_EIN, "Eingabe"],
            [X_VER, "verborgen"],
            [X_AUS, "Ausgabe"],
          ].map(([x, name]) => (
            <text
              key={name}
              x={x}
              y={H - 12}
              textAnchor="middle"
              fontSize="13"
              fill="var(--color-gray-light)"
            >
              {name}
            </text>
          ))}

          {/* Fisch und Messwerte */}
          <g transform={`translate(85, ${H / 2 - 20})`}>
            <path d={schwanzPfad(lPx)} fill={grau(fisch.helligkeit)} />
            <path
              d={fischPfad(lPx)}
              fill={grau(fisch.helligkeit)}
              stroke={
                zeigeAusgabe ? ARTEN[gewinner].farbe : "var(--color-bg-lighter)"
              }
              strokeWidth="2.5"
            />
            <circle cx={lPx * 0.3} cy={-lPx * 0.06} r="2.5" fill="#1d2021" />
          </g>
          <text
            x={85}
            y={H / 2 + 40}
            textAnchor="middle"
            fontSize="12"
            fill="var(--color-gray-light)"
          >
            {fisch.art === null
              ? "eigener Fisch"
              : `Etikett: ${ARTEN[fisch.art].name}`}
          </text>
          {Y_EIN.map((y) => (
            <line
              key={y}
              x1={150}
              y1={H / 2 - 20}
              x2={X_EIN - R}
              y2={y}
              stroke="var(--color-gray-light)"
              strokeDasharray="3 3"
              opacity="0.5"
            />
          ))}

          {/* Kanten Eingabe → verborgen */}
          {NETZ.W1.map((w, i) =>
            w.map((wij, j) => (
              <Kante
                // biome-ignore lint/suspicious/noArrayIndexKey: feste Netzstruktur
                key={`a${i}${j}`}
                x1={X_EIN + R}
                y1={Y_EIN[j]}
                x2={X_VER - R}
                y2={Y_VER[i]}
                w={wij}
                aktiv={phase === 1}
                t={t}
                signal={wij * r.x[j]}
              />
            )),
          )}

          {/* Kanten verborgen → Ausgabe */}
          {NETZ.W2.map((w, k) =>
            w.map((wki, i) => (
              <Kante
                // biome-ignore lint/suspicious/noArrayIndexKey: feste Netzstruktur
                key={`b${k}${i}`}
                x1={X_VER + R}
                y1={Y_VER[i]}
                x2={X_AUS - R}
                y2={Y_AUS[k]}
                w={wki}
                aktiv={phase === 3}
                t={t}
                signal={wki * r.h[i]}
              />
            )),
          )}

          {/* Knoten */}
          <Knoten
            x={X_EIN}
            y={Y_EIN[0]}
            wert={r.x[0]}
            beschriftung="Länge (normiert)"
          />
          <Knoten
            x={X_EIN}
            y={Y_EIN[1]}
            wert={r.x[1]}
            beschriftung="Helligkeit"
          />
          {Y_VER.map((y, i) => (
            <Knoten
              key={y}
              x={X_VER}
              y={y}
              wert={zeigeVerborgen ? r.h[i] : null}
              beschriftung={`h${"₁₂₃"[i]}`}
            />
          ))}
          {Y_AUS.map((y, k) => (
            <g key={y}>
              <Knoten
                x={X_AUS}
                y={y}
                wert={zeigeAusgabe ? r.p[k] : null}
                farbe={ARTEN[k].farbe}
              />
              <text
                x={X_AUS + R + 8}
                y={y + 5}
                fontSize="15"
                fontWeight={zeigeAusgabe && gewinner === k ? 700 : 400}
                fill={
                  zeigeAusgabe && gewinner === k
                    ? ARTEN[k].farbe
                    : "var(--color-gray-light)"
                }
              >
                {ARTEN[k].name}
              </text>
            </g>
          ))}
        </svg>

        <div className={styles.stats}>
          <div className={styles.rechnung}>
            <div className={styles.rechnungTitel}>1. Messen</div>
            <div>
              x₁ = ({fisch.laenge.toFixed(1)} − 15) / 50 = {r.x[0].toFixed(2)}
              <br />
              x₂ = {r.x[1].toFixed(2)}
            </div>
          </div>

          {zeigeVerborgen && (
            <div className={styles.rechnung}>
              <div className={styles.rechnungTitel}>3. Verborgene Schicht</div>
              {r.h.map((h, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: feste Netzstruktur
                <div key={i}>
                  h{"₁₂₃"[i]} = σ({NETZ.W1[i][0].toFixed(1)}·x₁{" "}
                  {NETZ.W1[i][1] < 0 ? "−" : "+"}{" "}
                  {Math.abs(NETZ.W1[i][1]).toFixed(1)}·x₂{" "}
                  {NETZ.b1[i] < 0 ? "−" : "+"} {Math.abs(NETZ.b1[i]).toFixed(1)}
                  ) = σ({r.zH[i].toFixed(2)}) = {h.toFixed(2)}
                </div>
              ))}
            </div>
          )}

          {zeigeAusgabe && (
            <div className={styles.rechnung}>
              <div className={styles.rechnungTitel}>5. Entscheidung</div>
              <div>
                Barsch: z = {r.zA[0].toFixed(2)} → {(r.p[0] * 100).toFixed(1)} %
                <br />
                Lachs: z = {r.zA[1].toFixed(2)} → {(r.p[1] * 100).toFixed(1)} %
              </div>
              <div style={{ marginTop: "0.4rem" }}>
                <strong style={{ color: ARTEN[gewinner].farbe }}>
                  → {ARTEN[gewinner].name}
                </strong>
                {fisch.art !== null &&
                  (fisch.art === gewinner ? " ✓ richtig" : " ✗ falsch")}
              </div>
            </div>
          )}

          <p className={styles.note}>
            Die Gewichte hat das Netz vorher selbst gelernt — mit demselben
            Gradientenabstieg wie vorhin, nur für alle 17 Parameter
            gleichzeitig: 6 Gewichte und 3 Bias in der verborgenen Schicht, 6
            Gewichte und 2 Bias in der Ausgabeschicht.
          </p>
        </div>
      </div>
    </div>
  );
}
