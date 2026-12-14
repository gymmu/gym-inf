import { useCallback, useEffect, useRef, useState } from "react";
import StageShell from "../StageShell/StageShell";
import style from "./TcpConnection.module.css";

/**
 * TcpConnection — «Warum klopft TCP zuerst an?»
 *
 * Zwei Kernideen für die FMS:
 *   1. Bevor Daten fliessen, vergewissern sich beide Seiten gegenseitig,
 *      dass die andere da ist und zuhört (Drei-Wege-Handschlag).
 *   2. Danach wird jedes einzelne Datenpaket bestätigt — nur deshalb weiss
 *      der Sender überhaupt, ob etwas angekommen ist.
 *
 * Die Pakete fliegen im Sequenzdiagramm zwischen den beiden Zeitlinien hin
 * und her; ein Schritt spielt seine Nachrichten automatisch ab.
 */

const CANVAS_W = 1120;
const CANVAS_H = 700;

// ─── Sequenzdiagramm ──────────────────────────────────────────
const DIA_W = 760;
const DIA_H = 480;
const CLIENT_X = 140;
const SERVER_X = 620;
const EV_Y0 = 66;
const EV_DY = 36;

// ─── Nachrichten ──────────────────────────────────────────────
/** Unsere Anfrage, in drei Stücke zerlegt. */
const CHUNKS = ["HOLE st", "artsei", "te"];

const EVENTS = [
  {
    id: "syn",
    part: 1,
    dir: "out",
    flag: "SYN",
    info: "seq=100",
    color: "#fabd2f",
    say: "«Hörst du mich? Ich möchte eine Verbindung.»",
    note: "Der Client fragt an und nennt seine Startnummer (seq). Noch sind keine Daten unterwegs.",
    client: "wartet auf Antwort",
    server: "hört zu",
  },
  {
    id: "synack",
    part: 1,
    dir: "in",
    flag: "SYN-ACK",
    info: "seq=300, ack=101",
    color: "#83a598",
    say: "«Ja, ich höre dich. Und hörst du mich?»",
    note: "Der Server bestätigt die Anfrage (ack) — und fragt seinerseits zurück, mit eigener Startnummer.",
    client: "wartet auf Antwort",
    server: "halb verbunden",
  },
  {
    id: "ack",
    part: 1,
    dir: "out",
    flag: "ACK",
    info: "ack=301",
    color: "#b8bb26",
    say: "«Ja. Dann los.»",
    note: "Drei kurze Nachrichten — jetzt wissen beide Seiten sicher: Die andere ist da und hört zu.",
    client: "verbunden",
    server: "verbunden",
  },
  {
    id: "d1",
    part: 2,
    dir: "out",
    flag: "Paket 1",
    info: "seq=101",
    payload: CHUNKS[0],
    color: "#fe8019",
    say: "Erstes Stück der Anfrage ist unterwegs.",
    note: "Jedes Paket trägt eine Nummer. Der Sender legt eine Kopie beiseite — er weiss noch nicht, ob es ankommt.",
    client: "verbunden",
    server: "verbunden",
  },
  {
    id: "a1",
    part: 2,
    dir: "in",
    flag: "ACK 1",
    info: "ack=102",
    color: "#b8bb26",
    say: "«Paket 1 ist da.»",
    note: "Die Bestätigung kommt zurück. Erst jetzt darf der Sender seine Kopie wegwerfen.",
    client: "verbunden",
    server: "verbunden",
  },
  {
    id: "d2",
    part: 2,
    dir: "out",
    flag: "Paket 2",
    info: "seq=102",
    payload: CHUNKS[1],
    color: "#fe8019",
    say: "Zweites Stück geht raus.",
    note: "Der Sender wartet nicht jedes Mal ab, bis die Bestätigung da ist — er darf mehrere Pakete gleichzeitig unterwegs haben.",
    client: "verbunden",
    server: "verbunden",
  },
  {
    id: "a2",
    part: 2,
    dir: "in",
    flag: "ACK 2",
    info: "ack=103",
    color: "#b8bb26",
    say: "«Paket 2 ist da.»",
    note: "Zweite Bestätigung. Der Server sammelt die Stücke und setzt sie nach Nummer zusammen.",
    client: "verbunden",
    server: "verbunden",
  },
  {
    id: "d3",
    part: 2,
    dir: "out",
    flag: "Paket 3",
    info: "seq=103",
    payload: CHUNKS[2],
    color: "#fe8019",
    say: "Letztes Stück geht raus.",
    note: "Mit diesem Paket ist die ganze Anfrage verschickt.",
    client: "verbunden",
    server: "verbunden",
  },
  {
    id: "a3",
    part: 2,
    dir: "in",
    flag: "ACK 3",
    info: "ack=104",
    color: "#b8bb26",
    say: "«Paket 3 ist da.»",
    note: "Alle drei Stücke sind bestätigt. Erst jetzt gilt die Anfrage als vollständig übertragen.",
    client: "verbunden",
    server: "verbunden",
  },
  {
    id: "fin",
    part: 3,
    dir: "out",
    flag: "FIN",
    info: "seq=104",
    color: "#d3869b",
    say: "«Ich habe nichts mehr zu senden.»",
    note: "Mit dem FIN-Paket meldet der Client ab. Die Verbindung wird nicht einfach fallen gelassen, sondern ordentlich beendet.",
    client: "schliesst",
    server: "verbunden",
  },
  {
    id: "finack",
    part: 3,
    dir: "in",
    flag: "FIN-ACK",
    info: "ack=105",
    color: "#d3869b",
    say: "«Verstanden — auch bei mir ist Schluss.»",
    note: "Der Server bestätigt das FIN und schliesst seinerseits. Erst danach ist die Verbindung auf beiden Seiten zu.",
    client: "geschlossen",
    server: "geschlossen",
  },
];

const PART_RANGE = {
  1: [0, 2],
  2: [3, 8],
  3: [9, 10],
};

const STEPS = [
  {
    id: "problem",
    title: "Einfach drauflosschicken — und dann?",
    lead: "Wer ein Paket losschickt und nie etwas zurückhört, weiss nicht, ob es angekommen ist.",
  },
  {
    id: "handshake",
    title: "Zuerst wird angeklopft — der Drei-Wege-Handschlag",
    lead: "Drei kurze Nachrichten, bevor das erste Datenbyte fliesst.",
    part: 1,
  },
  {
    id: "data",
    title: "Jedes Paket wird einzeln bestätigt",
    lead: "Die Anfrage besteht aus drei Paketen. Für jedes empfangene Paket schickt der Server ein ACK zurück.",
    part: 2,
  },
  {
    id: "abbau",
    title: "Zum Schluss wird die Verbindung geschlossen",
    lead: "FIN und FIN-ACK: beide Seiten melden sich ordentlich ab.",
    part: 3,
  },
  {
    id: "fazit",
    title: "Verbindung + Bestätigungen = Verlässlichkeit",
    lead: "Deshalb heisst TCP «zuverlässig»: Der Sender erfährt von jedem Paket, ob es angekommen ist.",
  },
];

// ─── Timing ───────────────────────────────────────────────────
const FLY_MS = 620;
const HOLD_MS = 320;
const SLOT_MS = FLY_MS + HOLD_MS;

// ─── Bausteine ────────────────────────────────────────────────
function Lifelines({ clientState, serverState }) {
  return (
    <>
      <g>
        <rect
          x={CLIENT_X - 82}
          y={6}
          width={164}
          height={40}
          rx={8}
          fill="#3c3836"
          stroke="#83a598"
          strokeWidth={2}
        />
        <text
          x={CLIENT_X}
          y={32}
          textAnchor="middle"
          fill="#83a598"
          fontSize={15}
          fontWeight="700"
        >
          💻 dein Computer
        </text>
        <line
          x1={CLIENT_X}
          y1={46}
          x2={CLIENT_X}
          y2={DIA_H - 34}
          stroke="#83a598"
          strokeWidth={2}
          strokeDasharray="5 5"
          opacity={0.55}
        />
        <text
          x={CLIENT_X}
          y={DIA_H - 14}
          textAnchor="middle"
          fill="#928374"
          fontSize={12}
        >
          {clientState}
        </text>
      </g>
      <g>
        <rect
          x={SERVER_X - 70}
          y={6}
          width={140}
          height={40}
          rx={8}
          fill="#3c3836"
          stroke="#b8bb26"
          strokeWidth={2}
        />
        <text
          x={SERVER_X}
          y={32}
          textAnchor="middle"
          fill="#b8bb26"
          fontSize={15}
          fontWeight="700"
        >
          🖥️ Server
        </text>
        <line
          x1={SERVER_X}
          y1={46}
          x2={SERVER_X}
          y2={DIA_H - 34}
          stroke="#b8bb26"
          strokeWidth={2}
          strokeDasharray="5 5"
          opacity={0.55}
        />
        <text
          x={SERVER_X}
          y={DIA_H - 14}
          textAnchor="middle"
          fill="#928374"
          fontSize={12}
        >
          {serverState}
        </text>
      </g>
    </>
  );
}

function ArrowRow({ ev, y, done }) {
  const out = ev.dir === "out";
  const x1 = out ? CLIENT_X : SERVER_X;
  const x2 = out ? SERVER_X : CLIENT_X;
  const dir = out ? 1 : -1;
  const tip = x2 - dir * 10;
  return (
    <g opacity={done ? 1 : 0.18}>
      <line
        x1={x1}
        y1={y}
        x2={tip}
        y2={y}
        stroke={ev.color}
        strokeWidth={2}
        strokeDasharray={ev.payload ? "none" : "7 4"}
      />
      <path
        d={`M ${x2} ${y} L ${tip} ${y - 6} L ${tip} ${y + 6} Z`}
        fill={ev.color}
      />
      <text
        x={(CLIENT_X + SERVER_X) / 2}
        y={y - 7}
        textAnchor="middle"
        fill={ev.color}
        fontSize={13}
        fontWeight="700"
      >
        {ev.flag}
        {ev.payload ? ` · «${ev.payload}»` : ""}
      </text>
      <text
        x={(CLIENT_X + SERVER_X) / 2}
        y={y + 13}
        textAnchor="middle"
        fill="#928374"
        fontSize={11}
        fontFamily="monospace"
      >
        {ev.info}
      </text>
    </g>
  );
}

function FlyingPacket({ ev, y, progress }) {
  const out = ev.dir === "out";
  const from = out ? CLIENT_X : SERVER_X;
  const to = out ? SERVER_X : CLIENT_X;
  const x = from + (to - from) * progress;
  return (
    <g transform={`translate(${x},${y})`}>
      <rect
        x={-36}
        y={-15}
        width={72}
        height={30}
        rx={6}
        fill="#1d2021"
        stroke={ev.color}
        strokeWidth={2.5}
      />
      <text
        y={5}
        textAnchor="middle"
        fill={ev.color}
        fontSize={13}
        fontWeight="700"
      >
        {ev.flag}
      </text>
    </g>
  );
}

// ─── Hauptkomponente ──────────────────────────────────────────
export default function TcpConnection() {
  const [stepIdx, setStepIdx] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  const rafRef = useRef(null);
  const startRef = useRef(null);

  const step = STEPS[stepIdx];
  const part = step.part ?? null;
  const range = part ? PART_RANGE[part] : null;

  // ─── Ablauf eines Schrittes abspielen ───────────────────────
  const play = useCallback((r) => {
    cancelAnimationFrame(rafRef.current);
    startRef.current = null;
    setElapsed(0);
    if (!r) return;
    const total = (r[1] - r[0] + 1) * SLOT_MS;
    const tick = (now) => {
      if (startRef.current === null) startRef.current = now;
      const t = Math.min(now - startRef.current, total);
      setElapsed(t);
      if (t < total) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    play(part ? PART_RANGE[part] : null);
    return () => cancelAnimationFrame(rafRef.current);
  }, [part, play]);

  const replay = useCallback(
    () => play(part ? PART_RANGE[part] : null),
    [part, play],
  );

  // ─── Welche Nachricht ist gerade unterwegs? ─────────────────
  let flyingIdx = null;
  let flyProgress = 0;
  let doneUpTo = range ? range[0] - 1 : EVENTS.length - 1;

  if (range) {
    const slot = Math.floor(elapsed / SLOT_MS);
    const idx = range[0] + slot;
    if (idx > range[1]) {
      doneUpTo = range[1];
    } else {
      const local = elapsed - slot * SLOT_MS;
      const p = Math.min(local / FLY_MS, 1);
      doneUpTo = idx - (p >= 1 ? 0 : 1);
      if (p < 1) {
        flyingIdx = idx;
        flyProgress = p;
      }
    }
  }

  const activeIdx = flyingIdx ?? doneUpTo;
  const activeEv = EVENTS[Math.max(0, Math.min(activeIdx, EVENTS.length - 1))];
  const ackCount = EVENTS.slice(3, doneUpTo + 1).filter((e) =>
    e.id.startsWith("a"),
  ).length;

  const isFazit = step.id === "fazit";

  const visibleEvents = range
    ? EVENTS.slice(0, range[1] + 1)
    : isFazit
      ? EVENTS
      : [];

  const diagram = (
    <svg
      className={style.dia}
      viewBox={`0 0 ${DIA_W} ${DIA_H}`}
      aria-label="Sequenzdiagramm der TCP-Verbindung"
    >
      <title>Sequenzdiagramm der TCP-Verbindung</title>
      <Lifelines
        clientState={activeEv?.client ?? "nicht verbunden"}
        serverState={activeEv?.server ?? "hört zu"}
      />
      {visibleEvents.map((ev, i) => (
        <ArrowRow
          key={ev.id}
          ev={ev}
          y={EV_Y0 + i * EV_DY}
          done={isFazit || i <= doneUpTo}
        />
      ))}
      {flyingIdx !== null && (
        <FlyingPacket
          ev={EVENTS[flyingIdx]}
          y={EV_Y0 + flyingIdx * EV_DY}
          progress={flyProgress}
        />
      )}
      {/* Trennlinie zwischen Handschlag und Daten */}
      {stepIdx >= 2 && (
        <g>
          <line
            x1={40}
            y1={EV_Y0 + 2 * EV_DY + 18}
            x2={DIA_W - 40}
            y2={EV_Y0 + 2 * EV_DY + 18}
            stroke="#504945"
            strokeWidth={1}
            strokeDasharray="4 4"
          />
          <text x={46} y={EV_Y0 + 2 * EV_DY + 14} fill="#928374" fontSize={11}>
            Verbindung steht ↓
          </text>
        </g>
      )}
      {/* Trennlinie vor dem Verbindungsabbau */}
      {stepIdx >= 3 && (
        <g>
          <line
            x1={40}
            y1={EV_Y0 + 8 * EV_DY + 18}
            x2={DIA_W - 40}
            y2={EV_Y0 + 8 * EV_DY + 18}
            stroke="#504945"
            strokeWidth={1}
            strokeDasharray="4 4"
          />
          <text x={46} y={EV_Y0 + 8 * EV_DY + 14} fill="#928374" fontSize={11}>
            Verbindung wird geschlossen ↓
          </text>
        </g>
      )}
    </svg>
  );

  return (
    <StageShell
      question={
        <>
          Wie kann man Daten <strong>vollständig</strong> übertragen?
        </>
      }
      steps={STEPS}
      stepIdx={stepIdx}
      onStep={setStepIdx}
      width={CANVAS_W}
      height={CANVAS_H}
    >
      {/* ── 1 · Das Problem ─────────────────────────────── */}
      {step.id === "problem" && (
        <div className={style.twoCol}>
          <div className={style.panel}>
            <div className={style.panelTitle}>Ohne Verbindung</div>
            <div className={style.blindBox}>
              <span className={style.blindDevice}>💻</span>
              <span className={style.blindFlight}>📦</span>
              <span className={style.blindDevice}>❓</span>
            </div>
            <ul className={style.list}>
              <li>Das Paket geht los — und dann herrscht Stille.</li>
              <li>
                Hört der Server überhaupt zu? Ist er eingeschaltet? Existiert er
                unter dieser Adresse?
              </li>
              <li>
                Ging etwas unterwegs verloren, merkt es <strong>niemand</strong>
                .
              </li>
            </ul>
            <p className={style.muted}>
              Genau so arbeitet <strong>UDP</strong> — schnell, aber ohne
              Garantie.
            </p>
          </div>
          <div className={style.panel}>
            <div className={style.panelTitle}>Mit Verbindung (TCP)</div>
            <div className={style.blindBox}>
              <span className={style.blindDevice}>💻</span>
              <span className={style.handshakeIcon}>🤝</span>
              <span className={style.blindDevice}>🖥️</span>
            </div>
            <ul className={style.list}>
              <li>
                Zuerst klopfen beide Seiten kurz an:{" "}
                <em>«Hörst du mich?» — «Ja, und du?» — «Ja.»</em>
              </li>
              <li>
                Danach wird <strong>jedes Paket bestätigt</strong>. Der Sender
                weiss von jedem Stück, ob es angekommen ist.
              </li>
              <li>
                Fehlt eine Bestätigung, wird dieses eine Paket nochmals
                geschickt.
              </li>
            </ul>
            <p className={style.muted}>
              Der Preis: ein kurzer Vorlauf, bevor die ersten Daten fliessen.
            </p>
          </div>
        </div>
      )}

      {/* ── 2–4 · Diagramm ──────────────────────────────── */}
      {step.id !== "problem" && (
        <div className={style.diaLayout}>
          {diagram}

          <div className={style.side}>
            {step.id !== "fazit" ? (
              <>
                <div className={style.panel}>
                  <div className={style.panelTitle}>
                    {activeEv.flag}{" "}
                    <span className={style.seq}>{activeEv.info}</span>
                  </div>
                  <p className={style.say}>{activeEv.say}</p>
                  <p className={style.muted}>{activeEv.note}</p>
                </div>

                {step.id === "data" && (
                  <div className={style.panel}>
                    <div className={style.panelTitle}>Bestätigt</div>
                    <div className={style.chunkRow}>
                      {CHUNKS.map((c, i) => (
                        <span
                          key={c}
                          className={`${style.chunk} ${i < ackCount ? style.chunkOk : ""}`}
                        >
                          <b>{i + 1}</b>
                          {c}
                          <i>{i < ackCount ? "✓" : "…"}</i>
                        </span>
                      ))}
                    </div>
                    <p className={style.muted}>
                      {ackCount} von {CHUNKS.length} Paketen bestätigt. Beim
                      Server entsteht daraus wieder{" "}
                      <code>{CHUNKS.slice(0, ackCount).join("")}</code>
                    </p>
                  </div>
                )}

                <button type="button" className={style.btn} onClick={replay}>
                  ▶ nochmal abspielen
                </button>
              </>
            ) : (
              <>
                <div className={style.panel}>
                  <div className={style.panelTitle}>Was wir gesehen haben</div>
                  <ul className={style.list}>
                    <li>
                      <strong>3 Nachrichten</strong> zum Anklopfen — erst dann
                      Daten.
                    </li>
                    <li>
                      <strong>Jedes Datenpaket</strong> bekommt eine Nummer und
                      wird einzeln bestätigt.
                    </li>
                    <li>
                      Der Server setzt die Stücke nach Nummer zusammen:{" "}
                      <code>{CHUNKS.join("")}</code>
                    </li>
                    <li>
                      Am Schluss wird die Verbindung mit{" "}
                      <strong>FIN / FIN-ACK</strong> wieder sauber geschlossen.
                    </li>
                  </ul>
                </div>
                <div className={style.panel}>
                  <div className={style.panelTitle}>Und wenn etwas fehlt?</div>
                  <p className={style.muted}>
                    Bleibt eine Bestätigung aus, weiss der Sender: Dieses Paket
                    ist nicht angekommen — und schickt es nochmals. Wie das
                    abläuft, zeigt die Grafik zum <strong>Paketverlust</strong>.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </StageShell>
  );
}
