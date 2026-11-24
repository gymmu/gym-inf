/**
 * Datensatz für das Einstiegsbeispiel: ein automatischer Fisch-Scanner.
 *
 * Am Fliessband laufen Fische durch einen Scanner. Gemessen werden zwei
 * Merkmale: die Länge in Zentimetern und die Helligkeit der Haut (0 = dunkel,
 * 1 = hell). Die Fischart (Barsch oder Lachs) steht auf dem Etikett — sie ist
 * das, was später vorhergesagt werden soll.
 */

import { mulberry32 } from "./nn.js";

/** Klasse 0 = Barsch, Klasse 1 = Lachs. */
export const ARTEN = [
  { name: "Barsch", farbe: "var(--color-purple)" },
  { name: "Lachs", farbe: "var(--color-aqua)" },
];

/** Grenzen des Merkmalsraums (für Achsen und Umrechnungen). */
export const BEREICH = {
  laengeMin: 15,
  laengeMax: 65,
  helligkeitMin: 0,
  helligkeitMax: 1,
};

/** Normalverteilte Zufallszahl (Box-Muller). */
function gauss(rng) {
  const u = Math.max(rng(), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
}

/**
 * Erzeugt einen linear trennbaren Datensatz.
 *
 * In jeder einzelnen Messgrösse überlappen sich die beiden Arten — erst
 * zusammen lassen sie sich mit einer Geraden sauber trennen.
 *
 * @param {number} anzahl Anzahl Fische (wird auf gerade Zahl gerundet)
 * @param {number} seed Startwert des Zufallsgenerators
 * @returns {{laenge: number, helligkeit: number, art: 0|1, id: number}[]}
 */
export function erzeugeFische(anzahl = 24, seed = 11) {
  const rng = mulberry32(seed);
  const fische = [];
  let id = 0;
  while (fische.length < anzahl) {
    const art = fische.length % 2;
    // Die Daten werden entlang zweier Richtungen erzeugt:
    // s = quer zur spaeteren Trennlinie (entscheidet die Art, mit Abstand),
    // q = laengs der Trennlinie (streut breit und verwischt dadurch die
    //     einzelnen Messgroessen).
    const s = (art === 1 ? 1 : -1) * (0.35 + Math.abs(gauss(rng)) * 0.75);
    const q = gauss(rng) * 2.1;
    const laenge = 38 + 10 * ((s + q) / 2);
    const helligkeit = 0.52 + 0.2 * ((s - q) / 2);
    if (laenge < 20 || laenge > 60) continue;
    if (helligkeit < 0.1 || helligkeit > 0.93) continue;
    fische.push({
      id: id++,
      laenge: Math.round(laenge * 10) / 10,
      helligkeit: Math.round(helligkeit * 100) / 100,
      art,
    });
  }
  return fische;
}

/**
 * Wert der Trennfunktion.
 * <Tex>s = w_1 \cdot \text{Länge} + w_2 \cdot \text{Helligkeit} + b</Tex>
 */
export function score({ w1, w2, b }, fisch) {
  return w1 * fisch.laenge + w2 * fisch.helligkeit + b;
}

/** Vorhergesagte Art: 1 (Lachs) falls der Score positiv ist, sonst 0. */
export function vorhersage(gewichte, fisch) {
  return score(gewichte, fisch) >= 0 ? 1 : 0;
}

/** Anzahl falsch einsortierter Fische. */
export function fehlerzahl(gewichte, fische) {
  return fische.filter((f) => vorhersage(gewichte, f) !== f.art).length;
}

/**
 * Perzeptron-Lernschritt über alle Fische (ein Durchgang).
 * Rechnet intern mit skalierter Länge, damit die Schritte nicht explodieren.
 *
 * @returns {{w1: number, w2: number, b: number, aenderungen: number}}
 */
export function lernDurchgang(gewichte, fische, lr = 0.05) {
  let { w1, w2, b } = gewichte;
  let aenderungen = 0;
  for (const f of fische) {
    const x1 = f.laenge / 50;
    const x2 = f.helligkeit;
    const y = w1 * f.laenge + w2 * x2 + b >= 0 ? 1 : 0;
    if (y === f.art) continue;
    const fehler = f.art - y;
    // Intern ist das Gewicht für die skalierte Länge w1 * 50.
    w1 += (lr * fehler * x1) / 50;
    w2 += lr * fehler * x2;
    b += lr * fehler;
    aenderungen++;
  }
  return { w1, w2, b, aenderungen };
}

/** Zeichenpfad für einen stilisierten Fisch (nach rechts schwimmend). */
export function fischPfad(laengePx) {
  const l = laengePx;
  const h = l * 0.42;
  return [
    `M ${-l / 2} 0`,
    `Q ${-l / 4} ${-h / 2} ${l / 4} ${-h / 2.4}`,
    `Q ${l / 2.1} ${-h / 6} ${l / 2} 0`,
    `Q ${l / 2.1} ${h / 6} ${l / 4} ${h / 2.4}`,
    `Q ${-l / 4} ${h / 2} ${-l / 2} 0`,
    "Z",
  ].join(" ");
}

/** Zeichenpfad für die Schwanzflosse. */
export function schwanzPfad(laengePx) {
  const l = laengePx;
  const h = l * 0.42;
  return `M ${-l / 2} 0 L ${-l / 2 - l * 0.22} ${-h * 0.55} L ${-l / 2 - l * 0.22} ${h * 0.55} Z`;
}
