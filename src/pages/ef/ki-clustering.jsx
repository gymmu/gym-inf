import En from "@components/En";
import { DMath, Math as Tex } from "@components/Katex.jsx";
import LearningGoals from "@components/LearningGoals";
import ClusterIdee from "@components/ml/ClusterIdee";
import KMeansElbow from "@components/ml/KMeansElbow";
import KMeansLab from "@components/ml/KMeansLab";
import ScrollSection from "@components/ScrollSection";

export default function KIClustering() {
  return (
    <>
      <div className="title-slide">
        <h1>Clustering mit k-Means</h1>
        <h2>Gruppen finden, wenn niemand die Antwort kennt</h2>
      </div>

      {/* ── 1. Ohne Etiketten ────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Lernen ohne Lehrer</h2>
          <p>
            Bisher stand bei jedem Trainingsfisch die Art daneben. Irgendjemand
            musste diese Etiketten vergeben — meistens von Hand, und das ist
            teuer. Bei einem Datensatz mit Millionen Bildern ist das schlicht
            nicht machbar.
          </p>
          <p>
            Darum die neue Frage: Kann man aus den Daten etwas lernen, wenn gar
            keine Antworten dabeistehen? Diese Art von Aufgabe heisst{" "}
            <strong>unüberwachtes Lernen</strong> <En>unsupervised learning</En>
            , im Gegensatz zum <strong>überwachten Lernen</strong>{" "}
            <En>supervised learning</En> der letzten Abschnitte.
          </p>
          <p>
            Die häufigste Aufgabe dieser Art ist <strong>Clustering</strong>{" "}
            <En>cluster analysis</En>: Finde Gruppen von Punkten, die
            untereinander ähnlich und von den anderen verschieden sind. Wichtig
            ist der Unterschied zur Klassifikation:
          </p>
          <ul>
            <li>
              <strong>Klassifikation</strong> <En>classification</En>: Die
              Klassen sind bekannt, gesucht ist die Zuordnungsregel.
            </li>
            <li>
              <strong>Clustering</strong> <En>clustering</En>: Die Gruppen sind{" "}
              <em>nicht</em> bekannt — sie sind das Ergebnis. Was eine Gruppe
              bedeutet, muss der Mensch hinterher deuten.
            </li>
          </ul>
        </section>
      </ScrollSection>

      <ClusterIdee />

      <ScrollSection>
        <section>
          <h2>Wozu man das braucht</h2>
          <p>Typische Anwendungen:</p>
          <ul>
            <li>
              <strong>Kundensegmente</strong> <En>customer segmentation</En>:
              Welche Einkaufstypen gibt es in unseren Daten?
            </li>
            <li>
              <strong>Bildkompression:</strong> Welche 16 Farben beschreiben
              dieses Foto am besten? (Jeder Pixel ist ein Punkt im Farbraum.)
            </li>
            <li>
              <strong>Anomalieerkennung</strong> <En>anomaly detection</En>:
              Welche Messungen passen in überhaupt keine Gruppe?
            </li>
            <li>
              <strong>Biologie:</strong> Welche Gruppen von Lebewesen zeigen
              diese Messdaten — gibt es vielleicht zwei Arten, wo wir eine
              vermutet haben?
            </li>
          </ul>
        </section>
      </ScrollSection>

      {/* ── 2. Der Algorithmus ───────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Der k-Means-Algorithmus</h2>
          <p>
            Die Idee: Jede Gruppe wird durch ihren <strong>Mittelpunkt</strong>{" "}
            <En>centroid</En> vertreten. Gesucht sind <Tex>k</Tex> Mittelpunkte,
            so dass jeder Punkt möglichst nahe bei «seinem» Zentrum liegt. Als
            Mass dafür nimmt man die Summe der quadrierten Abstände:
          </p>
          <DMath>
            {
              "J = \\sum_{i=1}^{n} \\big\\lVert \\mathbf{x}_i - \\boldsymbol{\\mu}_{c(i)} \\big\\rVert^2"
            }
          </DMath>
          <p>
            Dabei ist <Tex>{"c(i)"}</Tex> die Gruppe, zu der Punkt{" "}
            <Tex>{"\\mathbf{x}_i"}</Tex> gehört, und{" "}
            <Tex>{"\\boldsymbol{\\mu}"}</Tex> deren Zentrum. Alle Möglichkeiten
            durchzuprobieren wäre unbezahlbar — es gibt astronomisch viele
            Aufteilungen. Der Trick besteht darin, zwei einfache Schritte
            abzuwechseln:
          </p>
          <ol>
            <li>
              <strong>Zuordnen</strong> <En>assignment step</En>: Zentren
              festhalten, jeden Punkt dem nächstgelegenen Zentrum zuteilen.
            </li>
            <li>
              <strong>Verschieben</strong> <En>update step</En>: Zuordnung
              festhalten, jedes Zentrum in den Schwerpunkt seiner Punkte
              schieben.
            </li>
          </ol>
          <p>
            Beide Schritte können <Tex>J</Tex> nur verkleinern, nie vergrössern.
            Deshalb muss das Verfahren anhalten: Irgendwann ändert sich keine
            Zuordnung mehr. Diese Garantie ist der ganze Grund, warum k-Means so
            beliebt ist — es ist schnell und läuft zuverlässig in ein Ergebnis.
          </p>
          <p>
            Zu Beginn werden die Zentren zufällig gesetzt, oft einfach auf{" "}
            <Tex>k</Tex> zufällig gewählte Datenpunkte.
          </p>
        </section>
      </ScrollSection>

      <KMeansLab />

      {/* ── 3. k wählen ──────────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Woher weiss man k?</h2>
          <p>
            Die Anzahl Gruppen muss man <em>vorher</em> angeben — das ist die
            grösste Schwäche des Verfahrens. Und man kann sie nicht einfach aus{" "}
            <Tex>J</Tex> ablesen: Mehr Zentren ergeben immer eine kleinere
            Streuung, bei <Tex>{"k = n"}</Tex> sogar null (jeder Punkt wird sein
            eigenes Zentrum).
          </p>
          <p>
            Die <strong>Ellbogen-Methode</strong> <En>elbow method</En> hilft
            weiter: Man lässt k-Means für <Tex>{"k = 1, 2, 3, \\dots"}</Tex>{" "}
            laufen und trägt <Tex>J</Tex> gegen <Tex>k</Tex> auf. Solange man
            echte Gruppen aufteilt, fällt die Kurve steil; sobald man
            zusammengehörende Häufungen zerschneidet, wird sie flach. Der Knick
            dazwischen ist eine gute Wahl.
          </p>
          <p>
            Das bleibt eine Faustregel, keine Rechnung mit eindeutigem Ergebnis.
            In der Praxis kommt immer dazu: Wie viele Gruppen kann ich überhaupt
            sinnvoll gebrauchen? Ein Marketing-Team will fünf Kundentypen, nicht
            300.
          </p>
        </section>
      </ScrollSection>

      <KMeansElbow />

      {/* ── 4. Grenzen ───────────────────────────────────────── */}
      <ScrollSection>
        <section>
          <h2>Grenzen und Verwandte</h2>
          <p>Drei Dinge sollte man über k-Means wissen:</p>
          <ul>
            <li>
              <strong>Der Start zählt.</strong> Je nach zufälligen Startzentren
              landet man in verschiedenen Ergebnissen — das Verfahren findet nur
              ein lokales Minimum <En>local minimum</En>. Abhilfe: mehrmals
              laufen lassen und das Ergebnis mit der kleinsten Streuung behalten
              (oder die geschicktere Initialisierung <em>k-Means++</em>{" "}
              benutzen).
            </li>
            <li>
              <strong>Nur runde Gruppen.</strong> Weil jeder Punkt zum nächsten
              Zentrum kommt, entstehen immer ungefähr kugelförmige Gebiete
              gleicher Grösse. Zwei ineinanderliegende Ringe trennt k-Means
              nicht — genauso wenig wie eine gerade Trennlinie.
            </li>
            <li>
              <strong>Normieren nicht vergessen</strong>{" "}
              <En>feature scaling</En>. Wie bei k-NN entscheidet sonst das
              Merkmal mit den grössten Zahlen.
            </li>
          </ul>
          <p>Für die Fälle, in denen das nicht reicht, gibt es Alternativen:</p>
          <ul>
            <li>
              <strong>Hierarchisches Clustering</strong>{" "}
              <En>hierarchical clustering</En>: Starte mit jedem Punkt als
              eigener Gruppe und verschmelze immer die beiden ähnlichsten. Das
              ergibt einen Baum (Dendrogramm), und man entscheidet erst nachher,
              auf welcher Höhe man ihn abschneidet — man muss <Tex>k</Tex> also
              nicht vorher kennen.
            </li>
            <li>
              <strong>DBSCAN</strong> <En>density-based clustering</En>: Gruppen
              sind dicht besiedelte Gebiete, getrennt durch dünne. Findet
              beliebige Formen (auch Ringe) und erklärt einzelne Punkte
              ausdrücklich zu <em>Rauschen</em> <En>noise</En>.
            </li>
            <li>
              <strong>Dimensionsreduktion</strong>{" "}
              <En>dimensionality reduction</En> (PCA, t-SNE): kein Clustering,
              aber der übliche Vorbereitungsschritt — viele Merkmale werden auf
              zwei zusammengefasst, damit man die Daten überhaupt zeichnen kann.
            </li>
          </ul>
        </section>
      </ScrollSection>

      <LearningGoals>
        <ul>
          <li>
            Ich kann überwachtes <En bare>supervised learning</En> und
            unüberwachtes Lernen <En bare>unsupervised learning</En>{" "}
            unterscheiden und je ein Beispiel nennen.
          </li>
          <li>
            Ich kann Klassifikation und Clustering gegeneinander abgrenzen.
          </li>
          <li>
            Ich kann die zwei Schritte von k-Means beschreiben und auf einem
            kleinen Datensatz von Hand eine Runde ausführen.
          </li>
          <li>
            Ich kann begründen, warum k-Means immer anhält und warum es trotzdem
            nicht das beste Ergebnis finden muss.
          </li>
          <li>
            Ich kann die Streuung <Tex>J</Tex> berechnen und erklären, warum sie
            allein die Anzahl Gruppen nicht bestimmen kann.
          </li>
          <li>
            Ich kann die Ellbogen-Methode anwenden und ihr Ergebnis
            interpretieren.
          </li>
          <li>
            Ich kann zwei Grenzen von k-Means nennen und je ein alternatives
            Verfahren zuordnen.
          </li>
        </ul>
      </LearningGoals>
    </>
  );
}
