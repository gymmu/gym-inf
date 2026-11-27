import En from "@components/En";
import { DMath, Math as Tex } from "@components/Katex.jsx";
import LearningGoals from "@components/LearningGoals";
import PolyFitLab from "@components/ml/PolyFitLab";
import RegressionsVerfahren from "@components/ml/RegressionsVerfahren";
import ScrollSection from "@components/ScrollSection";

export default function KIRegressionVerfahren() {
  return (
    <>
      <div className="title-slide">
        <h1>Krumme Zusammenhänge</h1>
        <h2>Polynome, Überanpassung und andere Regressionsverfahren</h2>
      </div>

      {/* ── 1. Polynome ──────────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Wenn die Gerade nicht passt</h2>
          <p>
            Die Temperatur über den Tag steigt bis zum Nachmittag und fällt
            danach wieder. Eine Gerade kann so etwas nicht beschreiben — sie
            müsste sich für «immer steigend» oder «immer fallend» entscheiden.
            Das ist derselbe Engpass wie bei XOR in der Klassifikation: Das
            Modell ist zu starr für die Aufgabe.
          </p>
          <p>
            Die einfachste Abhilfe ist dieselbe wie bei der SVM mit Kernel:{" "}
            <strong>zusätzliche Merkmale erfinden</strong>{" "}
            <En>feature engineering</En>. Wir nehmen Potenzen der Eingabe dazu:
          </p>
          <DMath>{"\\hat{y} = a_0 + a_1 x + a_2 x^2 + a_3 x^3 + \\dots"}</DMath>
          <p>
            Der entscheidende Punkt: Diese Funktion ist zwar in <Tex>x</Tex>{" "}
            krumm, aber in den gesuchten <Tex>{"a_i"}</Tex> immer noch{" "}
            <strong>linear</strong>. Wir behandeln also <Tex>{"x^2"}</Tex> und{" "}
            <Tex>{"x^3"}</Tex> einfach als zwei weitere Merkmale und rechnen
            danach genau dieselbe lineare Regression wie vorher. Das Verfahren
            heisst zu Recht weiterhin «lineare Regression» — man sagt nur{" "}
            <strong>polynomiale Regression</strong>{" "}
            <En>polynomial regression</En> dazu, wenn die Zusatzmerkmale
            Potenzen sind.
          </p>
          <p>
            Ein praktischer Hinweis: Wenn <Tex>x</Tex> gross wird, explodiert{" "}
            <Tex>{"x^{10}"}</Tex> völlig. Deshalb skaliert man die Eingabe
            vorher, hier auf <Tex>{"u = x/24"}</Tex>. Auch das ist wieder
            dieselbe Normierung wie bei k-NN.
          </p>
        </section>
      </ScrollSection>

      <PolyFitLab />

      {/* ── 2. Überanpassung ─────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Überanpassung — jetzt zum Anfassen</h2>
          <p>
            Beim Entscheidungsbaum war Überanpassung etwas abstrakt. Beim
            Polynom sieht man sie direkt: Ein Polynom vom Grad{" "}
            <Tex>{"n-1"}</Tex> geht durch <Tex>n</Tex> beliebige Punkte{" "}
            <em>exakt</em> hindurch. Der Trainingsfehler wird null — und
            zwischen den Punkten schlägt die Kurve wilde Haken, die mit dem
            Tagesverlauf nichts mehr zu tun haben.
          </p>
          <p>Die Diagnose läuft immer gleich:</p>
          <ul>
            <li>
              Trainingsfehler hoch, Testfehler hoch →{" "}
              <strong>Unteranpassung</strong> <En>underfitting</En>, das Modell
              ist zu starr (Grad erhöhen).
            </li>
            <li>
              Trainingsfehler klein, Testfehler viel grösser →{" "}
              <strong>Überanpassung</strong> <En>overfitting</En>, das Modell
              ist zu beweglich (Grad senken, mehr Daten, regularisieren).
            </li>
          </ul>
          <p>
            <strong>Regularisierung</strong> <En>regularization</En> ist dabei
            der eleganteste Hebel. Man lässt das grosse Modell zu, bestraft im
            Loss aber grosse Koeffizienten:
          </p>
          <DMath>
            {
              "L = \\underbrace{\\frac{1}{n}\\sum (y_i - \\hat{y}_i)^2}_{\\text{Fehler}} + \\underbrace{\\lambda \\sum_j a_j^2}_{\\text{Strafe}}"
            }
          </DMath>
          <p>
            Wilde Haken brauchen grosse Koeffizienten — die Strafe macht sie
            unattraktiv, und das Modell wählt die glatteste Kurve, die noch gut
            passt. Mit der Quadratsumme heisst das Verfahren{" "}
            <strong>Ridge</strong> und mit der Betragssumme{" "}
            <strong>Lasso</strong>. Lasso setzt unnötige Koeffizienten sogar
            exakt auf null und wählt damit gleich die Merkmale aus{" "}
            <En>feature selection</En>. Bei neuronalen Netzen heisst derselbe
            Gedanke <En bare>weight decay</En>.
          </p>
          <p>
            Das ist übrigens Ockhams Rasiermesser in Formelform: Von zwei
            Erklärungen, die gleich gut passen, ist die einfachere vorzuziehen{" "}
            <En>Occam's razor</En>.
          </p>
        </section>
      </ScrollSection>

      {/* ── 3. Andere Verfahren ──────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Jedes Klassifikationsverfahren kann auch Regression</h2>
          <p>
            Die Verfahren aus der ersten Einheit lassen sich alle auf Zahlen
            umstellen. Das Rezept ist jedes Mal dasselbe: Wo vorher{" "}
            <em>abgestimmt</em> wurde, wird jetzt <em>gemittelt</em>.
          </p>
          <ul>
            <li>
              <strong>k-NN-Regression</strong> <En>k-NN regression</En>: Suche
              die <Tex>k</Tex> nächsten Punkte und nimm den Mittelwert ihrer
              Zielwerte.
            </li>
            <li>
              <strong>Regressionsbaum</strong> <En>regression tree</En>:
              Dieselben Ja/Nein-Fragen, aber die beste Frage ist jetzt die,
              welche die <em>Streuung</em> der Zielwerte am stärksten senkt.
              Jedes Blatt sagt den Mittelwert seiner Punkte voraus.
            </li>
            <li>
              <strong>Random Forest / Gradient Boosting</strong>: Viele solche
              Bäume, deren Vorhersagen gemittelt werden. Auf Tabellendaten ist
              das bis heute oft das beste verfügbare Verfahren.
            </li>
            <li>
              <strong>Neuronales Netz</strong> <En>neural network</En>: Genau
              dasselbe Netz wie bei der Klassifikation — nur mit einem einzigen
              Ausgang <em>ohne</em> Softmax und mit MSE als Loss.
            </li>
          </ul>
          <p>
            Interessant ist, was diese Verfahren unterscheidet: Baum und k-NN
            liefern <strong>Treppenfunktionen</strong> <En>step functions</En>.
            Sie geben immer nur Mittelwerte von Werten zurück, die schon in den
            Daten vorkamen. Nach aussen setzen sie deshalb den Randwert konstant
            fort — <strong>extrapolieren können sie nicht</strong>{" "}
            <En>extrapolation</En>. Eine Gerade extrapoliert bereitwillig, dafür
            manchmal ins Absurde (negative Preise für winzige Wohnungen).
          </p>
        </section>
      </ScrollSection>

      <RegressionsVerfahren />

      {/* ── 4. Praxis ────────────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Worauf man in der Praxis achtet</h2>
          <ul>
            <li>
              <strong>Nicht extrapolieren.</strong> Ein Modell, das mit
              Wohnungen von 30 bis 130 m² gelernt hat, darf nichts über ein
              Schloss mit 2000 m² sagen. Das ist der häufigste Missbrauch von
              Regression.
            </li>
            <li>
              <strong>Ausreisser prüfen, nicht löschen.</strong> Erst nachsehen,
              woher der Punkt kommt: Messfehler, Tippfehler — oder der
              interessanteste Fall im ganzen Datensatz?
            </li>
            <li>
              <strong>Einheiten mitdenken.</strong> «Im Mittel 48 daneben» ist
              wertlos ohne Einheit und ohne Vergleich zur Streuung der
              Zielgrösse.
            </li>
            <li>
              <strong>Zeitreihen sind besonders.</strong> Wer die Zukunft
              vorhersagen will, darf nicht zufällig in Training und Test
              aufteilen, sondern muss zeitlich trennen: mit der Vergangenheit
              lernen, auf der Zukunft testen.
            </li>
          </ul>
          <p>
            Damit haben wir das ganze Bild: Dieselben Bausteine — Merkmale,
            Modell, Loss, Optimierung, ehrliche Bewertung — tragen von der
            Fischsortierung bis zur Preisprognose. Was bleibt, ist der
            Lernalgorithmus selbst, und der ist für alle diese Modelle derselbe:
            der Gradientenabstieg <En>gradient descent</En>.
          </p>
        </section>
      </ScrollSection>

      <LearningGoals>
        <ul>
          <li>
            Ich kann erklären, warum eine polynomiale Regression trotz krummer
            Kurve ein lineares Modell ist.
          </li>
          <li>
            Ich kann an Trainings- und Testfehler ablesen, ob ein Modell unter-
            oder überangepasst ist, und den Grad entsprechend anpassen.
          </li>
          <li>
            Ich kann die Idee der Regularisierung <En bare>regularization</En>{" "}
            erklären und den Strafterm im Loss benennen.
          </li>
          <li>
            Ich kann beschreiben, wie aus einem Entscheidungsbaum ein
            Regressionsbaum wird.
          </li>
          <li>
            Ich kann begründen, warum Baum und k-NN nicht extrapolieren können,
            eine Gerade aber schon.
          </li>
          <li>
            Ich kann für eine gegebene Aufgabe ein passendes
            Regressionsverfahren auswählen und die Wahl begründen.
          </li>
          <li>
            Ich kann drei typische Fehler beim Anwenden von Regression nennen.
          </li>
        </ul>
      </LearningGoals>
    </>
  );
}
