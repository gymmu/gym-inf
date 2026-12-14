import { useState } from "react";
import StageShell from "../StageShell/StageShell";
import style from "./HttpToWire.module.css";

/**
 * HttpToWire — «Von der HTTP-Anfrage zum Paket auf der Leitung»
 *
 * Abschluss von Lektion 1: Alles, was vorher einzeln erklärt wurde
 * (Schichten, Zerlegen, TCP, IP, Rahmen, Bits), wird an *einem* konkreten
 * Beispiel zusammengesetzt — der echten HTTP-Anfrage aus Teil D.
 *
 * Der rote Faden ist die Verpackung von innen nach aussen:
 *   Text → Bytes → TCP-Segment → IP-Paket → Ethernet-Rahmen → Bits
 *
 * Bewusst vereinfacht: Die Header zeigen nur die Felder, die in der Lektion
 * vorgekommen sind; die Grössen (20 B TCP, 20 B IP, 14 + 4 B Ethernet) sind
 * die üblichen Minimalgrössen.
 */

const CANVAS_W = 1120;
const CANVAS_H = 700;

// ─── Das Beispiel ─────────────────────────────────────────────
const REQUEST_LINES = [
  "GET /startseite HTTP/1.1",
  "Host: schule.ch",
  "Accept: text/html",
  "",
];

const REQUEST_ROWS = REQUEST_LINES.map((text, i) => ({
  id: `line-${i}`,
  text,
}));

const REQUEST_TEXT = `${REQUEST_LINES.join("\n")}\n`;
const PAYLOAD = new TextEncoder().encode(REQUEST_TEXT);
const PAYLOAD_LEN = PAYLOAD.length;

// ─── Die Schalen, von innen nach aussen ───────────────────────
const TCP = {
  id: "tcp",
  label: "Transport-Etikett",
  layer: "Transportschicht · TCP",
  size: 20,
  color: "var(--color-green)",
  fields: [
    [
      "Nummer",
      "Stück 1 von 1",
      "Das wievielte Stück der Sendung hier drin steckt. Der Empfänger sortiert danach und merkt, wenn eines fehlt.",
    ],
    [
      "Dienst",
      "80 (Webseiten)",
      "Auf dem Server laufen mehrere Dienste. Die Zahl 80 heisst: Das geht an den Webserver.",
    ],
    [
      "Bestätigung",
      "ACK",
      "Gehört zur bestehenden Verbindung aus dem Drei-Wege-Handschlag.",
    ],
  ],
};

const IP = {
  id: "ip",
  label: "Adress-Etikett",
  layer: "Internetschicht · IP",
  size: 20,
  color: "var(--color-blue)",
  fields: [
    [
      "Absender",
      "192.168.1.10",
      "Die IP-Adresse meines Geräts — dorthin geht die Antwort zurück.",
    ],
    [
      "Empfänger",
      "93.184.216.34",
      "Die IP-Adresse des Servers — das Einzige, was die Router unterwegs lesen.",
    ],
  ],
};

const ETH = {
  id: "eth",
  label: "Rahmen fürs lokale Netz",
  layer: "Netzzugangsschicht",
  size: 18,
  color: "var(--color-orange)",
  dashed: true,
  fields: [
    [
      "nächstes Gerät",
      "mein Router",
      "Nicht das Ziel, nur der nächste Schritt — hier zu Hause der Router im Wohnzimmer.",
    ],
    [
      "Prüfsumme",
      "4 Bytes am Schluss",
      "Damit der Empfänger merkt, ob der Rahmen unterwegs beschädigt wurde.",
    ],
  ],
};

const SIZE_TCP = PAYLOAD_LEN + TCP.size;
const SIZE_IP = SIZE_TCP + IP.size;
const SIZE_ETH = SIZE_IP + ETH.size;
const TOTAL_BITS = SIZE_ETH * 8;

// ─── Schritte ─────────────────────────────────────────────────
const STEPS = [
  {
    id: "text",
    title: "Die Anfrage — reiner Text",
    lead: "Der Browser schreibt auf der Anwendungsschicht genau diese drei Zeilen. Mehr ist eine HTTP-Anfrage nicht.",
  },
  {
    id: "bytes",
    title: "Text wird zu Bytes",
    lead: "Jedes Zeichen bekommt über ASCII seine Nummer, jede Nummer passt in ein Byte. Ab jetzt ist die Anfrage nur noch eine Reihe von Zahlen.",
  },
  {
    id: "tcp",
    title: "Transportschicht: die Nummer kommt davor",
    lead: "TCP schreibt sein Etikett vor die Daten — vor allem die Nummer des Stücks. Jetzt ist es ein Segment.",
  },
  {
    id: "ip",
    title: "Internetschicht: das Adressetikett kommt davor",
    lead: "IP klebt Absender und Empfänger aussen an. Jetzt ist es ein Paket — und damit zustellbar.",
  },
  {
    id: "eth",
    title: "Netzzugangsschicht: der Rahmen kommt darum",
    lead: "Zuletzt der Postsack: vorne steht, an welches Gerät es als Nächstes geht, hinten eine Prüfsumme. Jetzt ist es ein Rahmen.",
  },
  {
    id: "bits",
    title: "Und ab auf die Leitung",
    lead: "Der fertige Rahmen wird Bit für Bit hinausgeschoben — Strom an ist eine 1, Strom aus eine 0.",
  },
  {
    id: "hops",
    title: "Unterwegs: Wer packt wie tief aus?",
    lead: "Nicht jedes Gerät auf dem Weg öffnet das ganze Paket. Die Router schauen nur bis zur Empfänger-IP — bis zum Text kommt erst der Server.",
  },
];

// ─── Stationen auf dem Weg (Schritt «hops») ───────────────────
/** depth: bis zu welcher Schicht wird ausgepackt? 3 = Rahmen … 0 = Text */
const HOP_LAYERS = [
  { id: "eth", label: "Rahmen", color: ETH.color, dashed: true },
  { id: "ip", label: "Adresse", color: IP.color },
  { id: "tcp", label: "Nummer", color: TCP.color },
  { id: "http", label: "Text", color: "var(--color-red)" },
];

/** readsTo: bis zu diesem Index (in HOP_LAYERS) wird gelesen. */
const HOPS = [
  {
    id: "me",
    icon: "💻",
    name: "Mein Gerät",
    readsTo: 3,
    what: "schreibt alle Etiketten und schickt los",
  },
  {
    id: "router1",
    icon: "📶",
    name: "Router zu Hause",
    readsTo: 1,
    what: "Rahmen weg, Empfänger 93.184.216.34 lesen, neuen Rahmen darum",
  },
  {
    id: "router2",
    icon: "🌐",
    name: "Router beim Provider",
    readsTo: 1,
    what: "dasselbe nochmals — und so weiter, Router für Router",
  },
  {
    id: "server",
    icon: "🖥️",
    name: "Server",
    readsTo: 3,
    what: "packt ganz aus und liest GET /startseite",
  },
];

// ─── Hilfen ───────────────────────────────────────────────────
const hex = (b) => b.toString(16).padStart(2, "0").toUpperCase();
const ascii = (b) => {
  if (b === 10) return "⏎";
  return b >= 0x20 && b <= 0x7e ? String.fromCharCode(b) : ".";
};

const ROW = 20;

/** Welche Schicht ist in welchem Schritt am Zug? */
const LAYER_NAMES = ["Anwendung", "Transport", "Internet", "Netzzugang"];
const ACTIVE_LAYER = {
  text: 0,
  bytes: 0,
  tcp: 1,
  ip: 2,
  eth: 3,
  bits: 3,
  hops: 2,
};

/** Schritt «hops»: Wer auf dem Weg schaut wie tief ins Paket? */
function HopRow() {
  return (
    <div className={style.hopRow}>
      {HOPS.map((hop, h) => (
        <div key={hop.id} className={style.hopCol}>
          {h > 0 && <span className={style.hopArrow}>→</span>}
          <div className={style.hopHead}>
            <span className={style.hopIcon}>{hop.icon}</span>
            <span className={style.hopName}>{hop.name}</span>
          </div>
          <div className={style.hopStack}>
            {HOP_LAYERS.map((l, i) => {
              const read = i <= hop.readsTo;
              return (
                <span
                  key={l.id}
                  className={`${style.hopLayer} ${read ? style.hopOpen : style.hopClosed} ${l.dashed ? style.hopDashed : ""}`}
                  style={{ "--c": l.color }}
                >
                  {l.label}
                  <i>{read ? "gelesen" : "bleibt zu"}</i>
                </span>
              );
            })}
          </div>
          <p className={style.hopWhat}>{hop.what}</p>
        </div>
      ))}
    </div>
  );
}

function HexView() {
  const rows = [];
  for (let off = 0; off < PAYLOAD_LEN; off += ROW) rows.push(off);
  return (
    <div className={style.hex}>
      {rows.map((off) => (
        <div key={`r${off}`} className={style.hexRow}>
          <span className={style.hexOff}>
            {off.toString(16).padStart(4, "0")}
          </span>
          <span className={style.hexCells}>
            {Array.from({ length: ROW }, (_, k) => {
              const i = off + k;
              if (i >= PAYLOAD_LEN)
                return (
                  <span key={`e${i}`} className={style.hexEmpty}>
                    ··
                  </span>
                );
              return (
                <span key={`b${i}`} className={style.hexCell}>
                  {hex(PAYLOAD[i])}
                </span>
              );
            })}
          </span>
          <span className={style.hexText}>
            {Array.from({ length: ROW }, (_, k) => {
              const i = off + k;
              return (
                <span key={`t${i}`} className={style.hexChar}>
                  {i < PAYLOAD_LEN ? ascii(PAYLOAD[i]) : " "}
                </span>
              );
            })}
          </span>
        </div>
      ))}
    </div>
  );
}

function BitStrip() {
  const bits = [];
  for (let i = 0; i < 6; i++) {
    const b = PAYLOAD[i].toString(2).padStart(8, "0");
    for (let k = 0; k < 8; k++) {
      bits.push({ id: `${i}-${k}`, v: b[k] });
    }
  }
  return (
    <div className={style.bitStrip}>
      {bits.map((bit, i) => (
        <span
          key={bit.id}
          className={`${style.bit} ${bit.v === "1" ? style.bitOn : ""}`}
          style={{ animationDelay: `${i * 45}ms` }}
        >
          {bit.v}
        </span>
      ))}
      <span className={style.bitRest}>… noch {TOTAL_BITS - 48} Bits</span>
    </div>
  );
}

/** Eine Schale: Kopfzeile mit den Feldern, darin der Inhalt. */
function Shell({ layer, active, children }) {
  return (
    <div
      className={`${style.shell} ${active ? style.shellActive : ""} ${layer.dashed ? style.shellDashed : ""}`}
      style={{ "--c": layer.color }}
    >
      <div className={style.shellHead}>
        <span className={style.shellName}>{layer.label}</span>
        <span className={style.shellLayer}>{layer.layer}</span>
        {layer.dashed && (
          <span className={style.soonTag}>Details: nächste Lektion</span>
        )}
        <span className={style.shellSize}>+{layer.size} B</span>
      </div>
      <div className={style.shellFields}>
        {layer.fields.map(([name, value]) => (
          <span key={name} className={style.chip}>
            <b>{name}</b>
            {value}
          </span>
        ))}
      </div>
      <div className={style.shellBody}>{children}</div>
    </div>
  );
}

/** Balken: wie viel vom Rahmen ist Inhalt, wie viel Verwaltung? */
function SizeBar({ shells }) {
  const parts = [
    shells.includes("eth") && {
      id: "eth",
      size: ETH.size,
      color: ETH.color,
      label: "Rahmen",
    },
    shells.includes("ip") && {
      id: "ip",
      size: IP.size,
      color: IP.color,
      label: "Adresse",
    },
    shells.includes("tcp") && {
      id: "tcp",
      size: TCP.size,
      color: TCP.color,
      label: "Nummer",
    },
    {
      id: "data",
      size: PAYLOAD_LEN,
      color: "var(--color-red)",
      label: "Anfrage",
    },
  ].filter(Boolean);
  const total = parts.reduce((s, p) => s + p.size, 0);
  return (
    <div className={style.sizeBar}>
      {parts.map((p) => (
        <span
          key={p.id}
          className={style.sizePart}
          style={{ "--c": p.color, flexGrow: p.size }}
        >
          {p.label} · {p.size} B
        </span>
      ))}
      <span className={style.sizeTotal}>= {total} B</span>
    </div>
  );
}

// ─── Hauptkomponente ──────────────────────────────────────────
export default function HttpToWire() {
  const [stepIdx, setStepIdx] = useState(0);
  const step = STEPS[stepIdx];
  const activeLayer = ACTIVE_LAYER[step.id];

  const shells = [];
  if (stepIdx >= 2) shells.push("tcp");
  if (stepIdx >= 3) shells.push("ip");
  if (stepIdx >= 4) shells.push("eth");

  // Kern: Text oder Bytes
  const core = (
    <div className={style.core}>
      <div className={style.coreHead}>
        <span className={style.coreName}>HTTP-Anfrage</span>
        <span className={style.coreLayer}>Anwendungsschicht</span>
        <span className={style.coreSize}>{PAYLOAD_LEN} B</span>
      </div>
      {stepIdx === 0 ? (
        <pre className={style.request}>
          {REQUEST_ROWS.map((row) => (
            <span key={row.id} className={style.reqLine}>
              {row.text === "" ? "(Leerzeile = Ende der Anfrage)" : row.text}
            </span>
          ))}
        </pre>
      ) : stepIdx === 5 ? (
        <BitStrip />
      ) : (
        <HexView />
      )}
    </div>
  );

  // Schalen von innen nach aussen um den Kern legen
  let packet = core;
  if (shells.includes("tcp"))
    packet = (
      <Shell layer={TCP} active={step.id === "tcp"}>
        {packet}
      </Shell>
    );
  if (shells.includes("ip"))
    packet = (
      <Shell layer={IP} active={step.id === "ip"}>
        {packet}
      </Shell>
    );
  if (shells.includes("eth"))
    packet = (
      <Shell layer={ETH} active={step.id === "eth"}>
        {packet}
      </Shell>
    );

  // ─── Seitenspalte ──────────────────────────────────────────
  const side = {
    text: {
      title: "Was hier passiert",
      list: [
        "Die erste Zeile sagt, was geholt werden soll.",
        "«Host» sagt, von welcher Seite — auf einem Server liegen oft viele.",
        "Die Leerzeile markiert das Ende der Anfrage.",
      ],
      math: `${REQUEST_TEXT.replace(/\n/g, "").length} sichtbare Zeichen + Zeilenumbrüche = ${PAYLOAD_LEN} Bytes`,
      note: "Das ist alles Klartext. Jeder auf dem Weg könnte es lesen — der Grund für HTTPS in der nächsten Lektion.",
    },
    bytes: {
      title: "Von Zeichen zu Zahlen",
      list: [
        "G ist 71, also 0x47. E ist 69, also 0x45.",
        "Ein Zeilenumbruch ist 10 — hier als ⏎ dargestellt.",
        "Ein Byte pro Zeichen: Der Text ist jetzt eine Zahlenreihe.",
      ],
      math: `${PAYLOAD_LEN} Zeichen → ${PAYLOAD_LEN} Bytes`,
      note: "Erst jetzt kann die Nachricht nach unten weitergereicht werden: Die Transportschicht rechnet mit Bytes, nicht mit Wörtern.",
    },
    tcp: {
      title: "Was TCP anklebt",
      fields: TCP.fields,
      math: `${PAYLOAD_LEN} B Daten + rund ${TCP.size} B Etikett = ${SIZE_TCP} B`,
      note: `Die Anfrage ist mit ${PAYLOAD_LEN} Bytes viel kleiner als die Rahmengrösse von 1500 Bytes — deshalb bleibt es bei einem Stück. Eine grosse Datei bekäme hier viele Stücke mit fortlaufender Nummer.`,
      outlook:
        "Welche Felder im Etikett sonst noch stehen und wie ein Dienst genau angesprochen wird: nächste Lektion.",
    },
    ip: {
      title: "Was IP anklebt",
      fields: IP.fields,
      math: `${SIZE_TCP} B Segment + rund ${IP.size} B Etikett = ${SIZE_IP} B`,
      note: "Ab hier ist das Paket zustellbar: Jeder Router unterwegs liest nur die Empfängeradresse und reicht weiter — den Rest schaut er gar nicht an.",
      outlook:
        "Wie eine IP-Adresse aufgebaut ist und wie der Browser sie aus einem Namen wie schule.ch herausfindet: nächste Lektion.",
    },
    eth: {
      title: "Was der Rahmen anklebt",
      fields: ETH.fields,
      math: `${SIZE_IP} B Paket + rund 14 B vorne + 4 B hinten = ${SIZE_ETH} B`,
      note: "Dieses äusserste Etikett gilt nur bis zum nächsten Gerät. Der Router packt den Rahmen aus und legt für die nächste Strecke einen neuen darum — die beiden inneren Etiketten bleiben unverändert.",
      outlook:
        "Woher ein Gerät weiss, welches Gerät im lokalen Netz gemeint ist: nächste Lektion.",
    },
    bits: {
      title: "Was auf der Leitung liegt",
      list: [
        `${SIZE_ETH} Bytes × 8 = ${TOTAL_BITS} Bits.`,
        "Sender und Empfänger schieben sie im selben Takt durch.",
        "Beim Server läuft alles rückwärts: Rahmen weg, Adressetikett weg, Nummer weg — übrig bleibt der Text vom Anfang.",
      ],
      math: `Nutzdaten ${PAYLOAD_LEN} B von ${SIZE_ETH} B — Verwaltung ${SIZE_ETH - PAYLOAD_LEN} B`,
      note: `Bei einem vollen Paket mit 1500 Bytes Inhalt fallen dieselben ${SIZE_ETH - PAYLOAD_LEN} Bytes Verwaltung an — dann sind es keine 4 Prozent.`,
    },
    hops: {
      title: "Wie tief schaut wer hinein?",
      list: [
        "Ein Router nimmt nur den Rahmen weg, liest die Empfänger-IP 93.184.216.34 und legt für die nächste Strecke einen neuen Rahmen darum.",
        "Die Nummer von TCP und den Text schaut er gar nicht an — das geht ihn nichts an.",
        "Erst der Server packt bis ganz nach innen aus und liest GET /startseite.",
      ],
      math: "Router: 1 Etikett auf — Server: alle 3 Etiketten auf",
      note: "Deshalb ist der Rahmen gestrichelt gezeichnet: Er wird auf jeder Teilstrecke neu geschrieben. IP-Etikett, Nummer und Text bleiben vom Start bis zum Ziel genau gleich.",
      outlook:
        "Warum ein Router das überhaupt darf und wie er den nächsten Schritt findet: nächste Lektion.",
    },
  }[step.id];

  return (
    <StageShell
      question={
        <>
          Wie wird aus <strong>drei Zeilen Text</strong> etwas, das durch ein
          Kabel passt?
        </>
      }
      steps={STEPS}
      stepIdx={stepIdx}
      onStep={setStepIdx}
      width={CANVAS_W}
      height={CANVAS_H}
    >
      <div className={style.layout}>
        <div className={style.packetCol}>
          {step.id === "hops" ? (
            <HopRow />
          ) : (
            <>
              {packet}
              <SizeBar shells={shells} />
            </>
          )}
        </div>

        <div className={style.side}>
          <div className={style.panel}>
            <div className={style.panelTitle}>{side.title}</div>
            {side.fields ? (
              <ul className={style.fieldList}>
                {side.fields.map(([name, value, why]) => (
                  <li key={name}>
                    <span className={style.fName}>{name}</span>
                    <span className={style.fValue}>{value}</span>
                    <span className={style.fWhy}>{why}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className={style.list}>
                {side.list.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            )}
            <div className={style.math}>{side.math}</div>
          </div>
          <p className={style.note}>{side.note}</p>
          {side.outlook && <p className={style.outlook}>→ {side.outlook}</p>}
          <div className={style.stackHint}>
            {LAYER_NAMES.map((name, i) => (
              <span
                key={name}
                className={`${style.stackItem} ${i < activeLayer ? style.stackDone : ""} ${i === activeLayer ? style.stackHere : ""}`}
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </StageShell>
  );
}
