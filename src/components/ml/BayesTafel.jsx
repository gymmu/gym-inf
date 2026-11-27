import { Math as Tex } from "@components/Katex.jsx";
import { useState } from "react";
import styles from "../neural/neural.module.css";
import { KLASSEN } from "./data.js";

const W = 460;
const H = 392;
const SPALTEN = 10;
const ZEILEN = 10;
const ZELLE_X = 40;
const ZELLE_Y = 33;
const START_X = 34;
const START_Y = 34;

/** Ein kleiner Fisch als Symbol — 100 davon ergeben den Fang. */
function Fisch({ cx, cy, farbe, lang }) {
  return (
    <g opacity={lang ? 1 : 0.28}>
      <ellipse
        cx={cx}
        cy={cy}
        rx={lang ? 10 : 8}
        ry={lang ? 6 : 5}
        fill={farbe}
        stroke={lang ? "var(--color-yellow)" : "none"}
        strokeWidth="1.5"
      />
      <polygon
        points={`${cx + (lang ? 8 : 6)},${cy} ${cx + (lang ? 16 : 13)},${cy - 5} ${cx + (lang ? 16 : 13)},${cy + 5}`}
        fill={farbe}
        opacity="0.85"
      />
      <circle cx={cx - (lang ? 5 : 4)} cy={cy - 1.5} r="1.3" fill="#000" />
    </g>
  );
}

/**
 * Der Satz von Bayes mit **natürlichen Häufigkeiten**: 100 gefangene Fische,
 * ausgezählt statt ausgerechnet. Damit wird sichtbar, warum das Vorwissen
 * (wie viele Lachse sind überhaupt im Fang?) genauso wichtig ist wie die
 * Treffsicherheit des Merkmals.
 */
export default function BayesTafel() {
  const [anteilLachs, setAnteilLachs] = useState(20);
  const [langBeiLachs, setLangBeiLachs] = useState(90);
  const [langBeiBarsch, setLangBeiBarsch] = useState(20);

  const lachse = Math.round(anteilLachs);
  const barsche = 100 - lachse;
  const langL = Math.round((lachse * langBeiLachs) / 100);
  const langB = Math.round((barsche * langBeiBarsch) / 100);
  const langGesamt = langL + langB;
  const posterior = langGesamt === 0 ? 0 : langL / langGesamt;

  /** 100 Fische: erst die Lachse, dann die Barsche; «lange» zuerst. */
  const fische = [];
  for (let i = 0; i < lachse; i++)
    fische.push({ id: `L${i}`, k: 1, lang: i < langL });
  for (let i = 0; i < barsche; i++)
    fische.push({ id: `B${i}`, k: 0, lang: i < langB });

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>100 Fische auszählen: der Satz von Bayes</p>
      <p className={styles.hinweis}>
        Ein Fisch im Netz ist <strong>über 45 cm lang</strong>. Ist das ein
        Lachs? Statt mit Formeln rechnen wir mit <strong>Stückzahlen</strong>:
        Wir stellen uns 100 typische Fänge vor und zählen ab. Verschiebe die
        Regler und beobachte, wie sich die Antwort ändert.
      </p>

      <div className={styles.controls}>
        <label className={styles.label} htmlFor="bt-prior">
          Lachse im Fang
          <input
            id="bt-prior"
            className={styles.slider}
            type="range"
            min="2"
            max="90"
            step="1"
            value={anteilLachs}
            onChange={(e) => setAnteilLachs(Number(e.target.value))}
          />
          <span className={styles.wert}>{anteilLachs} %</span>
        </label>
        <label className={styles.label} htmlFor="bt-trefferL">
          lange Lachse
          <input
            id="bt-trefferL"
            className={styles.slider}
            type="range"
            min="10"
            max="100"
            step="1"
            value={langBeiLachs}
            onChange={(e) => setLangBeiLachs(Number(e.target.value))}
          />
          <span className={styles.wert}>{langBeiLachs} %</span>
        </label>
        <label className={styles.label} htmlFor="bt-trefferB">
          lange Barsche
          <input
            id="bt-trefferB"
            className={styles.slider}
            type="range"
            min="0"
            max="80"
            step="1"
            value={langBeiBarsch}
            onChange={(e) => setLangBeiBarsch(Number(e.target.value))}
          />
          <span className={styles.wert}>{langBeiBarsch} %</span>
        </label>
      </div>

      <div className={styles.layout}>
        <svg
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="100 Fische, davon einige über 45 cm lang"
        >
          <title>Natürliche Häufigkeiten</title>
          {fische.map((f, i) => {
            const spalte = i % SPALTEN;
            const zeile = Math.floor(i / SPALTEN);
            if (zeile >= ZEILEN) return null;
            return (
              <Fisch
                key={f.id}
                cx={START_X + spalte * ZELLE_X}
                cy={START_Y + zeile * ZELLE_Y}
                farbe={KLASSEN[f.k].farbe}
                lang={f.lang}
              />
            );
          })}
          <text x={10} y={H - 10} fontSize="12" fill="var(--color-gray-light)">
            gelb umrandet = über 45 cm · blass = kurz
          </text>
        </svg>

        <div className={styles.stats}>
          <table className={styles.tabelle}>
            <thead>
              <tr>
                <th />
                <th>über 45 cm</th>
                <th>kürzer</th>
                <th>total</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ color: KLASSEN[1].farbe }}>Lachs</td>
                <td>{langL}</td>
                <td>{lachse - langL}</td>
                <td>{lachse}</td>
              </tr>
              <tr>
                <td style={{ color: KLASSEN[0].farbe }}>Barsch</td>
                <td>{langB}</td>
                <td>{barsche - langB}</td>
                <td>{barsche}</td>
              </tr>
              <tr>
                <td>total</td>
                <td>{langGesamt}</td>
                <td>{100 - langGesamt}</td>
                <td>100</td>
              </tr>
            </tbody>
          </table>

          <div className={styles.rechnung}>
            Von 100 Fischen sind {langGesamt} über 45 cm lang.
            <br />
            Davon sind {langL} Lachse und {langB} Barsche.
            <br />
            <br />
            P(Lachs | lang) = {langL} / {langGesamt} ={" "}
            <strong>{(posterior * 100).toFixed(0)} %</strong>
          </div>

          <div className={styles.bars}>
            <div className={styles.barRow}>
              <span>L</span>
              <div className={styles.barTrack}>
                <div
                  className={styles.barFill}
                  style={{
                    width: `${posterior * 100}%`,
                    backgroundColor: KLASSEN[1].farbe,
                  }}
                />
              </div>
              <span>{(posterior * 100).toFixed(0)} %</span>
            </div>
            <div className={styles.barRow}>
              <span>B</span>
              <div className={styles.barTrack}>
                <div
                  className={styles.barFill}
                  style={{
                    width: `${(1 - posterior) * 100}%`,
                    backgroundColor: KLASSEN[0].farbe,
                  }}
                />
              </div>
              <span>{((1 - posterior) * 100).toFixed(0)} %</span>
            </div>
          </div>

          <p className={styles.note}>
            Dieselbe Rechnung mit Wahrscheinlichkeiten ist der{" "}
            <strong>Satz von Bayes</strong>:
            <br />
            <Tex>
              {
                "P(L \\mid \\text{lang}) = \\frac{P(\\text{lang} \\mid L)\\, P(L)}{P(\\text{lang})}"
              }
            </Tex>
            <br />= {(langBeiLachs / 100).toFixed(2)} ·{" "}
            {(lachse / 100).toFixed(2)} / {(langGesamt / 100).toFixed(2)} ={" "}
            {(posterior * 100).toFixed(0)} %
          </p>
          <p className={styles.note}>
            Beachte: {langBeiLachs} % aller Lachse sind lang — trotzdem ist ein
            langer Fisch nur zu {(posterior * 100).toFixed(0)} % ein Lachs.{" "}
            <Tex>{"P(\\text{lang} \\mid L)"}</Tex> und{" "}
            <Tex>{"P(L \\mid \\text{lang})"}</Tex> sind <em>nicht</em> dasselbe.
            Schiebe «Lachse im Fang» nach unten: Wenn Lachse selten sind, bleibt
            auch ein guter Hinweis schwach. Dieses <em>Vorwissen</em> heisst{" "}
            <strong>Prior</strong>.
          </p>
        </div>
      </div>
    </div>
  );
}
