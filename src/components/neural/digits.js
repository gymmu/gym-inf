/**
 * Winziger Ziffern-Datensatz: 8x8-Bilder, direkt im Browser erzeugt.
 *
 * Aus zehn Vorlagen werden durch Verschieben, Rauschen und Helligkeits-
 * schwankungen beliebig viele Trainingsbeispiele gemacht.
 */

export const GROESSE = 8;

const VORLAGEN = [
  // 0
  [
    "..####..",
    ".#....#.",
    ".#....#.",
    ".#....#.",
    ".#....#.",
    ".#....#.",
    ".#....#.",
    "..####..",
  ],
  // 1
  [
    "...##...",
    "..###...",
    "...##...",
    "...##...",
    "...##...",
    "...##...",
    "...##...",
    "..####..",
  ],
  // 2
  [
    "..####..",
    ".#....#.",
    "......#.",
    ".....#..",
    "...##...",
    "..#.....",
    ".#......",
    ".######.",
  ],
  // 3
  [
    "..####..",
    ".#....#.",
    "......#.",
    "...###..",
    "......#.",
    "......#.",
    ".#....#.",
    "..####..",
  ],
  // 4
  [
    "....##..",
    "...###..",
    "..#.##..",
    ".#..##..",
    ".######.",
    "....##..",
    "....##..",
    "....##..",
  ],
  // 5
  [
    ".######.",
    ".#......",
    ".#......",
    ".#####..",
    "......#.",
    "......#.",
    ".#....#.",
    "..####..",
  ],
  // 6
  [
    "...###..",
    "..#.....",
    ".#......",
    ".#####..",
    ".#....#.",
    ".#....#.",
    ".#....#.",
    "..####..",
  ],
  // 7
  [
    ".######.",
    "......#.",
    ".....#..",
    "....#...",
    "...#....",
    "...#....",
    "...#....",
    "...#....",
  ],
  // 8
  [
    "..####..",
    ".#....#.",
    ".#....#.",
    "..####..",
    ".#....#.",
    ".#....#.",
    ".#....#.",
    "..####..",
  ],
  // 9
  [
    "..####..",
    ".#....#.",
    ".#....#.",
    ".#....#.",
    "..#####.",
    "......#.",
    ".....#..",
    "..###...",
  ],
];

/** Vorlage als Float-Array (0..1). */
export function vorlage(ziffer) {
  const bild = new Array(GROESSE * GROESSE).fill(0);
  VORLAGEN[ziffer].forEach((zeile, y) => {
    for (let x = 0; x < GROESSE; x++) {
      if (zeile[x] === "#") bild[y * GROESSE + x] = 1;
    }
  });
  return bild;
}

/** Eine zufällige Variante einer Ziffer. */
export function variante(ziffer, rng) {
  const basis = vorlage(ziffer);
  const dx = Math.round(rng() * 2 - 1);
  const dy = Math.round(rng() * 2 - 1);
  const helligkeit = 0.75 + rng() * 0.25;
  const bild = new Array(GROESSE * GROESSE).fill(0);
  for (let y = 0; y < GROESSE; y++) {
    for (let x = 0; x < GROESSE; x++) {
      const sx = x - dx;
      const sy = y - dy;
      let v = 0;
      if (sx >= 0 && sx < GROESSE && sy >= 0 && sy < GROESSE) {
        v = basis[sy * GROESSE + sx] * helligkeit;
      }
      v += (rng() - 0.5) * 0.25;
      bild[y * GROESSE + x] = Math.min(1, Math.max(0, v));
    }
  }
  return bild;
}

/** Datensatz mit n Beispielen pro Ziffer. */
export function datensatz(proZiffer, rng) {
  const daten = [];
  for (let z = 0; z < 10; z++) {
    for (let i = 0; i < proZiffer; i++) {
      daten.push({ bild: variante(z, rng), ziffer: z });
    }
  }
  return daten;
}

/** One-hot-Vektor der Länge 10. */
export function oneHot(ziffer) {
  const y = new Array(10).fill(0);
  y[ziffer] = 1;
  return y;
}

/** Tintenmenge: Anteil gefärbter Fläche (0..1) — ein echtes Regressionsziel. */
export function tinte(bild) {
  return bild.reduce((a, v) => a + v, 0) / bild.length;
}
