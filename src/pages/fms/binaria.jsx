import { useBinariaProgress } from "@components/Binaria/useBinariaProgress";
import WorldMap from "@components/Binaria/WorldMap";
import Section from "@components/Section.jsx";
import { Link } from "react-router-dom";
import { binariaWorlds, getYearsWithWorlds } from "@/data/binaria";

export default function Binaria() {
  const { getWorldState, currentWorldId } = useBinariaProgress();
  const currentWorld = binariaWorlds.find((w) => w.id === currentWorldId);
  const years = getYearsWithWorlds();

  return (
    <>
      <h2>Die Karte von Binaria</h2>
      <section>
        <p>
          Willkommen in <strong>Binaria</strong> — dem Land, in dem Biit zu
          Hause ist. Jedes Land auf der Karte ist ein Themengebiet, jedes Level
          darin ein Kapitel. Arbeite dich Schritt für Schritt vor: Biit zieht
          mit dir weiter.
        </p>
        <p>
          Die Karte ist in zwei Gebiete aufgeteilt: die Länder der{" "}
          <strong>1. Klasse</strong> und — hinter der Grenze — die Länder der{" "}
          <strong>2. Klasse</strong>.
        </p>
      </section>

      <WorldMap />

      <Section>
        <h2>Wo steht Biit gerade?</h2>
        <p>
          Biit wartet in <strong>{currentWorld?.name}</strong>:{" "}
          {currentWorld?.description}
        </p>
        <p>
          <Link to={`/fms/binaria/${currentWorld?.id}`}>
            → Weiter in {currentWorld?.name}
          </Link>
        </p>
      </Section>

      <section>
        <h2>Alle Länder</h2>
        {years.map((year) => (
          <div key={year.id}>
            <h3>
              {year.icon} {year.label} — {year.subtitle}
            </h3>
            <ul>
              {year.worlds.map((world) => {
                const state = getWorldState(world);
                return (
                  <li key={world.id}>
                    <Link to={`/fms/binaria/${world.id}`}>
                      {world.icon} {world.name}
                    </Link>{" "}
                    — {world.subtitle} ({state.done}/{state.chapters} Kapitel
                    verstanden)
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </section>

      <Section>
        <h2>So funktioniert die Karte</h2>
        <ul>
          <li>
            <strong>Zwei Gebiete:</strong> links die Länder der 1. Klasse,
            rechts die Länder der 2. Klasse.
          </li>
          <li>
            <strong>Land anklicken</strong> → du siehst die Levels des
            Themengebiets.
          </li>
          <li>
            <strong>Level anklicken</strong> → du siehst die Kapitel, die dazu
            gehören.
          </li>
          <li>
            Am Ende jedes Levels wartet ein <strong>kurzes Quiz</strong> (4–6
            Fragen). Sobald du es löst, gilt das Level als{" "}
            <strong>abgeschlossen</strong>.
          </li>
          <li>
            Je nach Ergebnis gibt es <strong>1 bis 3 Sterne</strong>: ⭐
            bestanden, ⭐⭐ gut, ⭐⭐⭐ (fast) alles richtig. Du kannst ein Quiz
            jederzeit wiederholen — dein bestes Ergebnis bleibt erhalten.
          </li>
          <li>
            <strong>Nichts ist gesperrt:</strong> Du kannst jedes Land und jedes
            Level jederzeit anschauen. Dein Fortschritt wird in diesem Browser
            gespeichert.
          </li>
          <li>
            <strong>Biit reist mit:</strong> Die Figur steht immer bei dem
            Level, das du gerade angewählt hast.
          </li>
          <li>
            Die Navigationsleiste oben bleibt bestehen — sie ist die Abkürzung
            für alle, die direkt zu einem Kapitel springen wollen.
          </li>
        </ul>
      </Section>
    </>
  );
}
