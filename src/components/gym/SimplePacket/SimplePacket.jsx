import { useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import useStageFullscreen from "../useStageFullscreen";
import style from "./SimplePacket.module.css";

/**
 * SimplePacket — «Was steht auf einem Paket, und wie viel Platz braucht das?»
 *
 * Gezeigt wird *ein* Paket aus einer Sendung (Nr. 2 von 4). Zwei Dinge sollen
 * gleichzeitig sichtbar werden:
 *
 *   1. **Welche Felder** es gibt — Absender, Empfänger, Sequenznummer, Länge,
 *      weitere Verwaltungsangaben, Daten. Jedes Feld ist anklickbar; rechts
 *      steht dann, wer es liest und wozu.
 *   2. **Wie viel Platz** jedes Feld belegt. Dafür liegt das Paket als Fläche
 *      da — wie in einem Hex-Editor: 32 Bytes pro Zeile, ein Kästchen ist ein
 *      Byte, eingefärbt nach Feld. Die 40 Bytes Etiketten füllen gerade mal
 *      die erste Zeile und ein Stück der zweiten; alles darunter ist Inhalt.
 *      Die Datenfläche ist nach unten offen und läuft aus.
 *
 * Bewusst *nicht* enthalten: echte Bitfelder, Flags, Optionen. Die 26 Bytes
 * übrige Verwaltungsangaben stehen als ein einziger Block da.
 */

// ─── Bühnenmasse ──────────────────────────────────────────────
const CANVAS_W = 1120;
const CANVAS_H = 640;

const IP_CLIENT = "84.12.7.3";
const IP_SERVER = "93.184.216.34";

/** Rahmengrösse und Aufteilung — bewusst gerundete, echte Grössen. */
const MTU = 1500;
const HEADER = 40; // IP-Kopf 20 B + TCP-Kopf 20 B
const PAYLOAD = MTU - HEADER; // 1460 B Nutzdaten

/** Byte-Fläche: Kästchen pro Zeile und Anzahl sichtbarer Zeilen. */
const COLS = 32;
const VISIBLE_ROWS = 21;

/** Das Stück Inhalt, das in diesem Paket steckt. */
const DATA_TEXT = "ommen!</h1><p>Schön, dass Sie da sind.</p> …";

// ─── Die Felder des Pakets ────────────────────────────────────
const FIELDS = [
  {
    id: "from",
    label: "Absender",
    layer: "Internetschicht",
    color: "var(--color-blue)",
    value: IP_SERVER,
    bytes: 4,
    byteNote: "4 Zahlen von 0 bis 255 — eine IPv4-Adresse passt in 4 Bytes.",
    reader: "Ihr Gerät — und zwar erst ganz am Ende.",
    why: "Damit klar ist, wohin die Antwort zurückgeht. Ohne Absender wüsste der Empfänger nicht, an wen er schreiben soll.",
    post: "Der Absender oben links auf dem Couvert.",
  },
  {
    id: "to",
    label: "Empfänger",
    layer: "Internetschicht",
    color: "var(--color-aqua)",
    value: IP_CLIENT,
    bytes: 4,
    byteNote: "Gleich aufgebaut wie der Absender: 4 Bytes.",
    reader: "Jeder Router auf dem Weg.",
    why: "Das einzige Feld, das die Router unterwegs überhaupt anschauen. Sie lesen die Zieladresse und reichen das Paket einen Schritt weiter.",
    post: "Die Adresse gross auf dem Couvert.",
  },
  {
    id: "seq",
    label: "Sequenznummer",
    layer: "Transportschicht",
    color: "var(--color-green)",
    value: "2 von 4",
    bytes: 4,
    byteNote:
      "4 Bytes reichen für über 4 Milliarden — die Nummerierung geht nie aus.",
    reader: "Die Transportschicht beim Empfänger.",
    why: "Sie sagt, das wievielte Stück der Sendung hier drinsteckt. Damit lassen sich Pakete, die durcheinander ankommen, wieder richtig sortieren — und fehlt eine Nummer, wird genau dieses Stück nachgefordert.",
    post: "Die Seitenzahl auf dem Briefblatt.",
  },
  {
    id: "len",
    label: "Länge",
    layer: "Internetschicht",
    color: "var(--color-orange)",
    value: `${MTU} B`,
    bytes: 2,
    byteNote: "2 Bytes reichen bis 65 535 — mehr wird ein Paket nie.",
    reader: "Der Empfänger.",
    why: "Sie sagt, wie lang dieses Paket insgesamt ist. Erst dadurch weiss der Empfänger, wo das Paket aufhört und wie viele Daten er auspacken muss.",
    post: "«Dieser Brief hat 3 Seiten.»",
  },
  {
    id: "rest",
    label: "Weitere Angaben",
    layer: "Internet + Transport",
    color: "var(--color-purple)",
    value: "Ports, Prüfsumme, TTL, Flags …",
    bytes: HEADER - 14,
    byteNote:
      "Alles zusammen: IP-Kopf 20 B + TCP-Kopf 20 B = 40 B Etiketten pro Paket.",
    reader: "Router und Transportschicht.",
    why: "Verwaltungsangaben, die wir hier nicht einzeln anschauen: Portnummern, eine Prüfsumme gegen Übertragungsfehler, ein Zähler gegen endlose Umwege. Das meiste davon kommt in späteren Lektionen.",
    post: "Das Kleingedruckte auf dem Couvert.",
  },
  {
    id: "data",
    label: "Daten",
    layer: "Anwendungsschicht",
    color: "var(--color-yellow)",
    value: DATA_TEXT,
    bytes: PAYLOAD,
    byteNote: `Was vom Rahmen übrig bleibt: ${MTU} B − ${HEADER} B = ${PAYLOAD} B.`,
    reader: "Nur das Programm ganz oben — hier der Browser.",
    why: "Der eigentliche Inhalt. Für die Router unterwegs ist er bedeutungslose Fracht — lesen könnten sie ihn trotzdem, denn er ist nicht verschlüsselt.",
    post: "Der Brief selbst, im Couvert.",
  },
];

/** Byte-Bereiche: an welcher Stelle im Paket liegt welches Feld? */
const RANGES = [];
let cursor = 0;
for (const f of FIELDS) {
  RANGES.push({ id: f.id, start: cursor, end: cursor + f.bytes });
  cursor += f.bytes;
}

const fieldAt = (i) => RANGES.find((r) => i >= r.start && i < r.end);

const fmt = (n) => n.toLocaleString("de-CH");
const hex4 = (n) => n.toString(16).padStart(4, "0");

export default function SimplePacket() {
  const [selected, setSelected] = useState("to");
  const [scale, setScale] = useState(1);

  const { fullscreen, setFullscreen, setAnchor, setOverlay, host, flowStyle } =
    useStageFullscreen();

  const field = FIELDS.find((f) => f.id === selected);
  const colorOf = (id) => FIELDS.find((f) => f.id === id).color;

  const shownBytes = VISIBLE_ROWS * COLS;
  const hiddenBytes = MTU - shownBytes;
  const headerPct = ((HEADER / MTU) * 100).toFixed(1).replace(".", ",");

  // ─── Skalierung auf die verfügbare Fläche ───────────────────
  useLayoutEffect(() => {
    if (!host) return;
    const measure = () => {
      const byW = host.clientWidth / CANVAS_W;
      const next = fullscreen
        ? Math.min(byW, host.clientHeight / CANVAS_H)
        : Math.min(byW, 1);
      setScale(next > 0 ? next : 1);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    return () => ro.disconnect();
  }, [host, fullscreen]);

  // ─── Die Byte-Fläche ────────────────────────────────────────
  const rows = [];
  for (let r = 0; r < VISIBLE_ROWS; r++) {
    const off = r * COLS;
    const cells = [];
    for (let c = 0; c < COLS; c++) {
      const i = off + c;
      const range = fieldAt(i);
      const id = range ? range.id : "data";
      const first = range && i === range.start;
      cells.push(
        <button
          key={`b-${i}`}
          type="button"
          className={`${style.cell} ${id === selected ? style.cellActive : ""} ${id === "data" ? style.cellData : ""} ${first ? style.cellFirst : ""}`}
          style={{ "--c": colorOf(id) }}
          onClick={() => setSelected(id)}
          title={`Byte ${i} · ${FIELDS.find((f) => f.id === id).label}`}
        />,
      );
    }
    rows.push(
      <div key={`r-${off}`} className={style.gridRow}>
        <span className={style.off}>{hex4(off)}</span>
        <span className={style.cells}>{cells}</span>
      </div>,
    );
  }

  // ─── Bühne ──────────────────────────────────────────────────
  const canvas = (
    <div className={style.canvas} style={{ transform: `scale(${scale})` }}>
      {/* Kopfzeile */}
      <div className={style.topBar}>
        <div className={style.question}>
          <span className={style.questionMark}>?</span>
          <p>
            Was steht auf einem Paket — und{" "}
            <strong>wie viel Platz braucht das</strong>?
          </p>
        </div>
        <span className={style.sendTag}>
          Antwort des Servers · {IP_SERVER} → {IP_CLIENT}
        </span>
        {fullscreen && (
          <span className={style.fsHint}>
            ← → Schritte · 1–9 direkt · Bild ↓ nächste Grafik
          </span>
        )}
        <button
          type="button"
          className={style.fsBtn}
          onClick={() => setFullscreen((v) => !v)}
        >
          {fullscreen ? "✕ Vollbild beenden" : "⛶ Vollbild"}
        </button>
      </div>

      <div className={style.stage}>
        {/* ── Links: Felderliste und Erklärung ─────────────── */}
        <div className={style.leftPane}>
          <div className={style.paneHead}>
            <strong>Paket Nr. 2 von 4</strong>
            <span>ein Feld anklicken</span>
          </div>

          <div className={style.fieldList}>
            {FIELDS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`${style.field} ${f.id === selected ? style.fieldActive : ""}`}
                style={{ "--c": f.color }}
                onClick={() => setSelected(f.id)}
              >
                <span className={style.fieldLabel}>
                  {f.label}
                  <span className={style.fieldLayer}>{f.layer}</span>
                </span>
                <span className={style.fieldBytes}>{fmt(f.bytes)} B</span>
              </button>
            ))}
          </div>

          <div className={style.infoCard} style={{ "--c": field.color }}>
            <div className={style.infoTop}>
              <span className={style.infoName}>{field.label}</span>
              <span className={style.infoValue}>{field.value}</span>
            </div>
            <div className={style.infoRow}>
              <span className={style.infoKey}>Wer liest es?</span>
              <span className={style.infoText}>{field.reader}</span>
            </div>
            <div className={style.infoRow}>
              <span className={style.infoKey}>Wozu?</span>
              <span className={style.infoText}>{field.why}</span>
            </div>
            <div className={style.infoRow}>
              <span className={style.infoKey}>Warum so viel Platz?</span>
              <span className={style.infoText}>{field.byteNote}</span>
            </div>
            <div className={style.infoRow}>
              <span className={style.infoKey}>Im Bild der Post</span>
              <span className={style.infoText}>{field.post}</span>
            </div>
          </div>
        </div>

        {/* ── Rechts: das Paket als Fläche ─────────────────── */}
        <div className={style.gridPane}>
          <div className={style.paneHead}>
            <strong>Das Paket als Fläche</strong>
            <span>
              1 Kästchen = 1 Byte · {COLS} Bytes pro Zeile · {fmt(MTU)} Bytes
              gesamt
            </span>
          </div>

          <div className={style.gridHead}>
            <span className={style.off} />
            <span className={style.cells}>
              {Array.from({ length: COLS }, (_, c) => (
                <span key={`h-${c.toString(16)}`} className={style.colHead}>
                  {c % 4 === 0 ? c.toString(16) : ""}
                </span>
              ))}
            </span>
          </div>

          <div className={style.gridBody}>
            {rows}
            <div className={style.fade} />
            <div className={style.openNote}>
              ↓ und so weiter: noch {fmt(hiddenBytes)} Bytes Daten bis Byte{" "}
              {fmt(MTU - 1)}
            </div>
          </div>

          <div className={style.legend}>
            <span className={style.legendItem}>
              <span
                className={style.swatch}
                style={{ "--c": "var(--color-purple)" }}
              />
              Etiketten: {fmt(HEADER)} B ({headerPct} %) — die erste Zeile und
              ein Stück der zweiten
            </span>
            <span className={style.legendItem}>
              <span
                className={style.swatch}
                style={{ "--c": "var(--color-yellow)" }}
              />
              Daten: {fmt(PAYLOAD)} B — alles Übrige
            </span>
          </div>
        </div>
      </div>

      <p className={style.status}>
        Die Fläche macht das Verhältnis sichtbar: Alle Etiketten zusammen
        belegen {fmt(HEADER)} von {fmt(MTU)} Bytes — {headerPct} %. Der
        Verwaltungsaufwand pro Paket ist also winzig; fast die ganze Fläche
        steht dem <strong>Inhalt</strong> zur Verfügung. Erst wenn die Pakete
        viel kleiner wären, würde sich das umkehren.
      </p>
    </div>
  );

  const frame = (
    <div
      className={style.scaler}
      style={{ width: CANVAS_W * scale, height: CANVAS_H * scale }}
    >
      {canvas}
    </div>
  );

  return (
    <div className={style.host} ref={setAnchor} style={flowStyle}>
      {fullscreen
        ? createPortal(
            <div className={style.overlay} ref={setOverlay}>
              {frame}
            </div>,
            document.body,
          )
        : frame}
    </div>
  );
}
