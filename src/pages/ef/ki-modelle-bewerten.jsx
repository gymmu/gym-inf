import En from "@components/En";
import { DMath, Math as Tex } from "@components/Katex.jsx";
import LearningGoals from "@components/LearningGoals";
import TrainTestIdee from "@components/ml/TrainTestIdee";
import ScrollSection from "@components/ScrollSection";

export default function KIModelleBewerten() {
  return (
    <>
      <div className="title-slide">
        <h1>Modelle bewerten und vergleichen</h1>
        <h2>Wann ist ein Modell gut?</h2>
      </div>

      {/* ── 1. Train/Test ────────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Die wichtigste Regel: nicht am Gelernten prüfen</h2>
          <p>
            Wir haben jetzt fünf Verfahren für dieselbe Aufgabe. Welches soll
            man nehmen? Die Antwort muss aus den Daten kommen — und dabei macht
            man leicht einen folgenschweren Fehler.
          </p>
          <p>
            Ein Entscheidungsbaum mit genug Tiefe klassifiziert{" "}
            <strong>100 % der Trainingsdaten richtig</strong>. Das beweist genau
            nichts: Eine Liste mit allen Trainingsfischen täte dasselbe. Eine
            Prüfung mit den Aufgaben, die man vorher auswendig gelernt hat, ist
            keine Prüfung.
          </p>
        </section>
      </ScrollSection>

      <TrainTestIdee />

      <ScrollSection>
        <section>
          <h2>Training, Test — und Validierung</h2>
          <p>
            Deshalb teilt man die Daten <em>vor</em> dem Training auf:
          </p>
          <ul>
            <li>
              <strong>Trainingsmenge</strong> <En>training set</En> (ca. 70 %):
              Damit wird gelernt.
            </li>
            <li>
              <strong>Testmenge</strong> <En>test set</En> (ca. 30 %): Wird
              weggesperrt und erst ganz am Schluss einmal benutzt.
            </li>
          </ul>
          <p>
            Wer zusätzlich Einstellungen wie <Tex>k</Tex> oder die Baumtiefe
            auswählen will, braucht noch eine dritte Menge, die{" "}
            <strong>Validierungsmenge</strong> <En>validation set</En>. Sonst
            sucht man sich die Einstellung heraus, die zufällig auf der
            Testmenge am besten abschneidet — und schummelt sich so wieder
            selbst an.
          </p>
          <p>
            Bei wenigen Daten nimmt man stattdessen{" "}
            <strong>Kreuzvalidierung</strong> <En>cross-validation</En>: Die
            Daten werden in fünf Teile geteilt; jeder Teil ist einmal Testmenge,
            während mit den übrigen vier trainiert wird. Am Ende mittelt man die
            fünf Ergebnisse. So wird jeder Datenpunkt einmal zum Prüfen
            gebraucht.
          </p>
        </section>
      </ScrollSection>

      {/* ── 2. Masszahlen ────────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Eine Zahl genügt nicht</h2>
          <p>
            Das naheliegende Mass ist die <strong>Treffergenauigkeit</strong>{" "}
            <En>accuracy</En>: der Anteil richtiger Antworten. Sie kann aber
            gründlich in die Irre führen.
          </p>
          <p>
            Beispiel: Eine Krankheit betrifft 1 von 1000 Personen. Ein Programm,
            das immer «gesund» sagt, hat eine Genauigkeit von 99,9 % — und ist
            vollkommen nutzlos. Bei solchen <em>unausgewogenen</em> Daten{" "}
            <En>imbalanced data</En> muss man genauer hinsehen.
          </p>
          <p>
            Dafür schreibt man alle Fälle in eine{" "}
            <strong>Wahrheitsmatrix</strong> <En>confusion matrix</En>. Bei zwei
            Klassen gibt es vier Felder: richtig positiv (RP), richtig negativ
            (RN), falsch positiv (FP, falscher Alarm) und falsch negativ (FN,
            übersehen). Daraus ergeben sich die üblichen Masszahlen:
          </p>
          <DMath>
            {
              "\\text{Genauigkeit} = \\frac{RP + RN}{\\text{alle}} \\qquad \\text{Präzision} = \\frac{RP}{RP + FP} \\qquad \\text{Trefferquote} = \\frac{RP}{RP + FN}"
            }
          </DMath>
          <ul>
            <li>
              <strong>Präzision</strong> <En>precision</En>: Wenn das Modell
              Alarm schlägt — wie oft stimmt das? (Wichtig beim Spamfilter: Eine
              fälschlich aussortierte Bewerbung ist schlimm.)
            </li>
            <li>
              <strong>Trefferquote</strong> <En>recall</En>: Wie viele der
              echten Fälle findet das Modell? (Wichtig in der Medizin: Ein
              übersehener Tumor ist schlimmer als ein falscher Alarm.)
            </li>
          </ul>
          <p>
            Die beiden lassen sich gegeneinander ausspielen — wer bei jedem
            Verdacht Alarm schlägt, hat eine perfekte Trefferquote und eine
            miserable Präzision. Ihr harmonisches Mittel, der{" "}
            <strong>F1-Wert</strong> <En>F1 score</En>, fasst beides in einer
            Zahl zusammen. Welche Masszahl zählt, ist am Ende keine Frage der
            Informatik, sondern der Anwendung.
          </p>
        </section>
      </ScrollSection>

      {/* ── 3. Bias/Varianz ──────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Zu einfach, zu kompliziert, genau richtig</h2>
          <p>
            Hinter allen beobachteten Effekten steckt dieselbe Abwägung. Jedes
            Modell macht aus zwei Gründen Fehler:
          </p>
          <ul>
            <li>
              <strong>Verzerrung</strong> <En>bias</En>: Das Modell ist zu starr
              für die Daten. Eine Gerade kann einen Ring nicht trennen — egal
              wie viele Daten man hat. Erkennbar daran, dass schon der{" "}
              <em>Trainingsfehler</em> hoch ist. Das ist{" "}
              <strong>Unteranpassung</strong> <En>underfitting</En>.
            </li>
            <li>
              <strong>Varianz</strong> <En>variance</En>: Das Modell ist so
              beweglich, dass es dem Zufall in den Daten folgt. Erkennbar an
              einem kleinen Trainingsfehler bei grossem <em>Testfehler</em>. Das
              ist <strong>Überanpassung</strong> <En>overfitting</En>.
            </li>
          </ul>
          <p>
            Fast alle Stellschrauben, die wir gesehen haben, regeln genau diese
            eine Achse: Baumtiefe, Anzahl Bäume im Forest, <Tex>k</Tex> bei
            k-NN, Weichheit des Randes bei der SVM. Klein = starr (viel Bias),
            gross = beweglich (viel Varianz). Diese Abwägung heisst{" "}
            <En bare>bias-variance tradeoff</En>. Gesucht ist das Minimum des
            Testfehlers dazwischen.
          </p>
          <p>Zwei Hebel helfen immer:</p>
          <ul>
            <li>
              <strong>Mehr Daten</strong> verringern die Varianz, ohne die
              Verzerrung zu erhöhen — deshalb ist Datensammeln so wertvoll.
            </li>
            <li>
              <strong>Ensembles</strong> <En>ensemble methods</En> (Random
              Forest) mitteln die Varianz vieler beweglicher Modelle weg.
            </li>
          </ul>
        </section>
      </ScrollSection>

      {/* ── 4. Daten ─────────────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Der häufigste Fehler steckt in den Daten</h2>
          <p>
            In der Praxis scheitern Projekte selten am Verfahren, sondern an den
            Daten. Drei Fallen, die man kennen sollte:
          </p>
          <ul>
            <li>
              <strong>Verzerrte Stichprobe</strong> <En>sampling bias</En>:
              Wurden alle Fische am selben Morgen aus demselben Becken gemessen,
              lernt das Modell diesen Morgen — nicht die Fischarten. Systeme zur
              Gesichtserkennung, die nur mit hellhäutigen Gesichtern trainiert
              wurden, versagen bei allen anderen.
            </li>
            <li>
              <strong>Verrat durch Hilfsmerkmale</strong> <En>data leakage</En>:
              Enthält der Datensatz versehentlich eine Spalte, die die Antwort
              verrät (etwa die Nummer des Zielbeckens), sind die Ergebnisse
              glänzend — und wertlos.
            </li>
            <li>
              <strong>Korrelation ist keine Ursache</strong>{" "}
              <En>correlation ≠ causation</En>: Ein Modell findet Zusammenhänge,
              keine Gründe. Dass die Störche mit den Geburten zusammen
              auftreten, macht sie nicht zur Ursache.
            </li>
          </ul>
          <p>
            Daraus folgt die wichtigste Frage vor jedem Projekt: Woher kommen
            diese Daten, wer fehlt darin — und was passiert, wenn das Modell
            sich irrt?
          </p>
        </section>
      </ScrollSection>

      <LearningGoals>
        <ul>
          <li>
            Ich kann erklären, warum man ein Modell nicht mit seinen
            Trainingsdaten bewerten darf, und wie Trainings-, Validierungs- und
            Testmenge zusammenspielen.
          </li>
          <li>Ich kann das Vorgehen bei einer Kreuzvalidierung beschreiben.</li>
          <li>
            Ich kann eine Wahrheitsmatrix <En bare>confusion matrix</En>{" "}
            aufstellen und daraus Genauigkeit <En bare>accuracy</En>, Präzision{" "}
            <En bare>precision</En> und Trefferquote <En bare>recall</En>{" "}
            berechnen.
          </li>
          <li>
            Ich kann an einem Beispiel begründen, warum die Treffergenauigkeit
            allein irreführend sein kann.
          </li>
          <li>
            Ich kann Unter- und Überanpassung anhand von Trainings- und
            Testfehler auseinanderhalten und je eine Gegenmassnahme nennen.
          </li>
          <li>
            Ich kann für ein gegebenes Verfahren die Stellschraube angeben, mit
            der man zwischen starr und beweglich wählt.
          </li>
          <li>
            Ich kann drei typische Probleme in Datensätzen benennen und
            erklären, welche Folgen sie haben.
          </li>
        </ul>
      </LearningGoals>
    </>
  );
}
