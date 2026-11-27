import En from "@components/En";
import { DMath, Math as Tex } from "@components/Katex.jsx";
import LearningGoals from "@components/LearningGoals";
import GeradenIdee from "@components/ml/GeradenIdee";
import KernelRechnung from "@components/ml/KernelRechnung";
import KernelTrick from "@components/ml/KernelTrick";
import MarginLab from "@components/ml/MarginLab";
import SvmRechnung from "@components/ml/SvmRechnung";
import ScrollSection from "@components/ScrollSection";

export default function KISvm() {
  return (
    <>
      <div className="title-slide">
        <h1>Support Vector Machines</h1>
        <h2>Die Gerade mit dem grössten Sicherheitsabstand</h2>
      </div>

      <ScrollSection>
        <section>
          <h2>Welche Gerade ist die beste?</h2>
          <p>
            Ein Baum schneidet den Merkmalsraum in Rechtecke, k-NN erzeugt
            zerklüftete Gebiete. Die dritte naheliegende Form ist eine{" "}
            <strong>schräge Gerade</strong> <En>linear decision boundary</En>,
            die beide Merkmale verrechnet: alles oberhalb «Lachs», alles
            unterhalb «Barsch».
          </p>
          <p>
            Nur: Wenn sich die Klassen sauber trennen lassen, gibt es meistens{" "}
            <em>unendlich viele</em> solche Geraden — genau das Problem aus dem
            Einstieg. Welche davon soll die Maschine nehmen?
          </p>
        </section>
      </ScrollSection>

      <GeradenIdee />

      <ScrollSection>
        <section>
          <h2>Das Gütemass: der breiteste Korridor</h2>
          <p>
            Die <strong>Support Vector Machine</strong> <En>SVM</En> legt ein
            klares Kriterium fest: Die beste Gerade ist die mit dem grössten{" "}
            <strong>Sicherheitsabstand</strong> <En>margin</En>. Man stellt sich
            einen möglichst breiten leeren Korridor zwischen den Klassen vor und
            legt die Trennlinie in dessen Mitte.
          </p>
          <p>
            Das ist mehr als Ästhetik: Ein breiter Korridor bedeutet, dass auch
            leicht verrauschte neue Messungen noch auf der richtigen Seite
            landen. Modelle mit grossem Rand verallgemeinern{" "}
            <En>generalization</En> nachweislich besser.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Stützvektoren</h2>
          <p>
            Die Punkte, die den Korridor berühren, heissen{" "}
            <strong>Stützvektoren</strong> <En>support vectors</En>. Nur sie
            bestimmen die Linie — alle anderen Trainingspunkte könnte man
            löschen, ohne dass sich etwas ändert.
          </p>
          <p>
            Das Modell besteht am Ende also aus einer Handvoll Punkten, nicht
            aus dem ganzen Datensatz.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Probiere es aus</h2>
          <p>
            Kipp und verschiebe die Gerade und suche den breitesten freien
            Korridor.
          </p>
        </section>
      </ScrollSection>

      <MarginLab />

      <ScrollSection>
        <section>
          <h2>Wie wird die SVM konkret gerechnet?</h2>
          <p>
            Jede Gerade lässt sich durch drei Zahlen beschreiben:{" "}
            <Tex>{"w_1"}</Tex>, <Tex>{"w_2"}</Tex> und <Tex>b</Tex>. Setzt man
            einen Punkt <Tex>{"(x_1 \\mid x_2)"}</Tex> in die Funktion
          </p>
          <DMath>{"f(x_1, x_2) = w_1 x_1 + w_2 x_2 + b"}</DMath>
          <p>
            ein, so sagt allein das <strong>Vorzeichen</strong>, auf welcher
            Seite der Punkt liegt: <Tex>{"f > 0"}</Tex> heisst Klasse{" "}
            <Tex>{"+1"}</Tex>, <Tex>{"f < 0"}</Tex> heisst Klasse{" "}
            <Tex>{"-1"}</Tex>, und <Tex>{"f = 0"}</Tex> ist genau die
            Trenngerade. Die drei Zahlen zu finden <em>ist</em> das Lernen.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Die zwei Bedingungen</h2>
          <p>
            <strong>(1) Alles richtig einsortiert.</strong> Schreibt man die
            Klasse als Zahl <Tex>{"y_i = +1"}</Tex> bzw. <Tex>{"y_i = -1"}</Tex>
            , dann bedeutet «richtig», dass <Tex>{"f(\\vec x_i)"}</Tex> dasselbe
            Vorzeichen hat wie <Tex>{"y_i"}</Tex>, das Produkt also positiv ist.
            Man verlangt sogar etwas mehr — einen Sicherheitsabstand:
          </p>
          <DMath>
            {
              "y_i \\,(w_1 x_{i1} + w_2 x_{i2} + b) \\ge 1 \\quad \\text{für jeden Punkt } i"
            }
          </DMath>
          <p>
            Die <Tex>1</Tex> auf der rechten Seite ist keine Magie, sondern nur
            eine Festlegung der Masseinheit: Die Randgeraden heissen ab jetzt{" "}
            <Tex>{"f = +1"}</Tex> und <Tex>{"f = -1"}</Tex>, die Mitte{" "}
            <Tex>{"f = 0"}</Tex>.
          </p>
          <p>
            <strong>(2) Korridor möglichst breit.</strong> Mit dieser Festlegung
            hat der Korridor die Breite
          </p>
          <DMath>
            {
              "\\text{Rand} = \\frac{2}{\\|\\vec w\\|}, \\qquad \\|\\vec w\\| = \\sqrt{w_1^2 + w_2^2}"
            }
          </DMath>
          <p>
            Breiter Korridor heisst also <strong>kleines</strong>{" "}
            <Tex>{"\\|\\vec w\\|"}</Tex>. Mehr ist die SVM nicht: unter allen{" "}
            <Tex>{"(w_1, w_2, b)"}</Tex>, die Bedingung (1) erfüllen, nimmt man
            jene mit dem kleinsten <Tex>{"\\|\\vec w\\|"}</Tex>.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Ein Beispiel, Zahl für Zahl</h2>
          <p>
            <strong>Schritt 1 — die zwei entscheidenden Punkte.</strong> Am
            nächsten beieinander liegen <Tex>{"\\vec x^- = (1 \\mid 1)"}</Tex>{" "}
            mit <Tex>{"y = -1"}</Tex> und <Tex>{"\\vec x^+ = (3 \\mid 3)"}</Tex>{" "}
            mit <Tex>{"y = +1"}</Tex>. Nur diese beiden berühren später den
            Korridor.
          </p>
          <p>
            <strong>Schritt 2 — die Richtung von w.</strong> Der Korridor wird
            am breitesten, wenn die Trenngerade <em>senkrecht</em> auf der
            Verbindung der beiden Punkte steht. Da <Tex>{"\\vec w"}</Tex>{" "}
            seinerseits senkrecht auf der Geraden steht, zeigt{" "}
            <Tex>{"\\vec w"}</Tex> also <em>entlang</em> dieser Verbindung. Wir
            kennen damit die Richtung, nur die Länge noch nicht:
          </p>
          <DMath>
            {
              "\\vec x^+ - \\vec x^- = (3-1 \\mid 3-1) = (2 \\mid 2) \\quad\\Rightarrow\\quad \\vec w = a\\cdot(2 \\mid 2) = (2a \\mid 2a)"
            }
          </DMath>
          <p>
            Statt zwei Unbekannten <Tex>{"w_1, w_2"}</Tex> gibt es jetzt nur
            noch eine: den Streckfaktor <Tex>a</Tex>.
          </p>
          <p>
            <strong>Schritt 3 — a und b aus zwei Gleichungen.</strong> Die
            beiden Punkte sollen genau auf den Rändern liegen, also{" "}
            <Tex>{"f(\\vec x^+) = +1"}</Tex> und{" "}
            <Tex>{"f(\\vec x^-) = -1"}</Tex>. Mit <Tex>{"w_1 = w_2 = 2a"}</Tex>{" "}
            eingesetzt:
          </p>
          <DMath>
            {
              "\\begin{aligned}(\\mathrm{I})\\;\\; 2a\\cdot 3 + 2a\\cdot 3 + b &= +1 &&\\Rightarrow\\;\\; 12a + b = 1\\\\[2pt] (\\mathrm{II})\\; 2a\\cdot 1 + 2a\\cdot 1 + b &= -1 &&\\Rightarrow\\;\\;\\;\\; 4a + b = -1\\end{aligned}"
            }
          </DMath>
          <p>
            Ein gewöhnliches lineares Gleichungssystem. Subtrahiert man{" "}
            <Tex>{"(\\mathrm{II})"}</Tex> von <Tex>{"(\\mathrm{I})"}</Tex>,
            fällt <Tex>b</Tex> weg:
          </p>
          <DMath>
            {
              "(12a + b) - (4a + b) = 1 - (-1) \\;\\Rightarrow\\; 8a = 2 \\;\\Rightarrow\\; a = 0{,}25"
            }
          </DMath>
          <p>
            Und <Tex>{"a = 0{,}25"}</Tex> in <Tex>{"(\\mathrm{II})"}</Tex>{" "}
            eingesetzt:
          </p>
          <DMath>
            {
              "4\\cdot 0{,}25 + b = -1 \\;\\Rightarrow\\; 1 + b = -1 \\;\\Rightarrow\\; b = -2"
            }
          </DMath>
          <p>
            <strong>Ergebnis.</strong> Aus <Tex>{"a = 0{,}25"}</Tex> folgt{" "}
            <Tex>{"w_1 = w_2 = 2\\cdot 0{,}25 = 0{,}5"}</Tex>, zusammen mit{" "}
            <Tex>{"b = -2"}</Tex>:
          </p>
          <DMath>{"f(x_1,x_2) = 0{,}5\\,x_1 + 0{,}5\\,x_2 - 2"}</DMath>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Probe und Benutzung</h2>
          <p>
            <strong>Probe bei den Stützvektoren.</strong>
          </p>
          <DMath>
            {
              "f(1,1) = 0{,}5 + 0{,}5 - 2 = -1, \\qquad f(3,3) = 1{,}5 + 1{,}5 - 2 = +1"
            }
          </DMath>
          <p>
            Mit <Tex>{"y = -1"}</Tex> bzw. <Tex>{"y = +1"}</Tex> ergibt das
            beide Male <Tex>{"y\\cdot f = 1"}</Tex> — die Bedingung ist knapp
            erfüllt, die beiden Punkte liegen also auf dem Rand. Alle übrigen
            Punkte müssen <Tex>{"y\\cdot f > 1"}</Tex> liefern; das prüft die
            Tabelle in der Animation.
          </p>
          <p>
            <strong>Breite des Korridors.</strong>
          </p>
          <DMath>
            {
              "\\|\\vec w\\| = \\sqrt{0{,}5^2 + 0{,}5^2} \\approx 0{,}71 \\;\\Rightarrow\\; \\text{Rand} = \\frac{2}{0{,}71} \\approx 2{,}83"
            }
          </DMath>
          <p>
            Das ist genau der Abstand der beiden Stützvektoren{" "}
            <Tex>{"\\sqrt{2^2+2^2} = \\sqrt{8} \\approx 2{,}83"}</Tex> — die
            Rechnung ist in sich stimmig.
          </p>
          <p>
            <strong>Neuen Punkt klassifizieren</strong>, z.&nbsp;B.{" "}
            <Tex>{"(4 \\mid 1)"}</Tex>:
          </p>
          <DMath>
            {
              "f(4,1) = 0{,}5\\cdot 4 + 0{,}5\\cdot 1 - 2 = 0{,}5 > 0 \\;\\Rightarrow\\; \\text{Klasse } +1"
            }
          </DMath>
          <p>
            Wegen <Tex>{"|f| = 0{,}5 < 1"}</Tex> liegt der Punkt aber noch{" "}
            <em>im</em> Korridor — die Entscheidung ist unsicher.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Das Rezept in vier Schritten</h2>
          <p>
            Bei sauber trennbaren Daten, bei denen <em>ein</em> Punkt pro Klasse
            den Korridor bestimmt, rechnet man so:
          </p>
          <ol>
            <li>
              <strong>Nächstes Paar suchen:</strong> Welche zwei Punkte aus
              verschiedenen Klassen liegen am nächsten beieinander? Das sind die
              Stützvektoren <Tex>{"\\vec x^+"}</Tex> und{" "}
              <Tex>{"\\vec x^-"}</Tex>.
            </li>
            <li>
              <strong>Richtung von w:</strong>{" "}
              <Tex>{"\\vec d = \\vec x^+ - \\vec x^-"}</Tex>, also{" "}
              <Tex>{"\\vec w = a\\,\\vec d"}</Tex>. Die Gerade steht senkrecht
              auf dieser Verbindung.
            </li>
            <li>
              <strong>Länge und b:</strong> Aus{" "}
              <Tex>{"\\vec w\\cdot\\vec x^+ + b = +1"}</Tex> und{" "}
              <Tex>{"\\vec w\\cdot\\vec x^- + b = -1"}</Tex> folgt durch
              Subtrahieren <Tex>{"a\\,(\\vec d\\cdot\\vec d) = 2"}</Tex>, also{" "}
              <Tex>{"a = 2/(\\vec d\\cdot\\vec d)"}</Tex>. Danach <Tex>b</Tex>{" "}
              einsetzen.
            </li>
            <li>
              <strong>Probe:</strong> Für jeden Punkt{" "}
              <Tex>{"y_i(\\vec w\\cdot\\vec x_i + b) \\ge 1"}</Tex> prüfen.
              Passt alles, ist die Lösung optimal; der Rand beträgt{" "}
              <Tex>{"2/\\|\\vec w\\|"}</Tex>.
            </li>
          </ol>
        </section>
      </ScrollSection>

      <SvmRechnung />

      <ScrollSection>
        <section>
          <h2>Wenn es keinen leeren Korridor gibt</h2>
          <p>
            In echten Daten überlappen sich die Klassen fast immer. Die SVM
            erlaubt deshalb Ausnahmen — ein weicher Rand <En>soft margin</En> —
            bestraft sie aber: Jeder Punkt im Korridor oder auf der falschen
            Seite kostet etwas.
          </p>
          <p>
            Ein Parameter <Tex>C</Tex> regelt den Handel — kleines <Tex>C</Tex>:
            lieber ein breiter Korridor mit ein paar Ausnahmen, grosses{" "}
            <Tex>C</Tex>: lieber alle Punkte richtig, dafür ein schmaler
            Korridor. Dieselbe Abwägung wie bei der Baumtiefe.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Krumme Grenzen: der Kernel-Trick</h2>
          <p>
            Und wenn die Grenze gar nicht gerade ist (wie bei den Ring-Daten)?
            Dann rechnet man die Punkte in einen Raum mit mehr Merkmalen um. Aus{" "}
            <Tex>{"(x_1, x_2)"}</Tex> macht man z.&nbsp;B.{" "}
            <Tex>{"(x_1, x_2, x_1^2 + x_2^2)"}</Tex> — der Abstand vom Zentrum
            wird zum dritten Merkmal.
          </p>
          <p>
            Im Ring-Beispiel liegen die inneren Punkte dann unten, die äusseren
            oben, und eine <em>ebene</em> Trennfläche genügt wieder.
            Zurückgerechnet in die zwei ursprünglichen Merkmale ist das ein
            Kreis. Der Kniff heisst <strong>Kernel-Trick</strong>{" "}
            <En>kernel trick</En>, weil man den grösseren Raum nie wirklich
            ausrechnen muss.
          </p>
          <p>
            In der nächsten Darstellung kannst du die Szene mit der{" "}
            <strong>Maus drehen</strong>: In der Draufsicht siehst du den
            unlösbaren Ring, von der Seite die zwei sauber getrennten Höhen.
          </p>
        </section>
      </ScrollSection>

      <KernelTrick />

      <ScrollSection>
        <section>
          <h2>Und wie rechnet man das?</h2>
          <p>
            Zwei Wege führen zum selben Ergebnis. <strong>Weg A:</strong> Das
            neue Merkmal <Tex>{"z = x_1^2 + x_2^2"}</Tex> explizit ausrechnen
            und im grösseren Raum ganz normal eine lineare SVM lösen.
          </p>
          <p>
            <strong>Weg B:</strong> Gar keine neuen Merkmale ausrechnen. In der
            sogenannten <em>dualen Form</em>{" "}
            <Tex>
              {
                "f(\\vec x) = \\sum_i \\alpha_i y_i\\, \\vec x_i \\cdot \\vec x + b"
              }
            </Tex>{" "}
            kommen die Daten nur als Skalarprodukte vor. Ersetzt man jedes{" "}
            <Tex>{"\\vec x_i \\cdot \\vec x"}</Tex> durch einen{" "}
            <strong>Kernel</strong> <Tex>{"K(\\vec x_i, \\vec x)"}</Tex>, z. B.{" "}
            <Tex>
              {"K(\\vec x, \\vec x') = (\\vec x \\cdot \\vec x' + 1)^2"}
            </Tex>
            , rechnet man automatisch im grösseren Raum.
          </p>
          <p>
            Das folgende Beispiel geht beide Wege durch — mit Zahlen, die man
            von Hand nachrechnen kann.
          </p>
        </section>
      </ScrollSection>

      <KernelRechnung />

      <LearningGoals>
        <ul>
          <li>
            Ich kann erklären, warum es bei trennbaren Daten unendlich viele
            Geraden gibt und welches Kriterium die SVM daraus auswählt.
          </li>
          <li>
            Ich kann Rand <En bare>margin</En> und Stützvektor{" "}
            <En bare>support vector</En> an einer Zeichnung zeigen.
          </li>
          <li>
            Ich kann begründen, warum ein grosser Rand für neue Daten
            vorteilhaft ist.
          </li>
          <li>
            Ich kann die Wirkung des Parameters <Tex>C</Tex> beschreiben.
          </li>
          <li>
            Ich kann die Idee des Kernel-Tricks an einem Beispiel mit einem
            zusätzlichen Merkmal erklären.
          </li>
          <li>
            Ich kann für zwei Stützvektoren <Tex>{"\\vec w"}</Tex> und{" "}
            <Tex>b</Tex> von Hand ausrechnen und die Bedingung{" "}
            <Tex>{"y_i(\\vec w\\cdot\\vec x_i + b)\\ge 1"}</Tex> überprüfen.
          </li>
          <li>
            Ich kann an einem Ringbeispiel zeigen, dass die Rechnung mit
            Kernelwerten <Tex>{"K(\\vec x, \\vec x')"}</Tex> dieselbe Grenze
            liefert wie die Rechnung mit explizit berechneten neuen Merkmalen.
          </li>
        </ul>
      </LearningGoals>
    </>
  );
}
