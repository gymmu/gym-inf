import En from "@components/En";
import LearningGoals from "@components/LearningGoals";
import GrenzenIdee from "@components/ml/GrenzenIdee";
import ModellVergleich from "@components/ml/ModellVergleich";
import ScrollSection from "@components/ScrollSection";

export default function KIVerfahrenVergleich() {
  return (
    <>
      <div className="title-slide">
        <h1>Verfahren im Vergleich</h1>
        <h2>Dasselbe Bild, verschiedene Grenzen</h2>
      </div>

      <ScrollSection>
        <section>
          <h2>Dieselbe Aufgabe, andere Antworten</h2>
          <p>
            Alle bisherigen Verfahren lösen genau dieselbe Aufgabe: Sie teilen
            den Merkmalsraum <En>feature space</En> in Gebiete auf.
          </p>
          <p>
            Sie unterscheiden sich nur darin, <em>welche Formen</em> sie dafür
            zur Verfügung haben und <em>wie</em> sie die Grenze aus den Daten
            bestimmen.
          </p>
        </section>
      </ScrollSection>

      <GrenzenIdee />

      <ScrollSection>
        <section>
          <h2>Form der Grenze</h2>
          <table>
            <thead>
              <tr>
                <th>Verfahren</th>
                <th>Form der Grenze</th>
                <th>Wie gelernt wird</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  Entscheidungsbaum <En>decision tree</En>
                </td>
                <td>Rechtecke</td>
                <td>
                  gierig <En>greedy</En>, bester Gini-Gewinn
                </td>
              </tr>
              <tr>
                <td>Random Forest</td>
                <td>viele Rechtecke</td>
                <td>
                  viele Bäume, Mehrheit <En>majority vote</En>
                </td>
              </tr>
              <tr>
                <td>
                  k-NN <En>k-nearest neighbours</En>
                </td>
                <td>zerklüftet</td>
                <td>
                  gar nicht — erst bei der Abfrage <En>lazy learning</En>
                </td>
              </tr>
              <tr>
                <td>
                  SVM <En>support vector machine</En>
                </td>
                <td>
                  Gerade (oder Kernel <En>kernel</En>)
                </td>
                <td>
                  breitester Korridor <En>maximum margin</En>
                </td>
              </tr>
              <tr>
                <td>Naive Bayes</td>
                <td>aus Wahrscheinlichkeiten</td>
                <td>Häufigkeiten zählen</td>
              </tr>
            </tbody>
          </table>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Stärken und Schwächen</h2>
          <table>
            <thead>
              <tr>
                <th>Verfahren</th>
                <th>Stärke</th>
                <th>Schwäche</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Entscheidungsbaum</td>
                <td>
                  lesbar, erklärbar <En>interpretable</En>
                </td>
                <td>
                  wackelig, überanpassend <En>overfitting</En>
                </td>
              </tr>
              <tr>
                <td>Random Forest</td>
                <td>robust, stark auf Tabellen</td>
                <td>nicht mehr lesbar</td>
              </tr>
              <tr>
                <td>k-NN</td>
                <td>kein Training, einfach</td>
                <td>langsam bei Anfragen</td>
              </tr>
              <tr>
                <td>SVM</td>
                <td>
                  grosser Sicherheitsabstand <En>large margin</En>
                </td>
                <td>Parameterwahl, grosse Datenmengen</td>
              </tr>
              <tr>
                <td>Naive Bayes</td>
                <td>sehr schnell, wenig Daten nötig</td>
                <td>naive Unabhängigkeitsannahme</td>
              </tr>
            </tbody>
          </table>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Schalte zwischen den Verfahren um</h2>
          <p>
            Dieselben Daten, verschiedene Modelle — achte auf Trainings- und
            Testgenauigkeit.
          </p>
        </section>
      </ScrollSection>

      <ModellVergleich />

      <ScrollSection>
        <section>
          <h2>Kein Verfahren ist immer das beste</h2>
          <p>
            Wechsle den Datensatz, und die Rangliste ändert sich. Auf den
            Ring-Daten verliert die gerade Grenze, auf verrauschten Daten
            verliert das zu komplexe Modell.
          </p>
          <p>
            Diese Erfahrung hat einen Namen:{" "}
            <strong>
              <En bare>No Free Lunch Theorem</En>
            </strong>
            . Es gibt kein Verfahren, das für alle Aufgaben das beste ist — man
            muss ausprobieren und <em>messen</em>.
          </p>
        </section>
      </ScrollSection>

      <LearningGoals>
        <ul>
          <li>
            Ich kann für jedes behandelte Verfahren die Form der
            Entscheidungsgrenze angeben.
          </li>
          <li>
            Ich kann zu jedem Verfahren je eine Stärke und eine Schwäche nennen.
          </li>
          <li>
            Ich kann zu einer gegebenen Aufgabe ein passendes Verfahren
            vorschlagen und meine Wahl begründen.
          </li>
          <li>
            Ich kann erklären, was «No Free Lunch» für die Praxis bedeutet.
          </li>
        </ul>
      </LearningGoals>
    </>
  );
}
