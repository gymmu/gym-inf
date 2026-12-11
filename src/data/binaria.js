/**
 * Binaria — die spielerische Übersichtskarte über das Lerngebiet.
 *
 * Aufbau:
 *   Schuljahr  ->  Welt (Land)  ->  Level  ->  Kapitel (Seiten der Webseite)
 *
 * Jede Welt gehört zu einem Schuljahr (`year`: 1 = 1. Klasse, 2 = 2. Klasse).
 * Die Karte und die Navigationsleiste benutzen genau diese Einteilung.
 *
 * Die Positionen (`x` / `y`) beziehen sich auf das Koordinatensystem der
 * Übersichtskarte (viewBox "0 0 1000 600").
 *
 * Die Levels einer Welt werden automatisch als Serpentine angeordnet,
 * darum brauchen sie keine Koordinaten.
 *
 * Es ist nichts gesperrt: Ein Level gilt als abgeschlossen, sobald sein
 * Quiz gelöst wurde — je nach Ergebnis mit 1 bis 3 Sternen.
 */

export const MAP_WIDTH = 1000;
export const MAP_HEIGHT = 600;

/** X-Position der Trennlinie zwischen 1. und 2. Klasse auf der Karte. */
export const YEAR_DIVIDER_X = 748;

/** Die beiden Schuljahre, in die Binaria aufgeteilt ist. */
export const binariaYears = [
  {
    id: 1,
    label: "1. Klasse",
    short: "1. Kl.",
    subtitle: "Bits, Vektorgrafik, Netze und Algorithmen",
    icon: "🌱",
  },
  {
    id: 2,
    label: "2. Klasse",
    short: "2. Kl.",
    subtitle: "Tabellenkalkulation und Webdesign",
    icon: "🌳",
  },
];

export const binariaWorlds = [
  {
    id: "byteburg",
    name: "Byteburg",
    subtitle: "Bits, Bytes und wie ein Computer denkt",
    description:
      "Hier beginnt die Reise von Biit. In den Gassen von Byteburg lernst du, " +
      "woraus die digitale Welt gebaut ist: aus Nullen und Einsen.",
    icon: "🏰",
    year: 1,
    color: "var(--color-yellow)",
    accent: "#fabd2f",
    x: 120,
    y: 460,
    levels: [
      {
        id: "bitwald",
        name: "Bitwald",
        icon: "✨",
        chapters: [
          {
            title: "Willkommen in der Welt der Bits",
            navTitle: "Willkommen in der Welt der Bits",
            path: "/fms/biit-story",
          },
        ],
      },
      {
        id: "byte-miniboss",
        name: "Bau dein Byte (Bits)",
        icon: "👾",
        type: "miniboss",
        chapters: [
          {
            title: "Zwischenboss: Bau dein Byte — Bits und Bytes",
            navTitle: "🧩 Zwischenboss: Bau dein Byte",
            path: "/fms/byte-quiz-bits",
            completeOnVisit: true,
          },
        ],
      },
      {
        id: "von-neumann",
        name: "Von-Neumann-Hallen",
        icon: "🧠",
        chapters: [
          { title: "Wie ein Computer denkt", path: "/fms/von-neumann-story" },
        ],
      },
      {
        id: "byte-boss",
        name: "Bau dein Byte",
        icon: "👑",
        type: "boss",
        chapters: [
          {
            title: "Quiz: Bau dein Byte",
            navTitle: "👑 Endboss: Bau dein Byte",
            path: "/fms/byte-quiz",
            completeOnVisit: true,
          },
        ],
      },
    ],
  },
  {
    id: "vektoria",
    name: "Vektoria",
    subtitle: "Das Land der Vektorgrafiken (SVG)",
    description:
      "Jenseits der Pixelküste liegt Vektoria. Hier werden Bilder nicht aus " +
      "Punkten, sondern aus Formen, Linien und Pfaden gebaut — mit SVG.",
    icon: "🗺️",
    year: 1,
    color: "var(--color-aqua)",
    accent: "#8ec07c",
    x: 285,
    y: 240,
    levels: [
      {
        id: "svg-tor",
        name: "Tor von Vektoria",
        icon: "🚪",
        chapters: [{ title: "Willkommen in Vektoria", path: "/fms/svg-story" }],
      },
      {
        id: "kreisbucht",
        name: "Kreisbucht",
        icon: "⭕",
        chapters: [{ title: "Kreise", path: "/fms/svg-kreis" }],
      },
      {
        id: "rechteckstadt",
        name: "Rechteckstadt",
        icon: "⬛",
        chapters: [{ title: "Rechtecke", path: "/fms/svg-rechteck" }],
      },
      {
        id: "formen-boss",
        name: "Der Formenwächter",
        icon: "🛡️",
        type: "boss",
        chapters: [
          {
            title: "Zwischenboss: Formen treffen",
            navTitle: "🛡️ Zwischenboss: Formenwächter",
            path: "/fms/svg-formen-boss",
            completeOnVisit: true,
          },
        ],
      },
      {
        id: "linienschlucht",
        name: "Linienschlucht",
        icon: "📏",
        chapters: [{ title: "Linien", path: "/fms/svg-linie" }],
      },
      {
        id: "zickzacktal",
        name: "Zickzacktal",
        icon: "📈",
        chapters: [
          { title: "Linienzüge (polyline)", path: "/fms/svg-polyline" },
        ],
      },
      {
        id: "vieleckfeld",
        name: "Vieleckfeld",
        icon: "🔺",
        chapters: [{ title: "Vielecke (polygon)", path: "/fms/svg-polygon" }],
      },
      {
        id: "linien-boss",
        name: "Der Linienmeister",
        icon: "🛡️",
        type: "boss",
        chapters: [
          {
            title: "Zwischenboss: Linien und Vielecke",
            navTitle: "🛡️ Zwischenboss: Linienmeister",
            path: "/fms/svg-linien-boss",
            completeOnVisit: true,
          },
        ],
      },
      {
        id: "pfadgebirge",
        name: "Pfadgebirge",
        icon: "🧭",
        chapters: [
          {
            title: "Pfade 1 — gerade Wege (M, L, H, V, Z)",
            path: "/fms/svg-pfade-1",
          },
        ],
      },
      {
        id: "kurventaeler",
        name: "Kurventäler",
        icon: "🌊",
        chapters: [
          { title: "Pfade 2 — Kurven (Q, C, A)", path: "/fms/svg-pfade-2" },
        ],
      },
      {
        id: "pfad-boss",
        name: "Der Pfadmeister",
        icon: "👹",
        type: "boss",
        chapters: [
          {
            title: "Zwischenboss: Das Labyrinth",
            navTitle: "👹 Zwischenboss: Pfadmeister",
            path: "/fms/svg-pfade-boss",
            completeOnVisit: true,
          },
        ],
      },

      {
        id: "uebungsarena",
        name: "Übungsarena",
        icon: "🎯",
        type: "exercise",
        chapters: [
          {
            title: "Gemischte Aufgaben (Prüfungstraining)",
            navTitle: "🎯 Übungsarena",
            path: "/fms/svg-mix",
          },
        ],
      },
      {
        id: "vektoria-endboss",
        name: "Der Vektorfürst",
        icon: "👑",
        type: "boss",
        chapters: [
          {
            title: "Endboss von Vektoria",
            navTitle: "👑 Endboss: Vektorfürst",
            path: "/fms/svg-endboss",
          },
        ],
      },
    ],
  },
  {
    id: "netzhafen",
    name: "Netzhafen",
    subtitle: "Internet, Netzwerke und Sicherheit",
    description:
      "Im Netzhafen laufen alle Datenleitungen zusammen. Hier lernst du, wie " +
      "Daten um die Welt reisen — und wie man sie schützt.",
    icon: "🌐",
    year: 1,
    color: "var(--color-blue)",
    accent: "#83a598",
    x: 455,
    y: 475,
    levels: [
      {
        id: "internet",
        name: "Datenmeer",
        icon: "🌊",
        chapters: [
          {
            title: "Das Internet",
            navTitle: "1 · Das Internet",
            path: "/fms/internet",
          },
          { title: "Karte des Internets", path: "/fms/internet-karte" },
          {
            title: "Quiz: Internet",
            navTitle: "❓ Quiz: Internet",
            path: "/fms/internet-quiz",
          },
        ],
      },
      {
        id: "postkartenbucht",
        name: "Postkartenbucht",
        icon: "📬",
        chapters: [
          {
            title: "HTTP und HTTPS",
            navTitle: "2 · HTTP und HTTPS",
            path: "/fms/https",
          },
          {
            title: "Quiz: HTTP und HTTPS",
            navTitle: "❓ Quiz: HTTP und HTTPS",
            path: "/fms/https-quiz",
          },
        ],
      },
      {
        id: "tunnel",
        name: "VPN-Tunnel",
        icon: "🚇",
        chapters: [
          { title: "VPN", navTitle: "3 · VPN", path: "/fms/vpn" },
          {
            title: "Quiz: VPN",
            navTitle: "❓ Quiz: VPN",
            path: "/fms/vpn-quiz",
          },
        ],
      },
      {
        id: "geheimkammer",
        name: "Geheimkammer",
        icon: "🔐",
        chapters: [
          {
            title: "Verschlüsselung",
            navTitle: "4 · Verschlüsselung",
            path: "/fms/verschluesselung",
          },
        ],
      },
      {
        id: "schluesselbruecke",
        name: "Schlüsselbrücke",
        icon: "🗝️",
        chapters: [
          {
            title: "Schlüsselaustausch",
            navTitle: "5 · Schlüsselaustausch",
            path: "/fms/schluesselaustausch",
          },
          {
            title: "Quiz: Verschlüsselung",
            navTitle: "❓ Quiz: Verschlüsselung",
            path: "/fms/verschluesselung-quiz",
          },
        ],
      },
      {
        id: "passwortfestung",
        name: "Passwortfestung",
        icon: "🛡️",
        type: "boss",
        chapters: [
          {
            title: "Passwörter",
            navTitle: "6 · 🛡️ Passwortfestung",
            path: "/fms/passwoerter",
          },
        ],
      },
    ],
  },
  {
    id: "algoria",
    name: "Algoria",
    subtitle: "Algorithmen Schritt für Schritt",
    description:
      "In Algoria zählt nur eines: der richtige Plan. Schritt für Schritt " +
      "lernst du, wie Probleme systematisch gelöst werden.",
    icon: "🧩",
    year: 1,
    // Kapitel sind noch in Arbeit: in der Navigation nur das Land zeigen.
    chaptersHidden: true,
    color: "var(--color-purple)",
    accent: "#d3869b",
    x: 625,
    y: 230,
    levels: [
      {
        id: "algo-start",
        name: "Tor von Algoria",
        icon: "📜",
        chapters: [
          { title: "Was sind Algorithmen?", path: "/fms/algorithmen" },
        ],
      },
      {
        id: "schleifen",
        name: "Schleifenwirbel",
        icon: "🔁",
        chapters: [{ title: "Schleifen", path: "/fms/algorithmen-loops" }],
      },
      {
        id: "alltag",
        name: "Alltagsmarkt",
        icon: "🧺",
        chapters: [
          { title: "Algorithmen im Alltag", path: "/fms/algorithmen-alltag" },
        ],
      },
      {
        id: "mathematik",
        name: "Zahlenturm",
        icon: "➗",
        chapters: [
          { title: "Mathematik", path: "/fms/algorithmen-mathematik" },
        ],
      },
      {
        id: "strings",
        name: "Wortschmiede",
        icon: "🔤",
        chapters: [{ title: "Strings", path: "/fms/algorithmen-strings" }],
      },
      {
        id: "suchen",
        name: "Suchlabyrinth",
        icon: "🔍",
        chapters: [
          { title: "Suchalgorithmen", path: "/fms/algorithmen-suchen" },
        ],
      },
      {
        id: "sortieren",
        name: "Sortierhalle",
        icon: "📊",
        chapters: [
          { title: "Sortieralgorithmen", path: "/fms/algorithmen-sortieren" },
        ],
      },
      {
        id: "algo-boss",
        name: "Arena der Algorithmen",
        icon: "👑",
        type: "boss",
        chapters: [
          {
            title: "Aufgaben",
            navTitle: "👑 Arena: Aufgaben",
            path: "/fms/algorithmen-aufgaben",
          },
          {
            title: "Glossar",
            navTitle: "📖 Glossar",
            path: "/fms/algorithmen-glossar",
          },
        ],
      },
    ],
  },
  {
    id: "tabellental",
    name: "Tabellental",
    subtitle: "Tabellenkalkulation",
    description:
      "Im Tabellental wird gerechnet, sortiert und ausgewertet — alles in " +
      "Zeilen und Spalten.",
    icon: "📊",
    year: 2,
    color: "var(--color-green)",
    accent: "#b8bb26",
    x: 875,
    y: 185,
    levels: [
      {
        id: "excel-start",
        name: "Zellenfeld",
        icon: "🧮",
        chapters: [{ title: "Einstieg in Excel", path: "/fms/excel" }],
      },
      {
        id: "excel-spielplan",
        name: "Spielplan-Turnier",
        icon: "🤝",
        type: "boss",
        chapters: [
          { title: "Zusammenarbeit in Excel", path: "/fms/excel-spielplan" },
        ],
      },
    ],
  },
  {
    id: "webfeld",
    name: "Webfeld",
    subtitle: "Webdesign mit HTML, CSS und JavaScript",
    description:
      "Ganz im Norden von Binaria entstehen Webseiten: Struktur, Gestaltung " +
      "und Interaktion.",
    icon: "🕸️",
    year: 2,
    // Kapitel sind noch in Arbeit: in der Navigation nur das Land zeigen.
    chaptersHidden: true,
    color: "var(--color-orange)",
    accent: "#fe8019",
    x: 875,
    y: 445,
    levels: [
      {
        id: "html",
        name: "Strukturhügel",
        icon: "🧱",
        chapters: [{ title: "Einstieg in HTML", path: "/fms/html" }],
      },
      {
        id: "webdesign",
        name: "Designgarten",
        icon: "🎨",
        chapters: [{ title: "Webdesign mit HTML", path: "/fms/webdesign" }],
      },
      {
        id: "javascript",
        name: "Interaktionsgipfel",
        icon: "⚡",
        type: "boss",
        chapters: [{ title: "Interaktive Webseiten", path: "/fms/javascript" }],
      },
    ],
  },
];

export function getWorld(worldId) {
  return binariaWorlds.find((world) => world.id === worldId) || null;
}

export function getAllChapters(world) {
  return world.levels.flatMap((level) => level.chapters);
}

/** Alle Welten eines Schuljahres (1 oder 2), in der Reihenfolge der Karte. */
export function getWorldsByYear(year) {
  return binariaWorlds.filter((world) => world.year === year);
}

/** Schuljahre mit ihren Welten — praktisch für Karte und Navigation. */
export function getYearsWithWorlds() {
  return binariaYears.map((year) => ({
    ...year,
    worlds: getWorldsByYear(year.id),
  }));
}

/** Das Schuljahr, zu dem eine Welt gehört. */
export function getYearOfWorld(worldId) {
  const world = getWorld(worldId);
  if (!world) return null;
  return binariaYears.find((year) => year.id === world.year) || null;
}
