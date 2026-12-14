import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import StageShell from "../StageShell/StageShell";
import style from "./PacketLoss.module.css";

/**
 * PacketLoss — «Was passiert, wenn ein Paket verloren geht?»
 *
 * Eine durchgehende Simulation einer TCP-Übertragung:
 *   1. Handschlag (SYN · SYN-ACK · ACK) — danach weiss der Empfänger,
 *      wie viele Pakete kommen.
 *   2. Acht Pakete gehen los, jedes mit einem Stück der Nachricht. Für jedes
 *      verschickte Paket läuft beim Sender eine Wartezeit (Timer).
 *   3. Die Pakete nehmen verschiedene Wege und sind verschieden schnell —
 *      beim Empfänger kommen sie durcheinander an.
 *   4. Paket 3 wird von einem überlasteten Router verworfen. Es kommt kein
 *      ACK zurück, die Wartezeit läuft ab — der Sender schickt es nochmals.
 */

const CANVAS_W = 1120;
const CANVAS_H = 880;

// ─── Netzplan ─────────────────────────────────────────────────
const MAP_W = 1090;
const MAP_H = 264;
const PC = { x: 78, y: 132 };
const SERVER = { x: 1012, y: 132 };
const ROUTERS = [
  { idx: 0, x: 545, y: 44, label: "Router A" },
  { idx: 1, x: 545, y: 132, label: "Router B" },
  { idx: 2, x: 545, y: 220, label: "Router C" },
];

const COLORS = [
  "#fe8019",
  "#d3869b",
  "#8ec07c",
  "#83a598",
  "#fabd2f",
  "#b8bb26",
  "#d65d0e",
  "#689d6a",
];

// ─── Nachricht ────────────────────────────────────────────────
const MESSAGE = "WIR TREFFEN UNS UM ACHT AM HAFEN";
const CHUNKS = ["WIR ", "TREF", "FEN ", "UNS ", "UM A", "CHT ", "AM H", "AFEN"];
const N = CHUNKS.length;

const sp = (s) => s.replace(/ /g, "␣");

// ─── Zeitplan ─────────────────────────────────────────────────
const HS = {
  synOut: 0,
  synDur: 850,
  synAckOut: 850,
  synAckDur: 850,
  ackOut: 1700,
  ackDur: 850,
};
const HS_END = HS.ackOut + HS.ackDur; // 2550
const DATA_START = 2900;
const TIMEOUT_MS = 5600;
const ACK_DUR = 900;

/** Jedes Paket: Startversatz, Weg und Laufzeit durchs Netz. */
const PLAN = [
  { nr: 1, send: 0, route: 1, dur: 2600 },
  { nr: 2, send: 250, route: 0, dur: 1700 },
  {
    nr: 3,
    send: 500,
    route: 1,
    dur: 2400,
    lost: true,
    reRoute: 2,
    reDur: 1900,
  },
  { nr: 4, send: 750, route: 2, dur: 3400 },
  { nr: 5, send: 1000, route: 0, dur: 1500 },
  { nr: 6, send: 1250, route: 1, dur: 2300 },
  { nr: 7, send: 1500, route: 2, dur: 1800 },
  { nr: 8, send: 1750, route: 0, dur: 2050 },
];

/** Alle Sendeversuche (inkl. Nachsendung) mit absoluten Zeiten. */
function buildAttempts() {
  const out = [];
  for (const p of PLAN) {
    const start = DATA_START + p.send;
    if (p.lost) {
      out.push({
        nr: p.nr,
        try: 1,
        start,
        route: p.route,
        dur: p.dur,
        lost: true,
        dropAt: start + p.dur * 0.5,
        timeoutAt: start + TIMEOUT_MS,
      });
      const reStart = start + TIMEOUT_MS;
      out.push({
        nr: p.nr,
        try: 2,
        start: reStart,
        route: p.reRoute,
        dur: p.reDur,
        lost: false,
        arriveAt: reStart + p.reDur,
        ackAt: reStart + p.reDur + ACK_DUR,
        timeoutAt: reStart + TIMEOUT_MS,
      });
    } else {
      out.push({
        nr: p.nr,
        try: 1,
        start,
        route: p.route,
        dur: p.dur,
        lost: false,
        arriveAt: start + p.dur,
        ackAt: start + p.dur + ACK_DUR,
        timeoutAt: start + TIMEOUT_MS,
      });
    }
  }
  return out.sort((a, b) => a.start - b.start);
}

const ATTEMPTS = buildAttempts();
const END = Math.max(...ATTEMPTS.map((a) => a.ackAt ?? a.timeoutAt)) + 900;

// ─── Schritte ─────────────────────────────────────────────────
const STEPS = [
  {
    id: "transfer",
    title: "Acht Pakete, acht Uhren",
    lead: "Jedes Paket nimmt einen eigenen Weg und ist verschieden schnell. Für jedes verschickte Paket läuft beim Sender eine Wartezeit auf das ACK.",
  },
];

// ─── Geometrie ────────────────────────────────────────────────
function pathPoint(route, k) {
  const r = ROUTERS[route];
  if (k < 0.5) {
    const u = k / 0.5;
    return { x: PC.x + (r.x - PC.x) * u, y: PC.y + (r.y - PC.y) * u };
  }
  const u = (k - 0.5) / 0.5;
  return { x: r.x + (SERVER.x - r.x) * u, y: r.y + (SERVER.y - r.y) * u };
}

// ─── Zustand zum Zeitpunkt t ──────────────────────────────────
function stateAt(t) {
  // Handschlag
  const hs = {
    syn:
      t >= HS.synOut && t < HS.synOut + HS.synDur
        ? (t - HS.synOut) / HS.synDur
        : null,
    synAck:
      t >= HS.synAckOut && t < HS.synAckOut + HS.synAckDur
        ? (t - HS.synAckOut) / HS.synAckDur
        : null,
    ack:
      t >= HS.ackOut && t < HS.ackOut + HS.ackDur
        ? (t - HS.ackOut) / HS.ackDur
        : null,
    serverKnows: t >= HS.synAckOut,
    open: t >= HS_END,
  };

  const flying = [];
  const acks = [];
  const drops = [];
  const packets = PLAN.map((p) => ({
    nr: p.nr,
    chunk: CHUNKS[p.nr - 1],
    status: "wartet",
    tries: 0,
    timerLeft: null,
    arrivedAt: null,
    route: p.route,
  }));

  for (const a of ATTEMPTS) {
    const pk = packets[a.nr - 1];
    if (t < a.start) continue;
    pk.tries = a.try;
    pk.route = a.route;

    const limit = a.lost ? a.dur * 0.5 : a.dur;
    const k = (t - a.start) / a.dur;

    if (t < a.start + limit) {
      const pos = pathPoint(a.route, Math.min(k, 1));
      flying.push({ nr: a.nr, chunk: CHUNKS[a.nr - 1], ...pos });
      pk.status = a.try === 2 ? "nochmals unterwegs" : "unterwegs";
    } else if (a.lost) {
      pk.status =
        t >= a.timeoutAt ? "Wartezeit abgelaufen" : "keine Bestätigung";
      if (t < a.dropAt + 1400) drops.push({ route: a.route, nr: a.nr });
    } else {
      pk.arrivedAt = a.arriveAt;
      if (t < a.ackAt) {
        const u = (t - a.arriveAt) / ACK_DUR;
        const pos = pathPoint(a.route, 1 - u);
        acks.push({ nr: a.nr, ...pos });
        pk.status = "angekommen — ACK unterwegs";
      } else {
        pk.status = "bestätigt";
      }
    }

    if (pk.status !== "bestätigt") {
      pk.timerLeft = Math.max(0, a.timeoutAt - t);
      pk.timerTotal = TIMEOUT_MS;
    } else {
      pk.timerLeft = null;
    }
  }

  const arrived = packets
    .filter((p) => p.arrivedAt !== null)
    .sort((x, y) => x.arrivedAt - y.arrivedAt);

  return { hs, flying, acks, drops, packets, arrived };
}

// ─── Kleinteile ───────────────────────────────────────────────
function FlyPacket({ nr, chunk, x, y }) {
  const c = COLORS[nr - 1];
  return (
    <g transform={`translate(${x},${y})`}>
      <rect
        x={-44}
        y={-17}
        width={88}
        height={34}
        rx={6}
        fill="#1d2021"
        stroke={c}
        strokeWidth={2.5}
      />
      <text x={-34} y={5} fill={c} fontSize={14} fontWeight="700">
        {nr}
      </text>
      <line
        x1={-24}
        y1={-12}
        x2={-24}
        y2={12}
        stroke={c}
        strokeWidth={1}
        opacity={0.6}
      />
      <text
        x={10}
        y={5}
        textAnchor="middle"
        fill="#ebdbb2"
        fontSize={13}
        fontFamily="monospace"
        fontWeight="700"
      >
        {sp(chunk)}
      </text>
    </g>
  );
}

function FlyAck({ nr, x, y }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <rect
        x={-30}
        y={-12}
        width={60}
        height={24}
        rx={12}
        fill="#1d2021"
        stroke="#b8bb26"
        strokeWidth={2}
      />
      <text
        y={5}
        textAnchor="middle"
        fill="#b8bb26"
        fontSize={12}
        fontWeight="700"
      >
        ACK {nr}
      </text>
    </g>
  );
}

function Ctrl({ label, color, x, y }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <rect
        x={-42}
        y={-14}
        width={84}
        height={28}
        rx={14}
        fill="#1d2021"
        stroke={color}
        strokeWidth={2.5}
      />
      <text
        y={5}
        textAnchor="middle"
        fill={color}
        fontSize={13}
        fontWeight="700"
      >
        {label}
      </text>
    </g>
  );
}

/** Eine Zeile in der Senderliste: Nummer, Text, Uhr, Status. */
function SenderRow({ p }) {
  const c = COLORS[p.nr - 1];
  const done = p.status === "bestätigt";
  const late =
    p.status === "keine Bestätigung" || p.status === "Wartezeit abgelaufen";
  const pct = p.timerLeft !== null ? (p.timerLeft / TIMEOUT_MS) * 100 : 0;
  return (
    <div
      className={`${style.row} ${done ? style.rowDone : ""} ${late ? style.rowLate : ""}`}
      style={{ "--c": c }}
    >
      <span className={style.rowNr}>{p.nr}</span>
      <span className={style.rowText}>{sp(p.chunk)}</span>
      <span className={style.rowTimer}>
        {p.timerLeft !== null ? (
          <>
            <span className={style.timerBar}>
              <span
                className={`${style.timerFill} ${late ? style.timerFillLate : ""}`}
                style={{ width: `${pct}%` }}
              />
            </span>
            <span
              className={
                late && pct === 0 ? style.timerTextDone : style.timerText
              }
            >
              {pct === 0 ? "⏰ 0.0 s" : `${(p.timerLeft / 1000).toFixed(1)} s`}
            </span>
          </>
        ) : done ? (
          <span className={style.ack}>ACK ✓</span>
        ) : (
          <span className={style.waitText}>bereit</span>
        )}
      </span>
      <span className={`${style.rowStatus} ${late ? style.statusLate : ""}`}>
        {p.status}
        {p.tries === 2 ? " (2. Versuch)" : ""}
      </span>
    </div>
  );
}

// ─── Hauptkomponente ──────────────────────────────────────────
export default function PacketLoss() {
  const [stepIdx, setStepIdx] = useState(0);
  const [t, setT] = useState(0);
  const [rate, setRate] = useState(1);

  const rafRef = useRef(null);
  const lastRef = useRef(null);
  const tRef = useRef(0);
  const toRef = useRef(END);
  const rateRef = useRef(1);
  rateRef.current = rate;

  const play = useCallback((from, to) => {
    cancelAnimationFrame(rafRef.current);
    tRef.current = from;
    toRef.current = to;
    lastRef.current = null;
    setT(from);
    const tick = (now) => {
      if (lastRef.current === null) lastRef.current = now;
      const dt = (now - lastRef.current) * rateRef.current;
      lastRef.current = now;
      tRef.current = Math.min(tRef.current + dt, toRef.current);
      setT(tRef.current);
      if (tRef.current < toRef.current)
        rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const replay = useCallback(() => {
    play(0, END);
  }, [play]);

  useEffect(() => {
    play(0, END);
    return () => cancelAnimationFrame(rafRef.current);
  }, [play]);

  const s = useMemo(() => stateAt(t), [t]);
  const acked = s.packets.filter((p) => p.status === "bestätigt").length;
  const complete = s.arrived.length === N;

  // ─── Netzplan ───────────────────────────────────────────────
  const map = (
    <svg
      className={style.map}
      viewBox={`0 0 ${MAP_W} ${MAP_H}`}
      aria-label="Übertragung im Netz"
    >
      <title>Übertragung im Netz</title>

      {ROUTERS.map((r) => (
        <g key={r.label} opacity={0.5}>
          <line
            x1={PC.x}
            y1={PC.y}
            x2={r.x}
            y2={r.y}
            stroke="#504945"
            strokeWidth={2.5}
            strokeDasharray="7 6"
          />
          <line
            x1={r.x}
            y1={r.y}
            x2={SERVER.x}
            y2={SERVER.y}
            stroke="#504945"
            strokeWidth={2.5}
            strokeDasharray="7 6"
          />
        </g>
      ))}

      {/* Sender */}
      <g>
        <circle
          cx={PC.x}
          cy={PC.y}
          r={32}
          fill="#3c3836"
          stroke="#83a598"
          strokeWidth={2.5}
        />
        <text x={PC.x} y={PC.y + 9} textAnchor="middle" fontSize={24}>
          💻
        </text>
        <text
          x={PC.x}
          y={PC.y + 54}
          textAnchor="middle"
          fill="#83a598"
          fontSize={13}
          fontWeight="700"
        >
          Sender
        </text>
        <text
          x={PC.x}
          y={PC.y + 74}
          textAnchor="middle"
          fill="#928374"
          fontSize={12}
        >
          {acked} / {N} bestätigt
        </text>
      </g>

      {/* Router */}
      {ROUTERS.map((r) => {
        const busy = r.idx === 1 && t >= DATA_START;
        return (
          <g key={r.label}>
            <circle
              cx={r.x}
              cy={r.y}
              r={25}
              fill="#3c3836"
              stroke={busy ? "#fb4934" : "#928374"}
              strokeWidth={2.5}
            />
            <text x={r.x} y={r.y + 7} textAnchor="middle" fontSize={18}>
              📡
            </text>
            <text
              x={r.x}
              y={r.y - 34}
              textAnchor="middle"
              fill={busy ? "#fb4934" : "#928374"}
              fontSize={12}
              fontWeight="700"
            >
              {r.label}
              {busy ? " · überlastet" : ""}
            </text>
          </g>
        );
      })}

      {/* Empfänger */}
      <g>
        <circle
          cx={SERVER.x}
          cy={SERVER.y}
          r={32}
          fill="#3c3836"
          stroke="#b8bb26"
          strokeWidth={2.5}
        />
        <text x={SERVER.x} y={SERVER.y + 9} textAnchor="middle" fontSize={24}>
          🖥️
        </text>
        <text
          x={SERVER.x}
          y={SERVER.y + 54}
          textAnchor="middle"
          fill="#b8bb26"
          fontSize={13}
          fontWeight="700"
        >
          Empfänger
        </text>
        <text
          x={SERVER.x}
          y={SERVER.y + 74}
          textAnchor="middle"
          fill="#928374"
          fontSize={12}
        >
          {s.hs.serverKnows
            ? `erwartet ${N} · erhalten ${s.arrived.length}`
            : "noch nichts bekannt"}
        </text>
      </g>

      {/* Handschlag */}
      {s.hs.syn !== null &&
        (() => {
          const p = pathPoint(1, s.hs.syn);
          return <Ctrl label="SYN" color="#83a598" x={p.x} y={p.y} />;
        })()}
      {s.hs.synAck !== null &&
        (() => {
          const p = pathPoint(1, 1 - s.hs.synAck);
          return <Ctrl label="SYN-ACK" color="#fabd2f" x={p.x} y={p.y} />;
        })()}
      {s.hs.ack !== null &&
        (() => {
          const p = pathPoint(1, s.hs.ack);
          return <Ctrl label="ACK" color="#b8bb26" x={p.x} y={p.y} />;
        })()}

      {/* Datenpakete & Bestätigungen */}
      {s.flying.map((f) => (
        <FlyPacket key={`p${f.nr}`} {...f} />
      ))}
      {s.acks.map((a) => (
        <FlyAck key={`a${a.nr}`} {...a} />
      ))}

      {/* Verlust */}
      {s.drops.map((d) => (
        <g key={`d${d.nr}`}>
          <text
            x={ROUTERS[d.route].x}
            y={ROUTERS[d.route].y + 58}
            textAnchor="middle"
            fontSize={24}
          >
            💥
          </text>
          <text
            x={ROUTERS[d.route].x}
            y={ROUTERS[d.route].y + 80}
            textAnchor="middle"
            fill="#fb4934"
            fontSize={12.5}
            fontWeight="700"
          >
            Paket {d.nr} verworfen
          </text>
        </g>
      ))}

      {/* Statuszeile */}
      <text
        x={MAP_W / 2}
        y={MAP_H - 8}
        textAnchor="middle"
        fill="#928374"
        fontSize={12.5}
      >
        {!s.hs.open
          ? "Verbindungsaufbau läuft — es werden noch keine Daten geschickt"
          : complete
            ? "alle 8 Pakete angekommen und bestätigt"
            : `t = ${(t / 1000).toFixed(1)} s · ${s.flying.length} Paket(e) unterwegs · ${s.acks.length} ACK(s) auf dem Rückweg`}
      </text>
    </svg>
  );

  // ─── Senderliste ────────────────────────────────────────────
  const senderPanel = (
    <div className={style.panel}>
      <div className={style.panelTitle}>
        Beim Sender · Nachricht in {N} Pakete zerlegt
        <span className={style.titleNote}>Uhr = Wartezeit auf das ACK</span>
      </div>
      <div className={style.rows}>
        {s.packets.map((p) => (
          <SenderRow key={p.nr} p={p} />
        ))}
      </div>
    </div>
  );

  // ─── Empfängerliste ─────────────────────────────────────────
  const receiverPanel = (
    <div className={style.panel}>
      <div className={style.panelTitle}>
        Beim Empfänger · Eingang in Ankunftsreihenfolge
        <span className={style.titleNote}>
          {s.hs.serverKnows ? `erwartet: ${N} Pakete` : "wartet auf Verbindung"}
        </span>
      </div>
      <div className={style.chips}>
        {s.arrived.length === 0 && (
          <span className={style.waitText}>noch nichts angekommen …</span>
        )}
        {s.arrived.map((p, i) => (
          <span
            key={p.nr}
            className={style.chip}
            style={{ "--c": COLORS[p.nr - 1] }}
          >
            <span className={style.chipPos}>{i + 1}.</span>
            <span className={style.chipNr}>Nr. {p.nr}</span>
            <span className={style.chipText}>{sp(p.chunk)}</span>
          </span>
        ))}
      </div>
      <div className={style.bufferTitle}>
        Puffer, nach Sequenznummer sortiert
      </div>
      <div className={style.buffer}>
        {CHUNKS.map((c, i) => {
          const here = s.arrived.some((p) => p.nr === i + 1);
          return (
            <span
              key={c + String(i)}
              className={`${style.cell} ${here ? style.cellFull : style.cellGap}`}
              style={{ "--c": COLORS[i] }}
            >
              <span className={style.cellNr}>{i + 1}</span>
              <span className={style.cellText}>{here ? sp(c) : "????"}</span>
            </span>
          );
        })}
      </div>
      <div className={complete ? style.result : style.resultBroken}>
        {complete
          ? MESSAGE
          : sp(
              CHUNKS.map((c, i) =>
                s.arrived.some((p) => p.nr === i + 1) ? c : "????",
              ).join(""),
            )}
      </div>
    </div>
  );

  return (
    <StageShell
      question={
        <>
          Was passiert, wenn ein Paket <strong>verloren geht</strong>?
        </>
      }
      steps={STEPS}
      stepIdx={stepIdx}
      onStep={setStepIdx}
      width={CANVAS_W}
      height={CANVAS_H}
    >
      <div className={style.layout}>
        {map}
        <div className={style.controls}>
          <button type="button" className={style.btn} onClick={replay}>
            ▶ nochmal abspielen
          </button>
          <div className={style.speed}>
            {[0.5, 1, 2].map((r) => (
              <button
                key={r}
                type="button"
                className={`${style.speedBtn} ${rate === r ? style.speedBtnOn : ""}`}
                onClick={() => setRate(r)}
              >
                {r}×
              </button>
            ))}
          </div>
          <p className={style.muted}>
            Jede Uhr links zählt rückwärts: Kommt das ACK rechtzeitig, wird sie
            gelöscht — sonst geht das Paket nochmals los.
          </p>
        </div>
        <div className={style.twoCol}>
          {senderPanel}
          {receiverPanel}
        </div>
      </div>
    </StageShell>
  );
}
