# FMS — Internet, Sicherheit und Verschlüsselung in 6 Lektionen

> Dieses Dokument beschreibt den **Seitenaufbau** (was bereits gebaut ist).
> Der inhaltliche Erzählbogen und die offenen Bauteile stehen in
> `PLAN-fms-netzhafen-roadmap.md`.

Welt **Netzhafen** (`src/data/binaria.js`). Inhaltliche Grundlage: das
bestehende FMS-Material plus Visualisierungen aus dem Gym-Material
(`src/components/gym/*`).

Alle sechs Kapitel sind gleich aufgebaut:

```
ChapterHero (Video oben + Kicker «Netzhafen · Lektion n · …», Titel, Lead, Stichworte)
LearningGoals
Chapter
  ChapterSection …   ← Theorieteil mit Visual / Cards / DataTable / Takeaway
  ChapterSection "Zusammenfassung"
```

## Die sechs Lektionen

| # | Seite | Titel | Inhalt |
|---|---|---|---|
| 1 | `/fms/internet` | Das Internet | Reise einer Anfrage, Schichtenmodell (4 Schichten), Netz der Netze, Router, ISP & Modem, NAT, IP-Adressen, Übertragung in Paketen |
| 2 | `/fms/https` | HTTP und HTTPS | Request/Response, «alles ist öffentlich», HTTP vs. HTTPS, Vorhängeschloss, öffentliche WLANs |
| 3 | `/fms/vpn` | VPN | Tunnel, wer sieht was, Einsatzzwecke, VPN vs. HTTPS, Vor-/Nachteile, Anbieterwahl, Mythen |
| 4 | `/fms/verschluesselung` | Verschlüsselung | Caesar, Vigenère, Schlüsselraum, Brute-Force, XOR, AES |
| 5 | `/fms/schluesselaustausch` | Schlüsselaustausch | Problem, Farben-Analogie, Modulo, Diffie-Hellman, Man-in-the-Middle, Zertifikate |
| 6 | `/fms/passwoerter` | Passwörter | Speicherung, Hashing, Brute-Force, Rainbow-Tables, Salt, Phishing, Passwort-Manager |

Zusatzmaterial (nicht als Lektion gezählt): `/fms/internet-karte`,
`/fms/internet-story` sowie die Quizze.

## Was neu gemacht wurde

1. `/fms/internet` und `/fms/vpn` waren Markdown-Seiten ohne Video und ohne
   Kapitel-Layout. Sie sind jetzt JSX-Kapitel im gleichen Aufbau wie
   Verschlüsselung / Schlüsselaustausch / Passwörter:
   `src/pages/fms/internet.jsx`, `src/pages/fms/vpn.jsx`.
2. Der HTTP/HTTPS-Teil war bisher in der Internet-Seite mit eingepackt — das
   war für eine Lektion zu viel. Er ist jetzt die eigene Lektion 2:
   `src/pages/fms/https.jsx` (Route `/fms/https`).
3. Lektion 1 startet neu mit der Leitfrage «Wie bekomme ich Informationen
   von einem fremden Computer angezeigt?». Dafür gibt es die neue, interaktive
   Visualisierung `RequestJourney`
   (`src/components/gym/RequestJourney/RequestJourney.jsx`): neun Schritte vom
   Klick über Anfragetext → ASCII → Bits → Pakete → Hinweg → Server erzeugt
   HTML → Bits/Pakete → Rückweg → gerenderte Seite. Der Weg wird zuerst mit
   **einer** Route gezeigt und kann dann auf **mehrere Routen** umgeschaltet
   werden (Pakete kommen durcheinander an, Sequenznummern sortieren sie).
   `PacketAnimation` bleibt als vertiefender Film weiter hinten im Kapitel.
4. Neu in Lektion 1: der Abschnitt «Wer macht welche Arbeit? Das
   Schichtenmodell» direkt nach `RequestJourney`. Dazu die interaktive
   Komponente `OsiLayers` (`src/components/gym/OsiLayers/OsiLayers.jsx`,
   gleicher Bühnenrahmen wie `RequestJourney`). Bewusst nur **vier** Schichten
   (Anwendung · Transport · Internet · Netzzugang); OSI mit seinen sieben
   Schichten wird nur in einem Nebensatz erwähnt. Die acht Schritte gehen
   denselben Seitenaufruf (`HOLE startseite`) noch einmal durch und zeigen
   jeweils, auf welcher Schicht wir gerade sind: Übersicht, Sender von oben
   nach unten (jede Schicht klebt ihr Etikett ans Paket), Router unterwegs
   (liest nur Netzzugang + Internetschicht), Auspacken beim Server, Antwort
   zurück. Zusätzlich zeigt `RequestJourney` in jedem Schritt oben rechts
   die passende Schicht als farbiges Etikett.
5. Dafür kommen weitere Visualisierungen aus dem Gym-Material zum Einsatz:
   `NetworkDiagram`, `NatDiagram`, `PacketAnimation` (L1), `HttpDiagram`,
   `HttpPacket` (L2), `VpnTunnel` (L3).
6. Kicker der Lektionen 4–6 um die Lektionsnummer ergänzt.

## Quizze

| Quiz | Status |
|---|---|
| `internet-quiz.json` | Aufbau/Router/ISP/Pakete/NAT plus vier neue Fragen zum Schichtenmodell (q8–q11) |
| `https-quiz.json` (neu) | HTTP/HTTPS-Fragen aus dem alten Internet-Quiz plus zwei neue, Seite `/fms/https-quiz` |
| `vpn-quiz.json` | unverändert |
| `verschluesselung-quiz.json` | unverändert (deckt Verschlüsselung und Schlüsselaustausch ab, liegt bei Lektion 5) |

## Videos

Jede Kapitelseite hat oben `const VIDEO_ID = ""`. Sobald ein Erklärvideo
vorliegt, nur die YouTube-ID eintragen — `ChapterHero` zeigt es dann im Kopf der
Seite an, solange sie leer ist steht dort ein Platzhalter.

## Offener Punkt

`src/sites/md/fms/internet.mdx` und `src/sites/md/fms/vpn.mdx` sind durch die
JSX-Kapitel ersetzt und werden von keiner Route mehr verwendet. Sie liegen noch
als Archiv im Repository und können gelöscht werden.
