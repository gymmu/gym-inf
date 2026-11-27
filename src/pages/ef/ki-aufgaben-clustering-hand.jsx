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
  CLUSTER_BEREICH,
  CLUSTER_PUNKTE,
  CLUSTER_START,
} from "@components/ml/blattdaten.js";
import DatensatzExplorer from "@components/ml/DatensatzExplorer.jsx";
import Section from "@components/Section";

export default function KIAufgabenClusteringHand() {
  return (
    <>
      <Section>
        <Blattkopf
          kicker="Woche 11 · Lektion 2 von 2"
          titel="Aufgaben 4: Clustering mit k-Means"
          meta={[
            { label: "Material", value: "Papier, Lineal, Taschenrechner" },
            { label: "Umfang", value: "zweite Hälfte von Lektion 2" },
            { label: "Pflicht", value: "Aufgaben 1 bis 3" },
          ]}
        >
          <p>
            Ab jetzt fehlen die Antworten: Niemand sagt mehr, welcher Punkt zu
            welcher Gruppe gehört. Sie führen k-Means Schritt für Schritt von
            Hand aus — <strong>zuordnen</strong>,{" "}
            <strong>Mittelpunkte neu berechnen</strong>, wiederholen.
          </p>
        </Blattkopf>
      </Section>

      {/* ══════════════════════════════════════════════════════
          TEIL 1 — Der Algorithmus
          ══════════════════════════════════════════════════════ */}
      <Section>
        <Teil nummer="Teil 1" titel="Zuordnen, mitteln, wiederholen">
          Acht Punkte, zwei Cluster, zwei Startmittelpunkte. Mehr braucht es
          nicht.
        </Teil>

        <DatensatzExplorer
          titel="Acht Punkte ohne Klassen"
          hinweis="Hier gibt es keine Spalte «Klasse» — genau das ist der Unterschied zum bisherigen Lernen. Klicken Sie Punkte an, um sie in der Grafik zu finden; bei mehreren ausgewählten Punkten steht unten gleich deren Mittelwert. Das ist genau der Mittelpunkt-Schritt von k-Means."
          punkte={CLUSTER_PUNKTE}
          klassen={[]}
          klassenSpalte=""
          bereich={CLUSTER_BEREICH}
          extra={CLUSTER_START}
          extraTitel="Startmittelpunkte"
          note="Die beiden Rauten sind die Startmittelpunkte m₁ = (2|1) und m₂ = (3|2)."
        />

        <Aufgabe nummer="1" titel="Durchgang 1 und 2" tag="ca. 25 min">
          <p>
            Vergleichen heisst hier: das <em>Quadrat</em> des Abstands
            ausrechnen. Die Wurzel kann man sich sparen, denn sie ändert die
            Reihenfolge nicht.
          </p>
          <DMath>{"d^2 = (x - m_x)^2 + (y - m_y)^2"}</DMath>
          <ol>
            <li>
              <strong>Zuordnen:</strong> Füllen Sie die Tabelle für{" "}
              <Tex>{"m_1 = (2|1)"}</Tex> und <Tex>{"m_2 = (3|2)"}</Tex> aus.
            </li>
            <li>
              <strong>Mitteln:</strong> Berechnen Sie für beide Cluster den
              Mittelwert der zugeordneten Punkte. (Kontrolle möglich: Punkte
              oben auswählen — der Mittelwert steht dann da.)
            </li>
            <li>
              Führen Sie mit den neuen Mittelpunkten einen zweiten Durchgang
              aus.
            </li>
            <li>
              Ein dritter Durchgang ändert nichts mehr. Woran genau merkt man,
              dass man aufhören darf?
            </li>
          </ol>
          <DataTable
            headers={["Punkt", "d² zu m₁", "d² zu m₂", "Cluster"]}
            rows={[
              ["P1 (1|2)", "…", "…", "…"],
              ["P2 (2|1)", "…", "…", "…"],
              ["P3 (2|3)", "…", "…", "…"],
              ["P4 (3|2)", "…", "…", "…"],
              ["P5 (7|4)", "…", "…", "…"],
              ["P6 (8|5)", "…", "…", "…"],
              ["P7 (9|4)", "…", "…", "…"],
              ["P8 (8|3)", "…", "…", "…"],
            ]}
            caption="Durchgang 1 — zeichnen Sie dieselbe Tabelle für Durchgang 2 noch einmal."
          />
          <Box art="loesung">
            <p>
              Nach Durchgang 1 liegt <Tex>{"m_1"}</Tex> bei (1,5|1,5). Das
              Endergebnis ist <Tex>{"m_1 = (2|2)"}</Tex> und{" "}
              <Tex>{"m_2 = (8|4)"}</Tex>.
            </p>
          </Box>
        </Aufgabe>

        <Aufgabe
          nummer="2"
          titel="Die Grenze und das Gütemass"
          tag="ca. 20 min"
        >
          <p>k-Means minimiert die Summe der quadrierten Abstände (WCSS):</p>
          <DMath>
            {
              "\\mathrm{WCSS} = \\sum_{j} \\sum_{x \\in C_j} \\lVert x - m_j \\rVert^2"
            }
          </DMath>
          <ol>
            <li>
              Berechnen Sie WCSS für Ihr Endergebnis aus Aufgabe 1. (Kontrolle:
              es ist eine kleine ganze Zahl.)
            </li>
            <li>
              Berechnen Sie WCSS für die absichtlich schlechte Aufteilung{" "}
              <code>{"{P1…P5}"}</code> und <code>{"{P6, P7, P8}"}</code> mit den
              jeweiligen Mittelwerten. Welche Aufteilung gewinnt?
            </li>
            <li>
              Wohin gehört ein neuer Punkt (5|3), wohin (5|4)? Rechnen Sie nach
              — bei einem der beiden passiert etwas Besonderes.
            </li>
            <li>
              Zeichnen Sie die Linie, auf der ein Punkt zu beiden
              Endmittelpunkten gleich weit entfernt ist. Welche Form hat sie?
            </li>
          </ol>
          <Box art="loesung">
            <p>
              Das Endergebnis hat WCSS = 8, die schlechte Aufteilung fast 30.
            </p>
          </Box>
        </Aufgabe>
      </Section>

      {/* ══════════════════════════════════════════════════════
          TEIL 2 — Grenzen des Verfahrens
          ══════════════════════════════════════════════════════ */}
      <Section>
        <Teil nummer="Teil 2" titel="Wie viele Gruppen — und was schiefgeht">
          Das <Tex>{"k"}</Tex> muss man vorher wissen. Genau das ist das
          Problem.
        </Teil>

        <Aufgabe nummer="3" titel="Der Ellbogen" tag="ca. 10 min">
          <p>Für einen grösseren Datensatz wurde k-Means mehrfach gerechnet:</p>
          <DataTable
            headers={["k", "1", "2", "3", "4", "5", "6"]}
            rows={[["WCSS", "820", "410", "150", "130", "118", "110"]]}
          />
          <ol>
            <li>
              Zeichnen Sie die Werte in ein Diagramm (k waagrecht, WCSS
              senkrecht) und verbinden Sie die Punkte.
            </li>
            <li>Wo liegt der Ellbogen? Welches k wählen Sie?</li>
            <li>
              Warum wird WCSS mit grösserem k immer kleiner? Was ergibt sich für{" "}
              <Tex>{"k = n"}</Tex>?
            </li>
            <li>
              Warum ist «nimm das k mit dem kleinsten WCSS» also keine
              brauchbare Regel?
            </li>
          </ol>
        </Aufgabe>

        <Aufgabe nummer="4" titel="Der schlechte Start" tag="ca. 15 min">
          <p>
            Neun Zahlen auf einer Linie:{" "}
            <Tex>{"0, 1, 2, 10, 11, 12, 20, 21, 22"}</Tex>, gesucht sind{" "}
            <Tex>{"k = 3"}</Tex> Cluster. Die Startmittelpunkte sind unglücklich
            gewählt: <Tex>{"0, 1, 2"}</Tex>.
          </p>
          <ol>
            <li>
              Führen Sie k-Means aus, bis sich nichts mehr ändert. Notieren Sie
              nach jedem Durchgang die Cluster.
            </li>
            <li>
              Vergleichen Sie das Ergebnis mit der offensichtlich richtigen
              Aufteilung <code>{"{0,1,2}"}</code>, <code>{"{10,11,12}"}</code>,{" "}
              <code>{"{20,21,22}"}</code>.
            </li>
            <li>
              Erklären Sie an diesem Beispiel den Begriff{" "}
              <strong>lokales Minimum</strong>.
            </li>
            <li>Nennen Sie eine Massnahme, die das Risiko verkleinert.</li>
          </ol>
        </Aufgabe>

        <Aufgabe nummer="5" titel="Wo k-Means scheitert" bonus tag="freiwillig">
          <Figur caption="A: zwei Ringe. B: eine Wolke und ein weit entfernter Ausreisser.">
            {`     A                    B
  ooooooo              ooooo
 o       o             ooooo
 o  xxx  o             ooooo        x
 o       o
  ooooooo`}
          </Figur>
          <ol>
            <li>
              Was findet k-Means mit <Tex>{"k = 2"}</Tex> in den beiden Fällen?
            </li>
            <li>Welche Eigenschaft von k-Means ist jeweils schuld?</li>
            <li>
              Ein Bild soll auf 8 Farben reduziert werden. Was sind hier die
              Datenpunkte, was ist <Tex>{"k"}</Tex>, was bedeuten die
              Mittelpunkte?
            </li>
          </ol>
        </Aufgabe>
      </Section>

      <Section>
        <Abgabe>
          <ul>
            <li>Die beiden Durchgangstabellen aus Aufgabe 1.</li>
            <li>Die WCSS-Rechnungen aus Aufgabe 2.</li>
            <li>Das Ellbogen-Diagramm aus Aufgabe 3.</li>
            <li>Das Protokoll aus Aufgabe 4.</li>
          </ul>
          <p>
            Teil 1 ist Pflicht und wird gemeinsam korrigiert, Teil 2 arbeiten
            Sie selbstständig.
          </p>
        </Abgabe>
      </Section>
    </>
  );
}
