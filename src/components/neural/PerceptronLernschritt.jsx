import { Math as Tex } from "@components/Katex.jsx";
import { useMemo, useState } from "react";
import styles from "./neural.module.css";

const START = { w1: 0.2, w2: -0.3, b: 0.1 };

/** Auswählbare Trainingsbeispiele (Länge / Helligkeit, normiert). */
const BEISPIELE = [
  { name: "A", x1: 2, x2: 1, t: 1 },
  { name: "B", x1: -1, x2: 2, t: 1 },
  { name: "C", x1: -2, x2: -1, t: 0 },
  { name: "D", x1: 1, x2: 3, t: 0 },
  { name: "E", x1: 3, x2: -2, t: 1 },
];

/** Deutsche Zahlendarstellung, höchstens zwei Nachkommastellen. */
const z2 = (v) =>
  Number(v.toFixed(2)).toString().replace(".", "{,}").replace("-", "-");

/** Dasselbe für Fliesstext (echtes Komma statt KaTeX-Komma). */
const t2 = (v) => Number(v.toFixed(2)).toString().replace(".", ",");

/** Negative Werte in Klammern, damit «+ (-0,3)» lesbar bleibt. */
const kl = (v) => (v < 0 ? `(${z2(v)})` : z2(v));

const KARTEN = [
  { nr: 1, titel: "Beispiel wählen", kurz: "Welcher Punkt kommt dran?" },
  { nr: 2, titel: "Vorwärts rechnen", kurz: "z aus Gewichten und Eingaben" },
  { nr: 3, titel: "Antwort & Vergleich", kurz: "ŷ bestimmen, y − ŷ messen" },
  { nr: 4, titel: "Korrigieren", kurz: "w₁, w₂, b anpassen" },
  { nr: 5, titel: "Probe", kurz: "Stimmt es jetzt?" },
];

/**
 * Ein Perzeptron-Lernschritt, in Karten zerlegt.
 *
 * Oben der Ablauf als Kartenkette, darunter wird Karte für Karte
 * aufgedeckt. Das Trainingsbeispiel ist frei wählbar; die Korrektur
 * wird jeweils daraus berechnet. Übernommene Schritte verändern die
 * Gewichte, so dass man mehrere Beispiele hintereinander rechnen kann.
 */
export default function PerceptronLernschritt({
  title = "Ein Lernschritt von Hand",
}) {
  const [gewichte, setGewichte] = useState(START);
  const [lr, setLr] = useState(0.5);
  const [iBsp, setIBsp] = useState(0);
  const [karte, setKarte] = useState(1);
  const [protokoll, setProtokoll] = useState([]);

  const { w1, w2, b } = gewichte;
  const p = BEISPIELE[iBsp];

  const r = useMemo(() => {
    const z = w1 * p.x1 + w2 * p.x2 + b;
    const y = z >= 0 ? 1 : 0;
    const fehler = p.t - y;
    const n1 = w1 + lr * fehler * p.x1;
    const n2 = w2 + lr * fehler * p.x2;
    const nb = b + lr * fehler;
    const zNeu = n1 * p.x1 + n2 * p.x2 + nb;
    return { z, y, fehler, n1, n2, nb, zNeu, yNeu: zNeu >= 0 ? 1 : 0 };
  }, [w1, w2, b, lr, p]);

  const ohneFehler = r.fehler === 0;
  /** Bei 0 Fehler ist der Schritt schon nach Karte 3 zu Ende. */
  const letzteKarte = ohneFehler ? 3 : 5;
  const fertig = karte >= letzteKarte;

  const waehle = (k) => {
    setIBsp(k);
    setKarte(1);
  };

  const uebernehmen = () => {
    setProtokoll((v) => [
      ...v,
      {
        nr: v.length + 1,
        name: p.name,
        z: r.z,
        y: r.y,
        fehler: r.fehler,
        w1: r.n1,
        w2: r.n2,
        b: r.nb,
      },
    ]);
    setGewichte({ w1: r.n1, w2: r.n2, b: r.nb });
    setKarte(1);
  };

  const zuruecksetzen = () => {
    setGewichte(START);
    setProtokoll([]);
    setKarte(1);
  };

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>{title}</p>
      <p className={styles.hinweis}>
        Ein Lernschritt besteht immer aus denselben Karten. Rechnen Sie mit,
        decken Sie die nächste Karte auf — und übernehmen Sie am Ende das
        Ergebnis, um das nächste Beispiel zu rechnen.
      </p>

      {/* ── Ablauf als Kartenkette ───────────────────────────── */}
      <div className={styles.ablauf}>
        {KARTEN.map((k, i) => {
          const erledigt = k.nr < karte || (k.nr <= letzteKarte && fertig);
          const uebersprungen = ohneFehler && k.nr > 3;
          return (
            <div className={styles.ablaufGlied} key={k.nr}>
              {i > 0 && <span className={styles.pfeil}>→</span>}
              <div
                className={[
                  styles.ablaufKarte,
                  k.nr === karte && !uebersprungen ? styles.ablaufAktiv : "",
                  erledigt && !uebersprungen ? styles.ablaufFertig : "",
                  uebersprungen ? styles.ablaufAus : "",
                ]
                  .join(" ")
                  .trim()}
              >
                <span className={styles.ablaufNr}>
                  {erledigt && !uebersprungen ? "✓" : k.nr}
                </span>
                <span>{k.titel}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Zustandskarte ────────────────────────────────────── */}
      <div className={styles.karten}>
        <div className={`${styles.karte} ${styles.karteZustand}`}>
          <p className={styles.karteKopf}>Aktueller Zustand</p>
          <div className={styles.werteReihe}>
            <span>
              <Tex>{`w_1 = ${z2(w1)}`}</Tex>
            </span>
            <span>
              <Tex>{`w_2 = ${z2(w2)}`}</Tex>
            </span>
            <span>
              <Tex>{`b = ${z2(b)}`}</Tex>
            </span>
            <span>
              <Tex>{`\\eta = ${z2(lr)}`}</Tex>
            </span>
          </div>
          <div className={styles.controls}>
            <label className={styles.label}>
              Lernrate
              <input
                className={styles.slider}
                type="range"
                min="0.1"
                max="1"
                step="0.1"
                value={lr}
                onChange={(e) => {
                  setLr(Number(e.target.value));
                  setKarte(1);
                }}
              />
              <span className={styles.wert}>{t2(lr)}</span>
            </label>
            <button
              type="button"
              className={styles.button}
              onClick={zuruecksetzen}
            >
              Zurücksetzen
            </button>
          </div>
        </div>

        {/* ── Karte 1: Beispiel wählen ───────────────────────── */}
        <div className={`${styles.karte} ${styles.karteAktiv}`}>
          <p className={styles.karteKopf}>
            <span className={styles.karteNr}>1</span> Beispiel wählen
          </p>
          <div className={styles.controls}>
            {BEISPIELE.map((d, k) => (
              <button
                key={d.name}
                type="button"
                className={`${styles.button} ${
                  iBsp === k ? styles.buttonActive : ""
                }`}
                onClick={() => waehle(k)}
              >
                {d.name}: ({d.x1}; {d.x2}) → y = {d.t}
              </button>
            ))}
          </div>
          <p className={styles.karteText}>
            Gewählt: <strong>{p.name}</strong> mit{" "}
            <Tex>{`(x_1; x_2) = (${z2(p.x1)};\\,${z2(p.x2)})`}</Tex> und{" "}
            <Tex>{`y = ${p.t}`}</Tex>.
          </p>
        </div>

        {/* ── Karte 2: Vorwärts ──────────────────────────────── */}
        {karte >= 2 && (
          <div className={`${styles.karte} ${styles.karteFertig}`}>
            <p className={styles.karteKopf}>
              <span className={styles.karteNr}>2</span> Vorwärts rechnen
            </p>
            <div className={styles.karteFormel}>
              <Tex>
                {`z = ${kl(w1)}\\cdot ${kl(p.x1)} + ${kl(w2)}\\cdot ${kl(
                  p.x2,
                )} + ${kl(b)} = ${z2(r.z)}`}
              </Tex>
            </div>
            <p className={styles.karteText}>
              Gewichte mal Eingaben, Bias dazu — mehr passiert hier nicht.
            </p>
          </div>
        )}

        {/* ── Karte 3: Antwort & Vergleich ───────────────────── */}
        {karte >= 3 && (
          <div
            className={`${styles.karte} ${
              ohneFehler ? styles.karteOk : styles.karteFalsch
            }`}
          >
            <p className={styles.karteKopf}>
              <span className={styles.karteNr}>3</span> Antwort & Vergleich
            </p>
            <div className={styles.karteFormel}>
              <Tex>
                {`\\hat{y} = ${r.y} \\quad (\\text{denn } z ${
                  r.z >= 0 ? "\\ge" : "<"
                } 0) \\qquad y - \\hat{y} = ${p.t} - ${r.y} = ${
                  r.fehler > 0 ? "+" : ""
                }${r.fehler}`}
              </Tex>
            </div>
            <p className={styles.karteText}>
              {ohneFehler ? (
                <>
                  <strong className={styles.ok}>Schritt abgeschlossen.</strong>{" "}
                  Alle Korrekturen würden mit 0 multipliziert — die Gewichte
                  bleiben, wie sie sind.
                </>
              ) : (
                <>
                  <strong className={styles.warn}>Fehler.</strong> Der Punkt
                  liegt auf der falschen Seite der Linie, es wird korrigiert
                  {r.fehler > 0
                    ? " (zu tief geschätzt)."
                    : " (zu hoch geschätzt)."}
                </>
              )}
            </p>
          </div>
        )}

        {/* ── Karte 4: Korrektur ─────────────────────────────── */}
        {karte >= 4 && !ohneFehler && (
          <div className={`${styles.karte} ${styles.karteFertig}`}>
            <p className={styles.karteKopf}>
              <span className={styles.karteNr}>4</span> Korrigieren — drei
              Additionen
            </p>
            <div className={styles.karteFormel}>
              <Tex>
                {`\\begin{aligned}
                  w_1 &\\leftarrow ${kl(w1)} + ${z2(lr)}\\cdot ${kl(
                    r.fehler,
                  )}\\cdot ${kl(p.x1)} = ${z2(r.n1)} \\\\
                  w_2 &\\leftarrow ${kl(w2)} + ${z2(lr)}\\cdot ${kl(
                    r.fehler,
                  )}\\cdot ${kl(p.x2)} = ${z2(r.n2)} \\\\
                  b\\;\\; &\\leftarrow ${kl(b)} + ${z2(lr)}\\cdot ${kl(
                    r.fehler,
                  )} = ${z2(r.nb)}
                \\end{aligned}`}
              </Tex>
            </div>
            <p className={styles.karteText}>
              Beim Bias fehlt das <Tex>x</Tex>, weil er zu einer gedachten
              Eingabe 1 gehört.
            </p>
          </div>
        )}

        {/* ── Karte 5: Probe ─────────────────────────────────── */}
        {karte >= 5 && !ohneFehler && (
          <div
            className={`${styles.karte} ${
              r.yNeu === p.t ? styles.karteOk : styles.karteFalsch
            }`}
          >
            <p className={styles.karteKopf}>
              <span className={styles.karteNr}>5</span> Probe
            </p>
            <div className={styles.karteFormel}>
              <Tex>
                {`z_{\\text{neu}} = ${kl(r.n1)}\\cdot ${kl(p.x1)} + ${kl(
                  r.n2,
                )}\\cdot ${kl(p.x2)} + ${kl(r.nb)} = ${z2(
                  r.zNeu,
                )} \\;\\Rightarrow\\; \\hat{y} = ${r.yNeu}`}
              </Tex>
            </div>
            <p className={styles.karteText}>
              {r.yNeu === p.t ? (
                <>
                  <strong className={styles.ok}>Schritt abgeschlossen.</strong>{" "}
                  Das Beispiel, an dem das Neuron gescheitert ist, stimmt jetzt.
                </>
              ) : (
                <>
                  <strong className={styles.warn}>Noch nicht richtig.</strong>{" "}
                  Die Lernrate war zu klein — ein weiterer Schritt am selben
                  Beispiel hilft.
                </>
              )}
            </p>
          </div>
        )}
      </div>

      {/* ── Steuerung ────────────────────────────────────────── */}
      <div className={styles.controls}>
        <button
          type="button"
          className={styles.button}
          onClick={() => setKarte((k) => Math.min(k + 1, letzteKarte))}
          disabled={fertig}
        >
          Nächste Karte aufdecken
        </button>
        <button
          type="button"
          className={`${styles.button} ${fertig ? styles.buttonActive : ""}`}
          onClick={uebernehmen}
          disabled={!fertig}
        >
          {ohneFehler
            ? "Ohne Änderung weiter"
            : "Gewichte übernehmen & nächstes Beispiel"}
        </button>
      </div>

      {/* ── Protokoll ────────────────────────────────────────── */}
      {protokoll.length > 0 && (
        <table className={styles.tabelle}>
          <thead>
            <tr>
              <th>Schritt</th>
              <th>Beispiel</th>
              <th>
                <Tex>z</Tex>
              </th>
              <th>
                <Tex>{"\\hat{y}"}</Tex>
              </th>
              <th>
                <Tex>{"y-\\hat{y}"}</Tex>
              </th>
              <th>
                <Tex>{"w_1"}</Tex>
              </th>
              <th>
                <Tex>{"w_2"}</Tex>
              </th>
              <th>
                <Tex>b</Tex>
              </th>
            </tr>
          </thead>
          <tbody>
            {protokoll.map((s) => (
              <tr
                key={s.nr}
                className={s.fehler === 0 ? styles.zeileOk : styles.zeileFalsch}
              >
                <td>{s.nr}</td>
                <td>{s.name}</td>
                <td>{t2(s.z)}</td>
                <td>{s.y}</td>
                <td>{s.fehler}</td>
                <td>{t2(s.w1)}</td>
                <td>{t2(s.w2)}</td>
                <td>{t2(s.b)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <p className={styles.note}>
        Tipp: Rechnen Sie zuerst Beispiel <strong>A</strong> (nichts ändert
        sich) und danach <strong>B</strong> (volle Korrektur). So sieht man
        beide Fälle direkt hintereinander.
      </p>
    </div>
  );
}
