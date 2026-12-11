import {
  Card,
  Cards,
  Chapter,
  ChapterHero,
  ChapterSection,
  Takeaway,
  Term,
  Visual,
} from "@components/chapter";
import { DH1, DH2, DH3 } from "@components/DiffieHellman.jsx";
import DhColorAnalogy from "@components/gym/DhColorAnalogy/DhColorAnalogy";
import LearningGoals from "@components/LearningGoals.jsx";
import ModuloClock from "@components/ModuloClock.jsx";

// YouTube-ID des Erklärvideos zu diesem Kapitel.
// Solange sie leer ist, zeigt der Hero einen Platzhalter.
const VIDEO_ID = "";

export default function Schluesselaustausch() {
  return (
    <>
      <ChapterHero
        kicker="Netzhafen · Lektion 5 · Schlüsselbrücke"
        title="Schlüsselaustausch"
        lead="Verschlüsseln können wir — aber woher kommt der gemeinsame Schlüssel, wenn die Leitung dazwischen offen ist? Diffie-Hellman löst dieses Problem, ohne den Schlüssel je zu übertragen."
        videoId={VIDEO_ID}
        videoTitle="Schlüsselaustausch"
        topics={[
          "Symmetrisch",
          "Asymmetrisch",
          "Diffie-Hellman",
          "Modulo",
          "Man-in-the-Middle",
          "Zertifikate",
        ]}
      />

      <LearningGoals>
        <ul>
          <li>Sie wissen weshalb es einen Schlüsselaustausch braucht.</li>
          <li>Sie können ein Verfahren für den Schlüsselaustausch benennen.</li>
          <li>
            Sie können das Diffie-Hellman-Verfahren in groben Zügen erklären.
          </li>
        </ul>
      </LearningGoals>

      <Chapter>
        <ChapterSection
          title="Das Problem"
          lead="Symmetrische Verfahren sind schnell und sicher — sobald beide Seiten denselben Schlüssel haben. Genau das ist die Schwierigkeit."
        >
          <p>
            Bisher haben wir nur <strong>symmetrische</strong> Verfahren
            betrachtet: Derselbe Schlüssel ver- und entschlüsselt. Das ist
            praktisch für grosse Datenmengen — aber wie kommen zwei Parteien zum
            gemeinsamen Schlüssel, ohne dass ihn jemand mitliest?
          </p>
          <p>
            Die Übertragung selbst lässt sich nicht verschlüsseln:{" "}
            <strong>
              Alle mit Zugang zum Netzwerk können die Daten lesen.
            </strong>{" "}
            Verschlüsselt werden muss also vor dem Versenden — und dafür braucht
            es den Schlüssel bereits.
          </p>

          <Takeaway>
            Der Schlüssel muss beiden bekannt sein, darf aber nie über die
            Leitung gehen.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Naheliegende Ideen — und warum sie scheitern"
          lead="Vier Lösungsversuche, die intuitiv wirken, aber in der Praxis nicht funktionieren."
          band
        >
          <Cards min={16}>
            <Card title="Schlüssel persönlich übergeben" muted>
              Wie ein Spion mit USB-Stick um die Welt reisen. Bei der Anzahl
              Dienste, die Sie nutzen, völlig unpraktikabel — und das Internet
              ist viel zu dynamisch dafür.
            </Card>
            <Card title="Gemeinsamer Initialschlüssel" muted>
              Wenn alle denselben Startschlüssel haben, hat ihn auch der
              Angreifer. Er kann jede Initialverbindung entschlüsseln und alle
              neuen Schlüssel mitlesen.
            </Card>
            <Card title="Zufälliger Schlüssel" muted>
              Zufall funktioniert — nur kommen die beiden Parteien nie auf
              denselben Zufallswert.
            </Card>
            <Card title="Asymmetrische Verschlüsselung">
              Der Client verschlüsselt den Schlüssel mit dem öffentlichen
              Schlüssel des Servers. Funktioniert, wird aber selten allein
              verwendet: Der Client bestimmt den Schlüssel allein, und wird der
              Serverschlüssel geknackt, fallen alle alten Sitzungen mit.
            </Card>
          </Cards>
        </ChapterSection>

        <ChapterSection
          title="Die Farben-Analogie"
          lead="Farben mischen ist einfach — eine Mischung wieder zu zerlegen praktisch unmöglich. Genau darauf beruht Diffie-Hellman."
        >
          <Visual
            caption="Zwei Geheimfarben, ein gemeinsames Ergebnis"
            note="Öffentlich sind nur die Startfarbe und die beiden Mischungen. Beide Parteien kommen am Ende auf dieselbe Farbe, ohne dass diese je übertragen wurde — Eve sieht alles und hat trotzdem nichts."
            wide
          >
            <DhColorAnalogy />
          </Visual>

          <Takeaway>
            Mischen geht leicht, entmischen nicht — eine solche Einbahnstrasse
            braucht jedes sichere Austauschverfahren.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Erste Runde: öffentliche und geheime Zahlen"
          lead="Zwei Zahlen werden offen vereinbart, je eine bleibt für immer geheim."
          band
        >
          <p>
            Beide Parteien einigen sich auf zwei öffentlich bekannte Zahlen —
            eine Primzahl <em>p</em> und eine Basis <em>g</em>. Zusätzlich wählt
            jede Partei eine eigene Geheimzahl, die niemals übertragen wird.
          </p>

          <Visual
            caption="Öffentliche Parameter und Geheimzahlen"
            note="p und g dürfen alle kennen. Die Geheimzahlen a und b verlassen den jeweiligen Rechner nie."
            wide
          >
            <DH1 />
          </Visual>
        </ChapterSection>

        <ChapterSection
          title="Modulo — die Rechnung ohne Rückweg"
          lead="Die Modulo-Operation gibt den Rest einer Division zurück. Sie macht aus einer einfachen Rechnung eine Einbahnstrasse."
        >
          <p>
            Eine Uhr rechnet «modulo 12»: 10 Uhr plus 5 Stunden ergibt 3 Uhr,
            nicht 15 Uhr. Mathematisch: <em>17 mod 12 = 5</em>, weil 17 geteilt
            durch 12 gleich 1 Rest 5 ist.
          </p>

          <Visual
            caption="Modulo an der Uhr"
            note="Die Zahl macht eine volle Runde und landet beim Rest. Aus dem Ergebnis allein lässt sich nicht mehr sagen, wie viele Runden gedreht wurden — genau das schützt die Geheimzahlen."
          >
            <ModuloClock />
          </Visual>
        </ChapterSection>

        <ChapterSection
          title="Zweite Runde: öffentliche Werte berechnen"
          lead="Aus Geheimzahl und öffentlichen Parametern entsteht ein Wert, der gefahrlos übertragen werden darf."
          band
        >
          <ul>
            <li>
              Alice berechnet: A = g<sup>a</sup> mod p
            </li>
            <li>
              Bob berechnet: B = g<sup>b</sup> mod p
            </li>
          </ul>
          <p>
            <em>A</em> und <em>B</em> gehen über das unsichere Netzwerk. Wegen
            der Modulo-Operation kann niemand daraus <em>a</em> oder <em>b</em>{" "}
            zurückrechnen.
          </p>

          <Visual
            caption="Austausch der öffentlichen Werte"
            note="Ein Angreifer sieht p, g, A und B — und kommt damit trotzdem nicht an den gemeinsamen Schlüssel."
            wide
          >
            <DH2 />
          </Visual>
        </ChapterSection>

        <ChapterSection
          title="Dritte Runde: der gemeinsame Schlüssel"
          lead="Jede Partei kombiniert den empfangenen Wert mit der eigenen Geheimzahl — und beide landen beim selben Ergebnis."
        >
          <ul>
            <li>
              Alice berechnet: s = B<sup>a</sup> mod p
            </li>
            <li>
              Bob berechnet: s = A<sup>b</sup> mod p
            </li>
          </ul>
          <p style={{ textAlign: "center", fontStyle: "italic" }}>
            (g<sup>a</sup>)<sup>b</sup> mod p = (g<sup>b</sup>)<sup>a</sup> mod
            p = g<sup>ab</sup> mod p
          </p>
          <p>
            Beide haben denselben Schlüssel <em>s</em>, ohne dass er je
            übertragen wurde. Aus den öffentlichen Werten darauf zu schliessen,
            scheitert am{" "}
            <Term def="Aus g^a mod p die Zahl a zu bestimmen ist bei grossen Primzahlen praktisch unmöglich">
              Diskrete-Logarithmus-Problem
            </Term>
            .
          </p>

          <Visual
            caption="Beide Seiten rechnen dasselbe Ergebnis aus"
            note="In unserem Beispiel ist p = 23. In der Praxis haben die Primzahlen mehrere hundert bis tausend Stellen — damit wird Rückrechnen unmöglich."
            wide
          >
            <DH3 />
          </Visual>

          <Takeaway>
            Der gemeinsame Schlüssel entsteht auf beiden Seiten gleichzeitig —
            und reist nie durch das Netz.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Schwachstelle: Man-in-the-Middle"
          lead="Diffie-Hellman schützt den Schlüssel, sagt aber nichts darüber, mit wem Sie ihn austauschen."
          band
        >
          <p>
            Mallory fängt die Nachrichten ab und führt zwei getrennte
            Schlüsselaustausche durch: einen mit Alice, einen mit Bob. Beide
            glauben, mit der anderen Partei zu sprechen. Mallory entschlüsselt
            jede Nachricht, liest sie und verschlüsselt sie wieder für die
            Gegenseite.
          </p>

          <Cards min={16}>
            <Card title="Zertifikate" tag="Identität">
              Eine{" "}
              <Term def="Certificate Authority — vertrauenswürdige Stelle, die Zertifikate signiert">
                CA
              </Term>{" "}
              bestätigt: Diese öffentlichen Werte gehören wirklich zu dieser
              Webseite. Ihr Browser prüft das bei jeder HTTPS-Verbindung.
            </Card>
            <Card title="DHE" tag="Forward Secrecy">
              Ephemeral Diffie-Hellman erzeugt für jede Sitzung neue temporäre
              Schlüssel. Wird der Serverschlüssel später gestohlen, bleiben alte
              Gespräche geschützt.
            </Card>
          </Cards>

          <Takeaway>
            Verschlüsselung ohne Authentifizierung schützt vor Zuhörern, nicht
            vor Hochstaplern.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Zusammenfassung"
          lead="Was vom Schlüsselaustausch hängen bleiben soll."
        >
          <ul>
            <li>
              <strong>Das Problem:</strong> Ein geheimer Schlüssel muss über
              eine offene Leitung vereinbart werden.
            </li>
            <li>
              <strong>Die Lösung:</strong> Beide Parteien berechnen denselben
              Schlüssel unabhängig voneinander — übertragen wird er nie.
            </li>
            <li>
              <strong>Die Mathematik:</strong> Modulare Arithmetik und das
              Diskrete-Logarithmus-Problem machen das Zurückrechnen unmöglich.
            </li>
            <li>
              <strong>Die Schwachstelle:</strong> Ohne Authentifizierung ist ein
              Man-in-the-Middle-Angriff möglich.
            </li>
            <li>
              <strong>Die Praxis:</strong> HTTPS kombiniert Diffie-Hellman mit
              Zertifikaten und nutzt sehr grosse Primzahlen; DHE ergänzt Perfect
              Forward Secrecy.
            </li>
          </ul>
          <p>
            Ohne dieses Verfahren gäbe es weder E-Banking noch E-Commerce, wie
            wir sie kennen — das Schloss in der Adressleiste beruht genau
            darauf.
          </p>
        </ChapterSection>
      </Chapter>
    </>
  );
}
