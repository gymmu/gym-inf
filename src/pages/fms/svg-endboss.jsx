import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import SvgBossBattle from "@/components/gym/SvgBossBattle/SvgBossBattle";
import SvgChallenge from "@/components/gym/SvgChallenge/SvgChallenge";
import SvgPathMaze from "@/components/gym/SvgPathMaze/SvgPathMaze";
import SvgShapeArena from "@/components/gym/SvgShapeArena/SvgShapeArena";
import Section from "@/components/Section.jsx";
import boss from "./SvgEndboss.module.css";
import style from "./SvgKreis.module.css";

/**
 * Vektoria — Endboss "Der Vektorfürst".
 *
 * Der Fürst kämpft in vier Phasen. Jede Phase prüft ein Gebiet von Vektoria
 * und nutzt dafür das Widget des jeweiligen Zwischenbosses:
 *
 *   Phase 1  Formen   SvgBossBattle   circle, rect
 *   Phase 2  Linien   SvgShapeArena   line, polyline, polygon
 *   Phase 3  Pfade    SvgPathMaze     path (M, L, H, V, Q, C)
 *   Phase 4  Siegel   SvgChallenge    alles zusammen in einem Bild
 *
 * Besiegt ist er erst, wenn alle vier Phasen geschafft sind.
 */

/** Grosser Trenner zwischen zwei Phasen. */
function StepBreak({ label = "◆ ◆ ◆" }) {
  return (
    <div className={`full-width ${style.stepBreak}`} aria-hidden="true">
      <span>{label}</span>
    </div>
  );
}

const PHASES = ["formen", "linien", "pfade", "siegel"];

/** Abzeichen neben dem Phasentitel: offen oder geschafft. */
function Badge({ done, children }) {
  return (
    <span
      className={`${boss.phaseBadge} ${done ? boss.phaseDone : ""}`}
      title={done ? "geschafft" : "offen"}
    >
      {done ? "✓ geschafft" : children}
    </span>
  );
}

// --- Phase 4: das Siegel des Vektorfürsten -------------------------------

const SEAL_TARGET = `<svg width="300" height="300">
  <rect x="20" y="20" width="260" height="260"
        fill="none" stroke="#928374" stroke-width="8" />
  <circle cx="150" cy="150" r="90" fill="#fabd2f" />
  <polygon points="150,70 230,150 150,230 70,150" fill="#fb4934" />
  <path d="M 60 150 Q 150 40 240 150"
        fill="none" stroke="#282828" stroke-width="6" />
  <polyline points="60,265 110,235 160,265 210,235"
            fill="none" stroke="#83a598" stroke-width="6" />
</svg>`;

const SEAL_START = `<svg width="300" height="300">

</svg>`;

export default function SvgEndboss() {
  const [beaten, setBeaten] = useState(() => new Set());

  const defeat = useCallback((phase) => {
    setBeaten((old) => {
      if (old.has(phase)) return old;
      const next = new Set(old);
      next.add(phase);
      return next;
    });
  }, []);

  const onFormen = useCallback(() => defeat("formen"), [defeat]);
  const onLinien = useCallback(() => defeat("linien"), [defeat]);
  const onPfade = useCallback(() => defeat("pfade"), [defeat]);
  const onSiegel = useCallback(() => defeat("siegel"), [defeat]);

  const done = beaten.size;
  const life = Math.max(0, 100 - (done / PHASES.length) * 100);
  const won = done === PHASES.length;

  return (
    <>
      <div className="page-header">
        <h1>Endboss — Der Vektorfürst</h1>
      </div>

      <p>
        Ganz am Ende von Vektoria, hinter der Übungsarena, thront der{" "}
        <strong>Vektorfürst</strong>. Er hat alle Formen des Landes erschaffen —
        und er gibt sie nur frei, wenn du beweist, dass du sie beherrschst.
      </p>

      <p>
        Der Kampf geht über <strong>vier Phasen</strong>. Jede Phase, die du
        schaffst, kostet ihn einen Viertel seiner Kraft. Du darfst die Phasen in
        beliebiger Reihenfolge und beliebig oft angehen — aber besiegt ist er
        erst, wenn alle vier erledigt sind.
      </p>

      <div className={boss.bossBar}>
        <span className={boss.bossName}>👑 Der Vektorfürst</span>
        <span
          className={boss.life}
          role="img"
          aria-label={`Kraft des Vektorfürsten: ${Math.round(life)} Prozent`}
        >
          <span className={boss.lifeFill} style={{ width: `${life}%` }} />
        </span>
        <span className={boss.lifeText}>
          {done} / {PHASES.length} Phasen geschafft
        </span>
      </div>

      {won && (
        <div className={boss.victory}>
          <h2>🏆 Der Vektorfürst ist besiegt!</h2>
          <p>
            Du hast Formen, Linien, Vielecke, Pfade und Kurven in einem einzigen
            Kampf gemeistert. Vektoria gehört dir — und für die Prüfung bist du
            bereit.
          </p>
          <p>
            <Link to="/fms/binaria">← Weiter auf der Karte von Binaria</Link>
          </p>
        </div>
      )}

      {/* ===================== Phase 1 ===================== */}

      <StepBreak label="PHASE 1" />

      <Section classes={style.stepStart}>
        <p className={style.eyebrow}>Phase 1 von 4</p>
        <div className={boss.phaseHead}>
          <h2>Die Formen — Kreise und Rechtecke</h2>
          <Badge done={beaten.has("formen")}>Formen</Badge>
        </div>

        <p>
          Der Fürst ruft den <strong>Formenwächter</strong> zurück. Drei Bilder
          aus <code>&lt;circle&gt;</code> und <code>&lt;rect&gt;</code> musst du
          exakt nachbauen — Position, Grösse und Farbe.
        </p>
      </Section>

      <Section classes={`full-width ${style.block} ${style.stepEnd}`}>
        <SvgBossBattle rounds={3} onVictory={onFormen} />
      </Section>

      {/* ===================== Phase 2 ===================== */}

      <StepBreak label="PHASE 2" />

      <Section classes={style.stepStart}>
        <p className={style.eyebrow}>Phase 2 von 4</p>
        <div className={boss.phaseHead}>
          <h2>Die Linien — line, polyline und polygon</h2>
          <Badge done={beaten.has("linien")}>Linien</Badge>
        </div>

        <p>
          Jetzt rollt der Ball: Platziere <code>&lt;line&gt;</code>,{" "}
          <code>&lt;polyline&gt;</code> und <code>&lt;polygon&gt;</code> so,
          dass der Ball sie alle trifft, ohne an die Wand zu prallen.
        </p>
      </Section>

      <Section classes={`full-width ${style.block} ${style.stepEnd}`}>
        <SvgShapeArena onVictory={onLinien} />
      </Section>

      {/* ===================== Phase 3 ===================== */}

      <StepBreak label="PHASE 3" />

      <Section classes={style.stepStart}>
        <p className={style.eyebrow}>Phase 3 von 4</p>
        <div className={boss.phaseHead}>
          <h2>Die Pfade — durchs Labyrinth</h2>
          <Badge done={beaten.has("pfade")}>Pfade</Badge>
        </div>

        <p>
          Führe Pfadi mit einer selbst geschriebenen Weganweisung (
          <code>d</code>) durch das Labyrinth bis zum Stern — mit <code>L</code>
          , <code>H</code>, <code>V</code>, <code>Q</code> oder <code>C</code>.
        </p>
      </Section>

      <Section classes={`full-width ${style.block} ${style.stepEnd}`}>
        <SvgPathMaze onVictory={onPfade} />
      </Section>

      {/* ===================== Phase 4 ===================== */}

      <StepBreak label="PHASE 4" />

      <Section classes={style.stepStart}>
        <p className={style.eyebrow}>Phase 4 von 4</p>
        <div className={boss.phaseHead}>
          <h2>Das Siegel — alles in einem Bild</h2>
          <Badge done={beaten.has("siegel")}>Siegel</Badge>
        </div>

        <p>
          Zum Schluss verlangt der Fürst sein <strong>Siegel</strong>. Es
          besteht aus fünf Elementen, die du von Hand in den leeren Rahmen
          schreibst (Leinwand <code>300 × 300</code>):
        </p>

        <ol>
          <li>
            <code>&lt;rect&gt;</code> als Rahmen: Ecke (20 / 20), 260 breit, 260
            hoch, <code>fill="none"</code>, Rand <code>#928374</code>, Breite 8.
          </li>
          <li>
            <code>&lt;circle&gt;</code>: Mittelpunkt (150 / 150), Radius 90,
            Füllung <code>#fabd2f</code>, kein Rand.
          </li>
          <li>
            <code>&lt;polygon&gt;</code> als Raute: (150 / 70), (230 / 150),
            (150 / 230), (70 / 150), Füllung <code>#fb4934</code>.
          </li>
          <li>
            <code>&lt;path&gt;</code> als Bogen: von (60 / 150) nach (240 / 150)
            mit Kontrollpunkt (150 / 40), <code>fill="none"</code>, Rand{" "}
            <code>#282828</code>, Breite 6.
          </li>
          <li>
            <code>&lt;polyline&gt;</code> ganz unten: (60 / 265), (110 / 235),
            (160 / 265), (210 / 235), <code>fill="none"</code>, Rand{" "}
            <code>#83a598</code>, Breite 6.
          </li>
        </ol>

        <p>
          <strong>Achtung Reihenfolge:</strong> Was später im Code steht, liegt
          oben. Die Raute muss also <em>nach</em> dem Kreis kommen, der Bogen{" "}
          <em>nach</em> der Raute.
        </p>
      </Section>

      <Section classes={`full-width ${style.block} ${style.stepEnd}`}>
        <SvgChallenge
          title="Das Siegel des Vektorfürsten"
          target={SEAL_TARGET}
          start={SEAL_START}
          height={400}
          onSolved={onSiegel}
        >
          Schreibe alle fünf Elemente in den Rahmen. Der Rand wird grün, sobald
          jedes Element an der richtigen Stelle steht.
        </SvgChallenge>
      </Section>

      <section className={style.stepStart}>
        <h2>Danach</h2>
        <p>
          Noch unsicher? Trainiere nochmals in der{" "}
          <Link to="/fms/svg-mix">Übungsarena</Link> oder schau in den Kapiteln
          nach: <Link to="/fms/svg-kreis">Kreisbucht</Link>,{" "}
          <Link to="/fms/svg-rechteck">Rechteckstadt</Link>,{" "}
          <Link to="/fms/svg-linie">Linienschlucht</Link>,{" "}
          <Link to="/fms/svg-polygon">Vieleckfeld</Link>,{" "}
          <Link to="/fms/svg-pfade-2">Kurventäler</Link>.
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
