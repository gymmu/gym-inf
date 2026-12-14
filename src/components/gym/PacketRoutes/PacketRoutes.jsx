import { useCallback, useEffect, useRef, useState } from "react";
import StageShell from "../StageShell/StageShell";
import style from "./PacketRoutes.module.css";

/**
 * PacketRoutes — «Nehmen alle Pakete denselben Weg?»
 *
 * Vier Pakete derselben Nachricht laufen über verschiedene Router und
 * brauchen unterschiedlich lange. Dadurch kommen sie in der falschen
 * Reihenfolge an — und genau dafür steht die Sequenznummer drauf.
 *
 * Wege und Laufzeiten werden bei jedem Senden neu gewürfelt.
 */

const CANVAS_W = 1120;
const CANVAS_H = 700;

// ─── Netzplan ─────────────────────────────────────────────────
const MAP_W = 820;
const MAP_H = 404;
const PC = { x: 72, y: 202 };
const SERVER = { x: 672, y: 202 };
const ROUTERS = [
  { idx: 0, x: 372, y: 64, label: "Router A" },
  { idx: 1, x: 372, y: 202, label: "Router B" },
  { idx: 2, x: 372, y: 340, label: "Router C" },
];

const COLORS = ["#fe8019", "#d3869b", "#8ec07c", "#83a598"];

// ─── Nachricht ────────────────────────────────────────────────
const MESSAGE = "WIR TREFFEN UNS UM ACHT";
const CHUNKS = ["WIR TR", "EFFEN ", "UNS UM", " ACHT"];

const STEPS = [
  {
    id: "split",
    title: "Eine Nachricht, vier Pakete",
    lead: "Die Nachricht wird zerlegt. Jedes Stück bekommt eine Nummer — die Sequenznummer.",
  },
  {
    id: "travel",
    title: "Jedes Paket sucht sich seinen eigenen Weg",
    lead: "Jeder Router entscheidet selbst, wohin er weiterreicht — die Pakete nehmen verschiedene Leitungen und sind unterschiedlich lange unterwegs.",
  },
  {
    id: "sort",
    title: "Angekommen — aber durcheinander",
    lead: "Der Empfänger legt die Pakete nach ihrer Nummer in die richtige Reihenfolge und setzt die Nachricht zusammen.",
  },
  {
    id: "why",
    title: "Warum ist das überhaupt gewollt?",
    lead: "Viele Wege machen das Netz belastbar — die Nummerierung macht die Unordnung harmlos.",
  },
];

const TRAVEL_MS = 3600;

/** Wege und Laufzeiten würfeln — Ankunft nie in Sendereihenfolge. */
function makePlan() {
  for (let attempt = 0; attempt < 50; attempt++) {
    const plan = CHUNKS.map((_, i) => ({
      nr: i + 1,
      route: Math.floor(Math.random() * ROUTERS.length),
      delay: i * 180,
      dur: 1500 + Math.random() * 1700,
    }));
    const arrival = [...plan].sort(
      (a, b) => a.delay + a.dur - (b.delay + b.dur),
    );
    const inOrder = arrival.every((p, i) => p.nr === i + 1);
    const allSameRoute = plan.every((p) => p.route === plan[0].route);
    if (!inOrder && !allSameRoute) return plan;
  }
  return CHUNKS.map((_, i) => ({
    nr: i + 1,
    route: i % ROUTERS.length,
    delay: i * 180,
    dur: 2600 - i * 300,
  }));
}

/** Position eines Pakets zum Zeitpunkt t (ms). */
function positionAt(p, t) {
  const local = t - p.delay;
  if (local <= 0) return { x: PC.x, y: PC.y, progress: 0 };
  const prog = Math.min(local / p.dur, 1);
  const r = ROUTERS[p.route];
  if (prog < 0.5) {
    const k = prog / 0.5;
    return {
      x: PC.x + (r.x - PC.x) * k,
      y: PC.y + (r.y - PC.y) * k,
      progress: prog,
    };
  }
  const k = (prog - 0.5) / 0.5;
  return {
    x: r.x + (SERVER.x - r.x) * k,
    y: r.y + (SERVER.y - r.y) * k,
    progress: prog,
  };
}

function Chunk({ nr, text, color, state }) {
  return (
    <div
      className={`${style.chunk} ${state === "ghost" ? style.chunkGhost : ""}`}
      style={{ "--c": color }}
    >
      <span className={style.chunkNr}>Nr. {nr}</span>
      <span className={style.chunkText}>{text.replace(/ /g, "␣")}</span>
    </div>
  );
}

// ─── Hauptkomponente ──────────────────────────────────────────
export default function PacketRoutes() {
  const [stepIdx, setStepIdx] = useState(0);
  const [plan, setPlan] = useState(makePlan);
  const [elapsed, setElapsed] = useState(0);

  const rafRef = useRef(null);
  const startRef = useRef(null);

  const step = STEPS[stepIdx];
  const animating = step.id === "travel";

  const play = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    startRef.current = null;
    setElapsed(0);
    const tick = (now) => {
      if (startRef.current === null) startRef.current = now;
      const t = now - startRef.current;
      setElapsed(t);
      if (t < TRAVEL_MS + 600) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  /** Neue Wege würfeln und losschicken. */
  const send = useCallback(() => {
    setPlan(makePlan());
    play();
  }, [play]);

  useEffect(() => {
    if (!animating) {
      cancelAnimationFrame(rafRef.current);
      setElapsed(TRAVEL_MS * 2);
      return;
    }
    play();
    return () => cancelAnimationFrame(rafRef.current);
  }, [animating, play]);

  // ─── Ankunftsreihenfolge ────────────────────────────────────
  const arrivalOrder = [...plan].sort(
    (a, b) => a.delay + a.dur - (b.delay + b.dur),
  );
  const arrived = arrivalOrder.filter((p) => elapsed >= p.delay + p.dur);
  const inFlight = plan.filter(
    (p) => elapsed > p.delay && elapsed < p.delay + p.dur,
  );

  const map = (
    <svg
      className={style.map}
      viewBox={`0 0 ${MAP_W} ${MAP_H}`}
      aria-label="Wege der Pakete durch das Netz"
    >
      <title>Wege der Pakete durch das Netz</title>

      {/* Leitungen */}
      {ROUTERS.map((r) => {
        const used = plan.some((p) => p.route === r.idx);
        return (
          <g key={r.label} opacity={used ? 0.75 : 0.25}>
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
        );
      })}

      {/* PC */}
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
      </g>

      {/* Router */}
      {ROUTERS.map((r) => (
        <g key={r.label}>
          <circle
            cx={r.x}
            cy={r.y}
            r={26}
            fill="#3c3836"
            stroke="#928374"
            strokeWidth={2.5}
          />
          <text x={r.x} y={r.y + 7} textAnchor="middle" fontSize={19}>
            📡
          </text>
          <text
            x={r.x}
            y={r.y - 36}
            textAnchor="middle"
            fill="#928374"
            fontSize={12}
            fontWeight="700"
          >
            {r.label}
          </text>
        </g>
      ))}

      {/* Server */}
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
      </g>

      {/* Pakete unterwegs */}
      {inFlight.map((p) => {
        const pos = positionAt(p, elapsed);
        return (
          <g key={p.nr} transform={`translate(${pos.x},${pos.y})`}>
            <rect
              x={-26}
              y={-15}
              width={52}
              height={30}
              rx={6}
              fill="#1d2021"
              stroke={COLORS[p.nr - 1]}
              strokeWidth={2.5}
            />
            <text
              y={5}
              textAnchor="middle"
              fill={COLORS[p.nr - 1]}
              fontSize={13}
              fontWeight="700"
            >
              📦 {p.nr}
            </text>
          </g>
        );
      })}

      <text
        x={MAP_W / 2}
        y={MAP_H - 8}
        textAnchor="middle"
        fill="#928374"
        fontSize={12}
      >
        {animating
          ? `${arrived.length} von ${plan.length} Paketen angekommen`
          : "alle Pakete angekommen"}
      </text>
    </svg>
  );

  return (
    <StageShell
      question={
        <>
          Nehmen alle Pakete einer Nachricht <strong>denselben Weg</strong>?
        </>
      }
      steps={STEPS}
      stepIdx={stepIdx}
      onStep={setStepIdx}
      width={CANVAS_W}
      height={CANVAS_H}
    >
      {/* ── 1 · Zerlegen ────────────────────────────────── */}
      {step.id === "split" && (
        <div className={style.column}>
          <div className={style.sectionLabel}>Die ganze Nachricht</div>
          <div className={style.bigText}>{MESSAGE}</div>
          <div className={style.sectionLabel}>
            wird zerlegt — jedes Stück bekommt eine Nummer
          </div>
          <div className={style.chunkRow}>
            {CHUNKS.map((c, i) => (
              <Chunk key={c} nr={i + 1} text={c} color={COLORS[i]} />
            ))}
          </div>
          <div className={style.panel}>
            <div className={style.panelTitle}>Was auf jedem Paket steht</div>
            <ul className={style.list}>
              <li>
                <strong>Absender</strong> und <strong>Empfänger</strong> — damit
                die Router wissen, wohin.
              </li>
              <li>
                <strong>Sequenznummer</strong> — das wievielte Stück der Sendung
                darin steckt.
              </li>
              <li>Das Stück Daten selbst.</li>
            </ul>
            <p className={style.muted}>
              Ab jetzt ist jedes Paket für sich allein unterwegs. Es weiss
              nichts von den anderen.
            </p>
          </div>
        </div>
      )}

      {/* ── 2 + 3 · Reise und Sortieren ─────────────────── */}
      {(step.id === "travel" || step.id === "sort") && (
        <div className={style.mapLayout}>
          <div className={style.mapCol}>
            {map}
            <div className={style.mapFoot}>
              <p className={style.muted}>
                Die Wege werden bei jedem Senden neu gewürfelt — wie im echten
                Netz, wo jeder Router selbst entscheidet.
              </p>
              <button
                type="button"
                className={style.btn}
                onClick={() => {
                  setStepIdx(1);
                  send();
                }}
              >
                ▶ nochmal senden
              </button>
            </div>
          </div>

          <div className={style.side}>
            <div className={style.panel}>
              <div className={style.panelTitle}>
                Eingang beim Empfänger (Ankunftsreihenfolge)
              </div>
              <div className={style.stack}>
                {arrivalOrder.map((p) => {
                  const isHere = arrived.includes(p);
                  return (
                    <div
                      key={p.nr}
                      className={`${style.slot} ${isHere ? style.slotFull : ""}`}
                      style={{ "--c": COLORS[p.nr - 1] }}
                    >
                      {isHere ? (
                        <>
                          <span className={style.chunkNr}>Nr. {p.nr}</span>
                          <span className={style.chunkText}>
                            {CHUNKS[p.nr - 1].replace(/ /g, "␣")}
                          </span>
                          <span className={style.via}>
                            via {ROUTERS[p.route].label}
                          </span>
                        </>
                      ) : (
                        <span className={style.waiting}>… unterwegs</span>
                      )}
                    </div>
                  );
                })}
              </div>
              <p className={style.muted}>
                Reihenfolge des Eingangs:{" "}
                <strong>
                  {arrivalOrder.map((p) => p.nr).join(" → ") || "—"}
                </strong>
              </p>
            </div>

            {step.id === "sort" && (
              <div className={style.panel}>
                <div className={style.panelTitle}>Nach Nummer sortiert</div>
                <div className={style.sortedRow}>
                  {CHUNKS.map((c, i) => (
                    <Chunk key={c} nr={i + 1} text={c} color={COLORS[i]} />
                  ))}
                </div>
                <div className={style.result}>{MESSAGE}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── 4 · Warum ───────────────────────────────────── */}
      {step.id === "why" && (
        <div className={style.twoCol}>
          <div className={style.panel}>
            <div className={style.panelTitle}>
              Viele Wege = belastbares Netz
            </div>
            <ul className={style.list}>
              <li>
                Kein Router kennt den ganzen Weg — jeder reicht nur{" "}
                <strong>einen Schritt weiter</strong>.
              </li>
              <li>
                Ist eine Leitung überlastet oder kaputt, geht es über eine
                andere weiter. Die Sendung bricht nicht ab.
              </li>
              <li>
                Es gibt keine Zentrale, die alles steuert — das Internet
                funktioniert trotzdem.
              </li>
            </ul>
          </div>
          <div className={style.panel}>
            <div className={style.panelTitle}>Der Preis: Unordnung</div>
            <ul className={style.list}>
              <li>
                Verschiedene Wege heissen verschiedene Laufzeiten — die Pakete
                kommen durcheinander an.
              </li>
              <li>
                Die <strong>Sequenznummer</strong> macht das harmlos: Der
                Empfänger sortiert, bevor er zusammensetzt.
              </li>
              <li>
                Fehlt eine Nummer, merkt der Empfänger es sofort — und das
                fehlende Paket wird nachgeliefert.
              </li>
            </ul>
            <div className={style.result}>{MESSAGE}</div>
          </div>
        </div>
      )}
    </StageShell>
  );
}
