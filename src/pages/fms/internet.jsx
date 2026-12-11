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
import OsiLayers from "@components/gym/OsiLayers/OsiLayers";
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
          "ASCII → Bits",
          "Schichtenmodell",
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
            Sie können erklären, wie aus Text über die ASCII-Tabelle Bits werden
            und warum diese in Pakete verpackt werden.
          </li>
          <li>
            Sie wissen, was ein Server tut, wenn eine Anfrage bei ihm eintrifft.
          </li>
          <li>
            Sie können erklären, warum die Netzwerkarbeit in Schichten
            aufgeteilt ist, und die vier Schichten benennen: Anwendung,
            Transport, Internet, Netzzugang.
          </li>
          <li>
            Sie können zu jedem Schritt eines Seitenaufrufs sagen, auf welcher
            Schicht er stattfindet.
          </li>
          <li>
            Sie können beschreiben, was beim Senden auf jeder Schicht dazukommt
            und beim Empfangen wieder wegfällt.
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
            durch die neun Schritte: vom Klick über die Anfrage, die
            ASCII-Tabelle und das Paket bis zur fertig dargestellten Seite.
          </p>
          <p>
            Damit es übersichtlich bleibt, benutzen wir eine stark vereinfachte
            Anfrage: <code>HOLE startseite</code>. Zurück kommt die Seite als
            ganz einfaches HTML. Echte Browser machen genau dasselbe — nur mit
            mehr Zeilen und mehr Details. Diese fügen wir Schritt für Schritt
            hinzu.
          </p>
          <Visual
            caption="Ein Klick, neun Schritte"
            note="Mit der Schaltfläche «Vollbild» läuft die Grafik bildschirmfüllend; mit den Pfeiltasten wechseln Sie dort die Schritte."
            wide
          >
            <RequestJourney />
          </Visual>
          <Cards min={15}>
            <Card title="Hinweg">
              Anfragetext → ASCII-Nummern → Bits → ein Paket → über Router zum
              Server.
            </Card>
            <Card title="Beim Server">
              Paket öffnen, Bits zu Text, Anfrage lesen, HTML zurückschicken.
            </Card>
            <Card title="Rückweg">
              HTML → Bits → ein Paket → über einen Router zurück zu Ihrem Gerät.
            </Card>
            <Card title="Im Browser">
              Paket öffnen, Bits zu Text, HTML als Seite darstellen.
            </Card>
          </Cards>
          <Takeaway>
            Jeder Klick ist eine <strong>Anfrage</strong> und eine{" "}
            <strong>Antwort</strong>. Beide reisen als Bits in Paketen — der
            Rest der Lektion erklärt, wer diese Pakete weiterreicht.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Wer macht welche Arbeit? Das Schichtenmodell"
          lead="Vier Schichten, vier Aufgaben — und jede weiss nur, was sie selbst zu tun hat."
          band
        >
          <p>
            In der Reise oben ist sehr Verschiedenes passiert: Text wurde zu
            Zahlen, Zahlen zu Bits, die Bits bekamen ein Adressetikett, und ein
            Router hat das Ganze weitergereicht. Auffällig ist: Das sind völlig
            unterschiedliche Arten von Arbeit. Den Satz{" "}
            <code>HOLE startseite</code> versteht nur das Programm, das ihn
            geschrieben hat. Die Adresse <code>93.184.216.34</code> interessiert
            nur den Router. Und ob die Bits durch ein Kupferkabel oder per Funk
            gehen, ist beiden egal.
          </p>
          <p>
            Genau deshalb hat man die Arbeit in <strong>Schichten</strong>{" "}
            aufgeteilt. Wir benutzen vier davon:{" "}
            <strong>Anwendungsschicht</strong>,{" "}
            <strong>Transportschicht</strong>, <strong>Internetschicht</strong>{" "}
            und <strong>Netzzugangsschicht</strong>. Jede erledigt genau eine
            Aufgabe und redet nur mit der Schicht direkt darüber und direkt
            darunter. Das hat einen sehr praktischen Vorteil: Man kann von Kabel
            auf WLAN wechseln, ohne dass der Browser etwas davon merkt.
          </p>
          <p>
            Beim Senden wandert unsere Nachricht von oben nach unten durch die
            Schichten, und jede Schicht klebt ihr eigenes Etikett aussen an.
            Beim Empfänger läuft es rückwärts: Jede Schicht nimmt ihr Etikett
            wieder weg und gibt den Rest nach oben. Die Grafik geht denselben
            Seitenaufruf wie vorhin noch einmal durch — und zeigt bei jedem
            Schritt, auf welcher Schicht wir gerade sind.
          </p>
          <Visual
            caption="Derselbe Seitenaufruf — Schicht für Schicht"
            note="Klicken Sie sich durch die Schritte: links die aktuelle Schicht, rechts ihre Aufgabe und das, was dadurch zum Paket dazukommt."
            wide
          >
            <OsiLayers />
          </Visual>
          <Cards min={15}>
            <Card title="Anwendungsschicht">
              Was gesagt wird: <code>HOLE startseite</code>, die Zeichen über
              ASCII als Zahlen. Hier arbeiten HTTP, HTTPS, DNS und E-Mail.
            </Card>
            <Card title="Transportschicht">
              In welche Stücke: aufteilen, nummerieren, Fehlendes nachfordern.
              Hier arbeiten TCP und UDP.
            </Card>
            <Card title="Internetschicht">
              Wohin: Absender- und Empfänger-IP-Adresse, Weg durchs Netz. Hier
              arbeiten die Router.
            </Card>
            <Card title="Netzzugangsschicht">
              Wie physisch: Rahmen fürs lokale Netz, dann Bits — Ethernet, WLAN,
              Glasfaser.
            </Card>
          </Cards>
          <p>
            Dieses vereinfachte Modell genügt, um jeden Schritt eines
            Seitenaufrufs einzuordnen. Das ausführliche Referenzmodell, das{" "}
            <Term def="Open Systems Interconnection — ein Referenzmodell für Netzwerke mit sieben Schichten">
              OSI-Modell
            </Term>
            , teilt dieselbe Arbeit in sieben Schichten auf. Die Idee dahinter
            ist genau dieselbe.
          </p>
          <Takeaway>
            Jede Schicht kümmert sich nur um ihre eigene Aufgabe und redet nur
            mit der Schicht direkt darüber und darunter. Beim Senden kommt auf
            jeder Schicht ein Etikett dazu, beim Empfangen fällt es wieder weg.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Was ist das Internet?"
          lead="Ein Netzwerk aus vielen einzelnen Netzwerken — ohne Zentrale."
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
          lead="Ein Router nimmt Daten entgegen und schickt sie einen Schritt weiter in Richtung Ziel — das ist die Arbeit von Schicht 3."
          band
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
          lead="Nicht am Stück, sondern in vielen kleinen Paketen mit eigener Adresse — die Arbeit der Schichten 4 und 3."
          band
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
        >
          <ul>
            <li>
              Ein Klick auf einen Link ist eine Anfrage an einen fremden
              Computer; die Seite kommt als Antwort zurück.
            </li>
            <li>
              Jedes Zeichen bekommt über die ASCII-Tabelle eine Nummer, jede
              Nummer wird zu 8 Bits, die Bits werden in ein Paket verpackt.
            </li>
            <li>
              Der Server öffnet das Paket, liest die Anfrage und schickt die
              Seite als HTML zurück.
            </li>
            <li>
              Die Arbeit ist in vier Schichten aufgeteilt: Anwendung, Transport,
              Internet, Netzzugang.
            </li>
            <li>
              Beim Senden klebt jede Schicht ihr Etikett an, beim Empfangen
              nimmt dieselbe Schicht es wieder weg.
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
