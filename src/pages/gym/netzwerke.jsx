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
import FirewallZones from "@components/gym/FirewallZones/FirewallZones";
import HubVsSwitch from "@components/gym/HubVsSwitch/HubVsSwitch";
import NatDiagram from "@components/gym/NatDiagram/NatDiagram";
import NetworkDiagram from "@components/gym/NetworkDiagram/NetworkDiagram";
import PortForwarding from "@components/gym/PortForwarding/PortForwarding";
import SubnetBits from "@components/gym/SubnetBits/SubnetBits";
import VlanDiagram from "@components/gym/VlanDiagram/VlanDiagram";
import LearningGoals from "@components/LearningGoals.jsx";

// YouTube-ID des Erklärvideos zu diesem Kapitel.
// Solange sie leer ist, zeigt der Hero einen Platzhalter.
const VIDEO_ID = "";

export default function GymNetzwerke() {
  return (
    <>
      <ChapterHero
        kicker="Netzwerke · Kapitel 2"
        title="Netzwerkkomponenten und -sicherheit"
        lead="Hinter «Webseite aufrufen» steckt eine Infrastruktur aus Geräten, Adressen und Regeln. Dieses Kapitel zeigt, wer im Netzwerk welche Aufgabe übernimmt — und wo die Sicherheit entsteht."
        videoId={VIDEO_ID}
        videoTitle="Netzwerkkomponenten und -sicherheit"
        topics={[
          "Hub, Switch, Router",
          "Subnetting",
          "NAT",
          "Firewall",
          "Port-Forwarding",
          "VLAN",
        ]}
      />

      <LearningGoals>
        <ul>
          <li>
            Sie kennen die Funktionen von Router, Switch, Hub und Access Point
            und können sie unterscheiden.
          </li>
          <li>
            Sie verstehen IP-Adressierung und können einfache
            Subnetting-Berechnungen durchführen.
          </li>
          <li>
            Sie verstehen NAT detailliert: Wie der Router Verbindungen verfolgt
            und weiterleitet.
          </li>
          <li>
            Sie wissen, wie Firewalls Datenverkehr filtern (stateless vs.
            stateful).
          </li>
          <li>Sie verstehen Port-Forwarding und können es konfigurieren.</li>
        </ul>
      </LearningGoals>

      <Chapter>
        <ChapterSection
          title="Das Heimnetzwerk"
          lead="Alles, was danach kommt, steckt in diesem einen Bild: Geräte, Router, Übergang ins Internet."
        >
          <Visual
            caption="Typisches Heimnetzwerk"
            note="Der Heimrouter ist der einzige Übergang nach aussen. Er vereint Router, Switch, WLAN-Access-Point, DHCP-Server und Firewall in einem Gerät. Klicken Sie ein Gerät an, um seine Rolle zu sehen."
            wide
          >
            <NetworkDiagram />
          </Visual>
          <Takeaway>
            Innerhalb des Heimnetzes sprechen die Geräte direkt miteinander —
            nach aussen führt genau ein Weg.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Netzwerkkomponenten"
          lead="Drei Geräte, drei Schichten: Der Hub verteilt Signale, der Switch adressiert Geräte, der Router verbindet Netze."
          band
        >
          <Visual
            caption="Hub gegen Switch — A sendet an C"
            note="Der Hub kennt keine Adressen und schickt jedes Paket an alle Ports: B und D hören mit und die Bandbreite wird geteilt. Der Switch merkt sich in seiner MAC-Tabelle, an welchem Port welches Gerät hängt, und leitet nur dorthin weiter."
            wide
          >
            <HubVsSwitch />
          </Visual>

          <Cards>
            <Card title="Hub" tag="Schicht 1" muted>
              Verteilt jedes Signal an alle Ports. Keine Adressierung, geteilte
              Bandbreite, alle können mitlesen — heute vollständig durch
              Switches ersetzt.
            </Card>
            <Card title="Switch" tag="Schicht 2">
              Leitet Pakete anhand der{" "}
              <Term def="48-Bit-Hardwareadresse eines Netzwerkinterfaces, z.B. 00:1A:2B:3C:4D:5E">
                MAC-Adresse
              </Term>{" "}
              gezielt an einen Port weiter. Jede Verbindung erhält die volle
              Bandbreite.
            </Card>
            <Card title="Router" tag="Schicht 3">
              Verbindet verschiedene Netze und entscheidet anhand der
              Routing-Tabelle, über welchen Weg ein Paket zum Zielnetz gelangt.
            </Card>
            <Card title="Access Point" tag="Schicht 1–2">
              Brücke zwischen Kabel und Funk. Im Heimrouter sind Router, Switch
              und Access Point dasselbe Gehäuse.
            </Card>
          </Cards>

          <h3>Routing-Tabelle</h3>
          <p>
            Der Router prüft für jedes Paket, welcher Eintrag am genauesten
            passt. Die Standardroute <code>0.0.0.0/0</code> greift, wenn nichts
            Spezifischeres zutrifft — sie zeigt ins Internet.
          </p>
          <DataTable
            caption="Routing-Tabelle (vereinfacht)"
            headers={["Zielnetz", "Nächster Hop", "Interface"]}
            rows={[
              ["192.168.1.0/24", "lokal", "eth1"],
              ["10.0.0.0/8", "lokal", "eth0"],
              ["0.0.0.0/0", "62.0.0.1 (ISP)", "eth2"],
            ]}
          />

          <h3>WLAN-Sicherheit</h3>
          <DataTable
            headers={["Standard", "Sicherheit", "Empfehlung"]}
            rows={[
              [
                "WEP",
                "Komplett unsicher, in Minuten knackbar",
                "Nicht verwenden",
              ],
              ["WPA2 (AES)", "Sicher bei starkem Passwort", "Akzeptabel"],
              [
                "WPA3",
                "SAE-Authentifizierung, schützt auch schwache Passwörter",
                "Empfohlen",
              ],
            ]}
          />
        </ChapterSection>

        <ChapterSection
          title="IP-Adressierung und Subnetting"
          lead="Eine IPv4-Adresse hat 32 Bit. Das Präfix legt fest, wo der Netzanteil aufhört und der Hostanteil beginnt."
        >
          <Visual
            caption="Die 32 Bit einer IPv4-Adresse"
            note="Gelb ist der Netzanteil, blau der Hostanteil. Verschieben Sie das Präfix: Jedes zusätzliche Netz-Bit halbiert die Anzahl möglicher Hosts. Zwei Adressen sind nie nutzbar — die Netzwerkadresse (alle Host-Bits 0) und die Broadcastadresse (alle Host-Bits 1)."
            wide
          >
            <SubnetBits />
          </Visual>

          <DataTable
            caption="Gebräuchliche Präfixe"
            headers={["CIDR", "Subnetzmaske", "Hosts", "Verwendung"]}
            rows={[
              ["/8", "255.0.0.0", "16'777'214", "Sehr grosse Netze"],
              ["/16", "255.255.0.0", "65'534", "Mittlere Unternehmen"],
              ["/24", "255.255.255.0", "254", "Heimnetzwerk"],
              ["/28", "255.255.255.240", "14", "Kleine Segmente"],
              ["/30", "255.255.255.252", "2", "Point-to-Point-Links"],
            ]}
          />

          <h3>Ein Netz aufteilen</h3>
          <p>
            <code>172.16.0.0/24</code> soll in vier gleich grosse Subnetze
            zerfallen. Vier Subnetze brauchen 2 zusätzliche Bits (2² = 4), das
            Präfix wächst von <code>/24</code> auf <code>/26</code>.
          </p>
          <DataTable
            headers={["Subnetz", "Netzwerkadresse", "Hosts", "Broadcast"]}
            rows={[
              ["1", "172.16.0.0/26", ".1 – .62", "172.16.0.63"],
              ["2", "172.16.0.64/26", ".65 – .126", "172.16.0.127"],
              ["3", "172.16.0.128/26", ".129 – .190", "172.16.0.191"],
              ["4", "172.16.0.192/26", ".193 – .254", "172.16.0.255"],
            ]}
          />

          <h3>Private Adressbereiche</h3>
          <p>
            Diese Bereiche (
            <Term def="Request for Comments 1918 — der Standard, der private Adressbereiche festlegt">
              RFC 1918
            </Term>
            ) werden im Internet nicht geroutet. Sie dürfen in jedem lokalen
            Netz frei verwendet werden — genau deshalb braucht es NAT.
          </p>
          <DataTable
            headers={["Bereich", "CIDR", "Typische Verwendung"]}
            rows={[
              ["10.0.0.0 – 10.255.255.255", "/8", "Grosse Unternehmensnetze"],
              ["172.16.0.0 – 172.31.255.255", "/12", "Mittlere Netzwerke"],
              ["192.168.0.0 – 192.168.255.255", "/16", "Heimnetzwerke"],
            ]}
          />
        </ChapterSection>

        <ChapterSection
          title="NAT — eine öffentliche Adresse für alle"
          lead="IPv4 kennt rund 4 Milliarden Adressen. NAT lässt ganze Netze hinter einer einzigen öffentlichen Adresse arbeiten."
          band
        >
          <Visual
            caption="Adressumsetzung im Router"
            note="Beim Verbindungsaufbau ersetzt der Router die private Quelladresse durch seine öffentliche und vergibt einen eigenen Quellport. Beide Zuordnungen landen in der NAT-Tabelle. Trifft die Antwort ein, liest der Router am Zielport ab, zu welchem internen Gerät das Paket gehört."
            wide
          >
            <NatDiagram />
          </Visual>
          <Takeaway>
            NAT schützt nebenbei: Von aussen initiierte Verbindungen finden
            keinen Eintrag in der Tabelle und laufen ins Leere. Eine echte
            Firewall ersetzt das aber nicht.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Firewalls"
          lead="Eine Firewall entscheidet für jedes Paket: durchlassen oder verwerfen. Der Unterschied liegt darin, wie viel Zusammenhang sie dabei kennt."
        >
          <DataTable
            headers={["Typ", "Funktionsweise", "Vorteil", "Nachteil"]}
            rows={[
              [
                "Stateless (Paketfilter)",
                "Jedes Paket einzeln nach IP und Port bewertet",
                "Einfach, schnell",
                "Kennt keinen Verbindungszustand",
              ],
              [
                "Stateful",
                "Verfolgt Verbindungen in einer Connection-Tracking-Tabelle",
                "Antwortpakete sind automatisch erlaubt",
                "Mehr Ressourcenbedarf",
              ],
              [
                "Next-Generation",
                "Tiefenpaketanalyse, Anwendungserkennung, IDS/IPS",
                "Sehr granulare Kontrolle",
                "Komplex und teuer",
              ],
            ]}
          />

          <Visual
            caption="Zonenmodell mit DMZ"
            note="Öffentlich erreichbare Server stehen in der DMZ. Wird ein Server dort übernommen, steht die Angreiferin immer noch vor einer Firewall zum internen Netz — die Zone begrenzt den Schaden."
            wide
          >
            <FirewallZones />
          </Visual>
        </ChapterSection>

        <ChapterSection
          title="Port-Forwarding"
          lead="Soll ein Dienst von aussen erreichbar sein, braucht der Router eine ausdrückliche Regel."
          band
        >
          <Visual
            caption="Eine Weiterleitungsregel im Router"
            note="Die Regel verbindet einen externen Port fest mit einem internen Gerät und Port. Ohne Regel verwirft der Router die Anfrage, weil kein NAT-Eintrag dazu passt. Schalten Sie die Regel um und vergleichen Sie."
            wide
          >
            <PortForwarding />
          </Visual>
          <Takeaway>
            Jede offene Weiterleitung ist eine Tür nach innen: nur öffnen, was
            wirklich gebraucht wird — und den Dienst dahinter absichern.
          </Takeaway>
          <p>
            Der Standardport 22 (SSH) wird permanent automatisiert angegriffen.
            Ein anderer externer Port senkt den Lärm, Sicherheit entsteht aber
            erst durch Schlüssel-Authentifizierung statt Passwort.
          </p>
        </ChapterSection>

        <ChapterSection
          title="Segmentierung: VLAN und lokales DNS"
          lead="Ein Netz lässt sich logisch teilen, ohne zusätzliche Hardware — und der eigene DNS-Server entscheidet mit, welche Namen überhaupt auflösbar sind."
        >
          <Visual
            caption="Drei VLANs auf einem Switch"
            note="Jedes VLAN ist ein eigenes Netz mit eigenem Adressbereich. Geräte verschiedener VLANs erreichen einander nur über den Router — und nur, wenn eine Regel es erlaubt. Ein übernommenes IoT-Gerät bleibt so in seinem Bereich gefangen."
            wide
          >
            <VlanDiagram />
          </Visual>

          <h3>Lokaler DNS-Server</h3>
          <p>
            Ein eigener DNS-Server (z.B. Pi-hole oder dnsmasq) löst lokale
            Hostnamen auf und leitet alles Übrige weiter. Als{" "}
            <Term def="DNS-Server, der unerwünschte Domains bewusst falsch beantwortet">
              Sinkhole
            </Term>{" "}
            beantwortet er Werbe- und Trackingdomains mit <code>0.0.0.0</code>{" "}
            oder <code>NXDOMAIN</code> — die Verbindung kommt gar nicht erst
            zustande.
          </p>
        </ChapterSection>

        <ChapterSection title="Zusammenfassung">
          <DataTable
            headers={["Begriff", "Kern in einem Satz"]}
            rows={[
              [
                "Hub / Switch / Router",
                "An alle / an das Ziel / zwischen Netzen",
              ],
              ["Subnetting", "Das Präfix trennt Netzanteil von Hostanteil"],
              ["NAT", "Viele private Adressen hinter einer öffentlichen"],
              ["Stateful Firewall", "Kennt Verbindungen, nicht nur Pakete"],
              ["Port-Forwarding", "Gezielte Tür von aussen nach innen"],
              ["VLAN", "Logische Trennung auf derselben Hardware"],
            ]}
          />
        </ChapterSection>
      </Chapter>
    </>
  );
}
