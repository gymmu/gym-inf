import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import StageShell from "../StageShell/StageShell";
import style from "./UdpStream.module.css";

/**
 * UdpStream — «Fire and Forget»
 *
 * Gegenstück zu PacketLoss: dieselbe Netzwerk-Topologie (Sender · Router ·
 * Empfänger), aber ohne jede Absicherung.
 *
 *   1. Es fliessen sehr viele Pakete — ein ununterbrochener Strom.
 *   2. Der Sender schickt los und vergisst sofort: keine Kopie, keine Uhr,
 *      keine Bestätigung.
 *   3. Verworfene Pakete hinterlassen eine Lücke, die niemand nachfordert.
 */

const CANVAS_W = 1120;
const CANVAS_H = 780;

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

// ─── Datenstrom ───────────────────────────────────────────────
const COUNT = 30; // Pakete pro Durchlauf
const BYTES = 1472; // Nutzlast pro Paket
const LAUNCH_MS = 230; // Abstand zwischen zwei Paketen
const CYCLE_PAD = 1200;

/** Diese Pakete werden von Router B verworfen (Schritt 3 und 4). */
const LOST = new Set([4, 5, 12, 19, 20, 26]);

/** Deterministischer «Zufall»: Weg und Laufzeit pro Paket. */
const PLAN = Array.from({ length: COUNT }, (_, i) => {
  const route = LOST.has(i) ? 1 : (i * 5 + 1) % 3;
  return {
    i,
    start: i * LAUNCH_MS,
    route,
    dur: 1600 + ((i * 37) % 7) * 130,
  };
});

const CYCLE_MS = Math.max(...PLAN.map((p) => p.start + p.dur)) + CYCLE_PAD;
const DROP_SHOW = 900; // wie lange die Verlust-Markierung stehen bleibt

// ─── Schritte ─────────────────────────────────────────────────
const STEPS = [
  {
    id: "verlust",
    title: "Fire and Forget — losschicken und vergessen",
    lead: "Sehr viele Pakete, kein Handschlag, keine Bestätigung. Router B verwirft einzelne davon — und niemand merkt es, weil niemand nachfragt.",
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
  const flying = [];
  const drops = [];
  const status = new Array(COUNT).fill("wartet");
  let sent = 0;
  let arrived = 0;
  let lost = 0;

  for (const p of PLAN) {
    if (t < p.start) continue;
    sent += 1;
    const dead = LOST.has(p.i);
    const k = (t - p.start) / p.dur;

    if (dead) {
      if (k < 0.5) {
        status[p.i] = "unterwegs";
        flying.push({ i: p.i, ...pathPoint(p.route, k), lost: true });
      } else {
        status[p.i] = "verworfen";
        lost += 1;
        if (t < p.start + p.dur * 0.5 + DROP_SHOW)
          drops.push({ i: p.i, route: p.route });
      }
      continue;
    }

    if (k < 1) {
      status[p.i] = "unterwegs";
      flying.push({ i: p.i, ...pathPoint(p.route, k), lost: false });
    } else {
      status[p.i] = "angekommen";
      arrived += 1;
    }
  }

  return { flying, drops, status, sent, arrived, lost };
}

const fmt = (n) => n.toLocaleString("de-CH");

// ─── Kleinteile ───────────────────────────────────────────────
function FlyPacket({ i, x, y, lost }) {
  const c = lost ? "#fb4934" : "#fe8019";
  return (
    <g transform={`translate(${x},${y})`}>
      <rect
        x={-40}
        y={-15}
        width={80}
        height={30}
        rx={6}
        fill="#1d2021"
        stroke={c}
        strokeWidth={2.5}
      />
      <text x={-30} y={5} fill={c} fontSize={12} fontWeight="700">
        {i + 1}
      </text>
      <line
        x1={-20}
        y1={-11}
        x2={-20}
        y2={11}
        stroke={c}
        strokeWidth={1}
        opacity={0.6}
      />
      <text
        x={12}
        y={5}
        textAnchor="middle"
        fill="#928374"
        fontSize={11}
        fontFamily="monospace"
      >
        {BYTES} B
      </text>
    </g>
  );
}

// ─── Hauptkomponente ──────────────────────────────────────────
export default function UdpStream() {
  const [stepIdx, setStepIdx] = useState(0);
  const [t, setT] = useState(0);
  const [rate, setRate] = useState(1);

  const rafRef = useRef(null);
  const lastRef = useRef(null);
  const tRef = useRef(0);
  const rateRef = useRef(1);
  rateRef.current = rate;

  // ─── Dauerschleife: der Strom reisst nicht ab ───────────────
  const play = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    tRef.current = 0;
    lastRef.current = null;
    setT(0);
    const tick = (now) => {
      if (lastRef.current === null) lastRef.current = now;
      const dt = (now - lastRef.current) * rateRef.current;
      lastRef.current = now;
      tRef.current = (tRef.current + dt) % CYCLE_MS;
      setT(tRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    play();
    return () => cancelAnimationFrame(rafRef.current);
  }, [play]);

  const s = useMemo(() => stateAt(t), [t]);
  const lostPct = s.sent > 0 ? Math.round((s.lost / s.sent) * 100) : 0;

  // ─── Netzplan ───────────────────────────────────────────────
  const map = (
    <svg
      className={style.map}
      viewBox={`0 0 ${MAP_W} ${MAP_H}`}
      aria-label="Datenstrom mit UDP durchs Netz"
    >
      <title>Datenstrom mit UDP durchs Netz</title>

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
          📹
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
          {s.sent} raus · 0 gemerkt
        </text>
      </g>

      {/* Router */}
      {ROUTERS.map((r) => {
        const busy = r.idx === 1;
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
          {s.arrived} erhalten
        </text>
      </g>

      {/* Hinweis: nichts kommt zurück */}
      <g opacity={0.9}>
        <text
          x={MAP_W / 2}
          y={MAP_H - 30}
          textAnchor="middle"
          fill="#fb4934"
          fontSize={12.5}
          fontWeight="700"
        >
          ← keine Bestätigungen · keine Nachforderungen · kein Rückkanal ←
        </text>
      </g>

      {/* Pakete */}
      {s.flying.map((f) => (
        <FlyPacket key={`p${f.i}`} {...f} />
      ))}

      {/* Verlust */}
      {s.drops.map((d) => (
        <g key={`d${d.i}`}>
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
            Paket {d.i + 1} verworfen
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
        t = {(t / 1000).toFixed(1)} s · {s.flying.length} Paket(e) unterwegs ·{" "}
        {fmt(s.sent * BYTES)} Bytes losgeschickt
      </text>
    </svg>
  );

  // ─── Senderpanel ────────────────────────────────────────────
  const senderPanel = (
    <div className={style.panel}>
      <div className={style.panelTitle}>
        Beim Sender
        <span className={style.titleNote}>keine Uhren, keine Kopien</span>
      </div>
      <p className={style.motto}>Fire and Forget</p>
      <p className={style.mottoSub}>
        Paket raus — Paket vergessen. Verloren? Der Sender erfährt es nie.
      </p>
      <div className={style.statRow}>
        <div className={style.stat}>
          <b>{s.sent}</b>
          <span>losgeschickt</span>
        </div>
        <div className={style.stat}>
          <b>{fmt(s.sent * BYTES)}</b>
          <span>Bytes</span>
        </div>
        <div className={style.stat}>
          <b>0</b>
          <span>Kopien gemerkt</span>
        </div>
      </div>
      <div className={style.memory}>
        <span className={style.memoryLabel}>Gedächtnis des Senders</span>
        <span className={style.memoryEmpty}>— leer —</span>
      </div>
      <p className={style.muted}>
        Ein Livestream erzeugt rund 2000 Pakete pro Sekunde. Auf jede
        Bestätigung zu warten, würde den Strom ausbremsen — also gibt es keine
        Liste offener Pakete, keine Wartezeit, keine Nachsendung.
      </p>
    </div>
  );

  // ─── Empfängerpanel ─────────────────────────────────────────
  const receiverPanel = (
    <div className={style.panel}>
      <div className={style.panelTitle}>
        Beim Empfänger
        <span className={style.titleNote}>
          {s.arrived} angekommen · {s.lost} fehlen ({lostPct} %)
        </span>
      </div>
      <div className={style.buffer}>
        {PLAN.map((p) => {
          const st = s.status[p.i];
          return (
            <span
              key={p.i}
              className={`${style.cell} ${
                st === "angekommen"
                  ? style.cellFull
                  : st === "verworfen"
                    ? style.cellGap
                    : st === "unterwegs"
                      ? style.cellFly
                      : style.cellWait
              }`}
            >
              {st === "verworfen" ? "✕" : p.i + 1}
            </span>
          );
        })}
      </div>
      <p className={style.muted}>
        Der Empfänger nimmt, was kommt, und spielt es sofort ab. Die roten
        Lücken bleiben Lücken — im Video ein kurzes Ruckeln, im Ton ein Knacken.
        Danach läuft der Strom weiter, als wäre nichts gewesen.
      </p>
      <div className={style.compare}>
        <div>
          <strong className={style.tcp}>TCP</strong>
          <p className={style.muted}>
            Webseite, E-Mail, Download — <em>alles</em> muss ankommen. Dafür
            Handschlag, Uhren und Nachsendungen.
          </p>
        </div>
        <div>
          <strong className={style.udp}>UDP</strong>
          <p className={style.muted}>
            Livestream, Videoanruf, Online-Spiel — <em>jetzt</em> ist wichtiger
            als vollständig. Fire and Forget.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <StageShell
      question={
        <>
          Wie schickt man <strong>sehr viele</strong> Daten möglichst schnell?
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
          <button type="button" className={style.btn} onClick={play}>
            ↺ Strom neu starten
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
            Jedes Paket trägt {BYTES} Bytes — was genau drinsteht, spielt hier
            keine Rolle. Wichtig ist nur: Es sind sehr viele, und sie müssen
            jetzt fliessen.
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
