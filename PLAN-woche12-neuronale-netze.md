# Planung Woche 12 — Perzeptron, Backpropagation, Regression

Stand: Neuordnung. Ziel: Perzeptron zuerst, Regression danach. Loss-Funktion
sauber einführen, Backpropagation einmal vollständig durchrechnen.

---

## 1. Neue Gesamtordnung der Woche 12

Titel der Woche neu: **«Neuronale Netze und Regression»** → bleibt, aber die
Reihenfolge dreht:

| # | Seite | Rolle |
|---|---|---|
| 1 | `ef/ki-perzeptron` *(neu, aus Teil 1 der alten NN-Seite)* | Die Grenze als Rechnung, das künstliche Neuron |
| 2 | `ef/ki-backpropagation` *(neu)* | Loss-Funktion, Gradientenabstieg, **durchgerechnetes Beispiel** |
| 3 | `ef/ki-neuronale-netze` *(bleibt, stark gekürzt)* | XOR, verborgene Schicht, Backprop im Netz, tiefe Netze |
| 4 | `ef/ki-ziffernerkennung` *(neu, aus Teil 4 der alten NN-Seite)* | Bild → Vektor, 10 Neuronen, Softmax |
| 5 | `ef/ki-lineare-regression` *(bleibt)* | Zahl statt Klasse — jetzt mit bekanntem Loss-Begriff |
| 6 | `ef/ki-regression-verfahren` *(bleibt)* | Polynome, Überanpassung |
| 7 | `ef/ki-neuronale-netze-regression` *(bleibt, gekürzt)* | Loss-Landschaft, Regression auf Ziffern, Vergleich Klassifikation/Regression |

Begründung für die Drehung: Der Loss und der Gradientenabstieg werden am
Perzeptron eingeführt (Station 2). Die Regressionsseiten können darauf
zurückgreifen, statt beides ein zweites Mal von vorn zu erklären.

Anzupassen: `src/components/Navbar/EfIndex.jsx` (WeekSection 12) und
`src/routes/all.jsx` (3 neue Routen).

---

## 2. Der rote Faden (neu, 6 Stationen)

1. **Grenze** — Wie wird aus einer Trennlinie eine Rechnung?
2. **Neuron** — Welches Rechenstück führt sie aus?
3. **Fehler** — Wie misst man, *wie falsch* das Neuron liegt? (Loss)
4. **Lernen** — Wie ändert ein Fehler die Gewichte? (Backprop, durchgerechnet)
5. **Mehr Neuronen** — Was tun, wenn eine Gerade nicht reicht? (XOR, Schichten)
6. **Ziffern** — Wie kommen Bilder hinein und 10 Klassen heraus?

Das `STATIONEN`-Array in der alten Datei wird dadurch ersetzt; `Leitfaden`
läuft über alle vier neuen Seiten durch (gleiches Array importieren, z. B. aus
`src/components/neural/stationen.js`).

---

## 3. Wiederholungen in der bestehenden Seite (zu bereinigen)

| # | Doppelung | Vorkommen | Massnahme |
|---|---|---|---|
| D1 | Umformung Gerade ↔ Null-Form | «Von der Geraden zur Null-Form» (St. 1) **und** «Schritt 2: Die Linie ist die Höhe null» (St. 2, rückwärts) | Nur **einmal** rechnen (Hin-Richtung in St. 1), in St. 2 nur noch das Zahlenbeispiel |
| D2 | Vorzeichen → Klasse, Halbebene | «Das Vorzeichen entscheidet» (St. 1) **und** «Schritt 3: Vom Wert zur Klasse» (St. 2) | Zusammenlegen zu einem Slide in St. 2 |
| D3 | Formel `z = w₁x₁ + … + b` als «Verallgemeinerung» | St. 2 Einleitung **und** St. 4 «Mehr Eingaben» | Einmal in St. 2 (mit Vektorschreibweise), in St. 6 nur Verweis |
| D4 | Formel für δ = 2(a−t)·a(1−a) | «Die vier Handgriffe» (vor der Herleitung!), «Was das Vorzeichen von δ bewirkt», «Die drei Faktoren zusammensetzen» | Reihenfolge umdrehen: **erst** Kettenregel herleiten, **dann** δ benutzen |
| D5 | Lernrate η erklärt | Perzeptron-Lernregel, «Warum der Fehler trotzdem sinkt», Regressionsseite «Zwei Details» | Einmal in St. 4, Regressionsseite verweist zurück |
| D6 | Zwei konkurrierende Lernregeln | Perzeptron-Regel `w ← w + η(t−y)x` (St. 3) vs. Gradientenabstieg (St. 5) | Perzeptron-Regel **streichen** (höchstens als historische Randnotiz), durchgängig δ |
| D7 | Gradientenabstieg-Rezept | NN-Seite St. 5 **und** Regressionsseite «Der Algorithmus» | Auf der Regressionsseite streichen |
| D8 | SGD-Erklärung | «Die vier Handgriffe» + Regressionsseite «Zwei Details» | Einmal in St. 4 (Batch vs. SGD, siehe unten) |
| D9 | Normierung | nur 1×, aber am falschen Ort (mitten in St. 5) | Nach St. 3 verschieben, vor das Rechenbeispiel |

---

## 4. Station 3 — die Loss-Funktion, richtig eingeführt

Bisher: zwei Formeln auf einem halben Slide. Neu ein eigener Block mit fünf
Slides:

1. **Warum reicht «richtig/falsch» nicht?** Zwei Linien, beide 3 Fehler — aber
   eine davon ist offensichtlich besser. Wir brauchen eine *Zahl*, kein
   Urteil. Ausserdem: eine Fehlerzahl springt, sie lässt sich nicht ableiten.
2. **Weiche Ausgabe:** Sigmoid `a = σ(z) ∈ (0;1)`, lesbar als Sicherheit.
   (Hier wird die in St. 2 weggeworfene Abstandsinformation zurückgeholt.)
3. **Fehler eines einzelnen Punktes:** `L = (a − t)²`. Warum quadriert?
   (immer positiv, grosse Fehler zählen stärker, differenzierbar)
   Tabelle: t = 1, a = 0,9 → 0,01 · a = 0,5 → 0,25 · a = 0,1 → 0,81.
4. **Fehler des ganzen Datensatzes:** `L_ges = (1/N) Σ (aⱼ − tⱼ)²`.
   **Explizit:** Es wird über *alle N Trainingsbeispiele* summiert und durch N
   geteilt; ein einzelner Punkt kennt den Gesamtfehler nicht.
5. **Loss als Landschaft:** Jede Gewichtswahl → eine Zahl. Lernen = Minimum
   suchen. (`NeuronLossCurve`, danach Übergang zum Gradienten)

**Neue Komponente `LossTabelle.jsx`:** 6 Fische im Merkmalsraum, Linie per
Slider verstellbar. Rechts eine Tabelle mit Spalten `x₁ | x₂ | t | z | a | L`
und darunter `L_ges = Σ/N`. Jede Zeile zusätzlich als Balken (Höhe = L), so
dass sichtbar wird, welcher Punkt wie viel zum Gesamtfehler beiträgt.
Umschalter «Fehlerzahl / Loss» zeigt, dass die Fehlerzahl in Stufen springt,
der Loss aber glatt läuft.

---

## 5. Station 4 — Backpropagation einmal vollständig durchgerechnet

Das ist das Kernstück. Fester, kleiner Datensatz mit **4 Fischen**, normierte
Werte, feste Startgewichte — alles von Hand nachrechenbar.

```
w₁ = 0,5   w₂ = −0,5   b = 0   η = 1
```

| Fisch | x₁ (Länge, norm.) | x₂ (Helligkeit) | t | z | a = σ(z) | L = (a−t)² |
|---|---|---|---|---|---|---|
| F1 Barsch | 0,2 | 0,3 | 0 | −0,05 | 0,4875 | 0,2377 |
| F2 Barsch | 0,4 | 0,2 | 0 | +0,10 | 0,5250 | 0,2756 |
| F3 Lachs  | 0,7 | 0,8 | 1 | −0,05 | 0,4875 | 0,2627 |
| F4 Lachs  | 0,9 | 0,6 | 1 | +0,15 | 0,5374 | 0,2139 |

`L_ges = (0,2377 + 0,2756 + 0,2627 + 0,2139)/4 = 0,2475` — also etwa so gut
wie Raten.

**Slide-Folge:**

1. **Der Datensatz.** Die vier Fische im Merkmalsraum, die Startlinie
   eingezeichnet. Klar benennen: *4 Trainingsbeispiele, 3 Gewichte.*
2. **Vorwärts für F3.** `z = 0,5·0,7 + (−0,5)·0,8 + 0 = −0,05`,
   `a = 0,4875`. Vorhersage: 0,49 → «eher Barsch», richtig wäre t = 1.
3. **Der Fehler dieses Punktes.** `L = (0,4875 − 1)² = 0,2627`.
   Und daneben: der Gesamtfehler über alle vier = 0,2475.
4. **Rückwärts, drei Faktoren.** (`Rechenweg`-Komponente)
   - `∂L/∂a = 2(a − t) = −1,025`
   - `∂a/∂z = a(1−a) = 0,2498`
   - `δ = ∂L/∂z = −0,2561`
   - `∂L/∂w₁ = δ·x₁ = −0,1793`, `∂L/∂w₂ = δ·x₂ = −0,2049`, `∂L/∂b = δ`
5. **Gewichte anpassen.**
   `w₁ = 0,5 + 0,1793 = 0,6793`, `w₂ = −0,5 + 0,2049 = −0,2951`,
   `b = 0 + 0,2561 = 0,2561`.
   Zeichnung: alte und neue Linie übereinander — die Linie kippt zu F3 hin.
6. **Kontrolle.** Neue Tabelle für alle vier Fische:
   F1 0,331 · F2 0,378 · F3 0,143 · F4 0,112 → `L_ges = 0,2411 < 0,2475`.
   **Wichtige Einsicht:** F3 und F4 wurden besser, F1 und F2 *schlechter* —
   der Schritt war nur auf F3 zugeschnitten. Insgesamt sinkt der Fehler
   trotzdem.
7. **Wie viele Punkte pro Schritt?**
   - **SGD:** ein Punkt pro Schritt (das eben Gerechnete), N Schritte = 1 Epoche
   - **Batch:** Gradient über alle 4 mitteln, *ein* Schritt pro Epoche —
     dieselbe Rechnung 4× und dann `(1/N)Σ`
   - **Mini-Batch:** der Kompromiss der Praxis
   Für den Batch-Schritt die vier δ·x₁ nebeneinander stellen und mitteln, damit
   der Unterschied an Zahlen sichtbar ist.
8. **Epoche.** Begriff definieren, dann den Lauf über viele Epochen zeigen
   (`FishGradientSchritte`) und die Loss-Kurve daneben.

**Neue Komponente `BackpropRechenbeispiel.jsx`:**
- links: Merkmalsraum mit den 4 Fischen, aktuelle Linie, gestrichelt die
  vorherige Linie
- rechts: die Tabelle aus Schritt 1 mit live aktualisierten z/a/L und der
  hervorgehobenen Zeile des gerade gewählten Fisches
- unten: Phasenschalter `1 Vorwärts · 2 Fehler · 3 Rückwärts · 4 Anpassen`
  mit allen Zwischenwerten als Zahlen (keine versteckte Rechnung)
- Umschalter **SGD ↔ Batch**, Anzeige `L_ges` vor/nach dem Schritt
- alle Zahlen mit 4 Nachkommastellen, damit Handrechnung vergleichbar ist

`BackpropSingle.jsx` (arbeitet auf der ODER-Tabelle) wird dadurch überflüssig
bzw. wandert zu Station 5 als «dasselbe nochmals mit logischen Daten».

**Zugehörige Handaufgabe** (neue Seite `ef/ki-aufgaben-backprop-hand`):
derselbe Datensatz, aber Startgewichte `w₁ = −0,2; w₂ = 0,6; b = 0,1`;
die Lernenden rechnen einen SGD-Schritt für F1 und einen Batch-Schritt für
alle vier von Hand, Lösungen als Tabelle.

---

## 6. Was sonst noch wegfällt oder wandert

- `PerceptronPlayground` (Handgewichte) → Station 2, als Spielwiese *vor* dem
  Lernen; die Perzeptron-Lernregel darin nur noch optional.
- `LogicPerceptron` → Station 5 (XOR-Motivation), nicht mehr Station 3.
- `NeuronLine` → Station 2, direkt nach dem Zahlenbeispiel.
- «Schritt 4: Wie sicher ist die Antwort?» (Abstand d = z/‖w‖) → Station 3 als
  Motivation für Sigmoid.
- Regressionsseite: Block «Der Algorithmus» und «Zwei Details» streichen
  (D7/D8), stattdessen ein Satz «dieselben vier Schritte wie beim Perzeptron».

---

## 7. Reihenfolge der Umsetzung

1. `stationen.js` + Aufteilung der alten Seite in `ki-perzeptron`,
   `ki-backpropagation`, `ki-neuronale-netze`, `ki-ziffernerkennung`
   (reines Verschieben, Doppelungen D1–D9 dabei bereinigen)
2. Station 3 neu schreiben + `LossTabelle.jsx`
3. Station 4 neu schreiben + `BackpropRechenbeispiel.jsx`
4. Routen + Navbar (Woche 12 in neuer Reihenfolge)
5. Regressionsseiten kürzen
6. Handaufgaben-Seite zur Backprop-Rechnung
7. Lernziele über alle Seiten verteilen
