import { Math as Tex } from "@components/Katex.jsx";
import LearningGoals from "@components/LearningGoals";
import BackpropNetwork from "@components/neural/BackpropNetwork";
import BackpropSingle from "@components/neural/BackpropSingle";
import DeepNetBoundary from "@components/neural/DeepNetBoundary";
import DigitClassifier from "@components/neural/DigitClassifier";
import FishScanner from "@components/neural/FishScanner";
import FishScatter from "@components/neural/FishScatter";
import FishSeparator from "@components/neural/FishSeparator";
import LogicPerceptron from "@components/neural/LogicPerceptron";
import NeuronDiagram from "@components/neural/NeuronDiagram";
import NeuronLine from "@components/neural/NeuronLine";
import NeuronLossCurve from "@components/neural/NeuronLossCurve";
import PerceptronPlayground from "@components/neural/PerceptronPlayground";
import PixelToVector from "@components/neural/PixelToVector";
import ScrollSection from "@components/ScrollSection";

export default function KINeuronaleNetze() {
  return (
    <>
      <div className="title-slide">
        <h1>Neuronale Netze</h1>
        <h2>Von der Fischsortierung zur Ziffernerkennung</h2>
      </div>

      {/* ── 1. Das Setting: Klassifikation ───────────────────── */}
      <ScrollSection>
        <section>
          <h2>Das Problem: sortieren statt rechnen</h2>
          <p>
            In einer Fischfabrik läuft ein Fliessband. Darauf liegen zwei
            Fischarten durcheinander: <strong>Barsche</strong> und{" "}
            <strong>Lachse</strong>. Eine Maschine soll die beiden Arten
            auseinandersortieren — ohne dass ein Mensch jeden Fisch anschaut.
          </p>
          <p>
            Genau das ist eine <strong>Klassifikation</strong>: zu einer Eingabe
            gehört eine von wenigen möglichen Antworten («Barsch» oder «Lachs»),
            und wir suchen eine Regel, die diese Antwort liefert.
          </p>
          <p>
            Das Problem: niemand kann die Regel einfach hinschreiben. «Lachse
            sind grösser» stimmt meistens, aber nicht immer. Wir brauchen
            deshalb zuerst <strong>Zahlen</strong>. Ein Scanner über dem Band
            misst bei jedem Fisch zwei Dinge: die <strong>Länge</strong> in
            Zentimetern und die <strong>Helligkeit</strong> seiner Haut. Diese
            Messgrössen heissen <strong>Merkmale</strong>.
          </p>
        </section>
      </ScrollSection>

      <FishScanner />

      {/* ── 2. Merkmalsraum: Daten eintragen ─────────────────── */}
      <ScrollSection>
        <section>
          <h2>Die Daten eintragen: der Merkmalsraum</h2>
          <p>
            Nach dem Scanner ist ein Fisch nur noch ein Zahlenpaar, zum Beispiel{" "}
            <Tex>{"(42{,}3\\ \\text{cm};\\ 0{,}66)"}</Tex>. Solche Paare lassen
            sich zeichnen: die eine Messgrösse wird zur <strong>x-Achse</strong>
            , die andere zur <strong>y-Achse</strong>. Jeder Fisch ist dann ein
            Punkt.
          </p>
          <p>
            Diese Zeichenfläche heisst <strong>Merkmalsraum</strong>. Die
            Fische, bei denen wir die Art schon kennen, färben wir ein — sie
            sind unsere <strong>Trainingsdaten</strong>.
          </p>
        </section>
      </ScrollSection>

      <FishScatter />

      {/* ── 3. Eine Trennfunktion finden ─────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Eine Trennfunktion finden</h2>
          <p>
            Im Merkmalsraum sieht man es sofort: die beiden Arten liegen in
            verschiedenen Gebieten. Eine Sortierregel ist also nichts anderes
            als eine <strong>Linie</strong>, die diese Gebiete trennt. Alles
            oberhalb heisst «Lachs», alles unterhalb «Barsch».
          </p>
          <p>
            Mit nur einem Merkmal wäre die Regel ein einfacher Schwellwert
            («länger als 38 cm»). Das reicht hier nicht: in jeder einzelnen
            Richtung überlappen sich die Arten. Erst eine <em>schräge</em>{" "}
            Linie, die beide Merkmale verrechnet, trennt sauber.
          </p>
          <p>
            Eine Gerade kennen wir aus der Mathematik in der Form{" "}
            <Tex>{"y = m\\,x + c"}</Tex>. Hier heissen die Achsen{" "}
            <Tex>{"x_1"}</Tex> (Länge) und <Tex>{"x_2"}</Tex> (Helligkeit), die
            Trennlinie ist also
          </p>
          <p>
            <Tex>{"x_2 = m\\,x_1 + c"}</Tex>
          </p>
          <p>
            Diese Gleichung sagt nur, <em>wo</em> die Linie liegt — noch nicht,
            auf welcher Seite ein Fisch ist. Dafür bringen wir alles auf eine
            Seite: aus <Tex>{"x_2 - m\\,x_1 - c = 0"}</Tex> wird, wenn wir die
            drei Zahlen neu benennen,
          </p>
          <p>
            <Tex>{"w_1 x_1 + w_2 x_2 + b = 0"}</Tex>
          </p>
          <p>
            Der Vorteil dieser Schreibweise: die linke Seite ist jetzt ein{" "}
            <strong>
              Rechenausdruck, den man für jeden Punkt auswerten kann
            </strong>
            . Setzt man die Messwerte eines Fisches ein, kommt eine Zahl heraus:
          </p>
          <p>
            <Tex>
              {
                "s = w_1 \\cdot \\text{Länge} + w_2 \\cdot \\text{Helligkeit} + b"
              }
            </Tex>
          </p>
          <p>
            Der Wert <Tex>s</Tex> ist die <strong>Trennfunktion</strong>. Liegt
            der Fisch genau auf der Linie, ist <Tex>{"s = 0"}</Tex>. Liegt er
            auf der einen Seite, wird <Tex>s</Tex> positiv, auf der anderen
            negativ — und je weiter weg, desto grösser der Betrag. Damit wird
            aus der <em>Geometrie</em> («welche Seite?») eine <em>Rechnung</em>{" "}
            («welches Vorzeichen?»):
          </p>
          <p>
            <Tex>{"s \\ge 0 \\Rightarrow \\text{Lachs}"}</Tex>,{" "}
            <Tex>{"s < 0 \\Rightarrow \\text{Barsch}"}</Tex>
          </p>
          <p>
            Die Zahlen <Tex>{"w_1"}</Tex>, <Tex>{"w_2"}</Tex> und <Tex>b</Tex>{" "}
            von Hand zu suchen ist mühsam. Besser ist es, sie{" "}
            <strong>aus den Daten zu lernen</strong>: Solange ein Fisch falsch
            einsortiert ist, verschiebt man die Linie ein kleines Stück in seine
            Richtung.
          </p>
        </section>
      </ScrollSection>

      <FishSeparator />

      {/* ── 4. Verallgemeinerung: das künstliche Neuron ──────── */}
      <ScrollSection>
        <section>
          <h2>Verallgemeinerung: das künstliche Neuron</h2>
          <p>
            Am Fisch-Beispiel steckt schon alles drin — nur mit zwei Merkmalen.
            Nichts hindert uns daran, mehr zu nehmen: Gewicht, Breite,
            Flossenlänge, … Aus zwei Zahlen werden <Tex>n</Tex> Zahlen, aus der
            Linie wird eine <strong>Trennebene</strong>, und die Trennfunktion
            heisst genau gleich weiter:
          </p>
          <p>
            <Tex>{"z = w_1 x_1 + w_2 x_2 + \\dots + w_n x_n + b"}</Tex>
          </p>
          <p>
            Jede Eingabe <Tex>{"x_i"}</Tex> hat ein <strong>Gewicht</strong>{" "}
            <Tex>{"w_i"}</Tex>: es sagt, wie wichtig dieses Merkmal ist. Dazu
            kommt der <strong>Bias</strong> <Tex>b</Tex> — die Verschiebung, die
            unabhängig von den Eingaben ist.
          </p>
          <p>
            Am Schluss macht die <strong>Aktivierungsfunktion</strong> aus{" "}
            <Tex>z</Tex> die Antwort. Im einfachsten Fall ist das wieder das
            Vorzeichen: <Tex>{"y = 1"}</Tex> falls <Tex>{"z \\ge 0"}</Tex>,
            sonst <Tex>{"y = 0"}</Tex>. Dieses Rechenstück nennt man ein{" "}
            <strong>künstliches Neuron</strong> oder <strong>Perzeptron</strong>
            .
          </p>
        </section>
      </ScrollSection>

      <NeuronDiagram />

      {/* ── 4b. Neuron ↔ Gerade ────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Warum ist ein Neuron dasselbe wie eine Gerade?</h2>
          <p>
            Das Bild oben zeigt eine Rechenkette, das Fisch-Diagramm zeigt eine
            Linie. Beides ist dasselbe — das ist der Punkt, an dem man leicht
            den Faden verliert. Also rechnen wir es Schritt für Schritt nach.
          </p>
          <p>
            <strong>Schritt 1: Das Neuron rechnet eine Zahl.</strong> Für jeden
            Punkt <Tex>{"(x_1, x_2)"}</Tex> im Merkmalsraum liefert es
          </p>
          <p>
            <Tex>{"z = w_1 x_1 + w_2 x_2 + b"}</Tex>
          </p>
          <p>
            Diese Zahl ist überall definiert, nicht nur auf einer Linie. Man
            kann sich <Tex>z</Tex> als <em>Höhe</em> über der Ebene vorstellen:
            auf der einen Seite geht es bergauf (<Tex>{"z > 0"}</Tex>), auf der
            anderen bergab (<Tex>{"z < 0"}</Tex>).
          </p>
          <p>
            <strong>Schritt 2: Die Linie ist die Höhe null.</strong> Gesucht
            sind alle Punkte, bei denen das Neuron unentschieden ist, also{" "}
            <Tex>{"z = 0"}</Tex>. Lösen wir diese Gleichung nach{" "}
            <Tex>{"x_2"}</Tex> auf:
          </p>
          <p>
            <Tex>
              {
                "w_1 x_1 + w_2 x_2 + b = 0 \\;\\Longleftrightarrow\\; x_2 = \\underbrace{-\\tfrac{w_1}{w_2}}_{m}\\, x_1 \\underbrace{-\\tfrac{b}{w_2}}_{c}"
              }
            </Tex>
          </p>
          <p>
            Das ist exakt die Geradengleichung <Tex>{"x_2 = m x_1 + c"}</Tex>.
            Die Gewichte bestimmen also die <strong>Steigung</strong>, der Bias
            die <strong>Höhenlage</strong> der Linie. Ein Zahlenbeispiel: mit{" "}
            <Tex>{"w_1 = 1"}</Tex>, <Tex>{"w_2 = 0{,}8"}</Tex> und{" "}
            <Tex>{"b = -0{,}4"}</Tex> ergibt sich <Tex>{"m = -1{,}25"}</Tex> und{" "}
            <Tex>{"c = 0{,}5"}</Tex>.
          </p>
          <p>
            <strong>Schritt 3: Vom Wert zur Klasse.</strong> Die Linie selbst
            entscheidet noch nichts. Die Zuordnung macht erst die
            Aktivierungsfunktion, indem sie bei null abschneidet:
          </p>
          <p>
            <Tex>
              {
                "y = \\begin{cases} 1 & \\text{falls } z \\ge 0 \\\\ 0 & \\text{falls } z < 0\\end{cases}"
              }
            </Tex>
          </p>
          <p>
            Alle Punkte mit <Tex>{"y = 1"}</Tex> bilden zusammen eine{" "}
            <strong>Halbebene</strong> — die Linie ist nur deren Rand. Welche
            Halbebene die Klasse 1 wird, bestimmt die Richtung des
            Gewichtsvektors <Tex>{"(w_1, w_2)"}</Tex>: er steht{" "}
            <strong>senkrecht</strong> auf der Linie und zeigt in die Richtung,
            in der <Tex>z</Tex> wächst. Vertauscht man die Vorzeichen beider
            Gewichte und des Bias, bleibt die Linie gleich, aber die beiden
            Klassen tauschen die Seiten.
          </p>
          <p>
            <strong>Schritt 4: Wie sicher ist die Antwort?</strong> Teilt man{" "}
            <Tex>z</Tex> durch die Länge des Gewichtsvektors, erhält man genau
            den Abstand des Punktes zur Linie:
          </p>
          <p>
            <Tex>
              {
                "d = \\frac{z}{\\sqrt{w_1^2 + w_2^2}} \\qquad \\text{(mit Vorzeichen)}"
              }
            </Tex>
          </p>
          <p>
            Ein Punkt knapp neben der Linie hat ein kleines <Tex>{"|z|"}</Tex> —
            die Entscheidung ist knapp. Weit weg ist <Tex>{"|z|"}</Tex> gross —
            die Entscheidung ist klar. Genau diesen Unterschied wirft die harte
            Schwellwertfunktion weg; später beim Lernen holen wir ihn mit
            Sigmoid wieder zurück.
          </p>
        </section>
      </ScrollSection>

      <NeuronLine />

      {/* ── 5. Ein Minimalbeispiel: logische Verknüpfungen ───── */}
      <ScrollSection>
        <section>
          <h2>Ein Minimalbeispiel: logische Verknüpfungen</h2>
          <p>
            Um die Grenzen eines einzelnen Neurons zu sehen, nehmen wir die
            kleinstmögliche Aufgabe: zwei Eingaben, die nur 0 oder 1 sein
            können, und eine gewünschte Antwort. Das sind vier Beispiele — zum
            Beispiel die logische Verknüpfung UND.
          </p>
          <table>
            <thead>
              <tr>
                <th>
                  <Tex>{"x_1"}</Tex>
                </th>
                <th>
                  <Tex>{"x_2"}</Tex>
                </th>
                <th>UND</th>
                <th>ODER</th>
                <th>XOR</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
                <td>0</td>
              </tr>
              <tr>
                <td>0</td>
                <td>1</td>
                <td>0</td>
                <td>1</td>
                <td>1</td>
              </tr>
              <tr>
                <td>1</td>
                <td>0</td>
                <td>0</td>
                <td>1</td>
                <td>1</td>
              </tr>
              <tr>
                <td>1</td>
                <td>1</td>
                <td>1</td>
                <td>1</td>
                <td>0</td>
              </tr>
            </tbody>
          </table>
          <p>
            Das Perzeptron löst diese Aufgabe genau wie beim Fisch-Scanner: es
            legt eine <strong>Gerade</strong> durch die vier Punkte. Auf der
            einen Seite liegt die Antwort 1, auf der anderen die Antwort 0.
          </p>
        </section>
      </ScrollSection>

      <LogicPerceptron />

      {/* ── 6. Lernen: die Perzeptron-Lernregel ─────────────── */}
      <ScrollSection>
        <section>
          <h2>Wie wird das Perzeptron angepasst?</h2>
          <p>
            Von Hand Gewichte zu schieben funktioniert bei zwei Eingaben — bei
            64 nicht mehr. Das Perzeptron passt sich deshalb selbst an. Für
            jedes falsch klassifizierte Beispiel gilt:
          </p>
          <p>
            <Tex>
              {
                "w_i \\leftarrow w_i + \\eta\\,(t - y)\\,x_i \\qquad b \\leftarrow b + \\eta\\,(t - y)"
              }
            </Tex>
          </p>
          <p>
            <Tex>t</Tex> ist die gewünschte Antwort, <Tex>y</Tex> die
            tatsächliche. Stimmen sie überein, ändert sich nichts. Die Lernrate{" "}
            <Tex>\eta</Tex> bestimmt, wie gross der Korrekturschritt ist.
          </p>
          <p>
            Geometrisch gelesen heisst die Regel: <Tex>{"(t - y)"}</Tex> ist{" "}
            <Tex>{"+1"}</Tex>, wenn das Beispiel fälschlich auf der 0-Seite
            liegt. Dann wird <Tex>{"x_i"}</Tex> auf die Gewichte addiert — der
            Gewichtsvektor dreht sich etwas in Richtung dieses Punktes, und weil
            er senkrecht auf der Linie steht,{" "}
            <strong>kippt und verschiebt sich die Trennlinie</strong> so, dass
            der Punkt auf die richtige Seite rutscht. Bei{" "}
            <Tex>{"(t - y) = -1"}</Tex> geschieht dasselbe in die Gegenrichtung.
          </p>
          <p>
            Diese Regel hat aber zwei Schwächen, die uns gleich beschäftigen
            werden: Sie kennt nur «richtig» oder «falsch» (nicht,{" "}
            <em>wie knapp</em> daneben), und sie funktioniert nur, solange eine
            einzige Gerade überhaupt ausreicht.
          </p>
        </section>
      </ScrollSection>

      <PerceptronPlayground />

      {/* ── 7. Mehr Eingaben: Bilder ────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Mehr Eingaben: ein Bild als Zahlenliste</h2>
          <p>
            Ein Neuron kann beliebig viele Eingaben haben. Für ein Bild heisst
            das: <strong>jeder Pixel ist eine Eingabe</strong>. Ein
            <Tex>{"8 \\times 8"}</Tex>-Bild wird dafür zeilenweise ausgerollt zu
            einem Vektor mit 64 Zahlen zwischen 0 (weiss) und 1 (schwarz).
          </p>
          <p>
            <Tex>
              {"\\text{Index} = \\text{Zeile} \\cdot 8 + \\text{Spalte}"}
            </Tex>
          </p>
          <p>
            Dieser Schritt ist der eigentliche Übergang vom Bild zur Mathematik
            — alles danach ist dieselbe Rechnung wie oben, nur mit 64 statt 2
            Gewichten.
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
            macht aus diesen zehn Werten Wahrscheinlichkeiten, die zusammen 100
            % ergeben.
          </p>
          <p>
            Jedes dieser zehn Neuronen legt im 64-dimensionalen Raum wieder eine
            Trennfläche — dasselbe Prinzip wie die Linie beim Fisch, nur kann
            man es nicht mehr zeichnen. Die 650 Gewichte dieses Netzes kann
            niemand von Hand einstellen. Wie sie gelernt werden, sehen wir im
            nächsten Abschnitt.
          </p>
        </section>
      </ScrollSection>

      <DigitClassifier />

      {/* ── 8a. Von «falsch» zu «wie falsch»: der Loss ──────── */}
      <ScrollSection>
        <section>
          <h2>Wie lernt so ein Netz? Schritt 1: messen, wie falsch es liegt</h2>
          <p>
            Jetzt kommt das Herzstück: <strong>Backpropagation</strong>. Wir
            bauen sie in drei Schritten auf — erst einen Fehler <em>messen</em>,
            dann diesem Fehler <em>bergab folgen</em>, und zuletzt die dafür
            nötige Ableitung mit der Kettenregel <em>ausrechnen</em>.
          </p>
          <p>
            Die Perzeptron-Lernregel schaut nur, <em>ob</em> die Antwort stimmt.
            Ein Beispiel knapp auf der falschen Seite wird gleich stark
            korrigiert wie eines, das völlig daneben liegt. Für grössere Netze
            brauchen wir eine feinere Rückmeldung.
          </p>
          <p>
            Dafür ersetzen wir den harten Schwellwert durch die weiche{" "}
            <strong>Sigmoid-Funktion</strong>
          </p>
          <p>
            <Tex>
              {"a = \\sigma(z) = \\frac{1}{1 + e^{-z}} \\quad\\in\\; (0;\\,1)"}
            </Tex>
          </p>
          <p>
            Statt 0 oder 1 kommt jetzt z.&nbsp;B. 0,73 heraus. Jetzt lässt sich
            der Abstand zur gewünschten Antwort <Tex>t</Tex> als Zahl angeben —
            der <strong>Loss</strong> (Fehlerfunktion):
          </p>
          <p>
            <Tex>{"L = (a - t)^2"}</Tex>
          </p>
          <p>
            Quadriert, damit zu gross und zu klein gleich zählen und der Fehler
            nie negativ wird. Über alle Trainingsbeispiele gemittelt ergibt das
            eine einzige Zahl für «wie gut ist mein Netz»:
          </p>
          <p>
            <Tex>
              {
                "L_{\\text{gesamt}} = \\frac{1}{N}\\sum_{j=1}^{N}\\big(a_j - t_j\\big)^2"
              }
            </Tex>
          </p>
          <p>
            Damit ist die Lernaufgabe neu formuliert:{" "}
            <strong>
              Suche die Gewichte, für die <Tex>{"L_{\\text{gesamt}}"}</Tex>{" "}
              möglichst klein wird.
            </strong>{" "}
            Das ist ein ganz gewöhnliches Minimumproblem — und dafür gibt es ein
            Werkzeug aus der Analysis.
          </p>
        </section>
      </ScrollSection>

      {/* ── 8b. Gradient Descent an einem Gewicht ──────────── */}
      <ScrollSection>
        <section>
          <h2>Schritt 2: dem Gefälle folgen</h2>
          <p>
            Halten wir alle Gewichte bis auf eines fest, so ist <Tex>{"L"}</Tex>{" "}
            eine Funktion einer Variablen: <Tex>{"L(w_1)"}</Tex>. Diese Funktion
            können wir zeichnen und ableiten. Die Ableitung{" "}
            <Tex>{"\\partial L/\\partial w_1"}</Tex> ist die Steigung der
            Tangente: sie sagt, wie stark und in welche Richtung der Fehler
            wächst, wenn man an <Tex>{"w_1"}</Tex> dreht.
          </p>
          <p>
            Wir wollen den Fehler kleiner machen, gehen also in die{" "}
            <em>Gegenrichtung</em> der Steigung — bergab:
          </p>
          <p>
            <Tex>
              {
                "w_1 \\leftarrow w_1 - \\eta\\,\\frac{\\partial L}{\\partial w_1}"
              }
            </Tex>
          </p>
          <p>
            Dieses Verfahren heisst <strong>Gradient Descent</strong>. Ist die
            Steigung positiv, wird <Tex>{"w_1"}</Tex> kleiner; ist sie negativ,
            grösser; im Tiefpunkt ist sie null und es ändert sich nichts mehr.
            In einem echten Netz passiert das gleichzeitig für alle Gewichte —
            jedes bekommt seine eigene partielle Ableitung, zusammen heissen sie{" "}
            <strong>Gradient</strong>.
          </p>
        </section>
      </ScrollSection>

      <NeuronLossCurve />

      {/* ── 8c. Kettenregel ─────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Schritt 3: die Ableitung mit der Kettenregel</h2>
          <p>
            Offen ist nur noch eine Frage: Woher bekommt man{" "}
            <Tex>{"\\partial L / \\partial w_i"}</Tex>, ohne jedes Gewicht
            auszuprobieren? Die Antwort steckt im Aufbau des Neurons. Es rechnet
            nämlich in einer <strong>Kette</strong> von drei einfachen
            Schritten:
          </p>
          <p>
            <Tex>
              {
                "w_i \\;\\longrightarrow\\; z \\;\\longrightarrow\\; a = \\sigma(z) \\;\\longrightarrow\\; L = (a-t)^2"
              }
            </Tex>
          </p>
          <p>
            Jeden einzelnen Pfeil können wir ableiten — jeder für sich ist
            harmlos:
          </p>
          <ul>
            <li>
              <Tex>{"\\frac{\\partial L}{\\partial a} = 2(a-t)"}</Tex> — wie
              stark wirkt die Ausgabe auf den Fehler? (Ableitung von{" "}
              <Tex>{"(a-t)^2"}</Tex>)
            </li>
            <li>
              <Tex>{"\\frac{\\partial a}{\\partial z} = a\\,(1-a)"}</Tex> — wie
              stark wirkt die Summe auf die Ausgabe? (bekannte Ableitung der
              Sigmoid-Funktion)
            </li>
            <li>
              <Tex>{"\\frac{\\partial z}{\\partial w_i} = x_i"}</Tex> — wie
              stark wirkt das Gewicht auf die Summe? (in{" "}
              <Tex>{"z = w_1x_1 + \\dots + b"}</Tex> steht <Tex>{"w_i"}</Tex>{" "}
              nur im Produkt mit <Tex>{"x_i"}</Tex>)
            </li>
          </ul>
          <p>
            Die Kettenregel sagt: Die Gesamtwirkung ist das{" "}
            <strong>Produkt</strong> der einzelnen Wirkungen.
          </p>
          <p>
            <Tex>
              {
                "\\frac{\\partial L}{\\partial w_i} = \\frac{\\partial L}{\\partial a}\\cdot\\frac{\\partial a}{\\partial z}\\cdot\\frac{\\partial z}{\\partial w_i} = \\underbrace{2(a-t)\\cdot a(1-a)}_{=\\;\\delta}\\cdot\\; x_i"
              }
            </Tex>
          </p>
          <p>
            Der gemeinsame Teil <Tex>{"\\delta = \\partial L/\\partial z"}</Tex>{" "}
            bekommt einen eigenen Namen: er ist der{" "}
            <strong>Fehleranteil des Neurons</strong>. Steht er einmal fest, ist
            die Ableitung jedes einzelnen Gewichts nur noch{" "}
            <Tex>{"\\delta \\cdot x_i"}</Tex> — eine Multiplikation.
          </p>
          <p>
            Wichtig ist die Reihenfolge: Man braucht zuerst{" "}
            <Tex>{"\\partial L/\\partial a"}</Tex> am <em>Ende</em> der Kette,
            dann <Tex>{"\\partial a/\\partial z"}</Tex>, erst zuletzt{" "}
            <Tex>{"x_i"}</Tex> am Anfang. Die Rechnung läuft also{" "}
            <strong>rückwärts</strong> durch das Netz — daher der Name{" "}
            <strong>Backpropagation</strong> («Fehler-Rückführung»). Vorwärts
            fliessen die Zahlen, rückwärts fliesst die Schuld.
          </p>
        </section>
      </ScrollSection>

      <BackpropSingle />

      {/* ── 9. Mehrere Schichten ────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Eine Gerade reicht nicht: XOR</h2>
          <p>
            Zurück zur Tabelle vom Anfang: XOR bringt jedes einzelne Perzeptron
            zum Scheitern. Die beiden Einsen liegen bei XOR diagonal gegenüber —
            und eine Gerade kann zwei diagonal gegenüberliegende Ecken nicht von
            den anderen beiden trennen. Mehr als eine Halbebene kann ein
            einzelnes Neuron aber nicht erzeugen.
          </p>
          <p>
            Die Lösung ist eine <strong>verborgene Schicht</strong>: Mehrere
            Neuronen legen je eine eigene Gerade (z.&nbsp;B. eines für ODER,
            eines für UND). Ihre Ausgaben <Tex>{"h_1, h_2"}</Tex> sind neue,
            selbst erfundene Merkmale. In diesem neuen Merkmalsraum liegen die
            vier Punkte anders — und dort genügt wieder eine einzige Gerade, die
            das Ausgabeneuron zieht.
          </p>
        </section>
      </ScrollSection>

      {/* ── 9b. Backpropagation durch mehrere Schichten ─────── */}
      <ScrollSection>
        <section>
          <h2>Backpropagation durch mehrere Schichten</h2>
          <p>
            Für die Gewichte der Ausgabeschicht ändert sich nichts: ihr{" "}
            <Tex>{"\\delta"}</Tex> rechnet sich genau wie eben. Die Gewichte der
            ersten Schicht sind aber nur <em>indirekt</em> am Fehler beteiligt —
            sie beeinflussen <Tex>{"h_1"}</Tex>, und erst <Tex>{"h_1"}</Tex>{" "}
            beeinflusst die Ausgabe. Die Kette ist also einfach länger:
          </p>
          <p>
            <Tex>
              {
                "w_{1j} \\;\\to\\; z_1 \\;\\to\\; h_1 \\;\\to\\; z_{\\text{out}} \\;\\to\\; a \\;\\to\\; L"
              }
            </Tex>
          </p>
          <p>
            Wir müssen also nur zwei Faktoren mehr dranhängen: wie stark{" "}
            <Tex>{"h_1"}</Tex> auf die Ausgabesumme wirkt (das ist genau das
            Gewicht <Tex>{"v_1"}</Tex> dazwischen) und wie stark{" "}
            <Tex>{"z_1"}</Tex> auf <Tex>{"h_1"}</Tex> wirkt (die Ableitung der
            Sigmoid-Funktion). Daraus wird das <Tex>{"\\delta"}</Tex> des
            verborgenen Neurons:
          </p>
          <p>
            <Tex>
              {
                "\\delta_1 = \\underbrace{\\delta_{\\text{out}}}_{\\text{von hinten}} \\cdot\\; \\underbrace{v_1}_{\\text{Gewicht}} \\cdot\\; \\underbrace{h_1(1-h_1)}_{\\sigma'}"
              }
            </Tex>
          </p>
          <p>
            Und dann gilt wieder dieselbe Formel wie vorher:{" "}
            <Tex>{"\\partial L/\\partial w_{1j} = \\delta_1 \\cdot x_j"}</Tex>.
            Das ist das ganze Rezept von Backpropagation, und es lässt sich
            beliebig oft wiederholen:
          </p>
          <ol>
            <li>
              <strong>Vorwärts</strong> rechnen und alle Zwischenwerte{" "}
              <Tex>{"z, h, a"}</Tex> merken.
            </li>
            <li>
              Am Ausgang den Fehleranteil <Tex>{"\\delta"}</Tex> bestimmen.
            </li>
            <li>
              <strong>Rückwärts</strong> jedes <Tex>{"\\delta"}</Tex> über die
              Gewichte auf die Schicht davor verteilen.
            </li>
            <li>
              Jedes Gewicht anpassen:{" "}
              <Tex>
                {"w \\leftarrow w - \\eta\\,\\delta\\,(\\text{Eingang})"}
              </Tex>
              .
            </li>
          </ol>
          <p>
            Ob ein Netz 7 oder 7 Millionen Gewichte hat, ändert daran nichts —
            nur die Anzahl der Multiplikationen.
          </p>
        </section>
      </ScrollSection>

      <BackpropNetwork />

      <ScrollSection>
        <section>
          <h2>Was dabei herauskommt</h2>
          <p>
            Lässt man dieses Verfahren mit mehr verborgenen Neuronen laufen,
            entstehen Trennlinien, die keine Geraden mehr sind: Jedes verborgene
            Neuron steuert eine Gerade bei, und die Ausgabeschicht setzt daraus
            eine beliebig krumme Grenze zusammen.
          </p>
        </section>
      </ScrollSection>

      <DeepNetBoundary />

      <LearningGoals>
        <ul>
          <li>
            Ich kann an einem Beispiel erklären, was eine Klassifikation ist,
            und dabei Merkmale, Trainingsdaten und Etiketten benennen.
          </li>
          <li>
            Ich kann Messwerte als Punkte in einen Merkmalsraum eintragen und
            dort ablesen, ob sich die Klassen trennen lassen.
          </li>
          <li>
            Ich kann erklären, was eine Trennfunktion macht, und begründen,
            warum ein einzelner Schwellwert oft nicht genügt.
          </li>
          <li>
            Ich kann die Teile eines künstlichen Neurons (Eingaben, Gewichte,
            Bias, Summe, Aktivierungsfunktion, Ausgabe) benennen und die Ausgabe
            von Hand berechnen.
          </li>
          <li>
            Ich kann für eine logische Verknüpfung passende Gewichte angeben und
            die zugehörige Trennlinie zeichnen.
          </li>
          <li>
            Ich kann einen Lernschritt mit der Perzeptron-Lernregel von Hand
            ausführen.
          </li>
          <li>
            Ich kann erklären, wie aus einem <Tex>{"8 \\times 8"}</Tex>-Bild ein
            Eingabevektor mit 64 Zahlen wird, und den Index eines Pixels
            berechnen.
          </li>
          <li>
            Ich kann die Gleichung eines Neurons in eine Geradengleichung{" "}
            <Tex>{"x_2 = m x_1 + c"}</Tex> umformen und umgekehrt, und ich kann
            erklären, wie aus dem Vorzeichen von <Tex>z</Tex> eine Klasse wird.
          </li>
          <li>
            Ich kann erklären, warum man für das Lernen einen Loss braucht, und
            einen Gradient-Descent-Schritt{" "}
            <Tex>{"w \\leftarrow w - \\eta\\,\\partial L/\\partial w"}</Tex>{" "}
            ausführen.
          </li>
          <li>
            Ich kann an einem einzelnen Neuron erklären, wie Loss, Gradient und
            Kettenregel zusammenspielen, und die drei Faktoren von{" "}
            <Tex>{"\\partial L/\\partial w_i"}</Tex> benennen.
          </li>
          <li>
            Ich kann beschreiben, wie der Fehleranteil <Tex>{"\\delta"}</Tex>{" "}
            von einer Schicht in die vorherige zurückgerechnet wird, und die
            vier Phasen eines Trainingsschritts aufzählen.
          </li>
          <li>
            Ich kann begründen, warum XOR eine verborgene Schicht braucht.
          </li>
        </ul>
      </LearningGoals>
    </>
  );
}
