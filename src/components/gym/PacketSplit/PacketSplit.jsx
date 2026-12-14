import { useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import useStageFullscreen from "../useStageFullscreen";
import style from "./PacketSplit.module.css";

/**
 * PacketSplit — «Was wird da eigentlich zerschnitten?»
 *
 * Die Grafik zeigt den *Inhalt* einer Datei so, wie ein Hex-Editor ihn zeigt:
 * links die Bytes in Hexadezimal, rechts dieselben Bytes als Text. Darüber
 * gelegt ist die Aufteilung in Pakete — jedes Paket hat eine Farbe, der
 * Schnitt ist mitten im Byte-Strom sichtbar.
 *
 * Bewusst *nicht* enthalten: Reise, Verlust, Sortieren. Warum zerlegt werden
 * muss, hat `SharedChannel` davor gezeigt.
 *
 * Damit das auf den Bildschirm passt, arbeiten wir mit einer verkleinerten
 * Rahmengrösse (16/24/32 B statt 1500 B). Die echte Rechnung steht als
 * Fussnote daneben.
 *
 * Darstellung wie bei `RequestJourney`: feste Bühne (CANVAS_W × CANVAS_H),
 * die als Ganzes skaliert wird, plus Vollbild über ein Portal.
 */

// ─── Bühnenmasse ──────────────────────────────────────────────
const CANVAS_W = 1120;
const CANVAS_H = 640;

/** Echte Rahmengrösse — nur für die Fussnote. */
const REAL_MTU = 1500;

/** Bytes pro Zeile im Hex-Fenster. */
const ROW = 16;

/** Verkleinerte Rahmengrössen zum Ausprobieren. */
const CHUNKS = [16, 24, 32];

/** Farben der Pakete, der Reihe nach. */
const COLORS = [
  "var(--color-aqua)",
  "var(--color-blue)",
  "var(--color-purple)",
  "var(--color-orange)",
  "var(--color-green)",
];

const encoder = new TextEncoder();

/** Anfang einer JPEG-Datei: Kennung, dann Bilddaten. */
function photoBytes() {
  const head = [
    0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
    0x01, 0x00, 0x00, 0x48, 0x00, 0x48, 0x00, 0x00, 0xff, 0xdb, 0x00, 0x43,
    0x00, 0x08, 0x06, 0x06, 0x07, 0x06, 0x05, 0x08,
  ];
  const out = [...head];
  // Deterministische «Bilddaten», damit das Bild bei jedem Laden gleich ist.
  let x = 0x2f6b;
  while (out.length < 80) {
    x = (x * 1103515245 + 12345) & 0x7fffffff;
    out.push((x >> 16) & 0xff);
  }
  return Uint8Array.from(out);
}

const FILES = [
  {
    id: "request",
    label: "Anfrage",
    hint: "Eine Zeile Text — «HOLE startseite».",
    bytes: encoder.encode("HOLE startseite\n"),
    realSize: "15 B",
    realBytes: 15,
  },
  {
    id: "page",
    label: "Webseite",
    hint: "Ein Stück HTML, wie es ein Server zurückschickt.",
    bytes: encoder.encode(
      "<html>\n<h1>Hallo</h1>\n<p>Willkommen auf meiner Seite.</p>\n</html>\n",
    ),
    realSize: "6 KB",
    realBytes: 6000,
  },
  {
    id: "photo",
    label: "Foto",
    hint: "Der Anfang einer JPEG-Datei — kein Text, nur Bytes.",
    bytes: photoBytes(),
    realSize: "3 MB",
    realBytes: 3000000,
    truncated: true,
  },
];

const hex = (b) => b.toString(16).padStart(2, "0");
const ascii = (b) => (b >= 0x20 && b <= 0x7e ? String.fromCharCode(b) : ".");

function formatBytes(n) {
  return n.toLocaleString("de-CH");
}

// ─── Hauptkomponente ──────────────────────────────────────────
export default function PacketSplit() {
  const [fileIdx, setFileIdx] = useState(1);
  const [chunk, setChunk] = useState(24);
  const [scale, setScale] = useState(1);

  const { fullscreen, setFullscreen, setAnchor, setOverlay, host, flowStyle } =
    useStageFullscreen();

  const file = FILES[fileIdx];
  const data = file.bytes;
  const len = data.length;

  /** Zeilen des Hex-Fensters. */
  const rows = [];
  for (let off = 0; off < len; off += ROW) {
    rows.push(off);
  }

  /** Die Pakete, in die der Byte-Strom zerfällt. */
  const packets = [];
  for (let start = 0; start < len; start += chunk) {
    const end = Math.min(start + chunk, len);
    packets.push({
      nr: packets.length + 1,
      start,
      end,
      size: end - start,
      color: COLORS[packets.length % COLORS.length],
    });
  }

  const realTotal = Math.ceil(file.realBytes / REAL_MTU);

  // ─── Skalierung auf die verfügbare Fläche ───────────────────
  useLayoutEffect(() => {
    if (!host) return;
    const measure = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      const byW = w / CANVAS_W;
      const next = fullscreen ? Math.min(byW, h / CANVAS_H) : Math.min(byW, 1);
      setScale(next > 0 ? next : 1);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    return () => ro.disconnect();
  }, [host, fullscreen]);

  // ─── Statuszeile ────────────────────────────────────────────
  let status;
  if (file.id === "photo") {
    status =
      "Ein Foto ist kein Text — die Textspalte zeigt nur Punkte. Für die Leitung spielt das keine Rolle: Sie zerschneidet einfach den Byte-Strom.";
  } else if (packets.length === 1) {
    status = `Diese Datei ist kleiner als ein Rahmen (${chunk} B): Alle ${len} Bytes passen in ein einziges Paket.`;
  } else {
    status = `${len} Bytes, geschnitten alle ${chunk} Bytes → ${packets.length} Pakete. Der Schnitt fragt nicht nach dem Inhalt: Er fällt genau dort, wo der Rahmen voll ist.`;
  }

  /** Eine Byte-Zelle im Hex-Fenster. */
  const cellProps = (i) => {
    const p = packets[Math.floor(i / chunk)];
    return {
      className: `${style.cell} ${i % chunk === 0 && i % ROW !== 0 ? style.cellCut : ""}`,
      style: { "--c": p.color },
    };
  };

  // ─── Bühne ──────────────────────────────────────────────────
  const canvas = (
    <div className={style.canvas} style={{ transform: `scale(${scale})` }}>
      {/* Kopfzeile */}
      <div className={style.topBar}>
        <div className={style.question}>
          <span className={style.questionMark}>?</span>
          <p>
            Was wird da eigentlich <strong>zerschnitten</strong>?
          </p>
        </div>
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

      {/* Steuerung */}
      <div className={style.controls}>
        <span className={style.ctrlLabel}>Datei</span>
        {FILES.map((f, i) => (
          <button
            key={f.id}
            type="button"
            className={`${style.choice} ${i === fileIdx ? style.choiceActive : ""}`}
            onClick={() => setFileIdx(i)}
            title={f.hint}
          >
            {f.label}
          </button>
        ))}
        <span className={style.spacer} />
        <span className={style.ctrlLabel}>Rahmengrösse</span>
        {CHUNKS.map((c) => (
          <button
            key={c}
            type="button"
            className={`${style.choice} ${c === chunk ? style.choiceActive : ""}`}
            onClick={() => setChunk(c)}
          >
            {c} B
          </button>
        ))}
        <span className={style.mtuTag}>echt: {REAL_MTU} B</span>
      </div>

      <div className={style.stage}>
        {/* ── Links: der Inhalt als Hex-Fenster ────────────── */}
        <div className={style.hexPane}>
          <div className={style.paneHead}>
            <strong>Inhalt</strong>
            <span>
              {file.label} · {formatBytes(len)} Bytes
            </span>
          </div>

          <div className={style.hexHead}>
            <span className={style.off}>Offset</span>
            <span className={style.hexCols}>
              {Array.from({ length: ROW }, (_, i) => (
                <span key={`h${i.toString(16)}`} className={style.cellHead}>
                  {i.toString(16).padStart(2, "0")}
                </span>
              ))}
            </span>
            <span className={style.textCol}>Text</span>
          </div>

          <div className={style.hexBody}>
            {rows.map((off) => (
              <div key={`row-${off}`} className={style.row}>
                <span className={style.off}>
                  {off.toString(16).padStart(4, "0")}
                </span>
                <span className={style.hexCols}>
                  {Array.from({ length: ROW }, (_, k) => {
                    const i = off + k;
                    if (i >= len)
                      return (
                        <span key={`e-${i}`} className={style.cellEmpty}>
                          ··
                        </span>
                      );
                    return (
                      <span key={`b-${i}`} {...cellProps(i)}>
                        {hex(data[i])}
                      </span>
                    );
                  })}
                </span>
                <span className={style.textCol}>
                  {Array.from({ length: ROW }, (_, k) => {
                    const i = off + k;
                    if (i >= len)
                      return (
                        <span key={`te-${i}`} className={style.charEmpty}>
                          {" "}
                        </span>
                      );
                    const p = packets[Math.floor(i / chunk)];
                    return (
                      <span
                        key={`t-${i}`}
                        className={`${style.char} ${i % chunk === 0 && i % ROW !== 0 ? style.cellCut : ""}`}
                        style={{ "--c": p.color }}
                      >
                        {ascii(data[i])}
                      </span>
                    );
                  })}
                </span>
              </div>
            ))}
            {file.truncated && (
              <div className={style.more}>
                … die Datei geht noch rund 3 Millionen Bytes weiter
              </div>
            )}
          </div>
        </div>

        {/* ── Rechts: daraus werden Pakete ─────────────────── */}
        <div className={style.pktPane}>
          <div className={style.paneHead}>
            <strong>Pakete</strong>
            <span>je höchstens {chunk} Bytes</span>
          </div>

          <div className={style.pktList}>
            {packets.map((p) => (
              <div
                key={`p-${p.nr}`}
                className={style.pkt}
                style={{ "--c": p.color }}
              >
                <span className={style.pktNr}>Nr. {p.nr}</span>
                <span className={style.pktSize}>{p.size} B</span>
                <span className={style.pktHex}>
                  {Array.from(data.slice(p.start, p.end), hex).join(" ")}
                </span>
                <span className={style.pktText}>
                  {Array.from(data.slice(p.start, p.end), ascii).join("")}
                </span>
              </div>
            ))}
            {file.truncated && (
              <div className={style.pktRest}>… und so weiter bis zum Ende</div>
            )}
          </div>

          <div className={style.realBox}>
            <span className={style.realLabel}>In Wirklichkeit</span>
            <span className={style.realMath}>
              {formatBytes(file.realBytes)} B ÷ {formatBytes(REAL_MTU)} B ={" "}
              <strong>
                {formatBytes(realTotal)} {realTotal === 1 ? "Paket" : "Pakete"}
              </strong>
            </span>
            <span className={style.realNote}>
              ({file.label}, {file.realSize})
            </span>
          </div>
        </div>
      </div>

      <p className={style.status}>{status}</p>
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
