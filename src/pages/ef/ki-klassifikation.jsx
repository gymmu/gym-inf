import En from "@components/En";
import { Math as Tex } from "@components/Katex.jsx";
import LearningGoals from "@components/LearningGoals";
import FishGrenze from "@components/neural/FishGrenze";
import FishProjektion from "@components/neural/FishProjektion";
import FishScanner from "@components/neural/FishScanner";
import ScrollSection from "@components/ScrollSection";

export default function KIKlassifikation() {
  return (
    <>
      <div className="title-slide">
        <h1>Lernen aus Daten</h1>
        <h2>Das Grundproblem der Klassifikation</h2>
      </div>

      {/* ── Der Bruch: vom Planen zum Lernen ─────────────────── */}
      <ScrollSection>
        <section>
          <h2>Vom Planen zum Lernen</h2>
          <p>
            Bisher kannte die Maschine die Regeln der Welt: den Graphen, die
            Karte, den Spielbaum. Ihre Aufgabe war es, darin{" "}
            <strong>zu suchen</strong> — das Wissen war gegeben, gerechnet wurde
            der Weg.
          </p>
          <p>
            Jetzt kippt die Lage. Es gibt keine Regel mehr, die jemand
            aufschreiben könnte — es gibt nur noch <strong>Beispiele</strong>.
            Die Maschine muss die Regel selbst finden. Das ist{" "}
            <strong>maschinelles Lernen</strong> <En>machine learning</En>.
          </p>
        </section>
      </ScrollSection>

      {/* ── Das Beispiel ─────────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Die Fischfabrik</h2>
          <p>
            Auf einem Fliessband liegen <strong>Barsche</strong> und{" "}
            <strong>Lachse</strong> durcheinander, eine Maschine soll sie
            auseinandersortieren. Zu jeder Eingabe gehört eine von wenigen
            Antworten — das nennt man <strong>Klassifikation</strong>{" "}
            <En>classification</En>.
          </p>
          <p>
            Versuch einmal, die Regel hinzuschreiben. «Lachse sind grösser»
            stimmt meistens, aber nicht immer. «Lachse sind heller» auch. Genau
            darum geht es: Die Regel steckt in den Fischen, nicht in unserem
            Kopf.
          </p>
          <p>
            Der erste Schritt ist deshalb nicht Rechnen, sondern{" "}
            <strong>Messen</strong>.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Schritt 1: messen</h2>
          <p>
            Schau zu, wie der Scanner aus jedem Fisch zwei Zahlen macht — und
            wie derselbe Fisch rechts zu einem Punkt wird.
          </p>
        </section>
      </ScrollSection>

      <FishScanner />

      {/* ── Begriffe ─────────────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Merkmal und Merkmalsraum</h2>
          <p>
            Die gemessenen Grössen heissen <strong>Merkmale</strong>{" "}
            <En>features</En>: hier die Länge in Zentimetern und die Helligkeit
            der Haut. Aus einem Fisch wird dadurch ein Zahlenpaar, zum Beispiel{" "}
            <Tex>{"(42{,}3\\ \\text{cm};\\ 0{,}66)"}</Tex>.
          </p>
          <p>
            Solche Paare kann man zeichnen: ein Merkmal auf die x-Achse, das
            andere auf die y-Achse. Diese Zeichenfläche ist der{" "}
            <strong>Merkmalsraum</strong> <En>feature space</En>, und jeder
            Fisch ist darin genau ein <strong>Punkt</strong> <En>data point</En>
            .
          </p>
          <p>
            Im Unterricht sagen wir beides: Merkmalsraum und{" "}
            <En bare>feature space</En> meinen dasselbe — in der Literatur und
            in jeder Bibliothek steht der englische Begriff.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Die Sprache des Fachs</h2>
          <ul>
            <li>
              <strong>Merkmal</strong> <En>feature</En> — eine gemessene Zahl
              pro Objekt.
            </li>
            <li>
              <strong>Label (Etikett)</strong> <En>label</En> — die richtige
              Antwort, hier die Art.
            </li>
            <li>
              <strong>Trainingsdaten</strong> <En>training data</En> — Beispiele{" "}
              <em>mit</em> Label.
            </li>
            <li>
              <strong>Modell</strong> <En>model</En> — die gefundene Regel.
            </li>
            <li>
              <strong>Vorhersage</strong> <En>prediction</En> — was das Modell
              für einen neuen Fisch sagt.
            </li>
          </ul>
        </section>
      </ScrollSection>

      {/* ── Daten untersuchen ────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Schritt 2: die Daten anschauen</h2>
          <p>
            Bevor man irgendein Verfahren anwirft, schaut man sich die Daten an.
            Die erste Frage lautet: Genügt vielleicht schon{" "}
            <strong>eine einzige</strong> Messgrösse?
          </p>
        </section>
      </ScrollSection>

      <FishProjektion />

      <ScrollSection>
        <section>
          <h2>Zwei Zahlen sind mehr als zweimal eine</h2>
          <p>
            Einzeln überlappen sich die Arten in beiden Messgrössen — jede Regel
            mit nur einem Schwellwert macht zwangsläufig Fehler.
          </p>
          <p>
            Trägt man beide Zahlen gleichzeitig ein, liegen die Arten plötzlich
            in zwei getrennten Gebieten. Die Information steckt im{" "}
            <em>Zusammenspiel</em> der Merkmale.
          </p>
        </section>
      </ScrollSection>

      {/* ── Separierbarkeit ──────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Schritt 3: eine Grenze ziehen</h2>
          <p>
            Zieh im Diagramm von Hand eine Linie, die die beiden Arten trennt.
          </p>
        </section>
      </ScrollSection>

      <FishGrenze />

      <ScrollSection>
        <section>
          <h2>Das Problem: es gibt zu viele Grenzen</h2>
          <p>
            Klassifizieren heisst also: Der Merkmalsraum wird in Gebiete
            aufgeteilt, und ein neuer Punkt bekommt die Antwort des Gebiets, in
            dem er landet.
          </p>
          <p>
            Von Hand ging das leicht. Aber <em>unendlich viele</em> Linien sind
            gleich gut, und bei 50 Merkmalen kann niemand mehr etwas zeichnen.
            Damit eine Maschine das selbst kann, braucht sie zwei Dinge: eine
            erlaubte <strong>Form</strong> für die Grenze{" "}
            <En>decision boundary</En> und ein <strong>Gütemass</strong>{" "}
            <En>loss function</En>, das zwei Grenzen vergleichbar macht.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Die drei Fragen</h2>
          <p>
            Jedes Verfahren der nächsten Kapitel beantwortet dieselben drei
            Fragen — nur jedes Mal anders:
          </p>
          <ul>
            <li>
              <strong>Form</strong> <En>hypothesis space</En>: Welche Grenzen
              darf das Modell überhaupt zeichnen?
            </li>
            <li>
              <strong>Gütemass</strong> <En>loss function</En>: Woran misst man,
              ob eine Grenze gut ist?
            </li>
            <li>
              <strong>Optimierung</strong> <En>optimization</En>: Wie findet man
              die beste Grenze automatisch?
            </li>
          </ul>
          <p>
            Als Erstes antwortet darauf das lesbarste aller Verfahren: der{" "}
            <strong>Entscheidungsbaum</strong> <En>decision tree</En>.
          </p>
        </section>
      </ScrollSection>

      <LearningGoals>
        <ul>
          <li>
            Ich kann erklären, worin sich Lernen aus Daten vom Suchen und Planen
            unterscheidet.
          </li>
          <li>
            Ich kann die Begriffe Merkmal <En bare>feature</En>, Merkmalsraum{" "}
            <En bare>feature space</En>, Label, Trainingsdaten{" "}
            <En bare>training data</En>, Modell <En bare>model</En> und
            Vorhersage <En bare>prediction</En> am Fischbeispiel erklären.
          </li>
          <li>
            Ich kann aus Messwerten einen Punkt im Merkmalsraum eintragen und
            umgekehrt einen Punkt lesen.
          </li>
          <li>
            Ich kann begründen, warum ein einzelnes Merkmal hier nicht genügt,
            zwei zusammen aber schon.
          </li>
          <li>
            Ich kann Klassifikation <En bare>classification</En> als Aufteilung
            des Merkmalsraums <En bare>feature space</En> in Gebiete
            beschreiben.
          </li>
          <li>
            Ich kann die drei Fragen nennen, die jedes Klassifikationsverfahren
            beantworten muss.
          </li>
        </ul>
      </LearningGoals>
    </>
  );
}
