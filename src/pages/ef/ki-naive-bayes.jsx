import En from "@components/En";
import { DMath, Math as Tex } from "@components/Katex.jsx";
import LearningGoals from "@components/LearningGoals";
import BayesIdee from "@components/ml/BayesIdee";
import BayesTafel from "@components/ml/BayesTafel";
import BayesZweiMerkmale from "@components/ml/BayesZweiMerkmale";
import ScrollSection from "@components/ScrollSection";

export default function KINaiveBayes() {
  return (
    <>
      <div className="title-slide">
        <h1>Naive Bayes</h1>
        <h2>Klassifizieren mit Wahrscheinlichkeiten</h2>
      </div>

      <ScrollSection>
        <section>
          <h2>Eine ganz andere Antwort</h2>
          <p>
            Baum, k-NN und SVM zeichnen eine Grenze in den Merkmalsraum. Der
            vierte Zugang kommt aus der Statistik und beantwortet die Frage
            direkt in Wahrscheinlichkeiten:
          </p>
          <p>
            Wie wahrscheinlich ist «Lachs», <em>wenn</em> ich diese Messwerte
            sehe?
          </p>
        </section>
      </ScrollSection>

      <BayesIdee />

      <ScrollSection>
        <section>
          <h2>Die Frage umdrehen</h2>
          <p>
            Wir wollen <Tex>{"P(\\text{Lachs} \\mid 47\\,\\text{cm})"}</Tex>
            wissen — das kann man aus den Daten nicht direkt ablesen, denn genau
            47 cm hat vielleicht kein einziger Fisch im Datensatz.
          </p>
          <p>
            Umgekehrt ist es einfach: Wie lang sind Lachse{" "}
            <em>typischerweise</em>? Das heisst{" "}
            <Tex>{"P(47\\,\\text{cm} \\mid \\text{Lachs})"}</Tex> und lässt sich
            aus den gefangenen Lachsen auszählen. Der Satz von Bayes ist die
            Brücke zwischen diesen beiden Fragen.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>
            Der Satz von Bayes <En>Bayes' theorem</En>
          </h2>
          <DMath>
            {
              "P(\\text{Klasse} \\mid \\text{Merkmale}) = \\frac{P(\\text{Merkmale} \\mid \\text{Klasse}) \\cdot P(\\text{Klasse})}{P(\\text{Merkmale})}"
            }
          </DMath>
          <p>Die vier Teile haben Namen:</p>
          <ul>
            <li>
              <strong>Posterior</strong>{" "}
              <Tex>{"P(\\text{Klasse} \\mid \\text{Merkmale})"}</Tex> — was wir
              suchen: Wie wahrscheinlich ist «Lachs», nachdem wir gemessen
              haben?
            </li>
            <li>
              <strong>Likelihood</strong>{" "}
              <Tex>{"P(\\text{Merkmale} \\mid \\text{Klasse})"}</Tex> — wie
              typisch diese Messwerte für einen Lachs sind. Kommt aus den
              Trainingsdaten.
            </li>
            <li>
              <strong>Prior</strong> <Tex>{"P(\\text{Klasse})"}</Tex> — das
              Vorwissen: Wie häufig sind Lachse in diesem See überhaupt?
            </li>
            <li>
              <strong>Evidenz</strong> <Tex>{"P(\\text{Merkmale})"}</Tex> — wie
              häufig solche Messwerte insgesamt vorkommen. Dieser Nenner ist für
              alle Klassen gleich und sorgt nur dafür, dass die
              Wahrscheinlichkeiten zusammen 100 % ergeben.
            </li>
          </ul>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Lieber zählen als rechnen</h2>
          <p>
            Die Formel wird viel anschaulicher, wenn man statt mit
            Wahrscheinlichkeiten mit <strong>Stückzahlen</strong> arbeitet{" "}
            <En>natural frequencies</En>. Stell dir 100 Fische im Netz vor und
            zähle ab.
          </p>
        </section>
      </ScrollSection>

      <BayesTafel />

      <ScrollSection>
        <section>
          <h2>Warum der Prior zählt</h2>
          <p>
            Im Widget oben steckt eine der wichtigsten Einsichten der ganzen
            Lektion: Auch ein <em>guter</em> Hinweis macht eine <em>seltene</em>{" "}
            Klasse nicht automatisch wahrscheinlich.
          </p>
          <p>
            Sind nur 5 von 100 Fischen Lachse, so sind unter den langen Fischen
            trotzdem mehr Barsche als Lachse — einfach weil es so viel mehr
            Barsche gibt. Diesen Denkfehler nennt man{" "}
            <strong>Basisratenfehler</strong> <En>base rate fallacy</En>; er
            steckt auch hinter missverstandenen Corona-Schnelltests und
            Fehlalarmen in der Medizin.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Von Strichlisten zu Glockenkurven</h2>
          <p>
            Bei «lang / kurz» kann man abzählen. Die Länge ist aber eine
            kontinuierliche Grösse — für 47,3 cm gibt es keine Strichliste.
            Statt Häufigkeiten lernt Naive Bayes darum je Klasse eine{" "}
            <strong>Verteilung</strong>: Mittelwert und Streuung der Längen
            aller Lachse bzw. aller Barsche (das ist die Normalverteilung aus
            dem ersten Widget).
          </p>
          <p>
            Das «Training» besteht also nur aus ein paar Mittelwerten — deshalb
            ist Naive Bayes extrem schnell.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Was daran «naiv» ist</h2>
          <p>
            Das Wort <em>naiv</em> steht für die Vereinfachung, dass alle
            Merkmale als voneinander unabhängig angenommen werden{" "}
            <En>conditional independence</En>. Dann darf man die
            Einzelwahrscheinlichkeiten nämlich einfach multiplizieren:
          </p>
          <DMath>
            {
              "P(x_1, x_2, \\dots \\mid \\text{Klasse}) \\approx P(x_1 \\mid \\text{Klasse}) \\cdot P(x_2 \\mid \\text{Klasse}) \\cdots"
            }
          </DMath>
          <p>Für unsere Fische heisst das:</p>
          <DMath>
            {
              "P(\\text{Lachs} \\mid \\text{L\u00e4nge}, \\text{Helligkeit}) \\propto P(\\text{L\u00e4nge} \\mid \\text{Lachs}) \\cdot P(\\text{Helligkeit} \\mid \\text{Lachs}) \\cdot P(\\text{Lachs})"
            }
          </DMath>
          <p>
            Das Zeichen <Tex>{"\\propto"}</Tex> heisst «proportional zu»: Den
            Nenner lassen wir weg und normieren erst am Schluss. Die Annahme
            stimmt praktisch nie (lange Fische sind auch schwerer), aber sie
            funktioniert verblüffend gut.
          </p>
        </section>
      </ScrollSection>

      <BayesZweiMerkmale />

      <ScrollSection>
        <section>
          <h2>Zwei Stolperfallen</h2>
          <p>
            <strong>Die Null.</strong> Zählt man Häufigkeiten aus und ist ein
            Merkmalswert bei einer Klasse <em>nie</em> vorgekommen, so ist dort
            <Tex>{"P = 0"}</Tex> — und das Produkt wird null, egal wie gut alles
            andere passt. Ein einziger nie gesehener Wert kippt die ganze
            Entscheidung. Abhilfe: zu jeder Zählung eine 1 dazuaddieren{" "}
            <strong>(Laplace-Glättung</strong> <En bare>smoothing</En>
            <strong>)</strong>.
          </p>
          <p>
            <strong>Winzige Zahlen.</strong> Multipliziert man viele kleine
            Wahrscheinlichkeiten, wird das Produkt so klein, dass der Computer
            es auf 0 rundet. Darum rechnet man in der Praxis mit{" "}
            <strong>Logarithmen</strong> und <em>addiert</em> statt zu
            multiplizieren — das Ergebnis ist dasselbe, die Reihenfolge bleibt
            erhalten.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>
            Das Standardbeispiel: Spamfilter <En>spam filter</En>
          </h2>
          <p>
            Jedes Wort einer Mail ist ein Merkmal. Kommt «Gewinn» in 80 % der
            Spam-Mails vor, aber nur in 2 % der normalen, so verschiebt dieses
            Wort die Wahrscheinlichkeit deutlich Richtung Spam.
          </p>
          <p>
            Multipliziert über alle Wörter ergibt sich die Entscheidung — mit
            wenigen Zeilen Code und ohne Training im eigentlichen Sinn, nur mit
            Häufigkeiten aus einer Tabelle.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Mini-Rechnung</h2>
          <p>
            Von 100 Mails sind 40 Spam. «Gewinn» kommt in 32 der 40 Spam-Mails
            vor (<Tex>{"P = 0{,}8"}</Tex>) und in 1 der 60 anderen (
            <Tex>{"P \\approx 0{,}017"}</Tex>). Für eine Mail mit diesem Wort
            gilt:
          </p>
          <DMath>
            {
              "\\text{Spam}: 0{,}8 \\cdot 0{,}4 = 0{,}32 \\quad\\text{gegen}\\quad \\text{Ham}: 0{,}017 \\cdot 0{,}6 = 0{,}01"
            }
          </DMath>
          <p>
            Der grössere Wert gewinnt — die Mail ist Spam. Den Nenner braucht
            man dafür nicht einmal, weil er für beide Klassen gleich ist.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Stärken und Grenzen</h2>
          <p>
            Naive Bayes ist extrem schnell, braucht wenig Daten und liefert eine{" "}
            <strong>Wahrscheinlichkeit</strong> <En>class probability</En> statt
            nur einer Antwort — man sieht, wie sicher sich das Modell ist.
          </p>
          <p>
            Dafür bricht es ein, wenn die Merkmale stark voneinander abhängen —
            misst man die Fischlänge versehentlich zweimal (in cm und in mm),
            zählt dieser Hinweis doppelt und das Modell wird übermütig sicher.
            Auch die Form der Grenze ist festgelegt: Mit Normalverteilungen
            ergeben sich glatte, einfache Grenzen, nie zerklüftete Gebiete wie
            bei k-NN.
          </p>
          <p>
            Damit haben wir vier Verfahren beisammen. Zeit für den Vergleich.
          </p>
        </section>
      </ScrollSection>

      <LearningGoals>
        <ul>
          <li>
            Ich kann den Satz von Bayes aufschreiben und seine Teile benennen.
          </li>
          <li>
            Ich kann den Satz von Bayes auf eine einfache Klassifikationsaufgabe
            anwenden.
          </li>
          <li>Ich kann sagen, was an Naive Bayes «naiv» ist.</li>
          <li>
            Ich kann Prior, Likelihood, Evidenz und Posterior am Fischbeispiel
            benennen.
          </li>
          <li>
            Ich kann mit natürlichen Häufigkeiten (100 Fische) erklären, warum
            ein guter Hinweis bei einer seltenen Klasse trotzdem wenig aussagt.
          </li>
          <li>
            Ich kann erklären, warum man die Wahrscheinlichkeiten mehrerer
            Merkmale multipliziert und am Schluss normiert.
          </li>
          <li>
            Ich kann erklären, wie ein Spamfilter aus Worthäufigkeiten eine
            Entscheidung berechnet.
          </li>
          <li>
            Ich kann Stärken und Schwächen von Naive Bayes gegenüber den anderen
            Verfahren nennen.
          </li>
        </ul>
      </LearningGoals>
    </>
  );
}
