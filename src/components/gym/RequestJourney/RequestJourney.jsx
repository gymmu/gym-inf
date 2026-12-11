import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import style from "./RequestJourney.module.css";

/**
 * RequestJourney — «Was passiert, wenn ich einen Link anklicke?»
 *
 * Einstiegs-Version für die FMS: bewusst einfach gehalten.
 *   - Kein HTTP, sondern ein selbst erfundenes Mini-Protokoll (HOLE / HIER).
 *   - Die Kodierung wird explizit über die ASCII-Tabelle gezeigt.
 *   - Alles passt in *ein* Paket — Hinweg wie Rückweg.
 *
 * Darstellung: Die ganze Grafik wird auf einer Bühne mit fixer Grösse
 * (CANVAS_W × CANVAS_H) aufgebaut und als Ganzes skaliert. Dadurch sieht das
 * Layout auf jeder Bildschirmbreite identisch aus und springt beim Wechseln
 * der Schritte nicht herum (wichtig für Video-Aufnahmen).
 */

// ─── Bühnenmasse (16:9) ───────────────────────────────────────
const CANVAS_W = 1120;
const CANVAS_H = 630;

// ─── Inhalte ──────────────────────────────────────────────────
const URL_TEXT = "schule.ch → startseite";

/** Unser Mini-Protokoll: eine Zeile Text. */
const REQUEST_TEXT = "HOLE startseite";
/** Die Antwort ist die Seite selbst — ganz einfaches HTML. */
const RESPONSE_TEXT = "<h1>Willkommen!</h1>";

const PAGE_TITLE = "Willkommen!";

const IP_CLIENT = "84.12.7.3";
const IP_SERVER = "93.184.216.34";

// ─── Hilfsfunktionen ──────────────────────────────────────────
function toBits(ch) {
  return ch.charCodeAt(0).toString(2).padStart(8, "0");
}

/** Text → [{ id, ch, code, bits }] */
function encode(text) {
  return text.split("").map((ch, i) => ({
    id: `c${i}`,
    ch,
    code: ch.charCodeAt(0),
    bits: toBits(ch),
  }));
}

/** 8 Bits als zwei Vierergruppen: «0100 1000». */
function groupBits(bits) {
  return `${bits.slice(0, 4)} ${bits.slice(4)}`;
}

const ASCII_FIRST = 32;
const ASCII_LAST = 126;
const ASCII_CODES = Array.from(
  { length: ASCII_LAST - ASCII_FIRST + 1 },
  (_, i) => ASCII_FIRST + i,
);

// ─── Netzplan ─────────────────────────────────────────────────
const PC = { x: 95, y: 150 };
const SERVER = { x: 985, y: 150 };
const ROUTERS = [
  { idx: 0, x: 540, y: 52, label: "Router A" },
  { idx: 1, x: 540, y: 150, label: "Router B" },
  { idx: 2, x: 540, y: 248, label: "Router C" },
];
const ROUTE_COLORS = ["#fe8019", "#d3869b", "#8ec07c"];

/** Zufälliger Router — aber nie derselbe wie beim letzten Mal. */
function pickRoute(prev) {
  const options = ROUTERS.map((r) => r.idx).filter((i) => i !== prev);
  return options[Math.floor(Math.random() * options.length)];
}

const TRAVEL_MS = 4200;

// ─── Schritte ─────────────────────────────────────────────────
const STEPS = [
  {
    id: "click",
    layers: [],
    title: "Du klickst auf einen Link",
    lead: "Dein Computer kennt jetzt nur eine Adresse. Die Seite selbst liegt auf einem fremden Computer.",
  },
  {
    id: "request",
    layers: ["app"],
    title: "Der Browser schreibt eine Anfrage",
    lead: "Die Anfrage ist reiner Text: eine kurze Zeile, die der Server versteht.",
  },
  {
    id: "ascii",
    layers: ["app"],
    title: "Jedes Zeichen bekommt seine ASCII-Nummer",
    lead: "Die ASCII-Tabelle sagt, welche Zahl zu welchem Zeichen gehört.",
  },
  {
    id: "bits",
    layers: ["app"],
    title: "Jede Nummer wird zu 8 Bits",
    lead: "Ein Kabel kennt nur zwei Zustände: Strom an (1) und Strom aus (0).",
  },
  {
    id: "packet",
    layers: ["tra", "net"],
    title: "Alles kommt in ein Paket",
    lead: "Bits allein finden den Weg nicht. Sie brauchen ein Etikett mit Absender und Empfänger.",
  },
  {
    id: "travel-out",
    layers: ["net", "link"],
    title: "Das Paket reist zum Server",
    lead: "Jeder Router schaut auf die Zieladresse und reicht das Paket einen Schritt weiter.",
    travel: "out",
  },
  {
    id: "server",
    layers: ["link", "net", "tra", "app"],
    title: "Der Server versteht die Anfrage",
    lead: "Paket öffnen, Bits zurück in Text verwandeln, Antwort schicken: die Seite als HTML.",
  },
  {
    id: "travel-back",
    layers: ["net", "link"],
    title: "Die Antwort reist zurück",
    lead: "Gleiches Spiel, ein Paket — nur Absender und Empfänger sind vertauscht.",
    travel: "back",
  },
  {
    id: "render",
    layers: ["link", "net", "tra", "app"],
    title: "Der Browser zeigt die Seite an",
    lead: "Bits zu Text, HTML lesen, Seite darstellen — fertig.",
  },
];

// ─── Schichten (vereinfachtes Schichtenmodell) ────────────────
const LAYER_INFO = {
  app: { name: "Anwendungsschicht", color: "var(--color-yellow)" },
  tra: { name: "Transportschicht", color: "var(--color-aqua)" },
  net: { name: "Internetschicht", color: "var(--color-blue)" },
  link: { name: "Netzzugangsschicht", color: "var(--color-green)" },
};

// ─── Kleine Bausteine ─────────────────────────────────────────
function LayerChips({ ids }) {
  if (!ids || ids.length === 0) return null;
  return (
    <div className={style.layerChips}>
      <span className={style.layerChipsLabel}>Schicht:</span>
      {ids.map((id) => (
        <span
          key={id}
          className={style.layerChip}
          style={{ "--c": LAYER_INFO[id].color }}
        >
          {LAYER_INFO[id].name}
        </span>
      ))}
    </div>
  );
}

function BitRow({ bits }) {
  const cells = bits
    .split("")
    .map((b, j) => ({ id: `b${j}`, b, gap: j === 3 }));
  return (
    <div className={style.bitRow}>
      {cells.map((cell) => (
        <span
          key={cell.id}
          className={`${style.bit} ${cell.b === "1" ? style.bitOn : ""} ${cell.gap ? style.bitGap : ""}`}
        >
          {cell.b}
        </span>
      ))}
    </div>
  );
}

function AsciiTable({ highlight }) {
  const used = new Set(highlight.split("").map((c) => c.charCodeAt(0)));
  return (
    <div className={style.asciiTable}>
      {ASCII_CODES.map((c) => (
        <div
          key={c}
          className={`${style.asciiCell} ${used.has(c) ? style.asciiCellOn : ""}`}
        >
          <span className={style.asciiChar}>
            {c === 32 ? "␣" : String.fromCharCode(c)}
          </span>
          <span className={style.asciiCode}>{c}</span>
        </div>
      ))}
    </div>
  );
}

/** Zeichen → Nummer (→ Bits) als Spaltenstreifen. */
function EncodeStrip({ text, showBits }) {
  const chars = encode(text);
  return (
    <div className={style.encodeStrip}>
      {chars.map((c) => (
        <div key={c.id} className={style.encodeCol}>
          <div
            className={`${style.charBox} ${c.ch === " " ? style.charSpace : ""}`}
          >
            {c.ch === " " ? "␣" : c.ch}
          </div>
          <div className={style.arrowDown}>↓</div>
          <div className={style.asciiBox}>{c.code}</div>
          {showBits && (
            <>
              <div className={style.arrowDown}>↓</div>
              <BitRow bits={c.bits} />
            </>
          )}
        </div>
      ))}
    </div>
  );
}

/** Bits als saubere Byte-Blöcke: Zeichen oben, 8 Bits in zwei Vierergruppen. */
function ByteGrid({ text, max }) {
  const chars = encode(text);
  const shown = typeof max === "number" ? chars.slice(0, max) : chars;
  const rest = chars.length - shown.length;
  return (
    <div className={style.byteGrid}>
      {shown.map((c) => (
        <div key={c.id} className={style.byte}>
          <span className={style.byteChar}>{c.ch === " " ? "␣" : c.ch}</span>
          <span className={style.byteBits}>{groupBits(c.bits)}</span>
        </div>
      ))}
      {rest > 0 && <div className={style.byteMore}>… + {rest} Bytes</div>}
    </div>
  );
}

function Packet({ text, from, to, color, label, max }) {
  return (
    <div className={style.packet} style={{ "--pkt": color }}>
      <div className={style.packetHead}>
        <span>📦 {label}</span>
        <span>{text.length * 8} Bits Inhalt</span>
      </div>
      <div className={style.packetMeta}>
        <span>
          <b>Absender:</b> {from}
        </span>
        <span>
          <b>Empfänger:</b> {to}
        </span>
      </div>
      <div className={style.packetBody}>
        <ByteGrid text={text} max={max} />
      </div>
      <div className={style.packetFoot}>
        das bedeutet: <code>{text}</code>
      </div>
    </div>
  );
}

// ─── Hauptkomponente ──────────────────────────────────────────
export default function RequestJourney() {
  const [stepIdx, setStepIdx] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [routeIdx, setRouteIdx] = useState(() => pickRoute(-1));
  const [playId, setPlayId] = useState(0);
  const [progress, setProgress] = useState(0);
  const [scale, setScale] = useState(1);
  const [host, setHost] = useState(null);

  const rafRef = useRef(null);
  const startRef = useRef(null);

  const step = STEPS[stepIdx];
  const travelDir = step.travel ?? null;
  const isTravel = Boolean(travelDir);
  const outbound = step.travel === "out";
  const router = ROUTERS[routeIdx];
  const routeColor = ROUTE_COLORS[routeIdx];

  const go = useCallback(
    (delta) =>
      setStepIdx((i) => Math.min(STEPS.length - 1, Math.max(0, i + delta))),
    [],
  );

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

  // ─── Animation ──────────────────────────────────────────────
  const play = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    startRef.current = null;
    setProgress(0);
    const tick = (now) => {
      if (startRef.current === null) startRef.current = now;
      const p = Math.min((now - startRef.current) / TRAVEL_MS, 1);
      setProgress(p);
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  /** Paket losschicken: zufälliger Router, Animation von vorne. */
  const send = useCallback(() => {
    setRouteIdx((prev) => pickRoute(prev));
    setPlayId((n) => n + 1);
  }, []);

  // Beim Betreten eines Reise-Schritts automatisch senden.
  useEffect(() => {
    if (!travelDir) {
      cancelAnimationFrame(rafRef.current);
      setProgress(0);
      return;
    }
    send();
  }, [travelDir, send]);

  useEffect(() => {
    if (!isTravel || playId === 0) return;
    play();
    return () => cancelAnimationFrame(rafRef.current);
  }, [playId, isTravel, play]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  // ─── Tastatur im Vollbild ───────────────────────────────────
  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setFullscreen(false);
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        go(1);
      }
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [fullscreen, go]);

  // ─── Paketposition ──────────────────────────────────────────
  const from = outbound ? PC : SERVER;
  const dest = outbound ? SERVER : PC;
  let pktX = from.x;
  let pktY = from.y;
  if (progress < 0.5) {
    const t = progress / 0.5;
    pktX = from.x + (router.x - from.x) * t;
    pktY = from.y + (router.y - from.y) * t;
  } else {
    const t = (progress - 0.5) / 0.5;
    pktX = router.x + (dest.x - router.x) * t;
    pktY = router.y + (dest.y - router.y) * t;
  }
  const arrived = progress >= 1;

  // ─── Bühne ──────────────────────────────────────────────────
  const canvas = (
    <div className={style.canvas} style={{ transform: `scale(${scale})` }}>
      <div className={style.topBar}>
        <div className={style.question}>
          <span className={style.questionMark}>?</span>
          <p>
            Wie kommt eine Seite von einem <strong>fremden Computer</strong> auf
            meinen Bildschirm?
          </p>
        </div>
        <button
          type="button"
          className={style.fsBtn}
          onClick={() => setFullscreen((v) => !v)}
        >
          {fullscreen ? "✕ Vollbild beenden" : "⛶ Vollbild"}
        </button>
      </div>

      <ol className={style.stepBar}>
        {STEPS.map((s, i) => (
          <li key={s.id}>
            <button
              type="button"
              className={`${style.stepDot} ${i === stepIdx ? style.stepDotActive : ""} ${i < stepIdx ? style.stepDotDone : ""}`}
              onClick={() => setStepIdx(i)}
              title={s.title}
            >
              {i + 1}
            </button>
          </li>
        ))}
      </ol>

      <div className={style.stepHead}>
        <div className={style.stepHeadRow}>
          <h4>
            Schritt {stepIdx + 1}: {step.title}
          </h4>
          <LayerChips ids={step.layers} />
        </div>
        <p>{step.lead}</p>
      </div>

      <div className={style.stage}>
        {/* 1 ─ Klick */}
        {step.id === "click" && (
          <div className={style.twoCol}>
            <div className={style.browser}>
              <div className={style.browserBar}>
                <span className={style.dots}>
                  <i />
                  <i />
                  <i />
                </span>
                <span className={style.urlBar}>{URL_TEXT}</span>
              </div>
              <div className={style.browserBody}>
                <p className={style.clickLine}>
                  Du klickst auf <span className={style.link}>Startseite</span>{" "}
                  <span className={style.cursor}>🖱️</span>
                </p>
              </div>
            </div>
            <div className={style.panel}>
              <div className={style.panelTitle}>Das Problem</div>
              <ul className={style.explainList}>
                <li>Die Seite liegt nicht auf deinem Computer.</li>
                <li>
                  Sie liegt auf einem <strong>Server</strong> — einem Computer,
                  der rund um die Uhr läuft und wartet, bis er gefragt wird.
                </li>
                <li>
                  Dein Computer muss ihn also <em>anschreiben</em> — mit einer
                  Nachricht, die durch ein Kabel passt.
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* 2 ─ Anfrage */}
        {step.id === "request" && (
          <div className={style.twoCol}>
            <div className={style.panel}>
              <div className={style.panelTitle}>Was dein Computer schickt</div>
              <div className={style.bigCode}>{REQUEST_TEXT}</div>
              <p className={style.muted}>
                Das ist alles: <strong>{REQUEST_TEXT.length} Zeichen</strong>{" "}
                Text.
              </p>
            </div>
            <div className={style.panel}>
              <div className={style.panelTitle}>Warum geht das so einfach?</div>
              <ul className={style.explainList}>
                <li>Beide Seiten haben sich auf feste Wörter geeinigt.</li>
                <li>
                  Eine solche Abmachung nennt man <strong>Protokoll</strong>.
                </li>
                <li>
                  Der Server liest <code>HOLE startseite</code> und weiss: Diese
                  Seite soll ich schicken.
                </li>
              </ul>
              <p className={style.muted}>
                Echte Browser schreiben etwas mehr in die Anfrage — das Prinzip
                bleibt genau dieses.
              </p>
            </div>
          </div>
        )}

        {/* 3 ─ ASCII */}
        {step.id === "ascii" && (
          <div className={style.column}>
            <div className={style.sectionLabel}>
              ASCII-Tabelle — jedes Zeichen hat eine feste Nummer
            </div>
            <AsciiTable highlight={REQUEST_TEXT} />
            <div className={style.sectionLabel}>
              Nachschlagen für <code>{REQUEST_TEXT}</code>
            </div>
            <EncodeStrip text={REQUEST_TEXT} showBits={false} />
          </div>
        )}

        {/* 4 ─ Bits */}
        {step.id === "bits" && (
          <div className={style.column}>
            <EncodeStrip text={REQUEST_TEXT} showBits />
            <div className={style.countBox}>
              <span>
                <strong>{REQUEST_TEXT.length} Zeichen</strong> × 8 Bits ={" "}
                <strong>{REQUEST_TEXT.length * 8} Bits</strong>
              </span>
              <span className={style.muted}>
                Jede Nummer wird im Zweiersystem geschrieben, immer mit 8
                Stellen — das ist ein <strong>Byte</strong>. Zur besseren
                Lesbarkeit zeigen wir es in zwei Vierergruppen.
              </span>
            </div>
          </div>
        )}

        {/* 5 ─ Paket */}
        {step.id === "packet" && (
          <div className={style.twoCol}>
            <Packet
              text={REQUEST_TEXT}
              from={`${IP_CLIENT} (du)`}
              to={`${IP_SERVER} (Server)`}
              color={ROUTE_COLORS[1]}
              label="Anfrage"
            />
            <div className={style.panel}>
              <div className={style.panelTitle}>Warum ein Paket?</div>
              <ul className={style.explainList}>
                <li>
                  Die Bits allein sagen niemandem, <em>wohin</em> sie sollen.
                </li>
                <li>
                  Darum kommt vorne ein Etikett dran: Absender- und
                  Empfänger-Adresse (die <strong>IP-Adressen</strong>).
                </li>
                <li>
                  Unsere Nachricht ist kurz — sie passt vollständig in{" "}
                  <strong>ein einziges Paket</strong>.
                </li>
              </ul>
              <p className={style.muted}>
                Grosse Dateien wie Bilder oder Videos passen nicht in ein Paket.
                Sie werden in viele Pakete zerlegt und am Ziel wieder
                zusammengesetzt.
              </p>
            </div>
          </div>
        )}

        {/* 6 + 8 ─ Reise */}
        {isTravel && (
          <div className={style.travel}>
            <svg
              viewBox="0 0 1080 300"
              className={style.map}
              aria-label="Weg des Pakets durch das Netz"
            >
              <title>Weg des Pakets durch das Netz</title>
              {ROUTERS.map((r) => {
                const on = r.idx === routeIdx;
                return (
                  <g key={r.label} opacity={on ? 1 : 0.15}>
                    <line
                      x1={PC.x}
                      y1={PC.y}
                      x2={r.x}
                      y2={r.y}
                      stroke={ROUTE_COLORS[r.idx]}
                      strokeWidth={2.5}
                      strokeDasharray="7 6"
                      opacity={0.6}
                    />
                    <line
                      x1={r.x}
                      y1={r.y}
                      x2={SERVER.x}
                      y2={SERVER.y}
                      stroke={ROUTE_COLORS[r.idx]}
                      strokeWidth={2.5}
                      strokeDasharray="7 6"
                      opacity={0.6}
                    />
                  </g>
                );
              })}

              <g>
                <circle
                  cx={PC.x}
                  cy={PC.y}
                  r={34}
                  fill="#3c3836"
                  stroke="#83a598"
                  strokeWidth={2.5}
                />
                <text x={PC.x} y={PC.y + 9} textAnchor="middle" fontSize={26}>
                  💻
                </text>
                <text
                  x={PC.x}
                  y={PC.y + 56}
                  textAnchor="middle"
                  fill="#83a598"
                  fontSize={13}
                  fontWeight="700"
                >
                  dein Computer
                </text>
                <text
                  x={PC.x}
                  y={PC.y + 72}
                  textAnchor="middle"
                  fill="#928374"
                  fontSize={11}
                >
                  {IP_CLIENT}
                </text>
              </g>

              {ROUTERS.map((r) => {
                const on = r.idx === routeIdx;
                return (
                  <g key={r.label} opacity={on ? 1 : 0.25}>
                    <circle
                      cx={r.x}
                      cy={r.y}
                      r={26}
                      fill="#3c3836"
                      stroke={ROUTE_COLORS[r.idx]}
                      strokeWidth={2.5}
                    />
                    <text x={r.x} y={r.y + 7} textAnchor="middle" fontSize={19}>
                      📡
                    </text>
                    <text
                      x={r.x}
                      y={r.y - 36}
                      textAnchor="middle"
                      fill={ROUTE_COLORS[r.idx]}
                      fontSize={12}
                      fontWeight="700"
                    >
                      {r.label}
                    </text>
                  </g>
                );
              })}

              <g>
                <circle
                  cx={SERVER.x}
                  cy={SERVER.y}
                  r={34}
                  fill="#3c3836"
                  stroke="#b8bb26"
                  strokeWidth={2.5}
                />
                <text
                  x={SERVER.x}
                  y={SERVER.y + 9}
                  textAnchor="middle"
                  fontSize={26}
                >
                  🖥️
                </text>
                <text
                  x={SERVER.x}
                  y={SERVER.y + 56}
                  textAnchor="middle"
                  fill="#b8bb26"
                  fontSize={13}
                  fontWeight="700"
                >
                  Server
                </text>
                <text
                  x={SERVER.x}
                  y={SERVER.y + 72}
                  textAnchor="middle"
                  fill="#928374"
                  fontSize={11}
                >
                  {IP_SERVER}
                </text>
              </g>

              {!arrived && (
                <g transform={`translate(${pktX},${pktY})`}>
                  <rect
                    x={-34}
                    y={-17}
                    width={68}
                    height={34}
                    rx={6}
                    fill="#1d2021"
                    stroke={routeColor}
                    strokeWidth={2.5}
                  />
                  <text
                    y={6}
                    textAnchor="middle"
                    fill={routeColor}
                    fontSize={14}
                    fontWeight="700"
                  >
                    📦 1/1
                  </text>
                </g>
              )}

              <text
                x={540}
                y={294}
                textAnchor="middle"
                fill="#928374"
                fontSize={13}
              >
                {outbound
                  ? `Anfrage: dein Computer → ${router.label} → Server`
                  : `Antwort: Server → ${router.label} → dein Computer`}
              </text>
            </svg>

            <div className={style.travelFoot}>
              <p className={style.muted}>
                Das Paket wird von Router zu Router weitergereicht. Jeder Router
                liest nur die Zieladresse und wählt eine Leitung in die richtige
                Richtung. Welcher Weg das ist, entscheidet sich bei jedem Senden
                neu — probieren Sie es aus.
              </p>
              <div className={style.travelBtns}>
                <button type="button" className={style.btn} onClick={send}>
                  ▶ Nochmal senden
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 7 ─ Server */}
        {step.id === "server" && (
          <div className={style.threeCol}>
            <div className={style.panel}>
              <div className={style.panelTitle}>1. Paket auspacken</div>
              <div className={style.byteBox}>
                <ByteGrid text={REQUEST_TEXT} max={6} />
              </div>
              <div className={style.arrowDownBig}>↓ ASCII rückwärts</div>
              <div className={style.bigCodeSmall}>{REQUEST_TEXT}</div>
              <p className={style.muted}>
                Der Server versteht: Die Seite <em>startseite</em> ist gefragt.
              </p>
            </div>
            <div className={style.panel}>
              <div className={style.panelTitle}>2. Seite als HTML</div>
              <div className={style.bigCodeSmall}>{RESPONSE_TEXT}</div>
              <ul className={style.explainList}>
                <li>
                  Webseiten sind Text mit <strong>Markierungen</strong>.
                </li>
                <li>
                  <code>&lt;h1&gt;</code> heisst: «Das ist eine Überschrift.»
                </li>
                <li>
                  <code>&lt;/h1&gt;</code> heisst: «Hier ist sie zu Ende.»
                </li>
              </ul>
            </div>
            <div className={style.panel}>
              <div className={style.panelTitle}>3. Antwort verpacken</div>
              <p className={style.muted}>
                Dieser HTML-Text wird genau gleich behandelt: Zeichen →
                ASCII-Nummer → 8 Bits → ein Paket.
              </p>
              <Packet
                text={RESPONSE_TEXT}
                from={`${IP_SERVER} (Server)`}
                to={`${IP_CLIENT} (du)`}
                color={ROUTE_COLORS[2]}
                label="Antwort"
                max={8}
              />
            </div>
          </div>
        )}

        {/* 9 ─ Darstellen */}
        {step.id === "render" && (
          <div className={style.twoCol}>
            <div className={style.panel}>
              <div className={style.panelTitle}>Was angekommen ist</div>
              <div className={style.byteBox}>
                <ByteGrid text={RESPONSE_TEXT} max={8} />
              </div>
              <div className={style.arrowDownBig}>↓ ASCII rückwärts</div>
              <div className={style.bigCodeSmall}>{RESPONSE_TEXT}</div>
              <p className={style.muted}>
                Der Browser liest die Markierungen: <code>&lt;h1&gt;</code>{" "}
                heisst Überschrift — also stellt er den Text gross und fett dar.
              </p>
            </div>
            <div className={style.browser}>
              <div className={style.browserBar}>
                <span className={style.dots}>
                  <i />
                  <i />
                  <i />
                </span>
                <span className={style.urlBar}>{URL_TEXT}</span>
              </div>
              <div className={style.renderBody}>
                <h1>{PAGE_TITLE}</h1>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className={style.nav}>
        <button
          type="button"
          className={style.btn}
          onClick={() => go(-1)}
          disabled={stepIdx === 0}
        >
          ← zurück
        </button>
        <span className={style.navCount}>
          {stepIdx + 1} / {STEPS.length}
        </span>
        <button
          type="button"
          className={style.btn}
          onClick={() => go(1)}
          disabled={stepIdx === STEPS.length - 1}
        >
          weiter →
        </button>
      </div>
    </div>
  );

  const frame = (
    <div
      className={style.scaler}
      style={{
        width: CANVAS_W * scale,
        height: CANVAS_H * scale,
      }}
    >
      {canvas}
    </div>
  );

  if (fullscreen) {
    return createPortal(
      <div className={style.overlay} ref={setHost}>
        {frame}
      </div>,
      document.body,
    );
  }

  return (
    <div className={style.host} ref={setHost}>
      {frame}
    </div>
  );
}
