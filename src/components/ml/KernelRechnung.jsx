import { Math as Tex } from "@components/Katex.jsx";
import { useState } from "react";
import styles from "../neural/neural.module.css";
import { KLASSEN } from "./data.js";
import { Achsen, H, useSkala, W } from "./Plot.jsx";

/**
 * Winziger Ring-Datensatz, der sich **von Hand** nachrechnen lässt:
 * vier Punkte auf dem Kreis mit Radius 1 (innen, y = −1) und vier auf dem
 * Kreis mit Radius 2 (aussen, y = +1).
 */
const DATEN = [
  { id: 0, x1: 1, x2: 0, y: -1 },
  { id: 1, x1: 0, x2: 1, y: -1 },
  { id: 2, x1: -1, x2: 0, y: -1 },
  { id: 3, x1: 0, x2: -1, y: -1 },
  { id: 4, x1: 2, x2: 0, y: 1 },
  { id: 5, x1: 0, x2: 2, y: 1 },
  { id: 6, x1: -2, x2: 0, y: 1 },
  { id: 7, x1: 0, x2: -2, y: 1 },
];

const BEREICH = {
  xMin: -2.8,
  xMax: 2.8,
  yMin: -2.8,
  yMax: 2.8,
  xLabel: "Merkmal x₁",
  yLabel: "Merkmal x₂",
};

const SCHRITTE = [
  "1 · Aufgabe",
  "2 · neues Merkmal z",
  "3 · SVM im 3D-Raum",
  "4 · zurück in 2D",
  "5 · Kernel statt φ",
  "6 · dieselbe Rechnung dual",
  "7 · Vorhersage",
];

/** Entscheidungsfunktion: f(x) = 2/3 · (x₁² + x₂²) − 5/3. */
const W3 = 2 / 3;
const B = -5 / 3;
const f = (x1, x2) => W3 * (x1 * x1 + x2 * x2) + B;

/** Polynomkernel vom Grad 2. */
const K = (a, b) => (a.x1 * b.x1 + a.x2 * b.x2 + 1) ** 2;

const z = (p) => p.x1 * p.x1 + p.x2 * p.x2;

/**
 * Der Kernel-Trick als Rechnung.
 *
 * Schritt für Schritt: erst das dritte Merkmal explizit ausrechnen und dort
 * eine ganz normale lineare SVM lösen — dann dieselbe Lösung noch einmal,
 * aber nur mit Kernelwerten K(x, x′), ohne je ein φ(x) hinzuschreiben.
 */
export default function KernelRechnung() {
  const [schritt, setSchritt] = useState(0);
  const [tx, setTx] = useState(1.4);
  const [ty, setTy] = useState(0.6);
  const { px, py } = useSkala(BEREICH);

  const rGrenze = Math.sqrt(2.5); // f = 0  ⇔  x₁² + x₂² = 2.5
  const testWert = f(tx, ty);

  /** Paare für die Kernel-Tabelle in Schritt 5. */
  const paare = [
    [DATEN[0], DATEN[0]],
    [DATEN[0], DATEN[1]],
    [DATEN[0], DATEN[4]],
    [DATEN[0], DATEN[5]],
    [DATEN[4], DATEN[6]],
  ];

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>Kernel-Trick: so rechnet man es</p>
      <p className={styles.hinweis}>
        Acht Punkte: vier innen auf Radius 1 (<Tex>{"y = -1"}</Tex>), vier
        aussen auf Radius 2 (<Tex>{"y = +1"}</Tex>). Keine Gerade trennt sie.
        Klick dich durch die Schritte — am Ende steht eine Kreisgrenze, die du
        mit Papier und Bleistift nachrechnen kannst.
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
        {schritt === 6 && (
          <>
            <label className={styles.label} htmlFor="kr-tx">
              x₁
              <input
                id="kr-tx"
                className={styles.slider}
                type="range"
                min="-2.5"
                max="2.5"
                step="0.1"
                value={tx}
                onChange={(e) => setTx(Number(e.target.value))}
              />
              <span className={styles.wert}>{tx.toFixed(1)}</span>
            </label>
            <label className={styles.label} htmlFor="kr-ty">
              x₂
              <input
                id="kr-ty"
                className={styles.slider}
                type="range"
                min="-2.5"
                max="2.5"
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
          aria-label="Ring-Datensatz mit berechneter Kreisgrenze"
        >
          <title>Kernel-Rechnung: Kreisgrenze</title>
          <Achsen bereich={BEREICH} kommastellen={{ x: 0, y: 0 }} />

          {/* Rand-Kreise (dort gilt f = ±1) ab Schritt 4 */}
          {schritt >= 3 && (
            <g>
              <circle
                cx={px(0)}
                cy={py(0)}
                r={px(1) - px(0)}
                fill="none"
                stroke="var(--color-yellow)"
                strokeWidth="1.5"
                strokeDasharray="5 4"
                opacity="0.8"
              />
              <circle
                cx={px(0)}
                cy={py(0)}
                r={px(2) - px(0)}
                fill="none"
                stroke="var(--color-yellow)"
                strokeWidth="1.5"
                strokeDasharray="5 4"
                opacity="0.8"
              />
              <circle
                cx={px(0)}
                cy={py(0)}
                r={px(rGrenze) - px(0)}
                fill="none"
                stroke="var(--color-yellow)"
                strokeWidth="2.5"
              />
            </g>
          )}

          {/* Abstand vom Zentrum als Hilfslinien in Schritt 2 */}
          {schritt === 1 &&
            DATEN.map((p) => (
              <line
                key={`r${p.id}`}
                x1={px(0)}
                y1={py(0)}
                x2={px(p.x1)}
                y2={py(p.x2)}
                stroke="var(--color-orange)"
                strokeWidth="1.2"
                strokeDasharray="4 3"
              />
            ))}

          {DATEN.map((p) => (
            <g key={p.id}>
              <circle
                cx={px(p.x1)}
                cy={py(p.x2)}
                r={schritt >= 2 ? 9 : 7}
                fill={KLASSEN[p.y === 1 ? 1 : 0].farbe}
                stroke={schritt >= 2 ? "var(--color-yellow)" : "none"}
                strokeWidth="2.5"
              />
              <text
                x={px(p.x1) + 11}
                y={py(p.x2) - 9}
                fontSize="11"
                fill="var(--color-gray-light)"
              >
                {schritt === 1 ? `z = ${z(p)}` : `(${p.x1}|${p.x2})`}
              </text>
            </g>
          ))}

          {schritt === 6 && (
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
                Die innere Klasse ist vollständig von der äusseren umringt. Jede
                Gerade, die man zeichnet, hat auf beiden Seiten Punkte beider
                Klassen — eine lineare SVM scheitert hier garantiert.
              </p>
              <div className={styles.rechnung}>
                innen (y = −1): (1|0) (0|1) (−1|0) (0|−1)
                <br />
                aussen (y = +1): (2|0) (0|2) (−2|0) (0|−2)
                <br />
                <br />
                Idee: Die Daten sind nicht «linear», aber sie sind <br />
                ordentlich — der Abstand vom Zentrum entscheidet.
              </div>
            </>
          )}

          {schritt === 1 && (
            <>
              <p className={styles.note}>
                Wir erfinden ein drittes Merkmal:{" "}
                <Tex>{"z = x_1^2 + x_2^2"}</Tex>. Das ist die Abbildung{" "}
                <Tex>
                  {"\\varphi(x_1, x_2) = (x_1,\\; x_2,\\; x_1^2 + x_2^2)"}
                </Tex>
                .
              </p>
              <table className={styles.tabelle}>
                <thead>
                  <tr>
                    <th>Punkt</th>
                    <th>y</th>
                    <th>x₁² + x₂²</th>
                    <th>z</th>
                  </tr>
                </thead>
                <tbody>
                  {DATEN.map((p) => (
                    <tr key={p.id} className={p.y > 0 ? styles.zeileOk : ""}>
                      <td>{`(${p.x1}|${p.x2})`}</td>
                      <td>{p.y > 0 ? "+1" : "−1"}</td>
                      <td>{`${p.x1}² + ${p.x2}²`}</td>
                      <td>{z(p)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className={styles.note}>
                Alle inneren Punkte liegen jetzt auf der Höhe{" "}
                <strong>z = 1</strong>, alle äusseren auf <strong>z = 4</strong>
                . In dieser dritten Richtung sind die Klassen sauber getrennt.
              </p>
            </>
          )}

          {schritt === 2 && (
            <>
              <p className={styles.note}>
                Im 3D-Raum rechnen wir eine ganz normale lineare SVM. Da nur{" "}
                <em>z</em> die Klassen unterscheidet, steht{" "}
                <Tex>{"\\vec w"}</Tex> senkrecht zur Grundfläche:{" "}
                <Tex>{"\\vec w = (0,\\; 0,\\; w_3)"}</Tex>.
              </p>
              <div className={styles.rechnung}>
                Bedingungen auf dem Rand (y·f = 1):
                <br />
                innen (z = 1): w₃·1 + b = −1
                <br />
                aussen (z = 4): w₃·4 + b = +1
                <br />
                <br />
                subtrahieren: w₃·(4 − 1) = 2<br />3 w₃ = 2 → w₃ = 2/3 ≈ 0.667
                <br />
                einsetzen: b = −1 − 2/3 = −5/3 ≈ −1.667
                <br />
                <br />
                f(x) = (2/3)·(x₁² + x₂²) − 5/3
                <br />
                Rand = 2/‖w‖ = 2/(2/3) = 3 (= 4 − 1 ✓)
              </div>
              <p className={styles.note}>
                Alle acht Punkte liegen genau auf dem Rand — alle acht sind also{" "}
                <strong>Stützvektoren</strong>.
              </p>
            </>
          )}

          {schritt === 3 && (
            <>
              <p className={styles.note}>
                Jetzt setzen wir <Tex>{"z = x_1^2 + x_2^2"}</Tex> wieder ein.
                Die Trennebene wird zur <strong>Kreisgrenze</strong>:
              </p>
              <div className={styles.rechnung}>
                f(x) = 0
                <br />
                (2/3)·(x₁² + x₂²) = 5/3
                <br />
                x₁² + x₂² = 2.5
                <br />r = √2.5 ≈ {rGrenze.toFixed(3)}
                <br />
                <br />
                Die beiden gestrichelten Kreise (r = 1 und r = 2)
                <br />
                sind die Ränder des Korridors.
              </div>
              <p className={styles.note}>
                Eine <em>gerade</em> Grenze im 3D-Raum ist in den ursprünglichen
                zwei Merkmalen eine <em>krumme</em> Grenze. Das ist der ganze
                Zauber.
              </p>
            </>
          )}

          {schritt === 4 && (
            <>
              <p className={styles.note}>
                Bis hierher haben wir <Tex>{"\\varphi"}</Tex> von Hand
                ausgerechnet. Der Kernel-Trick spart das: In der SVM-Rechnung
                kommen die Punkte <strong>nur als Skalarprodukte</strong> vor.
                Man ersetzt sie durch eine Kernelfunktion, hier den
                Polynomkernel vom Grad 2:
              </p>
              <div className={styles.rechnung}>
                K(x, x′) = (x·x′ + 1)² = (x₁x′₁ + x₂x′₂ + 1)²
              </div>
              <table className={styles.tabelle}>
                <thead>
                  <tr>
                    <th>x</th>
                    <th>x′</th>
                    <th>x·x′</th>
                    <th>K(x, x′)</th>
                  </tr>
                </thead>
                <tbody>
                  {paare.map(([a, b]) => (
                    <tr key={`${a.id}-${b.id}`}>
                      <td>{`(${a.x1}|${a.x2})`}</td>
                      <td>{`(${b.x1}|${b.x2})`}</td>
                      <td>{a.x1 * b.x1 + a.x2 * b.x2}</td>
                      <td>{K(a, b)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className={styles.note}>
                Ausmultipliziert ist{" "}
                <Tex>
                  {
                    "(x\\cdot x' + 1)^2 = 1 + 2x_1x_1' + 2x_2x_2' + (x_1x_1')^2 + 2x_1x_1'x_2x_2' + (x_2x_2')^2"
                  }
                </Tex>{" "}
                — darin stecken die quadratischen Terme{" "}
                <Tex>{"x_1^2, x_1x_2, x_2^2"}</Tex>. Der Kernel rechnet also
                heimlich in einem 6-dimensionalen Raum, kostet aber nur eine
                Multiplikation und ein Quadrat.
              </p>
            </>
          )}

          {schritt === 5 && (
            <>
              <p className={styles.note}>
                In der dualen Form schreibt man die Entscheidung nur mit
                Kernelwerten:{" "}
                <Tex>
                  {"f(x) = \\sum_i \\alpha_i y_i\\, K(\\vec x_i, \\vec x) + b"}
                </Tex>
                . Wegen der Symmetrie (alle acht Punkte liegen gleichwertig) ist
                jedes <Tex>{"\\alpha_i"}</Tex> gleich gross: <Tex>\alpha</Tex>.
              </p>
              <div className={styles.rechnung}>
                Abkürzung s = x₁² + x₂²
                <br />
                <br />
                Summe über die 4 inneren Punkte:
                <br />
                (x₁+1)² + (1−x₁)² + (x₂+1)² + (1−x₂)² = 2s + 4<br />
                Summe über die 4 äusseren Punkte:
                <br />
                (2x₁+1)² + (1−2x₁)² + (2x₂+1)² + (1−2x₂)² = 8s + 4<br />
                <br />
                f(x) = α·[(8s + 4) − (2s + 4)] + b = 6α·s + b<br />
                <br />
                innen s = 1: 6α + b = −1
                <br />
                aussen s = 4: 24α + b = +1
                <br />→ 18α = 2 → α = 1/9 ≈ 0.111, b = −5/3
                <br />
                <br />
                f(x) = (6/9)·s − 5/3 = (2/3)·s − 5/3 ✓
              </div>
              <p className={styles.note}>
                <strong>Dasselbe Ergebnis wie in Schritt 3</strong> — aber ohne
                dass wir je ein <Tex>{"\\varphi(x)"}</Tex> hingeschrieben haben.
                Genau das ist der Kernel-Trick. Bei echten Daten bestimmt ein
                Optimierer die <Tex>{"\\alpha_i"}</Tex>; sie sind nur für die
                Stützvektoren ungleich 0.
              </p>
            </>
          )}

          {schritt === 6 && (
            <>
              <p className={styles.note}>
                Ein neuer Punkt wird eingesetzt. Vorzeichen = Klasse, Betrag =
                Sicherheit.
              </p>
              <div className={styles.rechnung}>
                x = ({tx.toFixed(1)} | {ty.toFixed(1)})
                <br />s = {tx.toFixed(1)}² + {ty.toFixed(1)}² ={" "}
                {(tx * tx + ty * ty).toFixed(2)}
                <br />
                f(x) = (2/3)·{(tx * tx + ty * ty).toFixed(2)} − 1.667 ={" "}
                {testWert.toFixed(2)}
                <br />
                <br />
                Vorhersage: {testWert >= 0 ? "+1 (aussen)" : "−1 (innen)"}
                <br />
                {Math.abs(testWert) < 1
                  ? "|f| < 1 → im Korridor, unsicher"
                  : "|f| ≥ 1 → ausserhalb des Korridors, sicher"}
                <br />
                Abstand zur Kreisgrenze (in s):{" "}
                {Math.abs(tx * tx + ty * ty - 2.5).toFixed(2)}
              </div>
              <p className={styles.note}>
                Mit dem Kernel geschrieben wäre dieselbe Vorhersage:{" "}
                <Tex>
                  {
                    "f(x) = \\tfrac{1}{9}\\sum_i y_i (\\vec x_i \\cdot \\vec x + 1)^2 - \\tfrac{5}{3}"
                  }
                </Tex>{" "}
                — acht Kernelwerte ausrechnen, mit <Tex>{"y_i"}</Tex>{" "}
                multiplizieren, addieren. Kein <Tex>{"\\varphi"}</Tex> nötig,
                kein 3D-Raum, dasselbe Resultat.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
