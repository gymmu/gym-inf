import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import useStageFullscreen from "../useStageFullscreen";
import style from "./SharedChannel.module.css";

/**
 * SharedChannel — «Wie wird überhaupt gesendet — und warum stört ein grosser
 * Brocken alle anderen?»
 *
 * Bewusst stark vereinfachtes Bild: Die Leitung blinkt.
 *   Strom an  = 1
 *   Strom aus = 0
 * Damit das funktioniert, müssen sich beide Seiten auf denselben **Takt**
 * einigen. (Physikalisch ist das nicht die ganze Wahrheit — als Erklärmodell
 * für die FMS reicht es.)
 *
 * Ab Schritt 2 ist immer die Netzwerktopologie zu sehen: Clients links, die
 * gemeinsame Leitung in der Mitte, der Server rechts.
 *
 *   1. Beide auf denselben Takt einstellen.
 *   2. Ein Client, ein Server: Die Bits werden in die Leitung geschoben,
 *      die Leitung blinkt, auf der anderen Seite kommen sie wieder heraus.
 *   3. Drei Clients an derselben Leitung: gleichzeitig → der Server erhält
 *      Unsinn; nacheinander → alle drei Nachrichten kommen korrekt an.
 *   4. Derselbe Aufbau mit einer grossen Datei: am Stück blockiert sie alle,
 *      in Stücken kommen die anderen zwischendurch dran.
 *
 * Diese Grafik steht *vor* `PacketSplit`: Sie liefert den Grund, warum eine
 * Datei überhaupt zerlegt wird.
 */

// ─── Bühnenmasse (16:9) ───────────────────────────────────────
const CANVAS_W = 1120;
const CANVAS_H = 630;

const STEPS = [
  {
    id: "tune",
    title: "Bits in die Leitung schieben — im selben Takt",
    lead: "Der Client schiebt alle 420 ms ein Bit aus seinem Sendepuffer hinaus. Sobald ein Bit die Leitung erreicht, liegt es dort an — hell = Strom an = 1, dunkel = Strom aus = 0 — und ist im selben Moment beim Server. Der schaut in seinem eigenen Takt hin: Nur wenn beide gleich schnell sind, liest er jedes Bit genau einmal.",
  },
  {
    id: "many",
    title: "Drei Clients an derselben Leitung",
    lead: "Jetzt hängen alle am selben Draht. Schicken alle gleichzeitig, mischt sich das Blinken und der Server liest Unsinn. Der Reihe nach kommt dagegen jede Nachricht korrekt an.",
  },
  {
    id: "block",
    title: "Eine grosse Datei am Stück blockiert alle",
    lead: "Gleicher Aufbau, aber der Laptop hat ein 3-MB-Video zu senden. Vergleichen Sie: am Stück — und in Stücken.",
  },
];

// ─── Bits & Takt ──────────────────────────────────────────────
function bitsOf(ch) {
  return ch
    .charCodeAt(0)
    .toString(2)
    .padStart(8, "0")
    .split("")
    .map((v, i) => ({ nr: i + 1, v }));
}

const BIT_TEXT = "H";
const BIT_STR = BIT_TEXT.charCodeAt(0).toString(2).padStart(8, "0");
const BITS = bitsOf(BIT_TEXT);

/** Dauer eines Takts beim Sender (ms). */
const SENDER_TAKT = 420;
/** Schritt 1: Breite des Sendepuffers und eines Bit-Kästchens (px). */
const QUEUE_W = 200;
const QUEUE_STEP = 26;
/** Schritt 1: Pause am Ende eines Durchlaufs. */
const TUNE_PAUSE = 1600;

/** Takt-Einstellungen beim Empfänger (Faktor auf den Sendertakt). */
const TAKTE = [
  { f: 0.5, label: "doppelt so schnell", hint: "schaut 2× pro Takt hin" },
  { f: 1, label: "gleicher Takt", hint: "schaut genau 1× pro Takt hin" },
  { f: 2, label: "halb so schnell", hint: "schaut nur jeden 2. Takt hin" },
];

// ─── Geräte ───────────────────────────────────────────────────
const DEVICES = [
  {
    id: "A",
    icon: "💻",
    name: "Laptop",
    msg: "H",
    job: "Video 3 MB",
    color: "var(--color-orange)",
  },
  {
    id: "B",
    icon: "📱",
    name: "Handy",
    msg: "i",
    job: "Chat-Nachricht",
    color: "var(--color-green)",
  },
  {
    id: "C",
    icon: "📺",
    name: "TV",
    msg: "!",
    job: "Klick auf einen Link",
    color: "var(--color-blue)",
  },
];

const MSG_BITS = Object.fromEntries(DEVICES.map((d) => [d.id, bitsOf(d.msg)]));

/** Takt in Schritt 3. */
const MANY_TAKT = 260;

// ─── Schritt 4: Sendeaufträge ─────────────────────────────────
const JOBS = [
  { id: "A", arrive: 0, size: 24 },
  { id: "B", arrive: 2, size: 1 },
  { id: "C", arrive: 4, size: 2 },
];

/** Dauer eines Zeitschlitzes in der Animation. */
const SLOT_MS = 260;
/** Wie viele Zeitschlitze die Zeitachse breit ist. */
const TIMELINE_SLOTS = 28;

/**
 * Belegung der Leitung berechnen.
 * `chunk = Infinity` → jeder sendet am Stück; sonst reihum in kleinen Stücken.
 */
function schedule(chunk) {
  const rest = JOBS.map((j) => ({
    ...j,
    left: j.size,
    firstStart: null,
    finish: null,
    lastSent: -1,
  }));
  const blocks = [];
  let t = 0;
  let guard = 0;
  while (rest.some((j) => j.left > 0) && guard++ < 500) {
    const ready = rest.filter((j) => j.left > 0 && j.arrive <= t);
    if (ready.length === 0) {
      t += 1;
      continue;
    }
    ready.sort((a, b) => a.lastSent - b.lastSent || a.arrive - b.arrive);
    const job = ready[0];
    const len = Math.min(job.left, chunk);
    blocks.push({ id: job.id, start: t, len });
    if (job.firstStart === null) job.firstStart = t;
    t += len;
    job.left -= len;
    job.lastSent = t;
    if (job.left === 0) job.finish = t;
  }
  return { blocks, jobs: rest, total: t };
}

// ─── Bausteine der Topologie ──────────────────────────────────

/** Ein Client links an der Leitung. */
function ClientCard({ dev, state, inline, children }) {
  return (
    <div
      className={`${style.client} ${inline ? style.clientInline : ""} ${
        state === "send" ? style.clientActive : ""
      } ${state === "wait" ? style.clientWaiting : ""}`}
      style={{ "--c": dev.color }}
    >
      <div className={style.clientHead}>
        <span className={style.deviceIcon}>{dev.icon}</span>
        <strong>{dev.name}</strong>
        <span className={style.clientState}>
          {state === "send"
            ? "sendet …"
            : state === "wait"
              ? "wartet"
              : state === "done"
                ? "fertig"
                : "bereit"}
        </span>
      </div>
      {children}
    </div>
  );
}

/** Bit-Chips, z.B. der Sendepuffer eines Clients. */
function BitChips({ bits, sentCount, dim }) {
  return (
    <div className={style.chipRow}>
      {bits.map((b) => (
        <span
          key={b.nr}
          className={`${style.chipBit} ${b.nr <= sentCount ? style.chipSent : ""} ${
            dim ? style.chipDim : ""
          }`}
        >
          {b.v}
        </span>
      ))}
    </div>
  );
}

/**
 * Topologie: Clients — Stichleitungen — gemeinsame Leitung — Server.
 * `on` schaltet das Leuchten, `clash` zeigt die Kollision.
 */
function Topology({ clients, wire, server }) {
  const { on = false, color = "var(--color-yellow)", clash = false } = wire;
  const lit = clash ? on && style.spineClash : on && style.spineOn;
  const busClass = `${style.spine} ${lit || ""}`;
  return (
    <div className={style.topo}>
      <div className={style.clientCol}>{clients.map((c) => c.card)}</div>

      <div className={style.stubCol}>
        {clients.map((c) => (
          <div key={c.key} className={style.stubRow}>
            <span
              className={`${style.stub} ${
                c.active && on ? (clash ? style.stubClash : style.stubOn) : ""
              }`}
              style={{ "--c": c.color }}
            />
          </div>
        ))}
      </div>

      <div className={busClass} style={{ "--c": color }} />

      <div className={style.linkCol}>
        <span
          className={`${style.link} ${on ? (clash ? style.linkClash : style.linkOn) : ""}`}
          style={{ "--c": color }}
        />
        <span className={style.wireState}>
          {clash
            ? "an? aus? — nicht lesbar"
            : on
              ? "Strom an · 1"
              : "Strom aus · 0"}
        </span>
      </div>

      <div className={style.serverCol}>{server}</div>
    </div>
  );
}

// ─── Hauptkomponente ──────────────────────────────────────────
export default function SharedChannel() {
  const [stepIdx, setStepIdx] = useState(0);
  const [taktIdx, setTaktIdx] = useState(2); // Empfänger: zuerst falsch
  const [manyMode, setManyMode] = useState(null); // null | "collide" | "turns"
  const [chunked, setChunked] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [scale, setScale] = useState(1);

  const { fullscreen, setFullscreen, setAnchor, setOverlay, host, flowStyle } =
    useStageFullscreen({
      steps: STEPS.length,
      stepIdx,
      onStep: setStepIdx,
      reset: useCallback(() => {
        setStepIdx(0);
        setManyMode(null);
        setChunked(false);
      }, []),
    });

  const rafRef = useRef(null);
  const startRef = useRef(null);

  const step = STEPS[stepIdx];

  const go = useCallback(
    (delta) =>
      setStepIdx((i) => Math.min(STEPS.length - 1, Math.max(0, i + delta))),
    [],
  );

  // ─── Skalierung ─────────────────────────────────────────────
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

  const plan = useMemo(() => schedule(chunked ? 2 : Infinity), [chunked]);

  const manyDuration =
    manyMode === "collide"
      ? 8 * MANY_TAKT + 900
      : manyMode === "turns"
        ? 3 * 8 * MANY_TAKT + 900
        : 0;

  /** Wie lange die Uhr für diesen Schritt läuft (Infinity = Dauerschleife). */
  const duration =
    step.id === "tune"
      ? Number.POSITIVE_INFINITY
      : step.id === "block"
        ? plan.total * SLOT_MS + 900
        : manyDuration;

  // ─── Uhr: läuft bei jedem Schritt- oder Moduswechsel neu an ─
  // biome-ignore lint/correctness/useExhaustiveDependencies: runKey startet die Uhr absichtlich neu
  useEffect(() => {
    cancelAnimationFrame(rafRef.current);
    startRef.current = null;
    setElapsed(0);
    if (duration === 0) return;
    const tick = (now) => {
      if (startRef.current === null) startRef.current = now;
      const ms = now - startRef.current;
      setElapsed(ms);
      if (ms < duration) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [duration, runKey]);

  const replay = () => setRunKey((n) => n + 1);

  // ═══ Schritt 1: Bits werden aus dem Client geschoben ═══════
  const takt = TAKTE[taktIdx];
  const tuned = takt.f === 1;

  /** Wann der Server zum k-ten Mal hinschaut (Mitte des ersten Takts + k·Takt). */
  const sampleAt = (k) => SENDER_TAKT * (0.5 + k * takt.f);
  /** Ein Durchlauf dauert, bis auch der langsamste Server fertig ist. */
  const tuneCycle =
    Math.max(BITS.length * SENDER_TAKT, sampleAt(BITS.length - 1) + 400) +
    TUNE_PAUSE;
  /** Zeit innerhalb eines Durchlaufs, in Takten gerechnet. */
  const tuneT = elapsed % tuneCycle;
  const taktPos = tuneT / SENDER_TAKT;
  /** Dieses Bit wird gerade aus dem Client geschoben — es liegt auf der Leitung. */
  const lineIdx = Math.floor(taktPos);
  const onLine = lineIdx < BITS.length ? BITS[lineIdx] : null;
  const lineOn = onLine?.v === "1";

  const readCount = BITS.filter((b) => tuneT >= sampleAt(b.nr - 1)).length;
  const sampling = BITS.some((b) => Math.abs(tuneT - sampleAt(b.nr - 1)) < 110);
  /** Was der Server bei seinen Abtastungen von der Leitung abliest. */
  const readBits = BITS.map((b) => {
    const k = b.nr - 1;
    const idx = Math.floor(sampleAt(k) / SENDER_TAKT);
    return {
      nr: b.nr,
      v: idx < BITS.length ? BITS[idx].v : "0",
      read: k < readCount,
    };
  });
  const readStr = readBits.map((b) => b.v).join("");

  const stageTune = (
    <div className={style.column}>
      <div className={style.tuneRow}>
        <div
          className={`${style.client} ${style.clientActive}`}
          style={{ "--c": "var(--color-orange)" }}
        >
          <div className={style.clientHead}>
            <span className={style.deviceIcon}>💻</span>
            <strong>Client</strong>
          </div>
          <span className={style.bufferLabel}>
            schiebt alle {SENDER_TAKT} ms ein Bit hinaus
          </span>
          {/* Sendepuffer: die Bits rutschen nach rechts aus dem Gerät heraus. */}
          <div className={style.queue}>
            {BITS.map((b) => {
              const x =
                QUEUE_W - QUEUE_STEP - (b.nr - 1 - taktPos) * QUEUE_STEP;
              if (x < -QUEUE_STEP || x > QUEUE_W) return null;
              return (
                <span
                  key={`q-${b.nr}`}
                  className={`${style.queueBit} ${b.v === "1" ? style.queueOn : style.queueOff}`}
                  style={{ left: `${x}px` }}
                >
                  {b.v}
                </span>
              );
            })}
          </div>
        </div>

        <div className={style.rail}>
          <span className={style.railLabel}>Leitung</span>
          <div className={`${style.lineBar} ${lineOn ? style.lineBarOn : ""}`}>
            <span className={style.lineBarText}>
              {onLine
                ? lineOn
                  ? "Strom an · 1"
                  : "Strom aus · 0"
                : "nichts mehr zu senden"}
            </span>
          </div>
          <span className={style.railHint}>
            Das Bit am Rand des Clients liegt auf der Leitung — und ist damit im
            selben Moment auch beim Server.
          </span>
        </div>

        <div
          className={`${style.client} ${sampling ? style.clientActive : ""}`}
          style={{
            "--c": tuned ? "var(--color-green)" : "var(--color-red)",
          }}
        >
          <div className={style.clientHead}>
            <span className={style.deviceIcon}>🖥️</span>
            <strong>Server</strong>
            <span
              className={`${style.eye} ${sampling ? style.eyeFlash : ""} ${
                tuned ? style.eyeOk : style.eyeBad
              }`}
            />
          </div>
          <span className={style.bufferLabel}>
            schaut alle {Math.round(SENDER_TAKT * takt.f)} ms hin
          </span>
          <div className={style.chipRow}>
            {readBits.map((b) => (
              <span
                key={`read-${b.nr}`}
                className={`${style.chipBit} ${
                  b.read
                    ? b.v === BITS[b.nr - 1].v
                      ? style.readOk
                      : style.readBad
                    : style.chipDim
                }`}
              >
                {b.read ? b.v : "·"}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className={style.dialRow}>
        <span className={style.dialLabel}>Server-Takt</span>
        {TAKTE.map((t, i) => (
          <button
            key={t.label}
            type="button"
            className={`${style.choice} ${i === taktIdx ? style.choiceActive : ""}`}
            onClick={() => setTaktIdx(i)}
          >
            {t.label}
            <span className={style.choiceSize}>{t.hint}</span>
          </button>
        ))}
      </div>

      <div className={style.screen}>
        <span className={style.screenLabel}>gesendet</span>
        <span className={style.screenBits}>{BIT_STR}</span>
        <span className={style.screenLabel}>gelesen</span>
        <span className={tuned ? style.screenOk : style.screenBad}>
          {readStr}
        </span>
        <span className={tuned ? style.verdictOk : style.verdictBad}>
          {tuned
            ? `✓ Gleicher Takt — jedes Bit wird genau einmal abgelesen: «${BIT_TEXT}».`
            : takt.f < 1
              ? "✗ Zu schnell — der Server liest dasselbe Bit mehrmals ab."
              : "✗ Zu langsam — jedes zweite Bit ist schon wieder weg, bevor er hinschaut."}
        </span>
      </div>
    </div>
  );

  // ═══ Schritt 2: drei Clients, ein Server ════════════════════
  const collide = manyMode === "collide";
  const manySlot = manyMode ? Math.floor(elapsed / MANY_TAKT) : -1;

  /** Kollision: alle schicken gleichzeitig, der Server sieht nur «irgendwas». */
  const clashBitIdx = Math.min(manySlot, 8);
  // Bei der Kollision flackert die Leitung unlesbar.
  const clashOn =
    collide && clashBitIdx < 8 && Math.floor(elapsed / 110) % 2 === 0;
  const clashRead = BITS.map((b) =>
    b.nr <= clashBitIdx
      ? DEVICES.some((d) => MSG_BITS[d.id][b.nr - 1].v === "1")
        ? "1"
        : "0"
      : "_",
  ).join("");
  const clashDone = collide && clashBitIdx >= 8;

  /** Der Reihe nach: Gerät 0, dann 1, dann 2. */
  const turnDev = Math.min(2, Math.floor(manySlot / 8));
  const turnBit = manySlot - turnDev * 8;
  const turnsDone = manyMode === "turns" && manySlot >= 24;
  const turnOn =
    manyMode === "turns" &&
    !turnsDone &&
    MSG_BITS[DEVICES[turnDev].id][Math.min(turnBit, 7)].v === "1";
  const turnsText = DEVICES.map((d, i) =>
    turnsDone || i < turnDev ? d.msg : "",
  ).join("");

  const sentCountFor = (i) => {
    if (manyMode === "collide") return clashBitIdx;
    if (manyMode === "turns") {
      if (turnsDone || i < turnDev) return 8;
      if (i === turnDev) return Math.min(turnBit, 8);
      return 0;
    }
    return 0;
  };

  const stateFor = (i) => {
    if (!manyMode) return "idle";
    if (collide) return clashDone ? "done" : "send";
    if (turnsDone) return "done";
    if (i === turnDev) return "send";
    return i < turnDev ? "done" : "wait";
  };

  const stageMany = (
    <div className={style.column}>
      <div className={style.dialRow}>
        <span className={style.dialLabel}>Wer sendet wann?</span>
        <button
          type="button"
          className={`${style.choice} ${collide ? style.choiceActive : ""}`}
          onClick={() => {
            setManyMode("collide");
            replay();
          }}
        >
          alle gleichzeitig
          <span className={style.choiceSize}>niemand wartet</span>
        </button>
        <button
          type="button"
          className={`${style.choice} ${manyMode === "turns" ? style.choiceActive : ""}`}
          onClick={() => {
            setManyMode("turns");
            replay();
          }}
        >
          der Reihe nach
          <span className={style.choiceSize}>einer nach dem anderen</span>
        </button>
        <span className={style.spacer} />
        <button
          type="button"
          className={style.btn}
          onClick={replay}
          disabled={manyMode === null}
        >
          ↺ nochmals
        </button>
      </div>

      <Topology
        wire={{
          on: collide ? clashOn : turnOn,
          clash: collide && clashBitIdx < 8,
          color: manyMode === "turns" ? DEVICES[turnDev].color : undefined,
        }}
        clients={DEVICES.map((d, i) => ({
          key: d.id,
          color: d.color,
          active: collide ? true : i === turnDev && !turnsDone,
          card: (
            <ClientCard key={d.id} dev={d} state={stateFor(i)}>
              <span className={style.bufferLabel}>
                sendet «{d.msg}» = {MSG_BITS[d.id].map((b) => b.v).join("")}
              </span>
              <BitChips
                bits={MSG_BITS[d.id]}
                sentCount={sentCountFor(i)}
                dim={!manyMode}
              />
            </ClientCard>
          ),
        }))}
        server={
          <div className={style.server}>
            <div className={style.clientHead}>
              <span className={style.deviceIcon}>🖥️</span>
              <strong>Server</strong>
            </div>
            <span className={style.bufferLabel}>liest von der Leitung</span>
            <span className={collide ? style.screenBad : style.screenOk}>
              {collide ? clashRead : turnsText || (manyMode ? "…" : "—")}
            </span>
            <span className={style.bufferLabel}>ergibt</span>
            {collide ? (
              <span className={clashDone ? style.verdictBad : style.screenWait}>
                {clashDone ? "✗ kein sinnvolles Zeichen" : "…"}
              </span>
            ) : (
              <span className={turnsDone ? style.verdictOk : style.screenWait}>
                {turnsDone
                  ? "✓ «Hi!» — alle drei korrekt"
                  : manyMode
                    ? "… noch am Empfangen"
                    : "noch nichts empfangen"}
              </span>
            )}
          </div>
        }
      />

      <p
        className={`${style.noteBox} ${
          manyMode === null
            ? style.noteNeutral
            : collide
              ? style.noteBad
              : style.noteOk
        }`}
      >
        {manyMode === null
          ? "Alle drei hängen an derselben Leitung. Wählen Sie oben, wie sie senden sollen."
          : collide
            ? "✗ Kollision: Drei Geräte schalten gleichzeitig an und aus. Auf der Leitung mischt sich alles zu einem Flackern — der Server liest eine Bitfolge, die niemand gesendet hat. Alle drei Nachrichten sind verloren."
            : turnsDone
              ? "✓ Der Reihe nach: Jeder bekommt die Leitung für sich allein, der Server setzt «Hi!» korrekt zusammen."
              : `✓ Gerade sendet ${DEVICES[turnDev].name}, die anderen halten die Leitung in Ruhe.`}
      </p>
    </div>
  );

  // ═══ Schritt 3: eine grosse Datei ═══════════════════════════
  const playSlot = Math.min(elapsed / SLOT_MS, plan.total);
  const curBlock = plan.blocks.find(
    (b) => playSlot >= b.start && playSlot < b.start + b.len,
  );
  const blockOn = Boolean(curBlock) && Math.floor(elapsed / 120) % 2 === 0;
  const curDev = curBlock
    ? DEVICES.find((d) => d.id === curBlock.id)
    : undefined;

  /** Wie viel jedes Gerät bereits übertragen hat (in Zeitschlitzen). */
  const doneSlots = Object.fromEntries(
    DEVICES.map((d) => [
      d.id,
      plan.blocks
        .filter((b) => b.id === d.id)
        .reduce(
          (sum, b) => sum + Math.max(0, Math.min(b.len, playSlot - b.start)),
          0,
        ),
    ]),
  );

  const stageBlock = (
    <div className={style.column}>
      <div className={style.dialRow}>
        <span className={style.dialLabel}>Senderegel</span>
        <button
          type="button"
          className={`${style.choice} ${!chunked ? style.choiceActive : ""}`}
          onClick={() => setChunked(false)}
        >
          am Stück
          <span className={style.choiceSize}>ohne Obergrenze</span>
        </button>
        <button
          type="button"
          className={`${style.choice} ${chunked ? style.choiceActive : ""}`}
          onClick={() => setChunked(true)}
        >
          in Stücken
          <span className={style.choiceSize}>max. 1500 B pro Rahmen</span>
        </button>
        <span className={style.spacer} />
        <span className={style.dialLabel}>
          {curDev ? `Leitung belegt von ${curDev.name}` : "Leitung frei"}
        </span>
        <button type="button" className={style.btn} onClick={replay}>
          ↺ nochmals
        </button>
      </div>

      <Topology
        wire={{ on: blockOn, color: curDev?.color }}
        clients={DEVICES.map((d) => {
          const job = plan.jobs.find((j) => j.id === d.id);
          const done = doneSlots[d.id];
          const pct = Math.round((done / job.size) * 100);
          const sending = curBlock?.id === d.id;
          const finished = done >= job.size;
          const waiting = !sending && !finished && playSlot >= job.arrive;
          return {
            key: d.id,
            color: d.color,
            active: sending,
            card: (
              <ClientCard
                key={d.id}
                dev={d}
                inline
                state={
                  sending
                    ? "send"
                    : finished
                      ? "done"
                      : waiting
                        ? "wait"
                        : "idle"
                }
              >
                <span className={style.jobLabel}>{d.job}</span>
                <div className={style.buffer}>
                  <div
                    className={style.bufferFill}
                    style={{ width: `${pct}%`, "--c": d.color }}
                  />
                  <span className={style.bufferPct}>{pct}%</span>
                </div>
              </ClientCard>
            ),
          };
        })}
        server={
          <div className={style.server}>
            <div className={style.clientHead}>
              <span className={style.deviceIcon}>🖥️</span>
              <strong>Server</strong>
            </div>
            {DEVICES.map((d) => {
              const job = plan.jobs.find((j) => j.id === d.id);
              const ok = doneSlots[d.id] >= job.size;
              return (
                <span
                  key={`srv-${d.id}`}
                  className={ok ? style.srvOk : style.srvWait}
                >
                  {ok ? "✓" : "…"} {d.job}
                </span>
              );
            })}
          </div>
        }
      />

      <div className={style.bottomRow}>
        <div className={style.laneBox}>
          <span className={style.laneLabel}>
            Wer belegt die Leitung wann? (0 –{" "}
            {(TIMELINE_SLOTS * 0.5).toFixed(0)} s)
          </span>
          <div className={style.track}>
            {plan.blocks.map((b) => {
              const dev = DEVICES.find((d) => d.id === b.id);
              const reached = playSlot > b.start;
              return (
                <div
                  key={`${b.id}-${b.start}`}
                  className={style.block}
                  style={{
                    left: `${(b.start / TIMELINE_SLOTS) * 100}%`,
                    width: `${(b.len / TIMELINE_SLOTS) * 100}%`,
                    "--c": dev.color,
                    opacity: reached ? 1 : 0.12,
                  }}
                >
                  {b.len > 1 ? b.id : ""}
                </div>
              );
            })}
            <div
              className={style.playhead}
              style={{ left: `${(playSlot / TIMELINE_SLOTS) * 100}%` }}
            />
          </div>
        </div>

        <div className={style.waitPanel}>
          <span className={style.laneLabel}>Wartezeit</span>
          {DEVICES.map((d) => {
            const job = plan.jobs.find((j) => j.id === d.id);
            const wait = (job.firstStart - job.arrive) * 0.5;
            return (
              <span key={`wait-${d.id}`} className={style.waitLine}>
                <i style={{ background: d.color }} />
                {d.name}
                <b className={wait >= 3 ? style.waitBad : style.waitOk}>
                  {wait.toFixed(1)} s
                </b>
              </span>
            );
          })}
        </div>
      </div>

      <p
        className={`${style.noteBox} ${chunked ? style.noteOk : style.noteBad}`}
      >
        {chunked
          ? "✓ Weil niemand länger als einen Rahmen am Stück senden darf, kommen Handy und TV zwischendurch dran — ihre kurzen Nachrichten sind sofort beim Server."
          : "✗ Der Laptop schickt sein Video am Stück und belegt die Leitung komplett. Handy und TV müssen warten, bis er fertig ist — obwohl sie nur wenige Bytes senden wollen."}
      </p>
    </div>
  );

  const stage =
    step.id === "tune"
      ? stageTune
      : step.id === "many"
        ? stageMany
        : stageBlock;

  // ─── Bühne ──────────────────────────────────────────────────
  const canvas = (
    <div className={style.canvas} style={{ transform: `scale(${scale})` }}>
      <div className={style.topBar}>
        <div className={style.question}>
          <span className={style.questionMark}>?</span>
          <p>
            Wie wird überhaupt gesendet — und warum stört ein{" "}
            <strong>grosser Brocken</strong> alle anderen?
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

      <div className={style.stage}>{stage}</div>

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
