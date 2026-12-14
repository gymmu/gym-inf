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
import HttpToWire from "@components/gym/HttpToWire/HttpToWire";
import OsiLayers from "@components/gym/OsiLayers/OsiLayers";
import PacketLoss from "@components/gym/PacketLoss/PacketLoss";
import PacketRoutes from "@components/gym/PacketRoutes/PacketRoutes";
import PacketSplit from "@components/gym/PacketSplit/PacketSplit";
import RequestJourney from "@components/gym/RequestJourney/RequestJourney";
import SharedChannel from "@components/gym/SharedChannel/SharedChannel";
import SimplePacket from "@components/gym/SimplePacket/SimplePacket";
import TcpConnection from "@components/gym/TcpConnection/TcpConnection";
import UdpStream from "@components/gym/UdpStream/UdpStream";
import LearningGoals from "@components/LearningGoals.jsx";

// YouTube-ID des Erklärvideos zu diesem Kapitel.
// Solange sie leer ist, zeigt der Hero einen Platzhalter.
const VIDEO_ID = "88URDtZKx9c";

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
          "Anfrage & Antwort",
          "Schichtenmodell",
          "Bits auf der Leitung",
          "Pakete & Rahmengrösse",
          "Absender, Empfänger, Nummer",
          "Router & Routen",
          "TCP und UDP",
          "HTTP",
        ]}
      />

      <LearningGoals>
        <ul>
          <li>
            Sie können in eigenen Worten erzählen, was beim Anklicken eines
            Links im Hintergrund passiert.
          </li>
          <li>
            Sie können erklären, warum die Netzwerkarbeit in Schichten
            aufgeteilt ist, und die vier Schichten benennen: Anwendung,
            Transport, Internet, Netzzugang.
          </li>
          <li>
            Sie können zu jedem Schritt eines Seitenaufrufs sagen, auf welcher
            Schicht er stattfindet, und beschreiben, was beim Senden dazukommt
            und beim Empfangen wieder wegfällt.
          </li>
          <li>
            Sie können erklären, dass Bits als An und Aus auf der Leitung
            übertragen werden, dass Sender und Empfänger denselben Takt brauchen
            und dass sich alle Geräte die Leitung teilen — es kann immer nur
            eines aufs Mal senden.
          </li>
          <li>
            Sie können begründen, warum Daten in viele kleine Pakete zerlegt
            werden, und wissen, dass ein Paket rund 1500 Bytes fasst.
          </li>
          <li>
            Sie können die Felder eines Pakets benennen — Absender, Empfänger,
            Sequenznummer, Daten — und sagen, wozu die Sequenznummer dient.
          </li>
          <li>
            Sie können erklären, welche Aufgabe ein Router hat und warum Pakete
            unterschiedliche Wege nehmen und in der falschen Reihenfolge
            ankommen können.
          </li>
          <li>
            Sie können den Drei-Wege-Handschlag von TCP mit eigenen Worten
            erklären und beschreiben, wie ein verlorenes Paket bemerkt und
            nachgefordert wird.
          </li>
          <li>
            Sie können TCP und UDP unterscheiden und je ein Beispiel dafür
            nennen.
          </li>
          <li>
            Sie wissen, dass HTTP reiner Text ist, und können eine Anfrage und
            eine Antwort mit Statuscode lesen.
          </li>
          <li>
            Sie können den ganzen Weg einer HTTP-Anfrage bis auf die Leitung
            beschreiben: Text → Bytes → TCP-Segment → IP-Paket → Ethernet-Rahmen
            → Bits.
          </li>
        </ul>
      </LearningGoals>

      <Chapter>
        <ChapterSection
          title="Der Fahrplan dieser Lektion"
          lead="Fünf Teile, die auseinander hervorgehen. Jeder Teil beantwortet eine Frage, die der vorherige aufgeworfen hat."
        >
          <p>
            Diese Lektion arbeitet mit <strong>einem einzigen Beispiel</strong>:
            Sie rufen die Startseite eines fremden Servers auf. Wir schauen uns
            diesen einen Klick zuerst als Ganzes an, ordnen ihn dann in die vier
            Schichten ein — und steigen danach ganz unten beim Strom auf dem
            Kabel wieder ein, um uns Schritt für Schritt nach oben bis zur
            echten Anfrage Ihres Browsers zu arbeiten.
          </p>
          <Cards min={15}>
            <Card title="A · Grundlagen" tag="Teil A">
              Was passiert bei einem Klick, wer macht welche Arbeit — und wie
              sieht «senden» auf der Leitung überhaupt aus?
            </Card>
            <Card title="B · Pakete" tag="Teil B">
              Warum wird alles zerlegt, und was steht auf so einem Paketstück
              drauf?
            </Card>
            <Card title="C · Der Weg" tag="Teil C">
              Wie findet ein Paket durch das Netz — und warum kommen die Stücke
              durcheinander an?
            </Card>
            <Card title="D · TCP & UDP" tag="Teil D">
              Wer merkt, dass etwas fehlt — und wann verzichtet man bewusst
              darauf?
            </Card>
            <Card title="E · HTTP" tag="Teil E">
              Wie sieht die echte Anfrage aus, und wie wird sie am Ende
              verpackt?
            </Card>
          </Cards>
          <p>
            Jeder Teil hat eine interaktive Grafik. Zusammen erzählen sie eine
            durchgehende Geschichte — die Grafik am Ende setzt alles wieder zu
            einem einzigen Paket zusammen. Zu dieser Lektion gibt es zusätzlich
            ein Video; Sie brauchen es nicht, denn alles, was dort gesagt wird,
            steht auch hier.
          </p>
        </ChapterSection>

        {/* ─────────────── Teil A ─────────────── */}

        <ChapterSection
          title="A1 · Die Leitfrage: Wie kommt eine fremde Seite auf meinen Bildschirm?"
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
            Jeder Klick besteht deshalb aus zwei Nachrichten: einer{" "}
            <strong>Anfrage</strong> hin und einer <strong>Antwort</strong>{" "}
            zurück. Damit es übersichtlich bleibt, benutzen wir eine stark
            vereinfachte Anfrage: <code>HOLE startseite</code>. Zurück kommt die
            Seite als einfaches HTML:{" "}
            <code>&lt;h1&gt;Willkommen!&lt;/h1&gt;</code>. Echte Browser machen
            genau dasselbe, nur mit mehr Zeilen — die fügen wir in Teil E hinzu.
          </p>
          <p>
            Ein Kabel kann mit Buchstaben allerdings nichts anfangen. Jedes
            Zeichen bekommt darum zuerst über die{" "}
            <Term def="Tabelle, die jedem Zeichen eine Zahl von 0 bis 127 zuordnet — A ist 65, a ist 97">
              ASCII-Tabelle
            </Term>{" "}
            eine Zahl, und jede Zahl wird zu <strong>8 Bits</strong>. Aus{" "}
            <code>H</code> wird 72, aus 72 wird <code>01001000</code>. Am Ende
            ist unsere ganze Anfrage nichts weiter als eine lange Reihe von
            Nullen und Einsen.
          </p>
          <p>
            Die Grafik zeigt diesen Ablauf einmal komplett: Klicken Sie sich
            durch die neun Schritte — vom Klick über die Anfrage, die
            ASCII-Tabelle und das Paket bis zur fertig dargestellten Seite.
            Alles, was danach kommt, ist eine Vertiefung von einem dieser neun
            Schritte.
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
            Ein Seitenaufruf ist eine Anfrage und eine Antwort. Beide bestehen
            aus Text, und Text wird über ASCII zu Bits.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="A2 · Wer macht welche Arbeit? Das Schichtenmodell"
          lead="Vier Schichten, vier Aufgaben — und jede weiss nur, was sie selbst zu tun hat."
          band
        >
          <p>
            In der Reise oben ist sehr Verschiedenes passiert: Text wurde zu
            Zahlen, Zahlen zu Bits, die Bits bekamen ein Adressetikett, und ein
            Router hat das Ganze weitergereicht. Auffällig ist, wie wenig diese
            Arbeiten miteinander zu tun haben. Den Satz{" "}
            <code>HOLE startseite</code> versteht nur das Programm, das ihn
            geschrieben hat. Die Adresse <code>93.184.216.34</code> interessiert
            nur den Router. Und ob die Bits durch ein Kupferkabel oder per Funk
            gehen, ist beiden egal.
          </p>
          <p>
            Genau deshalb hat man die Arbeit in <strong>Schichten</strong>{" "}
            aufgeteilt. Jede erledigt genau eine Aufgabe und redet nur mit der
            Schicht direkt darüber und direkt darunter. Das hat einen sehr
            praktischen Vorteil: Man kann von Kabel auf WLAN wechseln, ohne dass
            der Browser etwas davon merkt.
          </p>
          <Cards min={15}>
            <Card title="Anwendungsschicht" tag="Brief">
              Was gesagt wird: <code>HOLE startseite</code>, die Zeichen über
              ASCII als Zahlen. Hier arbeiten HTTP, HTTPS, DNS und E-Mail.
            </Card>
            <Card title="Transportschicht" tag="Seiten nummerieren">
              In welche Stücke: aufteilen, nummerieren, Fehlendes nachfordern.
              Hier arbeiten TCP und UDP.
            </Card>
            <Card title="Internetschicht" tag="Couvert">
              Wohin: Absender- und Empfänger-IP-Adresse, Weg durchs Netz. Hier
              arbeiten die Router.
            </Card>
            <Card title="Netzzugangsschicht" tag="Postsack">
              Wie physisch: Rahmen fürs lokale Netz, dann Bits — Ethernet, WLAN,
              Glasfaser.
            </Card>
          </Cards>
          <p>
            Als Bild dazu benutzen wir die ganze Lektion hindurch die Post:{" "}
            <strong>Brief → Couvert → Postsack</strong>. Beim Senden wandert die
            Nachricht von oben nach unten durch die Schichten, und jede Schicht
            klebt ihr eigenes Etikett aussen an. Beim Empfänger läuft es
            rückwärts: Jede Schicht nimmt ihr Etikett wieder weg und gibt den
            Rest nach oben.
          </p>
          <p>
            Die zweite Grafik geht deshalb <em>denselben</em> Seitenaufruf wie
            vorhin noch einmal durch — diesmal mit der Frage, auf welcher
            Schicht wir gerade sind und was in diesem Schritt zum Paket
            dazukommt oder wieder wegfällt.
          </p>
          <Visual
            caption="Derselbe Seitenaufruf — Schicht für Schicht"
            note="Klicken Sie sich durch die Schritte: links die aktuelle Schicht, rechts ihre Aufgabe und das, was dadurch zum Paket dazukommt."
            wide
          >
            <OsiLayers />
          </Visual>
          <p>
            Dieses vereinfachte Modell genügt, um jeden Schritt eines
            Seitenaufrufs einzuordnen. Das ausführliche Referenzmodell, das{" "}
            <Term def="Open Systems Interconnection — ein Referenzmodell für Netzwerke mit sieben Schichten">
              OSI-Modell
            </Term>
            , teilt dieselbe Arbeit in sieben Schichten auf. Die Idee dahinter
            ist genau dieselbe.
          </p>
          <p>
            Die nächsten Abschnitte gehen diese vier Schichten von{" "}
            <strong>unten nach oben</strong> durch — und fangen dort an, wo es
            am handfestesten ist: auf dem Kabel.
          </p>
          <Takeaway>
            Jede Schicht kümmert sich nur um ihre eigene Aufgabe. Beim Senden
            kommt auf jeder Schicht ein Etikett dazu, beim Empfangen fällt es
            wieder weg.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="A3 · Die unterste Schicht: eine Leitung für alle"
          lead="Senden heisst: Strom an, Strom aus. Und weil alle dieselbe Leitung benutzen, darf niemand sie für sich allein beanspruchen."
        >
          <p>
            Ganz unten, auf der Netzzugangsschicht, wird es sehr einfach: Ein
            Gerät schaltet den <strong>Strom auf der Leitung an und aus</strong>{" "}
            — <strong>an ist eine 1, aus ist eine 0</strong>. Damit der
            Empfänger das lesen kann, müssen beide denselben{" "}
            <strong>Takt</strong> benutzen: Der Sender schaltet im Takt um, der
            Empfänger schaut im selben Takt hin.
          </p>
          <p>
            Daraus ergibt sich das zentrale Problem dieser Schicht: Alle Geräte
            hängen an <em>derselben</em> Leitung. Es kann also immer nur{" "}
            <strong>eines</strong> aufs Mal blinken — schalten zwei
            gleichzeitig, versteht niemand mehr etwas. Und wer einmal sendet,
            hält alle anderen so lange auf.
          </p>
          <p>
            Die Grafik führt das in vier Schritten vor. Achten Sie besonders auf
            den letzten: Dort schickt ein Gerät eine grosse Datei einmal am
            Stück und einmal in Stücken — und man sieht, wie lange die anderen
            jeweils warten müssen.
          </p>
          <Visual
            caption="Eine Leitung, viele Sender"
            note="Schritt für Schritt: Sender und Empfänger stellen denselben Takt ein, ein Client schiebt seine Bits in die Leitung, drei Clients senden gleichzeitig und der Reihe nach — und zuletzt die Wartezeit der anderen, wenn einer eine grosse Datei am Stück schickt."
            wide
          >
            <SharedChannel />
          </Visual>
          <Takeaway>
            Bits sind An und Aus im gemeinsamen Takt. Die Leitung gehört allen —
            deshalb darf keine Sendung beliebig lang sein.
          </Takeaway>
        </ChapterSection>

        {/* ─────────────── Teil B ─────────────── */}

        <ChapterSection
          title="B1 · Zerlegen: die Rahmengrösse und ihre Folgen"
          lead="Weil niemand die Leitung blockieren darf, gibt es eine Obergrenze — und alles Grössere wird zerschnitten."
          band
        >
          <p>
            Der letzte Schritt der Grafik oben hat die Lösung schon gezeigt: In
            Stücken kommen die anderen zwischendurch dran. Genau das ist im
            Internet festgelegt. Ein Stück, das auf einmal über die Leitung
            geht, fasst rund <strong>1500 Bytes</strong>, also etwa 1500
            Zeichen. Der Fachbegriff dafür lautet{" "}
            <Term def="Maximum Transmission Unit — die grösste Datenmenge, die auf einmal über eine Leitung geschickt werden darf">
              MTU
            </Term>
            ; wir sagen einfach <strong>Rahmengrösse</strong>.
          </p>
          <p>
            Alles, was grösser ist, muss <strong>zerlegt</strong> werden —
            zuständig dafür ist die Schicht darüber, die{" "}
            <strong>Transportschicht</strong>. Rechnen wir das für unser
            Beispiel durch: Die Anfrage mit 15 Zeichen ist <strong>ein</strong>{" "}
            Paket. Eine einfache Webseite mit 6000 Bytes sind schon vier Pakete.
            Und ein Foto mit 3 Megabyte sind rund <strong>2000 Pakete</strong> —
            3 000 000 geteilt durch 1500.
          </p>
          <p>
            Was dabei zerschnitten wird, ist keine Liste von Sätzen, sondern ein
            durchgehender Strom von Bytes. Die Grafik zeigt diesen Strom so, wie
            ihn ein Hex-Editor zeigt, und legt die Schnittstellen darüber: Der
            Schnitt fällt mitten in ein Wort oder mitten ins Bild — das ist
            völlig in Ordnung, denn am Ziel wird alles wieder lückenlos
            aneinandergefügt.
          </p>
          <Visual
            caption="Der Inhalt einer Datei — und wo geschnitten wird"
            note="Links die Bytes wie in einem Hex-Editor (hexadezimal und als Text), eingefärbt nach Paket; rechts die Pakete, die daraus entstehen. Die Rahmengrösse ist hier verkleinert, damit es auf den Bildschirm passt."
            wide
          >
            <PacketSplit />
          </Visual>
          <p>
            Damit stellt sich sofort die nächste Frage: Wenn eine Datei in
            hunderte gleich aussehende Stücke zerfällt, die einzeln unterwegs
            sind — woher weiss der Empfänger, welches Stück wohin gehört und ob
            überhaupt alle da sind? Die Antwort steht aussen auf jedem Stück.
          </p>
          <Takeaway>
            Daten werden zerlegt, weil die Leitung eine feste maximale
            Rahmengrösse von rund 1500 Bytes hat.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="B2 · Was steht eigentlich auf einem Paket?"
          lead="Vier Angaben genügen, um ein Stück zuzustellen und am Ziel wieder einzusortieren."
        >
          <p>
            Jedes Stück aus der Grafik oben wird zu einem <strong>Paket</strong>
            : die eigentlichen Daten, und aussen herum die Etiketten der
            Schichten aus Teil A. Für uns sind vier Angaben wichtig:
          </p>
          <Cards min={15}>
            <Card title="Absender" tag="Internetschicht">
              Die IP-Adresse, an die die Antwort zurückgeschickt wird.
            </Card>
            <Card title="Empfänger" tag="Internetschicht">
              Die IP-Adresse des Ziels. Nur sie interessiert die Router
              unterwegs.
            </Card>
            <Card title="Sequenznummer" tag="Transportschicht">
              Das wievielte Stück der Sendung in diesem Paket steckt.
            </Card>
            <Card title="Daten" tag="Anwendungsschicht">
              Der Inhalt selbst — höchstens rund 1460 Bytes.
            </Card>
          </Cards>
          <p>
            Die <strong>Sequenznummer</strong> ist die Antwort auf die Frage von
            vorhin, und sie leistet zwei Dinge auf einmal:
          </p>
          <ul>
            <li>
              <strong>Sortieren:</strong> Kommen die Pakete durcheinander an,
              legt der Empfänger sie anhand der Nummer in die richtige
              Reihenfolge.
            </li>
            <li>
              <strong>Vollständigkeit prüfen:</strong> Fehlt eine Nummer, weiss
              der Empfänger genau, welches Stück fehlt, und fordert nur dieses
              eine nach.
            </li>
          </ul>
          <p>
            In der Grafik können Sie jedes Feld anklicken und nachlesen, wer es
            liest und wozu. Rechts liegt dasselbe Paket als Fläche: Ein Kästchen
            ist ein Byte. Daran sieht man gut, wie wenig Platz die Verwaltung
            kostet.
          </p>
          <Visual
            caption="Ein Paket — und wie der Platz darin aufgeteilt ist"
            note="Links die Felder: Klicken Sie eines an, darunter steht, wer es liest und wozu. Rechts dasselbe Paket als Fläche — ein Kästchen ist ein Byte, 32 Bytes pro Zeile. Die Etiketten füllen die erste Zeile und ein Stück der zweiten, alles darunter ist Inhalt."
            wide
          >
            <SimplePacket />
          </Visual>
          <p>
            Damit ist die naheliegende Sorge erledigt, der ganze Aufwand koste
            zu viel Platz: Von den rund <strong>1500 Bytes</strong> eines Pakets
            brauchen alle Etiketten zusammen nur <strong>40 Bytes</strong> —
            keine drei Prozent. Für den Inhalt bleiben{" "}
            <strong>1460 Bytes</strong>.
          </p>
          <p>
            Interessant ist jetzt die Empfängeradresse: Sie ist das einzige
            Feld, das unterwegs überhaupt gelesen wird. Wer liest sie, und wie
            findet das Paket damit seinen Weg?
          </p>
          <Takeaway>
            Absender und Empfänger bringen das Paket ans Ziel, die Sequenznummer
            bringt die Sendung wieder in Ordnung — und das alles kostet nur 40
            von 1500 Bytes.
          </Takeaway>
        </ChapterSection>

        {/* ─────────────── Teil C ─────────────── */}

        <ChapterSection
          title="C · Der Weg durchs Netz: viele Netze, viele Wege"
          lead="Kein Gerät kennt den ganzen Weg. Jeder Router kennt nur den nächsten Schritt."
          band
        >
          <p>
            Wären alle Geräte der Welt an einer einzigen Leitung, wäre nach Teil
            A klar, was passiert: Niemand käme mehr zum Senden. Deshalb besteht
            das Internet aus vielen kleinen Netzen, die über Verteilerknoten
            verbunden sind — über <strong>Router</strong>. Das Internet ist
            genau das: <strong>ein Netz aus Netzen</strong>, ohne Zentrale.
            Niemandem gehört es.
          </p>
          <p>
            Ein Router macht eine einzige, sehr einfache Sache: Er liest auf dem
            Paket nur die <strong>Empfängeradresse</strong> — das Etikett der
            Internetschicht aus dem letzten Abschnitt — und gibt das Paket an
            den nächsten Router weiter, der dem Ziel näher ist. Was in den Daten
            steht, interessiert ihn nicht. Er kennt auch nicht den ganzen Weg,
            sondern nur den nächsten Schritt.
          </p>
          <p>
            Daraus folgt etwas Wichtiges: Weil jeder Router selbst entscheidet,
            können{" "}
            <strong>
              zwei Pakete derselben Sendung verschiedene Wege nehmen
            </strong>
            . Das ist kein Fehler, sondern gewollt — fällt eine Leitung aus oder
            ist sie überlastet, geht es über eine andere weiter. Der Preis dafür
            ist die falsche Reihenfolge am Ziel. Und genau dafür haben wir die
            Sequenznummer.
          </p>
          <p>
            Senden Sie die Nachricht in der Grafik mehrmals: Die Wege werden
            jedes Mal neu gewürfelt, die Ankunftsreihenfolge ist jedes Mal eine
            andere — der sortierte Text am Ende ist immer derselbe.
          </p>
          <Visual
            caption="Vier Pakete, vier Wege — und am Ende wieder eine Nachricht"
            note="Die Nachricht wird in vier nummerierte Stücke zerlegt, die über verschiedene Router laufen. Beobachten Sie, in welcher Reihenfolge die Pakete ankommen und wie der Empfänger sie anhand der Nummern wieder sortiert."
            wide
          >
            <PacketRoutes />
          </Visual>
          <p>
            Den Weg zum ersten Router bekommen Sie von Ihrem{" "}
            <strong>Internet Service Provider</strong> (ISP). Das{" "}
            <strong>Modem</strong> bei Ihnen zu Hause ist gleichzeitig ein
            Router und die Tür zum Rest des Internets.
          </p>
          <p>
            Eine Frage bleibt dabei offen: Sortieren kann der Empfänger nur, was
            auch ankommt. Was passiert, wenn ein Router überlastet ist und ein
            Paket einfach wegwirft?
          </p>
          <Takeaway>
            Jeder Router liest nur die Empfängeradresse und reicht weiter.
            Dadurch ist das Netz ausfallsicher — und dadurch kommen Pakete
            durcheinander an.
          </Takeaway>
        </ChapterSection>

        {/* ─────────────── Teil D ─────────────── */}

        <ChapterSection
          title="D1 · TCP: zuerst anklopfen, dann alles bestätigen"
          lead="Bevor das erste Paket mit Inhalt losgeht, vergewissern sich beide Seiten, dass die andere zuhört."
        >
          <p>
            Die Transportschicht hat bisher zwei Aufgaben: zerlegen und
            nummerieren. Die offene Frage von eben gibt ihr eine dritte — dafür
            sorgen, dass am Ende <em>wirklich alles</em> angekommen ist. Das
            Protokoll, das das übernimmt, heisst <strong>TCP</strong>.
          </p>
          <p>
            TCP beginnt deshalb nicht mit Daten, sondern mit einer kurzen
            Begrüssung — dem <strong>Drei-Wege-Handschlag</strong>:
          </p>
          <Cards min={15}>
            <Card title="1. «Hörst du mich?»" tag="SYN">
              Ihr Gerät meldet sich beim Server und schlägt vor, eine Verbindung
              zu eröffnen.
            </Card>
            <Card title="2. «Ja — hörst du mich?»" tag="SYN-ACK">
              Der Server bestätigt und fragt seinerseits zurück.
            </Card>
            <Card title="3. «Ja.»" tag="ACK">
              Ihr Gerät bestätigt. Erst jetzt beginnt der eigentliche
              Datenaustausch.
            </Card>
          </Cards>
          <p>
            Danach gilt für jedes einzelne Datenpaket dieselbe Regel: Der
            Empfänger schickt für alles, was angekommen ist, eine Bestätigung
            zurück — ein <strong>ACK</strong>. Nur deshalb weiss der Sender
            überhaupt, ob seine Pakete angekommen sind.
          </p>
          <Visual
            caption="Verbindungsaufbau und Bestätigungen"
            note="Zuerst der Drei-Wege-Handschlag, danach drei Datenpakete — und für jedes empfangene Paket eine Bestätigung zurück. SYN, ACK und seq sind die Fachbegriffe für «Anfrage», «Bestätigung» und «Nummer»."
            wide
          >
            <TcpConnection />
          </Visual>
          <p>
            In dieser Grafik kommt alles brav an. Im echten Netz aus Teil C ist
            das nicht garantiert — und jetzt zeigt sich, wozu die Bestätigungen
            wirklich gut sind.
          </p>
          <Takeaway>
            TCP baut mit drei Nachrichten eine Verbindung auf und lässt sich
            danach jedes Paket bestätigen.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="D2 · Was passiert, wenn ein Paket verloren geht?"
          lead="Eine ausbleibende Bestätigung ist das einzige Signal, das der Sender hat — und es genügt."
          band
        >
          <p>
            Für jedes verschickte Paket startet der Sender eine kleine Uhr.
            Kommt das ACK rechtzeitig zurück, ist die Sache erledigt. Kommt es
            nicht, läuft die <strong>Wartezeit</strong> ab, und der Sender
            schickt <strong>genau dieses eine Paket</strong> noch einmal — nicht
            die ganze Datei. Der Sender weiss dabei nie, ob das Paket oder nur
            die Bestätigung verloren ging. Für ihn macht das auch keinen
            Unterschied.
          </p>
          <p>
            Die Grafik führt die ganze Übertragung durch: Handschlag, acht
            Pakete über verschiedene Wege, Ankunft in falscher Reihenfolge — und
            mittendrin verwirft ein überlasteter Router das dritte Paket. Achten
            Sie auf die Uhr beim Sender.
          </p>
          <Visual
            caption="Ein Paket geht verloren — und kommt noch einmal"
            note="Zuerst der Handschlag, danach gehen acht Pakete über verschiedene Wege los. Paket 3 wird von einem überlasteten Router verworfen, das ACK bleibt aus, die Wartezeit läuft ab — und nur dieses eine Paket wird nochmals geschickt."
            wide
          >
            <PacketLoss />
          </Visual>
          <p>
            Das ist die Stärke von TCP — und gleichzeitig sein Preis:
            Handschlag, Bestätigungen und Wartezeiten kosten Zeit. Für eine
            Webseite ist das richtig investiert. Bei einem Videotelefonat ist es
            genau umgekehrt: Ein Bild, das eine Sekunde zu spät nachgeliefert
            wird, nützt niemandem mehr.
          </p>
          <Takeaway>
            Bleibt ein ACK aus, läuft die Wartezeit ab und nur das fehlende
            Paket wird wiederholt. Vollständigkeit kostet Zeit.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="D3 · UDP: fire and forget"
          lead="Manchmal ist ein Loch im Datenstrom das kleinere Übel als eine Verzögerung."
        >
          <p>
            Für diesen zweiten Fall gibt es <strong>UDP</strong>. UDP benutzt
            dieselben Netze und dieselben Router, verzichtet aber auf alles, was
            Zeit kostet: kein Handschlag, keine Bestätigungen, keine Uhr, keine
            Kopie beim Sender. Es schickt die Pakete los und vergisst sie
            sofort.
          </p>
          <p>
            In der Grafik läuft derselbe Netzplan wie eben, nur mit einem
            ununterbrochenen Strom von Paketen. Vergleichen Sie die beiden
            Grafiken: Hier fehlt jede Rückrichtung — verlorene Pakete
            hinterlassen eine Lücke, die niemand bemerkt und niemand
            nachfordert.
          </p>
          <Visual
            caption="UDP: Fire and Forget"
            note="Ein Datenstrom aus sehr vielen Paketen — ohne Handschlag, ohne Bestätigungen. Der Sender schickt los und behält keine Kopie. Verlorene Pakete hinterlassen eine Lücke, die niemand nachfordert."
            wide
          >
            <UdpStream />
          </Visual>
          <Cards min={18}>
            <Card title="TCP" tag="zuverlässig">
              Verbindungsaufbau, Nummerierung, fehlende Pakete werden
              nachgefordert. Alles kommt an, dafür dauert es etwas länger.
              <br />
              <em>Webseiten, E-Mail, Dateien herunterladen.</em>
            </Card>
            <Card title="UDP" tag="schnell">
              Kein Verbindungsaufbau, keine Garantie. Verlorene Pakete sind
              einfach weg — dafür ohne Wartezeit.
              <br />
              <em>Videotelefonie, Online-Spiele, Livestream.</em>
            </Card>
          </Cards>
          <p>
            Unser Seitenaufruf gehört klar in die linke Spalte. Damit ist der
            Unterbau komplett — fehlt nur noch das, was ganz oben steht: die
            echte Anfrage.
          </p>
          <Takeaway>
            TCP garantiert Vollständigkeit, UDP garantiert Tempo. Man wählt das
            Protokoll nach dem, was wehtut: Löcher oder Verzögerung.
          </Takeaway>
        </ChapterSection>

        {/* ─────────────── Teil E ─────────────── */}

        <ChapterSection
          title="E1 · HTTP: die echte Anfrage"
          lead="Jetzt ersetzen wir «HOLE startseite» durch das, was Ihr Browser wirklich schickt."
          band
        >
          <p>
            Die ganze Lektion über haben wir <code>HOLE startseite</code>{" "}
            benutzt. Das echte Protokoll heisst <strong>HTTP</strong> —
            HyperText Transfer Protocol — und sitzt zuoberst, auf der{" "}
            <strong>Anwendungsschicht</strong>. Es sieht so aus:
          </p>
          <pre>
            <code>
              {`GET /startseite HTTP/1.1
Host: schule.ch
Accept: text/html`}
            </code>
          </pre>
          <p>Und die Antwort des Servers:</p>
          <pre>
            <code>
              {`HTTP/1.1 200 OK
Content-Type: text/html

<h1>Willkommen!</h1>`}
            </code>
          </pre>
          <p>
            Die erste Zeile der Anfrage sagt, <em>was</em> geholt werden soll.
            Die erste Zeile der Antwort enthält den <strong>Statuscode</strong>:{" "}
            <code>200 OK</code> heisst «hier ist die Seite», <code>404</code>{" "}
            heisst «diese Seite kenne ich nicht», <code>500</code> heisst «bei
            mir ist etwas kaputtgegangen».
          </p>
          <p>
            Entscheidend ist eine einzige Beobachtung, und sie ist der Übergang
            zu den nächsten Lektionen: <strong>HTTP ist reiner Text</strong>. Es
            gibt nichts Verschlüsseltes daran. Wer unterwegs ein Paket mitliest
            — ein Router, der ISP, jemand im selben WLAN —, liest Ihre Anfrage
            genau so, wie sie oben steht. Inklusive dem, was Sie in ein Formular
            getippt haben.
          </p>
          <Takeaway>
            Ein Seitenaufruf ist eine Textnachricht mit einer Antwort, die einen
            Statuscode trägt — und jeder auf dem Weg kann diesen Text lesen.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="E2 · Von der HTTP-Anfrage zum Paket auf der Leitung"
          lead="Zum Schluss alles zusammen: Wir nehmen genau diese drei Zeilen Text und verpacken sie Schicht für Schicht, bis sie als Bits losgeschickt werden können."
        >
          <p>
            Alle Teile liegen jetzt auf dem Tisch — Schichten, Bits, Zerlegen,
            Paketfelder, Router, TCP. Was fehlt, ist der Zusammenbau. Die
            Anfrage von oben ist bloss Text; eine Leitung kann mit Text nichts
            anfangen. Zwischen beidem liegen vier Arbeitsschritte, und jeder
            davon gehört zu einer der vier Schichten aus Teil A:
          </p>
          <ol>
            <li>
              <strong>Anwendungsschicht:</strong> Der Browser schreibt die
              HTTP-Anfrage als Text und wandelt jedes Zeichen über ASCII in ein{" "}
              <strong>Byte</strong> um.
            </li>
            <li>
              <strong>Transportschicht:</strong> TCP klebt sein Etikett davor —
              vor allem die <strong>Nummer</strong> des Stücks. Das Ergebnis
              heisst <strong>Segment</strong>. Wäre die Anfrage grösser als 1500
              Bytes, entstünden hier mehrere davon.
            </li>
            <li>
              <strong>Internetschicht:</strong> IP klebt das Adressetikett
              darum: <strong>Absender</strong> und <strong>Empfänger</strong>.
              Das Ergebnis heisst <strong>Paket</strong> und ist jetzt
              zustellbar.
            </li>
            <li>
              <strong>Netzzugangsschicht:</strong> Zuletzt kommt der{" "}
              <strong>Rahmen</strong> darum: vorne steht, an welches Gerät es
              als Nächstes geht — hier zu Hause an den Router —, hinten eine
              Prüfsumme. Erst dieser Rahmen geht als Folge von Bits über das
              Kabel.
            </li>
          </ol>
          <p>
            Wichtig dabei: Die inneren Schichten werden nie verändert. Jede
            Schicht legt nur etwas <em>darum herum</em> — wie ein Brief, der in
            ein Couvert und dann in einen Postsack kommt. Deshalb kann der
            Router unterwegs den Rahmen wegwerfen und einen neuen anlegen, ohne
            dass HTTP oder TCP etwas davon merken.
          </p>
          <p>
            Das äusserste Etikett, der Rahmen, ist in der Grafik{" "}
            <strong>gestrichelt</strong> gezeichnet. Das hat einen Grund: Es
            gilt immer nur bis zum nächsten Gerät. Der letzte Schritt der Grafik
            zeigt genau das — wer unterwegs wie tief ins Paket schaut.
          </p>
          <Visual
            caption="Dieselbe Anfrage — von drei Zeilen Text bis zu den Bits"
            note="Klicken Sie sich durch die sieben Schritte. Links wächst das Paket von innen nach aussen, rechts steht, welche Schicht gerade was dazuschreibt und wie viele Bytes das kostet. Der letzte Schritt zeigt, wer unterwegs wie tief auspackt."
            wide
          >
            <HttpToWire />
          </Visual>
          <p>
            Am Ende liegen 118 Bytes auf der Leitung, also 944 Bits. Davon sind
            60 Bytes die eigentliche Anfrage und 58 Bytes Verwaltung — bei einer
            so kurzen Nachricht ist das fast die Hälfte. Bei einem vollen Paket
            mit 1500 Bytes fallen genau dieselben 58 Bytes an; dann sind es noch
            knapp vier Prozent. Das ist der Grund, warum man grosse Dateien
            nicht in winzigen Paketen verschickt.
          </p>
          <p>
            Beim Server läuft derselbe Ablauf rückwärts: Die Netzzugangsschicht
            nimmt den Rahmen weg, die Internetschicht das Adressetikett, die
            Transportschicht die Nummer — und oben kommt genau der Text heraus,
            den der Browser geschrieben hat. Erst dann liest der Server&nbsp;
            <code>GET /startseite</code> und schickt die Seite zurück: als
            HTTP-Antwort, die denselben Weg noch einmal nimmt.
          </p>
          <p>
            Wie ein Rahmen im lokalen Netz genau adressiert wird, wie eine
            IP-Adresse aufgebaut ist und woher Ihr Gerät die Adresse von{" "}
            <code>schule.ch</code> überhaupt kennt, schauen wir uns in der
            nächsten Lektion an.
          </p>
          <Takeaway>
            Verschickt wird nie «eine Anfrage», sondern ein Rahmen, in dem ein
            Paket steckt, in dem ein Segment steckt, in dem der Text steckt.
            Jede Schicht packt beim Senden ein; unterwegs öffnet jeder Router
            nur das äusserste Etikett, und erst der Empfänger packt alles wieder
            aus.
          </Takeaway>
        </ChapterSection>

        <ChapterSection
          title="Zusammenfassung"
          lead="Das Wichtigste aus dieser Lektion."
          band
        >
          <ul>
            <li>
              <strong>Teil A:</strong> Ein Klick ist eine Anfrage und eine
              Antwort. Jedes Zeichen bekommt über ASCII eine Nummer, jede Nummer
              wird zu 8 Bits.
            </li>
            <li>
              <strong>Teil A:</strong> Die Arbeit ist in vier Schichten
              aufgeteilt: Anwendung, Transport, Internet, Netzzugang. Beim
              Senden klebt jede Schicht ihr Etikett an, beim Empfangen nimmt
              dieselbe Schicht es wieder weg.
            </li>
            <li>
              <strong>Teil A:</strong> Auf der Leitung ist ein Bit schlicht
              Strom an oder aus, im gemeinsamen Takt. Alle Geräte teilen sich
              die Leitung — es kann immer nur eines aufs Mal senden.
            </li>
            <li>
              <strong>Teil B:</strong> Eine Leitung nimmt pro Rahmen nur rund
              1500 Bytes an. Grössere Daten werden deshalb zerlegt und
              nummeriert.
            </li>
            <li>
              <strong>Teil B:</strong> Auf einem Paket stehen Absender,
              Empfänger, Sequenznummer und die Daten — die Etiketten kosten nur
              40 von 1500 Bytes.
            </li>
            <li>
              <strong>Teil C:</strong> Jeder Router liest nur die
              Empfängeradresse und reicht weiter. Pakete können verschiedene
              Wege nehmen und werden am Ziel anhand der Nummern sortiert.
            </li>
            <li>
              <strong>Teil D:</strong> TCP baut mit drei Nachrichten eine
              Verbindung auf, lässt jedes Paket bestätigen und schickt fehlende
              nach. UDP verzichtet darauf und ist dafür schneller.
            </li>
            <li>
              <strong>Teil E:</strong> Die echte Anfrage heisst HTTP und besteht
              aus Klartext; die Antwort trägt einen Statuscode wie{" "}
              <code>200 OK</code>.
            </li>
            <li>
              <strong>Teil E:</strong> Beim Senden wird die Anfrage von innen
              nach aussen verpackt: Text → Bytes → TCP-Segment → IP-Paket →
              Ethernet-Rahmen → Bits. Beim Empfänger wird in umgekehrter
              Reihenfolge wieder ausgepackt.
            </li>
          </ul>
          <Takeaway>
            Ein Seitenaufruf ist damit von unten bis oben erklärt. Offen bleibt:
            Woher kennt mein Gerät die Adresse des Servers, und wer liest
            unterwegs mit? Das ist die nächste Lektion.
          </Takeaway>
        </ChapterSection>
      </Chapter>
    </>
  );
}
