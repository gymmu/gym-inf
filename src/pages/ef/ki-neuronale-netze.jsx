import En from "@components/En";
import { DMath, Math as Tex } from "@components/Katex.jsx";
import LearningGoals from "@components/LearningGoals";
import Leitfaden from "@components/Leitfaden";
import BackpropNetwork from "@components/neural/BackpropNetwork";
import BackpropSingle from "@components/neural/BackpropSingle";
import DeepNetBoundary from "@components/neural/DeepNetBoundary";
import DigitClassifier from "@components/neural/DigitClassifier";
import FishGradientSchritte from "@components/neural/FishGradientSchritte";
import FishScanner from "@components/neural/FishScanner";
import FishScatter from "@components/neural/FishScatter";
import FishSeparator from "@components/neural/FishSeparator";
import LogicPerceptron from "@components/neural/LogicPerceptron";
import NeuronDiagram from "@components/neural/NeuronDiagram";
import NeuronLine from "@components/neural/NeuronLine";
import NeuronLossCurve from "@components/neural/NeuronLossCurve";
import PerceptronLernschritt from "@components/neural/PerceptronLernschritt";
import PerceptronPlayground from "@components/neural/PerceptronPlayground";
import PixelToVector from "@components/neural/PixelToVector";
import Rechenweg from "@components/Rechenweg";
import ScrollSection from "@components/ScrollSection";

/** Der rote Faden: sechs Stationen, sechs Fragen. */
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
    kurz: "Mehr Eingaben",
    frage: "Was ändert sich, wenn statt 2 Merkmalen 64 Pixel ankommen?",
  },
  {
    kurz: "Besser lernen",
    frage: "Wie misst man, wie falsch das Netz liegt — und wie wird es besser?",
  },
  {
    kurz: "Tiefe Netze",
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
            Wir bleiben bei der Fischfabrik vom Anfang: Auf dem Fliessband
            liegen <strong>Barsche</strong> und <strong>Lachse</strong>
            durcheinander, ein Scanner misst bei jedem Fisch die{" "}
            <strong>Länge</strong> in Zentimetern und die{" "}
            <strong>Helligkeit</strong> der Haut. Diese beiden{" "}
            <strong>Merkmale</strong> <En>features</En> sollen genügen, um die
            Art zu bestimmen — eine klassische <strong>Klassifikation</strong>{" "}
            <En>classification</En>.
          </p>
          <p>
            Bisher haben wir die Grenze aus Rechtecken (Baum), aus Nachbarn
            (k-NN) oder als Gerade mit maximalem Rand (SVM) bestimmt. Jetzt
            kommt das Verfahren, das sich über alle anderen hinaus ausbauen
            lässt: das <strong>künstliche Neuron</strong>{" "}
            <En>artificial neuron</En> — und daraus die{" "}
            <strong>neuronalen Netze</strong> <En>neural networks</En>, die
            hinter heutiger Bilderkennung und Sprachmodellen stecken.
          </p>
          <p>
            Damit das funktioniert, braucht es wieder <strong>Zahlen</strong>:
            Ein Fisch ist für die Maschine nichts als ein Paar aus Länge und
            Helligkeit.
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
            sechsmal in immer grösserem Massstab stellen:
          </p>
          <DMath>
            {
              "\\text{Wo verläuft die Grenze} \\;\\longrightarrow\\; \\text{und wie findet die Maschine sie selbst?}"
            }
          </DMath>
          <Leitfaden stationen={STATIONEN} />
          <p>
            Jede Station beantwortet eine Frage und wirft sofort die nächste
            auf. Wenn Sie den Faden verlieren: Die Kette oben am Rand jeder
            Station zeigt, wo wir gerade sind.
          </p>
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
            Punkt.
          </p>
          <p>
            Diese Zeichenfläche heisst <strong>Merkmalsraum</strong>{" "}
            <En>feature space</En>. Die Fische, bei denen wir die Art schon
            kennen, färben wir ein — sie sind unsere{" "}
            <strong>Trainingsdaten</strong> <En>training data</En>.
          </p>
        </section>
      </ScrollSection>

      <FishScatter />

      <ScrollSection>
        <section>
          <h2>Von der Geraden zur Null-Form</h2>
          <p>
            Im Merkmalsraum sieht man es sofort: die beiden Arten liegen in
            verschiedenen Gebieten. Eine Sortierregel ist also nichts anderes
            als eine <strong>Linie</strong>, die diese Gebiete trennt. Mit nur
            einem Merkmal wäre die Regel ein einfacher Schwellwert («länger als
            38 cm») — das reicht hier nicht, denn in jeder einzelnen Richtung
            überlappen sich die Arten.
          </p>
          <p>
            Eine Gerade kennen wir aus der Mathematik als{" "}
            <Tex>{"y = m\\,x + c"}</Tex>. Hier heissen die Achsen{" "}
            <Tex>{"x_1"}</Tex> (Länge) und <Tex>{"x_2"}</Tex> (Helligkeit).
            Diese Form sagt aber nur, <em>wo</em> die Linie liegt — noch nicht,
            auf welcher Seite ein Fisch ist. Also formen wir um:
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
            Setzt man die Messwerte eines Fisches in die linke Seite ein, kommt
            eine Zahl heraus — die <strong>Trennfunktion</strong>{" "}
            <En>decision function</En>:
          </p>
          <DMath>
            {"s = w_1 \\cdot \\text{Länge} + w_2 \\cdot \\text{Helligkeit} + b"}
          </DMath>
          <p>
            Liegt der Fisch genau auf der Linie, ist <Tex>{"s = 0"}</Tex>. Auf
            der einen Seite wird <Tex>s</Tex> positiv, auf der anderen negativ —
            und je weiter weg, desto grösser der Betrag. Damit wird aus der{" "}
            <em>Geometrie</em> («welche Seite?») eine <em>Rechnung</em>{" "}
            («welches Vorzeichen?»):
          </p>
          <DMath>
            {
              "s \\ge 0 \\Rightarrow \\text{Lachs} \\qquad s < 0 \\Rightarrow \\text{Barsch}"
            }
          </DMath>
          <p>
            <strong>Offen bleibt:</strong> Die Zahlen <Tex>{"w_1"}</Tex>,{" "}
            <Tex>{"w_2"}</Tex> und <Tex>b</Tex> von Hand zu suchen ist mühsam.
            Besser wäre, sie <strong>aus den Daten zu lernen</strong> — dazu
            kommen wir in Station 3.
          </p>
        </section>
      </ScrollSection>

      <FishSeparator />

      {/* ══ STATION 2: das künstliche Neuron ══════════════════ */}
      <ScrollSection>
        <section>
          <Station nr={1} />
          <h2>Verallgemeinerung: das künstliche Neuron</h2>
          <p>
            Am Fisch-Beispiel steckt schon alles drin — nur mit zwei Merkmalen.
            Nichts hindert uns daran, mehr zu nehmen: Gewicht, Breite,
            Flossenlänge, … Aus zwei Zahlen werden <Tex>n</Tex> Zahlen, aus der
            Linie wird eine <strong>Trennebene</strong>{" "}
            <En>decision boundary</En>, und die Trennfunktion heisst genau
            gleich weiter:
          </p>
          <DMath>{"z = w_1 x_1 + w_2 x_2 + \\dots + w_n x_n + b"}</DMath>
          <p>
            Jede Eingabe <Tex>{"x_i"}</Tex> hat ein <strong>Gewicht</strong>{" "}
            <En>weight</En> <Tex>{"w_i"}</Tex>: es sagt, wie wichtig dieses
            Merkmal ist. Dazu kommt der <strong>Bias</strong> <En>bias</En>{" "}
            <Tex>b</Tex> — die Verschiebung, die unabhängig von den Eingaben
            ist. Am Schluss macht die <strong>Aktivierungsfunktion</strong>{" "}
            <En>activation function</En> aus <Tex>z</Tex> die Antwort: im
            einfachsten Fall <Tex>{"y = 1"}</Tex> falls <Tex>{"z \\ge 0"}</Tex>,
            sonst <Tex>{"y = 0"}</Tex>. Dieses Rechenstück heisst{" "}
            <strong>künstliches Neuron</strong> oder <strong>Perzeptron</strong>{" "}
            <En>perceptron</En>.
          </p>
        </section>
      </ScrollSection>

      <NeuronDiagram />

      {/* ── Neuron ↔ Gerade: der zentrale Rechenweg ─────────── */}
      <ScrollSection>
        <section>
          <h2>Warum ist ein Neuron dasselbe wie eine Gerade?</h2>
          <p>
            Das Bild oben zeigt eine Rechenkette, das Fisch-Diagramm zeigt eine
            Linie. Beides ist dasselbe — das ist der Punkt, an dem man leicht
            den Faden verliert. Darum gehen wir es in{" "}
            <strong>vier Schritten</strong> durch, einen pro Slide.
          </p>
          <p>
            <strong>Schritt 1: Das Neuron rechnet eine Zahl.</strong> Für jeden
            Punkt <Tex>{"(x_1, x_2)"}</Tex> im Merkmalsraum liefert es
          </p>
          <DMath>{"z = w_1 x_1 + w_2 x_2 + b"}</DMath>
          <p>
            Diese Zahl ist überall definiert, nicht nur auf einer Linie. Man
            kann sich <Tex>z</Tex> als <em>Höhe</em> über der Ebene vorstellen:
            auf der einen Seite geht es bergauf (<Tex>{"z > 0"}</Tex>), auf der
            anderen bergab (<Tex>{"z < 0"}</Tex>).
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Schritt 2: Die Linie ist die Höhe null</h2>
          <Rechenweg
            frage={
              <>
                Gesucht sind alle Punkte, bei denen das Neuron unentschieden
                ist, also <Tex>{"z = 0"}</Tex>. Wir lösen nach{" "}
                <Tex>{"x_2"}</Tex> auf.
              </>
            }
            schritte={[
              {
                formel: "w_1 x_1 + w_2 x_2 + b = 0",
                umformung: "\\mid\\; -\\,w_1 x_1 - b",
                erklaerung: "Start: die Grenze des Neurons.",
              },
              {
                formel: "w_2 x_2 = -\\,w_1 x_1 - b",
                umformung: "\\mid\\; :\\, w_2",
                erklaerung: (
                  <>
                    Nur erlaubt, solange <Tex>{"w_2 \\neq 0"}</Tex> — sonst
                    steht die Linie senkrecht.
                  </>
                ),
              },
              {
                formel: "x_2 = -\\frac{w_1}{w_2}\\,x_1 \\;-\\; \\frac{b}{w_2}",
                erklaerung: "Beide Brüche sind feste Zahlen.",
              },
              {
                formel:
                  "x_2 = m\\,x_1 + c \\quad\\text{mit}\\quad m = -\\frac{w_1}{w_2},\\;\\; c = -\\frac{b}{w_2}",
                ziel: true,
                erklaerung:
                  "Exakt die Geradengleichung aus der Mathematik — Station 1 rückwärts.",
              },
            ]}
            fazit={
              <>
                Die <strong>Gewichte</strong> bestimmen die{" "}
                <strong>Steigung</strong>, der <strong>Bias</strong> die{" "}
                <strong>Höhenlage</strong> der Linie.
              </>
            }
          />
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Dasselbe mit Zahlen</h2>
          <Rechenweg
            titel="Zahlenbeispiel"
            frage={
              <>
                Ein Neuron mit <Tex>{"w_1 = 1"}</Tex>,{" "}
                <Tex>{"w_2 = 0{,}8"}</Tex> und <Tex>{"b = -0{,}4"}</Tex>. Welche
                Gerade zeichnet es?
              </>
            }
            schritte={[
              {
                formel: "1\\cdot x_1 + 0{,}8\\cdot x_2 - 0{,}4 = 0",
                erklaerung: "Die Werte in die Null-Form eingesetzt.",
              },
              {
                formel: "m = -\\frac{w_1}{w_2} = -\\frac{1}{0{,}8} = -1{,}25",
                erklaerung:
                  "Steigung: pro Schritt nach rechts 1,25 nach unten.",
              },
              {
                formel: "c = -\\frac{b}{w_2} = -\\frac{-0{,}4}{0{,}8} = 0{,}5",
                erklaerung: "Achsenabschnitt.",
              },
              {
                formel: "x_2 = -1{,}25\\,x_1 + 0{,}5",
                ziel: true,
                erklaerung: "Fertig — dieselbe Grenze, zweite Schreibweise.",
              },
            ]}
          />
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Schritt 3: Vom Wert zur Klasse</h2>
          <p>
            Die Linie selbst entscheidet noch nichts. Die Zuordnung macht erst
            die Aktivierungsfunktion, indem sie bei null abschneidet:
          </p>
          <DMath>
            {
              "y = \\begin{cases} 1 & \\text{falls } z \\ge 0 \\\\ 0 & \\text{falls } z < 0\\end{cases}"
            }
          </DMath>
          <p>
            Alle Punkte mit <Tex>{"y = 1"}</Tex> bilden zusammen eine{" "}
            <strong>Halbebene</strong> <En>half-space</En> — die Linie ist nur
            deren Rand. Welche Halbebene die Klasse 1 wird, bestimmt die
            Richtung des Gewichtsvektors <Tex>{"(w_1, w_2)"}</Tex>: er steht{" "}
            <strong>senkrecht</strong> auf der Linie und zeigt dorthin, wo{" "}
            <Tex>z</Tex> wächst. Dreht man die Vorzeichen beider Gewichte und
            des Bias um, bleibt die Linie gleich, aber die Klassen tauschen die
            Seiten.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Schritt 4: Wie sicher ist die Antwort?</h2>
          <p>
            Teilt man <Tex>z</Tex> durch die Länge des Gewichtsvektors, erhält
            man genau den Abstand des Punktes zur Linie:
          </p>
          <DMath>
            {
              "d = \\frac{z}{\\sqrt{w_1^2 + w_2^2}} \\qquad \\text{(mit Vorzeichen)}"
            }
          </DMath>
          <p>
            Ein Punkt knapp neben der Linie hat ein kleines <Tex>{"|z|"}</Tex> —
            die Entscheidung ist knapp. Weit weg ist <Tex>{"|z|"}</Tex> gross —
            die Entscheidung ist klar.
          </p>
          <p>
            <strong>Merken Sie sich das:</strong> Genau diesen Unterschied wirft
            die harte Schwellwertfunktion weg. In Station 5 holen wir ihn mit
            der Sigmoid-Funktion zurück — und erst dadurch wird Lernen in
            grossen Netzen möglich.
          </p>
        </section>
      </ScrollSection>

      <NeuronLine />

      {/* ══ STATION 3: Lernen ═════════════════════════════════ */}
      <ScrollSection>
        <section>
          <Station nr={2} />
          <h2>Die Lernregel im 2D-Fall</h2>
          <p>
            Von Hand Gewichte zu schieben funktioniert bei zwei Merkmalen — bei
            64 Pixeln nicht mehr. Das Perzeptron passt deshalb{" "}
            <Tex>{"w_1"}</Tex>, <Tex>{"w_2"}</Tex> und <Tex>b</Tex> selbst an.
            Wir bleiben vorerst beim Fisch: zwei Merkmale, zwei Gewichte, ein
            Bias.
          </p>
          <p>
            Man nimmt ein Trainingsbeispiel <Tex>{"(x_1, x_2)"}</Tex> mit
            gewünschter Antwort <Tex>t</Tex>, rechnet die tatsächliche Antwort{" "}
            <Tex>y</Tex> aus und korrigiert nur dann, wenn sie sich
            unterscheiden:
          </p>
          <DMath>
            {
              "\\begin{aligned} w_1 &\\leftarrow w_1 + \\eta\\,(t - y)\\,x_1 \\\\ w_2 &\\leftarrow w_2 + \\eta\\,(t - y)\\,x_2 \\\\ b\\;\\; &\\leftarrow b\\;\\; + \\eta\\,(t - y) \\end{aligned}"
            }
          </DMath>
          <p>
            Der Faktor <Tex>{"t - y"}</Tex> kann nur drei Werte annehmen:{" "}
            <Tex>0</Tex> (richtig — nichts passiert), <Tex>{"+1"}</Tex> (zu tief
            geschätzt) oder <Tex>{"-1"}</Tex> (zu hoch geschätzt). Die Lernrate{" "}
            <En>learning rate</En> <Tex>\eta</Tex> bestimmt, wie gross der
            Korrekturschritt ausfällt. Beim Bias steht kein <Tex>x</Tex>, weil
            er zu einer gedachten Eingabe 1 gehört.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Ein Lernschritt von Hand</h2>
          <p>
            Ein Lernschritt läuft <strong>immer gleich ab</strong> — fünf
            Karten, eine nach der anderen:
          </p>
          <ol>
            <li>
              <strong>Beispiel wählen</strong> — ein Punkt{" "}
              <Tex>{"(x_1; x_2)"}</Tex> mit gewünschter Antwort <Tex>t</Tex>.
            </li>
            <li>
              <strong>Vorwärts rechnen</strong> —{" "}
              <Tex>{"z = w_1x_1 + w_2x_2 + b"}</Tex>.
            </li>
            <li>
              <strong>Antwort &amp; Vergleich</strong> — <Tex>y</Tex> aus dem
              Vorzeichen von <Tex>z</Tex>, dann <Tex>{"t - y"}</Tex>. Ist{" "}
              <Tex>{"t - y = 0"}</Tex>, ist der Schritt hier{" "}
              <strong>bereits zu Ende</strong>.
            </li>
            <li>
              <strong>Korrigieren</strong> — drei kleine Additionen auf{" "}
              <Tex>{"w_1"}</Tex>, <Tex>{"w_2"}</Tex>, <Tex>b</Tex>.
            </li>
            <li>
              <strong>Probe</strong> — <Tex>{"z"}</Tex> mit den neuen Werten
              nachrechnen.
            </li>
          </ol>
          <p>
            Im Widget unten wählen Sie das Trainingsbeispiel selbst; die
            Korrektur wird genau dafür berechnet. Rechnen Sie zuerst Beispiel{" "}
            <strong>A</strong> (nichts ändert sich) und danach{" "}
            <strong>B</strong> (volle Korrektur) — so sehen Sie beide Fälle
            direkt hintereinander.
          </p>
        </section>
      </ScrollSection>

      <PerceptronLernschritt />

      <ScrollSection>
        <section>
          <h2>Was die Regel geometrisch tut</h2>
          <p>
            <Tex>{"(t - y)"}</Tex> ist <Tex>{"+1"}</Tex>, wenn das Beispiel
            fälschlich auf der 0-Seite liegt. Dann wird{" "}
            <Tex>{"(x_1, x_2)"}</Tex> auf die Gewichte addiert — der
            Gewichtsvektor dreht sich etwas in Richtung dieses Punktes, und weil
            er senkrecht auf der Linie steht,{" "}
            <strong>kippt und verschiebt sich die Trennlinie</strong> so, dass
            der Punkt auf die richtige Seite rutscht. Bei{" "}
            <Tex>{"(t - y) = -1"}</Tex> geschieht dasselbe in die Gegenrichtung.
          </p>
          <p>
            Bei Beispiel <strong>B</strong> oben sieht man das: Die Gewichte
            wandern von <Tex>{"(0{,}2;\\,-0{,}3)"}</Tex> nach{" "}
            <Tex>{"(-0{,}3;\\,0{,}7)"}</Tex> — also in Richtung des Punktes{" "}
            <Tex>{"(-1;\\,2)"}</Tex>.
          </p>
        </section>
      </ScrollSection>

      <PerceptronPlayground />

      <ScrollSection>
        <section>
          <h2>Verallgemeinerung: von zwei Gewichten auf viele</h2>
          <p>
            An der Regel ändert sich nichts, wenn statt zwei Merkmalen{" "}
            <Tex>n</Tex> Merkmale ankommen. Jedes Gewicht wird nach genau
            derselben Vorschrift korrigiert, nur mit seiner eigenen Eingabe:
          </p>
          <DMath>
            {
              "w_i \\leftarrow w_i + \\eta\\,(t - y)\\,x_i \\quad (i = 1,\\dots,n) \\qquad b \\leftarrow b + \\eta\\,(t - y)"
            }
          </DMath>
          <p>
            In Vektorschreibweise ist das eine einzige Zeile — mit{" "}
            <Tex>{"\\vec{w} = (w_1,\\dots,w_n)"}</Tex> und{" "}
            <Tex>{"\\vec{x} = (x_1,\\dots,x_n)"}</Tex>:
          </p>
          <DMath>
            {
              "\\vec{w} \\leftarrow \\vec{w} + \\eta\\,(t - y)\\,\\vec{x} \\qquad\\text{mit}\\qquad z = \\vec{w}\\cdot\\vec{x} + b"
            }
          </DMath>
          <p>
            Das ist dieselbe Rechnung wie eben, nur kompakt aufgeschrieben: Der
            Gewichtsvektor macht einen kleinen Schritt in Richtung (oder
            Gegenrichtung) des Beispielvektors.
          </p>
          <p>
            <strong>Zwei Schwächen</strong>, die uns später beschäftigen werden:
          </p>
          <ul>
            <li>
              Die Regel kennt nur «richtig» oder «falsch» — nicht,{" "}
              <em>wie knapp</em> daneben (→ Station 5).
            </li>
            <li>
              Sie funktioniert nur, solange eine einzige Gerade überhaupt
              ausreicht (→ Station 6).
            </li>
          </ul>
        </section>
      </ScrollSection>

      {/* ══ STATION 4: mehr Eingaben ══════════════════════════ */}
      <ScrollSection>
        <section>
          <Station nr={3} />
          <h2>Mehr Eingaben: ein Bild als Zahlenliste</h2>
          <p>
            Ein Neuron kann beliebig viele Eingaben haben. Für ein Bild heisst
            das: <strong>jeder Pixel ist eine Eingabe</strong>. Ein{" "}
            <Tex>{"8 \\times 8"}</Tex>-Bild wird dafür zeilenweise ausgerollt zu
            einem Vektor mit 64 Zahlen zwischen 0 (weiss) und 1 (schwarz).
          </p>
          <DMath>
            {"\\text{Index} = \\text{Zeile} \\cdot 8 + \\text{Spalte}"}
          </DMath>
          <p>
            Dieser Schritt ist der eigentliche Übergang vom Bild zur Mathematik
            — alles danach ist dieselbe Rechnung wie in Station 2, nur mit 64
            statt 2 Gewichten.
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
            Jedes dieser zehn Neuronen legt im 64-dimensionalen Raum wieder eine
            Trennfläche — dasselbe Prinzip wie die Linie beim Fisch, nur kann
            man es nicht mehr zeichnen.
          </p>
          <p>
            <strong>Und genau hier kippt die Lage:</strong> Die 650 Gewichte
            dieses Netzes kann niemand von Hand einstellen, und die
            Perzeptron-Regel ist dafür zu grob. Wir brauchen ein besseres
            Lernverfahren — Station 5.
          </p>
        </section>
      </ScrollSection>

      <DigitClassifier />

      {/* ══ STATION 5: Loss, Gradient, Kettenregel ════════════ */}
      <ScrollSection>
        <section>
          <Station nr={4} />
          <h2>Schritt 1: messen, wie falsch das Netz liegt</h2>
          <p>
            Jetzt kommt das Herzstück: die Fehlerrückführung{" "}
            <strong>
              <En bare>backpropagation</En>
            </strong>
            . Wir bauen sie in drei Schritten auf — erst einen Fehler{" "}
            <em>messen</em>, dann diesem Fehler <em>bergab folgen</em>, und
            zuletzt die dafür nötige Ableitung mit der Kettenregel{" "}
            <em>ausrechnen</em>.
          </p>
          <p>
            Dafür ersetzen wir den harten Schwellwert durch die weiche{" "}
            <strong>Sigmoid-Funktion</strong> <En>sigmoid</En> — das ist genau
            die «Sicherheit», die wir in Station 2 weggeworfen hatten:
          </p>
          <DMath>
            {"a = \\sigma(z) = \\frac{1}{1 + e^{-z}} \\quad\\in\\; (0;\\,1)"}
          </DMath>
          <p>
            Statt 0 oder 1 kommt jetzt z.&nbsp;B. 0,73 heraus. Der Abstand zur
            gewünschten Antwort <Tex>t</Tex> lässt sich damit als Zahl angeben —
            die <strong>Fehlerfunktion</strong> <En>loss function</En>:
          </p>
          <DMath>{"L = (a - t)^2"}</DMath>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Eine einzige Zahl für «wie gut ist mein Netz»</h2>
          <p>
            Quadriert wird, damit zu gross und zu klein gleich zählen und der
            Fehler nie negativ wird. Über alle Trainingsbeispiele gemittelt
            ergibt das:
          </p>
          <DMath>
            {
              "L_{\\text{gesamt}} = \\frac{1}{N}\\sum_{j=1}^{N}\\big(a_j - t_j\\big)^2"
            }
          </DMath>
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

      <ScrollSection>
        <section>
          <h2>Schritt 2: dem Gefälle folgen</h2>
          <p>
            Halten wir alle Gewichte bis auf eines fest, so ist <Tex>{"L"}</Tex>{" "}
            eine Funktion einer Variablen: <Tex>{"L(w_1)"}</Tex>. Diese Funktion
            können wir zeichnen und ableiten. Die Ableitung{" "}
            <Tex>{"\\partial L/\\partial w_1"}</Tex> ist die Steigung der
            Tangente: sie sagt, wie stark und in welche Richtung der Fehler
            wächst, wenn man an <Tex>{"w_1"}</Tex> dreht. Wir wollen den Fehler
            kleiner machen, gehen also in die <em>Gegenrichtung</em> — bergab:
          </p>
          <DMath>
            {"w_1 \\leftarrow w_1 - \\eta\\,\\frac{\\partial L}{\\partial w_1}"}
          </DMath>
          <p>
            Dieses Verfahren heisst <strong>Gradientenabstieg</strong>{" "}
            <En>gradient descent</En>. Ist die Steigung positiv, wird{" "}
            <Tex>{"w_1"}</Tex> kleiner; ist sie negativ, grösser; im Tiefpunkt
            ändert sich nichts mehr. In einem echten Netz passiert das
            gleichzeitig für alle Gewichte — zusammen heissen diese Ableitungen{" "}
            <strong>Gradient</strong> <En>gradient</En>.
          </p>
        </section>
      </ScrollSection>

      <NeuronLossCurve />

      <ScrollSection>
        <section>
          <h2>Zurück in den Fischraum: ein Schritt pro Fisch</h2>
          <p>
            Am einfachsten sieht man das Verfahren dort, wo wir angefangen
            haben: im Merkmalsraum mit den Fischen. Ein Neuron mit zwei
            Eingängen hat genau drei Stellschrauben — <Tex>{"w_1"}</Tex> für die
            Länge, <Tex>{"w_2"}</Tex> für die Helligkeit und den Bias{" "}
            <Tex>b</Tex>. Diese drei Zahlen legen die Trennlinie fest, und genau
            sie werden angepasst.
          </p>
          <p>
            Wir machen es so einfach wie möglich: Wir nehmen{" "}
            <strong>einen einzigen Fisch</strong>, schauen, wie er eingeordnet
            wird, und passen die Gewichte sofort an genau diesen Fisch an. Dann
            kommt der nächste Fisch. Ist der ganze Datensatz einmal durch,
            spricht man von einer <strong>Epoche</strong> <En>epoch</En>; danach
            beginnt man wieder von vorne.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Vorher aufräumen: normieren</h2>
          <p>
            Ein Detail muss aber zuerst geregelt sein. Unsere beiden Merkmale
            haben völlig verschiedene Grössenordnungen: Die Länge liegt bei{" "}
            <Tex>{"20\\dots 60"}</Tex>, die Helligkeit bei{" "}
            <Tex>{"0\\dots 1"}</Tex>. Im Lernschritt steht das Merkmal aber als
            Faktor drin:
          </p>
          <DMath>
            {
              "w_1 \\leftarrow w_1 - \\eta\\,\\delta\\,x_1 \\qquad w_2 \\leftarrow w_2 - \\eta\\,\\delta\\,x_2"
            }
          </DMath>
          <p>
            Mit Rohwerten ist <Tex>{"x_1"}</Tex> rund 80-mal grösser als{" "}
            <Tex>{"x_2"}</Tex> — also macht <Tex>{"w_1"}</Tex> bei gleicher
            Lernrate 80-mal grössere Sprünge. Eine Lernrate, die für{" "}
            <Tex>{"w_2"}</Tex> vernünftig ist, schiesst bei <Tex>{"w_1"}</Tex>{" "}
            weit übers Ziel: <Tex>z</Tex> wird riesig, die Sigmoid-Funktion
            läuft in die <strong>Sättigung</strong> <En>saturation</En>, dort
            ist <Tex>{"a(1-a) \\approx 0"}</Tex> und damit{" "}
            <Tex>{"\\delta \\approx 0"}</Tex> — das Lernen steht still.
          </p>
          <p>
            Deshalb rechnet man die Merkmale vorher auf einen gemeinsamen
            Bereich um. Das heisst <strong>Normierung</strong>{" "}
            <En>normalisation</En>, hier auf <Tex>{"0\\dots 1"}</Tex>:
          </p>
          <DMath>
            {
              "x = \\frac{\\text{Messwert} - \\text{Minimum}}{\\text{Maximum} - \\text{Minimum}} \\qquad x_1 = \\frac{\\text{L\u00e4nge} - 15}{65 - 15}"
            }
          </DMath>
          <p>
            Ein 40&nbsp;cm langer Fisch wird so zu{" "}
            <Tex>{"x_1 = (40-15)/50 = 0{,}5"}</Tex>. Die Helligkeit liegt schon
            zwischen 0 und 1 und bleibt, wie sie ist. An den Daten ändert das
            nichts — die Punktwolke wird nur gleichmässig gestaucht, die
            Trennbarkeit bleibt dieselbe. Nur sind jetzt beide Gewichte{" "}
            <em>gleich wichtig</em>, und eine einzige Lernrate passt für beide.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Die vier Handgriffe für einen Fisch</h2>
          <ol>
            <li>
              <strong>normierte Messwerte einsetzen:</strong>{" "}
              <Tex>{"z = w_1 x_1 + w_2 x_2 + b"}</Tex>, wobei <Tex>{"x_1"}</Tex>{" "}
              die normierte Länge und <Tex>{"x_2"}</Tex> die Helligkeit ist —
              beide zwischen 0 und 1.
            </li>
            <li>
              <strong>Antwort bilden:</strong> <Tex>{"a = \\sigma(z)"}</Tex> —
              eine Zahl zwischen 0 und 1, also kein hartes «Barsch oder Lachs»,
              sondern eine Sicherheit.
            </li>
            <li>
              <strong>Fehler messen:</strong> <Tex>{"L = (a - t)^2"}</Tex> mit{" "}
              <Tex>{"t = 0"}</Tex> für Barsch und <Tex>{"t = 1"}</Tex> für
              Lachs.
            </li>
            <li>
              <strong>Bergab gehen:</strong> den Fehleranteil{" "}
              <Tex>{"\\delta = 2(a-t)\\,a(1-a)"}</Tex> ausrechnen und alle drei
              Gewichte korrigieren.
            </li>
          </ol>
          <DMath>
            {
              "w_1 \\leftarrow w_1 - \\eta\\,\\delta\\,x_1 \\qquad w_2 \\leftarrow w_2 - \\eta\\,\\delta\\,x_2 \\qquad b \\leftarrow b - \\eta\\,\\delta"
            }
          </DMath>
          <p>
            Weil immer nur <em>ein</em> Beispiel angeschaut wird, heisst das{" "}
            <strong>stochastischer Gradientenabstieg</strong>{" "}
            <En>stochastic gradient descent</En>. Jeder Schritt ist für sich
            ungenau — er kennt ja nur einen Fisch — aber über viele Schritte
            wandert die Linie zuverlässig ins Tal.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Was das Vorzeichen von δ bewirkt</h2>
          <ul>
            <li>
              Das Neuron sagt <em>zu hoch</em> (<Tex>{"a > t"}</Tex>): dann ist{" "}
              <Tex>{"\\delta > 0"}</Tex>, und jedes Gewicht wird um{" "}
              <Tex>{"\\eta\\,\\delta\\,x_i"}</Tex> <em>verkleinert</em> — die
              Linie kippt vom Fisch weg.
            </li>
            <li>
              Das Neuron sagt <em>zu tief</em> (<Tex>{"a < t"}</Tex>): dann ist{" "}
              <Tex>{"\\delta < 0"}</Tex>, die Gewichte werden grösser — die
              Linie kippt zum Fisch hin.
            </li>
            <li>
              Das Neuron liegt schon klar richtig (<Tex>{"a \\approx t"}</Tex>):
              dann ist <Tex>{"\\delta \\approx 0"}</Tex> und fast nichts ändert
              sich.
            </li>
          </ul>
          <p>
            Das ist der feine Unterschied zur Perzeptron-Regel aus Station 3:
            Dort gab es nur «richtig» oder «falsch», und falsche Punkte wurden
            immer gleich stark korrigiert. Hier bestimmt die <em>Sicherheit</em>{" "}
            die Schrittweite — knappe Fälle nahe der Linie ziehen am stärksten.
            Und je grösser die Länge <Tex>{"x_1"}</Tex>, desto grösser der
            Beitrag zu <Tex>{"w_1"}</Tex>: Merkmale, die stark beteiligt sind,
            werden stärker korrigiert.
          </p>
        </section>
      </ScrollSection>

      <FishGradientSchritte />

      <ScrollSection>
        <section>
          <h2>Warum der Fehler trotzdem sinkt</h2>
          <p>
            Beobachte im Diagramm zwei Dinge: Die Linie <em>zuckt</em> bei jedem
            Fisch ein Stück hin und her — nach einem Lachs anders als nach einem
            Barsch. Der Gesamtfehler über alle 24 Fische sinkt aber Schritt für
            Schritt, weil sich die Einzelkorrekturen im Mittel zur richtigen
            Richtung addieren.
          </p>
          <p>
            Daran sieht man auch, wofür die <strong>Lernrate</strong>{" "}
            <Tex>{"\\eta"}</Tex> gut ist: Sie ist der Dämpfer. Zu klein, und
            nach einer Epoche hat sich kaum etwas bewegt; zu gross, und jeder
            einzelne Fisch reisst die Linie komplett herum, statt sie sanft zu
            drehen.
          </p>
          <p>
            Schalte im Diagramm einmal auf <strong>Rohwerte in cm</strong> um:
            Dann reicht ein einziger Fisch, um <Tex>{"w_1"}</Tex> um
            zweistellige Beträge zu verschieben, alle Ausgaben kleben danach bei
            0 oder 1 — und weil dort <Tex>{"\\delta \\approx 0"}</Tex> ist,
            bewegt sich die Linie nie mehr. Genau deshalb ist Normieren kein
            kosmetischer Zwischenschritt, sondern Voraussetzung dafür, dass der
            Gradientenabstieg überhaupt funktioniert.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Schritt 3: die Ableitung mit der Kettenregel</h2>
          <p>
            Offen ist nur noch eine Frage: Woher bekommt man{" "}
            <Tex>{"\\partial L / \\partial w_i"}</Tex>, ohne jedes Gewicht
            auszuprobieren? Die Antwort steckt im Aufbau des Neurons. Es rechnet
            nämlich in einer <strong>Kette</strong> <En>chain</En> von drei
            einfachen Schritten:
          </p>
          <DMath>
            {
              "w_i \\;\\longrightarrow\\; z \\;\\longrightarrow\\; a = \\sigma(z) \\;\\longrightarrow\\; L = (a-t)^2"
            }
          </DMath>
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
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Die drei Faktoren zusammensetzen</h2>
          <Rechenweg
            frage="Die Kettenregel sagt: Die Gesamtwirkung ist das Produkt der einzelnen Wirkungen."
            schritte={[
              {
                formel:
                  "\\frac{\\partial L}{\\partial w_i} = \\frac{\\partial L}{\\partial a}\\cdot\\frac{\\partial a}{\\partial z}\\cdot\\frac{\\partial z}{\\partial w_i}",
                erklaerung: "Drei Pfeile der Kette, drei Faktoren.",
              },
              {
                formel:
                  "\\frac{\\partial L}{\\partial w_i} = 2(a-t)\\;\\cdot\\; a(1-a)\\;\\cdot\\; x_i",
                erklaerung: "Die drei bekannten Ableitungen eingesetzt.",
              },
              {
                formel:
                  "\\frac{\\partial L}{\\partial w_i} = \\underbrace{2(a-t)\\,a(1-a)}_{=\\;\\delta}\\;\\cdot\\; x_i",
                ziel: true,
                erklaerung:
                  "Die ersten beiden Faktoren hängen nicht von i ab — einmal rechnen genügt.",
              },
            ]}
            fazit={
              <>
                <Tex>{"\\delta = \\partial L/\\partial z"}</Tex> ist der{" "}
                <strong>Fehleranteil des Neurons</strong>. Steht er fest, ist
                jede Gewichtsableitung nur noch eine Multiplikation{" "}
                <Tex>{"\\delta \\cdot x_i"}</Tex>.
              </>
            }
          />
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Warum das Ganze «rückwärts» heisst</h2>
          <p>
            Wichtig ist die Reihenfolge: Man braucht zuerst{" "}
            <Tex>{"\\partial L/\\partial a"}</Tex> am <em>Ende</em> der Kette,
            dann <Tex>{"\\partial a/\\partial z"}</Tex>, erst zuletzt{" "}
            <Tex>{"x_i"}</Tex> am Anfang. Die Rechnung läuft also{" "}
            <strong>rückwärts</strong> durch das Netz — daher der Name{" "}
            <strong>
              <En bare>backpropagation</En>
            </strong>{" "}
            («Fehler-Rückführung»).
          </p>
          <DMath>
            {
              "\\text{vorwärts: die Zahlen} \\qquad\\qquad \\text{rückwärts: die Schuld}"
            }
          </DMath>
        </section>
      </ScrollSection>

      <BackpropSingle />

      {/* ══ STATION 6: mehrere Schichten ══════════════════════ */}
      <ScrollSection>
        <section>
          <Station nr={5} />
          <h2>Ein Minimalbeispiel: logische Verknüpfungen</h2>
          <p>
            Um zu sehen, wo ein einzelnes Neuron an seine Grenze stösst, nehmen
            wir die kleinstmögliche Aufgabe: zwei Eingaben, die nur 0 oder 1
            sein können, und eine gewünschte Antwort. Das sind vier Beispiele.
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
            UND und ODER schafft ein Perzeptron mühelos: Es legt eine{" "}
            <strong>Gerade</strong> durch die vier Punkte, auf der einen Seite
            liegt die Antwort 1, auf der anderen die 0.
          </p>
        </section>
      </ScrollSection>

      <LogicPerceptron />

      <ScrollSection>
        <section>
          <h2>Eine Gerade reicht nicht: XOR</h2>
          <p>
            Bei XOR scheitert jedes einzelne Perzeptron. Die beiden Einsen
            liegen diagonal gegenüber — und eine Gerade kann zwei diagonal
            gegenüberliegende Ecken nicht von den anderen beiden trennen. Mehr
            als eine Halbebene kann ein einzelnes Neuron aber nicht erzeugen.
          </p>
          <p>
            Die Lösung ist eine <strong>verborgene Schicht</strong>{" "}
            <En>hidden layer</En>: Mehrere Neuronen legen je eine eigene Gerade
            (z.&nbsp;B. eines für ODER, eines für UND). Ihre Ausgaben{" "}
            <Tex>{"h_1, h_2"}</Tex> sind neue, selbst erfundene Merkmale. In
            diesem neuen Merkmalsraum liegen die vier Punkte anders — und dort
            genügt wieder eine einzige Gerade, die das Ausgabeneuron zieht.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Backpropagation durch mehrere Schichten</h2>
          <Rechenweg
            frage={
              <>
                Die Gewichte der ersten Schicht sind nur <em>indirekt</em> am
                Fehler beteiligt. Die Kette wird dadurch einfach länger — und
                wir hängen zwei Faktoren an.
              </>
            }
            schritte={[
              {
                formel:
                  "w_{1j} \\;\\to\\; z_1 \\;\\to\\; h_1 \\;\\to\\; z_{\\text{out}} \\;\\to\\; a \\;\\to\\; L",
                erklaerung: "Die längere Kette eines verborgenen Neurons.",
              },
              {
                formel:
                  "\\delta_1 = \\delta_{\\text{out}} \\cdot\\; v_1 \\cdot\\; h_1(1-h_1)",
                erklaerung: (
                  <>
                    <Tex>{"\\delta_{\\text{out}}"}</Tex> kommt von hinten,{" "}
                    <Tex>{"v_1"}</Tex> ist das Gewicht dazwischen, der Rest ist{" "}
                    <Tex>{"\\sigma'"}</Tex>.
                  </>
                ),
              },
              {
                formel:
                  "\\frac{\\partial L}{\\partial w_{1j}} = \\delta_1 \\cdot x_j",
                ziel: true,
                erklaerung:
                  "Dieselbe Formel wie bei einem einzelnen Neuron — nur mit dem neuen δ.",
              },
            ]}
            fazit="Das ist das ganze Rezept — und es lässt sich beliebig oft wiederholen."
          />
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Das Rezept eines Trainingsschritts</h2>
          <ol>
            <li>
              <strong>Vorwärts</strong> <En>forward pass</En> rechnen und alle
              Zwischenwerte <Tex>{"z, h, a"}</Tex> merken.
            </li>
            <li>
              Am Ausgang den Fehleranteil <Tex>{"\\delta"}</Tex> bestimmen.
            </li>
            <li>
              <strong>Rückwärts</strong> <En>backward pass</En> jedes{" "}
              <Tex>{"\\delta"}</Tex> über die Gewichte auf die Schicht davor
              verteilen.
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

      {/* ── Rückblick: der Faden geschlossen ─────────────────── */}
      <ScrollSection>
        <section>
          <h2>Der Faden rückwärts gelesen</h2>
          <Leitfaden
            titel="Sechs Fragen, sechs Antworten"
            stationen={[
              {
                kurz: "Grenze",
                frage: "Null-Form w₁x₁ + w₂x₂ + b = 0, Vorzeichen = Klasse.",
              },
              {
                kurz: "Neuron",
                frage:
                  "Gewichte, Summe, Aktivierung — dieselbe Gerade, andere Schreibweise.",
              },
              {
                kurz: "Lernen",
                frage:
                  "Perzeptron-Regel: bei jedem Fehler die Linie Richtung Punkt kippen.",
              },
              {
                kurz: "Mehr Eingaben",
                frage:
                  "64 Pixel statt 2 Merkmale — die Rechnung bleibt gleich.",
              },
              {
                kurz: "Besser lernen",
                frage:
                  "Sigmoid + Loss + Gradient + Kettenregel = Backpropagation.",
              },
              {
                kurz: "Tiefe Netze",
                frage:
                  "Verborgene Schichten erfinden neue Merkmale — krumme Grenzen werden möglich.",
              },
            ]}
          />
        </section>
      </ScrollSection>

      <LearningGoals>
        <ul>
          <li>
            Ich kann an einem Beispiel erklären, was eine Klassifikation ist,
            und dabei Merkmale, Trainingsdaten und Etiketten benennen.
          </li>
          <li>
            Ich kann Messwerte als Punkte in einen Merkmalsraum{" "}
            <En bare>feature space</En> eintragen und dort ablesen, ob sich die
            Klassen trennen lassen.
          </li>
          <li>
            Ich kann erklären, was eine Trennfunktion macht, und begründen,
            warum ein einzelner Schwellwert oft nicht genügt.
          </li>
          <li>
            Ich kann die Teile eines künstlichen Neurons (Eingaben, Gewichte{" "}
            <En bare>weights</En>, Bias, Summe, Aktivierungsfunktion{" "}
            <En bare>activation function</En>, Ausgabe) benennen und die Ausgabe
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
            Ich kann Merkmale auf den Bereich <Tex>{"0\\dots 1"}</Tex> normieren
            und begründen, warum unterschiedlich grosse Merkmale den
            Gradientenabstieg stören.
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
