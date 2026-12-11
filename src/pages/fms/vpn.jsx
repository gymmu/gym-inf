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
import VpnTunnel from "@components/gym/VpnTunnel/VpnTunnel";
import LearningGoals from "@components/LearningGoals.jsx";

// YouTube-ID des Erklärvideos zu diesem Kapitel.
// Solange sie leer ist, zeigt der Hero einen Platzhalter.
const VIDEO_ID = "";

export default function FmsVPN() {
  return (
    <>
      <ChapterHero
        kicker="Netzhafen · Lektion 3 · VPN-Tunnel"
        title="VPN — Virtual Private Network"
        lead="Ein verschlüsselter Tunnel zwischen Ihrem Gerät und einem Server irgendwo auf der Welt. Was dabei wirklich verborgen wird — und wem Sie dafür vertrauen müssen."
        videoId={VIDEO_ID}
        videoTitle="VPN — Virtual Private Network"
        topics={[
          "Tunnel",
          "Wer sieht was",
          "Öffentliches WLAN",
          "Geoblocking",
          "Anonymität",
          "Anbieterwahl",
        ]}
      />

      <LearningGoals>
        <ul>
          <li>Sie wissen, was ein VPN ist und wie es funktioniert.</li>
          <li>
            Sie verstehen den Unterschied zwischen verschlüsselten und anonymen
            Daten.
          </li>
          <li>Sie wissen, wann der Einsatz eines VPN sinnvoll ist.</li>
          <li>Sie kennen die Vor- und Nachteile von VPN-Verbindungen.</li>
          <li>
            Sie können einschätzen, worauf es bei einem VPN-Anbieter ankommt.
          </li>
        </ul>
      </LearningGoals>

      <Chapter>
        <ChapterSection
          title="Was ist ein VPN?"
          lead="Ein Brief, der durch eine undurchsichtige Röhre transportiert wird statt offen über die Strasse."
        >
          <p>
            <strong>VPN</strong> heisst «Virtual Private Network». Es erstellt
            einen verschlüsselten{" "}
            <Term def="Verschlüsselte Verbindung, durch die der ganze Datenverkehr läuft">
              Tunnel
            </Term>{" "}
            zwischen Ihrem Gerät und einem VPN-Server. Alles, was Sie senden
            oder empfangen, läuft durch diesen Tunnel.
          </p>
          <Visual
            caption="Der VPN-Tunnel"
            note="Unterwegs ist nur die Hülle sichtbar: dass Daten zum VPN-Server unterwegs sind — nicht, was darin steht."
            wide
          >
            <VpnTunnel />
          </Visual>
        </ChapterSection>

        <ChapterSection
          title="Wie funktioniert ein VPN?"
          lead="Fünf Schritte, die bei jedem Seitenaufruf ablaufen."
          band
        >
          <ol>
            <li>
              Sie verbinden sich zuerst mit einem <strong>VPN-Server</strong>.
            </li>
            <li>
              Ihre Daten werden <strong>verschlüsselt</strong>, bevor sie Ihr
              Gerät verlassen.
            </li>
            <li>
              Der VPN-Server entschlüsselt die Anfrage und leitet sie an die
              Webseite weiter.
            </li>
            <li>
              Die Antwort geht an den VPN-Server, der sie verschlüsselt
              zurückschickt.
            </li>
            <li>Ihr Gerät entschlüsselt die Daten und zeigt die Seite an.</li>
          </ol>
        </ChapterSection>

        <ChapterSection
          title="Wer sieht was?"
          lead="Das VPN verschiebt, wer Ihre Aktivitäten kennt — es lässt sie nicht verschwinden."
        >
          <DataTable
            headers={["Wer", "Ohne VPN", "Mit VPN"]}
            rows={[
              [
                "Ihr ISP",
                "Welche Webseiten Sie besuchen",
                "Nur, dass Sie mit einem VPN-Server verbunden sind",
              ],
              [
                "Router auf dem Weg",
                "Wohin Ihre Anfragen gehen",
                "Nur verschlüsselte Daten zum VPN-Server",
              ],
              [
                "Die Webseite",
                "Ihre echte IP-Adresse und Ihren Standort",
                "Die IP-Adresse des VPN-Servers",
              ],
              [
                "Der VPN-Anbieter",
                "—",
                "Alle Ihre Aktivitäten — Vertrauen ist entscheidend",
              ],
            ]}
          />
          <Takeaway>
            Mit einem VPN vertrauen Sie dem VPN-Anbieter statt Ihrem
            Internet-Anbieter.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Wofür brauche ich ein VPN?"
          lead="Vier typische Situationen."
          band
        >
          <Cards min={15}>
            <Card title="Öffentliche WLANs">
              Im Café oder am Flughafen sind Ihre Daten verschlüsselt und für
              andere im selben Netz unlesbar.
            </Card>
            <Card title="Schutz vor dem ISP">
              Der Internet-Anbieter sieht nicht mehr, welche Seiten Sie
              aufrufen.
            </Card>
            <Card title="Geografische Sperren">
              Über einen Server im Ausland erreichen Sie Inhalte, die nur dort
              verfügbar sind.
            </Card>
            <Card title="Mehr Privatsphäre">
              Webseiten sehen nur die IP-Adresse des VPN-Servers, nicht Ihre.
            </Card>
          </Cards>
        </ChapterSection>

        <ChapterSection
          title="VPN und HTTPS"
          lead="Beide verschlüsseln — aber auf verschiedenen Abschnitten des Wegs."
        >
          <DataTable
            headers={["", "HTTPS", "VPN"]}
            rows={[
              [
                "Verschlüsselt",
                "Den Inhalt zwischen Ihnen und der Webseite",
                "Alle Daten zwischen Ihnen und dem VPN-Server",
              ],
              [
                "Schützt vor",
                "Mitlesern auf dem ganzen Weg",
                "ISP, lokalem Netz, Routern bis zum VPN-Server",
              ],
              ["Die Webseite sieht", "Ihre echte IP-Adresse", "Die VPN-IP"],
            ]}
          />
          <Takeaway>
            Am sichersten ist die Kombination: Das VPN schützt vor dem ISP, und
            HTTPS schützt den Inhalt sogar vor dem VPN-Anbieter.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Vor- und Nachteile"
          lead="Ein VPN kostet Geschwindigkeit, Geld — und verlangt Vertrauen."
          band
        >
          <DataTable
            headers={["Vorteile", "Nachteile"]}
            rows={[
              [
                "Verschlüsselung aller Daten",
                "Langsamere Verbindung durch den Umweg",
              ],
              ["Der ISP sieht die Aktivität nicht", "Gute Dienste kosten Geld"],
              [
                "Webseiten sehen die echte IP nicht",
                "Der Anbieter sieht alles",
              ],
              ["Schutz in öffentlichen WLANs", "Keine vollständige Anonymität"],
            ]}
          />
        </ChapterSection>

        <ChapterSection
          title="Worauf bei der Anbieterwahl achten?"
          lead="Kostenlose VPNs verdienen ihr Geld meist mit Ihren Daten."
        >
          <Cards min={15}>
            <Card title="No-Logs-Policy">
              Der Anbieter darf keine Aufzeichnungen Ihrer Aktivitäten
              speichern. Datenschutzerklärung lesen!
            </Card>
            <Card title="Verschlüsselung">
              Aktuelle Verfahren wie AES-256 mit WireGuard oder OpenVPN.
            </Card>
            <Card title="Standort">
              Der Anbieter untersteht dem Recht seines Landes — Schweiz oder
              Island sind günstiger als andere.
            </Card>
            <Card title="Preis" muted>
              Gratis-Angebote finanzieren sich über Werbung oder den Verkauf
              Ihrer Daten.
            </Card>
          </Cards>
        </ChapterSection>

        <ChapterSection
          title="Mythen und Zusammenfassung"
          lead="Was ein VPN nicht kann."
          band
        >
          <DataTable
            headers={["Behauptung", "Richtigstellung"]}
            rows={[
              [
                "«Mit VPN bin ich 100 % anonym»",
                "Der Anbieter kennt Ihre IP; Cookies und Logins identifizieren Sie trotzdem",
              ],
              [
                "«VPN schützt vor Viren»",
                "Nein — dagegen hilft nur Vorsicht und ein Virenschutz",
              ],
              ["«VPN ist illegal»", "In den meisten Ländern völlig legal"],
              [
                "«Kostenlose VPNs sind gleich gut»",
                "Sie verkaufen oft genau die Daten, die Sie schützen wollten",
              ],
            ]}
          />
          <Takeaway>
            Die beste Kombination: HTTPS + VPN + gesunder Menschenverstand beim
            Surfen.
          </Takeaway>
        </ChapterSection>
      </Chapter>
    </>
  );
}
