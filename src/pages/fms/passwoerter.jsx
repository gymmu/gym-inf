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
import HashedPasswordDatabase from "@components/HashedPasswordDatabase";
import LearningGoals from "@components/LearningGoals";
import PlainPasswordDatabase from "@components/PlainPasswordDatabase";
import RainbowTable from "@components/RainbowTable";
import SaltedPasswordDatabase from "@components/SaltedPasswordDatabase";

// YouTube-ID des Erklärvideos zu diesem Kapitel.
// Solange sie leer ist, zeigt der Hero einen Platzhalter.
const VIDEO_ID = "";

export default function Passwoerter() {
  return (
    <>
      <ChapterHero
        kicker="Netzhafen · Lektion 6 · Passwortfestung"
        title="Passwörter"
        lead="Ein Onlinedienst muss Ihr Passwort prüfen können — kennen muss er es nicht. Wie das geht, warum kurze Passwörter trotzdem fallen und was ein «Salz» damit zu tun hat."
        videoId={VIDEO_ID}
        videoTitle="Passwörter"
        topics={[
          "Speicherung",
          "Hashing",
          "Brute-Force",
          "Rainbow-Tables",
          "Salt",
          "Phishing",
        ]}
      />

      <LearningGoals>
        <ul>
          <li>
            Sie wissen wie Passwörter bei einem Online-Dienst gespeichert
            werden.
          </li>
          <li>Sie wissen was Hashing ist.</li>
          <li>
            Sie kennen den Unterschied zwischen Hashing und Verschlüsselung.
          </li>
          <li>Sie wissen was Rainbow-Tables sind.</li>
          <li>Sie kennen Massnahmen um gegen Rainbow-Tables vorzugehen.</li>
        </ul>
      </LearningGoals>

      <Chapter>
        <ChapterSection
          title="Wie werden Passwörter gespeichert?"
          lead="Damit ein Dienst Ihr Passwort prüfen kann, muss etwas gespeichert sein. Die Frage ist nur: was genau?"
        >
          <p>
            Verwenden Sie für jeden Dienst ein anderes Passwort? Falls nicht:
            Weshalb nicht? Erscheint es Ihnen nicht unlogisch, einem beliebigen
            Anbieter das Passwort Ihres Google-Accounts zu geben?
          </p>
          <p>
            Wird das Passwort im Klartext oder verschlüsselt gespeichert, kennt
            der Anbieter es — verschlüsselte Daten kann er ja wieder
            entschlüsseln. Das ist ein Vertrauensproblem, und allein deshalb
            gehört zu jedem Dienst ein eigenes Passwort.
          </p>

          <Visual
            caption="Passwörter im Klartext"
            note="Wer diese Datenbank in die Hände bekommt, hat sofort alle Zugangsdaten — und kann sie bei anderen Diensten gleich weiterverwenden."
            wide
          >
            <PlainPasswordDatabase />
          </Visual>

          <Takeaway>
            Ein Dienst muss nur prüfen können, ob das Passwort stimmt. Kennen
            muss er es nie.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Hashing"
          lead="Eine Verschlüsselung ohne Entschlüsselung: Aus dem Ergebnis lässt sich der Inhalt nicht zurückrechnen."
          band
        >
          <Cards min={16}>
            <Card title="Verschlüsselung" tag="umkehrbar">
              Mit dem Schlüssel kommt man vom Geheimtext zurück zum Klartext.
              Nötig überall dort, wo der Inhalt später gelesen werden muss.
            </Card>
            <Card title="Hashing" tag="einweg">
              Aus dem Hash führt kein Weg zurück. Gleiche Eingabe ergibt aber
              immer den gleichen Hash — damit lässt sich prüfen, ohne zu kennen.
            </Card>
          </Cards>

          <Visual
            caption="Passwörter als Hash gespeichert"
            note="Beim Login wird das eingegebene Passwort gehasht und mit dem Eintrag verglichen. Stimmen die Hashes überein, war das Passwort richtig — der Anbieter hat es trotzdem nie gesehen."
            wide
          >
            <HashedPasswordDatabase />
          </Visual>

          <Takeaway>
            Gespeichert wird nicht das Passwort, sondern sein Fingerabdruck.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Passwort-Hacking"
          lead="Hashes sind nicht umkehrbar — aber man kann sie einfach für alle möglichen Passwörter im Voraus berechnen."
        >
          <p>
            Der Angriff ist derselbe wie bei der Verschlüsselung: eine{" "}
            <Term def="Systematisches Durchprobieren aller Möglichkeiten">
              Brute-Force-Attacke
            </Term>
            . Der Angreifer probiert alle möglichen Passwörter durch, hasht sie
            und vergleicht das Ergebnis mit der Datenbank.
          </p>
          <p>
            Noch effizienter wird es, wenn er die Ergebnisse speichert: Dann
            muss er nur noch den Hash in seiner Liste nachschlagen. Solche
            Listen heissen <strong>Rainbow-Tables</strong>.
          </p>

          <Visual
            caption="Nachschlagen statt rechnen"
            note="Steht der Hash in der Tabelle, ist das Passwort bekannt — unabhängig davon, wie «unumkehrbar» die Hash-Funktion ist."
            wide
          >
            <RainbowTable />
          </Visual>
        </ChapterSection>

        <ChapterSection
          title="Rainbow-Tables"
          lead="Eine Datenbank aus bekannten Passwörtern und deren Hashes — einmal erzeugt, beliebig oft verwendbar."
          band
        >
          <p>
            Einen Grundstock erzeugt man leicht selbst: alle Passwörter bis
            Länge 8 generieren, hashen, speichern — und mit anderen teilen.
            Passwörter mit beliebigen Zeichen, aber höchstens 6 Zeichen Länge,
            knackt ein gewöhnlicher Laptop in etwa 10 Minuten, ohne auch nur
            alle Prozessorkerne zu nutzen. Mit mehreren starken GPUs geht es um
            Grössenordnungen schneller.
          </p>
          <p>
            Der Dienst{" "}
            <a href="https://haveibeenpwned.com/">Have I Been Pwned</a> zeigt
            Ihnen, ob Ihre Zugangsdaten in bekannten Datenlecks vorkommen.
          </p>

          <Takeaway>
            Die lästigen Richtlinien zu Länge und Komplexität sind kein Schikane
            — sie sind der Grund, warum Ihr Passwort nicht schon in einer
            Tabelle steht.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Schutz vor Rainbow-Tables"
          lead="Ein zufälliger Zusatz im Passwort macht jede vorberechnete Tabelle wertlos."
        >
          <p>
            Beim <strong>Salzen</strong> wird vor dem Hashen ein zufälliger Text
            an das Passwort angehängt. Der gespeicherte Hash kommt dadurch in
            keiner Rainbow-Table mehr vor — das Passwort wird künstlich länger
            und für jeden Benutzer einzigartig.
          </p>
          <p>
            Zusätzlich werden oft mehrere Runden gehasht oder mehrere Salze
            verwendet. Ziel ist immer dasselbe: Der Angreifer soll jeden Account
            einzeln und mit hohem Aufwand angreifen müssen, statt alle auf
            einmal.
          </p>

          <Visual
            caption="Gesalzene Passwörter"
            note="Gleiches Passwort, unterschiedliches Salz — und damit völlig verschiedene Hashes. Ein einmal geknacktes Passwort hilft bei keinem zweiten Konto."
            wide
          >
            <SaltedPasswordDatabase />
          </Visual>

          <Takeaway>
            Salz macht den Angriff nicht unmöglich, aber so teuer, dass er sich
            nicht mehr lohnt.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Phishing"
          lead="Wenn das Knacken zu teuer wird, fragt der Angreifer einfach nach dem Passwort."
          band
        >
          <p>
            Beim <strong>Phishing</strong> kommt eine E-Mail mit der
            Aufforderung, sich irgendwo einzuloggen. Wer das tut, schickt
            Benutzername und Passwort direkt an den Angreifer. Besonders
            verheerend ist der Zugriff auf den Haupt-E-Mail-Account: Damit
            lassen sich die Passwörter aller anderen Dienste zurücksetzen.
          </p>

          <Cards min={16}>
            <Card title="Link prüfen">
              Wohin führt der Link wirklich? Die Adresse im Browser zählt, nicht
              der Text in der E-Mail.
            </Card>
            <Card title="HTTPS prüfen">
              Ohne Schloss in der Adressleiste gehört dort nie ein Passwort
              hinein.
            </Card>
            <Card title="Absender prüfen">
              Dank KI sind Phishing-Mails sprachlich einwandfrei und die
              Webseiten sehen aus wie das Original — die Absenderadresse bleibt
              ein Hinweis.
            </Card>
            <Card title="2-Faktor" tag="empfohlen">
              Schützen Sie mindestens den Haupt-E-Mail-Account mit
              Zwei-Faktor-Authentifizierung.
            </Card>
          </Cards>
        </ChapterSection>

        <ChapterSection
          title="Passwort-Manager"
          lead="Für jeden Dienst ein starkes, eigenes Passwort — merken muss man sich nur noch eine Handvoll."
        >
          <p>
            Ein Passwort-Manager speichert und tippt die Passwörter für Sie ein.
            Merken müssen Sie sich nur noch wenige Passwörter:
          </p>
          <ul>
            <li>Passwort-Manager</li>
            <li>Haupt-E-Mail-Account</li>
            <li>Passwort für Ihren Computer</li>
            <li>Passwort zum Schulnetz</li>
            <li>Passwort für Ihr Smartphone</li>
          </ul>
          <p>
            Diese Liste kann variieren — etwa wenn Computer oder Smartphone über
            biometrische Sensoren entsperrt werden.
          </p>

          <h3>Gefahren eines Passwort-Managers</h3>
          <p>
            Ein Passwort-Manager muss die Passwörter wieder entschlüsseln
            können, sie sind dort also <strong>nicht</strong> gehasht. Und was
            verschlüsselt ist, kann grundsätzlich geknackt werden. Ein grosser
            Online-Passwort-Manager ist für Angreifer entsprechend lohnend.
          </p>

          <Takeaway>
            Was den Umgang mit der digitalen Welt bequemer macht, ist fast immer
            auch ein Sicherheitsrisiko — das gilt es bewusst abzuwägen.
          </Takeaway>
        </ChapterSection>
      </Chapter>
    </>
  );
}
