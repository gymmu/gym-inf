import En from "@components/En";
import { DMath, Math as Tex } from "@components/Katex.jsx";
import LearningGoals from "@components/LearningGoals";
import Leitfaden from "@components/Leitfaden";
import DeepNetBoundary from "@components/neural/DeepNetBoundary";
import DigitClassifier from "@components/neural/DigitClassifier";
import FishScanner from "@components/neural/FishScanner";
import FishScatter from "@components/neural/FishScatter";
import FishSeparator from "@components/neural/FishSeparator";
import NetzFluss from "@components/neural/NetzFluss";
import NeuronDiagram from "@components/neural/NeuronDiagram";
import NeuronLossCurve from "@components/neural/NeuronLossCurve";
import PerceptronPlayground from "@components/neural/PerceptronPlayground";
import PixelToVector from "@components/neural/PixelToVector";
import Rechenweg from "@components/Rechenweg";
import ScrollSection from "@components/ScrollSection";

/** Der rote Faden: vier Stationen, vier Fragen. */
const STATIONEN = [
  {
    kurz: "Grenze",
    frage: "Wie schreibt man eine Trennlinie als Rechnung auf?",
  },
  {
    kurz: "Neuron",
    frage: "Welches Rechenstück führt diese Rechnung aus?",
  },
  {
    kurz: "Lernen",
    frage: "Woher kommen die Gewichte, wenn sie niemand von Hand einstellt?",
  },
  {
    kurz: "Netz",
    frage: "Was tun, wenn eine einzige Gerade nicht ausreicht?",
  },
];

/** Stationsanzeige am Anfang eines Blocks. */
function Station({ nr }) {
  return <Leitfaden stationen={STATIONEN} aktiv={nr} />;
}

export default function KINeuronaleNetze() {
  return (
    <>
      <div className="title-slide">
        <h1>Neuronale Netze</h1>
        <h2>Von der Fischsortierung zur Ziffernerkennung</h2>
      </div>

      {/* ── 0. Einstieg ──────────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Dieselbe Aufgabe, noch ein Weg</h2>
          <p>
            Wir bleiben bei der Fischfabrik: Auf dem Fliessband liegen{" "}
            <strong>Barsche</strong> und <strong>Lachse</strong> durcheinander,
            ein Scanner misst bei jedem Fisch die <strong>Länge</strong> in
            Zentimetern und die <strong>Helligkeit</strong> der Haut. Diese
            beiden <strong>Merkmale</strong> <En>features</En> sollen genügen,
            um die Art zu bestimmen — eine <strong>Klassifikation</strong>{" "}
            <En>classification</En>.
          </p>
          <p>
            Bisher kam die Grenze aus Rechtecken (Baum), aus Nachbarn (k-NN)
            oder als Gerade mit maximalem Rand (SVM). Jetzt kommt das Verfahren,
            das sich beliebig ausbauen lässt: das{" "}
            <strong>künstliche Neuron</strong> <En>artificial neuron</En> — und
            daraus die <strong>neuronalen Netze</strong>{" "}
            <En>neural networks</En>, die hinter heutiger Bilderkennung und
            Sprachmodellen stecken.
          </p>
        </section>
      </ScrollSection>

      <FishScanner mitPlot={false} />

      {/* ── 0b. Der rote Faden ───────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Der rote Faden dieser Lektion</h2>
          <p>
            Die ganze Lektion hängt an <strong>einer</strong> Frage, die wir
            viermal in immer grösserem Massstab stellen:
          </p>
          <DMath>
            {
              "\\text{Wo verläuft die Grenze} \\;\\longrightarrow\\; \\text{und wie findet die Maschine sie selbst?}"
            }
          </DMath>
          <Leitfaden stationen={STATIONEN} />
        </section>
      </ScrollSection>

      {/* ══ STATION 1: die Grenze als Rechnung ════════════════ */}
      <ScrollSection>
        <section>
          <Station nr={0} />
          <h2>Kurze Wiederholung: der Merkmalsraum</h2>
          <p>
            Nach dem Scanner ist ein Fisch nur noch ein Zahlenpaar, zum Beispiel{" "}
            <Tex>{"(42{,}3\\ \\text{cm};\\ 0{,}66)"}</Tex>. Solche Paare lassen
            sich zeichnen: die eine Messgrösse wird zur <strong>x-Achse</strong>
            , die andere zur <strong>y-Achse</strong>. Jeder Fisch ist dann ein
            Punkt in dieser Zeichenfläche, dem <strong>Merkmalsraum</strong>{" "}
            <En>feature space</En>. Fische, deren Art wir schon kennen, färben
            wir ein — das sind die <strong>Trainingsdaten</strong>{" "}
            <En>training data</En>.
          </p>
        </section>
      </ScrollSection>

      <FishScatter />

      <ScrollSection>
        <section>
          <h2>Von der Geraden zur Null-Form</h2>
          <p>
            Im Merkmalsraum sieht man es sofort: Die beiden Arten liegen in
            verschiedenen Gebieten. Eine Sortierregel ist also nichts anderes
            als eine <strong>Linie</strong>, die diese Gebiete trennt. Eine
            Gerade kennen wir als <Tex>{"y = m\\,x + c"}</Tex>. Hier heissen die
            Achsen <Tex>{"x_1"}</Tex> (Länge) und <Tex>{"x_2"}</Tex>{" "}
            (Helligkeit). Diese Form sagt aber nur, <em>wo</em> die Linie liegt
            — noch nicht, auf welcher Seite ein Fisch ist. Also formen wir um:
          </p>
          <Rechenweg
            frage="Ziel: alles auf eine Seite bringen, damit rechts die 0 steht."
            schritte={[
              {
                formel: "x_2 = m\\,x_1 + c",
                umformung: "\\mid\\; -\\,m\\,x_1 - c",
                erklaerung: "Die gewohnte Geradengleichung.",
              },
              {
                formel: "-\\,m\\,x_1 + x_2 - c = 0",
                erklaerung:
                  "Jetzt steht links ein Ausdruck, den man für jeden Punkt ausrechnen kann.",
              },
              {
                formel: "w_1 x_1 + w_2 x_2 + b = 0",
                ziel: true,
                erklaerung: (
                  <>
                    Dieselbe Gerade, nur neu benannt: <Tex>{"w_1 = -m"}</Tex>,{" "}
                    <Tex>{"w_2 = 1"}</Tex>, <Tex>{"b = -c"}</Tex>.
                  </>
                ),
              },
            ]}
            fazit="Die Null-Form ist der Schlüssel: Sie macht aus einer Zeichnung eine Rechnung."
          />
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Das Vorzeichen entscheidet</h2>
          <p>
            Setzt man die Messwerte eines Fisches links ein, kommt eine Zahl
            heraus:
          </p>
          <DMath>
            {"z = w_1 \\cdot \\text{Länge} + w_2 \\cdot \\text{Helligkeit} + b"}
          </DMath>
          <p>
            Liegt der Fisch genau auf der Linie, ist <Tex>{"z = 0"}</Tex>. Auf
            der einen Seite wird <Tex>z</Tex> positiv, auf der anderen negativ.
            Damit wird aus der <em>Geometrie</em> («welche Seite?») eine{" "}
            <em>Rechnung</em> («welches Vorzeichen?»):
          </p>
          <DMath>
            {
              "z \\ge 0 \\Rightarrow \\text{Lachs} \\qquad z < 0 \\Rightarrow \\text{Barsch}"
            }
          </DMath>
          <p>
            <strong>Offen bleibt:</strong> Die Zahlen <Tex>{"w_1"}</Tex>,{" "}
            <Tex>{"w_2"}</Tex> und <Tex>b</Tex> von Hand zu suchen ist mühsam.
            Besser wäre, sie <strong>aus den Daten zu lernen</strong> — Station
            3.
          </p>
        </section>
      </ScrollSection>

      <FishSeparator />

      {/* ══ STATION 2: das künstliche Neuron ══════════════════ */}
      <ScrollSection>
        <section>
          <Station nr={1} />
          <h2>Das künstliche Neuron</h2>
          <p>
            Genau diese Rechnung führt ein <strong>künstliches Neuron</strong>{" "}
            aus, auch <strong>Perzeptron</strong> <En>perceptron</En> genannt.
            Nichts hindert uns daran, mehr als zwei Merkmale zu nehmen:
          </p>
          <DMath>{"z = w_1 x_1 + w_2 x_2 + \\dots + w_n x_n + b"}</DMath>
          <p>
            Jede Eingabe <Tex>{"x_i"}</Tex> hat ein <strong>Gewicht</strong>{" "}
            <En>weight</En> <Tex>{"w_i"}</Tex>: Es sagt, wie wichtig dieses
            Merkmal ist. Dazu kommt der <strong>Bias</strong> <En>bias</En>{" "}
            <Tex>b</Tex> — die Verschiebung, die von keiner Eingabe abhängt. Am
            Schluss macht die <strong>Aktivierungsfunktion</strong>{" "}
            <En>activation function</En> aus <Tex>z</Tex> die Antwort{" "}
            <Tex>{"\\hat{y}"}</Tex> (sprich «<em>y Dach</em>»):{" "}
            <Tex>{"\\hat{y} = 1"}</Tex> falls <Tex>{"z \\ge 0"}</Tex>, sonst{" "}
            <Tex>{"\\hat{y} = 0"}</Tex>. Das Dach bedeutet «geschätzt»: ohne
            Dach steht <Tex>y</Tex> für die <em>richtige</em> Antwort aus den
            Trainingsdaten, mit Dach für die <em>Vorhersage</em> des Neurons.
          </p>
        </section>
      </ScrollSection>

      <NeuronDiagram />

      <ScrollSection>
        <section>
          <h2>Gewichte von Hand einstellen</h2>
          <p>
            Im Widget unten können Sie die drei Zahlen selbst schieben und
            versuchen, die Fische zu trennen. Bei zwei Merkmalen geht das noch —
            bei 64 Pixeln eines Bildes niemals. Darum muss die Maschine die
            Gewichte selbst finden.
          </p>
          <p>
            Der Knopf «1 Lernschritt» macht genau das — und zeigt daneben die
            vollständige Rechnung dieses einen Schritts mit allen Zahlen. Mit
            einem Klick auf einen Punkt wählen Sie selbst, mit welchem Beispiel
            gelernt wird. Mit dem Regler <Tex>{"\\eta"}</Tex> lässt sich
            ausprobieren, wie gross die Korrekturen ausfallen sollen. Wie das
            zustande kommt, klären wir gleich in Station 3.
          </p>
        </section>
      </ScrollSection>

      <PerceptronPlayground />

      {/* ══ STATION 3: Lernen ═════════════════════════════════ */}
      <ScrollSection>
        <section>
          <Station nr={2} />
          <h2>Die Lernregel</h2>
          <p>
            Die Idee ist einfach: Man zeigt dem Neuron ein Trainingsbeispiel{" "}
            <Tex>{"(x_1; x_2)"}</Tex> mit der richtigen Antwort <Tex>y</Tex>,
            lässt es schätzen (<Tex>{"\\hat{y}"}</Tex>) und korrigiert nur dann,
            wenn Schätzung und Wunsch verschieden sind:
          </p>
          <DMath>
            {
              "\\begin{aligned} w_1 &\\leftarrow w_1 + \\eta\\,(y - \\hat{y})\\,x_1 \\\\ w_2 &\\leftarrow w_2 + \\eta\\,(y - \\hat{y})\\,x_2 \\\\ b\\;\\; &\\leftarrow b\\;\\; + \\eta\\,(y - \\hat{y}) \\end{aligned}"
            }
          </DMath>
          <p>
            Der Faktor <Tex>{"y - \\hat{y}"}</Tex> kann nur drei Werte annehmen:{" "}
            <Tex>0</Tex> (richtig — nichts passiert), <Tex>{"+1"}</Tex> (zu tief
            geschätzt) oder <Tex>{"-1"}</Tex> (zu hoch geschätzt). Die{" "}
            <strong>Lernrate</strong> <En>learning rate</En> <Tex>\eta</Tex>{" "}
            bestimmt, wie gross der Korrekturschritt ausfällt. Beim Bias steht
            kein <Tex>x</Tex>, weil er zu einer gedachten Eingabe 1 gehört.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Ein Lernschritt von Hand</h2>
          <ol>
            <li>
              <strong>Beispiel wählen</strong> — ein Punkt{" "}
              <Tex>{"(x_1; x_2)"}</Tex> mit richtiger Antwort <Tex>y</Tex>.
            </li>
            <li>
              <strong>Vorwärts rechnen</strong> —{" "}
              <Tex>{"z = w_1x_1 + w_2x_2 + b"}</Tex>.
            </li>
            <li>
              <strong>Vergleichen</strong> — <Tex>{"\\hat{y}"}</Tex> aus dem
              Vorzeichen von <Tex>z</Tex>, dann <Tex>{"y - \\hat{y}"}</Tex>. Ist
              das 0, ist der Schritt <strong>schon zu Ende</strong>.
            </li>
            <li>
              <strong>Korrigieren</strong> — drei kleine Additionen.
            </li>
          </ol>
          <p>
            Genau diese vier Schritte zeigt das Perzeptron-Widget oben bei jedem
            Klick auf «1 Lernschritt» mit allen Zahlen.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Was die Regel geometrisch tut</h2>
          <p>
            Liegt ein Beispiel auf der falschen Seite, wird der Punkt{" "}
            <Tex>{"(x_1, x_2)"}</Tex> auf die Gewichte addiert (oder abgezogen).
            Der Gewichtsvektor dreht sich dadurch etwas in Richtung dieses
            Punktes — und weil er senkrecht auf der Trennlinie steht,{" "}
            <strong>kippt die Linie</strong> so, dass der Punkt auf die richtige
            Seite rutscht.
          </p>
          <p>
            Ist der ganze Datensatz einmal durchlaufen, spricht man von einer{" "}
            <strong>Epoche</strong> <En>epoch</En>; danach beginnt man wieder
            von vorn.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Besser: den Fehler als Zahl messen</h2>
          <p>
            Die Regel oben kennt nur «richtig» oder «falsch» — nicht,{" "}
            <em>wie knapp</em> daneben. Darum ersetzt man den harten Schwellwert
            durch die weiche <strong>Sigmoid-Funktion</strong> <En>sigmoid</En>:
          </p>
          <DMath>
            {
              "\\hat{y} = \\sigma(z) = \\frac{1}{1 + e^{-z}} \\quad\\in\\; (0;\\,1)"
            }
          </DMath>
          <p>
            Statt 0 oder 1 kommt jetzt z.&nbsp;B. 0,73 heraus — eine{" "}
            <em>Sicherheit</em>. Der Abstand zur richtigen Antwort <Tex>y</Tex>{" "}
            ist dann messbar; gemittelt über alle <Tex>N</Tex>{" "}
            Trainingsbeispiele ergibt das die <strong>Fehlerfunktion</strong>{" "}
            <En>loss function</En>:
          </p>
          <DMath>
            {"L = \\frac{1}{N}\\sum_{j=1}^{N}\\big(\\hat{y}_j - y_j\\big)^2"}
          </DMath>
          <p>
            Quadriert wird, damit zu gross und zu klein gleich zählen und der
            Fehler nie negativ wird. Damit ist die Lernaufgabe neu formuliert:{" "}
            <strong>
              Suche die Gewichte, für die <Tex>L</Tex> möglichst klein wird.
            </strong>
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Bergab gehen</h2>
          <p>
            Jede Wahl der Gewichte ergibt einen Fehlerwert — zusammen eine{" "}
            <strong>Fehlerkurve</strong>. Lernen heisst: ihren Tiefpunkt suchen.
            Dafür genügt die Steigung an der aktuellen Stelle. Man geht immer
            ein Stück in die <em>Gegenrichtung</em> der Steigung — bergab:
          </p>
          <DMath>
            {"w \\leftarrow w - \\eta\\,\\frac{\\partial L}{\\partial w}"}
          </DMath>
          <p>
            Dieses Verfahren heisst <strong>Gradientenabstieg</strong>{" "}
            <En>gradient descent</En>. Ist die Steigung positiv, wird{" "}
            <Tex>w</Tex> kleiner; ist sie negativ, grösser; im Tiefpunkt ändert
            sich nichts mehr. In einem Netz passiert das gleichzeitig für{" "}
            <em>alle</em> Gewichte.
          </p>
        </section>
      </ScrollSection>

      <NeuronLossCurve />

      <ScrollSection>
        <section>
          <h2>Backpropagation — in einem Satz</h2>
          <p>
            Die Steigungen für alle Gewichte rechnet man nicht einzeln aus,
            sondern <strong>rückwärts</strong> durch das Netz: Am Ausgang steht
            der Fehler fest, und von dort wird er Schicht für Schicht auf die
            Gewichte davor verteilt. Das ist die{" "}
            <strong>
              <En bare>backpropagation</En>
            </strong>{" "}
            («Fehler-Rückführung»). Jeder Trainingsschritt besteht aus vier
            Phasen:
          </p>
          <ol>
            <li>
              <strong>Vorwärts</strong> <En>forward pass</En>: Schätzung{" "}
              <Tex>{"\\hat{y}"}</Tex> berechnen.
            </li>
            <li>
              <strong>Fehler messen</strong>:{" "}
              <Tex>{"L = (\\hat{y} - y)^2"}</Tex>.
            </li>
            <li>
              <strong>Rückwärts</strong> <En>backward pass</En>: den
              Fehleranteil jedes Gewichts bestimmen.
            </li>
            <li>
              <strong>Anpassen</strong>: jedes Gewicht ein Stück bergab
              schieben.
            </li>
          </ol>
          <p>
            Ob ein Netz 7 oder 7 Millionen Gewichte hat, ändert daran nichts —
            nur die Anzahl der Multiplikationen.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Ein Detail: normieren</h2>
          <p>
            Unsere Merkmale haben sehr verschiedene Grössenordnungen: Länge{" "}
            <Tex>{"20\\dots 60"}</Tex>, Helligkeit <Tex>{"0\\dots 1"}</Tex>. Im
            Lernschritt steht das Merkmal als Faktor drin — die Länge macht also
            viel grössere Sprünge als die Helligkeit, und eine einzige Lernrate
            passt nie für beide. Darum rechnet man alle Merkmale vorher auf
            denselben Bereich <Tex>{"0\\dots 1"}</Tex> um:
          </p>
          <DMath>
            {
              "x = \\frac{\\text{Messwert} - \\text{Minimum}}{\\text{Maximum} - \\text{Minimum}}"
            }
          </DMath>
          <p>
            Das heisst <strong>Normierung</strong> <En>normalisation</En>. Ein
            40&nbsp;cm langer Fisch wird so zu <Tex>{"(40-15)/50 = 0{,}5"}</Tex>
            . An den Daten ändert das nichts — die Punktwolke wird nur
            gleichmässig gestaucht.
          </p>
        </section>
      </ScrollSection>

      {/* ══ STATION 4: mehrere Schichten ══════════════════════ */}
      <ScrollSection>
        <section>
          <Station nr={3} />
          <h2>Neuronale Netze</h2>
          <p>
            Ein einzelnes Neuron kann nur eines: eine <strong>Gerade</strong>{" "}
            ziehen und sagen, auf welcher Seite ein Punkt liegt. Viele Daten
            lassen sich so aber nicht trennen — etwa wenn eine Klasse in der
            Mitte liegt und die andere ringsherum.
          </p>
          <p>
            Darum schaltet man Neuronen zu einem <strong>Netz</strong> zusammen,
            geordnet in Schichten:
          </p>
          <ul>
            <li>
              <strong>Eingabeschicht</strong>: die Merkmale{" "}
              <Tex>{"x_1, x_2, dots"}</Tex> — hier wird nichts gerechnet.
            </li>
            <li>
              <strong>Verborgene Schicht</strong> <En>hidden layer</En>: mehrere
              Neuronen, jedes mit eigenen Gewichten und eigenem Bias. Jedes
              zieht seine eigene Gerade; ihre Ausgaben sind{" "}
              <strong>neue, selbst erfundene Merkmale</strong>.
            </li>
            <li>
              <strong>Ausgabeschicht</strong>: ein Neuron, das aus diesen neuen
              Merkmalen die Antwort berechnet.
            </li>
          </ul>
          <p>
            Jedes Neuron rechnet genau wie bisher{" "}
            <Tex>{"sigma(w_1 x_1 + w_2 x_2 + dots + b)"}</Tex>. Gelernt wird
            auch genau wie bisher: Fehler messen, mit Backpropagation alle
            Steigungen bestimmen und alle Gewichte gleichzeitig bergab schieben.
          </p>
        </section>
      </ScrollSection>

      <NetzFluss />

      <ScrollSection>
        <section>
          <h2>Ohne und mit verborgener Schicht</h2>
          <p>
            Im Widget unten wird dasselbe Datenset zweimal gelernt: einmal von
            einem einzelnen Neuron (<strong>0 verborgene Neuronen</strong>),
            einmal von einem Netz mit verborgener Schicht.
          </p>
          <ul>
            <li>
              Ohne verborgene Schicht bleibt die Grenze immer eine{" "}
              <strong>Gerade</strong> — bei «zwei Wolken» reicht das, bei XOR
              und Ring nicht.
            </li>
            <li>
              Mit verborgener Schicht setzt das Ausgabeneuron die Geraden der
              verborgenen Neuronen zu einer <strong>krummen Grenze</strong>{" "}
              zusammen. Je mehr verborgene Neuronen, desto feiner kann sie
              werden.
            </li>
          </ul>
        </section>
      </ScrollSection>

      <DeepNetBoundary />

      {/* ── Ausblick: Ziffern ────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Ein Bild als Zahlenliste</h2>
          <p>
            Ein Neuron kann beliebig viele Eingaben haben. Für ein Bild heisst
            das: <strong>jeder Pixel ist eine Eingabe</strong>. Ein{" "}
            <Tex>{"8 \\times 8"}</Tex>-Bild wird zeilenweise ausgerollt zu einem
            Vektor mit 64 Zahlen zwischen 0 (weiss) und 1 (schwarz).
          </p>
          <DMath>
            {"\\text{Index} = \\text{Zeile} \\cdot 8 + \\text{Spalte}"}
          </DMath>
          <p>
            Alles danach ist dieselbe Rechnung wie beim Fisch, nur mit 64 statt
            2 Gewichten.
          </p>
        </section>
      </ScrollSection>

      <PixelToVector />

      <ScrollSection>
        <section>
          <h2>Zehn Neuronen statt einem</h2>
          <p>
            Für Ziffern brauchen wir nicht eine Antwort, sondern zehn: ein
            Neuron pro Ziffer. Jedes hat seine eigenen 64 Gewichte und sagt, wie
            gut das Bild zu «seiner» Ziffer passt. <strong>Softmax</strong>{" "}
            <En>softmax</En> macht aus diesen zehn Werten Wahrscheinlichkeiten,
            die zusammen 100 % ergeben.
          </p>
          <p>
            Die 650 Gewichte dieses Netzes stellt niemand von Hand ein — sie
            entstehen alle durch Gradientenabstieg aus Station 3.
          </p>
        </section>
      </ScrollSection>

      <DigitClassifier />

      <LearningGoals>
        <ul>
          <li>
            Ich kann Messwerte als Punkte in einen Merkmalsraum{" "}
            <En bare>feature space</En> eintragen und dort ablesen, ob sich die
            Klassen durch eine Gerade trennen lassen.
          </li>
          <li>
            Ich kann die Teile eines künstlichen Neurons (Eingaben, Gewichte{" "}
            <En bare>weights</En>, Bias, Summe, Aktivierungsfunktion, Ausgabe)
            benennen und die Ausgabe von Hand berechnen.
          </li>
          <li>
            Ich kann erklären, wie aus dem Vorzeichen von <Tex>z</Tex> eine
            Klasse wird.
          </li>
          <li>
            Ich kann einen Lernschritt mit der Perzeptron-Lernregel von Hand
            ausführen und geometrisch beschreiben, was dabei mit der Trennlinie
            passiert.
          </li>
          <li>
            Ich kann erklären, wozu man eine Fehlerfunktion{" "}
            <En bare>loss function</En> braucht, und den Gradientenabstieg als
            «bergab gehen» beschreiben.
          </li>
          <li>
            Ich kann die vier Phasen eines Trainingsschritts aufzählen und
            erklären, warum das Verfahren «rückwärts» heisst.
          </li>
          <li>
            Ich kann den Aufbau eines neuronalen Netzes (Eingabe-, verborgene
            und Ausgabeschicht) beschreiben und erklären, warum eine verborgene
            Schicht krumme Grenzen möglich macht.
          </li>
          <li>
            Ich kann erklären, wie aus einem <Tex>{"8 \\times 8"}</Tex>-Bild ein
            Eingabevektor mit 64 Zahlen wird.
          </li>
        </ul>
      </LearningGoals>
    </>
  );
}
