/**
 * Die Datensätze der Aufgabenblätter zum maschinellen Lernen.
 *
 * Alle Blätter dieser Woche arbeiten mit **demselben** kleinen Datensatz:
 * 14 Fische mit zwei Merkmalen (Länge, Helligkeit) und einer Klasse.
 * Die Zahlen sind absichtlich klein und rund, damit man von Hand rechnen
 * kann — und sie stehen hier an einer einzigen Stelle, damit Tabelle,
 * Grafik und Aufgabentexte nie auseinanderlaufen.
 *
 * Format eines Punktes:
 *   { id, nr, x, y, k }   — k ist der Index in `BLATT_KLASSEN`
 */

/** Die beiden Klassen des Fisch-Datensatzes. */
export const BLATT_KLASSEN = [
  { name: "Barsch", kurz: "B", farbe: "var(--color-purple)" },
  { name: "Lachs", kurz: "L", farbe: "var(--color-aqua)" },
];

/** Wertebereich für die Grafik (etwas grösser als die Daten). */
export const BLATT_BEREICH = {
  xMin: 15,
  xMax: 55,
  yMin: 10,
  yMax: 90,
  xLabel: "Länge x in cm",
  yLabel: "Helligkeit y",
};

/** Die 14 Fische: 7 Barsche (k = 0) und 7 Lachse (k = 1). */
export const FISCHE = [
  { id: "f1", nr: 1, x: 20, y: 30, k: 0 },
  { id: "f2", nr: 2, x: 24, y: 20, k: 0 },
  { id: "f3", nr: 3, x: 26, y: 40, k: 0 },
  { id: "f4", nr: 4, x: 30, y: 25, k: 0 },
  { id: "f5", nr: 5, x: 32, y: 50, k: 0 },
  { id: "f6", nr: 6, x: 36, y: 35, k: 0 },
  { id: "f7", nr: 7, x: 41, y: 58, k: 0 },
  { id: "f8", nr: 8, x: 28, y: 45, k: 1 },
  { id: "f9", nr: 9, x: 34, y: 70, k: 1 },
  { id: "f10", nr: 10, x: 38, y: 55, k: 1 },
  { id: "f11", nr: 11, x: 40, y: 80, k: 1 },
  { id: "f12", nr: 12, x: 44, y: 60, k: 1 },
  { id: "f13", nr: 13, x: 46, y: 75, k: 1 },
  { id: "f14", nr: 14, x: 50, y: 65, k: 1 },
];

/** Drei neue Fische ohne Klasse — für Vorhersagen. */
export const NEUE_FISCHE = [
  { id: "nP", nr: "P", x: 22, y: 60, k: null },
  { id: "nQ", nr: "Q", x: 36, y: 55, k: null },
  { id: "nR", nr: "R", x: 48, y: 52, k: null },
];

/** Wertebereich und Punkte für das k-Means-Blatt (ohne Klassen). */
export const CLUSTER_BEREICH = {
  xMin: 0,
  xMax: 10,
  yMin: 0,
  yMax: 6,
  xLabel: "Merkmal x",
  yLabel: "Merkmal y",
};

export const CLUSTER_PUNKTE = [
  { id: "p1", nr: "P1", x: 1, y: 2, k: null },
  { id: "p2", nr: "P2", x: 2, y: 1, k: null },
  { id: "p3", nr: "P3", x: 2, y: 3, k: null },
  { id: "p4", nr: "P4", x: 3, y: 2, k: null },
  { id: "p5", nr: "P5", x: 7, y: 4, k: null },
  { id: "p6", nr: "P6", x: 8, y: 5, k: null },
  { id: "p7", nr: "P7", x: 9, y: 4, k: null },
  { id: "p8", nr: "P8", x: 8, y: 3, k: null },
];

/** Die beiden Startmittelpunkte des k-Means-Beispiels. */
export const CLUSTER_START = [
  { id: "m1", nr: "m₁", x: 2, y: 1, k: null },
  { id: "m2", nr: "m₂", x: 3, y: 2, k: null },
];
