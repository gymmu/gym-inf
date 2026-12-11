import { useCallback, useEffect, useRef, useState } from "react";
import style from "./RequestJourney.module.css";

/**
 * RequestJourney — «Was passiert, wenn ich einen Link anklicke?»
 *
 * Begleitet eine einzige Frage durch neun Schritte:
 * Klick → Anfragetext → Bits → Pakete → Hinweg → Server → HTML → Rückweg →
 * fertige Seite.
 *
 * Der Weg wird zuerst mit **einer** Route gezeigt (alles bleibt in der
 * Reihenfolge), danach kann über den Schalter auf **mehrere Routen**
 * umgestellt werden — dann kommen die Pakete durcheinander an und die
 * Sequenznummern werden gebraucht.
 */

// ─── Inhalte ──────────────────────────────────────────────────
const URL_TEXT = "https://www.schule.ch/index.html";

const REQUEST_LINES = [
  "GET /index.html HTTP/1.1",
  "Host: www.schule.ch",
  "Accept: text/html",
];
const REQUEST_TEXT = REQUEST_LINES.join("\n");

const RESPONSE_HEAD = ["HTTP/1.1 200 OK", "Content-Type: text/html"];
const RESPONSE_HTML = [
  "<html>",
  "  <body>",
  "    <h1>Willkommen!</h1>",
  "    <p>Schön, dass du da bist.</p>",
  "  </body>",
  "</html>",
];
const RESPONSE_TEXT = [...RESPONSE_HEAD, "", ...RESPONSE_HTML].join("\n");

// Zeichen, die im Bit-Schritt ausführlich gezeigt werden.
const withIds = (text, prefix) =>
  text.split("").map((ch, i) => ({ id: `${prefix}${i}`, ch }));

const DEMO_CHARS = withIds("GET /", "req");
const DEMO_HTML_CHARS = withIds("<h1>", "res");

const REQUEST_PACKETS = 2;
const RESPONSE_PACKETS = 4;

// ─── Hilfsfunktionen ──────────────────────────────────────────
function toBits(ch) {
  return ch.charCodeAt(0).toString(2).padStart(8, "0");
}

/** Text in n möglichst gleich grosse Stücke zerlegen. */
function chunkText(text, n) {
  const size = Math.ceil(text.length / n);
  const out = [];
  for (let i = 0; i < n; i++) {
    out.push({
      id: `p${i}`,
      seq: i + 1,
      text: text.slice(i * size, (i + 1) * size),
    });
  }
  return out;
}

// ─── Netzplan ─────────────────────────────────────────────────
const PC = { x: 70, y: 135 };
const SERVER = { x: 580, y: 135 };
const ROUTERS = [
  { idx: 0, x: 325, y: 50, label: "Router A" },
  { idx: 1, x: 325, y: 135, label: "Router B" },
  { idx: 2, x: 325, y: 220, label: "Router C" },
];
const ROUTE_COLORS = ["#fe8019", "#d3869b", "#8ec07c"];

// Laufzeit pro Route (Anteil der Gesamtanimation)
const ROUTE_DURATION = [0.62, 0.48, 0.56];
const SINGLE_DURATION = 0.5;

const TRAVEL_MS = 5200;

/**
 * Plant für jedes Paket Start- und Endzeit sowie die benutzte Route.
 * @param {number} count Anzahl Pakete
 * @param {boolean} multi mehrere Routen erlaubt?
 */
function planPackets(count, multi) {
  return Array.from({ length: count }, (_, i) => {
    if (!multi) {
      const start = i * 0.11;
      return { i, route: 1, start, end: start + SINGLE_DURATION };
    }
    const route = i % ROUTERS.length;
    const start = i * 0.07;
    return { i, route, start, end: start + ROUTE_DURATION[route] };
  });
}

// ─── Schritte ─────────────────────────────────────────────────
const STEPS = [
  {
    id: "click",
    title: "Du klickst auf einen Link",
    lead: "Der Browser kennt jetzt eine Adresse — mehr nicht. Die Seite selbst liegt auf einem fremden Computer.",
  },
  {
    id: "request",
    title: "Der Browser schreibt eine Anfrage",
    lead: "Die Anfrage ist reiner Text. Drei Zeilen genügen, um eine Seite zu bestellen.",
  },
  {
    id: "bits",
    title: "Text wird zu Bytes und Bits",
    lead: "Jedes Zeichen bekommt seine ASCII-Nummer, jede Nummer wird zu 8 Bits.",
  },
  {
    id: "packets",
    title: "Bits werden in Pakete verpackt",
    lead: "Kein Kabel überträgt die Bits am Stück. Sie werden in Pakete mit Adressetikett zerlegt.",
  },
  {
    id: "travel-out",
    title: "Die Pakete reisen zum Server",
    lead: "Router für Router, bis sie beim Zielcomputer ankommen.",
    travel: "out",
  },
  {
    id: "server",
    title: "Der Server baut die Antwort",
    lead: "Er setzt die Anfrage zusammen, liest sie und erzeugt die gewünschte HTML-Datei.",
  },
  {
    id: "response-bits",
    title: "HTML wird zu Bits und Paketen",
    lead: "Genau gleich wie vorhin — nur in die andere Richtung.",
  },
  {
    id: "travel-back",
    title: "Die Antwort reist zurück",
    lead: "Dieselbe Mechanik, dieselben Router, umgekehrte Adressen.",
    travel: "back",
  },
  {
    id: "render",
    title: "Der Browser zeigt die Seite an",
    lead: "Pakete sortieren, Bits zu Text, Text als Seite darstellen — fertig.",
  },
];

// ─── Kleine Bausteine ─────────────────────────────────────────
function BitRow({ bits }) {
  const cells = bits.split("").map((b, j) => ({ id: `b${j}`, b }));
  return (
    <div className={style.bitRow}>
      {cells.map((cell) => (
        <span
          key={cell.id}
          className={`${style.bit} ${cell.b === "1" ? style.bitOn : ""}`}
        >
          {cell.b}
        </span>
      ))}
    </div>
  );
}

function CharColumn({ ch }) {
  const isSpace = ch === " ";
  return (
    <div className={style.charCol}>
      <div className={`${style.charBox} ${isSpace ? style.charSpace : ""}`}>
        {isSpace ? "␣" : ch}
      </div>
      <div className={style.arrowDown}>↓</div>
      <div className={style.asciiBox}>{ch.charCodeAt(0)}</div>
      <div className={style.arrowDown}>↓</div>
      <BitRow bits={toBits(ch)} />
    </div>
  );
}

function PacketCard({ seq, total, from, to, payload, color }) {
  return (
    <div className={style.packet} style={{ "--pkt": color }}>
      <div className={style.packetHead}>
        <span>Paket {seq}</span>
        <span>
          Seq {seq}/{total}
        </span>
      </div>
      <div className={style.packetMeta}>
        <span>von {from}</span>
        <span>an {to}</span>
      </div>
      <pre className={style.packetBody}>{payload}</pre>
    </div>
  );
}

// ─── Hauptkomponente ──────────────────────────────────────────
export default function RequestJourney() {
  const [stepIdx, setStepIdx] = useState(0);
  const [multiRoute, setMultiRoute] = useState(false);
  const [progress, setProgress] = useState(0);

  const rafRef = useRef(null);
  const startRef = useRef(null);

  const step = STEPS[stepIdx];
  const isTravel = Boolean(step.travel);
  const outbound = step.travel === "out";

  const packetCount = outbound ? REQUEST_PACKETS : RESPONSE_PACKETS;
  const plan = planPackets(packetCount, multiRoute);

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

  // Schlüssel wechselt, sobald ein anderer Reise-Schritt oder ein anderer
  // Routen-Modus gewählt wird — dann startet die Animation neu.
  const travelKey = isTravel ? `${step.id}|${multiRoute}` : "";

  useEffect(() => {
    if (!travelKey) {
      cancelAnimationFrame(rafRef.current);
      setProgress(0);
      return;
    }
    play();
    return () => cancelAnimationFrame(rafRef.current);
  }, [travelKey, play]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  // ─── Paketpositionen ────────────────────────────────────────
  const from = outbound ? PC : SERVER;
  const dest = outbound ? SERVER : PC;

  const moving = plan.map((p) => {
    const local = Math.min(
      Math.max((progress - p.start) / (p.end - p.start), 0),
      1,
    );
    const router = ROUTERS[p.route];
    let x;
    let y;
    if (local < 0.5) {
      const t = local / 0.5;
      x = from.x + (router.x - from.x) * t;
      y = from.y + (router.y - from.y) * t;
    } else {
      const t = (local - 0.5) / 0.5;
      x = router.x + (dest.x - router.x) * t;
      y = router.y + (dest.y - router.y) * t;
    }
    return { ...p, x, y, local, arrived: progress >= p.end };
  });

  const arrivalOrder = [...plan]
    .sort((a, b) => a.end - b.end)
    .filter((p) => progress >= p.end);

  const activeRoutes = multiRoute ? [0, 1, 2] : [1];

  // ─── Render ─────────────────────────────────────────────────
  return (
    <div className={style.wrapper}>
      {/* Leitfrage */}
      <div className={style.question}>
        <span className={style.questionMark}>?</span>
        <p>
          Wie kommt die Information von einem <strong>fremden Computer</strong>{" "}
          auf meinen Bildschirm?
        </p>
      </div>

      {/* Schrittleiste */}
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
        <h4>
          Schritt {stepIdx + 1}: {step.title}
        </h4>
        <p>{step.lead}</p>
      </div>

      {/* Bühne */}
      <div className={style.stage}>
        {step.id === "click" && (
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
              <p className={style.muted}>
                Auf deinem Computer liegt diese Seite nicht. Sie liegt auf einem
                Computer, der irgendwo auf der Welt steht und ständig läuft —
                einem <strong>Server</strong>.
              </p>
              <p className={style.muted}>
                Dein Computer muss den Server also fragen. Und dazu braucht es
                eine Nachricht, die durch Kabel passt.
              </p>
            </div>
          </div>
        )}

        {step.id === "request" && (
          <div className={style.twoCol}>
            <div className={style.panel}>
              <div className={style.panelTitle}>Was der Browser schickt</div>
              <pre className={style.code}>{REQUEST_TEXT}</pre>
            </div>
            <div className={style.panel}>
              <div className={style.panelTitle}>Zeile für Zeile</div>
              <ul className={style.explainList}>
                <li>
                  <code>GET</code> — «gib mir», ohne etwas zu verändern.
                </li>
                <li>
                  <code>/index.html</code> — welche Datei genau.
                </li>
                <li>
                  <code>Host:</code> — auf welcher Website; ein Server bedient
                  oft viele.
                </li>
                <li>
                  <code>Accept:</code> — womit der Browser umgehen kann.
                </li>
              </ul>
              <p className={style.muted}>
                Das ist alles. {REQUEST_TEXT.length} Zeichen Text.
              </p>
            </div>
          </div>
        )}

        {step.id === "bits" && (
          <div className={style.bitsStage}>
            <div className={style.charRow}>
              {DEMO_CHARS.map((c) => (
                <CharColumn key={c.id} ch={c.ch} />
              ))}
              <div className={style.charMore}>…</div>
            </div>
            <div className={style.countBox}>
              <strong>{REQUEST_TEXT.length} Zeichen</strong> × 8 Bits ={" "}
              <strong>{REQUEST_TEXT.length * 8} Bits</strong>
              <span className={style.muted}>
                Ein Kabel kennt nur Strom an (1) und Strom aus (0). Mehr braucht
                es nicht.
              </span>
            </div>
          </div>
        )}

        {step.id === "packets" && (
          <>
            <div className={style.packetRow}>
              {chunkText(REQUEST_TEXT, REQUEST_PACKETS).map((part) => (
                <PacketCard
                  key={part.id}
                  seq={part.seq}
                  total={REQUEST_PACKETS}
                  from="84.12.7.3 (du)"
                  to="93.184.216.34 (Server)"
                  payload={part.text}
                  color={ROUTE_COLORS[1]}
                />
              ))}
            </div>
            <p className={style.muted}>
              Jedes Paket trägt <strong>Absender</strong>,{" "}
              <strong>Empfänger</strong> und eine <strong>Sequenznummer</strong>
              . Damit findet es den Weg — und weiss, an welche Stelle es gehört.
            </p>
          </>
        )}

        {isTravel && (
          <div className={style.travel}>
            <div className={style.travelControls}>
              <div className={style.routeSwitch}>
                <button
                  type="button"
                  className={`${style.toggleBtn} ${!multiRoute ? style.toggleActive : ""}`}
                  onClick={() => setMultiRoute(false)}
                >
                  Eine Route
                </button>
                <button
                  type="button"
                  className={`${style.toggleBtn} ${multiRoute ? style.toggleActive : ""}`}
                  onClick={() => setMultiRoute(true)}
                >
                  Mehrere Routen
                </button>
              </div>
              <button type="button" className={style.playBtn} onClick={play}>
                ▶ Nochmal senden
              </button>
            </div>

            <svg
              viewBox="0 0 700 270"
              className={style.map}
              aria-label="Weg der Pakete durch das Netz"
            >
              {/* Leitungen */}
              {ROUTERS.map((r) => {
                const on = activeRoutes.includes(r.idx);
                return (
                  <g key={r.label} opacity={on ? 1 : 0.12}>
                    <line
                      x1={PC.x}
                      y1={PC.y}
                      x2={r.x}
                      y2={r.y}
                      stroke={ROUTE_COLORS[r.idx]}
                      strokeWidth={2}
                      strokeDasharray="6 5"
                      opacity={0.55}
                    />
                    <line
                      x1={r.x}
                      y1={r.y}
                      x2={SERVER.x}
                      y2={SERVER.y}
                      stroke={ROUTE_COLORS[r.idx]}
                      strokeWidth={2}
                      strokeDasharray="6 5"
                      opacity={0.55}
                    />
                  </g>
                );
              })}

              {/* Knoten */}
              <g>
                <circle
                  cx={PC.x}
                  cy={PC.y}
                  r={30}
                  fill="#3c3836"
                  stroke="#83a598"
                  strokeWidth={2.5}
                />
                <text x={PC.x} y={PC.y + 7} textAnchor="middle" fontSize={22}>
                  💻
                </text>
                <text
                  x={PC.x}
                  y={PC.y + 48}
                  textAnchor="middle"
                  fill="#83a598"
                  fontSize={12}
                  fontWeight="700"
                >
                  dein PC
                </text>
              </g>

              {ROUTERS.map((r) => {
                const on = activeRoutes.includes(r.idx);
                return (
                  <g key={r.label} opacity={on ? 1 : 0.2}>
                    <circle
                      cx={r.x}
                      cy={r.y}
                      r={24}
                      fill="#3c3836"
                      stroke={ROUTE_COLORS[r.idx]}
                      strokeWidth={2.5}
                    />
                    <text x={r.x} y={r.y + 6} textAnchor="middle" fontSize={17}>
                      📡
                    </text>
                    <text
                      x={r.x}
                      y={r.y + 40}
                      textAnchor="middle"
                      fill={ROUTE_COLORS[r.idx]}
                      fontSize={11}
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
                  r={30}
                  fill="#3c3836"
                  stroke="#b8bb26"
                  strokeWidth={2.5}
                />
                <text
                  x={SERVER.x}
                  y={SERVER.y + 7}
                  textAnchor="middle"
                  fontSize={22}
                >
                  🖥️
                </text>
                <text
                  x={SERVER.x}
                  y={SERVER.y + 48}
                  textAnchor="middle"
                  fill="#b8bb26"
                  fontSize={12}
                  fontWeight="700"
                >
                  Server
                </text>
                <text
                  x={SERVER.x}
                  y={SERVER.y + 63}
                  textAnchor="middle"
                  fill="#928374"
                  fontSize={10}
                >
                  www.schule.ch
                </text>
              </g>

              {/* Pakete unterwegs */}
              {moving.map((p) => {
                if (p.local <= 0 || p.arrived) return null;
                return (
                  <g key={p.i} transform={`translate(${p.x},${p.y})`}>
                    <rect
                      x={-21}
                      y={-13}
                      width={42}
                      height={26}
                      rx={5}
                      fill="#1d2021"
                      stroke={ROUTE_COLORS[p.route]}
                      strokeWidth={2}
                    />
                    <text
                      y={4}
                      textAnchor="middle"
                      fill={ROUTE_COLORS[p.route]}
                      fontSize={11}
                      fontWeight="700"
                    >
                      #{p.i + 1}
                    </text>
                  </g>
                );
              })}

              {/* Richtungshinweis */}
              <text
                x={350}
                y={262}
                textAnchor="middle"
                fill="#928374"
                fontSize={11}
              >
                {outbound
                  ? "Anfrage: dein PC → Server"
                  : "Antwort: Server → dein PC"}
              </text>
            </svg>

            {/* Ankunft */}
            <div className={style.arrivalBox}>
              <div className={style.arrivalCol}>
                <div className={style.arrivalTitle}>
                  Reihenfolge der Ankunft
                </div>
                <div className={style.chipRow}>
                  {arrivalOrder.length === 0 ? (
                    <span className={style.muted}>noch nichts da …</span>
                  ) : (
                    arrivalOrder.map((p) => (
                      <span
                        key={p.i}
                        className={style.chip}
                        style={{ "--pkt": ROUTE_COLORS[p.route] }}
                      >
                        #{p.i + 1}
                      </span>
                    ))
                  )}
                </div>
              </div>
              <div className={style.arrivalCol}>
                <div className={style.arrivalTitle}>
                  Nach dem Sortieren (Sequenznummer)
                </div>
                <div className={style.chipRow}>
                  {plan.map((p) => (
                    <span
                      key={p.i}
                      className={`${style.chip} ${progress >= p.end ? style.chipOk : style.chipWait}`}
                      style={{ "--pkt": ROUTE_COLORS[p.route] }}
                    >
                      #{p.i + 1}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <p className={style.muted}>
              {multiRoute ? (
                <>
                  Mit mehreren Routen sind manche Wege schneller als andere. Die
                  Pakete kommen <strong>durcheinander</strong> an — die
                  Sequenznummern bringen sie wieder in die richtige Reihenfolge.
                  Fällt ein Router aus, nehmen die Pakete einfach einen anderen
                  Weg.
                </>
              ) : (
                <>
                  Mit nur einer Route ist alles einfach: Die Pakete kommen in
                  derselben Reihenfolge an, in der sie losgeschickt wurden.
                  Schalte oben auf <strong>mehrere Routen</strong> um — dann
                  wird es spannend.
                </>
              )}
            </p>
          </div>
        )}

        {step.id === "server" && (
          <div className={style.twoCol}>
            <div className={style.panel}>
              <div className={style.panelTitle}>Was der Server tut</div>
              <ol className={style.serverSteps}>
                <li>Pakete nach Sequenznummer sortieren</li>
                <li>Bits zurück in Text verwandeln</li>
                <li>
                  Anfrage lesen: <code>GET /index.html</code>
                </li>
                <li>Datei suchen oder frisch erzeugen</li>
                <li>Antwort als Text zusammenstellen</li>
              </ol>
            </div>
            <div className={style.panel}>
              <div className={style.panelTitle}>Die erzeugte Antwort</div>
              <pre className={style.code}>{RESPONSE_TEXT}</pre>
            </div>
          </div>
        )}

        {step.id === "response-bits" && (
          <div className={style.bitsStage}>
            <div className={style.charRow}>
              {DEMO_HTML_CHARS.map((c) => (
                <CharColumn key={c.id} ch={c.ch} />
              ))}
              <div className={style.charMore}>…</div>
            </div>
            <div className={style.packetRow}>
              {chunkText(RESPONSE_TEXT, RESPONSE_PACKETS).map((part, i) => (
                <PacketCard
                  key={part.id}
                  seq={part.seq}
                  total={RESPONSE_PACKETS}
                  from="93.184.216.34 (Server)"
                  to="84.12.7.3 (du)"
                  payload={part.text}
                  color={ROUTE_COLORS[i % ROUTE_COLORS.length]}
                />
              ))}
            </div>
            <p className={style.muted}>
              Die Antwort ist länger als die Anfrage — darum braucht es mehr
              Pakete. Absender und Empfänger sind jetzt vertauscht.
            </p>
          </div>
        )}

        {step.id === "render" && (
          <div className={style.twoCol}>
            <div className={style.panel}>
              <div className={style.panelTitle}>Was angekommen ist</div>
              <pre className={style.code}>{RESPONSE_HTML.join("\n")}</pre>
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
                <h1>Willkommen!</h1>
                <p>Schön, dass du da bist.</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className={style.nav}>
        <button
          type="button"
          className={style.navBtn}
          onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
          disabled={stepIdx === 0}
        >
          ← zurück
        </button>
        <span className={style.navCount}>
          {stepIdx + 1} / {STEPS.length}
        </span>
        <button
          type="button"
          className={style.navBtn}
          onClick={() => setStepIdx((i) => Math.min(STEPS.length - 1, i + 1))}
          disabled={stepIdx === STEPS.length - 1}
        >
          weiter →
        </button>
      </div>
    </div>
  );
}
