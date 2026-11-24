import { Link } from "react-router-dom";
import SvgChallenge from "@/components/gym/SvgChallenge/SvgChallenge";
import { SvgSource } from "@/components/gym/SvgCode/SvgCode";
import SvgShapeDemo from "@/components/gym/SvgShapeDemo/SvgShapeDemo";
import SvgStudio from "@/components/gym/SvgStudio/SvgStudio";
import LearningGoals from "@/components/LearningGoals.jsx";
import Section from "@/components/Section.jsx";
import style from "./SvgKreis.module.css";
import arena from "./SvgMix.module.css";

/**
 * Vektoria — "Übungsarena" (gemischte Aufgaben).
 *
 * Die Arena ist nach der Probeprüfung zu SVG aufgebaut: fünf Aufträge in
 * genau derselben Reihenfolge und mit denselben Aufgabentypen.
 *
 *   Auftrag 1  Basis       vom Code zum Bild
 *   Auftrag 2  Basis       vom Bild zum Code
 *   Auftrag 3  Basis       Fehler im Code finden
 *   Auftrag 4  Erweitert   polygon und polyline vervollständigen
 *   Auftrag 5  Vertieft    Pfade mit Kurven (M, L, Q, Z)
 *
 * In der Prüfung ist die Leinwand 100 × 100 gross. Hier wird mit 200 × 200
 * gearbeitet, damit man im Browser etwas sieht — alle Zahlen sind also
 * doppelt so gross wie auf dem Prüfungsblatt.
 */

/** Grosser Trenner zwischen zwei Teilen des Kapitels. */
function StepBreak({ label = "◆ ◆ ◆" }) {
  return (
    <div className={`full-width ${style.stepBreak}`} aria-hidden="true">
      <span>{label}</span>
    </div>
  );
}

/** Überschrift eines Auftrags, inklusive Niveau-Abzeichen. */
function TaskHead({ name, level, children }) {
  return (
    <div className={arena.taskHead}>
      <h2>
        {name} — {children}
      </h2>
      <span className={arena.taskBadge}>{level}</span>
    </div>
  );
}

/** Zugeklappter Lösungsbereich (ohne Zeitsperre — hier wird geübt). */
function Spoiler({ summary = "Lösung anzeigen", children }) {
  return (
    <details className={arena.spoiler}>
      <summary className={arena.spoilerSummary}>{summary}</summary>
      <div className={arena.spoilerBody}>{children}</div>
    </details>
  );
}

/** Hinweis zur Bewertung, wie auf dem Prüfungsblatt. */
function Rating({ children }) {
  return (
    <p className={arena.rating}>
      <strong>Hinweis zur Bewertung:</strong> {children}
    </p>
  );
}

// --- Auftrag 1: vom Code zum Bild ---------------------------------------

const T1_CODE = `<svg width="200" height="200">
  <rect x="20" y="20"
        width="80" height="60"
        fill="#0000FF"
        stroke="#000000"
        stroke-width="4" />
  <circle cx="140" cy="130" r="40"
          fill="#FFFF00"
          stroke="#FF0000"
          stroke-width="6" />
  <line x1="20" y1="170" x2="100" y2="170"
        stroke="#FF00FF"
        stroke-width="8" />
</svg>`;

// --- Auftrag 2: vom Bild zum Code ---------------------------------------

const T2_TARGET = `<svg width="200" height="200">
  <circle cx="60" cy="60" r="40"
          fill="#FF0000" stroke="#000000" stroke-width="6" />
  <line x1="20" y1="160" x2="180" y2="160"
        stroke="#00FF00" stroke-width="8" />
  <rect x="120" y="20" width="60" height="40"
        fill="#FFFF00" stroke="#0000FF" stroke-width="4" />
</svg>`;

const T2_START = `<svg width="200" height="200">

</svg>`;

// --- Auftrag 3: vier Fehler im Code -------------------------------------

const T3_TARGET = `<svg width="200" height="200">
  <polygon points="20,120 80,30 140,120"
           fill="#FFFF00" stroke="#FF0000" stroke-width="6" />
  <polyline points="160,20 190,70 160,120 190,170"
            fill="none" stroke="#0000FF" stroke-width="8" />
</svg>`;

const T3_START = `<svg width="200" height="200">
  <polyline points="20,120 80,30 140,120"
            fill="#FFFF00"
            stroke="#FF0000"
            stroke-width="6" />
  <polyline points="160,20 70,190 160,120 190,170"
            fill="#0000FF"
            stroke="#0000FF"
            strokewidth="8" />
</svg>`;

// --- Auftrag 4: polygon und polyline vervollständigen -------------------

const T4_TARGET = `<svg width="200" height="200">
  <polygon points="20,60 20,100 110,100 110,130 170,80 110,30 110,60"
           fill="#0000FF" stroke="#000000" stroke-width="4" />
  <polyline points="20,150 50,180 80,150 110,180 140,150"
            fill="none" stroke="#FF0000" stroke-width="6" />
</svg>`;

const T4_START = `<svg width="200" height="200">
  <polygon points="20,60 20,100 110,100 170,80 110,60"
           fill="#0000FF" stroke="#000000" stroke-width="4" />
</svg>`;

// --- Auftrag 5: Pfade mit Kurven ----------------------------------------

const T5_CODE = `<svg width="200" height="200">
  <path d="M 20 170 L 20 110
           Q 60 40 100 110
           L 100 170 Z"
        fill="#00FF00"
        stroke="#000000"
        stroke-width="4" />
</svg>`;

const T5_TARGET = `<svg width="200" height="200">
  <path d="M 20 170 L 20 110 Q 60 40 100 110 L 100 170 Z"
        fill="#00FF00" stroke="#000000" stroke-width="4" />
  <path d="M 110 160 Q 150 40 190 160"
        fill="none" stroke="#FF0000" stroke-width="6" />
</svg>`;

const T5_START = `<svg width="200" height="200">
  <path d="M 20 170 L 20 110 Q 60 40 100 110 L 100 170 Z"
        fill="#00FF00" stroke="#000000" stroke-width="4" />
</svg>`;

// --- Werkstatt ----------------------------------------------------------

const STUDIO_FILES = {
  "pruefung-uebung.svg": `<svg width="200" height="200">
  <!-- Baue hier eigene Prüfungsaufgaben:
       ein Bild zeichnen, den Code abdecken,
       später aus dem Gedächtnis neu schreiben. -->
  <rect x="20" y="20" width="80" height="60"
        fill="#0000FF" stroke="#000000" stroke-width="4" />
</svg>`,
  "haus.svg": `<svg width="200" height="200">
  <rect x="50" y="100" width="100" height="80" fill="#928374" />
</svg>`,
  "pfade.svg": `<svg width="200" height="200">
  <path d="M 20 160 Q 100 20 180 160"
        fill="none" stroke="#fb4934" stroke-width="6" />
</svg>`,
};

export default function SvgMix() {
  return (
    <>
      <div className="page-header">
        <h1>Übungsarena — gemischte Aufgaben</h1>
      </div>

      <p>
        In der <strong>Übungsarena</strong> trainierst du genau das, was in der
        Prüfung verlangt wird. Die fünf Aufträge sind gleich aufgebaut wie in
        der Probeprüfung: zuerst <strong>Basis</strong>, dann{" "}
        <strong>Erweitert</strong>, zum Schluss <strong>Vertieft</strong>.
      </p>

      <p>
        Ein Unterschied zum Prüfungsblatt: Dort ist die Leinwand{" "}
        <code>100 × 100</code> gross, hier <code>200 × 200</code> — sonst wäre
        im Browser kaum etwas zu sehen. Alle Zahlen sind deshalb{" "}
        <strong>doppelt so gross</strong>, das Vorgehen bleibt identisch.
      </p>

      <LearningGoals>
        <ul>
          <li>
            Sie können aus gegebenem SVG-Code das Bild zeichnen (Koordinaten,
            Grössen, Farben).
          </li>
          <li>
            Sie können zu einem Bild den vollständigen SVG-Code schreiben —
            inklusive <code>&lt;svg&gt;</code>-Rahmen.
          </li>
          <li>
            Sie können typische Fehler im Code finden und erklären, wie sie sich
            im Bild auswirken.
          </li>
          <li>
            Sie können <code>&lt;polygon&gt;</code> und{" "}
            <code>&lt;polyline&gt;</code> aus einer Grafik ergänzen.
          </li>
          <li>
            Sie können einen <code>&lt;path&gt;</code> mit <code>M</code>,{" "}
            <code>L</code>, <code>Q</code> und <code>Z</code> lesen und
            schreiben.
          </li>
        </ul>
      </LearningGoals>

      <Section>
        <h2>Vor dem Start: der Hex-Farben-Check</h2>

        <p>
          In der Prüfung stehen die Farben als <strong>Hex-Werte</strong> im
          Code. Diese sechs musst du im Kopf haben:
        </p>

        <ul className={arena.swatches}>
          <li className={arena.swatch}>
            <span className={arena.chip} style={{ background: "#FF0000" }} />
            <span>
              <code>#FF0000</code> Rot
            </span>
          </li>
          <li className={arena.swatch}>
            <span className={arena.chip} style={{ background: "#00FF00" }} />
            <span>
              <code>#00FF00</code> Grün
            </span>
          </li>
          <li className={arena.swatch}>
            <span className={arena.chip} style={{ background: "#0000FF" }} />
            <span>
              <code>#0000FF</code> Blau
            </span>
          </li>
          <li className={arena.swatch}>
            <span className={arena.chip} style={{ background: "#FFFF00" }} />
            <span>
              <code>#FFFF00</code> Gelb (Rot + Grün)
            </span>
          </li>
          <li className={arena.swatch}>
            <span className={arena.chip} style={{ background: "#FF00FF" }} />
            <span>
              <code>#FF00FF</code> Magenta (Rot + Blau)
            </span>
          </li>
          <li className={arena.swatch}>
            <span className={arena.chip} style={{ background: "#00FFFF" }} />
            <span>
              <code>#00FFFF</code> Cyan (Grün + Blau)
            </span>
          </li>
        </ul>

        <p>Und diese Punkte gehen in der Prüfung am häufigsten vergessen:</p>

        <ul className={arena.checklist}>
          <li>
            Die <strong>y-Achse zeigt nach unten</strong>, der Ursprung liegt
            links oben.
          </li>
          <li>
            Bei <code>&lt;rect&gt;</code> sind <code>x</code>/<code>y</code> die{" "}
            <strong>linke obere Ecke</strong>.
          </li>
          <li>
            Bei <code>&lt;circle&gt;</code> sind <code>cx</code>/<code>cy</code>{" "}
            der <strong>Mittelpunkt</strong> — der Durchmesser ist{" "}
            <code>2 · r</code>.
          </li>
          <li>
            Eine <code>&lt;line&gt;</code> hat keine Füllung: ohne{" "}
            <code>stroke</code> ist sie unsichtbar.
          </li>
          <li>
            <code>&lt;polyline&gt;</code> braucht fast immer{" "}
            <code>fill="none"</code>.
          </li>
          <li>
            Attribute heissen <code>stroke-width</code> (mit Bindestrich) und
            stehen in Anführungszeichen.
          </li>
        </ul>
      </Section>

      {/* ===================== Auftrag 1 ===================== */}

      <StepBreak label="AUFTRAG 1" />

      <Section classes={style.stepStart}>
        <p className={style.eyebrow}>Auftrag 1 von 5</p>
        <TaskHead name="Auftrag 1" level="Basis">
          Vom Code zum Bild
        </TaskHead>

        <p>
          Zeichne das Bild, das der Browser aus diesem Code erzeugt,{" "}
          <strong>auf kariertes Papier</strong> (20 Kästchen breit und hoch,
          jedes Kästchen 10 Einheiten). Male die drei Objekte farbig aus oder
          schreibe die Farbe an.
        </p>

        <SvgSource code={T1_CODE} wrap={false} />

        <Rating>
          <strong>Richtig</strong>, wenn mindestens 2 der 3 Objekte an der
          richtigen Stelle, in der richtigen Grösse und mit den richtigen Farben
          gezeichnet sind und alle drei bearbeitet wurden.{" "}
          <strong>Sinnvoll</strong>, wenn ein Objekt korrekt ist.
        </Rating>

        <Spoiler summary="Bild anzeigen und vergleichen">
          <SvgShapeDemo code={T1_CODE} title="So sieht der Code aus" />

          <ul>
            <li>
              <strong>Rechteck:</strong> linke obere Ecke bei (20 / 20), 80 nach
              rechts und 60 nach unten → rechte untere Ecke (100 / 80). Füllung{" "}
              <code>#0000FF</code> = Blau, Rand schwarz.
            </li>
            <li>
              <strong>Kreis:</strong> Mittelpunkt (140 / 130), Radius 40 → von{" "}
              <code>x = 100</code> bis <code>x = 180</code> und von{" "}
              <code>y = 90</code> bis <code>y = 170</code>. Füllung gelb, Rand
              rot.
            </li>
            <li>
              <strong>Linie:</strong> waagrecht von (20 / 170) nach (100 / 170),
              also 80 lang, magenta und 8 breit. Keine Füllung!
            </li>
          </ul>
        </Spoiler>
      </Section>

      {/* ===================== Auftrag 2 ===================== */}

      <StepBreak label="AUFTRAG 2" />

      <Section classes={style.stepStart}>
        <p className={style.eyebrow}>Auftrag 2 von 5</p>
        <TaskHead name="Auftrag 2" level="Basis">
          Vom Bild zum Code
        </TaskHead>

        <p>
          Rechts im Widget siehst du das Ziel. Es besteht aus{" "}
          <strong>drei</strong> Objekten: einem Kreis, einer Linie und einem
          Rechteck. Schreibe den Code von Hand — Koordinaten liest du am Gitter
          ab, die Farben bestimmst du als Hex-Werte.
        </p>

        <Rating>
          <strong>Richtig</strong>, wenn mindestens 2 der 3 Objekte vollständig
          korrekt geschrieben sind und alle drei bearbeitet wurden. Abweichungen
          von ±10 bei den Koordinaten und ±3 bei den Randbreiten fallen nicht
          ins Gewicht (das Widget hier ist strenger — es will es genau).
        </Rating>
      </Section>

      <Section classes={`full-width ${style.block} ${style.stepEnd}`}>
        <SvgChallenge
          title="Auftrag 2 — Kreis, Linie und Rechteck schreiben"
          target={T2_TARGET}
          start={T2_START}
          height={320}
        >
          Schreibe die drei Formen in den leeren <code>&lt;svg&gt;</code>
          -Rahmen. Tipp: zuerst der Kreis (Mittelpunkt und Radius ablesen), dann
          die Linie, zum Schluss das Rechteck.
        </SvgChallenge>
      </Section>

      {/* ===================== Auftrag 3 ===================== */}

      <StepBreak label="AUFTRAG 3" />

      <Section classes={style.stepStart}>
        <p className={style.eyebrow}>Auftrag 3 von 5</p>
        <TaskHead name="Auftrag 3" level="Basis">
          Fehler im Code finden
        </TaskHead>

        <p>
          Im Code stecken <strong>vier Fehler</strong>. Notiere zuerst auf
          Papier, <em>was</em> falsch ist und{" "}
          <em>wie es sich im Bild auswirkt</em> — und korrigiere den Code erst
          danach im Editor.
        </p>

        <Rating>
          <strong>Sinnvoll</strong>, wenn du zwei Fehler findest und
          korrigierst; <strong>richtig</strong>, wenn du alle vier findest und
          verbesserst.
        </Rating>
      </Section>

      <Section classes={`full-width ${style.block}`}>
        <SvgChallenge
          title="Auftrag 3 — vier Fehler ausbessern"
          target={T3_TARGET}
          start={T3_START}
          height={320}
        >
          Links siehst du, was der fehlerhafte Code erzeugt, rechts, wie es
          aussehen sollte. Suche die vier Stellen.
        </SvgChallenge>
      </Section>

      <Section classes={style.stepEnd}>
        <Spoiler summary="Die vier Fehler anzeigen">
          <ol>
            <li>
              <code>&lt;polyline&gt;</code> statt <code>&lt;polygon&gt;</code>:
              Das Dreieck wird nicht geschlossen — die Grundlinie zurück zum
              ersten Punkt fehlt.
            </li>
            <li>
              <code>70,190</code> statt <code>190,70</code>: x und y sind
              vertauscht, der Punkt rutscht nach links unten.
            </li>
            <li>
              <code>fill="#0000FF"</code> statt <code>fill="none"</code>: Eine
              polyline wird sonst flächig gefüllt — aus dem Zickzack wird ein
              blauer Klecks.
            </li>
            <li>
              <code>strokewidth</code> statt <code>stroke-width</code>:
              Unbekannte Attribute werden ignoriert, die Linie bleibt hauchdünn
              (Standardbreite 1).
            </li>
          </ol>

          <p>
            <strong>Merksatz:</strong> <code>polygon</code> schliesst sich
            automatisch und wird gefüllt, <code>polyline</code> bleibt offen und
            braucht deshalb fast immer <code>fill="none"</code>.
          </p>
        </Spoiler>
      </Section>

      {/* ===================== Auftrag 4 ===================== */}

      <StepBreak label="AUFTRAG 4" />

      <Section classes={style.stepStart}>
        <p className={style.eyebrow}>Auftrag 4 von 5</p>
        <TaskHead name="Auftrag 4" level="Erweitert">
          Polygon und Polyline vervollständigen
        </TaskHead>

        <p>Zwei Dinge fehlen, beide liest du aus dem Ziel ab:</p>

        <ol>
          <li>
            Im blauen <strong>Pfeil</strong> (<code>&lt;polygon&gt;</code>)
            fehlen <strong>zwei Punkte</strong> — die beiden Ecken der
            Pfeilspitze.
          </li>
          <li>
            Die rote <strong>Zickzacklinie</strong> (
            <code>&lt;polyline&gt;</code>) fehlt ganz. Sie hüpft viermal
            zwischen <code>y = 150</code> und <code>y = 180</code> hin und her.
          </li>
        </ol>

        <Rating>
          <strong>Sinnvoll</strong>, wenn einer der beiden Teile stimmt;{" "}
          <strong>richtig</strong>, wenn beide stimmen.
        </Rating>
      </Section>

      <Section classes={`full-width ${style.block}`}>
        <SvgChallenge
          title="Auftrag 4 — Pfeil ergänzen, Zickzack nachbauen"
          target={T4_TARGET}
          start={T4_START}
          height={320}
        >
          Die Punkte eines Polygons werden <strong>der Reihe nach</strong>{" "}
          abgearbeitet: vom Schaft hinaus zur Spitze (170 / 80) und wieder
          zurück. Die fehlenden Punkte liegen beide bei <code>x = 110</code>.
        </SvgChallenge>
      </Section>

      <Section classes={style.stepEnd}>
        <Spoiler summary="Lösung anzeigen">
          <SvgSource code={T4_TARGET} wrap={false} />
          <p>
            Die beiden fehlenden Punkte sind <code>110,130</code> (untere Ecke
            der Spitze) und <code>110,30</code> (obere Ecke). Die polyline
            bleibt offen und braucht <code>fill="none"</code>.
          </p>
        </Spoiler>
      </Section>

      {/* ===================== Auftrag 5 ===================== */}

      <StepBreak label="AUFTRAG 5" />

      <Section classes={style.stepStart}>
        <p className={style.eyebrow}>Auftrag 5 von 5</p>
        <TaskHead name="Auftrag 5" level="Vertieft">
          Pfade mit Kurven
        </TaskHead>

        <p>
          Ein Pfad wird mit dem Attribut <code>d</code> beschrieben:{" "}
          <code>M x y</code> setzt den Stift, <code>L x y</code> zieht eine
          gerade Linie, <code>Q kx ky x y</code> eine Kurve bis (x / y) mit dem
          Kontrollpunkt (kx / ky), und <code>Z</code> schliesst den Pfad.
        </p>

        <p>
          <strong>(a)</strong> Zeichne diesen grünen Pfad zuerst auf Papier:
        </p>

        <SvgSource code={T5_CODE} wrap={false} />

        <Spoiler summary="(a) Bild anzeigen">
          <SvgShapeDemo
            code={T5_CODE}
            title="Ein Tor: zwei senkrechte Seiten, ein Bogen als Dach"
          />
        </Spoiler>

        <p>
          <strong>(b)</strong> Ergänze im Widget unten die <strong>rote</strong>{" "}
          Kurve: Sie startet bei (110 / 160), endet bei (190 / 160) und hat den
          Kontrollpunkt (150 / 40). Strichstärke 6, keine Füllung.
        </p>

        <Rating>
          <strong>Sinnvoll</strong>, wenn ein Teil stimmt;{" "}
          <strong>richtig</strong>, wenn beide stimmen. Beim Zeichnen zählt der
          Verlauf, nicht die exakte Krümmung.
        </Rating>
      </Section>

      <Section classes={`full-width ${style.block} ${style.stepEnd}`}>
        <SvgChallenge
          title="Auftrag 5 — die rote Kurve schreiben"
          target={T5_TARGET}
          start={T5_START}
          height={320}
        >
          Ein <code>Q</code> braucht vier Zahlen: zuerst den{" "}
          <strong>Kontrollpunkt</strong>, dann den <strong>Endpunkt</strong>.
          Die Kurve berührt den Kontrollpunkt nie — sie wird nur zu ihm
          hingezogen.
        </SvgChallenge>
      </Section>

      {/* ===================== Frei üben ===================== */}

      <StepBreak />

      <Section classes="exercise">
        <h2>Frei üben</h2>

        <p>Die besten Übungen vor einer Prüfung:</p>

        <ul>
          <li>
            Schreibe eine Grafik ab, decke den Code zu und baue sie{" "}
            <strong>aus dem Gedächtnis</strong> neu.
          </li>
          <li>
            Baue in <code>haus.svg</code> ein Haus aus <code>rect</code>,{" "}
            <code>polygon</code> (Dach) und <code>line</code> (Weg) — und
            zeichne es vorher auf Papier.
          </li>
          <li>
            Ändere in <code>pfade.svg</code> nur den{" "}
            <strong>Kontrollpunkt</strong> und beobachte, wie sich die Kurve
            bewegt.
          </li>
        </ul>
      </Section>

      <Section classes={`full-width ${style.block}`}>
        <h3>Die SVG-Werkstatt</h3>

        <SvgStudio
          storageKey="uebungsarena"
          initialFiles={STUDIO_FILES}
          height={480}
        />
      </Section>

      <section className={style.stepStart}>
        <h2>Weiter geht's</h2>
        <p>
          Teste dich im{" "}
          <Link to="/fms/binaria/vektoria/uebungsarena/quiz">
            Quiz der Übungsarena
          </Link>
          .
        </p>
        <p>
          Danach wartet der letzte Kampf:{" "}
          <Link to="/fms/svg-endboss">Der Vektorfürst</Link>.
        </p>
        <p>
          <Link to="/fms/binaria/vektoria">
            ← Zurück zur Karte von Vektoria
          </Link>
        </p>
      </section>
    </>
  );
}
