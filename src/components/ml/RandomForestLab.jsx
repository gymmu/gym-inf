import { useMemo, useRef, useState } from "react";
import styles from "../neural/neural.module.css";
import {
  baueWald,
  baumVorhersage,
  trainTestSplit,
  treffer,
  waldVorhersage,
} from "./algorithms.js";
import { FISCH_BEREICH, KLASSEN, ringDaten } from "./data.js";
import { Achsen, H, PAD, useSkala, W } from "./Plot.jsx";

const SPALTEN = 44;
const ZEILEN = 38;

/**
 * Random Forest: viele flache Bäume stimmen ab. Mit dem Regler sieht man,
 * wie aus eckigen Einzelmeinungen eine glatte Gesamtgrenze wird.
 */
export default function RandomForestLab() {
  const punkte = useMemo(() => ringDaten(90, 7), []);
  const { train, test } = useMemo(
    () => trainTestSplit(punkte, 0.3, 6),
    [punkte],
  );
  const [anzahl, setAnzahl] = useState(1);
  const [maxTiefe, setMaxTiefe] = useState(4);
  const [testFisch, setTestFisch] = useState({ x: 40, y: 0.5 });
  const svgRef = useRef(null);
  const { px, py, xWert, yWert } = useSkala(FISCH_BEREICH);

  const alleBaeume = useMemo(
    () => baueWald(train, { anzahl: 30, maxTiefe, seed: 17 }),
    [train, maxTiefe],
  );
  const baeume = alleBaeume.slice(0, anzahl);

  const gitter = useMemo(() => {
    const zellen = [];
    const bx = (FISCH_BEREICH.xMax - FISCH_BEREICH.xMin) / SPALTEN;
    const by = (FISCH_BEREICH.yMax - FISCH_BEREICH.yMin) / ZEILEN;
    for (let i = 0; i < SPALTEN; i++) {
      for (let j = 0; j < ZEILEN; j++) {
        const x = FISCH_BEREICH.xMin + (i + 0.5) * bx;
        const y = FISCH_BEREICH.yMin + (j + 0.5) * by;
        let eins = 0;
        for (const b of baeume) eins += baumVorhersage(b, { x, y });
        zellen.push({ i, j, x, y, anteil: eins / baeume.length });
      }
    }
    return { zellen, bx, by };
  }, [baeume]);

  const stimme = waldVorhersage(baeume, testFisch);
  const vorhersage = (p) => waldVorhersage(baeume, p).klasse;

  const bewege = (e) => {
    if (e.buttons === 0 && e.type === "pointermove") return;
    const rect = svgRef.current.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * W;
    const sy = ((e.clientY - rect.top) / rect.height) * H;
    setTestFisch({
      x: Math.min(
        FISCH_BEREICH.xMax,
        Math.max(FISCH_BEREICH.xMin, xWert(Math.max(PAD, sx))),
      ),
      y: Math.min(FISCH_BEREICH.yMax, Math.max(FISCH_BEREICH.yMin, yWert(sy))),
    });
  };

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>Random Forest: viele Bäume stimmen ab</p>
      <p className={styles.hinweis}>
        Jeder Baum sieht nur eine Zufallsstichprobe der Daten (und manchmal nur
        eines der beiden Merkmale). Allein ist jeder Baum grob — zusammen
        ergeben sie eine erstaunlich feine Grenze. Klicke in die Fläche, um den
        Testfisch zu verschieben.
      </p>

      <div className={styles.controls}>
        <label className={styles.label} htmlFor="wald-anzahl">
          Anzahl Bäume
          <input
            id="wald-anzahl"
            className={styles.slider}
            type="range"
            min="1"
            max="30"
            step="1"
            value={anzahl}
            onChange={(e) => setAnzahl(Number(e.target.value))}
          />
          <span className={styles.wert}>{anzahl}</span>
        </label>
        <label className={styles.label} htmlFor="wald-tiefe">
          Tiefe je Baum
          <input
            id="wald-tiefe"
            className={styles.slider}
            type="range"
            min="1"
            max="5"
            step="1"
            value={maxTiefe}
            onChange={(e) => setMaxTiefe(Number(e.target.value))}
          />
          <span className={styles.wert}>{maxTiefe}</span>
        </label>
      </div>

      <div className={styles.layout}>
        <svg
          ref={svgRef}
          className={styles.canvas}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Entscheidungsgrenze des Random Forest"
          onPointerDown={bewege}
          onPointerMove={bewege}
        >
          <title>Mehrheitsentscheid im Merkmalsraum</title>
          {gitter.zellen.map((z) => (
            <rect
              key={`${z.i}-${z.j}`}
              x={px(z.x - gitter.bx / 2)}
              y={py(z.y + gitter.by / 2)}
              width={Math.abs(px(gitter.bx) - px(0)) + 1}
              height={Math.abs(py(gitter.by) - py(0)) + 1}
              fill={z.anteil >= 0.5 ? KLASSEN[1].farbe : KLASSEN[0].farbe}
              opacity={0.1 + 0.4 * Math.abs(z.anteil - 0.5) * 2 * 0.6}
            />
          ))}
          <Achsen bereich={FISCH_BEREICH} />
          {train.map((p) => (
            <circle
              key={p.id}
              cx={px(p.x)}
              cy={py(p.y)}
              r={5.5}
              fill={KLASSEN[p.k].farbe}
            />
          ))}
          <circle
            cx={px(testFisch.x)}
            cy={py(testFisch.y)}
            r={9}
            fill="none"
            stroke="var(--color-yellow)"
            strokeWidth="3"
          />
        </svg>

        <div className={styles.stats}>
          <div className={styles.statRow}>
            <span>Stimmen Barsch</span>
            <span className={styles.statValue}>{stimme.stimmen[0]}</span>
          </div>
          <div className={styles.statRow}>
            <span>Stimmen Lachs</span>
            <span className={styles.statValue}>{stimme.stimmen[1]}</span>
          </div>
          <div className={styles.statRow}>
            <span>Ergebnis</span>
            <span
              className={styles.statValue}
              style={{ color: KLASSEN[stimme.klasse].farbe }}
            >
              {KLASSEN[stimme.klasse].name}
            </span>
          </div>
          <div className={styles.statRow}>
            <span>Sicherheit</span>
            <span className={styles.statValue}>
              {(stimme.anteil * 100).toFixed(0)} %
            </span>
          </div>
          <div className={styles.statRow}>
            <span>Treffer Test</span>
            <span className={styles.statValue}>
              {(treffer(test, vorhersage) * 100).toFixed(0)} %
            </span>
          </div>
          <div className={styles.rechnung}>
            Testfisch
            <br />
            Länge = {testFisch.x.toFixed(1)} cm
            <br />
            Helligkeit = {testFisch.y.toFixed(2)}
            <br />
            {baeume
              .slice(0, 8)
              .map(
                (b, i) =>
                  `Baum ${i + 1}: ${KLASSEN[baumVorhersage(b, testFisch)].kurz}`,
              )
              .join("  ")}
            {baeume.length > 8 ? " …" : ""}
          </div>
          <p className={styles.note}>
            Die Farbstärke zeigt, wie einig sich der Wald ist. Je mehr Bäume,
            desto ruhiger wird das Bild — einzelne «Ausrutscher» werden
            überstimmt. Dieses Prinzip heisst <strong>Ensemble</strong>: viele
            mittelmässige Modelle ergeben zusammen ein gutes.
          </p>
        </div>
      </div>
    </div>
  );
}
