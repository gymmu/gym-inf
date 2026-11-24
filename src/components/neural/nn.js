/**
 * Minimales neuronales Netz (MLP) in reinem JavaScript.
 *
 * Bewusst klein gehalten: vorwärts rechnen, Fehler zurückrechnen,
 * Gewichte mit Gradient Descent anpassen. Mehr steckt nicht dahinter.
 */

/** Deterministischer Zufallsgenerator (damit Beispiele reproduzierbar sind). */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Standardnormalverteilte Zufallszahl (Box-Muller). */
function gauss(rng) {
  const u = Math.max(rng(), 1e-9);
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/**
 * Erzeugt ein Netz.
 *
 * @param {number[]} sizes z.B. [64, 16, 10]
 * @param {"softmax"|"sigmoid"|"linear"} out Ausgabefunktion
 * @param {() => number} rng Zufallsgenerator
 */
export function createNet(sizes, out = "softmax", rng = mulberry32(1)) {
  const W = [];
  const b = [];
  for (let l = 1; l < sizes.length; l++) {
    const fanIn = sizes[l - 1];
    const scale = Math.sqrt(2 / fanIn);
    const w = new Float64Array(sizes[l] * fanIn);
    for (let i = 0; i < w.length; i++) w[i] = gauss(rng) * scale;
    W.push(w);
    b.push(new Float64Array(sizes[l]));
  }
  return { sizes, out, W, b };
}

function relu(z) {
  return Math.max(z, 0);
}

function applyOut(kind, z) {
  if (kind === "linear") return z.slice();
  if (kind === "sigmoid") return z.map((v) => 1 / (1 + Math.exp(-v)));
  const max = Math.max(...z);
  const e = z.map((v) => Math.exp(v - max));
  const sum = e.reduce((a, v) => a + v, 0);
  return e.map((v) => v / sum);
}

/**
 * Vorwärtsdurchlauf.
 *
 * @returns {number[][]} Aktivierungen jeder Schicht, inkl. Eingabe
 */
export function forward(net, x) {
  const acts = [Array.from(x)];
  const last = net.W.length - 1;
  for (let l = 0; l <= last; l++) {
    const inp = acts[l];
    const n = net.sizes[l + 1];
    const m = net.sizes[l];
    const z = new Array(n);
    for (let i = 0; i < n; i++) {
      let s = net.b[l][i];
      const base = i * m;
      for (let j = 0; j < m; j++) s += net.W[l][base + j] * inp[j];
      z[i] = s;
    }
    acts.push(l === last ? applyOut(net.out, z) : z.map(relu));
  }
  return acts;
}

/** Ausgabe des Netzes für eine Eingabe. */
export function predict(net, x) {
  const acts = forward(net, x);
  return acts[acts.length - 1];
}

/** Index des grössten Wertes. */
export function argmax(arr) {
  let best = 0;
  for (let i = 1; i < arr.length; i++) if (arr[i] > arr[best]) best = i;
  return best;
}

/**
 * Ein Gradient-Descent-Schritt über einen Mini-Batch.
 *
 * Für Softmax + Cross-Entropy ebenso wie für Linear + MSE gilt am Ausgang
 * dieselbe einfache Formel: delta = Ausgabe - Ziel.
 *
 * @param {object} net
 * @param {{x: number[], y: number[]}[]} batch Ziel als Vektor (one-hot oder Wert)
 * @param {number} lr Lernrate
 * @returns {number} mittlerer Fehler (Loss) vor dem Schritt
 */
export function trainBatch(net, batch, lr) {
  const L = net.W.length;
  const gW = net.W.map((w) => new Float64Array(w.length));
  const gb = net.b.map((v) => new Float64Array(v.length));
  let loss = 0;

  for (const sample of batch) {
    const acts = forward(net, sample.x);
    const out = acts[L];
    const y = sample.y;

    // Loss
    if (net.out === "linear") {
      for (let i = 0; i < out.length; i++) loss += (out[i] - y[i]) ** 2;
    } else {
      for (let i = 0; i < out.length; i++) {
        if (y[i] > 0) loss -= y[i] * Math.log(Math.max(out[i], 1e-12));
      }
    }

    // delta der Ausgabeschicht
    let delta = out.map((v, i) => v - y[i]);

    for (let l = L - 1; l >= 0; l--) {
      const inp = acts[l];
      const m = net.sizes[l];
      for (let i = 0; i < delta.length; i++) {
        const d = delta[i];
        if (d === 0) continue;
        const base = i * m;
        for (let j = 0; j < m; j++) gW[l][base + j] += d * inp[j];
        gb[l][i] += d;
      }
      if (l > 0) {
        const prev = new Array(m).fill(0);
        for (let i = 0; i < delta.length; i++) {
          const base = i * m;
          for (let j = 0; j < m; j++) prev[j] += net.W[l][base + j] * delta[i];
        }
        // Ableitung von ReLU
        for (let j = 0; j < m; j++) if (acts[l][j] <= 0) prev[j] = 0;
        delta = prev;
      }
    }
  }

  const n = Math.max(batch.length, 1);
  for (let l = 0; l < L; l++) {
    for (let i = 0; i < net.W[l].length; i++)
      net.W[l][i] -= (lr * gW[l][i]) / n;
    for (let i = 0; i < net.b[l].length; i++)
      net.b[l][i] -= (lr * gb[l][i]) / n;
  }
  return loss / n;
}

/** Kopiert ein Netz (für React-State-Updates). */
export function cloneNet(net) {
  return {
    sizes: net.sizes,
    out: net.out,
    W: net.W.map((w) => Float64Array.from(w)),
    b: net.b.map((v) => Float64Array.from(v)),
  };
}

/** Mischt ein Array in-place. */
export function shuffle(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
