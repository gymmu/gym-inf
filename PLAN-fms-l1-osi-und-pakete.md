# Draft — Lektion 1 (FMS): von der Reise über das Schichtenmodell zu den Paketen

Stand: Entwurf. Betrifft `src/pages/fms/internet.jsx` und zwei neue
Komponenten unter `src/components/gym/`.

## 1. Der Erzählbogen

Die Lektion arbeitet mit **einem** durchgehenden Beispiel
(`HOLE startseite` → `<h1>Willkommen!</h1>`), das in drei Runden immer tiefer
betrachtet wird. Jede Runde hat ein eigenes interaktives Element, dazwischen
steht der Erklärungstext.

| Runde | Element | Frage, die beantwortet wird | Was neu dazukommt |
|---|---|---|---|
| A | `RequestJourney` (existiert) | Wie kommt eine fremde Seite auf meinen Bildschirm? | Anfrage, ASCII, Bits, **ein** Paket, Router, Antwort |
| B | `LayerStack` (neu) | Wer macht eigentlich was? | Schichten: Anwendung / Transport / Internet / Netzzugang; jeder Schritt aus Runde A bekommt seine Schicht; Header werden aussen angeklebt |
| C | `PacketSplit` (neu) | Warum sind es meistens viele Pakete? | Jede Schicht hat eine **maximale Rahmengrösse** → Aufteilen, Nummerieren, Sortieren, verlorenes Paket nachfordern |

Die dramaturgische Klammer: In Runde A passt alles in ein Paket — *weil das
Beispiel winzig ist*. Runde B zeigt, dass die unterste Schicht (Ethernet/WLAN)
eine feste Obergrenze hat. Runde C zieht daraus die Konsequenz: echte Inhalte
(ein Bild, eine ganze Webseite) müssen zerlegt werden. Damit ist die
Sequenznummer nicht mehr eine Behauptung, sondern eine Folgerung.

## 2. Didaktische Entscheide

- **Vier Schichten statt sieben.** Wir benutzen das TCP/IP-Modell
  (Anwendung · Transport · Internet · Netzzugang) und sagen nur in einem
  Nebensatz, dass das ausführliche Modell (OSI) sieben Schichten kennt. Für die
  FMS sind sieben Schichten Lärm. Die Komponente `TcpIpLayers` existiert bereits
  und kann als statische Referenztabelle weiter hinten im Kapitel stehen
  bleiben; `LayerStack` ist die interaktive, an unser Beispiel gekoppelte
  Variante.
- **Keine echten Headerfelder.** Header werden als Etiketten gezeigt, nicht als
  Bitfelder: `[von · an]`, `[Nr. 3 von 7]`. Die Begriffe IP-Header und
  TCP-Header fallen genau einmal.
- **Analogie, die wir durchziehen:** Brief → Couvert → Postsack.
  Anwendungsschicht schreibt den Brief, Transportschicht nummeriert die Seiten,
  Internetschicht schreibt die Adresse aufs Couvert, Netzzugangsschicht wirft
  es in den richtigen Sack.
- **MTU als Zahl:** 1500 Bytes. Nicht hergeleitet, nur gesetzt: «Die Leitung
  nimmt pro Rahmen höchstens 1500 Bytes an.»
- Alles Weitere (Ports, DNS, Handshake, HTTPS) bleibt bewusst draussen und
  kommt in Lektion 2.

## 3. Erklärungstext zwischen den Elementen (Entwurf)

### Abschnitt nach `RequestJourney`: «Wer macht eigentlich was?»

> In der Reise oben ist viel passiert: Text wurde zu Zahlen, Zahlen zu Bits,
> Bits bekamen ein Adressetikett, und ein Router hat das Ganze weitergereicht.
> Auffällig ist: Das sind sehr verschiedene Arten von Arbeit. Den Satz
> `HOLE startseite` versteht nur das Programm, das ihn geschrieben hat. Die
> Adresse `93.184.216.34` interessiert nur den Router. Und ob die Bits durch
> ein Kupferkabel oder per Funk gehen, ist beiden egal.
>
> Genau deshalb hat man die Arbeit in **Schichten** aufgeteilt. Jede Schicht
> erledigt eine Aufgabe und reicht das Ergebnis an die nächste weiter — ohne zu
> wissen, was die anderen tun. Das hat einen sehr praktischen Vorteil: Man kann
> von Kabel auf WLAN wechseln, ohne dass der Browser etwas davon merkt.
>
> Beim Senden wandert unsere Nachricht von oben nach unten durch die Schichten,
> und jede Schicht klebt vorne ihr eigenes Etikett an. Beim Empfänger läuft es
> rückwärts: Jede Schicht nimmt ihr Etikett wieder weg und gibt den Rest nach
> oben.

→ `<Visual>` mit **`LayerStack`**

> **Takeaway:** Jede Schicht kümmert sich nur um ihre Aufgabe und redet nur mit
> der Schicht direkt darüber und darunter.

### Abschnitt nach `LayerStack`: «Warum viele Pakete?»

> Die unterste Schicht hat eine unangenehme Eigenschaft: Sie nimmt nicht
> beliebig viel auf einmal. Ein Rahmen fasst rund **1500 Bytes** — das sind
> etwa 1500 Zeichen. Unsere Anfrage mit 15 Zeichen ist damit kein Problem. Ein
> einziges Foto von 3 Megabyte dagegen ist zweitausend Mal zu gross.
>
> Es gibt dafür zwei denkbare Lösungen. Entweder man baut Leitungen, die alles
> am Stück schlucken — dann blockiert eine einzige grosse Datei die Leitung für
> alle anderen. Oder man zerlegt die Daten in viele kleine Stücke, die sich
> abwechseln können. Das Internet macht das Zweite.
>
> Die Transportschicht schneidet den Inhalt also in Stücke, die in einen Rahmen
> passen, und schreibt auf jedes Stück eine **Nummer**. Diese Nummer ist der
> Grund, warum es nicht schlimm ist, wenn die Stücke über verschiedene Router
> laufen und in falscher Reihenfolge ankommen — der Empfänger sortiert sie
> wieder. Und wenn eines unterwegs verloren geht, muss nur dieses eine noch
> einmal geschickt werden.

→ `<Visual>` mit **`PacketSplit`**

> **Takeaway:** Daten werden zerlegt, weil die Leitung eine feste maximale
> Rahmengrösse hat. Die Nummer auf jedem Paket macht die Reihenfolge und die
> Vollständigkeit wieder herstellbar.

## 4. Skizze Element B — `LayerStack`

**Ort:** `src/components/gym/LayerStack/LayerStack.jsx` (+ `.module.css`)

**Idee:** Dieselbe Nachricht wie in `RequestJourney`, aber die Bühne zeigt
links die vier Schichten und rechts, wie das Datenpaket beim Hinuntergehen
wächst und beim Hinaufgehen wieder schrumpft.

```
┌──────────────────────────────────────────────────────────────┐
│  ?  Wer macht welchen Teil der Arbeit?            ⛶ Vollbild │
├──────────────────────────────────────────────────────────────┤
│  ① ② ③ ④ ⑤ ⑥ ⑦ ⑧                 (Schrittleiste)            │
│  Schritt 3: Die Internetschicht klebt die Adresse an          │
├───────────────────────────┬──────────────────────────────────┤
│  SENDER        EMPFÄNGER  │   Was gerade entsteht            │
│  ┌──────────┐ ┌─────────┐ │                                  │
│  │Anwendung │ │Anwendung│ │   [IP von→an][Nr.1][HOLE start…] │
│  ├──────────┤ ├─────────┤ │        ▲ neu in diesem Schritt   │
│  │Transport │ │Transport│ │                                  │
│  ├──────────┤ ├─────────┤ │   Aufgabe dieser Schicht:        │
│  │Internet ◀│ │Internet │ │   «Wohin soll es? Welcher Weg?»  │
│  ├──────────┤ ├─────────┤ │                                  │
│  │Netzzugang│ │Netzzug. │ │   Analogie: Adresse aufs Couvert │
│  └──────────┘ └─────────┘ │                                  │
│        └── Kabel ───┘     │                                  │
├──────────────────────────────────────────────────────────────┤
│  ← zurück            3 / 8                    weiter →       │
└──────────────────────────────────────────────────────────────┘
```

**Schritte (8):**

| # | Seite | Schicht | Was passiert | Etikett, das dazukommt |
|---|---|---|---|---|
| 1 | Sender | Anwendung | Nachricht schreiben | `HOLE startseite` |
| 2 | Sender | Transport | Stück nummerieren | `[Nr. 1 von 1]` |
| 3 | Sender | Internet | Zieladresse anschreiben | `[84.12.7.3 → 93.184.216.34]` |
| 4 | Sender | Netzzugang | In Bits auf die Leitung | `[Rahmen …]`, max. 1500 Bytes |
| 5 | — | Kabel/Funk | Übertragung | — |
| 6 | Empfänger | Netzzugang | Rahmen abnehmen | − Rahmen |
| 7 | Empfänger | Internet + Transport | Adresse prüfen, Nummer lesen | − IP, − Nr. |
| 8 | Empfänger | Anwendung | Nachricht lesen | `HOLE startseite` |

**Verbindung zu Runde A:** Jeder Schritt zeigt unten eine kleine Fussnote
«entspricht Schritt 3–5 der Reise oben». Damit wird das Schichtenmodell nicht
als neuer Stoff empfunden, sondern als Ordnung für bereits Gesehenes.

**Datenmodell (Entwurf):**

```js
const LAYERS = [
  { id: "app",  name: "Anwendungsschicht", short: "Was will ich sagen?",  color: "yellow" },
  { id: "tra",  name: "Transportschicht",  short: "In welche Stücke?",    color: "aqua"   },
  { id: "net",  name: "Internetschicht",   short: "Wohin und welcher Weg?", color: "orange" },
  { id: "link", name: "Netzzugangsschicht", short: "Wie kommt es aufs Kabel?", color: "green" },
]

const STEPS = [
  { id: "app-out", side: "out", layer: "app", add: { id: "data", text: "HOLE startseite" },
    title: "…", lead: "…", analogy: "Der Brief wird geschrieben.", journeyRef: "Schritt 2" },
  …
]
```

Der Paketaufbau rechts wird aus den bisherigen `add`-Einträgen aufgebaut:
`blocks = STEPS.slice(0, i+1).filter(s => s.add)` — beim Empfänger entsprechend
wieder abgebaut (`remove`). Der jeweils neue/entfernte Block wird farbig
umrandet und bekommt ein `↑ neu` bzw. `↓ weg`.

## 5. Skizze Element C — `PacketSplit`

**Ort:** `src/components/gym/PacketSplit/PacketSplit.jsx` (+ `.module.css`)

**Idee:** Eine Datei wird an der 1500-Byte-Grenze zerschnitten, die Stücke
reisen über zufällige Router, kommen durcheinander an und werden sortiert. Ein
Paket darf absichtlich verloren gehen.

```
┌──────────────────────────────────────────────────────────────┐
│  ?  Warum reist eine Webseite in vielen Paketen?  ⛶ Vollbild │
├──────────────────────────────────────────────────────────────┤
│  Datei:  [ Anfrage 15 B ] [ Webseite 6 KB ] [ Foto 3 MB ]    │
│  Rahmengrösse: 1500 Bytes        [ ▶ senden ] [ ✂ Verlust ]  │
├──────────────────────────────────────────────────────────────┤
│  ┌───────────────────── 3 MB ──────────────────────┐          │
│  │▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒│          │
│  └───┬────────┬────────┬────────┬───────── … ─────┘          │
│      ▼        ▼        ▼        ▼                            │
│   [Nr.1]   [Nr.2]   [Nr.3]   [Nr.4]  …  2098 Pakete          │
│                                                              │
│   💻 ──Router A/B/C──▶ 🖥️   (Pakete laufen einzeln)          │
│                                                              │
│   Angekommen:   3  1  4  ✗  5  2      ← Reihenfolge wie sie kam
│   Sortiert:     1  2  3  [4 nachfordern]  5                   │
└──────────────────────────────────────────────────────────────┘
```

**Kerninteraktionen:**

1. **Dateigrösse wählen** → die Anzahl Pakete rechnet sich live aus
   (`Math.ceil(bytes / 1500)`). Beim Klick auf «Anfrage 15 B» ist das Resultat
   *ein* Paket — der direkte Rückbezug auf `RequestJourney`.
2. **Senden** → maximal ~8 Pakete werden wirklich animiert (bei grossen Dateien
   mit dem Hinweis «… wir zeigen die ersten 8 von 2098»), jedes mit zufällig
   gewähltem Router und damit unterschiedlicher Laufzeit.
3. **Ankunftsreihenfolge vs. sortierte Reihenfolge** als zwei Chip-Reihen.
4. **Verlust** → ein zufälliges Paket kommt nicht an; die Lücke bleibt sichtbar,
   Button «nachfordern» schickt genau dieses eine noch einmal.

**Was hier bewusst noch nicht vorkommt:** Bestätigungen (ACK), Timeouts,
Fenstergrössen, Handshake. Das Wort TCP fällt einmal als Name, mehr nicht.

## 6. Technischer Hinweis: gemeinsamer Bühnenrahmen

`RequestJourney` hat bereits die feste Bühne (1120 × 630, Skalierung per
`ResizeObserver`, Portal-Vollbild, Pfeiltasten). Beide neuen Elemente brauchen
exakt dasselbe. Vor dem Bau von `LayerStack` lohnt es sich deshalb, diesen Teil
herauszulösen:

```
src/components/gym/StageFrame/StageFrame.jsx
  props: { question, children, footer }   // children = Bühneninhalt
  stellt bereit: Skalierung, ⛶-Button, Portal-Overlay, Esc / ← / →
```

`RequestJourney` wird dann auf `StageFrame` umgestellt, die Schrittlogik bleibt
in der jeweiligen Komponente. Damit sehen alle drei Elemente der Lektion
identisch aus und sind alle gleich videotauglich.

## 7. Offene Fragen

- Soll `PacketAnimation` (bestehende Komponente, zeigt dasselbe Thema als Film)
  nach dem Bau von `PacketSplit` aus Lektion 1 verschwinden? Sonst wird der
  Punkt doppelt erzählt.
- Begriff: durchgehend «Rahmengrösse» oder einmal «MTU» nennen?
- Reihenfolge innerhalb der Lektion: Schichten vor oder nach dem Abschnitt über
  Router/ISP/NAT? Entwurf oben geht davon aus: direkt nach `RequestJourney`,
  also vor «Was ist das Internet?».
