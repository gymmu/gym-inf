import { useState } from "react";
import { BLATT_KLASSEN } from "./blattdaten.js";
import styles from "./DatensatzExplorer.module.css";
import { Achsen, H, useSkala, W } from "./Plot.jsx";

/** Farbe eines Punktes: nach Klasse, unbekannte Punkte gelb. */
function farbeVon(p, klassen) {
  return p.k == null ? "var(--color-yellow)" : klassen[p.k].farbe;
}

/** Ein Punkt in der Grafik — anklickbar und mit der Liste verbunden. */
function Punkt({
  p,
  klassen,
  skala,
  aktiv,
  beruehrt,
  blass,
  onWaehlen,
  onHover,
}) {
  const { px, py } = skala;
  const r = aktiv || beruehrt ? 9 : 6;
  const deckkraft = blass ? 0.3 : 1;
  const farbe = farbeVon(p, klassen);
  return (
    <g
      role="option"
      aria-selected={aktiv}
      tabIndex={0}
      aria-label={`${p.nr}: x ${p.x}, y ${p.y}`}
      onClick={() => onWaehlen(p.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onWaehlen(p.id);
        }
      }}
      onMouseEnter={() => onHover(p.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(p.id)}
      onBlur={() => onHover(null)}
      style={{ cursor: "pointer" }}
    >
      {p.k == null ? (
        <rect
          x={px(p.x) - r}
          y={py(p.y) - r}
          width={2 * r}
          height={2 * r}
          transform={`rotate(45 ${px(p.x)} ${py(p.y)})`}
          fill="none"
          stroke={farbe}
          strokeWidth="2.5"
          opacity={deckkraft}
        />
      ) : (
        <circle
          cx={px(p.x)}
          cy={py(p.y)}
          r={r}
          fill={farbe}
          opacity={deckkraft}
          stroke={aktiv || beruehrt ? "var(--color-fg)" : "none"}
          strokeWidth="2"
        />
      )}
      <text
        x={px(p.x) + r + 4}
        y={py(p.y) + 4}
        fontSize="12"
        fontWeight={aktiv ? 700 : 400}
        fill={aktiv || beruehrt ? "var(--color-fg)" : "var(--color-gray)"}
        opacity={deckkraft}
      >
        {p.nr}
      </text>
    </g>
  );
}

/** Beschriftung der Klassenspalte eines Punktes. */
function klasseVon(p, klassen) {
  if (p.k != null) return klassen[p.k].name;
  return klassen.length > 0 ? "unbekannt" : "";
}

/** Eine Zeile in der Liste — anklickbar und mit der Grafik verbunden. */
function Zeile({ p, klassen, aktiv, onWaehlen, onHover }) {
  return (
    <li>
      <button
        type="button"
        className={`${styles.zeile} ${aktiv ? styles.zeileAktiv : ""}`}
        onClick={() => onWaehlen(p.id)}
        onMouseEnter={() => onHover(p.id)}
        onMouseLeave={() => onHover(null)}
        onFocus={() => onHover(p.id)}
        onBlur={() => onHover(null)}
      >
        <span className={styles.nr}>{p.nr}</span>
        <span>{p.x}</span>
        <span>{p.y}</span>
        <span className={styles.klasse}>
          <span
            className={styles.punkt}
            style={{ backgroundColor: farbeVon(p, klassen) }}
          />
          {klasseVon(p, klassen)}
        </span>
      </button>
    </li>
  );
}

/**
 * Datensatz zum Anfassen.
 *
 * Links die Liste aller Datenpunkte, rechts dieselben Daten als Punktwolke.
 * Beides ist verbunden: Wer in der Liste einen Punkt anwählt, sieht ihn in
 * der Grafik hervorgehoben — und wer in der Grafik auf einen Punkt klickt,
 * findet ihn in der Liste markiert.
 *
 * Props:
 *   titel        – Überschrift des Widgets
 *   hinweis      – kurzer Erklärtext darüber
 *   punkte       – { id, nr, x, y, k }[]   (k = Klassenindex oder null)
 *   klassen      – { name, kurz, farbe }[]
 *   bereich      – Wertebereich für die Achsen (siehe Plot.jsx)
 *   extra        – zusätzliche Punkte ohne Klasse (z. B. neue Fische)
 *   extraTitel   – Überschrift über der Liste der Zusatzpunkte
 *   klassenSpalte – Titel der letzten Spalte (leer lassen beim Clustering)
 *   kommastellen – Nachkommastellen der Achsenbeschriftung
 *   note         – kleiner Text unter dem Widget
 */
export default function DatensatzExplorer({
  titel = "Der Datensatz",
  hinweis,
  punkte,
  klassen = BLATT_KLASSEN,
  bereich,
  extra = [],
  extraTitel = "Neue Punkte",
  klassenSpalte = "Klasse",
  kommastellen = { x: 0, y: 0 },
  note,
}) {
  const [auswahl, setAuswahl] = useState([]);
  const [hover, setHover] = useState(null);
  const skala = useSkala(bereich);

  const alle = [...punkte, ...extra];
  const umschalten = (id) =>
    setAuswahl((alt) =>
      alt.includes(id) ? alt.filter((x) => x !== id) : [...alt, id],
    );

  const gewaehlt = alle.filter((p) => auswahl.includes(p.id));
  const mittelX =
    gewaehlt.reduce((s, p) => s + p.x, 0) / (gewaehlt.length || 1);
  const mittelY =
    gewaehlt.reduce((s, p) => s + p.y, 0) / (gewaehlt.length || 1);

  const zeilenProps = (p) => ({
    p,
    klassen,
    aktiv: auswahl.includes(p.id),
    onWaehlen: umschalten,
    onHover: setHover,
  });

  return (
    <div className={styles.wrapper}>
      <p className={styles.title}>{titel}</p>
      {hinweis && <p className={styles.hinweis}>{hinweis}</p>}

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.button}
          onClick={() => setAuswahl(alle.map((p) => p.id))}
        >
          alle auswählen
        </button>
        {klassen.map((kl, i) => (
          <button
            key={kl.name}
            type="button"
            className={styles.button}
            onClick={() =>
              setAuswahl(punkte.filter((p) => p.k === i).map((p) => p.id))
            }
          >
            nur {kl.name}
          </button>
        ))}
        <button
          type="button"
          className={styles.button}
          onClick={() => setAuswahl([])}
          disabled={auswahl.length === 0}
        >
          Auswahl löschen
        </button>
      </div>

      <div className={styles.layout}>
        <div>
          <div className={styles.kopfzeile}>
            <span>Nr.</span>
            <span>x</span>
            <span>y</span>
            <span>{klassenSpalte}</span>
          </div>
          <ul className={styles.liste}>
            {punkte.map((p) => (
              <Zeile key={p.id} {...zeilenProps(p)} />
            ))}
          </ul>

          {extra.length > 0 && (
            <>
              <p className={styles.kopfzeile}>{extraTitel}</p>
              <ul className={styles.liste}>
                {extra.map((p) => (
                  <Zeile key={p.id} {...zeilenProps(p)} />
                ))}
              </ul>
            </>
          )}
        </div>

        <div
          role="listbox"
          aria-multiselectable="true"
          aria-label="Punktwolke des Datensatzes"
        >
          <svg className={styles.canvas} viewBox={`0 0 ${W} ${H}`}>
            <title>Datensatz im Merkmalsraum</title>
            <Achsen bereich={bereich} kommastellen={kommastellen} />
            {alle.map((p) => (
              <Punkt
                key={p.id}
                p={p}
                klassen={klassen}
                skala={skala}
                aktiv={auswahl.includes(p.id)}
                beruehrt={hover === p.id}
                blass={auswahl.length > 0 && !auswahl.includes(p.id)}
                onWaehlen={umschalten}
                onHover={setHover}
              />
            ))}
          </svg>

          <div className={styles.zusammenfassung}>
            {gewaehlt.length === 0 &&
              "Noch nichts ausgewählt. Klicke links auf eine Zeile oder rechts auf einen Punkt — die andere Darstellung markiert mit."}
            {gewaehlt.length === 1 && (
              <>
                <strong>{gewaehlt[0].nr}</strong>: x = {gewaehlt[0].x}, y ={" "}
                {gewaehlt[0].y}{" "}
                <strong>{klasseVon(gewaehlt[0], klassen)}</strong>
              </>
            )}
            {gewaehlt.length > 1 && (
              <>
                <strong>{gewaehlt.length}</strong> Punkte ausgewählt
                {klassen.map((kl, i) => (
                  <span key={kl.name}>
                    {" · "}
                    {gewaehlt.filter((p) => p.k === i).length}× {kl.name}
                  </span>
                ))}
                <br />
                Mittelwert: x = {mittelX.toFixed(1)}, y = {mittelY.toFixed(1)}
              </>
            )}
          </div>
        </div>
      </div>

      {note && <p className={styles.note}>{note}</p>}
    </div>
  );
}
