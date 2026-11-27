import {
  Abgabe,
  Aufgabe,
  Blattkopf,
  Box,
  Teil,
} from "@components/Aufgabenblatt/Aufgabenblatt";
import DataTable from "@components/DataTable/DataTable";
import { DMath } from "@components/Katex.jsx";
import { BLATT_BEREICH, FISCHE } from "@components/ml/blattdaten.js";
import DatensatzExplorer from "@components/ml/DatensatzExplorer.jsx";
import Section from "@components/Section";

export default function KIAufgabenBewertenHand() {
  return (
    <>
      <Section>
        <Blattkopf
          kicker="Woche 11 · Lektion 2 von 2"
          titel="Aufgaben 3: Modelle bewerten"
          meta={[
            { label: "Material", value: "Papier, Bleistift, Taschenrechner" },
            { label: "Umfang", value: "erste Hälfte von Lektion 2" },
            { label: "Pflicht", value: "Aufgaben 1 bis 4" },
          ]}
        >
          <p>
            Ein Modell zu bauen ist leicht. Herauszufinden, ob man ihm glauben
            darf, ist die eigentliche Arbeit. Hier teilen Sie Daten auf, rechnen
            drei Kennzahlen aus und entlarven eine Genauigkeit, die lügt.
          </p>
        </Blattkopf>
      </Section>

      {/* ══════════════════════════════════════════════════════
          TEIL 1 — Train/Test
          ══════════════════════════════════════════════════════ */}
      <Section>
        <Teil nummer="Teil 1" titel="Trainieren und testen">
          Die wichtigste Regel des maschinellen Lernens passt in einen Satz:
          Geprüft wird nur mit Daten, die das Modell noch nie gesehen hat.
        </Teil>

        <DatensatzExplorer
          titel="Dieselben 14 Fische wie auf Blatt 1"
          hinweis="Wählen Sie in der Liste die Fische aus, die Sie zum Testen zurücklegen wollen. Die Auswahl erscheint sofort in der Grafik, und unten sehen Sie, wie viele Barsche und Lachse darin sind."
          punkte={FISCHE}
          bereich={BLATT_BEREICH}
          note="Tipp für Aufgabe 1: Eine gute Testmenge enthält beide Klassen und ist über den ganzen Merkmalsraum verteilt."
        />

        <Aufgabe nummer="1" titel="Eine Testmenge auswählen" tag="ca. 15 min">
          <p>
            Von den 14 Fischen sollen rund 70 % zum Trainieren und 30 % zum
            Testen dienen.
          </p>
          <ol>
            <li>Wie viele Fische kommen in welchen Teil?</li>
            <li>
              Jemand nimmt einfach die ersten vier Zeilen der Liste als
              Testmenge. Wählen Sie diese vier oben aus. Warum ist das eine
              schlechte Testmenge?
            </li>
            <li>
              Wählen Sie selbst eine gute Testmenge aus und notieren Sie die
              Nummern. Begründen Sie Ihre Wahl in einem Satz.
            </li>
            <li>
              Warum darf man die Testmenge nicht erst <em>nach</em> dem
              Trainieren aussuchen?
            </li>
          </ol>
        </Aufgabe>

        <Aufgabe nummer="2" titel="Kreuzvalidierung" tag="ca. 10 min">
          <p>
            Bei der 5-fachen Kreuzvalidierung wird der Datensatz in fünf Blöcke
            geteilt. Jeder Block ist genau einmal Testblock.
          </p>
          <ol>
            <li>
              Zeichnen Sie fünf Zeilen mit je fünf Blöcken und markieren Sie in
              jeder Zeile den Testblock.
            </li>
            <li>Wie oft wird insgesamt trainiert?</li>
            <li>
              Die fünf Durchgänge ergeben 0,80 / 0,90 / 0,70 / 0,85 / 0,75.
              Berechnen Sie den Mittelwert.
            </li>
            <li>
              Warum ist dieser Mittelwert verlässlicher als eine einzelne
              Aufteilung? Was kostet das Verfahren?
            </li>
          </ol>
        </Aufgabe>
      </Section>

      {/* ══════════════════════════════════════════════════════
          TEIL 2 — Wenn Accuracy lügt
          ══════════════════════════════════════════════════════ */}
      <Section>
        <Teil nummer="Teil 2" titel="Eine Zahl genügt nicht">
          Eine seltene Krankheit, ein faules Modell und eine Genauigkeit, die
          nichts wert ist.
        </Teil>

        <Aufgabe nummer="3" titel="Das faule Modell" tag="ca. 10 min">
          <p>
            Von 1000 untersuchten Personen sind 20 krank. Ein Modell sagt bei{" "}
            <em>jeder</em> Person «gesund».
          </p>
          <ol>
            <li>Wie gross ist die Genauigkeit (Accuracy)?</li>
            <li>Wie viele Kranke findet das Modell?</li>
            <li>
              Schreiben Sie in einem Satz auf, wann Accuracy als Kennzahl
              unbrauchbar wird.
            </li>
          </ol>
        </Aufgabe>

        <Aufgabe nummer="4" titel="Konfusionsmatrix" tag="ca. 20 min">
          <p>Ein echtes Modell liefert auf denselben 1000 Personen:</p>
          <DataTable
            headers={["", "Modell: krank", "Modell: gesund"]}
            rows={[
              ["wirklich krank", "16 (TP)", "4 (FN)"],
              ["wirklich gesund", "80 (FP)", "900 (TN)"],
            ]}
            caption="TP = richtig positiv, FP = falsch positiv, FN = falsch negativ, TN = richtig negativ."
          />
          <DMath>
            {
              "\\text{Accuracy} = \\frac{TP+TN}{\\text{alle}} \\qquad \\text{Precision} = \\frac{TP}{TP+FP} \\qquad \\text{Recall} = \\frac{TP}{TP+FN}"
            }
          </DMath>
          <ol>
            <li>
              Berechnen Sie Accuracy, Precision und Recall. Schreiben Sie jede
              Formel hin, bevor Sie einsetzen.
            </li>
            <li>
              Vergleichen Sie die Accuracy mit der des faulen Modells aus
              Aufgabe 3. Welches Modell ist besser — und warum sieht man das an
              der Accuracy nicht?
            </li>
            <li>
              Was bedeuten die 80 falsch positiven Fälle für die betroffenen
              Personen? Und die 4 falsch negativen?
            </li>
            <li>
              Für welchen der beiden Fehler würden Sie das Modell hier
              optimieren? Begründen Sie.
            </li>
          </ol>
          <Box art="loesung">
            <p>
              Accuracy = 916/1000 = 91,6 %, Precision = 16/96 ≈ 16,7 %, Recall =
              16/20 = 80 %.
            </p>
          </Box>
        </Aufgabe>
      </Section>

      {/* ══════════════════════════════════════════════════════
          TEIL 3 — Über- und Unteranpassung
          ══════════════════════════════════════════════════════ */}
      <Section>
        <Teil nummer="Teil 3" titel="Diagnose aus zwei Zahlen">
          Oft genügen zwei Werte: die Genauigkeit im Training und die im Test.
        </Teil>

        <Aufgabe nummer="5" titel="Diagnose stellen" tag="ca. 10 min">
          <DataTable
            headers={["Modell", "Training", "Test", "Diagnose", "Massnahme"]}
            rows={[
              ["A", "0,62", "0,60", "…", "…"],
              ["B", "0,99", "0,71", "…", "…"],
              ["C", "0,93", "0,91", "…", "…"],
            ]}
            caption="Diagnose: Unteranpassung, Überanpassung oder in Ordnung."
          />
          <ol>
            <li>Füllen Sie die Tabelle aus.</li>
            <li>
              Welches der drei Modelle verhält sich wie Ihr tiefer Baum von
              Blatt 1, welches wie ein einzelner Stumpf aus dem Random Forest?
            </li>
            <li>
              Skizzieren Sie das typische Bild: Fehler senkrecht,
              Modellkomplexität waagrecht, je eine Kurve für Training und Test.
              Markieren Sie die beste Stelle.
            </li>
          </ol>
        </Aufgabe>

        <Aufgabe nummer="6" titel="Fehler in den Daten" bonus tag="freiwillig">
          <p>Was läuft in jeder Situation schief?</p>
          <ol>
            <li>
              Ein Modell sagt die Kreditwürdigkeit voraus. Unter den Merkmalen
              steht «Anzahl Mahnungen im nächsten Jahr».
            </li>
            <li>
              Die Fische wurden montags (Barsche) und freitags (Lachse)
              gemessen. Der Wochentag wurde als Merkmal mitgespeichert.
            </li>
            <li>
              Ein Modell wurde zwanzigmal verändert und jedes Mal auf demselben
              Testset geprüft, bis die Zahl gut aussah.
            </li>
          </ol>
        </Aufgabe>
      </Section>

      <Section>
        <Abgabe>
          <ul>
            <li>Ihre Testmenge und die Begründung aus Aufgabe 1.</li>
            <li>Die Skizze der Kreuzvalidierung aus Aufgabe 2.</li>
            <li>Die Rechnungen aus den Aufgaben 3 und 4 mit allen Formeln.</li>
            <li>Die ausgefüllte Tabelle aus Aufgabe 5.</li>
          </ul>
        </Abgabe>
      </Section>
    </>
  );
}
