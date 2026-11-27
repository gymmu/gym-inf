/**
 * Datensätze für die Einheiten «Klassifikation» und «Regression».
 *
 * Alle Punkte haben dieselbe Form:
 *   { id, x, y, k }   — x, y sind die beiden Merkmale, k die Klasse (0|1|2)
 *
 * Damit Abstände (k-NN, k-Means) fair gerechnet werden können, liefert jeder
 * Datensatz zusätzlich seinen Wertebereich (`bereich`). Mit `normiere` werden
 * die Merkmale daraus auf [0; 1] gebracht.
 */

import { erzeugeFische } from "../neural/fish.js";
import { mulberry32 } from "../neural/nn.js";

/** Normalverteilte Zufallszahl (Box-Muller). */
function gauss(rng) {
  const u = Math.max(rng(), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
}

/** Farben und Namen der Klassen (gleich wie im Fisch-Beispiel). */
export const KLASSEN = [
  { name: "Barsch", farbe: "var(--color-purple)", kurz: "B" },
  { name: "Lachs", farbe: "var(--color-aqua)", kurz: "L" },
  { name: "Forelle", farbe: "var(--color-orange)", kurz: "F" },
];

export const CLUSTER_FARBEN = [
  "var(--color-aqua)",
  "var(--color-orange)",
  "var(--color-purple)",
  "var(--color-yellow)",
  "var(--color-blue)",
];

/** Wertebereich des Fisch-Merkmalsraums. */
export const FISCH_BEREICH = {
  xMin: 20,
  xMax: 60,
  yMin: 0,
  yMax: 1,
  xLabel: "Länge in cm",
  yLabel: "Helligkeit",
};

/** Merkmale auf [0; 1] bringen, damit beide gleich viel zählen. */
export function normiere(p, bereich) {
  return {
    x: (p.x - bereich.xMin) / (bereich.xMax - bereich.xMin),
    y: (p.y - bereich.yMin) / (bereich.yMax - bereich.yMin),
  };
}

/** Abstand zweier Punkte im normierten Merkmalsraum. */
export function abstand(a, b, bereich) {
  const na = normiere(a, bereich);
  const nb = normiere(b, bereich);
  return Math.hypot(na.x - nb.x, na.y - nb.y);
}

/** Die bekannten Fische aus der Klassifikations-Einheit. */
export function fischDaten(anzahl = 40, seed = 11) {
  return erzeugeFische(anzahl, seed).map((f, i) => ({
    id: i,
    x: f.laenge,
    y: f.helligkeit,
    k: f.art,
  }));
}

/**
 * Echte Messdaten sind nie perfekt: Bei einem Teil der Fische ist das
 * Etikett falsch (Verwechslung beim Beschriften, Messfehler). Genau daran
 * zeigt sich Überanpassung.
 */
export function verrausche(punkte, anteil = 0.12, seed = 21) {
  const rng = mulberry32(seed);
  return punkte.map((p) => (rng() < anteil ? { ...p, k: 1 - p.k } : p));
}

/**
 * Fische, die sich **nicht** mit einer Geraden trennen lassen:
 * Eine Art liegt als Ring um die andere herum (z.B. «normale» und
 * «auffällige» Fische — zu klein oder zu gross, zu hell oder zu dunkel).
 */
export function ringDaten(anzahl = 70, seed = 7) {
  const rng = mulberry32(seed);
  const punkte = [];
  let id = 0;
  while (punkte.length < anzahl) {
    const innen = punkte.length % 2 === 0;
    const r = innen ? Math.abs(gauss(rng)) * 0.14 : 0.36 + rng() * 0.12;
    const phi = rng() * 2 * Math.PI;
    const x = 40 + Math.cos(phi) * r * 40;
    const y = 0.5 + Math.sin(phi) * r;
    if (x < 21 || x > 59 || y < 0.03 || y > 0.97) continue;
    punkte.push({
      id: id++,
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 100) / 100,
      k: innen ? 1 : 0,
    });
  }
  return punkte;
}

/**
 * Drei Häufungen ohne Etiketten — der Datensatz für k-Means.
 * Die «wahre» Gruppe steht in `k`, wird aber beim Clustering nicht benutzt.
 */
export function blobDaten(anzahl = 66, seed = 3) {
  const rng = mulberry32(seed);
  const zentren = [
    { x: 29, y: 0.28 },
    { x: 47, y: 0.33 },
    { x: 38, y: 0.76 },
  ];
  const punkte = [];
  let id = 0;
  while (punkte.length < anzahl) {
    const g = punkte.length % zentren.length;
    const x = zentren[g].x + gauss(rng) * 3.4;
    const y = zentren[g].y + gauss(rng) * 0.075;
    if (x < 21 || x > 59 || y < 0.03 || y > 0.97) continue;
    punkte.push({
      id: id++,
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 100) / 100,
      k: g,
    });
  }
  return punkte;
}

/* ── Regression ──────────────────────────────────────────────────────── */

export const WOHNUNG_BEREICH = {
  xMin: 20,
  xMax: 140,
  yMin: 0,
  yMax: 1200,
  xLabel: "Fläche in m²",
  yLabel: "Preis in 1000 CHF",
};

/** Wohnungen: Fläche → Preis. Der Zusammenhang ist annähernd linear. */
export function wohnungsDaten(anzahl = 24, seed = 5) {
  const rng = mulberry32(seed);
  const punkte = [];
  for (let i = 0; i < anzahl; i++) {
    const x = 28 + rng() * 100;
    const y = 120 + 6.2 * x + gauss(rng) * 70;
    punkte.push({
      id: i,
      x: Math.round(x),
      y: Math.round(Math.max(60, y)),
    });
  }
  return punkte.sort((a, b) => a.x - b.x);
}

export const TAG_BEREICH = {
  xMin: 0,
  xMax: 24,
  yMin: -5,
  yMax: 30,
  xLabel: "Uhrzeit",
  yLabel: "Temperatur in °C",
};

/** Temperatur über den Tag — ein klar nicht linearer Zusammenhang. */
export function temperaturDaten(anzahl = 26, seed = 9) {
  const rng = mulberry32(seed);
  const punkte = [];
  for (let i = 0; i < anzahl; i++) {
    const x = Math.round(rng() * 240) / 10;
    const y =
      12 + 9 * Math.sin(((x - 9) / 24) * 2 * Math.PI) + gauss(rng) * 1.3;
    punkte.push({ id: i, x, y: Math.round(y * 10) / 10 });
  }
  return punkte.sort((a, b) => a.x - b.x);
}
