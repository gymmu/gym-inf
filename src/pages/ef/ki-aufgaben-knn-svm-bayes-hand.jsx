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

export default function KIAufgabenKnnSvmBayesHand() {
  return (
    <>
      <Section>
        <Blattkopf
          kicker="Woche 11 · Lektion 1 von 2"
          titel="Aufgaben 2: kNN, SVM und Naive Bayes"
          meta={[
            {
              label: "Material",
              value: "Papier, Lineal, Zirkel, Taschenrechner",
            },
            { label: "Umfang", value: "zweite Hälfte von Lektion 1" },
            { label: "Pflicht", value: "Aufgaben 1 bis 5" },
          ]}
        >
          <p>
            Drei weitere Verfahren — dieselben Daten wie auf Blatt 1. Achten Sie
            bei jedem Verfahren auf dieselben zwei Fragen:{" "}
            <strong>Welche Form hat die Grenze?</strong> und{" "}
            <strong>Welche Punkte bestimmen sie?</strong>
          </p>
        </Blattkopf>
      </Section>

      {/* ══════════════════════════════════════════════════════
          TEIL 1 — kNN
          ══════════════════════════════════════════════════════ */}
      <Section>
        <Teil nummer="Teil 1" titel="k nächste Nachbarn">
          Kein Training, keine Formel — nur messen und abstimmen lassen.
        </Teil>

        <DatensatzExplorer
          titel="Die 14 Fische und der neue Fisch Q"
          hinweis="Der neue Fisch Q (36 | 55) ist unten in der zweiten Liste. Wählen Sie Q zusammen mit einzelnen Fischen aus, um die Nachbarschaft zu sehen."
          punkte={FISCHE}
          bereich={BLATT_BEREICH}
          extra={NEUE_FISCHE.filter((p) => p.nr === "Q")}
          extraTitel="Neuer Fisch"
          note="Die Abstände rechnen Sie von Hand — die Grafik sagt Ihnen nur, welche Fische überhaupt in Frage kommen."
        />

        <Aufgabe nummer="1" titel="Nachbarn suchen" tag="ca. 20 min">
          <DMath>{"d(Q, P) = \\sqrt{(x_Q - x_P)^2 + (y_Q - y_P)^2}"}</DMath>
          <ol>
            <li>
              Berechnen Sie den Abstand von <Tex>{"Q = (36 \\mid 55)"}</Tex> zu
              den Fischen 5, 7, 8, 9, 10 und 12. Runden Sie auf eine
              Nachkommastelle.
            </li>
            <li>
              Sortieren Sie diese sechs Fische nach Abstand und schreiben Sie
              die Klasse dazu.
            </li>
            <li>
              Welche Klasse sagen <Tex>{"k = 1"}</Tex>, <Tex>{"k = 3"}</Tex> und{" "}
              <Tex>{"k = 5"}</Tex> voraus?
            </li>
            <li>
              Die Antwort wechselt zweimal. Erklären Sie mit der Grafik, warum.
            </li>
          </ol>
          <DataTable
            headers={["Fisch", "Δx", "Δy", "d", "Klasse"]}
            rows={[
              ["5", "…", "…", "…", "…"],
              ["7", "…", "…", "…", "…"],
              ["8", "…", "…", "…", "…"],
              ["9", "…", "…", "…", "…"],
              ["10", "…", "…", "…", "…"],
              ["12", "…", "…", "…", "…"],
            ]}
          />
          <Box art="loesung">
            <p>
              Der nächste Nachbar ist Fisch 10 mit <Tex>{"d = 2{,}0"}</Tex> (ein
              Lachs). Bei <Tex>{"k = 3"}</Tex> kippt das Ergebnis auf Barsch.
            </p>
          </Box>
        </Aufgabe>

        <Aufgabe nummer="2" titel="Einheiten entscheiden mit" tag="ca. 15 min">
          <p>
            Jetzt wird die Helligkeit nicht mehr von 0 bis 100 angegeben,
            sondern von 0 bis 1 — alle y-Werte werden also durch 100 geteilt.
            Die Längen bleiben in Zentimetern.
          </p>
          <ol>
            <li>
              Rechnen Sie in den neuen Einheiten die Abstände von{" "}
              <Tex>{"Q = (36 \\mid 0{,}55)"}</Tex> zu den Fischen 6, 7 und 10.
            </li>
            <li>
              Wer ist jetzt der nächste Nachbar? Hat sich die Vorhersage für{" "}
              <Tex>{"k = 1"}</Tex> geändert?
            </li>
            <li>
              Welches Merkmal bestimmt in den neuen Einheiten praktisch allein
              den Abstand? Warum?
            </li>
            <li>Welche Regel folgt daraus für die Vorbereitung der Daten?</li>
          </ol>
          <Box art="loesung">
            <p>
              Jetzt ist Fisch 6 der nächste Nachbar — und der ist ein Barsch.
            </p>
          </Box>
        </Aufgabe>
      </Section>

      {/* ══════════════════════════════════════════════════════
          TEIL 2 — SVM
          ══════════════════════════════════════════════════════ */}
      <Section>
        <Teil nummer="Teil 2" titel="Der breiteste Korridor">
          Unendlich viele Geraden trennen dieselben Punkte. Die SVM nimmt die
          mit dem grössten Sicherheitsabstand.
        </Teil>

        <Aufgabe nummer="3" titel="Die beste Gerade" tag="ca. 20 min">
          <p>
            Sechs Punkte, zwei Klassen — bewusst winzig, damit Sie alles im Kopf
            sehen:
          </p>
          <DataTable
            headers={["Klasse", "Punkte"]}
            rows={[
              ["+ (Lachs)", "(1|2), (2|1), (2|3)"],
              ["− (Barsch)", "(5|1), (5|3), (6|2)"],
            ]}
          />
          <ol>
            <li>Zeichnen Sie die Punkte (1 Einheit = 2 Kästchen).</li>
            <li>
              Zeichnen Sie zwei verschiedene Geraden ein, die korrekt trennen.
              Beide haben 100 % Trainingsgenauigkeit — warum sind sie trotzdem
              nicht gleich gut?
            </li>
            <li>
              Geben Sie die Gerade mit dem grössten Abstand zu beiden Klassen
              an. Wie breit ist der Korridor?
            </li>
            <li>
              Welche Punkte berühren den Korridorrand? Diese heissen{" "}
              <strong>Stützvektoren</strong>.
            </li>
          </ol>
          <Figur caption="Grenze durchgezogen, Korridorränder gestrichelt.">
            {`y
4 |
3 |   o           x
2 | o       |       x
1 |   o     |     x
0 +-----------------------
  0  1  2  3  4  5  6   x`}
          </Figur>
          <Box art="loesung">
            <p>
              Die Grenze ist <Tex>{"x = 3{,}5"}</Tex>, der Korridor ist 3
              Einheiten breit, Stützvektoren sind (2|1), (2|3), (5|1) und (5|3).
            </p>
          </Box>
        </Aufgabe>

        <Aufgabe nummer="4" titel="Wer bestimmt die Grenze?" tag="ca. 10 min">
          <ol>
            <li>
              Verschieben Sie (6|2) nach (9|2). Ändert sich die Grenze?
              Begründen Sie.
            </li>
            <li>
              Verschieben Sie stattdessen (5|1) nach (4|1). Ändert sich jetzt
              etwas? Wie breit ist der Korridor danach?
            </li>
            <li>
              Formulieren Sie daraus eine Regel: Welche Datenpunkte zählen für
              eine SVM überhaupt?
            </li>
            <li>
              Wie verhält sich kNN in denselben beiden Situationen? Nennen Sie
              einen Unterschied zwischen den Verfahren.
            </li>
          </ol>
        </Aufgabe>
      </Section>

      {/* ══════════════════════════════════════════════════════
          TEIL 3 — Naive Bayes
          ══════════════════════════════════════════════════════ */}
      <Section>
        <Teil nummer="Teil 3" titel="Mit Häufigkeiten rechnen">
          Statt einer Grenze liefert Naive Bayes eine Wahrscheinlichkeit — aus
          nichts als Strichlisten.
        </Teil>

        <Aufgabe nummer="5" titel="Die Frage umdrehen" tag="ca. 15 min">
          <p>
            Eine Krankheit haben 1 % der Bevölkerung. Der Test erkennt Kranke zu
            99 %. Bei Gesunden schlägt er in 5 % der Fälle fälschlich an.
          </p>
          <p>
            Rechnen Sie mit <strong>10 000 Personen</strong> statt mit Prozenten
            — dann brauchen Sie keine Formel.
          </p>
          <DataTable
            headers={["", "Test positiv", "Test negativ", "Total"]}
            rows={[
              ["krank", "…", "…", "100"],
              ["gesund", "…", "…", "9900"],
              ["Total", "…", "…", "10 000"],
            ]}
          />
          <ol>
            <li>Füllen Sie die Tabelle aus.</li>
            <li>
              Jemand hat ein positives Resultat. Wie wahrscheinlich ist er
              wirklich krank? Geben Sie Bruch und Prozentzahl an.
            </li>
            <li>
              Überrascht Sie die Zahl? Erklären Sie in zwei Sätzen, warum der{" "}
              <strong>Prior</strong> (das 1 %) so stark wirkt.
            </li>
            <li>
              Ordnen Sie Ihre Rechnung den vier Teilen der Bayes-Formel zu.
            </li>
          </ol>
          <DMath>
            {"P(K \\mid T) = \\frac{P(T \\mid K)\\cdot P(K)}{P(T)}"}
          </DMath>
          <Box art="loesung">
            <p>
              Von 594 positiven Tests sind nur 99 wirklich krank — rund 17 %.
            </p>
          </Box>
        </Aufgabe>

        <Aufgabe nummer="6" titel="Spamfilter rechnen" tag="ca. 15 min">
          <p>
            Trainingsdaten: 10 Spam-Mails und 10 erwünschte Mails (Ham). Gezählt
            wurde, in wie vielen Mails jedes Wort vorkommt.
          </p>
          <DataTable
            headers={["Wort", "in Spam (von 10)", "in Ham (von 10)"]}
            rows={[
              ["gratis", "6", "1"],
              ["jetzt", "5", "3"],
              ["Gewinn", "4", "0"],
            ]}
          />
          <ol>
            <li>
              Wie gross sind <Tex>{"P(\\text{gratis} \\mid \\text{Spam})"}</Tex>{" "}
              und <Tex>{"P(\\text{gratis} \\mid \\text{Ham})"}</Tex>? Wie gross
              sind die beiden Priors?
            </li>
            <li>
              Eine Mail enthält <em>gratis</em> und <em>jetzt</em>. Rechnen Sie
              für beide Klassen Prior · P(gratis) · P(jetzt) aus.
            </li>
            <li>
              Normieren Sie die beiden Zahlen auf Summe 1. Wie sicher ist der
              Filter?
            </li>
            <li>
              Eine andere Mail enthält <em>Gewinn</em>. Was passiert bei der
              Ham-Rechnung? Zählen Sie überall 1 dazu (Laplace-Glättung) und
              rechnen Sie neu.
            </li>
            <li>
              Was ist an dem Verfahren «naiv»? Nennen Sie ein Wortpaar, bei dem
              die Annahme offensichtlich falsch ist.
            </li>
          </ol>
          <Box art="loesung">
            <p>
              Teilaufgabe 2: Spam 0,5 · 0,6 · 0,5 = 0,15, Ham 0,5 · 0,1 · 0,3 =
              0,015 — also 10-mal wahrscheinlicher Spam.
            </p>
          </Box>
        </Aufgabe>

        <Aufgabe nummer="7" titel="Die Übersicht" tag="ca. 10 min">
          <p>Ein Satz pro Zelle. Das ist Ihre Zusammenfassung der Woche.</p>
          <DataTable
            headers={["Verfahren", "Form der Grenze", "Was sie bestimmt"]}
            rows={[
              ["Entscheidungsbaum", "…", "…"],
              ["Random Forest", "…", "…"],
              ["kNN", "…", "…"],
              ["SVM", "…", "…"],
              ["Naive Bayes", "…", "…"],
            ]}
          />
        </Aufgabe>
      </Section>

      <Section>
        <Abgabe>
          <ul>
            <li>Die Abstandstabelle und die Vorhersagen aus Teil 1.</li>
            <li>Die Zeichnung mit Grenze und Korridor aus Teil 2.</li>
            <li>Die Vierfeldertafel aus Aufgabe 5.</li>
            <li>Die ausgefüllte Übersicht aus Aufgabe 7.</li>
          </ul>
          <p>Aufgaben 6 und 7 schliessen wir gemeinsam ab.</p>
        </Abgabe>
      </Section>
    </>
  );
}
