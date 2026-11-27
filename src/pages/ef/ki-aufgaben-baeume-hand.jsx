import {
  Abgabe,
  Aufgabe,
  Blattkopf,
  Box,
  Figur,
  Teil,
} from "@components/Aufgabenblatt/Aufgabenblatt";
import DataTable from "@components/DataTable/DataTable";
import { DMath, Math as Tex } from "@components/Katex.jsx";
import {
  BLATT_BEREICH,
  FISCHE,
  NEUE_FISCHE,
} from "@components/ml/blattdaten.js";
import DatensatzExplorer from "@components/ml/DatensatzExplorer.jsx";
import Section from "@components/Section";

export default function KIAufgabenBaeumeHand() {
  return (
    <>
      <Section>
        <Blattkopf
          kicker="Woche 11 · Lektion 1 von 2"
          titel="Aufgaben 1: Entscheidungsbäume und Random Forest"
          meta={[
            {
              label: "Material",
              value: "Papier, Bleistift, Lineal, Taschenrechner",
            },
            { label: "Umfang", value: "Lektion 1 (zusammen mit Blatt 2)" },
            { label: "Pflicht", value: "Aufgaben 1 bis 5" },
          ]}
        >
          <p>
            Sie rechnen hier von Hand nach, was der Computer in der Theorie in
            Millisekunden tut: einen Schnitt bewerten, den besten auswählen und
            daraus einen Baum bauen.
          </p>
          <p>
            Den Datensatz müssen Sie <strong>nicht</strong> abzeichnen — er
            steht gleich unten auf dieser Seite. Sie können jeden Punkt in der
            Liste anklicken und sehen ihn sofort in der Grafik.
          </p>
        </Blattkopf>
        <Box art="tipp" titel="Die zwei Lektionen">
          <p>
            <strong>Lektion 1:</strong> dieses Blatt (Bäume, Random Forest) und
            danach Blatt 2 «kNN, SVM, Naive Bayes».
            <br />
            <strong>Lektion 2:</strong> Blatt 3 «Modelle bewerten» und Blatt 4
            «k-Means». Alle vier Blätter benutzen denselben Datensatz.
          </p>
        </Box>
      </Section>

      {/* ══════════════════════════════════════════════════════
          DER DATENSATZ
          ══════════════════════════════════════════════════════ */}
      <Section>
        <Teil nummer="Teil 0" titel="Der Datensatz der Woche">
          14 Fische, zwei Merkmale, zwei Klassen. Damit arbeiten alle vier
          Blätter.
        </Teil>
        <DatensatzExplorer
          titel="14 gemessene Fische — Liste und Punktwolke"
          hinweis="Gemessen wurden die Länge x in Zentimetern und die Helligkeit y auf einer Skala von 0 bis 100. Klicken Sie eine Zeile an, um den Punkt in der Grafik zu finden — oder klicken Sie in der Grafik auf einen Punkt, um ihn in der Liste zu markieren. Mehrfachauswahl ist möglich; unten stehen Anzahl und Mittelwert der Auswahl."
          punkte={FISCHE}
          bereich={BLATT_BEREICH}
          extra={NEUE_FISCHE}
          extraTitel="Drei neue Fische (Klasse unbekannt)"
          note="Die drei Rauten P, Q und R sind noch nicht einsortiert. Sie brauchen sie in Aufgabe 4 und 6."
        />
        <Box art="tipp">
          <p>
            Wählen Sie einmal «nur Barsch» und einmal «nur Lachs» aus. Wo liegen
            die beiden Gruppen? Schreiben Sie <em>einen</em> Satz auf, der
            beschreibt, wie sich die Arten unterscheiden.
          </p>
        </Box>
      </Section>

      {/* ══════════════════════════════════════════════════════
          TEIL 1 — Gini
          ══════════════════════════════════════════════════════ */}
      <Section>
        <Teil nummer="Teil 1" titel="Einen Schnitt bewerten">
          Ein Schnitt ist gut, wenn die beiden Töpfe danach möglichst
          «sortenrein» sind. Diese Reinheit misst der Gini-Index.
        </Teil>

        <DMath>{"G = 1 - p_0^2 - p_1^2"}</DMath>
        <p>
          Dabei ist <Tex>{"p_0"}</Tex> der Anteil der Barsche und{" "}
          <Tex>{"p_1"}</Tex> der Anteil der Lachse im Topf.
        </p>

        <Aufgabe nummer="1" titel="Gini ausrechnen" tag="ca. 10 min">
          <p>Füllen Sie die Tabelle aus. Rechnen Sie auf drei Stellen genau.</p>
          <DataTable
            headers={["Topf", "Barsche", "Lachse", "p₀", "p₁", "G"]}
            rows={[
              ["A", "8", "0", "…", "…", "…"],
              ["B", "6", "2", "…", "…", "…"],
              ["C", "4", "4", "…", "…", "…"],
              ["D", "7", "7", "…", "…", "…"],
            ]}
            caption="Kontrolle: Topf C ergibt G = 0,5 und Topf A ergibt G = 0."
          />
          <ol>
            <li>Welcher Topf ist am reinsten, welcher am unreinsten?</li>
            <li>
              Zwischen welchen beiden Zahlen liegt <Tex>{"G"}</Tex> bei zwei
              Klassen immer?
            </li>
          </ol>
        </Aufgabe>

        <Aufgabe nummer="2" titel="Zwei Schnitte vergleichen" tag="ca. 20 min">
          <p>
            Ein Schnitt erzeugt zwei Töpfe. Bewertet wird er mit dem gewichteten
            Mittel der beiden Gini-Werte:
          </p>
          <DMath>
            {
              "G_{\\text{Schnitt}} = \\frac{n_L}{n}\\,G_L + \\frac{n_R}{n}\\,G_R"
            }
          </DMath>
          <p>Gehen Sie für jeden der beiden Schnitte gleich vor:</p>
          <ol>
            <li>
              Fischnummern aufschreiben, die <strong>ja</strong> ergeben, und
              die, die <strong>nein</strong> ergeben (Grafik oben benutzen).
            </li>
            <li>
              In beiden Töpfen Barsche und Lachse zählen und <Tex>{"G"}</Tex>{" "}
              ausrechnen.
            </li>
            <li>
              Daraus <Tex>{"G_{\\text{Schnitt}}"}</Tex> bestimmen.
            </li>
          </ol>
          <DataTable
            headers={["Schnitt", "ja-Topf (B / L)", "nein-Topf (B / L)", "G"]}
            rows={[
              ["I: Helligkeit y ≤ 52", "… / …", "… / …", "…"],
              ["II: Länge x ≤ 33", "… / …", "… / …", "…"],
            ]}
          />
          <ol start={4}>
            <li>
              Welcher Schnitt ist besser? Vor dem Schnitt war{" "}
              <Tex>{"G = 0{,}5"}</Tex>. Wie viel gewinnt der bessere Schnitt?
            </li>
            <li>
              Erklären Sie das Ergebnis mit der Grafik: Warum trennt der eine
              Schnitt besser als der andere?
            </li>
          </ol>
          <Box art="loesung">
            <p>
              Schnitt I: ja-Topf 6 Barsche / 1 Lachs, nein-Topf 1 Barsch / 6
              Lachse, also <Tex>{"G_{\\text{Schnitt}} \\approx 0{,}245"}</Tex>.
              Schnitt II ergibt <Tex>{"\\approx 0{,}333"}</Tex>.
            </p>
          </Box>
        </Aufgabe>
      </Section>

      {/* ══════════════════════════════════════════════════════
          TEIL 2 — Der Baum
          ══════════════════════════════════════════════════════ */}
      <Section>
        <Teil nummer="Teil 2" titel="Den Baum wachsen lassen">
          Dieselbe Prozedur noch einmal — aber jetzt getrennt in jedem der
          beiden Töpfe. Das ist der ganze Algorithmus.
        </Teil>

        <Aufgabe nummer="3" titel="Die zweite Ebene" tag="ca. 20 min">
          <p>
            Die Wurzel ist der Sieger aus Aufgabe 2: <code>y ≤ 52?</code> In
            beiden Töpfen sitzt noch genau ein «falscher» Fisch. Sie prüfen
            jetzt nur die angegebenen Kandidaten — mehr muss nicht sein.
          </p>
          <ol>
            <li>
              <strong>Linker Topf</strong> (7 Fische, <code>y ≤ 52</code>):
              Rechnen Sie <Tex>{"G_{\\text{Schnitt}}"}</Tex> für{" "}
              <code>y ≤ 42,5</code> und für <code>x ≤ 29</code>. Welcher ist
              besser?
            </li>
            <li>
              <strong>Rechter Topf</strong> (7 Fische, <code>y &gt; 52</code>):
              Dasselbe für <code>y ≤ 59</code> und für <code>x ≤ 40</code>.
            </li>
            <li>
              Zeichnen Sie den Baum mit zwei Ebenen. Schreiben Sie in jedes
              Blatt, welche Fische darin liegen und welche Klasse die Mehrheit
              hat.
            </li>
            <li>
              Zwei Blätter sind noch nicht rein: In beiden liegen genau zwei
              Fische verschiedener Art. Geben Sie für jedes dieser Blätter einen
              dritten Schnitt an, der die beiden Fische trennt.
            </li>
          </ol>
          <Figur caption="Gerüst des Baums — füllen Sie es aus.">
            {`                [ y ≤ 52 ? ]
                 /         \\
            ja  /           \\  nein
       [ Frage 2 ? ]     [ Frage 3 ? ]
         /     \\           /     \\
     Blatt   Blatt     Blatt   Blatt`}
          </Figur>
          <Box art="loesung">
            <p>
              Links gewinnt <code>y ≤ 42,5</code> mit{" "}
              <Tex>{"G_{\\text{Schnitt}} \\approx 0{,}143"}</Tex>, rechts
              gewinnt <code>y ≤ 59</code> mit demselben Wert.
            </p>
          </Box>
        </Aufgabe>

        <Aufgabe nummer="4" titel="Vorhersagen machen" tag="ca. 15 min">
          <p>
            Benutzen Sie Ihren fertigen Baum aus Aufgabe 3 (mit der dritten
            Ebene) für die drei neuen Fische P, Q und R aus Teil 0.
          </p>
          <DataTable
            headers={["Fisch", "x", "y", "Weg durch den Baum", "Vorhersage"]}
            rows={[
              ["P", "22", "60", "…", "…"],
              ["Q", "36", "55", "…", "…"],
              ["R", "48", "52", "…", "…"],
            ]}
          />
          <ol>
            <li>
              Füllen Sie die Tabelle aus. Schreiben Sie den Weg als Folge von
              Antworten auf, z. B. «nein → ja → Blatt».
            </li>
            <li>
              Markieren Sie P, Q und R in der Grafik oben. Bei welchem der drei
              fühlen Sie sich unwohl? Begründen Sie mit der Lage des Punktes.
            </li>
            <li>
              Ihr Baum ordnet alle 14 Trainingsfische richtig ein — die
              Trainingsgenauigkeit ist also 100 %. Warum ist das <em>kein</em>{" "}
              gutes Zeichen? Nennen Sie den Fachbegriff.
            </li>
          </ol>
        </Aufgabe>
      </Section>

      {/* ══════════════════════════════════════════════════════
          TEIL 3 — Random Forest
          ══════════════════════════════════════════════════════ */}
      <Section>
        <Teil nummer="Teil 3" titel="Viele einfache Bäume statt eines tiefen">
          Ein Random Forest lässt viele absichtlich <em>schwache</em> Bäume
          abstimmen. Hier sind drei davon — jeder stellt nur eine einzige Frage.
        </Teil>

        <Aufgabe nummer="5" titel="Drei Bäume, eine Mehrheit" tag="ca. 20 min">
          <DataTable
            headers={["Baum", "Regel", "Fehler auf den 14 Fischen"]}
            rows={[
              ["Baum 1", "y ≤ 52 → Barsch, sonst Lachs", "…"],
              ["Baum 2", "x ≤ 37 → Barsch, sonst Lachs", "…"],
              ["Baum 3", "y ≤ 46 → Barsch, sonst Lachs", "…"],
            ]}
          />
          <ol>
            <li>
              Bestimmen Sie für jeden Baum, welche Fische er falsch einordnet,
              und tragen Sie die Nummern in die Tabelle ein. Wie gross ist die
              Trainingsgenauigkeit der drei Bäume?
            </li>
            <li>
              Lassen Sie alle drei Bäume über P, Q und R abstimmen und bilden
              Sie die Mehrheit.
            </li>
            <li>
              Vergleichen Sie mit Aufgabe 4: Bei welchem Fisch entscheidet der
              Wald anders als der tiefe Baum? Welche Antwort überzeugt Sie mehr?
            </li>
            <li>
              Jeder einzelne Baum ist schlechter als der Baum aus Teil 2.
              Trotzdem ist der Wald in der Praxis besser. Erklären Sie das in
              zwei Sätzen.
            </li>
          </ol>
          <DataTable
            headers={["Fisch", "Baum 1", "Baum 2", "Baum 3", "Mehrheit"]}
            rows={[
              ["P (22|60)", "…", "…", "…", "…"],
              ["Q (36|55)", "…", "…", "…", "…"],
              ["R (48|52)", "…", "…", "…", "…"],
            ]}
          />
          <Box art="loesung">
            <p>
              Baum 1 irrt bei den Fischen 7 und 8, die Bäume 2 und 3 bei je drei
              Fischen.
            </p>
          </Box>
        </Aufgabe>

        <Aufgabe
          nummer="6"
          titel="Woher die Unterschiede kommen"
          tag="ca. 10 min"
        >
          <p>
            Damit die Bäume verschieden werden, sieht jeder nur eine
            Zufallsauswahl der Daten: Man zieht 14-mal <em>mit Zurücklegen</em>{" "}
            aus den 14 Fischen (<strong>Bootstrap</strong>). Eine solche Ziehung
            ist:
          </p>
          <p>
            <code>3, 5, 5, 1, 9, 12, 2, 14, 9, 6, 11, 3, 13, 8</code>
          </p>
          <ol>
            <li>Welche Fische kommen mehrfach vor?</li>
            <li>
              Welche Fische fehlen ganz? Diese heissen{" "}
              <strong>Out-of-Bag</strong> und dienen später zum Testen.
            </li>
            <li>
              Wie viel Prozent der Daten fehlen hier? (Theoretisch sind es rund
              37 %.)
            </li>
            <li>
              Warum wäre ein Wald nutzlos, in dem alle Bäume dieselbe Frage
              stellen?
            </li>
          </ol>
        </Aufgabe>

        <Aufgabe
          nummer="7"
          titel="Warum die Mehrheit gewinnt"
          bonus
          tag="freiwillig"
        >
          <p>
            Drei Bäume irren unabhängig voneinander mit Wahrscheinlichkeit 0,3.
            Entschieden wird per Mehrheit.
          </p>
          <ol>
            <li>Wann irrt der Wald? Listen Sie die Fälle auf.</li>
            <li>
              Rechnen Sie die Wahrscheinlichkeit aus und vergleichen Sie mit
              0,3.
            </li>
            <li>
              Was passiert, wenn die drei Bäume immer <em>gemeinsam</em> irren?
            </li>
          </ol>
        </Aufgabe>
      </Section>

      <Section>
        <Abgabe>
          <ul>
            <li>Die Gini-Tabellen aus den Aufgaben 1 und 2 mit Rechenweg.</li>
            <li>Den gezeichneten Baum aus Aufgabe 3.</li>
            <li>Die beiden ausgefüllten Tabellen aus den Aufgaben 4 und 5.</li>
            <li>Ihre Antworten zu Aufgabe 6.</li>
          </ul>
          <p>
            Pflicht sind die Aufgaben 1 bis 5. Aufgabe 6 besprechen wir
            gemeinsam, Aufgabe 7 ist für alle, die schnell sind.
          </p>
        </Abgabe>
      </Section>
    </>
  );
}
