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
import Figure from "@components/Figure.jsx";
import HttpDiagram from "@components/gym/HttpDiagram/HttpDiagram";
import HttpPacket from "@components/gym/HttpPacket/HttpPacket";
import LearningGoals from "@components/LearningGoals.jsx";

// YouTube-ID des Erklärvideos zu diesem Kapitel.
// Solange sie leer ist, zeigt der Hero einen Platzhalter.
const VIDEO_ID = "";

export default function FmsHttps() {
  return (
    <>
      <ChapterHero
        kicker="Netzhafen · Lektion 2 · Postkartenbucht"
        title="HTTP und HTTPS"
        lead="Daten im Internet reisen wie Postkarten: Jede Station unterwegs kann mitlesen. Das kleine Vorhängeschloss im Browser macht aus der Postkarte einen verschlossenen Brief."
        videoId={VIDEO_ID}
        videoTitle="HTTP und HTTPS"
        topics={[
          "HTTP",
          "HTTPS",
          "Mitlesen",
          "Vorhängeschloss",
          "Öffentliches WLAN",
        ]}
      />

      <LearningGoals>
        <ul>
          <li>Sie wissen, wie der Browser mit einem Server spricht.</li>
          <li>
            Sie wissen, dass Übertragungen ohne Verschlüsselung für viele
            einsehbar sind.
          </li>
          <li>Sie kennen den Unterschied zwischen HTTP und HTTPS.</li>
          <li>
            Sie können beurteilen, wann eine Verbindung sicher ist — und was
            trotzdem sichtbar bleibt.
          </li>
          <li>Sie kennen die Gefahren in öffentlichen WLANs.</li>
        </ul>
      </LearningGoals>

      <Chapter>
        <ChapterSection
          title="Wie der Browser eine Seite holt"
          lead="Eine Anfrage, eine Antwort — immer nach demselben Schema."
        >
          <p>
            <strong>HTTP</strong> steht für «HyperText Transfer Protocol» und
            ist die Sprache des Webs. Der Browser schickt einen{" "}
            <Term def="Anfrage des Browsers an den Server">Request</Term>, der
            Server schickt eine{" "}
            <Term def="Antwort des Servers an den Browser">Response</Term>{" "}
            zurück — mit der Webseite, dem Bild oder dem Video.
          </p>
          <Visual
            caption="Request und Response"
            note="Beide bestehen aus einer Startzeile, Zusatzangaben (Headern) und dem eigentlichen Inhalt."
            wide
          >
            <HttpDiagram />
          </Visual>
        </ChapterSection>

        <ChapterSection
          title="Das Problem: alles ist öffentlich"
          lead="Ohne Verschlüsselung kann jede Station auf dem Weg mitlesen."
          band
        >
          <p>
            Standardmässig sind alle Pakete <strong>unverschlüsselt</strong>.
            Das ist, als würden Sie Ihre Nachrichten auf Postkarten schreiben
            statt in einen verschlossenen Brief zu stecken.
          </p>
          <Cards min={15}>
            <Card title="Der ISP">sieht, welche Webseiten Sie aufrufen.</Card>
            <Card title="Jeder Router">auf dem Weg kann die Daten lesen.</Card>
            <Card title="Das lokale WLAN">
              lässt alle im selben Netz mithören.
            </Card>
            <Card title="Die Folge">
              Passwörter, Kreditkartennummern und private Nachrichten können
              gestohlen werden.
            </Card>
          </Cards>
        </ChapterSection>

        <ChapterSection
          title="HTTP gegen HTTPS"
          lead="Das «S» steht für «Secure»: Der Inhalt wird verschlüsselt, bevor er das Gerät verlässt."
        >
          <p>
            HTTPS verwendet dafür <strong>TLS</strong>. Sie müssen nicht
            verstehen, wie das technisch funktioniert — wichtig ist: Nur Sender
            und Empfänger können den Inhalt lesen. Wie die Verschlüsselung
            dahinter arbeitet, sehen Sie in den Lektionen 4 und 5.
          </p>
          <DataTable
            headers={["Aspekt", "HTTP", "HTTPS"]}
            rows={[
              ["Inhalt verschlüsselt", "Nein", "Ja"],
              ["Passwörter geschützt", "Nein", "Ja"],
              ["Echtheit der Seite geprüft", "Nein", "Ja (Zertifikat)"],
              ["ISP sieht die Domain", "Ja", "Ja"],
              ["ISP sieht Seite und Inhalt", "Ja", "Nein"],
            ]}
          />
          <Visual
            caption="Was HTTPS verbirgt — und was nicht"
            note="Verschlüsselt werden Pfad und Inhalt. Dass Sie mit einem bestimmten Server sprechen, bleibt sichtbar."
            wide
          >
            <HttpPacket />
          </Visual>
          <Visual caption="HTTP und HTTPS im Vergleich">
            <Figure
              src="https://www.cloudflare.com/img/learning/security/glossary/what-is-ssl/http-vs-https.svg"
              alt="HTTP vs HTTPS"
              origin="https://www.cloudflare.com/de-de/learning/ssl/why-is-http-not-secure/"
            />
          </Visual>
          <Takeaway>
            HTTPS schützt den Inhalt, nicht die Tatsache, dass Sie eine
            bestimmte Seite besuchen.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Wann bin ich sicher?"
          lead="Die Faustregel steht in der Adresszeile."
          band
        >
          <p>
            <strong>HTTPS mit Vorhängeschloss</strong> = sicher.{" "}
            <strong>HTTP ohne Vorhängeschloss</strong> = unsicher. Achten Sie
            besonders darauf beim Online-Banking, beim Einkaufen, beim Einloggen
            und bei E-Mail oder sozialen Netzwerken. Moderne Browser warnen Sie
            — nehmen Sie diese Warnungen ernst.
          </p>
          <Visual caption="Das Vorhängeschloss im Browser">
            <Figure
              src="https://www.ra-plutte.de/wp-content/uploads/2017/01/https_plutte_schwenke_titelbild_schloss-800x426.png.webp"
              alt="Browser Vorhängeschloss"
              origin="https://www.ra-plutte.de/gastbeitrag-warum-sie-ihre-website-auf-https-umstellen-sollten/"
            />
          </Visual>
        </ChapterSection>

        <ChapterSection
          title="Öffentliche WLANs"
          lead="Im Café, am Flughafen, im Hotel sitzen Sie mit Fremden im selben Netz."
        >
          <p>
            Hier können andere Personen im gleichen Netzwerk Ihren Datenverkehr
            abfangen. Surfen Sie dort niemals auf HTTP-Seiten. Noch besser
            geschützt sind Sie mit einem <strong>VPN</strong>, das den gesamten
            Datenverkehr zusätzlich verschlüsselt — das Thema der nächsten
            Lektion.
          </p>
          <Visual caption="Gefahren im offenen WLAN">
            <Figure
              src="https://www.bsi.bund.de/SharedDocs/Bilder/DE/Video/BSI/VerbraucherInnen/Sicher_im_Internet/WLAN.jpg?__blob=normal&v=1"
              alt="Gefahren in öffentlichen WLANs"
              origin="https://www.bsi.bund.de/DE/Themen/Verbraucherinnen-und-Verbraucher/Informationen-und-Empfehlungen/Cyber-Sicherheitsempfehlungen/Router-WLAN-VPN/Sicherheitstipps-fuer-privates-und-oeffentliches-WLAN/sicherheitstipps-fuer-privates-und-oeffentliches-wlan_node.html"
            />
          </Visual>
          <Takeaway>
            Wichtigste Regel: immer auf das Vorhängeschloss achten — besonders
            bei sensiblen Daten.
          </Takeaway>
        </ChapterSection>
      </Chapter>
    </>
  );
}
