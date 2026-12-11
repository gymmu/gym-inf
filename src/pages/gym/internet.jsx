import {
  Chapter,
  ChapterHero,
  ChapterSection,
  Takeaway,
  Term,
  Visual,
} from "@components/chapter";
import DataTable from "@components/DataTable/DataTable";
import Figure from "@components/Figure.jsx";
import DnsResolver from "@components/gym/DnsResolver/DnsResolver";
import HttpDiagram from "@components/gym/HttpDiagram/HttpDiagram";
import HttpPacket from "@components/gym/HttpPacket/HttpPacket";
import PacketAnimation from "@components/gym/PacketAnimation/PacketAnimation";
import PacketDiagram from "@components/gym/PacketDiagram/PacketDiagram";
import TcpHandshakeAnim from "@components/gym/TcpHandshake/TcpHandshake";
import TcpIpLayers from "@components/gym/TcpIpLayers/TcpIpLayers";
import LearningGoals from "@components/LearningGoals.jsx";

// YouTube-ID des Erklärvideos zu diesem Kapitel.
const VIDEO_ID = "";

export default function GymInternet() {
  return (
    <>
      <ChapterHero
        kicker="Netzwerke · Kapitel 1"
        title="Das Internet"
        lead="Vom Tastendruck bis zur fertigen Seite: Wie Daten in Pakete zerfallen, welche Schicht welche Aufgabe übernimmt und was von aussen trotzdem sichtbar bleibt."
        videoId={VIDEO_ID}
        videoTitle="Das Internet"
        topics={[
          "Pakete",
          "TCP/IP",
          "TCP vs. UDP",
          "IP-Adressen",
          "DNS",
          "HTTP & HTTPS",
        ]}
      />

      <LearningGoals>
        <ul>
          <li>
            Sie wissen, wie Daten in Paketen übertragen werden und warum diese
            Aufteilung sinnvoll ist.
          </li>
          <li>Sie verstehen das TCP/IP-Modell mit seinen vier Schichten.</li>
          <li>
            Sie kennen den Aufbau eines IP-Pakets mit seinen verschachtelten
            Schichten (Ethernet, IP, TCP, HTTP).
          </li>
          <li>
            Sie kennen den Unterschied zwischen TCP und UDP und wissen, wann
            welches Protokoll verwendet wird.
          </li>
          <li>
            Sie können den Ablauf einer DNS-Auflösung vom Browser bis zum
            autoritativen Nameserver erklären.
          </li>
          <li>
            Sie verstehen, wie HTTP funktioniert: Methoden, Statuscodes,
            Request- und Response-Aufbau.
          </li>
          <li>
            Sie verstehen, was HTTP und HTTPS sind und was HTTPS tatsächlich
            schützt — und was nicht.
          </li>
        </ul>
      </LearningGoals>

      <Chapter>
        <ChapterSection
          title="Netzwerk von Netzwerken"
          lead="Das Internet gehört niemandem. Es entsteht dadurch, dass tausende eigenständige Netze sich gegenseitig Pakete weiterreichen."
        >
          <p>
            ISPs, Universitäten, Unternehmen und Regierungen betreiben je eigene
            Netze. Verbunden werden sie durch <strong>Router</strong>, die
            Pakete entgegennehmen und in Richtung Ziel weiterreichen. Ein
            zentrales Verzeichnis gibt es nicht — jeder Router kennt nur den
            nächsten sinnvollen Schritt.
          </p>
          <Visual
            caption="Das Internet als Netzwerk von Netzwerken"
            note="Jeder Punkt ist ein eigenständiges Netz. Fällt eine Verbindung aus, suchen sich die Pakete einen anderen Weg — diese Redundanz war das ursprüngliche Entwurfsziel."
          >
            <Figure
              src="https://media.geeksforgeeks.org/wp-content/uploads/20230420093202/Internet-image-(2).webp"
              alt="Darstellung des Internets"
              origin="https://www.geeksforgeeks.org/computer-science-fundamentals/what-is-internet-definition-uses-working-advantages-and-disadvantages/"
            />
          </Visual>
        </ChapterSection>

        <ChapterSection
          title="Pakete"
          lead="Daten reisen nicht am Stück, sondern in vielen kleinen Einheiten mit eigener Adresse."
          band
        >
          <p>Jedes Paket</p>
          <ul>
            <li>enthält einen Teil der Nutzdaten (Payload),</li>
            <li>
              trägt einen <strong>Header</strong> mit Absender-IP, Empfänger-IP,
              Paketnummer und Prüfsumme,
            </li>
            <li>kann einen anderen Weg nehmen als seine Geschwister,</li>
            <li>
              wird am Ziel anhand der Paketnummer wieder korrekt
              zusammengesetzt.
            </li>
          </ul>
          <Visual
            caption="Von Text zu Bits zu Paketen"
            note="Geht unterwegs ein Paket verloren, muss nur dieses eine wiederholt werden. Gleichzeitig kann die Last auf mehrere Wege verteilt werden."
            wide
          >
            <PacketAnimation />
          </Visual>
        </ChapterSection>

        <ChapterSection
          title="Das TCP/IP-Schichtenmodell"
          lead="Vier Schichten mit je einer klaren Aufgabe — jede spricht nur mit ihrer direkten Nachbarin."
        >
          <Visual
            caption="Die vier Schichten"
            note="Modularität: Wird Ethernet durch eine neue Übertragungstechnik ersetzt, bleiben IP, TCP und HTTP unverändert."
            wide
          >
            <TcpIpLayers />
          </Visual>

          <h3>Ein reales Paket</h3>
          <Visual
            caption="Verschachtelte Header"
            note="Jede Schicht legt ihren eigenen Briefumschlag um die Daten der Schicht darüber. Klappen Sie die Schichten auf und klicken Sie einzelne Felder an."
            wide
          >
            <PacketDiagram />
          </Visual>
        </ChapterSection>

        <ChapterSection
          title="TCP und UDP"
          lead="Zuverlässigkeit oder Tempo — die Transportschicht bietet beides, aber nicht gleichzeitig."
          band
        >
          <h3>TCP — zuverlässig</h3>
          <ol>
            <li>
              <strong>Verbindungsaufbau</strong> (3-Way-Handshake):{" "}
              <code>SYN</code> → <code>SYN-ACK</code> → <code>ACK</code>
            </li>
            <li>
              <strong>Quittierung</strong>: Jedes Paket wird bestätigt, fehlende
              werden wiederholt.
            </li>
            <li>
              <strong>Flusskontrolle</strong>: Das Tempo richtet sich nach der
              langsameren Seite.
            </li>
            <li>
              <strong>Verbindungsabbau</strong> mit <code>FIN</code>.
            </li>
          </ol>
          <Visual
            caption="Der 3-Way-Handshake"
            note="Erst nach diesen drei Nachrichten steht die Verbindung. Deshalb kostet jede TCP-Verbindung eine volle Laufzeit, bevor überhaupt Daten fliessen."
            wide
          >
            <TcpHandshakeAnim />
          </Visual>

          <h3>UDP — schnell</h3>
          <p>
            UDP kennt keinen Verbindungsaufbau und keine Quittungen — «fire and
            forget». Bei einem Videostream ist ein verlorenes Paket unwichtig:
            Ein kurzer Aussetzer stört weniger als eine Verzögerung durch
            Wiederholung.
          </p>
          <DataTable
            headers={["Eigenschaft", "TCP", "UDP"]}
            rows={[
              ["Verbindung", "Ja (Handshake)", "Nein"],
              ["Zuverlässigkeit", "Garantiert", "Keine Garantie"],
              ["Reihenfolge", "Garantiert", "Keine Garantie"],
              ["Latenz", "Höher", "Sehr niedrig"],
              ["Overhead", "Höher", "Minimal"],
              [
                "Typische Anwendung",
                "HTTP, E-Mail, SSH",
                "DNS, Streaming, Gaming",
              ],
            ]}
          />
        </ChapterSection>

        <ChapterSection
          title="IP-Adressen"
          lead="Die Postadresse des Internets — und der Grund, warum es NAT überhaupt gibt."
        >
          <h3>IPv4</h3>
          <p>
            32 Bit, geschrieben als vier Zahlen: <code>192.168.1.42</code>. Das
            ergibt 2³² ≈ 4,3 Milliarden Adressen — deutlich zu wenig für alle
            Geräte weltweit.
          </p>
          <DataTable
            caption="Private Bereiche (im Internet nicht routbar)"
            headers={["Adressbereich", "Typische Verwendung"]}
            rows={[
              [<code key="a">10.0.0.0/8</code>, "Grosses Firmennetzwerk"],
              [<code key="b">172.16.0.0/12</code>, "Mittleres Netzwerk"],
              [
                <code key="c">192.168.0.0/16</code>,
                "Heimnetzwerk (z.B. 192.168.1.1)",
              ],
              [<code key="d">127.0.0.1</code>, "Loopback (localhost)"],
            ]}
          />

          <h3>IPv6</h3>
          <p>
            128 Bit, z.B. <code>2001:0db8:85a3::8a2e:0370:7334</code> — rund 340
            Sextillionen Adressen. Damit ist Knappheit kein Thema mehr.
          </p>

          <Takeaway>
            Weil IPv4-Adressen knapp sind, teilen sich ganze Netze eine
            öffentliche Adresse — das übernimmt NAT im{" "}
            <a href="/gym/netzwerke">Kapitel Netzwerkkomponenten</a>.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="DNS"
          lead="Namen statt Zahlen: Ein hierarchisches, weltweit verteiltes Verzeichnis übersetzt Domains in IP-Adressen."
          band
        >
          <p>
            Rechner kommunizieren über IP-Adressen wie <code>140.82.121.4</code>
            , Menschen tippen <code>github.com</code>. Das DNS schliesst diese
            Lücke. Es ist hierarchisch aufgebaut — von grob nach fein:
          </p>
          <ul>
            <li>
              <strong>Root (.)</strong> — 13 Root-Servergruppen kennen alle
              Top-Level-Domains
            </li>
            <li>
              <strong>TLD</strong> — <code>.com</code>, <code>.ch</code>,{" "}
              <code>.org</code>; weiss, wer für eine Domain zuständig ist
            </li>
            <li>
              <strong>Second-Level-Domain</strong> — <code>github</code> in{" "}
              <code>github.com</code>; hier steht der{" "}
              <Term def="Der Nameserver, der die verbindliche Antwort für eine Domain liefert">
                autoritative Nameserver
              </Term>
            </li>
            <li>
              <strong>Subdomain</strong> — <code>www</code> oder{" "}
              <code>mail</code>, von der Organisation selbst verwaltet
            </li>
          </ul>

          <DataTable
            caption="Wichtige Record-Typen"
            headers={["Typ", "Bedeutung", "Beispiel"]}
            rows={[
              [
                <code key="a">A</code>,
                "IPv4-Adresse einer Domain",
                <span key="av">
                  <code>github.com</code> → <code>140.82.121.4</code>
                </span>,
              ],
              [
                <code key="aaaa">AAAA</code>,
                "IPv6-Adresse einer Domain",
                <span key="aaaav">
                  <code>github.com</code> → <code>2606:50c0::1</code>
                </span>,
              ],
              [
                <code key="cname">CNAME</code>,
                "Alias auf einen anderen Domainnamen",
                <span key="cnamev">
                  <code>www.github.com</code> → <code>github.com</code>
                </span>,
              ],
              [
                <code key="mx">MX</code>,
                "Zuständiger Mailserver",
                <span key="mxv">
                  E-Mails an <code>@github.com</code> → Mailserver
                </span>,
              ],
              [
                <code key="txt">TXT</code>,
                "Beliebiger Text, oft für Verifikation oder SPF",
                "Domain-Inhaber-Nachweis, SPF-Regeln",
              ],
              [
                <code key="ns">NS</code>,
                "Zuständige Nameserver der Domain",
                <span key="nsv">
                  <code>github.com</code> NS → <code>ns1.p16.dynect.net</code>
                </span>,
              ],
            ]}
          />

          <Visual
            caption="Auflösung von www.github.com"
            note="Der Resolver fragt sich von der Root über die TLD bis zum autoritativen Nameserver durch. Jede Antwort wird zwischengespeichert — deshalb läuft nur die erste Anfrage den ganzen Weg."
            wide
          >
            <DnsResolver />
          </Visual>

          <Takeaway>
            DNS-Anfragen sind standardmässig unverschlüsselt (UDP, Port 53):
            Jeder auf dem Weg sieht, welche Domains Sie aufrufen. DoH und DoT
            verschlüsseln auch diesen Schritt.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="HTTP"
          lead="Die Sprache des Webs: eine Anfrage, eine Antwort — und beides nach festem Schema."
        >
          <p>
            HTTP läuft über TCP, auf Port <code>80</code> (HTTP) bzw.{" "}
            <code>443</code> (HTTPS). Der Browser schickt einen{" "}
            <strong>Request</strong>, der Server liefert eine{" "}
            <strong>Response</strong>.
          </p>

          <h3>Methoden</h3>
          <DataTable
            headers={["Methode", "Bedeutung", "Beispiel"]}
            rows={[
              ["GET", "Ressource abrufen", "Webseite laden, Bild anzeigen"],
              [
                "POST",
                "Daten senden / erstellen",
                "Login-Formular, Beitrag abschicken",
              ],
              ["PUT", "Ressource ersetzen", "Profilbild hochladen"],
              ["DELETE", "Ressource löschen", "Konto löschen"],
              [
                "PATCH",
                "Ressource teilweise ändern",
                "Nur E-Mail-Adresse aktualisieren",
              ],
            ]}
          />

          <h3>Statuscodes</h3>
          <DataTable
            headers={["Bereich", "Bedeutung", "Häufige Codes"]}
            rows={[
              ["2xx", "Erfolg", "200 OK · 201 Created"],
              ["3xx", "Weiterleitung", "301 Moved Permanently · 302 Found"],
              [
                "4xx",
                "Client-Fehler",
                "400 Bad Request · 401 Unauthorized · 404 Not Found",
              ],
              [
                "5xx",
                "Server-Fehler",
                "500 Internal Server Error · 503 Service Unavailable",
              ],
            ]}
          />

          <Visual
            caption="Request und Response"
            note="Beide bestehen aus Startzeile, Headern und optionalem Body. Die Header tragen alles, was der Gegenseite beim Einordnen hilft — vom Dateityp bis zum Cookie."
            wide
          >
            <HttpDiagram />
          </Visual>
        </ChapterSection>

        <ChapterSection
          title="Offen wie eine Postkarte"
          lead="Ohne Verschlüsselung kann jede Station auf dem Weg mitlesen."
          band
        >
          <ul>
            <li>
              Der <strong>ISP</strong> sieht alle aufgerufenen Domains.
            </li>
            <li>
              Im <strong>offenen WLAN</strong> kann jeder im selben Netz
              mitlauschen.
            </li>
            <li>
              <strong>Passwörter und Kartendaten</strong> sind bei
              unverschlüsselten Verbindungen lesbar.
            </li>
            <li>
              Bei einem{" "}
              <Term def="Angriff, bei dem sich jemand unbemerkt in die Verbindung einklinkt">
                Man-in-the-Middle
              </Term>{" "}
              wird der Verkehr nicht nur gelesen, sondern verändert.
            </li>
          </ul>
        </ChapterSection>

        <ChapterSection
          title="HTTP gegen HTTPS"
          lead="TLS verschlüsselt den Inhalt — die Metadaten bleiben sichtbar."
        >
          <Visual
            caption="Was HTTPS verbirgt und was nicht"
            note="Verschlüsselt werden Pfad, Header und Inhalt. IP-Adressen, Zeitpunkt, Datenmenge und der Domainname im TLS-Handshake (SNI) bleiben offen."
            wide
          >
            <HttpPacket />
          </Visual>
          <DataTable
            headers={["Aspekt", "HTTP", "HTTPS"]}
            rows={[
              ["Inhalt verschlüsselt", "Nein", "Ja (TLS)"],
              ["Integrität", "Keine Garantie", "Manipulationsschutz"],
              ["Server-Authentizität", "Nein", "Ja (Zertifikat)"],
              ["ISP sieht Domain", "Ja", "Ja (über SNI)"],
              ["ISP sieht Pfad und Inhalt", "Ja", "Nein"],
              ["Metadaten (IP, Zeit)", "Sichtbar", "Sichtbar"],
            ]}
          />
          <Takeaway>
            HTTPS schützt den Inhalt, nicht die Tatsache, dass Sie mit einem
            bestimmten Server sprechen. Dafür braucht es VPN oder Tor.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Routing im grossen Massstab"
          lead="Zwischen den Netzen handeln Router mit BGP aus, welcher Weg gerade gilt."
          band
        >
          <p>
            Jedes grosse Netz ist ein <strong>Autonomes System</strong> (AS).
            Über <strong>BGP</strong> teilen die AS einander mit, welche
            Adressbereiche sie erreichen können. Daraus baut jeder Router seine
            Routing-Tabelle.
          </p>
          <p>
            Den tatsächlichen Weg eines Pakets zeigt{" "}
            <code>traceroute github.com</code> — Station für Station.
          </p>
        </ChapterSection>

        <ChapterSection title="Zusammenfassung">
          <DataTable
            headers={["Begriff", "Kern in einem Satz"]}
            rows={[
              ["Paket", "Datenstück mit eigener Adresse und eigenem Weg"],
              ["TCP/IP-Modell", "Vier Schichten mit je einer klaren Aufgabe"],
              [
                "TCP / UDP",
                "Zuverlässig mit Handshake / schnell ohne Garantie",
              ],
              ["IP-Adresse", "Eindeutige Adresse eines Geräts im Netz"],
              ["DNS", "Übersetzt Namen hierarchisch in IP-Adressen"],
              ["HTTP", "Request und Response mit Methode und Statuscode"],
              ["HTTPS", "TLS verschlüsselt den Inhalt, nicht die Metadaten"],
            ]}
          />
        </ChapterSection>
      </Chapter>
    </>
  );
}
