import { Math as Tex } from "@components/Katex.jsx";
import { useCallback, useEffect, useState } from "react";
import { Achsen, PLOT, zuPx, zuPy } from "./FishScatter.jsx";
import {
  ARTEN,
  BEREICH,
  erzeugeFische,
  fischPfad,
  schwanzPfad,
} from "./fish.js";
import styles from "./neural.module.css";

const { W, H } = PLOT;

/** Startgewichte: eine bewusst schlechte Linie (für beide Modi passend). */
const START = {
  normiert: { w1: -0.9, w2: 0.6, b: 0.2 },
  roh: { w1: 0.02, w2: 0.6, b: -1.0 },
};

const sigmoid = (z) => 1 / (1 + Math.exp(-z));

/**
 * Normierung: beide Merkmale auf den Bereich 0…1 bringen.
 * Länge 15…65 cm → 0…1, Helligkeit ist bereits 0…1.
 */
export function normiereLaenge(laenge) {
  const { laengeMin: lo, laengeMax: hi } = BEREICH;
  return (laenge - lo) / (hi - lo);
}

/** Die beiden Eingangszahlen des Neurons — mit oder ohne Normierung. */
const merkmale = (f, normiert) => ({
  x1: normiert ? normiereLaenge(f.laenge) : f.laenge,
  x2: f.helligkeit,
});

/** Vorwärtsrechnung für einen Fisch. */
function vorwaerts(g, f, normiert) {
  const { x1, x2 } = merkmale(f, normiert);
  const z = g.w1 * x1 + g.w2 * x2 + g.b;
  const a = sigmoid(z);
  const t = f.art;
  return { x1, x2, z, a, t, L: (a - t) ** 2, delta: 2 * (a - t) * a * (1 - a) };
}

/** Mittlerer Fehler und Anzahl falsch einsortierter Fische. */
function bilanz(g, fische, normiert) {
  let summe = 0;
  let falsch = 0;
  for (const f of fische) {
    const r = vorwaerts(g, f, normiert);
    summe += r.L;
    if ((r.a >= 0.5 ? 1 : 0) !== r.t) falsch++;
  }
  return { loss: summe / fische.length, falsch };
}

/** Punkte der Trennlinie a = 0,5, also z = 0, im Diagramm. */
function trennlinie(g, normiert) {
  const { laengeMin: lo, laengeMax: hi } = BEREICH;
  // z = w1*x1(L) + w2*h + b = 0  →  h = -(b + w1*x1(L)) / w2
  if (Math.abs(g.w2) < 1e-9) return null;
  const x1 = (l) => (normiert ? normiereLaenge(l) : l);
  return [
    [lo, -(g.b + g.w1 * x1(lo)) / g.w2],
    [hi, -(g.b + g.w1 * x1(hi)) / g.w2],
  ];
}

function Linie({
  gewichte,
  normiert,
  farbe,
  gestrichelt = false,
  breite = 2.5,
}) {
  const l = trennlinie(gewichte, normiert);
  if (!l) return null;
  return (
    <line
      x1={zuPx(l[0][0])}
      y1={zuPy(l[0][1])}
      x2={zuPx(l[1][0])}
      y2={zuPy(l[1][1])}
      stroke={farbe}
      strokeWidth={breite}
      strokeDasharray={gestrichelt ? "6 5" : undefined}
      opacity={gestrichelt ? 0.55 : 1}
    />
  );
}

/**
 * Gradientenabstieg Fisch für Fisch.
 *
 * Immer dasselbe Spiel in zwei Klicks: erst sehen, wie der aktuelle Fisch
 * eingeordnet wird (vorwärts), dann die Gewichte genau an diesem Fisch
 * anpassen (bergab). So läuft man durch den ganzen Datensatz.
 */
export default function FishGradientSchritte({
  title = "Gradientenabstieg — Fisch für Fisch",
}) {
  const [fische] = useState(() => erzeugeFische(24, 11));
  const [normiert, setNormiert] = useState(true);
  const [gewichte, setGewichte] = useState(START.normiert);
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState("pruefen"); // pruefen | angepasst
  const [epoche, setEpoche] = useState(1);
  const [lr, setLr] = useState(3);
  const [laeuft, setLaeuft] = useState(false);
  const [vorher, setVorher] = useState(null);
  const [verlauf, setVerlauf] = useState(() => []);

  const fisch = fische[idx];
  const r = vorwaerts(gewichte, fisch, normiert);
  const { loss, falsch } = bilanz(gewichte, fische, normiert);

  const weiter = useCallback(() => {
    if (phase === "pruefen") {
      setGewichte((g) => {
        const res = vorwaerts(g, fisch, normiert);
        const neu = {
          w1: g.w1 - lr * res.delta * res.x1,
          w2: g.w2 - lr * res.delta * res.x2,
          b: g.b - lr * res.delta,
        };
        setVorher({ g, res, neu });
        setVerlauf((v) => [
          ...v.slice(-80),
          bilanz(neu, fische, normiert).loss,
        ]);
        return neu;
      });
      setPhase("angepasst");
    } else {
      setPhase("pruefen");
      setIdx((i) => {
        const n = (i + 1) % fische.length;
        if (n === 0) setEpoche((e) => e + 1);
        return n;
      });
    }
  }, [phase, fisch, lr, fische, normiert]);

  const zuruecksetzen = (modus = normiert) => {
    setLaeuft(false);
    setNormiert(modus);
    setGewichte(modus ? START.normiert : START.roh);
    setIdx(0);
    setPhase("pruefen");
    setEpoche(1);
    setVorher(null);
    setVerlauf([]);
  };

  useEffect(() => {
    if (!laeuft) return undefined;
    const id = setInterval(weiter, 420);
    return () => clearInterval(id);
  }, [laeuft, weiter]);

  const zeigeAnpassung = phase === "angepasst" && vorher;
  // Was im Diagramm steht: vor der Anpassung die aktuelle Linie,
  // nach der Anpassung zusätzlich die alte Linie gestrichelt.
  const alteLinie = zeigeAnpassung ? vorher.g : null;
  const anzeige = zeigeAnpassung ? vorher.res : r;
  const aNachher = vorwaerts(gewichte, fisch, normiert).a;

  const sparkW = 240;
  const sparkH = 64;
  const maxLoss = Math.max(0.3, ...verlauf);
  const spark = verlauf
    .map((l, i) => {
      const x = (i / Math.max(verlauf.length - 1, 1)) * sparkW;
      const y = sparkH - (l / maxLoss) * (sparkH - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        Ein Fisch nach dem anderen: Zuerst rechnet das Neuron für den{" "}
        <strong>gelb markierten</strong> Fisch seine Schätzung{" "}
        <Tex>{"\\hat{y}"}</Tex> aus und vergleicht sie mit der richtigen Antwort{" "}
        <Tex>y</Tex>. Danach werden die drei Gewichte{" "}
        <em>genau an diesem Fisch</em> ein Stück bergab korrigiert — die
        Trennlinie kippt sichtbar. Dann kommt der nächste Fisch, bis der ganze
        Datensatz durch ist (= eine Epoche).
      </p>
      <p className={styles.hinweis}>
        <strong>Vorher wird normiert:</strong> Die Länge 15…65 cm wird auf 0…1
        umgerechnet, damit sie in derselben Grössenordnung liegt wie die
        Helligkeit. Schalte testweise auf «Rohwerte in cm» — dann ist{" "}
        <Tex>{"x_1"}</Tex> rund 50-mal grösser als <Tex>{"x_2"}</Tex>, der
        Schritt für <Tex>{"w_1"}</Tex> entsprechend 50-mal grösser, und das
        Lernen entgleist.
      </p>

      <div className={styles.phasen}>
        <span
          className={`${styles.phase} ${phase === "pruefen" ? styles.phaseAktiv : ""}`}
        >
          1 · Fisch einordnen
        </span>
        <span
          className={`${styles.phase} ${phase === "angepasst" ? styles.phaseAktiv : ""}`}
        >
          2 · Gewichte anpassen
        </span>
        <span className={styles.phase}>
          Fisch {idx + 1} / {fische.length} · Epoche {epoche}
        </span>
      </div>

      <div className={styles.controls}>
        <button type="button" className={styles.button} onClick={weiter}>
          {phase === "pruefen" ? "anpassen" : "nächster Fisch"}
        </button>
        <button
          type="button"
          className={`${styles.button} ${laeuft ? styles.buttonActive : ""}`}
          onClick={() => setLaeuft((v) => !v)}
        >
          {laeuft ? "Stopp" : "automatisch durchlaufen"}
        </button>
        <button
          type="button"
          className={styles.button}
          onClick={() => zuruecksetzen()}
        >
          Zurücksetzen
        </button>
        <button
          type="button"
          className={`${styles.button} ${normiert ? styles.buttonActive : ""}`}
          onClick={() => zuruecksetzen(true)}
        >
          normiert (0…1)
        </button>
        <button
          type="button"
          className={`${styles.button} ${normiert ? "" : styles.buttonActive}`}
          onClick={() => zuruecksetzen(false)}
        >
          Rohwerte (cm)
        </button>
        <label className={styles.label}>
          Lernrate <Tex>{"\\eta"}</Tex>
          <input
            className={styles.slider}
            type="range"
            min="0.2"
            max="12"
            step="0.2"
            value={lr}
            onChange={(e) => setLr(Number(e.target.value))}
          />
          <span className={styles.wert}>{lr.toFixed(1)}</span>
        </label>
      </div>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Trennlinie, die Fisch für Fisch angepasst wird"
        >
          <title>Gradientenabstieg im Merkmalsraum</title>
          <Achsen />

          {alteLinie && (
            <Linie
              gewichte={alteLinie}
              normiert={normiert}
              farbe="var(--color-gray-light)"
              gestrichelt
              breite={2}
            />
          )}
          <Linie
            gewichte={gewichte}
            normiert={normiert}
            farbe="var(--color-yellow)"
          />

          {fische.map((f, i) => {
            const res = vorwaerts(gewichte, f, normiert);
            const richtig = (res.a >= 0.5 ? 1 : 0) === f.art;
            const aktuell = i === idx;
            return (
              <g
                key={f.id}
                transform={`translate(${zuPx(f.laenge)} ${zuPy(f.helligkeit)})`}
                opacity={aktuell ? 1 : 0.75}
              >
                {aktuell && (
                  <circle
                    r="15"
                    fill="none"
                    stroke="var(--color-yellow)"
                    strokeWidth="2.5"
                  />
                )}
                <path
                  d={schwanzPfad(aktuell ? 20 : 15)}
                  fill={ARTEN[f.art].farbe}
                />
                <path
                  d={fischPfad(aktuell ? 20 : 15)}
                  fill={ARTEN[f.art].farbe}
                  stroke={richtig ? "none" : "var(--color-red)"}
                  strokeWidth="2"
                />
              </g>
            );
          })}
        </svg>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>aktueller Fisch</span>
            <span className={styles.statValue}>
              {fisch.laenge.toFixed(1)} cm · {fisch.helligkeit.toFixed(2)}
            </span>
          </div>
          <div className={styles.statRow}>
            <span>Eingaben x₁ / x₂</span>
            <span className={styles.statValue}>
              {r.x1.toFixed(2)} / {r.x2.toFixed(2)}{" "}
              <span className={normiert ? styles.ok : styles.warn}>
                {normiert ? "(normiert)" : "(roh)"}
              </span>
            </span>
          </div>
          <div className={styles.statRow}>
            <span>richtige Antwort y</span>
            <span
              className={styles.statValue}
              style={{ color: ARTEN[fisch.art].farbe }}
            >
              {fisch.art} ({ARTEN[fisch.art].name})
            </span>
          </div>
          <div className={styles.statRow}>
            <span>Fehler im Datensatz</span>
            <span className={styles.statValue}>
              {falsch} / {fische.length}
            </span>
          </div>
          <div className={styles.statRow}>
            <span>Gesamt-Loss</span>
            <span className={styles.statValue}>{loss.toFixed(4)}</span>
          </div>

          <div className={styles.rechnung}>
            <strong>0 · normieren</strong>
            <br />
            {normiert ? (
              <>
                x₁ = ({fisch.laenge.toFixed(1)} − 15) / 50 ={" "}
                {normiereLaenge(fisch.laenge).toFixed(2)}
                <br />
                x₂ = {fisch.helligkeit.toFixed(2)} (schon 0…1)
              </>
            ) : (
              <span className={styles.warn}>
                keine Normierung: x₁ = {fisch.laenge.toFixed(1)}, x₂ ={" "}
                {fisch.helligkeit.toFixed(2)}
              </span>
            )}
          </div>

          <div className={styles.rechnung}>
            <strong>1 · vorwärts</strong>
            <br />z = {anzeige.x1.toFixed(2)}·w₁ + {anzeige.x2.toFixed(2)}·w₂ +
            b = {anzeige.z.toFixed(3)}
            <br />ŷ = σ(z) = {anzeige.a.toFixed(3)} &nbsp;→&nbsp; Tipp:{" "}
            <span
              className={
                (anzeige.a >= 0.5 ? 1 : 0) === anzeige.t
                  ? styles.ok
                  : styles.warn
              }
            >
              {ARTEN[anzeige.a >= 0.5 ? 1 : 0].name}
            </span>
            <br />L = (ŷ − y)² = {anzeige.L.toFixed(4)}
          </div>

          <div className={styles.rechnung}>
            <strong>2 · bergab</strong>
            {zeigeAnpassung ? (
              <>
                <br />δ = 2(ŷ−y)·ŷ(1−ŷ) = {vorher.res.delta.toFixed(4)}
                <br />
                w₁: {vorher.g.w1.toFixed(3)} − {lr.toFixed(1)}·δ·
                {vorher.res.x1.toFixed(2)} = {gewichte.w1.toFixed(3)}
                <br />
                w₂: {vorher.g.w2.toFixed(3)} − {lr.toFixed(1)}·δ·
                {vorher.res.x2.toFixed(2)} = {gewichte.w2.toFixed(3)}
                <br />
                b:&nbsp; {vorher.g.b.toFixed(3)} − {lr.toFixed(1)}·δ ={" "}
                {gewichte.b.toFixed(3)}
                <br />
                neue Schätzung für diesen Fisch: ŷ = {aNachher.toFixed(3)}{" "}
                <span className={styles.ok}>
                  (vorher {vorher.res.a.toFixed(3)})
                </span>
              </>
            ) : (
              <>
                <br />δ = 2(ŷ−y)·ŷ(1−ŷ) = {r.delta.toFixed(4)}
                <br />
                noch nicht angewendet — klick auf «anpassen».
              </>
            )}
          </div>

          <div className={styles.formel}>
            <Tex>
              {
                "w_i \\leftarrow w_i - \\eta\\,\\delta\\,x_i \\qquad b \\leftarrow b - \\eta\\,\\delta"
              }
            </Tex>
          </div>

          {verlauf.length > 1 && (
            <svg
              className={styles.canvas}
              viewBox={`0 0 ${sparkW} ${sparkH}`}
              role="img"
              aria-label="Verlauf des Gesamtfehlers"
            >
              <title>Gesamt-Loss über die Anpassungsschritte</title>
              <polyline
                points={spark}
                fill="none"
                stroke="var(--color-aqua)"
                strokeWidth="2"
              />
            </svg>
          )}

          <p className={styles.note}>
            Jeder Schritt schaut nur auf <em>einen</em> Fisch — die Linie zuckt
            deshalb hin und her, der Gesamtfehler sinkt aber über viele Schritte
            trotzdem. Das ist der Unterschied zur Perzeptron-Regel: Dort wurde
            nur bei einem Fehler korrigiert und immer gleich stark. Hier zählt
            die <em>Sicherheit</em>: Ein Fisch knapp neben der Linie (
            <Tex>{"\\hat{y} \\approx 0{,}5"}</Tex>) zieht kräftig, ein weit
            entfernter richtig eingeordneter Fisch (
            <Tex>{"\\hat{y} \\approx y"}</Tex>) fast gar nicht, weil dann{" "}
            <Tex>{"\\delta \\approx 0"}</Tex> ist. Dreh die Lernrate hoch: zu
            grosse Schritte reissen die Linie bei jedem Fisch komplett herum.
          </p>
          <p className={styles.note}>
            Und darum die Normierung: Im Update steckt <Tex>{"x_i"}</Tex> als
            Faktor. Mit Rohwerten ist <Tex>{"x_1 \\approx 40"}</Tex> gegen{" "}
            <Tex>{"x_2 \\approx 0{,}5"}</Tex> — <Tex>{"w_1"}</Tex> macht pro
            Schritt rund 80-mal grössere Sprünge als <Tex>{"w_2"}</Tex>.{" "}
            <Tex>z</Tex> wird riesig, <Tex>{"\\sigma"}</Tex> läuft in die
            Sättigung (<Tex>{"\\hat{y} = 0"}</Tex> oder{" "}
            <Tex>{"\\hat{y} = 1"}</Tex>), damit wird{" "}
            <Tex>{"\\delta \\approx 0"}</Tex> — und das Lernen steht still. Eine
            Lernrate, die für <Tex>{"w_2"}</Tex> passt, ist für{" "}
            <Tex>{"w_1"}</Tex> viel zu gross. Gleich grosse Merkmale → gleich
            grosse Schritte.
          </p>
        </div>
      </div>
    </div>
  );
}
