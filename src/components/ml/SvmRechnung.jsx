import { Math as Tex } from "@components/Katex.jsx";
import { useMemo, useState } from "react";
import styles from "../neural/neural.module.css";
import { KLASSEN } from "./data.js";
import { Achsen, H, useSkala, W } from "./Plot.jsx";

/** Winzige, von Hand nachrechenbare Trainingsmenge (y = −1 bzw. y = +1). */
const DATEN = [
  { id: 0, x1: 1, x2: 1, y: -1 },
  { id: 1, x1: 0, x2: 1, y: -1 },
  { id: 2, x1: 1, x2: 0, y: -1 },
  { id: 3, x1: 0, x2: 0, y: -1 },
  { id: 4, x1: 3, x2: 3, y: 1 },
  { id: 5, x1: 4, x2: 3, y: 1 },
  { id: 6, x1: 3, x2: 4, y: 1 },
  { id: 7, x1: 5, x2: 5, y: 1 },
  { id: 8, x1: 4, x2: 5, y: 1 },
];

const BEREICH = {
  xMin: -0.6,
  xMax: 6,
  yMin: -0.6,
  yMax: 6,
  xLabel: "Merkmal x₁",
  yLabel: "Merkmal x₂",
};

const SCHRITTE = [
  "1 · Aufgabe",
  "2 · Stützvektoren",
  "3 · Richtung w",
  "4 · Länge und b",
  "5 · Rand prüfen",
  "6 · Vorhersage",
];

const zahl = (v) => (Math.round(v * 1000) / 1000).toString();

/**
 * Wie eine SVM konkret gerechnet wird — an einem Beispiel, das man von Hand
 * nachrechnen kann. Gesucht sind w und b der Trenngeraden w·x + b = 0 mit
 * y_i (w·x_i + b) >= 1 für alle Punkte und minimalem ‖w‖.
 */
export default function SvmRechnung() {
  const [schritt, setSchritt] = useState(0);
  const [tx, setTx] = useState(2.5);
  const [ty, setTy] = useState(1.5);
  const { px, py } = useSkala(BEREICH);

  /** Schritt 2: das nächstgelegene Paar aus den beiden Klassen suchen. */
  const paar = useMemo(() => {
    let best = null;
    for (const a of DATEN.filter((p) => p.y === 1)) {
      for (const b of DATEN.filter((p) => p.y === -1)) {
        const d = Math.hypot(a.x1 - b.x1, a.x2 - b.x2);
        if (!best || d < best.d) best = { plus: a, minus: b, d };
      }
    }
    return best;
  }, []);

  /** Schritte 3 und 4: Richtung, Streckfaktor und Verschiebung. */
  const modell = useMemo(() => {
    const d1 = paar.plus.x1 - paar.minus.x1;
    const d2 = paar.plus.x2 - paar.minus.x2;
    const dd = d1 * d1 + d2 * d2;
    const a = 2 / dd; // damit w·x+ + b = +1 und w·x− + b = −1
    const w1 = a * d1;
    const w2 = a * d2;
    const b = 1 - (w1 * paar.plus.x1 + w2 * paar.plus.x2);
    const norm = Math.hypot(w1, w2);
    return { d1, d2, dd, a, w1, w2, b, norm, rand: 2 / norm };
  }, [paar]);

  const f = (x1, x2) => modell.w1 * x1 + modell.w2 * x2 + modell.b;

  /** Gerade w·x + b = c, geschnitten mit dem sichtbaren Bereich. */
  const linie = (c) => {
    const { w1, w2, b } = modell;
    const pts = [];
    const kandidaten = [
      {
        x: BEREICH.xMin,
        y: w2 === 0 ? null : (c - b - w1 * BEREICH.xMin) / w2,
      },
      {
        x: BEREICH.xMax,
        y: w2 === 0 ? null : (c - b - w1 * BEREICH.xMax) / w2,
      },
      {
        y: BEREICH.yMin,
        x: w1 === 0 ? null : (c - b - w2 * BEREICH.yMin) / w1,
      },
      {
        y: BEREICH.yMax,
        x: w1 === 0 ? null : (c - b - w2 * BEREICH.yMax) / w1,
      },
    ];
    for (const k of kandidaten) {
      if (k.x === null || k.y === null) continue;
      if (
        k.x >= BEREICH.xMin - 1e-6 &&
        k.x <= BEREICH.xMax + 1e-6 &&
        k.y >= BEREICH.yMin - 1e-6 &&
        k.y <= BEREICH.yMax + 1e-6
      )
        pts.push(k);
    }
    if (pts.length < 2) return null;
    const a = pts[0];
    const z = pts[pts.length - 1];
    return { x1: px(a.x), y1: py(a.y), x2: px(z.x), y2: py(z.y) };
  };

  const mitte = linie(0);
  const oben = linie(1);
  const unten = linie(-1);
  const istSV = (p) => p.id === paar.plus.id || p.id === paar.minus.id;
  const testWert = f(tx, ty);

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>Eine SVM von Hand rechnen</p>
      <p className={styles.hinweis}>
        Neun Punkte, zwei Klassen (<Tex>{"y = -1"}</Tex> und{" "}
        <Tex>{"y = +1"}</Tex>). Gesucht sind die Zahlen <Tex>{"w_1"}</Tex>,{" "}
        <Tex>{"w_2"}</Tex> und <Tex>b</Tex> der Trenngeraden. Klick dich durch
        die Schritte.
      </p>

      <div className={styles.phasen}>
        {SCHRITTE.map((s, i) => (
          <span
            key={s}
            className={`${styles.phase} ${i === schritt ? styles.phaseAktiv : ""}`}
          >
            {s}
          </span>
        ))}
      </div>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.button}
          onClick={() => setSchritt((s) => Math.max(0, s - 1))}
        >
          zurück
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() =>
            setSchritt((s) => Math.min(SCHRITTE.length - 1, s + 1))
          }
        >
          nächster Schritt
        </button>
        {schritt === 5 && (
          <>
            <label className={styles.label} htmlFor="svm-tx">
              x₁
              <input
                id="svm-tx"
                className={styles.slider}
                type="range"
                min="0"
                max="6"
                step="0.1"
                value={tx}
                onChange={(e) => setTx(Number(e.target.value))}
              />
              <span className={styles.wert}>{tx.toFixed(1)}</span>
            </label>
            <label className={styles.label} htmlFor="svm-ty">
              x₂
              <input
                id="svm-ty"
                className={styles.slider}
                type="range"
                min="0"
                max="6"
                step="0.1"
                value={ty}
                onChange={(e) => setTy(Number(e.target.value))}
              />
              <span className={styles.wert}>{ty.toFixed(1)}</span>
            </label>
          </>
        )}
      </div>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Berechnete Trenngerade mit Rand und Stützvektoren"
        >
          <title>Rechenweg einer SVM</title>
          <Achsen bereich={BEREICH} kommastellen={{ x: 0, y: 0 }} />

          {/* Korridor und Geraden erst ab Schritt 4 */}
          {schritt >= 3 && oben && unten && (
            <polygon
              points={`${oben.x1},${oben.y1} ${oben.x2},${oben.y2} ${unten.x2},${unten.y2} ${unten.x1},${unten.y1}`}
              fill="var(--color-yellow)"
              opacity="0.12"
            />
          )}
          {schritt >= 3 &&
            [oben, unten].map(
              (l) =>
                l && (
                  <line
                    key={`rand-${l.x1}-${l.y1}`}
                    x1={l.x1}
                    y1={l.y1}
                    x2={l.x2}
                    y2={l.y2}
                    stroke="var(--color-yellow)"
                    strokeDasharray="5 4"
                    strokeWidth="1.5"
                  />
                ),
            )}
          {schritt >= 3 && mitte && (
            <line
              x1={mitte.x1}
              y1={mitte.y1}
              x2={mitte.x2}
              y2={mitte.y2}
              stroke="var(--color-yellow)"
              strokeWidth="2.5"
            />
          )}

          {/* Schritt 3: Verbindung der beiden Stützvektoren = Richtung von w */}
          {schritt >= 1 && (
            <line
              x1={px(paar.minus.x1)}
              y1={py(paar.minus.x2)}
              x2={px(paar.plus.x1)}
              y2={py(paar.plus.x2)}
              stroke="var(--color-orange)"
              strokeWidth={schritt === 1 || schritt === 2 ? 2.5 : 1.5}
              strokeDasharray="4 3"
            />
          )}
          {schritt === 2 && (
            <text
              x={px((paar.minus.x1 + paar.plus.x1) / 2) + 10}
              y={py((paar.minus.x2 + paar.plus.x2) / 2) - 8}
              fontSize="13"
              fill="var(--color-orange)"
            >
              w zeigt in diese Richtung
            </text>
          )}

          {DATEN.map((p) => (
            <g key={p.id}>
              <circle
                cx={px(p.x1)}
                cy={py(p.x2)}
                r={schritt >= 1 && istSV(p) ? 10 : 7}
                fill={KLASSEN[p.y === 1 ? 1 : 0].farbe}
                stroke={
                  schritt >= 1 && istSV(p) ? "var(--color-yellow)" : "none"
                }
                strokeWidth="2.5"
              />
              <text
                x={px(p.x1) + 12}
                y={py(p.x2) - 10}
                fontSize="11"
                fill="var(--color-gray-light)"
              >
                {`(${p.x1}|${p.x2})`}
              </text>
            </g>
          ))}

          {schritt === 5 && (
            <g>
              <circle
                cx={px(tx)}
                cy={py(ty)}
                r={8}
                fill="none"
                stroke="var(--color-red)"
                strokeWidth="2.5"
              />
              <text
                x={px(tx) + 12}
                y={py(ty) + 16}
                fontSize="12"
                fill="var(--color-red)"
              >
                neuer Punkt
              </text>
            </g>
          )}
        </svg>

        <div className={styles.stats}>
          {schritt === 0 && (
            <>
              <p className={styles.note}>
                Die Trenngerade schreibt man als{" "}
                <Tex>{"w_1 x_1 + w_2 x_2 + b = 0"}</Tex>, kurz{" "}
                <Tex>{"\\vec w \\cdot \\vec x + b = 0"}</Tex>. Der Vektor{" "}
                <Tex>{"\\vec w"}</Tex> steht <em>senkrecht</em> auf der Geraden.
              </p>
              <div className={styles.rechnung}>
                Gesucht: w₁, w₂, b
                <br />
                <br />
                (1) Bedingung — jeder Punkt richtig und
                <br />
                &nbsp;&nbsp;&nbsp;&nbsp;ausserhalb des Korridors:
                <br />
                &nbsp;&nbsp;&nbsp;&nbsp;y · (w·x + b) ≥ 1 für alle Punkte
                <br />
                <br />
                (2) Ziel — Korridor möglichst breit:
                <br />
                &nbsp;&nbsp;&nbsp;&nbsp;Rand = 2 / ‖w‖ → maximal
                <br />
                &nbsp;&nbsp;&nbsp;&nbsp;also ‖w‖ → minimal
              </div>
              <p className={styles.note}>
                <strong>Warum ist der Rand 2/‖w‖?</strong> Die Randgeraden sind{" "}
                <Tex>{"\\vec w \\cdot \\vec x + b = +1"}</Tex> und{" "}
                <Tex>{"\\vec w \\cdot \\vec x + b = -1"}</Tex>. Geht man von
                einem Punkt der einen Randgeraden in Richtung{" "}
                <Tex>{"\\vec w"}</Tex> um die Strecke <Tex>t</Tex> weiter, so
                wächst <Tex>{"\\vec w \\cdot \\vec x"}</Tex> um{" "}
                <Tex>{"t\\,\\|\\vec w\\|"}</Tex>. Für einen Sprung von −1 auf +1
                braucht es also <Tex>{"t = 2/\\|\\vec w\\|"}</Tex> — das ist die
                Korridorbreite.
              </p>
              <p className={styles.note}>
                Das ist ein <strong>quadratisches Optimierungsproblem</strong>:
                eine quadratische Zielfunktion mit linearen Bedingungen. Es hat
                genau eine Lösung — die findet ein Computer mit einem
                Standardverfahren. In diesem kleinen Beispiel kommen wir in{" "}
                <strong>vier Schritten</strong> von Hand hin: nächstes Paar
                suchen → Richtung von w → Länge von w und b → prüfen.
              </p>
            </>
          )}

          {schritt === 1 && (
            <>
              <p className={styles.note}>
                Die Lösung wird nur von den Punkten bestimmt, die dem Korridor
                am nächsten liegen. Man sucht also das nächstgelegene Paar aus
                verschiedenen Klassen.
              </p>
              <div className={styles.rechnung}>
                x⁻ = ({paar.minus.x1} | {paar.minus.x2}) mit y = −1
                <br />
                x⁺ = ({paar.plus.x1} | {paar.plus.x2}) mit y = +1
                <br />
                <br />d = x⁺ − x⁻ = ({modell.d1} | {modell.d2})
                <br />
                d·d = {modell.d1}² + {modell.d2}² = {zahl(modell.dd)}
                <br />
                Abstand = √{zahl(modell.dd)} = {zahl(paar.d)}
                <br />
                <br />
                Alle anderen Punkte liegen weiter weg und spielen für die Lösung
                keine Rolle.
              </div>
              <p className={styles.note}>
                Praktisch: Man rechnet für jedes Paar aus verschiedenen Klassen
                den Abstand aus und nimmt das kleinste. Bei neun Punkten sind
                das 4 · 5 = 20 Abstände — mit einer Zeichnung sieht man das Paar
                aber sofort.
              </p>
            </>
          )}

          {schritt === 2 && (
            <>
              <p className={styles.note}>
                Der Korridor ist am breitesten, wenn die Gerade{" "}
                <em>senkrecht</em> auf der Verbindung der beiden Stützvektoren
                steht. Also zeigt <Tex>{"\\vec w"}</Tex> genau in diese
                Richtung:
              </p>
              <div className={styles.rechnung}>
                d = x⁺ − x⁻ = ({modell.d1} | {modell.d2})
                <br />w = a · d = (a·{modell.d1} | a·{modell.d2})
                <br />
                der Streckfaktor a ist noch unbekannt
                <br />
                <br />b wird so gewählt, dass die Gerade
                <br />
                genau in der Mitte des Korridors liegt.
              </div>
              <p className={styles.note}>
                Merkhilfe: <Tex>{"\\vec w"}</Tex> ist der{" "}
                <strong>Normalenvektor</strong> der Geraden. Er zeigt immer von
                der Minus- zur Plus-Klasse. Die Gerade selbst steht senkrecht
                dazu.
              </p>
            </>
          )}

          {schritt === 3 && (
            <>
              <p className={styles.note}>
                Die Länge von <Tex>{"\\vec w"}</Tex> legt man über eine
                Normierung fest: Auf den Rändern soll{" "}
                <Tex>{"\\vec w \\cdot \\vec x + b = \\pm 1"}</Tex> gelten.
              </p>
              <div className={styles.rechnung}>
                (I)&nbsp;&nbsp;w·x⁺ + b = +1
                <br />
                (II)&nbsp;w·x⁻ + b = −1
                <br />
                <br />
                (I) − (II): w·(x⁺ − x⁻) = 2<br />
                &nbsp;&nbsp;&nbsp;&nbsp;w·d = 2<br />
                &nbsp;&nbsp;&nbsp;&nbsp;a · (d·d) = 2<br />
                &nbsp;&nbsp;&nbsp;&nbsp;a · {zahl(modell.dd)} = 2 → a = 2/
                {zahl(modell.dd)} = {zahl(modell.a)}
                <br />
                <br />w = {zahl(modell.a)} · ({modell.d1} | {modell.d2}) = (
                {zahl(modell.w1)} | {zahl(modell.w2)})
                <br />
                <br />b aus (I): b = 1 − w·x⁺
                <br />
                &nbsp;&nbsp;w·x⁺ = {zahl(modell.w1)}·{paar.plus.x1} +{" "}
                {zahl(modell.w2)}·{paar.plus.x2} ={" "}
                {zahl(modell.w1 * paar.plus.x1 + modell.w2 * paar.plus.x2)}
                <br />
                &nbsp;&nbsp;b = 1 −{" "}
                {zahl(modell.w1 * paar.plus.x1 + modell.w2 * paar.plus.x2)} ={" "}
                {zahl(modell.b)}
              </div>
              <p className={styles.note}>
                Probe mit <Tex>{"\\vec x^-"}</Tex>:{" "}
                {`${zahl(modell.w1)}·${paar.minus.x1} + ${zahl(modell.w2)}·${paar.minus.x2} + ${zahl(modell.b)} = ${zahl(f(paar.minus.x1, paar.minus.x2))}`}{" "}
                — wie verlangt genau −1.
              </p>
              <p className={styles.note}>
                Fertiges Modell:{" "}
                <Tex>{`f(x) = ${zahl(modell.w1)}\\,x_1 + ${zahl(modell.w2)}\\,x_2 ${modell.b < 0 ? "-" : "+"} ${zahl(Math.abs(modell.b))}`}</Tex>
              </p>
            </>
          )}

          {schritt === 4 && (
            <>
              <div className={styles.rechnung}>
                ‖w‖ = {zahl(modell.norm)}
                <br />
                Rand = 2 / ‖w‖ = {zahl(modell.rand)} (= Abstand der
                Stützvektoren)
              </div>
              <table className={styles.tabelle}>
                <thead>
                  <tr>
                    <th>Punkt</th>
                    <th>y</th>
                    <th>w·x + b</th>
                    <th>y·(w·x + b)</th>
                  </tr>
                </thead>
                <tbody>
                  {DATEN.map((p) => {
                    const v = f(p.x1, p.x2);
                    const m = p.y * v;
                    return (
                      <tr
                        key={p.id}
                        className={
                          m >= 0.999 ? styles.zeileOk : styles.zeileFalsch
                        }
                      >
                        <td>{`(${p.x1}|${p.x2})`}</td>
                        <td>{p.y > 0 ? "+1" : "−1"}</td>
                        <td>{v.toFixed(2)}</td>
                        <td>{m.toFixed(2)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className={styles.note}>
                Alle Werte in der letzten Spalte sind <Tex>{"\\ge 1"}</Tex> —
                die Bedingung ist erfüllt. Genau <strong>1</strong> steht bei
                den Stützvektoren; sie liegen auf dem Rand.
              </p>
              <p className={styles.note}>
                <strong>Wichtig:</strong> Erst diese Probe macht die Rechnung
                gültig. Wäre irgendwo{" "}
                <Tex>{"y\\,(\\vec w\\cdot\\vec x + b) < 1"}</Tex>, läge ein
                anderer Punkt näher am Korridor — dann müsste man mit diesem
                Punkt (oder mit drei Stützvektoren) neu rechnen.
              </p>
            </>
          )}

          {schritt === 5 && (
            <>
              <p className={styles.note}>
                Ein neuer Punkt wird eingesetzt. Das Vorzeichen entscheidet, der
                Betrag sagt, wie sicher die Entscheidung ist.
              </p>
              <div className={styles.rechnung}>
                f({tx.toFixed(1)} | {ty.toFixed(1)}) = {zahl(modell.w1)}·
                {tx.toFixed(1)} + {zahl(modell.w2)}·{ty.toFixed(1)} +{" "}
                {zahl(modell.b)}
                <br />= {testWert.toFixed(2)}
                <br />
                <br />
                Vorhersage: {testWert >= 0 ? "Klasse +1" : "Klasse −1"}
                <br />
                Abstand zur Geraden = |f| / ‖w‖ ={" "}
                {(Math.abs(testWert) / modell.norm).toFixed(2)}
                <br />
                {Math.abs(testWert) < 1
                  ? "liegt im Korridor → unsicher"
                  : "liegt ausserhalb des Korridors → sicher"}
              </div>
              <p className={styles.note}>
                In echten Daten mit Überlappung kommt noch der weiche Rand dazu:
                Verletzungen <Tex>{"\\xi_i"}</Tex> sind erlaubt, kosten aber{" "}
                <Tex>{"C \\cdot \\xi_i"}</Tex>. Und beim Kernel-Trick ersetzt
                man in dieser Rechnung jedes Skalarprodukt{" "}
                <Tex>{"\\vec x \\cdot \\vec x'"}</Tex> durch{" "}
                <Tex>{"K(\\vec x, \\vec x')"}</Tex>.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
