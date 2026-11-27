import En from "@components/En";
import { DMath, Math as Tex } from "@components/Katex.jsx";
import LearningGoals from "@components/LearningGoals";
import LinearFitLab from "@components/ml/LinearFitLab";
import RegressionIdee from "@components/ml/RegressionIdee";
import ScrollSection from "@components/ScrollSection";

export default function KILineareRegression() {
  return (
    <>
      <div className="title-slide">
        <h1>Lineare Regression</h1>
        <h2>Von Klassen zu Zahlen</h2>
      </div>

      {/* ── 1. Die neue Fragestellung ────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Eine Zahl statt einer Schublade</h2>
          <p>
            In der ersten Einheit lautete die Frage immer: <em>Welche</em> von
            wenigen Antworten ist richtig — Barsch oder Lachs, Ziffer 0 bis 9?
            Jetzt ändern wir die Fragestellung. Gesucht ist kein Etikett,
            sondern eine <strong>Zahl</strong>:
          </p>
          <ul>
            <li>Was kostet diese Wohnung mit 86 m²?</li>
            <li>Wie warm wird es morgen um 14 Uhr?</li>
            <li>Wie lange hält dieser Akku noch?</li>
            <li>Wie viele Besucher kommen am Samstag?</li>
          </ul>
        </section>
      </ScrollSection>

      <RegressionIdee />

      <ScrollSection>
        <section>
          <h2>Was sich dadurch ändert</h2>
          <p>
            Diese Aufgabe heisst <strong>Regression</strong> <En>regression</En>
            . Der Unterschied ist nicht bloss sprachlich — er wirkt sich auf
            alles aus:
          </p>
          <table>
            <thead>
              <tr>
                <th />
                <th>Klassifikation</th>
                <th>Regression</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Ausgabe</td>
                <td>eine von k Klassen</td>
                <td>eine reelle Zahl</td>
              </tr>
              <tr>
                <td>gesucht ist</td>
                <td>eine Trennlinie</td>
                <td>eine Vorhersagelinie</td>
              </tr>
              <tr>
                <td>Fehler messen</td>
                <td>richtig / falsch</td>
                <td>Abweichung in Einheiten</td>
              </tr>
              <tr>
                <td>
                  typischer Loss <En>loss function</En>
                </td>
                <td>
                  Kreuzentropie <En>cross-entropy</En>
                </td>
                <td>
                  mittlerer quadratischer Fehler{" "}
                  <En>mean squared error, MSE</En>
                </td>
              </tr>
            </tbody>
          </table>
          <p>
            Vor allem der dritte Punkt ist wichtig: Bei der Klassifikation ist
            eine Antwort richtig oder falsch. Bei der Regression ist sie{" "}
            <em>fast nie</em> exakt richtig — und das ist auch gar nicht das
            Ziel. Es geht darum, wie weit daneben.
          </p>
        </section>
      </ScrollSection>

      {/* ── 2. Modell ────────────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Das Modell: dieselbe Gerade, andere Bedeutung</h2>
          <p>
            Wir tragen wieder Punkte in ein Koordinatensystem ein: auf der
            x-Achse das Merkmal (Fläche), auf der y-Achse das Ziel (Preis). Und
            wir legen wieder eine Gerade hinein:
          </p>
          <DMath>{"\\hat{y} = m\\,x + b"}</DMath>
          <p>
            Das sieht genau aus wie beim Perzeptron — die Bedeutung ist aber
            eine andere. Dort war die Gerade eine <strong>Grenze</strong>:
            Entscheidend war, auf welcher Seite ein Punkt liegt. Hier ist die
            Gerade eine <strong>Vorhersage</strong>: Zu jedem x liest man auf
            der Geraden das zugehörige y ab. Das Dach auf{" "}
            <Tex>{"\\hat{y}"}</Tex> erinnert daran, dass es ein geschätzter Wert
            ist.
          </p>
          <p>
            Mit mehreren Merkmalen (Fläche, Zimmerzahl, Baujahr, Distanz zum
            Bahnhof) wird daraus
          </p>
          <DMath>{"\\hat{y} = w_1 x_1 + w_2 x_2 + \\dots + w_n x_n + b"}</DMath>
          <p>
            — also exakt die Summe, die auch im künstlichen Neuron steht. Ein
            Neuron ohne Aktivierungsfunktion <em>ist</em> eine lineare
            Regression. Das ist der Grund, warum wir diese beiden Einheiten
            zusammen anschauen: Es sind nicht zwei Welten, sondern zwei
            Fragestellungen mit derselben Mathematik.
          </p>
          <p>
            Schön an diesem Modell ist seine Lesbarkeit: <Tex>m</Tex> hat eine
            Einheit und eine klare Bedeutung. Steht da «6,2 Tausend Franken pro
            m²», so weiss man sofort, was ein zusätzlicher Quadratmeter kostet.
            Kein neuronales Netz liefert eine so verständliche Auskunft.
          </p>
        </section>
      </ScrollSection>

      {/* ── 3. Loss ──────────────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Was heisst «beste Gerade»?</h2>
          <p>
            Durch eine Punktwolke lassen sich beliebig viele Geraden legen. Um
            die beste zu finden, braucht es erst eine Definition von «gut». Für
            jeden Datenpunkt ist der <strong>Rest</strong> — das Residuum{" "}
            <En>residual</En> — die Abweichung zwischen Wirklichkeit und
            Vorhersage:
          </p>
          <DMath>{"r_i = y_i - \\hat{y}_i = y_i - (m x_i + b)"}</DMath>
          <p>
            Diese Reste darf man nicht einfach addieren — positive und negative
            würden sich aufheben, und eine völlig falsche Gerade bekäme die Note
            «perfekt». Man quadriert sie deshalb und mittelt:
          </p>
          <DMath>
            {
              "\\text{MSE} = \\frac{1}{n}\\sum_{i=1}^{n}\\big(y_i - (m x_i + b)\\big)^2"
            }
          </DMath>
          <p>
            Das ist der <strong>mittlere quadratische Fehler</strong>{" "}
            <En>mean squared error, MSE</En> — derselbe Loss, den wir beim
            neuronalen Netz schon benutzt haben. Das Quadrieren hat eine
            Nebenwirkung: Ein Punkt, der dreimal so weit weg liegt, zählt
            neunmal so stark. Ausreisser ziehen die Gerade also kräftig zu sich.
            Wer das nicht will, nimmt den{" "}
            <strong>mittleren absoluten Fehler</strong>{" "}
            <En>mean absolute error, MAE</En>{" "}
            <Tex>{"\\text{MAE} = \\frac{1}{n}\\sum |y_i - \\hat{y}_i|"}</Tex>,
            der robuster gegen Ausreisser ist, dafür nicht überall ableitbar.
          </p>
          <p>
            Weil MSE und MAE in Einheiten des Ziels angegeben sind (z.&nbsp;B.
            «im Schnitt 48 000 CHF daneben»), kann man sie zwischen
            verschiedenen Aufgaben nicht vergleichen. Dafür gibt es das{" "}
            <strong>Bestimmtheitsmass</strong>{" "}
            <En>coefficient of determination</En>
          </p>
          <DMath>
            {
              "R^2 = 1 - \\frac{\\sum (y_i - \\hat{y}_i)^2}{\\sum (y_i - \\bar{y})^2}"
            }
          </DMath>
          <p>
            Es vergleicht das Modell mit der dümmstmöglichen Vorhersage, nämlich
            immer den Mittelwert <Tex>{"\\bar{y}"}</Tex> zu nennen.{" "}
            <Tex>{"R^2 = 1"}</Tex> heisst perfekt, <Tex>{"R^2 = 0"}</Tex> heisst
            «nicht besser als der Mittelwert», und negative Werte sind möglich —
            dann ist das Modell schlechter als gar kein Modell.
          </p>
        </section>
      </ScrollSection>

      <LinearFitLab />

      {/* ── 4. Lösung ────────────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Zwei Wege zur Lösung</h2>
          <p>
            Jetzt ist die Aufgabe klar: Suche <Tex>m</Tex> und <Tex>b</Tex>, so
            dass der MSE minimal wird. Dafür gibt es zwei Wege.
          </p>
          <p>
            <strong>Weg 1: exakt ausrechnen.</strong> Der MSE ist in{" "}
            <Tex>m</Tex> und <Tex>b</Tex> eine nach oben geöffnete Parabel. Im
            Minimum sind beide partiellen Ableitungen null. Setzt man{" "}
            <Tex>{"\\partial L/\\partial m = 0"}</Tex> und{" "}
            <Tex>{"\\partial L/\\partial b = 0"}</Tex> an, lässt sich das
            Gleichungssystem von Hand auflösen und ergibt die geschlossene
            Lösung:
          </p>
          <DMath>
            {
              "m = \\frac{\\sum (x_i - \\bar{x})(y_i - \\bar{y})}{\\sum (x_i - \\bar{x})^2}, \\qquad b = \\bar{y} - m\\,\\bar{x}"
            }
          </DMath>
          <p>
            Man beachte den zweiten Teil: Die Gerade geht immer durch den
            Schwerpunkt <Tex>{"(\\bar{x}, \\bar{y})"}</Tex> der Punktwolke.
            Dieser Weg heisst <strong>Methode der kleinsten Quadrate</strong>{" "}
            <En>least squares</En>, ist über 200 Jahre alt (Gauss) und liefert
            die Lösung in einem einzigen Durchgang durch die Daten.
          </p>
          <p>
            <strong>Weg 2: bergab laufen.</strong> Man startet mit irgendwelchen
            Werten und folgt dem Gefälle des Fehlers —{" "}
            <strong>Gradientenabstieg</strong> <En>gradient descent</En>, das
            Verfahren aus dem nächsten Abschnitt. Das ist umständlicher und
            ungenauer. Warum tut man es trotzdem? Weil Weg 1 nur für lineare
            Modelle existiert. Sobald Aktivierungsfunktionen oder mehrere
            Schichten im Spiel sind, gibt es keine Formel mehr — Gradient
            Descent funktioniert aber weiterhin. Deshalb ist es das universelle
            Werkzeug des maschinellen Lernens.
          </p>
        </section>
      </ScrollSection>

      {/* ── 5. Korrelation ───────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Wie stark ist der Zusammenhang?</h2>
          <p>
            Eine Gerade lässt sich durch jede Punktwolke legen — auch durch eine
            völlig strukturlose. Ob das sinnvoll ist, sagt die{" "}
            <strong>Korrelation</strong> <En>correlation</En>:
          </p>
          <DMath>
            {
              "r = \\frac{\\sum (x_i - \\bar{x})(y_i - \\bar{y})}{\\sqrt{\\sum (x_i - \\bar{x})^2}\\sqrt{\\sum (y_i - \\bar{y})^2}} \\in [-1; 1]"
            }
          </DMath>
          <p>
            <Tex>{"r = 1"}</Tex> bedeutet: Alle Punkte liegen exakt auf einer
            steigenden Geraden. <Tex>{"r = -1"}</Tex>: exakt auf einer
            fallenden. <Tex>{"r \\approx 0"}</Tex>: kein <em>linearer</em>{" "}
            Zusammenhang — was nicht heisst, dass es keinen Zusammenhang gibt.
            Die Tagestemperatur hängt klar von der Uhrzeit ab, und trotzdem ist
            ihre Korrelation mit der Uhrzeit nahe null, weil der Zusammenhang
            gekrümmt ist.
          </p>
          <p>
            Und noch einmal der wichtigste Satz dieser Einheit: Korrelation ist
            keine Kausalität. Dass zwei Grössen gemeinsam steigen, sagt nichts
            darüber, ob die eine die andere verursacht — oft steckt eine dritte
            Ursache dahinter (Eisverkauf und Sonnenbrand steigen beide mit der
            Temperatur).
          </p>
        </section>
      </ScrollSection>

      <LearningGoals>
        <ul>
          <li>
            Ich kann Klassifikation und Regression an der Art der Ausgabe
            unterscheiden und zu beiden je drei Beispiele nennen.
          </li>
          <li>
            Ich kann erklären, worin sich die Gerade beim Perzeptron und bei der
            Regression unterscheidet, obwohl die Gleichung dieselbe ist.
          </li>
          <li>
            Ich kann Residuen zeichnen und den MSE für eine gegebene Gerade von
            Hand berechnen.
          </li>
          <li>
            Ich kann begründen, warum beim Loss quadriert wird, und beschreiben,
            welche Folge das für Ausreisser hat.
          </li>
          <li>
            Ich kann <Tex>{"R^2"}</Tex> interpretieren und sagen, womit das
            Modell dabei verglichen wird.
          </li>
          <li>
            Ich kann mit der Formel der kleinsten Quadrate die Regressionsgerade
            eines kleinen Datensatzes berechnen.
          </li>
          <li>
            Ich kann die Steigung einer Regressionsgeraden in der Sprache der
            Anwendung deuten (inklusive Einheit).
          </li>
          <li>
            Ich kann erklären, was die Korrelation misst, und warum aus ihr
            keine Ursache folgt.
          </li>
        </ul>
      </LearningGoals>
    </>
  );
}
