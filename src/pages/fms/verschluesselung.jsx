import AsciiConverter from "@components/AsciiConverter.jsx";
import Caesar from "@components/Caesar.jsx";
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
import DataTable from "@components/DataTable/DataTable";
import { DMath, Math } from "@components/Katex.jsx";
import LearningGoals from "@components/LearningGoals.jsx";
import Vigenere from "@components/Vigenere.jsx";
import Xor from "@components/Xor.jsx";

// YouTube-ID des Erklärvideos zu diesem Kapitel.
// Solange sie leer ist, zeigt der Hero einen Platzhalter.
const VIDEO_ID = "";

export default function FmsVerschluesselung() {
  return (
    <>
      <ChapterHero
        kicker="Netzhafen · Lektion 4 · Geheimkammer"
        title="Verschlüsselung"
        lead="Daten im Internet reisen wie Postkarten: Jede Station unterwegs kann mitlesen. Verschlüsselung macht aus der Postkarte einen verschlossenen Brief — und entscheidend dafür ist nur eines: die Grösse des Schlüsselraums."
        videoId={VIDEO_ID}
        videoTitle="Verschlüsselung"
        topics={[
          "Caesar",
          "Vigenère",
          "Schlüsselraum",
          "Brute-Force",
          "XOR",
          "AES",
        ]}
      />

      <LearningGoals>
        <ul>
          <li>Sie wissen weshalb Verschlüsselungsverfahren benötigt werden.</li>
          <li>
            Sie kennen einfache Verschlüsselungsverfahren und können diese auf
            Papier anwenden.
          </li>
          <li>
            Sie können moderne Verschlüsselungsverfahren benennen und deren
            Tauglichkeit für Computer beurteilen.
          </li>
          <li>
            Sie wissen was der Schlüsselraum ist, und was dieser mit der
            Sicherheit eines Verschlüsselungsverfahrens zu tun hat.
          </li>
          <li>
            Sie können die Grösse des Schlüsselraums von verschiedenen
            Verschlüsselungsverfahren angeben.
          </li>
          <li>
            Sie wissen was eine Brute-Force-Attacke ist, und wie man sich davor
            schützen kann.
          </li>
        </ul>
      </LearningGoals>

      <Chapter>
        <ChapterSection
          title="Warum überhaupt verschlüsseln?"
          lead="Wer Daten überträgt, schickt sie durch fremde Hände. Verschlüsselung sorgt dafür, dass nur zwei Parteien den Inhalt lesen können."
        >
          <p>
            Bei einer digitalen Übertragung kann jede Station auf dem Weg die
            Daten mitlesen. Das ist, als würde man alle Nachrichten auf
            unverschlossenen Postkarten verschicken — oder sie in einen Raum
            voller Leute hineinrufen.
          </p>
          <p>
            Sobald geheime Daten unterwegs sind, zum Beispiel{" "}
            <strong>Passwörter</strong>, wird das zum Problem. Genau das
            passiert im Internet ständig. Darum braucht es Verfahren, die Daten
            für Unbefugte unlesbar machen: <strong>Verschlüsselung</strong>.
          </p>

          <Cards min={16}>
            <Card title="Ziel" tag="Vertraulichkeit">
              Nur Sender und Empfänger verstehen den Inhalt. Alle anderen sehen
              die Nachricht zwar, können sie aber nicht entziffern.
            </Card>
            <Card title="Bedingung" tag="umkehrbar">
              Der Empfänger muss die Nachricht wieder entschlüsseln können —
              sonst nützt die beste Verschlüsselung nichts.
            </Card>
            <Card title="Abgrenzung" tag="Hashing">
              <Term def="Einwegverfahren: aus dem Ergebnis lässt sich der Inhalt nicht zurückrechnen">
                Hashing
              </Term>{" "}
              prüft nur, ob ein Inhalt stimmt — zum Beispiel beim Speichern von
              Passwörtern. Entschlüsseln lässt sich ein Hash nicht.
            </Card>
          </Cards>

          <Takeaway>
            Verschlüsselung macht eine Nachricht nicht unsichtbar — sie macht
            sie für alle ausser dem Empfänger bedeutungslos.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Das Caesar-Verfahren"
          lead="Das einfachste Verfahren überhaupt: Jeder Buchstabe wandert um die gleiche Anzahl Stellen im Alphabet weiter."
          band
        >
          <p>
            Die beiden Kommunikationspartner einigen sich auf einen gemeinsamen
            Schlüssel, zum Beispiel 7. Jeder Buchstabe der Nachricht wird um 7
            Stellen im Alphabet verschoben. Lesbar wird die Nachricht erst
            wieder, wenn man das Alphabet um 7 Stellen zurückschiebt.
          </p>

          <Visual
            caption="Caesar-Verschlüsselung ausprobieren"
            note="Verschieben Sie das Alphabet und beobachten Sie, wie aus dem Klartext der Geheimtext wird. Der Schlüssel ist eine einzige Zahl zwischen 1 und 25."
            wide
          >
            <Caesar />
          </Visual>

          <h3>Aufgabe</h3>
          <p>
            Verschlüsseln Sie eine beliebige Nachricht mit dem Caesar-Verfahren.
            Geben Sie anschliessend den Geheimtext als Klartext ein und
            verschieben Sie das Alphabet so lange, bis eine sinnvolle Nachricht
            erscheint. Wie schwer war es, diese Nachricht zu knacken?
          </p>

          <Takeaway>
            26 mögliche Schlüssel heisst: Von Hand in wenigen Minuten geknackt.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Verschlüsselungen knacken"
          lead="Das Verfahren ist öffentlich bekannt — geheim ist nur der Schlüssel. Also probiert ein Angreifer einfach alle Schlüssel durch."
        >
          <p>
            Welches Verfahren verwendet wird, ist in der Regel kein Geheimnis:
            Im Internet müssen sich die Kommunikationspartner vorher darauf
            einigen. Bleibt dem Angreifer also nur der Schlüssel — und den
            testet er systematisch durch. Eine solche Attacke heisst{" "}
            <strong>Brute-Force-Attacke</strong>.
          </p>
          <p>
            Sie funktioniert besonders gut, wenn es wenige mögliche Schlüssel
            gibt, der <strong>Schlüsselraum</strong> also klein ist. Ein
            Computer probiert Millionen Möglichkeiten pro Sekunde durch, wird
            nicht müde und hört erst auf, wenn eine lesbare Nachricht
            herauskommt.
          </p>

          <Takeaway>
            Die Sicherheit eines Verfahrens steckt nie in der Geheimhaltung des
            Verfahrens, sondern allein im Schlüssel.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Schlüsselraum und Sicherheit"
          lead="Der Schlüsselraum ist die Anzahl aller möglichen Schlüssel. Er entscheidet, ob ein Verfahren Brute-Force standhält."
          band
        >
          <p>
            Die Grösse des Schlüsselraums zu bestimmen ist einfach: Es sind
            schlicht alle Schlüssel, die für das Verfahren möglich sind. Beim
            Caesar-Verfahren sind das die 26 möglichen Verschiebungen — ein
            winziger Schlüsselraum, darum gilt das Verfahren als unsicher.
          </p>
          <p>
            Eine naheliegende Verbesserung: Statt einer Verschiebung verwenden
            wir <Math>{String.raw`n`}</Math> Verschiebungen nacheinander und
            beginnen danach wieder von vorne. Der Schlüsselraum wächst damit auf{" "}
            <Math>{String.raw`26^n`}</Math>.
          </p>

          <DataTable
            caption="Schlüsselraum verschiedener Verfahren"
            headers={["Verfahren", "Schlüssel", "Schlüsselraum"]}
            rows={[
              ["Caesar", "eine Verschiebung", "26"],
              [
                "Vigenère (Schlüsselwort mit 6 Zeichen)",
                "6 Verschiebungen",
                "26⁶ ≈ 3·10⁸",
              ],
              ["AES-128", "128 Bit", "2¹²⁸ ≈ 3·10³⁸"],
              ["AES-256", "256 Bit", "2²⁵⁶ ≈ 1·10⁷⁷"],
            ]}
          />

          <Takeaway>
            Jedes zusätzliche Zeichen im Schlüssel multipliziert den
            Schlüsselraum — Sicherheit wächst exponentiell, nicht linear.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Das Vigenère-Verfahren"
          lead="Ein mehrstufiges Caesar-Verfahren: Die Verschiebung wechselt mit jedem Buchstaben eines Schlüsselworts."
        >
          <p>
            Sich viele Zahlen zu merken ist mühsam. Darum wird der Schlüssel als{" "}
            <strong>Schlüsselwort</strong> geschrieben: Die Verschiebung ist
            jeweils die Position des Buchstabens im Alphabet. Aus der Nachricht{" "}
            <strong style={{ color: "var(--color-green)" }}>hallowelt</strong>{" "}
            und dem Schlüsselwort{" "}
            <strong style={{ color: "var(--color-red)" }}>geheim</strong> wird
            so der Geheimtext <strong>nespwikpa</strong>.
          </p>

          <Visual
            caption="Vigenère-Verschlüsselung ausprobieren"
            note="Jeder Buchstabe des Klartexts trifft auf einen Buchstaben des Schlüsselworts. Der Schnittpunkt im Quadrat ergibt den Geheimtext — ist das Schlüsselwort zu Ende, beginnt es wieder von vorn."
            wide
          >
            <Vigenere />
          </Visual>

          <p>
            Mit einem genügend langen Text und einem genügend langen
            Schlüsselwort ist dieses Verfahren von Hand nicht mehr zu knacken.
          </p>
        </ChapterSection>

        <ChapterSection
          title="Gezielte Angriffe"
          lead="Blind raten ist die schlechteste Strategie. Sprache und menschliche Gewohnheiten verkleinern den Schlüsselraum drastisch."
          band
        >
          <Cards min={16}>
            <Card title="Dictionary-Angriff">
              Statt aller Zeichenkombinationen werden Wörter und
              Wortkombinationen durchprobiert. Schlüsselwörter und Passwörter
              sind fast nie zufällig — genau das macht sie angreifbar.
            </Card>
            <Card title="Häufigkeitsanalyse">
              In deutschen Texten sind <strong>e</strong> und <strong>a</strong>{" "}
              am häufigsten. Wie oft ein Zeichen im Geheimtext vorkommt, verrät
              damit den wahrscheinlichsten Schlüssel.
            </Card>
            <Card title="Teilweise entschlüsseln">
              Oft genügen die ersten drei Buchstaben, um zu entscheiden, ob ein
              deutsches Wort entstehen kann. Falsche Schlüssel fallen so sehr
              früh heraus.
            </Card>
          </Cards>

          <Takeaway>
            Ein selbst gewählter Schlüssel ist fast immer schwächer als der
            Schlüsselraum verspricht. Im Internet wählen darum Maschinen den
            Schlüssel, nicht Menschen.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Verschlüsselung auf dem Computer"
          lead="Der Computer verschiebt keine Buchstaben — er rechnet mit Bits. Eine einzige Operation genügt: XOR."
        >
          <h3>ASCII und Binärdarstellung</h3>
          <p>
            Jedes Zeichen hat einen <strong>ASCII-Wert</strong>, also eine Zahl:
            Der Buchstabe «A» ist 65. Diese Zahl wird <strong>binär</strong>{" "}
            dargestellt, als Folge von 0 und 1.
          </p>

          <Visual
            caption="Zeichen, Zahl und Bits"
            note="Ändern Sie eines der drei Felder — die anderen beiden werden automatisch nachgeführt. Für den Computer ist ein Text nichts anderes als eine Reihe von Bytes."
          >
            <AsciiConverter />
          </Visual>

          <h3>Das XOR-Verfahren</h3>
          <p>
            <strong>XOR</strong> vergleicht Bit für Bit den Klartext mit dem
            Schlüssel: Sind beide Bits gleich, ist das Ergebnis 0, sind sie
            verschieden, ist es 1.
          </p>

          <Visual
            caption="XOR auf Bits"
            note="Die gleiche Operation ein zweites Mal angewendet stellt den Klartext wieder her — verschlüsseln und entschlüsseln sind bei XOR derselbe Schritt."
            wide
          >
            <Xor />
          </Visual>

          <Takeaway>
            XOR ist für den Computer blitzschnell — und ohne Schlüssel führt
            kein Weg vom Geheimtext zurück zum Klartext.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="AES — Advanced Encryption Standard"
          lead="Das Verfahren hinter WLAN und https: mehrere Runden aus Vermischen und einem einzigen Verschlüsselungsschritt."
          band
        >
          <p>
            <strong>AES</strong> verschlüsselt in 10 bis 14 Runden, jede Runde
            besteht aus vier Phasen. Verschlüsselt wird nur in der letzten Phase
            — mit <strong>XOR</strong>. Die ersten drei Phasen vermischen die
            Bits, damit ein Angreifer den Schlüssel nicht systematisch erraten
            kann.
          </p>

          <DataTable
            caption="Die vier Phasen einer AES-Runde"
            headers={["Phase", "Was passiert", "Zweck"]}
            rows={[
              [
                "Sub Bytes",
                "Bytes werden nach festem Muster ersetzt",
                "Vermischen",
              ],
              ["Shift Row", "Reihen werden verschoben", "Vermischen"],
              ["Mix Column", "Spalten werden durchmischt", "Vermischen"],
              [
                "Key Addition",
                "XOR mit dem Schlüssel",
                "Verschlüsseln — der einzige Schritt mit Schlüssel",
              ],
            ]}
          />

          <p>
            Ohne die Key Addition wäre nichts verschlüsselt: Alle anderen
            Schritte sind auch ohne Schlüssel umkehrbar. Der Schlüsselraum
            bleibt dank der Vermischung so gross, wie er sein soll:
          </p>
          <DMath>{String.raw`2^{128}=340282366920938463463374607431768211456`}</DMath>
        </ChapterSection>

        <ChapterSection
          title="Systematisches Raten"
          lead="Warum die Vermischungsschritte nötig sind — obwohl der Schlüsselraum astronomisch gross ist."
        >
          <p>
            <strong>AES</strong> verschlüsselt die Daten in Blöcken und
            verwendet für alle Blöcke denselben Schlüssel. Bei reinem ASCII-Text
            passen genau <Math>{String.raw`128 : 8 = 16`}</Math> Zeichen in
            einen Block.
          </p>
          <p>
            Ein Angreifer sammelt viele solche Blöcke. Weil in 16 Zeichen fast
            sicher ein <code>Leerzeichen</code> vorkommt, sucht er das häufigste
            Byte und verknüpft es per <strong>XOR</strong> mit dem{" "}
            <code>Leerzeichen</code> — und erhält so Stück für Stück Teile des
            Schlüssels. Genau deshalb vermischt AES die Bits vorher.
          </p>
          <p>
            Aktuell gilt AES als sicher. Trotzdem wird auf{" "}
            <strong>256 Bit</strong> umgestellt, weil Computer immer schneller
            werden — das geschieht automatisch im Hintergrund.
          </p>

          <Takeaway>
            Ein grosser Schlüsselraum nützt nur dann etwas, wenn sich der
            Schlüssel nicht stückweise erraten lässt.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Sichere Verbindung prüfen"
          lead="Woran Sie im Browser sehen, ob Ihre Verbindung verschlüsselt ist — und mit welchem Verfahren."
          band
        >
          <p>
            Das Schloss in der Adressleiste zeigt an, dass die Verbindung
            verschlüsselt ist. Ein Klick darauf zeigt die Details des
            Zertifikats.
          </p>
          <p>
            Mehr Informationen gibt es in den Entwicklerwerkzeugen des Browsers
            (<code>CTRL + SHIFT + I</code>) im Tab <code>Sicherheit</code>. Dort
            steht auch, welcher Algorithmus verwendet wird — bei dieser Seite
            vermutlich <code>AES-128</code>.
          </p>
        </ChapterSection>
      </Chapter>
    </>
  );
}
