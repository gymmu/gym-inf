import style from "./Navbar.module.css";
import NavLink from "./NavLink";

export default function FmsIndex() {
  const showAll =
    typeof window !== "undefined" &&
    window.localStorage.getItem("showAllIndex") === "true";

  return (
    <div className={style.navList}>
      <section>
        <h2>Binaria</h2>
        <NavLink to="/fms/binaria" className={style.quizLink}>
          🗺️ Karte von Binaria
        </NavLink>
      </section>
      <section>
        <h2>BYOD</h2>
        <ol className={style.nav}>
          <NavLink to="byod">Grundinstallation</NavLink>
        </ol>
      </section>
      <section>
        <h2>Microsoft Word</h2>
        <ol className={style.nav}>
          <NavLink to="/fms/word">Einstieg in Word</NavLink>
        </ol>
      </section>
      <section>
        <h2>1. Klasse</h2>
        <NavLink to="fms/byte-quiz" className={style.quizLink}>
          🧩 Quiz: Bau dein Byte
        </NavLink>
        <ol className={style.nav}>
          <div>
            Einführung
            <ol>
              <NavLink to="fms/biit-story">
                Willkommen in der Welt der Bits
              </NavLink>
              <NavLink to="fms/von-neumann-story">
                Wie ein Computer denkt
              </NavLink>
              <NavLink to="fms/svg-story">Willkommen in Vektoria</NavLink>
              <NavLink to="fms/svg-kreis">Kreise (SVG)</NavLink>
              <NavLink to="fms/svg-rechteck">Rechtecke (SVG)</NavLink>
              <NavLink to="fms/svg-formen-boss">
                Zwischenboss: Formenwächter
              </NavLink>
              <NavLink to="fms/svg-linie">Linien (SVG)</NavLink>
              <NavLink to="fms/svg-polyline">Linienzüge (SVG)</NavLink>
              <NavLink to="fms/svg-polygon">Vielecke (SVG)</NavLink>
              <NavLink to="fms/svg-linien-boss">
                Zwischenboss: Linienmeister
              </NavLink>
              <NavLink to="fms/svg-pfade-1">Pfade: gerade Wege (SVG)</NavLink>
              <NavLink to="fms/svg-pfade-2">Pfade: Kurven (SVG)</NavLink>
              <NavLink to="fms/svg-pfade-boss">
                Zwischenboss: Pfadmeister
              </NavLink>
              <NavLink to="fms/svg-mix">Übungsarena (SVG)</NavLink>
              <NavLink to="fms/svg-endboss">Endboss: Vektorfürst</NavLink>
              {showAll && (
                <>
                  <NavLink to="fms/hardware">Computer Hardware</NavLink>
                  <NavLink to="fms/binary">Binärsystem</NavLink>
                  <NavLink to="fms/Hex">Hexadezimalsystem</NavLink>
                  <NavLink to="information">Daten und Informationen</NavLink>
                  <NavLink to="colors">Farben</NavLink>
                </>
              )}
            </ol>
          </div>
          {showAll && (
            <>
              <div>
                Bilder
                <ol>
                  <NavLink to="pictures">Bilder</NavLink>
                  <NavLink to="fms/svg">SVG</NavLink>
                  <NavLink to="fms/svg-line">Linien</NavLink>
                  <NavLink to="fms/svg-path">Pfade</NavLink>
                  <NavLink to="fms/svg-aufgaben">Aufgaben</NavLink>
                  <NavLink to="fms/svg-path-2">Pfade 2.0</NavLink>
                  <NavLink to="fms/svg-transformation">
                    Transformationen
                  </NavLink>
                  <NavLink to="fms/svg-animation">Animationen</NavLink>
                </ol>
              </div>
              <div>
                Internet und Sicherheit
                <ol>
                  <NavLink to="fms/internet">Internet</NavLink>
                  <NavLink to="fms/internet-karte">Karte des Internets</NavLink>
                  <NavLink to="fms/internet-quiz">Quiz: Internet</NavLink>
                  <NavLink to="fms/vpn">VPN</NavLink>
                  <NavLink to="fms/vpn-quiz">Quiz: VPN</NavLink>
                  <NavLink to="fms/verschluesselung">Verschlüsselung</NavLink>
                  <NavLink to="fms/schluesselaustausch">
                    Schlüsselaustausch
                  </NavLink>
                  <NavLink to="fms/passwoerter">Passwörter</NavLink>
                </ol>
              </div>
              <div>
                Algorithmen
                <ol>
                  <NavLink to="/fms/algorithmen">Was sind Algorithmen?</NavLink>
                  <NavLink to="/fms/algorithmen-loops">Schleifen</NavLink>
                  <NavLink to="/fms/algorithmen-alltag">Alltag</NavLink>
                  <NavLink to="/fms/algorithmen-mathematik">Mathematik</NavLink>
                  <NavLink to="/fms/algorithmen-strings">Strings</NavLink>
                  <NavLink to="/fms/algorithmen-suchen">
                    Suchalgorithmen
                  </NavLink>
                  <NavLink to="/fms/algorithmen-sortieren">
                    Sortieralgorithmen
                  </NavLink>
                  <NavLink to="/fms/algorithmen-aufgaben">Aufgaben</NavLink>
                </ol>
              </div>
            </>
          )}
        </ol>
      </section>
      <section>
        <h2>2. Klasse</h2>
        <ol className={style.nav}>
          <div>
            Tabellenkalkulation
            <ol>
              <NavLink to="fms/excel">Einstieg in Excel</NavLink>
              <NavLink to="fms/excel-spielplan">
                Zusammenarbeit in Excel
              </NavLink>
            </ol>
          </div>
          {showAll && (
            <div>
              Webdesign
              <ol>
                <NavLink to="fms/html">Einstieg in HTML</NavLink>
                <NavLink to="fms/webdesign">Webdesign mit HTML</NavLink>
                <NavLink to="fms/javascript">Interaktive Webseiten</NavLink>
              </ol>
            </div>
          )}
        </ol>
      </section>
    </div>
  );
}
