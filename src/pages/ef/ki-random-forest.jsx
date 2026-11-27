import En from "@components/En";
import LearningGoals from "@components/LearningGoals";
import RandomForestLab from "@components/ml/RandomForestLab";
import WaldIdee from "@components/ml/WaldIdee";
import ScrollSection from "@components/ScrollSection";

export default function KIRandomForest() {
  return (
    <>
      <div className="title-slide">
        <h1>Random Forest</h1>
        <h2>Viele mittelmässige Bäume ergeben ein gutes Modell</h2>
      </div>

      <ScrollSection>
        <section>
          <h2>Das Problem: ein Baum ist wackelig</h2>
          <p>
            Einzelne Bäume haben eine unangenehme Eigenschaft: Tauscht man nur
            wenige Trainingsfische aus, sieht der Baum völlig anders aus. Ein so
            empfindliches Modell nennt man <em>varianzreich</em>{" "}
            <En>high variance</En>.
          </p>
          <p>
            Die Idee des <strong>Random Forest</strong> ist verblüffend: Statt
            den einen perfekten Baum zu suchen, baut man absichtlich{" "}
            <strong>viele verschiedene</strong> — und lässt sie abstimmen.
          </p>
        </section>
      </ScrollSection>

      <WaldIdee />

      <ScrollSection>
        <section>
          <h2>Zutat 1: Bagging</h2>
          <p>
            Jeder Baum wird auf einer eigenen Stichprobe <En>sample</En>{" "}
            trainiert, die man durch <em>Ziehen mit Zurücklegen</em>{" "}
            <En>bootstrap sampling</En> aus den Daten erzeugt. Manche Fische
            kommen doppelt vor, andere gar nicht.
          </p>
          <p>
            So sieht jeder Baum eine leicht andere Welt — und macht dadurch
            andere Fehler.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Zutat 2 und 3: Zufall und Mehrheit</h2>
          <p>
            <strong>Zufällige Merkmale</strong> <En>random feature subset</En>:
            An jedem Knoten darf der Baum nur eine zufällige Auswahl der
            Merkmale betrachten. So entstehen auch dann unterschiedliche Bäume,
            wenn ein Merkmal sehr dominant ist.
          </p>
          <p>
            <strong>Abstimmung</strong> <En>majority vote</En>: Für eine
            Vorhersage befragt man alle Bäume und nimmt die Mehrheit. Der
            Stimmenanteil ist gleich noch ein Mass dafür, wie sicher die Sache
            ist.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Warum das funktioniert</h2>
          <p>
            Weil die Fehler der einzelnen Bäume in verschiedene Richtungen
            zeigen, heben sie sich beim Abstimmen weitgehend auf. Dieses
            Grundprinzip — viele mittelmässige Modelle ergeben zusammen ein
            gutes — heisst <strong>Ensemble</strong> <En>ensemble learning</En>.
          </p>
          <p>
            Es steckt auch hinter <strong>Boosting</strong> (z.&nbsp;B.
            XGBoost), wo jeder neue Baum gezielt die Fehler der bisherigen
            ausbügelt. Auf Tabellendaten gewinnen solche Verfahren bis heute
            regelmässig gegen neuronale Netze.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Probiere es aus</h2>
          <p>
            Erhöhe die Anzahl Bäume und beobachte, wie die Grenze ruhiger wird.
          </p>
        </section>
      </ScrollSection>

      <RandomForestLab />

      <ScrollSection>
        <section>
          <h2>Zwei nützliche Nebenprodukte</h2>
          <ul>
            <li>
              <strong>Wichtigkeit der Merkmale</strong>{" "}
              <En>feature importance</En>: Addiert man für jedes Merkmal die
              Gini-Gewinne aller Fragen, die es benutzt haben, erhält man eine
              Rangliste — welche Messgrösse trägt überhaupt etwas bei?
            </li>
            <li>
              <strong>Out-of-Bag-Fehler</strong> <En>out-of-bag error</En>:
              Jeder Baum hat etwa ein Drittel der Daten nie gesehen. Diese
              Fische sind eine kostenlose Testmenge.
            </li>
          </ul>
          <p>
            Der Preis: Den Wald kann man nicht mehr lesen. Die
            Nachvollziehbarkeit des einzelnen Baums ist weg.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Und woher wissen wir, dass es besser ist?</h2>
          <p>
            Wir haben eben behauptet, der Wald sei «besser» als der tiefe Baum.
            Gemessen haben wir das noch nicht — und auf den Trainingsdaten darf
            man es nicht messen.
          </p>
          <p>
            Bevor wir weitere Verfahren anschauen, brauchen wir deshalb eine
            ehrliche Messmethode. Das ist das nächste Kapitel.
          </p>
        </section>
      </ScrollSection>

      <LearningGoals>
        <ul>
          <li>
            Ich kann erklären, warum ein einzelner Entscheidungsbaum
            varianzreich ist.
          </li>
          <li>
            Ich kann die drei Zutaten eines Random Forest (Bagging, zufällige
            Merkmalsauswahl <En bare>random feature subset</En>, Abstimmung{" "}
            <En bare>majority vote</En>) erklären.
          </li>
          <li>
            Ich kann begründen, warum ein Ensemble stabiler ist als ein
            einzelnes Modell.
          </li>
          <li>
            Ich kann Merkmalswichtigkeit <En bare>feature importance</En> und
            Out-of-Bag-Fehler beschreiben und sagen, wozu sie dienen.
          </li>
          <li>
            Ich kann Entscheidungsbaum und Random Forest bezüglich
            Nachvollziehbarkeit und Form der Entscheidungsgrenze vergleichen.
          </li>
        </ul>
      </LearningGoals>
    </>
  );
}
