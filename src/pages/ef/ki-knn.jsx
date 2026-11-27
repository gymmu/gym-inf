import En from "@components/En";
import { DMath, Math as Tex } from "@components/Katex.jsx";
import LearningGoals from "@components/LearningGoals";
import KnnExplorer from "@components/ml/KnnExplorer";
import KnnIdee from "@components/ml/KnnIdee";
import ScrollSection from "@components/ScrollSection";

export default function KIKnn() {
  return (
    <>
      <div className="title-slide">
        <h1>k-nächste Nachbarn</h1>
        <h2>Das faulste Klassifikationsverfahren</h2>
      </div>

      <ScrollSection>
        <section>
          <h2>Dieselben drei Fragen</h2>
          <ul>
            <li>
              <strong>Form der Grenze?</strong>
            </li>
            <li>
              <strong>Gütemass?</strong>
            </li>
            <li>
              <strong>Wie wird optimiert?</strong>
            </li>
          </ul>
          <p>
            Der Baum hat geantwortet: Rechtecke, Gini, gieriges Durchprobieren.
            k-NN antwortet auf alle drei Fragen überraschend anders.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Die Idee: frag die Nachbarn</h2>
          <p>
            Der Entscheidungsbaum verarbeitet die Trainingsdaten zu einem Modell
            und wirft die Daten danach weg. <strong>k-nächste Nachbarn</strong>{" "}
            <En>k-nearest neighbours</En> macht es genau umgekehrt: Es speichert
            alle Trainingsdaten und tut sonst gar nichts.
          </p>
          <p>
            Erst wenn ein neuer Fisch kommt, wird gerechnet: Suche die{" "}
            <Tex>k</Tex> ähnlichsten bekannten Fische und lass sie abstimmen.
            Man nennt das <strong>faules Lernen</strong> <En>lazy learning</En>{" "}
            — das Lernen wird bis zum letzten Moment aufgeschoben.
          </p>
        </section>
      </ScrollSection>

      <KnnIdee />

      <ScrollSection>
        <section>
          <h2>«Ähnlich» heisst: nahe</h2>
          <p>
            Als Mass dient der euklidische <strong>Abstand</strong>{" "}
            <En>Euclidean distance</En>, den wir aus der Geometrie kennen:
          </p>
          <DMath>
            {"d(\\mathbf{p}, \\mathbf{q}) = \\sqrt{(p_1-q_1)^2 + (p_2-q_2)^2}"}
          </DMath>
          <p>
            Die Form der Grenze wird dadurch nicht vorgegeben: Sie entsteht
            direkt aus den Daten und darf beliebig zerklüftet sein.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Achtung: Einheiten entscheiden mit</h2>
          <p>
            Die Länge wird in Zentimetern gemessen (Werte um 40), die Helligkeit
            zwischen 0 und 1. Ohne Vorbereitung entscheidet die Länge praktisch
            allein, weil ihre Zahlen viel grösser sind.
          </p>
          <p>
            Deshalb muss man die Merkmale zuerst <strong>normieren</strong>{" "}
            <En>feature scaling</En>, also auf einen gemeinsamen Bereich bringen
            — z.&nbsp;B. alle auf <Tex>{"[0;1]"}</Tex>. Bei allen
            abstandsbasierten Verfahren ist das Pflicht.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Die Wahl von k</h2>
          <p>
            Bei <Tex>{"k = 1"}</Tex> zählt nur der nächste Nachbar: Jeder
            einzelne Messfehler bekommt sein eigenes Gebiet — wieder
            Überanpassung.
          </p>
          <p>
            Bei sehr grossem <Tex>k</Tex> stimmen Fische aus der ganzen Umgebung
            mit ab, und feine Strukturen verschwinden. Man wählt <Tex>k</Tex>{" "}
            ungerade (kein Unentschieden) und probiert es systematisch aus.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Probiere es aus</h2>
          <p>
            Verändere <Tex>k</Tex> und beobachte, wie sich die
            Entscheidungsgebiete verändern.
          </p>
        </section>
      </ScrollSection>

      <KnnExplorer />

      <ScrollSection>
        <section>
          <h2>Der Preis der Faulheit</h2>
          <p>
            k-NN braucht keine Trainingszeit, dafür ist jede Vorhersage teuer:
            Es muss der Abstand zu <em>allen</em> gespeicherten Punkten
            gerechnet werden. Bei 10 Millionen Trainingsbeispielen ist das pro
            Anfrage spürbar — genau umgekehrt zum neuronalen Netz, das lange
            trainiert und dann blitzschnell antwortet.
          </p>
          <p>
            Dazu kommt der <strong>Fluch der Dimensionen</strong>{" "}
            <En>curse of dimensionality</En>: Mit vielen Merkmalen liegen alle
            Punkte ungefähr gleich weit voneinander entfernt, und «der nächste
            Nachbar» verliert seine Bedeutung.
          </p>
        </section>
      </ScrollSection>

      <ScrollSection>
        <section>
          <h2>Wofür man es benutzt</h2>
          <p>
            Für zwei bis zehn aussagekräftige Merkmale ist k-NN eine starke und
            sehr einfach erklärbare Methode — und das Grundprinzip von{" "}
            <strong>Empfehlungssystemen</strong> <En>recommender systems</En>{" "}
            («Nutzer wie du mochten auch …»).
          </p>
          <p>
            Eine Schwäche bleibt: k-NN zieht keine klare Linie. Welche Gerade
            wäre denn die <em>beste</em>? Das beantwortet das nächste Kapitel.
          </p>
        </section>
      </ScrollSection>

      <LearningGoals>
        <ul>
          <li>
            Ich kann das k-NN-Verfahren beschreiben und für einen neuen Punkt
            von Hand durchführen.
          </li>
          <li>
            Ich kann begründen, warum Merkmale vor einer Abstandsrechnung
            normiert werden müssen, und ein Beispiel für den Fehler ohne
            Normierung geben.
          </li>
          <li>
            Ich kann die Wirkung von <Tex>k</Tex> auf die Entscheidungsgebiete
            beschreiben und die Extremfälle beurteilen.
          </li>
          <li>
            Ich kann erklären, was faules Lernen <En bare>lazy learning</En>{" "}
            bedeutet, und Vor- und Nachteile gegenüber einem Entscheidungsbaum
            nennen.
          </li>
        </ul>
      </LearningGoals>
    </>
  );
}
