import { Link } from "react-router-dom";
import { getYearsWithWorlds } from "@/data/binaria";
import style from "./Navbar.module.css";
import NavLink from "./NavLink";

/** Alle Kapitel einer Welt (Level werden in der Navigation flach dargestellt). */
function worldChapters(world) {
  return world.levels.flatMap((level) =>
    level.chapters.map((chapter) => ({ ...chapter, level })),
  );
}

/**
 * Ein Land von Binaria als Gruppe in der Navigation:
 * Überschrift (verlinkt auf die Levelkarte) + alle Kapitel in Kartenreihenfolge.
 */
function WorldGroup({ world, showAll }) {
  const hideChapters = world.chaptersHidden && !showAll;
  return (
    <div
      className={style.worldGroup}
      style={{ "--world-accent": world.accent }}
    >
      <Link to={`/fms/binaria/${world.id}`} className={style.worldLink}>
        <span className={style.worldIcon} aria-hidden="true">
          {world.icon}
        </span>
        <span className={style.worldText}>
          <span className={style.worldName}>{world.name}</span>
          <span className={style.worldSub}>{world.subtitle}</span>
        </span>
      </Link>
      {hideChapters ? (
        <p className={style.worldPending}>Kapitel folgen später</p>
      ) : (
        <ol className={style.worldChapters}>
          {worldChapters(world).map((chapter) => (
            <NavLink key={chapter.path} to={chapter.path}>
              {chapter.navTitle || chapter.title}
            </NavLink>
          ))}
        </ol>
      )}
    </div>
  );
}

export default function FmsIndex() {
  const showAll =
    typeof window !== "undefined" &&
    window.localStorage.getItem("showAllIndex") === "true";

  const years = getYearsWithWorlds();

  return (
    <div className={style.navList}>
      <section>
        <h2>Binaria</h2>
        <NavLink to="/fms/binaria" className={style.quizLink}>
          🗺️ Karte von Binaria
        </NavLink>
      </section>

      <section>
        <h2>Werkzeuge</h2>
        <ol className={style.nav}>
          <div>
            BYOD
            <ol>
              <NavLink to="byod">Grundinstallation</NavLink>
            </ol>
          </div>
          <div>
            Microsoft Word
            <ol>
              <NavLink to="/fms/word">Einstieg in Word</NavLink>
            </ol>
          </div>
        </ol>
      </section>

      {years.map((year) => (
        <section key={year.id}>
          <h2>
            {year.icon} {year.label}
          </h2>
          <p className={style.yearSubtitle}>{year.subtitle}</p>
          <ol className={style.worldList}>
            {year.worlds.map((world) => (
              <WorldGroup key={world.id} world={world} showAll={showAll} />
            ))}
          </ol>
        </section>
      ))}

      {showAll && (
        <section>
          <h2>Archiv &amp; Zusatzmaterial</h2>
          <ol className={style.nav}>
            <div>
              Grundlagen
              <ol>
                <NavLink to="fms/hardware">Computer Hardware</NavLink>
                <NavLink to="fms/binary">Binärsystem</NavLink>
                <NavLink to="fms/hex">Hexadezimalsystem</NavLink>
                <NavLink to="information">Daten und Informationen</NavLink>
                <NavLink to="colors">Farben</NavLink>
              </ol>
            </div>
            <div>
              Bilder (alte Kapitel)
              <ol>
                <NavLink to="pictures">Bilder</NavLink>
                <NavLink to="fms/svg">SVG</NavLink>
                <NavLink to="fms/svg-line">Linien</NavLink>
                <NavLink to="fms/svg-path">Pfade</NavLink>
                <NavLink to="fms/svg-aufgaben">Aufgaben</NavLink>
                <NavLink to="fms/svg-path-2">Pfade 2.0</NavLink>
                <NavLink to="fms/svg-transformation">Transformationen</NavLink>
                <NavLink to="fms/svg-animation">Animationen</NavLink>
              </ol>
            </div>
          </ol>
        </section>
      )}
    </div>
  );
}
