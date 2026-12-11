import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import style from "./OsiLayers.module.css";

/**
 * OsiLayers — «Wer macht eigentlich welche Arbeit?»
 *
 * Direkte Fortsetzung von `RequestJourney`: derselbe Seitenaufruf
 * (`HOLE startseite`) wird noch einmal durchgegangen — diesmal mit der
 * Frage, auf welcher Schicht wir gerade sind.
 *
 * Bewusst vereinfachtes Schichtenmodell mit vier Schichten:
 *   Anwendung · Transport · Internet · Netzzugang
 * (Das ausführliche OSI-Modell kennt sieben; für den Einstieg wäre das Lärm.)
 *
 * Didaktischer Kern:
 *   - Jede Schicht erledigt genau eine Aufgabe.
 *   - Beim Senden klebt jede Schicht ihr Etikett an, beim Empfangen
 *     nimmt dieselbe Schicht es wieder weg.
 *
 * Darstellung: feste Bühne (CANVAS_W × CANVAS_H), die als Ganzes
 * skaliert wird — identisches Layout auf jedem Bildschirm.
 */

// ─── Bühnenmasse (16:9) ───────────────────────────────────────
const CANVAS_W = 1120;
const CANVAS_H = 630;

const REQUEST_TEXT = "HOLE startseite";
const IP_CLIENT = "84.12.7.3";
const IP_SERVER = "93.184.216.34";

// ─── Die vier Schichten (oben = nah beim Menschen) ────────────
const LAYERS = [
  {
    id: "app",
    name: "Anwendungsschicht",
    short: "Anwendung",
    question: "Was will ich sagen?",
    task: "Hier entsteht die eigentliche Nachricht. Der Browser schreibt die Anfrage, die der Server versteht — und legt fest, wie die Zeichen zu Zahlen werden (ASCII).",
    analogy: "Du schreibst den Brief.",
    examples: ["HTTP", "HTTPS", "DNS", "E-Mail", "ASCII"],
    color: "var(--color-yellow)",
    add: { id: "data", text: "HOLE startseite", kind: "data" },
  },
  {
    id: "tra",
    name: "Transportschicht",
    short: "Transport",
    question: "In welche Stücke — und kam alles an?",
    task: "Grosse Inhalte werden in Stücke geschnitten und nummeriert. Die Nummer macht die Reihenfolge wiederherstellbar; fehlt ein Stück, wird genau dieses nachgefordert.",
    analogy: "Du nummerierst die Seiten des Briefes.",
    examples: ["TCP", "UDP", "Port 80 / 443"],
    color: "var(--color-aqua)",
    add: { id: "tcp", text: "TCP · Nr. 1 von 1 · Port 80", kind: "head" },
  },
  {
    id: "net",
    name: "Internetschicht",
    short: "Internet",
    question: "Wohin — und über welchen Weg?",
    task: "Jetzt kommen die IP-Adressen dazu. Jeder Router unterwegs liest nur diese Adresse und reicht das Paket einen Schritt weiter Richtung Ziel.",
    analogy: "Du schreibst die Adresse aufs Couvert.",
    examples: ["IP", "Router", "IPv4 / IPv6"],
    color: "var(--color-blue)",
    add: { id: "ip", text: `IP ${IP_CLIENT} → ${IP_SERVER}`, kind: "head" },
  },
  {
    id: "link",
    name: "Netzzugangsschicht",
    short: "Netzzugang",
    question: "Wie kommt es physisch aufs Kabel?",
    task: "Ganz unten wird daraus ein Rahmen für das lokale Netz — und schliesslich eine Folge von Bits: Spannung im Kupferkabel, Licht in der Glasfaser, Funkwellen im WLAN.",
    analogy: "Der Brief kommt in den Postsack, das Postauto fährt los.",
    examples: ["Ethernet", "WLAN", "Glasfaser"],
    color: "var(--color-green)",
    add: { id: "eth", text: "Rahmen · 0101 0100 0110 …", kind: "bits" },
  },
];

const byId = (id) => LAYERS.find((l) => l.id === id);

// ─── Schritte: der Seitenaufruf, Schicht für Schicht ──────────
const STEPS = [
  {
    id: "intro",
    kind: "intro",
    title: "Vier Schichten, vier Aufgaben",
    lead: "Beim Seitenaufruf vorhin ist sehr Verschiedenes passiert. Ordnen wir diese Arbeit in vier Schichten.",
  },
  {
    id: "down-app",
    kind: "down",
    layer: "app",
    title: "Sie klicken auf den Link — der Browser schreibt die Anfrage",
    lead: "Journey-Schritte 1–4: Anfragetext, ASCII-Nummern, Bits.",
  },
  {
    id: "down-tra",
    kind: "down",
    layer: "tra",
    title: "Die Nachricht wird nummeriert",
    lead: "Journey-Schritt 5: Bei uns ist es ein einziges Stück — Nr. 1 von 1.",
  },
  {
    id: "down-net",
    kind: "down",
    layer: "net",
    title: "Absender- und Empfängeradresse kommen dazu",
    lead: "Journey-Schritt 5: das Etikett mit den beiden IP-Adressen.",
  },
  {
    id: "down-link",
    kind: "down",
    layer: "link",
    title: "Das Paket geht aufs Kabel",
    lead: "Journey-Schritt 6: ab hier sind es nur noch Nullen und Einsen.",
  },
  {
    id: "wire",
    kind: "wire",
    title: "Unterwegs: der Router",
    lead: "Journey-Schritt 6: Ein Router packt das Paket nicht ganz aus — er schaut nur auf die Internetschicht.",
  },
  {
    id: "up",
    kind: "up",
    title: "Beim Server rückwärts wieder hinauf",
    lead: "Journey-Schritt 7: Jede Schicht nimmt genau das Etikett weg, das ihre Partnerschicht angeklebt hat.",
  },
  {
    id: "back",
    kind: "back",
    title: "Die Antwort nimmt denselben Weg",
    lead: "Journey-Schritte 8–9: Beim Server hinunter, bei Ihnen wieder hinauf — dieselben vier Schichten.",
  },
];

// ─── Bausteine ────────────────────────────────────────────────

/** Der wachsende (bzw. schrumpfende) Paketstapel rechts. */
function PacketBuild({ untilIdx, highlightIdx, mode }) {
  // Schichten von oben (0) bis untilIdx
  const active = LAYERS.slice(0, untilIdx + 1);
  // Im Paket steht das zuletzt angeklebte Etikett zuoberst
  const blocks = [...active].reverse();

  return (
    <div className={style.packetBuild}>
      <div className={style.panelTitle}>
        {mode === "up" ? "Was wieder weggenommen wird" : "Was gerade entsteht"}
      </div>
      <div className={style.blocks}>
        {blocks.map((l) => {
          const idx = LAYERS.indexOf(l);
          const isNew = idx === highlightIdx;
          return (
            <div
              key={l.add.id}
              className={`${style.block} ${style[`block_${l.add.kind}`] ?? ""} ${
                isNew ? style.blockNew : ""
              } ${mode === "up" ? style.blockGone : ""}`}
              style={{ "--c": l.color }}
            >
              <span className={style.blockLayer}>{l.short}</span>
              <span className={style.blockText}>{l.add.text}</span>
              {isNew && mode !== "up" && (
                <span className={style.blockFlag}>↓ neu</span>
              )}
              {mode === "up" && <span className={style.blockFlag}>↑ weg</span>}
            </div>
          );
        })}
      </div>
      <p className={style.muted}>
        {mode === "up"
          ? "Das Auspacken läuft genau umgekehrt: unten anfangen, Etikett für Etikett entfernen."
          : "Jede Schicht klebt ihr Etikett aussen an und gibt das Ganze nach unten weiter."}
      </p>
    </div>
  );
}

/** Die Säule mit den vier Schichten. */
function Stack({ activeId, doneIds, side, onPick, direction }) {
  return (
    <div className={style.stack}>
      <div className={style.stackHead}>{side}</div>
      {LAYERS.map((l) => {
        const isActive = l.id === activeId;
        const isDone = doneIds.includes(l.id);
        return (
          <button
            type="button"
            key={l.id}
            className={`${style.layer} ${isActive ? style.layerActive : ""} ${
              isDone ? style.layerDone : ""
            }`}
            style={{ "--c": l.color }}
            onClick={() => onPick?.(l.id)}
          >
            <span className={style.layerBody}>
              <span className={style.layerName}>{l.name}</span>
              <span className={style.layerQuestion}>{l.question}</span>
            </span>
            {isActive && (
              <span className={style.layerArrow}>
                {direction === "up" ? "▲" : "◀"}
              </span>
            )}
          </button>
        );
      })}
      <div className={style.stackFoot}>
        {direction === "up"
          ? "▲ beim Empfänger von unten nach oben"
          : "▼ beim Sender von oben nach unten"}
      </div>
    </div>
  );
}

// ─── Hauptkomponente ──────────────────────────────────────────
export default function OsiLayers() {
  const [stepIdx, setStepIdx] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [scale, setScale] = useState(1);
  const [host, setHost] = useState(null);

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

  // ─── Zustand der Säule ──────────────────────────────────────
  const layer = step.kind === "down" ? byId(step.layer) : null;
  const layerIdx = layer ? LAYERS.indexOf(layer) : -1;
  const doneIds =
    step.kind === "down"
      ? LAYERS.slice(0, layerIdx).map((l) => l.id)
      : step.kind === "wire" || step.kind === "up" || step.kind === "back"
        ? LAYERS.map((l) => l.id)
        : [];

  const pickLayer = (id) => {
    const idx = STEPS.findIndex((s) => s.kind === "down" && s.layer === id);
    if (idx >= 0) setStepIdx(idx);
  };

  // ─── Bühne ──────────────────────────────────────────────────
  const canvas = (
    <div className={style.canvas} style={{ transform: `scale(${scale})` }}>
      <div className={style.topBar}>
        <div className={style.question}>
          <span className={style.questionMark}>?</span>
          <p>
            Auf welcher <strong>Schicht</strong> sind wir gerade, wenn wir eine
            Webseite aufrufen?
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
              className={`${style.stepDot} ${
                i === stepIdx ? style.stepDotActive : ""
              } ${i < stepIdx ? style.stepDotDone : ""}`}
              onClick={() => setStepIdx(i)}
              title={s.title}
            >
              {i + 1}
            </button>
          </li>
        ))}
      </ol>

      <div className={style.stepHead}>
        <h4>{step.title}</h4>
        <p>{step.lead}</p>
      </div>

      <div className={style.stage}>
        {/* ─ Übersicht ─ */}
        {step.kind === "intro" && (
          <div className={style.introGrid}>
            <Stack
              activeId={null}
              doneIds={[]}
              side="Das vereinfachte Schichtenmodell"
              onPick={pickLayer}
              direction="down"
            />
            <div className={style.introSide}>
              <div className={style.panel}>
                <div className={style.panelTitle}>Die Idee dahinter</div>
                <ul className={style.explainList}>
                  <li>
                    Jede Schicht erledigt <strong>eine</strong> Aufgabe und
                    reicht das Ergebnis weiter.
                  </li>
                  <li>
                    Sie redet nur mit der Schicht <em>direkt darüber</em> und{" "}
                    <em>direkt darunter</em>.
                  </li>
                  <li>
                    Darum kann man von Kabel auf WLAN wechseln, ohne dass der
                    Browser etwas davon merkt.
                  </li>
                  <li>
                    Jede Schicht beim Sender spricht gedanklich mit{" "}
                    <strong>derselben</strong> Schicht beim Empfänger.
                  </li>
                </ul>
              </div>
              <div className={style.panel}>
                <div className={style.panelTitle}>
                  Was in den nächsten Schritten passiert
                </div>
                <p className={style.taskText}>
                  Wir gehen denselben Seitenaufruf noch einmal durch — Schritt
                  für Schritt — und schauen jedes Mal: Auf welcher Schicht sind
                  wir gerade, und was kommt dort zum Paket dazu?
                </p>
                <div className={style.resultBox}>
                  <span className={style.resultLabel}>Unser Beispiel</span>
                  <code className={style.resultCode}>{REQUEST_TEXT}</code>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ─ Sender: Schicht für Schicht nach unten ─ */}
        {step.kind === "down" && layer && (
          <div className={style.workGrid}>
            <Stack
              activeId={layer.id}
              doneIds={doneIds}
              side="Ihr Computer — von oben nach unten"
              onPick={pickLayer}
              direction="down"
            />
            <div className={style.workSide}>
              <div className={style.panel} style={{ "--c": layer.color }}>
                <div className={style.panelTitle}>{layer.name}</div>
                <p className={style.taskText}>{layer.task}</p>
                <div className={style.analogy}>
                  <span>Analogie</span> {layer.analogy}
                </div>
                <div className={style.chips}>
                  {layer.examples.map((e) => (
                    <span key={e} className={style.chip}>
                      {e}
                    </span>
                  ))}
                </div>
              </div>
              <PacketBuild
                untilIdx={layerIdx}
                highlightIdx={layerIdx}
                mode="down"
              />
            </div>
          </div>
        )}

        {/* ─ Übertragung ─ */}
        {step.kind === "wire" && (
          <div className={style.wireGrid}>
            <div className={style.wireRow}>
              <div className={style.node}>
                <span className={style.nodeIcon}>💻</span>
                <span className={style.nodeLabel}>Ihr Computer</span>
                <span className={style.nodeSub}>alle vier Schichten</span>
              </div>
              <div className={style.wire}>
                <div className={style.wireBits}>
                  0100 1000 0100 1111 0100 1100 0100 0101 …
                </div>
                <div className={style.wireLine} />
                <div className={style.routerBox}>
                  <span>📡 Router</span>
                  <em>nur Netzzugang + Internetschicht</em>
                </div>
              </div>
              <div className={style.node}>
                <span className={style.nodeIcon}>🖥️</span>
                <span className={style.nodeLabel}>Server</span>
                <span className={style.nodeSub}>alle vier Schichten</span>
              </div>
            </div>
            <div className={style.panel}>
              <div className={style.panelTitle}>Was unterwegs passiert</div>
              <ul className={style.explainList}>
                <li>
                  Auf dem Kabel ist nur noch eine Folge von Bits zu sehen — alle
                  Etiketten stecken mit drin.
                </li>
                <li>
                  Der Router liest die IP-Adresse (Internetschicht), tauscht den
                  Rahmen (Netzzugang) aus und schickt das Paket weiter.
                </li>
                <li>
                  Die Transport- und die Anwendungsschicht rührt er nicht an —
                  was Sie geschrieben haben, geht ihn nichts an.
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* ─ Empfänger: nach oben ─ */}
        {step.kind === "up" && (
          <div className={style.workGrid}>
            <Stack
              activeId={null}
              doneIds={doneIds}
              side="Server — von unten nach oben"
              onPick={pickLayer}
              direction="up"
            />
            <div className={style.workSide}>
              <div className={style.panel}>
                <div className={style.panelTitle}>Auspacken</div>
                <ol className={style.explainList}>
                  <li>
                    <b>Netzzugang:</b> Bits einlesen, Rahmen entfernen.
                  </li>
                  <li>
                    <b>Internetschicht:</b> «Die IP-Adresse stimmt, das Paket
                    ist für mich.»
                  </li>
                  <li>
                    <b>Transportschicht:</b> Nummer lesen, Stücke in die
                    richtige Reihenfolge bringen.
                  </li>
                  <li>
                    <b>Anwendungsschicht:</b> Bits über ASCII zurück in Text —
                    der Server liest <code>{REQUEST_TEXT}</code>.
                  </li>
                </ol>
              </div>
              <div className={style.resultBox}>
                <span className={style.resultLabel}>Übrig bleibt</span>
                <code className={style.resultCode}>{REQUEST_TEXT}</code>
                <span className={style.muted}>
                  Genau das, was ganz oben geschrieben wurde.
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ─ Antwort ─ */}
        {step.kind === "back" && (
          <div className={style.backGrid}>
            <div className={style.backCol}>
              <div className={style.stackHead}>Server — Antwort hinunter</div>
              {LAYERS.map((l) => (
                <div
                  key={l.id}
                  className={style.backCell}
                  style={{ "--c": l.color }}
                >
                  <b>{l.name}</b>
                  <span>{l.add.text}</span>
                </div>
              ))}
              <div className={style.stackFoot}>▼ Etiketten ankleben</div>
            </div>
            <div className={style.backArrow}>
              <span>📦</span>
              <em>Antwort</em>
              <span className={style.backArrowLine} />
            </div>
            <div className={style.backCol}>
              <div className={style.stackHead}>Ihr Computer — hinauf</div>
              {[...LAYERS].reverse().map((l) => (
                <div
                  key={l.id}
                  className={`${style.backCell} ${style.backCellOff}`}
                  style={{ "--c": l.color }}
                >
                  <b>{l.name}</b>
                  <span>Etikett entfernen</span>
                </div>
              ))}
              <div className={style.stackFoot}>▲ Etiketten entfernen</div>
            </div>
            <div className={style.panel}>
              <div className={style.panelTitle}>Zum Schluss</div>
              <ul className={style.explainList}>
                <li>
                  Die Antwort <code>&lt;h1&gt;Willkommen!&lt;/h1&gt;</code> geht
                  genau denselben Weg — nur in die andere Richtung.
                </li>
                <li>Ganz oben angekommen, zeigt der Browser die Seite an.</li>
                <li>
                  Das ausführliche OSI-Modell teilt dieselbe Arbeit in sieben
                  Schichten auf. Die Idee bleibt dieselbe.
                </li>
              </ul>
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
      style={{ width: CANVAS_W * scale, height: CANVAS_H * scale }}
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
