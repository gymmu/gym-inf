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
import Figure from "@components/Figure.jsx";
import NatDiagram from "@components/gym/NatDiagram/NatDiagram";
import NetworkDiagram from "@components/gym/NetworkDiagram/NetworkDiagram";
import PacketAnimation from "@components/gym/PacketAnimation/PacketAnimation";
import RequestJourney from "@components/gym/RequestJourney/RequestJourney";
import LearningGoals from "@components/LearningGoals.jsx";

// YouTube-ID des Erklärvideos zu diesem Kapitel.
// Solange sie leer ist, zeigt der Hero einen Platzhalter.
const VIDEO_ID = "";

export default function FmsInternet() {
  return (
    <>
      <ChapterHero
        kicker="Netzhafen · Lektion 1 · Datenmeer"
        title="Das Internet"
        lead="Sie klicken auf einen Link — und eine Sekunde später steht eine Seite auf Ihrem Bildschirm, die auf einem fremden Computer liegt. Diese Lektion verfolgt diesen einen Klick von Anfang bis Ende."
        videoId={VIDEO_ID}
        videoTitle="Das Internet"
        topics={[
          "Klick auf einen Link",
          "Anfrage & Antwort",
          "Text → Bits",
          "Pakete",
          "Routen",
          "Server",
        ]}
      />

      <LearningGoals>
        <ul>
          <li>
            Sie können in eigenen Worten erzählen, was beim Anklicken eines
            Links im Hintergrund passiert.
          </li>
          <li>
            Sie können erklären, wie aus Text Bits werden und warum diese in
            Pakete zerlegt werden.
          </li>
          <li>
            Sie wissen, was ein Server tut, wenn eine Anfrage bei ihm eintrifft.
          </li>
          <li>Sie wissen, wie das Internet grundsätzlich aufgebaut ist.</li>
          <li>Sie können erklären, welche Aufgabe ein Router hat.</li>
          <li>
            Sie wissen, was ein Internet Service Provider ist und welche Rolle
            das Modem zu Hause spielt.
          </li>
          <li>Sie wissen, wie Daten in Paketen übertragen werden.</li>
          <li>Sie können erklären, wozu eine IP-Adresse dient.</li>
        </ul>
      </LearningGoals>

      <Chapter>
        <ChapterSection
          title="Die Leitfrage: Wie kommt eine fremde Seite auf meinen Bildschirm?"
          lead="Sie klicken auf einen Link. Was läuft in dieser einen Sekunde im Hintergrund ab?"
        >
          <p>
            Eine Webseite liegt nicht auf Ihrem Computer. Sie liegt auf einem
            fremden Computer, der rund um die Uhr läuft und darauf wartet,
            gefragt zu werden — einem <strong>Server</strong>. Ihr Gerät muss
            diesen Server also <em>anschreiben</em>, und zwar so, dass die
            Nachricht durch ein Kabel passt.
          </p>
          <p>
            Die ganze Lektion beantwortet diese eine Frage. Klicken Sie sich
            durch die neun Schritte: vom Klick über den Anfragetext, die Bits
            und die Pakete bis zur fertig dargestellten Seite.
          </p>
          <Visual
            caption="Ein Klick, neun Schritte"
            note="Zuerst reist alles über eine einzige Route. Ab Schritt 5 können Sie auf mehrere Routen umschalten — dann kommen die Pakete durcheinander an."
            wide
          >
            <RequestJourney />
          </Visual>
          <Cards min={15}>
            <Card title="Hinweg">
              Anfragetext → ASCII-Nummern → Bits → Pakete → über Router zum
              Server.
            </Card>
            <Card title="Beim Server">
              Pakete sortieren, Anfrage lesen, HTML-Datei suchen oder erzeugen.
            </Card>
            <Card title="Rückweg">
              HTML → Bits → Pakete → über Router zurück zu Ihrem Gerät.
            </Card>
            <Card title="Im Browser">
              Pakete sortieren, Bits zu Text, Text als Seite darstellen.
            </Card>
          </Cards>
          <Takeaway>
            Jeder Klick ist eine <strong>Anfrage</strong> und eine{" "}
            <strong>Antwort</strong>. Beide reisen als Bits in nummerierten
            Paketen — der Rest der Lektion erklärt, wer diese Pakete
            weiterreicht.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Was ist das Internet?"
          lead="Ein Netzwerk aus vielen einzelnen Netzwerken — ohne Zentrale."
          band
        >
          <p>
            Das Grundprinzip ist einfach: Ein Computer sendet ein Signal über
            ein Kabel oder per Funk, und die Geräte am selben Netz können es
            empfangen. Wären alle Geräte direkt miteinander verbunden, wäre das
            Chaos perfekt. Deshalb gibt es Verteilerknoten — die{" "}
            <strong>Router</strong> —, die einzelne Netzwerke miteinander
            verbinden.
          </p>
          <Visual
            caption="Das Internet als Netz von Netzen"
            note="Jeder Punkt ist ein eigenständiges Netz. Fällt eine Verbindung aus, nehmen die Daten einen anderen Weg."
          >
            <Figure
              src="https://media.geeksforgeeks.org/wp-content/uploads/20230420093202/Internet-image-(2).webp"
              alt="Darstellung des Internets"
              origin="https://www.geeksforgeeks.org/computer-science-fundamentals/what-is-internet-definition-uses-working-advantages-and-disadvantages/"
            />
          </Visual>
          <Takeaway>
            Niemandem gehört das Internet. Es entsteht dadurch, dass tausende
            Netze einander Daten weiterreichen.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Router"
          lead="Ein Router nimmt Daten entgegen und schickt sie einen Schritt weiter in Richtung Ziel."
        >
          <p>
            Dank der Router ist theoretisch jeder Computer im Internet
            erreichbar. Genau das will man aber meistens nicht: Ihre Geräte zu
            Hause sollen nicht von aussen erreichbar sein. Deshalb arbeitet der
            Router gleichzeitig als <strong>Gateway</strong> — als Torwächter
            zwischen Ihrem Heimnetz und dem Internet.
          </p>
          <Visual
            caption="Geräte, Router und der Weg nach draussen"
            note="Innerhalb des Heimnetzes reden die Geräte direkt miteinander. Nach aussen führt nur ein Weg: über den Router."
            wide
          >
            <NetworkDiagram />
          </Visual>
        </ChapterSection>

        <ChapterSection
          title="Internet Service Provider"
          lead="Der ISP verbindet Ihr Zuhause mit dem Rest des Internets — und sieht dabei alles, was nicht verschlüsselt ist."
          band
        >
          <p>
            Jeder Haushalt hat ein <strong>Modem</strong>, das gleichzeitig ein
            Router ist. Alle Geräte bei Ihnen zu Hause haben eine{" "}
            <Term def="Adresse eines Geräts im Netz, z.B. 192.168.1.23">
              private IP-Adresse
            </Term>
            , die nur im Heimnetz gilt. Das Modem übersetzt sie in die eine
            öffentliche IP-Adresse Ihres Anschlusses. Dieser Vorgang heisst{" "}
            <strong>NAT</strong> (Network Address Translation).
          </p>
          <Visual
            caption="NAT: viele Geräte, eine öffentliche Adresse"
            note="Der Router merkt sich, welche Antwort zu welchem Gerät gehört."
            wide
          >
            <NatDiagram />
          </Visual>
          <Takeaway>
            Der ISP transportiert alle Ihre Daten — und kann sie lesen, solange
            sie nicht verschlüsselt sind.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Wie werden Daten übertragen?"
          lead="Nicht am Stück, sondern in vielen kleinen Paketen mit eigener Adresse."
        >
          <p>
            Stellen Sie sich vor, Sie verschicken ein Buch per Post, dürfen aber
            nur einzelne Seiten versenden. Jede Seite bekommt eine Nummer, die
            Adresse des Empfängers und Ihre eigene Adresse. Genau so arbeitet
            das Internet:
          </p>
          <Cards min={15}>
            <Card title="1. Aufteilen">
              Bild, E-Mail oder Webseite werden in viele kleine Pakete zerlegt
              (meist 1–1.5 KB).
            </Card>
            <Card title="2. Adressieren">
              Jedes Paket trägt die IP-Adresse des Absenders und des Empfängers.
            </Card>
            <Card title="3. Weiterleiten">
              Jeder Router schaut auf die Zieladresse. Die Pakete nehmen nicht
              zwingend denselben Weg.
            </Card>
            <Card title="4. Zusammensetzen">
              Am Ziel werden die Pakete anhand ihrer Nummer wieder in die
              richtige Reihenfolge gebracht.
            </Card>
          </Cards>
          <Visual
            caption="Von Text zu Bits zu Paketen"
            note="Dieselbe Reise noch einmal als Film — mit Blick darauf, wie TCP die Pakete am Ziel sortiert. Geht ein Paket verloren, muss nur dieses eine noch einmal geschickt werden."
            wide
          >
            <PacketAnimation />
          </Visual>
        </ChapterSection>

        <ChapterSection
          title="Zusammenfassung"
          lead="Das Wichtigste aus dieser Lektion."
          band
        >
          <ul>
            <li>
              Ein Klick auf einen Link ist eine Anfrage an einen fremden
              Computer; die Seite kommt als Antwort zurück.
            </li>
            <li>
              Text wird zu ASCII-Nummern, diese zu Bits, die Bits werden in
              nummerierte Pakete verpackt.
            </li>
            <li>
              Der Server sortiert die Pakete, liest die Anfrage, erzeugt die
              HTML-Datei und schickt sie auf demselben Weg zurück.
            </li>
            <li>
              Das Internet ist ein Netz aus vielen Netzen, verbunden durch
              Router.
            </li>
            <li>
              Der ISP bringt Ihr Zuhause ins Internet; das Modem ist Router und
              Gateway zugleich.
            </li>
            <li>
              Daten reisen in Paketen, jedes mit Absender- und
              Empfänger-IP-Adresse.
            </li>
            <li>
              NAT verteilt eine öffentliche IP-Adresse auf alle Geräte im
              Heimnetz.
            </li>
          </ul>
          <Takeaway>
            Alle diese Pakete sind standardmässig offen lesbar. Was das
            bedeutet, klärt die nächste Lektion.
          </Takeaway>
        </ChapterSection>
      </Chapter>
    </>
  );
}
