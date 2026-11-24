import { Math as Tex } from "@components/Katex.jsx";
import LearningGoals from "@components/LearningGoals";
import DigitRegression from "@components/neural/DigitRegression";
import GradientDescent1D from "@components/neural/GradientDescent1D";
import GradientDescent2D from "@components/neural/GradientDescent2D";
import ScrollSection from "@components/ScrollSection";

export default function KINeuronaleNetzeRegression() {
  return (
    <>
      <div className="title-slide">
        <h1>Gradient Descent und Regression</h1>
        <h2>Von Kategorien zu Zahlen</h2>
      </div>

      {/* ── Gradient Descent, ein Gewicht ───────────────────── */}
      <ScrollSection>
        <section>
          <h2>Der Algorithmus</h2>
          <ol>
            <li>Vorhersage berechnen</li>
            <li>
              Loss <Tex>{"L"}</Tex> messen
            </li>
            <li>
              Gradient <Tex>{"\\partial L / \\partial w"}</Tex> bestimmen
            </li>
            <li>
              <Tex>
                {"w \\leftarrow w - \\eta \\cdot \\partial L / \\partial w"}
              </Tex>
            </li>
            <li>Wiederholen</li>
          </ol>
          <p>
            Die Lernrate <Tex>{"\\eta"}</Tex> bestimmt die Schrittweite.
          </p>
        </section>
      </ScrollSection>

      <GradientDescent1D />

      {/* ── Zwei Gewichte, Loss-Landschaft ──────────────────── */}
      <ScrollSection>
        <section>
          <h2>Zwei Gewichte: Regression</h2>
          <p>
            Statt einer Klasse sagen wir eine <strong>Zahl</strong> voraus:{" "}
            <Tex>{"\\hat{y} = wx + b"}</Tex>. Der Loss ist der mittlere
            quadratische Fehler:
          </p>
          <p>
            <Tex>{"L = \\frac{1}{n}\\sum_i (wx_i + b - y_i)^2"}</Tex>
          </p>
          <p>
            Jeder Punkt der Landschaft ist ein Modell. Gradient Descent rollt
            hinunter.
          </p>
        </section>
      </ScrollSection>

      <GradientDescent2D />

      <ScrollSection>
        <section>
          <h2>Zwei Details</h2>
          <ul>
            <li>
              <strong>Lernrate:</strong> zu klein = ewig, zu gross = Ausbrechen.
            </li>
            <li>
              <strong>SGD:</strong> ein Schritt pro Beispiel statt pro Datensatz
              — zittrig, aber viel schneller.
            </li>
          </ul>
        </section>
      </ScrollSection>

      {/* ── Regression auf Ziffern ──────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Regression auf Ziffernbildern</h2>
          <p>
            Gleiches Netz, gleicher Algorithmus — nur ein Ausgang und MSE statt
            Softmax. Die Frage lautet nicht mehr «welche Klasse?», sondern
            «welcher Wert?».
          </p>
        </section>
      </ScrollSection>

      <DigitRegression />

      <ScrollSection>
        <section>
          <h2>Klassifikation oder Regression?</h2>
          <ul>
            <li>
              <strong>Kategorien</strong> (Ziffer, Katze/Hund) → Softmax +
              Cross-Entropy
            </li>
            <li>
              <strong>Zahlen</strong> (Preis, Temperatur, Fläche) → linearer
              Ausgang + MSE
            </li>
          </ul>
          <p>Der Lernalgorithmus bleibt derselbe.</p>
        </section>
      </ScrollSection>

      <LearningGoals>
        <ul>
          <li>
            Ich kann die Schritte des Gradient-Descent-Algorithmus aufzählen und
            die Update-Regel aufschreiben.
          </li>
          <li>
            Ich kann die Wirkung der Lernrate beschreiben und typische Probleme
            (zu langsam, Divergenz, lokales Minimum) benennen.
          </li>
          <li>
            Ich kann erklären, was eine Loss-Landschaft zeigt und wie der
            Abstieg darin verläuft.
          </li>
          <li>
            Ich kann den Unterschied zwischen Klassifikation und Regression an
            Ausgabeschicht und Loss-Funktion festmachen.
          </li>
          <li>
            Ich kann ein Regressionsziel für Bilddaten formulieren und das
            Ergebnis beurteilen.
          </li>
        </ul>
      </LearningGoals>
    </>
  );
}
