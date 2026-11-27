import En from "@components/En";
import { DMath, Math as Tex } from "@components/Katex.jsx";
import LearningGoals from "@components/LearningGoals";
import BaumLesen from "@components/ml/BaumLesen";
import BaumWachstum from "@components/ml/BaumWachstum";
import DecisionTreeLab from "@components/ml/DecisionTreeLab";
import GiniSplit from "@components/ml/GiniSplit";
import ScrollSection from "@components/ScrollSection";

export default function KIEntscheidungsbaeume() {
  return (
    <>
      <div className="title-slide">
        <h1>Entscheidungsbäume</h1>
        <h2>Klassifizieren mit Ja/Nein-Fragen</h2>
      </div>

      {/* ── 1. Die Idee ───────────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Denken in Ja/Nein-Fragen</h2>
          <p>
            Wer Fische von Hand sortiert, denkt in Fragen: «Ist er länger als 38
            cm? Ja → dann schau noch die Haut an. Ist sie heller als 0,55? Ja →
            Lachs.»
          </p>
          <p>
            Genau diese Denkweise ist ein <strong>Entscheidungsbaum</strong>{" "}
            <En>decision tree</En>: eine Folge von Ja/Nein-Fragen, an deren Ende
            eine Antwort steht. Das ist die erste Antwort auf unsere Frage nach
            der <strong>Form</strong> der Grenze.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Was das im Merkmalsraum bedeutet</h2>
          <p>
            Jede Frage vergleicht ein Merkmal mit einer Zahl. Im Bild ist das
            ein <strong>waagrechter oder senkrechter Schnitt</strong>{" "}
            <En>split</En> — schräge Linien kann ein Baum nicht ziehen.
          </p>
          <p>
            Nach mehreren Schnitten zerfällt die Fläche in lauter{" "}
            <strong>Rechtecke</strong>, und in jedem Rechteck — im Baum ein{" "}
            <strong>Blatt</strong> <En>leaf</En> — gilt eine feste Antwort.
            Beliebig viele Rechtecke sind erlaubt — auch solche, die gar nicht
            zusammenhängen.
          </p>
        </section>
      </ScrollSection>

      <BaumLesen />

      <ScrollSection>
        <section>
          <h2>Warum ausgerechnet Bäume?</h2>
          <p>
            Weil man das Ergebnis <em>lesen</em> kann. Bei einem neuronalen Netz
            mit hunderten Gewichten kann niemand sagen, warum es sich so
            entschieden hat. Beim Baum folgt man einfach dem Pfad.
          </p>
          <p>
            Deshalb setzt man Bäume dort ein, wo eine Begründung Pflicht ist:
            bei Kreditvergaben, in der Medizin, vor Gericht.
          </p>
          <p>
            Zwei Dinge sind noch offen:{" "}
            <strong>Welche Frage stellt man zuerst?</strong> Und{" "}
            <strong>wann hört man auf zu fragen?</strong>
          </p>
        </section>
      </ScrollSection>

      {/* ── 2. Gini ──────────────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Eine gute Frage macht reine Töpfe</h2>
          <p>
            Eine Frage teilt die Fische in zwei Töpfe. Gut ist eine Frage genau
            dann, wenn die Töpfe danach <strong>reiner</strong> sind als vorher
            — im Idealfall liegen in einem Topf nur Lachse, im anderen nur
            Barsche.
          </p>
          <p>
            Damit eine Maschine zwei Fragen vergleichen kann, muss «rein» eine
            Zahl sein. Das ist unser <strong>Gütemass</strong>, hier ein Mass
            für die <strong>Unreinheit</strong> <En>impurity</En>.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Der Gini-Index</h2>
          <p>
            Sind <Tex>{"p_0"}</Tex> und <Tex>{"p_1"}</Tex> die Anteile der
            beiden Arten in einem Topf, so ist
          </p>
          <DMath>{"G = 1 - p_0^2 - p_1^2"}</DMath>
          <p>
            Dahinter steckt die Frage: Wie wahrscheinlich vertue ich mich, wenn
            ich in diesem Topf blind rate? Bei einem sortenreinen Topf (
            <Tex>{"p_1 = 1"}</Tex>) ist <Tex>{"G = 0"}</Tex>, bei halb/halb ist{" "}
            <Tex>{"G = 0{,}5"}</Tex> — schlechter geht es bei zwei Klassen
            nicht.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Zwei Töpfe, ein Wert</h2>
          <p>
            Weil eine Frage zwei Töpfe erzeugt, nimmt man den{" "}
            <strong>gewichteten Durchschnitt</strong> der beiden Gini-Werte,
            wobei <Tex>{"n_L"}</Tex> und <Tex>{"n_R"}</Tex> die Anzahl Fische im
            jeweiligen Topf sind:
          </p>
          <DMath>
            {
              "G_{\\text{nachher}} = \\frac{n_L}{n}\\,G_L + \\frac{n_R}{n}\\,G_R"
            }
          </DMath>
          <p>
            Die Differenz{" "}
            <Tex>{"G_{\\text{vorher}} - G_{\\text{nachher}}"}</Tex> heisst{" "}
            <strong>Informationsgewinn</strong> <En>information gain</En>.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Probiere den besten Schnitt</h2>
          <p>
            Verschiebe die Schwelle und beobachte, wo der Informationsgewinn am
            grössten wird.
          </p>
        </section>
      </ScrollSection>

      <GiniSplit />

      <ScrollSection>
        <section>
          <h2>Optimieren heisst hier: alles durchprobieren</h2>
          <p>
            Der Algorithmus probiert stur <em>alle</em> Merkmale und{" "}
            <em>alle</em> sinnvollen Schwellen durch und nimmt die Frage mit dem
            grössten Gewinn. Kein raffinierter Trick — nur sehr schnelles
            Durchprobieren. Weil immer nur der momentan beste Schnitt genommen
            wird, heisst das Vorgehen <strong>gierig</strong> <En>greedy</En>.
          </p>
          <p>
            Statt des Gini-Index <En>Gini impurity</En> wird oft die{" "}
            <strong>Entropie</strong> <En>entropy</En>{" "}
            <Tex>{"H = -p_0\\log_2 p_0 - p_1 \\log_2 p_1"}</Tex> benutzt. Sie
            misst dasselbe in Bit und liefert fast immer dieselben Bäume.
          </p>
        </section>
      </ScrollSection>

      {/* ── 3. Rekursion ─────────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Vom Split zum Baum: Rekursion</h2>
          <p>
            Nach der ersten Frage stehen zwei Töpfe da. Mit jedem Topf macht man
            nun genau dasselbe noch einmal: beste Frage suchen, aufteilen,
            weiter. Der Algorithmus ruft sich selbst auf — ein{" "}
            <strong>rekursives Verfahren</strong> <En>recursive splitting</En>,
            wie wir es von Quicksort kennen.
          </p>
          <p>
            Im Bild unten siehst du genau das: Jeder Klick zerteilt{" "}
            <em>einen</em> Bereich — nie das ganze Bild — in zwei reinere
            Hälften.
          </p>
          <p>Abgebrochen wird, wenn eine dieser Bedingungen eintritt:</p>
          <ul>
            <li>
              Der Topf ist sortenrein (<Tex>{"G = 0"}</Tex>).
            </li>
            <li>Die maximale Tiefe ist erreicht.</li>
            <li>Es sind zu wenige Fische übrig.</li>
            <li>Keine Frage bringt einen Gewinn.</li>
          </ul>
        </section>
      </ScrollSection>

      <BaumWachstum />

      <ScrollSection>
        <section>
          <h2>Lass den Baum wachsen</h2>
          <p>
            Erhöhe die Tiefe Schritt für Schritt und beobachte, wie sich die
            Grenze verändert.
          </p>
        </section>
      </ScrollSection>

      <DecisionTreeLab />

      {/* ── 4. Überanpassung ─────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Das Problem: Auswendiglernen</h2>
          <p>
            Lässt man den Baum unbegrenzt wachsen, bekommt fast jeder
            Trainingsfisch sein eigenes Rechteck. Auf den Trainingsdaten macht
            er dann <strong>keinen einzigen Fehler</strong> — und liegt bei
            neuen Fischen trotzdem daneben.
          </p>
          <p>
            Das ist <strong>Überanpassung</strong> <En>overfitting</En>: Das
            Modell hat die Beispiele auswendig gelernt statt die Regel dahinter.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Gegenmittel — und die offene Frage</h2>
          <p>
            Gegen Überanpassung hilft, den Baum klein zu halten: Tiefe
            begrenzen, eine Mindestzahl Fische pro Blatt verlangen, oder einen
            grossen Baum nachträglich <strong>zurückschneiden</strong>{" "}
            <En>pruning</En>. Das Gegenteil ist genauso schlecht: Ein Baum der
            Tiefe 1 — ein <strong>Entscheidungsstumpf</strong>{" "}
            <En>decision stump</En> — ist <strong>unterangepasst</strong>{" "}
            <En>underfitting</En>.
          </p>
          <p>
            Bleibt ein unangenehmer Befund: Tauscht man nur wenige
            Trainingsfische aus, sieht der ganze Baum anders aus. Was tut man
            gegen ein so <em>wackeliges</em> Modell? Das ist das nächste
            Kapitel.
          </p>
        </section>
      </ScrollSection>

      <LearningGoals>
        <ul>
          <li>
            Ich kann einen Entscheidungsbaum als Folge von Ja/Nein-Fragen lesen
            und für einen gegebenen Datenpunkt die Vorhersage von Hand
            bestimmen.
          </li>
          <li>
            Ich kann den Gini-Index einer Punktmenge berechnen und erklären, was
            der Wert bedeutet.
          </li>
          <li>
            Ich kann für zwei vorgeschlagene Fragen ausrechnen, welche den
            grösseren Informationsgewinn bringt.
          </li>
          <li>
            Ich kann beschreiben, wie ein Baum rekursiv aufgebaut wird, und die
            Abbruchbedingungen nennen.
          </li>
          <li>
            Ich kann erklären, warum ein Entscheidungsbaum den Merkmalsraum in
            Rechtecke zerlegt, und daraus ableiten, welche Grenzen er nicht
            ziehen kann.
          </li>
          <li>
            Ich kann Überanpassung <En bare>overfitting</En> und Unteranpassung{" "}
            <En bare>underfitting</En> an Trainings- und Testfehler erkennen und
            je zwei Gegenmassnahmen nennen.
          </li>
        </ul>
      </LearningGoals>
    </>
  );
}
