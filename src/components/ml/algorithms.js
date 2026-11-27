/**
 * Die Lernverfahren der beiden Einheiten in kompaktem JavaScript.
 *
 * Alles bewusst ohne Bibliothek, damit man jeden Schritt nachlesen kann:
 *  - Entscheidungsbaum (CART mit Gini-Index)
 *  - Random Forest (Bagging + zufällige Merkmalsauswahl)
 *  - k-nächste Nachbarn
 *  - k-Means
 *  - lineare und polynomiale Regression (Methode der kleinsten Quadrate)
 */

import { mulberry32 } from "../neural/nn.js";
import { abstand, normiere } from "./data.js";

/* ── Reinheit einer Menge ────────────────────────────────────────────── */

/** Anteile der Klassen in einer Punktmenge. */
export function anteile(punkte, klassen = 2) {
  const n = punkte.length;
  const c = new Array(klassen).fill(0);
  for (const p of punkte) c[p.k]++;
  return c.map((z) => (n === 0 ? 0 : z / n));
}

/**
 * Gini-Index: Wahrscheinlichkeit, dass man sich vertut, wenn man in dieser
 * Menge blind rät. 0 = völlig rein, 0,5 = halb/halb bei zwei Klassen.
 */
export function gini(punkte, klassen = 2) {
  return 1 - anteile(punkte, klassen).reduce((s, p) => s + p * p, 0);
}

/** Entropie in Bit — die zweite übliche Masszahl für Unreinheit. */
export function entropie(punkte, klassen = 2) {
  return -anteile(punkte, klassen)
    .filter((p) => p > 0)
    .reduce((s, p) => s + p * Math.log2(p), 0);
}

/** Gewichtete Unreinheit nach einer Aufteilung in zwei Äste. */
export function unreinheitNachSplit(links, rechts, klassen = 2) {
  const n = links.length + rechts.length;
  if (n === 0) return 0;
  return (
    (links.length / n) * gini(links, klassen) +
    (rechts.length / n) * gini(rechts, klassen)
  );
}

/** Punkte an einer Schwelle aufteilen. `merkmal` ist "x" oder "y". */
export function teile(punkte, merkmal, schwelle) {
  const links = [];
  const rechts = [];
  for (const p of punkte) (p[merkmal] <= schwelle ? links : rechts).push(p);
  return { links, rechts };
}

/* ── Entscheidungsbaum ───────────────────────────────────────────────── */

/**
 * Sucht die beste Ja/Nein-Frage: alle Merkmale, alle sinnvollen Schwellen.
 * Beste Frage = die mit der kleinsten gewichteten Unreinheit.
 */
export function besterSplit(punkte, merkmale = ["x", "y"], klassen = 2) {
  let best = null;
  const vorher = gini(punkte, klassen);
  for (const m of merkmale) {
    const werte = [...new Set(punkte.map((p) => p[m]))].sort((a, b) => a - b);
    for (let i = 0; i < werte.length - 1; i++) {
      const schwelle = (werte[i] + werte[i + 1]) / 2;
      const { links, rechts } = teile(punkte, m, schwelle);
      if (links.length === 0 || rechts.length === 0) continue;
      const u = unreinheitNachSplit(links, rechts, klassen);
      if (!best || u < best.unreinheit) {
        best = { merkmal: m, schwelle, unreinheit: u, gewinn: vorher - u };
      }
    }
  }
  return best;
}

/** Häufigste Klasse einer Menge. */
export function mehrheit(punkte, klassen = 2) {
  const c = new Array(klassen).fill(0);
  for (const p of punkte) c[p.k]++;
  let best = 0;
  for (let i = 1; i < c.length; i++) if (c[i] > c[best]) best = i;
  return best;
}

/**
 * Baut einen Entscheidungsbaum.
 *
 * @param {object[]} punkte Trainingsdaten
 * @param {object} opt { maxTiefe, minPunkte, klassen, merkmale }
 * @returns {object} Knoten: { blatt, klasse, anteile, merkmal, schwelle, links, rechts, tiefe, n }
 */
export function baueBaum(punkte, opt = {}) {
  const {
    maxTiefe = 3,
    minPunkte = 2,
    klassen = 2,
    merkmale = ["x", "y"],
    tiefe = 0,
    rng = null,
  } = opt;

  // Im Random Forest darf jeder Knoten nur eine zufällige Auswahl der
  // Merkmale betrachten (hier: eines der beiden).
  const erlaubt = rng
    ? [merkmale[Math.floor(rng() * merkmale.length)]]
    : merkmale;

  const knoten = {
    n: punkte.length,
    tiefe,
    klasse: mehrheit(punkte, klassen),
    anteile: anteile(punkte, klassen),
    gini: gini(punkte, klassen),
  };

  const rein = knoten.gini === 0;
  if (rein || tiefe >= maxTiefe || punkte.length < minPunkte) {
    knoten.blatt = true;
    return knoten;
  }

  const split = besterSplit(punkte, erlaubt, klassen);
  if (!split || split.gewinn <= 0) {
    knoten.blatt = true;
    return knoten;
  }

  const { links, rechts } = teile(punkte, split.merkmal, split.schwelle);
  knoten.blatt = false;
  knoten.merkmal = split.merkmal;
  knoten.schwelle = split.schwelle;
  knoten.gewinn = split.gewinn;
  knoten.links = baueBaum(links, { ...opt, tiefe: tiefe + 1 });
  knoten.rechts = baueBaum(rechts, { ...opt, tiefe: tiefe + 1 });
  return knoten;
}

/** Einen Punkt durch den Baum schicken; liefert das erreichte Blatt. */
export function laufeBaum(baum, p) {
  let knoten = baum;
  const pfad = [knoten];
  while (!knoten.blatt) {
    knoten =
      p[knoten.merkmal] <= knoten.schwelle ? knoten.links : knoten.rechts;
    pfad.push(knoten);
  }
  return { blatt: knoten, pfad };
}

/** Vorhersage eines Baums. */
export function baumVorhersage(baum, p) {
  return laufeBaum(baum, p).blatt.klasse;
}

/** Anzahl Blätter (= Anzahl Rechtecke im Merkmalsraum). */
export function blattZahl(baum) {
  return baum.blatt ? 1 : blattZahl(baum.links) + blattZahl(baum.rechts);
}

/**
 * Alle Rechtecke eines Baums — zum Einfärben des Merkmalsraums.
 * @returns {{x0,x1,y0,y1,klasse,n}[]}
 */
export function baumRechtecke(baum, bereich) {
  const out = [];
  const rek = (knoten, box) => {
    if (knoten.blatt) {
      out.push({ ...box, klasse: knoten.klasse, n: knoten.n });
      return;
    }
    if (knoten.merkmal === "x") {
      rek(knoten.links, { ...box, x1: Math.min(box.x1, knoten.schwelle) });
      rek(knoten.rechts, { ...box, x0: Math.max(box.x0, knoten.schwelle) });
    } else {
      rek(knoten.links, { ...box, y1: Math.min(box.y1, knoten.schwelle) });
      rek(knoten.rechts, { ...box, y0: Math.max(box.y0, knoten.schwelle) });
    }
  };
  rek(baum, {
    x0: bereich.xMin,
    x1: bereich.xMax,
    y0: bereich.yMin,
    y1: bereich.yMax,
  });
  return out;
}

/**
 * Alle Knoten eines Baums mit Pfadschlüssel («» , «L», «LR», …), Tiefe und
 * dem Rechteck, das sie im Merkmalsraum abdecken. Reihenfolge: Breitensuche,
 * also genau die Reihenfolge, in der ein Baum «wächst».
 */
export function knotenListe(baum, bereich) {
  const start = {
    knoten: baum,
    schluessel: "",
    eltern: null,
    zweig: null,
    box: {
      x0: bereich.xMin,
      x1: bereich.xMax,
      y0: bereich.yMin,
      y1: bereich.yMax,
    },
  };
  const out = [];
  const warteschlange = [start];
  while (warteschlange.length > 0) {
    const e = warteschlange.shift();
    out.push(e);
    const k = e.knoten;
    if (k.blatt) continue;
    const linksBox =
      k.merkmal === "x"
        ? { ...e.box, x1: Math.min(e.box.x1, k.schwelle) }
        : { ...e.box, y1: Math.min(e.box.y1, k.schwelle) };
    const rechtsBox =
      k.merkmal === "x"
        ? { ...e.box, x0: Math.max(e.box.x0, k.schwelle) }
        : { ...e.box, y0: Math.max(e.box.y0, k.schwelle) };
    warteschlange.push({
      knoten: k.links,
      schluessel: `${e.schluessel}L`,
      eltern: e.schluessel,
      zweig: "ja",
      box: linksBox,
    });
    warteschlange.push({
      knoten: k.rechts,
      schluessel: `${e.schluessel}R`,
      eltern: e.schluessel,
      zweig: "nein",
      box: rechtsBox,
    });
  }
  return out;
}

/**
 * Kopie des Baums, in der nur die Knoten aus `offen` noch Fragen stellen —
 * alle anderen werden zu Blättern. Damit lässt sich das Wachsen eines
 * fertig berechneten Baums Schritt für Schritt vorführen.
 */
export function beschneide(baum, offen, schluessel = "") {
  if (baum.blatt || !offen.has(schluessel)) {
    return { ...baum, blatt: true, links: undefined, rechts: undefined };
  }
  return {
    ...baum,
    blatt: false,
    links: beschneide(baum.links, offen, `${schluessel}L`),
    rechts: beschneide(baum.rechts, offen, `${schluessel}R`),
  };
}

/** Pfadschlüssel aller Knoten, die ein Punkt im Baum durchläuft. */
export function pfadSchluessel(baum, p) {
  const keys = [""];
  let k = baum;
  let s = "";
  while (!k.blatt) {
    const links = p[k.merkmal] <= k.schwelle;
    s += links ? "L" : "R";
    k = links ? k.links : k.rechts;
    keys.push(s);
  }
  return keys;
}

/* ── Random Forest ───────────────────────────────────────────────────── */

/** Bootstrap-Stichprobe: n-mal mit Zurücklegen ziehen. */
export function bootstrap(punkte, rng) {
  const out = [];
  for (let i = 0; i < punkte.length; i++) {
    out.push(punkte[Math.floor(rng() * punkte.length)]);
  }
  return out;
}

/**
 * Random Forest: viele Bäume auf je einer Zufallsstichprobe.
 * Zusätzlich darf jeder Baum nur eine zufällige Auswahl der Merkmale sehen.
 */
export function baueWald(punkte, opt = {}) {
  const {
    anzahl = 12,
    maxTiefe = 3,
    klassen = 2,
    seed = 42,
    merkmalsAuswahl = true,
  } = opt;
  const rng = mulberry32(seed);
  const baeume = [];
  for (let i = 0; i < anzahl; i++) {
    const stichprobe = bootstrap(punkte, rng);
    baeume.push(
      baueBaum(stichprobe, {
        maxTiefe,
        klassen,
        rng: merkmalsAuswahl ? rng : null,
      }),
    );
  }
  return baeume;
}

/** Mehrheitsentscheid des Waldes. */
export function waldVorhersage(baeume, p, klassen = 2) {
  const stimmen = new Array(klassen).fill(0);
  for (const b of baeume) stimmen[baumVorhersage(b, p)]++;
  let best = 0;
  for (let i = 1; i < stimmen.length; i++) {
    if (stimmen[i] > stimmen[best]) best = i;
  }
  return { klasse: best, stimmen, anteil: stimmen[best] / baeume.length };
}

/* ── k-nächste Nachbarn ──────────────────────────────────────────────── */

/** Die k nächsten Trainingspunkte, bereits nach Abstand sortiert. */
export function nachbarn(punkte, q, k, bereich) {
  return punkte
    .map((p) => ({ p, d: abstand(p, q, bereich) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, k);
}

/** Klassifikation durch Abstimmung der k nächsten Nachbarn. */
export function knnVorhersage(punkte, q, k, bereich, klassen = 2) {
  const nb = nachbarn(punkte, q, k, bereich);
  const stimmen = new Array(klassen).fill(0);
  for (const n of nb) stimmen[n.p.k]++;
  let best = 0;
  for (let i = 1; i < stimmen.length; i++) {
    if (stimmen[i] > stimmen[best]) best = i;
  }
  return { klasse: best, stimmen, nachbarn: nb };
}

/** k-NN für Zahlen: Mittelwert der Nachbarn statt Abstimmung. */
export function knnRegression(punkte, x, k) {
  const nb = [...punkte]
    .sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))
    .slice(0, k);
  return nb.reduce((s, p) => s + p.y, 0) / nb.length;
}

/* ── k-Means ─────────────────────────────────────────────────────────── */

/** Startzentren zufällig aus den Daten ziehen (ohne Wiederholung). */
export function startZentren(punkte, k, seed = 1) {
  const rng = mulberry32(seed);
  const indizes = new Set();
  while (indizes.size < Math.min(k, punkte.length)) {
    indizes.add(Math.floor(rng() * punkte.length));
  }
  return [...indizes].map((i, nr) => ({
    nr,
    x: punkte[i].x,
    y: punkte[i].y,
  }));
}

/** Schritt 1: jeden Punkt dem nächsten Zentrum zuordnen. */
export function zuordnen(punkte, zentren, bereich) {
  return punkte.map((p) => {
    let best = 0;
    let bestD = Number.POSITIVE_INFINITY;
    zentren.forEach((z, i) => {
      const d = abstand(p, z, bereich);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    return { ...p, cluster: best, d: bestD };
  });
}

/** Schritt 2: jedes Zentrum in den Schwerpunkt seiner Punkte schieben. */
export function verschiebeZentren(zugeordnet, zentren) {
  return zentren.map((z, i) => {
    const eigene = zugeordnet.filter((p) => p.cluster === i);
    if (eigene.length === 0) return z;
    return {
      nr: i,
      x: eigene.reduce((s, p) => s + p.x, 0) / eigene.length,
      y: eigene.reduce((s, p) => s + p.y, 0) / eigene.length,
    };
  });
}

/** Summe der quadrierten Abstände zum eigenen Zentrum (Qualitätsmass). */
export function streuung(zugeordnet) {
  return zugeordnet.reduce((s, p) => s + p.d * p.d, 0);
}

/** k-Means bis zur Konvergenz — für die Ellbogen-Kurve. */
export function kMeansFertig(punkte, k, bereich, seed = 1, maxSchritte = 50) {
  let zentren = startZentren(punkte, k, seed);
  let zugeordnet = zuordnen(punkte, zentren, bereich);
  for (let i = 0; i < maxSchritte; i++) {
    const neu = verschiebeZentren(zugeordnet, zentren);
    const bewegung = neu.reduce(
      (s, z, j) => s + Math.hypot(z.x - zentren[j].x, z.y - zentren[j].y),
      0,
    );
    zentren = neu;
    zugeordnet = zuordnen(punkte, zentren, bereich);
    if (bewegung < 1e-6) break;
  }
  return { zentren, zugeordnet, streuung: streuung(zugeordnet) };
}

/* ── Perzeptron (zum Vergleich) ──────────────────────────────────────── */

/**
 * Perzeptron auf den normierten Merkmalen — die Gerade aus der ersten
 * Lektion, hier nur als Vergleichsmodell.
 */
export function trainierePerzeptron(punkte, bereich, epochen = 300, lr = 0.1) {
  let w1 = 0;
  let w2 = 0;
  let b = 0;
  for (let e = 0; e < epochen; e++) {
    for (const p of punkte) {
      const n = normiere(p, bereich);
      const y = w1 * n.x + w2 * n.y + b >= 0 ? 1 : 0;
      const fehler = p.k - y;
      if (fehler === 0) continue;
      w1 += lr * fehler * n.x;
      w2 += lr * fehler * n.y;
      b += lr * fehler;
    }
  }
  return {
    w1,
    w2,
    b,
    vorhersage: (p) => {
      const n = normiere(p, bereich);
      return w1 * n.x + w2 * n.y + b >= 0 ? 1 : 0;
    },
  };
}

/* ── Bewertung ───────────────────────────────────────────────────────── */

/** Wahrheitsmatrix: matrix[wahr][vorhergesagt]. */
export function wahrheitsmatrix(punkte, vorhersage, klassen = 2) {
  const m = Array.from({ length: klassen }, () => new Array(klassen).fill(0));
  for (const p of punkte) m[p.k][vorhersage(p)]++;
  return m;
}

/** Anteil richtiger Vorhersagen. */
export function treffer(punkte, vorhersage) {
  if (punkte.length === 0) return 0;
  return punkte.filter((p) => vorhersage(p) === p.k).length / punkte.length;
}

/** Daten in Trainings- und Testmenge aufteilen. */
export function trainTestSplit(punkte, anteilTest = 0.3, seed = 2) {
  const rng = mulberry32(seed);
  const gemischt = [...punkte];
  for (let i = gemischt.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [gemischt[i], gemischt[j]] = [gemischt[j], gemischt[i]];
  }
  const grenze = Math.round(punkte.length * (1 - anteilTest));
  return { train: gemischt.slice(0, grenze), test: gemischt.slice(grenze) };
}

/* ── Regression ──────────────────────────────────────────────────────── */

/** Mittlerer quadratischer Fehler. */
export function mse(punkte, f) {
  if (punkte.length === 0) return 0;
  return punkte.reduce((s, p) => s + (f(p.x) - p.y) ** 2, 0) / punkte.length;
}

/** Mittlerer absoluter Fehler. */
export function mae(punkte, f) {
  if (punkte.length === 0) return 0;
  return punkte.reduce((s, p) => s + Math.abs(f(p.x) - p.y), 0) / punkte.length;
}

/** Bestimmtheitsmass R²: wie viel besser als der blosse Mittelwert? */
export function rQuadrat(punkte, f) {
  const mittel = punkte.reduce((s, p) => s + p.y, 0) / punkte.length;
  const rest = punkte.reduce((s, p) => s + (p.y - f(p.x)) ** 2, 0);
  const gesamt = punkte.reduce((s, p) => s + (p.y - mittel) ** 2, 0);
  return gesamt === 0 ? 1 : 1 - rest / gesamt;
}

/**
 * Methode der kleinsten Quadrate für eine Gerade — die geschlossene Lösung.
 * @returns {{m: number, b: number}} Steigung und Achsenabschnitt
 */
export function kleinsteQuadrate(punkte) {
  const n = punkte.length;
  const mx = punkte.reduce((s, p) => s + p.x, 0) / n;
  const my = punkte.reduce((s, p) => s + p.y, 0) / n;
  let oben = 0;
  let unten = 0;
  for (const p of punkte) {
    oben += (p.x - mx) * (p.y - my);
    unten += (p.x - mx) ** 2;
  }
  const m = unten === 0 ? 0 : oben / unten;
  return { m, b: my - m * mx };
}

/** Pearson-Korrelation zwischen x und y. */
export function korrelation(punkte) {
  const n = punkte.length;
  const mx = punkte.reduce((s, p) => s + p.x, 0) / n;
  const my = punkte.reduce((s, p) => s + p.y, 0) / n;
  let oben = 0;
  let sx = 0;
  let sy = 0;
  for (const p of punkte) {
    oben += (p.x - mx) * (p.y - my);
    sx += (p.x - mx) ** 2;
    sy += (p.y - my) ** 2;
  }
  return oben / Math.sqrt(sx * sy);
}

/** Lineares Gleichungssystem lösen (Gauss mit Spaltenpivot). */
function loese(A, b) {
  const n = b.length;
  const M = A.map((zeile, i) => [...zeile, b[i]]);
  for (let i = 0; i < n; i++) {
    let pivot = i;
    for (let j = i + 1; j < n; j++) {
      if (Math.abs(M[j][i]) > Math.abs(M[pivot][i])) pivot = j;
    }
    [M[i], M[pivot]] = [M[pivot], M[i]];
    if (Math.abs(M[i][i]) < 1e-12) continue;
    for (let j = i + 1; j < n; j++) {
      const f = M[j][i] / M[i][i];
      for (let k = i; k <= n; k++) M[j][k] -= f * M[i][k];
    }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = M[i][n];
    for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j];
    x[i] = Math.abs(M[i][i]) < 1e-12 ? 0 : s / M[i][i];
  }
  return x;
}

/**
 * Polynom-Regression vom Grad `grad`, optional mit Regularisierung
 * (Ridge: grosse Koeffizienten werden bestraft).
 *
 * @returns {number[]} Koeffizienten a0, a1, … (für a0 + a1 x + a2 x² + …)
 */
export function polynomFit(punkte, grad, lambda = 0, skala = 1) {
  const d = grad + 1;
  const A = Array.from({ length: d }, () => new Array(d).fill(0));
  const b = new Array(d).fill(0);
  for (const p of punkte) {
    const u = p.x / skala;
    const pot = [];
    for (let i = 0; i < d; i++) pot.push(u ** i);
    for (let i = 0; i < d; i++) {
      for (let j = 0; j < d; j++) A[i][j] += pot[i] * pot[j];
      b[i] += pot[i] * p.y;
    }
  }
  for (let i = 1; i < d; i++) A[i][i] += lambda;
  const koeff = loese(A, b);
  return { koeff, skala };
}

/** Wert eines Polynoms aus `polynomFit`. */
export function polynomWert({ koeff, skala }, x) {
  const u = x / skala;
  return koeff.reduce((s, a, i) => s + a * u ** i, 0);
}

/**
 * Regressionsbaum: derselbe Baum wie bei der Klassifikation, aber er
 * minimiert die Streuung der Zielwerte und sagt deren Mittelwert voraus.
 */
export function baueRegressionsBaum(punkte, maxTiefe = 2, minPunkte = 2) {
  const mittel = punkte.reduce((s, p) => s + p.y, 0) / punkte.length;
  const knoten = { n: punkte.length, wert: mittel };
  if (maxTiefe === 0 || punkte.length < minPunkte * 2) {
    knoten.blatt = true;
    return knoten;
  }
  const werte = [...new Set(punkte.map((p) => p.x))].sort((a, b) => a - b);
  let best = null;
  for (let i = 0; i < werte.length - 1; i++) {
    const schwelle = (werte[i] + werte[i + 1]) / 2;
    const links = punkte.filter((p) => p.x <= schwelle);
    const rechts = punkte.filter((p) => p.x > schwelle);
    if (links.length < minPunkte || rechts.length < minPunkte) continue;
    const f = (menge) => {
      const m = menge.reduce((s, p) => s + p.y, 0) / menge.length;
      return menge.reduce((s, p) => s + (p.y - m) ** 2, 0);
    };
    const fehler = f(links) + f(rechts);
    if (!best || fehler < best.fehler)
      best = { schwelle, fehler, links, rechts };
  }
  if (!best) {
    knoten.blatt = true;
    return knoten;
  }
  knoten.blatt = false;
  knoten.schwelle = best.schwelle;
  knoten.links = baueRegressionsBaum(best.links, maxTiefe - 1, minPunkte);
  knoten.rechts = baueRegressionsBaum(best.rechts, maxTiefe - 1, minPunkte);
  return knoten;
}

/** Vorhersage eines Regressionsbaums. */
export function regressionsBaumWert(baum, x) {
  let k = baum;
  while (!k.blatt) k = x <= k.schwelle ? k.links : k.rechts;
  return k.wert;
}

export { normiere };
