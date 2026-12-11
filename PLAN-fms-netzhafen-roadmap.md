# FMS — Netzhafen: Roadmap der sechs Lektionen

Stand: Ideensammlung, strukturiert. Ergänzt
`PLAN-fms-internet-sicherheit-6-lektionen.md` (Aufbau der Seiten) um den
**inhaltlichen Erzählbogen** und die noch offenen Bauteile.

Leitidee über alle Lektionen hinweg: **Ein Thema, immer tiefer.** Wir starten
mit einem Seitenaufruf (`HOLE startseite`) und fragen in jeder Lektion neu:
*Wer sieht was von diesem Paket, und wer kann was daran verändern?*

Roter Faden als Frage pro Lektion:

| # | Seite | Leitfrage |
|---|---|---|
| 1 | `/fms/internet` | Wie kommt eine fremde Seite auf meinen Bildschirm? |
| 2 | `/fms/wegfindung` (neu) | Wie findet das Paket seinen Weg — und wer liest unterwegs mit? |
| 3 | `/fms/https` + `/fms/vpn` | Wie wird daraus eine private Verbindung? |
| 4 | `/fms/verschluesselung` | Wie verschlüsselt man überhaupt etwas? |
| 5 | `/fms/schluesselaustausch` | Wie einigt man sich auf einen Schlüssel, ohne ihn zu verraten? |
| 6 | `/fms/passwoerter` | Wie beweise ich, dass ich ich bin? |

---

## Lektion 1 — Das Internet (`/fms/internet`)

**Status:** Teil A fertig (RequestJourney + Schichtenmodell). Teil B bis D neu.

Die Lektion hat nach dem Ausbau vier Teile, die logisch auseinander
hervorgehen. Jeder Teil beantwortet eine Frage, die der vorige aufgeworfen hat.

### A. Der Seitenaufruf und das Schichtenmodell ✅ gebaut

- `RequestJourney` — neun Schritte vom Klick bis zur dargestellten Seite,
  mit Schicht-Etikett in jedem Schritt.
- `OsiLayers` — derselbe Aufruf, Schicht für Schicht (Anwendung · Transport ·
  Internet · Netzzugang), Enkapsulierung beim Sender, Auspacken beim Empfänger.
- OSI mit sieben Schichten nur als Nebensatz.

**Offene Frage, die zu Teil B führt:** In unserem Beispiel passt alles in *ein*
Paket. Warum ist das in Wirklichkeit fast nie so?

### B. Warum mehrere Pakete? (neu)

Argumentationskette, die unbedingt in dieser Reihenfolge stehen soll:

1. Auf einer Leitung wollen **viele gleichzeitig** senden.
2. Dürfte jede Nachricht beliebig lang sein, blockiert eine einzige grosse
   Datei die Leitung für alle anderen.
3. Deshalb gibt es eine **feste maximale Paketgrösse** (rund 1500 Bytes).
   Begriff «Rahmengrösse»; MTU höchstens als Randnotiz.
4. Folge: Grössere Daten müssen **zerlegt** werden. Zuständig dafür ist die
   **Transportschicht** — also TCP.

Didaktischer Anker: Rückbezug auf Teil A — unsere 15 Zeichen sind ein Paket,
ein Foto von 3 MB sind rund 2000.

**Neue Komponente `PacketSplit`** (Skizze siehe `PLAN-fms-l1-osi-und-pakete.md`,
Abschnitt 5): Dateigrösse wählen → Anzahl Pakete rechnet sich live aus; senden;
Ankunftsreihenfolge vs. sortierte Reihenfolge.

### C. TCP — die Transportschicht (neu)

Bewusst **nicht** in die Tiefe. Nur diese vier Punkte, in dieser Reihenfolge:

1. **Verbindungsaufbau: der Drei-Wege-Handshake.** SYN → SYN-ACK → ACK.
   Analogie: «Hörst du mich?» — «Ja, hörst du mich?» — «Ja.»
   Vorhandene Komponente: `TcpHandshake` (prüfen, ob FMS-tauglich oder zu
   detailliert).
2. **Aufbau eines Pakets — abstrakt.** Nur diese Felder zeigen:
   `Absender · Empfänger · Sequenznummer · Gesamtzahl / Gesamtgrösse · Daten`.
   Keine echten Bitfelder, keine Flags, keine Fenstergrössen.
   Vorhandene Komponenten prüfen: `PacketDiagram`, `HttpPacket`.
3. **Sequenznummern.** Wozu sie da sind: sortieren und Vollständigkeit prüfen.
   Fehlt ein Paket, wird genau dieses nachgefordert.
4. **UDP als Alternative — ganz kurz.** Kein Handshake, keine Garantie, dass
   alle Pakete ankommen; dafür schneller. Beispiele: Videotelefonie, Spiele,
   Livestream. Ein kleines Vergleichs-Kärtchen TCP ↔ UDP genügt.

**Abgrenzung:** keine Ports im Detail, keine Flusskontrolle, keine Timeouts.

### D. Der Weg durchs Netz + HTTP (neu)

1. **Verschiedene Wege.** Die Pakete einer Anfrage können unterschiedliche
   Routen nehmen und in falscher Reihenfolge ankommen — die Sequenznummer
   repariert das. Am Ziel wird zusammengesetzt, bis es vollständig ist.
2. **Router — kurz.** Jeder Router liest nur die Zieladresse (Internetschicht)
   und reicht weiter. Keine Routingtabellen, kein BGP — das kommt in Lektion 2.
   Vorhandene Komponenten: `NetworkDiagram`, `PacketAnimation`.
3. **HTTP auf der Anwendungsschicht.** Jetzt wird unser erfundenes
   `HOLE startseite` durch das echte Protokoll ersetzt:
   `GET /startseite HTTP/1.1` plus Header, Antwort mit Statuscode
   (`200 OK`, `404`). Zeigen, dass HTTP *reiner Text* ist — das ist die
   Vorbereitung auf «alles ist mitlesbar» in Lektion 3.
   Vorhandene Komponenten: `HttpDiagram`, `HttpPacket`.

Mit Teil D ist der erste grosse Block abgeschlossen: ein Seitenaufruf ist von
oben bis unten erklärt.

**Zu klären:** Wird Lektion 1 damit zu lang? Variante: Teile A+B bleiben
Lektion 1, Teile C+D werden eine eigene Lektion «Pakete und Protokolle». Die
Nummerierung der Folgelektionen verschiebt sich dann.

---

## Lektion 2 — Wegfindung: Routing, NAT und DNS

**Status:** neu zu bauen. Teile stecken heute in Lektion 1 und in
`src/components/gym/` (`NatDiagram`, `DnsResolver`).

1. **DNS.** Wie wird aus `schule.ch` die IP-Adresse `93.184.216.34`?
   Auflösung in Stufen (Resolver → Root → TLD → autoritativ), Cache.
   Wichtig für später: Die DNS-Anfrage selbst ist meist unverschlüsselt — der
   Provider sieht also, *welche* Seiten besucht werden.
2. **Routing etwas genauer.** Was steht in einer Routingtabelle? Warum kennt
   kein Router den ganzen Weg, sondern nur den nächsten Schritt?
   Ausfall einer Leitung → anderer Weg.
3. **NAT.** Private vs. öffentliche IP-Adresse, eine Adresse für den ganzen
   Haushalt, der Router merkt sich die Zuordnung. `NatDiagram`.

**Durchgehendes Element dieser Lektion:** eine Tabelle/Visualisierung
«**Wer liest was?**» — für jede Station (eigener Router, ISP, Router im
Internet, Server) markieren, welche Teile des Pakets sie sehen:
Ziel-IP, Absender-IP, Port, DNS-Name, HTTP-Inhalt.
Diese Tabelle wird in Lektion 3 wieder aufgegriffen und mit HTTPS/VPN
nebeneinandergestellt. Das ist das Scharnier zwischen Technik und Sicherheit.

---

## Lektion 3 — HTTPS und VPN

**Status:** `/fms/https` und `/fms/vpn` existieren; neu zusammenführen und um
Geoblocking ergänzen.

1. **Das Problem.** HTTP ist Klartext (Rückbezug auf Lektion 1 Teil D und auf
   die «Wer liest was?»-Tabelle aus Lektion 2). Öffentliches WLAN als Szenario.
2. **HTTPS.** Was verschlüsselt wird und was nicht: Inhalt ja, Zieladresse
   nein. Vorhängeschloss, Zertifikat — hier nur als Versprechen «du redest
   wirklich mit schule.ch», die Mathematik kommt in Lektion 5.
3. **VPN.** Tunnel zum VPN-Server, danach ganz normales Internet. Wer sieht
   jetzt was: ISP sieht nur «Verbindung zum VPN-Anbieter». `VpnTunnel`.
4. **Geoblocking als Beispiel.** Warum ein Dienst anhand der IP-Adresse das
   Land erkennt; warum ein VPN das aushebelt; dass damit nicht alles anonym
   ist (Login, Cookies, Zahlung).
5. **VPN ≠ Anonymität.** Der VPN-Anbieter sieht, was vorher der ISP sah —
   Vertrauen wird nur verschoben. Mythen aufräumen.

Abschluss: dieselbe «Wer liest was?»-Tabelle in drei Spalten —
HTTP, HTTPS, HTTPS + VPN.

---

## Lektion 4 — Verschlüsselung von Hand

**Status:** `/fms/verschluesselung` existiert, wird neu zugeschnitten.

Aufbau als Steigerung, jedes Verfahren bricht am Problem, das das nächste löst:

1. **Caesar.** Verschieben um n. Schlüsselraum 25 → in Sekunden geknackt.
   `CaesarIntro`.
2. **Monoalphabetische Ersetzung.** Riesiger Schlüsselraum — trotzdem knackbar
   über **Häufigkeitsanalyse**. Wichtige Erkenntnis: Grosser Schlüsselraum
   allein genügt nicht.
3. **Vigenère.** Schlüsselwort, Muster verschwindet teilweise; knackbar, weil
   sich das Schlüsselwort wiederholt. `VigenereViz`, `VigenereSteps`.
4. **XOR.** Verschlüsseln und Entschlüsseln mit derselben Operation.
   `XorViz`, `XorSteps`.
5. **One-Time-Pad.** Schlüssel so lang wie die Nachricht, zufällig, nur einmal
   verwendet → beweisbar unknackbar. Und warum man es trotzdem kaum benutzt:
   Der Schlüssel muss vorher sicher übergeben werden, und er ist so lang wie
   die Nachricht selbst.

**Das OTP wirft genau die Frage auf, mit der Lektion 5 startet:** Wie
bekommen beide Seiten denselben Schlüssel?

---

## Lektion 5 — AES und Diffie-Hellman

**Status:** `/fms/schluesselaustausch` existiert; AES-Teil aus Lektion 4
hierher verschieben.

1. **AES als praktischer Nachfolger.** Symmetrisch, Blöcke, mehrere Runden mit
   Ersetzen/Verschieben/Mischen. Nur das Prinzip, keine S-Boxen im Detail.
   `AesViz`, `AesSlide`. Schlüsselraum 2^128 greifbar machen (Rechenbeispiel).
2. **Das Schlüsselproblem.** Symmetrisch heisst: beide brauchen denselben
   Schlüssel — über genau die Leitung, die unsicher ist.
3. **Diffie-Hellman.**
   - Farben-Analogie zuerst (`DhColorAnalogy`).
   - Dann Modulo-Rechnen als Einwegfunktion (`ModExpSlide`,
     `DiscreteLogSlide`).
   - Dann die Schritte mit Zahlen (`DhSteps`, `DhSlide`).
4. **Man-in-the-Middle** und daraus folgend **Zertifikate** —
   damit schliesst sich der Kreis zu Lektion 3 (Vorhängeschloss).
   `SignatureDiagram`, `TlsHandshake`.

---

## Lektion 6 — Logins und Passwörter

**Status:** `/fms/passwoerter` existiert.

1. **Wie speichert ein Dienst Passwörter?** Falsch: im Klartext. Richtig: als
   **Hash**. Eigenschaften einer Hashfunktion: einwegig, gleiche Eingabe →
   gleiche Ausgabe, kleine Änderung → völlig anderer Hash.
2. **Login-Ablauf.** Eingabe hashen, mit gespeichertem Hash vergleichen — der
   Dienst kennt das Passwort gar nicht.
3. **Angriffe, als Steigerung:**
   - Brute-Force: Länge und Zeichenvorrat ausrechnen lassen.
   - Wörterbuch- und Listenangriffe (geleakte Passwörter).
   - Rainbow-Tables: vorberechnete Hashes.
4. **Gegenmassnahmen:** Salt (killt Rainbow-Tables), langsame Hashfunktionen
   (bcrypt/argon2) — nur dem Namen nach.
5. **Der Mensch als Schwachstelle:** Phishing, Wiederverwendung, 2FA,
   Passwort-Manager. Praxisteil: eigenes Passwortkonzept.

---

## Querliegende Bauteile (lektionsübergreifend)

| Bauteil | Zweck | Status |
|---|---|---|
| `StageFrame` | gemeinsamer Bühnenrahmen (Skalierung, Vollbild, Pfeiltasten) für alle interaktiven Elemente | geplant, siehe `PLAN-fms-l1-osi-und-pakete.md` Abschnitt 6 |
| `PacketSplit` | Zerlegen an der Rahmengrösse, Sortieren, Verlust | zu bauen (L1 B) |
| TCP-Paketaufbau (abstrakt) | Absender, Empfänger, Seq-Nr., Gesamtgrösse | zu bauen oder `PacketDiagram` anpassen (L1 C) |
| TCP ↔ UDP-Vergleich | Kärtchen | zu bauen (L1 C) |
| «Wer liest was?» | Tabelle Station × Paketteil | zu bauen (L2), Wiederverwendung in L3 |

## Durchgehende didaktische Regeln

- **Ein Beispiel durch die ganze Lektion 1–3:** der Aufruf von `schule.ch`.
- **Immer zuerst das Problem, dann die Lösung.** Jedes neue Konzept wird
  dadurch eingeführt, dass das vorherige an einer Stelle versagt.
- **Analogie Brief → Couvert → Postsack** konsequent weiterverwenden.
- **Abstraktion vor Vollständigkeit:** Header als Etiketten, nicht als
  Bitfelder. Felder, die nicht erklärt werden, werden auch nicht gezeigt.
- Jede Lektion endet mit einer Zusammenfassung und einem Quiz.
