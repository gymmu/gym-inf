import {
  Abgabe,
  Aufgabe,
  Blattkopf,
  Box,
  Teil,
} from "@components/Aufgabenblatt/Aufgabenblatt";
import CodeBlock from "@components/CodeBlock";
import Section from "@components/Section";

const REPO_URL = "https://github.com/gymmu/ziffernerkennung";

export default function KIAufgabenZiffernerkennungCode() {
  return (
    <>
      <Section>
        <Blattkopf
          kicker="Woche 12 · Code"
          titel="Miniprojekt: Handgeschriebene Ziffern erkennen"
          meta={[
            { label: "Repo", value: "gymmu/ziffernerkennung" },
            { label: "Werkzeuge", value: "Node.js, TensorFlow.js" },
            { label: "Umfang", value: "zwei Lektionen" },
          ]}
        >
          <p>
            Sie trainieren ein neuronales Netz auf <strong>MNIST</strong>, dem
            Standard-Datensatz der Ziffernerkennung: 70 000 handgeschriebene
            Ziffern als Bilder zu 28 x 28 Pixeln. Drei Modelle stehen zum
            Vergleich — die reine <strong>Softmax-Regression</strong>, ein{" "}
            <strong>Netz mit verborgener Schicht</strong> und ein kleines{" "}
            <strong>Faltungsnetz</strong>. Sie messen, wie gut sie lesen, und
            vor allem: <em>wo</em> und <em>warum</em> sie sich irren. Zum
            Schluss lassen Sie Ihr Netz auf einer Zeichenfläche im Browser{" "}
            <strong>Ihre eigene Handschrift</strong> lesen.
          </p>
          <p>
            <strong>Voraussetzung:</strong> die Theorie zu Perzeptron,
            Loss-Funktion und Backpropagation. Programmiert wird in JavaScript,
            gerechnet mit TensorFlow.js.
          </p>
        </Blattkopf>
      </Section>

      {/* ══════════════════════════════════════════════════════
          REPO
          ══════════════════════════════════════════════════════ */}
      <Section>
        <Teil nummer="Start" titel="Das Repository">
          Die gesamte Aufgabenstellung — alle achtzehn Aufgaben, die Tabellen
          und die Abgabe — steht im README des Repositories. Dieses Blatt ist
          nur der Einstieg.
        </Teil>

        <Aufgabe nummer={0} titel="Klonen und zum Laufen bringen">
          <CodeBlock lang="bash">
            {`git clone ${REPO_URL}.git
cd ziffernerkennung
npm install
node index.js            # zeigt alle Befehle
node index.js download   # laedt MNIST nach data/ (ca. 55 MB)
node index.js explore    # erster Blick in die Daten`}
          </CodeBlock>
          <p>
            Läuft <code>node index.js explore</code> und sehen Sie eine Ziffer
            als ASCII-Bild im Terminal, sind Sie startklar.
          </p>
        </Aufgabe>

        <Box art="tipp" titel="Die Aufgabenstellung">
          <p>
            Arbeiten Sie ab jetzt im README des Repos:{" "}
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
              github.com/gymmu/ziffernerkennung
            </a>
            . Dort finden Sie die Aufgaben 1 bis 18, die Befehlsübersicht und
            die Hinweise zu den Stellen im Code, die Sie ergänzen müssen (
            <code>src/models.js</code>).
          </p>
        </Box>
      </Section>

      {/* ══════════════════════════════════════════════════════
          ÜBERBLICK
          ══════════════════════════════════════════════════════ */}
      <Section>
        <Teil nummer="Überblick" titel="Die sechs Teile des Projekts">
          Damit Sie wissen, worauf es hinausläuft — die Details stehen im
          README.
        </Teil>
        <ol>
          <li>
            <strong>Die Daten kennenlernen.</strong> Verteilung der zehn
            Ziffern, Beispielbilder, Durchschnittsbilder — und die Grundlinie:
            Wie gut ist ein Programm, das immer dieselbe Ziffer rät?
          </li>
          <li>
            <strong>Das lineare Modell.</strong> Zehn Neuronen, 7850 Parameter,
            Softmax. Vollständig vorgegeben — Sie lesen die Trainingsausgabe und
            die Konfusionsmatrix.
          </li>
          <li>
            <strong>Netz mit verborgener Schicht.</strong> Sie bauen es selbst
            und untersuchen Neuronenzahl, Lernrate und Überanpassung.
          </li>
          <li>
            <strong>Faltungsnetz.</strong> Sie vervollständigen ein kleines CNN
            und vergleichen alle drei Modelle in einer Tabelle.
          </li>
          <li>
            <strong>Ihre eigene Handschrift.</strong> Mit{" "}
            <code>node index.js serve</code> starten Sie eine Zeichenfläche im
            Browser. Sie malen eine Ziffer, Ihr Netz liest mit — und Sie
            untersuchen, warum die eigene Schrift schwerer ist als MNIST.
          </li>
          <li>
            <strong>Eigene Erweiterung.</strong> Eine von vier Varianten, zum
            Beispiel: Was passiert, wenn man die Ziffern um drei Pixel
            verschiebt?
          </li>
        </ol>

        <Box art="achtung" titel="Rechenzeit">
          <p>
            Falls <code>npm install</code> das Paket{" "}
            <code>@tensorflow/tfjs-node</code> nicht bauen kann, läuft alles
            trotzdem — nur langsamer. Mit der Option <code>--limit=5000</code>{" "}
            trainieren Sie auf einem Teil der Daten und bleiben in der Lektion
            handlungsfähig.
          </p>
        </Box>
      </Section>

      {/* ══════════════════════════════════════════════════════
          ABGABE
          ══════════════════════════════════════════════════════ */}
      <Section>
        <Abgabe>
          <p>
            Ein Dokument mit den nummerierten Antworten zu den Aufgaben 1–18,
            den beiden Vergleichstabellen, Ihrem ergänzten Code aus{" "}
            <code>src/models.js</code> und einem Schlussabschnitt von etwa zehn
            Zeilen zur Frage:{" "}
            <em>
              Was kann ein solches Netz, und was kann es ausdrücklich nicht?
            </em>
          </p>
          <p>
            Die genaue Liste steht am Ende des{" "}
            <a href={REPO_URL} target="_blank" rel="noopener noreferrer">
              README
            </a>
            .
          </p>
        </Abgabe>
      </Section>
    </>
  );
}
