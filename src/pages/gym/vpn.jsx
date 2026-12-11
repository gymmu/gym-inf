import {
  Chapter,
  ChapterHero,
  ChapterSection,
  Takeaway,
  Term,
  Visual,
} from "@components/chapter";
import DataTable from "@components/DataTable/DataTable";
import TorOnion from "@components/gym/TorOnion/TorOnion";
import VpnTunnel from "@components/gym/VpnTunnel/VpnTunnel";
import LearningGoals from "@components/LearningGoals.jsx";

// YouTube-ID des Erklärvideos zu diesem Kapitel.
const VIDEO_ID = "";

export default function GymVPN() {
  return (
    <>
      <ChapterHero
        kicker="Netzwerke · Kapitel 3"
        title="VPN — Virtual Private Network"
        lead="Ein Tunnel durch das offene Netz: Was dabei wirklich verschlüsselt wird, wer trotzdem mitliest — und wo die Grenzen der Anonymität liegen."
        videoId={VIDEO_ID}
        videoTitle="VPN — Virtual Private Network"
        topics={[
          "Tunneling",
          "WireGuard & OpenVPN",
          "Geoblocking",
          "Split Tunneling",
          "Tor",
        ]}
      />

      <LearningGoals>
        <ul>
          <li>
            Sie verstehen, wie ein VPN-Tunnel technisch aufgebaut wird und
            welche Protokolle dabei eingesetzt werden.
          </li>
          <li>Sie kennen den Unterschied zwischen WireGuard und OpenVPN.</li>
          <li>Sie wissen, was Split Tunneling ist und wann es sinnvoll ist.</li>
          <li>
            Sie verstehen, wie VPN Geoblocking umgehen kann und warum das
            funktioniert.
          </li>
          <li>
            Sie verstehen die Grenzen von VPN in Bezug auf Anonymität und
            Sicherheit.
          </li>
          <li>
            Sie kennen das Tor-Netzwerk als Alternative und dessen Vor- und
            Nachteile gegenüber VPN.
          </li>
        </ul>
      </LearningGoals>

      <Chapter>
        <ChapterSection
          title="Der Tunnel"
          lead="Ein VPN packt jedes Paket in ein zweites, verschlüsseltes Paket — unterwegs ist nur noch die Hülle sichtbar."
        >
          <ol>
            <li>
              <strong>Enkapsulierung:</strong> Das originale IP-Paket wird zum
              Inhalt eines neuen Pakets.
            </li>
            <li>
              <strong>Verschlüsselung:</strong> Dieser Inhalt ist unterwegs für
              niemanden lesbar — auch nicht für den ISP.
            </li>
            <li>
              <strong>Neue Absenderadresse:</strong> Die Hülle trägt nur Ihre IP
              und die des VPN-Servers.
            </li>
            <li>
              <strong>Entpacken:</strong> Der VPN-Server entschlüsselt und
              schickt das originale Paket ans Ziel.
            </li>
            <li>
              <strong>Rückweg:</strong> Die Antwort nimmt denselben Weg zurück
              durch den Tunnel.
            </li>
          </ol>

          <Visual
            caption="Hin- und Rückweg eines Pakets"
            note="Vergleichen Sie, was der ISP mit und ohne VPN sieht. Das Ziel der Verbindung verschiebt sich vom eigentlichen Server zum VPN-Server."
            wide
          >
            <VpnTunnel />
          </Visual>

          <DataTable
            caption="Wer sieht was?"
            headers={["Beobachter", "Ohne VPN", "Mit VPN"]}
            rows={[
              [
                "ISP",
                "Alle Domains und IPs",
                "Nur: verbunden mit VPN-Server X",
              ],
              [
                "Lokales WLAN",
                "Alle unverschlüsselten Daten",
                "Nur verschlüsselte Pakete zum VPN",
              ],
              ["Ziel-Webseite", "Ihre echte IP-Adresse", "IP des VPN-Servers"],
              ["VPN-Anbieter", "—", "Alle Ihre Anfragen"],
            ]}
          />

          <Takeaway>
            Ein VPN beseitigt das Vertrauensproblem nicht — es verschiebt es vom
            ISP zum VPN-Anbieter.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Protokolle: WireGuard und OpenVPN"
          lead="Das Protokoll bestimmt Tempo, Angriffsfläche und Wartbarkeit."
          band
        >
          <p>
            <strong>OpenVPN</strong> (seit 2001) nutzt TLS für den
            Schlüsselaustausch und AES-256-GCM für die Daten, läuft über TCP
            oder UDP und umfasst rund 70'000 Zeilen Code.
          </p>
          <p>
            <strong>WireGuard</strong> (seit 2015) setzt auf ChaCha20, Poly1305
            und Curve25519. Mit rund 4'000 Zeilen Code ist es überschaubar genug
            für eine vollständige{" "}
            <Term def="Systematische Prüfung des Quellcodes auf Sicherheitslücken">
              Audit
            </Term>{" "}
            und seit Linux 5.6 Teil des Kernels.
          </p>
          <DataTable
            headers={["Eigenschaft", "OpenVPN", "WireGuard"]}
            rows={[
              ["Codegrösse", "~70'000 Zeilen", "~4'000 Zeilen"],
              ["Geschwindigkeit", "Mittel", "Sehr schnell"],
              ["Verschlüsselung", "AES-256", "ChaCha20-Poly1305"],
              ["Reife", "Sehr erprobt (seit 2001)", "Modern (seit 2015)"],
              ["Mobilgeräte", "Gut", "Ausgezeichnet"],
            ]}
          />
        </ChapterSection>

        <ChapterSection
          title="Geoblocking"
          lead="Der Zielserver kennt nur die Absender-IP — und schliesst daraus auf das Land."
        >
          <DataTable
            headers={["Situation", "Was passiert"]}
            rows={[
              [
                "Ohne VPN, gesperrtes Land",
                "Zielserver erkennt CH-IP → 403 Blocked",
              ],
              [
                "Mit VPN im richtigen Land",
                "Zielserver sieht US-IP des VPN-Servers → Zugriff erlaubt",
              ],
            ]}
          />
          <p>
            Streaming-Dienste sperren darum systematisch bekannte VPN-IPs — ein
            laufendes Katz-und-Maus-Spiel zwischen Anbietern und Plattformen.
          </p>
        </ChapterSection>

        <ChapterSection
          title="Split Tunneling"
          lead="Nicht aller Verkehr muss durch den Tunnel — das ist bequem und zugleich riskant."
          band
        >
          <DataTable
            headers={["Szenario", "Durch VPN", "Direkt"]}
            rows={[
              [
                "Firmennetzwerk",
                "Interne Firmenanwendungen",
                "Normales Browsing",
              ],
              ["Streaming", "E-Mail, Banking", "Videodienst (volles Tempo)"],
              ["Geo-Bypass", "Eine bestimmte App", "Restlicher Datenverkehr"],
            ]}
          />
          <Takeaway>
            Was am Tunnel vorbeiläuft, sieht der ISP wie zuvor — in
            Firmenumgebungen eine typische Quelle für Datenlecks.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="VPN und HTTPS"
          lead="Zwei Schutzschichten gegen zwei verschiedene Probleme."
        >
          <DataTable
            headers={["Schutz gegen …", "HTTPS", "VPN"]}
            rows={[
              ["ISP sieht Inhalte", "Ja", "Ja"],
              ["ISP sieht besuchte Domains", "Nein", "Ja"],
              ["Mitlauschen im WLAN", "Ja", "Ja"],
              ["Webseite sieht Ihre IP", "Nein", "Ja"],
              ["VPN-Anbieter sieht Inhalte", "—", "Nein (dank HTTPS)"],
            ]}
          />
          <Takeaway>
            Erst zusammen ergibt es ein rundes Bild: Das VPN schützt vor ISP und
            lokalem Netz, HTTPS schützt die Inhalte sogar vor dem VPN-Anbieter.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Tor — Anonymität durch drei Schichten"
          lead="Statt einem Server drei zufällige Relais, von denen keines den ganzen Weg kennt."
          band
        >
          <Visual
            caption="Zwiebel-Routing"
            note="Die Daten sind dreifach verschlüsselt. Jeder Knoten entfernt genau eine Schicht und kennt nur seinen Vorgänger und Nachfolger — nie Absender und Ziel zugleich."
            wide
          >
            <TorOnion />
          </Visual>
          <DataTable
            headers={["Eigenschaft", "VPN", "Tor"]}
            rows={[
              [
                "Anonymität",
                "Mittel (Anbieter kennt alles)",
                "Hoch (kein Knoten kennt alles)",
              ],
              ["Geschwindigkeit", "Gut", "Langsam (3 Hops)"],
              ["Vertrauen nötig in", "VPN-Anbieter", "Niemanden (dezentral)"],
              [
                "Geeignet für",
                "Alltag, Streaming",
                "Hohe Anonymitätsanforderungen",
              ],
              [".onion-Seiten", "Nein", "Ja"],
            ]}
          />
          <p>
            Grenzen: höhere Latenz, der Exit-Node sieht unverschlüsselten
            HTTP-Verkehr, und{" "}
            <Term def="Wiedererkennung anhand von Browser- und Geräteeigenschaften">
              Fingerprinting
            </Term>{" "}
            funktioniert auch über Tor.
          </p>
        </ChapterSection>

        <ChapterSection
          title="Mythen und Realität"
          lead="VPN-Werbung verspricht regelmässig mehr, als die Technik leisten kann."
        >
          <DataTable
            headers={["Mythos", "Realität"]}
            rows={[
              [
                "Mit VPN bin ich 100 % anonym",
                "Der Anbieter kennt Ihre echte IP und alle Anfragen.",
              ],
              [
                "VPN schützt vor Malware",
                "VPN verschlüsselt die Übertragung, nicht das Gerät.",
              ],
              [
                "Kostenlose VPNs sind gleichwertig",
                "Oft werden Nutzungsdaten verkauft oder Bandbreite weitervermietet.",
              ],
            ]}
          />

          <h3>No-Logs-Policy prüfen</h3>
          <ul>
            <li>Unabhängige Audits durch bekannte Sicherheitsfirmen</li>
            <li>
              Gerichtsbarkeit: Kann eine Datenherausgabe erzwungen werden?
            </li>
            <li>Offener Quellcode des Clients</li>
          </ul>
        </ChapterSection>

        <ChapterSection title="Zusammenfassung">
          <DataTable
            headers={["Begriff", "Kern in einem Satz"]}
            rows={[
              ["Tunnel", "Paket im Paket, Inhalt verschlüsselt"],
              ["WireGuard", "Schlank, schnell, modern — heute erste Wahl"],
              ["Geoblocking", "Der Zielserver sieht nur die VPN-IP"],
              ["Split Tunneling", "Selektives Routing mit Leck-Risiko"],
              ["Tor", "Drei Hops, hohe Anonymität, geringes Tempo"],
              ["Grenze", "Vertrauen wandert vom ISP zum VPN-Anbieter"],
            ]}
          />
        </ChapterSection>
      </Chapter>
    </>
  );
}
